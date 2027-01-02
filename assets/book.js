/* Chimney book templates.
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
function spots(book,sp){if(book.kidArt)return kidSpots(book,sp);if(book.tales)return taleSpots(book,sp);if(book.memory)return memorySpots(book,sp);if(book.team)return HHTeam.spots(book);if(book.plot)return plotSpots(book,sp);const S={cover:[],pics:[],a:[],b:[]},E=(i,j)=>sp&&sp.spreads[i]&&sp.spreads[i][j]||{},key=(p,e,f,k)=>{p[f]=k;e[f]=k;return k;};
  const ask=(who,k,q,qe,a,ae,max)=>S[/\{A\}/.test(who)?"a":"b"].push({k,max,who,wrap:true,name:q,nameEs:qe,note:"",noteEs:"",def:unq(a),defEs:unq(ae)});
  book.spreads.forEach((s,i)=>s.forEach((p,j)=>{const e=E(i,j),id=`${i}${"lr"[j]}`;
    if(p.t==="cover")S.cover.push({k:key(p,e,"pk","cover"),src:p.art,ratio:1,inch:6,name:"A photo on the cover",nameEs:"Una foto en la portada",note:"The two of you. Leave it out and the drawing stays.",noteEs:"Ustedes dos. Si la dejas vacía, se queda el dibujo."});
    if(p.t==="back")S.cover.push({k:key(p,e,"wk","back"),max:120,wrap:true,name:"The line on the back cover",nameEs:"La frase de la contraportada",note:"Something one of you said that sounds just like you.",noteEs:"Algo que uno de ustedes dijo y que suena a ustedes.",def:unq(p.quote),defEs:unq(e.quote)});
    if(p.t==="photo"){S.pics.push({k:key(p,e,"pk","p"+id),ratio:1,inch:8.75,src:p.src,name:`Photo page ${p.slot+1}`,nameEs:`Página de foto ${p.slot+1}`,note:"It gets a page of its own.",noteEs:"Tiene su propia página."});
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
      name:h&&p.ask?"All their handprints":h?"{Kid}\u2019s handprint":`The drawing next to \u201c{NQ}\u201d`,nameEs:h?"La mano de {Kid}":`El dibujo junto a \u201c{NQ}\u201d`,
      note:h?"Paint or a pencil outline. Leave it out and the page is left open for {Kid} to trace a hand in the real book.":"A drawing or a photo. Leave it out and the page has an empty frame for {Kid} to draw in.",
      noteEs:h?"Con pintura o el contorno a lápiz. Si la dejas vacía, la página queda libre para que {Kid} trace su mano en el libro.":"Un dibujo o una foto. Si lo dejas vacío, la página lleva un marco para que {Kid} dibuje ahí."},h?{chip:"Their hand",chipEs:"Su mano"}:D));}
    if(p.t==="photo"){S.pics.push({k:key(p,e,"pk","p"+id),...near,ratio:1,inch:8.75,src:p.src,name:"The photo next to \u201c{NQ}\u201d",nameEs:"La foto junto a \u201c{NQ}\u201d",note:"It gets a page of its own. We draw a few crayon stars and hearts around the edge.",noteEs:"Tiene su propia página. Le dibujamos unas estrellas y corazones de crayón en la orilla."});
      S.pics.push({k:key(p,e,"dk","w"+id),max:14,opt:true,name:"A crayon word on that photo",nameEs:"Una palabra en crayón sobre esa foto",note:"Leave it empty for no word.",noteEs:"Déjala vacía si no quieres palabra.",def:p.word,defEs:e.word});
      if(p.cap)S.pics.push({k:key(p,e,"wk","c"+id),max:34,keep:true,name:"The words under that photo",nameEs:"Las palabras debajo de esa foto",note:"Leave it empty to keep ours.",noteEs:"Déjalas vacías para conservar las nuestras.",def:p.cap,defEs:e.cap});}
    if(p.t==="end"&&p.when)S.a.push({k:key(p,e,"wk","when"),max:70,opt:true,name:"Last page: where and when they told you",nameEs:"Última página: dónde y cuándo te lo dijo",note:"Leave it empty and the line is left out.",noteEs:"Si la dejas vacía, no sale.",def:p.when,defEs:e.when});}));
  const back=S.cover.find(x=>x.k==="back"),tell=back&&S.a.find(x=>x.def===back.def);if(tell)back.from=tell.k;
  return Object.entries(S).flatMap(([grp,l])=>l.map(x=>Object.assign(x,{grp}))).concat(Q);}
const low1=t=>/^[A-Z][a-z]/.test(t)?t[0].toLowerCase()+t.slice(1):t;
/* A story with a fixed plot about a real pet, baby or big kid (plot): the family's photos, the words under them, and any page of our words they'd rather say their own way.
   Our words print as they are when nobody changes them. Our example photos and guests never do: an empty photo page is a place to glue a print, and an empty guest page has lines. */
/* versions = the same story told for another age (Big Sister, Big Brother): only the pages that change, keyed by spread number and l or r.
   Which one a family gets is {Stage}, like plan. Each version of a page keeps its own spot, so words written for one age never land in another. */
const verPages=new WeakMap(),verPage=(book,p,ver,id)=>{const c=(book.versions[ver]||{})[id];if(!c)return p;if(!verPages.has(c))verPages.set(c,Object.assign({},p,c));return verPages.get(c);};
const pageForms=(book,p,i,j)=>{if(!book.versions)return [[p,null,""]];const id=i+"lr"[j],V=Object.keys(book.versions),own=V.filter(v=>book.versions[v][id]);
  return own.length?[[p,[book.baseVersion,...V.filter(v=>!own.includes(v))],""],...own.map(v=>[verPage(book,p,v,id),[v],"v"+V.indexOf(v)])]:[[p,null,""]];};
const versioned=(book,o)=>book.versions[o.Stage]?Object.assign({},book,{spreads:book.spreads.map((s,i)=>s.map((p,j)=>verPage(book,p,o.Stage,i+"lr"[j])))}):book;
function plotSpots(book,sp){const S={cover:[],facts:[],pics:[],wish:[],words:[]},E=(i,j)=>sp&&sp.spreads[i]&&sp.spreads[i][j]||{},key=(p,e,f,k)=>{p[f]=k;e[f]=k;return k;},P={chip:"Your photo",chipEs:"Tu foto"},K={keep:true,multi:true},txt=l=>(l||[]).join("\n").replace(/<[^>]+>/g,"");
  book.spreads.forEach((s,i)=>s.forEach((p0,j)=>pageForms(book,p0,i,j).forEach(([p,ver,tag])=>{const e=tag?{}:E(i,j),id=`${i}${"lr"[j]}${tag}`,n=i*2-1+j,on=ver||(book.plan?Object.keys(book.plan).filter(k=>book.plan[k].includes(i)):null),first=[S.pics.length,S.facts.length,S.words.length],pic=(name,nameEs,note,noteEs,inch)=>S.pics.push({k:key(p,e,"pk","p"+id),ratio:1,inch,art:true,src:null,...P,name,nameEs,note,noteEs});
    if(p.t==="cover"&&!p.fixed)S.cover.push({k:key(p,e,"pk","cover"),src:p.art,ratio:1,inch:6,art:!p.needs,must:!!p.needs,...P,name:"A photo on the cover",nameEs:"Una foto en la portada",note:p.needs||p.picNote||"Leave it out and the picture stays.",noteEs:p.needs?"Este libro necesita una.":p.picNoteEs||"Si la dejas vacía, se queda el dibujo."});
    if(p.t==="photo"||p.t==="frame"&&p.slot!==undefined){let twice="";if(p.again!==undefined)book.spreads.forEach(x=>x.forEach(q=>{if(q.slot===p.again&&q.pk){p.pk=e.pk=q.pk;twice=q.cap;}}));/* the same photo a second time: no second spot */else pic(book.plan||book.capNames?`Your photo: ${p.cap}`:`The photo on page ${n}`,book.capNames?`Tu foto: ${e.cap||p.cap}`:`La foto de la página ${n}`,p.t==="photo"?"It gets a page of its own. Leave it out and the page has a place to glue in a print.":"It goes in the frame. Leave it out and the frame is empty, to glue in a print.",p.t==="photo"?"Tiene su propia página. Si la dejas vacía, la página tiene un lugar para pegar una foto.":"Va en el marco. Si la dejas vacía, el marco queda libre para pegar una foto.",p.t==="photo"?8.75:5.4);
      S.pics.push({k:key(p,e,"wk","c"+id),max:44,keep:true,name:twice?`The words when we show the photo “${twice}” again`:"The words under that photo",nameEs:twice?`Las palabras cuando la foto «${twice}» sale otra vez`:"Las palabras debajo de esa foto",note:"Leave it empty to keep ours.",noteEs:"Déjalas vacías para conservar las nuestras.",def:p.cap,defEs:e.cap});}
    /* what only the family knows (ask, theirs): our example shows on the site, but nobody can order with it still in the book */
    if(p.ask)S.facts.push({k:key(p,e,"wk","w"+id),max:p.t==="back"?120:420,multi:p.t!=="back",pick:true,name:p.ask,nameEs:p.askEs||p.ask,note:p.hint||"",noteEs:p.hintEs||"",def:p.t==="back"?p.quote:txt(p.lines),defEs:p.t==="back"?e.quote:txt(e.lines)});
    if(p.t==="stats"&&p.asks)p.ks=e.ks=p.asks.map((q,m)=>{const k="s"+(m+1);S.facts.push({k,max:70,pick:true,name:q,nameEs:q,note:"",noteEs:"",def:p.rows[m][1],defEs:e.rows&&e.rows[m][1]});return k;});
    if(p.t==="art"&&p.theirs)pic(p.theirs,p.theirsEs||p.theirs,p.glue||"A photo, or a photo of their own drawing. Leave it out and the page has a place to draw or glue one in.","Una foto, o una foto de su propio dibujo. Si la dejas vacía, la página tiene un lugar para dibujar o pegar una.",8.75);
    if(p.t==="snap"){pic(`Your photo: ${low1(p.year)}`,`Tu foto: ${low1(p.year)}`,"The first-day photo, the school picture, or any photo from that year. Leave it out and the page has a place to glue one in.","Una foto de ese año. Si la dejas vacía, la página tiene un lugar para pegar una.",5);
      S.facts.push({k:key(p,e,"wk","w"+id),max:170,pick:true,name:`${p.year}: what didn’t the photo show?`,nameEs:p.year,note:p.hint||"",noteEs:"",def:p.text.replace(/<[^>]+>/g,""),defEs:e.text});}
    if(p.t==="notes"){p.ks=e.ks=p.items.map((x,m)=>m+1);p.items.forEach((x,m)=>{const y=(e.items||[])[m]||["",""];S.wish.push({k:"m"+(m+1),by:"n"+(m+1),n:m+1,max:160,opt:true,open:true,name:`Line ${m+1}`,nameEs:`Frase ${m+1}`,note:m?"":"One thing somebody wants to say. Leave it empty and the page has lines to write on.",noteEs:m?"":"Algo que alguien quiera decir. Si la dejas vacía, la página tiene renglones.",def:x[0],defEs:y[0]},{k:"n"+(m+1),max:40,opt:true,hide:true,name:"Who wrote it",nameEs:"Quién lo escribió",note:"",noteEs:"",def:x[1],defEs:y[1]});});}
    if(!p.ask&&(p.t==="tale"||p.t==="note"))S.words.push({k:key(p,e,"wk","w"+id),max:p.big?150:p.img?260:420,...K,name:p.t==="note"?"The letter at the end":p.say||`The words on page ${n}`,nameEs:p.t==="note"?"La carta del final":p.say||`Las palabras de la página ${n}`,note:p.t==="note"?"This one is best in your own words.":"",noteEs:p.t==="note"?"Esta queda mejor con tus propias palabras.":"",def:txt(p.yours||p.lines),defEs:txt(e.yours||e.lines)});
    /* a line of ours on a big page or the back cover that a family can swap for its own */
    if(p.edit)S.words.push({k:key(p,e,"wk","w"+id),max:p.edit.max||90,keep:true,wrap:true,name:p.edit.name,nameEs:p.edit.name,note:p.edit.note||"",noteEs:"",def:unq(p.t==="back"?p.quote:p.a),defEs:unq(p.t==="back"?e.quote:e.a)});
    if(on)[S.pics,S.facts,S.words].forEach((l,x)=>l.slice(first[x]).forEach(s=>s.on=on));})));
  return Object.entries(S).flatMap(([grp,l])=>l.map(x=>Object.assign(x,{grp})));}
/* the lines of a story page: the family's when they wrote some, else ours */
const lines=(p,o,ctx)=>{const w=ctx.book.plot&&ctx.own&&p.wk?ctx.own:null,t=w&&w.has(p.wk);return (t?t.split(/\n+/).filter(x=>x.trim()).map(esc):(w&&w.real&&p.yours||p.lines).map(l=>fill(l,o))).map(h=>`<p>${w?w.tap(p.wk,h,o):h}</p>`).join("");};
/* no photo yet, in the customer's own book */
const noPhoto=(p,ctx)=>!!(ctx.book.plot&&ctx.own&&ctx.own.real&&p.pk&&!ctx.own.url(p.pk));
const glue=draw=>es()?printing()?draw?"Un lugar para dibujar":"Un lugar para una foto":"Aquí va tu foto, o un lugar para pegar una":printing()?draw?"A place to draw it":"A place for a photo":"Your photo goes here, or a place to glue one in";
/* A grandparent's stories (tales): one long box per chapter, which flow() lays over the chapter's three pages.
   Nothing here is required. An empty chapter prints its question and lines to write on, a missing line comes from the end of the story, and a missing photo leaves the chapter's number or more lines. */
function taleSpots(book,sp){const E=(i,j)=>sp&&sp.spreads[i]&&sp.spreads[i][j]||{},key=(p,e,f,k)=>{p[f]=k;e[f]=k;return k;},cover=[],chs=[];let c=null;
  const P={chip:"Your photo",chipEs:"Tu foto"};
  const paras=(b,i,j)=>b?[b.spreads[i][j],...b.spreads[i+1]].flatMap(p=>p.paras||[]).join("\n\n"):"";
  book.spreads.forEach((s,i)=>s.forEach((p,j)=>{const e=E(i,j);
    if(p.t==="cover")cover.push({k:key(p,e,"pk","cover"),src:p.art,ratio:1,inch:6,art:true,name:"A photo on the cover",nameEs:"Una foto en la portada",note:"{Elder} as a kid is hard to beat. Leave it out and the porch drawing stays.",noteEs:"{Elder} de niño o de niña es difícil de superar. Si la dejas vacía, se queda el dibujo del porche."});
    if(p.t==="back")cover.push({k:key(p,e,"wk","back"),max:120,opt:true,wrap:true,name:"The line on the back cover",nameEs:"La frase de la contraportada",note:"Something {Elder} always says. Leave it empty and we use a line from the first story.",noteEs:"Algo que {Elder} siempre dice. Si la dejas vacía, usamos una línea de la primera historia.",def:unq(p.quote),defEs:unq(e.quote)});
    if(p.t==="art"&&s[1].t==="chapter"){const n=chs.length+1,ch=s[1],ec=E(i,1);c={n,grp:"c"+n,l:[]};chs.push(c);
      const sk="s"+n,tk="t"+n;[[ch,ec,0],[book.spreads[i+1][0],E(i+1,0),1],[book.spreads[i+1][1],E(i+1,1),2]].forEach(([a,b,part])=>[a,b].forEach(x=>{x.wk=sk;x.qk=tk;x.part=part;}));
      c.l.push({k:sk,qk:tk,max:1700,multi:true,tale:true,opt:true,name:ch.ask,nameEs:ec.ask,note:ch.help,noteEs:ec.help,def:paras(book,i,1),defEs:paras(sp,i,1)},{k:tk,max:60,opt:true,name:"The chapter\u2019s title",nameEs:"El título del capítulo",note:"The question, or a title of your own.",noteEs:"La pregunta, o un título tuyo.",def:ch.ask,defEs:ec.ask,hide:true});
      p.num=e.num=n;c.l.push({k:key(p,e,"pk","a"+n),ratio:1,inch:7.2,art:true,src:null,...P,name:"The picture that opens this chapter",nameEs:"La imagen que abre este capítulo",note:"An old photo, or a photo of a thing from the story. Leave it out and the page has the chapter\u2019s number.",noteEs:"Una foto vieja, o de un objeto de la historia. Si la dejas vacía, la página lleva el número del capítulo."});}
    else if(p.t==="qa")c.l.push({k:key(p,e,"wk","l"+c.n),max:140,opt:true,wrap:true,name:"One line that gets its own page",nameEs:"Una frase con su propia página",note:"The line people will repeat. Leave it empty and we use the end of the story.",noteEs:"La frase que todos van a repetir. Si la dejas vacía, usamos el final de la historia.",def:unq(p.a),defEs:unq(e.a)}),[p,e].forEach(x=>{x.sk="s"+c.n;x.qk="t"+c.n;});
    else if(p.t==="photo"||p.t==="art"){p.more=e.more=true;c.l.push({k:key(p,e,"pk","p"+c.n),ratio:1,inch:8.75,art:true,src:null,...P,name:"A photo for the last page",nameEs:"Una foto para la última página",note:"Leave it out and the page has lines, for what {Elder} remembers later.",noteEs:"Si la dejas vacía, la página lleva renglones para lo que {Elder} recuerde después."});
      c.l.push({k:key(p,e,"wk","c"+c.n),max:34,opt:true,name:"The words under that photo",nameEs:"Las palabras debajo de esa foto",note:"A place and a year are enough.",noteEs:"Con un lugar y un año basta.",def:p.cap||book.cap,defEs:e.cap||sp&&sp.cap});}}));
  return [...cover.map(x=>Object.assign(x,{grp:"cover"})),...chs.flatMap(h=>h.l.map(x=>Object.assign(x,{grp:h.grp,ch:h.n})))];}
/* "Mr. Ruiz" and "J. Smith" are one sentence: a page must never end on "Mr." */
const ABBR=/(?:^|[\s(\u201c"])(?:Mr|Mrs|Ms|Dr|St|Jr|Sr|Sra|Srta|Dra|Prof|Rev|Sgt|Capt|Lt|Col|Gen|Fr|Mt|vs|a\.m|p\.m|[A-HJ-Z])\.\s*$/,sents=t=>(t.match(/[^.!?\u2026]+(?:[.!?\u2026]+["\u201d\u2019')]*|$)\s*/g)||[t]).reduce((a,x)=>{const l=a[a.length-1];if(l&&(ABBR.test(l)||/[.!?]$/.test(l)||/^\s*\p{Ll}/u.test(x)))a[a.length-1]+=x;else a.push(x);return a;},[]).filter(x=>x.trim());
/* one story over three pages: a short opening under the title, then two even pages, cut only between sentences */
function flow(t){const u=[];String(t).split(/\n+/).map(x=>x.trim()).filter(Boolean).forEach((p,i)=>sents(p).forEach(s=>u.push([i,s])));const all=u.reduce((n,x)=>n+x[1].length,0),out=[[],[],[]];let k=0,n=0;
  const put=(w,x)=>{const l=out[w],e=l[l.length-1];if(e&&e[0]===x[0])e[1]+=x[1];else l.push([...x]);};
  while(k<u.length&&(k===0||all<=330||n+u[k][1].length<=260)){n+=u[k][1].length;put(0,u[k++]);}
  /* better to stop where the teller stopped: back to the end of the last whole paragraph when enough is left on the page */
  if(k&&k<u.length&&u[k][0]===u[k-1][0]){let j=k,m=n;while(j>0&&u[j-1][0]===u[k][0])m-=u[--j][1].length;if(m>=90){out[0]=[];k=0;n=0;while(k<j){n+=u[k][1].length;put(0,u[k++]);}}}
  const rest=all-n;let m=0,cut=0;if(rest>240){let c=0,best=1e9;for(let j=k;j<u.length-1;j++){c+=u[j][1].length;const long=Math.max(c,rest-c);if(u[j+1][0]!==u[j][0]&&long<=Math.max(rest*.6,420)&&long<best){best=long;cut=j+1;}}}
  while(k<u.length){const w=rest<=240||(cut?k<cut:m+u[k][1].length/2<=rest/2)?1:2;m+=u[k][1].length;put(w,u[k++]);}
  return out.map(l=>l.map(x=>x[1].trim()));}
/* the end of a story, when nobody picked a line from it */
function lastLine(t){const s=sents(String(t).replace(/\s+/g," ").trim());let l=(s.pop()||"").trim();while(s.length&&l.length<28&&l.length+s[s.length-1].length<140)l=s.pop().trim()+" "+l;return l.length>170?l.slice(0,l.lastIndexOf(" ",160))+"\u2026":l;}
const lined=(cls,h)=>`<div class="hb-${cls} hb-lined">${h}<div class="hb-lines"></div></div>`;
const later=(o)=>`<h4>${es()?"Y otra cosa":"One more thing"}</h4><p class="hb-sub">${fill(es()?"Para lo que {Elder} recuerde después.":"For what {Elder} remembers later.",o)}</p>`;
const taleOn=ctx=>!!(ctx.own&&ctx.book.tales),printing=()=>!!window.HHPrintRun;
const taleTitle=(p,o,ctx)=>{const w=ctx.own,t=w.has(p.qk),s=w.has(p.wk);return w.tap(p.qk,t?esc(t):s||printing()?w.def(p.qk,o):fill(p.title,o),o,!t&&!s);};
const say=(ctx,k,t,o)=>ctx.own&&k?ctx.own.words(k,o):fill(t,o);
/* long answers (or big print) shrink until the page has room for them; returns the smallest size used, 1 = full size */
function fit(root){let least=Math.min(window.HHTeam?HHTeam.fit(root):1,window.HHArtBook?HHArtBook.fit(root):1);root.querySelectorAll(".hb-qa,.hb-back,.hb-story,.hb-chapter,.hb-notes,.hb-small,.hb-tale,.hb-note").forEach(q=>{const pg=q.closest(".hb-pg").getBoundingClientRect(),as=[...q.querySelectorAll(q.matches(".hb-small")?"dt,dd":q.matches(".hb-story,.hb-chapter,.hb-notes,.hb-tale,.hb-note")?"p:not(.hb-chn)":".hb-a,.hb-pull")];if(!as.length||!pg.height)return;
  const m=q.closest(".hb-classic")&&q.matches(".hb-qa")?.115:.055,mk=[...q.children].find(x=>x.matches(".hb-mark")&&getComputedStyle(x).position==="absolute"),kids=[...q.children].filter(x=>x.offsetHeight&&x!==mk),end=mk?mk.getBoundingClientRect().top-pg.height*.02:pg.bottom-pg.height*m,over=()=>kids[0].getBoundingClientRect().top<pg.top+pg.height*m||kids[kids.length-1].getBoundingClientRect().bottom>end;
  as.forEach(a=>a.style.fontSize="");const px=as.map(a=>parseFloat(getComputedStyle(a).fontSize));let k=1;while(k>.45&&over()){k-=.04;as.forEach((a,i)=>a.style.fontSize=(px[i]*k/pg.width*100).toFixed(3)+"cqw");}least=Math.min(least,k);});return least;}
const pic=(ctx,k,h,o)=>ctx.own&&k?ctx.own.photo(k,h,o):h;
/* own.real: this is the customer's book, not our finished example, so an empty spot in a child's book shows as empty */
/* ours=false: the book has no example picture for this page, so its empty frame shows in the example, too */
const bare=(ctx,k,ours=true)=>!!(ctx.book.kidArt&&k&&(ctx.own&&ctx.own.real||!ours)&&!(ctx.own&&ctx.own.url(k)));
const blank=(cls,t)=>`<span class="hb-blank ${cls}"><em>${t}</em></span>`;

/* ---------- page templates ---------- */
function photoSrc(p,ctx){const mine=ctx.own&&p.pk&&ctx.own.url(p.pk);if(mine)return {src:mine,mine:true};const u=ctx.photos&&ctx.photos[p.slot];return u?{src:u,mine:true}:{src:ctx.base+p.src+".webp",mine:false};}
const T={
  cover(p,o,ctx){if(p.kids)return `<div class="hb-cover${fill(ctx.book.title,o).length>30?" long":""}"><h3 class="hb-booktitle">${fill(ctx.book.title,o)}</h3><div class="hb-window">${T.shot(Object.assign({src:p.art},p),o,ctx)}</div><p class="hb-by">${fill(p.by,o)}</p></div>`;
    const own=ctx.own&&p.pk&&ctx.own.url(p.pk),d=own?own:ctx.drawing?ctx.drawing:ctx.base+fill(p.art,o)+".webp";
    const tt=fill(ctx.book.title,o),no=bare(ctx,p.pk,!!p.art)&&!ctx.drawing;
    return `<div class="hb-cover${tt.length>30?" long":""}"><h3 class="hb-booktitle">${tt}</h3><div class="hb-window">${pic(ctx,p.pk,no?blank("",es()?`Aquí va el dibujo de ${fill("{Kid}",o)}`:`${fill("{Kid}",o)}\u2019s drawing goes here`):`<img src="${esc(d)}" alt="${own||ctx.drawing?"Your picture on the cover":esc(fill(p.alt||"A child's crayon drawing of Dad with the child on his shoulders",o))}">`,o)}</div><p class="hb-by">${fill(p.by,o)}</p></div>`;},
  back(p,o,ctx){const t1=taleOn(ctx)&&!ctx.own.has(p.wk)&&[1,2,3,4,5,6].map(n=>ctx.own.has("s"+n)).find(Boolean);
    return `<div class="hb-back"><p class="hb-pull">${t1?ctx.own.tap(p.wk,`\u201c${esc(lastLine(t1))}\u201d`,o):say(ctx,p.wk,p.quote,o)}</p><p class="hb-pullwho">${fill(ctx.own&&ctx.own.real&&p.whose||p.who,o)}</p><p class="hb-mark">Chimney Books</p></div>`;},
  title(p,o,ctx){return `<div class="hb-center imprint${ctx.ded?" has-ded":""}"><h3 class="hb-booktitle">${fill(ctx.book.title,o)}</h3><p class="hb-sub">${fill(p.sub,o)}</p>${ctx.ded?`<figure class="hb-ded"><img src="${esc(ctx.ded)}" alt="Your handwritten note"></figure>`:""}</div>`;},
  note(p,o,ctx){return `<div class="hb-center hb-note">${lines(p,o,ctx)}</div>`;},
  qa(p,o,ctx){if(taleOn(ctx)&&p.sk){const w=ctx.own,s=w.has(p.sk),mine=w.has(p.wk);if(printing()&&!s&&!mine)return lined("story","");
      if(s||mine)return `<div class="hb-qa big"><p class="hb-q">${w.has(p.qk)?esc(w.has(p.qk)):w.def(p.qk,o)}</p><p class="hb-a">${mine?say(ctx,p.wk,p.a,o):w.tap(p.wk,`\u201c${esc(lastLine(s))}\u201d`,o)}</p></div>`;}
    return `<div class="hb-qa${p.big?" big":""}"><p class="hb-q">${p.sk?fill(p.q,o):say(ctx,p.qk,p.q,o)}</p><p class="hb-a">${say(ctx,p.wk,p.a,o)}</p>${p.two?`<p class="hb-q">${fill(p.two.q,o)}</p><p class="hb-a">${fill(p.two.a,o)}</p>`:""}</div>`;},
  /* a page of the stories book with no photo yet */
  noPic(p,o,ctx){return printing()?p.num?`<div class="hb-center hb-num"><span>${p.num}</span></div>`:lined("story",later(o)):`<figure class="hb-photo">${pic(ctx,p.pk,blank("wide",p.num?(es()?"Aquí va tu foto, o el número del capítulo":"Your photo goes here, or the chapter\u2019s number"):(es()?"Aquí va tu foto, o renglones para escribir":"Your photo goes here, or lines to write on")),o)}</figure>`;},
  art(p,o,ctx){const u=ctx.own&&p.pk&&ctx.own.url(p.pk);if(p.theirs&&noPhoto(p,ctx))return `<figure class="hb-frame-empty own"><div>${ctx.own.photo(p.pk,`<span>${glue(!p.glue)}</span>`,o)}</div></figure>`;if(taleOn(ctx)&&!u&&ctx.own.real)return T.noPic(p,o,ctx);if(taleOn(ctx)&&u&&p.more)return T.photo(p,o,ctx);if(p.blank&&bare(ctx,p.pk,!!p.src))return `<figure class="hb-art">${pic(ctx,p.pk,blank("",es()?`${fill(p.kid||"{Kid}",o)}, dibuja aquí.`:`${fill(p.kid||"{Kid}",o)}, draw it here.`),o)}</figure>`;
    return `<figure class="hb-art${u?" mine":""}${p.full?" full":""}${p.portrait?" portrait":""}${p.tilt?" tilt-"+p.tilt:""}">${pic(ctx,p.pk,`<img src="${u?esc(u):ctx.base+fill(p.src,o)+".webp"}" alt="${u?(es()?"Tu foto":"Your photo"):esc(fill(p.alt,o))}" loading="lazy" decoding="async">`,o)}</figure>`;},
  /* Story pages: read-aloud text, one thought to a line, with an optional small picture on top (img). big = a page that holds one moment.
     The lines are ours, not the customer's, so they may carry <i>; names go through fill() and are escaped there. */
  tale(p,o,ctx){return `<div class="hb-tale${p.big?" big":""}${p.img?" has-img":""}">${p.img?`<img class="${p.tallImg?"tall":""}" src="${ctx.base}${fill(p.img,o)}.webp" alt="" loading="lazy" decoding="async">`:""}${lines(p,o,ctx)}</div>`;},
  /* Look How Far: one year on one page, the photo with a line under it; and an empty frame. With a slot it holds a photo the family sends; without one it stays empty on purpose. */
  snap(p,o,ctx){if(ctx.own&&p.pk){const u=ctx.own.url(p.pk),none=noPhoto(p,ctx);return `<figure class="hb-snap${none?" none":""}"><div>${ctx.own.photo(p.pk,none?`<span>${glue()}</span>`:`<img src="${u?esc(u):ctx.base+p.src+".webp"}" alt="${u?(es()?"Tu foto":"Your photo"):esc(fill(p.alt,o))}">`,o)}</div><figcaption><b>${fill(p.year,o)}</b>${say(ctx,p.wk,p.text,o)}</figcaption></figure>`;}
    const s=photoSrc(p,ctx);return `<figure class="hb-snap"><img src="${esc(s.src)}" alt="${s.mine?"Your photo":esc(fill(p.alt,o))}" loading="lazy" decoding="async"><figcaption><b>${fill(p.year,o)}</b>${fill(p.text,o)}</figcaption></figure>`;},
  frame(p,o,ctx){if(ctx.book.plot&&ctx.own&&p.pk){const m=ctx.own.url(p.pk);return `<figure class="hb-frame-empty own"><div>${ctx.own.photo(p.pk,m?`<img src="${esc(m)}" alt="${es()?"Tu foto":"Your photo"}">`:`<span>${glue()}</span>`,o)}</div><figcaption>${say(ctx,p.wk,p.cap,o)}</figcaption></figure>`;}
    const u=p.slot!==undefined&&ctx.photos&&ctx.photos[p.slot];return `<figure class="hb-frame-empty"><div>${u?`<img src="${esc(u)}" alt="Your photo">`:p.sub?`<span>${fill(p.sub,o)}</span>`:""}</div><figcaption>${fill(p.cap,o)}</figcaption></figure>`;},
  photo(p,o,ctx){if(noPhoto(p,ctx))return `<figure class="hb-frame-empty own"><div>${ctx.own.photo(p.pk,`<span>${glue()}</span>`,o)}</div><figcaption>${say(ctx,p.wk,p.cap,o)}</figcaption></figure>`;if(taleOn(ctx)&&ctx.own.real&&!ctx.own.url(p.pk))return T.noPic(p,o,ctx);const s=photoSrc(p,ctx),tl=taleOn(ctx),cap=tl&&printing()&&!ctx.own.has(p.wk)?"":p.cap||(tl?ctx.book.cap:""),no=!s.mine&&bare(ctx,p.pk,!!p.src);return `<figure class="hb-photo${s.mine?" mine":""}">${pic(ctx,p.pk,no?blank("wide",es()?"Aquí va tu foto":"Your photo goes here"):`<img src="${esc(s.src)}" alt="${s.mine?(es()?"Tu foto":"Your photo"):esc(fill(p.alt,o))}" loading="lazy" decoding="async">`,o)}${s.mine&&!ctx.book.tales?doodle(p.slot,o,ctx.book.doodles,ctx.own&&p.dk?ctx.own.has(p.dk):ctx.book.plot?"":undefined):""}${cap?`<figcaption>${tl&&!ctx.own.has(p.wk)?ctx.own.tap(p.wk,fill(cap,o),o,true):say(ctx,p.wk,cap,o)}</figcaption>`:""}</figure>`;},
  hand(p,o,ctx){const u=ctx.own&&p.pk&&ctx.own.url(p.pk);return `<figure class="hb-hand">${pic(ctx,p.pk,p.blank&&bare(ctx,p.pk,!!p.src)?blank("",es()?`${fill("{Kid}",o)}, pon tu mano aquí y traza el contorno.`:p.ask?fill(p.ask,o):`${fill("{Kid}",o)}, put your hand here and trace around it.`):`<img src="${u?esc(u):ctx.base+p.src+".webp"}" alt="${u?(es()?"Tu foto":"Your photo"):"A child's blue paint handprint"}" loading="lazy" decoding="async">`,o)}<figcaption>${fill(p.cap,o)}</figcaption></figure>`;},
  reply(p,o){return `<div class="hb-reply"><h4>${fill(p.title,o)}</h4><p class="hb-sub">${fill(p.sub,o)}</p><div class="hb-lines"></div></div>`;},
  /* Two Sides: one partner's answer on a page, the other's on the facing page. */
  side(p,o,ctx){return `<div class="hb-qa hb-side"><p class="hb-who">${fill(p.who,o)}</p><p class="hb-q">${fill(p.q,o)}</p><p class="hb-a">${say(ctx,p.wk,p.a,o)}</p></div>`;},
  /* Two Sides: a short question with both answers on one page. */
  pair(p,o,ctx){return `<div class="hb-qa hb-pair"><p class="hb-q">${fill(p.q,o)}</p>${p.ans.map(x=>`<p class="hb-who">${fill(x[0],o)}</p><p class="hb-a">${say(ctx,x[2],x[1],o)}</p>`).join("")}</div>`;},
  /* Year You Were: a keepsake card of that year's facts (height, teeth, best friend). */
  stats(p,o,ctx){return `<div class="hb-stats"><h4>${fill(p.title,o)}</h4><dl>${p.rows.map((r,i)=>`<dt>${fill(r[0],o)}</dt><dd>${say(ctx,p.ks&&p.ks[i],r[1],o)}</dd>`).join("")}</dl></div>`;},
  /* Grandpa's Stories: a chapter opener and plain story pages. The family's own story is one text that flows over all three. */
  chapter(p,o,ctx){const w=taleOn(ctx)&&ctx.own,s=w&&w.has(p.wk),h=`<p class="hb-chn">${fill(p.n,o)}</p><h4>${w?taleTitle(p,o,ctx):fill(p.title,o)}</h4>`;if(w&&!s&&printing())return lined("chapter",h+`<p class="hb-sub">${fill(es()?"Esta historia todavía falta. Aquí hay lugar.":"This one isn\u2019t told yet. Here is room for it.",o)}</p>`);
    return `<div class="hb-chapter">${h}${s?flow(s)[0].map(x=>`<p>${w.tap(p.wk,esc(x),o)}</p>`).join(""):(p.paras||[]).map(x=>`<p>${w?w.tap(p.wk,fill(x,o),o,true):fill(x,o)}</p>`).join("")}</div>`;},
  story(p,o,ctx){const w=taleOn(ctx)&&ctx.own,s=w&&w.has(p.wk),l=s?flow(s)[p.part]:null;if(w&&(s?!l.length:printing()))return lined("story",s&&(p.part===1||flow(s)[1].length)?later(o):"");
    return `<div class="hb-story">${s?l.map(x=>`<p>${w.tap(p.wk,esc(x),o)}</p>`).join(""):p.paras.map(x=>`<p>${w?w.tap(p.wk,fill(x,o),o,true):fill(x,o)}</p>`).join("")}</div>`;},
  family(p,o){return `<div class="hb-family"><h4>${fill(p.title,o)}</h4><p class="hb-sub">${fill(p.sub,o)}</p><div class="hb-tree"><span></span><span></span><span></span><span></span><span></span><span></span></div><div class="hb-lines"></div></div>`;},
  /* My First Art Book: one framed piece with its title, month and the artist's words; and a back-of-book index. */
  piece(p,o,ctx){return `<figure class="hb-piece${p.full?" full":""}"><div class="hb-frame"><img src="${ctx.base}${p.src}.webp" alt="${esc(fill(p.title,o))}, a child's artwork" loading="lazy" decoding="async"></div><figcaption><b>${fill(p.title,o)}</b><span>${fill(p.when,o)}</span><em>${fill(p.said,o)}</em>${p.note?`<small class="hb-note">${fill(p.note,o)}</small>`:""}</figcaption></figure>`;},
  index(p,o){return `<div class="hb-index"><h4>${fill(p.title,o)}</h4><ol>${p.items.map(x=>`<li>${fill(x,o)}</li>`).join("")}</ol></div>`;},
  /* From All of Us: signed notes as little cards, a section opener, a "what we'll miss" tally and a page of names. */
  notes(p,o,ctx){if(ctx.book.plot&&ctx.own&&p.ks){const w=ctx.own,has=p.ks.filter(k=>w.has("m"+k)),mine=has.length>0;if(!mine&&printing())return lined("story",`<h4>${es()?"De los que te esperaban":"From the people who waited"}</h4>`);
      return `<div class="hb-notes n${mine?has.length:p.items.length}">${(mine?has:p.ks).map((k,i)=>`<div class="hb-card c${i}"><p>${w.tap("m"+k,mine?esc(w.has("m"+k)):fill(p.items[k-1][0],o),o,!mine)}</p><span>${w.tap("n"+k,mine?esc(w.has("n"+k)):fill(p.items[k-1][1],o),o,!mine)}</span></div>`).join("")}</div>`;}
    return `<div class="hb-notes n${p.items.length}">${p.items.map((x,i)=>`<div class="hb-card c${i}"><p>${fill(x[0],o)}</p><span>${fill(x[1],o)}</span></div>`).join("")}</div>`;},
  section(p,o){return `<div class="hb-center hb-section"><h4>${fill(p.title,o)}</h4><p class="hb-sub">${fill(p.sub,o)}</p></div>`;},
  tally(p,o){const max=Math.max(...p.rows.map(r=>r[1]));return `<div class="hb-tally"><h4>${fill(p.title,o)}</h4><p class="hb-sub">${fill(p.sub,o)}</p><ul>${p.rows.map(r=>`<li><span>${fill(r[0],o)}</span><i style="width:${Math.round(r[1]/max*100)}%"></i><b>${r[1]}</b></li>`).join("")}</ul></div>`;},
  sigs(p,o){return `<div class="hb-sigs"><h4>${fill(p.title,o)}</h4><ul>${p.names.map((n,i)=>`<li class="s${i%5}">${fill(n,o)}</li>`).join("")}</ul></div>`;},
  /* Family Epic: a comic page of 1 to 4 panels (caption box, speech bubbles, sound effect) and a cast page. */
  /* kids:true = everybody is in it: the picture without children, and one see-through layer for each child (o.kidPics: 1g, 2b ...). A fact is a note from a child on squared paper.
     A number at the end of a cast line = only with that many children. book.skin = every picture also exists as -tan, -brown and -deep, except bare:true (nobody in it).
     book.todo = the names of the pictures that aren't drawn yet: the panel says what it will show. */
  shot(x,o,ctx){const B=ctx.book,sk=B.skin&&!x.bare&&o.sk||"",alt=x.alt||(B.spreads.flat().flatMap(p=>p.items||[]).find(y=>y.src===x.src&&y.alt)||{}).alt||"",ks=o.kidPics||[],close=x.kids==="close"?"-"+ks.length:"",src=fill(x.src,o)+close+sk;if(B.todo&&!printing()&&B.todo.test(src))return `<span class="hb-todo">${fill(alt,o)}</span>`;
    const pic=[src,...(close?ks.filter(k=>k[1]==="b").map(k=>`${fill(x.src,o)}${close}-${k}${sk}`):x.kids?ks.map(k=>`${fill(x.src,o)}-${k}${sk}`):[])].map((u,i)=>`<img${i?' class="hb-kid"':""} src="${ctx.base}${u}.webp" alt="${i?"":fill(alt,o)}" loading="lazy" decoding="async">`).join("");return x.half!=null?`<span class="hb-half h${x.half}" style="left:${-100*x.half}%">${pic}</span>`:x.crop?`<span class="hb-crop" style="transform-origin:${x.crop[0]}% ${x.crop[1]}%;transform:scale(${x.crop[2]})">${pic}</span>`:pic;},
  panels(p,o,ctx){return `<div class="hb-panels n${p.items.length}${p.head?" headed":""}${p.look?" "+p.look:""}">${p.head?`<h4 class="hb-head">${fill(p.head[0],o)} <span>${fill(p.head[1],o)}</span></h4>`:""}${p.items.map(x=>`<div class="hb-panel${x.wide?" wide":""}${x.tall?" tall":""}${x.bar?" bar":""}${x.low?" low":""}${x.bub?" bub-"+x.bub:""}${x.sfxFoot?" sfx-foot":""}${x.fact?` fact${x.big?" big":""}`:""}"${x.pos?` style="--pos:${x.pos}"`:""}>${x.fact?`<b>${fill(x.by,o)} checked</b>${[].concat(x.fact).map(t=>`<p>${fill(t,o)}</p>`).join("")}`:x.bar?`<span class="hb-in">${T.shot(x,o,ctx)}</span>`:T.shot(x,o,ctx)}${x.cap?`<p class="hb-cap">${x.who?`<b>${fill(x.who,o)}</b>`:""}${fill(x.cap,o)}</p>`:""}${(x.say||[]).map((s,i)=>`<p class="hb-bub b${i}"${x.tail?` style="--tail:${x.tail[(o.kidPics||[]).length>1?1:0]}%"`:""}><b>${fill(s[0],o)}</b>${fill(s[1],o)}</p>`).join("")}${x.sfx?`<span class="hb-sfx">${fill(x.sfx,o)}</span>`:""}</div>`).join("")}</div>`;},
  cast(p,o,ctx){const l=p.items.filter(x=>!x[4]||x[4]<=(o.kidPics||[]).length);return `<div class="hb-cast${l.length>4?" many":""}"><h4>${fill(p.title,o)}</h4><ul>${l.map(x=>`<li><span class="hb-face" aria-hidden="true">${x[3]?T.shot({src:x[3],bare:x[5]},o,ctx):""}</span><div><b>${fill(x[0],o)}</b><em>${fill(x[1],o)}</em><small>${fill(x[2],o)}</small></div></li>`).join("")}</ul></div>`;},
  end(p,o,ctx){return `<div class="hb-center hb-end">${p.lines.map(l=>`<p>${fill(l,o)}</p>`).join("")}${p.when&&!(window.HHPrintRun&&ctx.own&&!ctx.own.has(p.wk))?`<p>${say(ctx,p.wk,p.when,o)}</p>`:""}<p class="hb-mark">Chimney Books</p></div>`;}
};
/* A family's book about somebody who died (memory): one list of signed memories dealt out over the notes pages, and a few answers and photos.
   Nothing is required and none of our example prints: an empty photo page becomes a place to glue in a print, and empty words become lines, so the book can lie open for people to write in. */
const MEMS=20;
function memorySpots(book,sp){const S={cover:[],mem:[],life:[],pics:[],last:[]},E=(i,j)=>sp&&sp.spreads[i]&&sp.spreads[i][j]||{},key=(p,e,f,k)=>{p[f]=k;e[f]=k;return k;},W={opt:true,open:true},P={chip:"Your photo",chipEs:"Tu foto"};let qa=0,ph=0,ar=0,nt=0;
  for(let n=1;n<=(book.most||MEMS);n++){const d=book.mems[n-1]||["",""],e=sp&&sp.mems[n-1]||["",""];S.mem.push({k:"m"+n,by:"n"+n,n,max:360,...W,name:`${book.unit||"Memory"} ${n}`,nameEs:`Recuerdo ${n}`,note:n>1?"":"Keep it the way they wrote it.",noteEs:n>1?"":"Déjalo tal como lo escribieron.",def:d[0],defEs:e[0]},{k:"n"+n,max:40,...W,hide:true,name:"Who wrote it",nameEs:"Quién lo escribió",note:book.byNote||"A name, and who they were to {Loved}.",noteEs:"Un nombre, y qué era de {Loved}.",def:d[1],defEs:e[1]});}
  book.spreads.forEach((s,i)=>s.forEach((p,j)=>{const e=E(i,j);
    if(p.t==="cover")S.cover.push({k:key(p,e,"pk","cover"),src:p.art,ratio:1,inch:6,art:true,...P,name:p.pic||"A photo of {Loved} on the cover",nameEs:"Una foto de {Loved} en la portada",note:p.picNote||"The one everybody already has on their phone. Leave it out and the roses stay.",noteEs:"La que todos ya tienen en el teléfono. Si la dejas vacía, se quedan las rosas."});
    if(p.t==="title"&&p.years)S.cover.push({k:key(p,e,"wk","years"),max:40,...W,name:"The years",nameEs:"Los años",note:"They go under the title. Leave it empty and there are no dates.",noteEs:"Van debajo del título. Si los dejas vacíos, no salen fechas.",def:p.years,defEs:e.years});
    if(p.t==="qa"){const k=p.said?"said":"a"+(++qa);S.life.push({k:key(p,e,"wk",k),qk:key(p,e,"qk","q"+k),max:p.big?110:220,...W,wrap:!!p.said,name:p.q,nameEs:e.q,note:p.said?"It goes on the back cover too.":"",noteEs:p.said?"También va en la contraportada.":"",def:unq(p.a),defEs:unq(e.a)},{k:p.qk,max:80,opt:true,hide:true,name:"The question",nameEs:"La pregunta",note:"",noteEs:"",def:p.q,defEs:e.q});}
    if(p.t==="stats"){p.ks=e.ks=p.rows.map((r,n)=>"r"+(n+1));p.rows.forEach((r,n)=>{const x=(e.rows||[])[n]||[];S.life.push({k:"r"+(n+1),max:40,...W,name:r[0],nameEs:x[0],note:"",noteEs:"",def:r[1],defEs:x[1]});});}
    if(p.t==="photo"){ph++;S.pics.push({k:key(p,e,"pk","p"+ph),ratio:1,inch:8.75,art:true,src:null,...P,name:`Photo page ${ph}`,nameEs:`Página de foto ${ph}`,note:p.tip||"It gets a page of its own. Leave it out and the page has a place to glue in an old print.",noteEs:e.tip||"Tiene su propia página. Si la dejas vacía, la página tiene un lugar para pegar una foto vieja."},{k:key(p,e,"wk","c"+ph),max:40,...W,name:"The words under it",nameEs:"Las palabras de abajo",note:"A place and a year are enough.",noteEs:"Con un lugar y un año basta.",def:p.cap,defEs:e.cap});}
    if(p.t==="art")S.pics.push({k:key(p,e,"pk","d"+(++ar)),ratio:1,inch:7.2,art:true,src:p.src,name:p.pic||"A photo instead of this painting",nameEs:"Una foto en lugar de esta pintura",note:"Leave it out and the picture stays.",noteEs:"Si la dejas vacía, se queda la pintura."});
    if(p.t==="notes"){p.n=e.n=nt++;book.notePages=nt;if(sp)sp.notePages=nt;}
    if(p.t==="sigs")S.last.push({k:key(p,e,"wk","names"),max:300,...W,name:"More names",nameEs:"Más nombres",note:"Everybody who wrote is on the list already. Add anyone else, with commas in between.",noteEs:"Todos los que escribieron ya están en la lista. Agrega a quien falte, con comas en medio.",def:"",defEs:""});
    if(p.t==="long"){S.life.push({k:key(p,e,"wk","how"),qk:key(p,e,"qk","qhow"),max:600,multi:true,...W,name:p.title,nameEs:e.title,note:"A recipe, a knot, how to fix the gate. One step to a line.",noteEs:"Una receta, un nudo, cómo arreglar la puerta. Un paso por renglón.",def:p.a,defEs:e.a},{k:"qhow",max:60,opt:true,hide:true,name:"The title",nameEs:"El título",note:"",noteEs:"",def:p.title,defEs:e.title});}
    if(p.t==="letter")S.last.push({k:key(p,e,"wk","letter"),max:900,multi:true,...W,name:p.title,nameEs:e.title,note:p.note||"What has happened since. What you'd say if {he} picked up the phone.",noteEs:"Lo que ha pasado desde entonces. Lo que le dirías si contestara el teléfono.",def:p.a,defEs:e.a});
    if(p.t==="end")S.last.push({k:key(p,e,"wk","bye"),max:120,...W,name:"The last words in the book",nameEs:"Las últimas palabras del libro",note:"",noteEs:"",def:p.bye,defEs:e.bye});}));
  S.last.sort((a,b)=>["letter","bye","names"].indexOf(a.k)-["letter","bye","names"].indexOf(b.k));
  return Object.entries(S).flatMap(([grp,l])=>l.map(x=>Object.assign(x,{grp})));}
/* n memories over the notes pages, in order: about two to a page, never more than three, and evenly filled */
function deal(l,pages){const w=x=>x[1].length+90,all=l.reduce((s,x)=>s+w(x),0),K=Math.min(pages,Math.max(Math.ceil(l.length/2),Math.ceil(all/620)));let out=[];
  for(let cap=Math.max(0,...l.map(w));;cap+=15){out=[];let n=0;l.forEach(x=>{if(!out.length||n+w(x)>cap||out[out.length-1].length>2){out.push([]);n=0;}out[out.length-1].push(x);n+=w(x);});if(out.length<=K||cap>all)return out;}}
/* every memory as [number, text, name, ours]: the family's as soon as there is one, ours only on screen */
function memories(ctx,o){const w=ctx.own,L=[];for(let n=1;n<=(ctx.book.most||MEMS);n++){const t=w.has("m"+n);if(t)L.push([n,t,w.has("n"+n),false]);}
  return L.length||w.print?L:ctx.book.mems.map((m,i)=>[i+1,m[0],m[1],true]);}
const NUM=["","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen","Twenty"],NUMES=["","Una","Dos","Tres","Cuatro","Cinco","Seis","Siete","Ocho","Nueve","Diez","Once","Doce","Trece","Catorce","Quince","Dieciséis","Diecisiete","Dieciocho","Diecinueve","Veinte"];
const noOwn={has:()=>"",url:()=>"",tap:(k,h)=>h,photo:(k,h)=>h,real:false};
/* the pages of a memory book, used instead of the ones in T */
const M={
  cover:(p,o,c)=>T.cover(p,o,Object.assign({},c)),
  back(p,o,c){const s=c.own.has("said");return `<div class="hb-back"><p class="hb-pull">${s?c.own.tap("said",`\u201c${esc(unq(s))}\u201d`,o):c.own.print?"":c.own.tap("said",fill(p.quote,o),o,true)}</p><p class="hb-pullwho">${fill(p.who,o)}</p><p class="hb-mark">Chimney Books</p></div>`;},
  title(p,o,c){const y=c.own.has(p.wk);return `<div class="hb-center imprint"><h3 class="hb-booktitle">${fill(c.book.title,o)}</h3>${p.years&&(y||!c.own.print)?`<p class="hb-years">${c.own.tap(p.wk,y?esc(y):fill(p.years,o),o,!y)}</p>`:""}<p class="hb-sub">${fill(p.sub,o)}</p></div>`;},
  note(p,o,c){const l=memories(c,o),ppl=new Set(l.map((x,i)=>x[2]||i)).size,Count=(es()?NUMES:NUM)[ppl]||ppl;return T.note({lines:[ppl>1?p.many:ppl?p.one:p.none,...(ppl?p.lines:p.lines.slice(1))]},Object.assign({},o,{Count}),c);},
  words(k,def,o,c){const t=c.own.has(k);return t?c.own.tap(k,esc(t),o):c.own.print?"":c.own.tap(k,fill(def,o),o,true);},
  qa(p,o,c){const t=c.own.has(p.wk),q=c.own.has(p.qk),h=q?esc(q):fill(p.q,o);if(!t&&c.own.print)return lined("story",`<h4>${h}</h4>`);
    return `<div class="hb-qa${p.big?" big":""}"><p class="hb-q">${c.own.tap(p.qk,h,o)}</p><p class="hb-a">${t&&p.said?c.own.tap(p.wk,`\u201c${esc(unq(t))}\u201d`,o):M.words(p.wk,p.a,o,c)}</p></div>`;},
  stats(p,o,c){return `<div class="hb-stats hb-small"><h4>${fill(p.title,o)}</h4><dl>${p.rows.map((r,i)=>`<dt>${fill(r[0],o)}</dt><dd>${M.words(p.ks[i],r[1],o,c)||"&nbsp;"}</dd>`).join("")}</dl></div>`;},
  photo(p,o,c){const u=c.own.url(p.pk);if(u||(p.src&&!c.own.real))return `<figure class="hb-photo">${c.own.photo(p.pk,`<img src="${u?esc(u):c.base+p.src+".webp"}" alt="${u?(es()?"Tu foto":"Your photo"):esc(fill(p.alt,o))}">`,o)}${c.own.has(p.wk)||!c.own.print?`<figcaption>${M.words(p.wk,p.cap,o,c)}</figcaption>`:""}</figure>`;
    const t=es()?"Un lugar para una foto":"A place for a photo";return `<div class="hb-album">${c.own.print?`<span><em>${t}</em></span>`:c.own.photo(p.pk,`<span><em>${es()?"Aquí va tu foto, o un lugar para pegar una vieja":"Your photo goes here, or a place to glue in an old print"}</em></span>`,o)}</div>`;},
  art:(p,o,c)=>T.art(p,o,c),
  notes(p,o,c){const l=memories(c,o),pg=deal(l,c.book.notePages||7),mine=pg[p.n],free=[...Array(c.book.most||MEMS)].map((_,i)=>i+1).find(n=>!c.own.has("m"+n));
    if(!mine)return lined("story",`<h4>${es()?"Otro recuerdo":c.book.unit?"One more note":"One more memory"}</h4><p class="hb-sub">${!c.own.print&&p.n===pg.length&&free?c.own.tap("m"+free,es()?"+ Agregar un recuerdo":c.book.unit?"+ Add a note":"+ Add a memory",o):es()?"Escríbelo aquí, y pon tu nombre abajo.":"Write it here, and put your name at the bottom."}</p>`);
    return `<div class="hb-notes n${mine.length}">${mine.map((x,i)=>`<div class="hb-card c${i%3}"><p>${c.own.tap("m"+x[0],x[3]?fill(x[1],o):esc(x[1]),o,x[3])}</p>${x[2]||!c.own.print?`<span>${c.own.tap("n"+x[0],x[2]?(x[3]?fill(x[2],o):esc(x[2])):es()?"+ Quién lo escribió":"+ Who wrote it",o,x[3])}</span>`:""}</div>`).join("")}</div>`;},
  sigs(p,o,c){const more=c.own.has(p.wk).split(/[,;\n]+/),N=[...new Set([...memories(c,o).map(x=>String(x[2]).split(",")[0]),...more].map(x=>x.trim()).filter(Boolean))];
    if(!N.length)return lined("story",`<h4>${fill(p.title,o)}</h4>`);return `<div class="hb-sigs${N.length>15?" many":""}"><h4>${fill(p.title,o)}</h4><ul>${N.map((n,i)=>`<li class="s${i%5}">${esc(n)}</li>`).join("")}</ul>${c.own.print||c.own===noOwn?"":`<p class="hb-add">${c.own.tap(p.wk,es()?"+ Agregar nombres":"+ Add names",o)}</p>`}</div>`;},
  long:(p,o,c)=>M.letter(p,o,c),
  letter(p,o,c){const t=c.own.has(p.wk),q=p.qk&&c.own.has(p.qk),h0=q?esc(q):fill(p.title,o),h=`<h4>${p.qk?c.own.tap(p.qk,h0,o):h0}</h4>`;if(!t&&c.own.print)return lined("story",h);return `<div class="hb-story hb-letter">${h}${(t||p.a).split(/\n+/).filter(x=>x.trim()).map(x=>`<p>${c.own.tap(p.wk,t?esc(x):fill(x,o),o,!t)}</p>`).join("")}</div>`;},
  end(p,o,c){const b=M.words(p.wk,p.bye,o,c);return `<div class="hb-center hb-end">${b?`<p>${b}</p>`:""}${p.lines.map(l=>`<p>${fill(l,o)}</p>`).join("")}<p class="hb-mark">Chimney Books</p></div>`;}
};
/* a team's book has a page for each player, so its pages depend on the answers */
/* trim: a group book is as long as what people wrote. Spreads that would hold no note come out, and the notes are dealt out again over the rest. */
function trimmed(book,o,own){const all=book.spreads,only=s=>s.every(p=>p.t==="notes"),L=memories({book,own},o),need=deal(L,book.notePages).length;let have=book.notePages;const out=new Set();
  for(let i=all.length-1;i>0&&have-2>=need;i--)if(only(all[i])){out.add(i);have-=2;}
  let n=0;return Object.assign({},book,{notePages:have,spreads:all.filter((_,i)=>!out.has(i)).map(s=>s.map(p=>p.t==="notes"?Object.assign({},p,{n:n++}):p))});}
/* plan = which pages each edition has (Look How Far: a page or half a page for each school year). The finished example always shows the longest one. */
const planned=new Map(),planShape=(book,o,own)=>{if(book.team&&window.HHTeam)return HHTeam.shape(book,o,own);if(book.versions)return versioned(book,o);if(book.trim&&own&&own.real)return trimmed(book,o,own);const l=book.plan&&own&&own.real&&book.plan[o.Stage];if(!l)return book;
  const k=book.title+o.Stage;if(!planned.has(k))planned.set(k,Object.assign({},book,{spreads:l.map(i=>book.spreads[i])}));return planned.get(k);};
function pageHtml(p,o,ctx,side){if(ctx.book.team)return HHTeam.pageHtml(p,o,ctx,side);let f=ctx.book.pages&&ctx.book.pages[p.t]||T[p.t]||T.note;if(ctx.book.memory&&M[p.t]){f=M[p.t];ctx=Object.assign({},ctx,{own:Object.assign({},ctx.own||noOwn,{print:!!ctx.own&&printing()})});}
  return `<div class="hb-pg ${side} t-${p.t}">${f(p,o,ctx)}</div>`;}
function spreadHtml(book,i,o,ctx){const s=book.spreads[i];return `<div class="hb-spread${i===0||s.shut?" is-cover":""}${s.shut?" is-back":""}${book.shut&&(i===0||s.shut)?" alone":""}">${pageHtml(s[0],o,ctx,"l")}${pageHtml(s[1],o,ctx,"r")}</div>`;}
/* face: page 1 sits alone on the right, as in the printed book (the art book from a family's own pieces) */
const label=(i,book)=>book&&book.spreads[i]&&book.spreads[i].shut?(es()?"Contraportada":"Back cover"):i===0?(es()?"Portada":book&&book.shut?"Front cover":"Cover"):book&&book.face?i===1||i===book.spreads.length-1-(book.shut||0)&&book.count%2===0?`${es()?"Página":"Page"} ${i===1?1:book.count}`:es()?`Páginas ${i*2-2} y ${i*2-1}`:`Pages ${i*2-2} and ${i*2-1}`:es()?`Páginas ${i*2} y ${i*2+1}`:`Pages ${i*2} and ${i*2+1}`;/* page 1 is the short "For" page that tools/print/print.html puts first */

/* ---------- viewer ---------- */
function mount(el,opt){
  /* a book with a drawn back cover lies on the table like the printed one (Jian, Dec 28: "what's actually on the left page?"): closed, the front cover alone; the white inside of the
     cover across from page 1; all pages as they print, two by two; the last page and the white inside of the back; the back cover alone */
  const shape=(b,v,w)=>{const s=planShape(b,v,w);return window.HHTeam&&HHTeam.shut(s,v)?Object.assign({},s,{shut:1,face:true,count:s.spreads.length*2,spreads:[s.spreads[0],[{t:"inside"},{t:"first"}],...s.spreads.slice(1),[{t:"colo"},{t:"inside"}],Object.assign([...s.spreads[0]],{shut:true})]}):s;};
  let book=shape(opt.book,opt.vars(),opt.own),n=book.spreads.length;
  const ctx={book,base:opt.base,photos:[],drawing:null,ded:null,own:opt.own||null};
  const styles=book.styles||STYLES;let i=0,o=opt.vars(),style=styles.some(s=>s[0]===opt.style)?opt.style:styles[0][0];ctx.style=style;
  const jumps=()=>book.spreads.map((_,k)=>`<button type="button" data-i="${k}">${k===0?(es()?"Portada":"Cover"):book.spreads[k].shut?(es()?"Contraportada":"Back"):book.face?Math.max(1,k*2-2):k*2}</button>`).join("");
  el.classList.add("hb");
  el.innerHTML=`<div class="hb-stage" tabindex="0" aria-roledescription="book" aria-label="Sample book, use the arrow keys to turn pages"><div class="hb-book hb-${style}"></div>
    <button type="button" class="look-nav prev" aria-label="Previous pages">&#8249;</button><button type="button" class="look-nav next" aria-label="Next pages">&#8250;</button></div>
   <div class="look-bar"><span class="hb-count"></span><div class="hb-jump" role="group" aria-label="Go to pages">${jumps()}</div>${book.lookNote?`<p class="hb-look-note">${book.lookNote}</p>`:""}</div>`;
  const pg=el.querySelector(".hb-book"),cnt=el.querySelector(".hb-count"),jumpBox=el.querySelector(".hb-jump"),stage=el.querySelector(".hb-stage");
  /* phones (and narrow columns) show one page at a time; the page turns over from the spine.
     p counts single pages: 0 = cover, then 2k-1 and 2k are the left and right pages of spread k. */
  /* Dec 21 (Jian): phones keep the open two-page book too, with a Full screen button; single-page mode stays off */
  let one=false,p=0,P=1+2*(n-1),jump=[...jumpBox.children];
  /* the whole printed book, also where only its first pages are shown: opt.book.whole = all its pairs of pages and the cover */
  const count=()=>2*(opt.book.whole&&n===opt.book.spreads.length?opt.book.whole:n);
  const sp2p=k=>k===0?0:2*k-1,p2sp=q=>Math.ceil(q/2);
  /* opt.note: one line under the book when a choice (a cat, a brother) has words but no pictures yet */
  const noteEl=document.createElement("p");noteEl.className="hb-artnote";noteEl.setAttribute("role","status");el.append(noteEl);
  /* a team's or a class's book: how many players, right under the pages */
  const many=opt.book.team&&opt.own&&window.HHTeam&&!window.HHPrintRun?document.createElement("div"):null;if(many){many.className="tm-count";noteEl.before(many);el.querySelector(".look-bar").before(many);}
  /* on the order page: change what is on these two pages, or go back to an earlier step (HHEdit, assets/site.js) */
  let eb=null;const edit=f=>{eb=document.createElement("button");eb.type="button";eb.className="hb-chg";eb.innerHTML=HHChg();eb.setAttribute("aria-label",HHChg(1));eb.onclick=()=>f(pg);cnt.after(eb);ebText();},ebText=()=>eb.classList.toggle("off",!!opt.canEdit&&!opt.canEdit(pg));
  const setMany=()=>{if(!many)return;const z=many.querySelector("select");if(z)z.value=String(HHTeam.size(o));else many.innerHTML=HHTeam.count(opt.book,o);};
  const setNote=()=>{setMany();const t=opt.note?opt.note():"";noteEl.textContent=t;noteEl.hidden=!t;};
  function show(){setNote();pg.className=`hb-book hb-${style}`;
    if(one){const s=book.spreads[i],side=p===0?"r":(p%2?"l":"r");pg.innerHTML=`<div class="hb-spread one${p===0?" is-cover":""}">${pageHtml(p===0?s[1]:s[p%2?0:1],o,ctx,side)}</div>`;
      cnt.textContent=p===0?label(0):(es()?`Página ${p} de ${P-1}`:`Page ${p} of ${P-1}`);}
    else{pg.innerHTML=spreadHtml(book,i,o,ctx);fit(pg);cnt.textContent=i===0||book.spreads[i].shut?label(i,book):`${label(i,book)} ${es()?"de":"of"} ${book.face?book.count:count()}`;}
    jump.forEach((b,k)=>b.setAttribute("aria-current",k===i?"true":"false"));if(eb)ebText();if(window.HHPics&&/books\/([^/]+)\//.test(opt.base||""))HHPics(pg,RegExp.$1,o.Kid,!!book.team);if(opt.onShow)opt.onShow(i);}
  const pages=()=>{const sp=pg.querySelector(".hb-spread");return sp?[...sp.querySelectorAll(":scope > .hb-pg")]:[];};
  const anim=(old,fwd,instant)=>{if(instant||!window.HHMotion)return;const sp=pg.querySelector(".hb-spread");if(!sp)return;
    const ok=one?HHMotion.flip1(sp,old[0],pages()[0],fwd):HHMotion.flip(sp,old,pages(),fwd);if(!ok)HHMotion.turn(pg,fwd);else if(HHMotion.rustle)HHMotion.rustle(opt.mood||((/books\/([^/]+)\//.exec(opt.base||"")||[])[1]));};
  /* go(k): to spread k (cover = 0). step(d): one page on phones, one spread elsewhere */
  const go=(k,instant)=>{k=Math.max(0,Math.min(n-1,k));if(k===i&&(!one||p===sp2p(k)))return;const fwd=one?sp2p(k)>p:k>i,old=pages().map(x=>x.cloneNode(true));i=k;p=sp2p(k);pg.setAttribute("aria-live","polite");show();anim(old,fwd,instant);};
  const step=(d,instant)=>{if(!one)return go(i+d,instant);const q=Math.max(0,Math.min(P-1,p+d));if(q===p)return;const old=pages().map(x=>x.cloneNode(true));p=q;i=p2sp(q);pg.setAttribute("aria-live","polite");show();anim(old,d>0,instant);};
  el.querySelector(".prev").onclick=()=>step(-1);el.querySelector(".next").onclick=()=>step(1);
  jumpBox.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b)go(+b.dataset.i);});
  const resize=()=>{const b=shape(opt.book,o,opt.own);if(b===book)return;const same=b.spreads.length===n;if(same&&!b.versions)return;book=ctx.book=b;if(same)return;n=b.spreads.length;P=1+2*(n-1);if(i>n-1){i=n-1;p=sp2p(i);}jumpBox.innerHTML=jumps();jump=[...jumpBox.children];};
  stage.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){step(-1,true);e.preventDefault();}if(e.key==="ArrowRight"){step(1,true);e.preventDefault();}});
  const hook=()=>{if(window.HHMotion){HHMotion.turnGestures(pg,d=>step(d));pg.style.cursor="pointer";if(HHMotion.soundButton&&!el.querySelector(".hb-sound"))el.querySelector(".look-bar").prepend(HHMotion.soundButton());if(HHMotion.fullButton&&!el.querySelector(".hb-full"))el.querySelector(".look-bar").prepend(HHMotion.fullButton(el));}};if(window.HHMotion||document.readyState!=="loading")hook();else document.addEventListener("DOMContentLoaded",hook);
  const slots=book.spreads.flat().filter(p=>p.slot!==undefined).sort((a,b)=>a.slot-b.slot);
  const firstSpread=slot=>book.spreads.findIndex(s=>s.some(p=>p.slot===slot));
  /* a book with its own looks (assets/artbook.js) shows a row of small covers to choose from */
  const pickBox=opt.pick&&window.HHArtBook?document.createElement("div"):null,looks=()=>{if(pickBox)pickBox.querySelectorAll("[data-look]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.look===style?"true":"false"));const f=pickBox&&pickBox.querySelector(".ab-own");if(f)f.hidden=style!=="hold";};
  const covers=()=>{if(pickBox){const at=pickBox.querySelector(".ab-pick>div"),x=at?at.scrollLeft:0;pickBox.innerHTML=HHArtBook.picker(book,o,opt.base,style);HHArtBook.fit(pickBox);pickBox.querySelector(".ab-pick>div").scrollLeft=x;}};
  if(pickBox){pickBox.className="ab-looks";el.append(pickBox);covers();pickBox.addEventListener("click",e=>{const f=e.target.closest("[data-face]");if(f)return HHArtBook.onFace(f);const b=e.target.closest("[data-look]");if(!b||b.dataset.look===style)return;style=ctx.style=b.dataset.look;show();looks();opt.pick(style);});
    const face=()=>{if(!pg.isConnected)return document.removeEventListener("hh-photo",face);show();covers();};document.addEventListener("hh-photo",face);}
  if(opt.edit)edit(opt.edit);
  show();
  if((book.pages||pickBox)&&document.fonts)document.fonts.ready.then(()=>{if(!pg.isConnected)return;fit(pg);if(pickBox)HHArtBook.fit(pickBox);});
  if(opt.own){const on=()=>{if(!pg.isConnected){document.removeEventListener("hh-photo",on);return;}resize();show();};document.addEventListener("hh-photo",on);}
  return {
    go,edit,seek(f){const k=book.spreads.findIndex(s=>s.some(f));if(k>=0)go(k);},get index(){return i;},count:n,slots:slots.length,
    update(){o=opt.vars();resize();show();covers();},
    style(s){style=ctx.style=s;show();looks();},get look(){return style;},
    photos(files){ctx.photos.forEach(u=>u&&URL.revokeObjectURL(u));ctx.photos=[];[...files].slice(0,slots.length).forEach((f,k)=>ctx.photos[k]=URL.createObjectURL(f));go(firstSpread(0));return ctx.photos.length;},
    drawing(file){if(ctx.drawing)URL.revokeObjectURL(ctx.drawing);ctx.drawing=file?URL.createObjectURL(file):null;go(0);},
    dedication(file){if(ctx.ded)URL.revokeObjectURL(ctx.ded);ctx.ded=file?URL.createObjectURL(file):null;go(1);},
    reset(){ctx.photos.forEach(u=>u&&URL.revokeObjectURL(u));ctx.photos=[];if(ctx.drawing)URL.revokeObjectURL(ctx.drawing);ctx.drawing=null;show();}
  };
}
window.HHBook={shape:planShape,spots,fit,mount,spreadHtml,pageHtml,STYLES,label};
})();
