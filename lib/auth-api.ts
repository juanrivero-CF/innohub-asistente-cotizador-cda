import { createClient } from "@supabase/supabase-js";

// Verify a user's access token and return their profile.
// Used by API routes that need auth but can't use cookies.
// Reads the profile with the user's own JWT (RLS: profiles_select_own) — projects
// do NOT have the service role key.
export async function verifyToken(request: Request) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.replace("Bearer ", "");
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${token}` } } }
  );

  const { data } = await supabase.auth.getUser(token);
  if (!data.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", data.user.id)
    .single();

  return profile;
}
