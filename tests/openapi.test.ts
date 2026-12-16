import { test } from "node:test";
import assert from "node:assert/strict";
import { analisarSpec, exemploDoSchema, gerarExemplo, resumoTexto } from "../src/openapi.ts";
import { relatorioDemo, specDemo } from "../src/demo.ts";
import { graficoSVG } from "../src/grafico.ts";

test("demo: âncoras da planta com problemas plantados", () => {
  const r = relatorioDemo();
  assert.equal(r.titulo, "Loja Exemplo");
  assert.equal(r.versao, "1.2.0");
  assert.equal(r.totalPaths, 5);
  assert.equal(r.totalOperacoes, 5);
  assert.deepEqual(r.schemas, ["Endereco", "NovoPedido", "Pedido", "Produto", "ResumoVendas"]);
  // erros: operationId duplicado, {codigo} não declarado, $ref Cupom quebrada
  assert.equal(r.erros, 3);
  // avisos: GET /produtos/{id} sem summary, GET /relatorios/vendas sem
  // operationId, schema Endereco sem type
  assert.equal(r.avisos, 3);
  assert.equal(r.nota, 100 - 3 * 12 - 3 * 4);
  assert.deepEqual(r.refsQuebradas, ["#/components/schemas/Cupom"]);
  const regras = r.problemas.map((p) => p.regra);
  assert.ok(regras.includes("operation-id-duplicado"));
  assert.ok(regras.includes("param-path-nao-declarado"));
  assert.ok(regras.includes("ref-quebrada"));
  assert.ok(regras.includes("schema-sem-type"));
});

test("demo: resumo em texto", () => {
  const t = resumoTexto(relatorioDemo());
  assert.match(t, /Planta: Loja Exemplo v1\.2\.0/);
  assert.match(t, /Nota da planta: 52\/100/);
  assert.match(t, /listarProdutos/);
});

const SPEC_BOA = {
  openapi: "3.1.0",
  info: { title: "Boa", version: "1.0.0", description: "tudo certo" },
  paths: {
    "/coisas/{id}": {
      get: {
        operationId: "pegarCoisa",
        summary: "Pega uma coisa",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "ok", content: { "application/json": { schema: { $ref: "#/components/schemas/Coisa" } } } },
        },
      },
    },
  },
  components: {
    schemas: {
      Coisa: {
        type: "object",
        required: ["id"],
        properties: { id: { type: "integer" }, nome: { type: "string" } },
      },
    },
  },
};

test("spec boa: nota 100, nenhum problema", () => {
  const r = analisarSpec(SPEC_BOA);
  assert.equal(r.problemas.length, 0, JSON.stringify(r.problemas));
  assert.equal(r.nota, 100);
});

test("validações estruturais", () => {
  const r = analisarSpec({
    openapi: "2.0",
    info: {},
    paths: {
      "sem-barra": {
        post: { responses: { "400": { description: "ruim" } } },
      },
      "/x/{id}": {
        get: {
          operationId: "x",
          summary: "x",
          parameters: [{ name: "outro", in: "path", required: false }],
          security: [{ naoExiste: [] }],
          responses: { "200": { description: "ok" } },
        },
      },
    },
    components: {
      schemas: {
        Quebrado: { type: "object", required: ["fantasma"], properties: { real: { type: "string" } } },
      },
    },
  });
  const regras = r.problemas.map((p) => p.regra);
  for (const esperada of [
    "versao-openapi", "info-title", "info-version", "path-sem-barra",
    "sem-resposta-sucesso", "param-path-nao-declarado",
    "param-path-fora-do-caminho", "param-path-opcional",
    "security-nao-definida", "required-sem-propriedade",
  ]) {
    assert.ok(regras.includes(esperada), `faltou ${esperada} em ${regras}`);
  }
  assert.equal(analisarSpec("não é objeto").nota, 0);
  assert.equal(analisarSpec({ openapi: "3.0.0", info: { title: "t", version: "1" }, paths: {} })
    .problemas.some((p) => p.regra === "paths-vazio"), true);
});

test("geração de exemplos: example, enum, formatos, $ref, aninhado", () => {
  const spec = specDemo();
  assert.deepEqual(exemploDoSchema(spec, "Produto"), {
    id: 7, nome: "luminária", preco: 129.9, estoque: 42, promocao: true,
  });
  assert.deepEqual(exemploDoSchema(spec, "Pedido"), {
    id: 42, total: 19.9, status: "confirmado", criadoEm: "2026-12-16T01:45:00-03:00",
  });
  assert.deepEqual(exemploDoSchema(spec, "NovoPedido"), { cliente: 42, itens: [42] });
  assert.equal(exemploDoSchema(spec, "NaoExiste"), null);
  assert.equal(gerarExemplo({}, { type: "string", format: "email" }), "exemplo@loja.example");
  assert.equal(gerarExemplo({}, { type: "string", format: "uuid" }),
    "00000000-0000-4000-8000-000000000757");
  assert.deepEqual(
    gerarExemplo(SPEC_BOA, { type: "array", items: { $ref: "#/components/schemas/Coisa" } }),
    [{ id: 42, nome: "exemplo" }],
  );
  // $ref quebrada gera null, não explode
  assert.equal(gerarExemplo({}, { $ref: "#/components/schemas/Fantasma" }), null);
});

test("gráfico determinístico com a planta", () => {
  const g = graficoSVG();
  assert.equal(g, graficoSVG());
  assert.match(g, /ARA 757/);
  assert.match(g, /\/cupons\/\{codigo\}/);
  assert.match(g, /NOTA 52\/100/);
});
