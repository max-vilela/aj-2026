/* Serve a pasta dist/ em http://localhost:4180, como a hospedagem serviria (sem dependências). */
const http = require("http");
const fs = require("fs");
const path = require("path");

const RAIZ = path.join(__dirname, "..", "dist");
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".txt": "text/plain; charset=utf-8" };

http.createServer((req, res) => {
  let rel = decodeURIComponent(req.url.split("?")[0]);
  if (rel.endsWith("/")) rel += "index.html";
  const arquivo = path.join(RAIZ, rel);
  if (!arquivo.startsWith(RAIZ)) { res.writeHead(403); res.end(); return; }
  fs.readFile(arquivo, (erro, dados) => {
    if (erro) {
      res.writeHead(404, { "Content-Type": TIPOS[".html"] });
      res.end(fs.existsSync(path.join(RAIZ, "404.html")) ? fs.readFileSync(path.join(RAIZ, "404.html")) : "não achei");
      return;
    }
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(arquivo)] || "application/octet-stream" });
    res.end(dados);
  });
}).listen(4180, () => console.log("dist em http://localhost:4180"));
