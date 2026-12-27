/* On the site our logo is a stencil in the page's ink (.cb-logo and friends in style.css). In a PDF a stencil turns into dots and lands a little off,
   so the print pages put the real drawing in the same box, in the same colors. Call it last, before the page says it is ready. */
window.HHLogo=async()=>{
  const get=async f=>{const r=await fetch(`../../assets/logo/${f}.svg`);if(!r.ok)throw new Error("The logo file is missing");return r.text();},[tall,flat]=await Promise.all([get("logo-stacked-color"),get("logo-color")]);
  const draw=(svg,ck)=>svg.replace("#1d5550","currentColor").replace("#f6c344",ck).replace("<svg ",'<svg style="display:block;width:100%;height:100%" ');
  document.querySelectorAll("#out .cb-logo,#out .hb-mark").forEach(e=>{const ck=getComputedStyle(e).getPropertyValue("--ck").trim();if(e.closest(".x-colo,.colo-foot")&&getComputedStyle(e).color.match(/\d+/g).slice(0,3).reduce((a,b)=>a+ +b,0)<330)e.style.color="#1d5550";e.classList.add("cb-drawn");e.innerHTML=draw(tall,ck);});
  document.querySelectorAll("#out .cb-lny").forEach(e=>{e.setAttribute("viewBox","0 0 290 170");e.innerHTML=draw(tall,"#fff6e0");});
  document.querySelectorAll("#out .imprint").forEach(e=>{const ck=getComputedStyle(e,"::after").getPropertyValue("--ck").trim(),i=document.createElement("i");i.className="cb-foot";i.innerHTML=draw(flat,ck);e.classList.add("cb-own");e.append(i);});
};
