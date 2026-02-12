import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Key, Eye, EyeOff, Loader2, CheckCircle } from "lucide-react";

export default function Settings() {
  const { user, refresh } = useAuth();
  const { toast } = useToast();
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [masked, setMasked] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("api_keys")
        .select("api_key")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data?.api_key) {
        setIsSaved(true);
        const k = data.api_key;
        setMasked(k.slice(0, 6) + "••••" + k.slice(-4));
      }
      setFetching(false);
    })();
  }, [user]);

  const handleSave = async () => {
    if (!apiKeyInput.trim() || !user) return;
    setLoading(true);
    try {
      // Upsert: insert or update if exists
      const { error } = await supabase
        .from("api_keys")
        .upsert(
          { user_id: user.id, api_key: apiKeyInput.trim(), provider: "google_ai_studio" },
          { onConflict: "user_id" }
        );
      if (error) throw new Error(error.message);
      toast({ title: "Saved", description: "API key saved successfully" });
      refresh();
      setIsSaved(true);
      setMasked(apiKeyInput.slice(0, 6) + "••••" + apiKeyInput.slice(-4));
      setApiKeyInput("");
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const { data, error } = await supabase.functions.invoke("test-api-key");
      if (error) throw new Error(error.message);
      toast({
        title: data?.success ? "Valid ✅" : "Invalid ❌",
        description: data?.success ? "API key is working correctly" : (data?.error || "Key validation failed"),
        variant: data?.success ? "default" : "destructive",
      });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setTesting(false);
    }
  };

  if (fetching) return null;

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-foreground">Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" /> Google AI Studio API Key
          </CardTitle>
          <CardDescription>
            Required for AI-powered tools to function.{" "}
            <a href="https://aistudio.google.com/app/api-keys" target="_blank" rel="noopener noreferrer" className="text-primary underline hover:text-primary/80">
              Get your API key here →
            </a>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isSaved && (
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-mono">{masked}</Badge>
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm text-muted-foreground">Key saved</span>
            </div>
          )}
          <div className="space-y-2">
            <Label>{isSaved ? "Update API Key" : "Enter API Key"}</Label>
            <div className="relative">
              <Input
                type={showKey ? "text" : "password"}
                placeholder="AIza..."
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
              />
              <button
                className="absolute right-3 top-3 text-muted-foreground"
                onClick={() => setShowKey(!showKey)}
                type="button"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={loading || !apiKeyInput.trim()}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Key
            </Button>
            {isSaved && (
              <Button variant="outline" onClick={handleTest} disabled={testing}>
                {testing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Test Key
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
