# Storage buckets y RLS

Este archivo documenta el formato de `migrations/storage.json`, que define los buckets de Supabase Storage del proyecto y sus policies RLS.

El Innovation Hub lee este archivo:

- En cada deploy (crea buckets faltantes y aplica policies).
- Cuando el owner aprieta "Activar storage" en el panel de admin.

## Formato

`migrations/storage.json` es un array de buckets:

```json
[
  {
    "name": "avatars",
    "public": false,
    "policies": [
      {
        "name": "owner_read",
        "operation": "SELECT",
        "roles": ["authenticated"],
        "using": "(auth.uid()::text = (storage.foldername(name))[1])"
      },
      {
        "name": "owner_write",
        "operation": "INSERT",
        "roles": ["authenticated"],
        "check": "(auth.uid()::text = (storage.foldername(name))[1])"
      }
    ]
  }
]
```

### Campos del bucket

- `name` (requerido): nombre del bucket. Solo letras, números, guiones y guiones bajos.
- `public` (opcional, default `false`): si es `true`, los archivos son legibles vía URL pública sin auth.
- `policies` (opcional): array de RLS policies aplicadas a `storage.objects` para este bucket.

### Campos de la policy

- `name` (requerido): nombre único de la policy dentro del bucket.
- `operation` (requerido): una de `SELECT`, `INSERT`, `UPDATE`, `DELETE`.
- `roles` (requerido): array de roles. Valores válidos: `anon`, `authenticated`, `service_role`.
- `using` (opcional): expresión SQL para `USING (...)`. Aplica a SELECT, UPDATE, DELETE.
- `check` (opcional): expresión SQL para `WITH CHECK (...)`. Aplica a INSERT, UPDATE.

El Hub agrega automáticamente `bucket_id = '<name>'` al predicado, así que no necesitas escribirlo.

### Idempotencia

Las policies se recrean en cada activación (DROP IF EXISTS + CREATE), así que podes editarlas y re-deployar sin pasos manuales.

### Ejemplos comunes

**Bucket público de solo lectura, escritura solo del dueño:**

```json
{
  "name": "public-assets",
  "public": true,
  "policies": [
    {
      "name": "owner_write",
      "operation": "INSERT",
      "roles": ["authenticated"],
      "check": "auth.uid()::text = (storage.foldername(name))[1]"
    }
  ]
}
```

**Bucket privado por usuario (cada usuario solo ve y edita sus archivos en su carpeta):**

```json
{
  "name": "user-files",
  "public": false,
  "policies": [
    {
      "name": "self_read",
      "operation": "SELECT",
      "roles": ["authenticated"],
      "using": "auth.uid()::text = (storage.foldername(name))[1]"
    },
    {
      "name": "self_write",
      "operation": "INSERT",
      "roles": ["authenticated"],
      "check": "auth.uid()::text = (storage.foldername(name))[1]"
    },
    {
      "name": "self_update",
      "operation": "UPDATE",
      "roles": ["authenticated"],
      "using": "auth.uid()::text = (storage.foldername(name))[1]",
      "check": "auth.uid()::text = (storage.foldername(name))[1]"
    },
    {
      "name": "self_delete",
      "operation": "DELETE",
      "roles": ["authenticated"],
      "using": "auth.uid()::text = (storage.foldername(name))[1]"
    }
  ]
}
```
