/* The opening screen's covers show what the family gives (Jian, Dec 26, 2026: "your photo part can show parents that it's customizable").
   The covers stay closed and large. The name on the middle one has a dotted outline and changes to another name and back, a name typed in the box goes on all of them,
   and a cover with a real spot for a photo or a drawing says so. Moving the books stays in motion.js (stage.hs).
   spread() draws real inside pages for the shop photos (tools/mockup/flat-spread.mjs). */
(()=>{
const stage=document.getElementById("float-stage"),P=window.HHPrint;
if(!stage||!P)return;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,B="assets/books/",YW=B+"youre-welcome/";
/* at = which open pages, name = the field the box fills, mark = fields shown in yellow, keep = the page a phone shows whole (l or r), eg = our sample photo for an empty photo spot, chip = what the picture is */
const PAGE={
  "goat-reason":{at:4,name:"Kid",mark:["Kid","Old","Cat"],keep:"l",eg:YW+"eg-face.webp"},
  "in-my-words":{at:2,name:"Kid",mark:["Kid","Rel"],words:".hb-a",keep:"r",chip:[".hb-photo","Your photo"]},
  "our-bed":{at:1,name:"A",mark:["A","B"],keep:"l"},
  "our-words":{at:3,name:"K2",mark:["P1","P2","K1","K2"],keep:"r"},
  "very-old":{at:8,name:"Sib1",mark:["Sib1","Sib2","Sib3","Went"],keep:"r"},
  "clang":{at:9,name:"Baby",mark:["Baby","Grown","Loud"],keep:"l"},
  "best-loser":{at:11,name:"Kid",mark:["Kid","Pal"],keep:"r",eg:YW+"eg-friend.webp"},
  "thank-you-coach":{at:7,name:"Coach",mark:["Coach","Team"],keep:"l"},
  "coach-basketball":{at:7,name:"Coach",mark:["Coach","Team"],keep:"l"},
  "socks":{at:20,name:"You",mark:["You","Dog"],keep:"r"},
  "two-mints":{at:7,name:"Kid",mark:["Kid","Elder"],keep:"r"},
  "grandpas-stories":{at:7,name:"Grandkid",mark:["Elder","Grandkid"],words:".hb-a",keep:"r",chip:[".hb-photo","Your photo"]},
  "youre-welcome":{at:3,name:"Kid",mark:["Kid"],text:["You rode a bike."],keep:"l"},
  "fridge-gallery":{at:7,name:"Kid",mark:["Kid"],words:".hb-said,em",keep:"l",chip:[".hb-photo,.hb-frame","Your photo","Their drawing"]},
  /* only for the shop photos */
  "eight-oh-one":{at:16,name:"Kid",mark:["Kid"],keep:"l",eg:YW+"eg-face.webp"},
  "goodnight":{at:"end",name:"Kid",mark:["Kid"],keep:"l",eg:YW+"eg-quiet.webp"}
};
const COACH=new Set(["thank-you-coach","coach-basketball"]);
const esc=P.site.esc,gift=id=>P.gift(id);
const NM=window.HHName;let typed=NM.name();
const givenOf=id=>{const s=PAGE[id],t=typed.trim();return !t||!s?{}:{[s.name]:COACH.has(id)&&!/^coach\b/i.test(t)?"Coach "+t:t};};

/* ---------- the four books with their own page layouts load when they are needed ---------- */
const got={},load=src=>got[src]||(got[src]=new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=no;document.head.append(s);}));
const OWN=new Set(["each-other","in-my-words","grandpas-stories","thank-you-coach","coach-basketball","fridge-gallery"]);
const ready=id=>!OWN.has(id)?Promise.resolve():Promise.all([load("assets/book.js"),COACH.has(id)?load("assets/players.js").then(()=>load("assets/team.js")):0]).then(()=>load(`${B}${id}/book.js`));

/* ---------- yellow marker over the family's own words ---------- */
const rx=t=>t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
function mark(el,vals){const v=[...new Set(vals.filter(Boolean).map(x=>esc(x).replace(/&#39;|'/g,"’")).concat(vals.filter(Boolean)))].sort((a,b)=>b.length-a.length);if(!v.length)return;
  const re=new RegExp(`(?<![\\p{L}\\p{N}])(${v.map(rx).join("|")})(?![\\p{L}\\p{N}])`,"giu"),w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),all=[];while(w.nextNode())all.push(w.currentNode);
  all.forEach(n=>{if(n.parentElement.closest("svg,mark,.ph-chip,.ph-slot,.hb-mark")||!re.test(n.data))return;re.lastIndex=0;const f=document.createDocumentFragment();let at=0,m;
    while((m=re.exec(n.data))){f.append(n.data.slice(at,m.index));const k=document.createElement("mark");k.textContent=m[0];f.append(k);at=m.index+m[0].length;}
    f.append(n.data.slice(at));if(/flex/.test(getComputedStyle(n.parentElement).display)){const p=document.createElement("span");p.append(f);n.replaceWith(p);}else n.replaceWith(f);});}
const wrap=q=>{if(q.closest("mark")||q.querySelector("mark"))return;const k=document.createElement("mark");k.append(...q.childNodes);q.append(k);};

/* ---------- one open spread as HTML, fitted off screen so the 3D turn can't disturb the measuring ---------- */
const bench=document.createElement("div");bench.className="io-bench";bench.setAttribute("aria-hidden","true");bench.inert=true;document.body.append(bench);
async function spread(id,w,h){await ready(id);if(document.fonts)await document.fonts.ready;
  const g=gift(id),s=PAGE[id],base=`${B}${id}/`,given={...givenOf(id),...s.given},el=document.createElement("div");let o,vals;el.style.cssText=`width:${w*2}px;--ph:${h}px`;
  const K=OWN.has(id)&&window.HHBooks&&HHBooks[id];
  if(K){o=P.vars(g,given);const own=P.ownPages(g),k=HHBook.shape(K,o,own),st=(k.styles||HHBook.STYLES)[0][0];el.className="io-sp hb";el.innerHTML=`<div class="hb-book hb-${st}">${HHBook.spreadHtml(k,s.at,o,{book:k,base,photos:[],own,style:st})}</div>`;bench.append(el);HHBook.fit(el);}
  else{o=P.storyVars(g,given);const S=s.at==="end"?[{end:"photo"},{end:"words"}]:s.at==="first"?[{ded:1},P.storySpreads(g,o)[0][1]]:P.storySpreads(g,o)[s.at];el.className="io-sp "+P.storyCls(g,S)+"";el.innerHTML=`<div class="spread">${S.map(p=>P.storyPage(g,o,p,base)).join("")}</div>`;bench.append(el);P.storyFit(el);}
  vals=s.mark.map(k=>o[k]);if(K&&K.players)vals.push(...K.players.map(p=>p[0]));
  if(s.eg)el.querySelectorAll(".ph-win.empty").forEach(x=>{x.classList.remove("empty");x.innerHTML=`<img src="${s.eg}" alt="">`;x.parentElement.insertAdjacentHTML("beforeend",`<span class="ph-chip io-under"></span>`);});
  el.querySelectorAll(".ph-chip").forEach(c=>{c.textContent="Your photo";});
  if(s.chip)el.querySelectorAll(s.chip[0]).forEach(f=>f.insertAdjacentHTML("beforeend",`<span class="ph-chip io-chip">${f.matches(".hb-photo")||!s.chip[2]?s.chip[1]:s.chip[2]}</span>`));
  el.querySelectorAll(".ws").forEach(wrap);if(s.words)el.querySelectorAll(s.words).forEach(wrap);
  mark(el,vals.concat(s.text||[]));
  el.querySelectorAll("img").forEach(i=>{i.loading="eager";i.alt="";});
  el.querySelectorAll("button,[tabindex],[role]").forEach(b=>{b.removeAttribute("role");b.removeAttribute("title");b.tabIndex=-1;});
  const html=el.outerHTML;el.remove();return html;}

/* ---------- the covers ---------- */
/* say = the sample's names as the cover prints them, alt = what they change to for a moment, name = the field the box fills if it isn't PAGE's,
   slip = [words, left, top, tilt] on a spot the family really fills, never over a face or a drawing, line = the small line under the title (coverBy in gifts.js) */
const COVER={
  "goat-reason":{say:"Nora",h:31,alt:"Ella"},
  "in-my-words":{say:"Leo",alt:"Max"},
  "our-bed":{say:"Dana and Marcus",h:26,alt:"Priya and Tom",line:"Dana and Marcus",down:"7%",bg:"#cfdbdb"},
  "our-words":{say:"Riveras",alt:"Parkers"},
  "very-old":{say:"Nora, Sam and June",h:23,alt:"Ella, Max and Ruby"},
  "clang":{say:"Luna",alt:"Theo",line:"Luna is asleep."},
  "best-loser":{say:"Otis",alt:"Milo"},
  "coach-basketball":{say:"Coach Dan",alt:"Coach Kim",line:"From the Winter 2026 Kangaroos"},
  "thank-you-coach":{say:"Coach Dan",alt:"Coach Kim",line:"From the Spring 2026 Comets"},
  "socks":{say:"Biscuit",alt:"Pepper",name:"Dog"},
  "two-mints":{say:"Otis",h:22,alt:"Ezra",line:"For Otis, about Grandpa’s coat"},
  "grandpas-stories":{say:"Walt",alt:"Joe",slip:["Your photo",50,93,-2]},
  "youre-welcome":{say:"Sam",h:23,alt:"Ava"},
  "fridge-gallery":{say:"Maya",alt:"Lucy"}
};
function start(){
  const hs=stage.hs,{items,books,info}=hs;
  const bar=document.createElement("form");bar.className="io-name";bar.innerHTML=`<label for="io-in">Try a name</label><input id="io-in" type="text" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Nora"><button type="button" class="io-x" aria-label="Clear the name" hidden>&#215;</button>`;const room=document.querySelector(".io-wait");/* index.html keeps its place free, so the book doesn't jump when the box arrives */if(room)room.replaceWith(bar);else stage.before(bar);
  const input=bar.querySelector("input"),x=bar.querySelector(".io-x");input.value=typed;bar.addEventListener("submit",e=>{e.preventDefault();input.blur();});
  const covers=items.map((it,i)=>{const c=COVER[it.id];if(!c)return null;const f=books[i].querySelector(".front"),h=f.querySelector("b"),in1=document.createElement("span");in1.append(...h.childNodes);h.append(in1); /* one box, so a title split by the outline still breaks its lines the same way */
    if(c.line)f.querySelector("b").insertAdjacentHTML("beforeend",`<small class="io-line">${esc(c.line)}</small>`);
    if(c.down){f.style.setProperty("--down",c.down);f.style.background=c.bg;}
    if(c.slip)(f.querySelector("i")||f).insertAdjacentHTML("beforeend",`<span class="io-slip" style="left:${c.slip[1]}%;top:${c.slip[2]}%;rotate:${c.slip[3]}deg">${esc(c.slip[0])}</span>`);
    /* the names get their own element, so they can have the outline and change */
    const w=document.createTreeWalker(f,NodeFilter.SHOW_TEXT),t=[],spots=[];while(w.nextNode())if(w.currentNode.data.includes(c.say))t.push(w.currentNode);
    t.forEach(n=>{const at=n.data.indexOf(c.say),s=document.createElement("span");s.className="io-nm";s.textContent=c.say;const rest=n.splitText(at);rest.data=rest.data.slice(c.say.length);const w=document.createElement("span"),end=/^\S*/.exec(rest.data)[0];w.className="io-w"+(c.say.includes(" ")?"":" one");rest.data=rest.data.slice(end.length);w.append(s,end);rest.before(w);spots.push(s);}); /* w keeps the comma or the ’s with its name */
    const g=gift(it.id),field=c.name||PAGE[it.id].name,def=(g.fields.find(x=>x.k===field)||{}).def||"";
    return {id:it.id,c,g,field,def,spots,f};});
  const given=c=>{const t=typed.trim();return !t?null:{[c.field]:COACH.has(c.id)&&!/^coach\b/i.test(t)?"Coach "+t:t};};
  /* the box fills one name; a line that holds two names keeps the other one */
  const both=(c,n)=>{const re=new RegExp(`(?<![\\p{L}])(${rx(c.def)}|${rx(n)})(?![\\p{L}])`,"gu");return c.c.say.replace(re,w=>w===c.def?n:c.def);}; /* June, on "Nora, Sam and June": June, Sam and Nora */
  /* a long name makes the words smaller until they fit: the title keeps off the drawing (h = its room, in % of the cover), a name on a badge stays on the badge */
  const fit=c=>{const f=c.f,H=f.clientHeight,b=f.querySelector("b"),over=()=>b.scrollWidth>b.clientWidth+1||(f.classList.contains("at-bn")?b.scrollHeight>b.clientHeight+1:c.c.h&&b.offsetHeight>H*c.c.h/100);
    if(!H)return;let k=1;b.style.setProperty("--k",1);while(k>.4&&over())b.style.setProperty("--k",(k-=.04).toFixed(2));
    f.querySelectorAll("u").forEach(u=>{if(u.dataset.fs===undefined)u.dataset.fs=u.style.fontSize;u.style.fontSize=u.dataset.fs;const w=f.clientWidth*.125;if(u.offsetWidth>w)u.style.fontSize=(parseFloat(getComputedStyle(u).fontSize)*w/u.offsetWidth).toFixed(2)+"px";});};
  const joined=t=>t.replace(/-/g,"\u2060-\u2060"); /* Mary-Jo stays on one line */
  const names=()=>{x.hidden=!typed.trim();covers.forEach(c=>{if(!c)return;const v=given(c),n=v&&joined(v[c.field]);
    c.f.querySelectorAll(".io-was").forEach(s=>{s.textContent=s.dataset.was;s.classList.remove("io-was");});
    c.spots.forEach(s=>{s.textContent=n&&c.c.say.includes(c.def)?both(c,n):c.c.say;});
    /* the box's name can also stand outside the outline: "Told by Grandpa Walt, for Noah" */
    if(n&&!c.c.say.includes(c.def)){const w=document.createTreeWalker(c.f,NodeFilter.SHOW_TEXT);let x;while((x=w.nextNode()))if(c.def&&x.data.includes(c.def)){const s=document.createElement("span");s.className="io-was";s.dataset.was=c.def;s.textContent=n;const r=x.splitText(x.data.indexOf(c.def));r.data=r.data.slice(c.def.length);r.before(s);break;}}
    fit(c);});};
  /* the middle book shows once that its name is not fixed: another family's name, and back */
  let t=[],turned=-1;const stop=()=>{t.forEach(clearTimeout);t=[];if(turned>=0){const c=covers[turned];c.spots.forEach(s=>s.classList.remove("io-out"));turned=-1;names();}};
  const swap=(c,words)=>{c.spots.forEach(s=>s.classList.add("io-out"));t.push(setTimeout(()=>c.spots.forEach(s=>{s.textContent=words;s.classList.remove("io-out");}),200));};
  const demo=()=>{stop();const i=hs.mid(),c=covers[i];if(!c||reduce||typed.trim()||document.activeElement===input)return;turned=i;t.push(setTimeout(()=>swap(c,c.c.alt),900),setTimeout(()=>swap(c,c.c.say),2700));};
  let seen=-1;stage.addEventListener("hs-mid",()=>{stop();seen=-1;});stage.addEventListener("hs-still",()=>{if(seen!==hs.mid()){seen=hs.mid();demo();}});
  const hold=()=>hs.hold(document.activeElement===input); /* the books stand still while somebody types, then they move on with the name */
  input.addEventListener("focus",()=>{stop();hold();});input.addEventListener("blur",hold);
  input.addEventListener("input",()=>{stop();typed=input.value.replace(/[<>{}]/g,"");NM.set(typed);names();hold();});
  x.addEventListener("click",()=>{stop();input.value=typed="";NM.clear();names();input.focus();});
  /* typed further down the page, in another tab, or before coming back with the Back button */
  const again=()=>{const n=NM.name();if(document.activeElement===input||n===typed)return;stop();input.value=typed=n;names();hold();};
  document.addEventListener("hh-name",again);addEventListener("storage",again);addEventListener("pageshow",e=>{if(e.persisted)again();});
  names();hold();demo();
  if(document.fonts)document.fonts.ready.then(()=>covers.forEach(c=>c&&fit(c)));let rs=0;addEventListener("resize",()=>{clearTimeout(rs);rs=setTimeout(()=>covers.forEach(c=>c&&fit(c)),200);});
}
window.HHInside={PAGE,spread};
if(stage.hs)start();else stage.addEventListener("hs-ready",start,{once:true});
})();
