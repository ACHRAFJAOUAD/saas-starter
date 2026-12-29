<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    public function test_a_member_can_view_their_profile(): void
    {
        $user = $this->makeUser($this->makeTenant(), 'manager');
        Sanctum::actingAs($user);

        $this->getJson('/api/profile')
            ->assertOk()
            ->assertJsonPath('email', $user->email)
            ->assertJsonPath('role', 'manager');
    }

    public function test_a_member_can_change_their_name_but_not_their_email(): void
    {
        $user = $this->makeUser($this->makeTenant(), 'staff');
        Sanctum::actingAs($user);

        $this->putJson('/api/profile', [
            'name' => 'New Name',
            'email' => 'hacked@example.test',
        ])
            ->assertOk()
            ->assertJsonPath('name', 'New Name');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'New Name',
            'email' => $user->email,
        ]);
    }

    public function test_password_change_requires_the_current_password(): void
    {
        $user = $this->makeUser($this->makeTenant(), 'staff');
        Sanctum::actingAs($user);

        $this->putJson('/api/profile/password', [
            'current_password' => 'wrong-password',
            'password' => 'brand-new-pass',
            'password_confirmation' => 'brand-new-pass',
        ])->assertStatus(422)->assertJsonValidationErrors('current_password');
    }

    public function test_password_change_requires_a_matching_confirmation(): void
    {
        $user = $this->makeUser($this->makeTenant(), 'staff');
        Sanctum::actingAs($user);

        $this->putJson('/api/profile/password', [
            'current_password' => 'password',
            'password' => 'brand-new-pass',
            'password_confirmation' => 'different-pass',
        ])->assertStatus(422)->assertJsonValidationErrors('password');
    }

    public function test_a_member_can_change_their_password(): void
    {
        $user = $this->makeUser($this->makeTenant(), 'staff');
        Sanctum::actingAs($user);

        $this->putJson('/api/profile/password', [
            'current_password' => 'password',
            'password' => 'brand-new-pass',
            'password_confirmation' => 'brand-new-pass',
        ])->assertOk();

        $this->assertTrue(Hash::check('brand-new-pass', $user->fresh()->password));
    }
}
