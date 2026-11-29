/* Junta o acervo (catalogo/) em folhas de sprites WebP de 64 px por ícone, para a versão online leve do acervo.
   Uso:  node weebly/deuses/gerar-sprites.js        (escreve em acervo-publico/: s0.webp, s1.webp… e mapa.json) */

const fs = require("fs");
const path = require("path");
const { chromium } = require(path.join(__dirname, "..", "publicar", "node_modules", "playwright-core"));

const TILE = 64;
const COLUNAS = 32; // folha de 2048 x 2048 = 1024 ícones
const POR_FOLHA = COLUNAS * COLUNAS;
const saida = path.join(__dirname, "acervo-publico");
fs.mkdirSync(saida, { recursive: true });

const arquivos = fs.readdirSync(path.join(__dirname, "catalogo")).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
const mime = (f) => (/\.png$/i.test(f) ? "image/png" : /\.webp$/i.test(f) ? "image/webp" : "image/jpeg");

(async () => {
  const navegador = await chromium.launch({ channel: "chrome", headless: true });
  const pagina = await navegador.newPage();
  await pagina.goto("about:blank");
  const mapa = {};
  let total = 0;
  for (let folha = 0; folha * POR_FOLHA < arquivos.length; folha++) {
    const lote = arquivos.slice(folha * POR_FOLHA, (folha + 1) * POR_FOLHA);
    const imagens = lote.map((f) => ({ mime: mime(f), b64: fs.readFileSync(path.join(__dirname, "catalogo", f)).toString("base64") }));
    const b64 = await pagina.evaluate(async ({ imagens, TILE, COLUNAS }) => {
      const linhas = Math.ceil(imagens.length / COLUNAS);
      const c = document.createElement("canvas");
      c.width = COLUNAS * TILE; c.height = linhas * TILE;
      const ctx = c.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      for (let i = 0; i < imagens.length; i++) {
        const img = new Image();
        img.src = "data:" + imagens[i].mime + ";base64," + imagens[i].b64;
        try { await img.decode(); } catch (e) { continue; }
        ctx.drawImage(img, (i % COLUNAS) * TILE, Math.floor(i / COLUNAS) * TILE, TILE, TILE);
      }
      return c.toDataURL("image/webp", 0.72).split(",")[1];
    }, { imagens, TILE, COLUNAS });
    fs.writeFileSync(path.join(saida, "s" + folha + ".webp"), Buffer.from(b64, "base64"));
    lote.forEach((f, i) => { mapa[f] = [folha, i % COLUNAS, Math.floor(i / COLUNAS)]; });
    total += lote.length;
    console.log("folha " + folha + ": " + lote.length + " ícones, " + Math.round(Buffer.from(b64, "base64").length / 1024) + " KB");
  }
  fs.writeFileSync(path.join(saida, "mapa.json"), JSON.stringify(mapa), "utf8");
  console.log(total + " ícones em " + Math.ceil(arquivos.length / POR_FOLHA) + " folhas");
  await navegador.close();
})();
