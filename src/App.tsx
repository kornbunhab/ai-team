import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Landing from "./pages/Landing";
import LoginPage from "./pages/auth/Login";
import SignupPage from "./pages/auth/Signup";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import AppLayout from "./components/AppLayout";
import Dashboard from "./pages/Dashboard";
import SunoLyric from "./pages/tools/SunoLyric";
import ImagePrompt from "./pages/tools/ImagePrompt";
import VideoPrompt from "./pages/tools/VideoPrompt";
import MediaAnalyst from "./pages/tools/MediaAnalyst";
import KhmerCaption from "./pages/tools/KhmerCaption";
import ContentCalendar from "./pages/tools/ContentCalendar";
import AdCopy from "./pages/tools/AdCopy";
import Settings from "./pages/Settings";
import Billing from "./pages/Billing";
import Support from "./pages/Support";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./components/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminUserDetail from "./pages/admin/AdminUserDetail";
import AdminMail from "./pages/admin/AdminMail";
import AdminSecurity from "./pages/admin/AdminSecurity";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public */}
            <Route path="/" element={<Landing />} />

            {/* User Auth */}
            <Route path="/auth/login" element={<LoginPage />} />
            <Route path="/auth/signup" element={<SignupPage />} />
            <Route path="/auth/forgot-password" element={<ForgotPassword />} />
            <Route path="/auth/reset-password" element={<ResetPassword />} />
            {/* Redirect old /auth to /auth/login */}
            <Route path="/auth" element={<Navigate to="/auth/login" replace />} />

            {/* User App */}
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/tools/suno-lyric" element={<SunoLyric />} />
              <Route path="/tools/image-prompt" element={<ImagePrompt />} />
              <Route path="/tools/video-prompt" element={<VideoPrompt />} />
              <Route path="/tools/media-analyst" element={<MediaAnalyst />} />
              <Route path="/tools/khmer-caption" element={<KhmerCaption />} />
              <Route path="/tools/content-calendar" element={<ContentCalendar />} />
              <Route path="/tools/ad-copy" element={<AdCopy />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/support" element={<Support />} />
            </Route>

            {/* Admin Panel (separate auth) */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/users/:id" element={<AdminUserDetail />} />
              <Route path="/admin/mail" element={<AdminMail />} />
              <Route path="/admin/settings/security" element={<AdminSecurity />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
