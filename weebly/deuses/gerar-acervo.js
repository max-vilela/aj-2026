/* Gera weebly/deuses/acervo.html: um site de consulta do acervo de ícones (catalogo/ + os escolhidos em icones/).
   Uso:  node weebly/deuses/gerar-acervo.js
   Depois abra com um servidor local na pasta weebly/deuses (por exemplo: npx serve weebly/deuses) ou direto pelo arquivo.
   O acervo tem arte de jogos (Dota 2 e WoW): fica só no computador, fora do site público. */

const fs = require("fs");
const path = require("path");

const raiz = __dirname;
const semAcento = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/* acervo completo */
const arquivos = fs.readdirSync(path.join(raiz, "catalogo")).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
const fonteDe = (f) => (f.startsWith("wow-") ? "WoW" : "Dota 2");
const grupoDe = (f) => {
  const partes = f.replace(/\.[a-z]+$/i, "").split("_");
  if (f.startsWith("wow-")) return f.split("-")[1].split("_")[0]; // wow-inv, wow-ability...
  return partes[0];
};
const acervo = arquivos.map((f) => [f, fonteDe(f), grupoDe(f)]);

/* os escolhidos: quais ícones cada deus usa hoje */
const escolhidos = [];
for (const arq of fs.readdirSync(raiz).filter((f) => f.endsWith(".json"))) {
  const id = arq.slice(0, -5);
  if (["ajustes", "avisos", "estandartes", "dicionario", "lista"].includes(id)) continue;
  const d = JSON.parse(fs.readFileSync(path.join(raiz, arq), "utf8"));
  if (!d.nome) continue;
  for (const [tipo, lista] of [["passiva", d.passivas], ["ativa", d.ativas]]) {
    for (const grupo of lista || []) for (const h of Array.isArray(grupo) ? grupo : [grupo]) {
      if (h && h.icone && fs.existsSync(path.join(raiz, "icones", h.icone))) escolhidos.push([d.nome, h.nome, tipo, h.icone]);
    }
  }
}

const dicionario = JSON.parse(fs.readFileSync(path.join(raiz, "dicionario.json"), "utf8"));
const dados = { acervo, escolhidos, dicionario };
/* PUBLICO=1: versão online leve. Ícones em folhas de sprites (acervo-publico/) e os escolhidos vêm do próprio site */
const PUBLICO = process.env.PUBLICO === "1";
if (PUBLICO) {
  dados.sprite = JSON.parse(fs.readFileSync(path.join(raiz, "acervo-publico", "mapa.json"), "utf8"));
  dados.usadosEm = "/assets/deuses/icones/";
}

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Acervo de ícones — Acampamento Júpiter</title>
<style>
  :root { color-scheme: dark; --fundo: #14111a; --painel: #1d1826; --borda: #3b3249; --ouro: #d8b45a; --texto: #ece6dc; --suave: #a79fb4; --tam: 72px; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 15px/1.45 system-ui, sans-serif; color: var(--texto); background: var(--fundo); }
  header { position: sticky; top: 0; z-index: 5; padding: 0.8rem 1rem; background: rgb(20 17 26 / 0.96); border-bottom: 1px solid var(--borda); backdrop-filter: blur(6px); }
  h1 { margin: 0 0 0.6rem; font-size: 0.8rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--ouro); }
  .linha { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
  input[type=search], select { padding: 0.55rem 0.7rem; color: inherit; background: var(--painel); border: 1px solid var(--borda); border-radius: 0.35rem; font: inherit; }
  input[type=search] { flex: 1 1 16rem; min-width: 0; }
  .abas button, .chip { padding: 0.45rem 0.8rem; color: inherit; font: inherit; cursor: pointer; background: var(--painel); border: 1px solid var(--borda); border-radius: 0.35rem; }
  .abas button[aria-pressed=true], .chip[aria-pressed=true] { border-color: var(--ouro); color: var(--ouro); }
  .info { color: var(--suave); font-size: 0.85rem; }
  label.tam { display: flex; gap: 0.4rem; align-items: center; color: var(--suave); font-size: 0.85rem; }
  main { padding: 1rem; }
  .grade { display: grid; gap: 0.5rem; grid-template-columns: repeat(auto-fill, minmax(var(--tam), 1fr)); }
  .ic { padding: 0; cursor: pointer; background: var(--painel); border: 1px solid var(--borda); border-radius: 0.35rem; overflow: hidden; }
  .ic:hover, .ic:focus-visible { border-color: var(--ouro); outline: none; }
  .ic img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; }
  h2 { margin: 1.4rem 0 0.6rem; font-size: 0.95rem; color: var(--ouro); }
  .rotulo { margin-top: 0.15rem; font-size: 0.68rem; line-height: 1.2; color: var(--suave); }
  .cartao { display: grid; gap: 0.15rem; justify-items: center; text-align: center; padding: 0.4rem; background: var(--painel); border: 1px solid var(--borda); border-radius: 0.35rem; }
  .cartao img { width: 100%; max-width: 96px; aspect-ratio: 1; object-fit: cover; border-radius: 0.25rem; cursor: pointer; }
  .cartao b { font-size: 0.78rem; }
  .sp { display: block; width: var(--tam); aspect-ratio: 1; background-size: calc(var(--tam) * 32) auto; background-position: calc(var(--c) * var(--tam) * -1) calc(var(--r) * var(--tam) * -1); background-repeat: no-repeat; border-radius: 0.25rem; }
  .ic .sp { width: 100%; background-size: calc(var(--tam) * 32) auto; }
  ${[0,1,2,3,4,5,6,7].map((n) => ".s" + n + " { background-image: url(s" + n + ".webp); }").join("\n  ")}
  .vazio { padding: 3rem 1rem; text-align: center; color: var(--suave); }
  dialog { width: min(30rem, 92vw); padding: 1.2rem; color: var(--texto); background: var(--painel); border: 1px solid var(--ouro); border-radius: 0.6rem; }
  dialog::backdrop { background: rgb(0 0 0 / 0.7); }
  dialog img { display: block; width: 14rem; max-width: 70%; margin: 0 auto 1rem; image-rendering: auto; border-radius: 0.4rem; }
  dialog code { display: block; padding: 0.5rem; word-break: break-all; background: #0e0b13; border-radius: 0.3rem; }
  dialog .acoes { display: flex; gap: 0.5rem; margin-top: 0.8rem; justify-content: flex-end; }
  dialog button { padding: 0.5rem 0.9rem; color: inherit; font: inherit; cursor: pointer; background: #2a2236; border: 1px solid var(--borda); border-radius: 0.35rem; }
  dialog button:hover { border-color: var(--ouro); }
  .mais { display: block; margin: 1.2rem auto; padding: 0.6rem 1.4rem; color: inherit; font: inherit; cursor: pointer; background: var(--painel); border: 1px solid var(--ouro); border-radius: 0.4rem; }
</style>
</head>
<body>
<header>
  <h1>Acervo de ícones</h1>
  <div class="linha">
    <input type="search" id="busca" placeholder="Buscar: fogo, escudo, raio, sangue, lobo… (português ou inglês)" autofocus>
    <span class="abas" role="group" aria-label="Visão">
      <button id="aba-acervo" aria-pressed="true">Acervo</button>
      <button id="aba-usados" aria-pressed="false">Usados no site</button>
    </span>
    <label class="tam">Tamanho <input type="range" id="tam" min="48" max="160" value="72"></label>
  </div>
  <div class="linha" id="filtros" style="margin-top:.5rem">
    <button class="chip" data-fonte="" aria-pressed="true">Tudo</button>
    <button class="chip" data-fonte="Dota 2" aria-pressed="false">Dota 2</button>
    <button class="chip" data-fonte="WoW" aria-pressed="false">WoW</button>
    <select id="grupo"><option value="">Todos os grupos</option></select>
    <span class="info" id="contagem"></span>
  </div>
</header>
<main id="conteudo"></main>
<dialog id="detalhe">
  <img id="d-img" alt="">
  <div id="d-sprite" hidden style="display:flex;justify-content:center;margin-bottom:1rem"></div>
  <p id="d-info" class="info"></p>
  <code id="d-nome"></code>
  <div class="acoes"><button id="d-copiar">Copiar nome</button><button id="d-fechar">Fechar</button></div>
</dialog>
<script>
var DADOS = ${JSON.stringify(dados)};
(function () {
  var norm = function (s) { return s.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase(); };
  var $ = function (id) { return document.getElementById(id); };
  var estado = { aba: "acervo", fonte: "", grupo: "", q: "", limite: 600 };
  var PASSO = 600;

  var indice = DADOS.acervo.map(function (a) { return { arq: a[0], fonte: a[1], grupo: a[2], txt: norm(a[0].replace(/\\.[a-z]+$/i, "").replace(/[_-]+/g, " ")) }; });
  var grupos = {};
  indice.forEach(function (i) { (grupos[i.fonte] = grupos[i.fonte] || {})[i.grupo] = 1; });

  function preencherGrupos() {
    var sel = $("grupo");
    var nomes = {};
    indice.forEach(function (i) { if (!estado.fonte || i.fonte === estado.fonte) nomes[i.grupo] = 1; });
    sel.innerHTML = '<option value="">Todos os grupos</option>' + Object.keys(nomes).sort().map(function (g) { return '<option value="' + g + '">' + g + "</option>"; }).join("");
    sel.value = nomes[estado.grupo] ? estado.grupo : "";
    estado.grupo = sel.value;
  }

  /* cada palavra da busca vira um conjunto de variantes (ela mesma + o que o dicionário traduz) */
  function termos(q) {
    return norm(q).split(/\\s+/).filter(Boolean).map(function (t) {
      var vars = [t];
      Object.keys(DADOS.dicionario).forEach(function (k) {
        if (k === t || (t.length > 3 && k.indexOf(t) === 0)) vars = vars.concat(DADOS.dicionario[k].split(" "));
      });
      return vars;
    });
  }
  function casa(txt, ts) { return ts.every(function (vars) { return vars.some(function (v) { return txt.indexOf(v) >= 0; }); }); }

  var SPRITE = DADOS.sprite || null;
  /* versão online: o ícone é um recorte da folha de sprites (64 px por ícone) */
  function recorte(arq, tam) {
    var s = SPRITE[arq], e = document.createElement("i");
    e.className = "sp s" + s[0]; e.style.setProperty("--c", s[1]); e.style.setProperty("--r", s[2]);
    if (tam) e.style.setProperty("--tam", tam + "px");
    return e;
  }
  function abrir(src, arq, info) {
    var d = $("d-img");
    if (SPRITE && SPRITE[arq]) { d.removeAttribute("src"); d.hidden = true; var v = $("d-sprite"); v.innerHTML = ""; v.appendChild(recorte(arq, 224)); v.hidden = false; }
    else { $("d-sprite").hidden = true; d.hidden = false; d.src = src; }
    $("d-nome").textContent = arq; $("d-info").textContent = info || "";
    $("detalhe").showModal();
  }
  function botao(arq, pasta, info) {
    var b = document.createElement("button"); b.className = "ic"; b.title = arq;
    if (SPRITE && SPRITE[arq]) b.appendChild(recorte(arq));
    else {
      var im = document.createElement("img"); im.loading = "lazy"; im.decoding = "async"; im.alt = arq; im.src = pasta + arq;
      b.appendChild(im);
    }
    b.onclick = function () { abrir(pasta + arq, arq, info); };
    return b;
  }
  var urlUsado = function (arq) { return DADOS.usadosEm ? DADOS.usadosEm + arq.replace(/\\.[a-z]+$/i, ".webp") : "icones/" + arq; };

  function desenhar() {
    var alvo = $("conteudo"); alvo.innerHTML = "";
    $("filtros").style.display = estado.aba === "acervo" ? "flex" : "none";
    if (estado.aba === "usados") return desenharUsados(alvo);
    var ts = termos(estado.q);
    var lista = indice.filter(function (i) {
      return (!estado.fonte || i.fonte === estado.fonte) && (!estado.grupo || i.grupo === estado.grupo) && casa(i.txt, ts);
    });
    $("contagem").textContent = lista.length + " de " + indice.length + " ícones";
    if (!lista.length) { alvo.innerHTML = '<p class="vazio">Nada encontrado. Tente outra palavra (ex.: "fire", "raio", "escudo").</p>'; return; }
    var grade = document.createElement("div"); grade.className = "grade";
    lista.slice(0, estado.limite).forEach(function (i) { grade.appendChild(botao(i.arq, "catalogo/", i.fonte + " · " + i.grupo)); });
    alvo.appendChild(grade);
    if (lista.length > estado.limite) {
      var m = document.createElement("button"); m.className = "mais"; m.textContent = "Mostrar mais (" + (lista.length - estado.limite) + " restantes)";
      m.onclick = function () { estado.limite += PASSO; desenhar(); };
      alvo.appendChild(m);
    }
  }

  function desenharUsados(alvo) {
    var ts = termos(estado.q);
    var porDeus = {};
    DADOS.escolhidos.forEach(function (e) {
      if (!casa(norm(e[0] + " " + e[1]), ts)) return;
      (porDeus[e[0]] = porDeus[e[0]] || []).push(e);
    });
    var nomes = Object.keys(porDeus).sort();
    $("contagem").textContent = "";
    if (!nomes.length) { alvo.innerHTML = '<p class="vazio">Nenhuma habilidade encontrada.</p>'; return; }
    nomes.forEach(function (n) {
      var h = document.createElement("h2"); h.textContent = n + " (" + porDeus[n].length + ")"; alvo.appendChild(h);
      var g = document.createElement("div"); g.className = "grade";
      porDeus[n].forEach(function (e) {
        var c = document.createElement("div"); c.className = "cartao";
        var im = document.createElement("img"); im.loading = "lazy"; im.src = urlUsado(e[3]); im.alt = e[1];
        im.onclick = function () { abrir(urlUsado(e[3]), e[3], n + " · " + e[1] + " (" + e[2] + ")"); };
        var b = document.createElement("b"); b.textContent = e[1];
        var r = document.createElement("span"); r.className = "rotulo"; r.textContent = e[2];
        c.appendChild(im); c.appendChild(b); c.appendChild(r); g.appendChild(c);
      });
      alvo.appendChild(g);
    });
  }

  function atualizar() { estado.limite = PASSO; desenhar(); }
  var espera;
  $("busca").addEventListener("input", function () { clearTimeout(espera); var v = this.value; espera = setTimeout(function () { estado.q = v; atualizar(); }, 160); });
  $("tam").addEventListener("input", function () { document.documentElement.style.setProperty("--tam", this.value + "px"); });
  $("grupo").addEventListener("change", function () { estado.grupo = this.value; atualizar(); });
  document.querySelectorAll("#filtros .chip").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#filtros .chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      estado.fonte = b.getAttribute("data-fonte"); preencherGrupos(); atualizar();
    });
  });
  ["acervo", "usados"].forEach(function (a) {
    $("aba-" + a).addEventListener("click", function () {
      estado.aba = a;
      $("aba-acervo").setAttribute("aria-pressed", a === "acervo"); $("aba-usados").setAttribute("aria-pressed", a === "usados");
      atualizar();
    });
  });
  $("d-fechar").onclick = function () { $("detalhe").close(); };
  $("detalhe").addEventListener("click", function (e) { if (e.target === this) this.close(); });
  $("d-copiar").onclick = function () {
    var t = $("d-nome").textContent, b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "Copiado!"; setTimeout(function () { b.textContent = "Copiar nome"; }, 1200); }, function () { var r = document.createRange(); r.selectNode($("d-nome")); getSelection().removeAllRanges(); getSelection().addRange(r); });
  };
  preencherGrupos(); desenhar();
})();
</script>
</body>
</html>
`;
if (PUBLICO) fs.writeFileSync(path.join(raiz, "acervo-publico", "index.html"), html, "utf8");
else fs.writeFileSync(path.join(raiz, "acervo.html"), html, "utf8");
console.log("acervo.html: " + acervo.length + " ícones no acervo, " + escolhidos.length + " em uso, " + Math.round(html.length / 1024) + " KB");
