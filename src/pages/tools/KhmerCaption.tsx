import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { runTool } from "@/services/toolService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToolLockScreen } from "@/components/ToolAccessGate";
import { ResultSection, ResultText, ResultList, ResultBadges, RawResult, parseJsonResult } from "@/components/FormattedResult";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Type } from "lucide-react";

interface KhmerResult {
  hook: string;
  caption: string;
  hashtags: string[];
  english_translation: string;
  alt_hooks: string[];
}

export default function KhmerCaption() {
  const { hasAccess } = useAuth();
  const { toast } = useToast();
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("casual");
  const [platform, setPlatform] = useState("Facebook");
  const [rawResult, setRawResult] = useState("");
  const [parsed, setParsed] = useState<KhmerResult | null>(null);
  const [loading, setLoading] = useState(false);

  if (!hasAccess) return <ToolLockScreen />;

  const handleGenerate = async () => {
    setLoading(true);
    setParsed(null);
    setRawResult("");
    try {
      const result = await runTool("khmer-caption", { topic, tone, platform });
      setRawResult(result);
      const data = parseJsonResult<KhmerResult>(result);
      if (data?.hook) setParsed(data);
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
          <Type className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Khmer Caption & Hook</h1>
          <p className="text-sm text-muted-foreground">Generate Khmer social media captions & hooks</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Configure Caption</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Topic</Label>
            <Input placeholder="Product launch, event, tips..." value={topic} onChange={(e) => setTopic(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tone</Label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["casual", "formal", "funny", "inspiring"].map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Platform</Label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Facebook", "Instagram", "TikTok", "YouTube"].map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button className="w-full" onClick={handleGenerate} disabled={loading || !topic.trim()}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate Caption
          </Button>
        </CardContent>
      </Card>

      {parsed ? (
        <div className="mt-6 space-y-4">
          <ResultSection title="Hook" icon="🪝" copyText={parsed.hook}>
            <div className="rounded-lg bg-primary/5 p-4">
              <p className="text-base font-semibold text-foreground">{parsed.hook}</p>
            </div>
          </ResultSection>
          <ResultSection title="Caption" icon="📝" copyText={parsed.caption}>
            <ResultText text={parsed.caption} />
          </ResultSection>
          <ResultSection title="Hashtags" icon="#️⃣" copyText={parsed.hashtags.join(" ")}>
            <ResultBadges items={parsed.hashtags} />
          </ResultSection>
          <ResultSection title="English Translation" icon="🌐" copyText={parsed.english_translation}>
            <ResultText text={parsed.english_translation} />
          </ResultSection>
          {parsed.alt_hooks?.length > 0 && (
            <ResultSection title="Alternative Hooks" icon="💡" copyText={parsed.alt_hooks.join("\n")}>
              <ResultList items={parsed.alt_hooks} />
            </ResultSection>
          )}
        </div>
      ) : rawResult ? (
        <RawResult text={rawResult} />
      ) : null}
    </div>
  );
}
