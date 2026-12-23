/* Hero House book templates.
   Renders a finished example book as HTML spreads, in two styles (Crayon, Classic).
   The same pages serve the Look inside viewer, the "try it with your photos" preview and the print export.
   A book's content lives in assets/books/<gift>/book.js as window.HHBooks[<gift>]. */
(function(){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fill=(s,o)=>String(s==null?"":s).replace(/\{(\w+)\}/g,(m,k)=>k in o?esc(o[k]):m);
const STYLES=[["crayon","Crayon"],["classic","Classic"]];
const es=()=>document.documentElement.lang==="es";

/* Crayon doodles laid over a customer's own photo in the preview.
   They sit near the edges so they work on any picture. In a real book an artist draws them to fit the photo. */
const C={red:"#e5432d",yel:"#f4b400",blue:"#2f6fd6",green:"#2fa84f",pink:"#e8589e",orange:"#f07b1d"};
const star=(x,y,r,c)=>{let d="";for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,rr=i%2?r*.45:r;d+=(i?"L":"M")+(x+rr*Math.cos(a)).toFixed(1)+" "+(y+rr*Math.sin(a)).toFixed(1);}return `<path d="${d}Z" fill="none" stroke="${c}"/>`;};
const heart=(x,y,s,c)=>`<path d="M${x} ${y+s*.9}C${x-s*1.4} ${y} ${x-s*.7} ${y-s*.9} ${x} ${y-s*.2}C${x+s*.7} ${y-s*.9} ${x+s*1.4} ${y} ${x} ${y+s*.9}Z" fill="none" stroke="${c}"/>`;
const sun=(x,y,r)=>{let d=`<circle cx="${x}" cy="${y}" r="${r}" fill="${C.yel}" fill-opacity=".35" stroke="${C.yel}"/>`;for(let i=0;i<10;i++){const a=Math.PI/5*i;d+=`<path d="M${(x+Math.cos(a)*r*1.35).toFixed(1)} ${(y+Math.sin(a)*r*1.35).toFixed(1)}L${(x+Math.cos(a)*r*1.9).toFixed(1)} ${(y+Math.sin(a)*r*1.9).toFixed(1)}" stroke="${C.orange}"/>`;}return d;};
const word=(x,y,t,c,sz,rot)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${sz}" transform="rotate(${rot||0} ${x} ${y})">${esc(t)}</text>`;
const DOODLES=[
  o=>sun(14,13,6.5)+word(50,15,"MY "+String(o.Rel).toUpperCase(),C.blue,11,-3)+heart(86,14,3.4,C.red)+heart(92,24,2.4,C.pink)+star(8,84,4,C.green)+star(91,80,3.4,C.yel),
  o=>word(10,16,"YUM!",C.red,12,-8)+`<path d="M70 20c-3-4 3-6 0-10M78 20c-3-4 3-6 0-10M86 20c-3-4 3-6 0-10" fill="none" stroke="${C.orange}"/>`+star(9,86,3.5,C.yel)+star(90,88,3,C.blue)+heart(92,50,2.6,C.pink),
  o=>sun(86,13,5.5)+`<path d="M2 92q6-5 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0" fill="none" stroke="${C.blue}"/><path d="M12 80q5-5 10 0q-5 5-10 0l-3 -3v6z" fill="none" stroke="${C.orange}"/>`+word(8,18,"SPLASH!",C.blue,10,-6),
  o=>`<path d="M84 8a9 9 0 1 0 6 15a7 7 0 1 1 -6 -15z" fill="${C.yel}" fill-opacity=".35" stroke="${C.yel}"/>`+word(10,18,"Zzz",C.blue,12,-8)+star(30,10,3,C.yel)+star(66,9,2.4,C.yel)+star(8,40,2.2,C.yel)+heart(90,86,3,C.red)
];
/* The same crayon around a family's own photo, in a book they fill in themselves (kidArt): nothing that only fits one kind of picture, and the word is theirs. */
const crayonWord=(w,y,c,rot)=>{w=String(w||"").trim();if(!w)return "";const n=[...w].length;return word(6,y,w,c,Math.min(12,70/(n*.56)).toFixed(1),rot);};
const MINE=[
  w=>sun(87,13,5.5)+crayonWord(w,16,C.blue,-2)+heart(8,30,3,C.red)+heart(13,40,2,C.pink)+star(8,86,4,C.green)+star(91,84,3.4,C.yel),
  w=>star(90,12,4,C.yel)+star(80,9,2.4,C.orange)+crayonWord(w,17,C.red,-4)+star(8,88,3.4,C.yel)+star(91,88,3,C.blue)+heart(92,28,2.6,C.pink),
  w=>sun(87,13,5.5)+crayonWord(w,17,C.blue,-3)+star(8,87,3.4,C.green)+heart(17,91,2.4,C.red)+heart(92,86,3,C.pink),
  w=>`<path d="M88 7a9 9 0 1 0 6 15a7 7 0 1 1 -6 -15z" fill="${C.yel}" fill-opacity=".35" stroke="${C.yel}"/>`+crayonWord(w,18,C.yel,-4)+star(70,9,2.4,C.yel)+star(8,40,2.2,C.yel)+star(92,40,2.2,C.yel)+heart(91,88,3,C.red)
];
/* White-ink doodles for grown-up books (book.doodles:"ink"): hearts, sparkles, a moon. No words. */
const W="#ffffff";
const spark=(x,y,r)=>`<path d="M${x} ${y-r}L${x} ${y+r}M${x-r} ${y}L${x+r} ${y}M${x-r*.6} ${y-r*.6}L${x+r*.6} ${y+r*.6}M${x-r*.6} ${y+r*.6}L${x+r*.6} ${y-r*.6}" stroke="${W}"/>`;
const INK=[
  o=>heart(50,14,3.2,W)+spark(40,10,1.6)+spark(60,9,1.3)+`<path d="M84 18q-6 8 -14 9m14 -9l-1 4m1 -4l-4 0" fill="none" stroke="${W}"/>`+spark(10,88,1.8),
  o=>`<path d="M14 24c-3-4 3-6 0-10M20 24c-3-4 3-6 0-10" fill="none" stroke="${W}"/>`+heart(88,16,2.8,W)+spark(80,10,1.4)+spark(90,86,1.6),
  o=>`<circle cx="14" cy="14" r="4" fill="none" stroke="${W}"/>`+[0,1,2,3,4,5,6,7].map(i=>{const a=Math.PI/4*i;return `<path d="M${(14+Math.cos(a)*5.5).toFixed(1)} ${(14+Math.sin(a)*5.5).toFixed(1)}L${(14+Math.cos(a)*8).toFixed(1)} ${(14+Math.sin(a)*8).toFixed(1)}" stroke="${W}"/>`;}).join("")+heart(50,28,2.6,W)+`<path d="M88 40q-6 20 0 40" fill="none" stroke="${W}" stroke-dasharray="1.6 2.4"/>`,
  o=>`<path d="M86 8a8 8 0 1 0 5 13a6 6 0 1 1 -5 -13z" fill="none" stroke="${W}"/>`+spark(70,10,1.3)+spark(92,32,1.2)+spark(60,18,1)+heart(48,36,2.6,W)
];
const doodle=(slot,o,set,w)=>{const ink=set==="ink",D=ink?INK:w!==undefined?MINE:DOODLES;return `<svg class="hb-doodle${ink?" ink":""}" viewBox="0 0 100 100" aria-hidden="true"><defs><filter id="hbcr${slot}"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="${slot+3}"/><feDisplacementMap in="SourceGraphic" scale="${ink?.5:1.1}"/></filter></defs><g filter="url(#hbcr${slot})" stroke-width="${ink?.7:1.1}" stroke-linecap="round" stroke-linejoin="round">${D[slot%D.length](D===MINE?w:o)}</g></svg>`;};

/* ---------- the customer's own answers and photos ----------
   For a gift with own:true every answer, caption and photo page is a spot people can fill themselves (see "spots" in tools/print/README.md).
   spots(book, spanish book) names each spot on the pages of both and returns the list, so the questions live in one place: the book itself. */
const unq=t=>String(t||"").replace(/^[\u201c"]|[\u201d"]$/g,"");
function spots(book,sp){if(book.kidArt)return kidSpots(book,sp);const S={cover:[],pics:[],a:[],b:[]},E=(i,j)=>sp&&sp.spreads[i]&&sp.spreads[i][j]||{},key=(p,e,f,k)=>{p[f]=k;e[f]=k;return k;};
  const ask=(who,k,q,qe,a,ae,max)=>S[/\{A\}/.test(who)?"a":"b"].push({k,max,who,wrap:true,name:q,nameEs:qe,note:"",noteEs:"",def:unq(a),defEs:unq(ae)});
  book.spreads.forEach((s,i)=>s.forEach((p,j)=>{const e=E(i,j),id=`${i}${"lr"[j]}`;
    if(p.t==="cover")S.cover.push({k:key(p,e,"pk","cover"),src:p.art,ratio:1,inch:6,name:"A photo on the cover",nameEs:"Una foto en la portada",note:"The two of you. Leave it out and the drawing stays.",noteEs:"Ustedes dos. Si la dejas vacía, se queda el dibujo."});
    if(p.t==="back")S.cover.push({k:key(p,e,"wk","back"),max:120,wrap:true,name:"The line on the back cover",nameEs:"La frase de la contraportada",note:"Something one of you said that sounds just like you.",noteEs:"Algo que uno de ustedes dijo y que suena a ustedes.",def:unq(p.quote),defEs:unq(e.quote)});
    if(p.t==="photo"){S.pics.push({k:key(p,e,"pk","p"+id),ratio:1,inch:8.75,src:p.src,name:`Photo page ${p.slot+1}`,nameEs:`Página de foto ${p.slot+1}`,note:"It fills the whole page.",noteEs:"Llena toda la página."});
      if(p.cap)S.pics.push({k:key(p,e,"wk","c"+id),max:34,name:"The words under it",nameEs:"Las palabras de abajo",note:"A few words are enough.",noteEs:"Con pocas palabras basta.",def:p.cap,defEs:e.cap});}
    if(p.t==="art")S.pics.push({k:key(p,e,"pk","d"+id),ratio:1,inch:7.2,art:true,src:p.src,name:"A photo instead of this drawing",nameEs:"Una foto en lugar de este dibujo",note:"Leave it out and the drawing stays.",noteEs:"Si la dejas vacía, se queda el dibujo."});
    if(p.t==="side")ask(p.who,key(p,e,"wk","s"+id),p.q,e.q,p.a,e.a,240);
    if(p.t==="pair")p.ans.forEach((x,n)=>{x[2]="q"+id+n;const y=(e.ans||[])[n]||[];y[2]=x[2];ask(x[0],x[2],p.q,e.q,x[1],y[1],120);});}));
  const back=S.cover.find(x=>x.k==="back"),tell=S.a.find(x=>x.def.indexOf(back?back.def:"\u0000")===0);if(back&&tell)back.from=tell.k; /* their own secret, once they write it, is a better back cover than ours */
  S.cover.sort((x,y)=>(y.ratio||0)-(x.ratio||0));
  return Object.entries(S).flatMap(([grp,l])=>l.map(x=>Object.assign(x,{grp})));}
/* A child's book about somebody (kidArt): their answers, their drawings and the family's photos. An empty drawing page is printed as a frame to draw in, so nothing of ours ever stands in for the child's.
   opt = may stay empty (it is left out), keep = our words may stay. */
function kidSpots(book,sp){const S={cover:[],a:[],draw:[],pics:[]},Q=[],E=(i,j)=>sp&&sp.spreads[i]&&sp.spreads[i][j]||{},key=(p,e,f,k)=>{p[f]=k;e[f]=k;return k;},
    D={chip:"Their drawing",chipEs:"Su dibujo"},next=(b,i,j)=>{const x=b&&b.spreads[i]&&b.spreads[i][1-j];return x&&x.q||"";};
  /* {NQ} in a name is the question on the facing page, theirs if they changed it */
  book.spreads.forEach((s,i)=>s.forEach((p,j)=>{const e=E(i,j),id=`${i}${"lr"[j]}`,near={nq:`q${i}${"rl"[j]}`,q:next(book,i,j),qe:next(sp,i,j)};
    if(p.t==="cover")S.cover.push(Object.assign({k:key(p,e,"pk","cover"),src:p.art,ratio:1,inch:6,must:true,name:"{Kid}\u2019s drawing of {Rel}",nameEs:"El dibujo que {Kid} hizo de {Rel}",note:"Take a photo of the paper in daylight. A photo of the two of them works too.",noteEs:"Toma una foto del papel con luz de día. También sirve una foto de los dos."},D));
    if(p.t==="back")S.cover.push({k:key(p,e,"wk","back"),max:120,wrap:true,name:"The line on the back cover",nameEs:"La frase de la contraportada",note:"Leave it empty and we use what {Kid} said about how much they love {Rel}.",noteEs:"Si la dejas vacía, usamos lo que {Kid} dijo sobre cuánto quiere a {Rel}.",def:unq(p.quote),defEs:unq(e.quote)});
    if(p.t==="qa"){Q.push({k:key(p,e,"qk","q"+id),max:80,keep:true,name:"The question",nameEs:"La pregunta",note:"Ask it your own way, or ask something else.",noteEs:"Pregúntalo a tu manera, o pregunta otra cosa.",def:p.q,defEs:e.q});
      S.a.push({k:key(p,e,"wk","s"+id),qk:p.qk,max:p.big?110:200,wrap:true,name:p.q,nameEs:e.q,note:"",noteEs:"",def:unq(p.a),defEs:unq(e.a)});}
    if(p.t==="art"||p.t==="hand"){const h=p.t==="hand";p.blank=e.blank=true;S.draw.push(Object.assign({k:key(p,e,"pk",h?"hand":"d"+id),src:p.src,ratio:1,inch:h?5.8:7.2,art:true},near,{
      name:h?"{Kid}\u2019s handprint":`The drawing next to \u201c{NQ}\u201d`,nameEs:h?"La mano de {Kid}":`El dibujo junto a \u201c{NQ}\u201d`,
      note:h?"Paint or a pencil outline. Leave it out and the page is left open for {Kid} to trace a hand in the real book.":"A drawing or a photo. Leave it out and the page has an empty frame for {Kid} to draw in.",
      noteEs:h?"Con pintura o el contorno a lápiz. Si la dejas vacía, la página queda libre para que {Kid} trace su mano en el libro.":"Un dibujo o una foto. Si lo dejas vacío, la página lleva un marco para que {Kid} dibuje ahí."},h?{chip:"Their hand",chipEs:"Su mano"}:D));}
    if(p.t==="photo"){S.pics.push({k:key(p,e,"pk","p"+id),...near,ratio:1,inch:8.75,src:p.src,name:"The photo next to \u201c{NQ}\u201d",nameEs:"La foto junto a \u201c{NQ}\u201d",note:"It fills the whole page. We draw a few crayon stars and hearts around the edge.",noteEs:"Llena toda la página. Le dibujamos unas estrellas y corazones de crayón en la orilla."});
      S.pics.push({k:key(p,e,"dk","w"+id),max:14,opt:true,name:"A crayon word on that photo",nameEs:"Una palabra en crayón sobre esa foto",note:"Leave it empty for no word.",noteEs:"Déjala vacía si no quieres palabra.",def:p.word,defEs:e.word});
      if(p.cap)S.pics.push({k:key(p,e,"wk","c"+id),max:34,keep:true,name:"The words under that photo",nameEs:"Las palabras debajo de esa foto",note:"Leave it empty to keep ours.",noteEs:"Déjalas vacías para conservar las nuestras.",def:p.cap,defEs:e.cap});}
    if(p.t==="end"&&p.when)S.a.push({k:key(p,e,"wk","when"),max:70,opt:true,name:"Last page: where and when they told you",nameEs:"Última página: dónde y cuándo te lo dijo",note:"Leave it empty and the line is left out.",noteEs:"Si la dejas vacía, no sale.",def:p.when,defEs:e.when});}));
  const back=S.cover.find(x=>x.k==="back"),tell=back&&S.a.find(x=>x.def===back.def);if(tell)back.from=tell.k;
  return Object.entries(S).flatMap(([grp,l])=>l.map(x=>Object.assign(x,{grp}))).concat(Q);}
const say=(ctx,k,t,o)=>ctx.own&&k?ctx.own.words(k,o):fill(t,o);
/* long answers (or big print) shrink until the page has room for them; returns the smallest size used, 1 = full size */
function fit(root){let least=1;root.querySelectorAll(".hb-qa,.hb-back").forEach(q=>{const pg=q.closest(".hb-pg").getBoundingClientRect(),as=[...q.querySelectorAll(".hb-a,.hb-pull")];if(!as.length||!pg.height)return;
  const m=q.closest(".hb-classic")&&q.matches(".hb-qa")?.115:.055,kids=[...q.children].filter(x=>x.offsetHeight),over=()=>kids[0].getBoundingClientRect().top<pg.top+pg.height*m||kids[kids.length-1].getBoundingClientRect().bottom>pg.bottom-pg.height*m;
  as.forEach(a=>a.style.fontSize="");const px=as.map(a=>parseFloat(getComputedStyle(a).fontSize));let k=1;while(k>.45&&over()){k-=.04;as.forEach((a,i)=>a.style.fontSize=(px[i]*k/pg.width*100).toFixed(3)+"cqw");}least=Math.min(least,k);});return least;}
const pic=(ctx,k,h,o)=>ctx.own&&k?ctx.own.photo(k,h,o):h;
/* own.real: this is the customer's book, not our finished example, so an empty spot in a child's book shows as empty */
const bare=(ctx,k)=>!!(ctx.own&&ctx.own.real&&ctx.book.kidArt&&k&&!ctx.own.url(k));
const blank=(cls,t)=>`<span class="hb-blank ${cls}"><em>${t}</em></span>`;

/* ---------- page templates ---------- */
function photoSrc(p,ctx){const mine=ctx.own&&p.pk&&ctx.own.url(p.pk);if(mine)return {src:mine,mine:true};const u=ctx.photos&&ctx.photos[p.slot];return u?{src:u,mine:true}:{src:ctx.base+p.src+".webp",mine:false};}
const T={
  cover(p,o,ctx){const own=ctx.own&&p.pk&&ctx.own.url(p.pk),d=own?own:ctx.drawing?ctx.drawing:ctx.base+p.art+".webp";
    const T=fill(ctx.book.title,o),no=bare(ctx,p.pk);
    return `<div class="hb-cover${T.length>30?" long":""}"><h3 class="hb-booktitle">${T}</h3><div class="hb-window">${pic(ctx,p.pk,no?blank("",es()?`Aquí va el dibujo de ${fill("{Kid}",o)}`:`${fill("{Kid}",o)}\u2019s drawing goes here`):`<img src="${esc(d)}" alt="${own||ctx.drawing?"Your picture on the cover":esc(fill(p.alt||"A child's crayon drawing of Dad with the child on his shoulders",o))}">`,o)}</div><p class="hb-by">${fill(p.by,o)}</p></div>`;},
  back(p,o,ctx){return `<div class="hb-back"><p class="hb-pull">${say(ctx,p.wk,p.quote,o)}</p><p class="hb-pullwho">${fill(p.who,o)}</p><p class="hb-mark">Hero House Books</p></div>`;},
  title(p,o,ctx){return `<div class="hb-center${ctx.ded?" has-ded":""}"><h3 class="hb-booktitle">${fill(ctx.book.title,o)}</h3><p class="hb-sub">${fill(p.sub,o)}</p>${ctx.ded?`<figure class="hb-ded"><img src="${esc(ctx.ded)}" alt="Your handwritten note"></figure>`:""}</div>`;},
  note(p,o){return `<div class="hb-center hb-note">${p.lines.map(l=>`<p>${fill(l,o)}</p>`).join("")}</div>`;},
  qa(p,o,ctx){return `<div class="hb-qa${p.big?" big":""}"><p class="hb-q">${say(ctx,p.qk,p.q,o)}</p><p class="hb-a">${say(ctx,p.wk,p.a,o)}</p>${p.two?`<p class="hb-q">${fill(p.two.q,o)}</p><p class="hb-a">${fill(p.two.a,o)}</p>`:""}</div>`;},
  art(p,o,ctx){const u=ctx.own&&p.pk&&ctx.own.url(p.pk);if(p.blank&&bare(ctx,p.pk))return `<figure class="hb-art">${pic(ctx,p.pk,blank("",es()?`${fill("{Kid}",o)}, dibuja aquí.`:`${fill("{Kid}",o)}, draw it here.`),o)}</figure>`;
    return `<figure class="hb-art${u?" mine":""}${p.full?" full":""}${p.portrait?" portrait":""}${p.tilt?" tilt-"+p.tilt:""}">${pic(ctx,p.pk,`<img src="${u?esc(u):ctx.base+fill(p.src,o)+".webp"}" alt="${u?(es()?"Tu foto":"Your photo"):esc(fill(p.alt,o))}" loading="lazy" decoding="async">`,o)}</figure>`;},
  /* Story pages: read-aloud text, one thought to a line, with an optional small picture on top (img). big = a page that holds one moment.
     The lines are ours, not the customer's, so they may carry <i>; names go through fill() and are escaped there. */
  tale(p,o,ctx){return `<div class="hb-tale${p.big?" big":""}${p.img?" has-img":""}">${p.img?`<img class="${p.tallImg?"tall":""}" src="${ctx.base}${fill(p.img,o)}.webp" alt="" loading="lazy" decoding="async">`:""}${p.lines.map(l=>`<p>${fill(l,o)}</p>`).join("")}</div>`;},
  /* Look How Far: one year on one page, the photo with a line under it; and an empty frame. With a slot it holds a photo the family sends; without one it stays empty on purpose. */
  snap(p,o,ctx){const s=photoSrc(p,ctx);return `<figure class="hb-snap"><img src="${esc(s.src)}" alt="${s.mine?"Your photo":esc(fill(p.alt,o))}" loading="lazy" decoding="async"><figcaption><b>${fill(p.year,o)}</b>${fill(p.text,o)}</figcaption></figure>`;},
  frame(p,o,ctx){const u=p.slot!==undefined&&ctx.photos&&ctx.photos[p.slot];return `<figure class="hb-frame-empty"><div>${u?`<img src="${esc(u)}" alt="Your photo">`:p.sub?`<span>${fill(p.sub,o)}</span>`:""}</div><figcaption>${fill(p.cap,o)}</figcaption></figure>`;},
  photo(p,o,ctx){const s=photoSrc(p,ctx),no=!s.mine&&bare(ctx,p.pk);return `<figure class="hb-photo${s.mine?" mine":""}">${pic(ctx,p.pk,no?blank("wide",es()?"Aquí va tu foto":"Your photo goes here"):`<img src="${esc(s.src)}" alt="${s.mine?(es()?"Tu foto":"Your photo"):esc(fill(p.alt,o))}" loading="lazy" decoding="async">`,o)}${s.mine?doodle(p.slot,o,ctx.book.doodles,ctx.own&&p.dk?ctx.own.has(p.dk):undefined):""}${p.cap?`<figcaption>${say(ctx,p.wk,p.cap,o)}</figcaption>`:""}</figure>`;},
  hand(p,o,ctx){const u=ctx.own&&p.pk&&ctx.own.url(p.pk);return `<figure class="hb-hand">${pic(ctx,p.pk,p.blank&&bare(ctx,p.pk)?blank("",es()?`${fill("{Kid}",o)}, pon tu mano aquí y traza el contorno.`:`${fill("{Kid}",o)}, put your hand here and trace around it.`):`<img src="${u?esc(u):ctx.base+p.src+".webp"}" alt="${u?(es()?"Tu foto":"Your photo"):"A child's blue paint handprint"}" loading="lazy" decoding="async">`,o)}<figcaption>${fill(p.cap,o)}</figcaption></figure>`;},
  reply(p,o){return `<div class="hb-reply"><h4>${fill(p.title,o)}</h4><p class="hb-sub">${fill(p.sub,o)}</p><div class="hb-lines"></div></div>`;},
  /* Two Sides: one partner's answer on a page, the other's on the facing page. */
  side(p,o,ctx){return `<div class="hb-qa hb-side"><p class="hb-who">${fill(p.who,o)}</p><p class="hb-q">${fill(p.q,o)}</p><p class="hb-a">${say(ctx,p.wk,p.a,o)}</p></div>`;},
  /* Two Sides: a short question with both answers on one page. */
  pair(p,o,ctx){return `<div class="hb-qa hb-pair"><p class="hb-q">${fill(p.q,o)}</p>${p.ans.map(x=>`<p class="hb-who">${fill(x[0],o)}</p><p class="hb-a">${say(ctx,x[2],x[1],o)}</p>`).join("")}</div>`;},
  /* Year You Were: a keepsake card of that year's facts (height, teeth, best friend). */
  stats(p,o){return `<div class="hb-stats"><h4>${fill(p.title,o)}</h4><dl>${p.rows.map(r=>`<dt>${fill(r[0],o)}</dt><dd>${fill(r[1],o)}</dd>`).join("")}</dl></div>`;},
  /* Grandpa's Stories: a chapter opener with a voice code, and plain story pages. */
  chapter(p,o){return `<div class="hb-chapter"><p class="hb-chn">${fill(p.n,o)}</p><h4>${fill(p.title,o)}</h4>${(p.paras||[]).map(x=>`<p>${fill(x,o)}</p>`).join("")}<div class="hb-voice"><span class="hb-qr" aria-hidden="true"></span><span>${es()?"Escanea para oírlo":"Scan to hear it told"}</span></div></div>`;},
  story(p,o){return `<div class="hb-story">${p.paras.map(x=>`<p>${fill(x,o)}</p>`).join("")}</div>`;},
  family(p,o){return `<div class="hb-family"><h4>${fill(p.title,o)}</h4><p class="hb-sub">${fill(p.sub,o)}</p><div class="hb-tree"><span></span><span></span><span></span><span></span><span></span><span></span></div><div class="hb-lines"></div></div>`;},
  /* My First Art Book: one framed piece with its title, month and the artist's words; and a back-of-book index. */
  piece(p,o,ctx){return `<figure class="hb-piece${p.full?" full":""}"><div class="hb-frame"><img src="${ctx.base}${p.src}.webp" alt="${esc(fill(p.title,o))}, a child's artwork" loading="lazy" decoding="async"></div><figcaption><b>${fill(p.title,o)}</b><span>${fill(p.when,o)}</span><em>${fill(p.said,o)}</em>${p.note?`<small class="hb-note">${fill(p.note,o)}</small>`:""}</figcaption></figure>`;},
  index(p,o){return `<div class="hb-index"><h4>${fill(p.title,o)}</h4><ol>${p.items.map(x=>`<li>${fill(x,o)}</li>`).join("")}</ol></div>`;},
  /* From All of Us: signed notes as little cards, a section opener, a "what we'll miss" tally and a page of names. */
  notes(p,o){return `<div class="hb-notes n${p.items.length}">${p.items.map((x,i)=>`<div class="hb-card c${i}"><p>${fill(x[0],o)}</p><span>${fill(x[1],o)}</span></div>`).join("")}</div>`;},
  section(p,o){return `<div class="hb-center hb-section"><h4>${fill(p.title,o)}</h4><p class="hb-sub">${fill(p.sub,o)}</p></div>`;},
  tally(p,o){const max=Math.max(...p.rows.map(r=>r[1]));return `<div class="hb-tally"><h4>${fill(p.title,o)}</h4><p class="hb-sub">${fill(p.sub,o)}</p><ul>${p.rows.map(r=>`<li><span>${fill(r[0],o)}</span><i style="width:${Math.round(r[1]/max*100)}%"></i><b>${r[1]}</b></li>`).join("")}</ul></div>`;},
  sigs(p,o){return `<div class="hb-sigs"><h4>${fill(p.title,o)}</h4><ul>${p.names.map((n,i)=>`<li class="s${i%5}">${fill(n,o)}</li>`).join("")}</ul></div>`;},
  /* Family Epic: a comic page of 1 to 4 panels (caption box, speech bubbles, sound effect) and a cast page. */
  panels(p,o,ctx){return `<div class="hb-panels n${p.items.length}">${p.items.map(x=>`<div class="hb-panel${x.wide?" wide":""}${x.tall?" tall":""}"><img src="${ctx.base}${x.src}.webp" alt="" loading="lazy" decoding="async">${x.cap?`<p class="hb-cap">${fill(x.cap,o)}</p>`:""}${(x.say||[]).map((s,i)=>`<p class="hb-bub b${i}"><b>${fill(s[0],o)}</b>${fill(s[1],o)}</p>`).join("")}${x.sfx?`<span class="hb-sfx">${fill(x.sfx,o)}</span>`:""}</div>`).join("")}</div>`;},
  cast(p,o,ctx){return `<div class="hb-cast"><h4>${fill(p.title,o)}</h4><ul>${p.items.map(x=>`<li><span class="hb-face" aria-hidden="true">${x[3]?`<img src="${ctx.base}${x[3]}.webp" alt="">`:""}</span><div><b>${fill(x[0],o)}</b><em>${fill(x[1],o)}</em><small>${fill(x[2],o)}</small></div></li>`).join("")}</ul></div>`;},
  end(p,o,ctx){return `<div class="hb-center hb-end">${p.lines.map(l=>`<p>${fill(l,o)}</p>`).join("")}${p.when&&!(window.HHPrintRun&&ctx.own&&!ctx.own.has(p.wk))?`<p>${say(ctx,p.wk,p.when,o)}</p>`:""}<p class="hb-mark">Hero House Books</p></div>`;}
};
function pageHtml(p,o,ctx,side){return `<div class="hb-pg ${side} t-${p.t}">${(T[p.t]||T.note)(p,o,ctx)}</div>`;}
function spreadHtml(book,i,o,ctx){const s=book.spreads[i];return `<div class="hb-spread${i===0?" is-cover":""}">${pageHtml(s[0],o,ctx,"l")}${pageHtml(s[1],o,ctx,"r")}</div>`;}
const label=i=>i===0?(es()?"Portada":"Cover"):es()?`Páginas ${i*2-1} y ${i*2}`:`Pages ${i*2-1} and ${i*2}`;

/* ---------- viewer ---------- */
function mount(el,opt){
  const book=opt.book,n=book.spreads.length;
  const ctx={book,base:opt.base,photos:[],drawing:null,ded:null,own:opt.own||null};
  const styles=book.styles||STYLES;let i=0,o=opt.vars(),style=styles[0][0];
  el.classList.add("hb");
  el.innerHTML=`<div class="hb-stage" tabindex="0" aria-roledescription="book" aria-label="Sample book, use the arrow keys to turn pages"><div class="hb-book hb-${style}" aria-live="polite"></div>
    <button type="button" class="look-nav prev" aria-label="Previous pages">&#8249;</button><button type="button" class="look-nav next" aria-label="Next pages">&#8250;</button></div>
   <div class="look-bar"><span class="hb-count"></span><div class="hb-jump" role="group" aria-label="Go to pages">${book.spreads.map((_,k)=>`<button type="button" data-i="${k}">${k===0?(es()?"Portada":"Cover"):k*2-1}</button>`).join("")}</div></div>`;
  const pg=el.querySelector(".hb-book"),cnt=el.querySelector(".hb-count"),jump=[...el.querySelectorAll(".hb-jump button")],stage=el.querySelector(".hb-stage");
  /* phones (and narrow columns) show one page at a time; the page turns over from the spine.
     p counts single pages: 0 = cover, then 2k-1 and 2k are the left and right pages of spread k. */
  /* Dec 21 (Jian): phones keep the open two-page book too, with a Full screen button; single-page mode stays off */
  let one=false,p=0;const P=1+2*(n-1);
  const sp2p=k=>k===0?0:2*k-1,p2sp=q=>Math.ceil(q/2);
  /* opt.note: one line under the book when a choice (a cat, a brother) has words but no pictures yet */
  const noteEl=document.createElement("p");noteEl.className="hb-artnote";noteEl.setAttribute("role","status");el.append(noteEl);
  const setNote=()=>{const t=opt.note?opt.note():"";noteEl.textContent=t;noteEl.hidden=!t;};
  function show(){setNote();pg.className=`hb-book hb-${style}`;
    if(one){const s=book.spreads[i],side=p===0?"r":(p%2?"l":"r");pg.innerHTML=`<div class="hb-spread one${p===0?" is-cover":""}">${pageHtml(p===0?s[1]:s[p%2?0:1],o,ctx,side)}</div>`;
      cnt.textContent=p===0?label(0):(es()?`Página ${p} de ${P-1}`:`Page ${p} of ${P-1}`);}
    else{pg.innerHTML=spreadHtml(book,i,o,ctx);fit(pg);cnt.textContent=i===0?label(0):`${label(i)} ${es()?"de":"of"} ${n*2-2}`;}
    jump.forEach((b,k)=>b.setAttribute("aria-current",k===i?"true":"false"));if(opt.onShow)opt.onShow(i);}
  const pages=()=>{const sp=pg.querySelector(".hb-spread");return sp?[...sp.querySelectorAll(":scope > .hb-pg")]:[];};
  const anim=(old,fwd,instant)=>{if(instant||!window.HHMotion)return;const sp=pg.querySelector(".hb-spread");if(!sp)return;
    const ok=one?HHMotion.flip1(sp,old[0],pages()[0],fwd):HHMotion.flip(sp,old,pages(),fwd);if(!ok)HHMotion.turn(pg,fwd);else if(HHMotion.rustle)HHMotion.rustle(opt.mood||((/books\/([^/]+)\//.exec(opt.base||"")||[])[1]));};
  /* go(k): to spread k (cover = 0). step(d): one page on phones, one spread elsewhere */
  const go=(k,instant)=>{k=Math.max(0,Math.min(n-1,k));if(k===i&&(!one||p===sp2p(k)))return;const fwd=one?sp2p(k)>p:k>i,old=pages().map(x=>x.cloneNode(true));i=k;p=sp2p(k);show();anim(old,fwd,instant);};
  const step=(d,instant)=>{if(!one)return go(i+d,instant);const q=Math.max(0,Math.min(P-1,p+d));if(q===p)return;const old=pages().map(x=>x.cloneNode(true));p=q;i=p2sp(q);show();anim(old,d>0,instant);};
  el.querySelector(".prev").onclick=()=>step(-1);el.querySelector(".next").onclick=()=>step(1);
  jump.forEach(b=>b.onclick=()=>go(+b.dataset.i));
  stage.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){step(-1,true);e.preventDefault();}if(e.key==="ArrowRight"){step(1,true);e.preventDefault();}});
  const hook=()=>{if(window.HHMotion){HHMotion.turnGestures(pg,d=>step(d));pg.style.cursor="pointer";if(HHMotion.soundButton&&!el.querySelector(".hb-sound"))el.querySelector(".look-bar").prepend(HHMotion.soundButton());if(HHMotion.fullButton&&!el.querySelector(".hb-full"))el.querySelector(".look-bar").prepend(HHMotion.fullButton(el));}};if(window.HHMotion||document.readyState!=="loading")hook();else document.addEventListener("DOMContentLoaded",hook);
  const slots=book.spreads.flat().filter(p=>p.slot!==undefined).sort((a,b)=>a.slot-b.slot);
  const firstSpread=slot=>book.spreads.findIndex(s=>s.some(p=>p.slot===slot));
  show();
  if(opt.own){const on=()=>{if(!pg.isConnected){document.removeEventListener("hh-photo",on);return;}show();};document.addEventListener("hh-photo",on);}
  return {
    go,get index(){return i;},count:n,slots:slots.length,
    update(){o=opt.vars();show();},
    style(s){style=s;show();},
    photos(files){ctx.photos.forEach(u=>u&&URL.revokeObjectURL(u));ctx.photos=[];[...files].slice(0,slots.length).forEach((f,k)=>ctx.photos[k]=URL.createObjectURL(f));go(firstSpread(0));return ctx.photos.length;},
    drawing(file){if(ctx.drawing)URL.revokeObjectURL(ctx.drawing);ctx.drawing=file?URL.createObjectURL(file):null;go(0);},
    dedication(file){if(ctx.ded)URL.revokeObjectURL(ctx.ded);ctx.ded=file?URL.createObjectURL(file):null;go(1);},
    reset(){ctx.photos.forEach(u=>u&&URL.revokeObjectURL(u));ctx.photos=[];if(ctx.drawing)URL.revokeObjectURL(ctx.drawing);ctx.drawing=null;show();}
  };
}
window.HHBook={spots,fit,mount,spreadHtml,pageHtml,STYLES,label};
})();
