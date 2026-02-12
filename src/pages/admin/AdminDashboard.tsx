import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAdminStats } from "@/services/adminService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, CreditCard, Shield, Ban } from "lucide-react";
import type { AdminStats } from "@/types";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<AdminStats>({ total_users: 0, active_subscriptions: 0, access_overrides: 0, banned_users: 0 });

  useEffect(() => {
    getAdminStats().then(setStats);
  }, []);

  const cards = [
    { label: "Total Users", value: stats.total_users, icon: Users },
    { label: "Active Subscriptions", value: stats.active_subscriptions, icon: CreditCard },
    { label: "Access Overrides", value: stats.access_overrides, icon: Shield },
    { label: "Banned Users", value: stats.banned_users, icon: Ban },
  ];

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Platform overview</p>
        </div>
        <Button onClick={() => navigate("/admin/users")}>Manage Users</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{c.label}</CardTitle>
              <c.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground">{c.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
