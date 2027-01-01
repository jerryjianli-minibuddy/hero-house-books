/* Joining the email list for $10 off the first order: the box on the home page, the one in the cart, and leave.html. The service checks everything again (shop/src/first.js). */
(function(){
const KEY="hh-first",OFF=(window.HHShop||{}).first_off,esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const get=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"null");return v&&v.code&&v.email?v:null;}catch(e){return mem;}};let mem=null;
const set=v=>{mem=v;try{v?localStorage.setItem(KEY,JSON.stringify(v)):localStorage.removeItem(KEY);}catch(e){}};
async function post(path,b){let r;try{r=await fetch("/api/list"+path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)});}catch(e){throw new Error("The connection dropped. Please try again.");}const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Something went wrong. Please try again.");return j;}
/* no <form>, because the cart can stand inside one */
const box=label=>`<div class="fo-row"><label class="sr-only" for="fo-email">Your email</label><input id="fo-email" type="email" inputmode="email" maxlength="200" placeholder="you@example.com" autocomplete="email"><input class="fo-no" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="button" class="btn${label?" ghost":""}" data-first>Take $${OFF/100} off</button></div><p class="fo-say" role="status"></p>`;
function wire(el,done){const i=el.querySelector("#fo-email"),b=el.querySelector("[data-first]"),say=el.querySelector(".fo-say");if(!b)return;
  const go=async()=>{if(b.disabled)return;if(!i.value.trim()){say.textContent="Type your email address first.";i.focus();return;}b.disabled=true;say.textContent="";
    try{const r=await post("",{email:i.value,website:el.querySelector(".fo-no").value});set({email:r.email,code:r.code});done(r);}catch(x){say.textContent=x.message;i.focus();}b.disabled=false;};
  b.addEventListener("click",e=>{e.stopPropagation();go();});i.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();go();}});}
window.HHFirst={get,set,box,wire,off:()=>get()?OFF:0,esc};
const home=document.getElementById("first-box");
if(home){const on=f=>{home.innerHTML=`<p class="fo-say" role="status">Your $${OFF/100} off is on. It comes off in the cart on this device. On another one, type ${esc(f.email)} in the cart there.</p>`;};const f=get();if(f)on(f);else{home.innerHTML=box();wire(home,on);}}
const out=document.getElementById("leave");
if(out){const m=/^#([0-9a-f]{24})\.([0-9a-f]{32})$/.exec(location.hash),page=(h,t,b)=>{out.innerHTML=`<section class="stack" style="padding-block:44px 72px"><h1>${h}</h1><p class="lede">${t}</p>${b||""}</section>`;};
  if(!m)page("This link isn't complete.",'Please open it from the email again, or <a href="contact.html">write to us</a> and we take you off the list.');
  else{page("Unsubscribe?","We stop writing to you, except about books you order.",'<p><button type="button" class="btn">Yes, unsubscribe me</button></p>');out.querySelector("button").onclick=async e=>{e.target.disabled=true;try{await post("/leave",{code:m[1],key:m[2]});page("You're off the list.","We won't write to you again, except about books you order.");}catch(x){page("That didn't work.",esc(x.message));}};}}
})();
