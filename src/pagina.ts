import { SPEC_DEMO_TEXTO } from "./demo.ts";

// Página-objeto: a prancheta do arquiteto — tampo de madeira inclinado,
// folha com a planta baixa da casa-API (cômodo por path), régua, esquadro
// e as anotações do arquiteto ao lado. HTML/CSS/JS inline, offline.
export function paginaHTML(): string {
  const spec = SPEC_DEMO_TEXTO.replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return MODELO.replace("__SPEC_DEMO__", spec);
}

const MODELO = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 757 · OpenAPI Studio — a prancheta do arquiteto</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; font-family: Georgia, 'Times New Roman', serif; color:#3d2c1c;
         background:#6e5233; }
  .prancheta { max-width:1120px; margin:26px auto; padding:26px 30px 30px;
    background: repeating-linear-gradient(90deg,#8a6b45 0 90px,#84643f 90px 92px);
    border:4px solid #4a3520; border-radius:12px;
    box-shadow: 0 20px 44px rgba(0,0,0,.5); transform: perspective(1400px) rotateX(1.2deg); }
  .folha { background:#fdf6e3; border:2px solid #5d4630; padding:24px 28px 26px;
    background-image:
      repeating-linear-gradient(0deg, transparent 0 19px, #eee2c6 19px 20px),
      repeating-linear-gradient(90deg, transparent 0 19px, #eee2c6 19px 20px);
    box-shadow: 3px 4px 0 rgba(74,53,32,.35); }
  h1 { margin:0; font-size:34px; }
  .sub { font-family:monospace; letter-spacing:.16em; color:#7a5c38;
         font-size:13px; margin:6px 0 18px; }
  /* planta baixa: cômodos com parede dupla */
  .planta { display:grid; grid-template-columns:2fr 1.2fr 1.2fr; gap:0;
            border:6px solid #3d2c1c; background:#fffaf0; }
  .comodo { border:2px solid #3d2c1c; margin:-1px; padding:14px 16px 20px;
            position:relative; min-height:118px; }
  .comodo::after { content:""; position:absolute; right:14px; bottom:-3px;
            width:36px; height:8px; background:#fffaf0; } /* vão da porta */
  .comodo .porta { position:absolute; right:14px; bottom:4px; width:36px; height:36px;
            border-top:2px solid #b39b6d; border-radius:36px 0 0 0; }
  .comodo h3 { margin:0 0 6px; font-family:monospace; font-size:15px; }
  .comodo p { margin:2px 0; font-family:monospace; font-size:12.5px; color:#7a5c38; }
  .comodo.erro { border-color:#b3392e; box-shadow: inset 0 0 0 2px #b3392e; }
  .comodo .selo { position:absolute; top:8px; right:10px; width:24px; height:24px;
            border-radius:50%; background:#b3392e; color:#fdf6e3; text-align:center;
            font-family:monospace; font-weight:bold; line-height:24px; }
  .regua { height:26px; margin-top:16px; background:#e8d5a8; border:2px solid #a97c3f;
    background-image: repeating-linear-gradient(90deg,#7a5c38 0 1.5px,transparent 1.5px 20px);
    background-size:100% 12px; background-repeat:no-repeat; }
  .colunas { display:grid; grid-template-columns:1.15fr 1fr; gap:20px; margin-top:20px; }
  .quadro { background:rgba(255,250,240,.92); border:2px solid #a97c3f;
            border-radius:8px; padding:16px 18px; }
  .quadro h2 { margin:0 0 8px; font-size:20px; }
  textarea { width:100%; height:280px; font-family:monospace; font-size:12px;
             border:2px solid #a97c3f; border-radius:6px; background:#fffdf6;
             padding:10px; color:#3d2c1c; }
  button.acao { margin-top:12px; font-family:monospace; font-size:15px;
    padding:10px 22px; border-radius:8px; border:3px solid #5d4630; cursor:pointer;
    background:linear-gradient(#e8d5a8,#c9a86a); color:#3d2c1c;
    box-shadow:0 3px 0 #5d4630; }
  button.acao:active { transform:translateY(2px); box-shadow:0 1px 0 #5d4630; }
  .nota { display:inline-block; transform:rotate(-6deg); border:3px solid #33566e;
          color:#33566e; font-family:monospace; font-size:19px; padding:6px 16px;
          border-radius:6px; margin:6px 0; }
  .anotacoes { list-style:none; margin:10px 0 0; padding:0; }
  .anotacoes li { font-family:monospace; font-size:13px; margin:7px 0;
                  padding-left:14px; border-left:4px solid #c9a227; }
  .anotacoes li.erro { border-left-color:#b3392e; }
  pre { background:#3d2c1c; color:#f2e2ba; padding:14px 16px; border-radius:8px;
        font-size:13px; overflow-x:auto; }
  footer { text-align:center; font-family:monospace; font-size:13px;
           color:#d9c49a; padding-bottom:30px; }
  @media (max-width: 860px) { .colunas, .planta { grid-template-columns:1fr; } }
</style>
</head>
<body>
  <main class="prancheta">
    <section class="folha">
      <h1>ARA 757 · OpenAPI Studio</h1>
      <p class="sub">ESPECIFICAÇÕES DESENHADAS E VALIDADAS · PLANTA BAIXA DA SUA API · 127.0.0.1:7570</p>
      <section class="planta" id="planta"></section>
      <div class="regua" title="régua da prancheta"></div>
      <section class="colunas">
        <div class="quadro">
          <h2>A folha (spec OpenAPI em JSON)</h2>
          <textarea id="spec">__SPEC_DEMO__</textarea>
          <button class="acao" id="btn-validar">📐 conferir a planta</button>
          <button class="acao" id="btn-exemplo">✏️ gerar exemplo de Produto</button>
          <pre id="exemplo" hidden></pre>
        </div>
        <div class="quadro">
          <h2>Anotações do arquiteto</h2>
          <div id="resultado"><p>Aperte “conferir a planta”: operationIds
          duplicados, parâmetros de path não declarados, $refs quebradas,
          respostas sem 2xx e schemas sem type aparecem aqui — e o cômodo
          com erro ganha parede vermelha na planta.</p></div>
        </div>
      </section>
    </section>
  </main>
  <footer>local e privado · sem rede externa · sem telemetria · TypeScript no Node, só stdlib</footer>
<script>
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
  function desenharPlanta(rel) {
    var planta = document.getElementById('planta');
    planta.innerHTML = '';
    var caminhos = [];
    rel.operacoes.forEach(function(op){
      if (caminhos.indexOf(op.caminho) < 0) caminhos.push(op.caminho);
    });
    caminhos.forEach(function(caminho) {
      var ops = rel.operacoes.filter(function(op){ return op.caminho === caminho; });
      var temErro = rel.problemas.some(function(p){
        return p.severidade === 'erro' && ops.some(function(op){
          return p.local === op.metodo + ' ' + op.caminho; });
      });
      var div = document.createElement('div');
      div.className = 'comodo' + (temErro ? ' erro' : '');
      div.innerHTML = (temErro ? '<span class="selo">!</span>' : '')
        + '<h3>' + esc(caminho) + '</h3>'
        + ops.map(function(op){
            return '<p>' + op.metodo + ' · ' + esc(op.operationId || '(sem operationId)')
                 + ' → ' + op.respostas.join('/') + '</p>';
          }).join('')
        + '<span class="porta"></span>';
      planta.appendChild(div);
    });
  }
  async function conferir() {
    var r = await fetch('/api/validar', {method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({spec: document.getElementById('spec').value})});
    var d = await r.json();
    var caixa = document.getElementById('resultado');
    if (!r.ok) { caixa.innerHTML = '<p>⚠ ' + esc(d.erro || 'spec inválida') + '</p>'; return; }
    desenharPlanta(d);
    var html = '<span class="nota">NOTA ' + d.nota + '/100</span>'
      + '<p>' + esc(d.titulo) + ' v' + esc(d.versao) + ' · ' + d.totalPaths
      + ' paths · ' + d.totalOperacoes + ' operações · ' + d.schemas.length
      + ' schemas · ' + d.erros + ' erros, ' + d.avisos + ' avisos</p>';
    if (d.problemas.length) {
      html += '<ul class="anotacoes">' + d.problemas.map(function(p){
        return '<li class="' + p.severidade + '"><strong>'
          + (p.severidade === 'erro' ? 'ERRO' : 'aviso') + '</strong> '
          + esc(p.local) + ' — ' + esc(p.mensagem) + '</li>';
      }).join('') + '</ul>';
    } else {
      html += '<p>Nenhuma anotação: a planta está limpa. 📐</p>';
    }
    caixa.innerHTML = html;
  }
  document.getElementById('btn-validar').onclick = conferir;
  document.getElementById('btn-exemplo').onclick = async function() {
    var r = await fetch('/api/exemplo', {method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({spec: document.getElementById('spec').value, schema: 'Produto'})});
    var d = await r.json();
    var pre = document.getElementById('exemplo');
    pre.hidden = false;
    pre.textContent = r.ok ? JSON.stringify(d.exemplo, null, 2) : ('⚠ ' + (d.erro || 'erro'));
  };
  conferir();
</script>
</body>
</html>
`;
