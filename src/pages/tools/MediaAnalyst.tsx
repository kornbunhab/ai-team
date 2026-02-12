import { useState, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { runTool } from "@/services/toolService";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToolLockScreen } from "@/components/ToolAccessGate";
import { ResultSection, ResultText, ResultList, ResultKeyValue, RawResult, parseJsonResult } from "@/components/FormattedResult";
import { Eye, Upload, Loader2, ImageIcon, VideoIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { CopyButton } from "@/components/CopyButton";

interface ImageAnalysis {
  summary: string;
  key_details: { format: string; category: string; subject: string };
  composition: { layout: string; color_palette: string; lighting: string; depth: string };
  improvements: string[];
  recreation_prompts: { midjourney: string; dalle: string; stable_diffusion: string };
}

interface VideoAnalysis {
  summary: string;
  key_details: { format: string; category: string; style: string };
  cinematography: { camera_work: string; framing: string; transitions: string; pacing: string };
  audio: { music: string; dialogue: string; sfx: string; mix_quality: string };
  improvements: string[];
  recreation_prompts: { sora: string; runway: string; kling: string };
}

export default function MediaAnalyst() {
  const { hasAccess, user } = useAuth();
  const [tab, setTab] = useState("image");
  const [uploading, setUploading] = useState(false);
  const [rawResult, setRawResult] = useState("");
  const [imageParsed, setImageParsed] = useState<ImageAnalysis | null>(null);
  const [videoParsed, setVideoParsed] = useState<VideoAnalysis | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  if (!hasAccess) return <ToolLockScreen />;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const isImage = tab === "image";
    const validImage = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    const validVideo = ["video/mp4", "video/webm", "video/quicktime"];
    const allowed = isImage ? validImage : validVideo;

    if (!allowed.includes(file.type)) {
      toast({ title: "Invalid file type", description: `Please upload a ${isImage ? "image (JPG, PNG, WebP, GIF)" : "video (MP4, WebM, MOV)"} file.`, variant: "destructive" });
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 50MB.", variant: "destructive" });
      return;
    }

    setUploading(true);
    setRawResult("");
    setImageParsed(null);
    setVideoParsed(null);
    setPreview(null);

    const filePath = `${user.id}/${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage.from("media-uploads").upload(filePath, file);

    if (uploadError) {
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("media-uploads").getPublicUrl(filePath);
    const fileUrl = urlData.publicUrl;
    if (isImage) setPreview(fileUrl);

    try {
      const toolSlug = isImage ? "media-analyst-image" : "media-analyst-video";
      const output = await runTool(toolSlug, { fileName: file.name, fileUrl, fileType: file.type });
      setRawResult(output);
      if (isImage) {
        const data = parseJsonResult<ImageAnalysis>(output);
        if (data?.summary) setImageParsed(data);
      } else {
        const data = parseJsonResult<VideoAnalysis>(output);
        if (data?.summary) setVideoParsed(data);
      }
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Eye className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Media Analyst</h1>
          <p className="text-sm text-muted-foreground">Upload images or videos for AI-powered analysis</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <Tabs value={tab} onValueChange={(v) => { setTab(v); setRawResult(""); setPreview(null); setImageParsed(null); setVideoParsed(null); }}>
            <TabsList>
              <TabsTrigger value="image" className="gap-2"><ImageIcon className="h-4 w-4" /> Image</TabsTrigger>
              <TabsTrigger value="video" className="gap-2"><VideoIcon className="h-4 w-4" /> Video</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          <div
            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 p-10 transition-colors hover:bg-muted/50"
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" /> : <Upload className="h-10 w-10 text-muted-foreground" />}
            <p className="mt-3 text-sm font-medium text-muted-foreground">
              {uploading ? "Analyzing…" : `Click to upload ${tab === "image" ? "an image" : "a video"}`}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {tab === "image" ? "JPG, PNG, WebP, GIF (max 50MB)" : "MP4, WebM, MOV (max 50MB)"}
            </p>
            <input ref={fileRef} type="file" accept={tab === "image" ? "image/jpeg,image/png,image/webp,image/gif" : "video/mp4,video/webm,video/quicktime"} className="hidden" onChange={handleUpload} />
          </div>
        </CardContent>
      </Card>

      {preview && (
        <Card className="mt-6">
          <CardHeader><CardTitle className="text-base">Uploaded Image</CardTitle></CardHeader>
          <CardContent><img src={preview} alt="Uploaded media" className="max-h-80 rounded-lg object-contain" /></CardContent>
        </Card>
      )}

      {imageParsed && (
        <div className="mt-6 space-y-4">
          <ResultSection title="Summary" icon="📋" copyText={imageParsed.summary}>
            <ResultText text={imageParsed.summary} />
          </ResultSection>
          <ResultSection title="Key Details" icon="🔑">
            <ResultKeyValue data={imageParsed.key_details} />
          </ResultSection>
          <ResultSection title="Composition Analysis" icon="📊">
            <ResultKeyValue data={imageParsed.composition} />
          </ResultSection>
          <ResultSection title="Suggested Improvements" icon="🛠️" copyText={imageParsed.improvements.join("\n")}>
            <ResultList items={imageParsed.improvements} />
          </ResultSection>
          <ResultSection title="Recreation Prompts" icon="🎨">
            <div className="space-y-3">
              {Object.entries(imageParsed.recreation_prompts).map(([key, val]) => (
                <div key={key} className="rounded-lg bg-muted/50 p-3">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{key}</span>
                    <CopyButton text={val} />
                  </div>
                  <p className="text-sm text-foreground">{val}</p>
                </div>
              ))}
            </div>
          </ResultSection>
        </div>
      )}

      {videoParsed && (
        <div className="mt-6 space-y-4">
          <ResultSection title="Summary" icon="📋" copyText={videoParsed.summary}>
            <ResultText text={videoParsed.summary} />
          </ResultSection>
          <ResultSection title="Key Details" icon="🔑">
            <ResultKeyValue data={videoParsed.key_details} />
          </ResultSection>
          <ResultSection title="Cinematography" icon="🎥">
            <ResultKeyValue data={videoParsed.cinematography} />
          </ResultSection>
          <ResultSection title="Audio Elements" icon="🎵">
            <ResultKeyValue data={videoParsed.audio} />
          </ResultSection>
          <ResultSection title="Suggested Improvements" icon="🛠️" copyText={videoParsed.improvements.join("\n")}>
            <ResultList items={videoParsed.improvements} />
          </ResultSection>
          <ResultSection title="Recreation Prompts" icon="🎨">
            <div className="space-y-3">
              {Object.entries(videoParsed.recreation_prompts).map(([key, val]) => (
                <div key={key} className="rounded-lg bg-muted/50 p-3">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{key}</span>
                    <CopyButton text={val} />
                  </div>
                  <p className="text-sm text-foreground">{val}</p>
                </div>
              ))}
            </div>
          </ResultSection>
        </div>
      )}

      {rawResult && !imageParsed && !videoParsed && <RawResult text={rawResult} />}
    </div>
  );
}
