/* A birthday book for somebody else's child (Jian, Dec 28, 2026: "My kids received three personalized books from a friend during Christmas").
   The giver has no photo. They type the child's name and pay, and the parents add the photo through a link.
   start.html?gift=<id>&ask=1     the giver's order, without the photo step
   gift.html#<order>.<n>.<key>    what the parents open: who it's from, then the usual steps with "Send it" at the end instead of payment
   A book with unborn:true (First Everything, a baby shower gift) can be ordered before there is a name: the giver only says who they are, the parents add the name too, and a card goes to the shower.
   card.html#<by>|<link>          that card, one page to print. The key of the link stays after the # here, too
   gift.html#demo=<json>          the same, to try out. Nothing is sent
   The key sits after the #, which browsers don't send along. The shop's side is shop/src/gifts.js. */
(function(){
const HERE=document.currentScript.src.replace(/[^/]*$/,""),ROOT=HERE.replace(/assets\/$/,""),SHOP=window.HHShop,KEY="hh-gift";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),line=(s,n)=>String(s==null?"":s).replace(/\s+/g," ").trim().slice(0,n);
const kept=()=>{try{return JSON.parse(sessionStorage.getItem(KEY)||"null");}catch(e){return null;}},hold=v=>{try{v?sessionStorage.setItem(KEY,JSON.stringify(v)):sessionStorage.removeItem(KEY);}catch(e){}};
async function call(m,path,key,body){const blob=body instanceof Blob;let r;
  try{r=await fetch("/api/gifts"+path,{method:m,headers:{authorization:"Bearer "+key,...(body&&!blob?{"content-type":"application/json"}:{})},body:body===undefined?undefined:blob?body:JSON.stringify(body)});}catch(e){throw new Error("The connection dropped. Please try again.");}
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Something went wrong. Please try again.");return j;}
/* the message to the parents, with the buttons site.js already answers */
/* the card to hand over at the shower: the picture, a line, and the link as a code */
const cardUrl=(by,url)=>`${ROOT}card.html#${encodeURIComponent(by||"")}|${encodeURIComponent(url)}`;
const ask=(kid,url,by)=>`${kid?"":`<p><a class="btn" href="${esc(cardUrl(by,url))}" target="_blank" rel="noopener">Print the card for the shower</a></p>`}<p class="ask-msg">${esc(words(kid))}</p><div class="side-acts" data-url="${esc(url)}" data-text="${esc(words(kid))}">${navigator.share?`<button type="button" class="btn" data-send="share">Send it to the parents</button>`:""}<button type="button" class="btn${navigator.share?" ghost":""}" data-send="copy">Copy the message and link</button></div><p class="notice side-msg" role="status"></p>`;
const words=kid=>!kid?`I'm giving you a book for the baby. It still needs a name and one photo of the baby's face, so there's no rush. The baby has to be born first. Whenever you're ready, add them here. It takes about three minutes.`:`I'm giving ${kid} a book with ${kid} in it, and it needs one clear photo of ${kid}'s face. Could you add it here? It takes about three minutes. Please don't tell ${kid}.`;

/* ---------- in the order steps (assets/site.js, start) ---------- */
function at(g,given,qs){
  const f=qs.get("fill")==="1"?kept():null,fill=qs.get("fill")==="1"?(f&&f.book===g.id?f:{lost:true,by:line(qs.get("by"),50)}):null;
  const U=!!g.unborn,NONAME="Baby",kid=()=>U&&(!given.Kid||given.Kid===NONAME)?"the baby":line(given.Kid,60)||"the child",slot=(g.spots||[]).find(s=>s.k==="ded"&&s.max),url=on=>{const q=new URLSearchParams(location.search);on?q.set("ask","1"):q.delete("ask");history.replaceState(history.state,"",location.pathname+"?"+q);};
  if(fill)document.body.classList.add("gl-fill");
  const T={fill,ask:!fill&&qs.get("ask")==="1",asked:!fill&&qs.get("ask")==="1",by:fill?fill.by:line(qs.get("by"),50),kid,
    on(){T.ask=true;T.stand();url(true);},off(){T.ask=false;if(U){if(given.Kid===NONAME)delete given.Kid;if(T.by&&!given.Giver)given.Giver=T.by;}url(false);},
    /* no name yet: the giver sees "Baby" in the pages, and brings the book in the story */
    stand(){if(U){given.Kid=NONAME;if(T.by)given.Giver=T.by;else delete given.Giver;}},
    names(el,field,extra){T.stand();el.innerHTML=`<div class="panel stack st-card">${U?`<h1>Who's it from?</h1><p class="notice">You don't need the baby's name or a photo. After you pay, you get a card to hand over at the shower. The parents add the rest once the baby is here, and they don't see the price.</p>`:`<h1>Who's it for?</h1><p class="notice">You only need the name. After you pay, you get a link to send the parents. They add the photo and the details, and they don't see the price.</p>`}
      <form class="fields" id="st-names" onsubmit="return false">${U?"":field}<label class="fld"><span>${U?"Your name. In the story, you're the one who brings the book":"Your name, so the parents know who it's from"}</span><input type="text" id="gl-by" maxlength="50" autocomplete="off" placeholder="Aunt Rosa" value="${esc(T.by)}"></label>${U?extra:""}</form>
      ${slot?`<label class="fld"><span>A line from you on the ${U?"last":"first"} page (optional)</span><textarea id="gl-line" rows="2" maxlength="${slot.max}" placeholder="${U?"From Aunt Rosa, who met you before you had a name.":"Happy birthday from Aunt Rosa, who still can't believe you're this tall."}">${esc(HHPhotos.words("ded"))}</textarea></label>`:""}
      <div class="st-nav"><button type="button" class="btn ghost" data-st="photo">${U?"The baby is here already":"I have a photo after all"}</button><button type="button" class="btn" data-st="next">Show me the book</button></div></div>`;
      el.querySelector("#gl-by").oninput=e=>{T.by=line(e.target.value,50);T.stand();};const l=el.querySelector("#gl-line");if(l)l.oninput=()=>HHPhotos.setWords(slot,l.value);},
    /* the giver's book leaves without photos, whatever this browser still has from another order */
    item(r){if(!T.ask)return r;if(U){r.item.answers.Kid="";if(!r.item.ours.includes("Kid"))r.item.ours.push("Kid");}return {todo:[],item:Object.assign(r.item,{photos:{},ask:{from:T.by}}),files:[]};},
    /* under the order, before paying */
    after(){return `<div class="panel stack st-card gl-after"><h2>${U?"Then the baby has to be born":"Then the parents add the photo"}</h2><p class="notice">${U?`${SHOP?"Your order's page has a card to print right after you pay.":"In the open shop, you get a card to print right after you pay."} Hand it over at the shower. The parents add the name and a photo when they're ready. It doesn't matter when.`:SHOP?"The link is on your order's page right after you pay.":"In the open shop, you get this message and a link right after you pay."} You see every finished page before anything prints.</p>${SHOP?"":`${`<p class="ask-msg">${esc(words(U?"":kid()))}</p>`}<div class="st-nav">${U?`<a class="btn ghost" href="${esc(cardUrl(T.by,new URL(`${ROOT}gift.html#demo=${encodeURIComponent(JSON.stringify({book:g.id,skin:given.GiverSkin,by:T.by}))}`,location.href).href))}" target="_blank" rel="noopener">See the card</a>`:""}<a class="btn ghost" href="${esc(ROOT)}gift.html#demo=${encodeURIComponent(JSON.stringify({book:g.id,skin:given.GiverSkin,kid:U?"":kid(),by:T.by,line:HHPhotos.words("ded")}))}">See what the parents see</a></div>`}</div>`;},
    send(el,make){
      if(fill.lost){el.innerHTML=`<div class="panel stack st-card"><h1>One more tap on the link</h1><p>We can't tell any more which gift this is. Open the link ${esc(T.by||"the giver")} sent you once more. Your photo and names are still here.</p></div>`;return;}
      const m=make(),todo=m.todo||[];
      el.innerHTML=`<div class="panel stack st-card"><h1>Send it in</h1><p>The photo and the names go into the book ${esc(T.by)} ordered. ${esc(T.by)} looks through every finished page before it prints, so you can still ask for a change.</p>
        ${todo.length?`<p class="notice"><b>This has to change before the book can print:</b></p><ul>${todo.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:`<label class="st-ok"><input type="checkbox" id="gl-ok"> <span>I'm this child's parent or guardian. Chimney Books can use these photos and words to make this book, and for nothing else. <a href="${esc(ROOT)}help.html#photos" target="_blank" rel="noopener">How we keep them</a></span></label>`}
        <div class="st-nav"><button type="button" class="btn ghost" data-st="back">Back to the book</button>${todo.length?`<button type="button" class="btn" data-st="photo">Use another photo</button>`:`<button type="button" class="btn" id="gl-go">Send it</button>`}</div><p class="tl-say gl-say" role="status" aria-live="polite"></p></div>`;
      const b=el.querySelector("#gl-go"),say=(t,bad)=>{const s=el.querySelector(".gl-say");s.textContent=t;s.classList.toggle("bad",!!bad);};if(!b)return;
      b.onclick=async()=>{const ok=el.querySelector("#gl-ok");if(!ok.checked){say("Please tick the box first.",true);ok.focus();return;}
        b.disabled=true;try{
          if(!fill.demo){say("Getting the photo ready…");const p=await HHOrder.finish(m),path=`/${fill.id}/${fill.n}`,q=p.files.slice(),n=q.length;let done=0;
            await call("POST",path+"/photos",fill.key,{adult:true,files:p.files.map(x=>({k:x.k,size:x.blob.size}))});
            const one=async()=>{for(let x;x=q.shift();){for(let t=0;;t++){try{await call("PUT",`${path}/photos/${x.k}`,fill.key,x.blob);break;}catch(e){if(t>=2)throw e;await new Promise(r=>setTimeout(r,800*(t+1)));}}say(`Sending, ${++done} of ${n}…`);}};
            await Promise.all([one(),one(),one()]);await call("POST",path,fill.key,{adult:true,item:p.item});}
          hold(null);const bar=document.getElementById("st-steps");if(bar)bar.hidden=true;
          el.innerHTML=`<div class="panel stack st-card"><h1 tabindex="-1">That's everything.</h1><p>${fill.demo?"This was a demo, so nothing was sent. In the open shop, ":""}${esc(T.by)} gets an email that it's in${fill.demo?"":", and we start on the pages"}. ${U?`Now go back to ${esc(kid())}.`:`All that's left is not telling ${esc(kid())}.`}</p></div>`;el.querySelector("h1").focus({preventScroll:true});scrollTo(0,0);}
        catch(e){say(e.message||"Something went wrong. Please try again.",true);b.disabled=false;}};}};
  return T;}
window.HHGift={at,ask,esc,line};

/* ---------- gift.html: the first thing the parents see ---------- */
const app=document.getElementById("gift-app");if(!app)return;
const show=h=>{app.innerHTML=h;const t=app.querySelector("h1");t.tabIndex=-1;t.focus({preventScroll:true});},hash=location.hash.slice(1);
const known=id=>(window.HHGifts||[]).find(x=>x.id===id&&window.HHGather&&HHGather[id]);
(async()=>{let d;
  try{
    if(/^demo=/.test(hash)){let j={};try{j=JSON.parse(decodeURIComponent(hash.slice(5)));}catch(e){}d={demo:true,open:true,book:j.book,from:line(j.by,50)||"Aunt Rosa",answers:{Kid:line(j.kid,60),GiverSkin:line(j.skin,20)},words:line(j.line,120)?{ded:line(j.line,120)}:{}};}
    else{const m=/^(CB-[A-Z0-9]{8})\.(\d)\.([0-9a-f]{32})$/.exec(hash);if(!m||!SHOP)throw new Error("Part of the link is missing. Ask for it again, and open it from the message.");d=await call("GET",`/${m[1]}/${m[2]}`,m[3]);d.id=m[1];d.n=m[2];d.key=m[3];}
    if(!known(d.book))throw new Error("We don't make this book any more. Write to us and we'll sort it out.");
  }catch(e){show(`<h1>This page won't open</h1><p>${esc(e.message)}</p>`);return;}
  const by=esc(d.from),g=known(d.book),U=!!g.unborn,kid=(d.answers&&d.answers.Kid)||d.kid||(U?"your baby":"your child");
  if(!d.open){show(d.done?`<span class="eyebrow">A gift from ${by}</span><h1>${U?"The name and the photo are in.":"The photo is in."}</h1><p class="tl-lead">Nothing else to do. If something has to change, tell ${by}, who sees every page before it prints.</p>`:`<h1>This gift is closed</h1><p class="tl-lead">Ask ${by} about it.</p>`);return;}
  show(`${d.demo?`<p class="tl-demo"><b>This is a demo.</b> It's what the parents see when somebody gives ${U?"them this book":"their child a book"}. Nothing you add leaves this device.</p>`:""}
   <div class="gl-two"><div class="stack"><span class="eyebrow">A gift from ${by}</span><h1>A book is coming for ${esc(kid)}.</h1>
    <p class="tl-lead">${U?`${by} is giving you a hardcover about the first everything, and it's paid for. Two things are missing: a name and a face.`:`${by} is giving ${esc(kid)} a hardcover with ${esc(kid)} in it, and it's paid for. The only thing missing is a photo.`}</p>
    <ol class="gl-steps">${U?`<li><b>Wait for the baby.</b> Keep this link. It still works in a few months.</li><li><b>Add one photo of the face,</b> from the front. Asleep is fine.</li><li><b>Type the name</b> and who was there.</li><li><b>Send it in.</b> ${by} looks through the finished pages before it prints.</li></ol>`:`<li><b>Add one clear photo</b> of ${esc(kid)}'s face. You can take it now.</li><li><b>Check the names</b> and a few details only you know.</li><li><b>Send it in.</b> ${by} looks through the finished pages before it prints.</li></ol>`}
    <div><button type="button" class="btn lg" id="gl-start">${U?"The baby is here":"Add the photo"}</button></div>
    <p class="notice">It takes about three minutes. The photo is used to make this book, and for nothing else. ${U?"The last big picture is a smile. If you'd like the first real one in it, wait a few weeks. The book has a version without a smile, too.":`If it's a surprise, don't open this next to ${esc(kid)}.`}</p></div>
    <img src="${esc(ROOT)}assets/img/${esc(g.id)}-sm.webp" width="640" height="480" alt="${esc(g.name)}, shown with our sample child"></div>`);
  app.querySelector("#gl-start").onclick=async e=>{e.target.disabled=true;hold({id:d.id,n:d.n,key:d.key,demo:!!d.demo,book:g.id,by:d.from});
    if(d.words&&Object.keys(d.words).length)await HHPhotos.bring(g.id,d.words,{}).catch(()=>{});
    location.href=`${ROOT}start.html?`+new URLSearchParams(Object.assign({gift:g.id},Object.fromEntries(Object.entries(Object.assign(U?{Giver:d.from}:{},d.answers)).filter(([k,v])=>v&&g.fields.some(f=>f.k===k))),{by:d.from,fill:"1"}));};
})();
})();
