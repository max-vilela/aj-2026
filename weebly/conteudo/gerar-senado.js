/* Gera weebly/conteudo/senado.anais.html a partir do texto do documento do Senado (fontes/senado.txt)
   e do texto da Tribuna da Plebe, que vem escrito aqui. Uso:  node weebly/conteudo/gerar-senado.js */

const fs = require("fs");
const path = require("path");

const escapar = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const linhas = fs.readFileSync(path.join(__dirname, "fontes", "senado.txt"), "utf8")
  .replace(/^﻿/, "").replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean);

const iSessoes = linhas.indexOf("Sessões");
const iVotacao = linhas.indexOf("Votação");
if (iSessoes < 0 || iVotacao < 0) throw new Error("não achei Sessões/Votação no documento");
const p = (t, ind = "      ") => ind + "<p>" + escapar(t) + "</p>";
const paragrafos = (arr) => arr.map((t) => p(t)).join("\n");

/* o que o documento marca com ** e * vira negrito e itálico */
const md = (t) => escapar(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
const pm = (t) => "      <p>" + md(t) + "</p>";

const prerrogativas = [
  ["Assento e Veto", "Intercessio", "Direito de presença e voz nas sessões do Senado, com poder de veto conjunto sobre medidas que prejudiquem os plebeus."],
  ["Inviolabilidade", "Sacrosanctitas", "Imunidade diplomática contra prisões, silenciamentos ou agressões por parte de oficiais e patrícios dentro dos domínios romanos."],
  ["Direito de Socorro", "Ius Auxilii", "Autoridade para intervir em cena e suspender punições disciplinares abusivas nas coortes até a revisão dos Pretores."],
  ["Protagonismo nas Tramas e Recursos", "", "Direito garantido de indicar legionários comuns para integrar missões oficiais, além de fiscalizar a distribuição justa de equipamentos e vagas nos alojamentos."],
];

const html = `<ol class="anais">
  <li class="ano" id="senado">
    <figure class="quadro" style="--ilustracao: url(../imagens/senado.webp); aspect-ratio: 16 / 9; --foco: 50% 60%" role="img" aria-label="Fachada da Casa Senatorial de Nova Roma, com estandartes roxos e legionários reunidos nos degraus"></figure>
    <h2 class="ano__titulo">Senado</h2>
    <div class="ano__texto">
${paragrafos(linhas.slice(0, iSessoes))}
      <h3 class="ano__subtitulo">Sessões</h3>
${paragrafos(linhas.slice(iSessoes + 1, iVotacao))}
      <h3 class="ano__subtitulo">Votação</h3>
${paragrafos(linhas.slice(iVotacao + 1))}
    </div>
  </li>

  <li class="ano" id="tribuna-da-plebe">
    <figure class="quadro" style="--ilustracao: url(../imagens/tribuna.webp); aspect-ratio: 16 / 9; --foco: 50% 60%" role="img" aria-label="Tribunos e plebeus discutindo diante dos patrícios nos degraus do Fórum"></figure>
    <h2 class="ano__titulo">A Tribuna da Plebe</h2>
    <div class="ano__texto">
${pm("Antes mesmo que as leis do Senado fossem gravadas em bronze, a força de Roma sempre esteve nos ombros daqueles que marcham nas fileiras, erguem suas muralhas e sustentam o cotidiano da cidade sem carregar o sobrenome das grandes linhagens.")}
${pm("Na Roma Antiga, a **Tribuna da Plebe** nasceu da necessidade de equilibrar o poder das famílias tradicionais. Investidos de **inviolabilidade sagrada**, os tribunos eram os representantes legítimos do povo romano, dotados da autoridade de intervir contra abusos, vetar decisões injustas das elites e assegurar que a voz da plebe fosse ouvida nas mais altas esferas da República.")}
${pm("No **Acampamento Júpiter**, a Tribuna da Plebe resgata esse legado histórico para garantir que nenhum legionário seja invisível diante das estruturas de comando. Seus integrantes atuam como o **escudo político e jurídico** dos campistas comuns, acompanhando as sessões do Senado, fiscalizando a distribuição de recursos entre as coortes, intervindo em punições desproporcionais e assegurando que o mérito tenha tanto peso quanto o sangue.")}
${pm("A Tribuna representa o **contrapeso vivo** dentro da sociedade romana: onde o Patriciado decide os rumos estratégicos e o Senado legisla, os Tribunos garantem que o interesse da tropa e dos moradores de **Nova Roma** jamais seja deixado à margem.")}

      <h3 class="ano__subtitulo">Atuação na Tribuna</h3>
${pm("Para garantir inclusão e equilíbrio real de forças, a Tribuna da Plebe possui um **número de assentos proporcional ao tamanho do Senado** — correspondendo sempre à **metade da quantidade de cadeiras senatoriais ativas** (com o mínimo de dois representantes), escalando conforme o crescimento da elite política do acampamento. Os Tribunos são eleitos diretamente pelo **voto popular dos legionários e óptios comuns** no Fórum de Nova Roma, sem interferência das famílias patrícias. Com **mandatos rotativos** e bancada escalável, o cargo acompanha a expansão do acampamento e mantém a política dinâmica, disputada e acessível a qualquer jogador que conquiste a confiança de seus pares.")}
${pm("Em exercício, os Tribunos possuem **prerrogativas exclusivas** dentro do role-play:")}
${prerrogativas.map(([nome, latim, texto]) => `      <div class="item">
        <h3 class="item__nome">${escapar(nome)}${latim ? ' <span class="item__preco">' + escapar(latim) + "</span>" : ""}</h3>
        <p>${escapar(texto)}</p>
      </div>`).join("\n")}

      <h3 class="ano__subtitulo">Requisitos para participar</h3>
${pm("Para concorrer à Tribuna da Plebe, o personagem deve integrar ativamente as fileiras da **Décima Segunda Legião Fulminata** como **Legionário ou Óptio**, descendendo de divindades disponíveis gratuitamente ou adquiríveis via formulário e mercado.")}
${pm("Personagens pertencentes às famílias do Patriciado **não poderão se candidatar nem votar nas eleições da Tribuna**. Essa restrição preserva a independência do cargo e garante que os jogadores fora da elite política possuam um núcleo próprio de protagonismo, tensão narrativa e ascensão dentro de Nova Roma. Ou seja, você pode descender de **Deuses Notáveis**, de **Deuses Menores** ou ser um legado entre eles, mas sem pertencer a uma gens. A proposta é que a Tribuna da Plebe gere **conflitos políticos orgânicos**, rivalidades saudáveis entre Patrícios e Plebeus e oportunidades reais de liderança para toda a base de jogadores.")}
      <blockquote class="lema"><p><em>Em Roma, nem todo poder nasce de um sobrenome antigo. Alguns são conquistados pela voz de quem defende a Legião.</em></p></blockquote>
    </div>
  </li>
</ol>
`;
fs.writeFileSync(path.join(__dirname, "senado.anais.html"), html, "utf8");
console.log("senado.anais.html: " + html.length + " caracteres, " + linhas.length + " linhas do documento");
