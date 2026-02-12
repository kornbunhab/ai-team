import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CreditCard, CheckCircle2, QrCode, Clock, Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const PLAN_PRICE = 4.99;

export default function Billing() {
  const { hasAccess, subscription, user, refresh } = useAuth();
  const { toast } = useToast();

  const [qrLoading, setQrLoading] = useState(false);
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const expiryDate = subscription?.expires_at ? new Date(subscription.expires_at) : null;
  const isActive = user?.access_override || (expiryDate && expiryDate > new Date());

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  const handlePay = async () => {
    setQrLoading(true);
    setQrImageUrl(null);
    setPaymentId(null);
    setPaymentStatus(null);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (!token) throw new Error("Not authenticated");

      const res = await supabase.functions.invoke("khqr-generate-qr", {
        body: { amount: PLAN_PRICE },
      });

      if (res.error) throw new Error(res.error.message);

      const data = res.data;
      setQrImageUrl(data.qr_image_url);
      setPaymentId(data.payment_id);
      setPaymentStatus("pending");

      // Start polling
      startPolling(data.payment_id);
    } catch (e: any) {
      toast({ title: "Payment Error", description: e.message, variant: "destructive" });
    } finally {
      setQrLoading(false);
    }
  };

  const startPolling = (id: string) => {
    if (pollingRef.current) clearInterval(pollingRef.current);

    pollingRef.current = setInterval(async () => {
      try {
        const res = await supabase.functions.invoke("khqr-check-status", {
          body: { payment_id: id },
        });

        if (res.error) return;

        const status = res.data?.status;
        setPaymentStatus(status);

        if (status === "approved") {
          clearInterval(pollingRef.current!);
          pollingRef.current = null;
          toast({ title: "Payment Successful! 🎉", description: "Your subscription is now active for 30 days." });
          // Refresh auth to update subscription state
          if (refresh) refresh();
        }
      } catch {
        // silently retry
      }
    }, 5000);

    // Stop polling after 10 minutes
    setTimeout(() => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
        setPaymentStatus("expired");
      }
    }, 600000);
  };

  const cancelPayment = () => {
    if (pollingRef.current) clearInterval(pollingRef.current);
    pollingRef.current = null;
    setQrImageUrl(null);
    setPaymentId(null);
    setPaymentStatus(null);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Billing</h1>

      {!isActive && !paymentStatus && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Your tools are locked</AlertTitle>
          <AlertDescription>
            You don't have an active subscription. Subscribe below to unlock all tools.
          </AlertDescription>
        </Alert>
      )}

      {(isActive && !paymentStatus) && (
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle>Access Active</AlertTitle>
          <AlertDescription>
            {user?.access_override
              ? "Access granted by admin — no expiry."
              : `Your subscription is active until ${expiryDate!.toLocaleDateString()}.`}
          </AlertDescription>
        </Alert>
      )}

      {paymentStatus === "approved" && (
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle>Payment Confirmed! 🎉</AlertTitle>
          <AlertDescription>
            Your 30-day subscription is now active. Enjoy all AI tools!
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Monthly Access — ${PLAN_PRICE}
          </CardTitle>
          <CardDescription>Full access to all AI-powered tools for 30 days</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>✓ Suno Lyric Builder</li>
            <li>✓ Image Prompt Enhancer</li>
            <li>✓ Video Prompt Enhancer</li>
            <li>✓ Media Analyst</li>
            <li>✓ Khmer Caption & Hook Generator</li>
            <li>✓ Content Calendar & Ad Copy</li>
          </ul>

          {/* QR Code Display */}
          {qrImageUrl && paymentStatus === "pending" && (
            <div className="flex flex-col items-center gap-4 rounded-lg border border-border bg-muted/30 p-6">
              <p className="text-sm font-medium text-foreground">Scan with any banking app to pay</p>
              <img
                src={qrImageUrl}
                alt="KHQR Payment Code"
                className="h-[250px] w-[250px] rounded-md bg-white p-2"
              />
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4 animate-pulse" />
                Waiting for payment confirmation…
              </div>
              <Button variant="ghost" size="sm" onClick={cancelPayment}>
                Cancel
              </Button>
            </div>
          )}

          {paymentStatus === "expired" && (
            <div className="text-center text-sm text-muted-foreground">
              QR code expired. Please try again.
            </div>
          )}

          {/* Pay Button */}
          {paymentStatus !== "pending" && paymentStatus !== "approved" && (
            <Button onClick={handlePay} disabled={qrLoading} className="w-full" size="lg">
              {qrLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <QrCode className="mr-2 h-4 w-4" />
              )}
              {qrLoading ? "Generating QR…" : "Pay with KHQR"}
            </Button>
          )}

          <p className="text-center text-xs text-muted-foreground">
            Powered by ABA PayWay • Scan with any KHQR-supported bank
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
