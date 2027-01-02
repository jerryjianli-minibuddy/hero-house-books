/* Drop a photo from the computer onto its spot (Jian, Jan 1, 2027: "give option to not just pick a photo but to drop it off as well on desktop"). Works for every photo spot, every "add photos" button and every photo window on the site; picking a file stays.
   A dropped photo takes the same way as a picked one: we press the button the photo was dropped on and answer its file question with the photo (`HHDropped`, read by photos.js and team-photo.js, or the file box itself). So a new spot or button needs nothing here.
   Loaded by site.js on devices with a mouse. */
(function(){
const ES=()=>new URLSearchParams(location.search).get("lang")==="es"||document.documentElement.lang==="es",L=(a,b)=>ES()?b:a;
const BTN='[data-ph],[data-phx="new"],[data-phx="face"],[data-tm-photo],[data-one-photo],[data-try="photo"],#iv-photo,.tl-form [data-photo],dialog [data-a="other"],dialog [data-a="go"]',BOX='input[type="file"]:not([disabled])';
const seen=e=>!!e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden",shown=i=>seen(i)?i:i.closest("label")&&seen(i.closest("label"))?i.closest("label"):null;
const keyOf=e=>e.dataset.ph||e.dataset.k||e.id||e.dataset.a||"button",picture=f=>/^image\//.test(f.type)||!f.type&&/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name)||/\.(heic|heif)$/i.test(f.name);
const room=()=>{const l=[...document.querySelectorAll("dialog[open]")];return l[l.length-1]||document.body;};
/* the one spot this place belongs to: the spot itself, or the smallest box around it that holds only one */
function spotAt(t){const top=room();if(!t||!t.closest||!top.contains(t))return null;
  for(let e=t;e&&e!==document.documentElement;e=e.parentElement){
    const l=[...(e.matches(BTN)?[e]:[]),...e.querySelectorAll(BTN)].filter(seen),f=[...(e.matches(BOX)?[e]:[]),...(e.matches("label")||e.querySelector(BOX)?e.querySelectorAll(BOX):[])].filter(shown);
    if(l.length+f.length){const k=new Set([...l.map(keyOf),...f.map(x=>"file "+x.id+x.name)]);if(k.size>1)return null;return f[0]?{el:shown(f[0]),box:f[0]}:{el:l.find(x=>x.dataset.ph)||l[0]};}
    if(e===top||e.matches("main"))return null;}
  return null;}
let pill=null,on=null,mine=false,off=0,bye=0;
function say(t,bad){const top=room();if(!pill){pill=document.createElement("p");pill.className="drop-say";pill.setAttribute("role","status");}if(pill.parentNode!==top)top.append(pill);if(pill.textContent!==t)pill.textContent=t;pill.classList.toggle("bad",!!bad);clearTimeout(bye);}
const mark=el=>{if(on===el)return;if(on)on.classList.remove("drop-on");on=el;if(on)on.classList.add("drop-on");};
const end=()=>{clearTimeout(off);mark(null);document.documentElement.classList.remove("dropping");if(pill)pill.remove();};
const note=t=>{say(t,true);bye=setTimeout(()=>pill&&pill.remove(),4500);};
const files=e=>!mine&&e.dataTransfer&&[...e.dataTransfer.types].includes("Files");
/* a picture of the page itself, dragged by accident, is not a photo */
document.addEventListener("dragstart",()=>{mine=true;},true);document.addEventListener("dragend",()=>{mine=false;},true);
document.addEventListener("dragover",e=>{if(!files(e)||e.defaultPrevented)return;e.preventDefault();document.documentElement.classList.add("dropping");const s=spotAt(e.target);e.dataTransfer.dropEffect=s?"copy":"none";mark(s&&s.el);say(s?L("Let go to put it here","Suéltala para ponerla aquí"):L("Drop it on a spot for a photo","Suéltala en un lugar para foto"));clearTimeout(off);off=setTimeout(end,1200);});
document.addEventListener("dragleave",e=>{if(!e.relatedTarget)end();});
/* the file question of whatever button was pressed */
let wait=null;document.addEventListener("click",e=>{if(!wait||!e.target.matches||!e.target.matches(BOX))return;e.preventDefault();e.stopImmediatePropagation();const i=e.target,l=wait;wait=null;window.HHDropped=null;give(i,l);},true);
function give(i,l){const d=new DataTransfer();(i.multiple?l:l.slice(0,1)).forEach(f=>d.items.add(f));i.files=d.files;i.dispatchEvent(new Event("change",{bubbles:true}));}
document.addEventListener("drop",e=>{const ours=files(e);mine=false;if(!ours||e.defaultPrevented)return end();e.preventDefault();const s=spotAt(e.target),all=[...e.dataTransfer.files];end();if(!s)return;
  const ok=s.box&&!/image/.test(s.box.accept||"image")?all:all.filter(picture);if(!ok.length)return note(L("That isn’t a photo. Try a JPEG or PNG.","Eso no es una foto. Prueba con un JPEG o PNG."));
  if(s.box)return give(s.box,ok);
  wait=ok;window.HHDropped=ok[0];const w=wait;setTimeout(()=>{if(wait===w)wait=null;if(window.HHDropped===ok[0])window.HHDropped=null;},6000);s.el.click();});
/* photos.js and team-photo.js took it */
window.HHDrop={spotAt,taken(){wait=null;}};
})();
