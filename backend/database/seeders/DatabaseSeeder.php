<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Client;
use App\Models\Resource;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $agencies = [
            ['Atlas Car Rental', 'atlas'],
            ['Sahara Bike Tours', 'sahara'],
        ];

        foreach ($agencies as [$name, $slug]) {
            $tenant = Tenant::create(['name' => $name, 'slug' => $slug]);

            foreach (['admin', 'manager', 'staff'] as $role) {
                User::create([
                    'name' => ucfirst($role).' '.ucfirst($slug),
                    'email' => "{$role}@{$slug}.test",
                    'password' => 'password',
                    'role' => $role,
                    'tenant_id' => $tenant->id,
                ]);
            }

            $resources = collect(range(1, 3))->map(fn ($i) => Resource::create([
                'tenant_id' => $tenant->id,
                'name' => "{$name} Item {$i}",
                'price_per_day' => 100 * $i,
            ]));

            $clients = collect(range(1, 3))->map(fn ($i) => Client::create([
                'tenant_id' => $tenant->id,
                'name' => "Client {$i} ({$slug})",
                'phone' => '0600000'.$i.'00',
            ]));

            Booking::create([
                'tenant_id' => $tenant->id,
                'resource_id' => $resources[0]->id,
                'client_id' => $clients[0]->id,
                'start_date' => now()->addDays(1),
                'end_date' => now()->addDays(3),
                'status' => 'confirmed',
                'total_price' => 200,
            ]);
        }

        // The platform's own team — they run the SaaS console and are not
        // attached to any tenant.
        $this->call(PlatformTeamSeeder::class);
    }
}