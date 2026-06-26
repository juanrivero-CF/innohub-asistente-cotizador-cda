import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SCHEMA = process.env.DB_SCHEMA || "asistente_cotizador_cda";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .schema(SCHEMA)
      .from("cotizaciones")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json({ error: "No encontrada" }, { status: 404 });
      }
      throw error;
    }
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const updates = {
      ...body,
      updated_at: new Date().toISOString(),
    };
    delete updates.id;
    delete updates.numero;
    delete updates.created_by;
    delete updates.created_at;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .schema(SCHEMA)
      .from("cotizaciones")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
