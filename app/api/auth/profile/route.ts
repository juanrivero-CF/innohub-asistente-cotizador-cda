import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getInitialRole } from "@/lib/auth";
import { fireAccessLog } from "@/lib/access-log";

// POST /api/auth/profile — Create or update profile after login
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  // Cliente autenticado + RLS (auth.uid() = id). NO se usa service role.
  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (!existing) {
    // Primer login: crear el profile con el rol inicial (policy profiles_insert_own).
    const { error } = await supabase.from("profiles").insert({
      id: user.id,
      email: user.email,
      full_name: user.user_metadata?.full_name || null,
      avatar_url: user.user_metadata?.avatar_url || null,
      role: getInitialRole(user.email),
    });
    if (error) console.error("Profile insert error:", error.message);
  } else {
    // Login posterior: actualizar datos SIN tocar `role` (no revertir promociones a admin).
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: user.user_metadata?.full_name || null,
        avatar_url: user.user_metadata?.avatar_url || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);
    if (error) console.error("Profile update error:", error.message);
  }

  fireAccessLog(user.email);
  return NextResponse.json({ success: true });
}
