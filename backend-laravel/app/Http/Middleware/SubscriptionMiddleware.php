<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class SubscriptionMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        if ($user->isBanned()) {
            return response()->json(['error' => 'Account suspended'], 403);
        }

        if (!$user->hasAccess()) {
            return response()->json([
                'error' => 'Subscription required',
                'subscription_status' => 'expired',
            ], 402);
        }

        return $next($request);
    }
}
