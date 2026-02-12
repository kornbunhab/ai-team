<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ToolController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// ── Auth (public) ──────────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('/send-otp', [AuthController::class, 'sendOtp']);
    Route::post('/verify-otp', [AuthController::class, 'verifyOtp']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/signup', [AuthController::class, 'signup']);
});

// ── Authenticated user routes ──────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // User API key management
    Route::get('/me/api-key', [UserController::class, 'getApiKey']);
    Route::post('/me/api-key', [UserController::class, 'saveApiKey']);
    Route::post('/me/api-key/test', [UserController::class, 'testApiKey']);

    // Tools (requires active subscription)
    Route::middleware('subscribed')->group(function () {
        Route::post('/tools/{slug}', [ToolController::class, 'generate']);
    });

    // Tool history (no subscription required to view)
    Route::get('/tools/history', [ToolController::class, 'history']);

    // Payment
    Route::post('/payment/generate-qr', [PaymentController::class, 'generateQr']);
    Route::post('/payment/check-status', [PaymentController::class, 'checkStatus']);
});

// ── Admin routes ───────────────────────────────────────────
Route::prefix('admin')->group(function () {
    Route::post('/login', [AdminController::class, 'login']);

    Route::middleware(['auth:sanctum', 'admin'])->group(function () {
        Route::get('/stats', [AdminController::class, 'stats']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::get('/users/{id}', [AdminController::class, 'userDetail']);
        Route::patch('/users/{id}', [AdminController::class, 'updateUser']);
        Route::get('/smtp', [AdminController::class, 'getSmtp']);
        Route::post('/smtp', [AdminController::class, 'saveSmtp']);
        Route::post('/smtp/test', [AdminController::class, 'testSmtp']);
        Route::post('/change-password', [AdminController::class, 'changePassword']);
    });
});
