# Migraciones

Este directorio contiene los archivos que el Innovation Hub aplica al deployar el proyecto:

| Archivo           | Que es                                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `001_initial.sql` | Schema, tablas, indices, RLS de tablas. Se ejecuta una vez al deployar (idempotente con `IF NOT EXISTS`). |
| `storage.json`    | Buckets de Supabase Storage + RLS policies sobre `storage.objects`. Ver `STORAGE.md`.                     |

## Aplicar migraciones en prod

El Hub aplica las migraciones automaticamente cuando deployas. Si modificas el SQL despues, hay un boton "Ejecutar migracion" en la pagina admin del proyecto en el Hub.

## Probar migraciones desde local

El Hub expone `POST /api/dev-sql` para correr SQL contra el Supabase **dev** (no prod) sin deployar. Util para iterar el `001_initial.sql` antes de mergear.

### 1. Conseguir la `DEV_SQL_KEY`

Descarga el `.env.local` desde la pagina admin de tu proyecto en el Hub. Va a incluir:

```
DEV_SQL_KEY=<key>
DB_SCHEMA=<schema_name>
```

> La key rota semanalmente. Si recibis 401, descarga un `.env.local` fresco.

### 2. Ejecutar SQL

Cargas las variables y haces POST al endpoint:

```bash
source .env.local

curl -X POST "https://interno.comunidadfeliz.com/api/dev-sql" \
  -H "x-api-key: $DEV_SQL_KEY" \
  -H "Content-Type: application/json" \
  -d "$(jq -n --arg schema "$DB_SCHEMA" --rawfile sql migrations/001_initial.sql \
    '{sql: $sql, schema: $schema}')"
```

### 3. Que valida el Hub antes de ejecutar

- El SQL **debe incluir** `CREATE SCHEMA <schema_name>` (con o sin `IF NOT EXISTS`).
- Solo puede referenciar el schema propio, mas `auth`, `extensions`, `pg_catalog`, `information_schema`.
- No se permiten `DROP DATABASE`, `CREATE ROLE`, `ALTER SYSTEM`, ni similares.

Si la validacion falla, el endpoint responde 400 con el motivo. Si pasa, ejecuta y devuelve `{success: true}` (o el error de Postgres si hubo problema en runtime).

## Convenciones del SQL

- **Idempotente siempre:** `CREATE TABLE IF NOT EXISTS`, `CREATE SCHEMA IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, etc.
- **Schema explicito en cada referencia:** `CREATE TABLE <schema_name>.tabla (...)` — no asumir search_path.
- **RLS habilitado en todas las tablas:** `ALTER TABLE <schema_name>.tabla ENABLE ROW LEVEL SECURITY` + policies. El cron `enforce-rls` del Hub auto-habilita RLS en tablas que la pierdan.
- **Numerar archivos:** `002_xxx.sql`, `003_xxx.sql`, etc., si necesitas multiples — pero el Hub solo lee el path declarado en `hub.config.json` (`supabase.migration`).

## Storage (buckets + RLS)

Ver `STORAGE.md`.
