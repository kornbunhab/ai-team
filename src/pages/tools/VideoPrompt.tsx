import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { runTool } from "@/services/toolService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ToolLockScreen } from "@/components/ToolAccessGate";
import { ResultSection, ResultText, ResultList, RawResult, parseJsonResult } from "@/components/FormattedResult";
import { Video, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const platforms = ["Sora", "Kling", "Gemini", "Luma", "Runway"];
const durations = ["3s", "5s", "10s", "15s", "30s", "60s"];
const aspects = ["16:9", "9:16", "1:1", "4:3", "21:9"];
const cameras = ["Static", "Pan Left", "Pan Right", "Tilt Up", "Tilt Down", "Zoom In", "Zoom Out", "Dolly Forward", "Orbit", "Drone Aerial", "Handheld", "Tracking Shot"];

interface VideoResult {
  scene_description: string;
  camera: string;
  lighting: string;
  motion: string;
  quality_style: string;
  optimized_prompt: string;
  platform_tip: string;
  variations: string[];
}

export default function VideoPrompt() {
  const { hasAccess } = useAuth();
  const { toast } = useToast();
  const [platform, setPlatform] = useState("");
  const [scene, setScene] = useState("");
  const [duration, setDuration] = useState("5s");
  const [aspect, setAspect] = useState("16:9");
  const [camera, setCamera] = useState("");
  const [rawResult, setRawResult] = useState("");
  const [parsed, setParsed] = useState<VideoResult | null>(null);
  const [loading, setLoading] = useState(false);

  if (!hasAccess) return <ToolLockScreen />;

  const generate = async () => {
    if (!platform || !scene.trim() || !camera) return;
    setLoading(true);
    setParsed(null);
    setRawResult("");
    try {
      const output = await runTool("video-prompt", { platform, scene: scene.trim(), duration, aspect, camera });
      setRawResult(output);
      const data = parseJsonResult<VideoResult>(output);
      if (data?.optimized_prompt) setParsed(data);
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Video className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Video Prompt Enhancer</h1>
          <p className="text-sm text-muted-foreground">Create platform-optimized video generation prompts</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Configure Your Video</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Platform</Label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger><SelectValue placeholder="Select platform" /></SelectTrigger>
                <SelectContent>
                  {platforms.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Duration</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {durations.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Aspect Ratio</Label>
              <Select value={aspect} onValueChange={setAspect}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {aspects.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Camera Style</Label>
              <Select value={camera} onValueChange={setCamera}>
                <SelectTrigger><SelectValue placeholder="Select camera" /></SelectTrigger>
                <SelectContent>
                  {cameras.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Scene Idea</Label>
            <Textarea placeholder="Describe your video scene…" value={scene} onChange={(e) => setScene(e.target.value)} rows={3} />
          </div>
          <Button onClick={generate} disabled={loading || !platform || !scene.trim() || !camera}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate Prompt
          </Button>
        </CardContent>
      </Card>

      {parsed ? (
        <div className="mt-6 space-y-4">
          <ResultSection title="Optimized Prompt" icon="📋" copyText={parsed.optimized_prompt}>
            <div className="rounded-lg bg-primary/5 p-4">
              <ResultText text={parsed.optimized_prompt} />
            </div>
          </ResultSection>
          <ResultSection title="Scene Description" icon="📹" copyText={parsed.scene_description}>
            <ResultText text={parsed.scene_description} />
          </ResultSection>
          <div className="grid gap-4 sm:grid-cols-2">
            <ResultSection title="Camera" icon="🎥" copyText={parsed.camera}>
              <ResultText text={parsed.camera} />
            </ResultSection>
            <ResultSection title="Lighting" icon="💡" copyText={parsed.lighting}>
              <ResultText text={parsed.lighting} />
            </ResultSection>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ResultSection title="Motion" icon="🎭" copyText={parsed.motion}>
              <ResultText text={parsed.motion} />
            </ResultSection>
            <ResultSection title="Quality & Style" icon="✨" copyText={parsed.quality_style}>
              <ResultText text={parsed.quality_style} />
            </ResultSection>
          </div>
          <ResultSection title="Platform Tip" icon="💡" copyText={parsed.platform_tip}>
            <ResultText text={parsed.platform_tip} />
          </ResultSection>
          <ResultSection title="Variations" icon="🔄" copyText={parsed.variations.join("\n")}>
            <ResultList items={parsed.variations} />
          </ResultSection>
        </div>
      ) : rawResult ? (
        <RawResult text={rawResult} />
      ) : null}
    </div>
  );
}
