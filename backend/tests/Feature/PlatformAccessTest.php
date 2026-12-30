<?php

namespace Tests\Feature;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class PlatformAccessTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    private function platformUser(string $role = 'admin'): User
    {
        return User::factory()->create([
            'tenant_id' => null,
            'role' => 'staff',
            'platform_role' => $role,
        ]);
    }

    public function test_tenant_admin_cannot_reach_the_platform_console(): void
    {
        Sanctum::actingAs($this->makeUser($this->makeTenant(), 'admin'));

        $this->getJson('/api/platform/overview')->assertForbidden();
        $this->getJson('/api/platform/tenants')->assertForbidden();
    }

    public function test_platform_member_cannot_reach_tenant_modules(): void
    {
        Sanctum::actingAs($this->platformUser());

        $this->getJson('/api/dashboard')->assertForbidden();
        $this->getJson('/api/clients')->assertForbidden();
    }

    public function test_platform_admin_overviews_every_tenant(): void
    {
        $this->makeTenant('atlas');
        $this->makeTenant('sahara');

        Sanctum::actingAs($this->platformUser('admin'));

        $this->getJson('/api/platform/overview')
            ->assertOk()
            ->assertJson(['tenants' => 2, 'active_tenants' => 2]);

        $this->getJson('/api/platform/tenants')->assertOk()->assertJsonCount(2);
    }

    public function test_platform_staff_cannot_create_tenants(): void
    {
        Sanctum::actingAs($this->platformUser('staff'));

        $this->postJson('/api/platform/tenants', [
            'name' => 'New Co',
            'slug' => 'new-co',
        ])->assertForbidden();
    }

    public function test_platform_manager_can_create_a_tenant_with_its_admin_account(): void
    {
        Sanctum::actingAs($this->platformUser('manager'));

        $this->postJson('/api/platform/tenants', [
            'name' => 'New Co',
            'slug' => 'new-co',
            'admin_name' => 'New Owner',
            'admin_email' => 'owner@new-co.test',
            'admin_password' => 'secret123',
        ])->assertCreated()->assertJsonPath('slug', 'new-co');

        $admin = User::where('email', 'owner@new-co.test')->firstOrFail();
        $this->assertSame('admin', $admin->role);
        $this->assertNotNull($admin->tenant_id);
    }

    public function test_suspended_tenant_members_cannot_sign_in(): void
    {
        $tenant = $this->makeTenant('atlas');
        User::factory()->create([
            'name' => 'Atlas Admin',
            'email' => 'member@atlas.test',
            'tenant_id' => $tenant->id,
            'role' => 'admin',
        ]);

        $credentials = ['email' => 'member@atlas.test', 'password' => 'password'];
        $this->postJson('/api/login', $credentials)->assertOk();

        Sanctum::actingAs($this->platformUser('admin'));
        $this->putJson("/api/platform/tenants/{$tenant->id}", ['status' => 'suspended'])
            ->assertOk()
            ->assertJsonPath('status', 'suspended');

        $this->postJson('/api/login', $credentials)->assertStatus(422);
    }

    public function test_platform_admin_cannot_delete_their_own_account(): void
    {
        $admin = $this->platformUser('admin');
        Sanctum::actingAs($admin);

        $this->deleteJson("/api/platform/team/{$admin->id}")->assertStatus(422);
    }
}
