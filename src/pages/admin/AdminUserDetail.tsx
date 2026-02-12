import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getUser, updateUser } from "@/services/adminService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CalendarPlus, ArrowLeft } from "lucide-react";
import type { User } from "@/types";

export default function AdminUserDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [user, setUser] = useState<(User & { subscription_expires_at?: string }) | null>(null);
  const [overrideEnabled, setOverrideEnabled] = useState(false);
  const [isBanned, setIsBanned] = useState(false);
  const [bannedReason, setBannedReason] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getUser(id).then((data) => {
      setUser(data);
      setOverrideEnabled(data.access_override ?? false);
      setIsBanned(data.is_banned ?? false);
      setBannedReason(data.banned_reason ?? "");
      if (data.subscription_expires_at) {
        setExpiryDate(data.subscription_expires_at.split("T")[0]);
      }
      setLoading(false);
    });
  }, [id]);

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await updateUser(id, {
        access_override: overrideEnabled,
        is_banned: isBanned,
        banned_reason: isBanned ? bannedReason : undefined,
        subscription_expires_at: expiryDate ? new Date(expiryDate).toISOString() : undefined,
      });
      toast({ title: "Saved", description: "User updated successfully." });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const grant30Days = () => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    setExpiryDate(d.toISOString().split("T")[0]);
  };

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate("/admin/users")} className="mb-2">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Users
      </Button>
      <h1 className="text-2xl font-bold text-foreground">User: {user?.email || id?.slice(0, 8)}</h1>

      <Card>
        <CardHeader><CardTitle className="text-base">Access Override</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Switch checked={overrideEnabled} onCheckedChange={setOverrideEnabled} />
            <Label>Grant free access (bypass subscription)</Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Ban Status</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Switch checked={isBanned} onCheckedChange={setIsBanned} />
            <Label>User is banned</Label>
          </div>
          {isBanned && (
            <div className="space-y-2">
              <Label>Ban Reason</Label>
              <Textarea value={bannedReason} onChange={(e) => setBannedReason(e.target.value)} placeholder="Reason for banning..." />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Subscription Expiry</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
          <Button onClick={grant30Days} size="sm" variant="secondary">
            <CalendarPlus className="mr-2 h-4 w-4" /> Grant 30 Days
          </Button>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save Changes
      </Button>
    </div>
  );
}
