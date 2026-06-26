import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SCHEMA = process.env.DB_SCHEMA || "asistente_cotizador_cda";

function makeNumero(count: number): string {
  const year = new Date().getFullYear();
  return `COT-${year}-${String(count + 1).padStart(4, "0")}`;
}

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
      .from("cotizaciones")
      .select(
        "id, numero, cliente_nombre, edificio_nombre, total, estado, created_at"
      )
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json(data || []);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();

    // Count existing cotizaciones to generate numero
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { count } = await (supabase as any)
      .schema(SCHEMA)
      .from("cotizaciones")
      .select("*", { count: "exact", head: true });

    const numero = makeNumero(count ?? 0);

    const cotizacion = {
      numero,
      cliente_nombre: body.cliente_nombre,
      cliente_empresa: body.cliente_empresa || null,
      cliente_email: body.cliente_email || null,
      cliente_telefono: body.cliente_telefono || null,
      edificio_nombre: body.edificio_nombre,
      edificio_direccion: body.edificio_direccion,
      items: body.items || [],
      subtotal: body.subtotal || 0,
      descuento_pct: body.descuento_pct || 0,
      total: body.total || 0,
      observaciones: body.observaciones || null,
      estado: "borrador",
      audio_transcript: body.audio_transcript || null,
      created_by: sessionData.session.user.id,
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .schema(SCHEMA)
      .from("cotizaciones")
      .insert(cotizacion)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
