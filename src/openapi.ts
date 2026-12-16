// ARA 757 · OpenAPI Studio — especificações desenhadas e validadas.
// Valida uma spec OpenAPI 3.x (JSON) localmente: estrutura, operationIds,
// parâmetros de path, respostas, $refs quebradas, schemas e segurança;
// e gera exemplos a partir dos schemas. Só stdlib do Node.

export interface Problema {
  regra: string;
  severidade: "erro" | "aviso";
  local: string;
  mensagem: string;
}

export interface Operacao {
  metodo: string;
  caminho: string;
  operationId: string | null;
  summary: string | null;
  respostas: string[];
}

export interface Relatorio {
  titulo: string;
  versao: string;
  openapi: string;
  totalPaths: number;
  totalOperacoes: number;
  operacoes: Operacao[];
  schemas: string[];
  refsQuebradas: string[];
  problemas: Problema[];
  erros: number;
  avisos: number;
  nota: number;
}

const METODOS = ["get", "post", "put", "patch", "delete", "head", "options"];

function ehObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function coletarRefs(no: unknown, local: string, refs: { ref: string; local: string }[]): void {
  if (Array.isArray(no)) {
    no.forEach((item, i) => coletarRefs(item, `${local}[${i}]`, refs));
  } else if (ehObjeto(no)) {
    for (const [chave, valor] of Object.entries(no)) {
      if (chave === "$ref" && typeof valor === "string") {
        refs.push({ ref: valor, local });
      } else {
        coletarRefs(valor, `${local}.${chave}`, refs);
      }
    }
  }
}

function resolverRef(spec: Record<string, unknown>, ref: string): unknown {
  if (!ref.startsWith("#/")) return undefined;
  let atual: unknown = spec;
  for (const parte of ref.slice(2).split("/")) {
    const chave = parte.replace(/~1/g, "/").replace(/~0/g, "~");
    if (!ehObjeto(atual) || !(chave in atual)) return undefined;
    atual = atual[chave];
  }
  return atual;
}

export function analisarSpec(specBruta: unknown): Relatorio {
  const problemas: Problema[] = [];
  const erro = (regra: string, local: string, mensagem: string) =>
    problemas.push({ regra, severidade: "erro", local, mensagem });
  const aviso = (regra: string, local: string, mensagem: string) =>
    problemas.push({ regra, severidade: "aviso", local, mensagem });

  if (!ehObjeto(specBruta)) {
    erro("spec-invalida", "(raiz)", "a especificação não é um objeto JSON");
    return {
      titulo: "(sem título)", versao: "?", openapi: "?", totalPaths: 0,
      totalOperacoes: 0, operacoes: [], schemas: [], refsQuebradas: [],
      problemas, erros: 1, avisos: 0, nota: 0,
    };
  }
  const spec = specBruta;

  const openapi = typeof spec.openapi === "string" ? spec.openapi : "";
  if (!openapi.startsWith("3.")) {
    erro("versao-openapi", "openapi",
      `esperava OpenAPI 3.x, veio ${openapi ? `"${openapi}"` : "(ausente)"}`);
  }
  const info = ehObjeto(spec.info) ? spec.info : {};
  const titulo = typeof info.title === "string" ? info.title : "";
  const versao = typeof info.version === "string" ? info.version : "";
  if (!titulo) erro("info-title", "info", "info.title ausente — a planta não tem nome");
  if (!versao) erro("info-version", "info", "info.version ausente");
  if (!info.description) aviso("info-description", "info", "info.description ausente (quem lê a planta agradece)");

  const paths = ehObjeto(spec.paths) ? spec.paths : {};
  if (Object.keys(paths).length === 0) {
    erro("paths-vazio", "paths", "nenhum path desenhado na planta");
  }
  const components = ehObjeto(spec.components) ? spec.components : {};
  const schemasObj = ehObjeto(components.schemas) ? components.schemas : {};
  const schemas = Object.keys(schemasObj).sort();
  const securitySchemes = ehObjeto(components.securitySchemes) ? components.securitySchemes : {};
  const tagsDefinidas = new Set(
    Array.isArray(spec.tags)
      ? spec.tags.filter(ehObjeto).map((t) => String(t.name))
      : [],
  );

  const operacoes: Operacao[] = [];
  const operationIds = new Map<string, string>();

  for (const [caminho, itemBruto] of Object.entries(paths)) {
    if (!caminho.startsWith("/")) {
      erro("path-sem-barra", `paths.${caminho}`, `path "${caminho}" devia começar com /`);
    }
    if (!ehObjeto(itemBruto)) continue;
    const paramsPath = [...caminho.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
    for (const metodo of METODOS) {
      const op = itemBruto[metodo];
      if (!ehObjeto(op)) continue;
      const local = `${metodo.toUpperCase()} ${caminho}`;
      const operationId = typeof op.operationId === "string" ? op.operationId : null;
      const summary = typeof op.summary === "string" ? op.summary : null;
      const respostas = ehObjeto(op.responses) ? Object.keys(op.responses) : [];
      operacoes.push({ metodo: metodo.toUpperCase(), caminho, operationId, summary, respostas });

      if (!operationId) {
        aviso("sem-operation-id", local, "operação sem operationId (geradores de cliente sofrem)");
      } else if (operationIds.has(operationId)) {
        erro("operation-id-duplicado", local,
          `operationId "${operationId}" já usado em ${operationIds.get(operationId)}`);
      } else {
        operationIds.set(operationId, local);
      }
      if (!summary) aviso("sem-summary", local, "operação sem summary");
      if (respostas.length === 0) {
        erro("sem-responses", local, "operação sem nenhuma resposta desenhada");
      } else if (!respostas.some((r) => r.startsWith("2") || r === "default")) {
        erro("sem-resposta-sucesso", local,
          `nenhuma resposta 2xx (só ${respostas.join(", ")})`);
      }
      // parâmetros de path: declarados × no caminho
      const declarados = (Array.isArray(op.parameters) ? op.parameters : [])
        .filter(ehObjeto)
        .filter((p) => p.in === "path")
        .map((p) => String(p.name));
      for (const nome of paramsPath) {
        if (!declarados.includes(nome)) {
          erro("param-path-nao-declarado", local,
            `parâmetro {${nome}} está no caminho mas não foi declarado em parameters`);
        }
      }
      for (const nome of declarados) {
        if (!paramsPath.includes(nome)) {
          erro("param-path-fora-do-caminho", local,
            `parâmetro "${nome}" declarado como path, mas não aparece em ${caminho}`);
        }
      }
      for (const p of (Array.isArray(op.parameters) ? op.parameters : []).filter(ehObjeto)) {
        if (p.in === "path" && p.required !== true) {
          erro("param-path-opcional", local,
            `parâmetro de path "${String(p.name)}" precisa de required: true`);
        }
      }
      // tags usadas × definidas
      for (const tag of Array.isArray(op.tags) ? op.tags : []) {
        if (tagsDefinidas.size > 0 && !tagsDefinidas.has(String(tag))) {
          aviso("tag-nao-definida", local, `tag "${String(tag)}" usada mas não definida em tags[]`);
        }
      }
      // segurança referenciada × definida
      for (const exigencia of Array.isArray(op.security) ? op.security : []) {
        if (!ehObjeto(exigencia)) continue;
        for (const nome of Object.keys(exigencia)) {
          if (!(nome in securitySchemes)) {
            erro("security-nao-definida", local,
              `security "${nome}" não existe em components.securitySchemes`);
          }
        }
      }
    }
  }

  // schemas: type ausente, required apontando para propriedade inexistente
  for (const [nome, schemaBruto] of Object.entries(schemasObj)) {
    if (!ehObjeto(schemaBruto)) continue;
    const local = `components.schemas.${nome}`;
    if (!schemaBruto.type && !schemaBruto.$ref && !schemaBruto.allOf) {
      aviso("schema-sem-type", local, `schema "${nome}" sem type (a parede ficou sem material)`);
    }
    const propriedades = ehObjeto(schemaBruto.properties) ? schemaBruto.properties : {};
    for (const obrigatoria of Array.isArray(schemaBruto.required) ? schemaBruto.required : []) {
      if (!(String(obrigatoria) in propriedades)) {
        erro("required-sem-propriedade", local,
          `required cita "${String(obrigatoria)}", que não está em properties`);
      }
    }
  }

  // $refs quebradas em qualquer canto da planta
  const refs: { ref: string; local: string }[] = [];
  coletarRefs(spec, "(raiz)", refs);
  const refsQuebradas: string[] = [];
  for (const { ref, local } of refs) {
    if (resolverRef(spec, ref) === undefined) {
      refsQuebradas.push(ref);
      erro("ref-quebrada", local, `$ref "${ref}" aponta para um cômodo que não existe`);
    }
  }

  const erros = problemas.filter((p) => p.severidade === "erro").length;
  const avisos = problemas.filter((p) => p.severidade === "aviso").length;
  const nota = Math.max(0, 100 - erros * 12 - avisos * 4);
  return {
    titulo: titulo || "(sem título)",
    versao: versao || "?",
    openapi: openapi || "?",
    totalPaths: Object.keys(paths).length,
    totalOperacoes: operacoes.length,
    operacoes,
    schemas,
    refsQuebradas: [...new Set(refsQuebradas)],
    problemas,
    erros,
    avisos,
    nota,
  };
}

// ---------- geração de exemplos a partir de schema ----------

export function gerarExemplo(
  spec: Record<string, unknown>,
  schema: unknown,
  profundidade = 0,
): unknown {
  if (!ehObjeto(schema) || profundidade > 8) return null;
  if (typeof schema.$ref === "string") {
    const alvo = resolverRef(spec, schema.$ref);
    return alvo === undefined ? null : gerarExemplo(spec, alvo, profundidade + 1);
  }
  if ("example" in schema) return schema.example;
  if ("default" in schema) return schema.default;
  if (Array.isArray(schema.enum) && schema.enum.length > 0) return schema.enum[0];
  switch (schema.type) {
    case "object": {
      const propriedades = ehObjeto(schema.properties) ? schema.properties : {};
      const saida: Record<string, unknown> = {};
      for (const [nome, sub] of Object.entries(propriedades)) {
        saida[nome] = gerarExemplo(spec, sub, profundidade + 1);
      }
      return saida;
    }
    case "array":
      return [gerarExemplo(spec, schema.items ?? {}, profundidade + 1)];
    case "integer":
      return 42;
    case "number":
      return 19.9;
    case "boolean":
      return true;
    case "string":
      switch (schema.format) {
        case "date-time": return "2026-12-16T01:45:00-03:00";
        case "date": return "2026-12-16";
        case "email": return "exemplo@loja.example";
        case "uuid": return "00000000-0000-4000-8000-000000000757";
        case "uri": return "https://exemplo.invalid/recurso";
        default: return "exemplo";
      }
    default:
      if (ehObjeto(schema.properties)) {
        return gerarExemplo(spec, { ...schema, type: "object" }, profundidade + 1);
      }
      return null;
  }
}

export function exemploDoSchema(spec: unknown, nome: string): unknown {
  if (!ehObjeto(spec)) return null;
  const components = ehObjeto(spec.components) ? spec.components : {};
  const schemas = ehObjeto(components.schemas) ? components.schemas : {};
  if (!(nome in schemas)) return null;
  return gerarExemplo(spec, schemas[nome]);
}

export function resumoTexto(r: Relatorio): string {
  const linhas: string[] = [];
  linhas.push(`Planta: ${r.titulo} v${r.versao} (OpenAPI ${r.openapi})`);
  linhas.push(
    `Cômodos: ${r.totalPaths} paths · ${r.totalOperacoes} operações · ${r.schemas.length} schemas (${r.schemas.join(", ")})`,
  );
  for (const op of r.operacoes) {
    linhas.push(
      `  ${op.metodo.padEnd(6)} ${op.caminho.padEnd(24)} ${op.operationId ?? "(sem operationId)"} → ${op.respostas.join("/") || "sem respostas"}`,
    );
  }
  linhas.push(`Nota da planta: ${r.nota}/100 (${r.erros} erros, ${r.avisos} avisos)`);
  if (r.problemas.length === 0) {
    linhas.push("Nenhuma anotação na prancheta: a planta está limpa. 📐");
  } else {
    linhas.push("Anotações do arquiteto:");
    for (const p of r.problemas) {
      linhas.push(`  [${p.severidade === "erro" ? "ERRO " : "aviso"}] ${p.local} — ${p.mensagem} (${p.regra})`);
    }
  }
  return linhas.join("\n") + "\n";
}
