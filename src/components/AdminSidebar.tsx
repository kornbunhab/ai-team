import { useNavigate, useLocation } from "react-router-dom";
import { getStoredAdmin, adminLogout } from "@/services/adminAuthService";
import {
  LayoutDashboard, Users, Mail, Lock, LogOut, Shield, Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const navItems = [
  { label: "Overview", icon: LayoutDashboard, path: "/admin", exact: true },
  { label: "Users", icon: Users, path: "/admin/users" },
  { label: "Mail Config", icon: Mail, path: "/admin/mail" },
  { label: "Security", icon: Lock, path: "/admin/settings/security" },
];

export default function AdminSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const admin = getStoredAdmin();
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClass = (path: string, exact = false) =>
    cn(
      "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
      (exact ? location.pathname === path : location.pathname.startsWith(path))
        ? "bg-destructive/20 text-destructive"
        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
    );

  const nav = (path: string) => { navigate(path); setMobileOpen(false); };

  const sidebarContent = (
    <>
      <div className="flex h-14 items-center gap-2 border-b border-sidebar-border px-5">
        <Shield className="h-5 w-5 text-destructive" />
        <span className="text-lg font-bold text-sidebar-primary-foreground">Admin Panel</span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => (
          <button key={item.path} onClick={() => nav(item.path)} className={linkClass(item.path, item.exact)}>
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="space-y-1 border-t border-sidebar-border px-3 py-3">
        <div className="px-3 py-2 text-xs text-sidebar-foreground/50 truncate">
          {admin?.email ?? "admin"}
        </div>
        <Button variant="ghost" size="sm" className="w-full justify-start gap-3 text-sidebar-foreground/70" onClick={adminLogout}>
          <LogOut className="h-4 w-4" /> Sign Out
        </Button>
      </div>
    </>
  );

  return (
    <>
      <button
        className="fixed left-4 top-4 z-50 rounded-md bg-sidebar p-2 text-sidebar-foreground lg:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <Menu className="h-5 w-5" />
      </button>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-background/80 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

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
