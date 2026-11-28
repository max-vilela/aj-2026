/* Gera weebly/imagens/og.jpg (1200x630), a imagem que aparece quando o link do site é colado no Discord e em redes.
   Uso:  node weebly/gerar-og.js */

const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require(path.join(__dirname, "publicar", "node_modules", "playwright-core"));

const arte = pathToFileURL(path.join(__dirname, "hospedagem-cache", "AY6yRCT.png")).href;
const aguia = pathToFileURL(path.join(__dirname, "imagens", "aguia-512.png")).href;
const ceu = pathToFileURL(path.join(__dirname, "imagens", "ceu-por-do-sol.webp")).href;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&display=swap">
<style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body { position: relative; background: radial-gradient(circle at 50% 60%, #fbf3e2, #ead9b8); font-family: "Cinzel", serif; }
  .ceu { position: absolute; inset: 0 0 auto 0; height: 400px; background: url("${ceu}") center 38% / cover; opacity: .75;
         -webkit-mask-image: linear-gradient(to bottom, #000 55%, transparent); }
  .arte { mix-blend-mode: multiply; position: absolute; inset: 0 0 auto 0; height: 400px; background: url("${arte}") center 35% / cover;
          -webkit-mask-image: linear-gradient(to bottom, #000 55%, transparent); }
  .aguia { position: absolute; left: 50%; top: 262px; width: 150px; height: 150px; margin-left: -75px; border-radius: 50%;
           box-shadow: 0 8px 24px rgba(60, 30, 10, .35); }
  h1 { position: absolute; left: 0; right: 0; top: 432px; margin: 0; text-align: center; font-weight: 600; font-size: 62px;
       letter-spacing: .07em; text-transform: uppercase; color: #4b1f5e; }
  p { position: absolute; left: 0; right: 0; top: 520px; margin: 0; text-align: center; font-size: 26px; letter-spacing: .5em;
      text-transform: uppercase; color: #a67c2e; padding-left: .5em; }
  .filete { position: absolute; left: 330px; right: 330px; top: 506px; height: 2px; background: linear-gradient(to right, transparent, #b0873a, transparent); }
</style></head><body>
  <div class="ceu"></div>
  <div class="arte"></div>
  <img class="aguia" src="${aguia}" alt="">
  <h1>Acampamento Júpiter</h1>
  <div class="filete"></div>
  <p>A Renascença</p>
</body></html>`;

(async () => {
  const navegador = await chromium.launch({ channel: "chrome", headless: true });
  const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
  const arquivo = path.join(__dirname, "hospedagem-cache", "og.html");
  fs.writeFileSync(arquivo, html, "utf8");
  await pagina.goto(pathToFileURL(arquivo).href, { waitUntil: "networkidle" });
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.screenshot({ path: path.join(__dirname, "imagens", "og.jpg"), type: "jpeg", quality: 90 });
  await navegador.close();
  console.log("og.jpg: " + (fs.statSync(path.join(__dirname, "imagens", "og.jpg")).size / 1024).toFixed(0) + " KB");
})().catch((e) => { console.error(e); process.exit(1); });
