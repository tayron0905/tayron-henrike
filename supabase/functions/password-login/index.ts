// Supabase Edge Function: password-login
// Required secrets: LOGIN_PASSWORD, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  try {
    const { password } = await req.json();
    const expected = Deno.env.get("LOGIN_PASSWORD");
    const email = "tayrondrankiewicz0905@gmail.com";
    if (!expected || typeof password !== "string" || password !== expected) {
      return Response.json({ error: "Invalid credentials" }, { status: 401, headers: corsHeaders });
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    let { data: userData, error: userError } = await admin.auth.admin.getUserById(
      // Find the shared gallery account by email below if no user ID is available.
      "00000000-0000-0000-0000-000000000000"
    );
    if (userError || !userData?.user) {
      const listed = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (listed.error) throw listed.error;
      let user = listed.data.users.find((u) => u.email?.toLowerCase() === email);
      if (!user) {
        const created = await admin.auth.admin.createUser({ email, email_confirm: true, password: crypto.randomUUID() + crypto.randomUUID() });
        if (created.error) throw created.error;
        user = created.data.user;
      }
      const generated = await admin.auth.admin.generateLink({ type: "magiclink", email: user.email! });
      if (generated.error || !generated.data.properties?.hashed_token) throw generated.error ?? new Error("Could not generate sign-in token");
      return Response.json({ email: user.email, token_hash: generated.data.properties.hashed_token }, { headers: corsHeaders });
    }

    const generated = await admin.auth.admin.generateLink({ type: "magiclink", email });
    if (generated.error || !generated.data.properties?.hashed_token) throw generated.error ?? new Error("Could not generate sign-in token");
    return Response.json({ email, token_hash: generated.data.properties.hashed_token }, { headers: corsHeaders });
  } catch (error) {
    console.error("password-login error:", error);
    return Response.json({ error: "Login unavailable" }, { status: 500, headers: corsHeaders });
  }
});
