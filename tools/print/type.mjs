// A typeface that doesn't load is quietly replaced by another one, and nobody notices before the book is printed.
// Returns one problem for each typeface the page uses and doesn't have.
export const lostType=p=>p.evaluate(()=>{
  const has=new Set([...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/["']/g,''))),lost=new Set(),w=document.createTreeWalker(document.body,4);
  for(let t;t=w.nextNode();){const e=t.parentElement;if(!t.data.trim()||e.closest('script,style')||!e.getClientRects().length)continue;
    const f=getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g,'').trim();if(!/^(serif|sans-serif|cursive|monospace|system-ui)$/.test(f)&&!has.has(f))lost.add(f);}
  return [...lost].map(f=>`The typeface ${f} didn't load, so its words would print in another one. Check the connection, or pass a fonts.css`);});
