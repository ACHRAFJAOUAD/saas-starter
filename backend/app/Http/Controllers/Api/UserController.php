<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    private const ROLES = ['admin', 'manager', 'staff'];

    public function index(Request $request)
    {
        return User::where('tenant_id', $request->user()->tenant_id)
            ->orderBy('name')
            ->get()
            ->map(fn(User $user) => $this->serialize($user));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in(self::ROLES)],
            'permissions' => ['sometimes', 'array'],
            'permissions.*' => [Rule::in(User::ALL_PERMISSIONS)],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
            'role' => $data['role'],
            'tenant_id' => $request->user()->tenant_id,
            'permissions' => $data['permissions']
                ?? User::ROLE_PERMISSIONS[$data['role']]
                ?? [],
        ]);

        return response()->json($this->serialize($user), 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $this->ensureSameTenant($request, $user);

        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => [
                'sometimes',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'password' => ['sometimes', 'nullable', 'string', 'min:8'],
            'role' => ['sometimes', Rule::in(self::ROLES)],
            'permissions' => ['sometimes', 'array'],
            'permissions.*' => [Rule::in(User::ALL_PERMISSIONS)],
        ]);

        // An admin cannot demote their own account through the team screen.
        if ($user->is($request->user()) && isset($data['role']) && $data['role'] !== 'admin') {
            throw ValidationException::withMessages([
                'role' => ['You cannot change your own role.'],
            ]);
        }

        if (array_key_exists('password', $data) && $data['password'] === null) {
            unset($data['password']);
        }

        $passwordChanged = ! empty($data['password']);

        $user->update($data);

        if ($passwordChanged) {
            // Force the affected member to sign in again everywhere.
            $user->tokens()->delete();
        }

        return response()->json($this->serialize($user));
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        $this->ensureSameTenant($request, $user);

        if ($user->is($request->user())) {
            return response()->json(
                ['message' => 'You cannot delete your own account.'],
                422,
            );
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'Deleted.']);
    }

    private function ensureSameTenant(Request $request, User $user): void
    {
        if ($user->tenant_id !== $request->user()->tenant_id) {
            abort(404);
        }
    }

    private function serialize(User $user): array
    {
        return [
            ...$user->only(['id', 'name', 'email', 'role']),
            'permissions' => $user->effectivePermissions(),
        ];
    }
}
