/* Converte PNG/JPG em WebP (com transparência) usando o Chrome instalado, sem depender de bibliotecas de imagem.
   Uso:  node weebly/otimizar-imagens.js <pasta-origem> <pasta-destino> [qualidade 0-1]
   Cada arquivo.png vira arquivo.webp; o que já foi convertido e é mais novo que a origem é pulado. */

const fs = require("fs");
const path = require("path");
const { chromium } = require(path.join(__dirname, "publicar", "node_modules", "playwright-core"));

const [, , origem, destino, qualidadeArg] = process.argv;
if (!origem || !destino) { console.error("uso: node otimizar-imagens.js <origem> <destino> [qualidade]"); process.exit(1); }
const qualidade = Number(qualidadeArg || 0.86);

(async () => {
  fs.mkdirSync(destino, { recursive: true });
  const arquivos = fs.readdirSync(origem).filter((f) => /\.(png|jpe?g)$/i.test(f));
  const pendentes = arquivos.filter((f) => {
    const saida = path.join(destino, f.replace(/\.[a-z]+$/i, ".webp"));
    return !fs.existsSync(saida) || fs.statSync(saida).mtimeMs < fs.statSync(path.join(origem, f)).mtimeMs;
  });
  if (!pendentes.length) { console.log("nada a converter (" + arquivos.length + " já prontos)"); return; }

  const navegador = await chromium.launch({ channel: "chrome", headless: true });
  const pagina = await navegador.newPage();
  await pagina.goto("about:blank");
  let antes = 0, depois = 0;
  for (const f of pendentes) {
    const dados = fs.readFileSync(path.join(origem, f));
    const mime = /\.png$/i.test(f) ? "image/png" : "image/jpeg";
    const webp = await pagina.evaluate(async ({ b64, mime, q }) => {
      const img = new Image();
      img.src = "data:" + mime + ";base64," + b64;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext("2d").drawImage(img, 0, 0);
      return c.toDataURL("image/webp", q).split(",")[1];
    }, { b64: dados.toString("base64"), mime, q: qualidade });
    const saida = Buffer.from(webp, "base64");
    fs.writeFileSync(path.join(destino, f.replace(/\.[a-z]+$/i, ".webp")), saida);
    antes += dados.length; depois += saida.length;
  }
  await navegador.close();
  console.log(pendentes.length + " imagens: " + (antes / 1048576).toFixed(1) + " MB -> " + (depois / 1048576).toFixed(1) + " MB");
})().catch((e) => { console.error(e); process.exit(1); });
