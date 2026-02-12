import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lock, Music, Image, Video, Eye, Type, Calendar, Megaphone } from "lucide-react";

const tools = [
  { icon: Music, name: "Suno Lyric Builder", desc: "Generate song lyrics from themes", path: "/tools/suno-lyric" },
  { icon: Image, name: "Image Prompt Enhancer", desc: "Logo, Banner & Poster prompts", path: "/tools/image-prompt" },
  { icon: Video, name: "Video Prompt Enhancer", desc: "Sora, Kling, Gemini, Luma, Runway", path: "/tools/video-prompt" },
  { icon: Eye, name: "Media Analyst", desc: "Analyze images & videos with AI", path: "/tools/media-analyst" },
  { icon: Type, name: "Khmer Caption & Hook", desc: "Generate Khmer captions & hooks", path: "/tools/khmer-caption" },
  { icon: Calendar, name: "Content Calendar", desc: "30-day content plan generator", path: "/tools/content-calendar" },
  { icon: Megaphone, name: "Ad Copy Builder", desc: "FB & TikTok ad copy", path: "/tools/ad-copy" },
];

export default function Dashboard() {
  const { hasAccess, subscription, user } = useAuth();
  const navigate = useNavigate();

  const statusLabel = user?.access_override
    ? "Admin Access"
    : subscription?.status === 'active' && subscription.expires_at
      ? `Active until ${new Date(subscription.expires_at).toLocaleDateString()}`
      : "No active subscription";

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Select a tool to get started</p>
        <Badge className="mt-2" variant={hasAccess ? "default" : "secondary"}>
          {statusLabel}
        </Badge>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {tools.map((tool) => {
          const locked = !hasAccess;
          return (
            <Card
              key={tool.path}
              className={`cursor-pointer transition-all hover:shadow-lg hover:border-primary/40 ${locked ? "opacity-60" : ""}`}
              onClick={() => locked ? navigate('/billing') : navigate(tool.path)}
            >
              <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <tool.icon className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-base">{tool.name}</CardTitle>
                {locked && <Lock className="ml-auto h-4 w-4 text-muted-foreground" />}
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{tool.desc}</p>
                {locked && (
                  <Button variant="link" size="sm" className="mt-2 h-auto p-0 text-xs text-primary">
                    Subscribe to unlock →
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
