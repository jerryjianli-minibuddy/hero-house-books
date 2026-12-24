/* Photo and word spots in a ready-made book (Jian, Dec 22): the parent adds a photo, moves it with a finger, pinches to zoom, and it drops into the page.
   Photos never leave the device here: they sit in this browser for up to 14 days, long enough for a partner to answer their questions, and survive going from the book's page to the order page.
   sealed = a partner's answers that came back in a link: kept and printed, but not shown until somebody opens them.
   A photo spot is {k, ratio (width / height), inch (printed width), ...}; a word spot is {k, max (letters), def, ...}. A crop is {x,y,w,h,rot}: fractions of the photo after turning it by rot degrees.
   The print tool (tools/print/story-book.html) crops the original with the same function, so the book prints what the parent saw. */
(function(){
const ES=()=>new URLSearchParams(location.search).get("lang")==="es"||document.documentElement.lang==="es",L=(a,b)=>ES()?b:a;
const S={book:"",pics:{},words:{},sealed:{}},KEEP=14*864e5,tell=()=>document.dispatchEvent(new CustomEvent("hh-photo"));
/* ---- kept in this browser ---- */
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open("hh-photos",1);r.onupgradeneeded=()=>r.result.createObjectStore("p");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
async function tx(mode,f){try{const d=await db();return await new Promise((ok,no)=>{const t=d.transaction("p",mode),q=f(t.objectStore("p"));t.oncomplete=()=>{d.close();ok(q&&q.result);};t.onerror=t.onabort=()=>{d.close();no(t.error);};});}catch(e){return undefined;}}
let wait=null;
const save=()=>{const book=S.book;if(!book)return;clearTimeout(wait);const v={t:Date.now(),words:Object.assign({},S.words),sealed:Object.assign({},S.sealed),pics:Object.fromEntries(Object.entries(S.pics).map(([k,p])=>[k,{file:p.file,name:p.name,crop:p.crop,helper:p.helper,cut:p.cut}]))};
  wait=setTimeout(()=>{wait=null;tx("readwrite",s=>Object.keys(v.pics).length||Object.keys(v.words).length||Object.keys(v.sealed).length?s.put(v,book):s.delete(book));},50);};
async function use(book,slots){S.book=book;
  await tx("readwrite",s=>{const c=s.openCursor();c.onsuccess=()=>{const x=c.result;if(!x)return;if(!x.value||Date.now()-x.value.t>KEEP)x.delete();x.continue();};});
  const v=await tx("readonly",s=>s.get(book));if(!v||S.book!==book)return;
  S.words=Object.assign(typeof v.words==="string"?(v.words?{ded:v.words}:{}):v.words||{},S.words);S.sealed=Object.assign({},v.sealed,S.sealed);
  for(const k in v.pics){if(S.pics[k])continue;try{const p=v.pics[k],im=await load(p.file),url=await cut(im,p.crop);if(S.book!==book)return;if(!S.pics[k])S.pics[k]={file:p.file,name:p.name,crop:p.crop,helper:p.helper,url,src:im.src};
      const s=(slots||[]).find(x=>x.k===k);if(s){const v=check(im,p.crop,s);Object.assign(S.pics[k],{level:v.level,text:v.text});if(p.cut&&s.worlds)await scenes(s,S.pics[k],im,p.cut).catch(()=>{});}}catch(e){}}
  tell();}
/* ---- the book helper (assets/advisor.js) shows many books on one page ---- */
/* put this book's photos and words down and pick up another's */
async function swap(book,slots){if(wait)await new Promise(r=>setTimeout(r,80));S.pics={};S.words={};S.sealed={};await use(book,slots);}
/* the same photo in another book's spot, around the same middle. A photo the parent put there themselves stays. */
async function stash(book,slot,p){const im=await load(p.file).catch(()=>null);if(!im)return;const [W,H]=turned(im,p.crop.rot||0),c=p.crop,px=Math.max(c.w*W,c.h*H*slot.ratio),bw=Math.min(px,W,H*slot.ratio),w=bw/W,h=bw/slot.ratio/H,mid=(m,s)=>Math.max(0,Math.min(1-s,m-s/2));
  const old=await tx("readonly",s=>s.get(book))||{words:{},sealed:{},pics:{}};if(old.pics[slot.k]&&!old.pics[slot.k].helper)return;
  old.pics[slot.k]={file:p.file,name:p.name,helper:true,crop:{x:mid(c.x+c.w/2,w),y:mid(c.y+c.h/2,h),w,h,rot:c.rot||0}};old.t=Date.now();await tx("readwrite",s=>s.put(old,book));}
/* take the helper's photo back out of every book */
async function unstash(){S.pics={};await tx("readwrite",s=>{const c=s.openCursor();c.onsuccess=()=>{const x=c.result;if(!x)return;const v=x.value,k=v&&v.pics?Object.keys(v.pics).filter(k=>v.pics[k].helper):[];if(k.length){k.forEach(y=>delete v.pics[y]);if(Object.keys(v.pics).length||Object.keys(v.words||{}).length||Object.keys(v.sealed||{}).length)x.update(v);else x.delete();}x.continue();};});}
/* ---- pictures ---- */
const load=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>im.naturalWidth?ok(im):no(new Error("empty"));im.onerror=()=>no(new Error("unreadable"));im.src=typeof src==="string"?src:URL.createObjectURL(src);});
const turned=(im,rot)=>rot%180?[im.naturalHeight,im.naturalWidth]:[im.naturalWidth,im.naturalHeight];
function cropCanvas(im,c,most){const rot=((c.rot||0)%360+360)%360,[RW,RH]=turned(im,rot),pw=c.w*RW,ph=c.h*RH,k=Math.min(1,(most||1600)/Math.max(pw,ph)),cv=document.createElement("canvas");
  cv.width=Math.max(1,Math.round(pw*k));cv.height=Math.max(1,Math.round(ph*k));const x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cv.width,cv.height);x.imageSmoothingQuality="high";
  x.scale(k,k);x.translate(-c.x*RW,-c.y*RH);if(rot===90)x.translate(RW,0);if(rot===180)x.translate(RW,RH);if(rot===270)x.translate(0,RH);x.rotate(rot*Math.PI/180);x.drawImage(im,0,0);return cv;}
const cut=(im,c)=>new Promise((ok,no)=>cropCanvas(im,c,1600).toBlob(b=>b?ok(URL.createObjectURL(b)):no(new Error("crop")),"image/jpeg",.92));
/* How blurry a crop is, 0 (sharp) to 1: blur it again and see how much detail there was to lose (Crete et al., 2007). */
function blur(im,c){const a=cropCanvas(im,c,420),w=a.width,h=a.height,d=a.getContext("2d").getImageData(0,0,w,h).data,g=new Float32Array(w*h);for(let i=0;i<g.length;i++)g[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];
  const way=(st,n,m,sn)=>{let F=0,V=0;for(let r=0;r<m;r++){let s=0,pb=0;const at=i=>g[r*sn+Math.max(0,Math.min(n-1,i))*st];for(let i=-4;i<=4;i++)s+=at(i);pb=s;
    for(let i=1;i<n;i++){s+=at(i+4)-at(i-5);const f=Math.abs(at(i)-at(i-1)),b=Math.abs(s-pb)/9;pb=s;F+=f;V+=Math.max(0,f-b);}}return F?(F-V)/F:0;};
  return Math.max(way(1,w,h,w),way(w,h,w,1));}
/* what to tell the parent about a crop: level 0 fine, 1 a little soft, 2 won't print well */
function check(im,c,slot){const [RW]=turned(im,c.rot||0),ppi=Math.round(c.w*RW/slot.inch);let bl=0;try{bl=blur(im,c);}catch(e){}
  const all=c.w>.985||c.h>.985; /* already as far out as it goes */
  if(ppi<130)return {level:2,ppi,blur:bl,text:all?L("This photo is too small to print well here. Pick a larger one.","Esta foto es muy pequeña para imprimirse bien aquí. Escoge una más grande."):L("This photo is too small to print well here. Zoom out, or pick a larger one.","Esta foto es muy pequeña para imprimirse bien aquí. Aléjala o escoge una más grande.")};
  if(bl>.66)return {level:2,ppi,blur:bl,text:L("This photo looks blurry. A sharper one will print better.","Esta foto se ve borrosa. Una más nítida se imprime mejor.")};
  if(ppi<200||bl>.58)return {level:1,ppi,blur:bl,text:all||ppi>=200?L("This may print a little soft.","Puede salir un poco suave al imprimir."):L("This may print a little soft. Zooming out helps.","Puede salir un poco suave al imprimir. Alejarla ayuda.")};
  return {level:0,ppi,blur:bl,text:L("Sharp enough to print.","Se imprime bien.")};}
/* ---- the cropper ---- */
function pick(slot,done){const i=document.createElement("input");i.type="file";i.accept="image/jpeg,image/png,image/webp";i.className="ph-file";i.setAttribute("aria-hidden","true");document.body.append(i);
  i.onchange=()=>{const f=i.files[0];i.remove();if(f)open(slot,f,null,done);};i.addEventListener("cancel",()=>i.remove());i.click();}
let dlg=null;
async function open(slot,file,crop,done){
  if(dlg)return;const d=dlg=document.createElement("dialog");d.className="ph-dlg";d.setAttribute("aria-label",L("Fit your photo","Acomoda tu foto"));
  d.innerHTML=`<form method="dialog" class="ph-in"><header><b>${L("Fit your photo","Acomoda tu foto")}</b><button type="button" class="ph-x" data-a="close" aria-label="${L("Cancel","Cancelar")}">×</button></header>
   <div class="ph-stage" tabindex="0" role="application" aria-label="${L("Drag to move the photo. Arrow keys move it, plus and minus zoom.","Arrastra para mover la foto. Las flechas la mueven, más y menos la acercan.")}"><img alt="" draggable="false"><i></i></div>
   <p class="ph-help">${L("Drag to move it. Pinch or slide to zoom.","Arrastra para moverla. Pellizca o desliza para acercar.")}</p>
   <div class="ph-tools"><span aria-hidden="true">−</span><input type="range" min="0" max="100" value="0" aria-label="Zoom"><span aria-hidden="true">+</span><button type="button" class="btn ghost" data-a="turn">${L("Turn","Girar")}</button></div>
   <p class="ph-say" aria-live="polite"></p>
   <footer><button type="button" class="btn ghost" data-a="other">${L("Pick another","Escoger otra")}</button><button type="button" class="btn" data-a="ok">${L("Use this photo","Usar esta foto")}</button></footer></form>`;
  document.body.append(d);d.showModal();
  const st=d.querySelector(".ph-stage"),pic=st.querySelector("img"),zr=d.querySelector("input[type=range]"),say=d.querySelector(".ph-say"),okb=d.querySelector('[data-a="ok"]'),R=slot.ratio;
  let im=null,rot=0,z=1,cx=.5,cy=.5,most=5,tm=null,busy=false,mine=file;
  const fit=()=>{const m=getComputedStyle(d.querySelector(".ph-in")),w=d.clientWidth-parseFloat(m.paddingLeft)-parseFloat(m.paddingRight),h=Math.max(150,innerHeight-(innerWidth<560?330:380));const bw=Math.floor(Math.min(w,h*R));st.style.width=bw+"px";st.style.height=Math.round(bw/R)+"px";};
  /* the crop: cx, cy is its middle and z how far in; z 1 is the largest crop that fits the photo */
  const rect=()=>{const [W,H]=turned(im,rot),bw=Math.min(W,H*R)/z,w=bw/W,h=bw/R/H;cx=Math.max(w/2,Math.min(1-w/2,cx));cy=Math.max(h/2,Math.min(1-h/2,cy));return {x:cx-w/2,y:cy-h/2,w,h,rot};};
  const lay=()=>{if(!im)return;const c=rect(),[W,H]=turned(im,rot),bw=st.clientWidth,k=bw/(c.w*W);
    pic.style.width=im.naturalWidth*k+"px";pic.style.height=im.naturalHeight*k+"px";
    pic.style.transform=`translate(${-c.x*W*k}px,${-c.y*H*k}px) ${rot===90?`translate(${W*k}px,0)`:rot===180?`translate(${W*k}px,${H*k}px)`:rot===270?`translate(0,${H*k}px)`:""} rotate(${rot}deg)`;
    zr.value=Math.round(100*Math.log(z)/Math.log(most));clearTimeout(tm);tm=setTimeout(judge,160);};
  const judge=()=>{if(!im)return;const v=check(im,rect(),slot);say.textContent=v.text;say.dataset.level=v.level;};
  const zoom=(nz,px,py)=>{if(!im)return;const a=rect();nz=Math.max(1,Math.min(most,nz));/* keep the spot under the fingers where it is */
    const fx=px===undefined?.5:px,fy=py===undefined?.5:py,gx=a.x+a.w*fx,gy=a.y+a.h*fy,q=z/nz;z=nz;cx=gx+a.w*q*(.5-fx);cy=gy+a.h*q*(.5-fy);lay();};
  const move=(dx,dy)=>{const c=rect();cx-=dx/st.clientWidth*c.w;cy-=dy/st.clientHeight*c.h;lay();};
  async function take(f,c){okb.disabled=true;say.textContent="";say.dataset.level=0;im=null;pic.removeAttribute("src");
    try{const n=await load(f);if(dlg!==d)return;im=n;mine=f;pic.src=n.src;rot=c?c.rot||0:0;z=1;cx=.5;
      const [W,H]=turned(im,rot);cy=H*R>W*1.15?.38:.5;/* in a tall photo the faces are usually above the middle */
      if(c){cx=c.x+c.w/2;cy=c.y+c.h/2;z=Math.max(1,Math.min(most,Math.min(W,H*R)/W/c.w));}
      okb.disabled=false;fit();lay();}
    catch(e){say.dataset.level=2;say.textContent=L("We couldn't open that file. Try a JPEG or PNG photo.","No pudimos abrir ese archivo. Prueba con una foto JPEG o PNG.");}}
  const P=new Map();let was=null;const two=()=>{const [a,b]=[...P.values()],r=st.getBoundingClientRect();return {d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:((a.x+b.x)/2-r.left)/r.width,y:((a.y+b.y)/2-r.top)/r.height};};
  st.addEventListener("pointerdown",e=>{if(e.button)return;e.preventDefault();st.focus({preventScroll:true});try{st.setPointerCapture(e.pointerId);}catch(x){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});was=P.size===2?two():null;});
  st.addEventListener("pointermove",e=>{const p=P.get(e.pointerId);if(!p||!im)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(P.size===1)move(dx,dy);else if(P.size===2&&was){const n=two(),r=st.getBoundingClientRect();move((n.x-was.x)*r.width,(n.y-was.y)*r.height);zoom(z*n.d/was.d,n.x,n.y);was=n;}});
  ["pointerup","pointercancel","lostpointercapture"].forEach(t=>st.addEventListener(t,e=>{P.delete(e.pointerId);was=P.size===2?two():null;}));
  st.addEventListener("wheel",e=>{e.preventDefault();const r=st.getBoundingClientRect();zoom(z*Math.exp(-e.deltaY*.0022),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);},{passive:false});
  st.addEventListener("keydown",e=>{const m={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(!im)return;if(m){e.preventDefault();move(...m);}else if(e.key==="+"||e.key==="="){e.preventDefault();zoom(z*1.12);}else if(e.key==="-"){e.preventDefault();zoom(z/1.12);}});
  zr.addEventListener("input",()=>zoom(Math.pow(most,zr.value/100)));
  const shut=()=>{if(dlg!==d)return;dlg=null;removeEventListener("resize",size);clearTimeout(tm);if(d.open)d.close();d.remove();},size=()=>{fit();lay();};
  addEventListener("resize",size);d.addEventListener("close",shut);d.addEventListener("submit",e=>e.preventDefault());
  d.addEventListener("click",async e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;
    if(a==="close")shut();
    else if(a==="turn"&&im){rot=(rot+90)%360;[cx,cy]=[1-cy,cx];lay();}
    else if(a==="other"){const i=document.createElement("input");i.type="file";i.accept="image/jpeg,image/png,image/webp";i.className="ph-file";d.append(i);i.onchange=()=>{const f=i.files[0];i.remove();if(f)take(f,null);};i.addEventListener("cancel",()=>i.remove());i.click();}
    else if(a==="ok"&&im&&!busy){busy=true;okb.disabled=true;const c=rect();try{const v=check(im,c,slot),url=await cut(im,c);shut();done({file:mine,name:mine.name||"",crop:c,url,src:im.src,level:v.level,text:v.text});}catch(x){busy=false;okb.disabled=false;say.dataset.level=2;say.textContent=L("That didn't work. Try another photo.","No funcionó. Prueba con otra foto.");}}});
  if(slot.worlds){d.querySelector(".ph-help").textContent=L("Keep all of your pet in the picture, ears and paws too. Next, we cut them out.","Deja a toda tu mascota en la foto, con orejas y patas. Luego la recortamos.");cutter().then(H=>H.warm()).catch(()=>{});}
  fit();await take(file,crop);
}
/* ---- the pet cut out of the photo, standing in the book's paper pictures (assets/cutout.js, loaded only for a spot with "worlds") ----
   p.cut is the mask, kept with the photo and sent with the order; p.scenes has a finished picture for every page that uses this photo. */
const HERE=document.currentScript.src;let tool=null;
const cutter=()=>tool||(tool=new Promise((ok,no)=>{const s=document.createElement("script");s.src=HERE.replace("photos.js","cutout.js");s.onload=()=>ok(window.HHCut);s.onerror=()=>{tool=null;s.remove();no(new Error("cutout"));};document.head.append(s);}));
const drop=p=>{Object.values(p.scenes||{}).forEach(u=>URL.revokeObjectURL(u));delete p.scenes;delete p.cut;};
const soft=(im,c,m,slot,H)=>{const [RW]=turned(im,c.rot||0),d=Math.min(...slot.worlds.map(w=>H.ppi(m,w,c.w*RW)));return d<130?{level:2,text:L("Your pet is small in this photo, so it won't print well. Pick one taken closer, or a larger file.","Tu mascota se ve pequeña en esta foto y no se imprimirá bien. Escoge una tomada más de cerca o un archivo más grande.")}:d<200?{level:1,text:L("This may print a little soft.","Puede salir un poco suave al imprimir.")}:null;};
async function scenes(slot,p,im,cut){const H=await cutter(),m=await H.unpack(cut),cv=cropCanvas(im,p.crop,1600),all={};for(const w of slot.worlds)all[w.name]=await H.blob(await H.compose(cv,m,w,1200));
  drop(p);p.cut=cut;p.scenes=all;const s=soft(im,p.crop,m,slot,H);if(s&&s.level>=(p.level||0))Object.assign(p,s);tell();return p;}
/* "Does this look right?": the parent sees the cutout before it goes in, and the plain photo is always one tap away */
async function approve(slot,p,done){if(dlg)return;const d=dlg=document.createElement("dialog");d.className="ph-dlg pw-dlg";d.setAttribute("aria-label",L("Does this look right?","¿Se ve bien?"));
  d.innerHTML=`<form method="dialog" class="ph-in"><header><b>${L("Cutting out your photo","Recortando tu foto")}</b><button type="button" class="ph-x" data-a="close" aria-label="${L("Cancel","Cancelar")}">×</button></header>
   <div class="pw-stage wait"><img alt="" src="${p.url}"></div><p class="ph-say" aria-live="polite">${L("This happens on your own device. The first time takes a little longer.","Esto pasa en tu propio dispositivo. La primera vez tarda un poco más.")}</p>
   <footer><button type="button" class="btn ghost" data-a="other">${L("Pick another","Escoger otra")}</button><button type="button" class="btn ghost" data-a="plain">${L("Use the plain photo","Usar la foto normal")}</button><button type="button" class="btn" data-a="ok" disabled>${L("Yes, use it","Sí, usarla")}</button></footer></form>`;
  document.body.append(d);d.showModal();
  const st=d.querySelector(".pw-stage"),say=d.querySelector(".ph-say"),okb=d.querySelector('[data-a="ok"]'),hd=d.querySelector("header b");let got=null,busy=false;
  const shut=()=>{if(dlg!==d)return;dlg=null;if(d.open)d.close();d.remove();};d.addEventListener("close",shut);d.addEventListener("submit",e=>e.preventDefault());
  d.addEventListener("click",async e=>{const b=e.target.closest("[data-a]");if(!b||busy)return;const a=b.dataset.a;
    if(a==="close")shut();else if(a==="other"){shut();pick(slot,q=>approve(slot,q,done));}
    else if(a==="plain"){shut();drop(p);done(p);}
    else if(a==="ok"&&got){busy=true;okb.disabled=true;try{await scenes(slot,p,got.im,got.cut);}catch(x){drop(p);}shut();done(p);}});
  const no=t=>{if(dlg!==d)return;st.classList.remove("wait");hd.textContent=L("We couldn't cut this one out","No pudimos recortar esta");say.dataset.level=1;say.textContent=t;};
  try{const [H,im]=await Promise.all([cutter(),load(p.file)]),cv=cropCanvas(im,p.crop,1600),m=await H.find(cv),bad=H.judge(m);if(dlg!==d)return;
    if(bad==="none")return no(L("We couldn't find a pet in it. Try another photo, or use this one as it is.","No encontramos una mascota. Prueba con otra foto o usa esta tal como está."));
    if(bad==="close")return no(L("Your pet fills the whole picture, so there's no edge to cut along. Pick one with a little room around them, or use this one as it is.","Tu mascota llena toda la foto y no hay borde para recortar. Escoge una con un poco de espacio alrededor o usa esta tal como está."));
    const u=await H.blob(await H.compose(cv,m,slot.worlds[0],1000));if(dlg!==d){URL.revokeObjectURL(u);return;}
    const i=st.querySelector("img");i.onload=()=>URL.revokeObjectURL(u);i.src=u;i.alt=L("Your pet, cut out, in the book's paper picture","Tu mascota, recortada, en el dibujo de papel del libro");st.classList.remove("wait");hd.textContent=L("Does this look right?","¿Se ve bien?");got={im,cut:H.pack(m)};okb.disabled=false;okb.focus({preventScroll:true});
    const s=soft(im,p.crop,m,slot,H);say.dataset.level=s&&s.level===2?2:bad?1:s?s.level:0;
    say.textContent=s&&s.level===2?s.text:bad==="side"?L("Part of your pet is outside the photo, so that side looks cut straight. A photo with all of them in it works best.","Una parte de tu mascota queda fuera de la foto y ese lado se ve cortado. Funciona mejor una foto donde salga completa."):L("Look at the ears, the tail and the paws. If something is missing, try a photo with a plainer background.","Fíjate en las orejas, la cola y las patas. Si falta algo, prueba con una foto de fondo más sencillo.");}
  catch(x){no(L("It didn't work on this device. You can use the photo as it is.","No funcionó en este dispositivo. Puedes usar la foto tal como está."));}}
/* ---- the box to write your own words, opened by tapping them on the page ---- */
function write(slot,now,done){if(dlg)return;const d=dlg=document.createElement("dialog"),old=S.words[slot.k]||"";d.className="ph-dlg ws-dlg";d.setAttribute("aria-label",L("Your own words","Tus propias palabras"));
  d.innerHTML=`<form method="dialog" class="ph-in"><header><b></b><button type="button" class="ph-x" data-a="close" aria-label="${L("Cancel","Cancelar")}">×</button></header><p class="ph-help"></p><textarea rows="${slot.multi?10:3}" maxlength="${slot.max}"></textarea><p class="ws-n" aria-live="off"></p>${slot.ready?`<div class="ws-alts"></div>`:""}
   <footer><button type="button" class="btn ghost" data-a="ours">${slot.tale||slot.open?L("Clear it","Borrar"):L("Use ours","Usar las nuestras")}</button><button type="button" class="btn" data-a="ok">${L("Put it in the book","Ponerlo en el libro")}</button></footer></form>`;
  const t=d.querySelector("textarea"),n=d.querySelector(".ws-n"),count=()=>{n.textContent=L(`${slot.max-t.value.length} letters left`,`Quedan ${slot.max-t.value.length} letras`);};
  d.querySelector("header b").textContent=L(slot.name,slot.nameEs);d.querySelector(".ph-help").textContent=L(slot.note,slot.noteEs);t.setAttribute("aria-label",L(slot.name,slot.nameEs));t.value=old||(slot.tale||slot.open?"":now);if(slot.open)t.placeholder=now;if(slot.tale)t.placeholder=L("Start anywhere.","Empieza por donde quieras.");count();
  document.body.append(d);d.showModal();t.focus();t.select();
  const shut=()=>{if(dlg!==d)return;dlg=null;if(d.open)d.close();d.remove();},ok=()=>{const v=t.value.trim();shut();done(v===now.trim()&&!old&&!slot.pick?"":v);};
  if(slot.ready)slot.ready.forEach(r=>{const b=document.createElement("button");b.type="button";b.textContent=r;b.onclick=()=>{t.value=r;count();t.focus();};d.querySelector(".ws-alts").append(b);});
  t.addEventListener("input",count);t.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!slot.multi){e.preventDefault();ok();}});
  d.addEventListener("close",shut);d.addEventListener("submit",e=>e.preventDefault());
  d.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;if(b.dataset.a==="ok")ok();else{shut();if(b.dataset.a==="ours")done("");}});}
/* ---- a book's spots ---- */
const put=k=>p=>{const o=S.pics[k];if(o&&o!==p){URL.revokeObjectURL(o.url);drop(o);}S.pics[k]=p;save();tell();},
  /* a spot with paper pictures asks about the cutout first */
  land=slot=>slot.worlds?p=>approve(slot,p,put(slot.k)):put(slot.k);
window.HHPhotos={use,swap,stash,unstash,pick,cropCanvas,check,load,
  get:k=>S.pics[k],words:k=>S.words[k]||"",sealed:k=>!!S.sealed[k],
  seal(o){Object.assign(S.sealed,o);save();tell();},
  unseal(keys){keys.forEach(k=>{if(S.sealed[k]){S.words[k]=S.sealed[k];delete S.sealed[k];}});save();tell();},
  setWords(slot,t){t=(slot.multi?String(t).replace(/[^\S\n]+/g," ").replace(/\n{3,}/g,"\n\n"):String(t).replace(/\s+/g," ")).slice(0,slot.max);if(t.trim())S.words[slot.k]=t;else delete S.words[slot.k];save();tell();},
  /* now: the words the page shows when the parent hasn't written any */
  write(slot,now){write(slot,now,t=>this.setWords(slot,t));},
  /* tap on a spot: a new photo, or the same one opened again to move it */
  tap(slot){const p=S.pics[slot.k];p?open(slot,p.file,p.crop,land(slot)):pick(slot,land(slot));},
  change(slot){pick(slot,land(slot));},
  cutter,
  /* the cutout, or back to the plain photo */
  cutout(slot){const p=S.pics[slot.k];if(p)approve(slot,Object.assign({},p,{scenes:null,cut:null}),q=>{const o=S.pics[slot.k];if(o){if(o.scenes!==q.scenes)drop(o);}S.pics[slot.k]=q;save();tell();});},
  plain(slot){const p=S.pics[slot.k];if(p){drop(p);save();tell();}},
  remove(k){const p=S.pics[k];if(!p)return;URL.revokeObjectURL(p.url);drop(p);delete S.pics[k];save();tell();},
  fit:(slot,file,done)=>open(slot,file,null,done),
  /* what an order needs so the print file matches: the original's file name and its crop */
  order:()=>({photos:Object.fromEntries(Object.entries(S.pics).map(([k,p])=>[k,Object.assign({src:p.name,crop:p.crop},p.cut?{cut:p.cut}:{})])),words:Object.fromEntries(Object.entries(Object.assign({},S.words,S.sealed)).map(([k,t])=>[k,t.trim()]))})};
})();
