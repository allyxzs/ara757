# ARA 757 · OpenAPI Studio

![Demonstração da planta baixa sendo desenhada na prancheta](assets/demo.gif)

<img src="assets/logo.svg" width="120" alt="Logo do ARA 757: planta baixa com cômodo em vermelho">

> **Especificações desenhadas e validadas** — a sua API como planta
> baixa de casa: um cômodo por path, parede vermelha onde há erro e as
> anotações do arquiteto ao lado, antes de a obra começar.

Ferramenta **local e privada** da família ARA 7xx (Engenharia &
Qualidade), em TypeScript rodando direto no Node 22+ (type stripping),
só com a biblioteca padrão. O servidor escuta apenas em
`127.0.0.1:7570`; sem rede externa, contas ou telemetria.

## O que faz

- **Validação de specs OpenAPI 3.x** (JSON) com regras que pegam o que
  quebra consumidor e gerador de cliente:
  - versão do OpenAPI, `info.title`/`version`/`description`;
  - `operationId` ausente ou **duplicado**, operação sem `summary`;
  - respostas ausentes ou **sem nenhum 2xx**;
  - parâmetro de path **não declarado**, declarado mas fora do
    caminho, ou sem `required: true`;
  - tag usada e não definida, `security` sem `securitySchemes`;
  - schema sem `type`, `required` citando propriedade inexistente;
  - **`$ref` quebrada** em qualquer ponto da spec.
- **Nota da planta** de 0 a 100 (erro −12, aviso −4), determinística.
- **Geração de exemplos** a partir dos schemas: respeita
  `example`/`default`/`enum`, formatos (`date-time`, `date`, `email`,
  `uuid`, `uri` com valores fixos), objetos aninhados, listas e
  `$ref` resolvida.
- **Interface-objeto**: a prancheta do arquiteto — tampo de madeira,
  folha milimetrada com a planta baixa da casa-API (portas com arco de
  abertura), régua, carimbo da nota e as anotações ao lado. Cole a sua
  spec e confira sem sair da máquina.

## Demonstração

`./bin/ara757 demo` confere a planta fictícia da Loja Exemplo
(`exemplo/openapi.json`, com problemas plantados de propósito):

```text
ARA 757 · OpenAPI Studio — conferindo a planta de demonstração
Planta: Loja Exemplo v1.2.0 (OpenAPI 3.0.3)
Cômodos: 5 paths · 5 operações · 5 schemas (Endereco, NovoPedido, Pedido, Produto, ResumoVendas)
  GET    /produtos                listarProdutos → 200
  GET    /produtos/{id}           listarProdutos → 200/404
  POST   /pedidos                 criarPedido → 201
  GET    /cupons/{codigo}         consultarCupom → 200
  GET    /relatorios/vendas       (sem operationId) → 200
Nota da planta: 52/100 (3 erros, 3 avisos)
Anotações do arquiteto:
  [ERRO ] GET /produtos/{id} — operationId "listarProdutos" já usado em GET /produtos (operation-id-duplicado)
  [aviso] GET /produtos/{id} — operação sem summary (sem-summary)
  [ERRO ] GET /cupons/{codigo} — parâmetro {codigo} está no caminho mas não foi declarado em parameters (param-path-nao-declarado)
  [aviso] GET /relatorios/vendas — operação sem operationId (geradores de cliente sofrem) (sem-operation-id)
  [aviso] components.schemas.Endereco — schema "Endereco" sem type (a parede ficou sem material) (schema-sem-type)
  [ERRO ] …responses.200…schema — $ref "#/components/schemas/Cupom" aponta para um cômodo que não existe (ref-quebrada)
```

E `./bin/ara757 exemplo Produto` desenha um exemplo do schema:

```json
{ "id": 7, "nome": "luminária", "preco": 129.9, "estoque": 42, "promocao": true }
```

![Print da prancheta com a planta baixa](assets/print.png)

![Planta baixa gerada pelo próprio código](assets/grafico.svg)

## Como rodar

Requer Node 22.18+ (TypeScript sem build, via type stripping). Sem
dependências para baixar.

```sh
./bin/ara757 demo                                # confere a planta de demonstração
./bin/ara757 validar exemplo/openapi.json        # valida uma spec (sai 2 se houver erro)
./bin/ara757 validar minha-spec.json --json      # relatório em JSON
./bin/ara757 exemplo Produto                     # exemplo do schema (spec de demo)
./bin/ara757 exemplo Pedido minha-spec.json      # exemplo na sua spec
./bin/ara757 grafico > assets/grafico.svg        # regenera a planta baixa
./bin/ara757 serve                               # http://127.0.0.1:7570/
make check                                       # testes + gráfico byte a byte
```

A spec de entrada é OpenAPI em **JSON** (se a sua está em YAML,
converta antes com a ferramenta que você já usa — aqui nada sai da
máquina).

## API local (JSON)

| Rota | O que faz |
| --- | --- |
| `GET /api/health` | `{"ok":true,"agente":"ara757","nome":"OpenAPI Studio","porta":7570}` |
| `GET /api/demo` | relatório da planta de demonstração |
| `POST /api/validar` | `{"spec": "<OpenAPI JSON>"}` → relatório completo |
| `POST /api/exemplo` | `{"spec": "...", "schema": "Produto"}` → exemplo gerado |

## Testes

```sh
node --test tests/*.test.ts   # 8 testes
make check                    # testes + grafico.svg byte a byte + demo
```

Cobrem as âncoras da demo (3 erros, 3 avisos, nota 52), spec perfeita
com nota 100, as regras estruturais, geração de exemplos
(example/enum/formatos/$ref/aninhado), gráfico determinístico e o
servidor de verdade em porta efêmera (health/demo/página/POST/404/405).

## Privacidade

Tudo local: a spec é um arquivo seu (ou texto colado na página), a
validação roda na sua máquina e o servidor escuta só em `127.0.0.1`.
Nenhuma spec é enviada para validador online nenhum.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
