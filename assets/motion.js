/* Hero House Books motion (Jian, Dec 20: "cool effects" for parents who like them).
   Rules: only transform/opacity/clip-path/filter; strong ease-out for entrances; nothing on keyboard actions;
   hover effects only with a real mouse; prefers-reduced-motion gets fades only. */
(function(){
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(hover: hover) and (pointer: fine)").matches;
const EASE="cubic-bezier(0.23, 1, 0.32, 1)";
document.documentElement.classList.add("motion",reduce?"motion-reduce":"motion-full");

/* page turns for every sample book and the customer's preview.
   flip(): the right page (or left, going back) lifts off at the spine and turns over like paper,
   showing the next page on its back. Called after the new spread is drawn, with clones of the old pages. */
const FLIP_EASE="cubic-bezier(0.645, 0.045, 0.355, 1)";
function flip(box,oldP,newP,fwd){
  if(reduce||!box||oldP.length!==2||newP.length!==2)return false;
  const br=box.getBoundingClientRect(),r0=newP[0].getBoundingClientRect(),r1=newP[1].getBoundingClientRect();
  if(Math.abs(r0.top-r1.top)>2||r0.width<40)return false;            /* one page per row on phones: no flip */
  if(box._flip)box._flip.finish();
  const cs=getComputedStyle(box),bg=cs.backgroundColor,bgi=cs.backgroundImage,bgs=cs.backgroundSize;
  if(cs.position==="static")box.style.position="relative";
  const pos=(el,r)=>{el.style.cssText+=`;position:absolute;left:${r.left-br.left-box.clientLeft}px;top:${r.top-br.top-box.clientTop}px;width:${r.width}px;height:${r.height}px;margin:0`;};
  const clear=v=>!v||v==="transparent"||v==="rgba(0, 0, 0, 0)";
  /* each face sits on the book's own paper, so pages without a background don't show through */
  const face=(src,back)=>{const c=src.cloneNode(true);c.removeAttribute("id");c.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));
    c.style.cssText+=";position:absolute;inset:0;width:100%;height:100%;margin:0";
    const w=document.createElement("div");w.className="flip-face";
    w.style.cssText=`position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;${clear(bg)?"":`background-color:${bg};`}${bgi!=="none"?`background-image:${bgi};background-size:${bgs};`:""}${back?"transform:rotateY(180deg);":""}`;
    w.append(c);return w;};
  const layer=document.createElement("div");layer.className="flip-layer";layer.setAttribute("aria-hidden","true");
  /* the page that stays put until the turning page lands on it */
  const stay=document.createElement("div");stay.className="flip-stay";pos(stay,fwd?r0:r1);stay.append(face(fwd?oldP[0]:oldP[1]));
  const leaf=document.createElement("div");leaf.className="flip-leaf";pos(leaf,fwd?r1:r0);leaf.style.transformOrigin=fwd?"left center":"right center";
  const front=face(fwd?oldP[1]:oldP[0]),back=face(fwd?newP[0]:newP[1],true);
  const shF=document.createElement("i"),shB=document.createElement("i");shF.className="flip-shade";shB.className="flip-shade back";
  shF.style.background=`linear-gradient(${fwd?"90deg":"270deg"},rgba(0,0,0,.18),transparent 40%)`;shB.style.background=`linear-gradient(${fwd?"270deg":"90deg"},rgba(0,0,0,.22),transparent 45%)`;
  front.append(shF);back.append(shB);leaf.append(front,back);
  /* a soft shadow the turning page casts on the page underneath */
  const cast=document.createElement("i");cast.className="flip-cast";pos(cast,fwd?r1:r0);
  layer.append(stay,cast,leaf);box.append(layer);
  const dur=Math.round(Math.min(900,Math.max(620,r1.width*1.6)));
  const a=leaf.animate([{transform:"rotateY(0deg)"},{transform:`rotateY(${fwd?-180:180}deg)`}],{duration:dur,easing:FLIP_EASE,fill:"forwards"});
  shF.animate([{opacity:0},{opacity:1}],{duration:dur/2,easing:"ease-in",fill:"forwards"});
  shB.animate([{opacity:1},{opacity:0}],{duration:dur/2,delay:dur/2,easing:"ease-out",fill:"both"});
  cast.animate([{opacity:0},{opacity:.6,offset:.45},{opacity:0}],{duration:dur,easing:"linear",fill:"forwards"});
  const done=()=>{layer.remove();if(box._flip===a)box._flip=null;};a.onfinish=done;a.oncancel=done;box._flip=a;
  return true;
}

/* phones show one page at a time: flip1() turns that single page over from the spine (left edge),
   like a book held in one hand. Forward: the old page lifts away and reveals the next one underneath.
   Back: the earlier page swings back down on top. */
function flip1(box,oldPg,newPg,fwd){
  if(reduce||!box||!oldPg||!newPg)return false;
  const r=newPg.getBoundingClientRect(),br=box.getBoundingClientRect();if(r.width<40)return false;
  if(box._flip)box._flip.finish();
  const clr=v=>!v||v==="transparent"||v==="rgba(0, 0, 0, 0)";
  let cs=getComputedStyle(newPg);if(clr(cs.backgroundColor)&&(!cs.backgroundImage||cs.backgroundImage==="none"))cs=getComputedStyle(box);
  const bg=clr(cs.backgroundColor)?"#fbf7ee":cs.backgroundColor,bgi=cs.backgroundImage,bgs=cs.backgroundSize;
  const paper=`background-color:${bg};${bgi&&bgi!=="none"?`background-image:${bgi};background-size:${bgs};`:""}`;
  if(getComputedStyle(box).position==="static")box.style.position="relative";
  const place=el=>{el.style.cssText+=`;position:absolute;left:${r.left-br.left-box.clientLeft}px;top:${r.top-br.top-box.clientTop}px;width:${r.width}px;height:${r.height}px;margin:0`;};
  const face=(src,back)=>{const w=document.createElement("div");w.className="flip-face";
    w.style.cssText=`position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;${paper}${back?"transform:rotateY(180deg);":""}`;
    if(src){const c=src.cloneNode(true);c.removeAttribute("id");c.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));c.style.cssText+=";position:absolute;inset:0;width:100%;height:100%;margin:0";w.append(c);}
    return w;};
  const layer=document.createElement("div");layer.className="flip-layer one";layer.setAttribute("aria-hidden","true");
  const leaf=document.createElement("div");leaf.className="flip-leaf";place(leaf);leaf.style.transformOrigin="left center";
  const front=face(fwd?oldPg:newPg),back=face(null,true);
  const sh=document.createElement("i");sh.className="flip-shade";sh.style.background="linear-gradient(90deg,rgba(0,0,0,.05),rgba(0,0,0,.28))";front.append(sh);
  const bsh=document.createElement("i");bsh.className="flip-shade back";bsh.style.cssText+=";opacity:1;background:linear-gradient(270deg,rgba(0,0,0,.22),transparent 60%)";back.append(bsh);
  leaf.append(front,back);
  const cast=document.createElement("i");cast.className="flip-cast";place(cast);
  if(!fwd){const stay=document.createElement("div");stay.className="flip-stay";place(stay);stay.append(face(oldPg));layer.append(stay);}
  layer.append(cast,leaf);box.append(layer);
  const dur=Math.round(Math.min(820,Math.max(560,r.width*1.7)));
  const from=fwd?0:-180,to=fwd?-180:0;
  const a=leaf.animate([{transform:`rotateY(${from}deg)`},{transform:`rotateY(${(from+to)/2}deg) translateZ(18px)`,offset:.5},{transform:`rotateY(${to}deg)`}],{duration:dur,easing:FLIP_EASE,fill:"forwards"});
  sh.animate(fwd?[{opacity:0},{opacity:1}]:[{opacity:1},{opacity:0}],{duration:dur*.55,delay:fwd?0:dur*.45,easing:"ease-in-out",fill:"both"});
  cast.animate([{opacity:0},{opacity:.55,offset:.4},{opacity:0}],{duration:dur,easing:"linear",fill:"forwards"});
  const done=()=>{layer.remove();if(box._flip===a)box._flip=null;};a.onfinish=done;a.oncancel=done;box._flip=a;
  return true;
}

/* a soft paper page-turn sound, made in the browser (no audio file to load). Plays only on a turn the reader made.
   Readers can switch it off; the choice is remembered. */
let actx=null,nbuf=null;
const soundOn=()=>{try{return localStorage.getItem("hh-sound")!=="off";}catch(e){return true;}};
function rustle(mood){
  if(!soundOn())return;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    actx=actx||new AC();if(actx.state==="suspended")actx.resume();
    const sr=actx.sampleRate;
    if(!nbuf){nbuf=actx.createBuffer(1,sr*0.7|0,sr);const d=nbuf.getChannelData(0);let b=0;
      for(let k=0;k<d.length;k++){const w=Math.random()*2-1;b=0.97*b+0.03*w;d[k]=(w*0.6+b*2.2)*(0.75+0.25*Math.sin(k/sr*2*Math.PI*(30+20*Math.random())));}}
    const t=actx.currentTime+0.01,v=0.9+Math.random()*0.2;
    /* the swish of the sheet moving through the air */
    const s=actx.createBufferSource();s.buffer=nbuf;s.playbackRate.value=0.9+Math.random()*0.2;
    const bp=actx.createBiquadFilter();bp.type="bandpass";bp.Q.value=0.8;bp.frequency.setValueAtTime(3200,t);bp.frequency.exponentialRampToValueAtTime(900,t+0.42);
    const g=actx.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.16*v,t+0.05);g.gain.setValueAtTime(0.14*v,t+0.2);g.gain.exponentialRampToValueAtTime(0.0001,t+0.48);
    s.connect(bp).connect(g).connect(actx.destination);s.start(t);s.stop(t+0.5);
    /* the soft slap as the page settles */
    const s2=actx.createBufferSource();s2.buffer=nbuf;
    const lp=actx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=700;
    const g2=actx.createGain();const t2=t+0.36;g2.gain.setValueAtTime(0.0001,t2);g2.gain.exponentialRampToValueAtTime(0.22*v,t2+0.012);g2.gain.exponentialRampToValueAtTime(0.0001,t2+0.12);
    s2.connect(lp).connect(g2).connect(actx.destination);s2.start(t2,0.2);s2.stop(t2+0.14);
    if(mood)music(mood);
  }catch(e){}
}

/* Music while the book is being flipped (Jian, Dec 21), on top of the page sound. Made in the browser with
   Web Audio, so there are no music files and nothing to license. Each book gets a mood; the music starts on a
   page turn, stays soft, and fades out about 14 seconds after the last turn. The speaker button mutes it too. */
const MOOD={"applause":"warm","starts-with-u":"playful","shh":"playful","socks":"playful","a-pear":"playful","you-asleep":"warm","clang":"playful","illustrator":"playful","call-back":"warm","our-words":"playful","some-left":"warm","not-that-much":"warm","hold-you":"warm","spell-it":"playful","im-fine":"warm","stay-there":"playful","we-forgot":"playful","your-wish":"playful","two-stars":"playful","your-room":"warm","older-than":"warm","has-feet":"playful","older-now":"warm","picked-us":"playful","bottom-drawer":"playful","not-monday":"playful","our-bed":"warm","same-age":"playful","except":"playful","you-were-right":"warm","found-a-hand":"playful","step-over":"warm","two-mints":"warm","voted-to-keep":"playful","used-to-be-quiet":"playful","oldest-quits":"playful","cant-find-shoe":"playful","each-other":"playful","slowpoke":"playful","all-did-it":"playful","very-old":"warm","goodnight":"lullaby","other-sock":"lullaby","goodnight-goes":"lullaby","goes-first":"lullaby","goat-reason":"lullaby","big-bedtime":"lullaby","first-big-bedtime":"lullaby","everybodys-nose":"playful","wave":"lullaby","good-dad":"playful","disappear":"playful","carry":"playful","eight-oh-one":"playful","goodnight-warm":"lullaby","pretending":"lullaby","keys-asleep":"lullaby","heard-half":"playful","one-question":"playful","just-a-minute":"playful","old-house":"lullaby","night-shift":"lullaby","nervous-food":"playful","one-second-ouch":"playful","best-loser":"playful","not-a-hat":"playful","red-knew":"playful","in-the-hair":"playful","fairest":"playful","uh-oh":"playful","put-him-back":"playful","mitten-fits":"playful","sit-down":"playful","still-up":"playful","terribly":"playful","crumbs-home":"adventure","three-houses":"playful","never-bremen":"adventure","boring-day":"playful","loudest-no":"playful","welcome-baby":"lullaby","big-sibling":"playful","our-pet":"playful","fridge-gallery":"playful",
  "the-year-you-were":"playful","in-my-words":"playful","family-epic":"adventure","grandpas-stories":"warm","far-youve-come":"warm",
  "two-sides":"warm","from-all-of-us":"warm","in-loving-memory":"tender","thank-you-coach":"warm","coach-rules":"playful","everybodys-here":"warm","tell-you-something":"playful","again":"warm","coach-at-home":"warm","how-we-got-coach":"playful"};
const midi=m=>440*Math.pow(2,(m-69)/12);
/* chords as MIDI notes (root position, middle octave); bpm; beats per bar */
const SONGS={
  lullaby:{bpm:68,beats:3,chords:[[53,57,60],[50,53,57],[46,50,53],[48,52,55]],arp:"box",mel:.35,bass:"soft"},
  playful:{bpm:112,beats:4,chords:[[48,52,55],[43,47,50],[45,48,52],[41,45,48]],arp:"pluck",mel:.45,bass:"pluck"},
  adventure:{bpm:128,beats:4,chords:[[50,53,57],[46,50,53],[48,52,55],[50,53,57]],arp:"pizz",mel:.3,bass:"pizz",drums:true},
  warm:{bpm:76,beats:4,chords:[[48,52,55],[45,48,52],[41,45,48],[43,47,50]],arp:"keys",mel:.4,bass:"keys"},
  tender:{bpm:60,beats:4,chords:[[41,45,48],[40,43,48],[38,41,45],[46,50,53]],arp:"keys",mel:.3,bass:"keys",pad:true}};
const mus={on:false,mood:null,last:0,timer:null,master:null,verb:null,bar:0,step:0,next:0,prevMel:72};
function verbOf(ctx){const len=ctx.sampleRate*1.8|0,b=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let k=0;k<len;k++)d[k]=(Math.random()*2-1)*Math.pow(1-k/len,2.6);}
  const v=ctx.createConvolver();v.buffer=b;return v;}
function note(kind,m,t,dur,vel){
  const c=actx,out=c.createGain(),f=midi(m);out.connect(mus.master);out.connect(mus.verbIn);
  const env=(a,d,peak)=>{out.gain.setValueAtTime(0.0001,t);out.gain.exponentialRampToValueAtTime(peak,t+a);out.gain.exponentialRampToValueAtTime(0.0001,t+a+d);};
  const osc=(type,fr,g)=>{const o=c.createOscillator(),gg=c.createGain();o.type=type;o.frequency.value=fr;gg.gain.value=g;o.connect(gg).connect(out);o.start(t);o.stop(t+dur+0.1);return o;};
  if(kind==="box"){env(0.005,dur,0.22*vel);osc("sine",f,1);osc("sine",f*3.01,0.18);osc("sine",f*5.4,0.05);}
  else if(kind==="pluck"){env(0.004,dur*.8,0.26*vel);const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=2600;out.disconnect();out.connect(lp);lp.connect(mus.master);lp.connect(mus.verbIn);osc("triangle",f,1);osc("sine",f*2,0.3);}
  else if(kind==="pizz"){env(0.003,dur*.55,0.2*vel);const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(3200,t);lp.frequency.exponentialRampToValueAtTime(500,t+0.25);out.disconnect();out.connect(lp);lp.connect(mus.master);lp.connect(mus.verbIn);osc("sawtooth",f,0.6);osc("square",f*0.5,0.25);}
  else if(kind==="keys"){env(0.008,dur*1.4,0.2*vel);osc("sine",f,1);osc("sine",f*2,0.28);osc("triangle",f*3,0.06);}
  else if(kind==="pad"){out.gain.setValueAtTime(0.0001,t);out.gain.exponentialRampToValueAtTime(0.06*vel,t+dur*.4);out.gain.exponentialRampToValueAtTime(0.0001,t+dur);osc("triangle",f,1).detune.value=-6;osc("triangle",f,1).detune.value=7;}
  else if(kind==="kick"){const o=c.createOscillator();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+0.18);o.connect(out);out.gain.setValueAtTime(0.0001,t);out.gain.exponentialRampToValueAtTime(0.5*vel,t+0.005);out.gain.exponentialRampToValueAtTime(0.0001,t+0.25);o.start(t);o.stop(t+0.3);}
  else if(kind==="tom"){const s=c.createBufferSource();s.buffer=nbuf;const lp=c.createBiquadFilter();lp.type="bandpass";lp.frequency.value=320;s.connect(lp).connect(out);env(0.003,0.16,0.35*vel);s.start(t,0.1);s.stop(t+0.2);}
}
function schedule(){
  if(!mus.on||!actx)return;
  const S=SONGS[mus.mood],spb=60/S.bpm,now=actx.currentTime;
  if(performance.now()-mus.last>14000||!soundOn()||document.hidden){stopMusic();return;}
  while(mus.next<now+0.25){
    const t=mus.next,b=mus.step%S.beats,ch=S.chords[mus.bar%S.chords.length],hi=ch.map(x=>x+12);
    /* bass on the downbeat */
    if(b===0){note(S.bass==="soft"?"keys":S.bass,ch[0]-12,t,spb*S.beats*.9,S.bass==="soft"?.6:.8);if(S.pad)ch.forEach(m=>note("pad",m+12,t,spb*S.beats*1.05,1));}
    /* broken chord in eighths */
    for(let h=0;h<2;h++){const tt=t+h*spb/2,k=(b*2+h)%4,m=[hi[0],hi[2],hi[1],hi[2]][k]+(S.arp==="box"?12:0);
      if(S.arp==="keys"&&h===1&&Math.random()<.5)continue;note(S.arp,m,tt,S.arp==="box"?1.4:spb*1.1,.7+Math.random()*.2);}
    /* a simple tune: chord tones and their neighbours, moving mostly by step */
    if(Math.random()<S.mel){const pool=[...hi,...hi.map(x=>x+12)].concat(hi.map(x=>x+2)).filter(x=>x>=67&&x<=84);
      pool.sort((a,c)=>Math.abs(a-mus.prevMel)-Math.abs(c-mus.prevMel));const m=pool[Math.random()<.7?0:Math.min(pool.length-1,1+(Math.random()*3|0))];
      mus.prevMel=m;note(S.arp==="pizz"?"pluck":S.arp==="box"?"box":"keys",m+(S.arp==="box"?12:0),t,spb*1.6,.9);}
    if(S.drums){if(b===0||b===2)note("kick",0,t,.3,.9);if(b===3)note("tom",0,t+spb/2,.2,.7);}
    mus.step++;if(mus.step%S.beats===0)mus.bar++;mus.next+=spb;
  }
}
function stopMusic(){if(!mus.on)return;mus.on=false;clearInterval(mus.timer);const m=mus.master,v=mus.verbOut,t=actx.currentTime;
  [m,v].forEach(g=>{if(!g)return;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+1.8);});
  setTimeout(()=>{try{m.disconnect();v&&v.disconnect();}catch(e){}},2200);}
function music(mood){
  mood=SONGS[mood]?mood:MOOD[mood];if(!mood||!actx||!soundOn())return;
  mus.last=performance.now();
  if(mus.on&&mus.mood===mood)return;
  if(mus.on)stopMusic();
  mus.mood=mood;mus.on=true;mus.bar=0;mus.step=0;mus.next=actx.currentTime+0.12;
  mus.master=actx.createGain();mus.master.gain.setValueAtTime(0,actx.currentTime);mus.master.gain.linearRampToValueAtTime(0.32,actx.currentTime+1.2);const comp=actx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;mus.master.connect(comp).connect(actx.destination);
  mus.verbIn=verbOf(actx);mus.verbOut=actx.createGain();mus.verbOut.gain.value=0.22;mus.verbIn.connect(mus.verbOut).connect(mus.master);
  mus.timer=setInterval(schedule,90);schedule();
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopMusic();});
/* a small speaker button that switches the page sound on and off */
function soundButton(){
  const b=document.createElement("button");b.type="button";b.className="hb-sound";
  const draw=()=>{const on=soundOn();b.setAttribute("aria-pressed",on?"true":"false");b.setAttribute("aria-label",on?"Page sound and music on. Tap to mute":"Page sound and music off. Tap to turn on");
    b.innerHTML=`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${on?'<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>':'<path d="M16.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'}</svg>`;};
  b.onclick=()=>{try{localStorage.setItem("hh-sound",soundOn()?"off":"on");}catch(e){}draw();if(!soundOn())stopMusic();document.querySelectorAll(".hb-sound").forEach(x=>x!==b&&x._draw&&x._draw());if(soundOn())rustle();};
  b._draw=draw;draw();return b;
}

/* Full screen reading (Jian, Dec 21: "I want it to look like a book, but the phone screen is not big enough").
   The open book fills the screen. If the phone stays upright, the book lies sideways so it uses the long side:
   turn the phone to read it. Android also locks the screen sideways when it can. */
function fullButton(el){
  const b=document.createElement("button");b.type="button";b.className="hb-full";b.setAttribute("aria-label","Read full screen");
  b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Full screen</span>';
  b.onclick=()=>openFull(el);return b;
}
let fsOpen=null;
function openFull(el){
  if(fsOpen)return;
  const ph=document.createElement("div");ph.className="hb-fs-ph";ph.style.height=el.offsetHeight+"px";el.before(ph);
  const back=document.createElement("div");back.className="hb-fs-back";
  const x=document.createElement("button");x.type="button";x.className="hb-fs-x";x.setAttribute("aria-label","Close full screen");x.innerHTML="&times;";
  document.body.append(back);back.append(el);el.classList.add("hb-fs");back.append(x);
  document.documentElement.classList.add("hb-fs-on");
  const fit=()=>{const W=innerWidth,H=innerHeight,rot=H>W*1.15;back.classList.toggle("rot",rot);el.classList.toggle("rot",rot);
    const lw=rot?H:W,lh=rot?W:H; /* the long and short sides as the reader sees them */
    const w=Math.max(260,Math.min(lw-96,(lh-92)*2,1400));el.style.width=w+"px";};
  fit();addEventListener("resize",fit);
  const close=()=>{if(!fsOpen)return;fsOpen=null;removeEventListener("resize",fit);document.removeEventListener("keydown",key);document.removeEventListener("fullscreenchange",fsc);
    el.classList.remove("hb-fs","rot");el.style.width="";ph.replaceWith(el);back.remove();el.dispatchEvent(new Event("hb-fs-close"));document.documentElement.classList.remove("hb-fs-on");
    try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock();}catch(e){}
    if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});};
  const key=e=>{if(e.key==="Escape")close();};
  const fsc=()=>{if(!document.fullscreenElement&&fsOpen)close();};
  x.onclick=close;back.addEventListener("click",e=>{if(e.target===back)close();});
  document.addEventListener("keydown",key);
  fsOpen=close;
  const de=document.documentElement;
  if(de.requestFullscreen)de.requestFullscreen({navigationUI:"hide"}).then(()=>{document.addEventListener("fullscreenchange",fsc);
    if(screen.orientation&&screen.orientation.lock)return screen.orientation.lock("landscape").catch(()=>{});}).then(fit,()=>{}).catch(()=>{});
  const st=el.querySelector(".hb-stage,.spread");if(st)st.focus&&st.focus({preventScroll:true});
}
/* swipe or tap on the book to turn: right side or swipe left goes forward */
function turnGestures(el,go){
  let sx=null,sy=0;el.style.touchAction="pan-y";
  el.addEventListener("pointerdown",e=>{if(e.button)return;sx=e.clientX;sy=e.clientY;});
  el.addEventListener("pointerup",e=>{if(sx===null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;
    if(e.target.closest("a,button,input,label,select,textarea,[role=button]"))return;
    /* when the book lies sideways (full screen on an upright phone), the reader's left-right is the screen's top-bottom */
    const rot=!!el.closest(".hb-fs.rot"),ax=rot?dy:dx,ay=rot?dx:dy;
    if(Math.abs(ax)>40&&Math.abs(ax)>Math.abs(ay)){go(ax<0?1:-1);return;}
    if(Math.abs(dx)<6&&Math.abs(dy)<6){const r=el.getBoundingClientRect();go(rot?(e.clientY>r.top+r.height/2?1:-1):(e.clientX>r.left+r.width/2?1:-1));}});
}
/* Read to me (Jian, Dec 23): a recorded voice reads the sample and the pages turn by themselves. The reader picks who reads.
   Recordings: assets/voices/<book>/<voice>/NN.mp3, one file for each open pair of pages, counted from 00. They say the sample's own names.
   VOICES: n = pairs of pages in the sample, quiet = pairs with a picture and no words. How to record another book: tools/voices/README.md */
const VOICES={"keys-asleep":{n:19,quiet:[11]},"clang":{n:25,quiet:[]},"other-sock":{n:12,quiet:[]}};
let readStop=null; /* only one book reads at a time */
/* o: base = folder of the recordings, at() = pair of pages now open, total() = how many there are, go(d) = turn, named() = are the names still the sample's */
function reader(el,id,o){
  const B=VOICES[id];if(!B||!window.Audio||o.total()!==B.n)return null;
  let on=false,timer=null,mine=false,clip="";
  const a=new Audio(),nxt=new Audio();a.preload=nxt.preload="none";
  const src=i=>`${o.base}${id}/${String(i).padStart(2,"0")}.mp3`;
  const btn=document.createElement("button");btn.type="button";btn.className="hb-read";
  const bar=document.createElement("div");bar.className="hb-readers";
  const say=bar.appendChild(document.createElement("em"));
  const draw=()=>{btn.setAttribute("aria-pressed",on?"true":"false");
    btn.innerHTML=`<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="${on?"M6 5h4v14H6zM14 5h4v14h-4z":"M7 4.5v15l12-7.5z"}" fill="currentColor"/></svg><b>${on?"Pause":"Read to me"}</b>`;
    say.textContent=o.named()?"AI voice":"AI voice. It reads the sample's names.";};
  const stop=()=>{on=false;clearTimeout(timer);a.pause();if(readStop===stop)readStop=null;draw();};
  const next=wait=>{clearTimeout(timer);timer=setTimeout(()=>{if(!on)return;if(o.at()>=B.n-1){stop();return;}mine=true;o.go(1);mine=false;page(700);},wait);};
  /* the voice waits for the paper to settle */
  const page=wait=>{clearTimeout(timer);a.pause();const i=o.at();
    if(i+1<B.n&&!B.quiet.includes(i+1)){nxt.preload="auto";nxt.src=src(i+1);}
    if(B.quiet.includes(i)){next(3200);return;}
    a.src=clip=src(i);const play=()=>{if(on)a.play().catch(e=>{if(e.name!=="AbortError")stop();});};
    if(wait)timer=setTimeout(play,wait);else play();};
  a.onended=()=>next(650);a.onerror=()=>{if(on)stop();};
  const start=()=>{if(readStop)readStop();readStop=stop;on=true;stopMusic();draw();if(o.at()>=B.n-1){mine=true;o.go(1-B.n);mine=false;}page(0);};
  /* paused in the middle of a page: carry on from the same word */
  btn.onclick=()=>{if(on){stop();return;}if(clip===src(o.at())&&a.currentTime>0&&!a.ended){if(readStop)readStop();readStop=stop;on=true;stopMusic();draw();a.play().catch(stop);}else start();};
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&on)stop();});
  draw();
  return {btn,bar,draw,reading:()=>on,turned(){if(on&&!mine)page(700);}};
}
window.HHMotion={flip,flip1,rustle,music,stopMusic,soundButton,fullButton,turnGestures,reader,VOICES,
  /* fallback slide when a flip can't run (phones, odd spreads) */
  turn(sp,fwd){if(reduce)return;sp.animate([{opacity:.4,transform:"translateX("+(fwd?"14px":"-14px")+")"},{opacity:1,transform:"none"}],{duration:320,easing:EASE});}};

const ready=f=>document.readyState==="loading"?document.addEventListener("DOMContentLoaded",f):f();
ready(()=>{
  /* header gets a soft shadow once the page scrolls */
  const head=document.querySelector(".site-head");
  if(head){const on=()=>head.classList.toggle("scrolled",scrollY>8);addEventListener("scroll",on,{passive:true});on();}

  /* headline words rise in one after another */
  document.querySelectorAll("[data-split]").forEach(h=>{
    const walk=(node,acc)=>{[...node.childNodes].forEach(c=>{if(c.nodeType===3){const parts=c.textContent.split(/(\s+)/);const frag=document.createDocumentFragment();parts.forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){frag.append(t);return;}const w=document.createElement("span");w.className="w";const i=document.createElement("span");i.textContent=t;i.style.setProperty("--d",(acc.n++*70+120)+"ms");w.append(i);frag.append(w);});c.replaceWith(frag);}else if(c.nodeType===1)walk(c,acc);});};
    walk(h,{n:0});h.classList.add("split-ready");
  });

  /* things slide up as they scroll into view; groups stagger */
  const groups=".cards,.h-who,.h-occ,.h-steps,.h-promise,.h-more,.h-trust,.how";
  document.querySelectorAll(groups).forEach(g=>[...g.children].forEach((c,i)=>{c.classList.add("rv");c.style.setProperty("--rd",Math.min(i,8)*60+(i%2?15:0)+"ms");}));
  document.querySelectorAll(".h-sec-head,.h-split,.h-try-form,.h-faq details,.p-hero > *,.look,.why,.faq details").forEach(e=>e.classList.add("rv"));
  document.querySelectorAll(".h-split figure,.p-photo").forEach(e=>e.classList.add("rv-clip"));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{rootMargin:"0px 0px -60px 0px",threshold:.08});
  /* a fully clipped element never counts as on screen, so watch its parent for the photo wipes */
  const clipIo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.querySelectorAll(":scope > .rv-clip,:scope > .rv").forEach(c=>c.classList.add("in"));clipIo.unobserve(e.target);}}),{rootMargin:"0px 0px -60px 0px",threshold:.05});
  const watch=()=>{document.querySelectorAll(".rv:not(.in)").forEach(e=>{const pr=e.parentElement;if(pr&&/auto|scroll/.test(getComputedStyle(pr).overflowX))clipIo.observe(pr);else io.observe(e);});document.querySelectorAll(".rv-clip:not(.in)").forEach(e=>clipIo.observe(e.parentElement));};watch();
  /* cards that the catalog filter or other scripts add later */
  new MutationObserver(()=>{document.querySelectorAll(groups).forEach(g=>[...g.children].forEach((c,i)=>{if(!c.classList.contains("rv")){c.classList.add("rv");c.style.setProperty("--rd",Math.min(i,8)*60+"ms");}}));watch();}).observe(document.getElementById("app")||document.body,{childList:true,subtree:true});

  /* home hero: twinkling stars over the green, and the photo drifts a little slower than the page */
  const hero=document.querySelector(".h-hero");
  if(hero&&!reduce){
    const copy=hero.querySelector(".h-hero-copy");
    const stars=[[8,14,10],[22,82,7],[64,9,12],[78,72,8],[90,30,6],[45,90,9],[35,45,5]];
    stars.forEach(([x,y,s],i)=>{const st=document.createElement("span");st.className="h-star";st.setAttribute("aria-hidden","true");st.style.cssText=`left:${x}%;top:${y}%;width:${s*2}px;height:${s*2}px;animation-delay:${i*0.7}s,${i*0.45}s`;copy.prepend(st);});
    const img=hero.querySelector(".h-hero-photo img");
    if(img){let t=0;const par=()=>{t=0;const y=Math.min(scrollY,900);img.style.transform=`translate3d(0,${y*0.12}px,0) scale(1.06)`;};addEventListener("scroll",()=>{if(!t)t=requestAnimationFrame(par);},{passive:true});par();}
  }

  /* product cards lean toward the mouse a little */
  if(fine&&!reduce){document.addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest(".card .art");document.querySelectorAll(".card .art.tilting").forEach(a=>{if(a!==c){a.classList.remove("tilting");a.style.transform="";}});if(!c)return;const r=c.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.classList.add("tilting");c.style.transform=`perspective(900px) rotateX(${-y*5}deg) rotateY(${x*7}deg) translateY(-4px)`;},{passive:true});}

  /* book carousel (home hero): every book on a ring in 3D space. The one in front is big; drag or use the arrows to bring another round. */
  const stage=document.getElementById("float-stage");
  if(stage&&window.HHGifts&&!stage.querySelector(".ring")){
    /* real book covers: [cover art, title on the cover, small line]. A book with no cover art yet falls back to its product photo. */
    const B="assets/books/";
    const COVERS={"you-were-right":[B+"you-were-right/cover.webp","You Were Right, Dana","A full list of corrections"],"step-over":[B+"step-over/cover.webp","We Still Step Over Biscuit","13 years, and counting"],"each-other":[B+"each-other/draw-cover.webp","Nora, Sam and June, According to Each Other","Words and drawings by all of us"],"voted-to-keep":[B+"voted-to-keep/cover-3.webp","Nora, Sam and June Voted to Keep Dad","From all the kids"],"cant-find-shoe":[B+"cant-find-shoe/cover.webp","Nobody Can Find June's Shoe","For cousins"],"slowpoke":[B+"slowpoke/cover.webp","Only Nora and Sam Can Call June Slowpoke","For the youngest"],"all-did-it":[B+"all-did-it/cover.webp","Nora Did It. So Did Sam. So Did June.","For kids who stick together"],"used-to-be-quiet":[B+"used-to-be-quiet/cover.webp","It Was Quiet Until Nora, Sam and June","For loud families"],"oldest-quits":[B+"oldest-quits/cover.webp","Nora Quits","For the oldest"],"very-old":[B+"very-old/cover-3.webp","Nora, Sam and June Are Very, Very Old","For brothers and sisters"],"goodnight":[B+"goodnight/cover.webp","Goodnight, Nora","A bedtime story"],"other-sock":[B+"other-sock/cover.webp","Nora's Other Sock","For bedtime, ages 0 to 2"],"goes-first":[B+"goes-first/cover.webp","Nora Goes First","For bedtime, ages 2 to 5"],"goodnight-goes":[B+"goodnight-goes/cover.webp","Where Nora's Goodnight Went","For bedtime, ages 4 to 6"],"big-bedtime":[B+"big-bedtime/cover.webp","Nora's Big Bedtime Book","Three stories, ages 4 to 8"],"first-big-bedtime":[B+"first-big-bedtime/cover.webp","Nora's First Big Bedtime Book","Three stories, ages 1 to 4"],"goat-reason":[B+"goat-reason/cover.webp","Nora and the Goat Who Had a Reason","For bedtime, ages 6 to 8"],"everybodys-nose":[B+"everybodys-nose/cover.webp","Nora Got Everybody's Nose","For bedtime, ages 0 to 2"],"wave":[B+"wave/cover.webp","Wave, Nora!","For bedtime, ages 0 to 2"],"good-dad":[B+"good-dad/cover.webp","Good Dad!","For bedtime, ages 0 to 2"],"disappear":[B+"disappear/cover.webp","Nora Can Make Anything Disappear","For bedtime, ages 2 to 4"],"carry":[B+"carry/cover.webp","Somebody Carry Nora","For bedtime, ages 2 to 4"],"eight-oh-one":[B+"eight-oh-one/cover.webp","What Happens at 8:01","For bedtime, ages 6 to 8"],"goodnight-warm":[B+"goodnight-warm/cover.webp","Keep This Goodnight Warm","For a grandparent on the other side of the world, ages 4 to 7"],"pretending":[B+"pretending/cover.webp","Nora and Sam Are Pretending to Be Asleep","For two kids who share a room, ages 3 to 8"],"keys-asleep":[B+"keys-asleep/cover.webp","Nora Put the Keys to Bed","For bedtime, ages 1 to 4"],"one-question":[B+"one-question/cover.webp","Nora Has One Question","For bedtime, ages 5 to 8"],"just-a-minute":[B+"just-a-minute/cover.webp","Everybody Is Asleep in Nora's Bed","For bedtime, ages 3 to 6"],"old-house":[B+"old-house/cover.webp","Grandma's House Thinks Nora Is Mom","For a sleepover, ages 4 to 7"],"boring-day":[B+"boring-day/cover.webp","The Most Boring Day in the World","For a hard school goodbye"],"loudest-no":[B+"loudest-no/cover.webp","The Loudest No on Maple Street","For big, loud feelings"],"night-shift":[B+"night-shift/cover.webp","The Night Shift","For kids scared of the dark"],"nervous-food":[B+"nervous-food/cover-home.webp","The Very Nervous Broccoli","For picky eaters"],"one-second-ouch":[B+"one-second-ouch/cover-home.webp","The One-Second Ouch","For getting a shot"],"best-loser":[B+"best-loser/cover.webp","The Best Loser in the World","For kids who hate losing"],"not-a-hat":[B+"not-a-hat/cover.webp","The Potty Went to the Bank","For learning the potty"],"red-knew":[B+"red-knew/cover.webp","Nell Knew the Whole Time","A fairy tale for one"],"in-the-hair":[B+"in-the-hair/cover.webp","Olive Found a Prince in Rapunzel's Hair","A fairy tale for one"],"fairest":[B+"fairest/cover.webp","Milo Is the Fairest of Them All","A fairy tale for one"],"uh-oh":[B+"uh-oh/cover.webp","Uh-Oh, Said Otis","A fairy tale for one"],"put-him-back":[B+"put-him-back/cover.webp","“Put Him Back,” Said Ada","A fairy tale for one"],"mitten-fits":[B+"mitten-fits/cover.webp","If the Mitten Fits, Lucy","A fairy tale for one"],"sit-down":[B+"sit-down/cover.webp","“Sit Down, Mama Bear!” Said Theo","A fairy tale for one"],"still-up":[B+"still-up/cover.webp","Gus Is Still Up There","A fairy tale for one"],"terribly":[B+"terribly/cover.webp","“Terribly, Thank You,” Said Rosie","A fairy tale for one"],"crumbs-home":[B+"crumbs-home/cover.webp","Ivy and Hugo Argued the Whole Way","A fairy tale for two"],"three-houses":[B+"three-houses/cover.webp","Three Little Pigs Named Max, Lucy and Ben","A fairy tale for three"],"never-bremen":[B+"never-bremen/cover.webp","Theo, Rosa, Finn and Birdie Will Be Here Any Minute","A fairy tale for four"],"in-my-words":[B+"in-my-words/draw-cover.webp","Dad, According to Leo","In Leo's own words"],"two-sides":[B+"two-sides/draw-cover.webp","Two Sides of Us","Marcus and Dana, ten years"],
      "our-pet":[B+"our-pet/pet-cover.webp","All About Biscuit","Our dog, 6 years and counting"],"big-sibling":[B+"big-sibling/draw-cover.webp","Mia Is Going to Be a Big Sister","Starring Mia, age 3"],"the-year-you-were":[B+"the-year-you-were/draw-cover.webp","Ava at Five","Book 5 on Ava's shelf"],
      "far-youve-come":[B+"far-youve-come/grad-cover.webp","Look How Far You've Come, Nia","Maple Street, class of 2027"],"fridge-gallery":[B+"fridge-gallery/art-rocket.webp","Maya's Year in Art","Kindergarten, by Maya, age 5"],
      "grandpas-stories":[B+"grandpas-stories/draw-cover.webp","When Grandpa Walt Was Little","Six stories, told by Grandpa"],"from-all-of-us":[B+"from-all-of-us/draw-cover.webp","For Denise, From All of Us","22 years at Bright Path"],
      "family-epic":[B+"family-epic/draw-cover.webp","The Parkers and the Gator of Caddo Lake","A comic with your names in it"],"welcome-baby":[B+"welcome-baby/draw-cover.webp","Welcome to the World, Luna","Before you, and the day you came"],
      "in-loving-memory":[B+"in-loving-memory/draw-cover.webp","Remembering Grandma Rose","In all of our words"],"thank-you-coach":[B+"thank-you-coach/cover.webp","Thank You, Coach Dan","From the Spring 2026 Comets"],"how-we-got-coach":[B+"how-we-got-coach/draw-cover.webp","How We Got Coach Dan","The true story, told by the Comets"],"coach-at-home":[B+"coach-at-home/cover.webp","Coach Dan, You Should See Them at Home","From the families of the Spring 2026 Comets"],"coach-rules":[B+"thank-you-coach/huddle.webp","Coach Dan’s Rules","As remembered by the Spring 2026 Comets"],"calendar":[B+"calendar/cover.webp","Maya's Art Calendar","Twelve months of her drawings"]};
    /* trim shape of each printed book, width x height (8.5x8.5 square, story and comic books portrait, art book, group book and calendar landscape) */
    const SHAPE={"grandpas-stories":[.8,1.04],"family-epic":[.68,1.04],"two-sides":[.8,1],"fridge-gallery":[1.22,.95],"from-all-of-us":[1.22,.95],"calendar":[1.25,.97]};
    const HAVE=new Set(["you-were-right","step-over","each-other","never-bremen","thank-you-coach","coach-rules","how-we-got-coach","coach-at-home","cant-find-shoe","slowpoke","all-did-it","voted-to-keep","used-to-be-quiet","oldest-quits","very-old","goodnight","goes-first","other-sock","goodnight-goes","goat-reason","big-bedtime","first-big-bedtime","everybodys-nose","wave","good-dad","disappear","carry","eight-oh-one","goodnight-warm","pretending","keys-asleep","one-question","just-a-minute","old-house","boring-day","loudest-no","night-shift","nervous-food","one-second-ouch","best-loser","not-a-hat","grandpas-stories","from-all-of-us","family-epic","welcome-baby","in-loving-memory","in-my-words","two-sides","our-pet","big-sibling","the-year-you-were","far-youve-come","fridge-gallery"]);
    const COLORS=["#c94f2c","#1f2a4d","#6f9282","#e0a21b","#1d5550","#b4475f","#3d5a80","#8a5a3c"];
    const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    /* the front of the ring shows the whole range (Jian: not too babyish): an older kid's story in front, a book for Dad and one for a couple two places to each side, where they show.
       LEAD goes out to the right, TAIL sits on the left; every other book lands in between, at the back. */
    const LEAD=["goat-reason","loudest-no","two-sides","best-loser","grandpas-stories","far-youve-come"],TAIL=["fridge-gallery","family-epic","one-question","in-my-words","the-year-you-were"];
    const pick=l=>l.map(id=>window.HHGifts.find(g=>g.id===id)).filter(Boolean);
    const shown=[...pick(LEAD),...window.HHGifts.filter(g=>!LEAD.includes(g.id)&&!TAIL.includes(g.id)),...pick(TAIL)];
    const items=shown.map(g=>({id:g.id,name:g.name,href:"gifts/"+g.id+".html",start:"start.html?gift="+g.id,price:g.price,line:(g.forLine||"")+(HHReady.takesPhotos(g)?" · Add your photos":"")}));
    const first=0;
    const n=items.length,step=360/n;
    const ring=document.createElement("div");ring.className="ring";
    const books=items.map((it,i)=>{const cv=COVERS[it.id]||[null,it.name,""],img=HAVE.has(it.id)?cv[0]:"assets/img/"+it.id+"-sm.webp",title=cv[1],sub=cv[2];
      const el=document.createElement("div");el.className="rb";const sh=SHAPE[it.id]||[1,1];el.style.setProperty("--bk",COLORS[i%COLORS.length]);el.style.setProperty("--aw",sh[0]);el.style.setProperty("--ah",sh[1]);
      el.innerHTML=`<div class="b3" aria-hidden="true"><div class="f front cov"><b>${esc(title)}</b><i data-bg="${img}"></i><small>${esc(sub)}</small><em>Hero House</em></div><div class="f back"><span>${esc(it.name)}</span></div><div class="f spine"><span>${esc(it.name)}</span></div><div class="f edge"></div><div class="f top"></div><div class="f bottom"></div></div>`;
      ring.appendChild(el);return el;});
    stage.prepend(ring);
    /* covers load as the ring brings them into sight, from the small copies (tools/covers); the full picture stands in if there isn't one */
    const dress=b=>{const i=b.querySelector("[data-bg]");if(!i)return;const full=i.dataset.bg,sm=full.replace(/^assets\/books\/([\w-]+)\/([\w-]+)\.webp$/,"assets/covers/$1--$2.webp"),im=new Image();i.removeAttribute("data-bg");
      im.onload=()=>{i.style.backgroundImage=`url(${im.src})`;};im.onerror=()=>{im.onerror=null;i.style.backgroundImage=`url(${full})`;};im.src=sm;};
    const info=document.createElement("div");info.className="ring-info";info.setAttribute("aria-live","polite");
    info.innerHTML=`<button type="button" class="ring-arrow" data-d="-1" aria-label="Previous book">‹</button><div class="ring-text"><b></b><span></span><div class="ring-ctas"><a class="btn light"></a><a class="ring-link">See inside</a></div></div><button type="button" class="ring-arrow" data-d="1" aria-label="Next book">›</button>`;
    stage.after(info);
    const iT=info.querySelector(".ring-text"),iB=iT.querySelector("b"),iS=iT.querySelector("span"),iGo=iT.querySelector(".btn"),iSee=iT.querySelector(".ring-link");
    let ang=-first*step,target=ang,vel=0,drag=null,moved=0,raf=0,cur=-1,R=300,u=150,idleT=0,hover=false,t0=performance.now();
    const size=()=>{const W=stage.clientWidth;u=Math.round(Math.max(132,Math.min(250,W*.27)));R=Math.round(Math.min(W*.52,u*2.6));stage.style.setProperty("--u",u+"px");stage.style.setProperty("--R",R+"px");};
    /* every book has a place on the ring: slot is where it is now, home is where it is going, order says which book is at each place */
    let order=items.map((_,i)=>i),lit=null;const slot=items.map((_,i)=>i),home=items.map((_,i)=>i);
    const wrap=d=>((d+n/2)%n+n)%n-n/2,place=o=>{order=o;o.forEach((b,at)=>{home[b]=at;});if(reduce)home.forEach((h,i)=>{slot[i]=h;});};
    const idx=a=>order[((Math.round(-a/step)%n)+n)%n];
    const showInfo=i=>{if(i===cur)return;cur=i;const it=items[i];iT.classList.remove("in");void iT.offsetWidth;
      iB.textContent=it.name;iS.textContent=it.line;iGo.textContent=`Personalize · $${it.price}`;iGo.href=it.start;iSee.href=it.href;iT.classList.add("in");
      books.forEach((b,k)=>b.classList.toggle("front",k===i));};
    /* the book in front gets a little bigger still while its category is under the mouse */
    let grow=0;
    const paint=now=>{grow+=((lit?.16:0)-grow)*(reduce?1:.13);const sway=reduce?0:Math.sin((now-t0)/1400)*6;
      books.forEach((b,i)=>{const far=wrap(home[i]-slot[i]);slot[i]=Math.abs(far)<.004?home[i]:slot[i]+far*.13;let th=(slot[i]*step+ang)%360;if(th>180)th-=360;if(th<-180)th+=360;const r=th*Math.PI/180;
        const x=Math.sin(r)*R,z=(Math.cos(r)-1)*R*.9+Math.max(0,1-Math.abs(th)/step)*u*.5,y=(1-Math.cos(r))*-u*.42,near=Math.max(0,1-Math.abs(th)/step),s=1+near*(.55+grow);
        const ry=th*.8+(near>.6?sway:0);
        b.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) scale(${s.toFixed(3)})`;
        b.style.zIndex=String(500+Math.round(z));const at=Math.abs(th);b.style.opacity=String(at>100?0:at>70?1-(at-70)/30:1);b.style.visibility=at>100?"hidden":"visible";if(at<=100)dress(b);});
      showInfo(idx(ang));};
    const loop=now=>{if(!drag){if(Math.abs(vel)>.05){ang+=vel;vel*=.93;target=Math.round(ang/step)*step;}else{vel=0;ang+=(target-ang)*.12;}}
      paint(now);if(!drag&&Math.abs(vel)<.05&&Math.abs(target-ang)<.02&&reduce){raf=0;return;}raf=requestAnimationFrame(loop);};
    const kick=()=>{if(!raf)raf=requestAnimationFrame(loop);};
    const go=d=>{vel=0;target=Math.round(target/step)*step-d*step;if(reduce)ang=target;kick();bump();};
    /* turns on its own every few seconds until someone touches it */
    let auto=!reduce;const bump=()=>{auto=false;};
    setInterval(()=>{if(auto&&!hover&&!lit&&!drag&&!document.hidden&&inView)go(1),auto=true;},4200);
    let inView=true;new IntersectionObserver(es=>es.forEach(e=>{inView=e.isIntersecting;if(inView)kick();else{cancelAnimationFrame(raf);raf=0;}})).observe(stage);
    info.querySelectorAll(".ring-arrow").forEach(btn=>btn.addEventListener("click",()=>go(+btn.dataset.d)));
    stage.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")hover=true;});stage.addEventListener("pointerleave",()=>{hover=false;});
    stage.addEventListener("pointerdown",e=>{drag={x:e.clientX,t:performance.now(),el:e.target.closest(".rb")};moved=0;vel=0;bump();stage.setPointerCapture(e.pointerId);kick();});
    stage.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,now=performance.now(),dt=Math.max(16,now-drag.t);moved+=Math.abs(dx);
      const k=step/(u*1.1);ang+=dx*k;vel=dx*k*(16/dt);drag.x=e.clientX;drag.t=now;});
    const end=()=>{if(!drag)return;const el=drag.el;drag=null;vel=Math.max(-8,Math.min(8,vel));
      if(moved<6&&el){const i=books.indexOf(el);if(i===cur){location.href=items[i].href;return;}const d=wrap(home[i]-home[cur]);vel=0;target=Math.round(target/step)*step-d*step;if(reduce)ang=target;}
      else target=Math.round((ang+vel*12)/step)*step;kick();};
    stage.addEventListener("pointerup",end);stage.addEventListener("pointercancel",()=>{drag=null;target=Math.round(ang/step)*step;kick();});
    /* a category in the menu brings its books to the front of the ring and dims the rest. The way from the menu down to the ring keeps them there; leaving both puts every book back. */
    const light=id=>{clearTimeout(offT);if(lit===id)return;const ids=(HHReady.shelf(id)||[]).map(x=>items.findIndex(it=>it.id===x)).filter(i=>i>=0);if(!ids.length)return;
      lit=id;vel=0;target=Math.round(target/step)*step;const c=((Math.round(-target/step)%n)+n)%n,o=Array(n).fill(-1);
      ids.slice(0,11).forEach((b,k)=>{const at=k%2?(k+1)/2:-k/2;o[((c+at)%n+n)%n]=b;});
      const rest=items.map((_,i)=>i).filter(i=>!o.includes(i));let r=0;for(let k=0;k<n;k++)if(o[k]<0)o[k]=rest[r++];
      place(o);stage.classList.add("lit");books.forEach((b,i)=>b.classList.toggle("on",ids.includes(i)));kick();};
    const unlight=()=>{if(!lit)return;lit=null;place(items.map((_,i)=>i));stage.classList.remove("lit");books.forEach(b=>b.classList.remove("on"));kick();};
    let offT=0;const off=ms=>{clearTimeout(offT);offT=setTimeout(()=>{if(drag){off(400);return;}unlight();},ms);};
    document.querySelectorAll('.site-head .nav a[href*="#"]').forEach(a=>{const id=a.getAttribute("href").split("#")[1];let onT=0;
      a.addEventListener("pointerenter",e=>{if(e.pointerType!=="mouse")return;clearTimeout(onT);onT=setTimeout(()=>light(id),lit?40:90);});
      a.addEventListener("pointerleave",()=>{clearTimeout(onT);off(700);});
      a.addEventListener("focus",()=>{if(a.matches(":focus-visible"))light(id);});a.addEventListener("blur",()=>off(200));});
    [stage,info].forEach(el=>{el.addEventListener("pointerenter",()=>clearTimeout(offT));el.addEventListener("pointerleave",()=>off(700));});
    size();ang=target=-first*step;paint(performance.now());kick();
    let rt=0;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{size();kick();},120);});
  }
});
})();
