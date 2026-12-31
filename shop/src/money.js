// Refunds, and the numbers for the tax return and the books.
import {DAY,now,json,stop,str} from './lib.js';
import {refund,refundsOf,feeOf,testKey} from './stripe.js';

const back=async(env,id)=>(await env.DB.prepare('SELECT * FROM refunds WHERE order_id=? ORDER BY at').bind(id).all()).results;
export const refunds=back;
/* the tax inside a refund of books that cost `books` before tax */
const taxOn=(o,books)=>{const base=o.subtotal-o.discount;return base>0?Math.round(books*(o.tax||0)/base):0;};
/* what is refunded without saying which part: the same share of tax as in the whole payment */
const share=(o,cents)=>o.paid?Math.round(cents*(o.tax||0)/o.paid):0;
const mark=(env,id,cents,tax,why)=>env.DB.prepare('INSERT INTO log VALUES (?,?,?)').bind(id,now(),`refunded $${(cents/100).toFixed(2)}${tax?`, $${(tax/100).toFixed(2)} of it tax`:''}${why?`: ${why}`:''}`);
export async function giveBack(env,req,o,{refunded}){
  const b=await req.json().catch(()=>({})),had=await back(env,o.id),gone=had.reduce((s,r)=>s+r.cents,0),left=o.paid-gone,taxLeft=(o.tax||0)-had.reduce((s,r)=>s+r.tax,0);
  if(!o.paid||left<=0)stop(409,'All of it was refunded already.');
  let cents,tax;if(b.kind==='all'){cents=left;tax=taxLeft;}
  else if(['books','ship'].includes(b.kind)&&Number.isInteger(b.cents)&&b.cents>0){tax=b.kind==='books'?Math.min(taxOn(o,b.cents),taxLeft):0;cents=b.cents+tax;if(cents>left)stop(400,`Only $${(left/100).toFixed(2)} is left to refund.`);}
  else stop(400,'How much?');
  if(b.look)return json({cents,tax,left});
  /* the amount on the button is the amount that goes back */
  if(b.total!==cents)stop(409,`It is $${(cents/100).toFixed(2)} now. Please look again.`);
  const why=str(b.why,200)?b.why.trim():'';let id;
  if(/^pi_/.test(o.payment||'')){const r=await refund(env,o,cents,tax,`${o.id}-back-${gone}-${cents}`);if(['failed','canceled'].includes(r.status))stop(502,"Stripe couldn't refund this.");id=r.id;}
  else if(env.MODE!=='live')id=`pretend-${o.id}-${gone}`;else stop(409,'This order has no payment at Stripe.');
  const r=await env.DB.prepare('INSERT INTO refunds VALUES (?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET tax=excluded.tax,why=excluded.why').bind(id,o.id,now(),cents,tax,why).run();
  if(r.meta.changes)await mark(env,o.id,cents,tax,why).run();
  if(cents===left)await refunded(o);
  return json({ok:true,cents});}
/* a refund made in Stripe itself lands here too */
export async function fromStripe(env,o){
  for(const r of (await refundsOf(env,o.payment)).data){if(['failed','canceled'].includes(r.status))continue;const said=r.metadata&&r.metadata.tax,tax=said!==undefined?+said:share(o,r.amount);
    const w=await env.DB.prepare('INSERT OR IGNORE INTO refunds VALUES (?,?,?,?,?,?)').bind(r.id,o.id,r.created*1000||now(),r.amount,tax,'').run();if(w.meta.changes&&said===undefined)await mark(env,o.id,r.amount,tax,'in Stripe').run();}}

/* what Stripe keeps of each payment. It is known a little after the payment */
export async function moneyDaily(env){
  if(!env.STRIPE_KEY||(env.MODE!=='live'&&!testKey(env)))return;
  for(const o of (await env.DB.prepare("SELECT id,payment FROM orders WHERE fee IS NULL AND payment LIKE 'pi_%' ORDER BY paidat DESC LIMIT 20").all()).results)
    try{const f=await feeOf(env,o.payment);if(Number.isInteger(f))await env.DB.prepare('UPDATE orders SET fee=? WHERE id=?').bind(f,o.id).run();}catch(e){console.error('fee',o.id,e&&e.message);}}

/* everything paid or refunded between two moments. Sales count on the day they were paid, refunds on the day they were made */
export async function report(env,from,to){
  if(!(from>0&&to>from&&to-from<=400*DAY))stop(400,'From when to when?');
  const [os,rs,ps]=(await env.DB.batch([
    env.DB.prepare("SELECT id,paidat,name,status,items,subtotal,shipping,discount,paid,tax,taxes,fee,address FROM orders WHERE paidat>=? AND paidat<? AND status<>'draft' ORDER BY paidat").bind(from,to),
    env.DB.prepare('SELECT r.*,o.taxes,o.subtotal,o.discount,o.tax otax FROM refunds r JOIN orders o ON o.id=r.order_id WHERE r.at>=? AND r.at<? ORDER BY r.at').bind(from,to),
    env.DB.prepare("SELECT p.order_id,p.box,sum(p.cents) cents,sum(p.ship) ship,sum(p.tax) tax,min(p.ship) first FROM prints p JOIN orders o ON o.id=p.order_id WHERE o.paidat>=? AND o.paidat<? AND p.status NOT IN ('FAILED','REJECTED','CANCELLED') GROUP BY p.order_id,p.box").bind(from,to)])).map(r=>r.results);
  const t={orders:os.length,books:0,shipping:0,tax:0,gross:0,away:0,caShip:0,taxable:0,shipOver:0,shipDue:0,due:0,refunds:0,refundSales:0,refundTax:0,printing:0,notPrinted:0,fees:0,noFee:0},places=new Map();
  const at=(b)=>{const k=`${b.place}|${b.rate}`,x=places.get(k)||{place:b.place,rate:b.rate,sales:0,tax:0};places.set(k,x);return x;};
  const boxesOf=o=>o.taxes?JSON.parse(o.taxes):[{n:1,state:(JSON.parse(o.address||'null')||{}).state||'',rate:0,place:'',books:o.subtotal,ship:o.shipping}];
  const rows=os.map(o=>{const scale=o.subtotal?(o.subtotal-o.discount)/o.subtotal:0,bs=boxesOf(o),print=ps.filter(p=>p.order_id===o.id);
    t.books+=o.subtotal-o.discount;t.shipping+=o.shipping;t.tax+=o.tax||0;
    for(const b of bs){const sales=Math.round(b.books*scale);if(b.state!=='CA'){t.away+=sales+b.ship;continue;}
      t.caShip+=b.ship;t.taxable+=sales;const x=at({place:b.place||'California, no tax charged',rate:b.rate}),due=Math.round(sales*b.rate);x.sales+=sales;x.tax+=due;t.due+=due;
      const p=print.find(p=>p.box===b.n);if(p&&p.first!==null){const over=Math.max(0,b.ship-p.first);t.shipOver+=over;t.shipDue+=Math.round(over*b.rate);}}
    const cost=print.reduce((s,p)=>s+p.cents,0);t.printing+=cost;if(!print.length)t.notPrinted++;if(o.fee===null)t.noFee++;else t.fees+=o.fee;
    return {id:o.id,at:o.paidat,name:o.name,status:o.status,to:bs.map(b=>b.state).join(' '),place:[...new Set(bs.map(b=>b.place).filter(Boolean))].join('; '),books:o.subtotal-o.discount,discount:o.discount,shipping:o.shipping,tax:o.tax||0,paid:o.paid,print:cost,printShip:print.reduce((s,p)=>s+(p.ship||0),0),printTax:print.reduce((s,p)=>s+(p.tax||0),0),fee:o.fee,zips:bs.map(b=>b.zip||'').join(' ')};});
  for(const r of rs){t.refunds+=r.cents;t.refundTax+=r.tax;t.refundSales+=r.cents-r.tax;
    /* the taxed part of a refund comes off the same places it was charged for */
    if(r.tax&&r.otax){const bs=boxesOf(r).filter(b=>b.rate),all=bs.reduce((s,b)=>s+b.books*b.rate,0),parts=bs.map(b=>{const tax=Math.round(r.tax*b.books*b.rate/all);return {b,tax,sales:Math.round(tax/b.rate)};});
      /* tax is whole cents, so working back from it can miss the sale by some cents. When it is that close, the refund itself is the number */
      const off=r.cents-r.tax-parts.reduce((s,p)=>s+p.sales,0);if(Math.abs(off)<=10*parts.length)parts[0].sales+=off;
      for(const {b,tax,sales} of parts){const x=at(b);x.tax-=tax;x.sales-=sales;t.taxable-=sales;t.due-=tax;}}}
  t.gross=t.books+t.shipping;t.toPay=t.tax-t.refundTax;t.left=t.gross-t.refundSales-t.printing-t.fees;
  return json({from,to,on:env.TAX==='on',totals:t,places:[...places.values()].sort((a,b)=>b.sales-a.sales),rows,refunds:rs.map(r=>({id:r.order_id,at:r.at,cents:r.cents,tax:r.tax,why:r.why}))});}
