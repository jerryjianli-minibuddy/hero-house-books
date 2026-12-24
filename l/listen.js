/* The page the code in a printed book opens (l/#<key>). How the readings are made: tools/listen/README.md
   The file sits on the repository's "listen" branch, encrypted (AES-GCM). The key is only in the code, after #, a part browsers never send to any server.
   The file's name comes from the key by a one-way sum, so nobody can go from the list of files to a book. Nothing here is stored or sent.
   The key stays in the address: a phone reloads the page when it wakes up, and a family can keep the link.
   l/?s=<book>&n=<pairs of pages>&q=<pairs without words> plays the shop's own sample recordings instead (assets/voices). */
(()=>{
const $=i=>document.getElementById(i),REPO="jerryjianli-minibuddy/hero-house-books",q=new URLSearchParams(location.search);
const b64=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((s.length+3)%4)),c=>c.charCodeAt(0));
const say=(h,t)=>{$("player").hidden=true;$("msg").hidden=false;$("m-h").textContent=h;$("m-t").textContent=t;};
const txt=t=>new TextEncoder().encode(t);
async function book(){
  const m=/^#([\w-]{22})$/.exec(location.hash);
  if(!m){say("This link isn't complete","Please scan the code on the first page of your book again.");return null;}
  const key=b64(m[1]),name=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256",new Uint8Array([...txt("hh-listen"),...key]))).slice(0,12))).replace(/\+/g,"-").replace(/\//g,"_");
  const br=(q.get("b")||"listen").replace(/[^\w/-]/g,"");
  const r=await fetch(`https://raw.githubusercontent.com/${REPO}/${br}/${name}.bin`,{referrerPolicy:"no-referrer"});
  if(r.status===404){say("This book has no reading yet","Please try the code again later. Nothing is wrong with your book.");return null;}
  if(!r.ok)throw new Error("HTTP "+r.status);
  const b=new Uint8Array(await r.arrayBuffer());if(String.fromCharCode(...b.slice(0,4))!=="HHL1")throw new Error("not a reading");
  const k=await crypto.subtle.importKey("raw",key,"AES-GCM",false,["decrypt"]);
  const d=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(4,16),additionalData:txt("HHL1")},k,b.slice(16))),n=new DataView(d.buffer).getUint32(0);
  return Object.assign(JSON.parse(new TextDecoder().decode(d.slice(4,4+n))),{sound:new Blob([d.slice(4+n)],{type:"audio/mpeg"})});
}
/* the sample's recordings, one for each pair of pages, joined into one so the sound goes on when the phone's screen sleeps */
async function sample(id){
  const n=Math.min(60,+q.get("n")||0),quiet=(q.get("q")||"").split(".").filter(Boolean).map(Number),get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error("HTTP "+r.status);
    const b=new Uint8Array(await r.arrayBuffer());return b[0]===73&&b[1]===68&&b[2]===51?b.slice(10+(b[6]<<21|b[7]<<14|b[8]<<7|b[9])):b;};
  if(!n||!/^[\w-]+$/.test(id))throw new Error("bad sample");
  const turn=await get("turn.mp3"),parts=await Promise.all(Array.from({length:n},(_,i)=>quiet.includes(i)?null:get(`../assets/voices/${id}/${String(i).padStart(2,"0")}.mp3`)));
  const bits=[],marks=[];let at=0;const add=b=>{bits.push(b);at+=b.length/8000;}; /* 64 kbit/s = 8,000 bytes a second */
  parts.forEach((b,i)=>{if(!i)return;if(i>1)add(turn);marks.push([i,+at.toFixed(2)]);if(b)add(b);});
  return {title:"A story from our sample book",sample:true,marks,sound:new Blob(bits,{type:"audio/mpeg"})};
}
const ICON={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4.2v14H6zM13.8 5H18v14h-4.2z" fill="currentColor"/></svg>'};
function player(B){
  const a=$("a"),M=B.marks,mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;let held=false;
  document.title=`${B.title} | Hero House Books`;$("title").textContent=B.title;$("msg").hidden=true;$("player").hidden=false;
  if(B.sample)$("by").hidden=true;if(B.sample)$("tip").textContent="This is the sample, with our sample names. Your book is read with your own names in it. The paper sound says when to turn the page.";
  a.src=URL.createObjectURL(B.sound);
  const len=()=>isFinite(a.duration)?a.duration:0,here=()=>{let i=0;M.forEach((m,k)=>{if(a.currentTime>=m[1]-.05)i=k;});return i;};
  const draw=()=>{const i=here(),p=M[i][0];$("pg").textContent=B.sample?`${i+1} of ${M.length}`:i===0?"Title page":`Pages ${p} and ${p+1}`;
    $("now").textContent=mmss(a.currentTime);$("all").textContent=len()?mmss(len()):"";if(!held&&len())$("seek").value=a.currentTime/len()*1000;
    $("seek").setAttribute("aria-valuetext",`${$("pg").textContent}, ${mmss(a.currentTime)}`);
    $("play").setAttribute("aria-label",a.paused?"Play":"Pause");};
  const icon=()=>{$("play").innerHTML=a.paused?ICON.play:ICON.pause;draw();};
  const to=i=>{a.currentTime=M[Math.max(0,Math.min(M.length-1,i))][1];draw();},back=()=>to(a.currentTime-M[here()][1]>2?here():here()-1),fwd=()=>to(here()+1);
  const go=()=>a.paused?a.play().catch(()=>{}):a.pause();
  $("play").onclick=go;$("prev").onclick=back;$("next").onclick=fwd;
  $("seek").oninput=e=>{held=true;if(len())a.currentTime=e.target.value/1000*len();};$("seek").onchange=()=>{held=false;draw();};
  ["play","pause","ended"].forEach(t=>a.addEventListener(t,icon));["timeupdate","loadedmetadata","durationchange","seeked"].forEach(t=>a.addEventListener(t,draw));
  a.onerror=()=>say("The reading won't play","Please check your connection and scan the code again.");
  /* the phone's lock screen */
  if("mediaSession" in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:B.title,artist:"Hero House Books"});
    for(const [k,f] of [["play",()=>a.play()],["pause",()=>a.pause()],["previoustrack",back],["nexttrack",fwd]])try{navigator.mediaSession.setActionHandler(k,f);}catch(_){}}
  icon();
}
const s=q.get("s");
(s?sample(s):book()).then(B=>B&&player(B)).catch(e=>{console.warn(e);say("We couldn't open this reading","Please check your connection and scan the code again.");});
/* another book's code scanned into the same tab */
addEventListener("hashchange",()=>location.reload());
})();
