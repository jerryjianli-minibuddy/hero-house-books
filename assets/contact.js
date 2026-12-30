/* "Message us" (contact.html). A page can open it with the subject filled in:
   contact.html?about=age|book|order|problem, or any short words of its own; &book=<id> names the book, &order=CB-... the order.
   In the shop the message goes to /api/messages. The plain site has no server, so there it says that nothing was sent.
   MAIL: the shop's address (Jian, Dec 30). The plain site opens the visitor's own email app with it. It is also written out in contact.html. Never a private address. */
/* The sending itself is HHMessage. "Request a book" under the age dial uses it, too (ageAsk in site.js loads this file there). */
(function(){
const MAIL="hi@chimneybooks.com",SHOP=window.HHShop;
/* what to say before anybody writes */
const TOP=!SHOP?(MAIL?"Your own email app opens with your message in it. Send it from there.":"This is a test site, so messages can't be sent yet. You can try the form."):SHOP.mode!=="live"?"This is a demo shop. Your message is saved in the demo, and nobody answers it.":"";
/* Cloudflare's check for machines, when the shop has it switched on: drawn into the box, gives back the two things a form needs */
async function guard(box){let id=null;
  if(SHOP)try{const j=await (await fetch("/api/messages")).json();if(j.check){if(!window.turnstile)await new Promise((ok,no)=>{window.hhCheck=ok;const s=document.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=hhCheck";s.async=true;s.onerror=no;document.head.append(s);});id=turnstile.render(box,{sitekey:j.check});}}catch(e){}
  return {token:()=>id===null?null:turnstile.getResponse(id)||"",again:()=>{if(id!==null)turnstile.reset(id);}};}
/* straightened, made smaller, and without where and when it was taken */
async function small(file){const im=new Image(),u=URL.createObjectURL(file);try{im.src=u;await im.decode();}catch(e){throw new Error("That photo couldn't be read. Please pick another one.");}
  const W=im.naturalWidth,H=im.naturalHeight,k=Math.min(1,2400/Math.max(W,H)),c=document.createElement("canvas");c.width=Math.round(W*k);c.height=Math.round(H*k);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
  const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.88));if(!b)throw new Error("That photo couldn't be read. Please pick another one.");return b;}
/* m = {email,subject,message,order,website}. Comes back only when the message is with the shop ("sent"), saved in the demo ("demo") or in the visitor's own email app ("mail").
   Everything else is an error with words to show; its .field names the box to fix. */
async function send(m,photo,token,say){const bad=(t,field)=>{throw Object.assign(new Error(t),{field});};
  if((SHOP||!MAIL)&&!/^\S+@\S+\.\S{2,}$/.test(m.email))bad("Please check your email address, so we can write back.","email");
  if(!m.message)bad("Please write your message first.","message");
  if(!SHOP){if(!MAIL)bad("Nothing was sent. This is a test site, so nobody would get your message yet.");
    location.href=`mailto:${MAIL}?subject=${encodeURIComponent(m.subject||"A question")}&body=${encodeURIComponent(m.message+(m.order?`\n\nOrder: ${m.order}`:""))}`;return "mail";}
  say(photo?"Getting your photo ready…":"Sending…");const d=new FormData();Object.entries(m).forEach(([k,v])=>d.append(k,v||""));if(photo)d.append("photo",await small(photo),"photo.jpg");
  if(token!==null&&token!==undefined)d.append("cf-turnstile-response",token);
  say("Sending…");let r;try{r=await fetch("/api/messages",{method:"POST",body:d});}catch(x){bad("The connection dropped, so your message wasn't sent. Please try again.");}
  const j=await r.json().catch(()=>({}));if(!r.ok)bad(j.error||"Your message wasn't sent. Please try again.");return SHOP.mode==="live"?"sent":"demo";}
const after=(how,email)=>how==="mail"?"If your email app didn't open, write to "+MAIL+".":how==="demo"?"This is a demo shop, so nobody answers it.":`We'll answer at ${email}. If you don't see it, look in your spam folder.`;
/* the visitor's own email app sends it: their address is already there, and it carries no photo from here */
const own=!SHOP&&!!MAIL;
function mailForm(f){if(!own)return;f.elements.email.closest(".fld").hidden=true;f.querySelector("[type=submit]").textContent="Open it in my email";const p=f.querySelector(".msg-keep");if(p)p.textContent="We use your message only to answer you.";}
window.HHMessage={MAIL,TOP,guard,send,after,mailForm};

/* the page contact.html */
const f=document.getElementById("msg");if(!f)return;
const $=n=>f.elements[n],q=new URLSearchParams(location.search),about=(q.get("about")||"").slice(0,80);
const book=(window.HHGifts||[]).find(g=>g.id===q.get("book"));
const T={age:["A birthday book for another age","How old are they turning, and what do they love right now?"],book:["A question about a book","Which book is it, and what would you like to know?"],order:["A question about my order","What would you like to know or change?"],problem:["Something is wrong with my book","What's wrong with it? A photo helps us fix it faster."]};
const t=T[about]||[about,/\bage\b/i.test(about)?T.age[1]:""];if(t[0])$("subject").value=t[0]+(book?`: ${book.name}`:"");else if(book)$("subject").value=book.name;if(t[1])$("message").placeholder=t[1];
if(/^CB-[A-Z0-9]{8}$/i.test(q.get("order")||""))$("order").value=q.get("order").toUpperCase();
const say=(s,bad)=>{const p=document.getElementById("msg-say");p.textContent=s;p.classList.toggle("bad",!!bad);},top=document.getElementById("msg-top"),btn=f.querySelector("button[type=submit]");
if(TOP){top.hidden=false;top.textContent=TOP;}mailForm(f);if(own)document.getElementById("msg-photo").hidden=true;
let check={token:()=>null,again(){}};guard(document.getElementById("msg-check")).then(c=>{check=c;});
const pic=$("photo"),un=document.getElementById("msg-unpick");
pic.addEventListener("change",()=>{un.hidden=!pic.files.length;});un.addEventListener("click",()=>{pic.value="";un.hidden=true;pic.focus();});
f.addEventListener("submit",async e=>{e.preventDefault();if(btn.disabled)return;const v=n=>$(n).value.trim(),email=v("email");btn.disabled=true;
  try{const how=await send({email,subject:v("subject"),message:v("message"),order:v("order"),website:$("website").value},pic.files[0],check.token(),say);
    if(how==="mail")say(after(how));
    else{const done=document.getElementById("msg-done");done.querySelector("p").textContent=after(how,email);f.hidden=true;top.hidden=true;document.getElementById("msg-head").hidden=true;done.hidden=false;done.querySelector("h1").focus();}}
  catch(x){say(x.message,true);if(x.field)$(x.field).focus();else check.again();}
  btn.disabled=false;});
})();
