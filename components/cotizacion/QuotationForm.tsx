"use client";

import { useState, useEffect } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import type {
  ExtraccionAudio,
  ItemCotizacion,
  CatalogoProducto,
} from "@/lib/types";

interface QuotationFormProps {
  extracted: ExtraccionAudio;
  catalogo: CatalogoProducto[];
  onSubmit: (data: FormData) => Promise<void>;
  saving: boolean;
}

interface FormData {
  cliente_nombre: string;
  cliente_empresa: string;
  cliente_email: string;
  cliente_telefono: string;
  edificio_nombre: string;
  edificio_direccion: string;
  items: ItemCotizacion[];
  descuento_pct: number;
  observaciones: string;
}

function matchProducto(
  nombreMencionado: string,
  catalogo: CatalogoProducto[]
): CatalogoProducto | undefined {
  const lower = nombreMencionado.toLowerCase();
  return catalogo.find(
    (p) =>
      p.activo &&
      (p.nombre.toLowerCase().includes(lower) ||
        lower.includes(p.nombre.toLowerCase().split(" ")[0]) ||
        p.categoria.toLowerCase().includes(lower))
  );
}

function calcTotals(items: ItemCotizacion[], descuento_pct: number) {
  const subtotal = items.reduce((acc, i) => acc + i.precio_total, 0);
  const descuento = (subtotal * descuento_pct) / 100;
  const total = Math.round(subtotal - descuento);
  return { subtotal, total };
}

export default function QuotationForm({
  extracted,
  catalogo,
  onSubmit,
  saving,
}: QuotationFormProps) {
  const [form, setForm] = useState<FormData>({
    cliente_nombre: extracted.cliente_nombre || "",
    cliente_empresa: extracted.cliente_empresa || "",
    cliente_email: extracted.cliente_email || "",
    cliente_telefono: extracted.cliente_telefono || "",
    edificio_nombre: extracted.edificio_nombre || "",
    edificio_direccion: extracted.edificio_direccion || "",
    items: [],
    descuento_pct: 0,
    observaciones: extracted.observaciones || "",
  });

  const [unmatchedItems, setUnmatchedItems] = useState<string[]>([]);

  useEffect(() => {
    const items: ItemCotizacion[] = [];
    const unmatched: string[] = [];

    for (const pd of extracted.productos_detectados) {
      const producto = matchProducto(pd.nombre_mencionado, catalogo);
      if (producto) {
        items.push({
          producto_id: producto.id,
          codigo: producto.codigo,
          nombre: producto.nombre,
          cantidad: pd.cantidad,
          precio_unitario: producto.precio,
          precio_total: producto.precio * pd.cantidad,
          observacion: pd.observacion || undefined,
        });
      } else {
        unmatched.push(pd.nombre_mencionado);
        items.push({
          producto_id: "",
          codigo: "???",
          nombre: pd.nombre_mencionado,
          cantidad: pd.cantidad,
          precio_unitario: 0,
          precio_total: 0,
          observacion: pd.observacion || undefined,
        });
      }
    }

    setForm((f) => ({ ...f, items }));
    setUnmatchedItems(unmatched);
  }, [extracted, catalogo]);

  const updateItem = (
    idx: number,
    field: keyof ItemCotizacion,
    value: string | number
  ) => {
    setForm((f) => {
      const items = [...f.items];
      const item = { ...items[idx], [field]: value };
      if (field === "cantidad" || field === "precio_unitario") {
        item.precio_total =
          (item.cantidad as number) * (item.precio_unitario as number);
      }
      items[idx] = item;
      return { ...f, items };
    });
  };

  const removeItem = (idx: number) => {
    setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
  };

  const addEmptyItem = () => {
    setForm((f) => ({
      ...f,
      items: [
        ...f.items,
        {
          producto_id: "",
          codigo: "",
          nombre: "",
          cantidad: 1,
          precio_unitario: 0,
          precio_total: 0,
        },
      ],
    }));
  };

  const { subtotal, total } = calcTotals(form.items, form.descuento_pct);

  const formatCLP = (n: number) => `$ ${n.toLocaleString("es-CL")}`;

  const handleSubmit = () => {
    onSubmit({ ...form });
  };

  return (
    <div className="space-y-6">
      {/* Alertas de productos no encontrados */}
      {unmatchedItems.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
          <p className="text-sm font-semibold text-amber-800 dark:text-amber-300 mb-1">
            Productos no reconocidos en el catálogo:
          </p>
          <ul className="list-disc list-inside text-sm text-amber-700 dark:text-amber-400">
            {unmatchedItems.map((item, i) => (
              <li key={i}>{item} — ajusta el precio manualmente</li>
            ))}
          </ul>
        </div>
      )}

      {/* Datos del cliente */}
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <h3 className="text-sm font-bold text-cf-text-primary dark:text-cf-dark-text mb-3 uppercase tracking-wide">
            Datos del Cliente
          </h3>
        </div>
        <Input
          label="Nombre completo *"
          value={form.cliente_nombre}
          onChange={(e) =>
            setForm((f) => ({ ...f, cliente_nombre: e.target.value }))
          }
          required
        />
        <Input
          label="Empresa"
          value={form.cliente_empresa}
          onChange={(e) =>
            setForm((f) => ({ ...f, cliente_empresa: e.target.value }))
          }
        />
        <Input
          label="Email"
          type="email"
          value={form.cliente_email}
          onChange={(e) =>
            setForm((f) => ({ ...f, cliente_email: e.target.value }))
          }
        />
        <Input
          label="Teléfono"
          value={form.cliente_telefono}
          onChange={(e) =>
            setForm((f) => ({ ...f, cliente_telefono: e.target.value }))
          }
        />
      </div>

      {/* Datos del edificio */}
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <h3 className="text-sm font-bold text-cf-text-primary dark:text-cf-dark-text mb-3 uppercase tracking-wide">
            Proyecto / Edificio
          </h3>
        </div>
        <Input
          label="Nombre del edificio *"
          value={form.edificio_nombre}
          onChange={(e) =>
            setForm((f) => ({ ...f, edificio_nombre: e.target.value }))
          }
          required
        />
        <Input
          label="Dirección *"
          value={form.edificio_direccion}
          onChange={(e) =>
            setForm((f) => ({ ...f, edificio_direccion: e.target.value }))
          }
          required
        />
      </div>

      {/* Tabla de productos */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-cf-text-primary dark:text-cf-dark-text uppercase tracking-wide">
            Productos y Servicios
          </h3>
          <Button size="small" variant="secondary" onClick={addEmptyItem}>
            + Agregar línea
          </Button>
        </div>

        <div className="border border-cf-border dark:border-cf-dark-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-cf-bg-gray dark:bg-cf-dark-surface">
              <tr>
                <th className="text-left px-3 py-2 text-xs font-bold text-cf-text-secondary uppercase tracking-wide w-[35%]">
                  Producto
                </th>
                <th className="text-center px-3 py-2 text-xs font-bold text-cf-text-secondary uppercase tracking-wide w-[10%]">
                  Cant.
                </th>
                <th className="text-right px-3 py-2 text-xs font-bold text-cf-text-secondary uppercase tracking-wide w-[20%]">
                  P. Unitario
                </th>
                <th className="text-right px-3 py-2 text-xs font-bold text-cf-text-secondary uppercase tracking-wide w-[20%]">
                  Total
                </th>
                <th className="w-[15%]" />
              </tr>
            </thead>
            <tbody>
              {form.items.map((item, i) => (
                <tr
                  key={i}
                  className="border-t border-cf-border dark:border-cf-dark-border"
                >
                  <td className="px-3 py-2">
                    <div className="flex flex-col gap-1">
                      <select
                        className="h-7 px-2 rounded text-sm bg-cf-bg-white dark:bg-cf-dark-surface border border-cf-border-form dark:border-cf-dark-border text-cf-text-primary dark:text-cf-dark-text"
                        value={item.producto_id}
                        onChange={(e) => {
                          const prod = catalogo.find(
                            (p) => p.id === e.target.value
                          );
                          if (prod) {
                            updateItem(i, "producto_id", prod.id);
                            updateItem(i, "codigo", prod.codigo);
                            updateItem(i, "nombre", prod.nombre);
                            updateItem(i, "precio_unitario", prod.precio);
                          }
                        }}
                      >
                        <option value="">— Seleccionar —</option>
                        {catalogo
                          .filter((p) => p.activo)
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nombre}
                            </option>
                          ))}
                      </select>
                      {item.codigo === "???" && (
                        <input
                          className="h-6 px-2 rounded text-xs bg-amber-50 border border-amber-300 text-amber-800 italic"
                          value={item.nombre}
                          onChange={(e) =>
                            updateItem(i, "nombre", e.target.value)
                          }
                          placeholder="Nombre del producto"
                        />
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <input
                      type="number"
                      min={1}
                      className="w-14 h-7 px-2 text-center rounded text-sm bg-cf-bg-white dark:bg-cf-dark-surface border border-cf-border-form dark:border-cf-dark-border text-cf-text-primary dark:text-cf-dark-text"
                      value={item.cantidad}
                      onChange={(e) =>
                        updateItem(i, "cantidad", parseInt(e.target.value) || 1)
                      }
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <input
                      type="number"
                      min={0}
                      className="w-28 h-7 px-2 text-right rounded text-sm bg-cf-bg-white dark:bg-cf-dark-surface border border-cf-border-form dark:border-cf-dark-border text-cf-text-primary dark:text-cf-dark-text"
                      value={item.precio_unitario}
                      onChange={(e) =>
                        updateItem(
                          i,
                          "precio_unitario",
                          parseInt(e.target.value) || 0
                        )
                      }
                    />
                  </td>
                  <td className="px-3 py-2 text-right font-medium text-cf-text-primary dark:text-cf-dark-text">
                    {formatCLP(item.precio_total)}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <button
                      onClick={() => removeItem(i)}
                      className="text-cf-error hover:text-red-700 transition-colors"
                      title="Eliminar fila"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M18 6L6 18M6 6l12 12"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
              {form.items.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-6 text-cf-text-secondary text-sm"
                  >
                    Sin productos. Agrega una línea manualmente o vuelve a
                    grabar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Descuento y totales */}
      <div className="flex justify-end">
        <div className="w-64 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-cf-text-secondary">Subtotal</span>
            <span className="font-medium text-cf-text-primary dark:text-cf-dark-text">
              {formatCLP(subtotal)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-cf-text-secondary">Descuento (%)</span>
            <input
              type="number"
              min={0}
              max={100}
              step={0.5}
              className="w-20 h-7 px-2 text-right rounded text-sm bg-cf-bg-white dark:bg-cf-dark-surface border border-cf-border-form dark:border-cf-dark-border text-cf-text-primary dark:text-cf-dark-text"
              value={form.descuento_pct}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  descuento_pct: parseFloat(e.target.value) || 0,
                }))
              }
            />
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-cf-border dark:border-cf-dark-border">
            <span className="font-bold text-cf-text-primary dark:text-cf-dark-text">
              TOTAL
            </span>
            <span className="font-bold text-lg text-cf-green">
              {formatCLP(total)}
            </span>
          </div>
        </div>
      </div>

      {/* Observaciones */}
      <div>
        <label className="block text-sm font-bold text-cf-text-primary dark:text-cf-dark-text mb-1">
          Observaciones
        </label>
        <textarea
          rows={3}
          className="w-full px-3 py-2 rounded-[5px] text-sm bg-cf-bg-white dark:bg-cf-dark-surface border border-cf-border-form dark:border-cf-dark-border text-cf-text-primary dark:text-cf-dark-text placeholder:text-cf-text-secondary resize-none focus:outline-none focus:border-cf-blue"
          value={form.observaciones}
          onChange={(e) =>
            setForm((f) => ({ ...f, observaciones: e.target.value }))
          }
          placeholder="Condiciones de pago, plazo de entrega, etc."
        />
      </div>

      {/* Botón guardar */}
      <div className="flex justify-end pt-2">
        <Button
          onClick={handleSubmit}
          disabled={saving || !form.cliente_nombre || !form.edificio_nombre}
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M17 21v-8H7v8M7 3v5h8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Guardar cotización
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
