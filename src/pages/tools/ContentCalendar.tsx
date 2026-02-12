import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { runTool } from "@/services/toolService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ToolLockScreen } from "@/components/ToolAccessGate";
import { RawResult, parseJsonResult } from "@/components/FormattedResult";
import { CopyButton } from "@/components/CopyButton";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Calendar } from "lucide-react";

interface CalendarDay {
  day: number;
  content_type: string;
  topic: string;
  caption_idea: string;
  best_time: string;
  hashtags?: string[];
}

interface CalendarResult {
  days: CalendarDay[];
}

const typeColors: Record<string, string> = {
  Reel: "bg-pink-500/10 text-pink-700 dark:text-pink-400",
  Carousel: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  Story: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Post: "bg-green-500/10 text-green-700 dark:text-green-400",
  Live: "bg-red-500/10 text-red-700 dark:text-red-400",
  Poll: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  "Q&A": "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  Tutorial: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400",
  BTS: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400",
  Testimonial: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
};

export default function ContentCalendar() {
  const { hasAccess } = useAuth();
  const { toast } = useToast();
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [rawResult, setRawResult] = useState("");
  const [parsed, setParsed] = useState<CalendarResult | null>(null);
  const [loading, setLoading] = useState(false);

  if (!hasAccess) return <ToolLockScreen />;

  const handleGenerate = async () => {
    setLoading(true);
    setParsed(null);
    setRawResult("");
    try {
      const result = await runTool("content-calendar", { niche, platform });
      setRawResult(result);
      const data = parseJsonResult<CalendarResult>(result);
      if (data?.days?.length) setParsed(data);
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const fullText = parsed?.days.map(d => `Day ${d.day}: [${d.content_type}] ${d.topic}\n${d.caption_idea}\nBest time: ${d.best_time}`).join("\n\n") || rawResult;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Calendar className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Content Calendar</h1>
          <p className="text-sm text-muted-foreground">Generate a 30-day content plan with AI</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Configure Calendar</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Niche / Industry</Label>
            <Input placeholder="Fashion, Tech, Food..." value={niche} onChange={(e) => setNiche(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Platform</Label>
            <Select value={platform} onValueChange={setPlatform}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["Instagram", "TikTok", "Facebook", "YouTube", "LinkedIn"].map((p) => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button className="w-full" onClick={handleGenerate} disabled={loading || !niche.trim()}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate 30-Day Plan
          </Button>
        </CardContent>
      </Card>

      {parsed ? (
        <Card className="mt-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">📅 30-Day Content Calendar</CardTitle>
            <CopyButton text={fullText} />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {parsed.days.map((day) => (
                <div key={day.day} className="flex gap-3 rounded-lg border border-border p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {day.day}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <Badge className={typeColors[day.content_type] || "bg-muted text-muted-foreground"} variant="secondary">
                        {day.content_type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">⏰ {day.best_time}</span>
                    </div>
                    <p className="text-sm font-medium text-foreground">{day.topic}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{day.caption_idea}</p>
                    {day.hashtags?.length ? (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {day.hashtags.map((h, i) => (
                          <span key={i} className="text-xs text-primary">{h}</span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : rawResult ? (
        <RawResult text={rawResult} />
      ) : null}
    </div>
  );
}
