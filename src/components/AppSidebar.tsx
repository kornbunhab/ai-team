import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard, Music, Image, Video, Eye, Type, Calendar, Megaphone,
  Settings, CreditCard, LogOut, HelpCircle, Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const toolItems = [
  { label: "Suno Lyric", icon: Music, path: "/tools/suno-lyric" },
  { label: "Image Prompt", icon: Image, path: "/tools/image-prompt" },
  { label: "Video Prompt", icon: Video, path: "/tools/video-prompt" },
  { label: "Media Analyst", icon: Eye, path: "/tools/media-analyst" },
  { label: "Khmer Caption", icon: Type, path: "/tools/khmer-caption" },
  { label: "Content Calendar", icon: Calendar, path: "/tools/content-calendar" },
  { label: "Ad Copy", icon: Megaphone, path: "/tools/ad-copy" },
];

const bottomItems = [
  { label: "Settings", icon: Settings, path: "/settings" },
  { label: "Billing", icon: CreditCard, path: "/billing" },
  { label: "Support", icon: HelpCircle, path: "/support" },
];

export default function AppSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClass = (path: string, exact = true) =>
    cn(
      "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
      (exact ? location.pathname === path : location.pathname.startsWith(path))
        ? "bg-sidebar-accent text-sidebar-accent-foreground"
        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
    );

  const nav = (path: string) => { navigate(path); setMobileOpen(false); };

  const sidebarContent = (
    <>
      <div className="flex h-14 items-center gap-2 border-b border-sidebar-border px-5">
        <span className="text-lg font-bold text-sidebar-primary-foreground">Ai Team</span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <button onClick={() => nav("/dashboard")} className={linkClass("/dashboard")}>
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
        </button>

        <p className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/40">
          Tools
        </p>
        {toolItems.map((item) => (
          <button key={item.path} onClick={() => nav(item.path)} className={linkClass(item.path)}>
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}

      </nav>

      <div className="space-y-1 border-t border-sidebar-border px-3 py-3">
        {bottomItems.map((item) => (
          <button key={item.path} onClick={() => nav(item.path)} className={linkClass(item.path)}>
            <item.icon className="h-4 w-4" /> {item.label}
          </button>
        ))}
        <div className="px-3 py-2 text-xs text-sidebar-foreground/50 truncate">{user?.email}</div>
        <Button variant="ghost" size="sm" className="w-full justify-start gap-3 text-sidebar-foreground/70" onClick={signOut}>
          <LogOut className="h-4 w-4" /> Sign Out
        </Button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="fixed left-4 top-4 z-50 rounded-md bg-sidebar p-2 text-sidebar-foreground lg:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-background/80 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "flex h-screen w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground",
        "fixed left-0 top-0 z-40 transition-transform lg:relative lg:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {sidebarContent}
      </aside>
    </>
  );
}
