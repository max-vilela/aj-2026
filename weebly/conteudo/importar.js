/* Converte o texto dos documentos do Google (weebly/conteudo/fontes/) no HTML das páginas Arsenal e Legados.
   Uso:  node weebly/conteudo/importar.js
   Para atualizar: baixe o documento em .txt, troque o arquivo em fontes/ e rode de novo. */

const fs = require("fs");
const path = require("path");

const AQUI = __dirname;
const escapar = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ehTitulo = (l) => l === l.toUpperCase() && /[A-ZÀ-Ú]/.test(l) && l.length < 75;
const MINUSCULAS = new Set(["do", "da", "de", "dos", "das", "e", "o", "a", "os", "as", "em", "no", "na", "um", "uma"]);
const comoNome = (s) => s.toLowerCase().split(" ")
  .map((w, i) => (i > 0 && MINUSCULAS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");

const linhasDe = (arquivo) => fs.readFileSync(path.join(AQUI, "fontes", arquivo), "utf8")
  .replace(/^﻿/, "").replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean);

const p = (t, ind = "    ") => ind + "<p>" + escapar(t) + "</p>";
const secao = (titulo, miolo) =>
  '  <section class="pagina__secao">\n    <h2 class="pagina__titulo">' + escapar(titulo) + "</h2>\n" +
  miolo.join("\n") + "\n  </section>";
const item = (nome, tag, corpo, classeTag) =>
  '    <div class="item">\n      <h3 class="item__nome">' + escapar(nome) +
  (tag ? ' <span class="item__preco' + (classeTag ? " " + classeTag : "") + '">' + escapar(tag) + "</span>" : "") + "</h3>\n" +
  corpo.map((t) => p(t, "      ")).join("\n") + "\n    </div>";

/* ---------- Arsenal ---------- */
function arsenal() {
  const linhas = linhasDe("arsenal.txt");
  const grupos = [];
  let g = null;
  for (const l of linhas) {
    if (ehTitulo(l)) { g = { titulo: comoNome(l), intro: [], itens: [] }; grupos.push(g); continue; }
    if (!g) continue;
    const m = l.match(/^([^:.]{2,60}):\s*(.+)$/);
    if (m) g.itens.push({ nome: m[1].trim(), texto: m[2].trim() });
    else g.intro.push(l);
  }
  return grupos.map((gr) => {
    const miolo = gr.intro.map((t) => p(t));
    const regras = gr.titulo === "Regras Gerais";
    miolo.push('    <dl class="arsenal' + (regras ? " arsenal--regras" : "") + '">');
    for (const it of gr.itens) {
      /* "Alcance: 5 quadrados." no fim vira uma etiqueta, para o olho achar rápido */
      const alc = it.texto.match(/^(.*?)\s*Alcance:\s*(.+?)\.?$/);
      const bruto = alc ? alc[1].trim() : it.texto;
      const texto = bruto.charAt(0).toUpperCase() + bruto.slice(1);
      miolo.push('      <div class="arma"><dt>' + escapar(it.nome) +
        (alc ? '<span class="arma__alcance">Alcance: ' + escapar(alc[2]) + "</span>" : "") + "</dt><dd>" + escapar(texto) + "</dd></div>");
    }
    miolo.push("    </dl>");
    return secao(gr.titulo, miolo);
  }).join("\n\n") + "\n";
}

/* ---------- Legados ---------- */
const MARCAS = /^(Relíquia|Dom Familiar|Maldição)$/;

function legados() {
  const linhas = linhasDe("legados.txt");
  const intro = [];
  let i = 0;
  while (i < linhas.length && !ehTitulo(linhas[i])) intro.push(linhas[i++]);

  const tipos = [];
  while (i < linhas.length && /^LEGADO /.test(linhas[i])) {
    const t = { nome: linhas[i++], corpo: [] };
    while (i < linhas.length && !ehTitulo(linhas[i])) t.corpo.push(linhas[i++]);
    tipos.push(t);
  }

  const gentes = [];
  while (i < linhas.length) {
    if (!/^GENS /.test(linhas[i])) { i++; continue; }
    const g = { nome: linhas[i++], de: "", deus: "", corpo: [], dons: [] };
    for (let k = 0; k < 2 && i < linhas.length; k++) {
      if (/^DESCENDENTES DE |^Descendentes de /.test(linhas[i])) g.de = linhas[i++];
      else if (/^LEGADOS DE |^Legados de /.test(linhas[i])) g.deus = linhas[i++];
    }
    while (i < linhas.length && !/^GENS /.test(linhas[i])) {
      const l = linhas[i];
      if (MARCAS.test(l)) {
        const dom = { nome: g.corpo.pop() || "", tipo: l, corpo: [] };
        i++;
        while (i < linhas.length && !/^GENS /.test(linhas[i]) && !MARCAS.test(linhas[i])) {
          if (linhas[i].length < 60 && i + 1 < linhas.length && MARCAS.test(linhas[i + 1])) break;
          dom.corpo.push(linhas[i++]);
        }
        g.dons.push(dom);
        continue;
      }
      g.corpo.push(linhas[i++]);
    }
    gentes.push(g);
  }

  const blocos = [secao("Legados", intro.map((t) => p(t)))];
  blocos.push(secao("Tipos de legado", tipos.map((t) => item(comoNome(t.nome), "", t.corpo))));

  /* cada gens é uma sanfona: um clique abre e os outros se fecham */
  const sanfonas = gentes.map((g, n) => {
    const linha = [g.de, g.deus].filter(Boolean).map(comoNome).join(" · ");
    const miolo = g.corpo.map((t) => p(t, "        "));
    for (const d of g.dons) {
      miolo.push(item(d.nome, d.tipo, d.corpo, d.tipo === "Maldição" ? "item__preco--maldicao" : "").replace(/^/gm, "    "));
    }
    return '    <details class="gens" name="gens" id="gens-' + (n + 1) + '">\n' +
      '      <summary><span class="gens__nome">' + escapar(comoNome(g.nome)) + '</span><span class="gens__linha">' + escapar(linha) + "</span></summary>\n" +
      '      <div class="gens__corpo">\n' + miolo.join("\n") + "\n      </div>\n    </details>";
  });
  blocos.push(secao("Gens patrícias", [
    '    <p class="pagina__linhagem">As treze famílias de Nova Roma</p>',
    ...sanfonas,
  ]));
  return { html: blocos.join("\n\n") + "\n", gentes };
}

fs.writeFileSync(path.join(AQUI, "arsenal.html"), arsenal(), "utf8");
const l = legados();
fs.writeFileSync(path.join(AQUI, "legados.html"), l.html, "utf8");
for (const f of ["arsenal.html", "legados.html"]) {
  const t = fs.readFileSync(path.join(AQUI, f), "utf8");
  console.log(f + ": " + t.length + " caracteres, " + (t.match(/<section/g) || []).length + " seções, " +
    (t.match(/class="arma"/g) || []).length + " armas, " + (t.match(/<details/g) || []).length + " gens, " +
    (t.match(/class="item"/g) || []).length + " itens");
}
console.log("gens: " + l.gentes.map((g) => g.nome.replace("GENS ", "") + "(" + g.dons.length + ")").join(", "));
