/* Joining the email list for $10 off the first order: the box on the home page, the one in the cart, and leave.html. The service checks everything again (shop/src/first.js). */
(function(){
const KEY="hh-first",SH=window.HHShop||{},OFF=SH.first_off,esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const get=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"null");return v&&v.code&&v.email?v:null;}catch(e){return mem;}};let mem=null;
const set=v=>{mem=v;try{v?localStorage.setItem(KEY,JSON.stringify(v)):localStorage.removeItem(KEY);}catch(e){}};
async function post(path,b){let r;try{r=await fetch("/api/list"+path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)});}catch(e){throw new Error("The connection dropped. Please try again.");}const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Something went wrong. Please try again.");return j;}
/* a birthday code, from the link in the email (?code=B…) or typed in the cart */
const code=()=>{try{const v=JSON.parse(localStorage.getItem("hh-code")||"null");return v&&v.code?v:null;}catch(e){return memc;}};let memc=null;
const setCode=v=>{memc=v;try{v?localStorage.setItem("hh-code",JSON.stringify(v)):localStorage.removeItem("hh-code");}catch(e){}};
const check=async c=>{const r=await post("/code",{code:c,day:SH.day||undefined});setCode(r);return r;};
/* everything this customer could use, in the order that wins a tie: the same as shop/src/worker.js */
const offers=()=>[SH.sale&&{id:"sale",pct:SH.sale.pct,name:`${SH.sale.name}, ${SH.sale.pct}% off`},get()&&{id:"first",off:OFF,name:`First order, $${OFF/100} off`},code()&&{id:"code",pct:SH.birthday_off,name:`Birthday code, ${SH.birthday_off}% off`}].filter(Boolean);
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const month=n=>`<label class="fo-month"><span>${n?"Another child's birthday month":"A child's birthday month, if you like"}</span><select data-month><option value="">Skip</option>${MONTHS.map((m,i)=>`<option value="${i+1}">${m}</option>`).join("")}</select></label>`;
/* no <form>, because the cart can stand inside one */
const box=label=>`<div class="fo-row"><label class="sr-only" for="fo-email">Your email</label><input id="fo-email" type="email" inputmode="email" maxlength="200" placeholder="you@example.com" autocomplete="email"><input class="fo-no" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="button" class="btn${label?" ghost":""}" data-first>Take $${OFF/100} off</button></div><div class="fo-months">${month(0)}</div><p class="fo-note">With the month, we email you a code for ${SH.birthday_off}% off before the birthday.</p><p class="fo-say" role="status"></p>`;
function wire(el,done){const i=el.querySelector("#fo-email"),b=el.querySelector("[data-first]"),say=el.querySelector(".fo-say"),ms=el.querySelector(".fo-months");if(!b)return;
  /* up to four children: the next question comes once one is answered */
  ms.addEventListener("change",e=>{const l=[...ms.querySelectorAll("select")];if(l.every(s=>s.value)&&l.length<4)ms.insertAdjacentHTML("beforeend",month(1));e.stopPropagation();});
  const go=async()=>{if(b.disabled)return;if(!i.value.trim()){say.textContent="Type your email address first.";i.focus();return;}b.disabled=true;say.textContent="";
    try{const r=await post("",{email:i.value,months:[...ms.querySelectorAll("select")].map(s=>+s.value).filter(Boolean),website:el.querySelector(".fo-no").value});set({email:r.email,code:r.code});done(r);}catch(x){say.textContent=x.message;i.focus();}b.disabled=false;};
  b.addEventListener("click",e=>{e.stopPropagation();go();});i.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();go();}});}
function wireCode(el,done){if(!el)return;const i=el.querySelector("input"),b=el.querySelector("[data-code]"),say=el.querySelector(".fo-say");
  const go=async()=>{if(b.disabled)return;if(!i.value.trim()){say.textContent="Type your code first.";i.focus();return;}b.disabled=true;say.textContent="";try{await check(i.value);done();}catch(x){say.textContent=x.message;i.focus();}b.disabled=false;};
  b.addEventListener("click",e=>{e.stopPropagation();go();});i.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();go();}});}
window.HHFirst={get,set,box,wire,offers,code,setCode,wireCode,esc};
const home=document.getElementById("first-box");
if(home){const on=f=>{home.innerHTML=`<p class="fo-say" role="status">Your $${OFF/100} off is on. It comes off in the cart on this device. On another one, type ${esc(f.email)} in the cart there.</p>`;};const f=get();if(f)on(f);else{home.innerHTML=box();wire(home,on);}}
/* the link in a birthday email */
const came=new URLSearchParams(location.search).get("code");
if(home&&came){const p=document.createElement("p");p.className="fo-came";p.setAttribute("role","status");document.querySelector("main").prepend(p);
  check(came).then(r=>{p.textContent=`Happy birthday month! Your ${SH.birthday_off}% off is on. It comes off in the cart.`;},x=>{p.textContent=x.message;});}
const out=document.getElementById("leave");
if(out){const m=/^#([0-9a-f]{24})\.([0-9a-f]{32})$/.exec(location.hash),page=(h,t,b)=>{out.innerHTML=`<section class="stack" style="padding-block:44px 72px"><h1>${h}</h1><p class="lede">${t}</p>${b||""}</section>`;};
  if(!m)page("This link isn't complete.",'Please open it from the email again, or <a href="contact.html">write to us</a> and we take you off the list.');
  else{page("Unsubscribe?","We stop writing to you, except about books you order.",'<p><button type="button" class="btn">Yes, unsubscribe me</button></p>');out.querySelector("button").onclick=async e=>{e.target.disabled=true;try{await post("/leave",{code:m[1],key:m[2]});page("You're off the list.","We won't write to you again, except about books you order.");}catch(x){page("That didn't work.",esc(x.message));}};}}
})();
