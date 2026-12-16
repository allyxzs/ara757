# Changelog

## 1.0.0 — 2026-12-16

- Lançamento inicial do ARA 757 · OpenAPI Studio (família 7xx,
  Engenharia & Qualidade).
- Validação local de specs OpenAPI 3.x em JSON: versão, `info`,
  paths sem barra, `operationId` ausente/duplicado, `summary` ausente,
  respostas ausentes ou sem 2xx, parâmetros de path não declarados /
  fora do caminho / opcionais, tags não definidas, `security` sem
  `securitySchemes`, schema sem `type`, `required` sem propriedade e
  `$ref` quebrada em qualquer ponto da spec. Nota determinística de
  0 a 100 (erro −12, aviso −4).
- Geração de exemplos a partir de schemas: `example`/`default`/`enum`,
  formatos (`date-time`, `date`, `email`, `uuid`, `uri` com valores
  fixos), objetos aninhados, listas e `$ref` resolvida.
- CLI: `demo`, `validar <spec.json> [--json]` (sai 2 se houver erro),
  `exemplo <Schema> [spec.json]`, `grafico`, `serve`, `--version`,
  `--help`.
- Interface web-objeto: prancheta do arquiteto com a planta baixa da
  casa-API (um cômodo por path, parede vermelha onde há erro), régua,
  carimbo da nota e anotações ao lado, em http://127.0.0.1:7570/.
- API JSON local: `GET /api/health`, `GET /api/demo`,
  `POST /api/validar`, `POST /api/exemplo`.
- `assets/grafico.svg` (planta baixa) gerado pelo próprio código,
  determinístico.
