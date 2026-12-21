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

  /* floating books: one for every product, built from the catalog so new books show up on their own */
  const stage=document.getElementById("float-stage");
  if(stage&&window.HHGifts&&!stage.querySelector(".fb")){
    const COVERS={"goodnight":["assets/books/goodnight/cover.webp","Goodnight, Nora",""],"in-my-words":["assets/books/in-my-words/draw-cover.webp","Dad, According to Leo","ink"],"two-sides":["assets/books/two-sides/draw-cover.webp","Two Sides of Us","ink"]};
    const COLORS=["#c94f2c","#1f2a4d","#6f9282","#e0a21b","#1d5550","#b4475f","#3d5a80","#8a5a3c"];
    const items=window.HHGifts.map(g=>({id:g.id,name:g.name,href:"gifts/"+g.id+".html"}));
    items.push({id:"calendar",name:"Art Calendar",href:"calendar.html"});
    /* best sellers first so they sit in the middle row */
    const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    const place=()=>{
      const n=items.length,W=stage.clientWidth,cols=W>=740?5:W>=560?4:3,rows=Math.ceil(n/cols);
      const u=Math.round(Math.min(W/cols*.86,190));
      stage.style.setProperty("--rows",rows);stage.style.setProperty("--u",u+"px");
      stage.querySelectorAll(".fb").forEach((fb,i)=>{const r=Math.floor(i/cols),c=i%cols,inRow=Math.min(cols,n-r*cols),off=(cols-inRow)/2;
        const j1=((i*37)%11-5)/100,j2=((i*53)%9-4)/100;
        fb.style.setProperty("--fx",(((c+off+.5)/cols+j1*.6)*100).toFixed(1)+"%");
        fb.style.setProperty("--fy",(((r+.5)/rows+j2*.5)*100).toFixed(1)+"%");});
    };
    items.forEach((it,i)=>{const cv=COVERS[it.id],img=cv?cv[0]:"assets/img/"+it.id+"-sm.webp",title=cv?cv[1]:it.name,cls=cv?cv[2]:"ink";
      const fs=[.82,.7,.9,.76,.66][i%5],ry=[-24,18,-10,26,-18,12][i%6],d=-(i*0.73%5).toFixed(2);
      const el=document.createElement("div");el.className="fb";el.dataset.href=it.href;
      el.style.cssText=`--fs:${fs};--fry:${ry}deg;--fd:${d}s;--bk:${COLORS[i%COLORS.length]};z-index:${Math.round(fs*10)}`;
      el.innerHTML=`<div class="fb-bob"><div class="b3" role="link" aria-label="${esc(it.name)}"><div class="f front" style="background-image:url(${img})"><b class="${cls}">${esc(title)}</b></div><div class="f back"><span>${esc(it.name)}</span></div><div class="f spine"><span>${esc(it.name)}</span></div><div class="f edge"></div><div class="f top"></div><div class="f bottom"></div></div></div>`;
      stage.insertBefore(el,stage.querySelector(".h-float-hint"));});
    place();let rt=0;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(place,150);});
  }

  /* floating books: drag (mouse or finger) to spin; they keep spinning a moment, then drift slowly. A tap opens the book's page. */
  document.querySelectorAll(".fb").forEach(fb=>{
    const b=fb.querySelector(".b3");let ry=parseFloat(getComputedStyle(fb).getPropertyValue("--fry"))||0,rx=-8,vy=reduce?0:.12,vx=0,drag=null,raf=0,moved=0;
    const paint=()=>{b.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;};
    const loop=()=>{if(!drag){ry+=vy;rx+=vx;vx*=.92;rx+=(-8-rx)*.04;const idle=reduce?0:.12;vy+= (Math.sign(vy||1)*idle-vy)*.025;}paint();raf=requestAnimationFrame(loop);};
    /* only run while on screen */
    new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){if(!raf)raf=requestAnimationFrame(loop);}else{cancelAnimationFrame(raf);raf=0;}})).observe(fb);
    paint();
    fb.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,t:performance.now()};moved=0;vy=0;vx=0;fb.setPointerCapture(e.pointerId);});
    fb.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,now=performance.now(),dt=Math.max(16,now-drag.t);moved+=Math.abs(dx)+Math.abs(dy);
      ry+=dx*.55;rx=Math.max(-45,Math.min(45,rx-dy*.35));vy=dx*.55*(16/dt);vx=-dy*.35*(16/dt);drag={x:e.clientX,y:e.clientY,t:now};});
    const end=()=>{if(!drag)return;drag=null;vy=Math.max(-30,Math.min(30,vy));if(moved<6&&fb.dataset.href)location.href=fb.dataset.href;};
    fb.addEventListener("pointerup",end);fb.addEventListener("pointercancel",()=>{drag=null;});
  });
});
})();
