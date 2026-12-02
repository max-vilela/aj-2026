/* Gera weebly/conteudo/seres.anais.html a partir do documento "AJ ★ Seres" (fontes/seres.txt), versão GABS
   (Lares, Ninfas e Faunos por níveis, sem árvore de habilidades). Uso:  node weebly/conteudo/gerar-seres.js */

const fs = require("fs");
const path = require("path");

const escapar = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const linhas = fs.readFileSync(path.join(__dirname, "fontes", "seres.txt"), "utf8")
  .replace(/^﻿/, "").replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean);

const NIVEL = /^NÍVEL (I{1,3}) — (.+)$/;
const CUSTO = /^(LIVRE|\$\d+|Merecimento)$/;
const nivelNome = (l) => { const m = l.match(NIVEL); return "Nível " + m[1] + " — " + m[2].charAt(0) + m[2].slice(1).toLowerCase(); };
const custoNome = (c) => (c === "LIVRE" ? "Livre" : c);

/* a introdução geral: os três primeiros parágrafos */
const introGeral = linhas.slice(0, 3);

/* o documento traz uma versão antiga e a versão GABS de cada ser; vale a GABS (a segunda ocorrência) */
const primeiraLares = linhas.findIndex((l) => /^Nas ruas de mármore/.test(l));
const iLaresGabs = linhas.findIndex((l, i) => i > primeiraLares && /^Nas ruas de mármore/.test(l));
const iNinfasGabs = linhas.findIndex((l) => /^Ao redor das muralhas/.test(l));
const iFaunosIni = linhas.map((l, i) => (CUSTO.test(l) ? i : -1)).filter((i) => i > iNinfasGabs).pop();

/* uma entrada: nome, custo opcional, descrição e níveis */
function lerEntradas(inicio, fim, ehNome) {
  const out = [];
  let atual = null;
  for (let i = inicio; i < fim; i++) {
    const l = linhas[i];
    if (ehNome(l, i)) { atual = { nome: l, custo: "", descricao: [], niveis: [] }; out.push(atual); continue; }
    if (!atual) continue;
    if (CUSTO.test(l) && !atual.descricao.length && !atual.niveis.length) { atual.custo = custoNome(l); continue; }
    if (NIVEL.test(l)) { atual.niveis.push({ titulo: nivelNome(l), texto: [] }); continue; }
    if (atual.niveis.length) atual.niveis[atual.niveis.length - 1].texto.push(l);
    else atual.descricao.push(l);
  }
  return out;
}

/* Lares: "★ LAR TRIBUNO" etc. */
const comoNome = (s) => s.replace(/^★\s*/, "").toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());
const lares = lerEntradas(iLaresGabs + 2, iNinfasGabs, (l) => /^★ LAR /.test(l));
lares.forEach((e) => { e.nome = comoNome(e.nome); });
/* preços que o documento não traz */
const PRECO_LAR = { "Lar Cônsul": "$15", "Lar Imperial": "$20" };
lares.forEach((e) => { if (!e.custo && PRECO_LAR[e.nome]) e.custo = PRECO_LAR[e.nome]; });
const introLares = linhas.slice(iLaresGabs, iLaresGabs + 2);
/* o fim dos Lares é a primeira introdução de Ninfas (versão antiga): corta no primeiro texto fora dos níveis */
for (const e of lares) {
  const ultimo = e.niveis[e.niveis.length - 1];
  if (e === lares[lares.length - 1] && ultimo.texto.length > 1) ultimo.texto = ultimo.texto.slice(0, 1);
}

/* Ninfas: nome seguido de LIVRE / $30 / Merecimento */
const nomesNinfas = ["Dríade", "Náiade", "Bacante", "NEBULAE", "Lâmpade"];
const iNinfasIni = iNinfasGabs + 2;
const fimNinfas = linhas.findIndex((l, i) => i > iNinfasIni && CUSTO.test(l) && !nomesNinfas.includes(linhas[i - 1]));
const ninfas = lerEntradas(iNinfasIni, fimNinfas, (l, i) => nomesNinfas.includes(l) && CUSTO.test(linhas[i + 1] || ""));
ninfas.forEach((e) => { if (e.nome === "NEBULAE") e.nome = "Nebulae"; });
/* ajuste pedido: Náiade é livre (o documento traz $30) */
ninfas.forEach((e) => { if (e.nome === "Náiade") e.custo = "Livre"; });
const introNinfas = linhas.slice(iNinfasGabs, iNinfasGabs + 2);

/* Faunos: LIVRE seguido da descrição e dos níveis */
const fauno = { custo: "Livre", descricao: [], niveis: [] };
for (let i = iFaunosIni + 1; i < linhas.length; i++) {
  const l = linhas[i];
  if (NIVEL.test(l)) fauno.niveis.push({ titulo: nivelNome(l), texto: [] });
  else if (fauno.niveis.length) fauno.niveis[fauno.niveis.length - 1].texto.push(l);
  else fauno.descricao.push(l);
}

const p = (t, ind) => ind + "<p>" + escapar(t) + "</p>";
const niveisHtml = (niveis, ind) => niveis.map((n) => ind + '<p class="item__grau">' + escapar(n.titulo) + "</p>\n" + n.texto.map((t) => p(t, ind)).join("\n")).join("\n");
const custoHtml = (c) => (c ? ' <span class="item__preco">' + escapar(c) + "</span>" : "");
/* quem já possui o ser (só o nome do personagem) */
const POSSUIDORES = { Nebulae: ["Aelia"] };
const possuidoresHtml = (nome) => (POSSUIDORES[nome] ? `
          <div class="possuidores">
            <h4 class="possuidores__titulo">Possuidores</h4>
            <ul class="possuidores__lista">
${POSSUIDORES[nome].map((n) => "              <li>" + escapar(n) + "</li>").join("\n")}
            </ul>
          </div>` : "");
const detalhes = (grupo, e) => `      <details class="faq__item" name="${grupo}">
        <summary>${escapar(e.nome)}${custoHtml(e.custo)}</summary>
        <div class="faq__resposta">
${e.descricao.map((t) => p(t, "          ")).join("\n")}
${niveisHtml(e.niveis, "          ")}${possuidoresHtml(e.nome)}
        </div>
      </details>`;
const secao = (id, titulo, subtitulo, intro, corpo) => `  <li class="ano" id="${id}">
    <h2 class="ano__titulo">${escapar(titulo)}</h2>
    <p class="ano__apelido">${escapar(subtitulo)}</p>
    <div class="ano__texto">
      <img class="ser__estandarte" src="/assets/estandartes/ser_${id}.webp" alt="Estandarte dos ${escapar(titulo)}" width="303" height="647" loading="lazy">
${intro.map((t) => p(t, "      ")).join("\n")}
${corpo}
    </div>
  </li>`;

const html = `<ol class="anais">
  <li class="ano" id="seres">
    <h2 class="ano__titulo">Seres</h2>
    <div class="ano__texto">
${introGeral.map((t) => p(t, "      ")).join("\n")}
      <nav class="indice" aria-label="Seres"><a href="#lares">Lares</a><a href="#ninfas">Ninfas</a><a href="#faunos">Faunos</a></nav>
    </div>
  </li>

${secao("lares", "Lares", lares.length + " patamares", introLares, '      <div class="faq">\n' + lares.map((e) => detalhes("lares", e)).join("\n") + "\n      </div>")}

${secao("ninfas", "Ninfas", ninfas.length + " linhagens", introNinfas, '      <div class="faq">\n' + ninfas.map((e) => detalhes("ninfas", e)).join("\n") + "\n      </div>")}

${secao("faunos", "Faunos", "Livre", fauno.descricao, niveisHtml(fauno.niveis, "      "))}
</ol>
`;
fs.writeFileSync(path.join(__dirname, "seres.anais.html"), html, "utf8");
console.log("lares:", lares.map((e) => e.nome + " " + e.niveis.length).join(", "));
console.log("ninfas:", ninfas.map((e) => e.nome + " [" + e.custo + "] " + e.descricao.length + "/" + e.niveis.length).join(", "));
console.log("faunos:", fauno.descricao.length, "parágrafos,", fauno.niveis.length, "níveis");
