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
const FORA_DO_AR = [];

const TITULOS = {
  inicio: "Início", trama: "Trama", ambientacao: "Ambientação", cronologia: "Cronologia", guias: "Guias",
  legados: "Legados", mercado: "Mercado", coortes: "Coortes", senado: "Senado", bestiario: "Bestiário", arsenal: "Arsenal",
  conquistas: "Conquistas", agradecimentos: "Agradecimentos", seres: "Seres", panteao: "Panteão",
};

/* o textinho de cada página no cartão de pré-visualização do link */
const DESCRICOES = {
  home: "Atravesse os portões de Nova Roma e viva a Renascença do Acampamento Júpiter.",
  inicio: "Tudo o que você precisa saber antes de entrar: o que é o projeto, o que muda em relação ao Acampamento Meio-Sangue, os cargos e os deuses disponíveis.",
  trama: "A história recente da Duodécima Legião e o ponto de partida da campanha: a nova geração de legionários e a promessa de uma nova era.",
  ambientacao: "Nova Roma e o Acampamento Júpiter em 2026: um período de prosperidade, abundância e ambições crescentes.",
  cronologia: "A linha do tempo da Duodécima Legião, ano a ano.",
  legados: "Como funcionam os legados simples, compostos e especiais, e as treze famílias patrícias de Nova Roma com suas relíquias, dons e maldições.",
  mercado: "Perícias, vantagens e utensílios à venda, e as relíquias guardadas no Relicário da Legião.",
  coortes: "As cinco coortes da Duodécima Legião: apelidos, símbolos, lemas, campanhas e oficiais.",
  senado: "Como o Senado de Nova Roma decide, quem vota e como funciona a Tribuna da Plebe.",
  seres: "Lares, ninfas e faunos: os espíritos da natureza do Acampamento Júpiter, seus patamares e habilidades por nível.",
  bestiario: "70 criaturas e monstros greco-romanos, com a história e as habilidades de cada um.",
  arsenal: "As armas, escudos e armaduras permitidos na Legião, com alcance e regras gerais de uso.",
  conquistas: "Os feitos heróicos dos legionários, registrados nos anais da Legião.",
  agradecimentos: "A quem tornou possível o Acampamento Júpiter: A Renascença.",
  panteao: "Os deuses disponíveis e a árvore de habilidades de cada um.",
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
  const DISCORD = "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z";
  const rodape = `Acampamento Júpiter · A Renascença
    <div class="redes">
      <a href="https://discord.gg/cqKj6F37jS" target="_blank" rel="noopener" aria-label="Entrar no Discord do Acampamento Júpiter" title="Discord"><svg viewBox="0 0 24 24" width="18" height="18" role="img" aria-hidden="true"><path d="${DISCORD}"/></svg></a>
      <a href="https://hubbe.biz" target="_blank" rel="noopener" aria-label="Hubbe" title="Hubbe"><img src="/assets/imagens/hubbe.png" alt="Hubbe" width="279" height="79"></a>
    </div>`;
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
      .replace("<html>", '<html lang="pt-BR">')
      .replace("Rodapé do Weebly (exemplo)", rodape)
      .replace('<meta name="viewport" content="width=1280" />', '<meta name="viewport" content="width=device-width, initial-scale=1" />')
      .replace('<meta name="viewport" content="width=1280">', '<meta name="viewport" content="width=device-width, initial-scale=1">');
    /* ?v=<hash do arquivo> faz o navegador buscar de novo o CSS e os scripts sempre que eles mudam,
       mesmo que a versão antiga ainda esteja guardada (o servidor manda guardar por uma semana) */
    t = t.replace(/\/assets\/(style\.css|site\.js|carregamento\.js|deuses\.js)"/g, (_, arq) =>
      "/assets/" + arq + "?v=" + require("crypto").createHash("md5").update(fs.readFileSync(W(arq))).digest("hex").slice(0, 8) + '"');
    t = local(bannersProprios(t));
    const titulo = ehHome ? "Acampamento Júpiter — A Renascença" : (TITULOS[slug] || slug) + " | Acampamento Júpiter";
    const url = DOMINIO + (ehHome ? "/" : "/" + slug + ".html");
    const descricao = DESCRICOES[ehHome ? "home" : slug] || DESCRICOES.home;
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    const imagem = DOMINIO + "/assets/og/og.jpg";
    /* o cartão que o Discord monta ao colar o link: título, textinho e imagem de cada página.
       canonical e og:url só entram com o site aberto, para o Discord não buscar o endereço sem o código de visualização */
    const cabeca = [
      "  <title>" + titulo + "</title>",
      ABERTO ? "" : '  <meta name="robots" content="noindex, nofollow">',
      '  <meta name="description" content="' + esc(descricao) + '">',
      '  <meta name="theme-color" content="#5a2a73">',
      ABERTO ? '  <link rel="canonical" href="' + url + '">' : "",
      ABERTO ? '  <meta property="og:url" content="' + url + '">' : "",
      '  <meta property="og:site_name" content="Acampamento Júpiter">',
      '  <meta property="og:locale" content="pt_BR">',
      '  <meta property="og:type" content="website">',
      '  <meta property="og:title" content="' + esc(titulo) + '">',
      '  <meta property="og:description" content="' + esc(descricao) + '">',
      '  <meta property="og:image" content="' + imagem + '">',
      '  <meta property="og:image:width" content="1200">',
      '  <meta property="og:image:height" content="630">',
      '  <meta property="og:image:alt" content="Acampamento Júpiter: A Renascença">',
      '  <meta name="twitter:card" content="summary_large_image">',
      '  <meta name="twitter:title" content="' + esc(titulo) + '">',
      '  <meta name="twitter:description" content="' + esc(descricao) + '">',
      '  <meta name="twitter:image" content="' + imagem + '">',
    ].filter(Boolean).join("\n");
    return t.replace("</head>", cabeca + "\n</head>");
  };

  for (const s of slugs) gravar(s + ".html", paginar(s, textos[s], false));
  gravar("index.html", paginar("home", textos.home, true));
  /* Guias: o Guia do Legionário (mapa interativo + diário) vai inteiro para /guias/; /guias.html leva até lá */
  const copiarPasta = (de, para) => {
    for (const f of fs.readdirSync(de)) {
      const origem = path.join(de, f);
      if (fs.statSync(origem).isDirectory()) copiarPasta(origem, para + "/" + f);
      else copiar(origem, para + "/" + f);
    }
  };
  copiarPasta(W("guia-legionario"), "guias");
  gravar("guias.html", `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Guia do Legionário | Acampamento Júpiter</title>
  <meta http-equiv="refresh" content="0; url=/guias/">
  <link rel="canonical" href="${DOMINIO}/guias/">
  <script>location.replace("/guias/");</script>
</head>
<body><a href="/guias/">Ir para o Guia do Legionário</a></body>
</html>
`);

  /* ---------- arquivos de apoio ---------- */
  copiar(W("style.css"), "assets/style.css");
  gravar("assets/style.css", local(css).split('url("imagens/').join('url("/assets/imagens/'));
  for (const f of ["site.js", "carregamento.js", "deuses.js"]) copiar(W(f), "assets/" + f);
  for (const f of fs.readdirSync(W("imagens"))) if (fs.statSync(W("imagens", f)).isFile() && f !== "og.jpg") copiar(W("imagens", f), "assets/imagens/" + f);
  /* a imagem do cartão de link fica numa pasta própria, que o .htaccess deixa abrir mesmo com o site fechado */
  copiar(W("imagens", "og.jpg"), "assets/og/og.jpg");
  /* miniaturas das criaturas do Bestiário */
  for (const f of fs.readdirSync(W("imagens", "bestiario"))) copiar(W("imagens", "bestiario", f), "assets/imagens/bestiario/" + f);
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
    "# Guias leva ao Guia do Legionário",
    "RedirectMatch 302 ^/guias(\\.html)?$ /guias/",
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
