<?php

namespace Tests\Concerns;

use App\Models\Tenant;
use App\Models\User;

trait CreatesTenants
{
    protected function makeTenant(string $slug = 'a'): Tenant
    {
        return Tenant::create(['name' => strtoupper($slug), 'slug' => $slug]);
    }

    protected function makeUser(Tenant $tenant, string $role = 'admin'): User
    {
        return User::factory()->create([
            'tenant_id' => $tenant->id,
            'role' => $role,
        ]);
    }
}