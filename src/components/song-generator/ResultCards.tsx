import type { SongResult } from "@/types/songGenerator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/CopyButton";
import { RefreshCw, Film, Loader2 } from "lucide-react";

interface Props {
  result: SongResult;
  onRegenerate: (card: string) => void;
  onGenerateMvPrompts: () => void;
  regeneratingCard: string | null;
  generatingMvPrompts: boolean;
}

export default function ResultCards({ result, onRegenerate, onGenerateMvPrompts, regeneratingCard, generatingMvPrompts }: Props) {
  return (
    <div className="space-y-4">
      {/* Card 1 – Song Titles */}
      <ResultCard title="🎵 Song Title Ideas" cardKey="titles" onRegenerate={onRegenerate} regeneratingCard={regeneratingCard}>
        <div className="flex flex-wrap gap-2">
          {result.titles.map((t, i) => (
            <div key={i} className="group flex items-center gap-1.5 rounded-lg border border-border/50 bg-secondary/30 px-3 py-1.5 text-sm transition-colors hover:bg-secondary/60">
              <span className="font-medium text-foreground">{t.text}</span>
              {t.topPick && <Badge variant="default" className="text-[10px] px-1.5 py-0">Top Pick</Badge>}
              <CopyButton text={t.text} />
            </div>
          ))}
        </div>
      </ResultCard>

      {/* Card 2 – Lyrics */}
      <ResultCard title="📝 Lyrics" cardKey="lyrics" onRegenerate={onRegenerate} regeneratingCard={regeneratingCard}>
        <pre className="whitespace-pre-wrap rounded-lg bg-secondary/20 p-4 text-sm leading-relaxed text-foreground font-sans">{result.lyrics}</pre>
        <div className="mt-3 flex justify-end">
          <CopyButton text={result.lyrics} />
        </div>
      </ResultCard>

      {/* Card 3 – Suno Style Prompt */}
      <ResultCard title="🎛️ Suno Style Prompt" cardKey="sunoStyle" onRegenerate={onRegenerate} regeneratingCard={regeneratingCard}>
        <div className="rounded-lg bg-primary/5 border border-primary/20 p-4 text-sm text-foreground leading-relaxed">
          {result.sunoStyle}
        </div>
        <div className="mt-3 flex justify-end">
          <CopyButton text={result.sunoStyle} />
        </div>
      </ResultCard>

      {/* Card 4 – MV Scene Plan */}
      <ResultCard title="🎬 MV Scene Plan (Storyboard)" cardKey="mvScenes" onRegenerate={onRegenerate} regeneratingCard={regeneratingCard}>
        <div className="space-y-3">
          {result.mvScenes.map((s) => (
            <div key={s.scene} className="rounded-lg border border-border/40 bg-secondary/10 p-3">
              <div className="flex items-start justify-between gap-2">
                <Badge variant="outline" className="shrink-0">Scene {s.scene}</Badge>
                <span className="text-[10px] text-muted-foreground">{s.time}</span>
              </div>
              <p className="mt-2 text-sm font-medium text-foreground">{s.action}</p>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span>📍 {s.location}</span>
                <span>🎥 {s.camera}</span>
                <span>🎨 {s.mood}</span>
              </div>
            </div>
          ))}
        </div>
      </ResultCard>

      {/* Card 5 – MV Image Prompts */}
      <ResultCard title="🖼️ MV Image Prompts" cardKey="mvImagePrompts" onRegenerate={onRegenerate} regeneratingCard={regeneratingCard}>
        {result.mvImagePrompts.length > 0 ? (
          <div className="space-y-3">
            {result.mvImagePrompts.map((p, i) => (
              <div key={i} className="rounded-lg border border-border/40 bg-secondary/10 p-3">
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <Badge variant="outline" className="shrink-0">Prompt {i + 1}</Badge>
                  <CopyButton text={p} />
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{p}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center">
            <Film className="mx-auto h-8 w-8 text-muted-foreground/50" />
            <p className="mt-2 text-sm text-muted-foreground">Generate prompts from the storyboard above</p>
          </div>
        )}
      </ResultCard>

      {/* Generate MV Image Prompts button */}
      <Button onClick={onGenerateMvPrompts} disabled={generatingMvPrompts || result.mvScenes.length === 0} variant="outline" className="w-full gap-2" size="lg">
        {generatingMvPrompts ? <Loader2 className="h-4 w-4 animate-spin" /> : <Film className="h-4 w-4" />}
        Generate Image Prompts for MV Scenes
      </Button>
    </div>
  );
}

function ResultCard({
  title,
  cardKey,
  onRegenerate,
  regeneratingCard,
  children,
}: {
  title: string;
  cardKey: string;
  onRegenerate: (card: string) => void;
  regeneratingCard: string | null;
  children: React.ReactNode;
}) {
  const isRegenerating = regeneratingCard === cardKey;
  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur-sm relative overflow-hidden">
      {isRegenerating && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-card/80 backdrop-blur-sm">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      )}
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
        <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs text-muted-foreground" onClick={() => onRegenerate(cardKey)} disabled={!!regeneratingCard}>
          <RefreshCw className="h-3 w-3" />
          Regenerate
        </Button>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
