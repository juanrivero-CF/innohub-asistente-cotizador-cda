import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { callGeminiWithAudio } from "@/lib/gemini";
import type { ExtraccionAudio } from "@/lib/types";

const SYSTEM_PROMPT = `Eres un asistente especializado en extraer datos de cotizaciones de control de acceso para ComunidadFeliz.

A partir de la transcripción del audio, extrae la siguiente información y devuelve SOLO un JSON válido (sin markdown, sin explicaciones):

{
  "cliente_nombre": "nombre completo del cliente",
  "cliente_empresa": "empresa o null si no se menciona",
  "cliente_email": "email o null si no se menciona",
  "cliente_telefono": "teléfono o null si no se menciona",
  "edificio_nombre": "nombre del edificio o proyecto",
  "edificio_direccion": "dirección del edificio",
  "productos_detectados": [
    {
      "nombre_mencionado": "descripción del producto mencionado",
      "cantidad": número,
      "observacion": "detalle adicional o null"
    }
  ],
  "observaciones": "observaciones generales o null",
  "transcript": "transcripción completa del audio"
}

Si no puedes identificar algún campo, usa null. Devuelve SOLO el JSON.`;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const formData = await request.formData();
    const audioFile = formData.get("audio") as File | null;

    if (!audioFile) {
      return NextResponse.json(
        { error: "No se recibió audio" },
        { status: 400 }
      );
    }

    const audioBytes = await audioFile.arrayBuffer();
    const audioBase64 = Buffer.from(audioBytes).toString("base64");
    const mimeType = audioFile.type || "audio/webm";

    const raw = await callGeminiWithAudio(
      audioBase64,
      mimeType,
      "Extrae los datos de cotización del audio según las instrucciones.",
      {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 2048,
      }
    );

    const cleaned = raw
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();
    let extracted: ExtraccionAudio;

    try {
      extracted = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        { error: "No se pudo interpretar la respuesta de IA", raw },
        { status: 422 }
      );
    }

    return NextResponse.json(extracted);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
