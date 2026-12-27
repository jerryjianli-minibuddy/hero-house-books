/* Chimney Books: the looks of My First Art Book, and the book made from a family's own art.
   One set of page templates draws the sample, the buyer's preview (start.html) and the printer's file (tools/print/art-book.html), so the preview is the book.
   The looks themselves are CSS (assets/artbook.css, one block per look); a template only adds markup a look can't do without, like the newspaper's masthead.
   A new look: a line in STYLES, a block in artbook.css, and a cover in COVERS if the plain one won't do. */
(function(){
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fill=(s,o)=>String(s==null?"":s).replace(/\{(\w+)\}/g,(m,k)=>k in o?esc(o[k]):m);
const es=()=>document.documentElement.lang==="es",L=(a,b)=>es()?b:a;
/* id, name, name in Spanish */
const STYLES=[["crayon","Crayon","Crayón"],["hold","Look what I made","Mira lo que hice"],["museum","Museum","Museo"],["fridge","Fridge door","El refri"],["press","Front page","Primera plana"],["color","Big color","A todo color"],["classic","Classic","Clásico"]];
const has=s=>STYLES.some(x=>x[0]===s);
/* page color for a piece's main color (names from HHCaps.read), and the ink that reads on it */
const COL={red:["#c93a27","#fff"],orange:["#f3912c","#1f1a17"],yellow:["#ffd23f","#1f1a17"],green:["#1f7d45","#fff"],blue:["#2a62c4","#fff"],purple:["#6d45b0","#fff"],pink:["#f59bbd","#1f1a17"],brown:["#87522f","#fff"],black:["#23242b","#fff"]};
/* the printed cover's back and front board colors */
const BOARDS={crayon:"#ffd447",museum:"#97211f",fridge:"#cfe5de",press:"#f5f1e6",classic:"#1d2a52"};
const boards=(s,p)=>s==="hold"?["#ffd23f",HOLD[suit(p)].c]:s==="color"?["#ffd23f",(COL[p.c]||COL.blue)[0]]:[BOARDS[s],BOARDS[s]];
/* "Look what I made" (Jian's idea, Dec 24): the child's own face looks out of a drawn costume that holds up the piece in a big frame.
   A costume is a picture with holes for the face and the art (tools/print/costumes.py cuts them). c = the page's color; y, x = what the figure fills; art, face = the holes, left top right bottom, all as shares of the picture. */
const HERE=(document.currentScript?document.currentScript.src.replace(/[^/]*$/,""):"assets/")+"books/fridge-gallery/hold/";
const HOLD={
 dino:{c:"#fcc32b",y:[.016,.996],x:[.094,.852],art:[.213,.308,.790,.908],face:[.418,.103,.589,.284]},
 astronaut:{c:"#162951",y:[.034,.990],x:[.150,.853],art:[.213,.343,.790,.850],face:[.415,.101,.589,.271]},
 raincoat:{c:"#9acfe7",y:[.021,.990],x:[.153,.850],art:[.213,.343,.790,.850],face:[.413,.087,.590,.288]},
 lion:{c:"#f16b58",y:[.021,.986],x:[.082,.853],art:[.213,.343,.789,.850],face:[.413,.091,.589,.287]},
 monster:{c:"#9de2c5",y:[.023,.986],x:[.145,.857],art:[.213,.343,.789,.850],face:[.413,.088,.588,.287]},
 driver:{c:"#ff7000",y:[.027,.986],x:[.150,.853],art:[.213,.343,.789,.850],face:[.412,.087,.588,.287]},
 bee:{c:"#fbccd6",y:[.024,.984],x:[.150,.853],art:[.212,.343,.789,.850],face:[.412,.087,.588,.287]},
 strawberry:{c:"#f6f2e7",y:[.012,.984],x:[.116,.884],art:[.212,.343,.789,.850],face:[.412,.087,.588,.287]}
};
const DRESS=Object.keys(HOLD);
/* which costume suits a piece: by its title and what was said about it. Never the same one twice in a row. */
const SUITS=[["dino",/dino|dragon|t-?rex|lizard|lagart|dinosaur|taco/i],["astronaut",/rocket|space|moon|planet|star|alien|astronaut|night|cohete|espacio|luna|planeta|estrella|noche/i],["lion",/\b(cat|kitty|kitten|lion|tiger|dog|puppy|animal|horse|bear|bunny|pet|zoo|gato|gata|le[oó]n|tigre|perr[oa]|caballo|oso|conejo|mascota)/i],["monster",/monster|ghost|robot|scary|grumpy|halloween|pumpkin|monstruo|fantasma|calabaza/i],["driver",/\b(car|cars|truck|bus|train|race|racecar|plane|boat|bike|coche|carro|cami[oó]n|tren|avi[oó]n|barco|bici)/i],["bee",/\b(bee|bug|ladybug|flower|garden|tree|butterfly|spider|leaf|abeja|bicho|flor|jard[ií]n|[aá]rbol|mariposa|ara[nñ]a|hoja)/i],["strawberry",/\b(pizza|cake|food|fruit|apple|ice cream|cookie|strawberry|heart|valentine|love|pastel|comida|fruta|manzana|helado|galleta|fresa|coraz[oó]n|amor)/i],["raincoat",/rain|sun|cloud|snow|sea|ocean|fish|water|house|lluvia|sol\b|nube|nieve|mar\b|pez|agua|casa/i]];
const words=p=>[p.title,p.said,p.words,p.own||p.url?"":p.art||p.src].join(" ");
function dress(list){let last="",turn=0;return list.map(p=>{let k=p.b&&HOLD[p.b]?p.b:"";if(!k){k=(SUITS.find(s=>HOLD[s[0]]&&s[0]!==last&&s[1].test(words(p)))||[])[0];while(!k){const d=DRESS[turn++%DRESS.length];if(d!==last)k=d;}}last=k;return k;});}
const suit=p=>HOLD[p.b]?p.b:dress([p])[0];
/* the face: the parent's photo, cropped to the hole. Maya's (made up) stands in only for our own sample. */
const FACE={k:"face",ratio:.82,inch:1.7,oval:true,aim:"face"};
const mug=ctx=>{const P=window.HHPhotos&&HHPhotos.get(FACE.k);return HHArtBook.mug||(P?P.url:ctx.book.face?"":HERE+"maya.webp");};
const MAXP=40,MAX=2*(MAXP-3);
/* a title page, one piece a page (two a page past 37), open pages up to the printer's 24-page least, an end page and a colophon. full = the pieces that leave no page open. */
const plan=n=>{const pages=Math.max(24,Math.min(MAXP,n+3+(n+3)%2)),art=pages-3,two=Math.max(0,n-art),one=n-2*two;return {pages,one,two,room:art-one-two,full:art};};

/* typed on a phone or by us, quotes print curly */
const curl=t=>String(t==null?"":t).replace(/(^|[\s(\u201c])"/g,"$1\u201c").replace(/"/g,"\u201d").replace(/(^|[\s(\u201c])'/g,"$1\u2018").replace(/'/g,"\u2019");
const T=(p,k,o)=>p.own?esc(curl(p[k])):fill(p[k],o);
const src=(p,ctx)=>p.url?esc(p.url):`${ctx.base}${p.src||p.art}.webp`;
const vars=(p,ctx)=>{const s=ctx&&ctx.style==="hold"&&HOLD[suit(p)],c=s?[s.c,dark(s.c)?"#fff":"#1f1a17"]:COL[p.c]||COL.blue;return `--ar:${(p.ar||1).toFixed(4)};--c:${c[0]};--ink:${c[1]}`;};
const dark=h=>{const n=parseInt(h.slice(1),16);return .3*(n>>16)+.59*(n>>8&255)+.11*(n&255)<140;};
const pct=x=>(100*x).toFixed(2)+"%";
function figure(p,o,ctx,alt){const n=suit(p),s=HOLD[n],[t,b]=s.y,H=b-t,at=([x0,y0,x1,y1],g)=>`left:${pct(x0-g)};top:${pct((y0-g-t)/H)};width:${pct(x1-x0+2*g)};height:${pct((y1-y0+2*g)/H)}`,u=mug(ctx),wide=(p.ar||1)>=(s.art[2]-s.art[0])/(s.art[3]-s.art[1]);
  return `<div class="ab-kid" style="--r:${H.toFixed(4)}"><div class="ab-mug" style="${at(s.face,.006)}">${u?`<img src="${esc(u)}" alt="${esc(o.Kid)}" decoding="async">`:`<span>${L("Your photo","Tu foto")}</span>`}</div><div class="ab-art ${wide?"wide":"tall"}" style="${at(s.art,.004)}"><img src="${src(p,ctx)}" alt="${alt}" decoding="async"></div><img class="ab-suit" src="${HERE}${n}.webp" alt="" style="top:${pct(-t/H)};height:${pct(1/H)}" decoding="async"></div>`;}
const picture=(p,o,ctx,alt)=>`<div class="ab-art"><img src="${src(p,ctx)}" alt="${alt}" decoding="async"></div>`;
const times=o=>L(`The ${esc(o.Kid)} Times`,`El Diario de ${esc(o.Kid)}`);
/* one line of type that stays on one line, whatever the name */
const oneLine=(cls,t,most,room)=>{const n=[...t.replace(/&\w+;|&#\d+;/g,"x")].length;return `<p class="${cls}" style="font-size:${Math.min(most,room/(n*.54)).toFixed(2)}cqw">${t}</p>`;};
const mast=(p,o)=>`<header class="ab-mast" aria-hidden="true">${oneLine("ab-times",times(o),8,84)}<p class="ab-rule"><span>${L("Vol.","Año")} ${esc(o.Age)}</span><span>${p.when?T(p,"when",o):p.n?L("No. ","N.º ")+p.n:esc(o.Grade||"")}</span><span>${L("Price: one hug","Precio: un abrazo")}</span></p></header>`;
const letters=t=>t.replace(/&\w+;|&#\d+;|\S/g,c=>`<i>${c}</i>`).replace(/((?:<i>[^<]*<\/i>)+)/g,'<span class="w">$1</span>');

function piece(p,o,ctx){
  const t=T(p,"title",o),line=p.line?T(p,"line",o):p.when?T(p,"when",o):"",said=p.said?T(p,"said",o):"",note=p.note?T(p,"note",o):"",alt=t?`${t}${L(", a child's artwork",", un dibujo")}`:L("A child's artwork","Un dibujo"),
    cap=h=>h?`<figcaption>${h}</figcaption>`:"",b=t?`<b class="ab-t">${t}</b>`:"",sa=said?`<em class="ab-s">${said}</em>`:"",no=note?`<span class="ab-n">${note}</span>`:"";
  /* a piece with no words has no caption at all: no empty label, no gap */
  if(ctx.style==="press"&&!p.small)return `<figure class="ab-piece" style="${vars(p,ctx)}">${mast(p,o)}${t?`<h4 class="ab-t">${t}</h4>`:""}${picture(p,o,ctx,alt)}${cap(no+sa+(p.line?`<small class="ab-l">${line}</small>`:""))}</figure>`;
  if(ctx.style==="hold"&&!p.small)return `<figure class="ab-piece" style="${vars(p,ctx)}">${figure(p,o,ctx,alt)}${cap(b+sa+no)}</figure>`;
  return `<figure class="ab-piece${p.small?" sm":""}" style="${vars(p,ctx)}">${picture(p,o,ctx,alt)}${cap(b+(line?`<small class="ab-l">${line}</small>`:"")+sa+no)}</figure>`;}

/* The open pages of a book with fewer pieces than it holds: each one asks for something different, every other one about a piece in the book (shown small beside the words).
   The first list has to work for any drawing, so it never says what is in it. */
const ABOUT=[["What happened right after this? Draw it.","\u00bfQu\u00e9 pas\u00f3 justo despu\u00e9s? Dib\u00fajalo."],["Let a grown-up copy this one. Be nice about it.","Deja que un adulto copie este dibujo. No te r\u00edas mucho."],["Draw what is just outside the edge of this picture.","Dibuja lo que hay justo afuera de este dibujo."],["Draw this again with your other hand.","Dibuja esto otra vez con la otra mano."],["The same picture, but one thing is enormous.","El mismo dibujo, pero con una cosa enorme."],["Somebody new walks into this picture. Who?","Alguien nuevo entra en este dibujo. \u00bfQui\u00e9n es?"],["Draw this again, as tiny as you can.","Dibuja esto otra vez, lo m\u00e1s chiquito que puedas."],["Save this page for a year. Then draw this again.","Guarda esta p\u00e1gina un a\u00f1o. Luego dibuja esto otra vez."]];
const OPEN=[["Trace {Kid}\u2019s hand here. Write the date next to it.","Traza aqu\u00ed la mano de {Kid}. Escribe la fecha al lado."],["A grown-up draws {Kid}. {Kid} gives the grade.","Un adulto dibuja a {Kid}. {Kid} pone la calificaci\u00f3n."],["Draw an animal nobody has met yet.","Dibuja un animal que nadie conoce todav\u00eda."],["Paste in a new picture, one {Kid} made after this book.","Pega aqu\u00ed un dibujo nuevo, uno que {Kid} hizo despu\u00e9s de este libro."],["Close your eyes. Draw a horse.","Cierra los ojos. Dibuja un caballo."],["{Kid}, by {Kid}. Today\u2019s version.","{Kid}, por {Kid}. Versi\u00f3n de hoy."],["The best thing you ate this week, as big as the page.","Lo mejor que comiste esta semana, del tama\u00f1o de la p\u00e1gina."],["A map to something good.","Un mapa para llegar a algo bueno."],["One line. Don\u2019t lift the crayon until you\u2019re done.","Una sola l\u00ednea. No levantes el cray\u00f3n hasta terminar."],["A house with something wrong with it.","Una casa que tiene algo raro."],["The view from under the table.","Lo que se ve desde abajo de la mesa."],["Only circles on this page.","En esta p\u00e1gina, solo c\u00edrculos."],["A cake for someone who hates cake.","Un pastel para alguien que odia el pastel."],["Today\u2019s weather, on paper.","El clima de hoy, en papel."],["Draw someone at home without looking at the paper.","Dibuja a alguien de tu casa sin mirar el papel."],["Paste in a favorite. This page was saved for it.","Pega tu favorito. Esta p\u00e1gina lo estaba esperando."]];
/* n open pages for these pieces. A book of one piece shows it four times at most. */
function open(n,pcs){const out=[],most=Math.min(ABOUT.length,4*pcs.length);let a=0,b=0;
  while(out.length<n){const pic=b>=OPEN.length||out.length%2===0&&a<most;out.push(pic?{t:"room",ask:L(...ABOUT[a%ABOUT.length]),of:pcs[a++%pcs.length]}:{t:"room",ask:L(...OPEN[b++])});}
  return out;}

/* covers: the plain one, and the looks that need their own */
const COVERS={
  plain:(p,o,ctx,t,by)=>`<h3 class="hb-booktitle">${t}</h3>${picture(p,o,ctx,by)}<p class="hb-by">${by}</p>`,
  hold:(p,o,ctx,t,by)=>`<h3 class="hb-booktitle">${t}</h3>${figure(p,o,ctx,by)}<p class="hb-by">${by}</p>`,
  museum:(p,o,ctx,t,by)=>`${picture(p,o,ctx,by)}<div class="ab-ct"><h3 class="hb-booktitle">${t}</h3><p class="hb-by">${L("The exhibition catalogue","El catálogo de la exposición")}<br>${by}</p></div>`,
  fridge:(p,o,ctx,t,by)=>`<h3 class="hb-booktitle" aria-label="${t}">${letters(t)}</h3>${picture(p,o,ctx,by)}<p class="hb-by">${by}</p>`,
  press:(p,o,ctx,t,by)=>`<header class="ab-mast">${oneLine("ab-times",times(o),13,81)}<p class="ab-rule"><span>${L("Vol.","Año")} ${esc(o.Age)}</span><span>${L(`${esc(o.Grade||"")} edition`,`Edición de ${esc(o.Grade||"")}`)}</span><span>${L("Price: one hug","Precio: un abrazo")}</span></p></header><h3 class="hb-booktitle">${t}</h3>${picture(p,o,ctx,by)}<p class="hb-by">${L(`Every masterpiece, reported in full. By ${esc(o.Kid)}, age ${esc(o.Age)}.`,`Todas las obras maestras, con todos los detalles. Por ${esc(o.Kid)}, ${esc(o.Age)} años.`)}</p>`,
  color:(p,o,ctx,t,by)=>`<h3 class="hb-booktitle">${t}</h3>${picture(p,o,ctx,by)}<p class="hb-by">${by}</p>`
};
const pages={
  cover(p,o,ctx){const t=fill(ctx.book.title,o);return `<div class="hb-cover ab-cover${t.length>26?" long":""}" style="${vars(p,ctx)}">${p.url||p.art?(COVERS[ctx.style]||COVERS.plain)(p,o,ctx,t,T(p,"by",o)):""}</div>`;},
  piece,
  duo(p,o,ctx){const st=ctx.style==="press"?mast(Object.assign({own:true},p.a),o):"";return `<div class="ab-duo">${st}${[p.a,p.b].map(x=>piece(Object.assign({small:true},x),o,ctx)).join("")}</div>`;},
  room(p,o,ctx){return `<div class="ab-room"><div class="ab-ask">${p.of?`<img src="${src(p.of,ctx)}" alt="" style="--ar:${(p.of.ar||1).toFixed(4)}" decoding="async">`:""}<p>${fill(p.ask,o)}</p></div><div class="ab-blank"></div></div>`;},
  first(p,o,ctx){return `<div class="hb-center imprint"><h3 class="hb-booktitle">${fill(p.title||ctx.book.title,o)}</h3>${p.lines.map(l=>`<p class="hb-sub">${fill(l,o)}</p>`).join("")}</div>`;},
  inside(){return "";},
  colo(p,o){return `<div class="hb-center hb-end"><p>${L("Art by {Kid}.","Dibujos de {Kid}.").replace("{Kid}",esc(o.Kid))}</p><p class="hb-c">${L("Book design","Diseño del libro")} © ${new Date().getFullYear()} Chimney Books</p><p class="hb-mark">Chimney Books</p></div>`;}
};
/* The book of a family's own art. pcs: [{url, ar (width over height), c, c2, title, line, said, note}], at = the piece on the cover.
   Pages face each other as they will in the printed book: page 1 is a right-hand page beside the inside of the cover. */
function build(pcs,at){
  const wear=dress(pcs);pcs=pcs.map((x,i)=>Object.assign({},x,{b:wear[i]}));const n=pcs.length,pl=plan(n);let k=0,last="";
  const col=x=>{const c=x.c&&x.c!==last?x.c:x.c2&&x.c2!==last?x.c2:x.c||"blue";last=c;return c;};
  const next=()=>{const x=pcs[k++];return Object.assign({t:"piece",own:true,n:k},x,{c:col(x),said:x.said?`\u201c${x.said}\u201d`:""});};
  const cnt=L(`${n} piece${n===1?"":"s"} of art`,`${n} dibujo${n===1?"":"s"}`),flat=[{t:"first",lines:["{Grade}",cnt]}];
  for(let i=0;i<pl.one;i++)flat.push(next());
  for(let i=0;i<pl.two;i++)flat.push({t:"duo",a:next(),b:next()});
  flat.push(...open(pl.room,pcs));
  flat.push({t:"first",title:L("That\u2019s all for now, {Kid}.","Eso es todo por ahora, {Kid}."),lines:[L("Leave the crayons out.","No guardes los crayones.")]},{t:"colo"});
  const c=pcs[at]||pcs[0]||{},said=c.said||(pcs.find(x=>x.said)||{}).said,sp=[[{t:"back",quote:said?`\u201c${said}\u201d`.replace(/[{}]/g,""):L("A year of art, kept for good.","Un año de dibujos, para siempre."),who:said?L("{Kid}, age {Age}","{Kid}, {Age} años"):"{Grade}",own:true},Object.assign({},c,{t:"cover",own:false,title:"",said:"",by:L("{Grade}, by {Kid}, age {Age}","{Grade}, por {Kid}, {Age} años")})],[{t:"inside"},flat[0]]];
  for(let i=1;i<flat.length;i+=2)sp.push([flat[i],flat[i+1]||{t:"inside"}]);
  return {title:L("{Kid}\u2019s Year in Art","El año de {Kid} en dibujos"),styles:STYLES,pages,face:true,count:flat.length,flat,spreads:sp};}

/* After a page is drawn: words shrink only if they must, and the art takes all the room that's left. Returns the smallest type size used, 1 = full size. */
function fit(root){let least=1;
  root.querySelectorAll(".ab-piece,.ab-cover").forEach(f=>{const pg=f.closest(".hb-pg"),art=f.querySelector(".ab-kid")||f.querySelector(".ab-art");if(!pg||!art)return;const W=pg.clientWidth;if(!W)return;
    const cs=getComputedStyle(f),rest=[...f.children].filter(x=>x!==art&&getComputedStyle(x).position!=="absolute"),cap=f.querySelector("figcaption"),side=cs.flexDirection!=="column",gap=parseFloat(cs.rowGap)||0;
    f.style.removeProperty("--k");f.style.removeProperty("--mh");
    const box=f.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),used=()=>rest.reduce((s,x)=>{const c=getComputedStyle(x);return s+x.offsetHeight+parseFloat(c.marginTop)+parseFloat(c.marginBottom);},0)+gap*rest.length;
    let k=1;const min=parseFloat(cs.getPropertyValue("--least"))||44;
    if(side){while(cap&&k>.5&&(cap.scrollHeight>box+1)){k-=.04;f.style.setProperty("--k",k.toFixed(2));}least=Math.min(least,k);return;}
    while(k>.5&&box-used()<min/100*W){k-=.04;f.style.setProperty("--k",k.toFixed(2));}
    least=Math.min(least,k);f.style.setProperty("--mh",Math.max(20,(box-used())/W*100).toFixed(2)+"cqw");});
  return least;}

/* small live covers to choose a look from */
const picker=(book,o,base,cur)=>`<div class="ab-pick" role="group" aria-label="${L("Pick a style","Elige un estilo")}"><p>${L("Pick a style","Elige un estilo")}</p><div>${STYLES.map(s=>`<button type="button" data-look="${s[0]}" aria-pressed="${s[0]===cur}"><span class="ab-mini hb-${s[0]}" aria-hidden="true"><span class="hb-pg r t-cover">${pages.cover(book.spreads[0][1],o,{book,base,style:s[0]})}</span></span><b>${L(s[1],s[2])}</b></button>`).join("")}</div>${faceBox(o,cur)}</div>`;
/* the row that asks for the face, under the covers, only while that look is chosen */
function faceBox(o,cur){const P=window.HHPhotos,p=P&&P.get(FACE.k);if(!P)return "";if(P.at!==ID){P.at=ID;P.use(ID,[FACE]);}
  return `<div class="ab-own"${cur==="hold"?"":" hidden"}>${p?`<img src="${esc(p.url)}" alt="">`:""}<div><p>${p?L(`${esc(o.Kid)} is in the costume.`,`${esc(o.Kid)} ya tiene su disfraz.`):L(`Put ${esc(o.Kid)}\u2019s real face in the costumes.`,`Pon la cara de ${esc(o.Kid)} en los disfraces.`)}</p><small>${p&&p.level?esc(p.text):p?"":L("One photo, looking at the camera. It stays on your device.","Una foto mirando a la cámara. Se queda en tu dispositivo.")}</small><span><button type="button" class="btn${p?" ghost":""}" data-face="tap">${p?L("Move it","Moverla"):L("Add a photo","Agregar una foto")}</button>${p?`<button type="button" class="linkish" data-face="change">${L("Another photo","Otra foto")}</button><button type="button" class="linkish" data-face="remove">${L("Take it out","Quitarla")}</button>`:""}</span></div></div>`;}
const ID="fridge-gallery",onFace=b=>{const a=b.dataset.face,P=window.HHPhotos;if(a==="remove")P.remove(FACE.k);else P[a](FACE);};
window.HHArtBook={STYLES,COL,MAX,has,plan,pages,boards,build,fit,picker,onFace,suit,HOLD,mug:""};
})();
