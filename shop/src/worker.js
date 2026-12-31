// Chimney Books order service. Runs only for /api/*; every other address is a plain file.
// An order: draft -> (photos in, paid) paid -> proof -> approved -> printing -> shipped. "change" sends it back for a new proof.
// Nothing is printed on a timer: only the customer's own yes moves an order to approved.
import {price,sells} from './price.js';
import {createSession,readSession,checkHook} from './stripe.js';
import {DAY,MB,now,json,Stop,stop,hmac,same,live,bearer,str,kind,file,wipe,takePhoto} from './lib.js';
import {customerMail,letter,tellOwner} from './mail.js';
import {readSend} from './send.js';
import {gifts,giftView,readAsk,waiting} from './gifts.js';
import {teams,teamsDaily} from './teams.js';
import {account,accountsDaily,whoIs} from './account.js';
import {messages,messageList,messagesDaily} from './messages.js';

const LIMIT={items:10,copies:20,files:140,file:25*MB,order:600*MB,json:400000,perVisitor:12,perDay:300,unpaid:4096*MB};
const linkToken=(env,id)=>hmac(env.ORDER_KEY,'order:'+id).then(h=>h.slice(0,40));
export const orderLink=async(env,id)=>`${env.SITE}/order.html#${id}.${await linkToken(env,id)}`;
const getOrder=async(env,id)=>/^CB-[A-Z0-9]{8}$/.test(id)?await env.DB.prepare('SELECT * FROM orders WHERE id=?').bind(id).first():null;
async function customer(env,req,id){const o=await getOrder(env,id);if(!o||!await same(bearer(req),await linkToken(env,id)))stop(404,"We can't find that order.");return o;}
async function admin(env,req){if(!env.ADMIN_KEY||!await same(bearer(req),env.ADMIN_KEY))stop(401,'Wrong key.');}
const note=(env,id,what)=>env.DB.prepare('INSERT INTO log VALUES (?,?,?)').bind(id,now(),what);
/* moves an order on only from the states it may come from, so two taps or two messages can't do it twice */
async function move(env,id,from,to,more={}){const ks=Object.keys(more),r=await env.DB.prepare(`UPDATE orders SET status=?,updated=?${ks.map(k=>`,${k}=?`).join('')} WHERE id=? AND status IN (${from.map(()=>'?').join(',')})`).bind(to,now(),...ks.map(k=>more[k]),id,...from).run();
  if(!r.meta.changes)return false;await note(env,id,to).run();return true;}

/* ---------- the printer ---------- */
/* The printer fetches a book's files itself, so they need an address it can open without a password. This one can't be guessed, opens one file
   and stops working after a week, the time RPI asks for. The files are gone as soon as the book has shipped. */
const PRINT=/^[1-9]\d?-(cover|interior)\.pdf$/,printKey=(env,id,f,until)=>hmac(env.ORDER_KEY,`print:${id}/${f}:${until}`);
async function printIn(env,req,o,f){
  if(!PRINT.test(f||''))stop(400,'Print files are called 1-cover.pdf or 1-interior.pdf.');
  if(!['approved','printing'].includes(o.status))stop(409,"The customer hasn't said yes to these pages, so the printer can't have them.");
  const size=+req.headers.get('content-length');if(!size||size>95*MB)stop(413,'A print file can be 95 MB at most.');
  await env.FILES.put(`${o.id}/print/${f}`,req.body,{httpMetadata:{contentType:'application/pdf'}});
  const until=now()+7*DAY;await note(env,o.id,'printer link '+f).run();
  return json({url:`${env.SITE}/api/print/${o.id}/${f}?until=${until}&key=${await printKey(env,o.id,f,until)}`,until});
}
async function printOut(env,url,id,f,head){
  const until=+url.searchParams.get('until');
  if(!env.ORDER_KEY||!/^CB-[A-Z0-9]{8}$/.test(id||'')||!PRINT.test(f||'')||!(until>now())||!await same(url.searchParams.get('key')||'',await printKey(env,id,f,until)))stop(404,'Not there.');
  if(!head)return file(env,`${id}/print/${f}`,'application/pdf');
  const h=await env.FILES.head(`${id}/print/${f}`);if(!h)stop(404,'Not there.');
  return new Response(null,{headers:{'content-type':'application/pdf','content-length':String(h.size),'cache-control':'private, no-store'}});
}

/* ---------- the customer ---------- */
const flat=(o,n,len,what)=>{if(!o||typeof o!=='object'||Array.isArray(o))stop(400,`Missing ${what}.`);const e=Object.entries(o);if(e.length>n||e.some(([k,v])=>!/^[\w-]{1,40}$/.test(k)||!str(v,len)))stop(400,`Something in ${what} is too long.`);return Object.fromEntries(e);};
function readItem(it){
  if(!it||typeof it!=='object'||!sells(it.book))stop(400,"This book isn't on sale yet.");
  const copies=it.copies===undefined?1:it.copies,fam=it.fam||0;
  if(!Number.isInteger(copies)||copies<1||copies>LIMIT.copies||!Number.isInteger(fam)||fam<0||fam>40)stop(400,'That number of copies is too high.');
  if(it.lang!=='en')stop(400,'Only English books are on sale for now.');
  const ask=readAsk(it.ask);
  return {...(ask?{ask}:{}),book:it.book,title:str(it.title,200)?it.title:'',copies,fam,send:readSend(it.send,copies+fam),lang:'en',answers:flat(it.answers,60,4000,'the names'),words:flat(it.words||{},300,2000,'your words'),free:flat(it.free||{},40,2000,'the free pages'),
    ours:Array.isArray(it.ours)?it.ours.filter(x=>str(x,40)).slice(0,60):[],photos:it.photos&&typeof it.photos==='object'?it.photos:{},art:it.art&&typeof it.art==='object'?it.art:null};
}
async function create(env,req){
  if(!env.ORDER_KEY||(live(env)&&!(env.STRIPE_KEY&&env.STRIPE_HOOK)))stop(503,"We can't take orders right now.");
  if(+req.headers.get('content-length')>LIMIT.json)stop(413,'This order is too big.');
  const raw=await req.text();if(raw.length>LIMIT.json)stop(413,'This order is too big.');
  let b;try{b=JSON.parse(raw);}catch{stop(400,"We couldn't read that order.");}
  if(b.adult!==true)stop(400,'Please tick the box about the photos first.');
  if(!Array.isArray(b.items)||!b.items.length||b.items.length>LIMIT.items)stop(400,'An order needs 1 to 10 books.');
  const items=b.items.map(readItem),files=Array.isArray(b.files)?b.files:[];
  if(files.length>LIMIT.files||new Set(files.map(f=>f&&f.k)).size!==files.length||files.some(f=>!f||!/^\d-[\w-]{1,40}$/.test(f.k)||!Number.isInteger(f.size)||f.size<1))stop(400,"We couldn't read the list of photos.");
  if(files.some(f=>f.size>LIMIT.file))stop(400,'One photo is over 25 MB. Please pick a smaller copy.');
  const bytes=files.reduce((s,f)=>s+f.size,0);if(bytes>LIMIT.order)stop(400,'These photos are too big together. Please use fewer or smaller ones.');
  const who=(await hmac(env.ORDER_KEY,'who:'+(req.headers.get('cf-connecting-ip')||'local'))).slice(0,24),since=now()-DAY;
  const [mine,all,held]=await env.DB.batch([
    env.DB.prepare("SELECT count(*) n FROM orders WHERE who=? AND created>?").bind(who,since),
    env.DB.prepare("SELECT count(*) n FROM orders WHERE status='draft' AND created>?").bind(since),
    env.DB.prepare("SELECT coalesce(sum(f.size),0) n FROM files f JOIN orders o ON o.id=f.order_id WHERE o.status='draft'")]);
  if(mine.results[0].n>=LIMIT.perVisitor||all.results[0].n>=LIMIT.perDay||held.results[0].n+bytes>LIMIT.unpaid)stop(429,'Too many orders were started just now. Please try again later.');
  const p=price(items),abc='ABCDEFGHJKMNPQRSTUVWXYZ23456789',me=await whoIs(env,req),id='CB-'+[...crypto.getRandomValues(new Uint8Array(8))].map(x=>abc[x%abc.length]).join(''),t=now();
  await env.DB.batch([env.DB.prepare('INSERT INTO orders (id,status,created,updated,who,items,subtotal,shipping,account) VALUES (?,?,?,?,?,?,?,?,?)').bind(id,'draft',t,t,who,JSON.stringify(items),p.subtotal,p.shipping,me&&me.id),
    ...files.map(f=>env.DB.prepare('INSERT INTO files (order_id,k,size) VALUES (?,?,?)').bind(id,f.k,f.size)),note(env,id,'started')]);
  return json({id,token:await linkToken(env,id),subtotal:p.subtotal,shipping:p.shipping,total:p.total});
}
async function upload(env,req,o,k){
  if(o.status!=='draft')stop(409,'This order is already paid.');
  return takePhoto(env,req,o.id,k);
}
async function pay(env,o){
  if(o.status!=='draft')stop(409,'This order is already paid.');
  const left=await env.DB.prepare('SELECT count(*) n FROM files WHERE order_id=? AND done=0').bind(o.id).first();if(left.n)stop(409,`${left.n} photo${left.n>1?'s are':' is'} still missing. Please try again.`);
  if(!live(env))return json({url:`${env.SITE}/order.html?pay=demo#${o.id}.${await linkToken(env,o.id)}`});
  const s=await createSession(env,o,price(JSON.parse(o.items)));
  await env.DB.prepare('UPDATE orders SET session=?,updated=? WHERE id=?').bind(s.id,now(),o.id).run();
  return json({url:s.url});
}
async function markPaid(env,id,d){
  const ok=await move(env,id,['draft'],'paid',{paid:d.paid,tax:d.tax,email:d.email,name:d.name,phone:d.phone,address:JSON.stringify(d.address),payment:d.payment,session:d.session,who:''});
  if(!ok)return false;const o=await getOrder(env,id);
  await customerMail(env,o,'paid',await orderLink(env,id));await tellOwner(env,`New order ${id}`,`${d.name} paid ${(d.paid/100).toFixed(2)}. Books: ${JSON.parse(o.items).map(i=>i.book).join(', ')}.`);return true;
}
const view=async(env,o)=>({id:o.id,status:o.status,items:await Promise.all(JSON.parse(o.items).map(async(i,n)=>({book:i.book,title:i.title,copies:i.copies,fam:i.fam,send:i.send||[],gift:await giftView(env,o,i,n)}))),subtotal:o.subtotal,shipping:o.shipping,paid:o.paid,tax:o.tax,name:o.name,address:o.address?JSON.parse(o.address):null,proof:o.proof_n,rev:o.proof_rev,note:o.note,tracking:o.tracking});
async function answer(env,req,o){
  const b=await req.json().catch(()=>({}));
  /* the yes counts only for the pages they looked at, not for a newer set */
  if(b.rev!==o.proof_rev)stop(409,'These pages have changed. Please look through the new ones first.');
  if(b.yes===true){if(!await move(env,o.id,['proof'],'approved',{approved:now()}))stop(409,'This order has already moved on.');await tellOwner(env,`${o.id} said yes`,'It can go to the printer.');}
  else if(str(b.change,2000)&&b.change.trim()){if(!await move(env,o.id,['proof'],'change',{note:b.change.trim()}))stop(409,'This order has already moved on.');await tellOwner(env,`${o.id} wants a change`,b.change.trim());}
  else stop(400,'Tell us what to change.');
  return json(await view(env,await getOrder(env,o.id)));
}
/* the parents sent a photo in. The giver hears about each one; the shop once all of them are there */
async function photoIn(env,id){const o=await getOrder(env,id);await customerMail(env,o,'paid',await orderLink(env,id));if(!waiting(o).length)await tellOwner(env,`Photos are in: ${id}`,'Its pages can be laid out now.');}
/* ---------- Stripe tells us an order is paid ---------- */
async function hook(env,req){
  if(!env.STRIPE_HOOK)stop(404,'Not there.');
  const raw=await req.text();if(!await checkHook(env.STRIPE_HOOK,req.headers.get('stripe-signature')||'',raw,hmac,same))stop(400,'Bad signature.');
  const e=JSON.parse(raw),x=e.data&&e.data.object||{};
  if(e.type==='checkout.session.completed'||e.type==='checkout.session.async_payment_succeeded'){
    /* read it again from Stripe in the version this code knows, so the address is always in the same place */
    const s=await readSession(env,x.id),o=await getOrder(env,s.client_reference_id||'');
    if(!o||s.payment_status!=='paid')return json({ok:true});
    if(s.currency!=='usd'||s.amount_subtotal!==o.subtotal)stop(500,'The amounts do not match.');
    const ship=(s.collected_information&&s.collected_information.shipping_details)||{},c=s.customer_details||{};
    await markPaid(env,o.id,{paid:s.amount_total,tax:s.total_details?.amount_tax||0,email:c.email||'',name:ship.name||c.name||'',phone:c.phone||'',address:ship.address||null,payment:s.payment_intent||'',session:s.id});
  }else if(e.type==='charge.refunded'&&x.refunded){
    const o=await env.DB.prepare('SELECT id FROM orders WHERE payment=?').bind(x.payment_intent||'-').first();
    if(o)await move(env,o.id,['paid','proof','change','approved','printing','shipped'],'refunded');
  }else if(e.type==='charge.dispute.created'){
    const o=await env.DB.prepare('SELECT id FROM orders WHERE payment=?').bind(x.payment_intent||'-').first();
    if(o){await note(env,o.id,'payment disputed').run();await tellOwner(env,`Payment disputed: ${o.id}`,'Answer it in Stripe before its deadline.');}
  }
  return json({ok:true});
}

/* ---------- the shop's own side ---------- */
async function shopSide(env,req,p){
  await admin(env,req);const m=req.method;
  if(!p.length&&m==='GET')return json((await env.DB.prepare("SELECT id,status,created,updated,name,email,items,subtotal,shipping,paid,note,cleaned FROM orders WHERE status!='draft' ORDER BY created DESC LIMIT 300").all()).results.map(o=>({...o,waiting:waiting(o).length,items:JSON.parse(o.items).map(i=>({book:i.book,title:i.title,copies:i.copies,fam:i.fam}))})));
  if(p[0]==='messages'&&m==='GET')return messageList(env,p.slice(1));
  const o=await getOrder(env,p[0]||'');if(!o)stop(404,'No such order.');
  if(p.length===1&&m==='GET')return json({...o,sends:env.CUSTOMER_MAIL==='on',mail:letter(o,o.status,await orderLink(env,o.id)),waiting:waiting(o).length,items:JSON.parse(o.items),address:o.address?JSON.parse(o.address):null,link:await orderLink(env,o.id),files:(await env.DB.prepare('SELECT k,size,type FROM files WHERE order_id=? AND done=1').bind(o.id).all()).results,log:(await env.DB.prepare('SELECT at,what FROM log WHERE order_id=? ORDER BY at').bind(o.id).all()).results});
  if(p[1]==='photos'&&m==='GET')return file(env,`${o.id}/photos/${p[2]}`);
  if(waiting(o).length&&(p[1]==='proof'||p[1]==='status'))stop(409,"The parents haven't sent the photo yet.");
  if(p[1]==='proof'&&m==='PUT'){ /* one page picture of the real print file, into the set the customer can't see yet */
    if(!['paid','change'].includes(o.status))stop(409,`A ${o.status} order doesn't take new pages.`);
    const n=+p[2],body=await req.arrayBuffer();if(!Number.isInteger(n)||n<1||n>400||kind(new Uint8Array(body,0,Math.min(12,body.byteLength)))!=='image/jpeg')stop(400,'Pages are JPEGs numbered from 1.');
    await env.FILES.put(`${o.id}/proof/${o.proof_rev+1}/${n}`,body,{httpMetadata:{contentType:'image/jpeg'}});return json({ok:true});}
  if(p[1]==='status'&&m==='POST'){const b=await req.json().catch(()=>({}));let ok=false;
    if(b.to==='proof'){const n=b.pages;if(!Number.isInteger(n)||n<1||n>400)stop(400,'How many pages?');
      const have=new Set();let cursor;do{const l=await env.FILES.list({prefix:`${o.id}/proof/${o.proof_rev+1}/`,cursor});l.objects.forEach(x=>have.add(+x.key.split('/').pop()));cursor=l.truncated?l.cursor:null;}while(cursor);
      for(let i=1;i<=n;i++)if(!have.has(i))stop(409,`Page ${i} is missing.`);
      ok=await move(env,o.id,['paid','change'],'proof',{proof_n:n,proof_rev:o.proof_rev+1,note:null});if(ok)await wipe(env,`${o.id}/proof/${o.proof_rev}/`);}
    else if(b.to==='printing')ok=await move(env,o.id,['approved'],'printing');
    else if(b.to==='shipped'){const links=(str(b.tracking||'',4000)?b.tracking||'':'x').split(/\s+/).filter(Boolean); /* one for each box */
      if(links.length>41||links.some(l=>!/^https:\/\/\S{4,400}$/.test(l)))stop(400,'Each tracking link must start with https://');ok=await move(env,o.id,['printing'],'shipped',{tracking:links.join('\n')||null,shipped:now()});if(ok)await wipe(env,`${o.id}/print/`);}
    else stop(400,'Not a step.');
    if(!ok)stop(409,b.to==='printing'?"The customer hasn't said yes to these pages, so it can't be printed.":`A ${o.status} order can't go to ${b.to}.`);
    const mail=await customerMail(env,await getOrder(env,o.id),b.to,await orderLink(env,o.id));return json({ok:true,mail});}
  if(p[1]==='print'&&m==='PUT')return printIn(env,req,o,p[2]);
  if(p[1]==='files'&&m==='DELETE'){await clean(env,o.id);return json({ok:true});}
  stop(404,'Not there.');
}

/* ---------- cleaning up ---------- */
async function clean(env,id){await wipe(env,id+'/');await env.DB.batch([env.DB.prepare('DELETE FROM files WHERE order_id=?').bind(id),env.DB.prepare("UPDATE orders SET cleaned=?,items=(SELECT json_group_array(json_object('book',json_extract(value,'$.book'),'title',json_extract(value,'$.title'),'copies',json_extract(value,'$.copies'),'fam',json_extract(value,'$.fam'))) FROM json_each(items)) WHERE id=?").bind(now(),id),note(env,id,'photos deleted')]);}
export async function daily(env,t=now()){
  /* started but never paid: everything goes after 3 days (a Stripe page lasts 1 day) */
  const old=(await env.DB.prepare("SELECT id FROM orders WHERE status='draft' AND created<? LIMIT 40").bind(t-3*DAY).all()).results;
  for(const {id} of old){await wipe(env,id+'/');await env.DB.batch(['files','log'].map(x=>env.DB.prepare(`DELETE FROM ${x} WHERE order_id=?`).bind(id)).concat(env.DB.prepare("DELETE FROM orders WHERE id=? AND status='draft'").bind(id)));}
  /* photos, words and pages: 60 days after it ships, so a damaged book can still be printed again inside the 14 days we give; refunded orders after 30 */
  const done=(await env.DB.prepare("SELECT id FROM orders WHERE cleaned IS NULL AND ((status='shipped' AND shipped<?) OR (status='refunded' AND updated<?)) LIMIT 20").bind(t-60*DAY,t-30*DAY).all()).results;
  for(const {id} of done)await clean(env,id);
  return {drafts:old.length,cleaned:done.length,teams:await teamsDaily(env,t),messages:await messagesDaily(env,t),accounts:await accountsDaily(env,t)};
}

async function route(req,env){
  const url=new URL(req.url),p=url.pathname.split('/').slice(2).map(decodeURIComponent),m=req.method;
  if(m!=='GET'&&m!=='HEAD'&&p[0]!=='stripe'){const from=req.headers.get('origin');if(from&&from!==new URL(env.SITE).origin&&from!==url.origin)stop(403,'Not from here.');}
  if(p[0]==='stripe'&&p[1]==='hook'&&m==='POST')return hook(env,req);
  if(p[0]==='print'&&p.length===3&&(m==='GET'||m==='HEAD'))return printOut(env,url,p[1],p[2],m==='HEAD');
  if(p[0]==='admin')return shopSide(env,req,p.slice(1));
  if(p[0]==='teams')return teams(env,req,p.slice(1));
  if(p[0]==='gifts')return gifts(env,req,p.slice(1),{getOrder,readItem,note,photoIn:id=>photoIn(env,id)});
  if(p[0]==='account')return account(env,req,p.slice(1),{getOrder,linkToken});
  if(p[0]==='messages')return messages(env,req,p.slice(1));
  if(p[0]==='orders'){
    if(p.length===1&&m==='POST')return create(env,req);
    const o=await customer(env,req,p[1]||'');
    if(p.length===2&&m==='GET')return json(await view(env,o));
    if(p[2]==='photos'&&p.length===4&&m==='PUT')return upload(env,req,o,p[3]);
    if(p[2]==='pay'&&m==='POST')return pay(env,o);
    if(p[2]==='proof'&&m==='GET'){const n=+p[3];if(!o.proof_rev||!(n>=1&&n<=o.proof_n))stop(404,'Not there.');return file(env,`${o.id}/proof/${o.proof_rev}/${n}`,'image/jpeg');}
    if(p[2]==='answer'&&m==='POST')return answer(env,req,o);
    /* the pretend payment. It doesn't exist once MODE is live. */
    if(p[2]==='demo-pay'&&m==='POST'&&!live(env)){await markPaid(env,o.id,{paid:o.subtotal+o.shipping,tax:0,email:'demo@example.com',name:'Demo Customer',phone:'',address:{line1:'1 Sample Street',city:'Springfield',state:'CA',postal_code:'90000',country:'US'},payment:'demo-'+o.id,session:'demo'});return json(await view(env,await getOrder(env,o.id)));}
  }
  stop(404,'Not there.');
}
export default {
  async fetch(req,env){try{return await route(req,env);}catch(e){if(e instanceof Stop)return json({error:e.message},e.status);console.error(e&&e.stack||e);return json({error:'Something went wrong on our side. Nothing was charged. Please try again.'},500);}},
  async scheduled(_,env){console.log(JSON.stringify(await daily(env)));}
};
