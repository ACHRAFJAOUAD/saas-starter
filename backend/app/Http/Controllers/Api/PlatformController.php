<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Client;
use App\Models\Resource;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class PlatformController extends Controller
{
    /**
     * Totals across the whole platform, for the console landing page.
     */
    public function overview(): JsonResponse
    {
        return response()->json([
            'tenants' => Tenant::count(),
            'active_tenants' => Tenant::where('status', Tenant::STATUS_ACTIVE)->count(),
            'suspended_tenants' => Tenant::where('status', Tenant::STATUS_SUSPENDED)->count(),
            'users' => User::whereNotNull('tenant_id')->count(),
            'clients' => Client::count(),
            'resources' => Resource::count(),
            'bookings' => Booking::count(),
        ]);
    }

    /**
     * Every workspace, with a size summary for each.
     */
    public function index(): JsonResponse
    {
        $tenants = Tenant::withCount($this->countOptions())
            ->orderBy('name')
            ->get()
            ->map(fn(Tenant $tenant) => $this->serialize($tenant));

        return response()->json($tenants->values());
    }

    /**
     * One workspace and everything inside it.
     */
    public function show(Tenant $tenant): JsonResponse
    {
        $members = User::where('tenant_id', $tenant->id)
            ->orderBy('name')
            ->get()
            ->map(fn(User $user) => [
                ...$user->only(['id', 'name', 'email', 'role']),
                'created_at' => $user->created_at?->toIso8601String(),
            ]);

        $clients = Client::where('tenant_id', $tenant->id)
            ->orderBy('name')
            ->get()
            ->map(fn(Client $client) => [
                ...$client->only(['id', 'name', 'phone', 'email']),
                'created_at' => $client->created_at?->toIso8601String(),
            ]);

        $bookings = Booking::with(['resource:id,name', 'client:id,name'])
            ->where('tenant_id', $tenant->id)
            ->latest()
            ->get();

        return response()->json([
            'tenant' => $this->serialize($tenant->loadCount($this->countOptions())),
            'members' => $members->values(),
            'clients' => $clients->values(),
            'bookings' => $bookings,
        ]);
    }

    /**
     * Create a workspace and, optionally, its first administrator account so
     * the new customer can sign in straight away.
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', 'unique:tenants,slug'],
            'locale' => ['sometimes', Rule::in(['en', 'fr', 'ar'])],
            'admin_name' => ['nullable', 'string', 'max:255'],
            'admin_email' => ['nullable', 'required_with:admin_password', 'email', 'max:255', 'unique:users,email'],
            'admin_password' => ['nullable', 'string', 'min:8'],
        ]);

        $tenant = DB::transaction(function () use ($data) {
            $tenant = Tenant::create([
                'name' => $data['name'],
                'slug' => $data['slug'],
                'locale' => $data['locale'] ?? 'fr',
                'status' => Tenant::STATUS_ACTIVE,
            ]);

            if (! empty($data['admin_email'])) {
                User::create([
                    'name' => $data['admin_name'] ?: $data['name'] . ' Admin',
                    'email' => $data['admin_email'],
                    'password' => $data['admin_password'] ?? 'password',
                    'role' => 'admin',
                    'tenant_id' => $tenant->id,
                    'permissions' => User::ROLE_PERMISSIONS['admin'],
                ]);
            }

            return $tenant;
        });

        return response()->json(
            $this->serialize($tenant->loadCount($this->countOptions())),
            201,
        );
    }

    public function update(Request $request, Tenant $tenant): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'slug' => [
                'sometimes',
                'string',
                'max:255',
                'alpha_dash',
                Rule::unique('tenants', 'slug')->ignore($tenant->id),
            ],
            'locale' => ['sometimes', Rule::in(['en', 'fr', 'ar'])],
            'status' => ['sometimes', Rule::in(Tenant::STATUSES)],
        ]);

        $tenant->update($data);

        return response()->json(
            $this->serialize($tenant->loadCount($this->countOptions())),
        );
    }

    public function destroy(Tenant $tenant): JsonResponse
    {
        // Deleting a workspace cascades to its users, clients, resources and
        // bookings through the foreign keys.
        $tenant->delete();

        return response()->json(['message' => 'Deleted.']);
    }

    /**
     * Add an administrator account to a workspace that was created without one.
     */
    public function storeAdministrator(Request $request, Tenant $tenant): JsonResponse
    {
        $data = $request->validate([
            'name' => ['nullable', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        $user = User::create([
            'name' => $data['name'] ?: $tenant->name . ' Admin',
            'email' => $data['email'],
            'password' => $data['password'] ?? 'password',
            'role' => 'admin',
            'tenant_id' => $tenant->id,
            'permissions' => User::ROLE_PERMISSIONS['admin'],
        ]);

        return response()->json($user->only(['id', 'name', 'email', 'role']), 201);
    }

    /**
     * Count relations shown across the console. `admins_count` tells the UI
     * whether a workspace still needs its first administrator account.
     */
    private function countOptions(): array
    {
        return [
            'users',
            'clients',
            'resources',
            'bookings',
            'users as admins_count' => fn($query) => $query->where('role', 'admin'),
        ];
    }

    private function serialize(Tenant $tenant): array
    {
        return [
            ...$tenant->only(['id', 'name', 'slug', 'locale', 'status']),
            'users_count' => $tenant->users_count ?? 0,
            'clients_count' => $tenant->clients_count ?? 0,
            'resources_count' => $tenant->resources_count ?? 0,
            'bookings_count' => $tenant->bookings_count ?? 0,
            'has_admin' => ($tenant->admins_count ?? 0) > 0,
            'created_at' => $tenant->created_at?->toIso8601String(),
        ];
    }
}
