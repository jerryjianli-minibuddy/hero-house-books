// Chimney Books order service. Runs only for /api/*; every other address is a plain file.
// An order: draft -> (photos in, paid) paid -> proof -> approved -> printing -> shipped. "change" sends it back for a new proof.
// Nothing is printed on a timer: only the customer's own yes moves an order to approved.
import {sells} from './price.js';
import {best,saleOn,today} from './offers.js';
import {createSession,readSession,readEvent,checkHook,testKey,listen,whose} from './stripe.js';
import {admin,ownerDoor,ownerDaily} from './owner.js';
import {printer,printerKey,printerHook,printerDaily} from './rpi.js';
import {DAY,MB,now,json,Stop,stop,hmac,same,live,bearer,str,kind,file,wipe,takePhoto} from './lib.js';
import {customerMail,tellOwner,alarm,due,sentMail,mailDaily} from './mail.js';
import {plan,stripeRate,taxDaily,taxReady} from './tax.js';
import {giveBack,fromStripe,refunds,report,moneyDaily} from './money.js';
import {desk,deskDaily,find,paused,used,ROOM} from './desk.js';
import {readSend,place,boxes} from './send.js';
import {gifts,giftView,readAsk,waiting} from './gifts.js';
import {teams,teamsDaily} from './teams.js';
import {account,accountsDaily,whoIs} from './account.js';
import {list,listRows,listDaily,listSent,firstOrder,birthday,codeOk,OFF} from './first.js';
import {messages,messageList,messagesDaily} from './messages.js';

const LIMIT={items:10,copies:20,files:140,file:25*MB,order:600*MB,json:400000,perVisitor:12,visitor:1200*MB,perDay:300,unpaid:4096*MB};
const linkToken=(env,id)=>hmac(env.ORDER_KEY,'order:'+id).then(h=>h.slice(0,40));
export const orderLink=async(env,id)=>`${env.SITE}/order.html#${id}.${await linkToken(env,id)}`;
const getOrder=async(env,id)=>/^CB-[A-Z0-9]{8}$/.test(id)?await env.DB.prepare('SELECT * FROM orders WHERE id=?').bind(id).first():null;
async function customer(env,req,id){const o=await getOrder(env,id);if(!o||!await same(bearer(req),await linkToken(env,id)))stop(404,"We can't find that order.");return o;}
/* real payments in the live shop, Stripe's pretend cards in the demo shop once its sandbox key is there */
const stripeOn=env=>live(env)||testKey(env);
const note=(env,id,what)=>env.DB.prepare('INSERT INTO log VALUES (?,?,?)').bind(id,now(),what);
/* moves an order on only from the states it may come from, so two taps or two messages can't do it twice */
async function move(env,id,from,to,more={}){const ks=Object.keys(more),r=await env.DB.prepare(`UPDATE orders SET status=?,updated=?${ks.map(k=>`,${k}=?`).join('')} WHERE id=? AND status IN (${from.map(()=>'?').join(',')})`).bind(to,now(),...ks.map(k=>more[k]),id,...from).run();
  if(!r.meta.changes)return false;await note(env,id,to).run();return true;}

/* ---------- the printer ---------- */
/* The printer fetches a book's files itself, so they need an address it can open without a password. This one can't be guessed, opens one file
   and stops working after a week, the time RPI asks for. The files are gone as soon as the book has shipped. */
const PRINT=/^[1-9]\d?-(cover|interior)\.pdf$/,printKey=(env,id,f,until)=>hmac(env.ORDER_KEY,`print:${id}/${f}:${until}`);
const printLink=async(env,id,f,until=now()+7*DAY)=>`${env.SITE}/api/print/${id}/${f}?until=${until}&key=${await printKey(env,id,f,until)}`;
async function printIn(env,req,o,f){
  if(!PRINT.test(f||''))stop(400,'Print files are called 1-cover.pdf or 1-interior.pdf.');
  const early=['paid','change'].includes(o.status),rev=o.proof_rev+(early?1:0),pages=+new URL(req.url).searchParams.get('pages')||0,at=`${o.id}/print/${f}`;
  if(early?!pages:!['approved','printing','shipped'].includes(o.status))stop(409,"The customer hasn't said yes to these pages, so the printer can't have them.");
  /* after the yes, the files that came with those pages stay as they are */
  const q=new URL(req.url).searchParams,up=q.get('upload'),meta={httpMetadata:{contentType:'application/pdf'},customMetadata:{rev:String(pages?rev:0),pages:String(pages)}},had=early?null:await env.FILES.head(at),keep=+had?.customMetadata?.rev===rev;
  /* a request can carry 100 MB, the pages of a book can be more: POST opens the file, PUT ?upload&part=1.. brings its pieces, POST ?upload with their list closes it */
  if(req.method==='POST'&&!up)return json(keep?{have:true}:{upload:(await env.FILES.createMultipartUpload(at,meta)).uploadId});
  if(up){if(keep)stop(409,'These files are settled.');const m=env.FILES.resumeMultipartUpload(at,up),part=+q.get('part');
    if(req.method==='PUT'){if(!Number.isInteger(part)||part<1||part>60)stop(400,'Which piece?');return json(await m.uploadPart(part,req.body));}
    const list=await req.json().catch(()=>null);if(!Array.isArray(list)||!list.length)stop(400,'Which pieces?');await m.complete(list);}
  else if(!keep){const size=+req.headers.get('content-length');if(!size||size>95*MB)stop(413,'Bring a file over 95 MB in pieces.');await env.FILES.put(at,req.body,meta);}
  if(early)return json({ok:true});
  const until=now()+7*DAY;await note(env,o.id,'printer link '+f).run();
  return json({url:await printLink(env,o.id,f,until),until});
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
const addressOf=to=>JSON.stringify({line1:to.line1,line2:to.line2||null,city:to.city,state:to.state,postal_code:to.zip,country:'US'});
async function create(env,req){
  if(!env.ORDER_KEY||(live(env)&&(!(env.STRIPE_KEY&&env.STRIPE_HOOK)||testKey(env)||!taxReady(env))))stop(503,"We can't take orders right now.");
  if(+req.headers.get('content-length')>LIMIT.json)stop(413,'This order is too big.');
  const raw=await req.text();if(raw.length>LIMIT.json)stop(413,'This order is too big.');
  let b;try{b=JSON.parse(raw);}catch{stop(400,"We couldn't read that order.");}
  if(b.adult!==true)stop(400,'Please tick the box about the photos first.');
  if(!Array.isArray(b.items)||!b.items.length||b.items.length>LIMIT.items)stop(400,'An order needs 1 to 10 books.');
  const rest=await paused(env);if(rest)stop(503,rest);
  /* the buyer's own address: it has to be known before the payment, because the sales tax depends on it */
  if(!b.to||typeof b.to!=='object')stop(400,'Please reload this page. It asks for your address now.');const [to]=readSend([{...b.to,n:1}],2);
  const items=b.items.map(readItem),files=Array.isArray(b.files)?b.files:[];
  if(files.length>LIMIT.files||new Set(files.map(f=>f&&f.k)).size!==files.length||files.some(f=>!f||!/^\d-[\w-]{1,40}$/.test(f.k)||!Number.isInteger(f.size)||f.size<1))stop(400,"We couldn't read the list of photos.");
  if(files.some(f=>f.size>LIMIT.file))stop(400,'One photo is over 25 MB. Please pick a smaller copy.');
  const bytes=files.reduce((s,f)=>s+f.size,0);if(bytes>LIMIT.order)stop(400,'These photos are too big together. Please use fewer or smaller ones.');
  const who=(await hmac(env.ORDER_KEY,'who:'+(req.headers.get('cf-connecting-ip')||'local'))).slice(0,24),since=now()-DAY;
  const [mine,all,held,own]=await env.DB.batch([
    env.DB.prepare("SELECT count(*) n FROM orders WHERE who=? AND created>?").bind(who,since),
    env.DB.prepare("SELECT count(*) n FROM orders WHERE status='draft' AND created>?").bind(since),
    env.DB.prepare("SELECT coalesce(sum(f.size),0) n FROM files f JOIN orders o ON o.id=f.order_id WHERE o.status='draft'"),
    env.DB.prepare("SELECT coalesce(sum(f.size),0) n FROM files f JOIN orders o ON o.id=f.order_id WHERE o.status='draft' AND o.who=?").bind(who)]);
  if(mine.results[0].n>=LIMIT.perVisitor||all.results[0].n>=LIMIT.perDay||held.results[0].n+bytes>LIMIT.unpaid||own.results[0].n+bytes>LIMIT.visitor)stop(429,'Too many orders were started just now. Please try again later.');
  if(bytes&&await used(env)+bytes>ROOM){await alarm(env,'No room for new photos','An order was turned away because the free storage is full.');stop(503,"We can't take in more photos right now. Please try again tomorrow.");}
  const first=b.first?await firstOrder(env,b.first):null,day=today(env,b.day),bday=b.code?await birthday(env,b.code,'',day):null,
    won=best(items,[saleOn(day),first&&{off:OFF,code:first.code},bday]),p=won.p,abc='ABCDEFGHJKMNPQRSTUVWXYZ23456789',me=await whoIs(env,req),id='CB-'+[...crypto.getRandomValues(new Uint8Array(8))].map(x=>abc[x%abc.length]).join(''),t=now();
  await env.DB.batch([env.DB.prepare('INSERT INTO orders (id,status,created,updated,who,items,subtotal,shipping,account,name,address,code,off,pct,offer) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,'draft',t,t,who,JSON.stringify(items),p.subtotal,p.shipping,me&&me.id,to.name,addressOf(to),won.code||null,p.saved,won.pct||0,won.label||null),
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
  const first=await codeOk(env,o),tax=await plan(env,o),save=()=>env.DB.prepare('UPDATE orders SET taxes=? WHERE id=?').bind(JSON.stringify(tax.boxes),o.id).run();
  if(!stripeOn(env)){await save();return json({url:`${env.SITE}/order.html?pay=demo#${o.id}.${await linkToken(env,o.id)}`});}
  /* one payment page for each order, so two open tabs can't both charge */
  if(o.session){const was=await readSession(env,o.session);if(was.payment_status==='paid'){await settle(env,was.id);stop(409,'This order is already paid.');}if(was.status==='open'&&was.url)return json({url:was.url});}
  for(const l of tax.lines)l.tax=await stripeRate(env,l);await save();
  const s=await createSession(env,o,{...tax,to:boxes(o)[0].to,email:first&&first.email});
  await env.DB.prepare('UPDATE orders SET session=?,updated=? WHERE id=?').bind(s.id,now(),o.id).run();
  return json({url:s.url});
}
async function markPaid(env,id,d){
  const ok=await move(env,id,['draft'],'paid',{paid:d.paid,tax:d.tax,email:d.email,name:d.name,phone:d.phone,address:JSON.stringify(d.address),payment:d.payment,session:d.session,who:'',paidat:now(),discount:d.discount||0});
  if(!ok)return false;const o=await getOrder(env,id);
  /* two payment pages were open at once */
  if(o.code&&await env.DB.prepare("SELECT 1 FROM orders WHERE id<>? AND code=? AND status NOT IN ('draft','refunded')").bind(id,o.code).first())await alarm(env,`A discount was used twice: ${id}`,'Two orders were paid with the same $10 off or the same birthday code. Nothing has to be done, unless it happens often.');
  await customerMail(env,o,'paid',await orderLink(env,id));await tellOwner(env,`New order ${id}`,`${d.name} paid ${(d.paid/100).toFixed(2)}. Books: ${JSON.parse(o.items).map(i=>i.book).join(', ')}.`);return true;
}
const view=async(env,o)=>({id:o.id,status:o.status,items:await Promise.all(JSON.parse(o.items).map(async(i,n)=>({book:i.book,title:i.title,copies:i.copies,fam:i.fam,send:i.send||[],gift:await giftView(env,o,i,n)}))),subtotal:o.subtotal,off:o.off,shipping:o.shipping,paid:o.paid,tax:o.tax,name:o.name,address:o.address?JSON.parse(o.address):null,proof:o.proof_n,rev:o.proof_rev,note:o.note,tracking:o.tracking});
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
/* reads the payment from Stripe itself and marks the order paid. Harmless to do twice */
async function settle(env,session){
  const s=await readSession(env,session),no=s.client_reference_id||'',o=await getOrder(env,no);
  if(s.payment_status!=='paid')return s.status;
  /* money without an order, or twice for one: only a person can put that right */
  if(!o){await alarm(env,`Paid, but the order is gone: ${no}`,`Stripe has a payment of $${(s.amount_total/100).toFixed(2)} for it. Refund it in Stripe or write to the customer.`);return 'paid';}
  if(o.status!=='draft'&&o.session!==s.id){const what=`paid a second time, $${(s.amount_total/100).toFixed(2)}, ${s.payment_intent||s.id}`;
    if(!await env.DB.prepare('SELECT 1 FROM log WHERE order_id=? AND what=?').bind(o.id,what).first()){await note(env,o.id,what).run();await alarm(env,`Paid twice: ${o.id}`,'Refund the second payment in Stripe.');}return 'paid';}
  if(s.currency!=='usd'||s.amount_subtotal!==o.subtotal)stop(500,'The amounts do not match.');
  const ship=(s.collected_information&&s.collected_information.shipping_details)||{},c=s.customer_details||{};
  await markPaid(env,o.id,{paid:s.amount_total,tax:s.total_details?.amount_tax||0,discount:s.total_details?.amount_discount||0,email:c.email||'',name:o.name||ship.name||c.name||'',phone:c.phone||'',address:o.address?JSON.parse(o.address):ship.address||null,payment:s.payment_intent||'',session:s.id});return 'paid';
}
/* somebody waits on the page while Stripe's message is late or lost: look for ourselves */
async function caughtUp(env,o){if(o.status!=='draft'||!o.session||!stripeOn(env))return o;try{await settle(env,o.session);return getOrder(env,o.id);}catch(e){console.error('settle',o.id,e&&e.message);return o;}}
/* ---------- Stripe tells us an order is paid ---------- */
async function hook(env,req){
  if(!env.STRIPE_HOOK&&!(stripeOn(env)&&env.STRIPE_KEY))stop(404,'Not there.');
  const raw=await req.text();let e;
  if(env.STRIPE_HOOK){if(!await checkHook(env.STRIPE_HOOK,req.headers.get('stripe-signature')||'',raw,hmac,same))stop(400,'Bad signature.');e=JSON.parse(raw);}
  /* without that secret nothing in the message counts: we ask Stripe for the event with our own key */
  else{let id;try{id=JSON.parse(raw).id;}catch{}if(!/^evt_\w+$/.test(id||''))stop(400,'Not from Stripe.');e=await readEvent(env,id).catch(()=>stop(400,'Stripe does not know this event.'));}
  const x=e.data&&e.data.object||{};
  if(e.type==='checkout.session.completed'||e.type==='checkout.session.async_payment_succeeded'){
    /* read it again from Stripe in the version this code knows, so the address is always in the same place */
    await settle(env,x.id);
  }else if(e.type==='charge.refunded'){
    const o=await env.DB.prepare('SELECT * FROM orders WHERE payment=?').bind(x.payment_intent||'-').first();
    if(o){await fromStripe(env,o);if(x.refunded)await refunded(env,o);}
  }else if(e.type==='charge.dispute.created'){
    const o=await env.DB.prepare('SELECT id FROM orders WHERE payment=?').bind(x.payment_intent||'-').first();
    if(o){const by=x.evidence_details&&x.evidence_details.due_by,when=by?` before ${new Date(by*1000).toLocaleDateString('en-US',{timeZone:'America/Los_Angeles',month:'long',day:'numeric'})}`:'';
      await hold(env,o.id,'the customer disputes the payment');await alarm(env,`Payment disputed: ${o.id}`,`Answer it in Stripe${when}. The order's page here has what you need: the yes to the pages, the addresses and the tracking.`);}
  }else if(e.type==='charge.dispute.closed'||e.type==='radar.early_fraud_warning.created'){
    const o=await env.DB.prepare('SELECT * FROM orders WHERE payment=?').bind(x.payment_intent||'-').first();
    if(o&&e.type==='charge.dispute.closed'){await note(env,o.id,`dispute closed: ${x.status}`).run();await alarm(env,`Dispute closed: ${o.id}`,x.status==='won'?'You won it. The money is back.':x.status==='lost'?'You lost it. The money stays with the customer.':`Stripe says: ${x.status}.`);}
    else if(o){await hold(env,o.id,'Stripe warns that the card may be stolen');await alarm(env,`Maybe a stolen card: ${o.id}`,o.status==='shipped'?"It has shipped already.":'It is on hold, so it can\'t be printed. Look at the payment in Stripe. Refunding it now avoids a dispute.');}
  }
  return json({ok:true});
}

/* what the printer's side needs from here */
const help=env=>({getOrder,link:(id,f)=>printLink(env,id,f),
  printing:async o=>{if(await move(env,o.id,['approved'],'printing'))await customerMail(env,await getOrder(env,o.id),'printing',await orderLink(env,o.id));},
  ship:async(o,tracking)=>{if(!await move(env,o.id,['printing'],'shipped',{tracking:tracking||null,shipped:now()})){
    /* a box that was sent again */
    if(o.status==='shipped'&&tracking&&tracking!==o.tracking){await env.DB.prepare('UPDATE orders SET tracking=?,mailed=NULL WHERE id=?').bind(tracking,o.id).run();await note(env,o.id,'the new copy shipped').run();}return;}
  await customerMail(env,await getOrder(env,o.id),'shipped',await orderLink(env,o.id));await tellOwner(env,`Shipped: ${o.id}`,tracking||'The printer gave no tracking link.');}});
/* ---------- the shop's own side ---------- */
const hold=(env,id,why)=>env.DB.batch([env.DB.prepare('UPDATE orders SET hold=? WHERE id=?').bind(why,id),note(env,id,'on hold: '+why)]);
const refunded=(env,o)=>move(env,o.id,['paid','proof','change','approved','printing','shipped'],'refunded');
/* the customer moved or made a typing mistake: {box, name, line1, line2, city, state, zip}, for the buyer's own box also email and phone */
async function newAddress(env,req,o,own){
  const b=await req.json().catch(()=>({})),rows=(await env.DB.prepare('SELECT * FROM prints WHERE order_id=? ORDER BY attempt').bind(o.id).all()).results,last=rows.filter(r=>r.box===b.box).at(-1);
  /* a box that goes again because the address was wrong */
  const redo=!own&&o.status==='shipped'&&last&&last.again;
  if(o.cleaned||!redo&&(rows.some(r=>!['FAILED','REJECTED','CANCELLED'].includes(r.status))||!['paid','proof','change','approved'].includes(o.status)))stop(409,"It's with the printer already, so the address can't be changed here.");
  if(own&&o.status==='approved')stop(409,'You already said yes, so please write to us and we change it.');
  const all=boxes(o),box=all.find(x=>x.n===b.box);if(!box)stop(400,'Which box?');
  const [to]=readSend([{...b,n:1}],2),items=JSON.parse(o.items),was=place(box.to);
  if(own){if(b.box!==1)stop(400,'Please write to us about the other address.');if(to.state!==box.to.state)stop(409,'For another state the sales tax can change, so please write to us.');b.email=o.email;b.phone=o.phone||'';}
  if(b.box===1){const email=str(b.email,100)?b.email.trim():'';if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))stop(400,'Please check the email address.');const phone=str(b.phone,20)?b.phone.trim():'';
    await env.DB.prepare('UPDATE orders SET name=?,email=?,phone=?,address=?,updated=? WHERE id=?').bind(to.name,email,phone,addressOf(to),now(),o.id).run();}
  else{for(const it of items)for(const s of it.send||[])if(place(s)===was)Object.assign(s,{...to,n:s.n});await env.DB.prepare('UPDATE orders SET items=?,updated=? WHERE id=?').bind(JSON.stringify(items),now(),o.id).run();}
  await note(env,o.id,`${own?'the customer changed':'changed'} the address of box ${b.box}`).run();
  const t=await plan(env,await getOrder(env,o.id)),was2=o.tax||0;await env.DB.prepare('UPDATE orders SET taxes=? WHERE id=?').bind(JSON.stringify(t.boxes),o.id).run();
  if(o.taxes&&!o.discount&&t.tax!==was2)await note(env,o.id,`sales tax at the new address is $${(t.tax/100).toFixed(2)}, paid was $${(was2/100).toFixed(2)}`).run();
  return json({ok:true});}
async function shopSide(env,req,p){
  const role=await admin(env,req),m=req.method;
  if(p[0]==='stripe'&&m==='POST'){if(!env.STRIPE_KEY)return json({connected:false,why:'STRIPE_KEY is missing'});if(live(env)===testKey(env))return json({connected:false,why:live(env)?'This is a sandbox key':"This isn't a sandbox key, so the demo shop doesn't use it"});return json({connected:true,test:testKey(env),account:await whose(env),reports:await listen(env)});}
  if(p[0]==='keys'&&m==='GET')return json({password:!env.OWNER_KEY?'missing':String(env.OWNER_KEY).length<12?'too short':'set',stripe:!env.STRIPE_KEY?'missing':testKey(env)?'sandbox':'not a sandbox key',account:env.STRIPE_KEY?await whose(env):null,printer:await printerKey(env)});
  if(!p.length&&m==='GET')return json((await env.DB.prepare("SELECT id,status,created,updated,name,email,items,subtotal,shipping,paid,note,cleaned FROM orders WHERE status!='draft' ORDER BY created DESC LIMIT 300").all()).results.map(o=>({...o,waiting:waiting(o).length,items:JSON.parse(o.items).map(i=>({book:i.book,title:i.title,copies:i.copies,fam:i.fam}))})));
  if(p[0]==='desk')return desk(env,req,p.slice(1),{orderLink});
  if(p[0]==='report'&&m==='GET'){const q=new URL(req.url).searchParams;return report(env,+q.get('from'),+q.get('to'));}
  if(p[0]==='list'&&m==='GET')return listRows(env);
  if(p[0]==='list'&&p[1]==='sent'&&m==='POST')return listSent(env,req);
  if(p[0]==='messages'&&m==='GET')return messageList(env,p.slice(1));
  const o=await getOrder(env,p[0]||'');if(!o)stop(404,'No such order.');
  if(p[1]==='refund'&&m==='POST'){if(role!=='owner')stop(403,'Only the owner can refund, signed in on the orders page.');return giveBack(env,req,o,{refunded:o=>refunded(env,o)});}
  if(p[1]==='go'&&m==='POST'){if(role!=='owner')stop(403,'Only the owner can release an order.');await env.DB.batch([env.DB.prepare('UPDATE orders SET hold=NULL WHERE id=?').bind(o.id),note(env,o.id,'released by the owner')]);return json({ok:true});}
  if(p[1]==='mailed'&&m==='POST'){const d=due(o,'',now()),b=await req.json().catch(()=>({}));if(!d||d.key!==b.key)stop(409,'This order has moved on. Please look again.');await sentMail(env,o.id,d.key);await note(env,o.id,`email sent: ${d.subject}`).run();return json({ok:true});}
  if(p[1]==='printer')return printer(env,req,p.slice(2),o,role,help(env));
  if(p.length===1&&m==='GET')return json({...o,sends:env.CUSTOMER_MAIL==='on',mail:due(o,await orderLink(env,o.id),now()),refunds:await refunds(env,o.id),taxes:o.taxes?JSON.parse(o.taxes):null,waiting:waiting(o).length,items:JSON.parse(o.items),boxes:o.cleaned?[]:boxes(o).map(b=>({...b,names:[...b.names]})),address:o.address?JSON.parse(o.address):null,went:o.went?JSON.parse(o.went):null,link:await orderLink(env,o.id),files:(await env.DB.prepare('SELECT k,size,type FROM files WHERE order_id=? AND done=1').bind(o.id).all()).results,log:(await env.DB.prepare('SELECT at,what FROM log WHERE order_id=? ORDER BY at').bind(o.id).all()).results});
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
      /* print files from an earlier round don't belong to these pages */
      for(const x of (await env.FILES.list({prefix:`${o.id}/print/`,include:['customMetadata']})).objects)if(+x.customMetadata?.rev!==o.proof_rev+1)await env.FILES.delete(x.key);
      ok=await move(env,o.id,['paid','change'],'proof',{proof_n:n,proof_rev:o.proof_rev+1,note:null,proofed:now()});if(ok)await wipe(env,`${o.id}/proof/${o.proof_rev}/`);}
    else if(b.to==='printing')ok=await move(env,o.id,['approved'],'printing');
    else if(b.to==='shipped'){const links=(str(b.tracking||'',4000)?b.tracking||'':'x').split(/\s+/).filter(Boolean); /* one for each box */
      if(links.length>41||links.some(l=>!/^https:\/\/\S{4,400}$/.test(l)))stop(400,'Each tracking link must start with https://');ok=await move(env,o.id,['printing'],'shipped',{tracking:links.join('\n')||null,shipped:now()});}
    else stop(400,'Not a step.');
    if(!ok)stop(409,b.to==='printing'?"The customer hasn't said yes to these pages, so it can't be printed.":`A ${o.status} order can't go to ${b.to}.`);
    const mail=await customerMail(env,await getOrder(env,o.id),b.to,await orderLink(env,o.id));return json({ok:true,mail});}
  if(p[1]==='address'&&m==='POST')return newAddress(env,req,o);
  if(p[1]==='print'&&(m==='PUT'||m==='POST'))return printIn(env,req,o,p[2]);
  if(p[1]==='files'&&m==='DELETE'){await clean(env,o.id);return json({ok:true});}
  stop(404,'Not there.');
}

/* ---------- cleaning up ---------- */
/* what answers a dispute stays after the photos are gone: where each box went. Deleted 180 days after the payment */
async function clean(env,id){const o=await getOrder(env,id);await env.DB.prepare('UPDATE orders SET went=? WHERE id=?').bind(JSON.stringify(boxes(o).map(b=>({n:b.n,...b.to}))),id).run();await wipe(env,id+'/');await env.DB.batch([env.DB.prepare('DELETE FROM files WHERE order_id=?').bind(id),env.DB.prepare("UPDATE orders SET cleaned=?,items=(SELECT json_group_array(json_object('book',json_extract(value,'$.book'),'title',json_extract(value,'$.title'),'copies',json_extract(value,'$.copies'),'fam',json_extract(value,'$.fam'))) FROM json_each(items)) WHERE id=?").bind(now(),id),note(env,id,'photos deleted')]);}
export async function daily(env,t=now()){
  const keep=new Set();
  /* started but never paid: everything goes after a day, unless its payment page is still open */
  if(stripeOn(env))for(const d of (await env.DB.prepare("SELECT id,session FROM orders WHERE status='draft' AND session IS NOT NULL AND updated<? LIMIT 100").bind(t-DAY/24).all()).results){
    /* paid while Stripe's message got lost, or the payment page is still open: that order stays */
    try{if(['open','paid'].includes(await settle(env,d.session)))keep.add(d.id);}catch(e){console.error('settle',d.id,e&&e.message);keep.add(d.id);}}
  const old=(await env.DB.prepare("SELECT id FROM orders WHERE status='draft' AND created<? LIMIT 40").bind(t-DAY).all()).results.filter(x=>!keep.has(x.id));
  for(const {id} of old){
    await wipe(env,id+'/');await env.DB.batch(['files','log'].map(x=>env.DB.prepare(`DELETE FROM ${x} WHERE order_id=?`).bind(id)).concat(env.DB.prepare("DELETE FROM orders WHERE id=? AND status='draft'").bind(id)));}
  /* photos, words and pages: 60 days after it ships, so a damaged book can still be printed again inside the 14 days we give; refunded orders after 30 */
  const done=(await env.DB.prepare("SELECT id FROM orders WHERE cleaned IS NULL AND ((status='shipped' AND shipped<?) OR (status='refunded' AND updated<?)) LIMIT 20").bind(t-60*DAY,t-30*DAY).all()).results;
  for(const {id} of done)await clean(env,id);
  await env.DB.prepare('UPDATE orders SET went=NULL WHERE went IS NOT NULL AND paidat<?').bind(t-180*DAY).run();
  /* print files are big. They stay 30 days after shipping, in case a box has to go again, or 7 when the free storage gets tight; from the photos they can be made once more */
  const days=await used(env)>ROOM/2?7:30;for(const {id} of (await env.DB.prepare("SELECT id FROM orders WHERE cleaned IS NULL AND status IN ('shipped','refunded') AND updated<? LIMIT 100").bind(t-days*DAY).all()).results)await wipe(env,id+'/print/');
  await taxDaily(env,t);await moneyDaily(env);await mailDaily(env,t,orderLink);await deskDaily(env,t);await listDaily(env,t);
  return {drafts:old.length,cleaned:done.length,teams:await teamsDaily(env,t),messages:await messagesDaily(env,t),accounts:await accountsDaily(env,t),printer:(await ownerDaily(env,t),await printerDaily(env,help(env)))};
}

async function route(req,env){
  const url=new URL(req.url),p=url.pathname.split('/').slice(2).map(decodeURIComponent),m=req.method;
  if(p[0]!=='rpi'&&m!=='GET'&&m!=='HEAD'&&p[0]!=='stripe'){const from=req.headers.get('origin');if(from&&from!==new URL(env.SITE).origin&&from!==url.origin)stop(403,'Not from here.');}
  if(p[0]==='stripe'&&p[1]==='hook'&&m==='POST')return hook(env,req);
  if(p[0]==='print'&&p.length===3&&(m==='GET'||m==='HEAD'))return printOut(env,url,p[1],p[2],m==='HEAD');
  if(p[0]==='shop'&&m==='GET')return json({paused:await paused(env)});
  if(p[0]==='find'&&m==='POST')return find(env,req,{getOrder,orderLink});
  if(p[0]==='rpi'&&m==='POST')return printerHook(env,req,p.slice(1),help(env));
  if(p[0]==='owner')return ownerDoor(env,req,p.slice(1));
  if(p[0]==='admin')return shopSide(env,req,p.slice(1));
  if(p[0]==='teams')return teams(env,req,p.slice(1));
  if(p[0]==='gifts')return gifts(env,req,p.slice(1),{getOrder,readItem,note,photoIn:id=>photoIn(env,id)});
  if(p[0]==='account')return account(env,req,p.slice(1),{getOrder,linkToken});
  if(p[0]==='list')return list(env,req,p.slice(1));
  if(p[0]==='messages')return messages(env,req,p.slice(1));
  if(p[0]==='orders'){
    if(p.length===1&&m==='POST')return create(env,req);
    const o=await customer(env,req,p[1]||'');
    if(p.length===2&&m==='GET')return json(await view(env,await caughtUp(env,o)));
    if(p[2]==='photos'&&p.length===4&&m==='PUT')return upload(env,req,o,p[3]);
    if(p[2]==='pay'&&m==='POST')return pay(env,o);
    if(p[2]==='proof'&&m==='GET'){const n=+p[3];if(!o.proof_rev||!(n>=1&&n<=o.proof_n))stop(404,'Not there.');return file(env,`${o.id}/proof/${o.proof_rev}/${n}`,'image/jpeg');}
    if(p[2]==='address'&&m==='POST')return newAddress(env,req,o,true);
    if(p[2]==='answer'&&m==='POST')return answer(env,req,o);
    /* the pretend payment. It doesn't exist once MODE is live. */
    if(p[2]==='demo-pay'&&m==='POST'&&!stripeOn(env)){const {tax}=await plan(env,o),first=await codeOk(env,o);await markPaid(env,o.id,{paid:o.subtotal+o.shipping+tax,tax,email:first?first.email:'demo@example.com',name:o.name,phone:'',address:JSON.parse(o.address),payment:'demo-'+o.id,session:'demo'});return json(await view(env,await getOrder(env,o.id)));}
  }
  stop(404,'Not there.');
}
export default {
  async fetch(req,env){try{return await route(req,env);}catch(e){if(e instanceof Stop)return json({error:e.message},e.status);console.error(e&&e.stack||e);await alarm(env,`Something broke: ${req.method} /${new URL(req.url).pathname.split('/').slice(2,3).join('')}`,String(e&&e.message||e).slice(0,300));return json({error:'Something went wrong on our side. Nothing was charged. Please try again.'},500);}},
  async scheduled(_,env){try{console.log(JSON.stringify(await daily(env)));}catch(e){await alarm(env,'The daily cleanup stopped',String(e&&e.message||e).slice(0,300));throw e;}}
};
