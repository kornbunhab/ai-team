import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mail, Save, Send, Eye, EyeOff } from "lucide-react";

interface SmtpData {
  id?: string;
  host: string;
  port: number;
  username: string;
  password_saved: boolean;
  secure: string;
  from_email: string;
  from_name: string;
  is_active: boolean;
}

const EMPTY: SmtpData = { host: '', port: 587, username: '', password_saved: false, secure: 'tls', from_email: '', from_name: 'Ai Team', is_active: false };

export default function AdminMail() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<SmtpData>(EMPTY);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("smtp-settings", { method: "GET" });
        if (error) throw error;
        if (data) setSettings(data);
      } catch (e: any) {
        console.error("Failed to load SMTP settings:", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const body: Record<string, unknown> = {
        host: settings.host,
        port: settings.port,
        username: settings.username,
        from_email: settings.from_email,
        from_name: settings.from_name,
        secure: settings.secure,
        is_active: settings.is_active,
      };
      if (settings.id) body.id = settings.id;
      if (password) body.password = password;

      const { data, error } = await supabase.functions.invoke("smtp-settings", {
        method: "POST",
        body,
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast({ title: "Saved!", description: "SMTP settings saved successfully." });
      setPassword("");
      // Reload to get the id if it was a new insert
      const { data: refreshed } = await supabase.functions.invoke("smtp-settings", { method: "GET" });
      if (refreshed) setSettings(refreshed);
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!testEmail.trim()) return;
    setTesting(true);
    try {
      const { data, error } = await supabase.functions.invoke("smtp-settings?action=test", {
        method: "POST",
        body: { test_email: testEmail },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast({ title: "Success", description: data.message || "Test email sent!" });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setTesting(false);
    }
  };

  const update = (key: keyof SmtpData, value: unknown) => setSettings((s) => ({ ...s, [key]: value }));

  if (loading) return <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Mail className="h-6 w-6 text-primary" /> Mail Configuration
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Configure SMTP settings for sending emails</p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-lg">SMTP Server Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Host</Label>
                <Input value={settings.host} onChange={(e) => update('host', e.target.value)} placeholder="smtp.gmail.com" />
              </div>
              <div className="space-y-2">
                <Label>Port</Label>
                <Input type="number" value={settings.port} onChange={(e) => update('port', parseInt(e.target.value))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Username</Label>
              <Input value={settings.username} onChange={(e) => update('username', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Password {settings.password_saved && "(saved)"}</Label>
              <div className="relative">
                <Input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={settings.password_saved ? "Leave blank to keep current" : "Enter password"} className="pr-10" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Security</Label>
              <Select value={settings.secure} onValueChange={(v) => update('secure', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="tls">TLS</SelectItem>
                  <SelectItem value="ssl">SSL</SelectItem>
                  <SelectItem value="none">None</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Sender Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>From Email</Label>
                <Input value={settings.from_email} onChange={(e) => update('from_email', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>From Name</Label>
                <Input value={settings.from_name} onChange={(e) => update('from_name', e.target.value)} />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={settings.is_active} onCheckedChange={(v) => update('is_active', v)} />
              <Label>Active</Label>
            </div>
          </CardContent>
        </Card>

        <Button onClick={handleSave} disabled={saving} className="w-full">
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
          Save Configuration
        </Button>

        <Card>
          <CardHeader><CardTitle className="text-lg">Send Test Email</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <Input placeholder="test@example.com" value={testEmail} onChange={(e) => setTestEmail(e.target.value)} />
              <Button onClick={handleTest} disabled={testing || !testEmail} variant="secondary">
                {testing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                Test
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
