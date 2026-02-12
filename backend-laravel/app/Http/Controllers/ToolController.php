<?php

namespace App\Http\Controllers;

use App\Models\ToolRun;
use App\Services\AiService;
use Illuminate\Http\Request;

class ToolController extends Controller
{
    /**
     * POST /tools/{slug}
     * Unified tool endpoint
     */
    public function generate(Request $request, string $slug)
    {
        $validSlugs = [
            'suno-lyric', 'suno-lyric-titles', 'suno-lyric-lyrics',
            'suno-lyric-style', 'suno-lyric-scenes', 'suno-lyric-mv-prompts',
            'image-prompt', 'video-prompt',
            'media-analyst-image', 'media-analyst-video',
            'khmer-caption', 'content-calendar', 'ad-copy',
        ];

        if (!in_array($slug, $validSlugs)) {
            return response()->json(['error' => 'Unknown tool'], 404);
        }

        $input = $request->all();
        $user = $request->user();

        try {
            $aiService = new AiService();
            $result = $aiService->generate($slug, $input, $user);

            // Log the run
            ToolRun::create([
                'user_id' => (string) $user->id,
                'tool_slug' => $slug,
                'input_json' => $input,
                'output_text' => $result,
            ]);

            return response()->json([
                'result' => $result,
                'tool_slug' => $slug,
            ]);
        } catch (\Exception $e) {
            \Log::error("Tool generation error [{$slug}]: " . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * GET /tools/history
     */
    public function history(Request $request)
    {
        $slug = $request->query('slug');
        $user = $request->user();

        $query = ToolRun::where('user_id', (string) $user->id)
            ->orderBy('created_at', 'desc')
            ->limit(50);

        if ($slug) {
            $query->where('tool_slug', $slug);
        }

        return response()->json($query->get());
    }
}
