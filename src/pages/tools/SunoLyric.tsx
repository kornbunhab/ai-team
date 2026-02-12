import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { ToolLockScreen } from "@/components/ToolAccessGate";
import SongInputForm from "@/components/song-generator/SongInputForm";
import ResultCards from "@/components/song-generator/ResultCards";
import HistoryPanel from "@/components/song-generator/HistoryPanel";
import type { SongInput, SongResult, HistoryEntry } from "@/types/songGenerator";
import { runTool } from "@/services/toolService";
import { Music } from "lucide-react";
import { toast } from "sonner";

const HISTORY_KEY = "song-generator-history";
const MAX_HISTORY = 10;

function loadHistory(): HistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveHistory(h: HistoryEntry[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(h.slice(0, MAX_HISTORY)));
}

function parseAiResult(raw: string): SongResult {
  // Strip markdown code fences if present
  let cleaned = raw.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/, "").replace(/```\s*$/, "").trim();
  }
  const parsed = JSON.parse(cleaned);
  return {
    titles: (parsed.titles || []).map((t: any) => ({
      text: t.text || t,
      topPick: t.top_pick || t.topPick || false,
    })),
    lyrics: parsed.lyrics || "",
    sunoStyle: parsed.suno_style || parsed.sunoStyle || "",
    mvScenes: (parsed.mv_scenes || parsed.mvScenes || []).map((s: any) => ({
      scene: s.scene,
      location: s.location,
      time: s.time_of_day || s.time || "",
      action: s.action,
      camera: s.camera,
      mood: s.mood_color || s.mood || "",
    })),
    mvImagePrompts: parsed.mv_image_prompts || parsed.mvImagePrompts || [],
  };
}

function buildInput(input: SongInput): Record<string, any> {
  return {
    language: input.language,
    genre: input.genre === "custom" ? input.customGenre : input.genre,
    customGenre: input.customGenre,
    mood: input.mood === "custom" ? input.customMood : input.mood,
    customMood: input.customMood,
    topic: input.topic,
    hook: input.hook,
    artistVibe: input.artistVibe,
    vocalType: input.vocalType,
    tempo: input.tempo,
    songStructure: input.songStructure,
    lengthTarget: input.lengthTarget,
    perspective: input.perspective,
    storyArc: input.storyArc,
    keyImagery: input.keyImagery,
    languageStyle: input.languageStyle,
    rhymeDensity: input.rhymeDensity,
    chorusCatchiness: input.chorusCatchiness,
    includeAdlibs: input.includeAdlibs,
    includeRap: input.includeRap,
    rapIntensity: input.rapIntensity,
    explicitAllowed: input.explicitAllowed,
  };
}

export default function SunoLyric() {
  const { hasAccess } = useAuth();
  const [result, setResult] = useState<SongResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [regeneratingCard, setRegeneratingCard] = useState<string | null>(null);
  const [generatingMvPrompts, setGeneratingMvPrompts] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [lastInput, setLastInput] = useState<SongInput | null>(null);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  const handleGenerate = useCallback(async (input: SongInput) => {
    setLoading(true);
    setLastInput(input);
    try {
      const raw = await runTool("suno-lyric", buildInput(input));
      const res = parseAiResult(raw);
      setResult(res);
      const entry: HistoryEntry = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        input,
        result: res,
      };
      setHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY));
    } catch (err: any) {
      console.error("Generation error:", err);
      toast.error(err.message || "Failed to generate. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRegenerate = useCallback(
    async (card: string) => {
      if (!lastInput || !result) return;
      setRegeneratingCard(card);
      const slugMap: Record<string, string> = {
        titles: "suno-lyric-titles",
        lyrics: "suno-lyric-lyrics",
        sunoStyle: "suno-lyric-style",
        mvScenes: "suno-lyric-scenes",
        mvImagePrompts: "suno-lyric-mv-prompts",
      };
      const slug = slugMap[card] || "suno-lyric";
      try {
        const inputData: Record<string, any> = buildInput(lastInput);
        if (card === "mvImagePrompts") {
          inputData.mvScenes = result.mvScenes;
        }
        if (card === "lyrics" || card === "scenes") {
          inputData.existingLyrics = result.lyrics;
        }
        const raw = await runTool(slug, inputData);
        let cleaned = raw.trim();
        if (cleaned.startsWith("```")) {
          cleaned = cleaned.replace(/^```(?:json)?\s*/, "").replace(/```\s*$/, "").trim();
        }

        setResult((prev) => {
          if (!prev) return prev;
          switch (card) {
            case "titles": {
              const titles = JSON.parse(cleaned).map((t: any) => ({
                text: t.text || t,
                topPick: t.top_pick || t.topPick || false,
              }));
              return { ...prev, titles };
            }
            case "lyrics":
              return { ...prev, lyrics: JSON.parse(cleaned) };
            case "sunoStyle":
              return { ...prev, sunoStyle: JSON.parse(cleaned) };
            case "mvScenes": {
              const scenes = JSON.parse(cleaned).map((s: any) => ({
                scene: s.scene,
                location: s.location,
                time: s.time_of_day || s.time || "",
                action: s.action,
                camera: s.camera,
                mood: s.mood_color || s.mood || "",
              }));
              return { ...prev, mvScenes: scenes };
            }
            case "mvImagePrompts": {
              const prompts = JSON.parse(cleaned);
              return { ...prev, mvImagePrompts: prompts.map((p: any) => typeof p === "string" ? p : p.prompt || JSON.stringify(p)) };
            }
            default:
              return prev;
          }
        });
      } catch (err: any) {
        console.error("Regeneration error:", err);
        toast.error(err.message || "Failed to regenerate. Please try again.");
      } finally {
        setRegeneratingCard(null);
      }
    },
    [lastInput, result]
  );

  const handleGenerateMvPrompts = useCallback(async () => {
    if (!lastInput || !result || result.mvScenes.length === 0) return;
    setGeneratingMvPrompts(true);
    try {
      const inputData: Record<string, any> = buildInput(lastInput);
      inputData.mvScenes = result.mvScenes;
      const raw = await runTool("suno-lyric-mv-prompts", inputData);
      let cleaned = raw.trim();
      if (cleaned.startsWith("```")) {
        cleaned = cleaned.replace(/^```(?:json)?\s*/, "").replace(/```\s*$/, "").trim();
      }
      const prompts = JSON.parse(cleaned);
      setResult((prev) =>
        prev ? { ...prev, mvImagePrompts: prompts.map((p: any) => typeof p === "string" ? p : p.prompt || JSON.stringify(p)) } : prev
      );
    } catch (err: any) {
      console.error("MV prompts error:", err);
      toast.error(err.message || "Failed to generate MV prompts.");
    } finally {
      setGeneratingMvPrompts(false);
    }
  }, [lastInput, result]);

  const handleLoadHistory = useCallback((entry: HistoryEntry) => {
    setResult(entry.result);
    setLastInput(entry.input as SongInput);
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  }, []);

  if (!hasAccess) return <ToolLockScreen />;

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Music className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Song & MV Generator</h1>
          <p className="text-sm text-muted-foreground">
            Create titles, lyrics, Suno prompts, MV storyboards & image prompts
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          <SongInputForm onGenerate={handleGenerate} loading={loading} />
          <HistoryPanel history={history} onLoad={handleLoadHistory} onClear={handleClearHistory} />
        </div>

        <div>
          {result ? (
            <ResultCards
              result={result}
              onRegenerate={handleRegenerate}
              onGenerateMvPrompts={handleGenerateMvPrompts}
              regeneratingCard={regeneratingCard}
              generatingMvPrompts={generatingMvPrompts}
            />
          ) : (
            <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-border/50 text-center">
              <Music className="h-10 w-10 text-muted-foreground/30" />
              <p className="mt-3 text-sm text-muted-foreground">Configure your song and hit Generate</p>
              <p className="text-xs text-muted-foreground/60">Results will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
