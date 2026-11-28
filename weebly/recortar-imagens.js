/* Recorta as ilustrações de bordas rasgadas (com transparência) para um retângulo 16:9 totalmente opaco,
   assim elas preenchem a moldura sem deixar faixas vazias.
   Uso:  node weebly/recortar-imagens.js nome=foco-x[,foco-y] ...      ex.: inicio=0.2 coortes=0.5
   Os originais ficam em weebly/imagens/originais/ e a imagem recortada ocupa o lugar deles. */

const fs = require("fs");
const path = require("path");
const { chromium } = require(path.join(__dirname, "publicar", "node_modules", "playwright-core"));

const PASTA = path.join(__dirname, "imagens");
const ORIGINAIS = path.join(PASTA, "originais");
const pedidos = process.argv.slice(2).map((a) => {
  const [nome, foco] = a.split("=");
  const [fx, fy] = (foco || "0.5").split(",").map(Number);
  return { nome, fx, fy: fy === undefined || Number.isNaN(fy) ? 0.5 : fy };
});
if (!pedidos.length) { console.error("uso: node recortar-imagens.js nome=foco ..."); process.exit(1); }

(async () => {
  fs.mkdirSync(ORIGINAIS, { recursive: true });
  const navegador = await chromium.launch({ channel: "chrome", headless: true });
  const pagina = await navegador.newPage();
  await pagina.goto("about:blank");
  for (const { nome, fx, fy } of pedidos) {
    const original = path.join(ORIGINAIS, nome + ".webp");
    const atual = path.join(PASTA, nome + ".webp");
    if (!fs.existsSync(original)) fs.copyFileSync(atual, original);
    const dados = fs.readFileSync(original);
    const r = await pagina.evaluate(async ({ b64, fx, fy }) => {
      const img = new Image();
      img.src = "data:image/webp;base64," + b64;
      await img.decode();
      const w = img.naturalWidth, h = img.naturalHeight;
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      const px = g.getImageData(0, 0, w, h).data;
      const limite = 250;
      /* uma linha/coluna é "boa" se quase nada nela é transparente; a borda rasgada acaba onde 16 boas seguidas começam */
      const fracRuim = (idx, passos, sx, sy) => { let n = 0; for (let k = 0; k < passos; k++) if (px[((sy(k, idx)) * w + sx(k, idx)) * 4 + 3] < limite) n++; return n / passos; };
      const linhaBoa = (y) => fracRuim(y, w, (k) => k, (k, i) => i) < 0.002;
      const colunaBoa = (x, y0, y1) => { let n = 0; for (let y = y0; y <= y1; y++) if (px[(y * w + x) * 4 + 3] < limite) n++; return n / (y1 - y0 + 1) < 0.002; };
      const achar = (n, ini, passo, boa) => { let seguidas = 0, i = ini; for (let c = 0; c < n; c++, i += passo) { if (boa(i)) { seguidas++; if (seguidas >= 16) return i - passo * 15; } else seguidas = 0; } return ini; };
      const top = achar(h, 0, 1, linhaBoa);
      const bottom = achar(h, h - 1, -1, linhaBoa);
      const left = achar(w, 0, 1, (x) => colunaBoa(x, top, bottom));
      const right = achar(w, w - 1, -1, (x) => colunaBoa(x, top, bottom));
      const sw = right - left + 1, sh = bottom - top + 1;
      /* maior 16:9 dentro do retângulo opaco, deslocado pelo foco */
      let cw = sw, ch = Math.round((sw * 9) / 16);
      if (ch > sh) { ch = sh; cw = Math.round((sh * 16) / 9); }
      const cx = left + Math.round((sw - cw) * fx), cy = top + Math.round((sh - ch) * fy);
      const o = document.createElement("canvas");
      o.width = cw; o.height = ch;
      o.getContext("2d").drawImage(img, cx, cy, cw, ch, 0, 0, cw, ch);
      return { w, h, seguro: { left, top, right, bottom }, corte: { cx, cy, cw, ch }, b64: o.toDataURL("image/webp", 0.92).split(",")[1] };
    }, { b64: dados.toString("base64"), fx, fy });
    fs.writeFileSync(atual, Buffer.from(r.b64, "base64"));
    console.log(nome + ": " + r.w + "x" + r.h + " | área opaca x" + r.seguro.left + "-" + r.seguro.right + " y" + r.seguro.top + "-" + r.seguro.bottom +
      " | recorte " + r.corte.cw + "x" + r.corte.ch + " em (" + r.corte.cx + "," + r.corte.cy + ")");
  }
  await navegador.close();
})().catch((e) => { console.error(e); process.exit(1); });
