# Acampamento Júpiter — A Renascença

Guia oficial do RPG de Habbo **Acampamento Júpiter**, inspirado no universo romano de
Rick Riordan: trama, ambientação, cronologia, coortes, panteão, legados, bestiário, arsenal
e mercado.

🌐 **Site:** [acampamentojupiter.com.br](https://acampamentojupiter.com.br)

## Prints

Capturas do site (1440×900), na pasta [`prints/`](prints):

| | | |
|---|---|---|
| ![Início](prints/01-inicio.png) | ![Trama](prints/02-trama.png) | ![Ambientação](prints/03-ambientacao.png) |
| **Início** | **Trama** | **Ambientação** |
| ![Cronologia](prints/04-cronologia.png) | ![Guias](prints/05-guias.png) | ![Legados](prints/06-legados.png) |
| **Cronologia** | **Guias** | **Legados** |
| ![Coortes](prints/07-coortes.png) | ![Senado](prints/08-senado.png) | ![Panteão](prints/09-panteao.png) |
| **Coortes** | **Senado** | **Panteão** |
| ![Seres](prints/10-seres.png) | ![Bestiário](prints/11-bestiario.png) | ![Arsenal](prints/12-arsenal.png) |
| **Seres** | **Bestiário** | **Arsenal** |
| ![Mercado](prints/13-mercado.png) | | |
| **Mercado** | | |

## Abas do site

O menu do site tem 12 abas:

| Aba | Arquivo | O que tem |
|---|---|---|
| **Início** | `inicio.html` | Apresentação do acampamento e porta de entrada para as demais abas |
| **Trama** | `trama.html` | A história recente da Duodécima Legião Fulminata, em capítulos |
| **Ambientação** | `ambientacao.html` | O momento atual do Acampamento Júpiter e do mundo do RPG |
| **Cronologia** | `cronologia.html` | Linha do tempo dos acontecimentos, ano a ano |
| **Guias** | `guias/` | Guia do Legionário: atlas e mapa do acampamento, diário e animações |
| **Legados** | `legados.html` | Tipos de legado e gens patrícias |
| **Coortes** | `coortes.html` | As cinco coortes da legião |
| **Senado** | `senado.html` | Como o Senado governa Nova Roma e o acampamento |
| **Bestiário** | `bestiario.html` | Criaturas lendárias, perigosas e experientes |
| **Arsenal** | `arsenal.html` | Regras gerais e armas permitidas aos legionários |
| **Mercado** | `mercado.html` | Perícias e vantagens, habilidades extras, relicário e legados |
| **Agradecimentos** | `agradecimentos.html` | Quem ajudou a construir o site |

Também fazem parte do site, abertas por links dentro das páginas:

| Página | Arquivo | O que tem |
|---|---|---|
| **Panteão** | `panteao.html?deus=<nome>` | Uma página por deus, com serviços, habilidades passivas e ativas e possuidores |
| **Seres** | `seres.html` | Faunos, Lares e ninfas, os espíritos que povoam o acampamento |
| **Conquistas** | `conquistas.html` | Feitos heroicos dos legionários |

## Sobre este repositório

Cópia do site em produção (Hostinger), em HTML, CSS e JavaScript puros, sem frameworks.
O site publicado é a referência: o que está em `acampamentojupiter.com.br` vale mais que
esta cópia.

```
├── *.html           # uma página por aba
├── assets/          # estilo, scripts, imagens e dados dos deuses (JSON)
├── guias/           # Guia do Legionário
└── prints/          # capturas de tela do site
```

## Rodando localmente

```bash
python -m http.server 4173
```

Depois abra `http://localhost:4173/inicio.html`. Os links internos usam a extensão `.html`.

## Aviso

Projeto de comunidade / fã, sem qualquer vínculo oficial com Rick Riordan, Disney, editoras
ou com a Habbo Hotel / Sulake. Nenhum direito autoral é reivindicado sobre personagens ou
marcas de terceiros.
