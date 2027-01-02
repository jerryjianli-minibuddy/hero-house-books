/* The order: every book picked so far, the photos behind it, and the way to payment. Loaded only in the build that takes orders.
   Books wait in this browser (IndexedDB) until they're paid for. Photos leave the device only when "Continue to payment" is tapped. */
(function(){
const SHOP=window.HHShop,G=window.HHGifts||[],$=c=>"$"+(c/100).toFixed(2),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cents=x=>Math.round(x*100);
/* ---- kept in this browser ---- */
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open("hh-cart",1);r.onupgradeneeded=()=>r.result.createObjectStore("b",{keyPath:"id",autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
async function tx(mode,f){const d=await db();return new Promise((ok,no)=>{const t=d.transaction("b",mode),q=f(t.objectStore("b"));t.oncomplete=()=>{d.close();ok(q&&q.result);};t.onerror=t.onabort=()=>{d.close();no(t.error);};});}
const count=n=>{try{n?localStorage.setItem("hh-cart",n):localStorage.removeItem("hh-cart");}catch(e){}document.dispatchEvent(new Event("hh-cart"));};
const all=async()=>{const l=await tx("readonly",s=>s.getAll())||[];count(l.length);return l;};
const add=b=>tx("readwrite",s=>s.put(b)),drop=id=>tx("readwrite",s=>s.delete(id)),empty=()=>tx("readwrite",s=>s.clear()).then(()=>count(0));
/* ---- copies for another address: item.send, checked again in shop/src/send.js ---- */
const STATES="AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");
const FIELDS=[["name","Their name",1],["line1","Street and number",1],["line2","Apartment, if any",0],["city","City",1],["state","State",1],["zip","ZIP code",1]];
/* the buyer's own address. Asked here, not on the payment page, because the sales tax depends on it. Kept until the tab closes */
const AUTO={name:"shipping name",line1:"shipping address-line1",line2:"shipping address-line2",city:"shipping address-level2",state:"shipping address-level1",zip:"shipping postal-code"};
let me={name:"",line1:"",line2:"",city:"",state:"",zip:""};try{Object.assign(me,JSON.parse(sessionStorage.getItem("hh-to")||"{}"));}catch(e){}
const fresh=()=>({n:1,name:"",line1:"",line2:"",city:"",state:"",zip:""}),tidy=v=>String(v||"").replace(/\s+/g," ").trim();
/* one more shipping per address, not per book. An address still being typed counts as its own. */
const places=items=>{const s=new Set();items.forEach((it,i)=>(it.send||[]).forEach((a,j)=>s.add(FIELDS.every(f=>!f[2]||tidy(a[f[0]]))?[a.line1,a.line2,a.city,a.state,tidy(a.zip).slice(0,5)].map(tidy).join("|").toLowerCase():i+"."+j)));return s.size;};
const printed=it=>it.copies+(it.fam||0),sent=it=>(it.send||[]).reduce((s,a)=>s+a.n,0);
/* fewer copies than before: the last addresses go first, and one copy always stays with the buyer */
const trim=it=>{let room=printed(it)-1;it.send=(it.send||[]).filter(a=>{a.n=Math.min(a.n,room);room-=a.n;return a.n>0;});return it;};
const missing=it=>{for(const [i,a] of (it.send||[]).entries())for(const [k,label,need] of FIELDS){const v=tidy(a[k]);if(need&&!v||k==="zip"&&!/^\d{5}(-\d{4})?$/.test(v))return {i,k,label};}return null;};
/* ---- the same sums as shop/src/price.js ---- */
function price(items,offers=[]){const gift=it=>G.find(g=>g.id===it.book),main=[],full=g=>cents(g.was||g.price);let sub=0;
  items.forEach(it=>{const g=gift(it);const B=SHOP.bundle.families&&g.bulk,n=(g.bulk?1:it.copies)+(B?it.fam||0:0);for(let c=0;c<n;c++)main.push({u:full(g),team:!!(g.team||g.crowd)});if(!B&&g.bulk&&it.fam)sub+=it.fam*cents(g.bulk.reduce((p,t)=>it.fam>=t[0]?t[1]:p,g.bulk[0][1]));});
  const team=main.filter(p=>p.team).length,deal=SHOP.bundle.steps.reduce((d,[n,c])=>team>=n?c:d,0);let less=0;
  main.sort((a,b)=>(deal?b.team-a.team:0)||b.u-a.u).forEach((p,k)=>{const d=deal&&p.team?deal:k?SHOP.extra_off:0;less+=d;sub+=p.u-d;});
  /* one offer for each order, the one that takes off the most, like shop/src/offers.js */
  const cut=o=>o.off||main.reduce((s,{u,team})=>s+(!team&&u>=SHOP.sale_from?u-Math.round(u*(100-o.pct)/100):0),0),won=offers.reduce((a,o)=>main.length&&cut(o)>a.saved?{...o,saved:cut(o)}:a,{saved:0}),off=won.saved;
  const ship=sub>=SHOP.free_at?0:SHOP.ship,away=places(items);return {sub,saved:off,won,ship,away,total:sub-off+ship+away*SHOP.ship,off:less,bundle:deal?team:0,more:main.length-1};}
/* ---- photos: straightened, turned into a plain JPEG and stripped of where and when they were taken ---- */
const read=src=>new Promise((ok,no)=>{const im=new Image(),u=typeof src==="string"?src:URL.createObjectURL(src);im.onload=()=>ok(im);im.onerror=()=>no(new Error("One photo couldn't be read. Please pick it again."));im.src=u;});
async function pack(f){const im=await read(f.file),W=im.naturalWidth,H=im.naturalHeight,k=Math.min(1,Math.sqrt(16e6/(W*H))),cv=document.createElement("canvas");cv.width=Math.round(W*k);cv.height=Math.round(H*k);
  const x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cv.width,cv.height);x.imageSmoothingQuality="high";x.drawImage(im,0,0,cv.width,cv.height);if(typeof f.file!=="string")URL.revokeObjectURL(im.src);
  const blob=await new Promise(r=>cv.toBlob(r,"image/jpeg",.95));cv.width=cv.height=1;if(!blob)throw new Error("One photo couldn't be read. Please pick it again.");return {blob,k};}
async function finish(m){const files=[];for(const f of m.files){const p=await pack(f);files.push({k:f.k,blob:p.blob});if(f.corners&&m.item.art)m.item.art.pieces[+f.k.slice(2)].corners=f.corners.map(c=>c.map(v=>Math.round(v*p.k)));}return {item:m.item,files};}
/* ---- talking to the shop ---- */
async function api(path,o={}){let r;try{r=await fetch("/api/"+path,o);}catch(e){throw new Error("The connection dropped. Nothing was charged. Please try again.");}
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Something went wrong. Nothing was charged. Please try again.");return j;}
async function send(books,say){
  const items=books.map(b=>b.item),files=books.flatMap((b,i)=>b.files.map(f=>({k:i+"-"+f.k,size:f.blob.size,blob:f.blob}))),first=HHFirst.get(),code=HHFirst.code(),mine=price(items,HHFirst.offers());
  say("Starting your order…");const o=await api("orders",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({adult:true,to:me,first:first?first.code:undefined,code:code?code.code:undefined,day:SHOP.day||undefined,items,files:files.map(({k,size})=>({k,size}))})});
  if(o.total!==mine.total)throw new Error(`The price is ${$(o.total)}, not ${$(mine.total)}. Please reload the page to see the new price.`);
  const auth={authorization:"Bearer "+o.token};let done=0;const q=files.slice();
  const one=async()=>{for(let f;f=q.shift();){for(let n=0;;n++){try{await api(`orders/${o.id}/photos/${f.k}`,{method:"PUT",headers:auth,body:f.blob});break;}catch(e){if(n>=2)throw e;await new Promise(r=>setTimeout(r,800*(n+1)));}}say(`Sending your photos, ${++done} of ${files.length}…`);}};
  if(files.length)say(`Sending your photos, 0 of ${files.length}…`);await Promise.all([one(),one(),one()]);
  try{const m=JSON.parse(localStorage.getItem("hh-orders")||"{}");m[o.id]=o.token;localStorage.setItem("hh-orders",JSON.stringify(m));}catch(e){}
  say("Opening the payment page…");const p=await api(`orders/${o.id}/pay`,{method:"POST",headers:auth});location.href=p.url;}
/* ---- after a birthday book: the next child's (Jian, Jan 1, 2027). One book for each age from 1 to 10 ---- */
const BDAY=G.filter(g=>g.set==="birthday"&&g.fit&&g.fit.ages&&g.fit.ages[0]===g.fit.ages[1]&&SHOP.sell.includes(g.id)).sort((a,b)=>a.fit.ages[0]-b.fit.ages[0]);let nextAge=0;
const nextHtml=here=>{const g=BDAY.find(x=>x.fit.ages[0]===nextAge),full=g&&cents(g.was||g.price),go=here?' data-ck="go"':"";return `<p id="ck-next-h"><b>Who's next?</b> A birthday book for another child is $${SHOP.extra_off/100} off. How old will they be?</p><div class="ck-ages" role="group" aria-labelledby="ck-next-h">${BDAY.map(x=>`<button type="button" data-age="${x.fit.ages[0]}" aria-pressed="${x===g}" aria-label="Turning ${x.fit.ages[0]}">${x.fit.ages[0]}</button>`).join("")}</div>${g?`<div class="ck-nb"><img src="assets/img/${g.id}-sm.webp" alt="" width="96" height="96"><div><b>${esc(g.name)}</b><small>For turning ${nextAge}. ${$(full-SHOP.extra_off)} in this order, instead of ${$(full)}.</small><a href="gifts/${g.id}.html"${go}>Look inside</a></div><a class="btn" href="start.html?gift=${g.id}"${go}>Make this one</a></div>${here?`<p class="notice">The book on this page goes into your cart first.</p>`:""}`:""}`;};
/* ---- on the page ---- */
/* cur: the book on screen, or null on cart.html */
async function draw(el,cur){
  const kept=await all().catch(()=>[]),sold=!cur||SHOP.sell.includes(cur.g.id);
  let now=null;let why=cur&&cur.g.artUp&&!cur.make().item.art?`Add their drawings first, so there's something to print.</p><button type="button" class="btn ghost" data-st="art">Add their drawings</button><p hidden>`:"";
  let todo=[],fix=[];if(cur){const m=cur.make();todo=m.todo||[];fix=m.fix||[];now=m.item;cur.copies=cur.copies||(new URLSearchParams(location.search).get("two")==="copy"&&!cur.g.bulk?2:1);now.copies=cur.copies;now.send=cur.send=cur.send||[];trim(now);cur.send=now.send;}
  if(todo.length&&!why)why=`<b>${todo.length===1?"One thing is":todo.length+" things are"} still missing before this book can print.</b> Tap one to fill it in. What you've done so far stays on this device for 14 days.</p><ul class="st-left">${fix.join("")}</ul><p hidden>`;
  if(!sold&&!kept.length){el.innerHTML=`<div class="ck"><p class="notice"><b>This book isn't on sale yet.</b> You can look through it, and we'll open it for orders when its print pictures are ready.</p></div>`;return;}
  const list=[...kept.map(b=>({b,it:b.item})),...(cur&&sold&&!why?[{it:now}]:[])],p=list.length?price(list.map(x=>x.it)):null;
  if(!cur&&!list.length){el.innerHTML=`<div class="ck"><h1>Your cart is empty</h1><p>Very tidy, but nobody gets a book.</p><a class="btn" href="index.html#gifts">Pick a book</a></div>`;return;}
  const n=list.reduce((s,x)=>s+x.it.copies+x.it.fam,0),g=it=>G.find(y=>y.id===it.book);
  const input=(a,k,own)=>k==="state"?`<select data-f="state"${own?` autocomplete="${AUTO[k]}"`:""}><option value="">Pick</option>${STATES.map(s=>`<option${s===a.state?" selected":""}>${s}</option>`).join("")}</select>`:`<input type="text" data-f="${k}" maxlength="${k==="zip"?10:k==="name"?80:50}"${k==="zip"?' inputmode="numeric"':""} autocomplete="${own?AUTO[k]:"off"}" value="${esc(a[k])}">`;
  const form=(id,it,a,i)=>`<fieldset class="ck-to" data-to="${id}" data-i="${i}"><legend>${it.send.length>1?`Extra address ${i+1}`:"Where should it go?"}</legend>${printed(it)-1-sent(it)+a.n>1?`<label class="fld"><span>Copies for this address</span><select data-f="n">${Array.from({length:printed(it)-1-sent(it)+a.n},(_,k)=>`<option${k+1===a.n?" selected":""}>${k+1}</option>`).join("")}</select></label>`:""}${FIELDS.map(([k,label])=>`<label class="fld ck-${k}"><span>${label}</span>${input(a,k)}</label>`).join("")}${it.send.length>1?`<button type="button" class="linkish" data-away="${id}" data-less="${i}">Remove this address</button>`:""}</fieldset>`;
  const away=(id,it)=>printed(it)<2?"":`<div class="ck-away"><label class="st-ok"><input type="checkbox" data-tick="${id}"${it.send&&it.send.length?" checked":""}> <span>Send ${printed(it)>2?"extra copies":"one copy"} to another address, ${$(SHOP.ship)} shipping${printed(it)>2?" for each address":""}</span></label>${(it.send||[]).map((a,i)=>form(id,it,a,i)).join("")}${it.send&&it.send.length&&sent(it)<printed(it)-1?`<button type="button" class="linkish" data-away="${id}">Add another address, ${$(SHOP.ship)}</button>`:""}</div>`;
  const sums=()=>{const p=price(list.map(x=>x.it),HHFirst.offers());return `<div><dt>${n} ${n===1?"book":"books"}${p.off?p.bundle?`, with ${$(p.off)} off for ${p.bundle} coach and teacher books${p.more+1>p.bundle?" and the extra books":""}`:`, with ${$(p.off)} off for the extra ${p.more===1?"book":"books"}`:""}</dt><dd>${$(p.sub)}</dd></div>${p.saved?`<div><dt>${esc(p.won.name)}</dt><dd>−${$(p.saved)}</dd></div>`:""}<div><dt>Shipping in the United States</dt><dd>${p.ship?$(p.ship):"Free"}</dd></div>${p.away?`<div><dt>${p.away} extra ${p.away===1?"address":"addresses"}</dt><dd>${$(p.away*SHOP.ship)}</dd></div>`:""}<div class="st-total"><dt>Total before sales tax</dt><dd>${$(p.total)}</dd></div>`;};
  /* what is on, what could be, and why one of them isn't counted */
  const bday=()=>{const c=HHFirst.code(),w=price(list.map(x=>x.it),HHFirst.offers()).won;return c?`<p><b>Your birthday code ${esc(c.code)} is ${w.id==="code"?"on":"in"}.</b>${w.id==="code"?"":w.id?` ${esc(w.name)} takes off more, so we use that and your code stays unused.`:" It doesn't count for coach, class and farewell books."} <button type="button" class="linkish" data-code-off>Take it off</button></p>`:`<details class="fo-code"><summary>I have a birthday code</summary><div class="fo-row"><label class="sr-only" for="fo-bday">Birthday code</label><input id="fo-bday" type="text" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="B…"><button type="button" class="btn ghost" data-code>Use it</button></div><p class="fo-say" role="status"></p></details>`;};
  const first=()=>{const f=HHFirst.get(),w=price(list.map(x=>x.it),HHFirst.offers()).won;return f?w.id&&w.id!=="first"?`<p><b>${esc(w.name)}</b> takes off more than the $${SHOP.first_off/100} for a first order, so we use that. <button type="button" class="linkish" data-first-off>Forget my email</button></p>`:`<p><b>$${SHOP.first_off/100} off your first order is on.</b> Your receipt and everything about this order go to ${esc(f.email)}. <button type="button" class="linkish" data-first-off>Take it off</button></p>`:w.saved>=SHOP.first_off?`<p><b>${esc(w.name)}.</b> One offer for each order, and we always use the bigger one.</p>`:`<p><b>First order? Take $${SHOP.first_off/100} off.</b> Join our email list. We write now and then, mostly before birthdays and holidays, and you can unsubscribe anytime.</p>${w.id?`<p class="fo-note">One offer for each order. We always use the bigger one.</p>`:""}${HHFirst.box(1)}`;};
  const row=({b,it})=>`<li class="ck-row"><div><b>${esc(it.title)}</b><small>${esc(g(it).name)}${b?"":", the book on this page"}${it.fam?`, with ${it.fam} family ${it.fam===1?"copy":"copies"}`:""}${it.ask?". The parents add the photo":""}</small></div>${g(it).bulk?"":`<label class="ck-n"><span>Copies</span><select data-copies="${b?b.id:"now"}">${Array.from({length:20},(_,i)=>`<option${i+1===it.copies?" selected":""}>${i+1}</option>`).join("")}</select></label>`}${b?`<button type="button" class="linkish" data-drop="${b.id}">Remove</button>`:""}${away(b?b.id:"now",it)}</li>`;
  el.innerHTML=`<section class="ck" aria-labelledby="ck-h">${cur?`<h2 id="ck-h">Your order</h2>`:`<h1 id="ck-h">Your cart</h1>`}${why?`<p class="notice">${why}</p>`:!sold?`<p class="notice"><b>This book isn't on sale yet</b>, so it isn't in your order.</p>`:""}
    <ul class="ck-list">${list.map(row).join("")}</ul>
    ${BDAY.length&&list.some(x=>BDAY.includes(g(x.it)))?`<div class="ck-next" aria-live="polite">${nextHtml(!!(cur&&sold&&!why))}</div>`:""}
    ${p?`<div class="ck-first">${first()}${bday()}</div><dl class="facts st-sum">${sums()}</dl>
    <fieldset class="ck-to" data-to="me"><legend>${list.some(x=>x.it.send&&x.it.send.length)?"Your own address":"Where should we ship it?"}</legend>${FIELDS.map(([k,label])=>`<label class="fld ck-${k}"><span>${k==="name"?"Name":label}</span>${input(me,k,1)}</label>`).join("")}</fieldset>
    <label class="st-ok"><input type="checkbox" id="ck-ok"> <span>I'm an adult, and I may use these photos and words. Chimney Books can use them to make this order, and for nothing else. <a href="privacy.html" target="_blank" rel="noopener">Privacy policy</a></span></label>
    <div class="ck-go"><button type="button" class="btn" data-ck="pay">Continue to payment</button>${cur&&sold&&!why?`<button type="button" class="btn ghost" data-ck="more">Add another book, $${SHOP.extra_off/100} off</button>`:cur?"":`<a class="btn ghost" href="index.html#gifts">Add another book, $${SHOP.extra_off/100} off</a>`}</div>
    <p class="ck-say" role="status" aria-live="polite"></p>
    <p class="notice">You pay now, and nothing prints until you've seen every finished page and said yes. Each book is made for one family, so no returns or refunds once it prints. If we get it wrong, we fix it free. <a href="help.html#changes">Read the policy</a>. Sales tax, if there is any, shows on the payment page before you pay.</p>`:""}</section>`;
  if(p)api("shop").then(s=>{const b=el.querySelector("[data-ck=pay]");if(s.paused&&b){b.disabled=true;say(s.paused);}}).catch(()=>{});
  /* joining and taking it off draw the box again, without losing the tick */
  const redo=async f=>{const ok=el.querySelector("#ck-ok").checked;await draw(el,cur);const o=el.querySelector("#ck-ok"),x=el.querySelector(f);if(o)o.checked=ok;if(x)x.focus();};
  if(p){HHFirst.wire(el.querySelector(".ck-first"),()=>redo("[data-first-off]"));HHFirst.wireCode(el.querySelector(".fo-code"),()=>redo("[data-code-off]"));}
  const say=(t,bad)=>{const s=el.querySelector(".ck-say");if(s){s.textContent=t;s.classList.toggle("bad",!!bad);}};
  /* the book a control belongs to, and keeping what was changed */
  const of=id=>id==="now"?now:kept.find(x=>x.id===+id).item,keepIt=async id=>{if(id==="now"){cur.copies=now.copies;cur.send=now.send;if(cur.hold)cur.hold({copies:now.copies,send:now.send});}else await add(kept.find(x=>x.id===+id));};
  const again=async(id,focus)=>{const ok=el.querySelector("#ck-ok").checked;await keepIt(id);await draw(el,cur);const o=el.querySelector("#ck-ok"),f=focus&&el.querySelector(focus);if(o)o.checked=ok;if(f)f.focus();};
  el.onchange=async e=>{const t=e.target,d=t.dataset;
    if(d.copies){const it=of(d.copies);it.copies=+t.value;trim(it);return again(d.copies,`[data-copies="${d.copies}"]`);}
    if(d.tick){const it=of(d.tick);it.send=t.checked?[fresh()]:[];return again(d.tick,t.checked?`[data-to="${d.tick}"] [data-f=name]`:`[data-tick="${d.tick}"]`);}
    const box=t.closest(".ck-to");if(!box||!d.f)return;if(box.dataset.to==="me"){me[d.f]=t.value;try{sessionStorage.setItem("hh-to",JSON.stringify(me));}catch(x){}return;}const id=box.dataset.to,a=of(id).send[+box.dataset.i];
    if(d.f==="n"){a.n=+t.value;return again(id,`[data-to="${id}"][data-i="${box.dataset.i}"] [data-f=n]`);}
    a[d.f]=t.value;await keepIt(id);el.querySelector(".st-sum").innerHTML=sums();};
  el.onclick=async e=>{if(e.target.closest("[data-first-off]")){HHFirst.set(null);return redo("#fo-email");}if(e.target.closest("[data-code-off]")){HHFirst.setCode(null);return redo(".fo-code summary");}const d=e.target.closest("[data-drop]");if(d){await drop(+d.dataset.drop);await all();draw(el,cur);return;}
    const w=e.target.closest("[data-away]");if(w){const id=w.dataset.away,it=of(id);if(w.dataset.less)it.send.splice(+w.dataset.less,1);else it.send.push(fresh());return again(id,`[data-to="${id}"][data-i="${w.dataset.less?0:it.send.length-1}"] [data-f=name]`);}
    const ag=e.target.closest("[data-age]");if(ag){nextAge=+ag.dataset.age===nextAge?0:+ag.dataset.age;const x=el.querySelector(".ck-next");x.innerHTML=nextHtml(!!(cur&&sold&&!why));x.querySelector(`[data-age="${ag.dataset.age}"]`).focus({preventScroll:true});return;}
    const b=e.target.closest("[data-ck]");if(b&&b.dataset.ck==="go")e.preventDefault();if(!b||el.dataset.busy)return;
    if(b.dataset.ck==="pay")for(const x of list){const m=missing(x.it);if(m){say(m.k==="zip"?"The extra address needs a ZIP code with 5 numbers.":`The extra address still needs this: ${m.label}.`,true);el.querySelector(`[data-to="${x.b?x.b.id:"now"}"][data-i="${m.i}"] [data-f=${m.k}]`).focus();return;}}
    if(b.dataset.ck==="pay"){el.querySelectorAll("[data-to=me] [data-f]").forEach(f=>{me[f.dataset.f]=f.value;});const m=missing({send:[me]});if(m){say(m.k==="zip"?"Your address needs a ZIP code with 5 numbers.":`Your address still needs this: ${m.k==="name"?"Name":m.label}.`,true);el.querySelector(`[data-to=me] [data-f=${m.k}]`).focus();return;}}
    if(b.dataset.ck==="pay"&&!el.querySelector("#ck-ok").checked){say("Please tick the box about the photos first.",true);el.querySelector("#ck-ok").focus();return;}
    el.dataset.busy="1";b.disabled=true;
    try{const books=kept.slice();if(cur&&sold&&!why){if(cur.g.team)await (await HHTeam.link()).close(cur.g.id);say("Getting your photos ready…");const f=await finish(cur.make());f.item.copies=cur.copies;f.item.send=cur.send;
        if(b.dataset.ck!=="pay"){await add(f);await all();location.href=b.dataset.ck==="go"?b.getAttribute("href"):"index.html#gifts";return;}
        books.push(f);}
      await send(books,say);}
    catch(x){/* the $10 off can't be used: the normal price is shown before anything else happens */
      if(/birthday code/.test(x.message||"")){HHFirst.setCode(null);delete el.dataset.busy;await redo(".fo-code summary");const s=el.querySelector(".ck-say");s.textContent=x.message+" It's off your order now.";s.classList.add("bad");return;}
      if(/for a first order/.test(x.message||"")){HHFirst.set(null);delete el.dataset.busy;await redo("#fo-email");const s=el.querySelector(".ck-say");s.textContent=x.message;s.classList.add("bad");return;}
      say(x.message||"Something went wrong. Please try again.",true);}
    delete el.dataset.busy;b.disabled=false;};
}
/* copies and addresses survive a step back to the book, which builds this box again */
const held={};
window.HHOrder={finish,mount:(el,cur)=>{if(el)draw(el,Object.assign({hold:v=>{held[cur.g.id]=v;}},held[cur.g.id],cur));},empty,price,api};
const cart=document.getElementById("cart");if(cart)draw(cart,null);
/* back from the payment page with the back button: show the page as it is now, not frozen mid-send */
addEventListener("pageshow",e=>{if(e.persisted)location.reload();});
})();
