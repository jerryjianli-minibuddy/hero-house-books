/* PREVIEW, not on the live home page yet (preview-home.html). Jian, Dec 26, 2026: "people being able to see the personalized content is very important too".
   The book in the middle of the opening screen opens by itself to a real inside page. What a family gives us is marked in yellow, and a name typed in the box goes into the books.
   The moving of the books stays in motion.js (stage.hs). */
(()=>{
const stage=document.getElementById("float-stage"),P=window.HHPrint;
if(!document.body.dataset.look||!stage||!P)return;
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
  "how-we-got-coach":{at:10,name:"Coach",mark:["Coach","P1","P2","P3","P4"],keep:"l"},
  "socks":{at:20,name:"You",mark:["You","Dog"],keep:"r"},
  "two-mints":{at:7,name:"Kid",mark:["Kid","Elder"],keep:"r"},
  "grandpas-stories":{at:7,name:"Grandkid",mark:["Elder","Grandkid"],words:".hb-a",keep:"r",chip:[".hb-photo","Your photo"]},
  "youre-welcome":{at:3,name:"Kid",mark:["Kid"],text:["You rode a bike."],keep:"l"},
  "fridge-gallery":{at:7,name:"Kid",mark:["Kid"],words:".hb-said,em",keep:"l",chip:[".hb-photo,.hb-frame","Your photo","Their drawing"]},
  /* only for the shop photos (tools/mockup/make-open.mjs) */
  "eight-oh-one":{at:1,name:"Kid",mark:["Kid"],text:["seven","eight o’clock"],keep:"l"},
  "goodnight":{at:10,name:"Kid",mark:["Kid","Tuck"],keep:"r",eg:"tools/mockup/eg-grandma.jpg"}
};
const esc=P.site.esc,gift=id=>P.gift(id);
let typed="";
const givenOf=id=>{const s=PAGE[id],t=typed.trim();return !t||!s?{}:{[s.name]:id==="how-we-got-coach"&&!/^coach\b/i.test(t)?"Coach "+t:t};};

/* ---------- the four books with their own page layouts load when they are needed ---------- */
const got={},load=src=>got[src]||(got[src]=new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=no;document.head.append(s);}));
const OWN=new Set(["in-my-words","grandpas-stories","how-we-got-coach","fridge-gallery"]);
const ready=id=>!OWN.has(id)?Promise.resolve():Promise.all([load("assets/book.js"),id==="how-we-got-coach"?load("assets/team.js"):0]).then(()=>load(`${B}${id}/book.js`));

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
  const g=gift(id),s=PAGE[id],base=`${B}${id}/`,given=givenOf(id),el=document.createElement("div");let o,vals;el.style.cssText=`width:${w*2}px;--ph:${h}px`;
  const K=OWN.has(id)&&window.HHBooks&&HHBooks[id];
  if(K){o=P.vars(g,given);const own=P.ownPages(g),k=HHBook.shape(K,o,own),st=(k.styles||HHBook.STYLES)[0][0];el.className="io-sp hb";el.innerHTML=`<div class="hb-book hb-${st}">${HHBook.spreadHtml(k,s.at,o,{book:k,base,photos:[],own,style:st})}</div>`;bench.append(el);HHBook.fit(el);}
  else{o=P.storyVars(g,given);const S=P.storySpreads(g,o)[s.at];el.className="io-sp "+P.storyCls(g,S)+"";el.innerHTML=`<div class="spread">${S.map(p=>P.storyPage(g,o,p,base)).join("")}</div>`;bench.append(el);P.storyFit(el);}
  vals=s.mark.map(k=>o[k]);if(K&&K.players)vals.push(...K.players.map(p=>p[0]));
  if(s.eg)el.querySelectorAll(".ph-win.empty").forEach(x=>{x.classList.remove("empty");x.innerHTML=`<img src="${s.eg}" alt="">`;x.parentElement.insertAdjacentHTML("beforeend",`<span class="ph-chip io-under"></span>`);});
  el.querySelectorAll(".ph-chip").forEach(c=>{c.textContent="Your photo";});
  if(s.chip)el.querySelectorAll(s.chip[0]).forEach(f=>f.insertAdjacentHTML("beforeend",`<span class="ph-chip io-chip">${f.matches(".hb-photo")||!s.chip[2]?s.chip[1]:s.chip[2]}</span>`));
  el.querySelectorAll(".ws").forEach(wrap);if(s.words)el.querySelectorAll(s.words).forEach(wrap);
  mark(el,vals.concat(s.text||[]));
  el.querySelectorAll("img").forEach(i=>{i.loading="eager";i.alt="";});
  el.querySelectorAll("button,[tabindex],[role]").forEach(b=>{b.removeAttribute("role");b.removeAttribute("title");b.tabIndex=-1;});
  const html=el.outerHTML;el.remove();return html;}

/* ---------- opening and closing ---------- */
function start(){
  const hs=stage.hs,{items,books,info}=hs,made=new Map();hs.own();
  /* the name box and the one line that explains the yellow */
  const bar=document.createElement("form");bar.className="io-name";bar.innerHTML=`<label for="io-in">Try a name</label><input id="io-in" type="text" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Nora"><p><mark>Yellow</mark> is what you tell us.</p>`;stage.before(bar);
  const input=bar.querySelector("input");bar.addEventListener("submit",e=>{e.preventDefault();input.blur();});

  /* names on the covers: the sample name in a cover's own words is swapped for the typed one */
  const covers=items.map((it,i)=>{const g=gift(it.id),s=PAGE[it.id];if(!s)return null;const d=(g.fields.find(f=>f.k===s.name)||{}).def,l=[];books[i].querySelectorAll(".front b,.front small,.front u,.page b").forEach(n=>{if(d&&n.textContent.includes(d))l.push([n,n.textContent]);});return {d,l,id:it.id};}),href=items.map(it=>it.href);
  const names=()=>{covers.forEach((c,i)=>{if(!c)return;const v=givenOf(c.id),n=Object.values(v)[0];c.l.forEach(([el,t])=>{el.textContent=n?t.split(c.d).join(n):t;});items[i].href=n?P.site.giftUrl(gift(c.id),v):href[i];});info.querySelector(".hs-text").href=items[hs.mid()].href;};

  /* a page as wide as the book, or square where the cover is wider than its pages are drawn */
  const dims=i=>{const b=books[i],h=b.offsetHeight,w=Math.min(b.offsetWidth,OWN.has(items[i].id)?h:1e4);return [w,h,w/hs.size().u];};
  const key=i=>{const [w,h]=dims(i);return `${w}x${h}|${typed.trim()}`;};
  async function build(i){const it=items[i];if(!PAGE[it.id])return false;const k=key(i);if(made.get(i)===k)return true;const [w,h]=dims(i),html=await spread(it.id,w,h);if(k!==key(i))return build(i);
    const b=books[i].querySelector(".hs-b");b.style.setProperty("--pw",w+"px");b.classList.toggle("slim",w<books[i].offsetWidth-2);b.querySelectorAll(".io-half").forEach(x=>x.remove());
    b.insertAdjacentHTML("beforeend",`<div class="f io-half io-r" inert>${html}</div><div class="f io-half io-l" inert>${html}</div>`);
    await Promise.all([...b.querySelectorAll(".io-l img,.io-r img")].map(m=>m.decode?m.decode().catch(()=>{}):0));made.set(i,k);return true;}

  let open=-1,wait=0,next=0;
  const shut=()=>{clearTimeout(wait);clearTimeout(next);if(open<0)return;books[open].classList.remove("open","told");open=-1;stage.classList.remove("io-on");hs.gap(0);};
  const lay=i=>{const {W}=hs.size(),[w,,aw]=dims(i),phone=W<700,s=PAGE[items[i].id],
      /* computers: both pages. Phones: one page nearly fills the screen, and the other one shows its edge. */
      k=phone?Math.min((W-58)/w,1.3):Math.min(1.2,(W-40)/(w*2)),b=books[i],off=(b.offsetWidth-w)/2*k;
    b.style.setProperty("--os",k.toFixed(3));b.style.setProperty("--ox",((phone?(s.keep==="l"?w*k:0)+(s.keep==="l"?-13:13):w*k/2)+off).toFixed(1)+"px");return phone?1.2:k*aw-b.offsetWidth/hs.size().u/2+.02;};
  async function show(){const i=hs.mid();if(open===i||hs.moving()||!await build(i).catch(()=>false)||hs.mid()!==i||hs.moving())return;
    open=i;hs.gap(lay(i));stage.classList.add("io-on");books[i].classList.add("open");setTimeout(()=>{if(open===i)books[i].classList.add("told");},reduce?0:900);
    [1,-1].forEach(d=>build((i+d+items.length)%items.length).catch(()=>{}));plan();}
  /* on to the next book, unless somebody is looking, typing or has taken over */
  const plan=()=>{clearTimeout(next);if(reduce)return;next=setTimeout(()=>{if(!hs.idle()||document.activeElement===input||typed.trim())return plan();shut();setTimeout(()=>hs.go(1,22),380);},7200);};
  const soon=ms=>{clearTimeout(wait);wait=setTimeout(show,reduce?0:ms);};
  stage.addEventListener("hs-move",shut);
  stage.addEventListener("hs-mid",()=>{if(open>=0&&open!==hs.mid())shut();soon(700);});
  stage.addEventListener("hs-still",()=>{if(open<0)soon(260);});
  const redo=async()=>{const i=open;names();if(i<0)return soon(200);if(await build(i).catch(()=>false)&&open===i)hs.gap(lay(i));};
  let t=0;input.addEventListener("input",()=>{typed=input.value.replace(/[<>{}]/g,"");names();clearTimeout(t);t=setTimeout(redo,90);});
  addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(redo,260);});
  soon(1500);
}
window.HHInside={PAGE,spread};
/* two shop photos with the book open to a personal page (tools/mockup/make-open.mjs), to compare with the old ones */
const OPEN=/assets\/img\/(eight-oh-one|goodnight)(-sm)?\.webp/,shop=()=>document.querySelectorAll("img").forEach(i=>{const u=i.getAttribute("src")||"";if(OPEN.test(u))i.src=u.replace(OPEN,"assets/img/open/$1$2.webp");});
if(document.body.dataset.look==="inside"){shop();new MutationObserver(shop).observe(document.getElementById("app"),{childList:true,subtree:true});}if(document.body.dataset.look!=="inside")return;
if(stage.hs)start();else stage.addEventListener("hs-ready",start,{once:true});
})();
