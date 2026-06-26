"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import AudioRecorder from "@/components/cotizacion/AudioRecorder";
import QuotationForm from "@/components/cotizacion/QuotationForm";
import type { ExtraccionAudio, CatalogoProducto } from "@/lib/types";

const SCHEMA = process.env.NEXT_PUBLIC_DB_SCHEMA || "asistente_cotizador_cda";

type Step = "record" | "review";

export default function NuevaCotizacionPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("record");
  const [extracted, setExtracted] = useState<ExtraccionAudio | null>(null);
  const [catalogo, setCatalogo] = useState<CatalogoProducto[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/catalogo`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setCatalogo(data);
      })
      .catch(() => {});
  }, []);

  const handleExtracted = (data: unknown) => {
    setExtracted(data as ExtraccionAudio);
    setStep("review");
  };

  const handleError = (msg: string) => {
    setError(msg);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSubmit = async (formData: any) => {
    setSaving(true);
    setError(null);
    try {
      const items = formData.items;
      const subtotal = items.reduce(
        (acc: number, i: { precio_total: number }) => acc + i.precio_total,
        0
      );
      const descuento = (subtotal * formData.descuento_pct) / 100;
      const total = Math.round(subtotal - descuento);

      const res = await fetch("/api/cotizaciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          subtotal,
          total,
          audio_transcript: extracted?.transcript,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Error al guardar");
      }

      const saved = await res.json();
      router.push(`/dashboard/cotizaciones/${saved.id}`);
    } catch (err) {
      setError(String(err));
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6 text-sm text-cf-text-secondary">
        <button
          onClick={() => router.push("/dashboard")}
          className="hover:text-cf-text-primary transition-colors"
        >
          Inicio
        </button>
        <span>/</span>
        <span className="text-cf-text-primary dark:text-cf-dark-text">
          Nueva cotización
        </span>
      </div>

      <h1 className="text-[20px] leading-[24px] font-medium text-cf-text-primary dark:text-cf-dark-text tracking-[0.15px] mb-6">
        Nueva Cotización
      </h1>

      {/* Steps indicator */}
      <div className="flex items-center gap-3 mb-6">
        {(["record", "review"] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                step === s
                  ? "bg-cf-green text-white"
                  : step === "review" && s === "record"
                    ? "bg-green-100 text-green-700"
                    : "bg-cf-bg-gray dark:bg-cf-dark-surface text-cf-text-secondary"
              }`}
            >
              {step === "review" && s === "record" ? "✓" : i + 1}
            </div>
            <span
              className={`text-sm ${
                step === s
                  ? "font-semibold text-cf-text-primary dark:text-cf-dark-text"
                  : "text-cf-text-secondary"
              }`}
            >
              {s === "record" ? "Grabar instrucción" : "Revisar y guardar"}
            </span>
            {i < 1 && <span className="text-cf-border mx-1">—</span>}
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-3 text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      <Card>
        {step === "record" && (
          <AudioRecorder onExtracted={handleExtracted} onError={handleError} />
        )}
        {step === "review" && extracted && (
          <>
            {/* Transcript */}
            {extracted.transcript && (
              <details className="mb-6">
                <summary className="cursor-pointer text-sm text-cf-text-secondary hover:text-cf-text-primary transition-colors">
                  Ver transcripción del audio
                </summary>
                <div className="mt-2 p-3 bg-cf-bg-gray dark:bg-cf-dark-surface rounded text-sm text-cf-text-secondary italic leading-relaxed">
                  {extracted.transcript}
                </div>
              </details>
            )}
            <QuotationForm
              extracted={extracted}
              catalogo={catalogo}
              onSubmit={handleSubmit}
              saving={saving}
            />
          </>
        )}
      </Card>
    </div>
  );
}
