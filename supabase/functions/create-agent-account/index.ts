import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("AGENTTRACK_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "Configuration serveur incomplète." }, 500);

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ error: "Connexion requise." }, 401);

  const caller = createClient(url, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await caller.auth.getUser();
  if (userError || !userData.user) return json({ error: "Session invalide." }, 401);

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: manager, error: managerError } = await admin
    .from("profiles")
    .select("id, username, role")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (managerError || manager?.role !== "manager" || manager.username !== "LESAGEM") {
    return json({ error: "Seul le responsable LESAGEM peut créer des comptes." }, 403);
  }

  let body: { name?: string; username?: string; password?: string; role?: string; team?: string };
  try { body = await req.json(); } catch { return json({ error: "Données invalides." }, 400); }

  const name = String(body.name ?? "").trim();
  const username = String(body.username ?? "").trim().toUpperCase();
  const password = String(body.password ?? "");
  const role = body.role === "chef" ? "chef" : body.role === "agent" ? "agent" : "";
  const team = String(body.team ?? "").trim() || null;

  if (!name || !/^[A-Z0-9._-]{3,24}$/.test(username) || password.length < 8 || !role) {
    return json({ error: "Nom, identifiant (3 à 24 caractères), mot de passe (8 caractères minimum) et rôle requis." }, 400);
  }

  const email = username.toLowerCase() + "@agenttrack.invalid";
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { username, display_name: name },
  });
  if (createError || !created.user) {
    return json({ error: createError?.message ?? "Impossible de créer le compte." }, 409);
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: created.user.id,
    username,
    display_name: name,
    role,
    team,
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return json({ error: "Le profil n'a pas pu être créé : " + profileError.message }, 500);
  }

  return json({ success: true, username, name, role, team });
});
