/* "Levi's book is still here" (Jian, Dec 30, 2026: a parent who left halfway finds the book again on the home page, with photo and answers).
   One book, the last one somebody worked on in start.html, kept only in this browser for 14 days, as long as the photos in assets/photos.js.
   start() in site.js saves it and opens it again (start.html?gift=...&back=1). It goes away when the book is ordered, or with the x.
   Loaded before everything else on the home page, so the line is there from the first moment and nothing jumps. */
(()=>{
const KEY="hh-draft",KEEP=14*864e5,esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const read=()=>{try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.gift&&d.given&&Date.now()-d.t<KEEP)return d;if(d)localStorage.removeItem(KEY);}catch(e){}return null;};
const clear=gift=>{try{const d=read();if(d&&(!gift||d.gift===gift))localStorage.removeItem(KEY);}catch(e){}};
const save=d=>{try{localStorage.setItem(KEY,JSON.stringify(Object.assign({t:Date.now()},d)));}catch(e){}};
window.HHDraft={read,save,clear};
const box=document.getElementById("waiting");if(!box)return;
const line=photo=>photo?"with your photo and answers":"just as you left it";
function draw(){const d=read();box.hidden=!d;if(!d)return;
  box.innerHTML=`<div class="wt-in"><p><b>${d.who?`${esc(d.who)}'s book is still here.`:"Your book is still here."}</b><span><i>${esc(d.title)}</i>, <u>${line(d.photo)}</u></span></p><a class="btn" href="start.html?gift=${encodeURIComponent(d.gift)}&back=1">Keep going</a><button type="button" class="wt-x" aria-label="Remove this book from this device">&#215;</button></div>`;}
draw();
/* the photos may be gone although the answers are there: then the line doesn't promise them */
addEventListener("load",async()=>{const d=read();if(!d||!d.photo||!window.HHPhotos)return;const v=await HHPhotos.peek(d.gift),u=box.querySelector("u");if(u&&!Object.keys(v.pics).length)u.textContent=line(false);});
addEventListener("pageshow",e=>{if(e.persisted)draw();});
box.addEventListener("click",async e=>{
  if(e.target.closest(".wt-x")){box.innerHTML=`<div class="wt-in"><p><b>Remove this book?</b><span>Its photos and answers are deleted from this device.</span></p><button type="button" class="btn" data-w="yes">Remove</button><button type="button" class="btn ghost" data-w="no">Keep it</button></div>`;box.querySelector('[data-w="no"]').focus();return;}
  const b=e.target.closest("[data-w]");if(!b)return;if(b.dataset.w==="no"){draw();return;}
  const d=read();clear();box.hidden=true;if(!d||!window.HHPhotos)return;
  const v=await HHPhotos.peek(d.gift),none=(o,x)=>Object.fromEntries(Object.keys(o).map(k=>[k,x]));await HHPhotos.bring(d.gift,none(v.words,""),none(v.pics,null));});
})();
