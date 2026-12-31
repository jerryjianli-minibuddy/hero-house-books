/* One photo of the whole team (Jian, Dec 30): every face in it is found on this device (HHHeads.team), the parent taps the name that goes with each, and each head lands on its player.
   Loaded by assets/team.js when somebody taps the button. Nothing is uploaded here. Every player gets a small piece of the photo with just their head in it, so a head can be moved, changed or taken out like any other photo.
   HHTeamPhoto.open({slots, names, need, size, max, coach, one, id, name(n, text), grow(n), pic: spot of the team photo page or null}) */
(function(){
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),SRC=document.currentScript.src;
const heads=()=>window.HHHeads?Promise.resolve():new Promise((ok,no)=>{const e=document.createElement("script");e.src=SRC.replace(/[^/]*$/,"")+"heads.js"+new URL(SRC).search;e.onload=ok;e.onerror=no;document.head.append(e);});
/* what was tapped so far, so a window closed by accident loses nothing */
let last=null;
function choose(done){const i=document.createElement("input");i.type="file";i.accept="image/jpeg,image/png,image/webp";i.className="ph-file";i.setAttribute("aria-hidden","true");document.body.append(i);i.onchange=()=>{const f=i.files[0];i.remove();if(f)done(f);};i.addEventListener("cancel",()=>i.remove());i.click();}
/* a square of the photo around one head, turned upright, for the window */
function thumb(im,f){const c=document.createElement("canvas"),n=c.width=c.height=192,x=c.getContext("2d"),z=2.3*f.s;x.fillStyle="#e9e4d6";x.fillRect(0,0,n,n);x.imageSmoothingQuality="high";x.translate(n/2,n/2);x.scale(n/z,n/z);x.rotate(-f.a);x.translate(-f.x-.12*f.s*Math.sin(f.a),-f.y+.12*f.s*Math.cos(f.a));
  const r=1.7*z,X=Math.max(0,f.x-r/2),Y=Math.max(0,f.y-r/2),w=Math.min(im.naturalWidth-X,r),h=Math.min(im.naturalHeight-Y,r);x.drawImage(im,X,Y,w,h,X,Y,w,h);return c.toDataURL("image/jpeg",.85);}
/* the head with some room around it as a photo of its own, and the crop in it that the cutter gets */
async function piece(im,f,name){const W=im.naturalWidth,H=im.naturalHeight,cx=f.x+.12*f.s*Math.sin(f.a),cy=f.y-.12*f.s*Math.cos(f.a),span=(z,m,n)=>{const s=Math.min(z,n);return [Math.round(Math.max(0,Math.min(n-s,m-s/2))),Math.round(s)];},[x,w]=span(3.8*f.s,cx,W),[y,h]=span(3.8*f.s,cy,H);
  const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(im,x,y,w,h,0,0,w,h);const b=await new Promise((ok,no)=>c.toBlob(v=>v?ok(v):no(new Error("piece")),"image/jpeg",.95));
  const s=Math.min(2.9*f.s,w,h),mid=(m,n)=>Math.max(0,Math.min(n-s,m-s/2));return {file:new File([b],name,{type:"image/jpeg"}),crop:{x:mid(cx-x,w)/w,y:mid(cy-y,h)/h,w:s/w,h:s/h,rot:0}};}
/* printed points per inch of a head: the same sum HHPhotos.check makes. 2 = won't print well, 1 = a little soft */
const level=(f,slot)=>{const p=2.9*f.s/slot.inch,l=slot.low||[130,200];return p<l[0]?2:p<l[1]?1:0;};

async function open(q){if(last&&last.id===q.id)return show(q);choose(f=>start(q,f));}
async function start(q,file){last={id:q.id,file,faces:null,at:0,own:false};show(q);}
function show(q){
  const st=last,d=document.createElement("dialog");d.className="ph-dlg tp-dlg";d.setAttribute("aria-label","Who is who in the team photo");
  d.innerHTML=`<form method="dialog" class="ph-in"><header><b>Who’s who?</b><button type="button" class="ph-x" data-a="close" aria-label="Close">×</button></header>
   <div class="tp-pic"><img alt="Your team photo"><div class="tp-marks"></div></div><p class="ph-help tp-help" aria-live="polite"></p>
   <div class="tp-who" hidden><img alt=""><div class="tp-ask"><b></b><p class="ph-say" aria-live="polite"></p><div class="tp-names"></div><div class="tp-type"><input type="text" maxlength="24" autocomplete="off" aria-label="Another name" placeholder="Another name"><button type="button" class="btn ghost" data-a="type">Add</button></div></div></div>
   ${q.pic?`<label class="tp-own" hidden><input type="checkbox"><span>Put the whole photo on the team page, too</span></label>`:""}
   <footer><button type="button" class="btn ghost" data-a="other">Another photo</button><button type="button" class="btn" data-a="ok" disabled>Put them in the book</button></footer></form>`;
  document.body.append(d);d.tabIndex=-1;d.showModal();d.focus({preventScroll:true});
  const $=s=>d.querySelector(s),img=$(".tp-pic img"),marks=$(".tp-marks"),help=$(".tp-help"),who=$(".tp-who"),okb=$('[data-a="ok"]'),inp=$(".tp-type input"),own=$(".tp-own input");let im=null,busy=false;
  const here=()=>d.isConnected&&last===st,shut=()=>{if(d.open)d.close();d.remove();},names=()=>q.names().map((n,i)=>({n:i+1,name:n})),
    of=w=>w==null?"":w===0?q.coach:typeof w==="string"?w:q.names()[w-1]||"";
  const next=()=>{const l=st.faces,n=l.length;for(let k=1;k<=n;k++){const i=(st.at+k)%n;if(l[i].who===undefined){st.at=i;return;}}};
  const draw=()=>{const l=st.faces,W=im.naturalWidth,H=im.naturalHeight,named=l.filter(f=>f.who!=null).length,open=l.filter(f=>f.who===undefined).length;
    marks.innerHTML=l.map((f,i)=>`<button type="button" data-f="${i}" class="${i===st.at?"on":""}${f.who===null?" no":f.who===undefined?"":" yes"}" style="left:${(f.x/W*100).toFixed(2)}%;top:${(f.y/H*100).toFixed(2)}%;width:${(f.s*1.5/W*100).toFixed(2)}%" aria-label="Head ${i+1}${f.who===null?", left out":f.who===undefined?"":", "+esc(of(f.who))}" aria-pressed="${i===st.at}">${f.who!=null?`<span>${esc(of(f.who))}</span>`:""}</button>`).join("");
    help.textContent=!l.length?"We couldn’t find a face in this one. Tap a face in the photo, or try another photo.":open?`${l.length} ${l.length===1?"head":"heads"} found. Tap the right name for each. Somebody missing? Tap their face in the photo.`:"That’s everybody. Tap a head to change its name.";
    if(open&&l.filter(x=>level(x,q.slots(1))>1).length>l.length/2)help.textContent=`${l.length} heads found, but they’re small. If this photo came through a chat, ask for the original: it’s sharper. You can still tap the names.`;
    const f=l[st.at];who.hidden=!f;if(f){if(!f.pic)f.pic=thumb(im,f);const i=who.querySelector("img");if(i.src!==f.pic)i.src=f.pic;who.querySelector("b").textContent=f.who===undefined?"Who’s this?":f.who===null?"Left out of the book":`This is ${of(f.who)}`;
      const lv=f.who===null?0:level(f,q.slots(1)),say=who.querySelector(".ph-say");say.dataset.level=lv;say.textContent=lv>1?"Too small to print well.":"";
      const taken=new Map(l.map((x,j)=>[x.who,j]).filter(x=>x[0]!=null&&x[1]!==st.at)),chip=(w,t)=>`<button type="button" data-w="${esc(w)}" aria-pressed="${f.who===w}">${esc(t)}</button>`;
      $(".tp-names").innerHTML=names().filter(x=>x.name&&!taken.has(x.n)).map(x=>chip(x.n,x.name)).join("")+l.map((x,j)=>typeof x.who==="string"&&j===st.at?chip(x.who,x.who):"").join("")+(taken.has(0)?"":chip(0,q.coach))+`<button type="button" class="tp-skip" data-w="no" aria-pressed="${f.who===null}">Leave out</button>`;}
    okb.disabled=!named;okb.textContent=named?`Put ${named===1?"1 head":named+" heads"} in the book`:"Put them in the book";
    if(own){own.closest("label").hidden=!l.length;own.checked=st.own;}};
  const set=w=>{const l=st.faces,f=l[st.at];if(!f)return;const fresh=f.who===undefined;f.who=f.who===w?undefined:w;if(fresh)next();draw();if(matchMedia("(pointer:fine)").matches&&l[st.at].who===undefined)inp.focus({preventScroll:true});};
  const type=()=>{const t=inp.value.replace(/\s+/g," ").trim();if(!t)return;const same=x=>x.toLowerCase()===t.toLowerCase(),i=q.names().findIndex(same),f=st.faces[st.at];if(!f)return;
    if(st.faces.some(x=>x!==f&&(typeof x.who==="string"&&same(x.who)||i>=0&&x.who===i+1))){who.querySelector(".ph-say").dataset.level=1;who.querySelector(".ph-say").textContent=`${t} already has a head. Two of them? Add a last initial.`;return;}
    const free=q.max-q.names().filter(Boolean).length-st.faces.filter(x=>x!==f&&typeof x.who==="string").length;if(i<0&&free<1){who.querySelector(".ph-say").dataset.level=1;who.querySelector(".ph-say").textContent=`The book holds ${q.max} players, and it’s full.`;return;}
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
  inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();type();}});if(own)own.addEventListener("change",()=>{st.own=own.checked;});
  d.addEventListener("submit",e=>e.preventDefault());d.addEventListener("close",()=>d.remove());
  d.addEventListener("click",async e=>{const b=e.target.closest("[data-a]");if(!b||busy)return;const a=b.dataset.a;if(a==="close")shut();else if(a==="type")type();
    else if(a==="other")choose(f=>{shut();start(q,f);});
    else if(a==="ok"){busy=true;okb.disabled=true;help.textContent="Cutting out heads…";let bad=0,n=0;const soft=[];
      for(const f of st.faces){if(f.who==null)continue;let w=f.who;if(typeof w==="string"){const t=w;w=q.place(t);if(!w)continue;f.who=w;}
        try{const p=await piece(im,f,`team-photo-head-${++n}.jpg`);await HHPhotos.lay(q.slots(w),p.file,p.crop);if(level(f,q.slots(1))>1)soft.push(of(w));}catch(x){bad++;}}
      if(st.own&&q.pic&&own&&own.checked)try{await HHPhotos.place(q.pic,st.file);}catch(x){}
      shut();q.done(n-bad,soft);}});
  look();}
window.HHTeamPhoto={open,started:id=>!!(last&&last.id===id&&last.faces)};
})();
