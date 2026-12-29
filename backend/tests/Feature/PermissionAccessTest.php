<?php

namespace Tests\Feature;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class PermissionAccessTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    private function makeMember(Tenant $tenant, string $role, ?array $permissions): User
    {
        return User::factory()->create([
            'tenant_id' => $tenant->id,
            'role' => $role,
            'permissions' => $permissions,
        ]);
    }

    public function test_member_without_permission_is_forbidden(): void
    {
        Sanctum::actingAs($this->makeMember($this->makeTenant(), 'staff', []));

        $this->getJson('/api/clients')->assertForbidden();
        $this->postJson('/api/clients', ['name' => 'Ada'])->assertForbidden();
    }

    public function test_member_with_read_permission_can_list_but_not_create(): void
    {
        Sanctum::actingAs($this->makeMember($this->makeTenant(), 'staff', ['clients.read']));

        $this->getJson('/api/clients')->assertOk();
        $this->postJson('/api/clients', ['name' => 'Ada'])->assertForbidden();
    }

    public function test_member_with_create_permission_can_create(): void
    {
        Sanctum::actingAs(
            $this->makeMember($this->makeTenant(), 'staff', ['clients.read', 'clients.create'])
        );

        $this->postJson('/api/clients', ['name' => 'Ada'])->assertCreated();
    }

    public function test_manager_defaults_to_full_access_when_permissions_unset(): void
    {
        Sanctum::actingAs($this->makeMember($this->makeTenant(), 'manager', null));

        $this->postJson('/api/resources', ['name' => 'Van', 'price_per_day' => 120])
            ->assertCreated();
    }

    public function test_admin_always_has_full_access(): void
    {
        Sanctum::actingAs($this->makeMember($this->makeTenant(), 'admin', []));

        $this->postJson('/api/resources', ['name' => 'Van', 'price_per_day' => 120])
            ->assertCreated();
    }

    public function test_admin_can_assign_permissions_when_creating_a_member(): void
    {
        $tenant = $this->makeTenant();
        Sanctum::actingAs($this->makeUser($tenant, 'admin'));

        $this->postJson('/api/users', [
            'name' => 'Sam Staff',
            'email' => 'sam@example.test',
            'password' => 'secret-password',
            'role' => 'staff',
            'permissions' => ['clients.read', 'bookings.read'],
        ])
            ->assertCreated()
            ->assertJsonPath('permissions', ['clients.read', 'bookings.read']);
    }

    public function test_admin_can_update_a_members_permissions(): void
    {
        $tenant = $this->makeTenant();
        $admin = $this->makeUser($tenant, 'admin');
        $member = $this->makeMember($tenant, 'staff', []);
        Sanctum::actingAs($admin);

        $this->putJson("/api/users/{$member->id}", [
            'permissions' => ['resources.read', 'resources.update'],
        ])
            ->assertOk()
            ->assertJsonPath('permissions', ['resources.read', 'resources.update']);
    }

    public function test_unknown_permission_is_rejected(): void
    {
        $tenant = $this->makeTenant();
        Sanctum::actingAs($this->makeUser($tenant, 'admin'));

        $this->postJson('/api/users', [
            'name' => 'Sam Staff',
            'email' => 'sam@example.test',
            'password' => 'secret-password',
            'role' => 'staff',
            'permissions' => ['clients.destroy'],
        ])->assertStatus(422)->assertJsonValidationErrors('permissions.0');
    }

    public function test_me_returns_the_members_effective_permissions(): void
    {
        Sanctum::actingAs($this->makeMember($this->makeTenant(), 'staff', ['clients.read']));

        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('permissions', ['clients.read']);
    }
}
