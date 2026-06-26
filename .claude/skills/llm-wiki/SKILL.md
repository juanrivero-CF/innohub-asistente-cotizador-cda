---
name: llm-wiki
description: Mantener y consultar el LLM wiki del proyecto (la documentacion comprensiva en docs/llm-wiki/). Usar SIEMPRE al iniciar o retomar trabajo para entender el proyecto, y cada vez que cambie la arquitectura, se agregue o modifique un modulo / endpoint / tabla / dependencia / variable de entorno, se tome una decision tecnica, o se descubra un gotcha. Tambien al responder "como funciona X" sobre este proyecto.
---

# LLM Wiki del proyecto

`docs/llm-wiki/` es la **documentacion comprensiva** del proyecto, optimizada para que un LLM la lea y la mantenga. Es la fuente de verdad sobre como funciona ESTE proyecto. Vos (Claude) sos responsable de mantenerla viva: la documentacion desactualizada es peor que no tenerla, porque el agente termina alucinando una arquitectura que ya no existe.

## Contrato (no es opcional)

1. **Al empezar:** lee `docs/llm-wiki/README.md` (el indice) y las secciones relevantes a tu tarea ANTES de escribir codigo. El hook `SessionStart` te inyecta el indice automaticamente al iniciar la sesion.
2. **Mientras trabajas:** si descubris algo que no esta documentado (un patron, una decision, un gotcha, como se conecta un modulo), anotalo en la seccion que corresponda.
3. **Cuando cambias:** si agregas o modificas un modulo, endpoint, tabla, dependencia o variable de entorno, o tomas una decision tecnica, **actualiza el wiki en el mismo cambio** (antes de commitear).
4. **`decisions.md`:** una entrada por decision tecnica relevante (ADR liviano: contexto -> decision -> consecuencia).
5. **`last_updated`:** actualiza la fecha del archivo del wiki que toques.

## Estilo (LLM-first)

- Especifico y escaneable, sin prosa de relleno. Datos concretos: nombres de archivos, rutas, comandos, contratos.
- Mal: "manejamos los errores con cuidado". Bien: "errores de API: capturar en el handler, devolver `{ error: string }` con 4xx/5xx; nunca exponer el mensaje interno".
- Cada seccion dice QUE es y DONDE esta en el codigo (`archivo:simbolo`).

## Mapa del wiki

- `README.md` — indice + resumen del contrato
- `overview.md` — que hace el proyecto, para quien, estado
- `architecture.md` — componentes, flujos, como se conectan
- `data-model.md` — schema, tablas, relaciones, RLS
- `endpoints.md` — rutas/API, auth, contratos
- `auth-and-security.md` — login, sesion, permisos, secretos
- `deploy-and-env.md` — deploy, variables de entorno, infra
- `decisions.md` — log de decisiones tecnicas (ADR liviano)
- `gotchas.md` — que falla y como evitarlo
- `glossary.md` — terminos del dominio

## Esta skill NO cubre

- Reglas globales del proyecto / convenciones de equipo -> `CLAUDE.md`.
- Guias de la plataforma (deploy, env-vars, migraciones del Hub) -> las skills `hub-*`.

El wiki documenta ESTE proyecto en concreto, no la plataforma.
