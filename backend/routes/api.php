<?php

use App\Http\Controllers\Api\AuthController;
use App\Models\Resource;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Temporary route to prove tenant isolation over HTTP
    Route::get('/resources', fn () => Resource::all());
});