// A birthday book bought by somebody who has no photo of the child (Jian, Dec 28, 2026). The giver pays, then sends the parents a link.
// Behind the link the parents add the photo and check the names. They never see the price, the address or the rest of the order.
// On the order a book like that carries ask:{from}, and ask.done once the parents have sent it in. Until then nothing can be laid out or printed.
import {MB,now,json,stop,hmac,same,bearer,str,takePhoto} from './lib.js';

const LIMIT={files:60,file:25*MB,all:300*MB,json:200000};
const giftKey=(env,id,n)=>hmac(env.ORDER_KEY,`gift:${id}:${n}`).then(h=>h.slice(0,32));
export const giftLink=async(env,id,n)=>`${env.SITE}/gift.html#${id}.${n}.${await giftKey(env,id,n)}`;
const list=o=>typeof o.items==='string'?JSON.parse(o.items):o.items;
/* the books on an order that still wait for the parents */
export const waiting=o=>list(o).filter(i=>i.ask&&!i.ask.done);
/* ask as it comes from the browser: only the giver's name counts */
export function readAsk(a){if(a===undefined||a===null)return undefined;const from=typeof a==='object'&&typeof a.from==='string'?a.from.replace(/[\s\u0000-\u001f]+/g,' ').trim():'';
  if(!from||!str(from,50))stop(400,'Please type your name, so the parents know who the gift is from.');return {from};}
/* what the giver's own order page shows about each book */
export const giftView=async(env,o,i,n)=>i.ask?{from:i.ask.from,kid:i.answers&&i.answers.Kid||'',done:!!i.ask.done,link:o.status==='paid'&&!i.ask.done?await giftLink(env,o.id,n):null}:undefined;

/* p: [order, number of the book, ...]. readItem, note and photoIn come from worker.js. */
export async function gifts(env,req,p,{getOrder,readItem,note,photoIn}){
  const n=/^\d$/.test(p[1]||'')?+p[1]:-1,o=await getOrder(env,p[0]||''),lost="This link doesn't work. Ask for it again.";
  if(!o||n<0||!await same(bearer(req),await giftKey(env,o.id,n)))stop(404,lost);
  const it=list(o)[n],m=req.method;if(!it||!it.ask)stop(404,lost);
  const open=o.status==='paid'&&!it.ask.done;
  if(p.length===2&&m==='GET')return json(open?{open,book:it.book,from:it.ask.from,answers:Object.fromEntries(Object.entries(it.answers).filter(([k])=>!it.ours.includes(k))),words:it.words}:{open,done:!!it.ask.done,book:it.book,from:it.ask.from,kid:it.answers&&it.answers.Kid||''});
  if(!open)stop(409,it.ask.done?'This book already has its photo. To change something, tell the person who is giving it.':'This gift is closed. Ask the person who sent you the link.');
  const pre=n+'-';
  if(p.length===3&&p[2]==='photos'&&m==='POST'){
    const b=await body(req);if(b.adult!==true)stop(400,'Please tick the box about the photos first.');
    const f=Array.isArray(b.files)?b.files:[];
    if(!f.length||f.length>LIMIT.files||new Set(f.map(x=>x&&x.k)).size!==f.length||f.some(x=>!x||!/^p-[\w-]{1,36}$/.test(x.k)||!Number.isInteger(x.size)||x.size<1))stop(400,"We couldn't read the list of photos.");
    if(f.some(x=>x.size>LIMIT.file))stop(400,'One photo is over 25 MB. Please pick a smaller copy.');
    if(f.reduce((s,x)=>s+x.size,0)>LIMIT.all)stop(400,'These photos are too big together. Please use fewer or smaller ones.');
    /* a second try starts clean, so nothing of the first one stays behind */
    const had=(await env.DB.prepare('SELECT k FROM files WHERE order_id=? AND substr(k,1,2)=?').bind(o.id,pre).all()).results;
    if(had.length)await env.FILES.delete(had.map(x=>`${o.id}/photos/${x.k}`));
    await env.DB.batch([env.DB.prepare('DELETE FROM files WHERE order_id=? AND substr(k,1,2)=?').bind(o.id,pre),...f.map(x=>env.DB.prepare('INSERT INTO files (order_id,k,size) VALUES (?,?,?)').bind(o.id,pre+x.k,x.size))]);
    return json({ok:true});}
  if(p.length===4&&p[2]==='photos'&&m==='PUT')return takePhoto(env,req,o.id,pre+p[3]);
  if(p.length===2&&m==='POST'){
    const b=await body(req);if(b.adult!==true)stop(400,'Please tick the box about the photos first.');
    /* the book, the copies, the addresses and the free pages stay the giver's */
    const x=readItem({...(b.item&&typeof b.item==='object'?b.item:{}),book:it.book,copies:it.copies,fam:0,send:undefined,lang:'en',free:{},ask:undefined,art:null}),ks=Object.keys(x.photos);
    if(!x.answers.Kid||!x.answers.Kid.trim())stop(400,"Please type the child's name first.");
    const rows=(await env.DB.prepare('SELECT k,done FROM files WHERE order_id=? AND substr(k,1,2)=?').bind(o.id,pre).all()).results;
    if(!ks.length||!rows.length)stop(400,'Please add a photo first.');
    if(rows.some(r=>!r.done)||ks.some(k=>!rows.some(r=>r.k===`${pre}p-${k}`)))stop(409,"One photo didn't arrive. Please try again.");
    const next={...it,title:x.title||it.title,answers:x.answers,words:x.words,ours:x.ours,photos:x.photos,ask:{from:it.ask.from,done:now()}};
    /* only this book changes: another family may be sending theirs in at the same moment */
    const r=await env.DB.prepare(`UPDATE orders SET items=json_set(items,?,json(?)),updated=? WHERE id=? AND status='paid' AND json_extract(items,?) IS NULL`).bind(`$[${n}]`,JSON.stringify(next),now(),o.id,`$[${n}].ask.done`).run();
    if(!r.meta.changes)stop(409,'This book was already sent in.');
    await note(env,o.id,`photo in for book ${n+1}`).run();await photoIn(o.id);return json({ok:true});}
  stop(404,'Not there.');
}
async function body(req){if(+req.headers.get('content-length')>LIMIT.json)stop(413,'That is too long.');const t=await req.text();if(t.length>LIMIT.json)stop(413,'That is too long.');let b;try{b=JSON.parse(t);}catch{}if(!b||typeof b!=='object'||Array.isArray(b))stop(400,"We couldn't read that.");return b;}
