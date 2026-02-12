<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class PaymentGateway
{
    private string $merchantId;
    private string $apiKey;
    private string $apiUrl;

    public function __construct()
    {
        $this->merchantId = config('services.aba.merchant_id', env('ABA_PAYWAY_MERCHANT_ID', ''));
        $this->apiKey = config('services.aba.api_key', env('ABA_PAYWAY_API_KEY', ''));
        $this->apiUrl = config('services.aba.api_url', env('ABA_PAYWAY_API_URL', 'https://checkout-sandbox.payway.com.kh/api'));
    }

    /**
     * Generate a KHQR code for payment
     */
    public function generateQr(string $orderId, float $amount): array
    {
        $deviceId = Str::random(10);
        $clientId = "{$this->merchantId}-" . time();
        $requestTime = now()->format('YmdHis');

        // Build hash for ABA PayWay
        $hashStr = "{$requestTime}{$this->merchantId}{$orderId}{$amount}{$deviceId}";
        $hash = hash_hmac('sha256', $hashStr, $this->apiKey);

        $response = Http::asForm()->post("{$this->apiUrl}/purchase-qr", [
            'req_time' => $requestTime,
            'merchant_id' => $this->merchantId,
            'tran_id' => $orderId,
            'amount' => $amount,
            'device_id' => $deviceId,
            'hash' => $hash,
        ]);

        if (!$response->successful()) {
            throw new \Exception('ABA PayWay QR generation failed: ' . $response->body());
        }

        $data = $response->json();

        return [
            'tran_id' => $data['tran_id'] ?? $orderId,
            'device_id' => $deviceId,
            'client_id' => $clientId,
            'hash' => $hash,
            'qr_string' => $data['qr'] ?? $data['qr_string'] ?? '',
        ];
    }

    /**
     * Check payment status via ABA PayWay
     */
    public function checkStatus(string $tranId): string
    {
        $requestTime = now()->format('YmdHis');
        $hashStr = "{$requestTime}{$this->merchantId}{$tranId}";
        $hash = hash_hmac('sha256', $hashStr, $this->apiKey);

        $response = Http::asForm()->post("{$this->apiUrl}/check-transaction", [
            'req_time' => $requestTime,
            'merchant_id' => $this->merchantId,
            'tran_id' => $tranId,
            'hash' => $hash,
        ]);

        if (!$response->successful()) {
            throw new \Exception('ABA PayWay status check failed: ' . $response->body());
        }

        $data = $response->json();

        // ABA returns status: 0 = pending, 1 = approved, 2 = declined
        $statusMap = [
            0 => 'pending',
            1 => 'approved',
            2 => 'declined',
        ];

        return $statusMap[$data['status'] ?? 0] ?? 'pending';
    }
}
