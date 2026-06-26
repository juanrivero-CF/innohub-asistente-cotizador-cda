import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { QuotationDocument } from "@/components/cotizacion/QuotationPDF";
import type { Cotizacion } from "@/lib/types";
import type { DocumentProps } from "@react-pdf/renderer";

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

    const cotizacion = data as Cotizacion;
    const element = React.createElement(QuotationDocument, {
      cotizacion,
    }) as React.ReactElement<DocumentProps>;

    const pdfBuffer = await renderToBuffer(element);

    return new Response(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${cotizacion.numero}.pdf"`,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
