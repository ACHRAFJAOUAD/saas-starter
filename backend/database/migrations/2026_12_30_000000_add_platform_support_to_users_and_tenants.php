<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Platform members (the SaaS provider's own team) live outside any
            // tenant: their `tenant_id` stays null and their platform role is
            // stored here (admin | manager | staff | null).
            $table->string('platform_role')->nullable();
        });

        Schema::table('tenants', function (Blueprint $table) {
            // active | suspended — suspended tenants keep their data but their
            // members are no longer expected to sign in.
            $table->string('status')->default('active');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('platform_role');
        });

        Schema::table('tenants', function (Blueprint $table) {
            $table->dropColumn('status');
        });
    }
};
