import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function getSupabase() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = getSupabase();
    const url = new URL(req.url);
    const action = url.searchParams.get("action");

    // GET: Load settings (mask password)
    if (req.method === "GET") {
      const { data, error } = await supabase
        .from("smtp_settings")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        return new Response(
          JSON.stringify({
            id: data.id,
            host: data.host,
            port: data.port,
            username: data.username,
            from_email: data.from_email,
            from_name: data.from_name,
            secure: data.secure,
            is_active: data.is_active,
            password_saved: true,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify(null),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // POST: Save or test
    if (req.method === "POST") {
      const body = await req.json();

      if (action === "test") {
        const { test_email } = body;
        if (!test_email) {
          return new Response(
            JSON.stringify({ error: "test_email is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { data: smtp } = await supabase
          .from("smtp_settings")
          .select("*")
          .eq("is_active", true)
          .limit(1)
          .maybeSingle();

        if (!smtp) {
          return new Response(
            JSON.stringify({ error: "No active SMTP settings configured" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const tls = smtp.secure === "tls" || smtp.secure === "ssl";
        const client = new SMTPClient({
          connection: {
            hostname: smtp.host,
            port: smtp.port,
            tls,
            auth: {
              username: smtp.username,
              password: smtp.password_encrypted,
            },
          },
        });

        await client.send({
          from: `${smtp.from_name} <${smtp.from_email}>`,
          to: test_email,
          subject: "Team168 - Test Email",
          html: `<div style="font-family:Arial;padding:24px;"><h2>✅ SMTP Configuration Working!</h2><p>This is a test email from your Team168 mail configuration.</p></div>`,
        });

        await client.close();

        return new Response(
          JSON.stringify({ success: true, message: `Test email sent to ${test_email}!` }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Save settings
      const { host, port, username, password, from_email, from_name, secure, is_active, id } = body;

      if (!host || !port || !username || !from_email || !from_name) {
        return new Response(
          JSON.stringify({ error: "Missing required fields" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const record: Record<string, unknown> = {
        host,
        port: Number(port),
        username,
        from_email,
        from_name,
        secure: secure || "tls",
        is_active: is_active !== false,
      };

      if (id) {
        if (password) {
          record.password_encrypted = password;
        }
        const { error } = await supabase
          .from("smtp_settings")
          .update(record)
          .eq("id", id);
        if (error) throw error;
      } else {
        if (!password) {
          return new Response(
            JSON.stringify({ error: "Password is required for new configuration" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        record.password_encrypted = password;
        const { error } = await supabase.from("smtp_settings").insert(record);
        if (error) throw error;
      }

      return new Response(
        JSON.stringify({ success: true, message: "Settings saved" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("smtp-settings error:", error);
    const msg = error instanceof Error ? error.message : "Internal error";
    return new Response(
      JSON.stringify({ error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
