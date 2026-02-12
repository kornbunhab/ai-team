<?php

namespace App\Http\Controllers;

use App\Models\ApiKey;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class UserController extends Controller
{
    /**
     * GET /me/api-key
     */
    public function getApiKey(Request $request)
    {
        $apiKey = $request->user()->apiKey;

        if (!$apiKey) {
            return response()->json([
                'provider' => 'google',
                'is_saved' => false,
                'masked_key' => null,
            ]);
        }

        return response()->json([
            'provider' => $apiKey->provider ?? 'google',
            'is_saved' => true,
            'masked_key' => $apiKey->masked_key,
        ]);
    }

    /**
     * POST /me/api-key
     */
    public function saveApiKey(Request $request)
    {
        $request->validate(['api_key' => 'required|string|min:10']);

        ApiKey::updateOrCreate(
            ['user_id' => $request->user()->id],
            [
                'api_key' => encrypt($request->api_key),
                'provider' => 'google',
            ]
        );

        return response()->json(['success' => true]);
    }

    /**
     * POST /me/api-key/test
     */
    public function testApiKey(Request $request)
    {
        $apiKey = $request->user()->apiKey;

        if (!$apiKey) {
            return response()->json(['error' => 'No API key saved'], 404);
        }

        try {
            $key = decrypt($apiKey->api_key);
            $response = Http::withHeaders([
                'Content-Type' => 'application/json',
            ])->post("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={$key}", [
                'contents' => [['parts' => [['text' => 'Say hello']]]],
            ]);

            if ($response->successful()) {
                return response()->json(['success' => true, 'message' => 'Key is valid']);
            }

            return response()->json(['success' => false, 'message' => 'Key validation failed'], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Key test error'], 500);
        }
    }
}
