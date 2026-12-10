<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class RoleAccessTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    private array $payload = ['name' => 'New car', 'price_per_day' => 150];

    public function test_guest_gets_401(): void
    {
        $this->getJson('/api/resources')->assertUnauthorized();
    }

    public function test_staff_cannot_create_resources(): void
    {
        Sanctum::actingAs($this->makeUser($this->makeTenant(), 'staff'));

        $this->postJson('/api/resources', $this->payload)->assertForbidden();
    }

    public function test_manager_can_create_resources(): void
    {
        Sanctum::actingAs($this->makeUser($this->makeTenant(), 'manager'));

        $this->postJson('/api/resources', $this->payload)->assertCreated();
    }

    public function test_staff_can_view_resources(): void
    {
        Sanctum::actingAs($this->makeUser($this->makeTenant(), 'staff'));

        $this->getJson('/api/resources')->assertOk();
    }
}