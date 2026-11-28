/* Monta o site completo para hospedagem comum (Hostinger): páginas HTML de verdade, com todos os arquivos
   no mesmo domínio, sem Weebly, sem jsDelivr e sem imgur.
   Uso:  node weebly/montar.js && node weebly/hospedagem.js
   Saída: dist/ (pronta para subir em public_html) e dist.zip */

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const RAIZ = path.join(__dirname, "..");
const W = (...p) => path.join(__dirname, ...p);
const DIST = path.join(RAIZ, "dist");
const CACHE = W("hospedagem-cache");
const CACHE_WEBP = W("hospedagem-cache-webp");
const QUALIDADE = process.env.QUALIDADE || "0.8";
const DOMINIO = "https://acampamentojupiter.com.br";
/* ABERTO=1 gera o site para o público (liberado para buscadores); sem isso, sai com noindex */
const ABERTO = process.env.ABERTO === "1";
/* páginas de deuses que não vão para o site ainda (a página mostra "Em breve" se alguém abrir o endereço direto) */
const FORA_DO_AR = ["amazonas.json"];

const TITULOS = {
  inicio: "Início", trama: "Trama", ambientacao: "Ambientação", cronologia: "Cronologia", guias: "Guias",
  legados: "Legados", mercado: "Mercado", coortes: "Coortes", senado: "Senado", bestiario: "Bestiário", arsenal: "Arsenal",
  conquistas: "Conquistas", agradecimentos: "Agradecimentos", panteao: "Panteão",
};

const ler = (p) => fs.readFileSync(p, "utf8");
const gravar = (rel, conteudo) => {
  const alvo = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(alvo), { recursive: true });
  fs.writeFileSync(alvo, conteudo);
};
const copiar = (de, rel) => {
  const alvo = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(alvo), { recursive: true });
  fs.copyFileSync(de, alvo);
};

/* ---------- imagens do imgur: baixa uma vez e passa a servir do próprio domínio ---------- */
const IMGUR = /https:\/\/i\.imgur\.com\/([A-Za-z0-9]+)\.(png|jpg|jpeg|webp|gif)/g;

async function baixar(id, ext) {
  const arq = path.join(CACHE, id + "." + ext);
  if (fs.existsSync(arq) && fs.statSync(arq).size > 0) return arq;
  const r = await fetch("https://i.imgur.com/" + id + "." + ext);
  if (!r.ok) throw new Error("imgur " + id + " respondeu " + r.status);
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(arq, Buffer.from(await r.arrayBuffer()));
  return arq;
}

async function main() {
  fs.rmSync(DIST, { recursive: true, force: true });

  const lerPreview = (slug) => ler(W("preview", slug + ".html"));
  const slugs = fs.readdirSync(W("preview")).map((f) => f.replace(/\.html$/, "")).filter((s) => s !== "home" && TITULOS[s]);
  const textos = {};
  for (const s of slugs) textos[s] = lerPreview(s);
  textos.home = lerPreview("home");
  const css = ler(W("style.css"));
  const jsons = fs.readdirSync(W("deuses")).filter((f) => f.endsWith(".json") && !["avisos.json", "ajustes.json", "estandartes.json", "dicionario.json", ...FORA_DO_AR].includes(f));
  const dados = {};
  for (const j of jsons) dados[j] = ler(W("deuses", j));

  /* quais imagens do imgur o site usa */
  const usadas = new Map();
  const varrer = (t) => { for (const m of t.matchAll(IMGUR)) usadas.set(m[1], m[2]); };
  Object.values(textos).forEach(varrer); varrer(css); Object.values(dados).forEach(varrer);
  console.log("imagens do imgur: " + usadas.size);
  for (const [id, ext] of usadas) await baixar(id, ext);
  /* tudo vira WebP (mantém a transparência): o site cai de 55 MB para menos de 10 MB */
  execFileSync(process.execPath, [W("otimizar-imagens.js"), CACHE, CACHE_WEBP, QUALIDADE], { stdio: "inherit" });
  for (const [id] of usadas) copiar(path.join(CACHE_WEBP, id + ".webp"), "assets/img/" + id + ".webp");
  /* entidades e seres têm banner próprio (weebly/imagens/estandartes); o resto vem do imgur */
  const PROVISORIO = "https://i\.imgur\.com/ztYypx6\.png";
  const BANNERS = { "Amazonas": "entidade_amazonas", "Campeões de Hércules": "entidade_herois_de_hercules", "Faunos": "ser_faunos", "Lares": "ser_lares", "Ninfas": "ser_ninfas" };
  const bannersProprios = (t) => {
    for (const [nome, arq] of Object.entries(BANNERS)) {
      t = t.replace(new RegExp("(<img[^>]*?src=\")" + PROVISORIO + "(\"[^>]*>\s*<span[^>]*>\s*" + nome + "\s*</span>)", "g"), "$1/assets/estandartes/" + arq + ".webp$2");
    }
    return t;
  };
  const local = (t) => t.replace(IMGUR, (_, id) => "/assets/img/" + id + ".webp");

  /* ---------- páginas ---------- */
  const rodape = "Acampamento Júpiter · A Renascença";
  const paginar = (slug, html, ehHome) => {
    let t = html
      .split("/weebly/preview/home.html").join("/index.html")
      .replace(/\/weebly\/preview\/([a-z]+)\.html/g, "/$1.html")
      .split('"../style.css"').join('"/assets/style.css"')
      .split('"../site.js"').join('"/assets/site.js"')
      .split('"../carregamento.js"').join('"/assets/carregamento.js"')
      .split('"../deuses.js"').join('"/assets/deuses.js"')
      .split('src="../deuses.js"').join('src="/assets/deuses.js"')
      .split('data-base="../deuses/"').join('data-base="/assets/deuses/"')
      .split('"../imagens/').join('"/assets/imagens/')
      .split("(../imagens/").join("(/assets/imagens/")
      .replace(/<script[^>]*\/files\/theme\/[^>]*><\/script>\s*/g, "")
      .replace("Rodapé do Weebly (exemplo)", rodape);
    t = local(bannersProprios(t));
    const titulo = ehHome ? "Acampamento Júpiter" : (TITULOS[slug] || slug) + " | Acampamento Júpiter";
    const url = DOMINIO + (ehHome ? "/" : "/" + slug + ".html");
    const cabeca = [
      "  <title>" + titulo + "</title>",
      ABERTO ? "" : '  <meta name="robots" content="noindex, nofollow">',
      '  <link rel="canonical" href="' + url + '">',
      '  <meta property="og:title" content="' + titulo + '">',
      '  <meta property="og:type" content="website">',
      '  <meta property="og:url" content="' + url + '">',
      '  <meta property="og:image" content="' + DOMINIO + '/assets/imagens/aguia-512.png">',
    ].filter(Boolean).join("\n");
    return t.replace("</head>", cabeca + "\n</head>");
  };

  for (const s of slugs) gravar(s + ".html", paginar(s, textos[s], false));
  gravar("index.html", paginar("home", textos.home, true));
  /* Guias não tem página própria: quem clica no menu cai no Início */
  gravar("guias.html", `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Início | Acampamento Júpiter</title>
  <meta http-equiv="refresh" content="0; url=/inicio.html">
  <link rel="canonical" href="${DOMINIO}/inicio.html">
  <script>location.replace("/inicio.html");</script>
</head>
<body><a href="/inicio.html">Ir para o Início</a></body>
</html>
`);

  /* ---------- arquivos de apoio ---------- */
  copiar(W("style.css"), "assets/style.css");
  gravar("assets/style.css", local(css).split('url("imagens/').join('url("/assets/imagens/'));
  for (const f of ["site.js", "carregamento.js", "deuses.js"]) copiar(W(f), "assets/" + f);
  for (const f of fs.readdirSync(W("imagens"))) if (fs.statSync(W("imagens", f)).isFile()) copiar(W("imagens", f), "assets/imagens/" + f);
  const cacheEstandartes = W("hospedagem-cache-estandartes");
  execFileSync(process.execPath, [W("otimizar-imagens.js"), W("imagens", "estandartes"), cacheEstandartes, QUALIDADE], { stdio: "inherit" });
  for (const f of fs.readdirSync(cacheEstandartes)) copiar(path.join(cacheEstandartes, f), "assets/estandartes/" + f);
  const iconeWebp = (t) => t.replace(/("icone": ?"[^"]+)\.(?:png|jpe?g)"/g, '$1.webp"');
  const bannerJson = { "amazonas.json": "entidade_amazonas", "campeoes-de-hercules.json": "entidade_herois_de_hercules" };
  for (const j of jsons) {
    let t = dados[j];
    if (bannerJson[j]) t = t.replace(new RegExp(PROVISORIO), "/assets/estandartes/" + bannerJson[j] + ".webp");
    gravar("assets/deuses/" + j, iconeWebp(local(t)));
  }
  const pastaIcones = W("deuses", "icones");
  const cacheIcones = W("hospedagem-cache-icones");
  execFileSync(process.execPath, [W("otimizar-imagens.js"), pastaIcones, cacheIcones, QUALIDADE], { stdio: "inherit" });
  for (const f of fs.readdirSync(cacheIcones)) copiar(path.join(cacheIcones, f), "assets/deuses/icones/" + f);

  gravar("404.html", paginar("404", textos.inicio, false)
    .replace(/<title>[\s\S]*?<\/title>/, "<title>Página não encontrada | Acampamento Júpiter</title>"));
  gravar("robots.txt", ABERTO ? "User-agent: *\nAllow: /\n" : "User-agent: *\nDisallow: /\n");
  gravar(".htaccess", [
    "# Cache longo para imagens, fontes, scripts e estilos; HTML sempre confere de novo",
    "<IfModule mod_expires.c>",
    "  ExpiresActive On",
    '  ExpiresByType image/png "access plus 1 year"',
    '  ExpiresByType image/webp "access plus 1 year"',
    '  ExpiresByType image/jpeg "access plus 1 year"',
    '  ExpiresByType text/css "access plus 1 week"',
    '  ExpiresByType text/javascript "access plus 1 week"',
    '  ExpiresByType application/javascript "access plus 1 week"',
    '  ExpiresByType application/json "access plus 1 day"',
    '  ExpiresByType text/html "access plus 0 seconds"',
    "</IfModule>",
    "",
    "<IfModule mod_deflate.c>",
    "  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json",
    "</IfModule>",
    "",
    ...(ABERTO ? [] : ["# Enquanto o site não abre: nada de buscadores", "<IfModule mod_headers.c>", '  Header set X-Robots-Tag "noindex, nofollow"', "</IfModule>", ""]),
    "# Guias leva ao Início",
    "RedirectMatch 302 ^/guias(\\.html)?$ /inicio.html",
    "",
    "ErrorDocument 404 /404.html",
    "DirectoryIndex index.html",
    "",
  ].join("\n"));

  /* confere se sobrou referência ao Weebly, ao jsDelivr ou ao imgur */
  const sobras = [];
  const checar = (rel) => {
    const t = ler(path.join(DIST, rel));
    for (const m of t.matchAll(/jsdelivr|weebly\.com|\/files\/theme|imgur\.com/gi)) { sobras.push(rel + ": " + m[0]); break; }
  };
  for (const f of fs.readdirSync(DIST)) if (f.endsWith(".html")) checar(f);
  checar("assets/style.css");
  console.log(sobras.length ? "ATENÇÃO, sobras:\n  " + sobras.join("\n  ") : "sem referências ao Weebly, jsDelivr ou imgur");

  const total = (function soma(d) { return fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? soma(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0); })(DIST);
  console.log("dist/: " + (total / 1048576).toFixed(1) + " MB");
}

main().catch((e) => { console.error(e); process.exit(1); });
