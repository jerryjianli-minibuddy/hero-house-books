/* Hero House Books: the looks of My First Art Book, and the book made from a family's own art.
   One set of page templates draws the sample, the buyer's preview (start.html) and the printer's file (tools/print/art-book.html), so the preview is the book.
   The looks themselves are CSS (assets/artbook.css, one block per look); a template only adds markup a look can't do without, like the newspaper's masthead.
   A new look: a line in STYLES, a block in artbook.css, and a cover in COVERS if the plain one won't do. */
(function(){
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fill=(s,o)=>String(s==null?"":s).replace(/\{(\w+)\}/g,(m,k)=>k in o?esc(o[k]):m);
const es=()=>document.documentElement.lang==="es",L=(a,b)=>es()?b:a;
/* id, name, name in Spanish */
const STYLES=[["crayon","Crayon","Crayón"],["museum","Museum","Museo"],["fridge","Fridge door","El refri"],["press","Front page","Primera plana"],["color","Big color","A todo color"],["classic","Classic","Clásico"]];
const has=s=>STYLES.some(x=>x[0]===s);
/* page color for a piece's main color (names from HHCaps.read), and the ink that reads on it */
const COL={red:["#c93a27","#fff"],orange:["#f3912c","#1f1a17"],yellow:["#ffd23f","#1f1a17"],green:["#1f7d45","#fff"],blue:["#2a62c4","#fff"],purple:["#6d45b0","#fff"],pink:["#f59bbd","#1f1a17"],brown:["#87522f","#fff"],black:["#23242b","#fff"]};
/* the printed cover's back and front board colors */
const BOARDS={crayon:"#ffd447",museum:"#97211f",fridge:"#cfe5de",press:"#f5f1e6",classic:"#1d2a52"};
const boards=(s,p)=>s==="color"?["#ffd23f",(COL[p.c]||COL.blue)[0]]:[BOARDS[s],BOARDS[s]];
const MAXP=40,MAX=2*(MAXP-3);
/* a title page, one piece a page (two a page past 37), open pages up to the printer's 24-page least, an end page and a colophon */
const plan=n=>{const pages=Math.max(24,Math.min(MAXP,n+3+(n+3)%2)),art=pages-3,two=Math.max(0,n-art),one=n-2*two;return {pages,one,two,room:art-one-two};};

/* typed on a phone or by us, quotes print curly */
const curl=t=>String(t==null?"":t).replace(/(^|[\s(\u201c])"/g,"$1\u201c").replace(/"/g,"\u201d").replace(/(^|[\s(\u201c])'/g,"$1\u2018").replace(/'/g,"\u2019");
const T=(p,k,o)=>p.own?esc(curl(p[k])):fill(p[k],o);
const src=(p,ctx)=>p.url?esc(p.url):`${ctx.base}${p.src||p.art}.webp`;
const vars=p=>{const c=COL[p.c]||COL.blue;return `--ar:${(p.ar||1).toFixed(4)};--c:${c[0]};--ink:${c[1]}`;};
const picture=(p,o,ctx,alt)=>`<div class="ab-art"><img src="${src(p,ctx)}" alt="${alt}" decoding="async"></div>`;
const times=o=>L(`The ${esc(o.Kid)} Times`,`El Diario de ${esc(o.Kid)}`);
/* one line of type that stays on one line, whatever the name */
const oneLine=(cls,t,most,room)=>{const n=[...t.replace(/&\w+;|&#\d+;/g,"x")].length;return `<p class="${cls}" style="font-size:${Math.min(most,room/(n*.54)).toFixed(2)}cqw">${t}</p>`;};
const mast=(p,o)=>`<header class="ab-mast" aria-hidden="true">${oneLine("ab-times",times(o),8,84)}<p class="ab-rule"><span>${L("Vol.","Año")} ${esc(o.Age)}</span><span>${p.when?T(p,"when",o):p.n?L("No. ","N.º ")+p.n:esc(o.Grade||"")}</span><span>${L("Price: one hug","Precio: un abrazo")}</span></p></header>`;
const letters=t=>t.replace(/&\w+;|&#\d+;|\S/g,c=>`<i>${c}</i>`).replace(/((?:<i>[^<]*<\/i>)+)/g,'<span class="w">$1</span>');

function piece(p,o,ctx){
  const t=T(p,"title",o),line=p.line?T(p,"line",o):p.when?T(p,"when",o):"",said=p.said?T(p,"said",o):"",note=p.note?T(p,"note",o):"",alt=`${t}${L(", a child's artwork",", un dibujo")}`;
  if(ctx.style==="press"&&!p.small)return `<figure class="ab-piece" style="${vars(p)}">${mast(p,o)}<h4 class="ab-t">${t}</h4>${picture(p,o,ctx,alt)}<figcaption>${note?`<span class="ab-n">${note}</span>`:""}${said?`<em class="ab-s">${said}</em>`:""}${p.line?`<small class="ab-l">${line}</small>`:""}</figcaption></figure>`;
  return `<figure class="ab-piece${p.small?" sm":""}" style="${vars(p)}">${picture(p,o,ctx,alt)}<figcaption><b class="ab-t">${t}</b>${line?`<small class="ab-l">${line}</small>`:""}${said?`<em class="ab-s">${said}</em>`:""}${note?`<span class="ab-n">${note}</span>`:""}</figcaption></figure>`;}

/* covers: the plain one, and the looks that need their own */
const COVERS={
  plain:(p,o,ctx,t,by)=>`<h3 class="hb-booktitle">${t}</h3>${picture(p,o,ctx,by)}<p class="hb-by">${by}</p>`,
  museum:(p,o,ctx,t,by)=>`${picture(p,o,ctx,by)}<div class="ab-ct"><h3 class="hb-booktitle">${t}</h3><p class="hb-by">${L("The exhibition catalogue","El catálogo de la exposición")}<br>${by}</p></div>`,
  fridge:(p,o,ctx,t,by)=>`<h3 class="hb-booktitle" aria-label="${t}">${letters(t)}</h3>${picture(p,o,ctx,by)}<p class="hb-by">${by}</p>`,
  press:(p,o,ctx,t,by)=>`<header class="ab-mast">${oneLine("ab-times",times(o),13,81)}<p class="ab-rule"><span>${L("Vol.","Año")} ${esc(o.Age)}</span><span>${L(`${esc(o.Grade||"")} edition`,`Edición de ${esc(o.Grade||"")}`)}</span><span>${L("Price: one hug","Precio: un abrazo")}</span></p></header><h3 class="hb-booktitle">${t}</h3>${picture(p,o,ctx,by)}<p class="hb-by">${L(`Every masterpiece, reported in full. By ${esc(o.Kid)}, age ${esc(o.Age)}.`,`Todas las obras maestras, con todos los detalles. Por ${esc(o.Kid)}, ${esc(o.Age)} años.`)}</p>`,
  color:(p,o,ctx,t,by)=>`<h3 class="hb-booktitle">${t}</h3>${picture(p,o,ctx,by)}<p class="hb-by">${by}</p>`
};
const pages={
  cover(p,o,ctx){const t=fill(ctx.book.title,o);return `<div class="hb-cover ab-cover${t.length>26?" long":""}" style="${vars(p)}">${p.url||p.art?(COVERS[ctx.style]||COVERS.plain)(p,o,ctx,t,T(p,"by",o)):""}</div>`;},
  piece,
  duo(p,o,ctx){const st=ctx.style==="press"?mast(Object.assign({own:true},p.a),o):"";return `<div class="ab-duo">${st}${[p.a,p.b].map(x=>piece(Object.assign({small:true},x),o,ctx)).join("")}</div>`;},
  room(){return `<div class="ab-room"><p>${L("Room for one more. Paste in a favorite, or draw one here.","Espacio para uno más. Pega tu favorito o dibuja uno aquí.")}</p></div>`;},
  first(p,o,ctx){return `<div class="hb-center"><h3 class="hb-booktitle">${fill(ctx.book.title,o)}</h3>${p.lines.map(l=>`<p class="hb-sub">${fill(l,o)}</p>`).join("")}</div>`;},
  inside(){return "";},
  colo(p,o){return `<div class="hb-center hb-end"><p>${L("Made by {Kid} with Hero House Books.","Hecho por {Kid} con Hero House Books.").replace("{Kid}",esc(o.Kid))}</p><p class="hb-mark">Hero House Books</p></div>`;}
};
/* The book of a family's own art. pcs: [{url, ar (width over height), c, c2, title, line, said, note}], at = the piece on the cover.
   Pages face each other as they will in the printed book: page 1 is a right-hand page beside the inside of the cover. */
function build(pcs,at){
  const n=pcs.length,pl=plan(n);let k=0,last="";
  const col=x=>{const c=x.c&&x.c!==last?x.c:x.c2&&x.c2!==last?x.c2:x.c||"blue";last=c;return c;};
  const next=()=>{const x=pcs[k++];return Object.assign({t:"piece",own:true,n:k},x,{c:col(x),said:x.said?`\u201c${x.said}\u201d`:""});};
  const cnt=L(`${n} piece${n===1?"":"s"} of art`,`${n} dibujo${n===1?"":"s"}`),flat=[{t:"first",lines:["{Grade}",cnt]}];
  for(let i=0;i<pl.one;i++)flat.push(next());
  for(let i=0;i<pl.two;i++)flat.push({t:"duo",a:next(),b:next()});
  for(let i=0;i<pl.room;i++)flat.push({t:"room"});
  flat.push({t:"first",end:true,lines:[L("{Kid} at the end of {Grade}.","{Kid} al terminar {Grade}."),L(`${cnt}, one year, all in one place.`,`${cnt}, un año, todo en un solo lugar.`)]},{t:"colo"});
  const c=pcs[at]||pcs[0]||{},said=c.said||(pcs.find(x=>x.said)||{}).said,sp=[[{t:"back",quote:said?`\u201c${said}\u201d`.replace(/[{}]/g,""):L("A year of art, kept for good.","Un año de dibujos, para siempre."),who:said?L("{Kid}, age {Age}","{Kid}, {Age} años"):"{Grade}",own:true},Object.assign({},c,{t:"cover",own:false,title:"",said:"",by:L("{Grade}, by {Kid}, age {Age}","{Grade}, por {Kid}, {Age} años")})],[{t:"inside"},flat[0]]];
  for(let i=1;i<flat.length;i+=2)sp.push([flat[i],flat[i+1]||{t:"inside"}]);
  return {title:L("{Kid}\u2019s Year in Art","El año de {Kid} en dibujos"),styles:STYLES,pages,face:true,count:flat.length,flat,spreads:sp};}

/* After a page is drawn: words shrink only if they must, and the art takes all the room that's left. Returns the smallest type size used, 1 = full size. */
function fit(root){let least=1;
  root.querySelectorAll(".ab-piece,.ab-cover").forEach(f=>{const pg=f.closest(".hb-pg"),art=f.querySelector(".ab-art");if(!pg||!art)return;const W=pg.clientWidth;if(!W)return;
    const cs=getComputedStyle(f),rest=[...f.children].filter(x=>x!==art&&getComputedStyle(x).position!=="absolute"),cap=f.querySelector("figcaption"),side=cs.flexDirection!=="column",gap=parseFloat(cs.rowGap)||0;
    f.style.removeProperty("--k");f.style.removeProperty("--mh");
    const box=f.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),used=()=>rest.reduce((s,x)=>{const c=getComputedStyle(x);return s+x.offsetHeight+parseFloat(c.marginTop)+parseFloat(c.marginBottom);},0)+gap*rest.length;
    let k=1;const min=parseFloat(cs.getPropertyValue("--least"))||44;
    if(side){while(cap&&k>.5&&(cap.scrollHeight>box+1)){k-=.04;f.style.setProperty("--k",k.toFixed(2));}least=Math.min(least,k);return;}
    while(k>.5&&box-used()<min/100*W){k-=.04;f.style.setProperty("--k",k.toFixed(2));}
    least=Math.min(least,k);f.style.setProperty("--mh",Math.max(20,(box-used())/W*100).toFixed(2)+"cqw");});
  return least;}

/* small live covers to choose a look from */
const picker=(book,o,base,cur)=>`<div class="ab-pick" role="group" aria-label="${L("Pick a style","Elige un estilo")}"><p>${L("Pick a style","Elige un estilo")}</p><div>${STYLES.map(s=>`<button type="button" data-look="${s[0]}" aria-pressed="${s[0]===cur}"><span class="ab-mini hb-${s[0]}" aria-hidden="true"><span class="hb-pg r t-cover">${pages.cover(book.spreads[0][1],o,{book,base,style:s[0]})}</span></span><b>${L(s[1],s[2])}</b></button>`).join("")}</div></div>`;
window.HHArtBook={STYLES,COL,MAX,has,plan,pages,boards,build,fit,picker};
})();
