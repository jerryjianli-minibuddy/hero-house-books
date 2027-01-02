/* Photo and word spots in a ready-made book (Jian, Dec 22): the parent adds a photo, moves it with a finger, pinches to zoom, and it drops into the page.
   Photos never leave the device here: they sit in this browser for up to 14 days, long enough for a partner to answer their questions, and survive going from the book's page to the order page.
   sealed = a partner's answers that came back in a link: kept and printed, but not shown until somebody opens them.
   A photo spot is {k, ratio (width / height), inch (printed width), ...}; a word spot is {k, max (letters), def, ...}. A crop is {x,y,w,h,rot}: fractions of the photo after turning it by rot degrees.
   A face on a cartoon player may also have {oval:true, tilt}: turned by tilt more degrees around the middle of the crop, with plain paper outside the egg. Such a crop may reach past the photo.
   The print tool (tools/print/story-book.html) crops the original with the same function, so the book prints what the parent saw. */
(function(){
const ES=()=>new URLSearchParams(location.search).get("lang")==="es"||document.documentElement.lang==="es",L=(a,b)=>ES()?b:a;
const S={book:"",slots:[],pics:{},words:{},sealed:{}},KEEP=14*864e5,tell=()=>document.dispatchEvent(new CustomEvent("hh-photo"));
/* ---- kept in this browser ---- */
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open("hh-photos",1);r.onupgradeneeded=()=>r.result.createObjectStore("p");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
async function tx(mode,f){try{const d=await db();return await new Promise((ok,no)=>{const t=d.transaction("p",mode),q=f(t.objectStore("p"));t.oncomplete=()=>{d.close();ok(q&&q.result);};t.onerror=t.onabort=()=>{d.close();no(t.error);};});}catch(e){return undefined;}}
let wait=null;
const save=()=>{const book=S.book;if(!book)return;clearTimeout(wait);const v={t:Date.now(),words:Object.assign({},S.words),sealed:Object.assign({},S.sealed),pics:Object.fromEntries(Object.entries(S.pics).map(([k,p])=>[k,{file:p.file,name:p.name,crop:p.crop,helper:p.helper,same:p.same}]))};
  wait=setTimeout(()=>{wait=null;tx("readwrite",s=>Object.keys(v.pics).length||Object.keys(v.words).length||Object.keys(v.sealed).length?s.put(v,book):s.delete(book));},50);};
async function use(book,slots){S.book=book;if(slots&&slots.length)S.slots=slots;
  await tx("readwrite",s=>{const c=s.openCursor();c.onsuccess=()=>{const x=c.result;if(!x)return;if(!x.value||Date.now()-x.value.t>KEEP)x.delete();x.continue();};});
  const v=await tx("readonly",s=>s.get(book));if(!v||S.book!==book)return;
  S.words=Object.assign(typeof v.words==="string"?(v.words?{ded:v.words}:{}):v.words||{},S.words);S.sealed=Object.assign({},v.sealed,S.sealed);
  /* a spot the book no longer has: its photo moves to the spot that took over (was:"cover" on the coach's face), unless there is one already */
  let moved=false;for(const s of slots||[])if(s.was&&v.pics[s.was]&&!(slots||[]).some(x=>x.k===s.was)){moved=true;const p=v.pics[s.was];delete v.pics[s.was];if(v.pics[s.k]||S.pics[s.k])continue;
      try{const c=s.aim==="head"&&await aimHead(await load(p.file)).catch(()=>null);v.pics[s.k]=Object.assign({},p,c?{crop:c}:{});}catch(e){}if(S.book!==book)return;}
  for(const k in v.pics){if(S.pics[k])continue;try{const p=v.pics[k],im=await load(p.file);if(p.crop&&p.crop.oval){/* round faces from before are cut out now */const c=await aimHead(im).catch(()=>null);if(c)p.crop=c;}const url=await cut(im,p.crop);if(S.book!==book)return;if(!S.pics[k])S.pics[k]={file:p.file,name:p.name,crop:p.crop,helper:p.helper,same:p.same,url,src:im.src};
      const s=(slots||[]).find(x=>x.k===k.replace(/-at-.*/,""));if(s){const v=check(im,p.crop,s);Object.assign(S.pics[k],{level:v.level,text:v.text});}}catch(e){}}
  if(moved)save();tell();for(const k of new Set(S.slots.map(s=>s.same).filter(Boolean)))if(S.pics[k]&&S.slots.some(s=>s.same===k&&!S.pics[s.k]))await share(k);}
/* what a team's families sent, put into a book that isn't open here (assets/team-link.js). "" and null empty a spot */
const peek=async book=>Object.assign({words:{},sealed:{},pics:{}},await tx("readonly",s=>s.get(book)));
async function bring(book,words,pics){const v=await peek(book);for(const k in words)if(words[k])v.words[k]=words[k];else delete v.words[k];for(const k in pics)if(pics[k])v.pics[k]=pics[k];else delete v.pics[k];v.t=Date.now();return !!await tx("readwrite",s=>s.put(v,book));}
/* ---- pictures ---- */
const load=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>im.naturalWidth?ok(im):no(new Error("empty"));im.onerror=()=>no(new Error("unreadable"));im.src=typeof src==="string"?src:URL.createObjectURL(src);});
const turned=(im,rot)=>rot%180?[im.naturalHeight,im.naturalWidth]:[im.naturalWidth,im.naturalHeight];
/* half as wide as the egg is at height v; all of it shares of a square (heads on cartoon players, assets/heads.js) */
const egg=v=>{const t=(v-.5)/.48;return Math.abs(t)<1?.385*Math.sqrt(1-t*t)*(1-.09*t):0;};
const eggPath=(x,n,k)=>{x.beginPath();for(const m of [1,-1])for(let i=0;i<=60;i++){const v=m>0?i/60:1-i/60;x.lineTo(n*(.5+m*k*egg(.02+.96*v)),n*(.5+k*.96*(v-.5)));}x.closePath();};
/* a face in the opening of a drawn hood ({hood:true}, First Everything): a little warmer, lighter and softer, and darker along the rim, the same for every photo. It never matches a skin tone */
function hoodTone(x){const w=x.canvas.width,h=x.canvas.height,D=x.getImageData(0,0,w,h),d=D.data,T=[1.02,1,.965].map(q=>Uint8ClampedArray.from({length:256},(_,v)=>255*Math.pow(v/255,.92)*q)),R=[122,47,34];let m=0,n=0;
  for(let i=0;i<d.length;i+=164){m+=.3*d[i]+.59*d[i+1]+.11*d[i+2];n++;}m/=n;
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=(y*w+X)*4,u=(X+.5)/w*2-1,v=(y+.5)/h*2-1,e=Math.min(1,Math.max(0,(Math.sqrt(u*u+v*v)-.82)/.18)),t=.4*e*e,c=[d[i],d[i+1],d[i+2]].map(q=>m+(q-m)*.94),g=.3*c[0]+.59*c[1]+.11*c[2];
    for(let k=0;k<3;k++){const q=T[k][Math.max(0,Math.min(255,Math.round(g+(c[k]-g)*1.1)))];d[i+k]=q+(R[k]-q)*t;}}
  x.putImageData(D,0,0);}
/* a photo from a dark room prints darker still: when nothing in it is bright (the lightest hundredth), it gets a little light, about half of what the cut-out head gets in heads.js */
function lift(x){const {width:w,height:h}=x.canvas,D=x.getImageData(0,0,w,h),d=D.data,H=new Uint32Array(256);let n=0,s=0,p=255;for(let i=0;i<d.length;i+=36){H[Math.round(.3*d[i]+.59*d[i+1]+.11*d[i+2])]++;n++;}while(p>0&&s<n*.01)s+=H[p--];
  if(p>=195)return;const q=Math.min(1.4,1+(195-p)/120),t=Uint8ClampedArray.from({length:256},(_,v)=>255*(1-Math.pow(1-v/255,q)));for(let i=0;i<d.length;i++)if(i%4<3)d[i]=t[d[i]];x.putImageData(D,0,0);}
function cropCanvas(im,c,most){const rot=((c.rot||0)%360+360)%360,[RW,RH]=turned(im,rot),pw=c.w*RW,ph=c.h*RH,k=Math.min(1,(most||1600)/Math.max(pw,ph)),cv=document.createElement("canvas");
  cv.width=Math.max(1,Math.round(pw*k));cv.height=Math.max(1,Math.round(ph*k));const x=cv.getContext("2d");x.fillStyle=c.oval?"rgb(255,253,247)":"#fff";x.fillRect(0,0,cv.width,cv.height);x.imageSmoothingQuality="high";
  if(c.oval){eggPath(x,cv.width,1.02);x.clip();}if(c.tilt){x.translate(cv.width/2,cv.height/2);x.rotate(c.tilt*Math.PI/180);x.translate(-cv.width/2,-cv.height/2);}
  x.scale(k,k);x.translate(-c.x*RW,-c.y*RH);if(rot===90)x.translate(RW,0);if(rot===180)x.translate(RW,RH);if(rot===270)x.translate(0,RH);x.rotate(rot*Math.PI/180);x.drawImage(im,0,0);if(!c.oval)lift(x);if(c.hood)hoodTone(x);return cv;}
/* crop.hair = cartoon hair around the real face, style and color ("g5-1"). It rides on the address, where heads.js reads it, so it goes wherever the photo goes: other pages, the cart, the print file */
const cut=(im,c)=>new Promise((ok,no)=>cropCanvas(im,c,1600).toBlob(b=>b?ok(URL.createObjectURL(b)+(c.hair?"#hair="+c.hair:"")):no(new Error("crop")),"image/jpeg",.92));
/* How blurry a crop is, 0 (sharp) to 1: blur it again and see how much detail there was to lose (Crete et al., 2007). */
function blur(im,c){const a=cropCanvas(im,c,420),w=a.width,h=a.height,d=a.getContext("2d").getImageData(0,0,w,h).data,g=new Float32Array(w*h);for(let i=0;i<g.length;i++)g[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];
  const way=(st,n,m,sn)=>{let F=0,V=0;for(let r=0;r<m;r++){let s=0,pb=0;const at=i=>g[r*sn+Math.max(0,Math.min(n-1,i))*st];for(let i=-4;i<=4;i++)s+=at(i);pb=s;
    for(let i=1;i<n;i++){s+=at(i+4)-at(i-5);const f=Math.abs(at(i)-at(i-1)),b=Math.abs(s-pb)/9;pb=s;F+=f;V+=Math.max(0,f-b);}}return F?(F-V)/F:0;};
  return Math.max(way(1,w,h,w),way(w,h,w,1));}
/* the crop around an egg is this much smaller than the one around a whole head, for the same head in print */
const EGG=.62;
/* what to tell the parent about a crop: level 0 fine, 1 a little soft, 2 won't print well */
function check(im,c,slot){const [RW]=turned(im,c.rot||0),ppi=Math.round(c.w*RW/slot.inch/(c.oval?EGG:1));let bl=0;try{bl=blur(im,c.oval||c.hood?Object.assign({},c,{oval:false,hood:false}):c);}catch(e){}
  /* low: a spot with its own limits. A big cartoon head looks fine with fewer points than a photo that fills a page (compared in print size, Dec 30) */
  const [lo,hi]=slot.low||[130,200];const all=c.w>.985||c.h>.985; /* already as far out as it goes */
  if(slot.low&&ppi<lo)return {level:2,ppi,blur:bl,text:"The face is too small in this photo to print well. One taken closer will look better."};
  if(ppi<lo)return {level:2,ppi,blur:bl,text:all?L("This photo is too small to print well here. Pick a larger one.","Esta foto es muy pequeña para imprimirse bien aquí. Escoge una más grande."):L("This photo is too small to print well here. Zoom out, or pick a larger one.","Esta foto es muy pequeña para imprimirse bien aquí. Aléjala o escoge una más grande.")};
  if(bl>.66)return {level:2,ppi,blur:bl,text:L("This photo looks blurry. A sharper one will print better.","Esta foto se ve borrosa. Una más nítida se imprime mejor.")};
  if(slot.low&&(ppi<hi||bl>.58))return {level:1,ppi,blur:bl,text:"This may print a little soft. A photo taken closer is sharper."};
  if(ppi<hi||bl>.58)return {level:1,ppi,blur:bl,text:all||ppi>=hi?L("This may print a little soft.","Puede salir un poco suave al imprimir."):L("This may print a little soft. Zooming out helps.","Puede salir un poco suave al imprimir. Alejarla ayuda.")};
  return {level:0,ppi,blur:bl,text:L("Sharp enough to print.","Se imprime bien.")};}
/* where the biggest face in a photo is, found on this device (assets/faces), as a crop that frames it from chin to hairline; null if there is none */
let eyes=null;const HERE=document.currentScript?document.currentScript.src.replace(/[^/]*$/,""):"assets/",VER=document.currentScript?new URL(document.currentScript.src).search:"";
const see=()=>eyes||(eyes=(async()=>{if(!window.pico)await new Promise((ok,no)=>{const e=document.createElement("script");e.src=HERE+"faces/pico.js";e.onload=ok;e.onerror=no;document.head.append(e);});const r=await fetch(HERE+"faces/facefinder.bin");if(!r.ok)throw 0;return pico.unpack_cascade(new Int8Array(await r.arrayBuffer()));})().catch(()=>{eyes=null;return null;}));
async function aimFace(im,R){const f=await see();if(!f)return null;const W=im.naturalWidth,H=im.naturalHeight,k=640/Math.max(W,H),c=document.createElement("canvas"),w=c.width=Math.round(W*k),h=c.height=Math.round(H*k),x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";x.drawImage(im,0,0,w,h);
  const a=x.getImageData(0,0,w,h).data,g=new Uint8Array(w*h);for(let i=0;i<g.length;i++)g[i]=(2*a[i*4]+7*a[i*4+1]+a[i*4+2])/10;
  const b=pico.cluster_detections(pico.run_cascade({pixels:g,nrows:h,ncols:w,ldim:w},f,{shiftfactor:.08,minsize:40,maxsize:640,scalefactor:1.1}),.2).filter(q=>q[3]>20).sort((p,q)=>q[2]*Math.min(q[3],100)-p[2]*Math.min(p[3],100))[0];if(!b)return null;
  let ch=Math.min(b[2]*1.08,h,w/R),cw=ch*R;const mid=(m,s,most)=>Math.max(0,Math.min(most-s,m-s/2));return {x:mid(b[1],cw,w)/w,y:mid(b[0]+b[2]*.02,ch,h)/h,w:cw/w,h:ch/h,rot:0};}
/* a whole head with room around it, also when it's tilted, for a face on a cartoon player */
const heads=()=>window.HHHeads?Promise.resolve():new Promise((ok,no)=>{const e=document.createElement("script");e.src=HERE+"heads.js"+VER;e.onload=ok;e.onerror=no;document.head.append(e);});
/* only the face, hairline to chin, set upright: for the opening of a drawn hood. side = the face looks away, and half of it would be missing */
async function aimHood(im,R){await heads();const f=await HHHeads.front(im);if(!f)return null;let W=im.naturalWidth,H=im.naturalHeight,x=f.x,y=f.y,t=Math.round(-f.a*180/Math.PI);const q=((Math.round(t/90)%4)+4)%4;t-=90*Math.round(t/90);for(let i=0;i<q;i++){[x,y]=[H-y,x];[W,H]=[H,W];}
  const h=Math.min(.95*f.t,W,H),w=h*R,mid=(m,n)=>Math.max(h/2,Math.min(n-h/2,m));return {x:(mid(x,W)-w/2)/W,y:(mid(y,H)-h/2)/H,w:w/W,h:h/H,rot:q*90,tilt:t,side:f.side};}
async function aimHead(im){await heads();const f=await HHHeads.find(im);if(!f)return null;const W=im.naturalWidth,H=im.naturalHeight,s=Math.min(3.1*f.s,W,H)/* room for a cap above */,mid=(m,n)=>Math.max(0,Math.min(n-s,m-s/2));return {x:mid(f.x,W)/W,y:mid(f.y-.24*f.s,H)/H,w:s/W,h:s/H,rot:0};}
/* why a head doesn't cut out well, and what to do about it. The reasons come from heads.js */
const WHY={"no face":["We can’t find a face in this photo.","Pick one where they look at the camera.","No encontramos una cara en esta foto.","Escoge una donde mire a la cámara."],
  "face not clear":["We can’t see the whole face.","Pick one from the front, in good light.","No se ve toda la cara.","Escoge una de frente y con buena luz."],
  "from the side":["They’re looking to the side.","One where they look at the camera will fit the body better.","Está mirando de lado.","Una donde mire a la cámara queda mejor en el cuerpo."],
  "two faces":["Another head is too close, and they can’t be cut apart cleanly.","Pick one with just one person in it.","Hay otra cabeza muy cerca y no se pueden separar bien.","Escoge una donde salga una sola persona."],
  "something in front":["Something covers part of the face, like a hand.","It would stay in the book. Pick one with nothing in front.","Algo tapa parte de la cara, como una mano.","Se quedaría en el libro. Escoge una sin nada delante."],
  "not all in the photo":["The top or side of the head is cut off.","Pick one with the whole head in it, and some room above.","La cabeza sale cortada.","Escoge una con toda la cabeza y un poco de espacio arriba."],
  "somebody behind":["Somebody right behind got into the cut.","Pick one with nobody close behind them.","Alguien detrás se metió en el recorte.","Escoge una sin nadie justo detrás."],
  "cap shade":["The cap throws a shadow over the eyes.","Keep the cap, and pick one with light on the face.","La gorra le hace sombra en los ojos.","Con gorra está bien, pero escoge una con luz en la cara."],
  "one side long":["The hair is long on one side only.","Pick one with the hair in front on both sides, or all behind the shoulders.","El pelo sale largo solo de un lado.","Escoge una con el pelo por delante en los dos lados, o todo detrás de los hombros."],
  "no model":["The cutting didn’t load.","Check your connection, close this, and try again.","El recorte no cargó.","Revisa tu conexión, cierra esto y prueba otra vez."]};
const why=k=>WHY[k]?L(WHY[k][0]+" "+WHY[k][1],WHY[k][2]+" "+WHY[k][3]):"";
/* ---- one photo is enough ---- */
/* a spot with same:"front" borrows the cover's photo until the parent picks another for it. The largest crop that fits, with the face where the spot wants it. The borrowed one is kept and ordered like any other photo, marked same. */
async function borrow(im,slot,c){const R=slot.ratio,rot=c.rot||0,[W,H]=turned(im,rot),mid=(m,s)=>Math.max(0,Math.min(1-s,m-s/2)),f=rot?null:await aimFace(im,1).catch(()=>null);
  let w=Math.min(W,H*R)/W,h=w*W/R/H,cx=c.x+c.w/2,cy=c.y+c.h/2;
  /* near: close to the face, as far as the photo stays sharp */
  if(slot.near&&f){const z=Math.max(1,Math.min(h/Math.min(h,f.h*1.45),w*W/slot.inch/200));w/=z;h/=z;}
  /* the face, unless the cover was fitted around somebody else in the photo */
  if(f&&Math.abs(f.x+f.w/2-cx)<c.w/2&&Math.abs(f.y+f.h/2-cy)<c.h/2+f.h/4){cx=f.x+f.w/2;cy=h<f.h*1.2?f.y+f.h/2:f.y-(slot.up?Math.max(.12*f.h,Math.min(1.2*f.h,h-f.h*1.6)):.12*f.h)+h/2;/* up: room for raised hands */
    if(slot.side){const want=Math.min(w,cx/slot.side,(1-cx)/(1-slot.side)),z=Math.max(1,Math.min(1.35,w/want,w*W/slot.inch/200));w/=z;h/=z;cy=h<f.h*1.2?f.y+f.h/2:f.y-.12*f.h+h/2;cx+=(.5-slot.side)*w;}}
  return {x:mid(cx,w),y:mid(cy,h),w,h,rot};}
let lent=0;
async function share(k){const book=S.book,t=++lent,p=S.pics[k],to=S.slots.filter(s=>s.same===k&&(!S.pics[s.k]||S.pics[s.k].same));if(!to.length)return;
  const im=p&&await load(p.file).catch(()=>null);
  for(const s of to){let n=null;if(im)try{const crop=Object.assign(await borrow(im,s,p.crop),p.crop.hair&&s.aim==="head"?{hair:p.crop.hair}:{}),v=check(im,crop,s);n={file:p.file,name:p.name,crop,same:k,url:await cut(im,crop),src:im.src,level:v.level,text:v.text};}catch(e){}
    if(S.book!==book||t!==lent)return;const o=S.pics[s.k];if(o&&!o.same)continue;if(o)URL.revokeObjectURL(o.url);if(n)S.pics[s.k]=n;else delete S.pics[s.k];}
  save();tell();}
/* ---- the cropper ---- */
/* a photo dropped on a spot (assets/drop.js): used once, instead of asking for a file */
const dropped=()=>{const f=window.HHDropped;if(!f)return null;window.HHDropped=null;if(window.HHDrop)HHDrop.taken();return f;};
const choose=(to,got)=>{const was=dropped();if(was)return got(was);const i=document.createElement("input");i.type="file";i.accept="image/jpeg,image/png,image/webp";i.className="ph-file";i.setAttribute("aria-hidden","true");to.append(i);
  i.onchange=()=>{const f=i.files[0];i.remove();if(f)got(f);};i.addEventListener("cancel",()=>i.remove());i.click();};
/* what photo works, shown before the first head is picked and again when the last one didn't cut out well (Jian, Jan 1, 2027: "provide guidance on uploading pictures ... no hands on face"). The people in assets/photo-guide are made up */
let told=false;const headSlot=s=>s.aim==="head"||s.aim==="hood";
function guide(slot,got){const d=document.createElement("dialog"),baby=slot.aim==="hood",pic=(n,t)=>`<img src="${HERE}photo-guide/${n}.webp${VER}" alt="" width="300" height="300">${t?`<figcaption>${t}</figcaption>`:""}`;d.className="ph-dlg pg-dlg";d.setAttribute("aria-labelledby","pg-t");
  const no=baby?[["hand",L("Hand on the face","Mano en la cara")],["side",L("From the side","De lado")],["dark",L("Dark or blurry","Oscura o borrosa")]]:[["hand",L("Hand on face","Mano en la cara")],["side",L("Looking away","Mirando a otro lado")],["two",L("Two heads","Dos cabezas")],["cut-off",L("Head cut off","Cabeza cortada")],["hood",L("Hood up","Con capucha")],["dark",L("Dark or blurry","Oscura o borrosa")]];
  d.innerHTML=`<div class="ph-in"><header><b id="pg-t">${L("What photo works","Qué foto funciona")}</b><button type="button" class="ph-x" data-a="close" aria-label="${L("Close","Cerrar")}">×</button></header>
   <div class="pg-yes"><figure>${pic(baby?"good-baby":"good")}</figure>${baby?"":`<span aria-hidden="true">→</span><figure class="cut">${pic("good-head").replace(/ width="300" height="300"/,"")}</figure>`}</div>
   <ul class="pg-do">${(baby?[L("The face from the front. Asleep is fine.","La cara de frente. Dormido está bien."),L("Nothing in front: no hand, no pacifier, no blanket","Nada delante: ni mano, ni chupón, ni cobija"),L("Close up, in good light","De cerca y con buena luz")]:[L("One person, looking at the camera","Una sola persona, mirando a la cámara"),L("The whole head. Keep the cap on if it’s theirs, with light on the eyes.","Toda la cabeza. Con su gorra también, si no le tapa la luz en los ojos."),L("Nothing in front of the face. Glasses are fine, sunglasses aren’t.","Nada delante de la cara. Los lentes sí, los de sol no.")]).map(t=>`<li>${t}</li>`).join("")}</ul>
   <p class="pg-h">${L("These don’t cut out well","Estas no se recortan bien")}</p><div class="pg-no">${no.map(x=>`<figure>${pic(...x)}</figure>`).join("")}</div>
   <footer><button type="button" class="btn" data-a="go">${L("Take or pick a photo","Tomar o escoger una foto")}</button></footer><p class="ph-help drop-hint">${L("Or drop one here.","O suelta una aquí.")}</p></div>`;
  document.body.append(d);d.showModal();d.scrollTop=0;const shut=()=>{if(d.open)d.close();d.remove();};d.addEventListener("close",()=>d.remove());
  d.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;if(b.dataset.a==="close")return shut();choose(d,f=>{told=true;shut();got(f);});});}
function pick(slot,done){const got=f=>open(slot,f,null,done),f0=dropped(),p=S.pics[slot.k],h=p&&window.HHHeads&&HHHeads.now(p.url);if(f0)return got(f0);if(headSlot(slot)&&(!told||h&&(h.egg||h.weak)))guide(slot,got);else choose(document.body,got);}
let dlg=null;
/* page: a head that is already in the book, opened from one of its pages. {own: this page has a photo of its own}. done(photo, true) = for this page only */
async function open(slot,file,crop,done,drop,page){
  if(dlg)return;const d=dlg=document.createElement("dialog");const HEAD=slot.aim==="head",HOOD=slot.aim==="hood";d.className="ph-dlg"+(slot.oval?" oval":"")+(HEAD?" hd":"");d.setAttribute("aria-label",L("Fit your photo","Acomoda tu foto"));
  d.innerHTML=`<form method="dialog" class="ph-in"><header><b>${page?L("Change the headshot","Cambiar la foto de la cara"):L("Fit your photo","Acomoda tu foto")}</b><button type="button" class="ph-x" data-a="close" aria-label="${L("Cancel","Cancelar")}">×</button></header>
   <div class="ph-stage" tabindex="0" role="application" aria-label="${L("Drag to move the photo. Arrow keys move it, plus and minus zoom.","Arrastra para mover la foto. Las flechas la mueven, más y menos la acercan.")}"><img alt="" draggable="false"><i></i></div>
   ${HEAD?`<div class="ph-head"><span class="ph-now" aria-hidden="true"><img alt="" hidden></span><p><span>${L("This is the head, cut out.","Así queda la cabeza, recortada.")} </span><button type="button" class="linkish" data-a="guide">${L("What photo works?","¿Qué foto funciona?")}</button></p></div>`:""}
   <p class="ph-help">${HEAD?"":slot.oval?L("Fill the oval with the face, chin to hairline. Drag to move, pinch or slide to zoom.","Llena el óvalo con la cara, de la barbilla al pelo. Arrastra para mover, pellizca o desliza para acercar."):L("Drag to move it. Pinch or slide to zoom.","Arrastra para moverla. Pellizca o desliza para acercar.")}</p>
   <div class="ph-tools"><span aria-hidden="true">−</span><input type="range" min="0" max="100" value="0" aria-label="Zoom"><span aria-hidden="true">+</span><button type="button" class="btn ghost" data-a="turn">${L("Turn","Girar")}</button></div>
   ${HOOD?`<label class="ph-tools ph-tilt"><small>Tilt</small><input type="range" min="-60" max="60" value="0" step="1" aria-label="Tilt the face"></label>`:""}
   <p class="ph-say" aria-live="polite"></p>
   ${!HEAD||slot.plain?"":`<div class="ph-hair" hidden><button type="button" class="btn ghost" data-a="hair">${L("Try cartoon hair","Probar pelo de caricatura")}</button><div hidden><div class="hr-s" role="group" aria-label="${L("Hair","Pelo")}"></div><div class="hr-c" role="group" aria-label="${L("Hair color","Color de pelo")}"></div></div></div>`}
   ${drop?`<button type="button" class="linkish ph-drop" data-a="drop">${page?L("Use the same photo as the other pages","Usar la misma foto que en las demás páginas"):L("Take this photo out","Quitar esta foto")}</button>`:""}
   ${page?`<footer class="ph-each"><button type="button" class="btn ghost" data-a="here">${L("Only on this page","Solo en esta página")}</button><button type="button" class="btn" data-a="ok">${L("Use it on every page","Usarla en todas")}</button></footer>`:`<footer><button type="button" class="btn ghost" data-a="other">${L("Pick another","Escoger otra")}</button><button type="button" class="btn" data-a="ok">${L("Use this photo","Usar esta foto")}</button></footer>`}</form>`;if(page)d.querySelector(".ph-stage").insertAdjacentHTML("beforebegin",`<button type="button" class="btn ghost ph-new" data-a="other">${L("Pick a new photo","Escoger otra foto")}</button>`);
  document.body.append(d);d.showModal();
  const st=d.querySelector(".ph-stage"),pic=st.querySelector("img"),zr=d.querySelector("input[type=range]"),say=d.querySelector(".ph-say"),hereb=d.querySelector('[data-a="here"]')||{},okb=d.querySelector('[data-a="ok"]'),R=slot.ratio;
  const P=new Map();let soft=null,im=null,rot=0,z=1,cx=.5,cy=.5,most=slot.aim?14:5,tm=null,busy=false,mine=file,aside=false,hair="",tilt=0,less=1,made=null,turn=0;
  const tr=d.querySelector(".ph-tilt input"),help=d.querySelector(".ph-help"),now=d.querySelector(".ph-now img");
  const fit=()=>{const m=getComputedStyle(d.querySelector(".ph-in")),w=d.clientWidth-parseFloat(m.paddingLeft)-parseFloat(m.paddingRight),h=Math.max(150,innerHeight-((innerWidth<560?330:380)+(HEAD?125:HOOD?45:0)+(drop?44:0)+(page?52:0)));const bw=Math.floor(Math.min(w,h*R));st.style.width=bw+"px";st.style.height=Math.round(bw/R)+"px";};
  /* the crop: cx, cy is its middle and z how far in; z 1 is the largest crop that fits the photo */
  const full=(W,H)=>HOOD?Math.min(W,H)*R:Math.min(W,H*R);
  const rect=()=>{const [W,H]=turned(im,rot),bw=full(W,H)/z,w=bw/W,h=bw/R/H;const mx=HOOD?bw/R/W/2:w/2;/* room to tilt */cx=Math.max(mx,Math.min(1-mx,cx));cy=Math.max(h/2,Math.min(1-h/2,cy));return Object.assign({x:cx-w/2,y:cy-h/2,w,h,rot},HOOD?{tilt,hood:true}:hair?{hair}:{});};
  const lay=()=>{if(!im)return;const c=rect(),[W,H]=turned(im,rot),bw=st.clientWidth,k=bw/(c.w*W);
    pic.style.width=im.naturalWidth*k+"px";pic.style.height=im.naturalHeight*k+"px";
    pic.style.transform=`${HOOD&&tilt?`translate(${bw/2}px,${bw/R/2}px) rotate(${tilt}deg) translate(${-bw/2}px,${-bw/R/2}px) `:""}translate(${-c.x*W*k}px,${-c.y*H*k}px) ${rot===90?`translate(${W*k}px,0)`:rot===180?`translate(${W*k}px,${H*k}px)`:rot===270?`translate(0,${H*k}px)`:""} rotate(${rot}deg)`;
    zr.value=Math.round(100*Math.log(z/less)/Math.log(most/less));if(tr)tr.value=tilt;clearTimeout(tm);tm=setTimeout(judge,160);};
  const judge=()=>{if(!im)return;const v=check(im,rect(),slot);if(HOOD&&aside&&v.level<2){v.level=1;v.text="This face looks to the side, so part of it would be missing. A photo from the front works better.";}if((HEAD||HOOD)&&v.level&&v.ppi<(slot.low||[0,200])[1])v.text=v.level>1?"The face is too small in this photo to print well. One taken closer will look better.":"This may print a little soft. A photo taken closer helps.";soft=v;say.textContent=v.text;say.dataset.level=v.level;if(HEAD){if(made&&made.head&&made.im===im&&made.key===JSON.stringify(rect()))verdict(made);show();}};
  /* a head for a cartoon player: what will stand on the shoulders, made by the same code as the page's */
  if(HEAD)help.textContent=L("Drag or zoom if it picked the wrong person.","Arrastra o acerca si escogió a otra persona.");
  /* ---- cartoon hair around the real face (Jian, Jan 2, 2027: real hair stays, cartoon hair is a choice). Not under a cap, a hood or a headscarf ---- */
  const hb=d.querySelector(".ph-hair"),NAMES=[["Braids","Trenzas"],["Two puffs","Dos pompones"],["Straight with bangs","Lacio con flequillo"],["Ponytail","Cola de caballo"],["Long and wavy","Largo y ondulado"],["Short bob","Melena corta"],["Short curls","Rizos cortos"],["Short and straight","Corto y lacio"],["Spiky","De punta"],["Short and wavy","Corto y ondulado"],["Very short","Muy corto"],["Big curls","Rizos grandes"]],TINTS=[["Black","Negro"],["Dark brown","Castaño oscuro"],["Brown","Castaño"],["Light brown","Castaño claro"],["Blond","Rubio"],["Red","Pelirrojo"],["Gray","Canoso"]];
  let hue=1,open1=!!hair,drew="";
  const hairUi=h=>{if(!hb)return;hb.hidden=!h||!!h.hat||h.hue===undefined&&!hair;if(hb.hidden){d.classList.remove("hairy");return;}if(!hair&&h.hue!==undefined)hue=h.hue;if(hair)hue=+hair.slice(3);const [t,x]=hb.children;t.hidden=open1;x.hidden=!open1;d.classList.toggle("hairy",open1);if(!open1)return;
    const S=x.firstChild,C=x.lastChild;if(drew!==""+hue){drew=""+hue;const sk=h.neck||[225,175,140];S.innerHTML=`<button type="button" data-hs="">${L("Real hair","Pelo real")}</button>`+HHHeads.hairs.map((k,i)=>`<button type="button" data-hs="${k}" aria-label="${L(...NAMES[i])}"></button>`).join("");C.innerHTML=HHHeads.hues.map((c,i)=>`<button type="button" data-hc="${i}" aria-label="${L(...TINTS[i])}" style="background:rgb(${c})"></button>`).join("");
      HHHeads.hairs.forEach((k,i)=>HHHeads.drawn(k,HHHeads.hues[hue],sk).then(c=>{const q=document.createElement("canvas"),m=Math.min(112/c.width,112/c.height);q.width=Math.round(c.width*m);q.height=Math.round(c.height*m);const g=q.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(c,0,0,q.width,q.height);const b=S.children[i+1];if(b)b.replaceChildren(q);}).catch(()=>{}));}
    for(const b of S.children)b.setAttribute("aria-pressed",b.dataset.hs===hair.slice(0,2));for(const b of C.children)b.setAttribute("aria-pressed",+b.dataset.hc===hue);C.hidden=!hair;};
  if(hb)hb.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!im)return;if(b.dataset.a==="hair"){open1=true;if(made&&made.head)hairUi(made.head);const f=hb.querySelector(".hr-s button");if(f)f.focus({preventScroll:true});hb.scrollIntoView({block:"nearest"});return;}
    if(b.dataset.hs!==undefined)hair=b.dataset.hs&&b.dataset.hs+"-"+hue;else if(hair)hair=hair.slice(0,3)+b.dataset.hc;else return;const q=b.dataset.hs!==undefined?`[data-hs="${b.dataset.hs}"]`:`[data-hc="${b.dataset.hc}"]`;if(made&&made.head)hairUi(made.head);const f=hb.querySelector(q);if(f)f.focus({preventScroll:true});show();});
  const show=async()=>{if(P.size||!im)return;const c=rect(),key=JSON.stringify(c),t=++turn;if(made&&made.key===key&&made.im===im)return;/* nothing goes into the book before we have seen the cut */okb.disabled=hereb.disabled=true;say.dataset.level=0;say.textContent=L("Cutting out the head…","Recortando la cabeza…");const n=im,u=await cut(n,c);if(t!==turn||dlg!==d){URL.revokeObjectURL(u);return;}if(made&&!made.used)URL.revokeObjectURL(made.url);const m=made={key,im:n,url:u};
    now.parentNode.classList.add("wait");let h=null;try{await heads();h=await HHHeads.get(u);}catch(e){}if(dlg!==d||made!==m||t!==turn)return;if(P.size){m.key="";return;}now.parentNode.classList.remove("wait");if(!h)h={egg:"no model"};m.head=h;now.hidden=!h.src||!!h.egg;now.closest(".ph-head").classList.toggle("none",!!h.egg);if(h.src)now.src=h.src;verdict(m);};
  /* never a round head: no cut, no photo in the book. A cut with something wrong can still go in, but another photo is the easier button */
  const mend=["one side long","not all in the photo","somebody behind","two faces"];
  const verdict=m=>{const h=m.head;if(hb&&!h.egg&&!h.hat&&mend.includes(h.weak))open1=true;hairUi(h.egg?null:h);const bad=h.egg||(h.weak==="hood"?"":h.weak);okb.disabled=hereb.disabled=!!h.egg;
    if(bad){say.dataset.level=h.egg?2:1;say.textContent=why(bad)+(hb&&!hair&&!h.egg&&!h.hat&&mend.includes(bad)?L(" Or give them cartoon hair.", " O ponle pelo de caricatura."):"");}else if(h.weak==="hood"&&!soft.level){say.dataset.level=1;say.textContent=L("The hood comes along. Hood down looks better. A headscarf is fine as it is.","La capucha también sale. Sin capucha queda mejor. Un velo está bien así.");}
    else{say.dataset.level=soft.level;say.textContent=soft.level?soft.text:h.hair?L("The real face with cartoon hair. Ready for the book.","La cara real con pelo de caricatura. Lista para el libro."):h.twin/* heads.js filled the side where the hair was behind the shoulder */?L("The hair was in front on one side only, so we matched the other side to it.","El pelo estaba por delante solo de un lado, así que igualamos el otro."):L("A clean cut. Good photo.","Recorte limpio. Buena foto.");}
    const again=!!bad||soft.level>1,ob=d.querySelector('[data-a="other"]');ob.classList.toggle("ghost",!again);okb.classList.toggle("ghost",again);if(!page)okb.textContent=bad&&!h.egg?L("Use it anyway","Usarla de todos modos"):L("Use this photo","Usar esta foto");};
  /* from the screen into the tilted photo */
  const un=(x,y)=>{const t=HOOD?-tilt*Math.PI/180:0;return [x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];};
  const zoom=(nz,px,py)=>{if(!im)return;const a=rect();nz=Math.max(less,Math.min(most,nz));/* keep the spot under the fingers where it is */
    let fx=px===undefined?.5:px,fy=py===undefined?.5:py;[fx,fy]=un(fx-.5,fy-.5).map(v=>v+.5);const gx=a.x+a.w*fx,gy=a.y+a.h*fy,q=z/nz;z=nz;cx=gx+a.w*q*(.5-fx);cy=gy+a.h*q*(.5-fy);lay();};
  const move=(dx,dy)=>{const c=rect();[dx,dy]=un(dx,dy);cx-=dx/st.clientWidth*c.w;cy-=dy/st.clientHeight*c.h;lay();};
  async function take(f,c){if(HEAD&&c&&c.oval)c=null;/* a round face from before is cut out now */okb.disabled=hereb.disabled=true;say.textContent="";say.dataset.level=0;im=null;pic.removeAttribute("src");
    try{const n=await load(f);if(dlg!==d)return;if(!c&&slot.aim){c=await(HEAD?aimHead(n):HOOD?aimHood(n,R):aimFace(n,R)).catch(()=>null);if(dlg!==d)return;}tilt=c&&c.tilt||0;hair=HEAD&&c&&c.hair||"";open1=!!hair;drew="";aside=!!(c&&c.side);if(HEAD&&now)now.hidden=true;im=n;mine=f;pic.src=n.src;rot=c?c.rot||0:0;z=1;cx=.5;
      const [W,H]=turned(im,rot);cy=H*R>W*1.15?.38:.5;/* in a tall photo the faces are usually above the middle */
      if(!c&&slot.air){const f=await aimFace(im,W/H>1?1:Math.min(1,R)).catch(()=>null);if(dlg!==d)return;/* some air above the hair, when the face is found */if(f){let w=Math.min(W,H*R)/W;/* side: where across the picture the face belongs, when something stands on the other side */if(slot.side){const fx=f.x+f.w/2,want=Math.min(w,fx/slot.side,(1-fx)/(1-slot.side));z=Math.max(1,Math.min(1.35,w/want));w/=z;cx=fx+(.5-slot.side)*w;}const h=w*W/R/H,top=f.y-.12*f.h;cy=Math.max(h/2,Math.min(cy,top+h/2));}}
      if(c){cx=c.x+c.w/2;cy=c.y+c.h/2;z=Math.max(less,Math.min(most,full(W,H)/W/c.w));}
      okb.disabled=hereb.disabled=HEAD;fit();lay();}
    catch(e){say.dataset.level=2;say.textContent=L("We couldn't open that file. Try a JPEG or PNG photo.","No pudimos abrir ese archivo. Prueba con una foto JPEG o PNG.");}}
  let was=null;const two=()=>{const [a,b]=[...P.values()],r=st.getBoundingClientRect();return {t:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI,d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:((a.x+b.x)/2-r.left)/r.width,y:((a.y+b.y)/2-r.top)/r.height};};
  st.addEventListener("pointerdown",e=>{if(e.button)return;e.preventDefault();st.focus({preventScroll:true});try{st.setPointerCapture(e.pointerId);}catch(x){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});was=P.size===2?two():null;});
  st.addEventListener("pointermove",e=>{const p=P.get(e.pointerId);if(!p||!im)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(P.size===1)move(dx,dy);else if(P.size===2&&was){const n=two(),r=st.getBoundingClientRect();move((n.x-was.x)*r.width,(n.y-was.y)*r.height);zoom(z*n.d/was.d,n.x,n.y);if(HOOD){const q=((n.t-was.t+540)%360)-180;tilt=Math.max(-60,Math.min(60,tilt+q));lay();}was=n;}});
  ["pointerup","pointercancel","lostpointercapture"].forEach(t=>st.addEventListener(t,e=>{if(!P.delete(e.pointerId))return;was=P.size===2?two():null;if(HEAD&&!P.size)lay();}));
  st.addEventListener("wheel",e=>{e.preventDefault();const r=st.getBoundingClientRect();zoom(z*Math.exp(-e.deltaY*.0022),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);},{passive:false});
  st.addEventListener("keydown",e=>{const m={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(!im)return;if(m){e.preventDefault();move(...m);}else if(e.key==="+"||e.key==="="){e.preventDefault();zoom(z*1.12);}else if(e.key==="-"){e.preventDefault();zoom(z/1.12);}});
  zr.addEventListener("input",()=>zoom(less*Math.pow(most/less,zr.value/100)));if(tr)tr.addEventListener("input",()=>{tilt=+tr.value;lay();});
  const shut=()=>{if(dlg!==d)return;dlg=null;if(made&&!made.used)URL.revokeObjectURL(made.url);removeEventListener("resize",size);clearTimeout(tm);if(d.open)d.close();d.remove();},size=()=>{fit();lay();};
  addEventListener("resize",size);d.addEventListener("close",shut);d.addEventListener("submit",e=>e.preventDefault());
  d.addEventListener("click",async e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;
    if(a==="close")shut();
    else if(a==="drop"){shut();drop();}
    else if(a==="turn"&&im){rot=(rot+90)%360;[cx,cy]=[1-cy,cx];lay();}
    else if(a==="other")choose(d,f=>take(f,null));
    else if(a==="guide")guide(slot,f=>take(f,null));
    else if((a==="ok"||a==="here")&&im&&!busy){busy=true;okb.disabled=hereb.disabled=true;const c=rect();try{const v=check(im,c,slot),ready=made&&made.im===im&&made.key===JSON.stringify(c)&&made.url,url=ready||await cut(im,c);if(ready)made.used=true;shut();done({file:mine,name:mine.name||"",crop:c,url,src:im.src,level:v.level,text:v.text},a==="here");}catch(x){busy=false;okb.disabled=hereb.disabled=false;say.dataset.level=2;say.textContent=L("That didn't work. Try another photo.","No funcionó. Prueba con otra foto.");}}});
  fit();await take(file,crop);
}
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
const put=k=>p=>{const o=S.pics[k];if(o)URL.revokeObjectURL(o.url);S.pics[k]=p;save();tell();share(k);};
window.HHPhotos={
  /* words and photos change places: [[from, to]], "" = gone */
  move(pairs){const P={},W={};pairs.forEach(([a,b])=>{const p=S.pics[a];if(p){if(b)P[b]=p;else URL.revokeObjectURL(p.url);}if(b&&S.words[a])W[b]=S.words[a];});pairs.forEach(([a])=>{delete S.pics[a];delete S.words[a];});Object.assign(S.pics,P);Object.assign(S.words,W);save();tell();},
  faces:see,why,borrow,egg,peek,bring,use,pick,cropCanvas,check,load,
  get:k=>S.pics[k],words:k=>S.words[k]||"",sealed:k=>!!S.sealed[k],
  seal(o){Object.assign(S.sealed,o);save();tell();},
  unseal(keys){keys.forEach(k=>{if(S.sealed[k]){S.words[k]=S.sealed[k];delete S.sealed[k];}});save();tell();},
  setWords(slot,t){t=(slot.multi?String(t).replace(/[^\S\n]+/g," ").replace(/\n{3,}/g,"\n\n"):String(t).replace(/\s+/g," ")).slice(0,slot.max);if(t.trim())S.words[slot.k]=t;else delete S.words[slot.k];save();tell();},
  /* now: the words the page shows when the parent hasn't written any */
  write(slot,now){write(slot,now,t=>this.setWords(slot,t));},
  /* tap on a spot: a new photo, or the same one opened again to move it */
  tap(slot){const p=S.pics[slot.k],f=p&&dropped();p?open(slot,f||p.file,f?null:p.crop,put(slot.k),()=>this.remove(slot.k)):pick(slot,put(slot.k));},
  /* the head on page `at`: move it, or take another photo, for the whole book or for this page alone */
  head(slot,at){/* "m:7": the head of person m (site.js, whoOn) */const w=/^([a-z]):(.*)$/.exec(at),b=w?"front-"+w[1]:"front",k=`${b}-at-${w?w[2]:at}`,own=S.pics[k],p=own||S.pics[b];if(!p)return this.tap(slot);const f=dropped();
    open(slot,f||p.file,f?null:p.crop,(n,here)=>{if(here)return put(k)(n);for(const q in S.pics)if(q.startsWith(b+"-at-")){if(S.pics[q].url!==n.url)URL.revokeObjectURL(S.pics[q].url);delete S.pics[q];}put(b)(n);},own?()=>this.remove(k):null,{own:!!own});},
  change(slot){pick(slot,put(slot.k));},
  /* several photos picked at once (assets/quick.js): no cropper opens, the largest crop goes in and a tap on the photo moves it */
  async place(slot,file){const im=await load(file),R=slot.ratio,W=im.naturalWidth,H=im.naturalHeight,bw=Math.min(W,H*R),w=bw/W,h=bw/R/H,cy=H*R>W*1.15?.38:.5,crop={x:(1-w)/2,y:Math.max(0,Math.min(1-h,cy-h/2)),w,h,rot:0},v=check(im,crop,slot);
    put(slot.k)({file,name:file.name||"",crop,url:await cut(im,crop),src:im.src,level:v.level,text:v.text});},
  /* a photo with a crop that is known already: a head out of the team photo (assets/team-photo.js) */
  async lay(slot,file,crop){const im=await load(file),v=check(im,crop,slot);put(slot.k)({file,name:file.name||"",crop,url:await cut(im,crop),src:im.src,level:v.level,text:v.text});},
  remove(k){const p=S.pics[k];if(!p)return;URL.revokeObjectURL(p.url);delete S.pics[k];save();tell();const s=S.slots.find(x=>x.k===k);share(s&&s.same&&S.pics[s.same]?s.same:k);},
  fit:(slot,file,done)=>open(slot,file,null,done),
  /* what an order needs so the print file matches: the original's file name and its crop */
  order:()=>({photos:Object.fromEntries(Object.entries(S.pics).map(([k,p])=>[k,Object.assign({src:p.name,crop:p.crop},p.same?{same:p.same}:{})])),words:Object.fromEntries(Object.entries(Object.assign({},S.words,S.sealed)).map(([k,t])=>[k,t.trim()]))})};
})();
