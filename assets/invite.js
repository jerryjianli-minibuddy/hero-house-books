/* Free birthday invitation (Jian, Dec 30, 2026: "A free invitation to text or print, with the child's face in a scene from their book and our name small in the corner").
   One picture, 5 x 7 in at 300 points an inch, drawn on a canvas on the visitor's own device: the cover drawing of the book for that age, their own cut-out head, and the party. Nothing is sent to us.
   site.js gives the parts that put a head on a drawn body (HHInvite), so it sits the same way as on the book. */
/* The thank-you card (party-thanks.html, <body data-card="thanks">; Jian approved it Dec 31, 2026) is the same picture with other words: for one guest by name, or for everybody. */
(function(){
const TY=document.body.dataset.card==="thanks",H=window.HHInvite;if(!H||!window.HHPhotos)return;
const {G,root,NM,giftUrl}=H,W=1500,HT=2100,CUT=1436,INK="#2b2420",PAPER="#fffaf0";
/* per age: where the headline may stand (hundredths of the cover, from the top), its color, and a line about whoever is in that picture. down = how far the drawing moves down to make room */
const A={1:{to:30,ink:"#33190f",font:"Fraunces",line:"The mice have been warned."},
  2:{to:20.5,ink:"#3a1810",line:"There will be candles. Nobody help."},
  3:{to:33,ink:"#a3262c",font:"Fraunces",line:"There will be cake. Why? Excellent question."},
  4:{to:31,ink:"#1b1a1f",line:"The goose has already started announcing it."},
  5:{to:24.5,ink:"#3d2333",line:"Knock twice. A rhino will get the door."},
  6:{to:29,ink:"#fff8ea",line:"Five monsters helped plan this. Sorry in advance."},
  7:{to:33,ink:"#a8301f",line:"Please come. The snail set out on Tuesday."},
  8:{to:21,ink:"#26334d",font:"Source Serif 4",line:"Kindly do not touch the cake until told."},
  9:{to:20,ink:"#ffd76a",glow:"#14294c",line:"The crowd is on its feet. Come and join it."},
  10:{to:9,down:13,ink:"#fff6e6",line:"Quiet on the set. Never mind, it's a party."}};
const THANKS={1:"The mice say you were an excellent guest.",2:"The octopus would like to shake your hand. Eight times.",3:"Why was it so good? Because you were there.",4:"The goose has told the whole street you came.",5:"Knock any time. A rhino will get the door.",6:"Five monsters take credit for the party. It was you.",7:"The snail just got here. He's sorry he missed you.",8:"The museum has put you on its list of treasures.",9:"The crowd is still cheering. That part is for you.",10:"The award for best guest goes to you."};if(TY)for(const n in A)A[n].line=THANKS[n];
const slot={k:"front",ratio:1,aim:"head",inch:4,must:true,name:"Their face"};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const qs=new URLSearchParams(location.search),S={age:A[+qs.get("age")]?+qs.get("age"):4,name:NM.name(),day:"",time:"",place:"",rsvp:"",line:null,guest:"",note:"I’m so glad you came to my birthday."};
const GHOST={day:"Saturday, June 13",time:"2 to 4 PM",place:"Our backyard, 12 Maple Street",rsvp:"Text Dana by June 6"};
const book=()=>G.find(g=>g.id===H.ageBooks[S.age][0]),$=id=>document.getElementById(id);
const line=()=>S.line===null?A[S.age].line:S.line.trim(),who=()=>S.name.trim(),guest=()=>S.guest.trim(),head=()=>TY?`Thank you${guest()?", "+guest():""}!`:`${who()||"Your kid"} is turning ${S.age}!`,from=()=>`${who()||"Your kid"}, now ${S.age}`;
const day=()=>{const p=S.day.split("-").map(Number);return p.length===3&&p[0]>1900?new Date(p[0],p[1]-1,p[2]).toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}):"";};
const F=TY?[["name","Who is it from?","text",28,"Their first name"],["guest","Who is it for? <small>(leave it empty for everybody)</small>","text",28,"Priya"],["note","Your words","text",110,""]]:[["name","Their first name","text",28,""],["day","The day","date",0,""],["time","The time","text",30,GHOST.time],["place","The place","text",120,GHOST.place],["rsvp","How to answer you <small>(if you like)</small>","text",60,GHOST.rsvp]];

$("app").innerHTML=`<div class="wrap">
 <section class="hero rv-hero"><div class="stack"><span class="eyebrow">Free, with or without a book</span><h1>${TY?"A thank-you card with their own face in it":"A birthday invitation with their own face in it"}</h1>
  <p class="lede">${TY?"One photo and a name. Then text it to everybody who came, or print it. Change the name for the next guest.":"One photo, a day and a place. Then text it to the group or print it. The animals come with it."}</p></div></section>
 <section class="rv-grid iv-grid"><form class="panel" id="iv-form" onsubmit="return false"><h2 class="iv-h">${TY?"Make the card":"Make the invitation"}</h2>
  <fieldset class="iv-ages"><legend>${TY?"How old are they now?":"How old are they turning?"}</legend>${Object.keys(A).map(n=>`<label><input type="radio" name="age" value="${n}"${+n===S.age?" checked":""}><span>${n}</span></label>`).join("")}</fieldset>
  <div class="iv-ph"><button type="button" class="btn" id="iv-photo"></button><p class="notice">Looking at the camera, with all of the hair in the picture. It stays on this device.</p></div>
  ${F.map(([k,l,t,m,p])=>`<label class="fld"><span>${l}</span><input type="${t}" id="iv-${k}"${m?` maxlength="${m}"`:""} autocomplete="off"${p?` placeholder="${esc(p)}"`:""} value="${esc(S[k])}"></label>`).join("")}
  <label class="fld"><span>${TY?"The line from the animals":"The line above the day"}</span><input type="text" id="iv-line" maxlength="70" autocomplete="off" value="${esc(line())}"></label></form>
  <div class="rv-stage iv-stage"><canvas id="iv-card" width="${W}" height="${HT}" role="img"></canvas><p class="notice" id="iv-eg"></p>
   <div class="iv-acts" id="iv-acts"></div><p class="notice iv-say" id="iv-say" role="status"></p></div></section>
 <section class="iv-book" id="iv-book"></section></div><div id="iv-print" aria-hidden="true"></div><style>@page{size:letter landscape;margin:.5in}</style>`;

/* ---------- drawing ---------- */
const pics={},pic=u=>pics[u]||(pics[u]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{delete pics[u];no(new Error("picture"));};i.src=u;}));
const logo=()=>pics.logo||(pics.logo=fetch(`${root}assets/logo/logo-stacked-color.svg`).then(r=>r.text()).then(t=>pic(URL.createObjectURL(new Blob([t.replace("<svg ",'<svg width="580" height="340" ')],{type:"image/svg+xml"})))).catch(()=>null));
const fonts=f=>Promise.all([`700 100px "Bricolage Grotesque"`,`600 100px "${f}"`,`500 60px "Caveat"`,`400 50px "Source Serif 4"`,`600 50px "Source Serif 4"`].map(x=>document.fonts.load(x).catch(()=>0)));
const heads=()=>window.HHHeads?Promise.resolve():pics.heads||(pics.heads=new Promise((ok,no)=>{const s=document.createElement("script");s.src=document.querySelector('script[src*="/site.js"]').src.replace("site.js","heads.js");s.onload=ok;s.onerror=()=>{delete pics.heads;s.remove();no(new Error("heads"));};document.head.append(s);}));
async function face(g){window.HHLine=g.sticker?"sticker":true;const p=HHPhotos.get("front");if(!p)return H.tone(Object.assign({eg:true},g.face,{src:`${root}assets/books/${g.id}/${g.face.src}.webp`},g.face.rim?{rim:`${root}assets/books/${g.id}/${g.face.rim}.webp`}:{}));
  await heads();window.HHLine=g.sticker?"sticker":true;return H.tone(await HHHeads.get(p.url));}
/* the words in as few lines as fit, as big as they fit */
function lines(x,t,font,w,h,most,least,lead,max){const words=t.split(/\s+/).filter(Boolean);for(let z=most;z>=least;z-=2){x.font=font(z);const l=[];for(const q of words){const n=l.length?l[l.length-1]+" "+q:q;if(l.length&&x.measureText(n).width<=w)l[l.length-1]=n;else l.push(q);}
    if(z-2<least||l.length*z*lead<=h&&l.length<=max&&l.every(v=>x.measureText(v).width<=w)){
      /* no single short word alone on the last line, when it can be shared out better */
      if(l.length===2){const all=l.join(" ").split(" ");let best=l,b=Math.abs(x.measureText(l[0]).width-x.measureText(l[1]).width);for(let i=1;i<all.length;i++){const u=[all.slice(0,i).join(" "),all.slice(i).join(" ")],m=u.map(v=>x.measureText(v).width);if(Math.max(...m)<=w&&Math.abs(m[0]-m[1])<b){b=Math.abs(m[0]-m[1]);best=u;}}return {z,l:best};}
      return {z,l};}}return {z:least,l:[t]};}
async function scene(x,g,d,a){const base=`${root}assets/books/${g.id}/`,p=Object.assign({},g.kids&&g.kids.cover,g.sample.spreads[0][0]),b=p.kid,down=Math.round((a.down||0)/100*W);
  const [bg,top,hd,rim]=await Promise.all([pic(base+"cover.webp"),p.kidTop?pic(base+"cover-top.webp"):null,pic(d.src),d.rim&&p.kidBk?pic(d.rim):null]);
  const c=document.createElement("canvas");c.width=c.height=W;const q=c.getContext("2d"),u=W/100;q.imageSmoothingQuality="high";
  /* the skin lies behind the drawing and shows through its holes: darker under the chin */
  q.fillStyle=d.tone||"#e9bb95";q.fillRect(0,0,W,W);
  if(d.neck){const n=(k,o)=>`rgba(${d.neck.map(v=>Math.round(v*k)).join()},${o})`,w=b[2]-b[0],h=b[3]-b[1];q.save();q.translate((b[0]+b[2])/2*u,(b[3]+h*.05)*u);q.scale(w*.62*u,h*.3*u);const r=q.createRadialGradient(0,0,0,0,0,1);r.addColorStop(.12,n(.7,1));r.addColorStop(.48,n(.88,1));r.addColorStop(1,d.tone);q.fillStyle=r;q.beginPath();q.arc(0,0,1,0,7);q.fill();q.restore();}
  q.drawImage(bg,0,0,W,W);
  const [l,t,w,h]=H.spot(d,b,1).match(/-?[\d.]+(?=%)/g).map(v=>v*u),s=H.fill(d,b,1,p.kidTop),nk=/<path fill="([^"]+)" d="([^"]+)"/.exec(s),cut=/clip-rule="evenodd" d="([^"]+)"/.exec(s);
  /* a sticker: the white edge around the hair lies behind the drawn body */
  if(rim){q.save();const m=new Path2D();for(const c of p.kidBk.split(";"))m.addPath(new Path2D("M"+c.replace(/%/g,"").split(",").join("L")+"Z"),new DOMMatrix([u,0,0,u,0,0]));q.clip(m);q.drawImage(rim,l,t,w,h);q.restore();}
  if(nk){q.save();q.translate(l,t);q.scale(w/100,h/100);q.fillStyle=nk[1];q.fill(new Path2D(nk[2]));q.restore();}
  q.save();if(cut){const m=new Path2D();m.addPath(new Path2D(cut[1]),new DOMMatrix([w,0,0,h,l,t]));q.clip(m,"evenodd");}q.drawImage(hd,l,t,w,h);q.restore();
  if(p.kidTop){q.save();q.scale(u,u);q.fillStyle=d.tone||"#e9bb95";q.fill(new Path2D(p.kidTop));q.restore();q.drawImage(top,0,0,W,W);}
  if(down)x.drawImage(c,0,0,W,4,0,0,W,down+2);x.drawImage(c,0,down);return p;}
async function draw(cv){const g=book(),a=A[S.age],[d,,lg]=await Promise.all([face(g),fonts(a.font||"Fraunces"),logo()]),o=document.createElement("canvas");o.width=W;o.height=HT;const x=o.getContext("2d");x.imageSmoothingQuality="high";
  const p=await scene(x,g,d,a),accent=S.age===1?"#b3402f":S.age===6||S.age===9?"#b3261e":p.bday[3];
  x.textAlign="center";x.textBaseline="alphabetic";
  /* headline, in the free part of the cover drawing */
  const y0=.045*W,y1=(a.to+(a.down||0))/100*W,wt=a.font?600:700,ff=z=>`${wt} ${z}px "${a.font||"Bricolage Grotesque"}", sans-serif`,q=lines(x,head(),ff,W*.88,y1-y0,196,64,1.04,3);
  x.font=ff(q.z);x.fillStyle=a.ink;if(a.glow){x.shadowColor=a.glow;x.shadowBlur=26;}
  let y=y0+(y1-y0-q.l.length*q.z*1.04)/2+q.z*.8;for(const v of q.l){x.fillText(v,W/2,y);y+=q.z*1.04;}x.shadowBlur=0;x.shadowColor="transparent";
  /* the party, on paper */
  x.fillStyle=PAPER;x.fillRect(0,CUT,W,HT-CUT);x.fillStyle=accent;x.fillRect(0,CUT,W,12);
  const dy=TY?"":day(),rows=(TY?[[S.note.trim(),"",z=>`700 ${z}px "Bricolage Grotesque", sans-serif`,84,3,INK,18],[line(),"",z=>`500 ${z}px "Caveat", cursive`,84,2,accent,26],[from(),!who(),z=>`600 ${z}px "Source Serif 4", serif`,66,1,INK,0]]:[[line(),"",z=>`500 ${z}px "Caveat", cursive`,88,1,accent,26],[dy||GHOST.day,!dy,z=>`700 ${z}px "Bricolage Grotesque", sans-serif`,100,1,INK,8],[S.time.trim()||GHOST.time,!S.time.trim(),z=>`600 ${z}px "Source Serif 4", serif`,70,1,INK,14],
    [S.place.trim()||GHOST.place,!S.place.trim(),z=>`400 ${z}px "Source Serif 4", serif`,62,2,INK,14],[S.rsvp.trim(),"",z=>`400 ${z}px "Source Serif 4", serif`,54,2,INK,0]]).filter(r=>r[0])
    .map(([t,gh,f,z,n,c,gap])=>({f,c,gap,gh,...lines(x,t,f,W*.86,1e4,z,34,1.14,n)}));
  const lowest=HT-120,room=lowest-(CUT+12),need=rows.reduce((s,r)=>s+r.l.length*r.z*1.14+r.gap,0),k=Math.min(1,(room-50)/need);let v=CUT+12+(room-need*k)/2+14;
  for(const r of rows){const z=r.z*k;x.font=r.f(z);x.fillStyle=r.c;x.globalAlpha=r.gh?.38:1;for(const t of r.l){v+=z*1.14;x.fillText(t,W/2,v-z*.3);}v+=r.gap*k;}x.globalAlpha=1;
  if(lg)x.drawImage(lg,W-44-150,HT-36-88,150,88);
  return {o,d};}

/* ---------- the page ---------- */
let turn=0,ready=null,url="";const cv=$("iv-card"),say=(t,bad)=>{$("iv-say").textContent=t;$("iv-say").classList.toggle("bad",!!bad);};
const text=()=>TY?[head(),S.note.trim(),line(),from()].filter(Boolean).join(" "):[head(),line(),day(),S.time.trim(),S.place.trim(),S.rsvp.trim()].filter(Boolean).join(" ").replace(/([^.!?]) (?=[A-Z0-9])/g,"$1 ");
async function show(){const t=++turn;ready=null;const own=HHPhotos.get("front");$("iv-photo").textContent=own?"Move or change the photo":"Add one photo of their face";cv.classList.add("wait");
  $("iv-eg").textContent=own?"":"That's an example face. Yours goes there.";
  let r;try{r=await draw();}catch(e){if(t===turn){cv.classList.remove("wait");say("The picture didn't load. Check your connection and try again.",true);}return null;}if(t!==turn)return null;
  cv.getContext("2d").drawImage(r.o,0,0);cv.classList.remove("wait");cv.setAttribute("aria-label",`${TY?"The card":"The invitation"}. ${text()}`);
  /* made right away: a phone only opens its share sheet straight after the tap */
  const f=await new Promise(ok=>r.o.toBlob(ok,"image/jpeg",.93));if(t!==turn)return null;return ready=new File([f],(TY?`Thank you ${guest()} from ${who()||"us"}`:`${who()||"Birthday"} is turning ${S.age}`).replace(/[^\p{L}\p{N} '-]/gu,"").replace(/ +/g," ")+".jpg",{type:"image/jpeg"});}
let tm=0;const soon=()=>{ready=null;turn++;clearTimeout(tm);tm=setTimeout(show,180);};
function below(){const g=book();$("iv-book").innerHTML=`<p>The picture is from the cover of <a class="h-link" href="${giftUrl(g,null,null)}">${esc(g.name)}</a>, a book about the year they were ${S.age-1||"a baby"}. ${TY?"The card is free either way.</p><p>Is there a party first? <a class=\"h-link\" href=\"party-invitation.html\">Make the invitation</a>.":"It makes a good present. The invitation is free either way.</p><p>Already had the party? <a class=\"h-link\" href=\"party-thanks.html\">Make a thank-you card</a>."}</p>`;}
const share=(()=>{try{return !!(navigator.canShare&&navigator.canShare({files:[new File(["x"],"x.jpg",{type:"image/jpeg"})]}));}catch(e){return false;}})();
$("iv-acts").innerHTML=`${share?'<button type="button" class="btn" data-iv="send">Text it</button>':""}<button type="button" class="btn${share?" ghost":""}" data-iv="save">Save the picture</button><button type="button" class="btn ghost" data-iv="print">Print it</button>`;
/* an invitation or a card never goes out with our example in it */
function missing(){if(!HHPhotos.get("front"))return ["iv-photo","First, one photo of their face."];if(TY)return who()?S.note.trim()?null:["iv-note","Add a few words."]:["iv-name","Who is it from? Add the name."];for(const [k,t] of [["name","Whose birthday is it? Add the name."],["day","Add the day, or nobody comes."],["time","Add the time."],["place","Add the place, or they'll all go to the wrong house."]])if(!(k==="day"?day():S[k].trim()))return ["iv-"+k,t];return null;}
$("iv-acts").addEventListener("click",async e=>{const b=e.target.closest("[data-iv]");if(!b)return;const m=missing();if(m){say(m[1],true);$(m[0]).focus();return;}
  let f=ready;if(!f){clearTimeout(tm);say("One moment, we're drawing it.");f=await show();if(!f)return;say("");}
  if(b.dataset.iv==="send"){try{await navigator.share({files:[f]});}catch(x){if(x&&x.name!=="AbortError")say("Your phone didn't open the list. Tap once more, or save the picture and add it to your message.",true);}return;}
  URL.revokeObjectURL(url);url=URL.createObjectURL(f);
  if(b.dataset.iv==="save"){const l=document.createElement("a");l.href=url;l.download=f.name;document.body.append(l);l.click();l.remove();say("Saved. Add it to a message like any photo.");return;}
  $("iv-print").innerHTML=`<img src="${url}" alt=""><img src="${url}" alt="">`;await Promise.all([...$("iv-print").children].map(i=>i.decode().catch(()=>0)));say("Two fit on a sheet, each 5 × 7 inches.");window.print();});
$("iv-photo").addEventListener("click",()=>HHPhotos.tap(slot));document.addEventListener("hh-photo",()=>{say("");soon();});
$("iv-form").addEventListener("input",e=>{const t=e.target;say("");if(t.name==="age"){S.age=+t.value;if(S.line===null)$("iv-line").value=A[S.age].line;below();}else{const k=t.id.slice(3);S[k]=t.value;if(k==="name")NM.set(t.value);}soon();});
below();HHPhotos.book="invite";show();HHPhotos.use("invite",[slot]);
})();
