/* Efeitos do Guia do Legionário: tudo aqui é decorativo; sem este arquivo o guia funciona igual.
   Carregado depois de atlas.js. Respeita prefers-reduced-motion. */
(function () {
  "use strict";
  var reduzir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var mapa = document.getElementById("camp-atlas");
  var atlas = document.getElementById("atlas");
  var leitor = document.getElementById("reader");
  var papel = leitor && leitor.querySelector(".reader-scroll");
  var regioes = mapa ? Array.prototype.slice.call(mapa.querySelectorAll(".region")) : [];

  function svg(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  /* o pop-up cresce a partir do ponto clicado (transform-origin aproximado em % da janela) */
  function lembrarOrigem(e) {
    if (!leitor || !e || e.clientX == null) return;
    var x = Math.max(10, Math.min(90, (e.clientX / window.innerWidth) * 100));
    var y = Math.max(10, Math.min(90, (e.clientY / window.innerHeight) * 100));
    leitor.style.setProperty("--ox", x + "%");
    leitor.style.setProperty("--oy", y + "%");
  }
  regioes.forEach(function (r) { r.addEventListener("pointerdown", lembrarOrigem, true); });
  var abrir = document.getElementById("open-guide");
  if (abrir) abrir.addEventListener("pointerdown", lembrarOrigem, true);

  if (reduzir) return;

  /* as regiões piscam uma vez ao carregar, em sequência */
  if (mapa && regioes.length) {
    regioes.forEach(function (r, i) { r.style.setProperty("--i", i); });
    mapa.classList.add("dica");
    setTimeout(function () { mapa.classList.remove("dica"); }, 700 + regioes.length * 110 + 1100);
  }

  /* reflexos que correm sobre a água do lago e do mar (SMIL, sem custo de layout) */
  if (mapa) {
    var defs = mapa.querySelector("defs");
    var agua = mapa.querySelectorAll('path[fill="url(#ajm-water)"], path[fill="url(#ajm-sea)"]');
    if (defs && agua.length) {
      var padrao = svg("pattern", { id: "ajm-brilho", width: 72, height: 28, patternUnits: "userSpaceOnUse", patternTransform: "rotate(-6)" });
      ["M6 7q6-5 12 0t12 0", "M40 20q5-4 10 0t10 0", "M22 14q4-3 8 0t8 0"].forEach(function (d, i) {
        padrao.appendChild(svg("path", { d: d, fill: "none", stroke: "#ffffff", "stroke-width": 1.3, "stroke-linecap": "round", "stroke-opacity": i === 2 ? 0.5 : 0.75 }));
      });
      padrao.appendChild(svg("animateTransform", { attributeName: "patternTransform", type: "translate", from: "0 0", to: "72 0", dur: "11s", repeatCount: "indefinite", additive: "sum" }));
      defs.appendChild(padrao);
      Array.prototype.forEach.call(agua, function (p) {
        var brilho = svg("path", { d: p.getAttribute("d"), fill: "url(#ajm-brilho)", opacity: 0.38, "pointer-events": "none" });
        p.parentNode.insertBefore(brilho, p.nextSibling);
      });
    }
  }

  /* sombras de nuvens atravessando o mapa */
  if (atlas) {
    var nuvens = document.createElement("div");
    nuvens.className = "map-nuvens";
    nuvens.setAttribute("aria-hidden", "true");
    nuvens.innerHTML = "<i></i><i></i><i></i>";
    var vp = document.getElementById("viewport");
    atlas.insertBefore(nuvens, vp ? vp.nextSibling : atlas.firstChild);
  }

  /* as entradas do guia surgem ao entrar na tela (uma vez cada); sem IntersectionObserver, ficam normais */
  if (leitor && papel && "IntersectionObserver" in window) {
    var visto = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) {
        if (!it.isIntersecting) return;
        it.target.classList.add("revelado");
        visto.unobserve(it.target);
      });
    }, { root: papel, threshold: 0.06, rootMargin: "0px 0px -4% 0px" });
    var preparar = function () {
      Array.prototype.forEach.call(papel.querySelectorAll(".diary-entry:not(.revelar)"), function (el) {
        el.classList.add("revelar");
        visto.observe(el);
      });
    };
    new MutationObserver(function () { if (leitor.open) preparar(); }).observe(leitor, { attributes: true, attributeFilter: ["open"] });
  }
})();
