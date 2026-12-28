/* order.html: one customer's order. The link's secret sits after the #, which browsers never send to a server or to other sites. */
(function(){
const el=document.getElementById("order"),q=new URLSearchParams(location.search),$=c=>"$"+(c/100).toFixed(2),esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const box=h=>{el.innerHTML=h;};
let id="",tok="";const m=/^#(CB-[A-Z0-9]{8})\.([0-9a-f]{40})$/.exec(location.hash);let mine={};try{mine=JSON.parse(localStorage.getItem("hh-orders")||"{}");}catch(e){}
if(m){[,id,tok]=m;mine[id]=tok;try{localStorage.setItem("hh-orders",JSON.stringify(mine));}catch(e){}history.replaceState(null,"","?id="+id+(q.get("pay")?"&pay=demo":""));}
else{id=q.get("id")||"";tok=mine[id]||"";}
const auth={authorization:"Bearer "+tok},api=(p,o={})=>HHOrder.api(`orders/${id}${p}`,Object.assign({},o,{headers:Object.assign({"content-type":"application/json"},auth)}));
const STEPS=[["paid","Paid"],["proof","You look it over"],["approved","You said yes"],["printing","At the printer"],["shipped","On its way"]],AT={paid:0,change:1,proof:1,approved:2,printing:3,shipped:4};
const TALK={paid:["Thank you. We've started on your book.","We lay out every page and check it. Then we email you to look through it. Nothing prints until you say yes."],
  proof:["Your book is ready to look through.","These are the pages exactly as they will print. Read every name out loud, even if people look at you. When it's right, tell us yes at the bottom."],
  change:["We're making your change.","We'll email you as soon as the new pages are ready. Nothing prints until you say yes to them."],
  approved:["You said yes.","Your book goes to the printer next. It can't be changed from here."],printing:["Your book is at the printer.","We'll email you when it ships. Now comes the hard part: not telling anybody."],
  shipped:["Your book is on its way.","If anything is wrong with it, send us a photo within 14 days of getting it."],refunded:["This order was refunded.","The money goes back to the card you paid with."]};
let shown=[];
async function show(o){
  if(o.status==="draft"){
    if(q.get("pay")==="demo"){box(`<section class="panel stack st-card"><span class="eyebrow">Pretend payment page</span><h1>${$(o.subtotal+o.shipping)}</h1><p>In the real shop, Stripe's own payment page opens here for the card and the address. This one charges nothing.</p><div class="ck-go"><button class="btn" id="demo">Pretend to pay</button><a class="btn ghost" href="start.html">Go back</a></div><p class="ck-say" role="status"></p></section>`);
      document.getElementById("demo").onclick=async e=>{e.target.disabled=true;try{await api("/demo-pay",{method:"POST"});q.delete("pay");history.replaceState(null,"","?id="+id);load();}catch(x){el.querySelector(".ck-say").textContent=x.message;e.target.disabled=false;}};return;}
    if(tries++<20){box(`<section class="panel stack st-card"><h1>Waiting for the payment to come through…</h1><p>This usually takes a few seconds.</p></section>`);setTimeout(load,2000);}
    else box(`<section class="panel stack st-card"><h1>We haven't seen a payment for this order yet.</h1><p>If you did pay, your receipt is in your email and this page will catch up. If you didn't, nothing was charged.</p><a class="btn" href="cart.html">Back to your order</a></section>`);return;}
  if(o.status==="paid"&&window.HHOrder){HHOrder.empty().catch(()=>{});document.querySelectorAll(".nav-order").forEach(x=>x.remove());}
  const wait=o.items.map(i=>i.gift).filter(x=>x&&x.link),t=o.status==="paid"&&wait.length?["Thank you. One thing left: the photo.",`Send the parents ${wait.length>1?"these links":"this link"}. They add the photo, and we start on the pages. Nothing prints until you've seen them and said yes.`]:TALK[o.status],a=o.address||{},look=o.proof&&!["paid","change","refunded"].includes(o.status);
  box(`<section class="stack od-top"><span class="eyebrow">Order ${o.id}</span><h1>${t[0]}</h1><p class="lede">${t[1]}</p>${o.tracking?`<p class="ck-go">${o.tracking.split("\n").map((u,i,l)=>`<a class="btn" href="${esc(u)}" rel="noopener">Follow ${l.length>1?`box ${i+1}`:"the package"}</a>`).join("")}</p>`:""}
    ${o.status==="refunded"?"":`<ol class="od-steps">${STEPS.map((s,i)=>`<li class="${i<AT[o.status]?"done":i===AT[o.status]?"now":""}"${i===AT[o.status]?' aria-current="step"':""}>${s[1]}</li>`).join("")}</ol>`}</section>
    ${wait.map(w=>`<section class="panel stack"><h2>The photo of ${esc(w.kid)}</h2>${HHGift.ask(w.kid,w.link)}<p class="notice">They don't see the price or your address. We email you when the photo is in. Found a photo yourself? <a href="${esc(w.link)}">Add it here</a>.</p></section>`).join("")}
    ${o.status==="change"?`<section class="panel stack"><h2>What you asked for</h2><p class="od-note">${esc(o.note)}</p></section>`:""}
    ${look?`<section class="stack"><h2>Every page</h2><div class="od-pages" id="pages">${Array.from({length:o.proof},(_,i)=>`<figure data-n="${i+1}"><div class="od-ph"></div><figcaption>${i+1} of ${o.proof}</figcaption></figure>`).join("")}</div></section>`:""}
    ${o.status==="proof"?`<section class="panel stack od-yes" id="yes"><h2>Is it right?</h2><p>After you say yes, it goes to the printer and can't be changed or refunded, unless something is wrong with the printed book.</p>
      <label class="st-ok"><input type="checkbox" id="od-ok"> <span>I read every page, and every name is spelled right</span></label><div class="ck-go"><button class="btn" id="od-y">Yes, print it</button></div>
      <details class="xtra"><summary><b>Something needs to change</b></summary><div class="stack"><label class="fld"><span>Tell us what, and on which page</span><textarea id="od-t" rows="4" maxlength="2000"></textarea></label><div class="ck-go"><button class="btn ghost" id="od-c">Send the change</button></div></div></details><p class="ck-say" role="status"></p></section>`:""}
    <section class="panel stack"><h2>What you ordered</h2><ul class="ck-list">${o.items.map(i=>`<li class="ck-row"><div><b>${esc(i.title)}</b><small>${i.copies+i.fam} ${i.copies+i.fam===1?"copy":"copies"}${(i.send||[]).map(s=>`<br>${s.n} to ${esc([s.name,s.line1,s.line2,`${s.city}, ${s.state} ${s.zip}`].filter(Boolean).join(", "))}`).join("")}${i.gift?`<br>${i.gift.done?"The photo is in":"Waiting for the parents' photo"}`:""}</small></div></li>`).join("")}</ul>
      <dl class="facts"><div><dt>Paid</dt><dd>${$(o.paid||0)}</dd></div>${a.line1?`<div><dt>${o.items.some(i=>(i.send||[]).length)?"The rest ships to":"Ships to"}</dt><dd>${esc([o.name,a.line1,a.line2,`${a.city}, ${a.state} ${a.postal_code}`].filter(Boolean).join(", "))}</dd></div>`:""}</dl></section>`);
  shown.forEach(u=>URL.revokeObjectURL(u));shown=[];
  if(look){const io=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const f=e.target,go=async()=>{try{const r=await fetch(`/api/orders/${id}/proof/${f.dataset.n}`,{headers:auth});if(!r.ok)throw 0;const u=URL.createObjectURL(await r.blob());shown.push(u);f.querySelector(".od-ph").outerHTML=`<img src="${u}" alt="Page ${f.dataset.n}">`;}catch(x){const h=f.querySelector(".od-ph");h.innerHTML='<button class="linkish">Load this page again</button>';h.firstChild.onclick=go;}};go();}),{rootMargin:"600px"});el.querySelectorAll("#pages figure").forEach(f=>io.observe(f));}
  if(o.status==="proof"){const say=x=>{el.querySelector(".od-yes .ck-say").textContent=x;},tell=async(b,btn)=>{btn.disabled=true;try{show(await api("/answer",{method:"POST",body:JSON.stringify(Object.assign({rev:o.rev},b))}));scrollTo(0,0);}catch(x){say(x.message);btn.disabled=false;}};
    document.getElementById("od-y").onclick=e=>{if(!document.getElementById("od-ok").checked){say("Tick the box once you've read every page.");return;}tell({yes:true},e.target);};
    document.getElementById("od-c").onclick=e=>{const v=document.getElementById("od-t").value.trim();if(!v){say("Tell us what to change first.");return;}tell({change:v},e.target);};}
}
let tries=0;
async function load(){try{show(await api(""));}catch(x){box(`<section class="panel stack st-card"><h1>We can't open that order here.</h1><p>Open the link in the email we sent you. It's private to you, so the order number alone isn't enough.</p></section>`);}}
load();
})();
