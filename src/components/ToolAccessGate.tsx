import { useNavigate } from "react-router-dom";
import { Lock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function ToolLockScreen() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-lg py-20 text-center">
      <Lock className="mx-auto h-12 w-12 text-muted-foreground" />
      <h2 className="mt-4 text-xl font-semibold text-foreground">Tool Locked</h2>
      <p className="mt-2 text-muted-foreground">Subscribe to access this tool.</p>
      <Button className="mt-6" onClick={() => navigate("/billing")}>
        View Plans
      </Button>
    </div>
  );
}

export function ApiKeyMissingAlert() {
  const navigate = useNavigate();
  return (
    <Alert variant="destructive" className="mb-6">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>API Key Missing</AlertTitle>
      <AlertDescription className="flex items-center gap-2">
        Please add your API key in{" "}
        <Button variant="link" size="sm" className="h-auto p-0" onClick={() => navigate("/settings")}>
          Settings
        </Button>{" "}
        to enable AI-powered generation.
      </AlertDescription>
    </Alert>
  );
}
