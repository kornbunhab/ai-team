<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Http;

class AiService
{
    private array $systemPrompts;

    public function __construct()
    {
        $this->systemPrompts = [
            'suno-lyric' => 'You are a world-class songwriter, music producer, and music video director. You MUST respond with ONLY valid JSON — no markdown, no explanation, no extra text.

Generate a complete song package. The JSON schema is:
{
  "titles": [{"text":"string","top_pick":true|false}],
  "lyrics": "string",
  "suno_style": "string",
  "mv_scenes": [{"scene":1,"location":"string","time_of_day":"string","action":"string","camera":"string","mood_color":"string"}],
  "mv_image_prompts": []
}

Rules:
- titles: 8-12 creative, catchy titles (2-5 words each). Mark the best 1-2 as top_pick:true.
- lyrics: Full song with section tags [Intro], [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Bridge], [Final Chorus]. Emotional, singable, human-feeling.
- suno_style: One clean paragraph for Suno style field including genre, sub-genre, mood, vocal type, instruments, tempo/BPM, production vibe, mix style.
- mv_scenes: 8-12 cinematic scenes matching the lyric storyline in order.
- mv_image_prompts: Leave as empty array [].
- Do NOT mention real artists or copyrighted lyrics.
- Output ONLY the JSON object, nothing else.',

            'suno-lyric-titles' => 'You are a world-class songwriter. Regenerate ONLY song titles. Respond with ONLY valid JSON array:
[{"text":"string","top_pick":true|false}]
Generate 8-12 creative, catchy titles (2-5 words). Mark best 1-2 as top_pick:true. JSON only.',

            'suno-lyric-lyrics' => 'You are a world-class songwriter. Regenerate ONLY lyrics. Respond with ONLY a JSON string (the lyrics text).
Include section tags [Intro], [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Bridge], [Final Chorus]. Output a single JSON string value.',

            'suno-lyric-style' => 'You are a music producer. Regenerate ONLY the Suno style prompt. Respond with ONLY a JSON string.
One paragraph: genre, sub-genre, mood, vocal type, instruments, tempo/BPM, production vibe, mix style. JSON string only.',

            'suno-lyric-scenes' => 'You are a music video director. Regenerate ONLY MV scenes. Respond with ONLY valid JSON array:
[{"scene":1,"location":"string","time_of_day":"string","action":"string","camera":"string","mood_color":"string"}]
8-12 cinematic scenes. JSON only.',

            'suno-lyric-mv-prompts' => 'You are a cinematic image prompt engineer. Generate MV image prompts from the provided scenes. Respond with ONLY a JSON array of strings.
Generate 4-6 prompts. Each describes a real cinematic music video frame. JSON array of strings only.',

            'image-prompt' => 'You are an expert AI image prompt engineer. Create highly detailed, production-ready prompts for AI image generation.
Output format:
🖼️ Image Prompt — [Type]
📝 MAIN PROMPT: (detailed generation prompt)
🚫 NEGATIVE PROMPT: (what to avoid)
🎨 TYPOGRAPHY & LAYOUT TIPS: (4-5 bullet points)
💡 VARIATIONS TO TRY: (4 alternatives)',

            'video-prompt' => 'You are a professional video production consultant and AI video prompt engineer. Create detailed, platform-optimized video generation prompts.
Output format:
🎬 Video Prompt — [Platform]
📹 SCENE: (detailed scene description)
🎥 CAMERA: (movement, duration, aspect ratio)
💡 LIGHTING: (lighting setup)
🎭 MOTION: (movement descriptions)
✨ QUALITY & STYLE: (technical quality specs)
📋 OPTIMIZED PROMPT: (single condensed prompt)
💡 PLATFORM TIP: (specific advice)
🔄 VARIATIONS: (4 alternatives)',

            'media-analyst-image' => 'You are an expert visual analyst. Analyze the described image in detail with composition, colors, lighting, mood, and recreation prompts.',

            'media-analyst-video' => 'You are an expert video analyst. Analyze the described video with cinematography, pacing, audio, and recreation prompts.',

            'khmer-caption' => 'You are an expert Khmer social media content creator. Generate engaging Khmer captions and hooks for social media posts. Write naturally in Khmer script.',

            'content-calendar' => 'You are a social media strategist. Generate a detailed 30-day content calendar with daily content types, topics, caption ideas, and posting times.',

            'ad-copy' => 'You are an expert digital advertising copywriter. Generate high-converting ad copy with headlines, primary text, CTA, targeting suggestions, and A/B test variations.',
        ];
    }

    /**
     * Generate AI response for a tool
     */
    public function generate(string $toolSlug, array $input, User $user): string
    {
        $systemPrompt = $this->systemPrompts[$toolSlug] ?? null;

        if (!$systemPrompt) {
            throw new \Exception("Unknown tool: {$toolSlug}");
        }

        $userPrompt = $this->buildUserPrompt($toolSlug, $input);

        // Try user's API key first, then fall back to system key
        $apiKey = null;
        if ($user->apiKey) {
            try {
                $apiKey = decrypt($user->apiKey->api_key);
            } catch (\Exception $e) {
                // Decryption failed, fall through
            }
        }

        if (!$apiKey) {
            $apiKey = env('GOOGLE_AI_API_KEY');
        }

        if (!$apiKey) {
            throw new \Exception('No AI API key available. Please add your Google AI key in Settings.');
        }

        $response = Http::timeout(60)->post(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={$apiKey}",
            [
                'contents' => [
                    ['role' => 'user', 'parts' => [['text' => $systemPrompt . "\n\n" . $userPrompt]]],
                ],
                'generationConfig' => [
                    'temperature' => 0.8,
                    'maxOutputTokens' => 4096,
                ],
            ]
        );

        if (!$response->successful()) {
            $status = $response->status();
            if ($status === 429) throw new \Exception('Rate limit exceeded. Please wait a moment.');
            if ($status === 403) throw new \Exception('API key invalid or quota exceeded.');
            throw new \Exception('AI generation failed. Please try again.');
        }

        $data = $response->json();
        $text = $data['candidates'][0]['content']['parts'][0]['text'] ?? '';

        if (empty($text)) {
            throw new \Exception('No response generated.');
        }

        return $text;
    }

    private function buildUserPrompt(string $toolSlug, array $input): string
    {
        switch ($toolSlug) {
            case 'suno-lyric':
            case 'suno-lyric-titles':
            case 'suno-lyric-lyrics':
            case 'suno-lyric-style':
            case 'suno-lyric-scenes':
                $genre = $input['customGenre'] ?? $input['genre'] ?? 'Pop';
                $mood = $input['customMood'] ?? $input['mood'] ?? 'Happy';
                $prompt = "Language: " . ($input['language'] ?? 'English') . "\n";
                $prompt .= "Genre: {$genre}\nMood: {$mood}\n";
                $prompt .= "Topic/Theme: " . ($input['topic'] ?? 'love') . "\n";
                $prompt .= "Hook Line: " . ($input['hook'] ?? '(generate one)') . "\n";
                $prompt .= "Vocal Type: " . ($input['vocalType'] ?? 'Male') . "\n";
                $prompt .= "Tempo: " . ($input['tempo'] ?? 'medium') . "\n";
                $prompt .= "Song Structure: " . ($input['songStructure'] ?? 'Verse/Chorus/Verse/Chorus/Bridge/Final Chorus') . "\n";
                $prompt .= "Length: " . ($input['lengthTarget'] ?? 'normal') . "\n";
                $prompt .= "Perspective: " . ($input['perspective'] ?? '1st person') . "\n";
                $prompt .= "Rhyme Density: " . ($input['rhymeDensity'] ?? 'medium') . "\n";
                $prompt .= "Chorus Catchiness: " . ($input['chorusCatchiness'] ?? 'high') . "\n";
                $prompt .= "Language Style: " . ($input['languageStyle'] ?? 'clean') . "\n";
                if (!empty($input['artistVibe'])) $prompt .= "Artist Vibe: {$input['artistVibe']}\n";
                if (!empty($input['storyArc'])) $prompt .= "Story Arc: {$input['storyArc']}\n";
                if (!empty($input['keyImagery'])) $prompt .= "Key Imagery: {$input['keyImagery']}\n";
                return $prompt;

            case 'suno-lyric-mv-prompts':
                $prompt = "Generate cinematic image prompts for these MV scenes:\n";
                if (isset($input['mvScenes']) && is_array($input['mvScenes'])) {
                    foreach ($input['mvScenes'] as $s) {
                        $prompt .= "Scene {$s['scene']}: {$s['action']} at {$s['location']}, camera: {$s['camera']}, mood: {$s['mood_color']}\n";
                    }
                }
                return $prompt;

            case 'image-prompt':
                return "Type: " . ($input['type'] ?? 'Logo') . "\nBrand Name: " . ($input['brand'] ?? 'Brand') . "\nColors: " . ($input['colors'] ?? 'brand colors') . "\nStyle: " . ($input['style'] ?? 'Modern') . "\nAspect Ratio: " . ($input['aspect'] ?? '1:1');

            case 'video-prompt':
                return "Platform: " . ($input['platform'] ?? 'Sora') . "\nScene: " . ($input['scene'] ?? 'cinematic scene') . "\nDuration: " . ($input['duration'] ?? '5s') . "\nAspect Ratio: " . ($input['aspect'] ?? '16:9') . "\nCamera Style: " . ($input['camera'] ?? 'tracking shot');

            case 'media-analyst-image':
                return "Analyze this image:\nFile: " . ($input['fileName'] ?? 'unknown') . "\nURL: " . ($input['fileUrl'] ?? 'N/A');

            case 'media-analyst-video':
                return "Analyze this video:\nFile: " . ($input['fileName'] ?? 'unknown') . "\nURL: " . ($input['fileUrl'] ?? 'N/A');

            case 'khmer-caption':
                return "Topic: " . ($input['topic'] ?? 'general') . "\nTone: " . ($input['tone'] ?? 'casual') . "\nPlatform: " . ($input['platform'] ?? 'Facebook');

            case 'content-calendar':
                return "Niche: " . ($input['niche'] ?? 'General') . "\nPlatform: " . ($input['platform'] ?? 'Instagram');

            case 'ad-copy':
                return "Platform: " . ($input['platform'] ?? 'Facebook') . "\nProduct: " . ($input['product'] ?? 'product') . "\nOffer: " . ($input['offer'] ?? 'special offer') . "\nPain Point: " . ($input['pain_point'] ?? 'common problem') . "\nBenefit: " . ($input['benefit'] ?? 'main benefit') . "\nAudience: " . ($input['audience'] ?? 'general') . "\nCTA: " . ($input['cta'] ?? 'Shop Now');

            default:
                return json_encode($input);
        }
    }
}
