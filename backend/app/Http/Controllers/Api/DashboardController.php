<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Client;
use App\Models\Resource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    /**
     * Return the authenticated user's tenant-scoped dashboard summary.
     *
     * Every query below runs through the global TenantScope, so the data is
     * automatically limited to the tenant of the logged-in user.
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        $today = Carbon::today();

        $stats = [
            'total_bookings' => Booking::count(),
            'upcoming_bookings' => Booking::where('start_date', '>=', $today)
                ->whereIn('status', ['pending', 'confirmed'])
                ->count(),
            'completed_bookings' => Booking::where('status', 'completed')->count(),
            'total_clients' => Client::count(),
            'total_resources' => Resource::count(),
        ];

        $recentBookings = Booking::with(['resource:id,name', 'client:id,name'])
            ->latest()
            ->limit(5)
            ->get();

        $upcomingBookings = Booking::with(['resource:id,name', 'client:id,name'])
            ->where('start_date', '>=', $today)
            ->whereIn('status', ['pending', 'confirmed'])
            ->orderBy('start_date')
            ->limit(5)
            ->get();

        return response()->json([
            'tenant' => $user->tenant?->only(['id', 'name', 'slug', 'locale']),
            'stats' => $stats,
            'recent_bookings' => $recentBookings,
            'upcoming_bookings' => $upcomingBookings,
        ]);
    }
}
