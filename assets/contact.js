/* "Message us" (contact.html). A page can open it with the subject filled in:
   contact.html?about=age|book|order|problem, or any short words of its own; &book=<id> names the book, &order=CB-... the order.
   In the shop the message goes to /api/messages. The plain site has no server, so there it says that nothing was sent.
   MAIL: once an address at chimneybooks.com exists, put it here and the plain site opens the visitor's own email app instead. Never a private address. */
(function(){
const MAIL="",SHOP=window.HHShop,f=document.getElementById("msg"),q=new URLSearchParams(location.search),$=n=>f.elements[n],about=(q.get("about")||"").slice(0,80);
const book=(window.HHGifts||[]).find(g=>g.id===q.get("book"));
const T={age:["A birthday book for another age","How old are they turning, and what do they love right now?"],book:["A question about a book","Which book is it, and what would you like to know?"],order:["A question about my order","What would you like to know or change?"],problem:["Something is wrong with my book","What's wrong with it? A photo helps us fix it faster."]};
const t=T[about]||[about,/\bage\b/i.test(about)?T.age[1]:""];if(t[0])$("subject").value=t[0]+(book?`: ${book.name}`:"");else if(book)$("subject").value=book.name;if(t[1])$("message").placeholder=t[1];
if(/^CB-[A-Z0-9]{8}$/i.test(q.get("order")||""))$("order").value=q.get("order").toUpperCase();
const say=(s,bad)=>{const p=document.getElementById("msg-say");p.textContent=s;p.classList.toggle("bad",!!bad);},top=document.getElementById("msg-top"),btn=f.querySelector("button[type=submit]");
if(!SHOP){top.hidden=false;top.textContent=MAIL?"Your own email app opens with your message in it. Send it from there.":"This is a test site, so messages can't be sent yet. You can try the form.";if(MAIL){btn.textContent="Open it in my email";document.getElementById("msg-photo").hidden=true;}}
else if(SHOP.mode!=="live"){top.hidden=false;top.textContent="This is a demo shop. Your message is saved in the demo, and nobody answers it.";}
/* Cloudflare's check for machines, when the shop has it switched on */
let check=null;
if(SHOP)fetch("/api/messages").then(r=>r.json()).then(j=>{if(!j.check)return;window.hhCheck=()=>{check=turnstile.render("#msg-check",{sitekey:j.check});};const s=document.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=hhCheck";s.async=true;document.head.append(s);}).catch(()=>{});
/* straightened, made smaller, and without where and when it was taken */
async function small(file){const im=new Image(),u=URL.createObjectURL(file);try{im.src=u;await im.decode();}catch(e){throw new Error("That photo couldn't be read. Please pick another one.");}
  const W=im.naturalWidth,H=im.naturalHeight,k=Math.min(1,2400/Math.max(W,H)),c=document.createElement("canvas");c.width=Math.round(W*k);c.height=Math.round(H*k);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
  const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.88));if(!b)throw new Error("That photo couldn't be read. Please pick another one.");return b;}
const pic=$("photo"),un=document.getElementById("msg-unpick");
pic.addEventListener("change",()=>{un.hidden=!pic.files.length;});un.addEventListener("click",()=>{pic.value="";un.hidden=true;pic.focus();});
f.addEventListener("submit",async e=>{e.preventDefault();if(btn.disabled)return;
  const email=$("email").value.trim(),message=$("message").value.trim(),subject=$("subject").value.trim(),order=$("order").value.trim();
  if(!/^\S+@\S+\.\S{2,}$/.test(email)){say("Please check your email address, so we can write back.",true);$("email").focus();return;}
  if(!message){say("Please write your message first.",true);$("message").focus();return;}
  if(!SHOP){if(MAIL){location.href=`mailto:${MAIL}?subject=${encodeURIComponent(subject||"A question")}&body=${encodeURIComponent(message+(order?`\n\nOrder: ${order}`:""))}`;say("If your email app didn't open, write to "+MAIL+".");}
    else say("Nothing was sent. This is a test site, so nobody would get your message yet.",true);return;}
  btn.disabled=true;
  try{say(pic.files.length?"Getting your photo ready…":"Sending…");const d=new FormData();Object.entries({email,subject,message,order,website:$("website").value}).forEach(([k,v])=>d.append(k,v));if(pic.files.length)d.append("photo",await small(pic.files[0]),"photo.jpg");
    if(check!==null)d.append("cf-turnstile-response",turnstile.getResponse(check)||"");
    say("Sending…");let r;try{r=await fetch("/api/messages",{method:"POST",body:d});}catch(x){throw new Error("The connection dropped, so your message wasn't sent. Please try again.");}
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Your message wasn't sent. Please try again.");
    const done=document.getElementById("msg-done");done.querySelector("p").textContent=SHOP.mode==="live"?`We'll answer at ${email}. If you don't see it, look in your spam folder.`:"This is a demo shop, so nobody answers it.";f.hidden=true;top.hidden=true;document.getElementById("msg-head").hidden=true;done.hidden=false;done.querySelector("h1").focus();}
  catch(x){say(x.message,true);if(check!==null)turnstile.reset(check);}
  btn.disabled=false;});
})();
