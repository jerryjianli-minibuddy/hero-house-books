// What an order costs, in cents. The browser shows the same numbers, but only these are charged.
import cfg from '../config.json';
import books from './books.json';
import {places} from './send.js';

export const sells=id=>cfg.sell.includes(id)&&!!books[id];
const family=(b,n)=>b.bulk.reduce((p,t)=>n>=t[0]?t[1]:p,b.bulk[0][1]);

/* items: [{book, copies, fam}] where copies counts every printed copy of a normal book and fam the family copies of a team book */
/* off: cents off a first order (src/first.js), taken from the dearest book. Free shipping goes by the price before it, so it never makes anybody pay shipping they wouldn't have paid */
export function price(items,off=0){
  const lines=[],main=[];
  items.forEach((it,i)=>{const b=books[it.book];for(let c=0;c<(b.bulk?1:it.copies);c++)main.push({i,name:b.name,unit:b.price});});
  /* the dearest book is full price, every one after it is $10 off */
  main.sort((a,b)=>b.unit-a.unit);
  main.forEach((p,k)=>{const unit=k?p.unit-cfg.extra_off:p.unit,had=lines.find(l=>l.i===p.i&&l.unit===unit);if(had)had.n++;else lines.push({i:p.i,name:p.name,unit,n:1});});
  if(off){const l=lines[0];if(l.n>1)lines.push({...l,n:l.n-1});lines[0]={...l,n:1,unit:l.unit-off,name:`${l.name}, $${off/100} off your first order`};}
  /* copies for the families of a team or class have their own price steps */
  items.forEach((it,i)=>{const b=books[it.book];if(b.bulk&&it.fam)lines.push({i,name:b.name+', family copy',unit:family(b,it.fam),n:it.fam});});
  const subtotal=lines.reduce((s,l)=>s+l.unit*l.n,0),away=places(items),shipping=(subtotal+off>=cfg.free_at?0:cfg.ship)+away*cfg.ship;
  /* away: extra addresses. Each one is another box and costs one more shipping, also when the order ships free (Jian, Dec 26, 2026) */
  return {lines,subtotal,shipping,away,total:subtotal+shipping};
}
