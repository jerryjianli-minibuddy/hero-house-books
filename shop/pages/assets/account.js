/* account.html: sign in with Google, the orders of this account, and the ones made on this device without signing in. */
(function(){
const el=document.getElementById("account"),q=new URLSearchParams(location.search),api=HHOrder.api,esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const G='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const AT={paid:"We're laying out the pages",change:"We're making your change",proof:"Ready for you to look through",approved:"Going to the printer",printing:"At the printer",shipped:"On its way",refunded:"Refunded"};
const SORRY={stopped:"You stopped at Google, so you aren't signed in.",email:"Google hasn't confirmed the email of that account yet. Please use another one.",again:"Signing in didn't work. Please try again."};
const mine=()=>{try{return JSON.parse(localStorage.getItem("hh-orders")||"{}");}catch(e){return {};}};
const day=t=>new Date(t).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"});
const row=o=>`<li class="ck-row"><div><b>${o.items.map(i=>esc(i.title)+(i.copies>1?` <span class="ac-n">(${i.copies} copies)</span>`:"")).join("<br>")}</b><small>${o.created?`Ordered ${day(o.created)}. `:""}${AT[o.status]||""}</small></div><a class="btn ghost" href="order.html#${o.id}.${o.token}" aria-label="Open order ${o.id}">Open</a></li>`;
const say=t=>{const s=el.querySelector(".ck-say");if(s){s.textContent=t;s.classList.add("bad");}};
async function draw(){
  const a=await api("account"),kept=mine(),have=new Set((a.orders||[]).map(o=>o.id)),was=q.get("sorry");
  /* bought as a guest on this device: looked up one by one with their own private links */
  const here=(await Promise.all(Object.keys(kept).filter(id=>!have.has(id)).slice(-20).reverse().map(id=>api("orders/"+encodeURIComponent(id),{headers:{authorization:"Bearer "+kept[id]}}).then(o=>o.status==="draft"?null:{id,token:kept[id],status:o.status,items:o.items.map(i=>({title:i.title,copies:i.copies+(i.fam||0)}))},()=>null)))).filter(Boolean);
  const guest=here.length?`<section class="stack"><h2>Ordered on this device</h2><ul class="ck-list">${here.map(row).join("")}</ul>${a.in?`<div class="ck-go"><button type="button" class="btn ghost" data-ac="add">Add ${here.length===1?"it":"them"} to my account</button></div>`:""}</section>`:"";
  el.innerHTML=a.in?`<section class="stack od-top"><h1>${a.name?`Hi, ${esc(a.name)}`:"Your account"}</h1><p>${a.pretend?"This is a pretend account, because this is the demo shop. It disappears after a week.":`Signed in as ${esc(a.email)}.`}</p></section>
    <section class="stack"><h2>Your orders</h2>${a.orders.length?`<ul class="ck-list">${a.orders.map(row).join("")}</ul>`:`<p>No orders yet. Orders paid with ${a.pretend?"this account":"this email"} show up here.</p><p><a class="btn" href="index.html#gifts">Pick a book</a></p>`}</section>${guest}
    <section class="stack"><h2>Books you haven't ordered yet</h2><p>They stay on the phone or computer you made them on. We never copy them to your account, because they have your family's names and photos in them. <a href="cart.html">See your cart</a></p></section>
    <section class="stack"><div class="ck-go"><button type="button" class="btn ghost" data-ac="out">Log out</button></div><p class="ck-say" role="status"></p>
    <details class="xtra"><summary><b>Delete my account</b></summary><div class="stack"><p>We delete your email, your first name and the link to Google right away. Your orders stay with us until they're finished, and the private link in each order email goes on working.</p><div class="ck-go"><button type="button" class="btn ghost" data-ac="gone">Yes, delete it</button></div></div></details></section>`
  :`<section class="stack od-top"><h1>Sign in</h1><p class="lede">See your orders on any phone or computer. No new password to forget. Or <a href="order.html">find one order</a> with its number.</p>${SORRY[was]?`<p class="notice"><b>${SORRY[was]}</b></p>`:""}
    ${a.google?`<p><a class="g-in" href="/api/account/google">${G}<span>Sign in with Google</span></a></p>`:a.pretend?`<p><button type="button" class="btn" data-ac="pretend">Pretend to sign in</button></p><p class="notice">This is the demo shop. Sign in with Google goes here once it's connected.</p>`:`<p class="notice">Signing in isn't ready yet. The private link in your order email opens your order.</p>`}<p class="ck-say" role="status"></p>
    <p>You don't need an account to order. The link in your order email opens your order too.</p><p class="notice">Google tells us your name and email, and we keep only your first name and email. We can't see anything else in your Google account. <a href="help.html#photos">What we keep</a></p></section>${guest}`;
}
el.addEventListener("click",async e=>{const b=e.target.closest("[data-ac]");if(!b||b.disabled)return;b.disabled=true;const k=b.dataset.ac;
  try{
    if(k==="pretend"){await api("account/pretend",{method:"POST"});location.replace("account.html");return;}
    if(k==="add"){const m=mine();await api("account/add",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({orders:Object.keys(m).slice(-30).map(id=>({id,token:m[id]}))})});await draw();return;}
    if(k==="out"){await HHOut();return;}
    if(k==="gone"){await api("account",{method:"DELETE"});location.replace("index.html");return;}
  }catch(x){b.disabled=false;say(k==="out"?"That didn't work. Please try again.":x.message);}});
draw().catch(x=>{el.innerHTML=`<section class="stack od-top"><h1>We can't open your account right now.</h1><p>Please try again in a few minutes. The private link in your order email still opens your order.</p></section>`;});
})();
