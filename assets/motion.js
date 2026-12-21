/* Hero House Books motion (Jian, Dec 20: "cool effects" for parents who like them).
   Rules: only transform/opacity/clip-path/filter; strong ease-out for entrances; nothing on keyboard actions;
   hover effects only with a real mouse; prefers-reduced-motion gets fades only. */
(function(){
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(hover: hover) and (pointer: fine)").matches;
const EASE="cubic-bezier(0.23, 1, 0.32, 1)";
document.documentElement.classList.add("motion",reduce?"motion-reduce":"motion-full");

/* page turn for the sample book viewer, called from site.js */
window.HHMotion={turn(sp,fwd){if(reduce)return;const pages=sp.querySelectorAll(".page");const el=fwd?pages[0]:pages[pages.length-1];if(!el||getComputedStyle(sp).gridTemplateColumns.split(" ").length<2){sp.animate([{opacity:.4,transform:"translateX("+(fwd?"14px":"-14px")+")"},{opacity:1,transform:"none"}],{duration:320,easing:EASE});return;}
  el.style.transformOrigin=fwd?"right center":"left center";
  el.animate([{transform:`perspective(1600px) rotateY(${fwd?88:-88}deg)`,filter:"brightness(.75)"},{transform:"perspective(1600px) rotateY(0deg)",filter:"brightness(1)"}],{duration:520,easing:EASE});
  const other=fwd?pages[pages.length-1]:pages[0];if(other&&other!==el)other.animate([{opacity:0},{opacity:1}],{duration:260,delay:180,easing:"ease",fill:"backwards"});}};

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

  /* home "try it" book: opens in 3D when it scrolls into view, closes to show the cover while they type, then opens again */
  const bk=document.getElementById("try-book");
  if(bk){
    const open=v=>bk.classList.toggle("open",v);
    const bio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){setTimeout(()=>open(true),reduce?0:500);bio.disconnect();}}),{threshold:.45});bio.observe(bk);
    let idle=null;const nm=document.getElementById("try-name");
    if(nm)nm.addEventListener("input",()=>{open(false);bk.classList.remove("shine");void bk.offsetWidth;bk.classList.add("shine");clearTimeout(idle);idle=setTimeout(()=>open(true),1300);});
    bk.addEventListener("click",()=>open(!bk.classList.contains("open")));
    /* tilt toward the mouse, eased so it lags a touch behind like a real object */
    if(fine&&!reduce){let tx=0,ty=0,cx=0,cy=0,raf=0;const tilt=bk.querySelector(".bk-tilt");
      const step=()=>{cx+=(tx-cx)*.12;cy+=(ty-cy)*.12;tilt.style.transform=`rotateX(${cy}deg) rotateY(${cx}deg)`;raf=Math.abs(tx-cx)+Math.abs(ty-cy)>.02?requestAnimationFrame(step):0;};
      bk.addEventListener("pointermove",e=>{const r=bk.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*14;ty=-((e.clientY-r.top)/r.height-.5)*10;if(!raf)raf=requestAnimationFrame(step);});
      bk.addEventListener("pointerleave",()=>{tx=0;ty=0;if(!raf)raf=requestAnimationFrame(step);});}
  }

  /* product cards lean toward the mouse a little */
  if(fine&&!reduce){document.addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest(".card .art");document.querySelectorAll(".card .art.tilting").forEach(a=>{if(a!==c){a.classList.remove("tilting");a.style.transform="";}});if(!c)return;const r=c.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.classList.add("tilting");c.style.transform=`perspective(900px) rotateX(${-y*5}deg) rotateY(${x*7}deg) translateY(-4px)`;},{passive:true});}

  /* book carousel (home hero): every product on a ring in 3D space. The one in front is big; drag or use the arrows to bring another round. */
  const stage=document.getElementById("float-stage");
  if(stage&&window.HHGifts&&!stage.querySelector(".ring")){
    const COVERS={"goodnight":["assets/books/goodnight/cover.webp","Goodnight, Nora",""],"in-my-words":["assets/books/in-my-words/draw-cover.webp","Dad, According to Leo","ink"],"two-sides":["assets/books/two-sides/draw-cover.webp","Two Sides of Us","ink"]};
    const COLORS=["#c94f2c","#1f2a4d","#6f9282","#e0a21b","#1d5550","#b4475f","#3d5a80","#8a5a3c"];
    const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    const items=window.HHGifts.map(g=>({id:g.id,name:g.name,href:"gifts/"+g.id+".html",start:"start.html?gift="+g.id,price:g.price,line:g.forLine||""}));
    items.push({id:"calendar",name:"Art Calendar",href:"calendar.html",start:"calendar.html",price:39,line:"Twelve of their drawings, one for every month"});
    /* open on the bedtime book, the one with the best cover */
    const first=Math.max(0,items.findIndex(x=>x.id==="goodnight"));
    const n=items.length,step=360/n;
    const ring=document.createElement("div");ring.className="ring";
    const books=items.map((it,i)=>{const cv=COVERS[it.id],img=cv?cv[0]:"assets/img/"+it.id+"-sm.webp",title=cv?cv[1]:it.name,cls=cv?cv[2]:"ink";
      const el=document.createElement("div");el.className="rb";el.style.setProperty("--bk",COLORS[i%COLORS.length]);
      el.innerHTML=`<div class="b3" aria-hidden="true"><div class="f front" style="background-image:url(${img})"><b class="${cls}">${esc(title)}</b></div><div class="f back"><span>${esc(it.name)}</span></div><div class="f spine"><span>${esc(it.name)}</span></div><div class="f edge"></div><div class="f top"></div><div class="f bottom"></div></div>`;
      ring.appendChild(el);return el;});
    stage.prepend(ring);
    const info=document.createElement("div");info.className="ring-info";info.setAttribute("aria-live","polite");
    info.innerHTML=`<button type="button" class="ring-arrow" data-d="-1" aria-label="Previous book">‹</button><div class="ring-text"><b></b><span></span><div class="ring-ctas"><a class="btn light"></a><a class="ring-link">See inside</a></div></div><button type="button" class="ring-arrow" data-d="1" aria-label="Next book">›</button>`;
    stage.after(info);
    const iT=info.querySelector(".ring-text"),iB=iT.querySelector("b"),iS=iT.querySelector("span"),iGo=iT.querySelector(".btn"),iSee=iT.querySelector(".ring-link");
    let ang=-first*step,target=ang,vel=0,drag=null,moved=0,raf=0,cur=-1,R=300,u=150,idleT=0,hover=false,t0=performance.now();
    const size=()=>{const W=stage.clientWidth;u=Math.round(Math.max(84,Math.min(150,W*.17)));R=Math.round(Math.min(W*.47,u*3.1));stage.style.setProperty("--u",u+"px");stage.style.setProperty("--R",R+"px");};
    const idx=a=>((Math.round(-a/step)%n)+n)%n;
    const showInfo=i=>{if(i===cur)return;cur=i;const it=items[i];iT.classList.remove("in");void iT.offsetWidth;
      iB.textContent=it.name;iS.textContent=it.line;iGo.textContent=it.id==="calendar"?`Make yours · $${it.price}`:`Personalize · $${it.price}`;iGo.href=it.start;iSee.href=it.href;iT.classList.add("in");
      books.forEach((b,k)=>b.classList.toggle("front",k===i));};
    const paint=now=>{const sway=reduce?0:Math.sin((now-t0)/1400)*6;
      books.forEach((b,i)=>{let th=(i*step+ang)%360;if(th>180)th-=360;if(th<-180)th+=360;const r=th*Math.PI/180;
        const x=Math.sin(r)*R,z=(Math.cos(r)-1)*R*.9,y=(1-Math.cos(r))*-u*.42,near=Math.max(0,1-Math.abs(th)/step),s=1+near*.85;
        const ry=th*.8+(near>.6?sway:0);
        b.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) scale(${s.toFixed(3)})`;
        b.style.zIndex=String(500+Math.round(z));b.style.opacity=String(Math.max(.25,1-Math.abs(th)/220));});
      showInfo(idx(ang));};
    const loop=now=>{if(!drag){if(Math.abs(vel)>.05){ang+=vel;vel*=.93;target=Math.round(ang/step)*step;}else{vel=0;ang+=(target-ang)*.12;}}
      paint(now);if(!drag&&Math.abs(vel)<.05&&Math.abs(target-ang)<.02&&reduce){raf=0;return;}raf=requestAnimationFrame(loop);};
    const kick=()=>{if(!raf)raf=requestAnimationFrame(loop);};
    const go=d=>{vel=0;target=Math.round(target/step)*step-d*step;if(reduce)ang=target;kick();bump();};
    /* turns on its own every few seconds until someone touches it */
    let auto=!reduce;const bump=()=>{auto=false;};
    setInterval(()=>{if(auto&&!hover&&!drag&&!document.hidden&&inView)go(1),auto=true;},4200);
    let inView=true;new IntersectionObserver(es=>es.forEach(e=>{inView=e.isIntersecting;if(inView)kick();else{cancelAnimationFrame(raf);raf=0;}})).observe(stage);
    info.querySelectorAll(".ring-arrow").forEach(btn=>btn.addEventListener("click",()=>go(+btn.dataset.d)));
    stage.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")hover=true;});stage.addEventListener("pointerleave",()=>{hover=false;});
    stage.addEventListener("pointerdown",e=>{drag={x:e.clientX,t:performance.now(),el:e.target.closest(".rb")};moved=0;vel=0;bump();stage.setPointerCapture(e.pointerId);kick();});
    stage.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,now=performance.now(),dt=Math.max(16,now-drag.t);moved+=Math.abs(dx);
      const k=step/(u*1.1);ang+=dx*k;vel=dx*k*(16/dt);drag.x=e.clientX;drag.t=now;});
    const end=()=>{if(!drag)return;const el=drag.el;drag=null;vel=Math.max(-8,Math.min(8,vel));
      if(moved<6&&el){const i=books.indexOf(el);if(i===cur){location.href=items[i].href;return;}let d=((i-cur)%n+n)%n;if(d>n/2)d-=n;vel=0;target=Math.round(target/step)*step-d*step;if(reduce)ang=target;}
      else target=Math.round((ang+vel*12)/step)*step;kick();};
    stage.addEventListener("pointerup",end);stage.addEventListener("pointercancel",()=>{drag=null;target=Math.round(ang/step)*step;kick();});
    size();ang=target=-first*step;paint(performance.now());kick();
    let rt=0;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{size();kick();},120);});
  }
});
})();
