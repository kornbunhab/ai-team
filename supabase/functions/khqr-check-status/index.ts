import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const LARAVEL_API = "https://api.aiteamtool.com";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: claims, error: claimsError } = await supabase.auth.getClaims(
      authHeader.replace("Bearer ", "")
    );
    if (claimsError || !claims?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claims.claims.sub as string;

    const { payment_id } = await req.json();
    if (!payment_id) {
      return new Response(JSON.stringify({ error: "Missing payment_id" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const serviceClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get our payment log (verify ownership)
    const { data: log, error: fetchError } = await serviceClient
      .from("payment_logs")
      .select("id, tran_id, status")
      .eq("id", payment_id)
      .eq("user_id", userId)
      .single();

    if (fetchError || !log) {
      return new Response(JSON.stringify({ error: "Payment not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Already paid
    if (log.status === 2) {
      return new Response(
        JSON.stringify({ status: "approved", payment_id: log.id }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Call Laravel API with only payment_log_id
    const checkRes = await fetch(`${LARAVEL_API}/payment/check-status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payment_log_id: log.tran_id }),
    });

    if (!checkRes.ok) {
      throw new Error(`Payment status check error: ${checkRes.status}`);
    }

    const checkData = await checkRes.json();
    const action = checkData?.status || "pending";

    // Update payment log
    const updateData: Record<string, unknown> = { status_text: action };

    if (action === "approved") {
      updateData.status = 2;

      // Grant 30 days subscription
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30);

      await serviceClient
        .from("profiles")
        .update({ subscription_expires_at: expiresAt.toISOString() })
        .eq("id", userId);
    }

    await serviceClient
      .from("payment_logs")
      .update(updateData)
      .eq("id", payment_id);

    return new Response(
      JSON.stringify({ status: action, payment_id: log.id }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("KHQR status check error:", e);
    return new Response(
      JSON.stringify({ error: e.message || "Internal error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
