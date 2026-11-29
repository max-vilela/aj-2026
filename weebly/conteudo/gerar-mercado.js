/* Gera weebly/conteudo/mercado.anais.html a partir dos documentos Mercado e Relicário (fontes/mercado.txt, fontes/relicario.txt).
   Uso:  node weebly/conteudo/gerar-mercado.js */

const fs = require("fs");
const path = require("path");

const escapar = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ler = (nome) => fs.readFileSync(path.join(__dirname, "fontes", nome), "utf8")
  .replace(/^﻿/, "").replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean);
const MINUSCULAS = new Set(["do", "da", "de", "dos", "das", "e", "o", "a", "os", "as", "em", "no", "na", "com", "por", "para", "ou"]);
const comoNome = (s) => s.toLowerCase().split(" ")
  .map((w, i) => (i > 0 && MINUSCULAS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
const ehCaixaAlta = (l) => l === l.toUpperCase() && /[A-ZÀ-Ú]/.test(l);

/* "NOME — preço" ou "NOME — preço  Exclusivo para X" */
const ENTRADA = /^(.+?)\s+—\s+(.+)$/;
const GRAUS = /^(PROBATIO|PRIMEIRO SERVIÇO|SEGUNDO SERVIÇO|TERCEIRO SERVIÇO|QUARTO SERVIÇO|QUINTO SERVIÇO)$/;

function lerMercado() {
  const itens = [];
  let atual = null;
  for (const l of ler("mercado.txt")) {
    const m = l.match(ENTRADA);
    if (m && ehCaixaAlta(m[1]) && m[1].length < 60) {
      const [preco, exclusivo] = m[2].split(/\s+(?=Exclusivo para)/);
      atual = { nome: comoNome(m[1]), preco: preco.trim(), exclusivo: exclusivo ? exclusivo.trim() : "", corpo: [] };
      itens.push(atual);
      continue;
    }
    if (!atual) continue;
    if (/^Habilidade Ativa$/.test(l)) continue;
    if (GRAUS.test(l)) { atual.corpo.push({ grau: comoNome(l) }); continue; }
    if (/^\*\s+/.test(l)) {
      const ultimo = atual.corpo[atual.corpo.length - 1];
      const nome = l.replace(/^\*\s+/, "");
      if (typeof ultimo === "string" && /^Possuidores:/.test(ultimo)) atual.corpo[atual.corpo.length - 1] = ultimo + (ultimo.endsWith(":") ? " " : ", ") + nome;
      continue;
    }
    atual.corpo.push(l);
  }
  return itens;
}

function lerRelicario() {
  const linhas = ler("relicario.txt");
  const intro = [];
  let i = 0;
  while (i < linhas.length && !/\d+\s+den[áa]rios\s*$/i.test(linhas[i])) intro.push(linhas[i++]);
  const reliquias = [];
  let atual = null;
  for (; i < linhas.length; i++) {
    const m = linhas[i].match(/^(.+?)\s+(\d+\s+den[áa]rios)\s*$/i);
    if (m) { atual = { nome: m[1].trim(), preco: m[2], corpo: [] }; reliquias.push(atual); continue; }
    if (atual) atual.corpo.push(linhas[i]);
  }
  return { intro, reliquias };
}

const corpoHtml = (corpo) => corpo.map((c) => (typeof c === "string"
  ? "        <p>" + escapar(c) + "</p>"
  : '        <p class="item__grau">' + escapar(c.grau) + "</p>")).join("\n");
const item = (nome, tag, corpo, extra) =>
  '      <div class="item">\n        <h3 class="item__nome">' + escapar(nome) +
  (tag ? ' <span class="item__preco">' + escapar(tag) + "</span>" : "") +
  (extra ? ' <span class="item__preco item__preco--exclusivo">' + escapar(extra) + "</span>" : "") +
  "</h3>\n" + corpoHtml(corpo) + "\n      </div>";
const secao = (id, titulo, intro, itens) => `  <li class="ano" id="${id}">
    <h2 class="ano__titulo">${escapar(titulo)}</h2>
    <div class="ano__texto">
${intro.map((t) => "      <p>" + escapar(t) + "</p>").join("\n")}
${itens.join("\n")}
    </div>
  </li>`;

const mercado = lerMercado();
const gerais = mercado.filter((x) => !x.exclusivo);
const exclusivos = mercado.filter((x) => x.exclusivo);
const { intro, reliquias } = lerRelicario();

const html = `<ol class="anais">
${secao("mercado", "Mercado", ["Perícias, vantagens e utensílios que os legionários podem adquirir."], [
  '      <nav class="indice" aria-label="Partes do Mercado"><a href="#mercado">Perícias e vantagens</a><a href="#habilidades-exclusivas">Habilidades exclusivas</a><a href="#relicario">Relicário</a></nav>',
  ...gerais.map((x) => item(x.nome, x.preco, x.corpo)),
])}

${secao("habilidades-exclusivas", "Habilidades exclusivas", ["Poderes que só os filhos de um deus específico podem comprar."], exclusivos.map((x) => item(x.nome, x.preco, x.corpo, x.exclusivo)))}

${secao("relicario", "Relicário", intro, reliquias.map((x) => item(x.nome, x.preco, x.corpo)))}
</ol>
`;
fs.writeFileSync(path.join(__dirname, "mercado.anais.html"), html, "utf8");
console.log("mercado: " + gerais.length + " itens, " + exclusivos.length + " exclusivos, " + reliquias.length + " relíquias, " + html.length + " caracteres");
console.log("exclusivos: " + exclusivos.map((x) => x.nome + " (" + x.exclusivo + ")").join("; "));
