"use strict";

const places = {
  "casa-do-lobo": [
    "Fora do acampamento · Sonoma",
    "Em Sonoma, fora do acampamento, fica a Casa do Lobo. É aqui que começa a preparação com Lupa. Aprenda a acompanhar o ritmo dos companheiros antes de seguir para o acampamento.",
    "casa-do-lobo"
  ],
  "tunel-caldecott": [
    "Entrada do acampamento",
    "O túnel marca a aproximação pelo lado ocidental do acampamento. A partir dele, procure o Pequeno Tibre e, mais adiante, o recinto da Legião.",
    "antes-do-portao"
  ],
  "pequeno-tibre": [
    "Curso do rio",
    "Siga o curso azul ao redor do acampamento. O Pequeno Tibre e suas travessias ajudam a reconhecer a margem dos quartéis e o caminho para as colinas."
  ],
  "campo-de-marte": [
    "Território da Legião",
    "A área aberta ao norte dos quartéis é o Campo de Marte. É o cenário para exercícios coletivos da Legião e para cenas de treinamento. Antes do seu primeiro treino, consulte as regras de combate.",
    "sistema-de-combate"
  ],
  "termas": [
    "Território da Legião",
    "Os banhos ficam dentro do conjunto militar. Entre um turno e outro, as termas oferecem um cenário para descanso e conversa entre integrantes das coortes."
  ],
  "principia": [
    "Território da Legião",
    "O edifício de comando serve de referência para se orientar no núcleo militar. Ao seu redor ficam instalações de serviço e alojamentos.",
    "juramento-simbolo-e-servico"
  ],
  "barracoes": [
    "Território da Legião",
    "As fileiras de alojamentos marcam a área das coortes. É aqui que o cotidiano do grupo ganha espaço entre as obrigações do serviço.",
    "cinco-coortes"
  ],
  "refeitorio": [
    "Território da Legião",
    "O refeitório reúne os legionários para as refeições. Para uma primeira cena, uma mesa compartilhada pode aproximar um recém-chegado dos demais integrantes de sua coorte.",
    "probatio"
  ],
  "porta-pretoriana": [
    "Território da Legião",
    "O portão assinala a passagem entre o recinto militar e a estrada do acampamento. No mapa, o caminho a leste segue em direção a Nova Roma.",
    "antes-do-portao"
  ],
  "nova-roma": [
    "Vida civil",
    "A cidade reúne a comunidade civil do acampamento. O Guia apresenta Nova Roma como o espaço de quem estuda, trabalha, forma família ou já concluiu o serviço na Legião.",
    "boas-vindas"
  ],
  "senado": [
    "Nova Roma",
    "A casa do Senado marca a vida pública da cidade. Sua posição no núcleo urbano ajuda a distinguir esse espaço do comando militar na Principia.",
    "juramento-simbolo-e-servico"
  ],
  "coliseu": [
    "Nova Roma",
    "O anfiteatro é reconhecível pelo anel de arquibancadas em torno da arena. No mapa, o Coliseu integra o conjunto de edifícios públicos de Nova Roma."
  ],
  "circo-maximo": [
    "Nova Roma",
    "A pista alongada distingue o Circo Máximo do anfiteatro vizinho. É o ponto de referência da cidade para as corridas de bigas."
  ],
  "colina-dos-templos": [
    "Santuários do acampamento",
    "A colina concentra os santuários. O mapa de referência assinala aqui os templos de Júpiter Optimus Maximus, Plutão, Belona e Marte Ultor."
  ],
  "lago": [
    "Águas de Nova Roma",
    "O lago ocupa a baixada junto à cidade. Sua margem ajuda a localizar o caminho entre Nova Roma e a Colina dos Templos."
  ]
};
const reader = document.querySelector("#reader");
const content = document.querySelector("#reader-content");
const chapters = document.querySelector("#chapters");
const regions = [...document.querySelectorAll("#viewport [data-place]")];
const locations = document.querySelector("#locations");
const closeButton = reader.querySelector(".close");
const originals = {
 "apresentacao":"A coroa da Legião",
 "cinco-coortes":"O numeral da Décima Segunda",
 "manual-de-sobrevivencia":"A mochila",
 "termas":"As termas",
 "juramento-simbolo-e-servico":"As letras SPQR",
 "boas-vindas":"O mapa do acampamento",
 "sistema-de-combate":"O elmo"
};
function button(text, action, className = "") {
  const node = document.createElement("button");
  node.type = "button";
  node.textContent = text;
  node.className = className;
  node.addEventListener("click", action);
  return node;
}
const sketchSizes = {"antes-do-portao": [1536, 1024], "apresentacao": [580, 500], "aquisicao-de-itens-poderes-e-vantagens": [1536, 1024], "barracoes": [1536, 1024], "boas-vindas": [1100, 793], "campo-de-marte": [1536, 1024], "casa-do-lobo": [1536, 1024], "cinco-coortes": [747, 409], "circo-maximo": [1536, 1024], "colina-dos-templos": [1536, 1024], "coliseu": [1536, 1024], "criando-seu-personagem": [1536, 1024], "defendendo": [1536, 1024], "defesa-desvio-e-distancia": [1536, 1024], "desviando": [1536, 1024], "distancia": [1536, 1024], "funcionamento-do-sistema": [1536, 1024], "juramento-simbolo-e-servico": [594, 510], "lago": [1536, 1024], "manual-de-sobrevivencia": [425, 514], "nova-roma": [1536, 1024], "on-e-off": [1536, 1024], "pequeno-tibre": [1536, 1024], "porta-pretoriana": [1536, 1024], "principia": [1536, 1024], "probatio": [1536, 1024], "refeitorio": [1536, 1024], "regras-basicas-de-combate": [1536, 1024], "regras-basicas": [1536, 1024], "requisitos-de-entrada": [1536, 1024], "senado": [1536, 1024], "senso": [1536, 1024], "sistema-de-combate": [416, 661], "sistema-de-denarios": [1536, 1024], "termas": [813, 278], "tunel-caldecott": [1536, 1024]};
function sketch(id, title) {
  const figure = document.createElement("figure");
  figure.className = "sketch";
  const img = document.createElement("img");
  [img.width,img.height] = sketchSizes[id];
  img.alt = originals[id] || "Ilustração de " + title;
  const caption = document.createElement("figcaption");
  caption.className = "label";
  caption.textContent = originals[id] || "Croqui · " + title;
  const placeholder = document.createElement("span");
  placeholder.className = "sketch-placeholder";
  placeholder.textContent = "Espaço para ilustração";
  img.onload = () => { if(img.naturalWidth===1){ img.hidden=true; }else{placeholder.hidden=true;} };
  img.onerror = () => {img.hidden=true;};
  img.src = "assets/diario/" + id + ".webp?v=5";
  figure.append(img,caption);
  return figure;
}
const bookmarks=document.querySelector("#bookmarks");
const paper=reader.querySelector(".reader-scroll");
const markers=[];
const entries=new Map();
const placeEntries=new Map();
function bookmark(title, element, parent=bookmarks){
  const mark=button(title,()=>jump(element));
  parent.append(mark);
  markers.push({element,mark});
}
function part(title){
  const node=document.createElement("section");
  node.className="guide-part";
  const heading=document.createElement("h3");
  heading.textContent=title;
  node.append(heading);content.append(node);
  return node;
}
function entry(parent,title,html){
  const article=document.createElement("article");
  article.className="diary-entry";
  const heading=document.createElement("h4");
  heading.textContent=title;
  article.innerHTML=html;article.prepend(heading);parent.append(article);
  return article;
}
function buildGuide(){
  reader.classList.add("full-guide");
  document.querySelector("#reader-kind").textContent="Manual de entrada no acampamento";
  document.querySelector("#reader-title").textContent="Guia do Legionário";
  const label=document.createElement("strong");label.textContent="Neste guia";bookmarks.append(label);
  for(const group of GUIDE){
    const node=part(group.title);bookmark(group.title,node);
    for(const section of group.sections){
      const article=entry(node,section.title,section.html);
      if(!section.illustrated)article.append(sketch(section.id,section.title));
      entries.set(section.id,{article,title:section.title});
    }
  }
  const localPart=part("Locais do acampamento");
  const localNav=document.createElement("details");localNav.id="place-bookmarks";
  const summary=document.createElement("summary");summary.textContent="Locais do acampamento";
  localNav.append(summary);bookmarks.append(localNav);
  const sorted=[...regions].sort((a,b)=>a.ariaLabel.localeCompare(b.ariaLabel,"pt-BR"));
  for(const region of sorted){
    const id=region.dataset.place,name=region.getAttribute("aria-label");
    const [category,text,related]=places[id];
    const article=entry(localPart,name,"");
    const area=document.createElement("small");area.textContent=category;
    const description=document.createElement("p");description.textContent=text;
    article.append(area,description,sketch(id,name));
    if(related){
      const topic=entries.get(related);
      article.append(button("Ver no guia · "+topic.title,()=>jump(topic.article),"related-link"));
    }
    placeEntries.set(id,article);bookmark(name,article,localNav);
  }
}
function jump(element){
  paper.scrollTop+=element.getBoundingClientRect().top-paper.getBoundingClientRect().top-12;
  syncMarks();
  element.classList.remove("realce");void element.offsetWidth;element.classList.add("realce");
  element.addEventListener("animationend",()=>element.classList.remove("realce"),{once:true});
}
function syncMarks(){
  if(!reader.open)return;
  const line=paper.getBoundingClientRect().top+36;
  const last=paper.scrollTop+paper.clientHeight>=paper.scrollHeight-2;
  const current=last?markers.at(-1):markers.filter(m=>m.element.getBoundingClientRect().top<=line).at(-1)||markers[0];
  for(const {mark} of markers){
    if(mark===current.mark)mark.setAttribute("aria-current","location");
    else mark.removeAttribute("aria-current");
  }
  if(current.mark.parentElement.id==="place-bookmarks")current.mark.parentElement.open=true;
}
function markRegion(id){
  for(const region of regions)region.classList.toggle("selected",region.dataset.place===id);
}
reader.addEventListener("close",()=>{markRegion(null);for(const el of paper.querySelectorAll(".realce"))el.classList.remove("realce");});
function openGuide(id){
  if(!markers.length)buildGuide();
  markRegion(id||null);
  reader.showModal();
  if(id){
    document.querySelector("#place-bookmarks").open=true;
    jump(placeEntries.get(id));
    const active=bookmarks.querySelector('[aria-current]');
    if(active)bookmarks.scrollTop+=active.getBoundingClientRect().top-bookmarks.getBoundingClientRect().top-55;
  }else syncMarks();
  paper.focus({preventScroll:true});
}
paper.addEventListener("scroll",syncMarks,{passive:true});
document.querySelector("#open-guide").onclick=()=>openGuide();
for(const region of regions){
  region.onclick=()=>openGuide(region.dataset.place);
  region.addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();openGuide(region.dataset.place);}});
}
closeButton.onclick=()=>reader.close();
reader.addEventListener("click",e=>{
 if(e.target!==reader)return;
 const r=reader.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)reader.close();
});


const map=document.querySelector("#camp-atlas");
const viewport=document.querySelector("#viewport");
// A câmera só pode percorrer o terreno pintado dentro do recorte do SVG.
const terrain = map.querySelector("#ajm-clip rect");
const left = terrain.x.baseVal.value + 1, topEdge = terrain.y.baseVal.value + 1;
const W = terrain.width.baseVal.value - 2, H = terrain.height.baseVal.value - 2;
let factor=1,cx=left+W/2,cy=topEdge+H/2,vw=W,vh=H;
function paint(){
 const ratio=viewport.clientWidth/Math.max(1,viewport.clientHeight);
 if(!ratio)return;
 vw=Math.min(W,H*ratio)/factor;vh=vw/ratio;
 cx=Math.max(left+vw/2,Math.min(left+W-vw/2,cx));
 cy=Math.max(topEdge+vh/2,Math.min(topEdge+H-vh/2,cy));
 map.setAttribute("viewBox",[cx-vw/2,cy-vh/2,vw,vh].join(" "));
 viewport.classList.toggle("ampliado",factor>1.001||window.matchMedia("(max-width: 700px) and (orientation: portrait)").matches);
 document.querySelector("#zoom-out").disabled=factor<=1;
 document.querySelector("#zoom-in").disabled=factor>=5;
}
const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let glideFrame=0;
// Leva a câmera até o novo enquadramento em ~300ms (ease-out); o zoom é interpolado em escala logarítmica para parecer uniforme.
function glide(nextFactor,nextX,nextY,ms=300){
 cancelAnimationFrame(glideFrame);
 if(reduceMotion){factor=nextFactor;cx=nextX;cy=nextY;paint();return;}
 const f0=factor,x0=cx,y0=cy,t0=performance.now();
 const step=now=>{
  const k=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-k,3);
  factor=f0*Math.pow(nextFactor/f0,e);cx=x0+(nextX-x0)*e;cy=y0+(nextY-y0)*e;paint();
  if(k<1)glideFrame=requestAnimationFrame(step);
 };
 glideFrame=requestAnimationFrame(step);
}
function zoom(amount,x=.5,y=.5,animate=false){
 const next=Math.min(5,Math.max(1,factor*amount));
 if(next===factor)return;
 const nx=cx+(x-.5)*vw*(1-factor/next);
 const ny=cy+(y-.5)*vh*(1-factor/next);
 if(animate){glide(next,nx,ny);return;}
 cx=nx;cy=ny;factor=next;paint();
}
document.querySelector("#zoom-in").onclick=()=>zoom(1.35,.5,.5,true);
document.querySelector("#zoom-out").onclick=()=>zoom(1/1.35,.5,.5,true);
document.querySelector("#overview").onclick=()=>glide(1,left+W/2,topEdge+H/2,380);
new ResizeObserver(paint).observe(viewport);
viewport.addEventListener("wheel",e=>{e.preventDefault();const r=viewport.getBoundingClientRect();zoom(e.deltaY<0?1.12:1/1.12,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);},{passive:false});
let drag=null,blockClick=false;
const phonePortrait=window.matchMedia("(max-width: 700px) and (orientation: portrait)");
viewport.addEventListener("pointerdown",e=>{if(e.button!==0||drag||(factor<=1.001&&!phonePortrait.matches))return;cancelAnimationFrame(glideFrame);blockClick=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy,active:false};});
viewport.addEventListener("pointermove",e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.active&&Math.hypot(dx,dy)<5)return;
 drag.active=true;viewport.setPointerCapture(e.pointerId);viewport.classList.add("dragging");
 cx=drag.cx-dx*vw/viewport.clientWidth;cy=drag.cy-dy*vh/viewport.clientHeight;paint();
});
function endDrag(e){if(drag?.id!==e.pointerId)return;blockClick=drag.active;drag=null;viewport.classList.remove("dragging");}
window.addEventListener("pointerup",endDrag);window.addEventListener("pointercancel",endDrag);
viewport.addEventListener("click",e=>{if(blockClick){e.preventDefault();e.stopPropagation();blockClick=false;}},true);
viewport.addEventListener("keydown",e=>{
 const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(step){e.preventDefault();cx+=step[0]*vw*.12;cy+=step[1]*vh*.12;paint();}
});


content.addEventListener('click', event => {
 const art = event.target.closest('.kit-arte');
 if(art) art.setAttribute('aria-pressed', String(art.getAttribute('aria-pressed') !== 'true'));
});
