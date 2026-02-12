import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPTS: Record<string, string> = {
  "suno-lyric": `You are a world-class songwriter, music producer, and music video director. You MUST respond with ONLY valid JSON — no markdown, no explanation, no extra text.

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
- lyrics: Full song with section tags [Intro], [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Bridge], [Final Chorus]. Emotional, singable, human-feeling. Respect the requested perspective, story arc, mood, and hook line. If Khmer, write in Khmer script.
- suno_style: One clean paragraph for Suno's style field including genre, sub-genre, mood, vocal type, instruments, tempo/BPM, production vibe, mix style.
- mv_scenes: 8-12 cinematic scenes matching the lyric storyline in order. Each has scene number, location, time_of_day, action description, camera style (wide/close/drone/handheld/tracking), mood and color tone.
- mv_image_prompts: Leave as empty array [] (generated separately).
- Do NOT mention real artists or copyrighted lyrics.
- Output ONLY the JSON object, nothing else.`,

  "suno-lyric-titles": `You are a world-class songwriter. Regenerate ONLY song titles. Respond with ONLY valid JSON array:
[{"text":"string","top_pick":true|false}]
Generate 8-12 creative, catchy titles (2-5 words). Mark best 1-2 as top_pick:true. No real artists. JSON only.`,

  "suno-lyric-lyrics": `You are a world-class songwriter. Regenerate ONLY lyrics. Respond with ONLY a JSON string (the lyrics text).
Include section tags [Intro], [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Bridge], [Final Chorus]. Emotional, singable, human. Respect perspective, story arc, mood, hook. Output a single JSON string value, e.g. "[Intro]\\n..."`,

  "suno-lyric-style": `You are a music producer. Regenerate ONLY the Suno style prompt. Respond with ONLY a JSON string.
One paragraph: genre, sub-genre, mood, vocal type, instruments, tempo/BPM, production vibe, mix style. JSON string only.`,

  "suno-lyric-scenes": `You are a music video director. Regenerate ONLY MV scenes. Respond with ONLY valid JSON array:
[{"scene":1,"location":"string","time_of_day":"string","action":"string","camera":"string","mood_color":"string"}]
8-12 cinematic scenes. Each scene matches the song storyline. JSON only.`,

  "suno-lyric-mv-prompts": `You are a cinematic image prompt engineer. Generate MV image prompts from the provided scenes. Respond with ONLY a JSON array of strings.
Generate 4-6 prompts. Each describes a real cinematic music video frame: subject + environment + action, camera + lens + angle, lighting + color grading, realism, aspect ratio 16:9. Scene-based only, NOT cover art. JSON array of strings only.`,

  "image-prompt": `You are an expert AI image prompt engineer. Create highly detailed, production-ready prompts for AI image generation.
You MUST respond with ONLY valid JSON — no markdown, no explanation, no extra text.

JSON schema:
{
  "main_prompt": "string (detailed generation prompt with style, lighting, composition, colors, resolution)",
  "negative_prompt": "string (what to avoid)",
  "typography_tips": ["string", "string", "string", "string"],
  "variations": ["string", "string", "string", "string"]
}

Make prompts specific, professional, and optimized for Midjourney, DALL-E, and Stable Diffusion.`,

  "video-prompt": `You are a professional video production consultant and AI video prompt engineer. Create detailed, platform-optimized video generation prompts.
You MUST respond with ONLY valid JSON — no markdown, no explanation, no extra text.

JSON schema:
{
  "scene_description": "string (detailed scene description)",
  "camera": "string (movement, duration, aspect ratio)",
  "lighting": "string (lighting setup)",
  "motion": "string (movement descriptions)",
  "quality_style": "string (technical quality specs)",
  "optimized_prompt": "string (single condensed prompt for the platform)",
  "platform_tip": "string (specific advice for the chosen platform)",
  "variations": ["string", "string", "string", "string"]
}

Optimize for the specific platform (Sora, Kling, Gemini, Luma, Runway).`,

  "media-analyst-image": `You are an expert visual analyst and art director. Analyze the described image in detail.
You MUST respond with ONLY valid JSON — no markdown, no explanation, no extra text.

JSON schema:
{
  "summary": "string (2-3 sentence overview)",
  "key_details": {"format": "string", "category": "string", "subject": "string"},
  "composition": {"layout": "string", "color_palette": "string", "lighting": "string", "depth": "string"},
  "improvements": ["string", "string", "string", "string"],
  "recreation_prompts": {"midjourney": "string", "dalle": "string", "stable_diffusion": "string"}
}

Be specific and actionable in your analysis.`,

  "media-analyst-video": `You are an expert video analyst and cinematographer. Analyze the described video in detail.
You MUST respond with ONLY valid JSON — no markdown, no explanation, no extra text.

JSON schema:
{
  "summary": "string (2-3 sentence overview)",
  "key_details": {"format": "string", "category": "string", "style": "string"},
  "cinematography": {"camera_work": "string", "framing": "string", "transitions": "string", "pacing": "string"},
  "audio": {"music": "string", "dialogue": "string", "sfx": "string", "mix_quality": "string"},
  "improvements": ["string", "string", "string", "string"],
  "recreation_prompts": {"sora": "string", "runway": "string", "kling": "string"}
}

Be specific and actionable in your analysis.`,

  "khmer-caption": `You are an expert Khmer social media content creator. Generate engaging Khmer captions and hooks for social media posts.
You MUST respond with ONLY valid JSON — no markdown, no explanation, no extra text.

JSON schema:
{
  "hook": "string (attention-grabbing opening line in Khmer script)",
  "caption": "string (full Khmer caption with emojis, 3-5 paragraphs in Khmer script)",
  "hashtags": ["string", "string", "..."],
  "english_translation": "string (brief English translation for reference)",
  "alt_hooks": ["string", "string", "string"]
}

Write naturally in Khmer script. Match the requested tone and platform style.`,

  "content-calendar": `You are a social media strategist. Generate a detailed 30-day content calendar.
You MUST respond with ONLY valid JSON — no markdown, no explanation, no extra text.

JSON schema:
{
  "days": [
    {
      "day": 1,
      "content_type": "string (Reel/Carousel/Story/Post/Live/Poll/Q&A/Tutorial/BTS/Testimonial)",
      "topic": "string",
      "caption_idea": "string",
      "best_time": "string",
      "hashtags": ["string", "string"]
    }
  ]
}

Include all 30 days. Vary content types. Follow the 80/20 rule (80% value, 20% promotion). Mix educational, entertaining, and promotional content.`,

  "ad-copy": `You are an expert digital advertising copywriter. Generate high-converting ad copy.
You MUST respond with ONLY valid JSON — no markdown, no explanation, no extra text.

JSON schema:
{
  "headline": "string (attention-grabbing headline)",
  "primary_text": "string (compelling ad body: pain point → solution → benefits → CTA)",
  "cta_button": "string (call-to-action text)",
  "target_audience": "string (suggested targeting description)",
  "variations": [
    {"headline": "string", "primary_text": "string"},
    {"headline": "string", "primary_text": "string"}
  ]
}

Use proven frameworks (AIDA, PAS, BAB). Match the platform's tone and character limits.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Not authenticated");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) throw new Error("Invalid auth token");

    const { toolSlug, input } = await req.json();

    if (!toolSlug || typeof toolSlug !== "string") throw new Error("Missing toolSlug");
    if (!input || typeof input !== "object") throw new Error("Missing input");

    const systemPrompt = SYSTEM_PROMPTS[toolSlug];
    if (!systemPrompt) throw new Error(`Unknown tool: ${toolSlug}`);

    // Load user's API key from database
    const { data: apiKeyRow } = await supabase
      .from("api_keys")
      .select("api_key")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!apiKeyRow?.api_key) {
      return new Response(JSON.stringify({ error: "No API key found. Please add your Google AI Studio key in Settings." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userApiKey = apiKeyRow.api_key;
    const userPrompt = buildUserPrompt(toolSlug, input);
    const fullPrompt = systemPrompt + "\n\n" + userPrompt;

    // Try user's Gemini key first
    let aiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${userApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: fullPrompt }] }],
          generationConfig: { temperature: 0.8, maxOutputTokens: 8192 },
        }),
      }
    );

    // Fallback to Lovable AI Gateway on rate limit or quota errors
    if (aiRes.status === 429 || aiRes.status === 403) {
      console.log("User key hit limit, falling back to Lovable AI Gateway");
      const lovableKey = Deno.env.get("LOVABLE_API_KEY");
      if (lovableKey) {
        aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${lovableKey}`,
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
            temperature: 0.8,
            max_tokens: 8192,
          }),
        });

        if (aiRes.ok) {
          const gatewayData = await aiRes.json();
          const result = gatewayData.choices?.[0]?.message?.content || "No response generated.";

          await supabase.from("tool_runs").insert({
            user_id: user.id, tool_slug: toolSlug, input_json: input, output_text: result,
          });

          return new Response(JSON.stringify({ result }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      }

      // If fallback also failed
      return new Response(JSON.stringify({ error: "Rate limit exceeded and fallback unavailable. Please wait a moment." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!aiRes.ok) {
      console.error("Gemini API error:", aiRes.status, await aiRes.text());
      return new Response(JSON.stringify({ error: "AI generation failed. Please try again." }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await aiRes.json();
    const result = aiData.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";

    // Log the tool run
    await supabase.from("tool_runs").insert({
      user_id: user.id,
      tool_slug: toolSlug,
      input_json: input,
      output_text: result,
    });

    return new Response(JSON.stringify({ result }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function buildUserPrompt(toolSlug: string, input: Record<string, unknown>): string {
  switch (toolSlug) {
    case "suno-lyric":
    case "suno-lyric-titles":
    case "suno-lyric-lyrics":
    case "suno-lyric-style":
    case "suno-lyric-scenes": {
      const genre = input.customGenre || input.genre || "Pop";
      const mood = input.customMood || input.mood || "Happy";
      let prompt = `Language: ${input.language || "English"}
Genre: ${genre}
Mood: ${mood}
Topic/Theme: ${input.topic || "love"}
Hook Line: ${input.hook || "(generate one)"}
Vocal Type: ${input.vocalType || "Male"}
Tempo: ${input.tempo || "medium"}
Song Structure: ${input.songStructure || "Verse/Chorus/Verse/Chorus/Bridge/Final Chorus"}
Length: ${input.lengthTarget || "normal"}
Perspective: ${input.perspective || "1st person"}
Rhyme Density: ${input.rhymeDensity || "medium"}
Chorus Catchiness: ${input.chorusCatchiness || "high"}
Language Style: ${input.languageStyle || "clean"}
Include Adlibs: ${input.includeAdlibs ? "yes" : "no"}
Include Rap: ${input.includeRap ? "yes" : "no"}
Explicit Allowed: ${input.explicitAllowed ? "yes" : "no"}`;
      if (input.artistVibe) prompt += `\nArtist Vibe Reference: ${input.artistVibe}`;
      if (input.storyArc) prompt += `\nStory Arc: ${input.storyArc}`;
      if (input.keyImagery) prompt += `\nKey Imagery: ${input.keyImagery}`;
      if (input.includeRap) prompt += `\nRap Intensity: ${input.rapIntensity || "soft"}`;
      if (input.existingLyrics) prompt += `\nExisting Lyrics (for context):\n${input.existingLyrics}`;
      return prompt;
    }

    case "suno-lyric-mv-prompts": {
      let prompt = `Generate cinematic image prompts for these MV scenes:\n`;
      if (Array.isArray(input.mvScenes)) {
        for (const s of input.mvScenes as any[]) {
          prompt += `Scene ${s.scene}: ${s.action} at ${s.location} (${s.time_of_day || s.time}), camera: ${s.camera}, mood: ${s.mood_color || s.mood}\n`;
        }
      }
      if (input.genre) prompt += `\nGenre: ${input.genre}`;
      if (input.mood) prompt += `\nMood: ${input.mood}`;
      return prompt;
    }

    case "image-prompt":
      return `Type: ${input.type || "Logo"}
Brand Name: ${input.brand || "Brand"}
Colors: ${input.colors || "brand colors"}
Style: ${input.style || "Modern"}
Aspect Ratio: ${input.aspect || "1:1"}`;

    case "video-prompt":
      return `Platform: ${input.platform || "Sora"}
Scene: ${input.scene || "cinematic scene"}
Duration: ${input.duration || "5s"}
Aspect Ratio: ${input.aspect || "16:9"}
Camera Style: ${input.camera || "tracking shot"}`;

    case "media-analyst-image":
      return `Analyze this image:
File: ${input.fileName || "unknown"}
File URL: ${input.fileUrl || "N/A"}
Please provide a detailed analysis.`;

    case "media-analyst-video":
      return `Analyze this video:
File: ${input.fileName || "unknown"}
File URL: ${input.fileUrl || "N/A"}
Please provide a detailed analysis.`;

    case "khmer-caption":
      return `Topic: ${input.topic || "general"}
Tone: ${input.tone || "casual"}
Platform: ${input.platform || "Facebook"}`;

    case "content-calendar":
      return `Niche/Industry: ${input.niche || "General"}
Platform: ${input.platform || "Instagram"}
Generate a complete 30-day content calendar.`;

    case "ad-copy":
      return `Platform: ${input.platform || "Facebook"}
Product/Service: ${input.product || "product"}
Offer: ${input.offer || "special offer"}
Pain Point: ${input.pain_point || "common problem"}
Key Benefit: ${input.benefit || "main benefit"}
Target Audience: ${input.audience || "general audience"}
CTA: ${input.cta || "Shop Now"}`;

    default:
      return JSON.stringify(input);
  }
}
