import { readFileSync } from "node:fs";
import { analisarSpec, exemploDoSchema, resumoTexto } from "./openapi.ts";
import { relatorioDemo, specDemo } from "./demo.ts";
import { graficoSVG } from "./grafico.ts";
import { servir, PORTA } from "./servidor.ts";

export const VERSAO = "1.0.0";

const USO = `ARA 757 — OpenAPI Studio (prancheta do arquiteto)
Especificações desenhadas e validadas: estrutura, operationIds,
parâmetros, respostas, $refs e schemas — tudo local.

Uso:
  ara757 demo                          confere a planta de demonstração
  ara757 validar <openapi.json>        valida uma spec (sai 2 se houver erro)
  ara757 validar <openapi.json> --json relatório em JSON
  ara757 exemplo <Schema> [spec.json]  gera um exemplo do schema
  ara757 grafico                       SVG da planta baixa (stdout)
  ara757 serve                         prancheta em http://127.0.0.1:${PORTA}
  ara757 --version | --help
`;

const [comando, ...resto] = process.argv.slice(2);
switch (comando) {
  case undefined:
  case "--help":
  case "-h":
    process.stdout.write(USO);
    break;
  case "--version":
  case "-v":
    console.log("ara757", VERSAO);
    break;
  case "demo":
    console.log("ARA 757 · OpenAPI Studio — conferindo a planta de demonstração");
    process.stdout.write(resumoTexto(relatorioDemo()));
    break;
  case "grafico":
    process.stdout.write(graficoSVG());
    break;
  case "serve":
    servir();
    break;
  case "validar": {
    const arquivo = resto.find((a) => !a.startsWith("--"));
    if (!arquivo) {
      console.error("informe o arquivo da spec: ara757 validar exemplo/openapi.json");
      process.exit(1);
    }
    let spec: unknown;
    try {
      spec = JSON.parse(readFileSync(arquivo, "utf8"));
    } catch (e) {
      console.error("não consegui ler/parsear", arquivo + ":", e instanceof Error ? e.message : e);
      process.exit(1);
    }
    const rel = analisarSpec(spec);
    if (resto.includes("--json")) {
      console.log(JSON.stringify(rel, null, 2));
    } else {
      process.stdout.write(resumoTexto(rel));
    }
    if (rel.erros > 0) process.exit(2);
    break;
  }
  case "exemplo": {
    const nome = resto[0];
    if (!nome) {
      console.error("informe o schema: ara757 exemplo Produto [spec.json]");
      process.exit(1);
    }
    const spec = resto[1]
      ? (JSON.parse(readFileSync(resto[1], "utf8")) as unknown)
      : specDemo();
    const exemplo = exemploDoSchema(spec, nome);
    if (exemplo === null) {
      console.error(`schema "${nome}" não está na spec`);
      process.exit(1);
    }
    console.log(JSON.stringify(exemplo, null, 2));
    break;
  }
  default:
    console.error("comando desconhecido:", comando);
    process.stdout.write(USO);
    process.exit(1);
}
