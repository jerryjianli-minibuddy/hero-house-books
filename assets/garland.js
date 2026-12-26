/* The garland under the menu of the opening screen (Jian, Dec 25, 2026: "constant animation, like blink"; the old one "looks boring and old"; "add a bell").
   It is put together here from the pieces in assets/season/<look>.webp, to the width of the screen, so no two stretches look the same.
   The movement is in style.css ("The garland"): boughs sway, lights twinkle, hanging things swing. It never stops, except off screen
   and for people who asked their device for less motion. Which look is on comes from season.js.
   The pictures are drawn by tools/garland/art.js: three boughs in a row (260 x 140 each, the stem starts at 18,64), then small things (64 x 64 each). */
(function(){
/* hang: small things that swing from a thread or stem; sit: small things that sit in the green. The numbers are places in the picture's second row.
   lights: how many pixels apart, and which color. bells: the bell and its bow */
const LOOKS={
  holidays:{sit:[0,2,1,3],hang:[4,5],lights:"warm",bells:[6,7]},
  winter:{sit:[0,2,1],hang:[3,4,5],lights:"cool"},
  spring:{sit:[0,2,1,2,1],hang:[3,4]},
  mothers:{sit:[0,1,2,1],hang:[3,4]},
  summer:{sit:[3,4],hang:[0,1,2]},
  fall:{sit:[5],hang:[0,3,1,2,4,1]}
};
const id=(window.HHSeason||{}).id,look=LOOKS[id],box=document.querySelector(".home2 .hs");
if(!look||!box)return;
const art=new URL(`season/${id}.webp`,document.currentScript.src).href;
let el=null,was=0;
function build(){
  const W=box.clientWidth;if(W===was)return;was=W;
  const phone=W<700,s=(phone?.42:.62)*(look.lights?1:.86),k=phone?.62:.8; /* size of the boughs, and of the small things */
  let seed=20261225;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,U=(a,b)=>a+rnd()*(b-a);
  const g=document.createElement("div");g.className="gl";g.setAttribute("aria-hidden","true");g.style.setProperty("--art",`url("${art}")`);
  const add=(cls,x,y,style,into=g)=>{const e=document.createElement("i");e.className=cls;e.style.cssText=`left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;${style}`;into.append(e);return e;};
  /* where it is tied up: uneven stretches from edge to edge. */
  const n=Math.max(2,Math.round(W/(phone?190:330))),w=Array.from({length:n},()=>U(.8,1.2)),sum=w.reduce((a,b)=>a+b),top=phone?1:3;
  const tie=[0];w.forEach(v=>tie.push(tie[tie.length-1]+v/sum*W));
  const sag=w.map((v,i)=>phone?U(12,15):U(15,20));
  const at=x=>{let i=0;while(i<n-1&&x>tie[i+1])i++;const t=(x-tie[i])/(tie[i+1]-tie[i]),p=Math.sin(Math.PI*t);return{y:top+sag[i]*p,a:Math.atan(sag[i]*Math.PI*Math.cos(Math.PI*t)/(tie[i+1]-tie[i]))};};
  /* boughs run from each tie down to the lowest point, the one at the tie on top */
  const step=84*s,boughs=[];
  for(let i=0;i<n;i++){const half=(tie[i+1]-tie[i])/2,m=Math.max(1,Math.round((half-70*s)/step));
    for(let j=m;j>=0;j--)for(const d of[1,-1])boughs.push([j,d>0?tie[i]+j*half/(m+1)-8:tie[i+1]-j*half/(m+1)+8,d]);}
  boughs.sort((a,b)=>b[0]-a[0]).forEach(([,x,d],i)=>{const p=at(Math.max(0,Math.min(W,x)));
    add("gl-b",x-18*s,p.y-64*s,`width:${260*s}px;height:${140*s}px;background-size:${780*s}px ${204*s}px;background-position:${-260*s*(i%3)}px 0;transform-origin:${18*s}px ${64*s}px;--p:scaleX(${d}) rotate(${(p.a*d*57.3+U(-5,5)).toFixed(1)}deg);--t:${U(5,8.5).toFixed(1)}s;--w:${U(-9,0).toFixed(1)}s`);});
  /* a small thing: hung things turn around the top of their thread, the others around their middle */
  const thing=(c,x,y,z,cls,deg,t)=>{const q=64*z;return add("gl-o "+cls,x-q/2,cls==="gl-sit"?y-q/2:y,`width:${q}px;height:${q}px;background-size:${780*z}px ${204*z}px;background-position:${-64*z*c}px ${-140*z}px;--deg:${deg}deg;--t:${t.toFixed(1)}s;--w:${U(-9,0).toFixed(1)}s`);};
  let hi=0,si=0;const low=phone?.8:1;
  const bellAt=look.bells?phone?tie[1]:46:-99,far=x=>Math.abs(x-bellAt)>(phone?34:62);
  for(let i=0;i<n;i++){const a=tie[i],L=tie[i+1]-a;
    /* hung things: short ones over the headline, a little longer at the outer edges */
    for(const t of phone?[.5]:[.3,.68]){const x=a+L*t+U(-8,8),edge=!phone&&Math.min(x,W-x)<W*.075;if(far(x))thing(look.hang[hi++%look.hang.length],x,at(x).y-(edge?4:phone?9:15),k*low*(edge?1:.78),"gl-hang",U(4,7).toFixed(1),U(3.2,5));}
    for(const t of phone?[.24,.78]:[.12,.5,.86]){const x=a+L*t+U(-6,6);if(far(x))thing(look.sit[si++%look.sit.length],x,at(x).y+U(0,phone?4:7),k*U(.62,.78),"gl-sit",U(3,6).toFixed(1),U(4,7));}
  }
  for(let i=0;i<=n;i++)if(far(tie[i])&&tie[i]>8&&tie[i]<W-8)thing(look.sit[si++%look.sit.length],tie[i],top+(phone?7:11),k*.85,"gl-sit",4,U(4,7));
  if(look.lights){
    /* a loose wire with small lamps, in and out of the green. Every lamp has its own moment. */
    const wy=x=>at(x).y+Math.sin(x/(phone?21:33))*(phone?5:8)+(phone?6:9);let d="M0 "+wy(0).toFixed(1);for(let x=6;x<=W+6;x+=6)d+=`L${x} ${wy(x).toFixed(1)}`;
    const v=document.createElementNS("http://www.w3.org/2000/svg","svg");v.setAttribute("class","gl-wire");v.setAttribute("width",W);v.setAttribute("height",90);v.innerHTML=`<path d="${d}"/>`;g.append(v);
    for(let x=phone?9:14;x<W;x+=(phone?27:36)*U(.8,1.2))add("gl-lamp "+look.lights,x,wy(x),`--r:${U(-28,28).toFixed(0)}deg;--t:${U(2.4,5.2).toFixed(1)}s;--w:${U(-6,0).toFixed(1)}s`);
  }
  if(look.bells){const [b,r]=look.bells,z=phone?.6:1,x=bellAt,y=phone?4:10;
    thing(b,x-13*z,y+6*z,z*.92,"gl-bell",9,9);thing(b,x+14*z,y+2*z,z*.92,"gl-bell late",-9,9);thing(r,x,y+13*z,z*.85,"gl-sit",0,9);
    g.querySelectorAll(".gl-bell").forEach(e=>e.style.setProperty("--w","-2s"));}
  if(el)el.replaceWith(g);else box.prepend(g);
  el=g;io.disconnect();io.observe(g);
}
const io=new IntersectionObserver(es=>el.classList.toggle("rest",!es[es.length-1].isIntersecting));
const pic=new Image();pic.onload=()=>{build();let t=0;addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(build,150);});};pic.src=art;
})();
