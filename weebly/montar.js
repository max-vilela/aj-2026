/* Gera os arquivos do site para o Weebly a partir do que já existe em tumblr/.
   Uso (na raiz do repositório):  node weebly/montar.js
   Saídas, todas dentro de weebly/:
     style.css            CSS único (tumblr/style.css + ajustes do Panteão e da gaveta)
     site.js              scripts compartilhados (menu, Panteão, gaveta, voltar ao topo)
     carregamento.js      tela de carregamento da página inicial, com redirect
     tema/no-header.html  template do tema (cabeçalho, menu, Panteão, gaveta e rodapé, uma vez só)
     paginas/*.html       conteúdo de cada página, para colar num elemento "Embed Code"
     preview/*.html       páginas montadas, para conferir localmente */

const fs = require("fs");
const path = require("path");

const RAIZ = path.resolve(__dirname, "..");
const TAG = "fa24f79416058c293bd8cf58305a4e6ea90522ae";  /* commit publicado; o jsDelivr serve por hash */
const CDN = "https://cdn.jsdelivr.net/gh/max-vilela/aj-2026@" + TAG + "/weebly";

const ler = (p) => fs.readFileSync(path.join(RAIZ, p), "utf8").replace(/\r\n/g, "\n");
/* Tudo que vai para o site sai sem comentários; no HTML do tema entram só marcações curtas de seção */
const { limparCss, limparJs, limparHtml, marcarHtml } = require("./limpar");
const MARCAS_TEMA = [
  ['<header class="topo">', "topo"],
  ['<div class="pagina">', "página"],
  ['<div class="cenario"', "cenário lateral"],
  ['<nav class="menu"', "menu"],
  ['<div class="panteao">', "botão do panteão"],
  ["\\{\\{#sections\\}\\}", "conteúdo"],
  ['<footer class="rodape">', "rodapé"],
  ['<div class="panteao__janela"', "janela do panteão"],
  ['<input type="checkbox" id="gaveta"', "menu lateral"],
  ['<a class="voltar-topo', "voltar ao topo"],
  ['<div id="navMobile"', "menu mobile do Weebly"],
];
const limpar = (p, texto) => {
  const ext = path.extname(p);
  if (ext === ".css") return limparCss(texto);
  if (ext === ".js") return limparJs(texto);
  const html = limparHtml(texto);
  return p.includes("tema/") || p.includes("preview/") ? marcarHtml(html, MARCAS_TEMA) : html;
};
const gravar = (p, texto) => {
  const alvo = path.join(RAIZ, p);
  fs.mkdirSync(path.dirname(alvo), { recursive: true });
  fs.writeFileSync(alvo, limpar(p, texto), "utf8");
};
const entre = (texto, ini, fim, de = 0) => {
  const a = texto.indexOf(ini, de);
  if (a < 0) throw new Error("não achei: " + ini);
  const b = texto.indexOf(fim, a + ini.length);
  if (b < 0) throw new Error("não achei: " + fim);
  return { a, b, miolo: texto.slice(a + ini.length, b), fimTotal: b + fim.length };
};

const PAGINAS = [
  ["inicio", "Início", "Boas-vindas ao Acampamento Júpiter: o que é o RPG, como começar e onde encontrar cada informação."],
  ["trama", "Trama", "A história central do Acampamento Júpiter e o ponto de partida da campanha."],
  ["ambientacao", "Ambientação", "O mundo do RPG: Nova Roma, o acampamento e as terras ao redor."],
  ["cronologia", "Cronologia", ""],
  ["guias", "Guias", "Passo a passo para criar o personagem e começar a jogar."],
  ["legados", "Legados", "Quem são os legados e como suas linhagens funcionam no acampamento."],
  ["mercado", "Mercado", "Perícias, vantagens e relíquias que os legionários podem adquirir."],
  ["coortes", "Coortes", "As cinco coortes da Duodécima Legião e o que cada uma representa."],
  ["senado", "Senado", "O Senado de Nova Roma, os pretores e as decisões que moldam o acampamento."],
  ["seres", "Seres", "Lares, ninfas e faunos: os espíritos da natureza que vivem no Acampamento Júpiter."],
  ["bestiario", "Bestiário", "Monstros e criaturas que ameaçam semideuses e legionários."],
  ["arsenal", "Arsenal", "Armas, armaduras e equipamentos da Legião."],
  ["conquistas", "Conquistas", "Marcos, honrarias e feitos dos jogadores."],
  ["agradecimentos", "Agradecimentos", "Créditos e agradecimentos a quem ajudou a construir o acampamento."],
];

/* ---------- entradas ---------- */
const base = ler("tumblr/prototipos/inicio-gaveta.html");
const original = ler("tumblr/tema-original.html");
const cssTumblr = ler("tumblr/style.css");
const temaRaiz = ler("tumblr/tema.html");

/* ---------- CSS ---------- */
const cssExtra = entre(base, "<style>\n", "\n  </style>").miolo
  .split("\n").map((l) => (l.startsWith("    ") ? l.slice(4) : l)).join("\n");
const cssWeebly = `
/* ---------- Ajustes do Weebly ---------- */
.conteudo { display: block; }

/* Céu de pôr do sol atrás do título: a imagem do topo multiplica por cima e o céu branco dela deixa o pôr do sol aparecer */
.topo__ceu {
  position: absolute;
  inset: 0;
  background: url("imagens/ceu-por-do-sol.webp") center 38% / cover no-repeat;
  opacity: 0.7;
  mask-image: linear-gradient(to bottom, #000 55%, transparent);
}

/* ---------- Tipografia ----------
   Cinzel nos títulos e menus, Libre Caslon Text no texto. */
:root { --fonte-texto: "Libre Caslon Text", Georgia, "Times New Roman", serif; }
body { font-size: 0.94rem; font-weight: 400; }
.ano__titulo { font-family: var(--fonte-titulo); font-weight: 600; }
.topo__titulo {
  padding-left: 0.06em;
  font-family: var(--fonte-titulo);
  font-weight: 600;
  font-size: clamp(1.4rem, 2.8vw, 2.5rem);
  letter-spacing: 0.06em;
}

/* O Weebly aplica a fonte do tema (Quicksand) com !important em tudo dentro de #wsite-content,
   onde entra o conteúdo das páginas. Estas regras (mais específicas) devolvem a fonte do site. */
#wsite-content .ano__titulo { font-family: var(--fonte-titulo) !important; font-weight: 600 !important; font-size: clamp(1.6rem, 2.4vw, 1.9rem) !important; }
#wsite-content .ano__texto p { font-family: inherit !important; font-size: inherit !important; }
.weebly-rodape { padding: 1rem 1rem 2rem; text-align: center; font-size: 0.8rem; color: var(--tinta-suave); }
.weebly-rodape a { color: inherit; }
`;
gravar("weebly/style.css", cssTumblr.trimEnd() + "\n\n/* ---------- Ajustes das páginas (Panteão em imagem, gaveta do menu) ---------- */\n" + cssExtra.trim() + "\n" + cssWeebly + "\n" + ler("weebly/deuses.css") + "\n" + ler("weebly/conteudo.css") + "\n" + ler("weebly/mobile.css") + "\n" + ler("weebly/extras.css"));

/* ---------- scripts ---------- */
const siteJs = `/* Scripts compartilhados do site: marca a página atual no menu, fecha janelas com Esc,
   mostra o botão de voltar ao topo e o medalhão do menu depois de rolar um pouco. */
(function () {
  function marcarPaginaAtual() {
    var atual = window.location.pathname;
    var links = document.querySelectorAll(".menu a, .gaveta__lista a");
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute("href") === atual) links[i].setAttribute("aria-current", "page");
    }
  }

  /* Mercado em abas: o índice do topo escolhe qual parte aparece */
  function abasMercado() {
    var lista = document.querySelector(".anais");
    var topo = document.getElementById("mercado-topo");
    if (!lista || !topo) return;
    var secoes = Array.prototype.filter.call(lista.children, function (li) {
      return li !== topo;
    });
    var links = topo.querySelectorAll('.indice a[href^="#"]');
    function mostrar(id, rolar) {
      var alvo = document.getElementById(id);
      if (!alvo || secoes.indexOf(alvo) < 0) alvo = secoes[0];
      secoes.forEach(function (li) {
        li.classList.toggle("ano--ativo", li === alvo);
      });
      Array.prototype.forEach.call(links, function (a) {
        a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + alvo.id));
      });
      if (rolar) topo.scrollIntoView({ block: "start" });
    }
    lista.classList.add("anais--abas");
    mostrar(location.hash.slice(1), false);
    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var id = a.getAttribute("href").slice(1);
        history.replaceState(null, "", "#" + id);
        mostrar(id, true);
      });
    });
    window.addEventListener("hashchange", function () {
      mostrar(location.hash.slice(1), false);
    });
  }

  function iniciar() {
    marcarPaginaAtual();
    abasMercado();

    var panteao = document.getElementById("panteao");
    var gaveta = document.getElementById("gaveta");
    var medalhao = document.querySelector(".gaveta__botao");
    var voltar = document.getElementById("voltar-topo");

    function atualizar() {
      var rolou = window.pageYOffset >= 400;
      if (voltar) voltar.classList.toggle("oculto", !rolou);
      if (medalhao) medalhao.classList.toggle("oculto", !rolou && !(gaveta && gaveta.checked));
    }
    window.addEventListener("scroll", atualizar, { passive: true });
    if (gaveta) gaveta.addEventListener("change", atualizar);
    atualizar();

    var irPanteao = document.querySelector(".gaveta__panteao");
    if (irPanteao) {
      irPanteao.addEventListener("click", function () {
        if (gaveta) { gaveta.checked = false; atualizar(); }
      });
      /* o Panteão é um <label>, então o teclado precisa de ajuda para abri-lo */
      irPanteao.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        if (panteao) panteao.checked = true;
        if (gaveta) { gaveta.checked = false; atualizar(); }
      });
    }

    /* links marcados com data-em-breve não abrem página: mostram um aviso por alguns segundos */
    var avisoTimer;
    function esconderEmBreve() {
      var aviso = document.getElementById("em-breve");
      if (aviso) aviso.classList.remove("em-breve--ativo");
      clearTimeout(avisoTimer);
    }
    document.addEventListener("click", function (e) {
      var alvo = e.target.closest ? e.target.closest("[data-em-breve], #em-breve") : null;
      if (!alvo) return;
      e.preventDefault();
      if (alvo.id === "em-breve") { esconderEmBreve(); return; }
      var aviso = document.getElementById("em-breve");
      if (!aviso) {
        aviso = document.createElement("div");
        aviso.id = "em-breve";
        aviso.className = "em-breve";
        aviso.setAttribute("role", "status");
        aviso.innerHTML = "<span>Em breve</span>";
        document.body.appendChild(aviso);
      }
      aviso.classList.remove("em-breve--ativo");
      void aviso.offsetWidth;
      aviso.classList.add("em-breve--ativo");
      clearTimeout(avisoTimer);
      avisoTimer = setTimeout(esconderEmBreve, 2400);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") esconderEmBreve();
      if (e.key !== "Escape") return;
      if (panteao && panteao.checked) panteao.checked = false;
      if (gaveta && gaveta.checked) { gaveta.checked = false; atualizar(); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
`;
gravar("weebly/site.js", siteJs);

/* tela de carregamento: pega o script já pronto da raiz do Tumblr e troca o destino */
let scriptCarregamento = entre(temaRaiz, "<script>\n", "\n  </script>").miolo;
scriptCarregamento = scriptCarregamento
  .split("\n").map((l) => (l.startsWith("    ") ? l.slice(4) : l)).join("\n");
if (!scriptCarregamento.includes('window.location.replace("/inicio")')) throw new Error("redirect não encontrado");
scriptCarregamento = scriptCarregamento.replace(
  /var fontes = \[[^\]]*\];/,
  'var fontes = ["600 1em Cinzel", "400 1em \'Libre Caslon Text\'", "italic 400 1em \'Libre Caslon Text\'"];'
);
scriptCarregamento = scriptCarregamento.replace(
  'window.location.replace("/inicio");',
  'window.location.replace(window.AJ_DESTINO || "/inicio.html");'
);
const carregamentoJs = `/* Tela de carregamento da página inicial. Termina levando para a página Início.
   No editor do Weebly (a página roda dentro de um iframe) ela não faz nada, para não tirar o editor do lugar. */
if (window.top === window.self) {
${scriptCarregamento.split("\n").map((l) => (l ? "  " + l : l)).join("\n")}
}
`;
gravar("weebly/carregamento.js", carregamentoJs);

const achouCarregamento = temaRaiz.match(/<div class="carregamento"[\s\S]*?carregamento__texto">Carregando<\/p>\s*<\/div>/);
if (!achouCarregamento) throw new Error("html da tela de carregamento não encontrado");
const htmlCarregamento = achouCarregamento[0].replace(/\n\s*<!--[\s\S]*?-->/g, "");

/* ---------- template do tema ---------- */
const corpoBase = entre(base, '<body id="topo">\n', "</body>").miolo;
let corpo = corpoBase.replace(/\s*<script>[\s\S]*?<\/script>/g, "");
const ol = entre(corpo, '<ol class="anais">', "</ol>");
corpo = corpo.slice(0, ol.a) + '{{#sections}}\n        <div class="conteudo">{content}</div>\n      {{/sections}}' + corpo.slice(ol.fimTotal);
const SLUGS = PAGINAS.map((p) => p[0]);
for (const s of SLUGS) corpo = corpo.split('href="/' + s + '"').join('href="/' + s + '.html"');
/* no menu, o Mercado ocupa o lugar de Conquistas (a página de Conquistas continua existindo, sem link) */
corpo = corpo.split('<a href="/conquistas.html">Conquistas</a>').join('<a href="/mercado.html">Mercado</a>');
corpo = corpo.split(' aria-current="page"').join("");
/* Panteão: cada deus com habilidades prontas ganha link para a sua página */
const NOME_DEUS = {};
/* páginas que ainda não abrem: o clique no Panteão mostra "Em breve" (Amazonas passa por revisão) */
const EM_BREVE = [];
/* os seres não têm árvore: abrem a página Seres, na seção de cada um */
const SERES = { Faunos: "faunos", Lares: "lares", Ninfas: "ninfas" };
for (const id of JSON.parse(ler("weebly/deuses/lista.json"))) NOME_DEUS[JSON.parse(ler("weebly/deuses/" + id + ".json")).nome] = id;
corpo = corpo.replace(/<li><a href="#">(<img src="[^"]*"[^>]*><span>([^<]+)<\/span>)<\/a><\/li>/g,
  (todo, miolo, nome) => (EM_BREVE.includes(NOME_DEUS[nome]) ? `<li><a href="#" data-em-breve>${miolo}</a></li>`
    : NOME_DEUS[nome] ? `<li><a href="/panteao.html?deus=${NOME_DEUS[nome]}">${miolo}</a></li>`
    : SERES[nome] ? `<li><a href="/seres.html#${SERES[nome]}">${miolo}</a></li>` : todo));
corpo = corpo.replace(/<!--[\s\S]*?-->\n?\s*/g, (m) => (m.includes("Janela do Panteão") || m.includes("gaveta") ? m : ""));
corpo = corpo.replace(/\n{3,}/g, "\n\n");
/* O Weebly usa toda <img src> do HTML como og:image (pré-visualização de links). Para o link mostrar só o
   brasão, as imagens do tema vão em data-src e um script curto liga o src no navegador. */
corpo = corpo.replace(/<img ([^>]*?)src="/g, '<img $1data-src="');
/* O rodapé do Weebly fica DENTRO de .pagina: assim o cenário lateral (colunatas e louros) vai até o fim da página, sem vão em branco */
if (!corpo.includes("</footer>")) throw new Error("footer não encontrado");
corpo = corpo.replace("</footer>", '</footer>\n    <div class="weebly-rodape">{footer}</div>');
/* Céu atrás do título (estilo em .topo__ceu) */
if (!corpo.includes('<div class="topo__fundo"')) throw new Error("topo__fundo não encontrado");
corpo = corpo.replace('<div class="topo__fundo"', '<div class="topo__ceu" aria-hidden="true"></div>\n    <div class="topo__fundo"');
/* Subtítulo do cabeçalho */
if (!corpo.includes("</h1>")) throw new Error("h1 não encontrado");
corpo = corpo.replace("</h1>", '</h1>\n      <p class="topo__subtitulo">A Renascença</p>');

const cabecaFontes = [
  '  <link rel="preconnect" href="https://fonts.googleapis.com">',
  '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
  '  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&display=swap">',
].join("\n");

const montarTema = (css, js) => `<!DOCTYPE html>
<html>
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
  <meta name="viewport" content="width=1280" />
  <link rel="icon" type="image/png" sizes="32x32" href="${css.replace("style.css", "imagens/aguia-32.png")}">
  <link rel="apple-touch-icon" href="${css.replace("style.css", "imagens/aguia-180.png")}">
${cabecaFontes}
  <link rel="stylesheet" href="${css}">
  <script src="${js}" defer></script>
</head>
<body id="topo">
${corpo.trimEnd()}


  <script>for (var i = 0, m = document.images; i < m.length; i++) m[i].dataset.src && (m[i].src = m[i].dataset.src);</script>

  <div id="navMobile" class="nav mobile-nav" style="display: none">{menu}</div>

  <script type="text/javascript" src="/files/theme/plugins.js"></script>
  <script type="text/javascript" src="/files/theme/custom.js"></script>
</body>
</html>
`;
gravar("weebly/tema/no-header.html", montarTema(CDN + "/style.css", CDN + "/site.js"));

/* ---------- conteúdo das páginas ---------- */
const textoProvisorio = "Texto provisório. O conteúdo definitivo desta seção ainda está sendo escrito pela equipe do acampamento e será publicado em breve. Enquanto isso, acompanhe as novidades pela página inicial e pelos avisos do RPG.";
const emBreve = "Este espaço vai reunir as informações principais do tema, organizadas em parágrafos curtos e acompanhadas de uma ilustração na moldura acima. Volte em alguns dias para conferir a versão completa.";
const listaPlaceholder = (titulo, descricao) => `<ol class="anais">
  <li class="ano" id="secao-1">
    <figure class="quadro" aria-hidden="true"></figure>
    <h2 class="ano__titulo">${titulo}</h2>
    <div class="ano__texto">
      <p>${descricao}</p>
      <p>${textoProvisorio}</p>
    </div>
  </li>

  <li class="ano" id="secao-2">
    <figure class="quadro" aria-hidden="true"></figure>
    <h2 class="ano__titulo">Em breve</h2>
    <div class="ano__texto">
      <p>${emBreve}</p>
    </div>
  </li>
</ol>
`;
const olCronologia = entre(original, '<ol class="anais">', "</ol>");
const listaCronologia = '<ol class="anais">' + olCronologia.miolo.split("\n").map((l) => (l.startsWith("      ") ? l.slice(6) : l)).join("\n") + "</ol>\n";

/* páginas com mais de uma categoria ganham um índice de atalhos (igual ao do Mercado) logo abaixo do título */
const INDICES = {
  arsenal: ["Partes do Arsenal", [["Regras gerais", "regras-gerais"], ["Armas de uma mão", "armas-de-uma-mao"], ["Armas de duas mãos", "armas-de-duas-maos"], ["Equipamentos e armaduras", "equipamentos-e-armaduras"]]],
  bestiario: ["Categorias do Bestiário", [["Lendárias", "criaturas-lendarias"], ["Perigosas", "criaturas-perigosas"], ["Experientes", "criaturas-experientes"], ["Comuns", "criaturas-comuns"]]],
  coortes: ["As cinco coortes", [["Primeira", "primeira-coorte"], ["Segunda", "segunda-coorte"], ["Terceira", "terceira-coorte"], ["Quarta", "quarta-coorte"], ["Quinta", "quinta-coorte"]]],
  senado: ["Partes do Senado", [["Senado", "senado"], ["Tribuna da Plebe", "tribuna-da-plebe"]]],
};
function comIndice(slug, html) {
  const cfg = INDICES[slug];
  if (!cfg || html.includes('class="indice"')) return html;
  const nav = `<nav class="indice" aria-label="${cfg[0]}">${cfg[1].map(([t, id]) => `<a href="#${id}">${t}</a>`).join("")}</nav>`;
  if (slug === "arsenal") {
    html = html.replace(/<section class="pagina__secao">(\s*<h2 class="pagina__titulo">)([^<]*)/g, (m, a2, t) => {
      const id = t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      return `<section class="pagina__secao" id="${id}">${a2}${t}`;
    });
    return html.replace(/(<h2 class="pagina__titulo">[^<]*<\/h2>)/, `$1\n    ${nav}`);
  }
  const i = html.indexOf('<div class="ano__texto">');
  const m = /<\/(p|blockquote)>/.exec(html.slice(i));
  if (i < 0 || !m) throw new Error("sem onde pôr o índice de " + slug);
  const fim = i + m.index + m[0].length;
  return html.slice(0, fim) + "\n      " + nav + html.slice(fim);
}

const conteudos = {};
for (const [slug, titulo, descricao] of PAGINAS) {
  const pronto = path.join(RAIZ, "weebly/conteudo/" + slug + ".html");
  const emAnais = path.join(RAIZ, "weebly/conteudo/" + slug + ".anais.html");
  conteudos[slug] = fs.existsSync(emAnais) ? ler("weebly/conteudo/" + slug + ".anais.html")
    : slug === "cronologia" ? listaCronologia
    : fs.existsSync(pronto) ? `<div class="conteudo-texto">\n${ler("weebly/conteudo/" + slug + ".html")}</div>\n`
    : listaPlaceholder(titulo, descricao);
  conteudos[slug] = comIndice(slug, conteudos[slug]);
  gravar("weebly/paginas/" + slug + ".html", conteudos[slug]);
}
const htmlHome = `${htmlCarregamento}
<script src="${CDN}/carregamento.js"></script>
`;
gravar("weebly/paginas/home.html", htmlHome);

/* Panteão: uma página só serve todos os deuses, escolhidos pelo endereço (?deus=netuno) */
const DEUSES = JSON.parse(ler("weebly/deuses/lista.json"));
const embedDeus = (base) => `<div class="deus" data-estilo="menu" data-base="${base}/deuses/" data-padrao="jupiter"></div>
<script src="${base}/deuses.js"></script>
`;
gravar("weebly/paginas/panteao.html", embedDeus(CDN));

/* ---------- prévia local ---------- */
const temaPrevia = montarTema("../style.css", "../site.js")
  .replace(/\{\{#sections\}\}[\s\S]*?\{\{\/sections\}\}/, "@@CONTEUDO@@")
  .replace("{footer}", "Rodapé do Weebly (exemplo)");
const previaPagina = (conteudo) => {
  let t = temaPrevia.replace("@@CONTEUDO@@", '<div class="conteudo">' + conteudo + "</div>");
  for (const s of SLUGS) t = t.split('href="/' + s + '.html"').join('href="/weebly/preview/' + s + '.html"');
  t = t.split('href="/panteao.html?').join('href="/weebly/preview/panteao.html?');
  return t;
};
for (const slug of SLUGS) gravar("weebly/preview/" + slug + ".html", previaPagina(conteudos[slug]));
gravar("weebly/preview/panteao.html", previaPagina(embedDeus("..")));
const previaHome = previaPagina(
  htmlCarregamento + '\n<script>window.AJ_DESTINO = "/weebly/preview/inicio.html";</script>\n<script src="../carregamento.js"></script>'
);
gravar("weebly/preview/home.html", previaHome);

/* Formatação: com o prettier instalado (npm i em weebly/publicar), o código sai alinhado, como escrito à mão */
const prettier = path.join(__dirname, "publicar/node_modules/prettier/bin/prettier.cjs");
if (fs.existsSync(prettier)) {
  const arquivos = ["style.css", "site.js", "carregamento.js", "deuses.js", "tema/no-header.html", ...SLUGS.map((s) => "paginas/" + s + ".html"), "paginas/home.html", "paginas/panteao.html"];
  require("child_process").execFileSync(
    process.execPath,
    [prettier, "--write", "--log-level", "warn", "--print-width", "110", ...arquivos.map((a) => path.join(__dirname, a))],
    { stdio: "inherit" }
  );
}

console.log("ok: " + SLUGS.length + " páginas + home; css " + fs.statSync(path.join(RAIZ, "weebly/style.css")).size + " bytes");
