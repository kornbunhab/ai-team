import { useState } from "react";
import type { SongInput } from "@/types/songGenerator";
import { GENRES, MOODS, DEFAULT_INPUT } from "@/types/songGenerator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Music, Loader2, ChevronDown, ChevronUp, Sparkles } from "lucide-react";

interface Props {
  onGenerate: (input: SongInput) => void;
  loading: boolean;
}

export default function SongInputForm({ onGenerate, loading }: Props) {
  const [input, setInput] = useState<SongInput>({ ...DEFAULT_INPUT });
  const [showAdvanced, setShowAdvanced] = useState(false);

  const set = <K extends keyof SongInput>(key: K, val: SongInput[K]) =>
    setInput((prev) => ({ ...prev, [key]: val }));

  const canGenerate = (input.genre || input.customGenre) && (input.mood || input.customMood) && input.topic.trim();

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Music className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Song & MV Generator</CardTitle>
            <p className="text-xs text-muted-foreground">Configure your song, then generate everything at once</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* ─── Basic Fields ─── */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Language">
            <Select value={input.language} onValueChange={(v) => set("language", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="khmer">ខ្មែរ (Khmer)</SelectItem>
                <SelectItem value="english">English</SelectItem>
                <SelectItem value="mixed">Mixed (Khmer + English)</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field label="Genre">
            <Select value={input.genre} onValueChange={(v) => set("genre", v)}>
              <SelectTrigger><SelectValue placeholder="Select genre" /></SelectTrigger>
              <SelectContent>
                {GENRES.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                <SelectItem value="custom">Custom…</SelectItem>
              </SelectContent>
            </Select>
            {input.genre === "custom" && (
              <Input placeholder="Type custom genre" className="mt-1.5" value={input.customGenre} onChange={(e) => set("customGenre", e.target.value)} />
            )}
          </Field>

          <Field label="Mood">
            <Select value={input.mood} onValueChange={(v) => set("mood", v)}>
              <SelectTrigger><SelectValue placeholder="Select mood" /></SelectTrigger>
              <SelectContent>
                {MOODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                <SelectItem value="custom">Custom…</SelectItem>
              </SelectContent>
            </Select>
            {input.mood === "custom" && (
              <Input placeholder="Type custom mood" className="mt-1.5" value={input.customMood} onChange={(e) => set("customMood", e.target.value)} />
            )}
          </Field>

          <Field label="Topic / Theme">
            <Input placeholder="e.g. First love, Rainy night…" value={input.topic} onChange={(e) => set("topic", e.target.value)} />
          </Field>
        </div>

        <Field label="Hook Line (optional)">
          <Input placeholder="e.g. We'll find our way back home…" value={input.hook} onChange={(e) => set("hook", e.target.value)} />
        </Field>

        {/* ─── Advanced Toggle ─── */}
        <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="w-full justify-between text-muted-foreground">
              Advanced Options
              {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Artist Vibe Reference">
                <Input placeholder="e.g. The Weeknd, Adele…" value={input.artistVibe} onChange={(e) => set("artistVibe", e.target.value)} />
              </Field>
              <Field label="Vocal Type">
                <Select value={input.vocalType} onValueChange={(v) => set("vocalType", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Duo">Duo</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Tempo / BPM">
                <Select value={input.tempo} onValueChange={(v) => set("tempo", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="slow">Slow (~60-80 BPM)</SelectItem>
                    <SelectItem value="medium">Medium (~85-110 BPM)</SelectItem>
                    <SelectItem value="fast">Fast (~115-140 BPM)</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Song Structure">
                <Input placeholder="Verse/Chorus/Verse/…" value={input.songStructure} onChange={(e) => set("songStructure", e.target.value)} />
              </Field>
              <Field label="Length Target">
                <Select value={input.lengthTarget} onValueChange={(v) => set("lengthTarget", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="short">Short (~1 min)</SelectItem>
                    <SelectItem value="normal">Normal (2–3 min)</SelectItem>
                    <SelectItem value="long">Long (3.5+ min)</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Perspective">
                <Select value={input.perspective} onValueChange={(v) => set("perspective", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1st">1st Person</SelectItem>
                    <SelectItem value="2nd">2nd Person</SelectItem>
                    <SelectItem value="3rd">3rd Person</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Field label="Story Arc">
              <Input placeholder="meet → love → conflict → distance → hope" value={input.storyArc} onChange={(e) => set("storyArc", e.target.value)} />
            </Field>
            <Field label="Key Imagery Words">
              <Input placeholder="rain, neon, moonlight, ocean" value={input.keyImagery} onChange={(e) => set("keyImagery", e.target.value)} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Language Style">
                <Select value={input.languageStyle} onValueChange={(v) => set("languageStyle", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="street">Street</SelectItem>
                    <SelectItem value="clean">Clean</SelectItem>
                    <SelectItem value="poetic">Poetic</SelectItem>
                    <SelectItem value="simple">Simple</SelectItem>
                    <SelectItem value="deep">Deep</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Rhyme Density">
                <Select value={input.rhymeDensity} onValueChange={(v) => set("rhymeDensity", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Chorus Catchiness">
                <Select value={input.chorusCatchiness} onValueChange={(v) => set("chorusCatchiness", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <div className="flex flex-wrap gap-6">
              <ToggleRow label="Include Adlibs" checked={input.includeAdlibs} onChange={(v) => set("includeAdlibs", v)} />
              <ToggleRow label="Include Rap Section" checked={input.includeRap} onChange={(v) => set("includeRap", v)} />
              {input.includeRap && (
                <Field label="Rap Intensity">
                  <Select value={input.rapIntensity} onValueChange={(v) => set("rapIntensity", v)}>
                    <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="soft">Soft</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              )}
              <ToggleRow label="Explicit Words" checked={input.explicitAllowed} onChange={(v) => set("explicitAllowed", v)} />
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* ─── Generate Button ─── */}
        <Button onClick={() => onGenerate(input)} disabled={loading || !canGenerate} className="w-full gap-2" size="lg">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {loading ? "Generating…" : "Generate Everything"}
        </Button>
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-2">
      <Switch checked={checked} onCheckedChange={onChange} />
      <Label className="text-xs cursor-pointer">{label}</Label>
    </div>
  );
}
