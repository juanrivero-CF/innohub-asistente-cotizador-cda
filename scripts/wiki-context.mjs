#!/usr/bin/env node
// SessionStart hook: inyecta el indice del LLM wiki al contexto de Claude.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const index = join(root, "docs", "llm-wiki", "README.md");

const body = existsSync(index)
  ? readFileSync(index, "utf8")
  : "El LLM wiki (docs/llm-wiki/) no existe aun. Crea el scaffold y empeza a documentar el proyecto (ver la skill llm-wiki).";

const additionalContext = `## LLM Wiki del proyecto (inyectado al iniciar)\n\nEste proyecto mantiene documentacion comprensiva en docs/llm-wiki/. Leela antes de trabajar y mantenela actualizada en el mismo cambio que toca codigo (ver skill llm-wiki). Indice:\n\n${body}`;

process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: { hookEventName: "SessionStart", additionalContext },
  })
);
