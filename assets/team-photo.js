/* One photo of the whole team (Jian, Dec 30): every face in it is found on this device (HHHeads.team), the parent taps the name that goes with each, and each head lands on its player.
   Loaded by assets/team.js when somebody taps the button. Nothing is uploaded here. Every player gets a small piece of the photo with just their head in it, so a head can be moved, changed or taken out like any other photo.
   HHTeamPhoto.open({slots, names, need, size, max, coach, one, id, name(n, text), grow(n), pic: spot of the team photo page or null}) */
(function(){
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),SRC=document.currentScript.src;
const heads=()=>window.HHHeads?Promise.resolve():new Promise((ok,no)=>{const e=document.createElement("script");e.src=SRC.replace(/[^/]*$/,"")+"heads.js"+new URL(SRC).search;e.onload=ok;e.onerror=no;document.head.append(e);});
/* what was tapped so far, so a window closed by accident loses nothing */
let last=null;
function choose(done,none){const i=document.createElement("input");i.type="file";i.accept="image/jpeg,image/png,image/webp";i.className="ph-file";i.setAttribute("aria-hidden","true");document.body.append(i);i.onchange=()=>{const f=i.files[0];i.remove();if(f)done(f);};i.addEventListener("cancel",()=>{i.remove();if(none)none();});i.click();}
/* a square of the photo around one head, turned upright, for the window */
function thumb(im,f){const c=document.createElement("canvas"),n=c.width=c.height=192,x=c.getContext("2d"),z=2.3*f.s;x.fillStyle="#e9e4d6";x.fillRect(0,0,n,n);x.imageSmoothingQuality="high";x.translate(n/2,n/2);x.scale(n/z,n/z);x.rotate(-f.a);x.translate(-f.x-.12*f.s*Math.sin(f.a),-f.y+.12*f.s*Math.cos(f.a));
  const r=1.7*z,X=Math.max(0,f.x-r/2),Y=Math.max(0,f.y-r/2),w=Math.min(im.naturalWidth-X,r),h=Math.min(im.naturalHeight-Y,r);x.drawImage(im,X,Y,w,h,X,Y,w,h);return c.toDataURL("image/jpeg",.85);}
/* the head with some room around it as a photo of its own, and the crop in it that the cutter gets */
async function piece(im,f,name){const W=im.naturalWidth,H=im.naturalHeight,cx=f.x+.12*f.s*Math.sin(f.a),cy=f.y-.12*f.s*Math.cos(f.a),span=(z,m,n)=>{const s=Math.min(z,n);return [Math.round(Math.max(0,Math.min(n-s,m-s/2))),Math.round(s)];},[x,w]=span(3.8*f.s,cx,W),[y,h]=span(3.8*f.s,cy,H);
  const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(im,x,y,w,h,0,0,w,h);const b=await new Promise((ok,no)=>c.toBlob(v=>v?ok(v):no(new Error("piece")),"image/jpeg",.95));
  const s=Math.min(2.9*f.s,w,h),mid=(m,n)=>Math.max(0,Math.min(n-s,m-s/2));return {file:new File([b],name,{type:"image/jpeg"}),crop:{x:mid(cx-x,w)/w,y:mid(cy-y,h)/h,w:s/w,h:s/h,rot:0}};}
/* what HHPhotos says about a head, too small or blurry: level 2 = won't print well, 1 = a little soft. A clearer photo counts instead */
const level=(im,f,slot)=>{if(f.alt)return f.alt.level||0;if(f.lv===undefined){const W=im.naturalWidth,H=im.naturalHeight,s=Math.min(2.9*f.s,W,H),mid=(m,n)=>Math.max(0,Math.min(n-s,m-s/2)),v=HHPhotos.check(im,{x:mid(f.x,W)/W,y:mid(f.y,H)/H,w:s/W,h:s/H,rot:0},slot);f.lv=v.level;f.why=v.ppi<(slot.low||[130])[0]?"small":"blurry";}return f.lv;};
/* f.who: 1, 2, 3 = a player on the list, 0 = the coach the book is for, "Name" = a new player, "@Name" = another coach, null = left out. f.co = this is a coach (Jian, Dec 30: "we need a differentiator between players and coaches") */
const other=w=>typeof w==="string"&&w[0]==="@";

/* heads put in before anybody was named (quick, below) carry this file name, so they can be told apart from heads a parent has named, also after a reload */
const TRY=/^team-try-(\d+)/,tried=k=>{const p=HHPhotos.get(k),m=p&&TRY.exec(p.name||"");return m?+m[1]:0;},spare=n=>tried("f"+n)&&!HHPhotos.words("n"+n).trim();
/* the coach book's page (Jian, Jan 1, 2027: one team photo shows your own team in the sample, before a name is typed): every head goes on a player, in the order they stand. Who is who comes later. Returns {n, all, soft}, or null when the file picker was closed */
function quick(q,say){return new Promise((ok,no)=>choose(async file=>{try{
  say("Opening your photo…");let im;try{im=await HHPhotos.load(file);}catch(e){throw new Error("We couldn’t open that file. Try a JPEG or PNG photo.");}
  say("Looking for faces…");let all;try{await heads();all=await HHHeads.team(im,null,v=>say(`Looking for faces… ${Math.round(v*100)}%`));}catch(e){throw new Error("That didn’t work on this device. You can still add a photo for each player.");}
  if(!all.length)throw new Error("We couldn’t find a face in this one. Try a photo where everybody faces the camera.");
  const l=all.slice(0,q.max);HHPhotos.move(Array.from({length:q.max+1},(_,n)=>"f"+n).filter(tried).map(k=>[k,""]));q.size(l.length);q.start();last={id:q.id,file,faces:all,at:0,own:false};
  let n=0,soft=0;for(const f of l){say(`Cutting out heads… ${n+1} of ${l.length}`);const s=q.slots(n+1),p=await piece(im,f,`team-try-${n+1}.jpg`);await HHPhotos.lay(s,p.file,p.crop);const got=HHPhotos.get(s.k)||{};await HHHeads.get(got.url).catch(()=>{});if(got.level>1||HHTeam.flaw(s.k))soft++;n++;}
  ok({n,all:all.length,soft});}catch(e){no(e);}},()=>ok(null)));}

async function open(q){if(last&&last.id===q.id)return show(q);choose(f=>start(q,f));}
async function start(q,file){last={id:q.id,file,faces:null,at:0,own:false};show(q);}
function show(q){
  const st=last,d=document.createElement("dialog");
  /* what the page knows already from the quick way: the coach who was tapped, and players whose names were typed since */
  if(st.faces)Array.from({length:q.max+1},(_,n)=>n).forEach(n=>{const f=st.faces[tried("f"+n)-1];if(f&&f.who===undefined&&(n===0||!spare(n))){f.who=n;f.co=n===0;}});if(st.faces&&st.faces[st.at]&&st.faces[st.at].who!==undefined){const i=st.faces.findIndex(f=>f.who===undefined);if(i>=0)st.at=i;}d.className="ph-dlg tp-dlg";d.setAttribute("aria-label","Who is who in the team photo");
  d.innerHTML=`<form method="dialog" class="ph-in"><header><b>Who’s who?</b><button type="button" class="ph-x" data-a="close" aria-label="Close">×</button></header>
   <div class="tp-pic"><img alt="Your team photo"><div class="tp-marks"></div></div><p class="ph-help tp-help" aria-live="polite"></p>
   <div class="tp-who" hidden><img alt=""><div class="tp-ask"><b></b><div class="tp-role" role="group" aria-label="Player or coach"><button type="button" data-role="0">Player</button><button type="button" data-role="1">Coach</button></div><p class="ph-say" aria-live="polite"></p><button type="button" class="linkish tp-new" data-a="new"></button><div class="tp-names"></div><div class="tp-type"><input type="text" maxlength="24" autocomplete="off" aria-label="Another name" placeholder="Another name"><button type="button" class="btn ghost" data-a="type">Add</button></div></div></div>
   ${q.pic?`<label class="tp-own" hidden><input type="checkbox"><span>Put the whole photo on the team page, too</span></label>`:""}
   <footer><button type="button" class="btn ghost" data-a="other">Another photo</button><button type="button" class="btn" data-a="ok" disabled>Put them in</button></footer></form>`;
  document.body.append(d);d.tabIndex=-1;d.showModal();d.focus({preventScroll:true});
  const $=s=>d.querySelector(s),img=$(".tp-pic img"),marks=$(".tp-marks"),help=$(".tp-help"),who=$(".tp-who"),okb=$('[data-a="ok"]'),inp=$(".tp-type input"),own=$(".tp-own input");let im=null,busy=false;
  const here=()=>d.isConnected&&last===st,shut=()=>{if(d.open)d.close();d.remove();},names=()=>q.names().map((n,i)=>({n:i+1,name:n})),
    of=w=>w==null?"":w===0?q.coach:other(w)?w.slice(1):typeof w==="string"?w:q.names()[w-1]||"";
  const next=()=>{const l=st.faces,n=l.length;for(let k=1;k<=n;k++){const i=(st.at+k)%n;if(l[i].who===undefined){st.at=i;return;}}};
  const draw=()=>{const l=st.faces,W=im.naturalWidth,H=im.naturalHeight,named=l.filter(f=>f.who!=null).length,open=l.filter(f=>f.who===undefined).length;
    marks.innerHTML=l.map((f,i)=>`<button type="button" data-f="${i}" class="${i===st.at?"on":""}${f.co&&f.who!==null?" co":""}${f.who!==null&&level(im,f,q.slots(1))>1?" weak":""}${f.who===null?" no":f.who===undefined?"":" yes"}" style="left:${(f.x/W*100).toFixed(2)}%;top:${(f.y/H*100).toFixed(2)}%;width:${(f.s*1.5/W*100).toFixed(2)}%" aria-label="Head ${i+1}${f.who===null?", left out":f.who===undefined?"":", "+esc(of(f.who))}" aria-pressed="${i===st.at}">${f.who!=null?`<span>${esc(of(f.who))}</span>`:""}</button>`).join("");
    help.textContent=!l.length?"We couldn’t find a face in this one. Tap a face in the photo, or try another photo.":open?`${l.length} ${l.length===1?"head":"heads"} found. Say who each one is. Somebody missing? Tap their face in the photo.`:"That’s everybody. Tap a head to change its name.";
    if(open&&l.filter(x=>level(im,x,q.slots(1))>1&&x.why==="small").length>l.length/2)help.textContent=`${l.length} heads found, but they’re small. If this photo came through a chat, ask for the original: it’s sharper. You can still tap the names.`;
    const f=l[st.at];who.hidden=!f;if(f){if(!f.pic)f.pic=thumb(im,f);const i=who.querySelector("img");if(i.src!==f.pic)i.src=f.pic;who.querySelector("b").textContent=f.who===undefined?"Who’s this?":f.who===null?"Left out of the book":`This is ${of(f.who)}`;who.querySelectorAll("[data-role]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.role==="1")===!!f.co)));
      const lv=f.who===null?0:level(im,f,q.slots(1)),say=who.querySelector(".ph-say");say.dataset.level=lv>1?2:0;say.textContent=lv>1?f.alt?"This one isn’t clear enough either.":f.why==="small"?"Too small to print well.":"Too blurry to print well.":f.alt?"The clearer photo is in.":"";const nb=who.querySelector(".tp-new");nb.hidden=f.who===null;nb.textContent=f.alt?"Use another photo":"Not clear? Use a better photo";
      const taken=new Map(l.map((x,j)=>[x.who,j]).filter(x=>x[0]!=null&&x[1]!==st.at)),chip=(w,t)=>`<button type="button" data-w="${esc(w)}" aria-pressed="${f.who===w}">${esc(t)}</button>`;
      const mine=typeof f.who==="string"&&other(f.who)===!!f.co?chip(f.who,of(f.who)):"";inp.placeholder=f.co?"Assistant coach":"Another name";inp.setAttribute("aria-label",f.co?"Assistant coach’s name":"Another name");
      $(".tp-names").innerHTML=(f.co?(taken.has(0)?"":chip(0,q.coach))+q.coaches().filter(x=>x&&"@"+x!==f.who&&!taken.has("@"+x)).map(x=>chip("@"+x,x)).join(""):names().filter(x=>x.name&&!taken.has(x.n)).map(x=>chip(x.n,x.name)).join(""))+mine+`<button type="button" class="tp-skip" data-w="no" aria-pressed="${f.who===null}">Leave out</button>`;}
    okb.disabled=!named;okb.textContent=named?`Put ${named===1?"1 head":named+" heads"} in`:"Put them in";
    if(own){own.closest("label").hidden=!l.length;own.checked=st.own;}};
  const set=w=>{const l=st.faces,f=l[st.at];if(!f)return;const fresh=f.who===undefined;f.who=f.who===w?undefined:w;if(fresh)next();draw();if(matchMedia("(pointer:fine)").matches&&l[st.at].who===undefined)inp.focus({preventScroll:true});};
  const no=t=>{const s=who.querySelector(".ph-say");s.dataset.level=1;s.textContent=t;};
  const type=()=>{const t=inp.value.replace(/\s+/g," ").trim();if(!t)return;if(!st.faces[st.at].co&&/^coach\b/i.test(t)){st.faces[st.at].co=true;st.faces[st.at].who=undefined;}const same=x=>x.toLowerCase()===t.toLowerCase(),i=q.names().findIndex(same),f=st.faces[st.at];if(!f)return;
    if(f.co){if(st.faces.some(x=>x!==f&&(x.who===0&&same(q.coach)||other(x.who)&&same(x.who.slice(1)))))return no(`${t} already has a head.`);if(same(q.coach)){inp.value="";f.who=undefined;return set(0);}
      const known=new Set([...q.coaches().filter(Boolean),...st.faces.filter(x=>x!==f&&other(x.who)).map(x=>x.who.slice(1))].map(x=>x.toLowerCase()));if(!known.has(t.toLowerCase())&&known.size>=q.coaches().length)return no(`The book has room for ${q.coach} and ${q.coaches().length} assistant coaches.`);inp.value="";f.who=undefined;return set("@"+t);}
    if(st.faces.some(x=>x!==f&&(typeof x.who==="string"&&!other(x.who)&&same(x.who)||i>=0&&x.who===i+1))){who.querySelector(".ph-say").dataset.level=1;who.querySelector(".ph-say").textContent=`${t} already has a head. Two of them? Add a last initial.`;return;}
    const free=q.max-q.names().filter(Boolean).length-st.faces.filter(x=>x!==f&&typeof x.who==="string"&&!other(x.who)).length;if(i<0&&free<1){who.querySelector(".ph-say").dataset.level=1;who.querySelector(".ph-say").textContent=`The book holds ${q.max} players, and it’s full.`;return;}
    inp.value="";f.who=undefined;set(i>=0?i+1:t);};
  async function look(){img.src="";okb.disabled=true;who.hidden=true;marks.innerHTML="";help.textContent="Opening your photo…";
    try{im=await HHPhotos.load(st.file);}catch(e){if(here())help.textContent="We couldn’t open that file. Try a JPEG or PNG photo.";return;}
    if(!here())return;img.src=im.src;$(".tp-pic").style.aspectRatio=im.naturalWidth+"/"+im.naturalHeight;$(".tp-pic").style.setProperty("--r",im.naturalWidth/im.naturalHeight);
    if(!st.faces){st.own=!!q.pic&&!HHPhotos.get(q.pic.k)&&im.naturalWidth>=im.naturalHeight*1.15;d.classList.add("wait");help.textContent="Looking for faces…";
      try{await heads();const l=await HHHeads.team(im,null,v=>{if(here())help.textContent=`Looking for faces… ${Math.round(v*100)}%`;});if(!here())return;st.faces=l;st.at=0;}catch(e){if(here()){d.classList.remove("wait");help.textContent="That didn’t work on this device. You can still add a photo for each player.";}return;}d.classList.remove("wait");}
    draw();}
  /* a face we missed: look closely where the parent tapped. When there is still nothing to find, the spot itself counts, as big as the others */
  marks.addEventListener("click",async e=>{if(!st.faces||busy)return;const b=e.target.closest("[data-f]");if(b){st.at=+b.dataset.f;draw();return;}
    const r=marks.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*im.naturalWidth,y=(e.clientY-r.top)/r.height*im.naturalHeight,z=st.faces.map(f=>f.s).sort((p,q)=>p-q),s=z.length?z[z.length>>1]:.12*Math.min(im.naturalWidth,im.naturalHeight);
    busy=true;help.textContent="Looking there…";let f=null;try{f=(await HHHeads.team(im,{x,y,s}))[0];}catch(e){}busy=false;if(!here())return;
    if(f){const i=st.faces.findIndex(g=>Math.hypot(g.x-f.x,g.y-f.y)<.6*f.s);if(i>=0){st.at=i;return draw();}}else if(z.length)f={x,y,s,a:0};else{help.textContent="No face there that we can see. Try the middle of a face, or another photo.";return;}
    st.faces.push(f);st.at=st.faces.length-1;draw();});
  $(".tp-names").addEventListener("click",e=>{const b=e.target.closest("[data-w]");if(!b)return;const w=b.dataset.w;set(w==="no"?null:/^\d+$/.test(w)?+w:w);});
  $(".tp-role").addEventListener("click",e=>{const b=e.target.closest("[data-role]"),f=st.faces&&st.faces[st.at];if(!b||!f)return;const co=b.dataset.role==="1";if(co===!!f.co&&f.who!==null)return;f.co=co;f.who=undefined;draw();});
  /* one head that isn't clear: a photo of its own, fitted in the usual window */
  const better=()=>{const f=st.faces[st.at];HHPhotos.pick(q.slots(f.co?"f0":1),p=>{f.alt={file:p.file,crop:p.crop,level:p.level};f.pic=p.url;if(here())draw();});};
  inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();type();}});if(own)own.addEventListener("change",()=>{st.own=own.checked;});
  d.addEventListener("submit",e=>e.preventDefault());d.addEventListener("close",()=>d.remove());
  d.addEventListener("click",async e=>{const b=e.target.closest("[data-a]");if(!b||busy)return;const a=b.dataset.a;if(a==="close")shut();else if(a==="type")type();else if(a==="new")better();
    else if(a==="other")choose(f=>{shut();start(q,f);});
    else if(a==="ok"){busy=true;okb.disabled=true;help.textContent="Cutting out heads…";let bad=0,n=0;const soft=[];
      HHPhotos.move(Array.from({length:q.max},(_,i)=>i+1).filter(spare).map(i=>["f"+i,""]));
      for(const f of st.faces){if(f.who==null)continue;let w=f.who;if(other(w)){w=q.aide(w.slice(1));if(!w)continue;}else if(typeof w==="string"){const t=w;w=q.place(t);if(!w)continue;f.who=w;}
        try{n++;const p=f.alt||await piece(im,f,`team-photo-head-${n}.jpg`);help.textContent=`Cutting out heads… ${n} of ${st.faces.filter(x=>x.who!=null).length}`;await HHPhotos.lay(q.slots(w),p.file,p.crop);const got=HHPhotos.get(q.slots(w).k)||{};await HHHeads.get(got.url).catch(()=>{});if(got.level>1||HHTeam.flaw(q.slots(w).k))soft.push(of(f.who));}catch(x){bad++;}}
      if(st.own&&q.pic&&own&&own.checked)try{await HHPhotos.place(q.pic,st.file);}catch(x){}
      shut();q.done(n-bad,soft);}});
  look();}
window.HHTeamPhoto={open,quick,tried,started:id=>!!(last&&last.id===id&&last.faces)};
})();
