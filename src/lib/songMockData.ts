import type { SongResult, SongInput } from "@/types/songGenerator";

export function generateMockResult(input: Partial<SongInput>): SongResult {
  const topic = input.topic || "love";
  const mood = input.mood || "Romantic";
  const genre = input.genre || "Pop";
  const hook = input.hook || "We'll find our way back home";

  const titles: SongResult["titles"] = [
    { text: "Midnight Echoes", topPick: true },
    { text: "Fading Into You", topPick: true },
    { text: "Unwritten Pages" },
    { text: "Paper Hearts" },
    { text: "Through the Storm" },
    { text: "Neon Lullaby" },
    { text: "Last Train Home" },
    { text: "Golden Hour" },
    { text: "Silent Conversations" },
    { text: "Between the Lines" },
  ];

  const lyrics = `[Intro]
Soft piano with ambient pads, gentle rain texture

[Verse 1]
Walking down these empty streets at night,
City lights reflect the tears I fight,
Every corner holds a memory of you,
And I'm still searching for what's true.

[Pre-Chorus]
Tell me, was it all a dream?
Nothing's ever what it seems…

[Chorus]
${hook},
Through the darkness and the unknown,
Every heartbeat leads me back to you,
${hook}.

[Verse 2]
Photographs are fading on the wall,
I remember when we had it all,
Now the silence fills this empty room,
Like a flower that forgot to bloom.

[Bridge]
Maybe time will heal these wounds,
Maybe stars will change their tunes,
But until that day arrives,
I'll keep you alive inside.

[Final Chorus]
${hook},
Through the darkness and the unknown,
Every heartbeat leads me back to you,
${hook}…
(ad-libs: yeah… oh… come back to me…)

[Outro]
Piano fades out with soft vocal hums`;

  const sunoStyle = `${mood} modern ${genre.toLowerCase()}, melodic vocal hook, warm analog synth pads, soft acoustic guitar layers, ${input.tempo === "fast" ? "120" : input.tempo === "slow" ? "72" : "92"} BPM, punchy clean drums, emotional storytelling, ${(input.vocalType || "male").toLowerCase()} vocal, ${input.includeAdlibs ? "expressive adlibs, " : ""}intimate production, radio-ready mix, cinematic bridge.`;

  const mvScenes: SongResult["mvScenes"] = [
    { scene: 1, location: "Rooftop of apartment building", time: "Golden hour / sunset", action: "Artist stands alone looking over city skyline, wind in hair", camera: "Wide establishing shot → slow push-in", mood: "Warm amber and gold tones, contemplative" },
    { scene: 2, location: "Empty bedroom", time: "Night, soft lamp light", action: "Artist sits on bed looking at old photographs scattered around", camera: "Close-up on hands, shallow depth of field", mood: "Intimate, melancholic blue tones" },
    { scene: 3, location: "Rainy city street", time: "Late evening", action: "Artist walks alone under neon signs, no umbrella", camera: "Tracking shot from behind, then dolly around to front", mood: "Moody cyan and magenta neon reflections" },
    { scene: 4, location: "Abandoned train station", time: "Overcast morning", action: "Artist and love interest meet on opposite platforms, can't reach each other", camera: "Split screen / wide symmetrical shot", mood: "Desaturated, longing, grey-blue palette" },
    { scene: 5, location: "Sunflower field", time: "Bright afternoon", action: "Flashback of happy memories — running, laughing together", camera: "Handheld shaky cam, natural light", mood: "Warm saturated golden tones, nostalgic film grain" },
    { scene: 6, location: "Recording studio", time: "Night", action: "Artist sings into mic with visible emotion, tears", camera: "Intimate close-up, rack focus", mood: "Dark with single spotlight, raw and emotional" },
    { scene: 7, location: "Bridge over river", time: "Blue hour / twilight", action: "Artist releases paper lanterns into the sky as a symbol of letting go", camera: "Drone ascending shot", mood: "Ethereal blue-purple, hopeful" },
    { scene: 8, location: "Same rooftop as Scene 1", time: "Sunrise", action: "Artist smiles softly, turns to camera — new beginning", camera: "Slow zoom out to wide shot, lens flare", mood: "Warm sunrise gold, resolution and peace" },
  ];

  const mvImagePrompts = [
    "A young Southeast Asian male artist standing alone on a concrete rooftop overlooking a sprawling city skyline at golden hour, wind gently blowing through dark hair, wearing an oversized vintage jacket, shot with a Sony A7III 35mm lens f/1.8, warm amber sunlight, cinematic color grading, anamorphic lens flare, shallow depth of field, ultra-realistic, 16:9 aspect ratio",
    "Intimate close-up of hands holding faded Polaroid photographs on crumpled bedsheets, soft warm lamplight in a minimalist bedroom, shallow depth of field, shot with 85mm macro lens, film grain texture, melancholic blue-orange color palette, photorealistic, 16:9 aspect ratio",
    "A solitary figure walking through a rain-soaked neon-lit city street at night without an umbrella, reflections of cyan and magenta lights on wet pavement, long exposure light trails from passing cars, cinematic tracking shot feel, Blade Runner inspired color grading, photorealistic, 16:9 aspect ratio",
    "Two silhouettes standing on opposite platforms of an abandoned vintage train station during overcast morning, fog rolling across tracks, symmetrical framing, desaturated grey-blue color palette, shot with wide-angle 24mm lens, melancholic atmosphere, photorealistic, 16:9 aspect ratio",
    "Aerial drone shot of a person releasing glowing paper lanterns into a twilight sky from a bridge over a calm river, ethereal blue-purple color grading, reflections of lanterns in water, magical realism style, cinematic composition, ultra-high detail, 16:9 aspect ratio",
  ];

  return { titles, lyrics, sunoStyle, mvScenes, mvImagePrompts };
}
