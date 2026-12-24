/* The customer's own photos and words from an order, for story-book.html and print.html.
   Photos are cropped from the originals with the same function the site uses, so the book prints what they saw. Anything wrong goes into problems and stops the order. */
window.HHOrder=async(O,g0,problems,warnings)=>{
/* the pet cut out of the photo, drawn again at print size with the mask the customer said yes to. "img" (print-size pictures) also holds the paper scenes. */
const scenes=async(k,im,c,cut,s)=>{const H=await HHPhotos.cutter(),m=await H.unpack(cut),[RW]=(c.rot||0)%180?[im.naturalHeight]:[im.naturalWidth],out={},SIZE=2625;if(O.img)H.from=t=>O.img+t.split("/").pop()+".webp";
  const cv=HHPhotos.cropCanvas(im,c,4000);for(const w of s.worlds){const d=H.ppi(m,w,c.w*RW),b=Math.round((await H.width(w))/8.75);if(d<130)problems.push(`Photo "${k}": the pet would print at ${d} ppi on the ${w.name} page; ask for a photo taken closer`);else if(d<200)warnings.push(`Photo "${k}" may print soft on the ${w.name} page (${d} ppi)`);
    if(b<150)problems.push(`The paper picture ${w.bg.split("/").pop()} is ${b} ppi; the printer needs 150 or more (put larger ones in a folder and pass "img")`);
    out[w.name]=(await H.compose(cv,m,w,SIZE)).toDataURL("image/jpeg",.94);}
  return out;};
window.HHPrintRun=true; /* no buttons or underlines on the pages, and empty photo spots are left out */
const PH={},OW=Object.assign(O.ded?{ded:O.ded}:{},O.words);window.HHPhotos=Object.assign({},window.HHPhotos,{get:k=>PH[k],words:k=>String(OW[k]||"")});
for(const [k,v] of Object.entries(O.photos||{})){const s=(g0.spots||[]).find(x=>x.k===k&&x.ratio);if(!s){problems.push(`This book has no photo spot called "${k}"`);continue;}
  try{const im=await HHPhotos.load(v.data||v.src),c=v.crop;if(!c||!(c.w>0&&c.h>0&&c.x>=-.001&&c.y>=-.001&&c.x+c.w<=1.001&&c.y+c.h<=1.001))throw new Error("its crop is missing or wrong");
    const [W,H]=(c.rot||0)%180?[im.naturalHeight,im.naturalWidth]:[im.naturalWidth,im.naturalHeight];if(Math.abs(c.w*W/(c.h*H)/s.ratio-1)>.02)throw new Error("its crop is the wrong shape");
    const q=HHPhotos.check(im,c,s);if(v.cut&&!s.worlds)throw new Error("this spot has no paper picture to put a cutout in");if(v.cut)PH[k]={scenes:await scenes(k,im,c,v.cut,s)};else if(q.level===2)problems.push(`Photo "${k}": ${q.text} (${q.ppi} ppi)`);else if(q.level)warnings.push(`Photo "${k}" may print soft (${q.ppi} ppi)`);
    PH[k]=Object.assign(PH[k]||{},{url:HHPhotos.cropCanvas(im,c,Math.round(s.inch*300)).toDataURL("image/jpeg",.94)});}catch(e){problems.push(`Photo "${k}" (${v.src||""}): ${e.message}`);}}
(g0.spots||[]).filter(s=>s.pick&&(!s.on||s.on.includes((O.answers||{}).Stage))&&!String(OW[s.k]||"").trim()).forEach(s=>problems.push(`Nobody has chosen the words for "${s.name}": ours says something happened, so ask the customer`));
for(const k in OW){const s=(g0.spots||[]).find(x=>x.k===k&&x.max);if(!s)problems.push(`This book has no place for words called "${k}"`);else if(String(OW[k]).length>s.max)problems.push(`Their words for "${s.name}" are longer than ${s.max} letters`);}
};
