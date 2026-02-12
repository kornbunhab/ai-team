import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { runTool } from "@/services/toolService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToolLockScreen } from "@/components/ToolAccessGate";
import { ResultSection, ResultText, RawResult, parseJsonResult } from "@/components/FormattedResult";
import { CopyButton } from "@/components/CopyButton";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Megaphone } from "lucide-react";

interface AdVariation {
  headline: string;
  primary_text: string;
}

interface AdResult {
  headline: string;
  primary_text: string;
  cta_button: string;
  target_audience: string;
  variations: AdVariation[];
}

export default function AdCopy() {
  const { hasAccess } = useAuth();
  const { toast } = useToast();
  const [platform, setPlatform] = useState("Facebook");
  const [product, setProduct] = useState("");
  const [offer, setOffer] = useState("");
  const [painPoint, setPainPoint] = useState("");
  const [benefit, setBenefit] = useState("");
  const [audience, setAudience] = useState("");
  const [cta, setCta] = useState("Shop Now");
  const [rawResult, setRawResult] = useState("");
  const [parsed, setParsed] = useState<AdResult | null>(null);
  const [loading, setLoading] = useState(false);

  if (!hasAccess) return <ToolLockScreen />;

  const handleGenerate = async () => {
    setLoading(true);
    setParsed(null);
    setRawResult("");
    try {
      const result = await runTool("ad-copy", { platform, product, offer, pain_point: painPoint, benefit, audience, cta });
      setRawResult(result);
      const data = parseJsonResult<AdResult>(result);
      if (data?.headline) setParsed(data);
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const fullCopy = parsed ? `${parsed.headline}\n\n${parsed.primary_text}\n\nCTA: ${parsed.cta_button}` : rawResult;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Megaphone className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Ad Copy Builder</h1>
          <p className="text-sm text-muted-foreground">Generate high-converting ad copy for any platform</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Configure Ad Copy</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Platform</Label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Facebook", "TikTok", "Instagram", "Google"].map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>CTA</Label>
              <Input placeholder="Shop Now" value={cta} onChange={(e) => setCta(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Product / Service</Label>
            <Input placeholder="Your product name..." value={product} onChange={(e) => setProduct(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Offer</Label>
            <Input placeholder="50% off, Free trial..." value={offer} onChange={(e) => setOffer(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Pain Point</Label>
            <Input placeholder="Problem your product solves..." value={painPoint} onChange={(e) => setPainPoint(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Key Benefit</Label>
            <Input placeholder="Main value proposition..." value={benefit} onChange={(e) => setBenefit(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Target Audience</Label>
            <Input placeholder="18-35, interested in fitness..." value={audience} onChange={(e) => setAudience(e.target.value)} />
          </div>
          <Button className="w-full" onClick={handleGenerate} disabled={loading || !product.trim()}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate Ad Copy
          </Button>
        </CardContent>
      </Card>

      {parsed ? (
        <div className="mt-6 space-y-4">
          <ResultSection title="Headline" icon="📢" copyText={parsed.headline}>
            <p className="text-lg font-bold text-foreground">{parsed.headline}</p>
          </ResultSection>
          <ResultSection title="Primary Text" icon="📝" copyText={parsed.primary_text}>
            <ResultText text={parsed.primary_text} />
          </ResultSection>
          <div className="grid gap-4 sm:grid-cols-2">
            <ResultSection title="CTA Button" icon="🔘" copyText={parsed.cta_button}>
              <div className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                {parsed.cta_button}
              </div>
            </ResultSection>
            <ResultSection title="Target Audience" icon="🎯" copyText={parsed.target_audience}>
              <ResultText text={parsed.target_audience} />
            </ResultSection>
          </div>

          {parsed.variations?.length > 0 && (
            <Card className="mt-4">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold">🔄 A/B Test Variations</CardTitle>
                <CopyButton text={parsed.variations.map((v, i) => `Version ${String.fromCharCode(65 + i)}:\n${v.headline}\n${v.primary_text}`).join("\n\n")} />
              </CardHeader>
              <CardContent className="space-y-4">
                {parsed.variations.map((v, i) => (
                  <div key={i} className="rounded-lg border border-border p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Version {String.fromCharCode(65 + i)}</span>
                      <CopyButton text={`${v.headline}\n\n${v.primary_text}`} />
                    </div>
                    <p className="font-semibold text-foreground">{v.headline}</p>
                    <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">{v.primary_text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      ) : rawResult ? (
        <RawResult text={rawResult} />
      ) : null}
    </div>
  );
}
