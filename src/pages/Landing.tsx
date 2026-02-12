import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Music, Image, Video, Eye, ArrowRight, Sparkles } from "lucide-react";

const tools = [
  { icon: Music, name: "Suno Lyric Generator", desc: "Create captivating song lyrics from any theme or mood" },
  { icon: Image, name: "Image Prompt Generator", desc: "Craft detailed prompts for AI image generation tools" },
  { icon: Video, name: "Video Prompt Generator", desc: "Generate professional video production prompts" },
  { icon: Eye, name: "Media Analyst", desc: "Analyze images and videos with AI-powered insights" },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/20">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <span className="text-lg font-bold text-foreground">Ai Team</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/auth")}
            className="gap-2 border-border/60 hover:bg-secondary"
          >
            Login
          </Button>
        </div>
      </header>

      {/* Hero */}
      <main>
        <section className="container mx-auto px-6 py-20 text-center lg:py-28">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-border/60 bg-secondary/50 px-4 py-1.5 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            AI-Powered Creative Suite
          </div>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Create. Enhance.
            <span className="block text-primary">Analyze.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-muted-foreground lg:text-lg">
            Generate lyrics, craft image & video prompts, and analyze media — all powered by Google Gemini AI. One hub, unlimited creativity.
          </p>
          <Button size="lg" className="mt-10 gap-2 px-8 text-base" onClick={() => navigate("/auth")}>
            Get Started
            <ArrowRight className="h-4 w-4" />
          </Button>
        </section>

        {/* Tool cards */}
        <section className="container mx-auto px-6 pb-20">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tools.map((t) => (
              <div
                key={t.name}
                className="group rounded-xl border border-border/60 bg-card p-6 transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
              >
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
                  <t.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-base font-semibold text-card-foreground">{t.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{t.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/40 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Ai Team Tool Hub. All rights reserved.
      </footer>
    </div>
  );
}
