<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class PlatformTeamSeeder extends Seeder
{
    /**
     * Seed the platform's own team — the SaaS provider's staff who run the
     * console. These accounts are not attached to any tenant.
     */
    public function run(): void
    {
        foreach (User::PLATFORM_ROLES as $role) {
            User::updateOrCreate(
                ['email' => "{$role}@platform.test"],
                [
                    'name' => 'Platform '.ucfirst($role),
                    'password' => 'password',
                    'role' => 'staff',
                    'tenant_id' => null,
                    'platform_role' => $role,
                    'permissions' => [],
                ],
            );
        }
    }
}
