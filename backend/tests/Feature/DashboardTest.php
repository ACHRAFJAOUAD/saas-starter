<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Client;
use App\Models\Resource;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    public function test_dashboard_requires_authentication(): void
    {
        $this->getJson('/api/dashboard')->assertUnauthorized();
    }

    public function test_dashboard_returns_only_tenant_scoped_data(): void
    {
        $a = $this->makeTenant('a');
        $b = $this->makeTenant('b');

        // Tenant A data
        $resourceA = Resource::create([
            'tenant_id' => $a->id,
            'name' => 'A car',
            'price_per_day' => 100,
        ]);
        $clientA = Client::create([
            'tenant_id' => $a->id,
            'name' => 'Alice',
        ]);
        Booking::create([
            'tenant_id' => $a->id,
            'resource_id' => $resourceA->id,
            'client_id' => $clientA->id,
            'start_date' => now()->addDays(2)->toDateString(),
            'end_date' => now()->addDays(4)->toDateString(),
            'status' => 'confirmed',
            'total_price' => 300,
        ]);

        // Tenant B data that must never leak into tenant A's dashboard
        $resourceB = Resource::create([
            'tenant_id' => $b->id,
            'name' => 'B car',
            'price_per_day' => 100,
        ]);
        $clientB = Client::create([
            'tenant_id' => $b->id,
            'name' => 'Bob',
        ]);
        Booking::create([
            'tenant_id' => $b->id,
            'resource_id' => $resourceB->id,
            'client_id' => $clientB->id,
            'start_date' => now()->addDay()->toDateString(),
            'end_date' => now()->addDays(3)->toDateString(),
            'status' => 'confirmed',
            'total_price' => 300,
        ]);

        Sanctum::actingAs($this->makeUser($a));

        $this->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('tenant.slug', 'a')
            ->assertJsonPath('stats.total_bookings', 1)
            ->assertJsonPath('stats.upcoming_bookings', 1)
            ->assertJsonPath('stats.completed_bookings', 0)
            ->assertJsonPath('stats.total_clients', 1)
            ->assertJsonPath('stats.total_resources', 1)
            ->assertJsonCount(1, 'recent_bookings')
            ->assertJsonCount(1, 'upcoming_bookings')
            ->assertJsonMissing(['name' => 'B car'])
            ->assertJsonMissing(['name' => 'Bob']);
    }
}
