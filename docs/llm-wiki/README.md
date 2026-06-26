# LLM Wiki

> Documentacion comprensiva de este proyecto, optimizada para LLMs. Lee esto primero.
> last_updated: 2026-06-13

Esta carpeta es la **fuente de verdad** sobre como funciona este proyecto. La mantiene Claude (ver la skill `llm-wiki`). Si algo esta desactualizado, corregilo en el mismo cambio.

## Secciones (en orden de importancia)

1. [overview.md](overview.md) — que es y para quien
2. [architecture.md](architecture.md) — componentes y flujos
3. [data-model.md](data-model.md) — base de datos
4. [endpoints.md](endpoints.md) — API/rutas
5. [auth-and-security.md](auth-and-security.md) — auth y seguridad
6. [deploy-and-env.md](deploy-and-env.md) — deploy y entorno
7. [decisions.md](decisions.md) — decisiones tecnicas (ADR)
8. [gotchas.md](gotchas.md) — trampas conocidas
9. [glossary.md](glossary.md) — glosario

## Como se mantiene

Ver la skill `llm-wiki`. Resumen: leer al empezar; actualizar en el mismo cambio que toca codigo; una entrada en `decisions.md` por cada decision; mantener `last_updated` en cada archivo.
