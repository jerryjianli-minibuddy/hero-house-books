/* The short way into a ready-made book (Jian, Dec 26, 2026: "asking parents to upload too many photos and type in too many answers").
   Not linked from anywhere: quick.html shows it for The Goat Who Had a Reason, to try next to start.html?gift=goat-reason.
   1. Only what the drawings and the heart of the story need: a name, and three taps.
   2. The finished book. Everything nobody told us is said without a name ("my teacher"), so no made-up friend or cat is ever printed.
   3. Then, if they feel like it, small extras. Each one shows the page it changes. */
(function(){
const P=window.HHPrint,{esc}=P.site;
/* Per book. ask = the first screen. who = one tap that fills a name and "a woman / a man".
   bare = what the pages say when a field was left alone: [as written, said without the name]. drop = fields with no default at all.
   more = the extras, in the order of the story, with the page (sample spread, side) each one changes. */
const QUICK={"goat-reason":{
  look:["Skin","Fav"],who:{k:"Tuck",is:"TuckIs",label:"Who checks on them at night",opts:[["Mom","A woman"],["Dad","A man"],["Grandma","A woman"],["Grandpa","A man"]]},
  say:{Skin:"Their skin",Fav:"Their favorite color"},
  bare:{Old:[["Age {Old}. Old enough","Old enough"]],
    Teacher:[["Why was {Teacher}","Why was my teacher"],["{Teacher}","My teacher"]],
    Friend:[["Why did {Friend}","Why did my friend"],["It's {Friend}'s","It's your friend's"],["{Friend}","My friend"]],
    Cat:[["if {Cat} was asleep. {Cat} had","if the cat was asleep. The cat had"]],
    Say:[["{Say}","Sleep tight"]]},
  photos:[["ded","The first page"],["id","The goat's file","A serious face is best."],["sleep","The last page, big","Asleep is best."],["tree","The tree of lost things","A lost toy, or somebody you miss."]],
  more:[
    {t:"What you say at the door",at:[10,1],f:["Say"],tap:["Sleep tight","I love you","See you in the morning","Good night, my love"]},
    {t:"What they do instead of sleeping",at:[4,0],w:"habit",tap:["Needed water. Twice.","Had one more question. It had four parts.","Suddenly hungry.","Wanted a different blanket."]},
    {t:"The cat",at:[1,0],f:["Coat","Cat"],say:{Coat:"Color",Cat:"Name"},note:"No cat at your house? The goat brought one."},
    {t:"A friend and a teacher",at:[7,1],f:["Friend","Teacher"],say:{Friend:"A friend",Teacher:"A teacher"},note:"In the dream, one has a fish. The other drives an ice cream truck."},
    {t:"Their age",at:[4,0],f:["Old"]},
    {t:"A night you remember",at:[11,1],w:"night",note:"Start with \"The night\"."}]}};
const id=document.body.dataset.quick,g0=P.gift(id),Q=QUICK[id],app=document.getElementById("app");if(!g0||!Q||!app)return;
const field=k=>g0.fields.find(f=>f.k===k),spot=(k,ph)=>g0.spots.find(s=>s.k===k&&(ph?s.ratio:s.max)),KEY="hh-quick-"+id;
let given={},step=0,other=false,ok=false;
try{given=JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch(e){}
other=!!given[Q.who.k]&&!Q.who.opts.some(o=>o[0]===given[Q.who.k]);
const has=k=>!!String(given[k]===undefined?"":given[k]).trim(),keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(given));}catch(e){}};
/* the book as it stands now: our own names taken out, and the photo pages there only once they have a photo */
function now(){let t=JSON.stringify(g0.sample.spreads);
  for(const k in Q.bare)if(!has(k))Q.bare[k].forEach(([a,b])=>{t=t.split(JSON.stringify(a).slice(1,-1)).join(JSON.stringify(b).slice(1,-1));});
  const g=Object.assign({},g0,{sample:Object.assign({},g0.sample,{spreads:JSON.parse(t)}),mine:"Your book, page for page. Tap Full screen to read it like the real thing.",
    fields:g0.fields.filter(f=>f.type!=="number"||has(f.k)),spots:g0.spots.map(s=>s.k==="ded"&&s.max?Object.assign({},s,{keep:true}):s)});
  if(!P.endUsed(g0))delete g.end;return g;}
const kid=()=>has("Kid")?String(given.Kid).trim():g0.fields[0].def;
const tapset=(k,opts,cur,sw)=>`<div class="tapset" role="radiogroup" aria-label="${esc((Q.say[k]||field(k).label))}"><input type="hidden" data-q="${k}" value="${esc(cur)}">${opts.map(o=>`<button type="button" role="radio" aria-checked="${o===cur}" data-v="${esc(o)}"${sw?` class="sw"`:""}>${sw?`<i style="background:${sw[o]}"></i>`:""}${esc(o)}</button>`).join("")}</div>`;
const row=(label,html)=>`<div class="fld"><span>${esc(label)}</span>${html}</div>`;
const input=(k,ph)=>`<input type="text" data-q="${k}" id="q-${k}" maxlength="${field(k).max||40}" autocomplete="off" placeholder="${esc(ph||"")}" value="${esc(given[k]||"")}">`;
function ages(k){const f=field(k);return Array.from({length:f.max-f.min+1},(_,i)=>String(f.min+i));}
const ctl=(k,label)=>{const f=field(k);return f.type==="select"?row(label,tapset(k,f.opts,given[k]||f.def,f.sw)):f.type==="number"?row(label,tapset(k,ages(k),given[k]||"")):`<label class="fld"><span>${esc(label)}</span>${input(k)}</label>`;};
/* one page, live, so a choice shows the moment it's tapped */
function page(el,at){if(!el)return;const g=now(),o=P.storyVars(g,given);el.className="qk-page book st-peek qk-book bedtime night-book bleed-book";el.innerHTML=`<div class="spread one">${P.storyPage(g,o,g.sample.spreads[at[0]][at[1]],`${P.site.root}assets/books/${id}/`)}</div>`;P.storyFit(el);if(document.fonts)document.fonts.ready.then(()=>el.isConnected&&P.storyFit(el));}
function first(){const w=given[Q.who.k]||"";
  app.innerHTML=`<div class="wrap st"><section class="st-body"><div class="panel stack st-card"><span class="eyebrow">${esc(g0.name)}</span><h1>Who's the star?</h1><p class="notice">One name, three taps, and you see the whole book, before any price.</p>
   <div id="qk-peek" aria-hidden="true"></div>
   <form class="stack qk-form" onsubmit="return false"><label class="fld"><span>Child's name</span>${input("Kid")}</label>
   ${Q.look.map(k=>ctl(k,Q.say[k])).join("")}
   ${row(Q.who.label,`<div class="tapset" role="group" aria-label="${esc(Q.who.label)}">${Q.who.opts.map(o=>`<button type="button" data-who="${o[0]}" aria-pressed="${!other&&w===o[0]}">${o[0]}</button>`).join("")}<button type="button" data-who="" aria-pressed="${other}">Somebody else</button></div>`)}
   ${other?`<label class="fld"><span>What your child calls them</span>${input(Q.who.k)}</label>${row("In the pictures, they are",tapset(Q.who.is,field(Q.who.is).opts,given[Q.who.is]||field(Q.who.is).def))}`:""}</form>
   <p class="st-miss" id="qk-miss" role="alert"></p><div class="st-nav"><button type="button" class="btn" data-go="book">Show me the book</button></div></div></section></div>`;
  page(document.getElementById("qk-peek"),[0,0]);}
/* what an extra says now, on its closed row */
function state(m){if(m.w){const w=HHPhotos.words(m.w).trim();return w||"";}return m.f.filter(has).map(k=>given[k]).join(", ");}
function photoGrid(){const n=Q.photos.filter(p=>HHPhotos.get(p[0])).length;
  return `<div class="qk-up"><label class="btn${n?" ghost":""}">${n?"Pick more photos":"Pick up to four photos at once"}<input type="file" id="qk-files" accept="image/jpeg,image/png,image/webp" multiple></label></div>
   ${n?`<p class="notice">Tap a photo to move or zoom it. In the wrong place? Trade it with the next one.</p>`:`<p class="notice">We put them in. You can move them after. Nobody's hair has to be combed.</p>`}
   ${n?`<ul class="qk-pics">${Q.photos.map(([k,name,tip],i)=>{const p=HHPhotos.get(k),s=spot(k,1);return `<li><button type="button" class="qk-pic${p?"":" empty"}" data-ph="${k}" aria-label="${esc(p?`Move or zoom the photo: ${name}`:`Add a photo: ${name}`)}" style="aspect-ratio:${s.ratio}">${p?`<img src="${esc(p.url)}" alt="">`:"<b>+</b>"}</button><b>${esc(name)}</b>${tip?`<small>${esc(tip)}</small>`:""}${p&&p.level?`<small class="ph-say" data-level="${p.level}">${esc(p.text)}</small>`:""}${p?`<span class="qk-acts"><button type="button" class="linkish" data-trade="${i}">Trade with next</button><button type="button" class="linkish" data-phx="out" data-k="${k}">Take out</button></span>`:""}</li>`;}).join("")}</ul>`:""}`;}
function extra(m,i){const s=m.w&&spot(m.w),cur=m.w?HHPhotos.words(m.w).trim():has(m.f[0])?String(given[m.f[0]]).trim():"";
  return `${m.note?`<p class="notice">${esc(m.note)}</p>`:""}<div class="qk-page" aria-hidden="true"></div>
   ${m.tap?`<div class="ws-alts" data-taps="${i}">${m.tap.map(t=>`<button type="button" aria-pressed="${t===cur}" data-say="${esc(t)}">${esc(t)}</button>`).join("")}</div>`:""}
   ${m.w?`<label class="fld"><span>${m.tap?"Or in your own words":"In your own words"}</span><input type="text" data-w="${m.w}" maxlength="${s.max}" autocomplete="off" value="${esc(cur)}"></label>`:m.f.map(k=>ctl(k,m.tap?"Or in your own words":m.say&&m.say[k]||field(k).label)).join("")}`;}
let bk=null;
function drawBook(){const el=document.getElementById("qk-book");if(!el)return;const lab=el.querySelector(".pager span"),at=lab?parseInt(lab.textContent.replace(/\D*/,""),10)-1:0,g=now();
  el.className="book qk-book";bk=P.site.open(el,g,given);for(let i=0;i<at;i++)el.onkeydown({key:"ArrowRight"});document.getElementById("qk-title").textContent=P.title(g,given);}
const rows=()=>document.querySelectorAll(".qk-more details[data-i]").forEach(d=>{const s=state(Q.more[d.dataset.i]);d.querySelector("small").textContent=s;d.classList.toggle("set",!!s);});
function shown(){app.innerHTML=`<div class="wrap st"><section class="st-body stack-lg"><div class="stack"><h1 class="st-h">Here it is: <i id="qk-title"></i></h1><p class="lede">Every page, finished. You can stop here. The goat won't mind.</p></div>
   <div id="qk-book" tabindex="0" aria-label="Your book"></div>
   <div class="panel stack st-spell"><h2>Is this spelled right?</h2><p class="qk-name" id="qk-names"></p><label class="st-ok"><input type="checkbox" id="qk-ok"${ok?" checked":""}> Yes, that's how they spell it</label>
    <p class="st-miss" id="qk-miss" role="alert"></p><div class="st-nav"><button type="button" class="btn ghost" data-go="first">Change it</button><button type="button" class="btn" data-go="end">Love it, keep going</button></div></div>
   <div class="stack qk-more"><h2>Want to put more of ${esc(kid())} in it?</h2><p class="notice">All optional. Do one, do none. We keep it on this device for 14 days, so you can come back to it.</p>
    <details class="panel" id="qk-photos"><summary><b>Your photos</b><small></small></summary><div class="stack" id="qk-grid"></div></details>
    ${Q.more.map((m,i)=>`<details class="panel" data-i="${i}"><summary><b>${esc(m.t)}</b><small></small></summary><div class="stack qk-in"></div></details>`).join("")}</div></section></div>`;
  drawBook();rows();names();photos();}
/* only what they typed: nothing of ours is left to check */
function names(){const el=document.getElementById("qk-names");if(el)el.textContent=g0.fields.filter(f=>!f.type&&has(f.k)&&f.k!=="Say"&&!Q.who.opts.some(o=>f.k===Q.who.k&&o[0]===given[f.k])).map(f=>String(given[f.k]).trim()).join(", ");}
function photos(){const el=document.getElementById("qk-grid");if(!el)return;el.innerHTML=photoGrid();const n=Q.photos.filter(p=>HHPhotos.get(p[0])).length;document.querySelector("#qk-photos small").textContent=n?`${n} in the book`:"";}
function end(){const n=g0.fields.length+g0.spots.length;app.innerHTML=`<div class="wrap st"><section class="st-body"><div class="panel stack st-card"><h1>The preview stops here.</h1><p>Next would come the edition, the price and the payment, the same as today.</p><p>Today's form shows a parent ${n} things for this book before the pages. This one asks for a name and three taps.</p>
   <div class="st-nav"><button type="button" class="btn ghost" data-go="again">Start over</button><button type="button" class="btn" data-go="book">Back to the book</button></div></div></section></div>`;}
const go=f=>{f();scrollTo(0,0);};
let wait=0;const soon=()=>{clearTimeout(wait);wait=setTimeout(()=>{drawBook();rows();names();},250);};
const redo=d=>{const m=Q.more[d.dataset.i];page(d.querySelector(".qk-page"),m.at);};
function set(k,v){given[k]=v;if(field(k)&&!field(k).type)ok=false;keep();}
app.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.who!==undefined){const w=Q.who.opts.find(o=>o[0]===d.who);other=!w;set(Q.who.k,w?w[0]:"");set(Q.who.is,w?w[1]:field(Q.who.is).def);first();const t=document.getElementById("q-"+Q.who.k);if(t)t.focus();else document.querySelector(`[data-who="${d.who}"]`).focus({preventScroll:true});return;}
  if(d.go){const ms=document.getElementById("qk-miss"),say=(t,i)=>{ms.textContent=t;const x=document.getElementById(i);if(x)x.focus();};
    if(d.go==="book"&&!has("Kid"))return say("Type their name first.","q-Kid");
    if(d.go==="book"&&!has(Q.who.k))return say(other?"Type what your child calls them.":"Tap who checks on them at night.","q-"+Q.who.k);
    if(d.go==="end"&&!document.getElementById("qk-ok").checked)return say("Read the name above, then tick the box.","qk-ok");
    if(d.go==="again"){given={};other=ok=false;keep();Q.photos.forEach(p=>HHPhotos.remove(p[0]));g0.spots.filter(s=>s.max).forEach(s=>HHPhotos.setWords(s,""));}
    return go({book:shown,first,end,again:first}[d.go]);}
  if(d.say!==undefined){const box=b.closest("details"),m=Q.more[box.dataset.i];if(m.w)HHPhotos.setWords(spot(m.w),d.say);else{set(m.f[0],d.say);soon();}
    b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));const t=box.querySelector("input[type=text]");if(t)t.value=d.say;redo(box);return;}
  if(d.trade!==undefined){const i=+d.trade,l=Q.photos.map(p=>p[0]),a=l[i],z=l[(i+1)%l.length],A=HHPhotos.get(a),Z=HHPhotos.get(z);(async()=>{const fa=A.file,fz=Z&&Z.file;await HHPhotos.place(spot(z,1),fa);if(fz)await HHPhotos.place(spot(a,1),fz);else HHPhotos.remove(a);})();}});
app.addEventListener("input",e=>{const t=e.target;if(t.id==="qk-ok"){ok=t.checked;return;}
  if(t.dataset.w){HHPhotos.setWords(spot(t.dataset.w),t.value);redo(t.closest("details"));return;}
  if(!t.dataset.q)return;set(t.dataset.q,t.value);const d=t.closest("details");
  if(d){redo(d);if(document.getElementById("qk-ok"))document.getElementById("qk-ok").checked=ok;soon();}else page(document.getElementById("qk-peek"),[0,0]);});
app.addEventListener("change",async e=>{if(e.target.id!=="qk-files")return;const l=[...e.target.files],free=Q.photos.map(p=>p[0]).filter(k=>!HHPhotos.get(k));let bad=0;
  for(const f of l.slice(0,free.length)){const k=free.shift();try{await HHPhotos.place(spot(k,1),f);}catch(x){bad++;free.unshift(k);}}
  if(bad){const p=document.querySelector("#qk-grid .notice");if(p)p.textContent="One of those couldn't be opened. Try a JPEG or PNG.";}});
/* an extra is drawn when it's opened */
app.addEventListener("toggle",e=>{const d=e.target;if(!d.open||d.dataset.i===undefined)return;d.querySelector(".qk-in").innerHTML=extra(Q.more[d.dataset.i],d.dataset.i);redo(d);},true);
document.addEventListener("hh-photo",()=>{if(!document.getElementById("qk-book"))return;photos();soon();});
HHPhotos.book=id;HHPhotos.use(id,g0.spots.filter(s=>s.ratio));
first();
})();
