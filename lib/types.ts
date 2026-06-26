export type UserRole = "admin" | "member";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface CatalogoProducto {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  categoria: string;
  unidad: string;
  activo: boolean;
}

export interface ItemCotizacion {
  producto_id: string;
  codigo: string;
  nombre: string;
  cantidad: number;
  precio_unitario: number;
  precio_total: number;
  observacion?: string;
}

export type EstadoCotizacion =
  | "borrador"
  | "enviada"
  | "aprobada"
  | "rechazada";

export interface Cotizacion {
  id: string;
  numero: string;
  cliente_nombre: string;
  cliente_empresa: string | null;
  cliente_email: string | null;
  cliente_telefono: string | null;
  edificio_nombre: string;
  edificio_direccion: string;
  items: ItemCotizacion[];
  subtotal: number;
  descuento_pct: number;
  total: number;
  observaciones: string | null;
  estado: EstadoCotizacion;
  audio_transcript: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ExtraccionAudio {
  cliente_nombre: string;
  cliente_empresa: string | null;
  cliente_email: string | null;
  cliente_telefono: string | null;
  edificio_nombre: string;
  edificio_direccion: string;
  productos_detectados: {
    nombre_mencionado: string;
    cantidad: number;
    observacion: string | null;
  }[];
  observaciones: string | null;
  transcript: string;
}
