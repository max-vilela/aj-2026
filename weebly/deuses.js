(function () {
  "use strict";

  /* muda a cada atualização dos JSON, para o navegador não ficar com a cópia antiga em cache */
  var VERSAO_DADOS = "20261204d";

  function criar(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }

  /* "Nome [animal]" vira o nome e, abaixo, o animal em subtítulo */
  function nomeEmDuasLinhas(el, nome, grau) {
    var m = String(nome).match(/^(.*?)\s*\[(.+?)\]\s*$/);
    el.appendChild(document.createTextNode((m ? m[1] : nome) + (grau ? " " + grau : "")));
    if (m) el.appendChild(criar("span", "nome__sub", m[2].toLowerCase()));
    return el;
  }

  function paragrafos(pai, texto, classe) {
    String(texto || "")
      .split(/\n\n+/)
      .forEach(function (p) {
        pai.appendChild(criar("p", classe, p));
      });
  }

  function guardar(chave, valor) {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch (e) {}
  }
  function ler(chave) {
    try {
      return JSON.parse(localStorage.getItem(chave));
    } catch (e) {
      return null;
    }
  }

  function montar(raiz, d, todosExtras) {
    var baseIcones = (raiz.getAttribute("data-fonte") || "").replace(/[^/]*$/, "") + "icones/";
    var CHAVE = "aj-deus-" + d.id;
    var salvo = ler(CHAVE) || {};
    var ultimo = d.servicos.length - 1;
    var estado = {
      nivel: typeof salvo.nivel === "number" ? Math.min(salvo.nivel, ultimo) : ultimo,
      marcadas: new Set(salvo.marcadas || []),
      animal: salvo.animal || "",
      selecionada: null,
      vista: "passivas",
    };
    var nos = {};

    raiz.textContent = "";
    raiz.classList.add("deus--pronto");

    var cabeca = criar("header", "deus__cabeca");
    if (d.estandarte) {
      var img = criar("img", "deus__estandarte");
      img.alt = "Estandarte de " + d.nome;
      img.src = d.estandarte;
      cabeca.appendChild(img);
    }
    var ident = criar("div", "deus__ident");
    ident.appendChild(criar("h2", "deus__nome", d.nome));
    if (d.titulo) ident.appendChild(criar("p", "deus__titulo", d.titulo));
    if (d.acesso) ident.appendChild(criar("p", "deus__acesso", d.acesso));
    if (d.dominios && d.dominios.length) {
      var dom = criar("ul", "deus__dominios");
      d.dominios.forEach(function (x) {
        dom.appendChild(criar("li", null, x));
      });
      ident.appendChild(dom);
    }
    cabeca.appendChild(ident);
    raiz.appendChild(cabeca);

    if (d.imagem) {
      var quadro = criar("figure", "quadro quadro--deus");
      quadro.style.setProperty("--ilustracao", 'url("' + d.imagem + '")');
      raiz.appendChild(quadro);
    }

    var texto = criar("div", "deus__texto");
    (d.introducao || []).forEach(function (p) {
      texto.appendChild(criar("p", null, p));
    });
    raiz.appendChild(texto);

    if (d.destaque) {
      var dest = criar("aside", "deus__destaque");
      dest.appendChild(criar("h3", null, d.destaque.titulo));
      paragrafos(dest, d.destaque.texto);
      raiz.appendChild(dest);
    }

    /* quem já possui este deus (só o nome do personagem), centralizado abaixo do texto */
    if (d.possuidores && d.possuidores.length) {
      var poss = criar("div", "possuidores");
      poss.appendChild(criar("h3", "possuidores__titulo", "Possuidores"));
      var lista = criar("ul", "possuidores__lista");
      d.possuidores.forEach(function (n) {
        lista.appendChild(criar("li", null, n));
      });
      poss.appendChild(lista);
      raiz.appendChild(poss);
    }

    var arvore = criar("section", "arvore");
    arvore.setAttribute("aria-label", "Árvore de habilidades de " + d.nome);
    if (d.aviso) {
      var aviso = criar("aside", "deus__destaque deus__aviso");
      aviso.appendChild(criar("h3", null, d.aviso.titulo));
      paragrafos(aviso, d.aviso.texto);
      arvore.appendChild(aviso);
    }
    var controle = criar("div", "arvore__controle");
    controle.appendChild(criar("span", "arvore__rotulo", d.rotulo || "Anos de serviço"));
    var grupo = criar("div", "arvore__niveis");
    grupo.setAttribute("role", "radiogroup");
    grupo.setAttribute("aria-label", d.rotulo || "Anos de serviço");
    var curtos = d.curtos || ["Probatio", "1º", "2º", "3º", "4º", "5º"];
    d.servicos.forEach(function (nome, i) {
      var b = criar("button", "arvore__nivel", curtos[i] || nome);
      b.type = "button";
      b.setAttribute("role", "radio");
      b.title = nome;
      b.addEventListener("click", function () {
        estado.nivel = i;
        atualizar();
        var linha = linhas[i];
        if (linha) linha.scrollIntoView({ block: "center", behavior: "smooth" });
      });
      grupo.appendChild(b);
    });
    controle.appendChild(grupo);
    arvore.appendChild(controle);

    /* deuses com companheiro animal (Ferônia): o Guardião Feérico define a trilha, as dos outros animais ficam fechadas */
    var etiquetaAnimal = function (nome) {
      var m = String(nome).match(/\[(.+?)\]/);
      return m ? m[1].toLowerCase() : "";
    };
    var animais = [];
    ["passivas", "ativas"].forEach(function (m) {
      d[m].forEach(function (tier) {
        tier.forEach(function (h) {
          var a = etiquetaAnimal(h.nome);
          if (a && animais.indexOf(a) < 0) animais.push(a);
        });
      });
    });
    if (animais.indexOf(estado.animal) < 0) estado.animal = "";
    var botoesAnimal = [];
    if (animais.length) {
      var ctlAnimal = criar("div", "arvore__controle arvore__controle--animal");
      ctlAnimal.appendChild(criar("span", "arvore__rotulo", "Guardião Feérico"));
      var grupoAnimal = criar("div", "arvore__niveis");
      grupoAnimal.setAttribute("role", "group");
      animais.forEach(function (a) {
        var b = criar("button", "arvore__nivel", a.charAt(0).toUpperCase() + a.slice(1));
        b.type = "button";
        b.dataset.animal = a;
        b.addEventListener("click", function () {
          estado.animal = estado.animal === a ? "" : a;
          atualizar();
        });
        botoesAnimal.push(b);
        grupoAnimal.appendChild(b);
      });
      ctlAnimal.appendChild(grupoAnimal);
      arvore.appendChild(ctlAnimal);
    }

    var abas = criar("div", "arvore__abas");
    ["passivas", "ativas"].forEach(function (v) {
      var b = criar("button", "arvore__aba", v === "passivas" ? "Passivas" : "Ativas");
      b.type = "button";
      b.dataset.vista = v;
      b.addEventListener("click", function () {
        estado.vista = v;
        atualizar();
      });
      abas.appendChild(b);
    });
    arvore.appendChild(abas);

    var grade = criar("div", "arvore__grade");
    var linhas = [];
    var topo = [
      criar("h4", "arvore__coluna arvore__coluna--passivas", "Habilidades passivas"),
      criar("span", "arvore__vazio"),
      criar("h4", "arvore__coluna arvore__coluna--ativas", "Habilidades ativas"),
    ];
    var porAnimal = function (tier) {
      return tier.some(function (h) {
        return h.alternativa || /\[.+\]/.test(h.nome);
      });
    };
    var comPar = d.passivas.some(function (tier) {
      return tier.length > 1 && !porAnimal(tier);
    });
    if (comPar)
      topo[0].appendChild(
        criar(
          "span",
          "arvore__nota",
          d.notaPassivas ||
            (d.passivas.some(porAnimal)
              ? "as do serviço são obtidas, exceto as de animal"
              : "todas as passivas do serviço são obtidas"),
        ),
      );
    if (d.notaAtivas !== "")
      topo[2].appendChild(criar("span", "arvore__nota", d.notaAtivas || "1 por serviço, de qualquer trilha"));
    topo.forEach(function (e) {
      grade.appendChild(e);
    });

    d.servicos.forEach(function (serv, t) {
      var cp = criar("div", "arvore__celula arvore__celula--passivas");
      var rot = criar("div", "arvore__servico");
      var texto = criar("span", null, serv);
      rot.appendChild(texto);
      var ca = criar("div", "arvore__celula arvore__celula--ativas");
      /* no celular o nome do serviço vira o título de cada grupo (ver mobile.css) */
      cp.setAttribute("data-servico", serv);
      ca.setAttribute("data-servico", serv);
      [
        ["passivas", cp],
        ["ativas", ca],
      ].forEach(function (par) {
        var lista = d[par[0]][t] || [];
        if (!lista.length) par[1].classList.add("arvore__celula--vazia");
        lista.forEach(function (h) {
          var b = criar("button", "no");
          b.type = "button";
          b.dataset.id = h.id;
          if (h.icone) {
            var moldura = criar("span", "no__icone");
            var fig = new Image();
            fig.src = baseIcones + h.icone;
            fig.alt = "";
            fig.loading = "lazy";
            moldura.appendChild(fig);
            b.appendChild(moldura);
          }
          b.appendChild(nomeEmDuasLinhas(criar("span", "no__nome"), h.nome));
          if (h.grau) b.appendChild(criar("span", "no__grau", h.grau));
          b.appendChild(criar("span", "no__marca", "★"));
          b.addEventListener("click", function () {
            selecionar(h.id);
          });
          par[1].appendChild(b);
          nos[h.id] = { dado: h, botao: b, tipo: par[0], servico: t };
        });
      });
      grade.appendChild(cp);
      grade.appendChild(rot);
      grade.appendChild(ca);
      linhas[t] = rot;
    });

    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "arvore__ligacoes");
    svg.setAttribute("aria-hidden", "true");
    grade.insertBefore(svg, grade.firstChild);
    arvore.appendChild(grade);

    /* habilidades extras: compradas no Mercado; ligadas ao deus, mas fora da árvore por serviço */
    var extras = (todosExtras || []).filter(function (e) {
      return (e.deuses || []).indexOf(d.id) >= 0;
    });
    if (extras.length) {
      var blocoExtras = criar("div", "arvore__extras");
      var tituloExtras = criar("h4", "arvore__extras-titulo", "Habilidades extras");
      tituloExtras.appendChild(criar("span", "arvore__nota", "compradas no Mercado"));
      blocoExtras.appendChild(tituloExtras);
      var celulaExtras = criar("div", "arvore__celula arvore__celula--extras");
      extras.forEach(function (h) {
        var b = criar("button", "no no--extra");
        b.type = "button";
        b.dataset.id = h.id;
        if (h.icone) {
          var moldura = criar("span", "no__icone");
          var fig = new Image();
          fig.src = baseIcones + h.icone;
          fig.alt = "";
          fig.loading = "lazy";
          moldura.appendChild(fig);
          b.appendChild(moldura);
        }
        b.appendChild(criar("span", "no__nome", h.nome));
        b.appendChild(criar("span", "no__grau", h.preco));
        b.addEventListener("click", function () {
          selecionar(h.id);
        });
        celulaExtras.appendChild(b);
        nos[h.id] = { dado: h, botao: b, tipo: "extras", servico: -1 };
      });
      blocoExtras.appendChild(celulaExtras);
      arvore.appendChild(blocoExtras);
    }

    var detalhe = criar("div", "arvore__detalhe");
    detalhe.setAttribute("aria-live", "polite");

    var SUAVE = "cubic-bezier(0.165, 0.84, 0.44, 1)";
    var ANIMA =
      !!detalhe.animate &&
      !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var origem = null;
    var animFundo = null;
    var animCaixa = null;

    function pararAnimacoes() {
      if (animFundo) animFundo.cancel();
      if (animCaixa) animCaixa.cancel();
      animFundo = animCaixa = null;
    }

    function sobreOrigem() {
      if (!origem) return null;
      var a = origem.getBoundingClientRect();
      var b = detalhe.getBoundingClientRect();
      if (!a.width || !b.width) return null;
      return (
        "translate(" +
        (a.left + a.width / 2 - (b.left + b.width / 2)) +
        "px, " +
        (a.top + a.height / 2 - (b.top + b.height / 2)) +
        "px) scale(" +
        Math.max(a.width / b.width, 0.08) +
        ")"
      );
    }

    function abrirAnimado() {
      if (!ANIMA) return;
      pararAnimacoes();
      var de = sobreOrigem();
      if (!de) return;
      animFundo = janela.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: SUAVE });
      animCaixa = detalhe.animate(
        [
          { transform: de, opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 280, easing: SUAVE },
      );
    }

    var janela = criar("div", "arvore__janela");
    janela.hidden = true;
    detalhe.setAttribute("role", "dialog");
    janela.appendChild(detalhe);
    arvore.appendChild(janela);
    function fechar() {
      var acabar = function () {
        estado.selecionada = null;
        origem = null;
        atualizar();
      };
      var para = ANIMA && !janela.hidden ? sobreOrigem() : null;
      if (!para) return acabar();
      pararAnimacoes();

      animFundo = janela.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 220,
        easing: SUAVE,
        fill: "forwards",
      });
      animCaixa = detalhe.animate(
        [
          { transform: "none", opacity: 1 },
          { transform: para, opacity: 0 },
        ],
        { duration: 220, easing: SUAVE, fill: "forwards" },
      );
      animFundo.onfinish = acabar;
    }
    janela.addEventListener("click", function (e) {
      if (e.target === janela) fechar();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !janela.hidden) fechar();
    });

    raiz.appendChild(arvore);

    function pais(tipo, t, h, i) {
      if (t === 0) return [];
      var anteriores = d[tipo][t - 1] || [];
      if (!anteriores.length) {
        for (var k = t - 2; k >= 0; k--)
          if ((d[tipo][k] || []).length) {
            anteriores = d[tipo][k];
            break;
          }
      }
      var mesmo = anteriores.filter(function (x) {
        return x.nome === h.nome;
      });
      if (mesmo.length) return mesmo;
      if (tipo === "ativas" && anteriores.length === (d[tipo][t] || []).length) return [anteriores[i]];
      return anteriores;
    }

    function linhaSvg(d2, classe) {
      var l = document.createElementNS("http://www.w3.org/2000/svg", "path");
      l.setAttribute("d", d2);
      l.setAttribute("class", classe);
      return l;
    }

    /* o que está "aceso": a rota de cada ativa marcada, da raiz até ela (arestas "pai>filho" e nós) */
    function calcularAcesos() {
      var arestas = {};
      var noscaminho = {};
      var etiqueta = function (nome) {
        var m = String(nome).match(/\[(.+?)\]/);
        return m ? m[1].toLowerCase() : "";
      };
      /* quem escolheu um animal (ex.: Ferônia) segue só a trilha dele */
      function subir(id, animal) {
        var n = nos[id];
        if (!n || noscaminho[id]) return;
        noscaminho[id] = true;
        var meu = etiqueta(n.dado.nome) || animal;
        var ps = pais("ativas", n.servico, n.dado, (d.ativas[n.servico] || []).indexOf(n.dado));
        var marcados = ps.filter(function (p) {
          return estado.marcadas.has(p.id);
        });
        var doAnimal = meu
          ? ps.filter(function (p) {
              return etiqueta(p.nome) === meu;
            })
          : [];
        (marcados.length ? marcados : doAnimal.length ? doAnimal : ps).forEach(function (p) {
          arestas[p.id + ">" + id] = true;
          subir(p.id, meu);
        });
      }
      estado.marcadas.forEach(function (id) {
        if (nos[id] && nos[id].tipo === "ativas") subir(id, "");
      });
      return { arestas: arestas, nos: noscaminho };
    }

    var jaAcesas = null; /* arestas já acesas no desenho anterior: só as novas animam */

    function desenhar() {
      var acesos = calcularAcesos();
      var caixa = grade.getBoundingClientRect();
      svg.setAttribute("width", caixa.width);
      svg.setAttribute("height", caixa.height);
      svg.setAttribute("viewBox", "0 0 " + caixa.width + " " + caixa.height);
      svg.textContent = "";

      var molduras = {};

      /* ponto de saída (embaixo) e de chegada (em cima) de uma habilidade: o centro da moldura, se ela estiver numa */
      function saida(id, a) {
        var m = molduras[id];
        return m ? { x: m.x, y: m.base } : { x: a.left + a.width / 2 - caixa.left, y: a.bottom - caixa.top };
      }
      function chegada(id, f) {
        var m = molduras[id];
        return m ? { x: m.x, y: m.topo } : { x: f.left + f.width / 2 - caixa.left, y: f.top - caixa.top };
      }

      var feitos = {};
      var novas = [];
      ["passivas", "ativas"].forEach(function (tipo) {
        d[tipo].forEach(function (tier, t) {
          var apagada = t > estado.nivel ? " arvore__linha--apagada" : "";
          tier.forEach(function (h, i) {
            var filho = nos[h.id].botao;
            if (!filho.offsetParent) return;
            var f = filho.getBoundingClientRect();
            var rota = tipo === "ativas" ? " arvore__linha--rota arvore__linha--pontos" : "";
            pais(tipo, t, h, i).forEach(function (p) {
              var pai = nos[p.id].botao;
              if (!pai.offsetParent) return;
              var a = saida(p.id, pai.getBoundingClientRect());
              var b = chegada(h.id, f);
              var caminho =
                Math.abs(a.x - b.x) < 2
                  ? "M" + a.x + " " + a.y + " V" + b.y
                  : "M" + a.x + " " + a.y + " V" + (a.y + b.y) / 2 + " H" + b.x + " V" + b.y;
              if (feitos[caminho]) return; /* os dois lados de uma moldura compartilham a mesma linha */
              feitos[caminho] = true;
              svg.appendChild(linhaSvg(caminho, "arvore__linha" + rota + apagada));
              var chave = p.id + ">" + h.id;
              if (tipo === "ativas" && acesos.arestas[chave])
                novas.push({ caminho: caminho, chave: chave, t: t });
            });
          });
        });
      });

      /* a rota marcada acende de cima para baixo; ao recarregar a página (ou redimensionar) já nasce acesa */
      var menor = Math.min.apply(
        null,
        novas
          .map(function (x) {
            return x.t;
          })
          .concat([99]),
      );
      var agora = {};
      novas.forEach(function (x) {
        agora[x.chave] = true;
        var l = linhaSvg(x.caminho, "arvore__linha arvore__linha--acesa");
        svg.appendChild(l);
        if (ANIMA && jaAcesas && !jaAcesas[x.chave] && l.getTotalLength) {
          var comp = l.getTotalLength();
          l.animate(
            [
              { strokeDasharray: comp, strokeDashoffset: comp },
              { strokeDasharray: comp, strokeDashoffset: 0 },
            ],
            {
              duration: 420,
              delay: (x.t - menor) * 380,
              easing: SUAVE,
              fill: "backwards",
            },
          );
        }
      });
      jaAcesas = agora;
    }

    function selecionar(id) {
      var alvo = nos[id] && nos[id].botao;
      origem = (alvo && alvo.querySelector(".no__icone")) || alvo;
      estado.selecionada = id;
      atualizar();
    }

    function desenharDetalhe() {
      detalhe.textContent = "";
      var n = nos[estado.selecionada];
      var estavaFechada = janela.hidden;
      janela.hidden = !n;
      if (!n) return;
      detalhe.className = "arvore__detalhe";
      var x = criar("button", "detalhe__fechar", "×");
      x.type = "button";
      x.setAttribute("aria-label", "Fechar");
      x.addEventListener("click", fechar);
      detalhe.appendChild(x);
      var h = n.dado;
      var extra = n.tipo === "extras";
      var liberada = extra || n.servico <= estado.nivel;
      var cab = criar("div", "detalhe__cabeca");
      if (h.icone) {
        var mold = criar("span", "detalhe__icone");
        var fi = new Image();
        fi.src = baseIcones + h.icone;
        fi.alt = "";
        mold.appendChild(fi);
        cab.appendChild(mold);
      }
      cab.appendChild(nomeEmDuasLinhas(criar("h4", "detalhe__nome"), h.nome, h.grau));
      var chips = criar("div", "detalhe__chips");
      if (extra) {
        chips.appendChild(criar("span", "chip chip--extra", "Extra"));
        chips.appendChild(criar("span", "chip", h.preco));
      } else {
        chips.appendChild(criar("span", "chip chip--" + n.tipo, n.tipo === "passivas" ? "Passiva" : "Ativa"));
        chips.appendChild(criar("span", "chip", d.servicos[n.servico]));
      }
      if (h.reposicao) chips.appendChild(criar("span", "chip chip--tempo", "Reposição: " + h.reposicao));
      cab.appendChild(chips);
      detalhe.appendChild(cab);
      var corpo = criar("div", "detalhe__texto");
      if (extra && h.requer) {
        var req = criar("p", null, "");
        req.appendChild(criar("strong", null, "Requer: "));
        req.appendChild(document.createTextNode(h.requer + "."));
        corpo.appendChild(req);
      }
      paragrafos(corpo, h.texto);
      detalhe.appendChild(corpo);
      if (extra && h.possuidores && h.possuidores.length) {
        var possExtra = criar("div", "possuidores");
        possExtra.appendChild(criar("h4", "possuidores__titulo", "Possuidores"));
        var listaExtra = criar("ul", "possuidores__lista");
        h.possuidores.forEach(function (nome) {
          listaExtra.appendChild(criar("li", null, nome));
        });
        possExtra.appendChild(listaExtra);
        detalhe.appendChild(possExtra);
      }
      var rodape = criar("div", "detalhe__rodape");
      if (n.tipo === "ativas") {
        var marcada = estado.marcadas.has(h.id);
        var b = criar(
          "button",
          "botao" + (marcada ? " botao--ativo" : ""),
          marcada ? "★ Marcada na sua árvore" : "☆ Marcar na minha árvore",
        );
        b.type = "button";
        b.setAttribute("aria-pressed", marcada ? "true" : "false");
        if (!liberada) {
          b.disabled = true;
          b.title = "Disponível a partir de: " + d.servicos[n.servico];
        }
        b.addEventListener("click", function () {
          if (estado.marcadas.has(h.id)) estado.marcadas["delete"](h.id);
          else {
            /* só se adquire 1 ativa por serviço: marcar outra troca a anterior */
            (d.ativas[n.servico] || []).forEach(function (o) {
              estado.marcadas["delete"](o.id);
            });
            estado.marcadas.add(h.id);
          }
          atualizar();
        });
        rodape.appendChild(b);
        if (liberada && (d.ativas[n.servico] || []).length > 1)
          rodape.appendChild(
            criar("span", "detalhe__aviso", "Só 1 ativa por serviço: marcar esta troca a outra."),
          );
        if (!liberada)
          rodape.appendChild(criar("span", "detalhe__aviso", "Libera em: " + d.servicos[n.servico]));
      } else if (extra) {
        rodape.appendChild(
          criar("span", "detalhe__aviso", "Exclusiva de " + h.exclusivo + ". Comprada no Mercado."),
        );
        var verMercado = criar("a", "botao", "Ver no Mercado");
        verMercado.href = "/mercado.html#habilidades-extras";
        rodape.appendChild(verMercado);
      } else {
        rodape.appendChild(
          criar(
            "span",
            "detalhe__aviso",
            (liberada ? "Já liberada com esses anos de serviço." : "Libera em: " + d.servicos[n.servico]) +
              (irmasObtidas(h, n) ? " Obtida junto com " + irmasObtidas(h, n) + "." : ""),
          ),
        );
      }
      detalhe.appendChild(rodape);
      if (estavaFechada) abrirAnimado();
    }

    /* duas ou mais passivas no mesmo serviço (fora as trilhas alternativas e as de animal) são todas obtidas */
    function irmasObtidas(h, n) {
      var tier = d.passivas[n.servico] || [];
      if (
        tier.length < 2 ||
        tier.some(function (x) {
          return x.alternativa || /\[.+\]/.test(x.nome);
        })
      )
        return "";
      return tier
        .filter(function (x) {
          return x !== h;
        })
        .map(function (x) {
          return x.nome;
        })
        .join(" e ");
    }

    function atualizar() {
      grade.dataset.vista = estado.vista;
      Array.prototype.forEach.call(grupo.children, function (b, i) {
        b.setAttribute("aria-checked", i === estado.nivel ? "true" : "false");
        b.classList.toggle("arvore__nivel--ativo", i === estado.nivel);
        if (linhas[i]) linhas[i].classList.toggle("arvore__servico--atual", i === estado.nivel);
      });
      Array.prototype.forEach.call(abas.children, function (b) {
        b.classList.toggle("arvore__aba--ativa", b.dataset.vista === estado.vista);
        b.setAttribute("aria-pressed", b.dataset.vista === estado.vista ? "true" : "false");
      });
      botoesAnimal.forEach(function (b) {
        b.classList.toggle("arvore__nivel--ativo", b.dataset.animal === estado.animal);
        b.setAttribute("aria-pressed", b.dataset.animal === estado.animal ? "true" : "false");
      });
      Object.keys(nos).forEach(function (id) {
        var tag = etiquetaAnimal(nos[id].dado.nome);
        var fechado = !!(estado.animal && tag && tag !== estado.animal);
        nos[id].botao.classList.toggle("no--fechado", fechado);
        if (fechado) estado.marcadas["delete"](id);
      });
      var acesos = calcularAcesos();
      Object.keys(nos).forEach(function (id) {
        var n = nos[id];
        var liberada = n.servico <= estado.nivel;
        n.botao.classList.toggle("no--bloqueado", !liberada);
        n.botao.classList.toggle("no--liberado", liberada && n.tipo === "passivas");
        n.botao.classList.toggle("no--marcado", estado.marcadas.has(id));
        n.botao.classList.toggle("no--selecionado", id === estado.selecionada);
        n.botao.classList.toggle("no--no-caminho", !!acesos.nos[id] && !estado.marcadas.has(id));
        n.botao.setAttribute("aria-pressed", id === estado.selecionada ? "true" : "false");
        n.botao.title =
          n.dado.nome.replace(/\s*\[(.+?)\]/, " ($1)") +
          (n.dado.grau ? " " + n.dado.grau : "") +
          " — " +
          (n.tipo === "extras" ? "extra, " + n.dado.preco : d.servicos[n.servico]);
      });
      desenharDetalhe();
      guardar(CHAVE, { nivel: estado.nivel, marcadas: Array.from(estado.marcadas), animal: estado.animal });
      desenhar();
    }

    atualizar();
    window.addEventListener("resize", desenhar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(desenhar);
    if (window.ResizeObserver) new ResizeObserver(desenhar).observe(grade);
  }

  function iniciar() {
    var itens = document.querySelectorAll(".deus[data-fonte], .deus[data-base]");
    Array.prototype.forEach.call(itens, function (raiz) {
      if (!raiz.getAttribute("data-fonte")) {
        var qual =
          (location.search.match(/[?&]deus=([a-z0-9-]+)/i) || [])[1] ||
          raiz.getAttribute("data-padrao") ||
          "jupiter";
        raiz.setAttribute("data-fonte", raiz.getAttribute("data-base") + qual + ".json");
      }
      var fonte = raiz.getAttribute("data-fonte");
      var pasta = fonte.replace(/[^/]*$/, "");
      var extrasJson = fetch(pasta + "extras.json?v=" + VERSAO_DADOS)
        .then(function (r) {
          return r.ok ? r.json() : [];
        })
        .catch(function () {
          return [];
        });
      Promise.all([
        fetch(fonte + "?v=" + VERSAO_DADOS).then(function (r) {
          if (!r.ok) throw new Error("ausente");
          return r.json();
        }),
        extrasJson,
      ])
        .then(function (par) {
          montar(raiz, par[0], par[1]);
        })
        .catch(function () {
          raiz.textContent = "";
          raiz.appendChild(criar("p", "deus__embreve", "Em breve"));
        });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
