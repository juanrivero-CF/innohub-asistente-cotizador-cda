"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import type { Cotizacion, EstadoCotizacion } from "@/lib/types";

const estadoConfig = {
  borrador: { label: "Borrador", variant: "default" as const },
  enviada: { label: "Enviada", variant: "info" as const },
  aprobada: { label: "Aprobada", variant: "success" as const },
  rechazada: { label: "Rechazada", variant: "error" as const },
};

const ESTADO_TRANSITIONS: EstadoCotizacion[] = [
  "borrador",
  "enviada",
  "aprobada",
  "rechazada",
];

export default function CotizacionDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [cotizacion, setCotizacion] = useState<Cotizacion | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [updatingEstado, setUpdatingEstado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/cotizaciones/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Cotización no encontrada");
        return r.json();
      })
      .then((data) => {
        setCotizacion(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(String(err));
        setLoading(false);
      });
  }, [id]);

  const downloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      const res = await fetch(`/api/cotizaciones/${id}/pdf`);
      if (!res.ok) throw new Error("Error generando PDF");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${cotizacion?.numero}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(String(err));
    } finally {
      setDownloadingPdf(false);
    }
  };

  const changeEstado = async (estado: EstadoCotizacion) => {
    if (!cotizacion) return;
    setUpdatingEstado(true);
    try {
      const res = await fetch(`/api/cotizaciones/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado }),
      });
      if (!res.ok) throw new Error("Error actualizando estado");
      const updated = await res.json();
      setCotizacion(updated);
    } catch (err) {
      setError(String(err));
    } finally {
      setUpdatingEstado(false);
    }
  };

  const formatCLP = (n: number) => `$ ${n.toLocaleString("es-CL")}`;
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("es-CL", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-6 h-6 border-2 border-cf-green border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !cotizacion) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <p className="text-red-600">{error || "No encontrada"}</p>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => router.push("/dashboard")}
          >
            Volver
          </Button>
        </Card>
      </div>
    );
  }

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
          {cotizacion.numero}
        </span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-[20px] leading-[24px] font-medium text-cf-text-primary dark:text-cf-dark-text tracking-[0.15px]">
            {cotizacion.numero}
          </h1>
          <p className="text-sm text-cf-text-secondary mt-1">
            {formatDate(cotizacion.created_at)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge
            variant={estadoConfig[cotizacion.estado]?.variant ?? "default"}
          >
            {estadoConfig[cotizacion.estado]?.label ?? cotizacion.estado}
          </Badge>
          <Button
            onClick={downloadPdf}
            disabled={downloadingPdf}
            variant="secondary"
            size="small"
          >
            {downloadingPdf ? (
              <div className="w-3 h-3 border border-cf-text-secondary border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            Descargar PDF
          </Button>
          {/* Cambiar estado */}
          <select
            className="h-9 px-3 rounded-full text-sm border border-cf-border dark:border-cf-dark-border bg-cf-bg-white dark:bg-cf-dark-surface text-cf-text-primary dark:text-cf-dark-text cursor-pointer"
            value={cotizacion.estado}
            onChange={(e) => changeEstado(e.target.value as EstadoCotizacion)}
            disabled={updatingEstado}
          >
            {ESTADO_TRANSITIONS.map((e) => (
              <option key={e} value={e}>
                {estadoConfig[e].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Cliente */}
        <Card>
          <h2 className="text-sm font-bold text-cf-text-primary dark:text-cf-dark-text uppercase tracking-wide mb-3">
            Cliente
          </h2>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-cf-text-secondary">Nombre: </span>
              <span className="font-medium text-cf-text-primary dark:text-cf-dark-text">
                {cotizacion.cliente_nombre}
              </span>
            </div>
            {cotizacion.cliente_empresa && (
              <div>
                <span className="text-cf-text-secondary">Empresa: </span>
                <span className="text-cf-text-primary dark:text-cf-dark-text">
                  {cotizacion.cliente_empresa}
                </span>
              </div>
            )}
            {cotizacion.cliente_email && (
              <div>
                <span className="text-cf-text-secondary">Email: </span>
                <span className="text-cf-text-primary dark:text-cf-dark-text">
                  {cotizacion.cliente_email}
                </span>
              </div>
            )}
            {cotizacion.cliente_telefono && (
              <div>
                <span className="text-cf-text-secondary">Tel: </span>
                <span className="text-cf-text-primary dark:text-cf-dark-text">
                  {cotizacion.cliente_telefono}
                </span>
              </div>
            )}
          </div>
        </Card>

        {/* Proyecto */}
        <Card>
          <h2 className="text-sm font-bold text-cf-text-primary dark:text-cf-dark-text uppercase tracking-wide mb-3">
            Proyecto
          </h2>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-cf-text-secondary">Edificio: </span>
              <span className="font-medium text-cf-text-primary dark:text-cf-dark-text">
                {cotizacion.edificio_nombre}
              </span>
            </div>
            <div>
              <span className="text-cf-text-secondary">Dirección: </span>
              <span className="text-cf-text-primary dark:text-cf-dark-text">
                {cotizacion.edificio_direccion}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabla de productos */}
      <Card>
        <h2 className="text-sm font-bold text-cf-text-primary dark:text-cf-dark-text uppercase tracking-wide mb-4">
          Productos y Servicios
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-cf-border dark:border-cf-dark-border">
              <th className="text-left pb-2 text-xs font-bold text-cf-text-secondary uppercase tracking-wide">
                Código
              </th>
              <th className="text-left pb-2 text-xs font-bold text-cf-text-secondary uppercase tracking-wide">
                Descripción
              </th>
              <th className="text-center pb-2 text-xs font-bold text-cf-text-secondary uppercase tracking-wide">
                Cant.
              </th>
              <th className="text-right pb-2 text-xs font-bold text-cf-text-secondary uppercase tracking-wide">
                P. Unitario
              </th>
              <th className="text-right pb-2 text-xs font-bold text-cf-text-secondary uppercase tracking-wide">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {cotizacion.items.map((item, i) => (
              <tr
                key={i}
                className="border-b border-cf-border dark:border-cf-dark-border"
              >
                <td className="py-2 font-mono text-xs text-cf-text-secondary">
                  {item.codigo}
                </td>
                <td className="py-2 text-cf-text-primary dark:text-cf-dark-text">
                  {item.nombre}
                  {item.observacion && (
                    <p className="text-xs text-cf-text-secondary italic">
                      {item.observacion}
                    </p>
                  )}
                </td>
                <td className="py-2 text-center text-cf-text-primary dark:text-cf-dark-text">
                  {item.cantidad}
                </td>
                <td className="py-2 text-right text-cf-text-secondary">
                  {formatCLP(item.precio_unitario)}
                </td>
                <td className="py-2 text-right font-medium text-cf-text-primary dark:text-cf-dark-text">
                  {formatCLP(item.precio_total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totales */}
        <div className="flex justify-end mt-4 pt-4 border-t border-cf-border dark:border-cf-dark-border">
          <div className="w-56 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-cf-text-secondary">Subtotal</span>
              <span className="font-medium">
                {formatCLP(cotizacion.subtotal)}
              </span>
            </div>
            {cotizacion.descuento_pct > 0 && (
              <div className="flex justify-between">
                <span className="text-cf-text-secondary">
                  Descuento ({cotizacion.descuento_pct}%)
                </span>
                <span className="text-cf-error">
                  -
                  {formatCLP(
                    (cotizacion.subtotal * cotizacion.descuento_pct) / 100
                  )}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-cf-border dark:border-cf-dark-border">
              <span className="font-bold text-cf-text-primary dark:text-cf-dark-text">
                TOTAL
              </span>
              <span className="font-bold text-lg text-cf-green">
                {formatCLP(cotizacion.total)}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Observaciones */}
      {cotizacion.observaciones && (
        <Card className="mt-6">
          <h2 className="text-sm font-bold text-cf-text-primary dark:text-cf-dark-text uppercase tracking-wide mb-2">
            Observaciones
          </h2>
          <p className="text-sm text-cf-text-secondary leading-relaxed">
            {cotizacion.observaciones}
          </p>
        </Card>
      )}

      {/* Transcript */}
      {cotizacion.audio_transcript && (
        <Card className="mt-6">
          <details>
            <summary className="cursor-pointer text-sm text-cf-text-secondary hover:text-cf-text-primary transition-colors">
              Transcripción del audio original
            </summary>
            <p className="mt-2 text-sm text-cf-text-secondary italic leading-relaxed">
              {cotizacion.audio_transcript}
            </p>
          </details>
        </Card>
      )}
    </div>
  );
}
