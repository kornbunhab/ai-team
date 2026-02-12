<?php

namespace App\Http\Controllers;

use App\Models\OtpCode;
use App\Models\User;
use App\Models\UserRole;
use App\Models\UserStatus;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    /**
     * POST /auth/send-otp
     */
    public function sendOtp(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        $email = strtolower($request->email);
        $code = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        // Invalidate old codes
        OtpCode::where('email', $email)->where('used', false)->update(['used' => true]);

        $type = User::where('email', $email)->exists() ? 'password_reset' : 'registration';

        OtpCode::create([
            'email' => $email,
            'code' => $code,
            'type' => $type,
            'expires_at' => now()->addMinutes(10),
        ]);

        // Send email (uses configured SMTP)
        try {
            Mail::raw("Your Ai Team verification code is: {$code}\n\nThis code expires in 10 minutes.", function ($message) use ($email) {
                $message->to($email)->subject('Ai Team - Verification Code');
            });
        } catch (\Exception $e) {
            \Log::error('OTP email failed: ' . $e->getMessage());
        }

        return response()->json(['success' => true, 'message' => 'OTP sent']);
    }

    /**
     * POST /auth/verify-otp
     */
    public function verifyOtp(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'code' => 'required|string|size:6',
            'password' => 'sometimes|string|min:6',
            'full_name' => 'sometimes|string|max:100',
        ]);

        $email = strtolower($request->email);

        $otp = OtpCode::where('email', $email)
            ->where('code', $request->code)
            ->where('used', false)
            ->where('expires_at', '>', now())
            ->latest()
            ->first();

        if (!$otp) {
            return response()->json(['error' => 'Invalid or expired OTP'], 422);
        }

        $otp->update(['used' => true]);

        // Find or create user
        $user = User::where('email', $email)->first();

        if (!$user) {
            if (!$request->password) {
                return response()->json(['error' => 'Password required for registration'], 422);
            }

            $user = User::create([
                'email' => $email,
                'password_hash' => Hash::make($request->password),
                'full_name' => $request->full_name ?? null,
                'email_verified_at' => now(),
            ]);

            // Assign default role
            UserRole::create(['user_id' => (string) $user->id, 'role' => 'user']);
            UserStatus::create(['user_id' => (string) $user->id, 'status' => 'active']);
        } else {
            $user->update(['email_verified_at' => now()]);
        }

        // Check if banned
        if ($user->isBanned()) {
            return response()->json(['error' => 'Account is banned', 'reason' => $user->status?->reason], 403);
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        // Subscription info
        $activeOrder = $user->subscriptions()->where('expires_at', '>', now())->latest()->first();

        return response()->json([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'email' => $user->email,
                'full_name' => $user->full_name,
                'role' => $user->role?->role ?? 'user',
                'is_banned' => $user->isBanned(),
            ],
            'subscription' => [
                'status' => $activeOrder ? 'active' : 'expired',
                'expires_at' => $activeOrder?->expires_at,
            ],
        ]);
    }

    /**
     * POST /auth/login
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', strtolower($request->email))->first();

        if (!$user || !Hash::check($request->password, $user->password_hash)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }

        if ($user->isBanned()) {
            return response()->json(['error' => 'Account is banned'], 403);
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        $activeOrder = $user->subscriptions()->where('expires_at', '>', now())->latest()->first();

        return response()->json([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'email' => $user->email,
                'full_name' => $user->full_name,
                'role' => $user->role?->role ?? 'user',
                'is_banned' => $user->isBanned(),
            ],
            'subscription' => [
                'status' => $activeOrder ? 'active' : 'expired',
                'expires_at' => $activeOrder?->expires_at,
            ],
        ]);
    }

    /**
     * POST /auth/signup
     */
    public function signup(Request $request)
    {
        $request->validate([
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'full_name' => 'sometimes|string|max:100',
        ]);

        $user = User::create([
            'email' => strtolower($request->email),
            'password_hash' => Hash::make($request->password),
            'full_name' => $request->full_name ?? null,
        ]);

        UserRole::create(['user_id' => (string) $user->id, 'role' => 'user']);
        UserStatus::create(['user_id' => (string) $user->id, 'status' => 'active']);

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'email' => $user->email,
                'full_name' => $user->full_name,
                'role' => 'user',
            ],
        ], 201);
    }

    /**
     * POST /auth/logout
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['success' => true]);
    }

    /**
     * GET /auth/me
     */
    public function me(Request $request)
    {
        $user = $request->user();
        $user->load(['role', 'status']);

        $activeOrder = $user->subscriptions()->where('expires_at', '>', now())->latest()->first();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'email' => $user->email,
                'full_name' => $user->full_name,
                'phone' => $user->phone,
                'avatar_url' => $user->avatar_url,
                'role' => $user->role?->role ?? 'user',
                'is_banned' => $user->isBanned(),
            ],
            'subscription' => [
                'status' => $activeOrder ? 'active' : 'expired',
                'expires_at' => $activeOrder?->expires_at,
            ],
        ]);
    }
}
