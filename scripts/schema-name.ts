/**
 * Deriva el nombre del schema de Supabase a partir del nombre del directorio
 * del proyecto. Replica la lógica canónica del Hub (slugToSchemaName):
 * quita el prefijo `innohub-` si está presente y cambia guiones por `_`.
 */
export function schemaNameFromDir(dirName: string): string {
  return dirName.replace(/^innohub-/, "").replace(/-/g, "_");
}
