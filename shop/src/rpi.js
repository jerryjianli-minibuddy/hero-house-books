// The printer, RPI Print. A book goes there only when three things are true: the customer said yes to its pages, the files are the ones made
// with those pages, and Jian pressed "Approve" on orders.html (RPI's terms: a person approves every order a machine sends).
// RPI has one address for its Sandbox and for real printing, and only the credential tells them apart. So there are two pairs of names: the demo shop
// reads only RPI_TEST_ID and RPI_TEST_SECRET, the live shop only RPI_ID and RPI_SECRET. How to sign in: https://docs.api.rpiprint.com/documentation/api-credentials Docs: https://docs.api.rpiprint.com/OAS3/public-api-OAS3.yaml
import {now,json,stop,hmac,same,live} from './lib.js';
import {boxes} from './send.js';
import {alarm} from './mail.js';
import books from './books.json';

/* every book we sell: 210 x 210 mm hardcover, gloss cover, 100# dull pages (Dec 30, 2026). tools/print/size.mjs has its sizes */
const SKU='BKPH_HCIW_STD_210.00x210.00MM_200GSM_GL_40_170GSM_DUL_44';
const DEAD=['FAILED','REJECTED','CANCELLED'],cents=x=>Math.round(+x*100);
const names=env=>live(env)?['RPI_ID','RPI_SECRET']:['RPI_TEST_ID','RPI_TEST_SECRET'];
/* the same credential under both names is a mistake: nobody could say whether it prints for real */
const keyOf=env=>{const [id,secret]=names(env).map(n=>String(env[n]||'').trim());return id&&secret&&String(env.RPI_ID||'').trim()!==String(env.RPI_TEST_ID||'').trim()?[id,secret]:null;};
export const printerOn=env=>!!keyOf(env);
/* a pass for one hour. It is kept in memory only, never in the database, and asked for anew a few minutes before it ends */
let pass=null;
async function enter(env,fresh){
  const k=keyOf(env);if(!k)return {s:401};const who=k.join(':');
  if(!fresh&&pass&&pass.who===who&&pass.until>now())return pass;
  const r=await fetch((env.RPI_AUTH||'https://auth.api.rpiprint.com')+'/oauth2/token',{method:'POST',signal:AbortSignal.timeout(15e3),headers:{authorization:'Basic '+btoa(who),'content-type':'application/x-www-form-urlencoded',accept:'application/json'},body:'grant_type=client_credentials'});
  const j=await r.json().catch(()=>({}));if(!r.ok||!j.access_token)return {s:r.status===429||r.status>=500?r.status:401};
  return pass={who,token:j.access_token,until:now()+Math.max(60,(j.expires_in||3600)-240-Math.floor(Math.random()*60))*1000};}
async function rpi(env,method,path,body,again){
  const p=await enter(env,again);if(!p.token)return {ok:false,s:p.s,j:{},why:'HTTP '+p.s};
  const r=await fetch((env.RPI_API||'https://open.api.rpiprint.com')+path,{method,signal:AbortSignal.timeout(25e3),headers:{authorization:'Bearer '+p.token,accept:'application/json',...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
  /* the pass ended early: nothing was done yet, so once more with a new one */
  if(r.status===401&&!again)return rpi(env,method,path,body,true);
  const j=await r.json().catch(()=>({}));return {ok:r.ok,s:r.status,j,why:[j.errorDescription||j.message,j.errorDetails].filter(Boolean).join('. ')||'HTTP '+r.status};}
/* does the printer take our credential, may it do what the shop needs, and are there orders? Our first Sandbox order was made by hand on Dec 30, 2026, so an account with no orders is the other mode */
export async function printerKey(env){
  const [id,secret]=names(env);if(!printerOn(env))return {state:env[id]&&env[secret]?'the same credential is under both names':`missing: ${[id,secret].filter(n=>!env[n]).join(', ')}`};
  const p=await enter(env,true);if(!p.token)return {state:p.s===401?'refused':'HTTP '+p.s};
  let may='';try{may=JSON.parse(atob(p.token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).scope||'';}catch{}
  const r=await rpi(env,'GET','/orders'),l=Array.isArray(r.j)?r.j:r.j.orders||r.j.data||r.j.items;return {state:'accepted',may,orders:r.ok?(Array.isArray(l)?l.length:'answer: '+Object.keys(r.j).join(',')):r.why};}
const said=r=>r.s===401||r.s===403?"The printer doesn't accept our key.":`The printer says: ${r.why}`.slice(0,500);

const list=async(env,id)=>(await env.DB.prepare('SELECT * FROM prints WHERE order_id=? ORDER BY box,attempt').bind(id).all()).results;
/* the newest try of each box */
const latest=rows=>[...new Map(rows.map(r=>[r.box,r])).values()];
const fileAt=(o,n,part)=>`${o.id}/print/${n}-${part}.pdf`;
async function pagesOf(env,o,n){let pages=0;for(const part of ['cover','interior']){const h=await env.FILES.head(fileAt(o,n,part));
    if(!h||+h.customMetadata?.rev!==o.proof_rev)stop(409,`The print files of book ${n} aren't here yet.`);if(part==='interior')pages=+h.customMetadata.pages;}
  if(!(pages>=20)||pages%2)stop(409,`Book ${n} has ${pages||'no'} pages. The printer needs an even number, 20 or more.`);return pages;}
function toRpi(o,box,product,more={}){
  const a=box.to,phone=String(o.phone||'').replace(/[^\d+]/g,'').slice(0,20),name=[...box.names].join(' and ').slice(0,200);
  for(const [k,v] of [['street',a.line1],['apartment line',a.line2],['city',a.city]])if((v||'').length>50)stop(409,`The ${k} of box ${box.n} is longer than the 50 letters the printer takes.`);
  if(!name||!a.line1||!a.city||!a.state||!a.zip)stop(409,`The address of box ${box.n} isn't complete.`);
  return {currency:'USD',shippingClassification:'standard',...more,destination:{name,address1:a.line1,...(a.line2?{address2:a.line2}:{}),city:a.city,regionCode:a.state,postal:a.zip,country:'US',...(phone?{phone}:{}),email:'hi@chimneybooks.com'},
    /* the order number, never the title: the child's name is in it */
    orderItems:box.books.map(b=>({sku:SKU,quantity:b.n,retailPrice:(books[b.book].price/100).toFixed(2),itemDescription:`${o.id} book ${b.at}`,product:product(b)}))};}
/* the boxes that still have to go, with what the printer asks for each */
async function quote(env,o){
  const rows=latest(await list(env,o.id)),out=[];
  for(const box of boxes(o)){const had=rows.find(r=>r.box===box.n);if(had&&!DEAD.includes(had.status)&&!had.again)continue;
    const pages={};for(const b of box.books)pages[b.at]=await pagesOf(env,o,b.at);
    const r=await rpi(env,'POST','/orders/pricing/estimate',toRpi(o,box,b=>({pageCount:pages[b.at]})));if(!r.ok)stop(502,said(r));
    const j=r.j,tax=(j.shippingTax||0)+(j.itemsPricing||[]).reduce((s,i)=>s+(i.totalTaxAmount||0),0),total=cents((j.productionPrice||0)+(j.shippingPrice||0)+tax);
    if(!(total>0))stop(502,"The printer didn't give a price.");
    out.push({n:box.n,attempt:(had?had.attempt:0)+1,to:[[...box.names].join(' and '),box.to.line1,box.to.line2,`${box.to.city}, ${box.to.state} ${box.to.zip}`].filter(Boolean).join(', '),books:box.books.map(b=>({n:b.n,at:b.at,pages:pages[b.at]})),print:cents(j.productionPrice||0),ship:cents(j.shippingPrice||0),tax:cents(tax),total});}
  return {test:!live(env),boxes:out,total:out.reduce((s,b)=>s+b.total,0)};}

const hookKey=(env,id)=>hmac(env.ORDER_KEY,'rpi:'+id).then(h=>h.slice(0,40));
/* what the printer last told us about one box */
async function read(env,row,j){
  const st=String(j.order?.status||j.status||''),track=(j.shipmentTracking||[]).flatMap(t=>t.trackingNumbers||[]).map(t=>t.trackingUrl).filter(u=>/^https:\/\/\S{4,400}$/.test(u||'')),bad=(j.validations||[]).filter(v=>v.fatalError).map(v=>v.humanReadableString).join('. ').slice(0,1000);
  if(!/^[A-Z_]{3,40}$/.test(st))return;
  const total=cents(j.pricing?.orderTotal||0);
  await env.DB.prepare('UPDATE prints SET status=?,cents=coalesce(?,cents),tracking=?,problem=?,updated=? WHERE id=?').bind(st,total||null,track.join('\n')||null,bad||null,now(),row.id).run();
  if(st!==row.status){await env.DB.prepare('INSERT INTO log VALUES (?,?,?)').bind(row.order_id,now(),`printer, box ${row.box}: ${st.toLowerCase().replace(/_/g,' ')}`).run();
    if(DEAD.includes(st)||st==='EXCEPTION')await alarm(env,`The printer stopped: ${row.order_id}`,`Box ${row.box}: ${st}. ${bad}`);}}
async function ask(env,row){
  const r=await rpi(env,'GET','/orders/'+row.id);if(r.ok)return read(env,row,r.j);
  /* our message never arrived. Known for sure only after a while */
  if(r.s===404&&row.status==='SENDING'&&now()-row.sent>5*6e4)await env.DB.prepare("UPDATE prints SET status='FAILED',problem='It never reached the printer.',updated=? WHERE id=?").bind(now(),row.id).run();}
/* asks about every box that is still on its way, then marks the order shipped once all of them are */
export async function follow(env,o,{ship}){
  if(!printerOn(env)||!['printing','shipped'].includes(o.status))return;
  for(const row of latest(await list(env,o.id)))if(row.status!=='SHIPPED'&&!DEAD.includes(row.status))await ask(env,row);
  const rows=latest(await list(env,o.id));if(rows.length&&rows.length===boxes(o).length&&rows.every(r=>r.status==='SHIPPED'))await ship(o,rows.map(r=>r.tracking).filter(Boolean).join('\n'));}

/* p: what comes after /api/admin/<order>/printer */
export async function printer(env,req,p,o,role,help){
  const m=req.method;
  if(!p[0]&&m==='GET')return json({on:printerOn(env),test:!live(env),approve:role==='owner',boxes:latest(await list(env,o.id))});
  if(!printerOn(env))stop(503,`The printer isn't connected yet: ${names(env).join(' and ')} must be in Cloudflare.`);
  if(p[0]==='ask'&&m==='POST'){await follow(env,o,help);return json({ok:true});}
  /* lost, damaged or wrong: the box goes to the printer once more, after Jian has seen the price like the first time */
  if(p[0]==='again'&&m==='POST'){if(role!=='owner')stop(403,'Only the owner can send a box again.');const b=await req.json().catch(()=>({})),row=latest(await list(env,o.id)).find(r=>r.box===b.box);
    if(!row||row.status!=='SHIPPED'||o.status!=='shipped')stop(409,'Only a box that has shipped can go again.');const why=String(b.why||'').trim().slice(0,200);if(!why)stop(400,'Why does it go again?');
    await env.DB.batch([env.DB.prepare('UPDATE prints SET again=? WHERE id=?').bind(why,row.id),env.DB.prepare('INSERT INTO log VALUES (?,?,?)').bind(o.id,now(),`box ${row.box} has to go again: ${why}`)]);return json({ok:true});}
  const again=o.status==='shipped'&&latest(await list(env,o.id)).some(r=>r.again||DEAD.includes(r.status));
  if(p[0]==='cancel'?!['approved','printing','shipped','refunded'].includes(o.status):!['approved','printing'].includes(o.status)&&!again)stop(409,"The customer hasn't said yes to these pages, so they can't be printed.");
  if(p[0]==='price'&&m==='GET')return json(await quote(env,o));
  if(role!=='owner')stop(403,'Only the owner can approve or cancel a print, signed in on the orders page.');
  if(p[0]==='send'&&m==='POST'){
    if(o.hold)stop(409,`This order is on hold: ${o.hold}.`);
    const q=await quote(env,o),b=await req.json().catch(()=>({}));if(!q.boxes.length)stop(409,'Everything is with the printer already.');
    if(b.total!==q.total)stop(409,`The price is $${(q.total/100).toFixed(2)} now. Please look again.`);
    const all=boxes(o),wrong=[];
    for(const x of q.boxes){
      /* the number comes from before the price was asked, so a second tap gets the same one and stops at the table's key */
      const box=all.find(y=>y.n===x.n),attempt=x.attempt,id=`${o.id}-${x.n}-${attempt}${live(env)?'':'t'}`;
      try{await env.DB.batch([env.DB.prepare("INSERT INTO prints (id,order_id,box,attempt,status,cents,ship,tax,sent,updated) VALUES (?,?,?,?,'SENDING',?,?,?,?,?)").bind(id,o.id,x.n,attempt,x.total,x.ship,x.tax,now(),now()),
        env.DB.prepare('INSERT INTO log VALUES (?,?,?)').bind(o.id,now(),`the owner approved printing box ${x.n} for $${(x.total/100).toFixed(2)}${live(env)?'':', as a test'}`)]);}catch{stop(409,'This is being sent already.');}
      const links={};for(const y of box.books)links[y.at]={coverUrl:await help.link(o.id,`${y.at}-cover.pdf`),gutsUrl:await help.link(o.id,`${y.at}-interior.pdf`)};
      let r;try{r=await rpi(env,'POST','/orders/create',toRpi(o,box,y=>links[y.at],{customerOrderId:id,webhookUrl:`${env.SITE}/api/rpi/${id}?key=${await hookKey(env,id)}`}));}
      catch{r=null;} /* no answer: it may have arrived all the same, so it is asked about later and never sent again by itself */
      if(r&&r.ok)await env.DB.prepare("UPDATE prints SET status='RECEIVED',updated=? WHERE id=? AND status='SENDING'").bind(now(),id).run();
      else if(r&&r.s<500){wrong.push(`Box ${x.n}: ${said(r)}`);await env.DB.prepare("UPDATE prints SET status='FAILED',problem=?,updated=? WHERE id=?").bind(said(r),now(),id).run();}}
    if(o.status==='approved'&&wrong.length<q.boxes.length)await help.printing(o);
    if(wrong.length)stop(502,wrong.join(' '));
    return json({ok:true});}
  if(p[0]==='cancel'&&m==='POST'){
    const out=[];for(const row of latest(await list(env,o.id))){if(DEAD.includes(row.status)||row.status==='SHIPPED')continue;const r=await rpi(env,'DELETE','/orders/'+row.id);
      if(r.ok){await env.DB.prepare('INSERT INTO log VALUES (?,?,?)').bind(o.id,now(),`the owner cancelled box ${row.box}`).run();await read(env,row,r.j);}else out.push(`Box ${row.box}: ${said(r)}`);}
    if(out.length)stop(502,out.join(' '));return json({ok:true});}
  stop(404,'Not there.');}

/* RPI says something changed. The message itself is never trusted: we ask RPI with our own key */
export async function printerHook(env,req,p,help){
  const id=p[0]||'';if(!env.ORDER_KEY||!/^CB-[A-Z0-9]{8}-\d+-\d+t?$/.test(id)||!await same(new URL(req.url).searchParams.get('key')||'',await hookKey(env,id)))stop(404,'Not there.');
  const o=await help.getOrder(env,id.slice(0,11));if(o)await follow(env,o,help);return json({ok:true});}
export async function printerDaily(env,help){
  if(!printerOn(env))return 0;const l=(await env.DB.prepare("SELECT * FROM orders WHERE (status='printing' AND id IN (SELECT order_id FROM prints)) OR (status='shipped' AND id IN (SELECT order_id FROM prints WHERE status NOT IN ('SHIPPED','FAILED','REJECTED','CANCELLED'))) LIMIT 30").all()).results;
  for(const o of l)try{await follow(env,o,help);}catch(e){console.error('printer',o.id,e&&e.message);}return l.length;}
