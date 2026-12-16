import { relatorioDemo } from "./demo.ts";
import type { Relatorio } from "./openapi.ts";

function escapar(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// grafico.svg: a planta baixa da casa-API — um cômodo por path, paredes
// duplas, portas e a régua da nota. Determinístico byte a byte.
export function graficoSVG(r: Relatorio = relatorioDemo()): string {
  const partes: string[] = [];
  partes.push('<svg xmlns="http://www.w3.org/2000/svg" width="820" height="460" viewBox="0 0 820 460">');
  partes.push('<rect width="820" height="460" fill="#8a6b45"/>'); // tampo da prancheta
  partes.push('<rect x="34" y="24" width="752" height="412" fill="#fdf6e3" stroke="#5d4630" stroke-width="2"/>'); // folha
  // grade milimetrada suave
  for (let x = 54; x < 786; x += 20) {
    partes.push(`<line x1="${x}" y1="24" x2="${x}" y2="436" stroke="#e7dcc0" stroke-width="1"/>`);
  }
  for (let y = 44; y < 436; y += 20) {
    partes.push(`<line x1="34" y1="${y}" x2="786" y2="${y}" stroke="#e7dcc0" stroke-width="1"/>`);
  }
  partes.push(`<text x="70" y="66" font-family="Georgia,serif" font-size="26" fill="#3d2c1c">ARA 757 · OpenAPI Studio</text>`);
  partes.push(`<text x="70" y="92" font-family="monospace" font-size="14" fill="#7a5c38">planta de ${escapar(r.titulo)} v${escapar(r.versao)} · nota ${r.nota}/100 · ${r.erros} erros, ${r.avisos} avisos</text>`);
  // cômodos: um retângulo de parede dupla por path
  const caminhos = [...new Set(r.operacoes.map((op) => op.caminho))];
  const posicoes: [number, number, number, number][] = [
    [70, 120, 300, 130], [386, 120, 180, 130], [582, 120, 168, 86],
    [582, 222, 168, 92], [70, 266, 300, 92],
  ];
  caminhos.forEach((caminho, i) => {
    const [x, y, w, h] = posicoes[i % posicoes.length];
    const ops = r.operacoes.filter((op) => op.caminho === caminho);
    const temErro = r.problemas.some(
      (p) => p.severidade === "erro" && ops.some((op) => p.local === `${op.metodo} ${op.caminho}`),
    );
    const parede = temErro ? "#b3392e" : "#3d2c1c";
    partes.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${parede}" stroke-width="6"/>`);
    partes.push(`<rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" fill="none" stroke="${parede}" stroke-width="1.5"/>`);
    // porta: vão + arco de abertura
    partes.push(`<rect x="${x + w - 52}" y="${y + h - 5}" width="38" height="10" fill="#fdf6e3"/>`);
    partes.push(`<path d="M${x + w - 52} ${y + h} A38 38 0 0 1 ${x + w - 14} ${y + h - 38}" fill="none" stroke="#7a5c38" stroke-width="1.5"/>`);
    partes.push(`<text x="${x + 16}" y="${y + 34}" font-family="monospace" font-size="15" font-weight="bold" fill="#3d2c1c">${escapar(caminho)}</text>`);
    ops.forEach((op, j) => {
      partes.push(`<text x="${x + 16}" y="${y + 58 + j * 20}" font-family="monospace" font-size="13" fill="#7a5c38">${op.metodo} · ${escapar(op.operationId ?? "(sem operationId)")}</text>`);
    });
    if (temErro) {
      partes.push(`<circle cx="${x + w - 18}" cy="${y + 18}" r="11" fill="#b3392e"/>`);
      partes.push(`<text x="${x + w - 18}" y="${y + 23}" text-anchor="middle" font-family="monospace" font-size="13" fill="#fdf6e3">!</text>`);
    }
  });
  // carimbo da nota + régua
  partes.push(`<g transform="rotate(-8 660 392)"><rect x="586" y="368" width="148" height="48" rx="6" fill="none" stroke="#33566e" stroke-width="3"/><text x="660" y="399" text-anchor="middle" font-family="monospace" font-size="17" fill="#33566e">NOTA ${r.nota}/100</text></g>`);
  partes.push('<rect x="70" y="392" width="430" height="22" fill="#e8d5a8" stroke="#a97c3f"/>');
  for (let i = 0; i <= 20; i++) {
    const x = 78 + i * 20.5;
    partes.push(`<line x1="${x}" y1="392" x2="${x}" y2="${i % 5 === 0 ? 406 : 400}" stroke="#7a5c38" stroke-width="1.5"/>`);
  }
  partes.push('<text x="70" y="430" font-family="monospace" font-size="12" fill="#7a5c38">escala 1:50 · cômodo vermelho = operação com erro · ! = revisar na prancheta</text>');
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
