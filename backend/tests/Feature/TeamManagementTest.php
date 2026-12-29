<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class TeamManagementTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    public function test_only_admins_can_list_the_team(): void
    {
        $tenant = $this->makeTenant();

        Sanctum::actingAs($this->makeUser($tenant, 'manager'));
        $this->getJson('/api/users')->assertForbidden();

        Sanctum::actingAs($this->makeUser($tenant, 'staff'));
        $this->getJson('/api/users')->assertForbidden();
    }

    public function test_admin_lists_only_their_own_tenant_members(): void
    {
        $tenant = $this->makeTenant('a');
        $other = $this->makeTenant('b');

        $admin = $this->makeUser($tenant, 'admin');
        $this->makeUser($tenant, 'staff');
        $this->makeUser($other, 'staff');

        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/users')->assertOk();

        $this->assertCount(2, $response->json());
    }

    public function test_admin_can_create_a_member_in_their_tenant(): void
    {
        $tenant = $this->makeTenant();
        Sanctum::actingAs($this->makeUser($tenant, 'admin'));

        $this->postJson('/api/users', [
            'name' => 'Sam Staff',
            'email' => 'sam@example.test',
            'password' => 'secret-password',
            'role' => 'staff',
        ])
            ->assertCreated()
            ->assertJsonPath('name', 'Sam Staff')
            ->assertJsonPath('role', 'staff')
            ->assertJsonMissingPath('password');

        $this->assertDatabaseHas('users', [
            'email' => 'sam@example.test',
            'tenant_id' => $tenant->id,
            'role' => 'staff',
        ]);
    }

    public function test_duplicate_email_is_rejected(): void
    {
        $tenant = $this->makeTenant();
        $admin = $this->makeUser($tenant, 'admin');
        Sanctum::actingAs($admin);

        $this->postJson('/api/users', [
            'name' => 'Duplicate',
            'email' => $admin->email,
            'password' => 'secret-password',
            'role' => 'staff',
        ])->assertStatus(422)->assertJsonValidationErrors('email');
    }

    public function test_admin_cannot_demote_themselves(): void
    {
        $tenant = $this->makeTenant();
        $admin = $this->makeUser($tenant, 'admin');
        Sanctum::actingAs($admin);

        $this->putJson("/api/users/{$admin->id}", ['role' => 'staff'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('role');
    }

    public function test_admin_cannot_delete_themselves(): void
    {
        $tenant = $this->makeTenant();
        $admin = $this->makeUser($tenant, 'admin');
        Sanctum::actingAs($admin);

        $this->deleteJson("/api/users/{$admin->id}")->assertStatus(422);

        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }

    public function test_admin_can_delete_another_member(): void
    {
        $tenant = $this->makeTenant();
        $admin = $this->makeUser($tenant, 'admin');
        $member = $this->makeUser($tenant, 'staff');
        Sanctum::actingAs($admin);

        $this->deleteJson("/api/users/{$member->id}")->assertOk();

        $this->assertDatabaseMissing('users', ['id' => $member->id]);
    }

    public function test_admin_cannot_touch_another_tenants_member(): void
    {
        $tenant = $this->makeTenant('a');
        $other = $this->makeTenant('b');
        $admin = $this->makeUser($tenant, 'admin');
        $outsider = $this->makeUser($other, 'staff');
        Sanctum::actingAs($admin);

        $this->putJson("/api/users/{$outsider->id}", ['name' => 'Hacked'])
            ->assertNotFound();

        $this->deleteJson("/api/users/{$outsider->id}")->assertNotFound();
    }

    public function test_admin_resetting_a_password_revokes_that_members_tokens(): void
    {
        $tenant = $this->makeTenant();
        $admin = $this->makeUser($tenant, 'admin');
        $member = $this->makeUser($tenant, 'staff');
        $member->createToken('api');

        Sanctum::actingAs($admin);

        $this->putJson("/api/users/{$member->id}", ['password' => 'new-secret-pass'])
            ->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }
}
