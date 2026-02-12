<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\PaymentLog;
use App\Services\PaymentGateway;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    /**
     * POST /payment/generate-qr
     * Generate KHQR for subscription payment
     */
    public function generateQr(Request $request)
    {
        $request->validate(['amount' => 'required|numeric|min:1']);

        $user = $request->user();
        $amount = (float) $request->amount;

        try {
            $gateway = new PaymentGateway();

            // Create order first
            $order = Order::create([
                'user_id' => $user->id,
                'app_id' => 0,
                'app_name' => 'AI Tools Subscription',
                'amount' => $amount,
                'currency' => 'USD',
                'status' => 'pending',
                'expires_at' => now()->addMinutes(15),
            ]);

            // Generate QR via ABA PayWay
            $qrData = $gateway->generateQr($order->id, $amount);

            // Create payment log
            $paymentLog = PaymentLog::create([
                'order_id' => $order->id,
                'tran_id' => $qrData['tran_id'] ?? null,
                'device_id' => $qrData['device_id'] ?? Str::random(10),
                'client_id' => $qrData['client_id'] ?? '',
                'hash' => $qrData['hash'] ?? '',
                'request_time' => now()->format('YmdHis'),
                'qr_string' => $qrData['qr_string'] ?? '',
                'amount' => $amount,
                'status' => 'pending',
            ]);

            return response()->json([
                'payment_id' => $paymentLog->id,
                'order_id' => $order->id,
                'qr_string' => $qrData['qr_string'] ?? '',
                'qr_image_url' => 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' . urlencode($qrData['qr_string'] ?? ''),
                'amount' => $amount,
            ]);
        } catch (\Exception $e) {
            \Log::error('Payment QR generation error: ' . $e->getMessage());
            return response()->json(['error' => 'Payment initialization failed'], 500);
        }
    }

    /**
     * POST /payment/check-status
     * Check payment status and activate subscription if paid
     */
    public function checkStatus(Request $request)
    {
        $request->validate(['payment_log_id' => 'required|string']);

        $user = $request->user();

        $paymentLog = PaymentLog::where('id', $request->payment_log_id)->first();

        if (!$paymentLog) {
            return response()->json(['error' => 'Payment not found'], 404);
        }

        $order = Order::where('id', $paymentLog->order_id)
            ->where('user_id', $user->id)
            ->first();

        if (!$order) {
            return response()->json(['error' => 'Order not found'], 404);
        }

        // Already paid
        if ($order->status === 'paid') {
            return response()->json([
                'status' => 'approved',
                'payment_id' => $paymentLog->id,
            ]);
        }

        try {
            $gateway = new PaymentGateway();
            $status = $gateway->checkStatus($paymentLog->tran_id);

            $paymentLog->update(['status_text' => $status]);

            if ($status === 'approved') {
                $paymentLog->update(['status' => 'paid']);

                $order->update([
                    'status' => 'paid',
                    'paid_at' => now(),
                    'expires_at' => now()->addDays(30),
                ]);
            }

            return response()->json([
                'status' => $status,
                'payment_id' => $paymentLog->id,
            ]);
        } catch (\Exception $e) {
            \Log::error('Payment status check error: ' . $e->getMessage());
            return response()->json(['error' => 'Status check failed'], 500);
        }
    }
}
