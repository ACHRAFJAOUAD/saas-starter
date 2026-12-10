<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Resource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class BookingController extends Controller
{
    public function index()
    {
        return Booking::with(['resource:id,name', 'client:id,name'])
            ->latest()
            ->get();
    }

    public function store(Request $request): JsonResponse
    {
        $tenantId = $request->user()->tenant_id;

        // The exists rules are limited to the user's own tenant.
        // A plain "exists:resources,id" would ignore the tenant scope.
        $data = $request->validate([
            'resource_id' => ['required', Rule::exists('resources', 'id')->where('tenant_id', $tenantId)],
            'client_id' => ['required', Rule::exists('clients', 'id')->where('tenant_id', $tenantId)],
            'start_date' => ['required', 'date', 'after_or_equal:today'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'notes' => ['nullable', 'string'],
        ]);

        $booking = DB::transaction(function () use ($data) {
            // Lock the resource row so two requests can't book the same dates at once
            $resource = Resource::lockForUpdate()->findOrFail($data['resource_id']);

            if ($resource->status !== 'available') {
                throw ValidationException::withMessages([
                    'resource_id' => ['This resource is not available.'],
                ]);
            }

            // Two date ranges overlap when each starts before the other ends
            $overlap = Booking::where('resource_id', $resource->id)
                ->where('status', '!=', 'cancelled')
                ->where('start_date', '<=', $data['end_date'])
                ->where('end_date', '>=', $data['start_date'])
                ->exists();

            if ($overlap) {
                throw ValidationException::withMessages([
                    'start_date' => ['This resource is already booked for these dates.'],
                ]);
            }

            $days = (int) Carbon::parse($data['start_date'])
                ->diffInDays(Carbon::parse($data['end_date'])) + 1;

            return Booking::create($data + [
                'status' => 'pending',
                'total_price' => $days * $resource->price_per_day,
            ]);
        });

        return response()->json($booking->load(['resource:id,name', 'client:id,name']), 201);
    }

    public function updateStatus(Request $request, Booking $booking): Booking
    {
        $data = $request->validate([
            'status' => ['required', 'in:pending,confirmed,cancelled,completed'],
        ]);

        $booking->update($data);

        return $booking;
    }

    public function destroy(Booking $booking): JsonResponse
    {
        $booking->delete();

        return response()->json(['message' => 'Deleted.']);
    }
}