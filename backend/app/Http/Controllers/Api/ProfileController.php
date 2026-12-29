<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json($this->serialize($request->user()));
    }

    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        // Email stays read-only: it is the login identifier and is managed by
        // an administrator from the team screen, not by the member themselves.
        $user->update(['name' => $data['name']]);

        return response()->json($this->serialize($user));
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        if (! Hash::check($data['current_password'], $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['The current password is incorrect.'],
            ]);
        }

        $user->update(['password' => $data['password']]);

        // Sign out every other session, keeping the current one active.
        $currentToken = $user->currentAccessToken();

        $user->tokens()
            ->when(
                $currentToken,
                fn ($query) => $query->where('id', '!=', $currentToken->getKey()),
            )
            ->delete();

        return response()->json(['message' => 'Password updated.']);
    }

    private function serialize(User $user): array
    {
        return $user->only(['id', 'name', 'email', 'role', 'tenant_id']);
    }
}
