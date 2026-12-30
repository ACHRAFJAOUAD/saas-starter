<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PlatformController;
use App\Http\Controllers\Api\PlatformUserController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ResourceController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Everyone logged in can view and update their own profile
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::put('/profile/password', [ProfileController::class, 'updatePassword']);

    // Platform console — the SaaS provider's own team. Each route is gated by a
    // platform capability, and non-members are rejected outright.
    Route::prefix('platform')->group(function () {
        Route::middleware('platform:tenants.read')
            ->get('/overview', [PlatformController::class, 'overview']);
        Route::middleware('platform:tenants.read')
            ->get('/tenants', [PlatformController::class, 'index']);
        Route::middleware('platform:tenants.read')
            ->get('/tenants/{tenant}', [PlatformController::class, 'show']);
        Route::middleware('platform:tenants.create')
            ->post('/tenants', [PlatformController::class, 'store']);
        Route::middleware('platform:tenants.update')
            ->put('/tenants/{tenant}', [PlatformController::class, 'update']);
        Route::middleware('platform:tenants.delete')
            ->delete('/tenants/{tenant}', [PlatformController::class, 'destroy']);
        Route::middleware('platform:tenants.update')
            ->post('/tenants/{tenant}/administrators', [PlatformController::class, 'storeAdministrator']);

        Route::middleware('platform:platform_team.read')
            ->get('/team', [PlatformUserController::class, 'index']);
        Route::middleware('platform:platform_team.manage')
            ->post('/team', [PlatformUserController::class, 'store']);
        Route::middleware('platform:platform_team.manage')
            ->put('/team/{user}', [PlatformUserController::class, 'update']);
        Route::middleware('platform:platform_team.manage')
            ->delete('/team/{user}', [PlatformUserController::class, 'destroy']);
    });

    // Workspace modules — members of a tenant only.
    Route::middleware('tenant')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'show']);

        // Reads — each module is gated by the member's <module>.read permission
        Route::middleware('permission:resources.read')
            ->get('/resources', [ResourceController::class, 'index']);
        Route::middleware('permission:clients.read')
            ->get('/clients', [ClientController::class, 'index']);
        Route::middleware('permission:bookings.read')
            ->get('/bookings', [BookingController::class, 'index']);

        // Creates
        Route::middleware('permission:resources.create')
            ->post('/resources', [ResourceController::class, 'store']);
        Route::middleware('permission:clients.create')
            ->post('/clients', [ClientController::class, 'store']);
        Route::middleware('permission:bookings.create')
            ->post('/bookings', [BookingController::class, 'store']);

        // Updates
        Route::middleware('permission:resources.update')
            ->put('/resources/{resource}', [ResourceController::class, 'update']);
        Route::middleware('permission:clients.update')
            ->put('/clients/{client}', [ClientController::class, 'update']);
        Route::middleware('permission:bookings.update')
            ->patch('/bookings/{booking}/status', [BookingController::class, 'updateStatus']);

        // Deletes
        Route::middleware('permission:resources.delete')
            ->delete('/resources/{resource}', [ResourceController::class, 'destroy']);
        Route::middleware('permission:clients.delete')
            ->delete('/clients/{client}', [ClientController::class, 'destroy']);
        Route::middleware('permission:bookings.delete')
            ->delete('/bookings/{booking}', [BookingController::class, 'destroy']);

        // Only admins: manage the workspace team
        Route::middleware('role:admin')->group(function () {
            Route::get('/users', [UserController::class, 'index']);
            Route::post('/users', [UserController::class, 'store']);
            Route::put('/users/{user}', [UserController::class, 'update']);
            Route::delete('/users/{user}', [UserController::class, 'destroy']);
        });
    });
});
