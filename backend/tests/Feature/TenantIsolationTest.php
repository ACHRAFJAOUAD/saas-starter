<?php

namespace Tests\Feature;

use App\Models\Resource;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class TenantIsolationTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    public function test_user_only_sees_resources_of_own_tenant(): void
    {
        $a = $this->makeTenant('a');
        $b = $this->makeTenant('b');
        Resource::create(['tenant_id' => $a->id, 'name' => 'A car', 'price_per_day' => 100]);
        Resource::create(['tenant_id' => $b->id, 'name' => 'B car', 'price_per_day' => 100]);

        Sanctum::actingAs($this->makeUser($a));

        $this->getJson('/api/resources')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonFragment(['name' => 'A car'])
            ->assertJsonMissing(['name' => 'B car']);
    }

    public function test_user_cannot_delete_resource_of_another_tenant(): void
    {
        $a = $this->makeTenant('a');
        $b = $this->makeTenant('b');
        $bCar = Resource::create(['tenant_id' => $b->id, 'name' => 'B car', 'price_per_day' => 100]);

        Sanctum::actingAs($this->makeUser($a, 'admin'));

        $this->deleteJson("/api/resources/{$bCar->id}")->assertNotFound();
        $this->assertDatabaseHas('resources', ['id' => $bCar->id]);
    }

    public function test_tenant_id_is_set_from_the_logged_in_user_not_the_request(): void
    {
        $a = $this->makeTenant('a');
        $b = $this->makeTenant('b');

        Sanctum::actingAs($this->makeUser($a, 'admin'));

        $this->postJson('/api/resources', [
            'name' => 'Sneaky car',
            'price_per_day' => 100,
            'tenant_id' => $b->id,
        ])->assertCreated();

        $this->assertDatabaseHas('resources', ['name' => 'Sneaky car', 'tenant_id' => $a->id]);
    }
}