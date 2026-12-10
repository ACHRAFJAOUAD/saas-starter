<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Client;
use App\Models\Resource;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesTenants;
use Tests\TestCase;

class BookingOverlapTest extends TestCase
{
    use CreatesTenants, RefreshDatabase;

    private function book(int $resourceId, int $clientId, int $from, int $to)
    {
        return $this->postJson('/api/bookings', [
            'resource_id' => $resourceId,
            'client_id' => $clientId,
            'start_date' => now()->addDays($from)->toDateString(),
            'end_date' => now()->addDays($to)->toDateString(),
        ]);
    }

    private function setupAgency(string $slug = 'a'): array
    {
        $tenant = $this->makeTenant($slug);
        $resource = Resource::create(['tenant_id' => $tenant->id, 'name' => 'Car', 'price_per_day' => 100]);
        $client = Client::create(['tenant_id' => $tenant->id, 'name' => 'Client']);

        return [$tenant, $resource, $client];
    }

    public function test_valid_booking_is_created_with_server_side_price(): void
    {
        [$tenant, $resource, $client] = $this->setupAgency();
        Sanctum::actingAs($this->makeUser($tenant, 'staff'));

        $this->book($resource->id, $client->id, 10, 12)
            ->assertCreated()
            ->assertJsonPath('total_price', '300.00');
    }

    public function test_overlapping_booking_is_rejected(): void
    {
        [$tenant, $resource, $client] = $this->setupAgency();
        Sanctum::actingAs($this->makeUser($tenant, 'staff'));

        $this->book($resource->id, $client->id, 10, 12)->assertCreated();
        $this->book($resource->id, $client->id, 11, 13)->assertStatus(422);
    }

    public function test_adjacent_booking_is_allowed(): void
    {
        [$tenant, $resource, $client] = $this->setupAgency();
        Sanctum::actingAs($this->makeUser($tenant, 'staff'));

        $this->book($resource->id, $client->id, 10, 12)->assertCreated();
        $this->book($resource->id, $client->id, 13, 14)->assertCreated();
    }

    public function test_cancelled_booking_does_not_block_the_dates(): void
    {
        [$tenant, $resource, $client] = $this->setupAgency();
        Booking::create([
            'tenant_id' => $tenant->id,
            'resource_id' => $resource->id,
            'client_id' => $client->id,
            'start_date' => now()->addDays(10)->toDateString(),
            'end_date' => now()->addDays(12)->toDateString(),
            'status' => 'cancelled',
            'total_price' => 300,
        ]);
        Sanctum::actingAs($this->makeUser($tenant, 'staff'));

        $this->book($resource->id, $client->id, 10, 12)->assertCreated();
    }

    public function test_cannot_book_a_resource_of_another_tenant(): void
    {
        [$tenantA, $resourceA] = $this->setupAgency('a');
        [$tenantB, , $clientB] = $this->setupAgency('b');
        Sanctum::actingAs($this->makeUser($tenantB, 'staff'));

        $this->book($resourceA->id, $clientB->id, 10, 12)->assertStatus(422);
    }
}