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

    const { amount } = await req.json();
    if (!amount || isNaN(Number(amount))) {
      return new Response(JSON.stringify({ error: "Invalid amount" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Call Laravel API to generate QR
    const laravelRes = await fetch(`${LARAVEL_API}/payment/generate-qr`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: Number(amount) }),
    });

    if (!laravelRes.ok) {
      const errBody = await laravelRes.text();
      console.error("Laravel QR error:", laravelRes.status, errBody);
      throw new Error(`Payment API error: ${laravelRes.status}`);
    }

    const data = await laravelRes.json();
    // Expected: { payment_log_id, qr_string, amount }

    // Store reference in our DB linking user to payment
    const serviceClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: log, error: insertError } = await serviceClient
      .from("payment_logs")
      .insert({
        user_id: userId,
        tran_id: String(data.payment_log_id),
        qr_string: data.qr_string,
        amount: Number(data.amount || amount),
        client_id: String(data.payment_log_id),
        device_id: "managed-by-backend",
        request_time: new Date().toISOString(),
        hash: "managed-by-backend",
      })
      .select("id")
      .single();

    if (insertError) {
      throw new Error(`DB insert error: ${insertError.message}`);
    }

    return new Response(
      JSON.stringify({
        payment_id: log.id,
        backend_payment_id: data.payment_log_id,
        qr_string: data.qr_string,
        qr_image_url: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(data.qr_string)}`,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("KHQR generate error:", e);
    return new Response(
      JSON.stringify({ error: e.message || "Internal error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
