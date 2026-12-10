<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Resource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ResourceController extends Controller
{
    public function index()
    {
        return Resource::all();
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'price_per_day' => ['required', 'numeric', 'min:0'],
            'status' => ['sometimes', 'in:available,maintenance'],
        ]);

        return response()->json(Resource::create($data), 201);
    }

    public function update(Request $request, Resource $resource): Resource
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'price_per_day' => ['sometimes', 'numeric', 'min:0'],
            'status' => ['sometimes', 'in:available,maintenance'],
        ]);

        $resource->update($data);

        return $resource;
    }

    public function destroy(Resource $resource): JsonResponse
    {
        $resource->delete();

        return response()->json(['message' => 'Deleted.']);
    }
}