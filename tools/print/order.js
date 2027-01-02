/* The customer's own photos and words from an order, for story-book.html and print.html.
   Photos are cropped from the originals with the same function the site uses, so the book prints what they saw. Anything wrong goes into problems and stops the order. */
window.HHOrder=async(O,g0,problems,warnings)=>{
window.HHPrintRun=true; /* no buttons or underlines on the pages, and empty photo spots are left out */
const PH={},OW=Object.assign(O.ded?{ded:O.ded}:{},O.words);window.HHPhotos=Object.assign({},window.HHPhotos,{get:k=>PH[k],words:k=>String(OW[k]||"")});
for(const [k,v] of Object.entries(O.photos||{})){const s=(g0.spots||[]).find(x=>x.k===k.replace(/-at-.*/,"")&&x.ratio);if(!s){problems.push(`This book has no photo spot called "${k}"`);continue;}
  try{const im=await HHPhotos.load(v.data||v.src),c=v.crop;if(!c||!(c.w>0&&c.h>0&&(c.oval&&s.aim==="head"?c.x+c.w/2>=0&&c.x+c.w/2<=1&&c.y+c.h/2>=0&&c.y+c.h/2<=1:c.x>=-.001&&c.y>=-.001&&c.x+c.w<=1.001&&c.y+c.h<=1.001)))throw new Error("its crop is missing or wrong");
    const [W,H]=(c.rot||0)%180?[im.naturalHeight,im.naturalWidth]:[im.naturalWidth,im.naturalHeight];if(Math.abs(c.w*W/(c.h*H)/s.ratio-1)>.02)throw new Error("its crop is the wrong shape");
    const q=HHPhotos.check(im,c,s);if(q.level===2)problems.push(`Photo "${k}": ${q.text} (${q.ppi} ppi)`);else if(q.level)warnings.push(`Photo "${k}" may print soft (${q.ppi} ppi)`);
    PH[k]={same:v.same,url:HHPhotos.cropCanvas(im,c,Math.round(s.inch*300)).toDataURL("image/jpeg",.94)+(c.hair?"#hair="+c.hair:"")/* cartoon hair: heads.js reads it there */};}catch(e){problems.push(`Photo "${k}" (${v.src||""}): ${e.message}`);}}
(g0.spots||[]).filter(s=>s.pick&&(!s.on||s.on.includes((O.answers||{}).Stage))&&!String(OW[s.k]||"").trim()).forEach(s=>problems.push(`Nobody has chosen the words for "${s.name}": ours says something happened, so ask the customer`));
for(const k in OW){const s=(g0.spots||[]).find(x=>x.k===k&&x.max);if(!s)problems.push(`This book has no place for words called "${k}"`);else if(String(OW[k]).length>s.max)problems.push(`Their words for "${s.name}" are longer than ${s.max} letters`);}
};
