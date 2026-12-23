/* The private preview of one custom book (p/#<file>.<key>).
   The file sits on the repository's "previews" branch, encrypted (AES-GCM). The key is only in the part of the link after #,
   which browsers never send to any server, so the file can be public and still be read only by whoever has the link.
   tools/custom/hh.py preview makes the file and the link. Nothing here is stored or sent; the parent answers by email or text. */
(()=>{
const REPO="jerryjianli-minibuddy/hero-house-books";
const app=document.getElementById("app"),P=window.HHPrint;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fromB64u=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((s.length+3)%4)),c=>c.charCodeAt(0));
const say=(h,t)=>{app.innerHTML=`<div class="wrap"><section class="stack pv-msg"><h1>${esc(h)}</h1><p class="lede">${t}</p></section></div>`;};
const m=/^#([\w-]{16})\.([\w-]{22})$/.exec(location.hash);
if(!m){say("This link isn't complete","Please open the whole link from our message. If it still doesn't work, reply to that message and we'll send it again.");return;}
/* the key leaves the address bar at once, so it isn't in a screenshot or the browser's history */
const [,file,key]=m;try{history.replaceState(null,"",location.pathname+location.search);}catch(_){}
const br=(new URLSearchParams(location.search).get("b")||"previews").replace(/[^\w/-]/g,"");
(async()=>{
  let data;
  try{
    const r=await fetch(`https://raw.githubusercontent.com/${REPO}/${br}/${file}.bin`,{cache:"no-store",referrerPolicy:"no-referrer"});
    if(r.status===404){say("This preview has been taken down","Previews come down once a book is printed. If you still need it, reply to our message.");return;}
    if(!r.ok)throw new Error("HTTP "+r.status);
    const b=new Uint8Array(await r.arrayBuffer());
    if(String.fromCharCode(...b.slice(0,4))!=="HHP1")throw new Error("not a preview");
    const k=await crypto.subtle.importKey("raw",fromB64u(key),"AES-GCM",false,["decrypt"]);
    data=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(4,16),additionalData:new TextEncoder().encode("HHP1")},k,b.slice(16))));
  }catch(e){say("We couldn't open this preview","Check that you opened the whole link. If it still doesn't work, reply to our message and we'll send a new one.");console.warn(e);return;}
  const g0=P.gift(data.book);if(!g0){say("We couldn't open this preview","Reply to our message and we'll send a new one.");return;}
  const urls={};await Promise.all(Object.entries(data.pics).map(async([n,u])=>{urls[n]=URL.createObjectURL(await (await fetch(u)).blob());}));
  const g=P.customGift(g0,data),a=data.answers||{},kid=a.Kid||"your child",ref=esc(data.ref);
  app.innerHTML=`<div class="wrap"><section class="stack pv-top"><span class="eyebrow">Your preview${data.round>1?`, round ${+data.round}`:""}</span>
    <h1>${esc(P.fill(g.sample.title,P.storyVars(g,a)))}</h1><p class="lede">Made for ${esc(kid)}. Turn every page: this is the book we'll print, pictures and words. The pictures here are smaller than the printed ones.</p></section>
    <section><div class="book" id="pv-book" tabindex="0" aria-label="Your book"></div></section>
    <section class="stack pv-act"><h2>How does it look?</h2>
      <div class="st-nav"><button type="button" class="btn" id="pv-yes">Approve, print it</button><button type="button" class="btn ghost" id="pv-ch">Ask for a change</button></div>
      <div id="pv-form" hidden><label for="pv-text">What should change? Name the page if you can.</label><textarea id="pv-text" rows="4" maxlength="1200" placeholder="Page 5: could his hair be curlier?"></textarea><button type="button" class="btn" id="pv-send">Send my change</button></div>
      <div id="pv-done" class="notice" hidden></div>
      <p class="notice">Order ${ref}. This link is private: only people you share it with can open it, and we take it down once the book is printed. One round of changes is free.</p></section></div>`;
  P.book(document.getElementById("pv-book"),g,a,{base:"hhimg:",map:h=>h.replace(/hhimg:([\w-]+)\.webp/g,(x,n)=>urls[n]||x)});
  const done=document.getElementById("pv-done"),form=document.getElementById("pv-form");
  /* the answer goes back the way the link came: an email to us when one is set, otherwise a message to copy into a reply */
  const send=(subj,body)=>{const text=`${subj}\n${body}`.trim();
    if(data.reply&&/@/.test(data.reply))location.href=`mailto:${encodeURIComponent(data.reply)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    else if(data.reply)location.href=`sms:${encodeURIComponent(data.reply)}?&body=${encodeURIComponent(text)}`;
    const copy=navigator.clipboard?navigator.clipboard.writeText(text).then(()=>true,()=>false):Promise.resolve(false);
    copy.then(ok=>{done.hidden=false;done.innerHTML=data.reply?`Your message is ready to send. If nothing opened, write to ${esc(data.reply)}: <b>${esc(text)}</b>`:`${ok?"Copied. ":""}Please reply to our message with: <b>${esc(text)}</b>`;});};
  document.getElementById("pv-yes").onclick=()=>{form.hidden=true;send(`Approve ${data.ref}`,`Yes, please print ${kid}'s book as it is.`);};
  document.getElementById("pv-ch").onclick=()=>{form.hidden=false;done.hidden=true;document.getElementById("pv-text").focus();};
  document.getElementById("pv-send").onclick=()=>{const t=document.getElementById("pv-text").value.trim();if(!t){document.getElementById("pv-text").focus();return;}send(`Change ${data.ref}`,t);};
})();
})();
