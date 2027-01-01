// Which offer an order gets: the sale of the day, $10 off a first order, or a birthday code. Never two: the one that takes off the most.
// The sales and their dates are `sales` in config.json (approved by Jian, Jan 1, 2027). They start and end by themselves, at midnight Pacific.
import cfg from '../config.json';
import {live,now} from './lib.js';
import {price} from './price.js';

/* the demo shop can look at another day: index.html?day=2027-04-13 */
export const today=(env,asked)=>!live(env)&&/^\d{4}-\d\d-\d\d$/.test(asked||'')?asked:new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now()));
export const saleOn=day=>{const s=cfg.sales.find(s=>s.from<=day&&day<=s.to);return s?{pct:s.pct,label:`${s.name}, ${s.pct}% off`}:null;};
/* `offers` in the order of who wins a tie. The sale is first, so nobody's code is used up for nothing */
export const best=(items,offers)=>offers.filter(Boolean).map(o=>({...o,p:price(items,o)})).reduce((a,b)=>b.p.saved>a.p.saved?b:a,{p:price(items)});
/* the offer an order was started with. It stays the same while the customer pays */
export const offerOf=o=>o.pct?{pct:o.pct,label:o.offer}:o.off?{off:o.off}:null;
