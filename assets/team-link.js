/* One link for the whole team (Jian, Dec 25): every family opens it, fills in its own kid's page, and it all lands in the same book.
   join.html#<team>.<key>       the families: pick a name, add a photo and words, see the page
   join.html#<team>.<n>.<key>   one family's own page again, on another phone
   team.html#<team>.<key>       the team parent: who is missing, the message to send, every page, and "put them in the book"
   The secrets sit after the #, which browsers don't send along. With the shop behind it (window.HHShop) the pages are kept by shop/src/teams.js; without it, by assets/team-demo.js in this browser only.
   On an order page it is loaded only when somebody taps "Make the link" (start). */
(function(){
const HERE=document.currentScript.src.replace(/[^/]*$/,""),ROOT=HERE.replace(/assets\/$/,""),SHOP=window.HHShop,esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load=f=>new Promise((y,n)=>{const s=document.createElement("script");s.src=HERE+f;s.onload=y;s.onerror=()=>n(new Error("The page didn't load all the way. Please try again."));document.head.append(s);});
async function call(m,path,key,body){
  if(!SHOP){if(!window.HHTeamDemo)await load("team-demo.js");return HHTeamDemo(m,path,key,body);}
  const blob=body instanceof Blob;let r;try{r=await fetch("/api/teams"+path,{method:m,headers:{...(key?{authorization:"Bearer "+key}:{}),...(body&&!blob?{"content-type":"application/json"}:{})},body:body===undefined?undefined:blob?body:JSON.stringify(body)});}catch(e){throw new Error("The connection dropped. Please try again.");}
  if(r.ok&&/^image\//.test(r.headers.get("content-type")||""))return r.blob();const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Something went wrong. Please try again.");return j;}
const mem=(k,f)=>{let m={};try{m=JSON.parse(localStorage.getItem(k)||"{}");}catch(e){}if(f){f(m);try{localStorage.setItem(k,JSON.stringify(m));}catch(e){}}return m;};
const day=d=>d?new Date(d+"T12:00").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}):"";
const list=l=>l.length<3?l.join(" and "):l.slice(0,-1).join(", ")+" and "+l[l.length-1];
/* ---- from the order page ---- */
async function start(g,o,names){const f=g.fields.map(x=>x.k).filter(k=>k!=="Size"),info=Object.fromEntries(f.map(k=>[k,String(o[k]||"")])),t=await call("POST","",null,{book:g.id,info,names});
  mem("hh-team",m=>{m[g.id]={id:t.id,owner:t.owner,map:Object.fromEntries(names.map((_,i)=>[i+1,i+1])),seen:{}};});location.href=`${ROOT}team.html#${t.id}.${t.owner}`;}
/* before paying: nobody's change may be missing from the order, and from here on families can't change anything */
async function close(id){const k=mem("hh-team")[id];if(!k||!k.pulled||!SHOP)return;const t=await call("GET",`/${k.id}/all`,k.owner).catch(()=>null);if(!t)return;
  const n=t.players.filter(p=>k.seen[p.n]!==p.updated).length+Object.keys(k.map).filter(x=>!t.players.some(p=>p.n===+x)).length;if(n)throw new Error(`${n===1?"One family has":n+" families have"} changed a page since you put them in the book. Open your team page and tap "Put them in the book" once more.`);
  if(!t.locked)await call("PUT","/"+k.id,k.owner,{locked:true});}
window.HHTeamLink={start,close};

const app=document.getElementById("team-app");if(!app)return;
const H=location.hash.slice(1).split("."),ID=H[0],G=id=>(window.HHGifts||[]).find(x=>x.id===id);
let T=null,g=null,K=null,U=null,o=null,busy=false;
const fill=(s,x)=>String(s||"").replace(/\{(\w+)\}/g,(m,k)=>k in x?x[k]:m);
const know=t=>{T=t;g=G(t.book);if(!g)throw new Error("We don't make this book any more.");K=HHTeam.kind(g);U=HHTeam.say(g);o=HHPrint.vars(g,Object.assign({},t.info,{Size:"12"}));};
const say=(t,bad)=>{const s=app.querySelector(".tl-say");if(s){s.textContent=t;s.classList.toggle("bad",!!bad);}};
/* one thing at a time, and every failure is said out loud */
const go=async(b,f)=>{if(busy)return;busy=true;if(b)b.disabled=true;try{await f();}catch(e){say(e.message||"Something went wrong. Please try again.",true);}busy=false;if(b)b.disabled=false;};
const show=h=>{app.innerHTML=(SHOP?"":`<p class="tl-demo"><b>This is a demo.</b> Everything you type stays in this browser, and the link opens only here. Other phones can use it once the shop is open.</p>`)+h;const t=app.querySelector("h1");if(t){t.tabIndex=-1;t.focus({preventScroll:true});}scrollTo(0,0);};
const oops=e=>show(`<h1>This page won't open</h1><p>${esc(e.message)}</p>`);
/* what a family is asked, in this order. The rest is the team parent's */
const ASKS={titles:["q","t"],story:["q"]},SAY={titles:{t:["An idea for a funny title","The team parent has the last word."]},story:{}};
const kid=()=>U.one==="player"?"player":U.one,asks=()=>{const b=(window.HHBooks[g.id]||{}).kind||"titles";const J=HHTeam.number(g,o);return [...(J?["j"]:[]),...(ASKS[b]||K.keys.map(f=>f[0]).filter(k=>k!=="n"))].map(k=>{const f=k==="j"?J:K.keys.find(x=>x[0]===k),s=(SAY[b]||{})[k];return {k,max:f[1],box:f[2],name:fill(s?s[0]:f[3],o),note:fill(s?s[1]:f[4],o)};});};
/* a page the way it prints */
function pageOf(p,url){const w=Object.assign({n1:p.name,h1:p.look},Object.fromEntries(Object.entries(p.words||{}).map(([k,v])=>[k+"1",v]))),own={url:k=>k==="f1"&&url||"",has:k=>w[k]||"",words:k=>esc(w[k]||""),tap:(k,h)=>h,photo:(k,h)=>h,def:()=>"",real:true,print:true},b=window.HHBooks[g.id],s=HHBook.shape(b,o,own);
  /* the way it prints: no "+ add this" lines */
  const was=window.HHPrintRun;window.HHPrintRun=true;try{return `<div class="hb-book hb-team tl-page"><div class="hb-spread one">${HHTeam.pageHtml(b.kind==="story"?{t:"says",from:1,to:1}:{t:"player",n:1,d:[]},o,{book:s,base:`${ROOT}assets/books/${g.id}/`,own},"l")}</div></div>`;}finally{window.HHPrintRun=was;}}
const urls={};const pic=async(p,key)=>{if(!p.photo)return "";const u=p.n+"."+p.photo;return urls[u]||(urls[u]=URL.createObjectURL(await call("GET",`/${ID}/players/${p.n}/photo`,key)));};

/* ================= the families ================= */
let E=null;
const mine=()=>(mem("hh-join")[ID]||{}).pages||{};
const openPage=async(n,key)=>{const p=await call("GET",`/${ID}/players/${n}`,key);know(Object.assign({},T,p,{players:T&&T.players}));E={n,key,name:p.name,words:p.words,look:p.look,photo:p.photo,url:await pic(p,key),locked:p.locked};form();};
async function families(){
  if(H.length===3){mem("hh-join",m=>{const t=m[ID]=m[ID]||{pages:{}};t.pages[H[1]]=H[2];});return openPage(+H[1],H[2]);}
  know(await call("GET","/"+ID,H[1]));const m=mine(),my=T.players.filter(p=>m[p.n]&&p.in),free=T.players.filter(p=>!p.in),inn=T.players.filter(p=>p.in&&!m[p.n]);
  show(`<span class="eyebrow">A surprise for ${esc(o.Coach)}</span><h1>Put your kid in the book</h1><p class="tl-lead">The ${esc(o.Team)} families are making ${esc(o.Coach)} a real hardcover, with a place for every ${kid()}. Yours takes about three minutes. Please don't tell ${esc(o.Coach)}.</p>${T.due&&!T.locked?`<p class="tl-due">Please add yours by <b>${esc(day(T.due))}</b>.</p>`:""}
   ${my.length?`<div class="tl-box"><h2>Already in from you</h2><div class="tl-names">${my.map(p=>`<button type="button" class="btn ghost" data-open="${p.n}">Change ${esc(p.name)}'s page</button>`).join("")}</div></div>`:""}
   ${T.locked?`<div class="tl-box"><h2>The book is closed</h2><p>It's on its way to the printer. If something has to change, ask the team parent.</p></div>`:`<div class="tl-box"><h2>Who's your ${kid()}?</h2>${free.length?`<div class="tl-names">${free.map(p=>`<button type="button" class="btn ghost" data-pick="${p.n}">${esc(p.name)}</button>`).join("")}</div>`:""}
    ${T.players.length<T.max?`<form class="tl-add" data-new><label class="fld"><span>${free.length?"Not on the list? Type the first name":"First name"}</span><input type="text" maxlength="24" autocomplete="off" required></label><button class="btn">Next</button></form>`:free.length?"":`<p>Every page is taken. Ask the team parent to make room.</p>`}</div>`}
   <p class="tl-say" role="status" aria-live="polite"></p>${inn.length?`<p class="notice">Already in: ${esc(list(inn.map(p=>p.name)))}.</p>`:""}`);}
/* only where the cartoon head is on the kid's own page */
const looks=()=>K.toon&&(K.aim||!K.photo)&&HHPlayers.has(o.Sport);
function form(){const a=asks(),has=K.photo;
  show(`<span class="eyebrow">For ${esc(o.Coach)}, from ${esc(o.Team)}</span><h1>${E.name?esc(E.name)+"'s page":"Your kid's page"}</h1>
   ${E.locked?`<p class="tl-due">The book is closed. You can still take this page out. For a change, ask the team parent.</p>`:""}
   <div class="tl-two"><form class="tl-form" data-save><fieldset${E.locked?" disabled":""}>
    <label class="fld"><span>First name</span><input type="text" name="name" maxlength="24" autocomplete="off" required value="${esc(E.name)}"></label>
    ${has?`<div class="tl-photo"><b>${K.aim?"A photo of their face":"A photo"}</b><small>${K.aim?"Looking at the camera, with the whole head in it, cap and all, and no hands on the face. The real head goes on the player.":"You can move it and zoom in."}${looks()?" No photo? Pick a cartoon head below.":" It works without one, too."}</small><div class="tl-row"><button type="button" class="btn${E.url?" ghost":""}" data-photo>${E.url?"Change the photo":"Add a photo"}</button>${E.url?`<button type="button" class="btn ghost" data-nophoto>Take it out</button>`:""}</div></div>`:""}
    ${looks()?`<div data-look${E.url&&K.aim?" hidden":""}></div><div class="fld tm-skl" data-skin-own></div>`:""}
    ${a.map(f=>`<label class="fld"><span>${esc(f.name)}</span><small>${esc(f.note)}</small>${f.box==="i"?`<input type="text"${f.k==="j"?' data-digits inputmode="numeric"':""} name="${f.k}" maxlength="${f.max}" autocomplete="off" value="${esc(E.words[f.k]||"")}">`:`<textarea name="${f.k}" rows="3" maxlength="${f.max}">${esc(E.words[f.k]||"")}</textarea>`}</label>${f.k==="t"?HHTeam.titleHelp(g,E.n||1,o,[]):f.k==="q"?HHTeam.sayHelp(g,E.n||1,o,[],E.n?(E.n-1)*5:5*Math.floor(Math.random()*24)):""}`).join("")}
    ${E.key?"":`<label class="st-ok"><input type="checkbox" name="ok"> <span>I'm this child's parent or guardian. ${esc(o.Team)} and Chimney Books can use this photo and these words to make the book, and for nothing else.</span></label>`}
    <button class="btn tl-go">${E.key?"Save the changes":"Put it in the book"}</button></fieldset><p class="tl-say" role="status" aria-live="polite"></p>
    ${E.key?`<button type="button" class="linkish" data-out>Take ${esc(E.name)} out of the book</button>`:""}${H.length===2?`<button type="button" class="linkish" data-home>Back to the names</button>`:""}</form>
    <figure class="tl-see"><figcaption>How it looks in the book</figcaption><div data-see></div></figure></div>`);look();see();}
const look=()=>{const b=app.querySelector("[data-look]");if(b)b.innerHTML=HHPlayers.picker(1,HHPlayers.look(E.look),E.words.s);const s=app.querySelector("[data-skin-own]");if(s)s.innerHTML=skinBox(E.words.s);};
const skinBox=v=>`<span>Skin color (optional)</span><small>For the drawn arms, legs and neck.</small>${HHPlayers.tones("s",v)}`;
let drawn="";const see=()=>{const b=app.querySelector("[data-see]");if(!b)return;const h=pageOf(E,E.url);if(b._h===h)return;b._h=h;b.innerHTML=h;HHBook.fit(b);};
async function store(f){
  if(!f.elements.name.value.trim()){say("Please type the first name.",true);f.elements.name.focus();return;}
  if(!E.key&&!f.elements.ok.checked){say("Please tick the box first.",true);f.elements.ok.focus();return;}
  say("Putting it in the book…");const b={name:E.name.trim(),words:E.words,look:looks()&&E.look||""};
  if(E.key)await call("PUT",`/${ID}/players/${E.n}`,E.key,b);
  else{const r=await call("POST",`/${ID}/players`,H[1],Object.assign({adult:true},E.n?{n:E.n}:{},b));E.n=r.n;E.key=r.key;mem("hh-join",m=>{const t=m[ID]=m[ID]||{pages:{}};t.pages[r.n]=r.key;});}
  if(E.blob){say("Sending the photo…");await call("PUT",`/${ID}/players/${E.n}/photo`,E.key,E.blob);E.blob=null;E.photo=1;}else if(E.gone&&E.photo){await call("DELETE",`/${ID}/players/${E.n}/photo`,E.key);E.gone=false;E.photo=0;}
  const link=`${ROOT}join.html#${ID}.${E.n}.${E.key}`;
  show(`<span class="eyebrow">Thank you</span><h1>${esc(E.name.trim())} is in the book</h1><p class="tl-lead">That's all. The team parent sees your page and puts the book together. Remember, it's a surprise.</p><div class="tl-done">${pageOf(E,E.url)}</div>
   <div class="tl-row"><button type="button" class="btn ghost" data-open="${E.n}">Change something</button>${H.length===2&&!T.locked?`<button type="button" class="btn ghost" data-home>Add another kid</button>`:""}<button type="button" class="btn ghost" data-copy="${esc(link)}">Copy my private link</button></div><p class="tl-say" role="status" aria-live="polite"></p>
   <p class="notice">This phone remembers your page. With the private link you can open it on another one. Photos are deleted 60 days after the team stops working on the book.</p>`);HHBook.fit(app);}

/* ================= the team parent ================= */
const WHAT={titles:"add a photo of their face and what they want to tell {Coach}",rules:"write down one rule they learned from {Coach}",home:"tell one small thing that happens at home because of {Coach}",story:"add what they want to tell {Coach}",here:"finish one sentence about the year",tell:"add what they'd raise a hand to tell {Coach}",again:"add one thing they worked on again and again"};
const joinUrl=()=>`${ROOT}join.html#${ID}.${T.join}`,key=()=>H[1];
const letter=()=>`Hi ${o.Team} families! We're making ${o.Coach} a real book to say thank you, and every ${kid()} gets a place in it. Please don't tell ${o.Coach}. Tap the link, pick your kid's name, and ${fill(WHAT[(window.HHBooks[g.id]||{}).kind||"titles"],o)}. It takes about three minutes.${T.due?` Please do it by ${day(T.due)}.`:""}\n${joinUrl()}`;
const nudge=l=>`We're almost there with ${o.Coach}'s book! Still missing: ${list(l.map(p=>p.name))}. It takes about three minutes${T.due?`, and we need it by ${day(T.due)}`:""}.\n${joinUrl()}`;
const send=(t,l,c)=>`<div class="tl-row">${navigator.share?`<button type="button" class="btn" data-share="${esc(t)}">${l}</button>`:""}<button type="button" class="btn${navigator.share?" ghost":""}" data-copy="${esc(t)}">${c||"Copy the message"}</button></div>`;
let openN=0;
function parent(){const P=T.players,inn=P.filter(p=>p.in),out=P.filter(p=>!p.in),k=mem("hh-team")[g.id],seen=k&&k.id===ID&&k.pulled?P.filter(p=>k.seen[p.n]!==p.updated).length+Object.keys(k.map).filter(n=>!P.some(p=>p.n===+n)).length:-1;
  show(`<span class="eyebrow">Only for you, the team parent</span><h1>${esc(o.Coach)}'s book: ${inn.length} of ${P.length} ${P.length===1?U.one:U.many} in</h1>
   <div class="tl-bar" role="img" aria-label="${inn.length} of ${P.length}"><i style="width:${P.length?Math.round(inn.length/P.length*100):0}%"></i></div>
   <p class="tl-say" role="status" aria-live="polite"></p>
   <div class="tl-two even"><section class="tl-box"><h2>1. Send this to the ${U.all} chat</h2>${T.locked?`<p>The book is closed, so families can't add or change anything.</p>`:`<p class="ask-msg">${esc(letter()).split("\n").join("<br>")}</p>${send(letter(),"Send it")}<p class="tl-row"><a href="${esc(joinUrl())}" target="_blank" rel="noopener">See what the families see</a></p>`}
     <label class="fld"><span>Ask for it by (you can leave this empty)</span><input type="date" data-due value="${esc(T.due)}"></label><p class="notice">The day is in the message and on the families' page. Nothing closes by itself.</p></section>
    <section class="tl-box"><h2>2. Who's still missing</h2>${!P.length?`<p>Nobody is on the list yet. Add the first names, so families only have to tap theirs.</p>`:out.length?`<p>${esc(list(out.map(p=>p.name)))}.</p>${T.locked?"":send(nudge(out),"Send a reminder","Copy a reminder")}`:`<p>Everybody is in.</p>`}
     ${P.length<T.max?`<form class="tl-add" data-names><label class="fld"><span>Add first names, one on each line</span><textarea rows="${P.length?2:5}"></textarea></label><button class="btn ghost">Add them</button></form>`:""}</section></div>
   <section class="tl-box"><h2>3. Check every page</h2><ul class="tl-list">${P.map(p=>`<li data-n="${p.n}"><div class="tl-head">${p.in?"✓":"○"} <b>${esc(p.name)}</b><span>${p.in?p.photo?"":looks()&&!HHPlayers.look(p.look)?"no face yet":K.photo?"no photo":"":"not in yet"}</span><button type="button" class="linkish" data-edit="${p.n}" aria-expanded="${openN===p.n}">${openN===p.n?"Close":p.in?"Look or change":"Fill it in"}</button></div>${openN===p.n?`<div data-card></div>`:""}</li>`).join("")}</ul></section>
   <section class="tl-box"><h2>4. Put them in the book</h2><p>${inn.length<P.length?`You can look at the book now and do this again when more families are in. `:""}The names, photos and words go into your order. Changes you made there yourself stay, unless that family changed its page.</p>${seen>0?`<p class="tl-due">${seen} ${seen===1?"page has":"pages have"} changed since you last did this.</p>`:""}<div class="tl-row"><button type="button" class="btn" data-pull${P.length?"":" disabled"}>Put ${inn.length===P.length?"everybody":"what's here"} in the book</button><button type="button" class="btn ghost" data-lock>${T.locked?"Open it again for the families":"Close it for the families"}</button></div></section>
   <details class="tl-more"><summary>The link got into the wrong hands, or you want to stop</summary><p>A new link ends the old one. Pages that are already in stay, and those families can still open theirs.</p><button type="button" class="btn ghost" data-newlink>Make a new link</button><p>Delete everything the families sent, right now. What you already put in your book stays on your device.</p><button type="button" class="btn ghost" data-wipe>Delete all of it</button></details>
   <p class="notice">Keep this page's address for yourself: whoever has it can see and change every page. If nothing changes for 60 days, we delete the photos and the words.</p>`);if(openN)card();}
/* what the team parent can fill in for a family, next to the first name */
const fields=()=>[HHTeam.number(g,o),...K.keys.filter(f=>f[0]!=="n")].filter(Boolean);
async function card(){const p=T.players.find(x=>x.n===openN),b=app.querySelector(`[data-n="${openN}"] [data-card]`);if(!p||!b)return;const u=await pic(p,key()).catch(()=>"");if(!b.isConnected)return;
  b.innerHTML=`<div class="tl-two">${`<form class="tl-form" data-fix><label class="fld"><span>First name</span><input type="text" name="name" maxlength="24" required value="${esc(p.name)}"></label>${fields().map(f=>`<label class="fld"><span>${esc(fill(f[3],o))}</span>${f[2]==="i"?`<input type="text"${f[0]==="j"?' data-digits inputmode="numeric"':""} name="${f[0]}" maxlength="${f[1]}" value="${esc(p.words[f[0]]||"")}">`:`<textarea name="${f[0]}" rows="2" maxlength="${f[1]}">${esc(p.words[f[0]]||"")}</textarea>`}</label>${f[0]==="t"?HHTeam.titleHelp(g,p.n,o,T.players.filter(x=>x!==p).map(x=>(x.words||{}).t||"")):f[0]==="q"?HHTeam.sayHelp(g,p.n,o,T.players.filter(x=>x!==p).map(x=>(x.words||{}).q||"")):""}`).join("")}${looks()?`<div class="fld tm-skl" data-skin-own><input type="hidden" name="s" value="${esc(p.words.s||"")}">${skinBox(p.words.s)}</div>`:""}<div class="tl-row"><button class="btn">Save</button>${p.key?`<button type="button" class="btn ghost" data-copy="${esc(`${ROOT}join.html#${ID}.${p.n}.${p.key}`)}">Copy this family's own link</button>`:""}</div><button type="button" class="linkish" data-drop="${p.n}">${p.in?"Empty this page":"Take the name off the list"}</button></form>`}<figure class="tl-see">${pageOf(Object.assign({},p,{look:HHPlayers.look(p.look,p.n)}),u)}</figure></div>`;HHBook.fit(b);}
/* into the order on this device. Everybody moves up to the next free place; what the team parent wrote in the book stays unless the family changed its page since */
async function pull(){const k=mem("hh-team")[g.id],was=k&&k.id===ID?k:{map:{},seen:{}},old=await HHPhotos.peek(g.id),words={},pics={},ks=[...K.keys.map(f=>f[0]),"h",...(K.toon?["j","s"]:[])],most=T.max;
  for(let i=1;i<=30;i++){ks.forEach(x=>words[x+i]="");pics["f"+i]=null;}
  let i=0;for(const p of T.players){i++;const at=was.map[p.n],kept=at&&was.seen[p.n]===p.updated,had=x=>at&&old.words[x+at]||"";
    ks.forEach(x=>{const now=x==="n"?p.name:x==="h"?p.look:p.words[x];words[x+i]=kept?had(x)||now||"":now||had(x);});
    if(kept&&old.pics["f"+at])pics["f"+i]=old.pics["f"+at];else if(p.photo){say(`Getting the photos, ${i} of ${T.players.length}…`);const b=await call("GET",`/${ID}/players/${p.n}/photo`,key());pics["f"+i]={file:b,name:`${p.name}.jpg`,crop:{x:0,y:0,w:1,h:1,rot:0}};}else if(at&&old.pics["f"+at]&&!was.seen[p.n])pics["f"+i]=old.pics["f"+at];}
  if(!await HHPhotos.bring(g.id,words,pics))throw new Error("This browser didn't keep the photos. Close a few tabs, or try it outside a private window.");
  mem("hh-team",m=>{m[g.id]={id:ID,owner:key(),pulled:Date.now(),map:Object.fromEntries(T.players.map((p,j)=>[p.n,j+1])),seen:Object.fromEntries(T.players.map(p=>[p.n,p.updated]))};});
  const q=new URLSearchParams(T.info);q.set("gift",g.id);q.set("Size",Math.max(5,Math.min(most,T.players.length)));location.href=`start.html?${q}`;}

/* ================= taps ================= */
const again=async()=>{know(await call("GET",`/${ID}/all`,key()));parent();};
app.addEventListener("input",e=>{const f=e.target.closest("[data-save]"),n=e.target.name;if(!f||!n||n==="ok")return;if(n==="name")E.name=e.target.value;else E.words[n]=e.target.value;see();});
app.addEventListener("change",e=>{if(e.target.matches("[data-due]"))go(null,async()=>{know(await call("PUT","/"+ID,key(),{due:e.target.value}));parent();say("Saved. The day is in the message now.");});});
app.addEventListener("submit",e=>{e.preventDefault();const f=e.target,b=f.querySelector("button:not([type=button])");
  if(f.matches("[data-new]")){const v=f.querySelector("input").value.trim(),p=v&&T.players.find(x=>x.name.toLowerCase()===v.toLowerCase());if(!v)return;if(p&&p.in){say(`${p.name} is already in the book. If there are two, add the first letter of the last name.`,true);return;}E={n:p?p.n:0,key:"",name:p?p.name:v,words:{},look:"",url:""};form();}
  else if(f.matches("[data-save]"))go(b,()=>store(f));
  else if(f.matches("[data-names]"))go(b,async()=>{const l=[...new Set(f.querySelector("textarea").value.split(/[\n,;]+/).map(x=>x.replace(/^[\s\d.#)-]+/,"").trim().slice(0,24)).filter(Boolean))];if(!l.length){say("Type the names first, one on each line.",true);return;}try{know(await call("PUT","/"+ID,key(),{names:l}));parent();}catch(x){await again();throw x;}});
  else if(f.matches("[data-fix]"))go(b,async()=>{const p=T.players.find(x=>x.n===openN),w=Object.fromEntries([...fields().map(x=>x[0]),...(f.elements.s?["s"]:[])].map(x=>[x,f.elements[x].value.trim()]).filter(x=>x[1])),any=p.in||Object.keys(w).length;await call("PUT",`/${ID}/players/${openN}`,key(),Object.assign({name:f.elements.name.value},any?{words:w}:{}));openN=0;await again();say("Saved.");});});
/* a second tap means yes: no browser pop-ups */
const sure=(b,t)=>{if(b.dataset.sure)return true;b.dataset.sure="1";b.textContent=t;return false;};
app.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled)return;const d=b.dataset;
  if(d.head){E.look=HHPlayers.look(E.look)===d.head?"":d.head+"c";look();see();app.querySelector("[data-look] details").open=true;app.querySelector(`[data-head="${d.head}"]`).focus();return;}
  if(d.skin){const f=b.closest("[data-fix]");if(f){f.elements.s.value=d.skin;b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));return;}E.words.s=d.skin;look();see();app.querySelector(`[data-skin-own] [data-skin="${d.skin}"]`).focus({preventScroll:true});return;}
  if(d.pick){const p=T.players.find(x=>x.n===+d.pick);E={n:p.n,key:"",name:p.name,words:{},look:"",url:""};form();}
  else if(d.open)go(b,()=>openPage(+d.open,mine()[d.open]));
  else if("home" in d)go(b,families);
  else if("photo" in d)HHPhotos.pick(Object.assign({k:"f1"},K.photo,{plain:true}),p=>{const c=p.crop;HHPhotos.load(p.file).then(im=>new Promise(r=>HHPhotos.cropCanvas(im,c,2400).toBlob(r,"image/jpeg",.92))).then(x=>{E.blob=x;E.gone=false;E.url=URL.createObjectURL(x);form();});});
  else if("nophoto" in d){E.blob=null;E.url="";E.gone=true;form();}
  else if("out" in d){if(sure(b,`Tap again to take ${E.name} out, with the photo and the words`))go(b,async()=>{await call("DELETE",`/${ID}/players/${E.n}`,E.key);mem("hh-join",m=>{if(m[ID])delete m[ID].pages[E.n];});show(`<h1>${esc(E.name)}'s page is empty again</h1><p>The photo and the words are deleted.</p>${H.length===2?`<button type="button" class="btn" data-home>Back to the names</button>`:""}`);});}
  else if(d.copy)navigator.clipboard.writeText(d.copy).then(()=>say("Copied."),()=>say("Your browser didn't let us copy. Press and hold the text to copy it.",true));
  else if(d.share)navigator.share({text:d.share}).catch(()=>{});
  else if(d.edit){openN=openN===+d.edit?0:+d.edit;const y=scrollY;parent();scrollTo(0,y);const x=app.querySelector(`[data-edit="${d.edit}"]`);if(x)x.focus({preventScroll:true});}
  else if(d.drop){if(sure(b,"Tap again to delete it"))go(b,async()=>{await call("DELETE",`/${ID}/players/${d.drop}`,key());openN=0;await again();});}
  else if("lock" in d)go(b,async()=>{know(await call("PUT","/"+ID,key(),{locked:!T.locked}));parent();});
  else if("newlink" in d)go(b,async()=>{know(await call("POST",`/${ID}/link`,key()));parent();say("The old link has stopped working. Send the new message to the chat.");});
  else if("wipe" in d){if(sure(b,"Tap again to delete everything the families sent"))go(b,async()=>{await call("DELETE","/"+ID,key());mem("hh-team",m=>{if(m[g.id]&&m[g.id].id===ID)delete m[g.id];});show(`<h1>It's all deleted</h1><p>The link doesn't work any more, and the photos and words are gone.</p><a class="btn" href="index.html">Back to the books</a>`);});}
  else if("pull" in d)go(b,async()=>{know(await call("GET",`/${ID}/all`,key()));await pull();});});
addEventListener("hashchange",()=>location.reload());
if(!ID||!H[1])oops(new Error("Part of the link is missing. Open it again from the message."));else (app.dataset.side==="parent"?again():families()).catch(oops);
})();
