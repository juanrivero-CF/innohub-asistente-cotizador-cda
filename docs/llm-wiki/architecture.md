# Architecture

> last_updated: 2026-06-26

## Stack

- **Framework**: Next.js 15 (App Router)
- **Auth**: Supabase Google OAuth (@supabase/ssr) — solo @comunidadfeliz.cl
- **DB**: Supabase PostgreSQL, schema `asistente_cotizador_cda`
- **IA**: Gemini 2.0 Flash via `lib/gemini.ts` + `callGeminiWithAudio()`
- **PDF**: @react-pdf/renderer (server-side en API route)
- **UI**: Tailwind CSS v4 + Design System ComunidadFeliz

## Estructura de directorios relevantes

```
app/
  dashboard/
    page.tsx                    — Lista de cotizaciones
    nueva/page.tsx              — Flujo de grabación → formulario → guardar
    cotizaciones/[id]/page.tsx  — Vista detalle + descarga PDF
  api/
    cotizaciones/
      route.ts                  — GET lista / POST crear cotización
      [id]/route.ts             — GET / PUT cotización individual
      [id]/pdf/route.ts         — GET genera y retorna PDF
      procesar-audio/route.ts   — POST audio → Gemini → ExtraccionAudio
    catalogo/route.ts           — GET productos activos del catálogo
components/
  cotizacion/
    AudioRecorder.tsx           — Graba audio con MediaRecorder API
    QuotationForm.tsx           — Formulario de revisión y edición
    QuotationPDF.tsx            — Template PDF con @react-pdf/renderer
lib/
  gemini.ts                     — callGemini() + callGeminiWithAudio()
  types.ts                      — Cotizacion, CatalogoProducto, ExtraccionAudio, etc.
```

## Flujo de datos — nueva cotización

```
[AudioRecorder] → FormData (audio blob)
  → POST /api/cotizaciones/procesar-audio
    → callGeminiWithAudio(base64, mimeType, prompt)
    → JSON: ExtraccionAudio
  → [QuotationForm] — match productos vs catálogo
    → POST /api/cotizaciones
      → INSERT cotizaciones
      → redirect a /dashboard/cotizaciones/[id]
```

## Flujo de datos — descarga PDF

```
GET /api/cotizaciones/[id]/pdf
  → SELECT cotizaciones WHERE id = [id]
  → renderToBuffer(<QuotationDocument cotizacion={...} />)
  → Response(Uint8Array, Content-Type: application/pdf)
```

## Decisiones clave

- **Gemini 2.0 Flash** para audio (no el modelo lite — necesita capacidad multimodal completa)
- **renderToBuffer server-side** para PDF — evita problemas de bundle en browser
- **Catálogo en DB**: `catalogo_productos` se puebla en la migración con datos placeholder; el owner actualiza vía Supabase dashboard
- **Schema**: `asistente_cotizador_cda` (derivado del slug del repo `innohub-asistente-cotizador-cda`)
