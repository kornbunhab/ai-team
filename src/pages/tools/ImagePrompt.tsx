import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { runTool } from "@/services/toolService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ToolLockScreen } from "@/components/ToolAccessGate";
import { ResultSection, ResultText, ResultList, RawResult, parseJsonResult } from "@/components/FormattedResult";
import { Image, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const types = ["Logo", "Banner", "Poster"];
const styles = ["Minimalist", "Flat Design", "3D Render", "Watercolor", "Photorealistic", "Abstract", "Vintage", "Neon", "Glassmorphism", "Illustration"];
const aspects = ["1:1", "16:9", "9:16", "4:3", "3:2", "2:3"];

interface ImageResult {
  main_prompt: string;
  negative_prompt: string;
  typography_tips: string[];
  variations: string[];
}

export default function ImagePrompt() {
  const { hasAccess } = useAuth();
  const { toast } = useToast();
  const [type, setType] = useState("");
  const [brand, setBrand] = useState("");
  const [colors, setColors] = useState("");
  const [style, setStyle] = useState("");
  const [aspect, setAspect] = useState("1:1");
  const [rawResult, setRawResult] = useState("");
  const [parsed, setParsed] = useState<ImageResult | null>(null);
  const [loading, setLoading] = useState(false);

  if (!hasAccess) return <ToolLockScreen />;

  const generate = async () => {
    if (!type || !brand.trim() || !style) return;
    setLoading(true);
    setParsed(null);
    setRawResult("");
    try {
      const output = await runTool("image-prompt", { type, brand: brand.trim(), colors: colors.trim(), style, aspect });
      setRawResult(output);
      const data = parseJsonResult<ImageResult>(output);
      if (data?.main_prompt) setParsed(data);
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
          <Image className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Image Prompt Enhancer</h1>
          <p className="text-sm text-muted-foreground">Create polished prompts for AI image generation</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Configure Your Image</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  {types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Brand Name</Label>
              <Input placeholder="e.g. Ai Team" value={brand} onChange={(e) => setBrand(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Colors (comma-separated)</Label>
              <Input placeholder="e.g. blue, gold, white" value={colors} onChange={(e) => setColors(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Style</Label>
              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger><SelectValue placeholder="Select style" /></SelectTrigger>
                <SelectContent>
                  {styles.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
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
          </div>
          <Button onClick={generate} disabled={loading || !type || !brand.trim() || !style}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate Prompt
          </Button>
        </CardContent>
      </Card>

      {parsed ? (
        <div className="mt-6 space-y-4">
          <ResultSection title="Main Prompt" icon="📝" copyText={parsed.main_prompt}>
            <ResultText text={parsed.main_prompt} />
          </ResultSection>
          <ResultSection title="Negative Prompt" icon="🚫" copyText={parsed.negative_prompt}>
            <ResultText text={parsed.negative_prompt} />
          </ResultSection>
          <ResultSection title="Typography & Layout Tips" icon="🎨" copyText={parsed.typography_tips.join("\n")}>
            <ResultList items={parsed.typography_tips} />
          </ResultSection>
          <ResultSection title="Variations to Try" icon="💡" copyText={parsed.variations.join("\n")}>
            <ResultList items={parsed.variations} />
          </ResultSection>
        </div>
      ) : rawResult ? (
        <RawResult text={rawResult} />
      ) : null}
    </div>
  );
}
