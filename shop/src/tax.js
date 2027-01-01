// Sales tax. California only: that is where the shop is. Each box is taxed by where it goes, so a copy sent to Nevada carries none.
// Rates and rules: `tax` in config.json. Shipping is its own line, by mail, and not above what the printer charges us, so it isn't taxed
// (CDTFA publication 100); the report on orders.html shows where it was above. On only while TAX is "on".
import cfg from '../config.json';
import {DAY,now,hmac} from './lib.js';
import {price} from './price.js';
import {offerOf} from './offers.js';
import {boxes} from './send.js';
import {taxRate} from './stripe.js';

/* {city, city_rate, county, county_rate}: where the business sits and the full rates there. The variable TAX_HOME wins over config.json */
const homeOf=env=>{try{return env.TAX_HOME?JSON.parse(env.TAX_HOME):cfg.tax.home;}catch{return null;}};
const up=s=>String(s||'').trim().toUpperCase();
/* CDTFA's own lookup. It gets a street address and nothing about who lives there. Asked once a month for the same address */
async function lookup(env,to){
  const k=(await hmac(env.ORDER_KEY,'rate:'+[to.line1,to.city,to.zip].map(up).join('|'))).slice(0,32),had=await env.DB.prepare('SELECT * FROM rates WHERE k=? AND at>?').bind(k,now()-30*DAY).first();if(had)return had;
  const r=await fetch(`${env.CDTFA_API||'https://services.maps.cdtfa.ca.gov'}/api/taxrate/GetRateByAddress?`+new URLSearchParams({address:to.line1,city:to.city,zip:to.zip.slice(0,5)}),{signal:AbortSignal.timeout(6000)});if(!r.ok)throw new Error('CDTFA '+r.status);
  /* near a border it names both sides; the lower rate never charges anybody too much */
  const l=((await r.json()).taxRateInfo||[]).filter(x=>x.rate>=cfg.tax.states.CA&&x.rate<.15).sort((a,b)=>a.rate-b.rate);if(!l.length)throw new Error('CDTFA knows no rate here');
  const x={k,rate:l[0].rate,place:String(l[0].jurisdiction||l[0].city||'').slice(0,60),county:String(l[0].county||'').slice(0,60)};
  await env.DB.prepare('INSERT OR REPLACE INTO rates VALUES (?,?,?,?,?)').bind(k,x.rate,x.place,x.county,now()).run();return x;}
/* `districts` home: under $500,000 a year a shop collects local tax only where it has a place of business (publication 44), so `home` says where that is.
   `districts` all: every buyer's full local rate */
export async function rateFor(env,to){
  const base=cfg.tax.states[to.state];if(env.TAX!=='on'||!base)return {rate:0,place:''};
  const {districts}=cfg.tax,home=homeOf(env),state={rate:base,place:'California'};if(districts!=='all'&&!home)return state;
  try{const x=await lookup(env,to);if(districts==='all')return {rate:x.rate,place:x.place};
    if(home.city&&up(x.place)===up(home.city))return {rate:home.city_rate,place:home.city};
    return up(x.county)===up(home.county)?{rate:home.county_rate,place:home.county+' County'}:state;}
  catch(e){console.error('tax',e&&e.message);return {...state,guess:true};}}

/* what goes to Stripe, one line for each book, price and rate, and what each box carries */
export async function plan(env,o){
  const items=JSON.parse(o.items),{lines,away}=price(items,offerOf(o)),left=items.map((_,i)=>lines.filter(l=>l.i===i).sort((a,b)=>b.unit-a.unit).map(l=>({...l}))),out=[],bx=[];
  for(const b of boxes(o)){const r=await rateFor(env,b.to);let sum=0;
    for(const x of b.books)for(let n=x.n;n>0;){const l=left[x.at-1][0],k=Math.min(n,l.n);l.n-=k;n-=k;sum+=k*l.unit;if(!l.n)left[x.at-1].shift();
      const had=out.find(y=>y.i===l.i&&y.unit===l.unit&&y.name===l.name&&y.rate===r.rate&&y.place===r.place);if(had)had.n+=k;else out.push({i:l.i,name:l.name,unit:l.unit,n:k,...r});}
    bx.push({n:b.n,state:b.to.state,zip:b.to.zip,...r,books:sum,ship:b.n===1?o.shipping-away*cfg.ship:cfg.ship});}
  return {lines:out,away,boxes:bx,tax:out.reduce((s,l)=>s+Math.round(l.unit*l.n*l.rate),0)};}
/* Stripe wants each rate made once */
export async function stripeRate(env,l){if(!l.rate)return null;
  const pct=(l.rate*100).toFixed(4).replace(/\.?0+$/,''),k=`${env.MODE}:${l.place}:${pct}`,had=await env.DB.prepare('SELECT id FROM stripe_rates WHERE k=?').bind(k).first();if(had)return had.id;
  const r=await taxRate(env,pct,l.place);await env.DB.prepare('INSERT OR REPLACE INTO stripe_rates VALUES (?,?)').bind(k,r.id).run();return r.id;}
export const taxDaily=(env,t)=>env.DB.prepare('DELETE FROM rates WHERE at<?').bind(t-30*DAY).run();
/* a live shop can't charge tax before it knows where the business sits */
export const taxReady=env=>env.TAX!=='on'||cfg.tax.districts==='all'||!!homeOf(env);
