import { readFileSync } from "node:fs";
import { analisarSpec, exemploDoSchema, type Relatorio } from "./openapi.ts";

// A spec de demonstração é o próprio exemplo/openapi.json (dados fictícios,
// data fixa): uma loja com problemas plantados de propósito para a demo.
export const SPEC_DEMO_TEXTO = readFileSync(
  new URL("../exemplo/openapi.json", import.meta.url),
  "utf8",
);

export function specDemo(): Record<string, unknown> {
  return JSON.parse(SPEC_DEMO_TEXTO) as Record<string, unknown>;
}

export function relatorioDemo(): Relatorio {
  return analisarSpec(specDemo());
}

export function exemploProdutoDemo(): unknown {
  return exemploDoSchema(specDemo(), "Produto");
}
