<?php

namespace App\Http\Controllers;

use App\Models\Admin;
use App\Models\Order;
use App\Models\SmtpSetting;
use App\Models\User;
use App\Models\UserRole;
use App\Models\UserStatus;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class AdminController extends Controller
{
    /**
     * POST /admin/login
     */
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        $admin = Admin::where('username', $request->username)->first();

        if (!$admin || !Hash::check($request->password, $admin->password_hash)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }

        $token = $admin->createToken('admin-token', ['admin'])->plainTextToken;

        return response()->json([
            'token' => $token,
            'admin' => [
                'id' => $admin->id,
                'username' => $admin->username,
            ],
        ]);
    }

    /**
     * GET /admin/stats
     */
    public function stats()
    {
        $totalUsers = User::count();
        $activeSubscriptions = Order::where('status', 'paid')
            ->where('expires_at', '>', now())
            ->distinct('user_id')
            ->count('user_id');
        $bannedUsers = UserStatus::where('status', 'banned')->count();

        return response()->json([
            'total_users' => $totalUsers,
            'active_subscriptions' => $activeSubscriptions,
            'banned_users' => $bannedUsers,
        ]);
    }

    /**
     * GET /admin/users
     */
    public function users(Request $request)
    {
        $search = $request->query('search');

        $query = User::with(['role', 'status'])
            ->orderBy('created_at', 'desc');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('email', 'like', "%{$search}%")
                  ->orWhere('full_name', 'like', "%{$search}%");
            });
        }

        $users = $query->paginate(50);

        $users->getCollection()->transform(function ($user) {
            $activeOrder = Order::where('user_id', $user->id)
                ->where('status', 'paid')
                ->where('expires_at', '>', now())
                ->latest()
                ->first();

            return [
                'id' => $user->id,
                'email' => $user->email,
                'full_name' => $user->full_name,
                'role' => $user->role?->role ?? 'user',
                'status' => $user->status?->status ?? 'active',
                'is_banned' => $user->isBanned(),
                'banned_reason' => $user->status?->reason,
                'subscription_status' => $activeOrder ? 'active' : 'expired',
                'subscription_expires_at' => $activeOrder?->expires_at,
                'created_at' => $user->created_at,
            ];
        });

        return response()->json($users);
    }

    /**
     * GET /admin/users/{id}
     */
    public function userDetail(int $id)
    {
        $user = User::with(['role', 'status'])->findOrFail($id);

        $activeOrder = Order::where('user_id', $user->id)
            ->where('status', 'paid')
            ->where('expires_at', '>', now())
            ->latest()
            ->first();

        return response()->json([
            'id' => $user->id,
            'email' => $user->email,
            'full_name' => $user->full_name,
            'phone' => $user->phone,
            'avatar_url' => $user->avatar_url,
            'role' => $user->role?->role ?? 'user',
            'status' => $user->status?->status ?? 'active',
            'is_banned' => $user->isBanned(),
            'banned_reason' => $user->status?->reason,
            'subscription_status' => $activeOrder ? 'active' : 'expired',
            'subscription_expires_at' => $activeOrder?->expires_at,
            'created_at' => $user->created_at,
        ]);
    }

    /**
     * PATCH /admin/users/{id}
     */
    public function updateUser(Request $request, int $id)
    {
        $user = User::findOrFail($id);

        if ($request->has('is_banned')) {
            UserStatus::updateOrCreate(
                ['user_id' => (string) $user->id],
                [
                    'status' => $request->is_banned ? 'banned' : 'active',
                    'reason' => $request->banned_reason ?? null,
                ]
            );
        }

        if ($request->has('role')) {
            UserRole::updateOrCreate(
                ['user_id' => (string) $user->id],
                ['role' => $request->role]
            );
        }

        if ($request->has('subscription_expires_at')) {
            // Create or update a subscription order
            Order::updateOrCreate(
                ['user_id' => $user->id, 'status' => 'paid', 'app_name' => 'AI Tools Subscription'],
                [
                    'app_id' => 0,
                    'amount' => 4.99,
                    'status' => 'paid',
                    'paid_at' => now(),
                    'expires_at' => $request->subscription_expires_at,
                ]
            );
        }

        return response()->json(['success' => true]);
    }

    /**
     * GET /admin/smtp
     */
    public function getSmtp()
    {
        $settings = SmtpSetting::first();

        if (!$settings) {
            return response()->json([
                'host' => '', 'port' => 587, 'username' => '',
                'password_saved' => false, 'secure' => 'tls',
                'from_email' => '', 'from_name' => 'Ai Team', 'is_active' => false,
            ]);
        }

        return response()->json([
            'host' => $settings->host,
            'port' => $settings->port,
            'username' => $settings->username,
            'password_saved' => !empty($settings->password_encrypted),
            'secure' => $settings->secure,
            'from_email' => $settings->from_email,
            'from_name' => $settings->from_name,
            'is_active' => $settings->is_active,
        ]);
    }

    /**
     * POST /admin/smtp
     */
    public function saveSmtp(Request $request)
    {
        $data = $request->validate([
            'host' => 'required|string',
            'port' => 'required|integer',
            'username' => 'required|string',
            'password' => 'sometimes|string',
            'secure' => 'required|in:tls,ssl,none',
            'from_email' => 'required|email',
            'from_name' => 'sometimes|string',
            'is_active' => 'sometimes|boolean',
        ]);

        $settings = SmtpSetting::first();

        $updateData = [
            'host' => $data['host'],
            'port' => $data['port'],
            'username' => $data['username'],
            'secure' => $data['secure'],
            'from_email' => $data['from_email'],
            'from_name' => $data['from_name'] ?? 'Ai Team',
            'is_active' => $data['is_active'] ?? true,
        ];

        if (!empty($data['password'])) {
            $updateData['password_encrypted'] = encrypt($data['password']);
        }

        if ($settings) {
            $settings->update($updateData);
        } else {
            $updateData['password_encrypted'] = encrypt($data['password'] ?? '');
            SmtpSetting::create($updateData);
        }

        return response()->json(['success' => true]);
    }

    /**
     * POST /admin/smtp/test
     */
    public function testSmtp(Request $request)
    {
        $request->validate(['test_email' => 'required|email']);

        try {
            Mail::raw('This is a test email from Ai Team Tool Hub.', function ($message) use ($request) {
                $message->to($request->test_email)->subject('Ai Team - SMTP Test');
            });

            return response()->json(['success' => true, 'message' => 'Email sent']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * POST /admin/change-password
     */
    public function changePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:6',
        ]);

        // This uses admin auth
        $admin = Admin::first(); // Single admin model

        if (!Hash::check($request->current_password, $admin->password_hash)) {
            return response()->json(['error' => 'Current password is incorrect'], 422);
        }

        $admin->update(['password_hash' => Hash::make($request->new_password)]);

        return response()->json(['success' => true]);
    }
}
