import { createServer, type Server } from "node:http";
import { analisarSpec, exemploDoSchema } from "./openapi.ts";
import { relatorioDemo } from "./demo.ts";
import { paginaHTML } from "./pagina.ts";

export const PORTA = 7570;

function json(res: import("node:http").ServerResponse, status: number, valor: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(valor, null, 2));
}

function lerCorpo(req: import("node:http").IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let corpo = "";
    req.on("data", (c) => {
      corpo += c;
      if (corpo.length > 2_000_000) req.destroy();
    });
    req.on("end", () => resolve(corpo));
    req.on("error", reject);
  });
}

function specDoCorpo(corpo: string): unknown {
  const dados = JSON.parse(corpo) as { spec?: unknown };
  if (typeof dados.spec === "string") return JSON.parse(dados.spec);
  if (dados.spec && typeof dados.spec === "object") return dados.spec;
  throw new Error('envie {"spec": "<OpenAPI JSON>"}');
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    try {
      if (url.pathname === "/" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(paginaHTML());
      } else if (url.pathname === "/api/health") {
        json(res, 200, { ok: true, agente: "ara757", nome: "OpenAPI Studio", porta: PORTA });
      } else if (url.pathname === "/api/demo") {
        json(res, 200, relatorioDemo());
      } else if (url.pathname === "/api/validar" && req.method === "POST") {
        json(res, 200, analisarSpec(specDoCorpo(await lerCorpo(req))));
      } else if (url.pathname === "/api/exemplo" && req.method === "POST") {
        const corpo = await lerCorpo(req);
        const dados = JSON.parse(corpo) as { schema?: string };
        const exemplo = exemploDoSchema(specDoCorpo(corpo), String(dados.schema ?? ""));
        if (exemplo === null) {
          json(res, 404, { erro: `schema "${String(dados.schema ?? "")}" não está na spec` });
        } else {
          json(res, 200, { schema: dados.schema, exemplo });
        }
      } else if (["/", "/api/health", "/api/demo", "/api/validar", "/api/exemplo"].includes(url.pathname)) {
        json(res, 405, { erro: "método não permitido nesta rota" });
      } else {
        json(res, 404, { erro: "rota não encontrada" });
      }
    } catch (e) {
      json(res, 400, { erro: e instanceof Error ? e.message : "requisição inválida" });
    }
  });
}

export function servir(): void {
  criarServidor().listen(PORTA, "127.0.0.1", () =>
    console.log(`ARA 757 OpenAPI Studio em http://127.0.0.1:${PORTA} (só localhost)`));
}
