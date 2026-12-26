/* What falls on the opening screen when someone arrives (Jian, Dec 26, 2026: "snow flakes falling in winter (only when landing), falling leaves in fall etc").
   Snow for the holidays and winter, blossom petals in spring, rose petals for Mother's Day, dandelion seeds in summer, leaves in fall.
   Which look is on comes from season.js. It plays once per visit, about nine seconds, then removes itself. A preview link (?season=fall or ?day=2027-10-01) always plays it.
   Rules: behind the books, the words and the buttons, never in front; faint where words are; never in the way of a tap;
   starts after the page has loaded; nothing for people who asked their device for less motion.
   To drop it for a look, delete the look's line in KINDS. */
(function(){
/* a leaf or petal is drawn pointing up, about 1 high, around 0,0. Colors are the garland's own. */
const shape=(x,d)=>{x.beginPath();x.moveTo(...d[0]);for(let i=1;i<d.length;i++)x.bezierCurveTo(...d[i]);x.closePath();x.fill();};
const petal=(x,c)=>{x.fillStyle=c;shape(x,[[0,.5],[-.5,.2,-.42,-.42,-.08,-.44],[-.04,-.44,-.02,-.36,0,-.32],[.02,-.36,.04,-.44,.08,-.44],[.42,-.42,.5,.2,0,.5]]);};
const rose=(x,c)=>{x.fillStyle=c;shape(x,[[0,.48],[-.3,.4,-.62,-.06,-.44,-.34],[-.3,-.5,-.1,-.42,0,-.3],[.1,-.42,.3,-.5,.44,-.34],[.62,-.06,.3,.4,0,.48]]);x.fillStyle="rgba(255,255,255,.3)";shape(x,[[0,.4],[-.2,.28,-.42,-.02,-.32,-.24],[-.2,-.1,-.06,.1,0,.4]]);};
const leaf=(x,c)=>{x.fillStyle=c;shape(x,[[0,-.5],[.38,-.2,.34,.2,0,.36],[-.34,.2,-.38,-.2,0,-.5]]);x.strokeStyle=c;x.lineWidth=.05;x.lineCap="round";x.beginPath();x.moveTo(0,.3);x.lineTo(.03,.5);x.stroke();
  x.strokeStyle="rgba(255,255,255,.32)";x.lineWidth=.03;x.beginPath();x.moveTo(0,-.34);x.lineTo(0,.3);x.stroke();};
const dot=(x,c)=>{x.fillStyle=c;x.beginPath();x.arc(0,0,.4,0,7);x.fill();};
const flake=(x,c)=>{x.strokeStyle=c;x.lineCap="round";x.lineWidth=.075;for(let k=0;k<6;k++){x.save();x.rotate(k*Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-.46);x.moveTo(-.12,-.38);x.lineTo(0,-.26);x.lineTo(.12,-.38);x.stroke();x.restore();}};
const seed=(x,c)=>{x.lineCap="round";x.strokeStyle="#1d5550";x.lineWidth=.03;x.beginPath();x.moveTo(0,-.06);x.lineTo(0,.42);x.stroke();x.lineWidth=.07;x.beginPath();x.moveTo(0,.38);x.lineTo(0,.48);x.stroke();
  x.strokeStyle=c;x.fillStyle=c;x.lineWidth=.035;for(let k=-4;k<=4;k++){const a=k*.34,u=Math.sin(a)*.42,v=-.06-Math.cos(a)*.4;x.beginPath();x.moveTo(0,-.06);x.lineTo(u,v);x.stroke();x.beginPath();x.arc(u,v,.035,0,7);x.fill();}};
/* draw: [shape, color] pairs; n = how many on a phone and on a computer; size, fall (pixels a second), sway (pixels); turn = how much it spins; up = it drifts upward */
const W="#ffffff",SNOW={draw:[[dot,W],[dot,W],[flake,W]],n:[44,100],size:[8,20],fall:[48,92],sway:16,turn:.5};
const KINDS={
  holidays:SNOW,winter:SNOW,
  spring:{draw:[[petal,"#e58fa6"],[petal,"#f7c9d3"],[petal,"#f3b3c2"]],n:[26,64],size:[13,20],fall:[46,80],sway:34,turn:1.4},
  mothers:{draw:[[rose,"#d9758f"],[rose,"#eba3b5"],[rose,"#e28ba1"]],n:[24,54],size:[14,22],fall:[44,76],sway:36,turn:1.2},
  summer:{draw:[[seed,W]],n:[12,30],size:[24,38],fall:[26,48],sway:30,turn:.25,up:true},
  fall:{draw:[[leaf,"#7d2f22"],[leaf,"#a4481d"],[leaf,"#c98524"],[leaf,"#8c8a3a"]],n:[24,58],size:[18,30],fall:[52,90],sway:44,turn:1.5}
};
const kind=KINDS[(window.HHSeason||{}).id],box=document.querySelector(".home2 .hs");
if(!kind||!box||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const asked=/[?&](season|day)=/.test(location.search),KEY="hh-fell";
try{if(!asked&&sessionStorage.getItem(KEY))return;}catch(e){}

const between=(a,b)=>a+Math.random()*(b-a);
function play(){
  try{sessionStorage.setItem(KEY,"1");}catch(e){}
  const cv=document.createElement("canvas"),g=cv.getContext("2d");if(!g)return;
  cv.className="hs-fall";cv.setAttribute("aria-hidden","true");
  let w,h,words;
  const dpr=Math.min(1.5,devicePixelRatio||1);
  const fit=()=>{const r=box.getBoundingClientRect();w=r.width;h=r.height;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
    /* where the words are, so nothing shows strongly behind them */
    words=[...box.querySelectorAll("h1,.hs-text,.hs-link")].map(e=>{const a=document.createRange();a.selectNodeContents(e);const q=a.getBoundingClientRect();return [q.left-r.left,q.top-r.top,q.right-r.left,q.bottom-r.top];});};
  fit();
  /* each shape is drawn once and then only stamped */
  const big=kind.size[1]*dpr,stamps=kind.draw.map(([f,c])=>{const s=document.createElement("canvas");s.width=s.height=Math.ceil(big*1.2);const x=s.getContext("2d");x.translate(s.width/2,s.width/2);x.scale(big,big);f(x,c);return s;});
  const n=kind.n[w<700?0:1],dir=kind.up?-1:1,small0=kind===SNOW?14:kind.size[0]; /* a snow star smaller than 14 pixels is only a smudge */
  /* evenly spread across the screen, most of them starting near the garland */
  const bits=Array.from({length:n},(_,i)=>{const k=i%stamps.length,small=kind.draw[k][0]===dot;return{
    s:stamps[k],x:(i*.618034%1)*w,y:kind.up?between(.45,1)*h:Math.random()**1.6*h*.62,size:small?between(kind.size[0]*.6,kind.size[0]*1.2):between(small0,kind.size[1]),
    v:between(...kind.fall)*dir,born:between(0,4),life:between(3.8,5.2),a:between(0,6.3),f:between(1.1,1.9),amp:between(.5,1)*kind.sway,r:kind.turn<1?between(-.4,.4):between(0,6.3),spin:between(-1,1)*kind.turn};});
  box.prepend(cv);
  let t=0,last=0,raf=0,inView=true;
  const quiet=(x,y)=>{let q=1;for(const b of words){const d=Math.max(b[0]-x,x-b[2],b[1]-y,y-b[3]);q=Math.min(q,Math.max(.12,Math.min(1,d/26)));}return q;};
  const end=()=>{cancelAnimationFrame(raf);io.disconnect();removeEventListener("resize",fit);cv.remove();};
  const frame=now=>{raf=0;t+=Math.min(.05,(now-(last||now))/1000);last=now;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);let left=false;
    for(const b of bits){const p=(t-b.born)/b.life;if(p>=1)continue;left=true;if(p<=0)continue;
      const s=(t-b.born),x=b.x+Math.sin(b.a+s*b.f)*b.amp,y=b.y+b.v*s,o=Math.min(1,p*6,(1-p)*3.2)*quiet(x,y);
      const r=b.r+b.spin*s+Math.cos(b.a+s*b.f)*.35,z=b.size/big*dpr,c=Math.cos(r)*z,q=Math.sin(r)*z,flip=kind.turn<1?1:.62+.38*Math.sin(b.a*3+s*b.f*1.7); /* leaves and petals tumble, so they show their narrow side now and then */
      g.globalAlpha=o*.95;g.setTransform(c*flip,q*flip,-q,c,x*dpr,y*dpr);g.drawImage(b.s,-b.s.width/2,-b.s.width/2);}
    if(left)go();else end();};
  const go=()=>{if(!raf&&inView)raf=requestAnimationFrame(frame);};
  /* scrolled away: wait, and carry on from the same moment */
  const io=new IntersectionObserver(es=>{inView=es[es.length-1].isIntersecting;if(inView){last=0;go();}else{cancelAnimationFrame(raf);raf=0;}});io.observe(box);
  addEventListener("resize",fit);
}
const start=()=>setTimeout(()=>(window.requestIdleCallback||(f=>f()))(play,{timeout:1500}),500);
if(document.readyState==="complete")start();else addEventListener("load",start,{once:true});
})();
