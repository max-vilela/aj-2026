(function () {
  function marcarPaginaAtual() {
    var atual = window.location.pathname;
    var links = document.querySelectorAll(".menu a, .gaveta__lista a");
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute("href") === atual) links[i].setAttribute("aria-current", "page");
    }
  }

  function abasMercado() {
    var lista = document.querySelector(".anais");
    var topo = document.getElementById("mercado-topo");
    if (!lista || !topo) return;
    var secoes = Array.prototype.filter.call(lista.children, function (li) {
      return li !== topo;
    });
    var links = topo.querySelectorAll('.indice a[href^="#"]');
    function mostrar(id, rolar) {
      var alvo = document.getElementById(id);
      if (!alvo || secoes.indexOf(alvo) < 0) alvo = secoes[0];
      secoes.forEach(function (li) {
        li.classList.toggle("ano--ativo", li === alvo);
      });
      Array.prototype.forEach.call(links, function (a) {
        a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + alvo.id));
      });
      if (rolar) topo.scrollIntoView({ block: "start" });
    }
    lista.classList.add("anais--abas");
    mostrar(location.hash.slice(1), false);
    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var id = a.getAttribute("href").slice(1);
        history.replaceState(null, "", "#" + id);
        mostrar(id, true);
      });
    });
    window.addEventListener("hashchange", function () {
      mostrar(location.hash.slice(1), false);
    });
  }

  function iniciar() {
    marcarPaginaAtual();
    abasMercado();

    var panteao = document.getElementById("panteao");
    var gaveta = document.getElementById("gaveta");
    var medalhao = document.querySelector(".gaveta__botao");
    var voltar = document.getElementById("voltar-topo");

    function atualizar() {
      var rolou = window.pageYOffset >= 400;
      if (voltar) voltar.classList.toggle("oculto", !rolou);
      if (medalhao) medalhao.classList.toggle("oculto", !rolou && !(gaveta && gaveta.checked));
    }
    window.addEventListener("scroll", atualizar, { passive: true });
    if (gaveta) gaveta.addEventListener("change", atualizar);
    atualizar();

    var irPanteao = document.querySelector(".gaveta__panteao");
    if (irPanteao) {
      irPanteao.addEventListener("click", function () {
        if (gaveta) {
          gaveta.checked = false;
          atualizar();
        }
      });

      irPanteao.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        if (panteao) panteao.checked = true;
        if (gaveta) {
          gaveta.checked = false;
          atualizar();
        }
      });
    }

    var avisoTimer;
    function esconderEmBreve() {
      var aviso = document.getElementById("em-breve");
      if (aviso) aviso.classList.remove("em-breve--ativo");
      clearTimeout(avisoTimer);
    }
    document.addEventListener("click", function (e) {
      var alvo = e.target.closest ? e.target.closest("[data-em-breve], #em-breve") : null;
      if (!alvo) return;
      e.preventDefault();
      if (alvo.id === "em-breve") {
        esconderEmBreve();
        return;
      }
      var aviso = document.getElementById("em-breve");
      if (!aviso) {
        aviso = document.createElement("div");
        aviso.id = "em-breve";
        aviso.className = "em-breve";
        aviso.setAttribute("role", "status");
        aviso.innerHTML = "<span>Em breve</span>";
        document.body.appendChild(aviso);
      }
      aviso.classList.remove("em-breve--ativo");
      void aviso.offsetWidth;
      aviso.classList.add("em-breve--ativo");
      clearTimeout(avisoTimer);
      avisoTimer = setTimeout(esconderEmBreve, 2400);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") esconderEmBreve();
      if (e.key !== "Escape") return;
      if (panteao && panteao.checked) panteao.checked = false;
      if (gaveta && gaveta.checked) {
        gaveta.checked = false;
        atualizar();
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
