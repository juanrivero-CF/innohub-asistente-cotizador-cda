"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";

interface CotizacionResumen {
  id: string;
  numero: string;
  cliente_nombre: string;
  edificio_nombre: string;
  total: number;
  estado: "borrador" | "enviada" | "aprobada" | "rechazada";
  created_at: string;
}

const estadoConfig = {
  borrador: { label: "Borrador", variant: "default" as const },
  enviada: { label: "Enviada", variant: "info" as const },
  aprobada: { label: "Aprobada", variant: "success" as const },
  rechazada: { label: "Rechazada", variant: "error" as const },
};

export default function DashboardPage() {
  const router = useRouter();
  const [cotizaciones, setCotizaciones] = useState<CotizacionResumen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/cotizaciones")
      .then((r) => {
        if (!r.ok) throw new Error("Error cargando cotizaciones");
        return r.json();
      })
      .then((data) => {
        if (Array.isArray(data)) setCotizaciones(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(String(err));
        setLoading(false);
      });
  }, []);

  const formatCLP = (n: number) => `$ ${n.toLocaleString("es-CL")}`;
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("es-CL", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[20px] leading-[24px] font-medium text-cf-text-primary dark:text-cf-dark-text tracking-[0.15px]">
          Cotizaciones
        </h1>
        <Button onClick={() => router.push("/dashboard/nueva")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          Nueva cotización
        </Button>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-6 h-6 border-2 border-cf-green border-t-transparent rounded-full animate-spin" />
        </div>
      ) : cotizaciones.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center py-12 gap-4">
            <div className="w-16 h-16 bg-cf-bg-gray dark:bg-cf-dark-surface rounded-full flex items-center justify-center">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                className="text-cf-text-secondary"
              >
                <path
                  d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 2v6h6M16 13H8M16 17H8M10 9H8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="text-center">
              <p className="text-cf-text-primary dark:text-cf-dark-text font-semibold mb-1">
                Sin cotizaciones aún
              </p>
              <p className="text-sm text-cf-text-secondary">
                Crea tu primera cotización grabando una instrucción de audio
              </p>
            </div>
            <Button onClick={() => router.push("/dashboard/nueva")}>
              Crear primera cotización
            </Button>
          </div>
        </Card>
      ) : (
        <Card>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cf-border dark:border-cf-dark-border">
                <th className="text-left pb-3 text-xs font-bold text-cf-text-secondary uppercase tracking-wide">
                  Número
                </th>
                <th className="text-left pb-3 text-xs font-bold text-cf-text-secondary uppercase tracking-wide">
                  Cliente
                </th>
                <th className="text-left pb-3 text-xs font-bold text-cf-text-secondary uppercase tracking-wide">
                  Proyecto
                </th>
                <th className="text-right pb-3 text-xs font-bold text-cf-text-secondary uppercase tracking-wide">
                  Total
                </th>
                <th className="text-center pb-3 text-xs font-bold text-cf-text-secondary uppercase tracking-wide">
                  Estado
                </th>
                <th className="text-left pb-3 text-xs font-bold text-cf-text-secondary uppercase tracking-wide">
                  Fecha
                </th>
                <th className="pb-3 w-10" />
              </tr>
            </thead>
            <tbody>
              {cotizaciones.map((cot) => (
                <tr
                  key={cot.id}
                  className="border-b border-cf-border dark:border-cf-dark-border hover:bg-cf-bg-gray dark:hover:bg-cf-dark-surface cursor-pointer transition-colors"
                  onClick={() =>
                    router.push(`/dashboard/cotizaciones/${cot.id}`)
                  }
                >
                  <td className="py-3 font-mono text-xs text-cf-green">
                    {cot.numero}
                  </td>
                  <td className="py-3 font-medium text-cf-text-primary dark:text-cf-dark-text">
                    {cot.cliente_nombre}
                  </td>
                  <td className="py-3 text-cf-text-secondary">
                    {cot.edificio_nombre}
                  </td>
                  <td className="py-3 text-right font-medium text-cf-text-primary dark:text-cf-dark-text">
                    {formatCLP(cot.total)}
                  </td>
                  <td className="py-3 text-center">
                    <Badge
                      variant={estadoConfig[cot.estado]?.variant ?? "default"}
                    >
                      {estadoConfig[cot.estado]?.label ?? cot.estado}
                    </Badge>
                  </td>
                  <td className="py-3 text-cf-text-secondary text-xs">
                    {formatDate(cot.created_at)}
                  </td>
                  <td className="py-3">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="text-cf-text-secondary"
                    >
                      <path
                        d="M9 18l6-6-6-6"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
