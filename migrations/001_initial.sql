-- Migración inicial — Asistente Cotizador CDA
-- Schema: asistente_cotizador_cda

-- 1. Schema de la app
CREATE SCHEMA IF NOT EXISTS asistente_cotizador_cda;

-- 2. Exponer schema a los roles de Supabase
GRANT USAGE ON SCHEMA asistente_cotizador_cda TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA asistente_cotizador_cda
  GRANT ALL ON TABLES TO anon, authenticated, service_role;

-- 3. Catálogo de productos de control de acceso
CREATE TABLE IF NOT EXISTS asistente_cotizador_cda.catalogo_productos (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo      text NOT NULL UNIQUE,
  nombre      text NOT NULL,
  descripcion text,
  precio      numeric(12, 2) NOT NULL,
  categoria   text NOT NULL,
  unidad      text NOT NULL DEFAULT 'unidad',
  activo      boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE asistente_cotizador_cda.catalogo_productos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "catalogo_select" ON asistente_cotizador_cda.catalogo_productos;
CREATE POLICY "catalogo_select" ON asistente_cotizador_cda.catalogo_productos
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "catalogo_write" ON asistente_cotizador_cda.catalogo_productos;
CREATE POLICY "catalogo_write" ON asistente_cotizador_cda.catalogo_productos
  FOR ALL USING (true);

-- 4. Cotizaciones
CREATE TABLE IF NOT EXISTS asistente_cotizador_cda.cotizaciones (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  numero            text NOT NULL UNIQUE,
  cliente_nombre    text NOT NULL,
  cliente_empresa   text,
  cliente_email     text,
  cliente_telefono  text,
  edificio_nombre   text NOT NULL,
  edificio_direccion text NOT NULL,
  items             jsonb NOT NULL DEFAULT '[]',
  subtotal          numeric(12, 2) NOT NULL DEFAULT 0,
  descuento_pct     numeric(5, 2) NOT NULL DEFAULT 0,
  total             numeric(12, 2) NOT NULL DEFAULT 0,
  observaciones     text,
  estado            text NOT NULL DEFAULT 'borrador'
                    CHECK (estado IN ('borrador', 'enviada', 'aprobada', 'rechazada')),
  audio_transcript  text,
  created_by        uuid NOT NULL REFERENCES auth.users(id),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE asistente_cotizador_cda.cotizaciones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "cotizaciones_select" ON asistente_cotizador_cda.cotizaciones;
CREATE POLICY "cotizaciones_select" ON asistente_cotizador_cda.cotizaciones
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "cotizaciones_insert" ON asistente_cotizador_cda.cotizaciones;
CREATE POLICY "cotizaciones_insert" ON asistente_cotizador_cda.cotizaciones
  FOR INSERT WITH CHECK (auth.uid() = created_by);

DROP POLICY IF EXISTS "cotizaciones_update" ON asistente_cotizador_cda.cotizaciones;
CREATE POLICY "cotizaciones_update" ON asistente_cotizador_cda.cotizaciones
  FOR UPDATE USING (true);

-- 5. Grants explícitos
GRANT SELECT, INSERT, UPDATE, DELETE ON asistente_cotizador_cda.catalogo_productos TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON asistente_cotizador_cda.cotizaciones TO authenticated;

-- 5b. Tabla profiles (requerida por el template de auth)
CREATE TABLE IF NOT EXISTS asistente_cotizador_cda.profiles (
  id         uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      text NOT NULL,
  full_name  text,
  avatar_url text,
  role       text NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE asistente_cotizador_cda.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own" ON asistente_cotizador_cda.profiles;
CREATE POLICY "profiles_select_own" ON asistente_cotizador_cda.profiles
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "profiles_insert_own" ON asistente_cotizador_cda.profiles;
CREATE POLICY "profiles_insert_own" ON asistente_cotizador_cda.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON asistente_cotizador_cda.profiles;
CREATE POLICY "profiles_update_own" ON asistente_cotizador_cda.profiles
  FOR UPDATE USING (auth.uid() = id);

GRANT SELECT, INSERT, UPDATE ON asistente_cotizador_cda.profiles TO authenticated;

-- 5c. Tabla logs (acceso y auditoría)
CREATE TABLE IF NOT EXISTS asistente_cotizador_cda.logs (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid REFERENCES auth.users(id),
  action     text NOT NULL,
  details    jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE asistente_cotizador_cda.logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "logs_insert" ON asistente_cotizador_cda.logs;
CREATE POLICY "logs_insert" ON asistente_cotizador_cda.logs
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "logs_select" ON asistente_cotizador_cda.logs;
CREATE POLICY "logs_select" ON asistente_cotizador_cda.logs
  FOR SELECT USING (true);

GRANT SELECT, INSERT ON asistente_cotizador_cda.logs TO authenticated;

-- 6. Datos iniciales del catálogo (placeholder — reemplazar con catálogo real)
INSERT INTO asistente_cotizador_cda.catalogo_productos (codigo, nombre, descripcion, precio, categoria) VALUES
  ('CDA-001', 'Torniquete trípode pedestral', 'Torniquete de acero inoxidable para control de acceso peatonal', 850000, 'Torniquetes'),
  ('CDA-002', 'Torniquete full height', 'Torniquete de altura completa para seguridad máxima', 1450000, 'Torniquetes'),
  ('CDA-003', 'Lector RFID de proximidad', 'Lector de tarjetas RFID 125kHz / 13.56MHz', 120000, 'Lectores'),
  ('CDA-004', 'Lector biométrico huella + tarjeta', 'Control de acceso biométrico con lector de huella dactilar y tarjeta', 280000, 'Lectores'),
  ('CDA-005', 'Control de acceso QR', 'Lector QR para acceso con código generado en smartphone', 195000, 'Lectores'),
  ('CDA-006', 'Barrera vehicular automática', 'Barrera electromecánica para estacionamiento, brazo 4m', 680000, 'Barreras'),
  ('CDA-007', 'Barrera vehicular rápida', 'Barrera de alta velocidad para flujo intenso de vehículos', 950000, 'Barreras'),
  ('CDA-008', 'Cámara IP reconocimiento facial', 'Cámara con IA para reconocimiento facial en puntos de acceso', 420000, 'Cámaras'),
  ('CDA-009', 'Cámara IP gran angular', 'Cámara 4MP para monitoreo de áreas de acceso', 180000, 'Cámaras'),
  ('CDA-010', 'Controlador de acceso 4 puertas', 'Central de control de acceso para 4 puntos de entrada', 320000, 'Controladores'),
  ('CDA-011', 'Software de gestión de acceso', 'Licencia de software para administración de usuarios y accesos', 450000, 'Software'),
  ('CDA-012', 'Instalación y configuración', 'Servicio de instalación, cableado y configuración por punto', 95000, 'Servicios'),
  ('CDA-013', 'Capacitación en uso del sistema', 'Capacitación presencial para administradores y usuarios', 120000, 'Servicios'),
  ('CDA-014', 'Mantenimiento preventivo anual', 'Servicio de mantenimiento anual preventivo del sistema', 180000, 'Servicios')
ON CONFLICT (codigo) DO NOTHING;
