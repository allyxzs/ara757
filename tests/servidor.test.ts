import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";
import { SPEC_DEMO_TEXTO } from "../src/demo.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  const porta = typeof endereco === "object" && endereco ? endereco.port : 0;
  base = `http://127.0.0.1:${porta}`;
});

after(() => servidor.close());

test("health, demo e página da prancheta", async () => {
  const health = await (await fetch(`${base}/api/health`)).json() as Record<string, unknown>;
  assert.equal(health.ok, true);
  assert.equal(health.agente, "ara757");
  assert.equal(health.porta, 7570);

  const demo = await (await fetch(`${base}/api/demo`)).json() as Record<string, unknown>;
  assert.equal(demo.nota, 52);
  assert.equal(demo.erros, 3);

  const pagina = await (await fetch(`${base}/`)).text();
  assert.match(pagina, /OpenAPI Studio/);
  assert.match(pagina, /prancheta/);
  assert.match(pagina, /Loja Exemplo/); // spec de demo embutida
  assert.doesNotMatch(pagina, /__SPEC_DEMO__/);
});

test("POST validar e exemplo", async () => {
  const validar = await fetch(`${base}/api/validar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ spec: SPEC_DEMO_TEXTO }),
  });
  assert.equal(validar.status, 200);
  const rel = await validar.json() as Record<string, unknown>;
  assert.equal(rel.totalOperacoes, 5);
  assert.deepEqual(rel.refsQuebradas, ["#/components/schemas/Cupom"]);

  const exemplo = await fetch(`${base}/api/exemplo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ spec: SPEC_DEMO_TEXTO, schema: "Produto" }),
  });
  assert.equal(exemplo.status, 200);
  const dados = await exemplo.json() as { exemplo: Record<string, unknown> };
  assert.equal(dados.exemplo.nome, "luminária");

  const naoExiste = await fetch(`${base}/api/exemplo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ spec: SPEC_DEMO_TEXTO, schema: "Fantasma" }),
  });
  assert.equal(naoExiste.status, 404);

  const invalido = await fetch(`${base}/api/validar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ spec: "{quebrado" }),
  });
  assert.equal(invalido.status, 400);

  assert.equal((await fetch(`${base}/nada`)).status, 404);
  assert.equal((await fetch(`${base}/api/validar`)).status, 405);
});
