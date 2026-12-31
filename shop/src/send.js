// Extra copies that go to another address. Each book may carry send:[{n,name,line1,line2,city,state,zip}]; every other copy goes to the buyer.
import {stop,str} from './lib.js';
const STATES='AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
const tidy=v=>typeof v==='string'?v.replace(/[\s\u0000-\u001f]+/g,' ').trim():'';
/* one box per address, however many books go there. The browser counts the same way (checkout.js). */
export const place=a=>[a.line1,a.line2,a.city,a.state,a.zip.slice(0,5)].join('|').toLowerCase();
export const places=items=>new Set(items.flatMap(it=>(it.send||[]).map(place))).size;
/* total: how many of this book are printed. At least one goes to the buyer. */
export function readSend(list,total){
  if(list===undefined)return [];
  if(!Array.isArray(list)||list.length>40)stop(400,'Please check the extra addresses.');
  const out=list.map(a=>{
    if(!a||typeof a!=='object'||!Number.isInteger(a.n)||a.n<1)stop(400,'Please check the extra addresses.');
    const r={n:a.n,name:tidy(a.name),line1:tidy(a.line1),line2:tidy(a.line2),city:tidy(a.city),state:tidy(a.state).toUpperCase(),zip:tidy(a.zip)};
    if(!r.name||!r.line1||!r.city||!str(r.name,80)||['line1','line2','city'].some(k=>!str(r[k],50)))stop(400,'An address is missing its name, street or city, or one line is over 50 letters.');
    if(!STATES.includes(r.state)||!/^\d{5}(-\d{4})?$/.test(r.zip))stop(400,'Please check the state and ZIP code.');
    return r;});
  if(out.reduce((s,a)=>s+a.n,0)>total-1)stop(400,'At least one copy has to go to your own address.');
  return out;
}
/* every box of an order and what goes in it: first the buyer's, then one for each extra address. at = the place of the book in the order, from 1 */
export function boxes(o){
  const items=typeof o.items==='string'?JSON.parse(o.items):o.items,a=(typeof o.address==='string'?JSON.parse(o.address||'null'):o.address)||{},all=new Map();
  const home={name:o.name||'',line1:a.line1||'',line2:a.line2||'',city:a.city||'',state:a.state||'',zip:a.postal_code||''};
  const put=(to,n,i)=>{const k=place(to),x=all.get(k)||{n:all.size+1,to,names:new Set(),books:[]};x.names.add(to.name);const had=x.books.find(b=>b.at===i+1);if(had)had.n+=n;else x.books.push({n,at:i+1,book:items[i].book});all.set(k,x);};
  items.forEach((it,i)=>put(home,it.copies+(it.fam||0)-(it.send||[]).reduce((s,x)=>s+x.n,0),i));
  items.forEach((it,i)=>(it.send||[]).forEach(s=>put(s,s.n,i)));
  return [...all.values()];
}
