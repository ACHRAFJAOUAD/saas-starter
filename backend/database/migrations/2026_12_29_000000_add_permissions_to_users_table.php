<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Per-member permission list, e.g. ["clients.read", "bookings.create"].
            $table->json('permissions')->nullable();
        });

        // Backfill existing members so nobody loses access they already had.
        $all = [
            'clients.read', 'clients.create', 'clients.update', 'clients.delete',
            'resources.read', 'resources.create', 'resources.update', 'resources.delete',
            'bookings.read', 'bookings.create', 'bookings.update', 'bookings.delete',
        ];
        $staff = ['clients.read', 'clients.create', 'resources.read', 'bookings.read', 'bookings.create'];

        DB::table('users')
            ->whereIn('role', ['admin', 'manager'])
            ->update(['permissions' => json_encode($all)]);

        DB::table('users')
            ->where('role', 'staff')
            ->update(['permissions' => json_encode($staff)]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('permissions');
        });
    }
};
