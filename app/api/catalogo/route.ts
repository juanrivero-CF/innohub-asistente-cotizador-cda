import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SCHEMA = process.env.DB_SCHEMA || "asistente_cotizador_cda";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .schema(SCHEMA)
      .from("catalogo_productos")
      .select("*")
      .eq("activo", true)
      .order("categoria")
      .order("nombre");

    if (error) throw error;
    return NextResponse.json(data || []);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
