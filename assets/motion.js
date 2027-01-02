/* Chimney Books motion (Jian, Dec 20: "cool effects" for parents who like them).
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
/* browsers only let sound start from a click or tap */
function wake(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;actx=actx||new AC();if(actx.state==="suspended")actx.resume();return true;}
function rustle(book){
  if(!soundOn())return;
  try{
    if(!wake())return;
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
    if(book)music(book);
  }catch(e){}
}

/* Music behind the book (Jian, Dec 21; many tunes instead of one, Dec 25), on top of the page sound. 27 tunes written for this
   shop, so there's nothing to license: tools/music/README.md. Each book has the one that fits its story. It starts on a page
   turn and fades out about 14 seconds after the last one. While the voice reads it stays on, much softer. The speaker button mutes it.
   TUNES: tune -> [length of the loop in seconds, the books that use it] */
const TUNES={"first-star":[68.57143,"goodnight goodnight-warm big-bedtime hold-you still-up welcome-baby"],
  "paper-boat":[76.8,"goodnight-goes in-the-hair big-sibling"],
  "sleepy-house":[103.78379,"keys-asleep heard-half im-fine"],
  "wave-goodbye":[91.42857,"wave first-big-bedtime found-a-hand"],
  "snow-window":[73.84615,"goes-first your-room step-over in-loving-memory"],
  "old-photographs":[106.66667,"you-were-there old-house very-old you-were-right two-mints older-than grandpas-stories"],
  "porch-light":[81.70213,"just-a-minute call-back some-left older-now half-of far-youve-come everybodys-here"],
  "kitchen-bossa":[94.42624,"one-question boring-day our-words two-sides"],
  "soft-shoe":[66.20689,"eight-oh-one pretending you-asleep not-that-much nothing-to-see from-all-of-us"],
  "bouncing-ball":[57.31342,"everybodys-nose peanut has-a-dragon used-to-be-quiet one-second-ouch youre-welcome doctor-now do-it"],
  "tiptoe":[73.84615,"night-shift what-cat clover-happy stay-there bottom-drawer fairest coming-this-way"],
  "island-porch":[68.57143,"each-other not-a-hat not-monday in-my-words coach-at-home"],
  "jig-in-boots":[55.38463,"mom-in-trouble burnt-one cant-find-shoe never-bremen one-of-each not-yet-hose"],
  "march-of-socks":[65.08474,"carry voted-to-keep same-age applause two-against coach-rules kid-parade"],
  "banjo-fence":[68.57143,"not-a-rex slowpoke socks three-houses picked-us our-pet"],
  "rag-tag":[72.91138,"all-did-it best-loser clang we-forgot fridge-gallery"],
  "kitchen-polka":[80.0,"good-dad oldest-quits a-pear two-stars two-and-two how-we-got-coach"],
  "bear-in-a-scarf":[48.0,"other-sock illustrator sit-down bear-smaller own-room first-everything"],
  "beanstalk":[60.95238,"goat-reason uh-oh tell-you-something knock-knock but-why who-took-six museum crowd ten-years true-kid"],
  "trail":[68.57143,"crumbs-home has-feet family-epic"],
  "tango-for-a-wolf":[67.36841,"red-knew nervous-food except"],
  "palace-minuet":[68.57143,"terribly put-him-back our-bed"],
  "carousel":[51.42857,"disappear mitten-fits needs-something your-wish only-one again"],
  "home-run":[83.47825,"thank-you-coach coach-softball coach-hockey"],
  "high-fives":[91.42857,"coach-soccer coach-flag-football coach-volleyball"],
  "victory-lap":[78.9041,"coach-basketball coach-football coach-cheer coach-lacrosse"],
  "city-taxi":[83.47825,"loudest-no spell-it starts-with-u stork lost-grown-ups not-lost-new-york"]};
const TUNE={};for(const t in TUNES)TUNES[t][1].split(" ").forEach(b=>TUNE[b]=t);
const MUSIC=new URL("music/",(document.currentScript&&document.currentScript.src)||location.href).href;
const LOUD=.4,UNDER=.14; /* while pages turn; under the voice */
const mus={name:null,src:null,out:null,at:0,last:0,under:false,timer:null,got:{},pos:{}};
function tuneData(name){return mus.got[name]=mus.got[name]||fetch(MUSIC+name+".mp3").then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();}).then(b=>new Promise((ok,no)=>actx.decodeAudioData(b,ok,no))).catch(e=>{delete mus.got[name];throw e;});}
function stopMusic(){const {name,src,out}=mus;clearInterval(mus.timer);mus.name=mus.src=null;if(!src)return;
  const t=actx.currentTime,L=TUNES[name][0];mus.pos[name]=(mus.at+t-mus.t0)%L; /* the next time it carries on from here */
  out.gain.cancelScheduledValues(t);out.gain.setTargetAtTime(0,t,.5);src.stop(t+2.5);}
function music(id,under){
  const name=TUNE[id];if(!name||!actx||!soundOn())return;
  mus.last=performance.now();mus.under=!!under;
  const level=under?UNDER:LOUD;
  if(mus.name===name){if(mus.src)mus.out.gain.setTargetAtTime(level,actx.currentTime,.4);return;}
  stopMusic();mus.name=name;
  for(const k in mus.got)if(k!==name)delete mus.got[k]; /* one tune in memory at a time */
  const job=mus.job={};
  tuneData(name).then(buf=>{if(mus.job!==job||mus.name!==name||!soundOn()||document.hidden)return;
    const s=mus.src=actx.createBufferSource(),dip=actx.createBiquadFilter(),g=mus.out=actx.createGain(),t=actx.currentTime,L=TUNES[name][0];
    /* the file is a little longer than the loop, so the seam can't be heard */
    s.buffer=buf;s.loop=true;s.loopStart=.05;s.loopEnd=.05+L;mus.at=mus.pos[name]||0;mus.t0=t;
    /* a little less where a voice is, so the words stay clear */
    dip.type="peaking";dip.frequency.value=2200;dip.Q.value=.7;dip.gain.value=-4;
    g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(mus.under?UNDER:LOUD,t,.6);
    s.connect(dip).connect(g).connect(actx.destination);s.start(t,.05+mus.at);
    clearInterval(mus.timer);mus.timer=setInterval(()=>{if(!soundOn()||document.hidden||(!mus.under&&performance.now()-mus.last>14000))stopMusic();},500);
  }).catch(()=>{if(mus.job===job)mus.name=null;});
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
   turn the phone to read it. It fills the page and never asks for the browser's own full screen mode: there Chrome lays
   "Drag from top and swipe..." over the book every time, and no page can switch that off (Jian, Dec 30: "very annoying"). */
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
  /* once the book is closed nothing may be sized any more, or it stays wider than its page (Dec 28) */
  const fit=()=>{if(!back.isConnected)return;const W=innerWidth,H=innerHeight,rot=H>W*1.15;back.classList.toggle("rot",rot);el.classList.toggle("rot",rot);
    const lw=rot?H:W,lh=rot?W:H; /* the long and short sides as the reader sees them */
    /* a phone that turns the page itself leaves a wide, very low screen: there the buttons stand beside the book, which gets the whole height (Dec 31) */
    const under=Math.min(lw-96,(lh-92)*2,1400),beside=Math.min(lw-244,(lh-12)*2),side=!rot&&lh<480&&beside>under;el.classList.toggle("side",side);
    const w=Math.max(260,side?beside:under);el.style.width=w+"px";
    /* whatever stands under the book, all of it stays on the screen: the book gives way */
    const over=el.offsetHeight-(lh-12);if(over>0)el.style.width=Math.max(260,w-over*2)+"px";};
  fit();addEventListener("resize",fit);
  const close=()=>{if(!fsOpen)return;fsOpen=null;removeEventListener("resize",fit);document.removeEventListener("keydown",key);removeEventListener("popstate",pop);
    el.classList.remove("hb-fs","rot","side");el.style.width="";ph.replaceWith(el);back.remove();el.dispatchEvent(new Event("hb-fs-close"));document.documentElement.classList.remove("hb-fs-on");
    if(history.state&&history.state.hbFull)history.back();};
  const key=e=>{if(e.key==="Escape")close();};
  /* the phone's Back button closes the book instead of leaving the page */
  const pop=()=>{if(!(history.state&&history.state.hbFull))close();};
  x.onclick=close;back.addEventListener("click",e=>{if(e.target===back)close();});
  document.addEventListener("keydown",key);
  fsOpen=close;
  try{history.pushState(Object.assign({},history.state,{hbFull:1}),"");}catch(e){}
  addEventListener("popstate",pop);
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
/* the Play button, "Read to me" until Jan 2, 2027 (Jian: "Just say play, not read to me to save space") (Jian, Dec 23): a recorded voice reads the sample and the pages turn by themselves. The reader picks who reads.
   Recordings: assets/voices/<book>/<voice>/NN.mp3, 00 = the closed cover, then one file for each open pair of pages from the title page on. They say the sample's own names.
   VOICES: n = number of recordings and quiet pairs, quiet = pairs with a picture and no words. How to record another book: tools/voices/README.md */
const VOICES={"keys-asleep":{n:19,quiet:[11],nonote:true},
  "clang":{n:25,quiet:[]},
  "other-sock":{n:12,quiet:[]},
  "wave":{n:14,quiet:[10]},
  "goes-first":{n:23,quiet:[18]},
  "goat-reason":{n:18,quiet:[14]},
  "goodnight-goes":{n:15,quiet:[]},
  "a-pear":{n:23,quiet:[]},
  "best-loser":{n:21,quiet:[10]},
  "shh":{n:29,quiet:[26]},
  "eight-oh-one":{n:18,quiet:[5,11]},
  "goodnight":{n:19,quiet:[]},
  "disappear":{n:21,quiet:[]},
  "night-shift":{n:17,quiet:[]},
  "one-question":{n:18,quiet:[]},
  "old-house":{n:21,quiet:[7,10,18]},
  "just-a-minute":{n:18,quiet:[]},
  "very-old":{n:18,quiet:[]},
  "call-back":{n:21,quiet:[]},
  "voted-to-keep":{n:18,quiet:[]},
  "boring-day":{n:19,quiet:[]},
  "one-second-ouch":{n:22,quiet:[]},
  "you-asleep":{n:27,quiet:[]},
  "socks":{n:27,quiet:[1]},
  "loudest-no":{n:18,quiet:[]},
  "our-words":{n:24,quiet:[]},
  "not-a-hat":{n:22,quiet:[]},
  "illustrator":{n:21,quiet:[]},
  "heard-half":{n:26,quiet:[1]},
  "nervous-food":{n:21,quiet:[]},
  "oldest-quits":{n:18,quiet:[]},
  "used-to-be-quiet":{n:18,quiet:[]},
  "everybodys-nose":{n:13,quiet:[],nonote:true},
  "good-dad":{n:16,quiet:[13]},
  "nothing-to-see":{n:19,quiet:[1]},
  "one-of-each":{n:19,quiet:[]},
  "two-mints":{n:22,quiet:[17]},
  "slowpoke":{n:20,quiet:[]},
  "starts-with-u":{n:26,quiet:[]},
  "carry":{n:20,quiet:[12]},
  "all-did-it":{n:22,quiet:[14]},
  "our-bed":{n:18,quiet:[1,15]},
  "same-age":{n:22,quiet:[]},
  "stay-there":{n:23,quiet:[14]},
  "you-were-right":{n:17,quiet:[13]},
  "kid-parade":{n:18,quiet:[10]},
  "crowd":{n:19,quiet:[1]},
  "museum":{n:19,quiet:[1]},
  "knock-knock":{n:18,quiet:[1]},
  "coming-this-way":{n:18,quiet:[1]},
  "do-it":{n:18,quiet:[1,10]},
  "but-why":{n:19,quiet:[1,13]},
  "who-took-six":{n:19,quiet:[1]},
  "true-kid":{n:19,quiet:[1]},
  "needs-something":{n:21,quiet:[14]},
  "applause":{n:26,quiet:[]},
  "step-over":{n:20,quiet:[]},
  "has-feet":{n:22,quiet:[17]},
  "stork":{n:19,quiet:[7]},
  "cant-find-shoe":{n:19,quiet:[]},
  "doctor-now":{n:21,quiet:[]},
  "except":{n:26,quiet:[20]},
  "found-a-hand":{n:21,quiet:[]},
  "youre-welcome":{n:19,quiet:[]}};
let readStop=null; /* only one book reads at a time */
/* o: base = folder of the recordings, at() = pair of pages now open, total() = how many there are, go(d) = turn, named() = what differs from the sample ("names", "names and details" or nothing).
   0 is the closed front cover, read by 00.mp3. 1 is the first opening, the name page, which nobody reads. From 2 on a recording is one number behind.
   cut: 1 = the last pair is left out (the photo page at the end, in the preview of a family that put nothing there), so its recording is left out too.
   titled: 1 is the title page alone, read by 01.mp3, and 2 is the giver's message beside the child's name, read by 01-note.mp3 (tools/voices/split-title.py). quiet 1 = a title page with nothing to read, nonote = no recording of a message */
function reader(el,id,o){
  const B=VOICES[id];const end=B?B.n-(o.cut||0):0;if(!B||!window.Audio||o.total()!==end+1)return null;
  const rec=i=>i&&i-1,T=!!o.titled,quiet=i=>T&&i===1?B.quiet.includes(1):T&&i===2?!!B.nonote:i===1||i>1&&B.quiet.includes(rec(i));
  let on=false,timer=null,mine=false,clip="";
  const a=new Audio(),nxt=new Audio();a.preload=nxt.preload="none";
  const src=i=>`${o.base}${id}/${T&&i===1?"01":T&&i===2?"01-note":String(rec(i)).padStart(2,"0")}.mp3`;
  const btn=document.createElement("button");btn.type="button";btn.className="hb-read";
  const bar=document.createElement("div");bar.className="hb-readers";
  const say=bar.appendChild(document.createElement("em"));
  const draw=()=>{btn.setAttribute("aria-pressed",on?"true":"false");
    btn.innerHTML=`<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="${on?"M6 5h4v14H6zM14 5h4v14h-4z":"M7 4.5v15l12-7.5z"}" fill="currentColor"/></svg><b>${on?"Pause":"Play"}</b>`;btn.setAttribute("aria-label",on?"Pause the reading":"Play, read the book aloud");
    const w=o.named();say.textContent=w?`It reads the sample's ${w}.`:"";say.hidden=!say.textContent;
    /* a choice that adds or drops a page: the recording no longer fits, so the button steps aside */
    bar.hidden=o.total()!==end+1;if(bar.hidden&&on)stop();};
  const stop=()=>{if(on)stopMusic();on=false;clearTimeout(timer);a.pause();if(readStop===stop)readStop=null;draw();};
  const next=wait=>{clearTimeout(timer);timer=setTimeout(()=>{if(!on)return;if(!el.isConnected||o.at()>=end){stop();return;}mine=true;o.go(1);mine=false;page(700);},wait);};
  /* the voice waits for the paper to settle */
  const page=wait=>{clearTimeout(timer);a.pause();music(id,true);const i=o.at();
    const j=i||T?i+1:2;if(j<=end&&!quiet(j)){nxt.preload="auto";nxt.src=src(j);}
    if(quiet(i)){next(i===1?2200:3200);return;}
    a.src=clip=src(i);const play=()=>{if(on)a.play().catch(e=>{if(e.name!=="AbortError")stop();});};
    if(wait)timer=setTimeout(play,wait);else play();};
  /* the order page takes the preview away between steps, and the voice goes with it */
  a.ontimeupdate=()=>{if(on&&!el.isConnected)stop();};
  a.onended=()=>next(650);a.onerror=()=>{if(on)stop();};
  const start=()=>{if(readStop)readStop();readStop=stop;on=true;wake();draw();if(o.at()>=end){mine=true;o.go(-end);mine=false;}page(0);};
  /* paused in the middle of a page: carry on from the same word */
  btn.onclick=()=>{if(on){stop();return;}if(clip===src(o.at())&&a.currentTime>0&&!a.ended){if(readStop)readStop();readStop=stop;on=true;wake();music(id,true);draw();a.play().catch(stop);}else start();};
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&on)stop();});
  draw();
  return {btn,bar,draw,reading:()=>on,turned(){if(on&&!mine)page(700);}};
}
window.HHMotion={flip,flip1,rustle,music,stopMusic,musicNow:()=>({name:mus.name,playing:!!mus.src,under:mus.under,level:mus.out&&mus.out.gain.value}),soundButton,fullButton,turnGestures,reader,VOICES,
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
  // threshold 0: a block many screens tall can never show 8% of itself on a phone, and would stay invisible
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{rootMargin:"0px 0px -60px 0px",threshold:0});
  /* a fully clipped element never counts as on screen, so watch its parent for the photo wipes */
  const clipIo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.querySelectorAll(":scope > .rv-clip,:scope > .rv").forEach(c=>c.classList.add("in"));clipIo.unobserve(e.target);}}),{rootMargin:"0px 0px -60px 0px",threshold:0});
  const watch=()=>{document.querySelectorAll(".rv:not(.in)").forEach(e=>{const pr=e.parentElement;if(pr&&/auto|scroll/.test(getComputedStyle(pr).overflowX))clipIo.observe(pr);else io.observe(e);});document.querySelectorAll(".rv-clip:not(.in)").forEach(e=>clipIo.observe(e.parentElement));};watch();
  /* cards that the catalog filter or other scripts add later */
  new MutationObserver(()=>{document.querySelectorAll(groups).forEach(g=>[...g.children].forEach((c,i)=>{if(!c.classList.contains("rv")){c.classList.add("rv");c.style.setProperty("--rd",Math.min(i,8)*60+"ms");}}));watch();}).observe(document.getElementById("app")||document.body,{childList:true,subtree:true});

  /* product cards lean toward the mouse a little */
  if(fine&&!reduce){document.addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest(".card .art");document.querySelectorAll(".card .art.tilting").forEach(a=>{if(a!==c){a.classList.remove("tilting");a.style.transform="";}});if(!c)return;const r=c.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.classList.add("tilting");c.style.transform=`perspective(900px) rotateX(${-y*5}deg) rotateY(${x*7}deg) translateY(-4px)`;},{passive:true});}

  /* the opening screen: our best books, one for a category (CAST below), one large in the middle and the next ones small beside it.
     Drag, use the arrows, or point at a category in the menu (Jian, Dec 23: clean, high class, only the best book of each category). */
  const stage=document.getElementById("float-stage");
  if(stage&&window.HHGifts&&!stage.querySelector(".hs-track")){
    /* real book covers: [cover art, title on the cover, small line]. A book with no cover art yet falls back to its product photo. */
    const B="assets/books/";
    const COVERS={"own-room":[B+"own-room/cover-girl.webp","Nora Gets Her Own Room","Sam and Theo don't."],"half-of":[B+"half-of/cover-boy-mom.webp","Half of Mom","By Sam. Also by Theo."],"one-of-each":[B+"one-of-each/cover.webp","One of Each What?","Asked by Nora. And Sam."],"has-feet":[B+"has-feet/cover.webp","Grandma Has Feet","As seen by Otis."],"stay-there":[B+"stay-there/cover.webp","You Stay There, Mom","Everything is fine."],"except":[B+"except/coverg.webp","No Jumping on the Beds, Except Nora","The rules at Grandma's house"],"stay-there":[B+"stay-there/cover.webp","You Stay There, Mom","Everything is fine."],"except":[B+"except/coverg.webp","No Jumping on the Beds, Except Nora","The rules at Grandma's house"],"youre-welcome":[B+"youre-welcome/cover-home.webp","You're Welcome, Sam","Your whole year, told by the ones who did it"],"our-bed":[B+"our-bed/cover.webp","A Short History of Our Bed","Dana and Marcus. The first nine years."],"found-a-hand":[B+"found-a-hand/cover.webp","Luna Found a Hand","A full report on the first year"],"same-age":[B+"same-age/cover-home.webp","Dad Is Six, Too","By Otis, who is also six"],"two-mints":[B+"two-mints/cover.webp","Two Butterscotches","For Otis, about Grandpa's coat"],"you-were-right":[B+"you-were-right/cover.webp","You Were Right, Dana","A full list of corrections"],"step-over":[B+"step-over/cover.webp","We Still Step Over Biscuit","13 years, and counting"],"each-other":[B+"each-other/draw-cover.webp","Nora, Sam and June, According to Each Other","Words and drawings by all of us"],"voted-to-keep":[B+"voted-to-keep/cover-3.webp","Nora, Sam and June Voted to Keep Dad","From all the kids"],"cant-find-shoe":[B+"cant-find-shoe/cover.webp","Nobody Can Find June's Shoe","For cousins"],"slowpoke":[B+"slowpoke/cover.webp","Only Nora and Sam Can Call June Slowpoke","For the youngest"],"all-did-it":[B+"all-did-it/cover.webp","Nora Did It. So Did Sam. So Did June.","For kids who stick together"],"used-to-be-quiet":[B+"used-to-be-quiet/cover.webp","It Was Quiet Until Nora, Sam and June","For loud families"],"oldest-quits":[B+"oldest-quits/cover.webp","Nora Quits","For the oldest"],"very-old":[B+"very-old/cover-3.webp","Nora, Sam and June Are Very, Very Old","For brothers and sisters"],"goodnight":[B+"goodnight/cover-girl.webp","Goodnight, Nora","A bedtime story"],"other-sock":[B+"other-sock/cover.webp","Nora's Other Sock","For bedtime, ages 0 to 2"],"goes-first":[B+"goes-first/cover.webp","Nora Goes First","For bedtime, ages 2 to 5"],"goodnight-goes":[B+"goodnight-goes/cover.webp","Where Nora's Goodnight Went","For bedtime, ages 4 to 6"],"big-bedtime":[B+"big-bedtime/cover-girl.webp","Nora's Big Bedtime Book","Three stories, ages 4 to 8"],"first-big-bedtime":[B+"first-big-bedtime/cover.webp","Nora's First Big Bedtime Book","Three stories, ages 1 to 4"],"goat-reason":[B+"goat-reason/cover-home.webp","Nora and the Goat Who Had a Reason","For bedtime, ages 6 to 8"],"everybodys-nose":[B+"everybodys-nose/cover.webp","Nora Got Everybody's Nose","For bedtime, ages 0 to 2"],"wave":[B+"wave/cover.webp","Wave, Nora!","For bedtime, ages 0 to 2"],"good-dad":[B+"good-dad/cover.webp","Good Dad!","For bedtime, ages 0 to 2"],"disappear":[B+"disappear/cover-girl.webp","Nora Can Make Anything Disappear","For bedtime, ages 2 to 4"],"carry":[B+"carry/cover.webp","Somebody Carry Nora","For bedtime, ages 2 to 4"],"eight-oh-one":[B+"eight-oh-one/cover.webp","What Happens at 8:01","For bedtime, ages 6 to 8"],"goodnight-warm":[B+"goodnight-warm/cover.webp","Keep This Goodnight Warm","For a grandparent on the other side of the world, ages 4 to 7"],"pretending":[B+"pretending/cover.webp","Nora and Sam Are Pretending to Be Asleep","For two kids who share a room, ages 3 to 8"],"keys-asleep":[B+"keys-asleep/cover.webp","Nora Put the Keys to Bed","For bedtime, ages 1 to 4"],"one-question":[B+"one-question/cover.webp","Nora Has One Question","For bedtime, ages 5 to 8"],"just-a-minute":[B+"just-a-minute/cover.webp","Everybody Is Asleep in Nora's Bed","For bedtime, ages 3 to 6"],"old-house":[B+"old-house/cover-home.webp","Grandma's House Thinks Nora Is Mom","For a sleepover, ages 4 to 7"],"boring-day":[B+"boring-day/cover-home.webp","The Most Boring Day in the World","For a hard school goodbye"],"loudest-no":[B+"loudest-no/cover.webp","The Loudest No on Maple Street","For big, loud feelings"],"night-shift":[B+"night-shift/cover.webp","The Night Shift","For kids scared of the dark"],"nervous-food":[B+"nervous-food/cover-home.webp","The Very Nervous Broccoli","For picky eaters"],"one-second-ouch":[B+"one-second-ouch/cover-home.webp","The One-Second Ouch","For getting a shot"],"best-loser":[B+"best-loser/cover-home.webp","The Best Loser in the World","For kids who hate losing"],"not-a-hat":[B+"not-a-hat/cover.webp","The Potty Went to the Bank","For learning the potty"],"red-knew":[B+"red-knew/cover.webp","Nell Knew the Whole Time","A fairy tale for one"],"in-the-hair":[B+"in-the-hair/cover.webp","Olive Found a Prince in Rapunzel's Hair","A fairy tale for one"],"fairest":[B+"fairest/cover.webp","Milo Is the Fairest of Them All","A fairy tale for one"],"uh-oh":[B+"uh-oh/cover.webp","Uh-Oh, Said Otis","A fairy tale for one"],"put-him-back":[B+"put-him-back/cover.webp","“Put Him Back,” Said Ada","A fairy tale for one"],"mitten-fits":[B+"mitten-fits/cover.webp","If the Mitten Fits, Lucy","A fairy tale for one"],"sit-down":[B+"sit-down/cover.webp","“Sit Down, Mama Bear!” Said Theo","A fairy tale for one"],"still-up":[B+"still-up/cover.webp","Gus Is Still Up There","A fairy tale for one"],"doctor-now":[B+"doctor-now/cover.webp","Doctor Nora Will See You Now","A story for one"],"not-yet-hose":[B+"not-yet-hose/cover.webp","Not Yet, Firefighter Nora!","A story for one"],"lost-grown-ups":[B+"lost-grown-ups/cover.webp","Officer Nora and the Lost Grown-Ups","A story for one"],"needs-something":[B+"needs-something/cover.webp","Chef Nora Says It Needs Something","A story for one"],"terribly":[B+"terribly/cover.webp","“Terribly, Thank You,” Said Rosie","A fairy tale for one"],"crumbs-home":[B+"crumbs-home/cover.webp","Ivy and Hugo Argued the Whole Way","A fairy tale for two"],"three-houses":[B+"three-houses/cover.webp","Three Little Pigs Named Max, Lucy and Ben","A fairy tale for three"],"never-bremen":[B+"never-bremen/cover.webp","Theo, Rosa, Finn and Birdie Will Be Here Any Minute","A fairy tale for four"],"in-my-words":[B+"in-my-words/draw-cover.webp","Dad, According to Leo","Words and drawings by Leo, age 6"],"two-sides":[B+"two-sides/draw-cover.webp","Two Sides of Us","Marcus and Dana, ten years"],
      "our-pet":[B+"our-pet/pet-cover.webp","All About Biscuit","Our dog, 6 years and counting"],"big-sibling":[B+"big-sibling/draw-cover.webp","Mia Is Going to Be a Big Sister","Starring Mia, age 3"],"the-year-you-were":[B+"the-year-you-were/draw-cover.webp","Ava at Five","Book 5 on Ava's shelf"],
      "far-youve-come":[B+"far-youve-come/grad-cover.webp","Look How Far You've Come, Nia","Maple Street, class of 2027"],"fridge-gallery":[B+"fridge-gallery/art-dino.webp","Maya's Year in Art","Kindergarten, by Maya, age 5"],
      "grandpas-stories":[B+"grandpas-stories/draw-cover.webp","Grandpa Walt's Stories","Told by Grandpa Walt, for Noah"],"from-all-of-us":[B+"from-all-of-us/draw-cover.webp","For Denise, From All of Us","22 years at Bright Path"],
      "family-epic":[B+"family-epic/draw-cover.webp","The Parkers and the Gator of Caddo Lake","A comic with your names in it"],"welcome-baby":[B+"welcome-baby/draw-cover.webp","Welcome to the World, Luna","Before you, and the day you came"],
      "in-loving-memory":[B+"in-loving-memory/draw-cover.webp","Remembering Grandma Rose","In all of our words"],"thank-you-coach":[B+"thank-you-coach/cover-team.webp","Thank You, Coach Dan","From the Spring 2026 Comets"],"coach-basketball":[B+"coach-basketball/cover-team.webp","Thank You, Coach Dan","From the Winter 2026 Kangaroos"],"how-we-got-coach":[B+"how-we-got-coach/draw-cover.webp","How We Got Coach Dan","The true story, told by the Comets"],"coach-at-home":[B+"coach-at-home/cover.webp","Coach Dan, You Should See Them at Home","From the families of the Spring 2026 Comets"],"coach-rules":[B+"thank-you-coach/huddle.webp","Coach Dan’s Rules","As remembered by the Spring 2026 Comets"],"calendar":[B+"calendar/cover.webp","Maya's Art Calendar","Twelve months of her drawings"]};
    /* trim shape of each printed book, width x height (8.5x8.5 square, story and comic books portrait, art book, group book and calendar landscape) */
    const SHAPE={"grandpas-stories":[.8,1.04],"family-epic":[.68,1.04],"two-sides":[.8,1],"fridge-gallery":[1.22,.95],"from-all-of-us":[1.22,.95],"calendar":[1.25,.97]};
    const HAVE=new Set(["own-room","half-of","one-of-each","has-feet","stay-there","except","stay-there","except","youre-welcome","our-bed","found-a-hand","same-age","two-mints","you-were-right","step-over","each-other","never-bremen","three-houses","put-him-back","in-the-hair","terribly","uh-oh","sit-down","fairest","still-up","mitten-fits","needs-something","doctor-now","thank-you-coach","coach-basketball","coach-rules","how-we-got-coach","coach-at-home","cant-find-shoe","slowpoke","all-did-it","voted-to-keep","used-to-be-quiet","oldest-quits","very-old","goodnight","goes-first","other-sock","goodnight-goes","goat-reason","big-bedtime","first-big-bedtime","everybodys-nose","wave","good-dad","disappear","carry","eight-oh-one","goodnight-warm","pretending","keys-asleep","one-question","just-a-minute","old-house","boring-day","loudest-no","night-shift","nervous-food","one-second-ouch","best-loser","not-a-hat","grandpas-stories","from-all-of-us","family-epic","welcome-baby","in-loving-memory","in-my-words","two-sides","our-pet","big-sibling","the-year-you-were","far-youve-come","fridge-gallery"]);
    const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    /* the showcase, picked by hand (Jian, Dec 25: only our best books, nothing that feels like AI, and no child or parent drawn so real that a family would say "that isn't ours"). [category, color of the spine, book]. The first is in the middle when the page opens, the next ones to its right, the last ones to its left.
       A category with no cover good enough stays out until it has one. Every category in the menu needs a book here, and every book must be READY in tools/qc. */
    /* ORDER, Dec 28, 2026 (Jian: "Place the potential best sellers (research based ...) front and centered"): birthday first, then the kinds of personalized books with the most reviews at the big shops: Dad and Mom, couples, bedtime, new baby, pets, siblings, family, grandparents. Coaches and the art gallery stand just left of the middle, so they stay in sight. Order it again from our own sales once there are some. */
    const CAST=[["birthday","#ff6b3d","youre-welcome"],["parents","#ffd447","stay-there"],["couples","#aebdbd","our-bed"],["bedtime","#1b2540","goat-reason"],["baby","#f04e23","clang"],["pets","#d9b425","socks"],["siblings","#cdbf9d","very-old"],["family","#d9ab22","our-words"],["grandparents","#1f2a52","except"],["hard-things","#c9c6bb","best-loser"],["memory","#c9bb97","two-mints"],["coach","#1c4793","thank-you-coach"],["art","#f2c230","fridge-gallery"]];
    /* the printed cover itself, edge to edge. ink = title color, at = where the title stands (t top, l top left, b bottom left, bn on the coach's banner), w = its width, fs = its size, bg = color behind the art, down = how far the art is moved down, tags = names written on the art. t = a cover that is only type. The art and the title are the ones on the real cover: tools/qc/covers.mjs checks both. */
    const RED="#b3261e",FACE={"old-house":{ink:"#fff3dc",at:"t",w:92,fs:.088},"own-room":{ink:"#f8efd8",at:"t",w:86,fs:.085},"half-of":{ink:"#a8321f",at:"t",w:90,fs:.1},"one-of-each":{ink:"#a8245c",at:"t",w:94,fs:.088},"has-feet":{ink:"#1f6b3a",at:"t",fs:.1},"goat-reason":{ink:"#fff8ea",at:"l",w:62,fs:.062},"boring-day":{ink:RED,at:"t",w:84,fs:.088},"except":{ink:RED,at:"t",fs:.082},"stay-there":{ink:"#c23a17",at:"t",fs:.1},"except":{ink:RED,at:"t",fs:.082},"stay-there":{ink:"#c23a17",at:"t",fs:.1},"same-age":{ink:RED,at:"t",fs:.092},"our-bed":{ink:"#23262b",at:"t",w:72,fs:.088},"very-old":{ink:RED,at:"t",w:84,fs:.08},"best-loser":{ink:RED,at:"t",w:72,fs:.094,tags:[["Otis",31.8,82.7,-4],["Grandpa",72.5,82.7,3]]},"thank-you-coach":{ink:"#fff",at:"bn",w:68,fs:.096,sans:1},"coach-basketball":{ink:"#fff",at:"bn",w:62,fs:.096,sans:1},"two-mints":{ink:RED,at:"t",fs:.092},
      "our-words":{t:"The Dictionary of the Riveras",w:82,ink:"#5a3500",bg:"#f9cf4a",at:"b",fs:.125},"socks":{t:"Biscuit Can Explain the Socks",ink:"#1f4fb0",bg:"#ffd640",at:"b",w:80,fs:.125,sans:1},"clang":{t:"Clang",ink:"#fff6e6",bg:"#f04e23",at:"b",fs:.2,sans:1},"youre-welcome":{ink:"#fff8ea",at:"t",fs:.105,sans:1}};
    /* what the big book is for, in plain words: one line per book. A book without a line shows its forLine from gifts.js. */
    const USES={"own-room":"For a mom or dad of three, one of them the only girl or the only boy, ages 4 to 8","half-of":"For a mom or dad of two boys or two girls, ages 4 to 8","one-of-each":"For a mom or dad of one girl and one boy, ages 3 to 8","has-feet":"Before or after a visit from far away","stay-there":"For Mother's Day, Father's Day or a birthday, with breakfast","except":"For grandparents who used to have rules, ages 4 to 8","stay-there":"For Mother's Day, Father's Day or a birthday, with breakfast","except":"For grandparents who used to have rules, ages 4 to 8","same-age":"A kid explains Dad, who has only been a dad for six years","our-bed":"For two people who share a blanket, in theory","our-words":"What everybody in your family really means","how-we-got-coach":"For the parent who said yes to coaching, with every kid's name in it","best-loser":"For kids who hate losing, and whoever has to play with them, ages 4 to 8","clang":"The baby is asleep, and the whole house is loud","socks":"Told by your own dog, about where your socks go","two-mints":"A gentle story for a child who lost a grandparent","youre-welcome":"A book for every birthday from 1 to 10. This one is for turning 6.","needs-something":"Your child is the chef, and the soup is almost right","doctor-now":"Your child is the doctor, and the whole town is in the waiting room","still-up":"Jack and the Beanstalk, for a pocket full of treasure","mitten-fits":"Cinderella, for whoever comes home with one mitten","fairest":"Snow White, for whoever says it isn't fair","sit-down":"Goldilocks, for whoever never sits down at supper","uh-oh":"Sleeping Beauty, for a child who is up before everybody","terribly":"The Princess and the Pea, for a child who feels every crumb in the bed","in-the-hair":"Rapunzel, for a child who screams when the brush comes out","put-him-back":"Beauty and the Beast, for a child who liked him better before","goat-reason":"A bedtime story for ages 6 to 8, starring your child and a goat with a ladder","in-my-words":"Your child explains Mom or Dad, and we print every word","two-sides":"You both answer the same questions, and the answers never match","family-epic":"A comic about a family trip, with your names and an alligator in it","fridge-gallery":"A year of your child's drawings in one book, macaroni and all","very-old":"All your kids in one story, very old and still arguing","thank-you-coach":"A page from every kid on the team, in their own sport","coach-basketball":"A page from every kid on the team. We have nine more sports, too","loudest-no":"A funny story for big, loud feelings, ages 3 to 7","welcome-baby":"Tells your baby what happened before they came","our-pet":"All about your dog or cat","in-loving-memory":"Everybody's memories of somebody you miss","grandpas-stories":"A grandparent's own stories, before somebody else tells them wrong","the-year-you-were":"The year your child just had, for their birthday"};
    /* a tap on the big book, or on the line under it, opens its collection, not this one book (Jian, Jan 1, 2027): the steps of the Start button, pickBook() in site.js */
    /* before a holiday some categories come first: FIRST in season.js */
    const lead=((window.HHSeason||{}).first||[]).map(id=>CAST.find(c=>c[0]===id)).filter(Boolean),cast=lead.concat(CAST.filter(c=>!lead.includes(c)));
    const items=cast.map(c=>[c[0],...((window.HHSeason||{}).swap||{})[c[0]]||c.slice(1)]).map(([id,color,book])=>{const g=window.HHGifts.find(x=>x.id===book&&!x.draft)||window.HHGifts.find(x=>x.id===HHReady.shelf(id)[0]);return g&&{id:g.id,shelf:id,kind:HHReady.shelfName(id),color,name:g.name,use:USES[g.id]||g.forLine,href:`choose.html#${id}`,see:id==="birthday"?"See every age":id==="art"?"See the art gallery":HHReady.shelf(id).length>1?`See all ${HHReady.shelf(id).length} books`:"See the book",price:g.price};}).filter(Boolean);
    const n=items.length,track=document.createElement("div");track.className="hs-track";
    const books=items.map(it=>{const fc=FACE[it.id],cv=fc&&fc.t?[null,fc.t,""]:COVERS[it.id]||[null,it.name,""],img=HAVE.has(it.id)?cv[0]:`assets/img/${it.id}-sm.webp`,sh=SHAPE[it.id]||[1,1],el=document.createElement("div");el.className=`hs-book${sh[0]>1?" wide":""}`;
      el.style.setProperty("--bk",it.color);el.style.setProperty("--aw",sh[0]);el.style.setProperty("--ah",sh[1]);
      const face=fc?`<div class="f front real at-${fc.at}${fc.sans?" sans":""}" style="--ink:${fc.ink};--fs:${fc.fs};--tw:${fc.w||88}%;--down:${fc.down||0}%${fc.bg?`;background:${fc.bg}`:""}">${fc.t?"":`<i data-bg="${img}"></i>`}<b>${esc(cv[1])}</b>${(fc.tags||[]).map(t=>`<u style="left:${t[1]}%;top:${t[2]}%;rotate:${t[3]}deg;${t[4]||t[0].length>5?`font-size:calc(var(--u)*${t[4]||.031})`:""}">${esc(t[0])}</u>`).join("")}<s></s></div>`:`<div class="f front${it.id==="fridge-gallery"?" ink":it.id==="in-my-words"?" ink taped":""}"><b>${esc(cv[1])}</b><i data-bg="${img}"${it.id==="fridge-gallery"?' style="background-position:50% 62%"':""}></i><small>${esc(cv[2])}</small><s></s></div>`;
      el.innerHTML=`<div class="hs-shadow"></div><div class="hs-tag" aria-hidden="true">${esc(it.kind)}</div><div class="hs-b" aria-hidden="true"><div class="f page"><b>${esc(cv[1])}</b><em>Chimney Books</em></div><div class="f spine"></div><div class="f edge"></div><div class="f bottom"></div>${face}</div>`;
      track.appendChild(el);return el;}),inner=books.map(b=>b.querySelector(".hs-b")),shade=books.map(b=>b.querySelector(".hs-shadow")),tags=books.map(b=>b.querySelector(".hs-tag"));
    stage.prepend(track);const early=stage.querySelector(".hs-first");
    /* covers load as they come near the middle, from the small copies (tools/covers); the full picture stands in if there isn't one */
    const dress=b=>{const i=b.querySelector("[data-bg]");if(!i)return;const full=i.dataset.bg,sm=full.replace(/^assets\/books\/([\w-]+)\/([\w-]+)\.webp$/,"assets/covers/$1--$2.webp"),im=new Image();im.fetchPriority=b===books[at(pos)]?"high":"auto";i.removeAttribute("data-bg"); /* before the small pictures further down the page */
      im.onload=()=>{i.style.backgroundImage=`url(${im.src})`;};im.onerror=()=>{im.onerror=null;i.style.backgroundImage=`url(${full})`;};im.src=sm;};
    const info=document.createElement("div");info.className="hs-info";/* read out only after a press on an arrow, not while the books move by themselves */
    info.innerHTML=`<button type="button" class="hs-arrow" data-d="-1" aria-label="Previous book"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg></button><a class="hs-text"><small></small><b></b><span></span></a><button type="button" class="hs-arrow" data-d="1" aria-label="Next book"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg></button>`;
    stage.after(info);
    const txt=info.querySelector(".hs-text"),[tK,tB,tS]=txt.children;
    /* pos = which book is in the middle, as a number that glides. A spring moves it, so a new target in mid-move bends the path instead of restarting it. */
    let pos=0,vel=0,target=0,soft=70,drag=null,moved=0,raf=0,last=0,cur=-1,u=300,W=1200,intro=reduce?1:0,grow=0,lit=false,over=false,inView=true,auto=!reduce,tx=0,ty=0,rx=0,ry=0;
    /* held = the books stay where they are while somebody types a name (assets/inside.js) */
    let held=false;const tell=t=>stage.dispatchEvent(new CustomEvent(t));
    /* rest = the page has loaded. Until then a phone fetches only the covers it can show: the middle one and its two neighbors */
    let rest=document.readyState==="complete";if(!rest)addEventListener("load",()=>{rest=true;paint();});
    const wrap=d=>((d+n/2)%n+n)%n-n/2,at=p=>((Math.round(p)%n)+n)%n;
    const size=()=>{W=stage.clientWidth;const phone=W<700;u=Math.round(phone?Math.min(W*.6,290):Math.max(230,Math.min(W*.27,innerHeight*.355,380)));stage.style.setProperty("--u",u+"px");};
    const say=i=>{if(i===cur)return;cur=i;const it=items[i];txt.classList.remove("in");void txt.offsetWidth;tK.textContent=it.kind;tB.textContent=it.use;tS.textContent=it.see;txt.href=it.href;txt.classList.add("in");books.forEach((b,k)=>b.classList.toggle("mid",k===i));tell("hs-mid");};
    /* where a book stands, d places from the middle: 1 = right next to it */
    const mix=(a,b,t)=>a+(b-a)*t,LANES=[[0,1],[.93,.6],[1.53,.46],[2.02,.38]],lane=a=>{const i=Math.min(2,Math.floor(a)),t=Math.min(1,a-i);return[mix(LANES[i][0],LANES[i+1][0],t),mix(LANES[i][1],LANES[i+1][1],t)];};
    /* a wide or enlarged book in the middle pushes the others out, so they never touch */
    const wide=items.map(it=>(SHAPE[it.id]||[1])[0]);
    const paint=()=>{const push=items.reduce((p,_,i)=>p+Math.max(0,1-Math.abs(wrap(i-pos)))*(Math.max(0,wide[i]*(1+grow)-1)/2),0);books.forEach((b,i)=>{const d=wrap(i-pos),a=Math.abs(d),side=Math.sign(d),[lx,ls]=lane(a),mid=Math.max(0,1-a),op=Math.max(0,Math.min(1,2.9-a))*(a<.5?1:Math.min(1,intro*1.4));
        if(op<=0){b.style.visibility="hidden";return;}
        if(a<(rest||W>=700?3.2:1.6))dress(b);
        const s=ls*(1+mid*grow)*(.94+.06*(early?Math.max(intro,mid):intro)),x=side*(lx+push*Math.min(1,a))*u*intro,turn=-side*Math.min(1,a)*24+mid*ry;
        b.style.visibility="visible";b.style.opacity=op.toFixed(3);b.style.zIndex=String(100-Math.round(a*10));
        b.style.transform=`translate3d(${x.toFixed(2)}px,0,0) scale(${s.toFixed(4)})`;
        inner[i].style.transform=`rotateX(${(mid*rx).toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`;shade[i].style.opacity=(.35+.65*mid).toFixed(2);
        /* the collection's name under a small book: same type size at any scale, and only when all of it fits on the screen. The big book has its name below, larger. */
        const room=W/2-Math.abs(x)-Math.max(u*ls*.5,62);tags[i].style.transform=`scale(${(1/s).toFixed(4)})`;tags[i].style.opacity=(Math.max(0,1-mid*2.2)*Math.max(0,Math.min(1,room/16+1))*Math.max(0,Math.min(1,intro*2-1))).toFixed(2);});
      say(at(pos));};
    const loop=now=>{const dt=Math.min(.034,(now-(last||now))/1000);last=now;
      for(let k=0;k<2;k++){const h=dt/2;if(!drag){vel+=(soft*(target-pos)-2*Math.sqrt(soft)*vel)*h;pos+=vel*h;}}
      const ease=1-Math.exp(-dt*9);intro+=(1-intro)*(1-Math.exp(-dt*3.6));grow+=((lit?.12:0)-grow)*ease;rx+=(tx-rx)*ease;ry+=(ty-ry)*ease;
      const still=!drag&&Math.abs(target-pos)<.0006&&Math.abs(vel)<.002&&1-intro<.001&&Math.abs((lit?.12:0)-grow)<.0006&&Math.abs(tx-rx)+Math.abs(ty-ry)<.02;
      if(still){pos=target;intro=1;}paint();if(still){raf=0;last=0;tell("hs-still");}else raf=requestAnimationFrame(loop);};
    const kick=()=>{if(reduce){pos=target;vel=0;grow=lit?.12:0;paint();tell("hs-still");return;}if(!raf&&inView){last=0;raf=requestAnimationFrame(loop);}};
    const go=(d,k=70)=>{soft=k;target=Math.round(target)+d;kick();},show=i=>go(Math.round(wrap(i-target)),46);
    /* one small button stops everything that moves by itself up here: the books and the garland. It goes once the books stand still anyway */
    const stop=document.createElement("button"),quiet=()=>{auto=false;if(!document.querySelector("[data-season],.gl"))stop.remove();};
    if(!reduce){stop.type="button";stop.className="hs-stop";const face=()=>{const on=!document.documentElement.classList.contains("hs-calm");stop.setAttribute("aria-label",on?"Stop the moving pictures":"Let the pictures move");stop.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${on?"M9 7v10M15 7v10":"M9 6.5v11l8.5-5.5z"}"/></svg>`;};
      stop.onclick=()=>{auto=!document.documentElement.classList.toggle("hs-calm");face();};face();stage.parentNode.append(stop);}
    info.addEventListener("focusin",()=>{over=true;});info.addEventListener("focusout",()=>{over=false;});
    /* moves on by itself, slowly, until someone uses it */
    setInterval(()=>{if(auto&&!held&&!over&&!lit&&!drag&&!document.hidden&&inView)go(1,16);},5200);
    new IntersectionObserver(es=>es.forEach(e=>{inView=e.isIntersecting;if(inView)kick();else{cancelAnimationFrame(raf);raf=0;}})).observe(stage);
    info.querySelectorAll(".hs-arrow").forEach(b=>b.addEventListener("click",()=>{info.setAttribute("aria-live","polite");quiet();go(+b.dataset.d);}));
    /* the book in the middle leans toward the mouse and opens its cover a little (style.css) */
    const front=e=>{const b=e.target.closest(".hs-book");return b&&books.indexOf(b)===cur;};
    stage.addEventListener("pointermove",e=>{
      if(drag){const dx=e.clientX-drag.x,now=performance.now(),dt=Math.max(8,now-drag.t)/1000,k=dx/(u*.93);moved+=Math.abs(dx);pos-=k;vel=vel*.6-k/dt*.4;drag.x=e.clientX;drag.t=now;kick();return;}
      if(e.pointerType!=="mouse"||reduce)return;const r=stage.getBoundingClientRect();ty=((e.clientX-r.left)/r.width-.5)*22;tx=-((e.clientY-r.top)/r.height-.5)*9;stage.classList.toggle("peek",!!front(e));kick();});
    stage.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")over=true;});
    stage.addEventListener("pointerleave",()=>{over=false;tx=ty=0;stage.classList.remove("peek");kick();});
    stage.addEventListener("pointerdown",e=>{if(e.button||drag)return;drag={x:e.clientX,t:performance.now(),el:e.target.closest(".hs-book")};moved=0;vel=0;quiet();stage.classList.remove("peek");stage.setPointerCapture(e.pointerId);});
    const end=ok=>{if(!drag)return;const el=drag.el,idle=performance.now()-drag.t>90;drag=null;if(idle)vel=0;
      if(ok&&moved<6){const i=books.indexOf(el);if(i===cur&&i>=0){location.href=items[i].href;return;}if(i>=0){show(i);return;}}
      vel=Math.max(-9,Math.min(9,vel));soft=70;target=Math.round(pos+vel*.16);kick();};
    stage.addEventListener("pointerup",()=>end(true));stage.addEventListener("pointercancel",()=>end(false));
    /* a category in the menu brings its book to the middle, larger. The way down to the book keeps it that way. */
    let offT=0;const light=id=>{const i=items.findIndex(it=>it.shelf===id);if(i<0)return;clearTimeout(offT);lit=true;show(i);},off=ms=>{clearTimeout(offT);offT=setTimeout(()=>{lit=false;kick();},ms);};
    document.querySelectorAll('.site-head .nav [data-shelf]').forEach(a=>{const id=a.dataset.shelf;let onT=0;
      a.addEventListener("pointerenter",e=>{if(e.pointerType!=="mouse")return;clearTimeout(onT);onT=setTimeout(()=>light(id),lit?40:90);});
      a.addEventListener("pointerleave",()=>{clearTimeout(onT);off(700);});
      a.addEventListener("focus",()=>{if(a.matches(":focus-visible"))light(id);});a.addEventListener("blur",()=>off(200));
      if(a.tagName==="BUTTON")a.addEventListener("click",()=>{light(id);off(6000);});});
    [stage,info].forEach(el=>{el.addEventListener("pointerenter",()=>clearTimeout(offT));el.addEventListener("pointerleave",()=>off(700));});
    size();paint();if(early)early.remove();kick();
    stage.hs={items,books,info,go,mid:()=>cur,hold:v=>{held=v;}};tell("hs-ready");
    let rt=0;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{size();paint();kick();},120);});
  }
});
})();
