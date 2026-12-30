<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePlatformPermission
{
    /**
     * Allow the request only when the authenticated member belongs to the
     * platform team and holds every platform capability listed on the route
     * (e.g. `platform:tenants.update`).
     */
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        if (! $user->isPlatformMember()) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        foreach ($permissions as $permission) {
            if (! $user->hasPlatformPermission($permission)) {
                return response()->json(['message' => 'Forbidden.'], 403);
            }
        }

        return $next($request);
    }
}
