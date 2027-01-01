// What an order costs, in cents. The browser shows the same numbers, but only these are charged.
import cfg from '../config.json';
import books from './books.json';
import {places} from './send.js';

export const sells=id=>cfg.sell.includes(id)&&!!books[id];
const family=(b,n)=>b.bulk.reduce((p,t)=>n>=t[0]?t[1]:p,b.bulk[0][1]);

/* items: [{book, copies, fam}] where copies counts every printed copy of a normal book and fam the family copies of a team book */
/* offer: one for each order (src/offers.js). {off}: cents off a first order, taken from the dearest book. {pct,label}: a sale or a birthday code, on every book from `sale_from` up.
   Free shipping goes by the price before it, so it never makes anybody pay shipping they wouldn't have paid */
export function price(items,offer){
  const {off=0,pct=0,label=''}=offer||{},cut=u=>pct&&u>=cfg.sale_from?u-Math.round(u*(100-pct)/100):0;let saved=off;
  const lines=[],main=[];
  const {steps,families}=cfg.bundle;
  items.forEach((it,i)=>{const b=books[it.book],add=(n,name)=>{for(let c=0;c<n;c++)main.push({i,name,unit:b.price,team:!!b.team});};add(b.bulk?1:it.copies,b.name);if(families&&b.bulk&&it.fam)add(it.fam,b.name+', family copy');});
  /* coach and teacher books: from 5 in one order every one of them is cheaper, the first too (Jian, Jan 1, 2027). Takes the place of the $5 */
  const team=main.filter(p=>p.team).length,deal=steps.reduce((d,[n,c])=>team>=n?c:d,0);
  /* the dearest book is full price, every one after it is $5 off. Bundled books come first, they have their own price */
  main.sort((a,b)=>(deal?b.team-a.team:0)||b.unit-a.unit);
  main.forEach((p,k)=>{const c=p.team?0:cut(p.unit),unit=p.unit-c-(deal&&p.team?deal:k?cfg.extra_off:0),had=lines.find(l=>l.i===p.i&&l.unit===unit&&l.family===p.name);if(had)had.n++;else lines.push({i:p.i,name:c?`${p.name}, ${label}`:p.name,unit,n:1,family:p.name});saved+=c;});
  if(off){const l=lines[0];if(l.n>1)lines.push({...l,n:l.n-1});lines[0]={...l,n:1,unit:l.unit-off,name:`${l.name}, $${off/100} off your first order`};}
  /* copies for the families of a team or class have their own price steps, as long as the bundle doesn't count them */
  items.forEach((it,i)=>{const b=books[it.book];if(!families&&b.bulk&&it.fam)lines.push({i,name:b.name+', family copy',unit:family(b,it.fam),n:it.fam});});
  const subtotal=lines.reduce((s,l)=>s+l.unit*l.n,0),away=places(items),shipping=(subtotal+saved>=cfg.free_at?0:cfg.ship)+away*cfg.ship;
  /* away: extra addresses. Each one is another box and costs one more shipping, also when the order ships free (Jian, Dec 26, 2026) */
  return {lines,subtotal,shipping,away,saved,total:subtotal+shipping};
}
