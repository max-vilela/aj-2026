/* Gera weebly/conteudo/bestiario.anais.html a partir do texto da Enciclopédia (fontes/bestiario.txt),
   copiado da página aj-2022.tumblr.com/enciclopedia. Uso:  node weebly/conteudo/gerar-bestiario.js */

const fs = require("fs");
const path = require("path");

const escapar = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const MINUSCULAS = new Set(["do", "da", "de", "dos", "das", "e", "o", "a", "os", "as", "em", "no", "na"]);
const comoNome = (s) => s.toLowerCase().split(" ")
  .map((w, i) => (i > 0 && MINUSCULAS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
const ehCaixaAlta = (l) => l === l.toUpperCase() && /[A-ZÀ-ÚÇ]/.test(l) && l.length < 60;

const linhas = fs.readFileSync(path.join(__dirname, "fontes", "bestiario.txt"), "utf8")
  .replace(/^﻿/, "").replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean);

const inicio = linhas.findIndex((l) => /^CRIATURAS LEND/.test(l));
const fim = linhas.findIndex((l, i) => i > inicio && l === "COPIAR");
const intro = linhas.slice(0, inicio).filter((l) => !ehCaixaAlta(l)).slice(-1);
const corpo = linhas.slice(inicio, fim < 0 ? undefined : fim);

const grupos = [];
let grupo = null, criatura = null;
for (const l of corpo) {
  if (/^CRIATURAS /.test(l) && ehCaixaAlta(l)) { grupo = { titulo: comoNome(l), criaturas: [] }; grupos.push(grupo); criatura = null; continue; }
  if (ehCaixaAlta(l)) { criatura = { nome: comoNome(l), descricao: [], habilidades: [] }; grupo.criaturas.push(criatura); continue; }
  const m = l.match(/^([^:]{2,60}):\s+(.+)$/);
  if (m) criatura.habilidades.push({ nome: m[1].trim(), texto: m[2].trim() });
  else if (!criatura.habilidades.length) criatura.descricao.push(l);
}

/* o texto do Kraken veio repetido: o parágrafo solto é a mesma coisa que a habilidade seguinte */
for (const g of grupos) for (const c of g.criaturas) {
  c.descricao = c.descricao.filter((d) => !c.habilidades.some((h) => h.texto === d));
}

const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const p = (t, ind) => ind + "<p>" + escapar(t) + "</p>";
const secoes = grupos.map((g, n) => {
  const itens = g.criaturas.map((c) => `      <details class="faq__item" name="bestiario-${n + 1}">
        <summary>${escapar(c.nome)}</summary>
        <div class="faq__resposta">
          <img class="criatura__imagem" src="/assets/imagens/bestiario/${slug(c.nome)}.webp" alt="${escapar(c.nome)}" width="640" height="360" loading="lazy">
${c.descricao.map((d) => p(d, "          ")).join("\n")}
${c.habilidades.map((h) => '          <p class="habilidade"><strong>' + escapar(h.nome) + ".</strong> " + escapar(h.texto) + "</p>").join("\n")}
        </div>
      </details>`).join("\n");
  return `  <li class="ano" id="${g.titulo.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-")}">
    <h2 class="ano__titulo">${escapar(g.titulo)}</h2>
    <p class="ano__apelido">${g.criaturas.length} criaturas</p>
    <div class="ano__texto">
${n === 0 ? intro.map((t) => p(t, "      ")).join("\n") + "\n" : ""}      <div class="faq">
${itens}
      </div>
    </div>
  </li>`;
});

const html = `<ol class="anais">
${secoes.join("\n\n")}
</ol>
`;
fs.writeFileSync(path.join(__dirname, "bestiario.anais.html"), html, "utf8");
console.log(grupos.map((g) => g.titulo + ": " + g.criaturas.length).join(" | "));
const semHab = grupos.flatMap((g) => g.criaturas).filter((c) => !c.habilidades.length || !c.descricao.length);
console.log("sem descrição ou sem habilidades:", semHab.map((c) => c.nome + "(" + c.descricao.length + "/" + c.habilidades.length + ")").join(", ") || "nenhuma");
console.log("habilidades por criatura (min/max):", Math.min(...grupos.flatMap((g) => g.criaturas.map((c) => c.habilidades.length))), Math.max(...grupos.flatMap((g) => g.criaturas.map((c) => c.habilidades.length))));
