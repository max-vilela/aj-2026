/* Atualiza os textos da Cronologia a partir de fontes/cronologia.txt (copiado de aj-cronologia.tumblr.com).
   Mantém as molduras e a estrutura de cada ano do tema original.  Uso:  node weebly/conteudo/gerar-cronologia.js */
const fs = require("fs");
const path = require("path");

const raiz = path.join(__dirname, "..", "..");
const escapar = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const original = fs.readFileSync(path.join(raiz, "tumblr", "tema-original.html"), "utf8");
const inicio = original.indexOf('<ol class="anais">');
const lista = original.slice(inicio, original.indexOf("</ol>", inicio));
const anos = lista.split('<li class="ano"').slice(1);

const fonte = fs.readFileSync(path.join(__dirname, "fontes", "cronologia.txt"), "utf8")
  .replace(/\r/g, "").split("\n").filter((l) => l.trim());
const textos = {};
let atual = null;
for (const linha of fonte) {
  const m = linha.match(/^== (\d{4})$/);
  if (m) atual = textos[m[1]] = [];
  else atual.push(linha.trim());
}

const saida = anos.map((li) => {
  const ano = li.match(/id="ano-(\d{4})"/)[1];
  if (!textos[ano]) throw new Error("sem texto para " + ano);
  const cabeca = li.slice(0, li.indexOf('<div class="ano__texto">'));
  return '  <li class="ano"' + cabeca + '<div class="ano__texto">\n' +
    textos[ano].map((t) => "      <p>" + escapar(t) + "</p>").join("\n") + "\n    </div>\n  </li>";
});
fs.writeFileSync(path.join(__dirname, "cronologia.anais.html"), '<ol class="anais">\n' + saida.join("\n\n") + "\n</ol>\n", "utf8");
console.log(anos.length + " anos; parágrafos: " + Object.entries(textos).map(([k, v]) => k + "=" + v.length).join(" "));
