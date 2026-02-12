import { Outlet, Navigate } from "react-router-dom";
import { getStoredAdmin } from "@/services/adminAuthService";
import AdminSidebar from "./AdminSidebar";

export default function AdminLayout() {
  const admin = getStoredAdmin();

  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
