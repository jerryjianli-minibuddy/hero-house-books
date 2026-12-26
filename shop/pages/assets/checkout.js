/* The order: every book picked so far, the photos behind it, and the way to payment. Loaded only in the build that takes orders.
   Books wait in this browser (IndexedDB) until they're paid for. Photos leave the device only when "Continue to payment" is tapped. */
(function(){
const SHOP=window.HHShop,G=window.HHGifts||[],$=c=>"$"+(c/100).toFixed(2),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cents=x=>Math.round(x*100);
/* ---- kept in this browser ---- */
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open("hh-cart",1);r.onupgradeneeded=()=>r.result.createObjectStore("b",{keyPath:"id",autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
async function tx(mode,f){const d=await db();return new Promise((ok,no)=>{const t=d.transaction("b",mode),q=f(t.objectStore("b"));t.oncomplete=()=>{d.close();ok(q&&q.result);};t.onerror=t.onabort=()=>{d.close();no(t.error);};});}
const count=n=>{try{n?localStorage.setItem("hh-cart",n):localStorage.removeItem("hh-cart");}catch(e){}};
const all=async()=>{const l=await tx("readonly",s=>s.getAll())||[];count(l.length);return l;};
const add=b=>tx("readwrite",s=>s.put(b)),drop=id=>tx("readwrite",s=>s.delete(id)),empty=()=>tx("readwrite",s=>s.clear()).then(()=>count(0));
/* ---- the same sums as shop/src/price.js ---- */
function price(items){const gift=it=>G.find(g=>g.id===it.book),main=[];let sub=0;
  items.forEach(it=>{const g=gift(it);for(let c=0;c<(g.bulk?1:it.copies);c++)main.push(cents(g.price));if(g.bulk&&it.fam)sub+=it.fam*cents(g.bulk.reduce((p,t)=>it.fam>=t[0]?t[1]:p,g.bulk[0][1]));});
  main.sort((a,b)=>b-a).forEach((p,k)=>{sub+=k?p-SHOP.extra_off:p;});const ship=sub>=SHOP.free_at?0:SHOP.ship;return {sub,ship,total:sub+ship,off:Math.max(0,main.length-1)*SHOP.extra_off};}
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
  const items=books.map(b=>b.item),files=books.flatMap((b,i)=>b.files.map(f=>({k:i+"-"+f.k,size:f.blob.size,blob:f.blob}))),mine=price(items);
  say("Starting your order…");const o=await api("orders",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({adult:true,items,files:files.map(({k,size})=>({k,size}))})});
  if(o.total!==mine.total)throw new Error(`The price is ${$(o.total)}, not ${$(mine.total)}. Please reload the page to see the new price.`);
  const auth={authorization:"Bearer "+o.token};let done=0;const q=files.slice();
  const one=async()=>{for(let f;f=q.shift();){for(let n=0;;n++){try{await api(`orders/${o.id}/photos/${f.k}`,{method:"PUT",headers:auth,body:f.blob});break;}catch(e){if(n>=2)throw e;await new Promise(r=>setTimeout(r,800*(n+1)));}}say(`Sending your photos, ${++done} of ${files.length}…`);}};
  if(files.length)say(`Sending your photos, 0 of ${files.length}…`);await Promise.all([one(),one(),one()]);
  try{const m=JSON.parse(localStorage.getItem("hh-orders")||"{}");m[o.id]=o.token;localStorage.setItem("hh-orders",JSON.stringify(m));}catch(e){}
  say("Opening the payment page…");const p=await api(`orders/${o.id}/pay`,{method:"POST",headers:auth});location.href=p.url;}
/* ---- on the page ---- */
/* cur: the book on screen, or null on cart.html */
async function draw(el,cur){
  const kept=await all().catch(()=>[]),sold=!cur||SHOP.sell.includes(cur.g.id);
  let now=null;let why=cur&&cur.g.artUp&&!cur.make().item.art?"Add their drawings first, so there's something to print.":"";
  let todo=[];if(cur){const m=cur.make();todo=m.todo||[];now=m.item;now.copies=cur.copies||1;}
  if(todo.length&&!why)why=`<b>${todo.length===1?"One thing is":todo.length+" things are"} still missing before this book can print:</b></p><ul>${todo.slice(0,8).map(t=>`<li>${esc(t)}</li>`).join("")}${todo.length>8?`<li>and ${todo.length-8} more</li>`:""}</ul><p class="notice">Go back to the book and tap those spots to fill them in. What you've done so far stays on this device for 14 days.`;
  if(!sold&&!kept.length){el.innerHTML=`<div class="ck"><p class="notice"><b>This book isn't on sale yet.</b> You can look through it, and we'll open it for orders when its print pictures are ready.</p></div>`;return;}
  const list=[...kept.map(b=>({b,it:b.item})),...(cur&&sold&&!why?[{it:now}]:[])],p=list.length?price(list.map(x=>x.it)):null;
  if(!cur&&!list.length){el.innerHTML=`<div class="ck"><p>Your order is empty. Very tidy, but nobody gets a book.</p><a class="btn" href="index.html#gifts">Pick a book</a></div>`;return;}
  const n=list.reduce((s,x)=>s+x.it.copies+x.it.fam,0),g=it=>G.find(y=>y.id===it.book);
  const row=({b,it})=>`<li class="ck-row"><div><b>${esc(it.title)}</b><small>${esc(g(it).name)}${b?"":", the book on this page"}${it.fam?`, with ${it.fam} family ${it.fam===1?"copy":"copies"}`:""}</small></div>${g(it).bulk?"":`<label class="ck-n"><span>Copies</span><select data-copies="${b?b.id:"now"}">${Array.from({length:20},(_,i)=>`<option${i+1===it.copies?" selected":""}>${i+1}</option>`).join("")}</select></label>`}${b?`<button type="button" class="linkish" data-drop="${b.id}">Remove</button>`:""}</li>`;
  el.innerHTML=`<section class="ck" aria-labelledby="ck-h"><h2 id="ck-h">Your order</h2>${why?`<p class="notice">${why}</p>`:!sold?`<p class="notice"><b>This book isn't on sale yet</b>, so it isn't in your order.</p>`:""}
    <ul class="ck-list">${list.map(row).join("")}</ul>
    ${p?`<dl class="facts st-sum"><div><dt>${n} ${n===1?"book":"books"}${p.off?`, with ${$(p.off)} off for the extra ${p.off/SHOP.extra_off===1?"book":"books"}`:""}</dt><dd>${$(p.sub)}</dd></div><div><dt>Shipping in the United States</dt><dd>${p.ship?$(p.ship):"Free"}</dd></div><div class="st-total"><dt>Total before sales tax</dt><dd>${$(p.total)}</dd></div></dl>
    <label class="st-ok"><input type="checkbox" id="ck-ok"> <span>I'm an adult, and I may use these photos and words. Chimney Books can use them to make this order, and for nothing else. <a href="help.html#photos">How we keep them</a></span></label>
    <div class="ck-go"><button type="button" class="btn" data-ck="pay">Continue to payment</button>${cur&&sold&&!why?`<button type="button" class="btn ghost" data-ck="more">Add another book, $${SHOP.extra_off/100} off</button>`:cur?"":`<a class="btn ghost" href="index.html#gifts">Add another book, $${SHOP.extra_off/100} off</a>`}</div>
    <p class="ck-say" role="status" aria-live="polite"></p>
    <p class="notice">You pay now, and nothing prints until you've seen every finished page and said yes. Each book is made for one family, so no returns or refunds once it prints. If we get it wrong, we fix it free. <a href="help.html#changes">Read the policy</a>. Everything in one order ships to one address.</p>`:""}</section>`;
  const say=(t,bad)=>{const s=el.querySelector(".ck-say");if(s){s.textContent=t;s.classList.toggle("bad",!!bad);}};
  el.onchange=async e=>{const c=e.target.dataset.copies;if(!c)return;const v=+e.target.value;if(c==="now")cur.copies=v;else{const b=kept.find(x=>x.id===+c);b.item.copies=v;await add(b);}draw(el,cur);};
  el.onclick=async e=>{const d=e.target.closest("[data-drop]");if(d){await drop(+d.dataset.drop);await all();draw(el,cur);return;}
    const b=e.target.closest("[data-ck]");if(!b||el.dataset.busy)return;
    if(b.dataset.ck==="pay"&&!el.querySelector("#ck-ok").checked){say("Please tick the box about the photos first.",true);el.querySelector("#ck-ok").focus();return;}
    el.dataset.busy="1";b.disabled=true;
    try{const books=kept.slice();if(cur&&sold&&!why){if(cur.g.team)await (await HHTeam.link()).close(cur.g.id);say("Getting your photos ready…");const f=await finish(cur.make());f.item.copies=cur.copies||1;
        if(b.dataset.ck==="more"){await add(f);await all();location.href="index.html#gifts";return;}
        books.push(f);}
      await send(books,say);}
    catch(x){say(x.message||"Something went wrong. Please try again.",true);}
    delete el.dataset.busy;b.disabled=false;};
}
window.HHOrder={mount:(el,cur)=>{if(el)draw(el,cur);},empty,price,api};
const cart=document.getElementById("cart");if(cart)draw(cart,null);
/* back from the payment page with the back button: show the page as it is now, not frozen mid-send */
addEventListener("pageshow",e=>{if(e.persisted)location.reload();});
})();
