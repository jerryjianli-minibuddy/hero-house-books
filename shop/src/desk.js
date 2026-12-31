// What needs a person: alarms, emails to send, orders that wait too long. Also the pause switch, the room left for photos, and "Find my order".
import {DAY,MB,now,json,stop,str,hmac} from './lib.js';
import {due,alarm} from './mail.js';

/* Cloudflare stores 10 GB for free (Jian, Dec 31, 2026: stay on the free plan). The last one is kept for print files */
export const ROOM=9216*MB;
const get=async(env,k)=>{const r=await env.DB.prepare('SELECT v,at FROM settings WHERE k=?').bind(k).first();return r?{v:JSON.parse(r.v),at:r.at}:null;};
const put=(env,k,v)=>env.DB.prepare('INSERT OR REPLACE INTO settings VALUES (?,?,?)').bind(k,JSON.stringify(v),now()).run();
export async function used(env){const u=await get(env,'used'),n=await env.DB.prepare('SELECT coalesce(sum(f.size),0) n FROM files f JOIN orders o ON o.id=f.order_id WHERE o.created>?').bind(u?u.at:0).first();return (u?u.v:0)+n.n;}
export async function paused(env){const p=await get(env,'paused');return p&&p.v.on?p.v.text||"We're taking a short break and will take orders again soon.":'';}
/* measured, not added up: also the pages, print files and team photos */
export async function deskDaily(env,t){
  let n=0,cursor;do{const l=await env.FILES.list({cursor});n+=l.objects.reduce((s,x)=>s+x.size,0);cursor=l.truncated?l.cursor:null;}while(cursor);
  await put(env,'used',n);await put(env,'daily',t);if(n>.75*ROOM)await alarm(env,'The photo storage is filling up',`${(n/1024/MB).toFixed(1)} of 10 free GB are in use. New orders stop at 9.`);
  await env.DB.prepare('DELETE FROM alerts WHERE done<?').bind(t-90*DAY).run();}
/* the rule we promise: ship within 30 days or offer the money back */
const LATE=[['paid',3,'Paid, and still no pages for the customer'],['change',3,'Waiting for the change the customer asked for'],['approved',2,'The customer said yes, and it waits for your approval'],['printing',14,'At the printer for a long time. Ask the printer for news'],['proof',30,'No answer about the pages for 30 days. Cancel and refund it']];
export async function desk(env,req,p,{orderLink}){
  const m=req.method;
  if(p[0]==='done'&&m==='POST'){await env.DB.prepare('UPDATE alerts SET done=? WHERE id=?').bind(now(),+p[1]).run();return json({ok:true});}
  if(p[0]==='pause'&&m==='POST'){const b=await req.json().catch(()=>({}));if(!str(b.text||'',300))stop(400,'Please keep the message short.');await put(env,'paused',{on:b.on===true,text:(b.text||'').trim()});return json({ok:true});}
  if(p.length||m!=='GET')stop(404,'Not there.');
  const t=now(),open=(await env.DB.prepare("SELECT * FROM orders WHERE status IN ('paid','proof','change','approved','printing') OR (status IN ('shipped','refunded') AND updated>?) ORDER BY created LIMIT 200").bind(t-30*DAY).all()).results,pause=await get(env,'paused'),ran=await get(env,'daily');
  const since=new Map((await env.DB.prepare("SELECT order_id,what,max(at) at FROM log WHERE what IN ('paid','proof','change','approved','printing') GROUP BY order_id,what").all()).results.map(x=>[x.order_id+x.what,x.at]));
  const mails=[];if(env.CUSTOMER_MAIL!=='on')for(const o of open){const d=due(o,await orderLink(env,o.id),t);if(d)mails.push({id:o.id,name:o.name,...d});}
  const late=[];for(const o of open)for(const [s,d,what] of LATE){const at=since.get(o.id+s)||o.created;if(o.status===s&&t-at>d*DAY)late.push({id:o.id,name:o.name,what,days:Math.floor((t-at)/DAY)});}
  for(const o of open)if(['paid','change','approved','printing'].includes(o.status)&&o.paidat&&t-o.paidat>20*DAY)late.push({id:o.id,name:o.name,what:o.late?'Paid over 20 days ago. You asked the customer whether to wait. Refund it if they say no':"Paid over 20 days ago. If it can't ship within 30, the customer has to be asked. The email for that is ready below",days:Math.floor((t-o.paidat)/DAY)});
  for(const o of open)if(o.hold)late.push({id:o.id,name:o.name,what:`On hold: ${o.hold}`,days:0});
  return json({alerts:(await env.DB.prepare('SELECT id,at,subject,text,times FROM alerts WHERE done IS NULL ORDER BY at DESC LIMIT 50').all()).results,mails,late,pause:pause?pause.v:{on:false,text:''},used:await used(env),room:ROOM,asleep:!!ran&&t-ran.at>2*DAY,tax:env.TAX==='on'});}

/* order number and email together open the order again */
export async function find(env,req,{getOrder,orderLink}){
  const b=await req.json().catch(()=>({})),t=now(),who='find:'+(await hmac(env.ORDER_KEY,'who:'+(req.headers.get('cf-connecting-ip')||'local'))).slice(0,24);
  if((await env.DB.prepare('SELECT count(*) n FROM tries WHERE who=? AND at>?').bind(who,t-36e5).first()).n>=8)stop(429,'Too many tries. Please try again in an hour, or write to us.');
  const id=String(b.id||'').trim().toUpperCase().replace(/^(CB)?-?/,'CB-'),o=await getOrder(env,id);
  /* a gift's order number is in the link the parents get, and they shouldn't see what the giver paid */
  if(!o||o.status==='draft'||!o.email||o.email.toLowerCase()!==String(b.email||'').trim().toLowerCase()||JSON.parse(o.items).some(i=>i.ask)){await env.DB.prepare('INSERT INTO tries VALUES (?,?)').bind(who,t).run();stop(404,"We can't find that order with that email. Both are in your receipt. If it was a gift for somebody else's child, please write to us.");}
  return json({url:await orderLink(env,o.id)});}
