# Overview

> last_updated: 2026-06-26

## Qué es

**Asistente Cotizador CDA** es una app interna del Innovation Hub de ComunidadFeliz para el equipo de ventas de Control de Acceso. Permite generar cotizaciones profesionales a partir de instrucciones de voz.

## Problema que resuelve

El proceso de cotización requería ingresar datos manualmente (cliente, edificio, productos, cantidades). Con esta herramienta, el vendedor graba una instrucción de voz que Gemini AI transcribe y estructura automáticamente.

## Flujo principal

1. Vendedor graba audio en el navegador con los datos del cliente y productos solicitados
2. El audio se envía al servidor → Gemini 2.0 Flash transcribe y extrae datos estructurados
3. El vendedor revisa y ajusta en un formulario (cambia cantidades, precios, agrega líneas)
4. Se guarda la cotización en Supabase y se puede descargar como PDF

## Usuarios objetivo

- Equipo de Ventas Control de Acceso (CDA) de ComunidadFeliz
- Solo cuentas @comunidadfeliz.cl

## Estado

En desarrollo — catálogo y plantilla PDF son placeholders que el dueño del proyecto reemplazará con los datos reales.

## URLs clave (producción)

- App: `https://asistente-cotizador-cda-production.up.railway.app`
- Hub: configurado en `NEXT_PUBLIC_HUB_URL`
