// "Message us" (contact.html). Each message is saved, then emailed to the shop with the customer as the reply address, so answering is just replying.
// The shop's own inbox is OWNER_MAIL, a setting on the server. It never reaches the page.
import {DAY,MB,now,json,stop,hmac,live,kind,file,wipe} from './lib.js';

const LIMIT={photo:6*MB,text:4000,perVisitor:5,perDay:100};
export const KEEP=90;
const line=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n):'';
const ready=env=>!!(env.EMAIL&&env.OWNER_MAIL&&env.MAIL_FROM);
const photoAt=id=>`messages/${id}/photo`;

/* Cloudflare's free check that a person is there. On once TURNSTILE_SITE and TURNSTILE_KEY are set. */
async function person(env,token,ip){
  if(!env.TURNSTILE_KEY)return true;if(typeof token!=='string'||!token||token.length>2048)return false;
  const r=await fetch(env.TURNSTILE_URL||'https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({secret:env.TURNSTILE_KEY,response:token,...(ip?{remoteip:ip}:{})})});
  return (await r.json()).success===true;
}
async function deliver(env,m,photo){
  if(!ready(env))return false;
  try{
    const bytes=m.photo?photo||await (await env.FILES.get(photoAt(m.id))).arrayBuffer():null;
    await env.EMAIL.send({from:{email:env.MAIL_FROM,name:'Chimney Books'},to:env.OWNER_MAIL,replyTo:m.email,subject:`Message: ${m.subject}`,
      text:`${m.body}\n\n--\nFrom: ${m.email}${m.order_no?`\nOrder: ${m.order_no}`:''}\nReply to this email to answer them.`,
      ...(bytes?{attachments:[{content:bytes,filename:'photo.'+m.photo.split('/')[1].replace('jpeg','jpg'),type:m.photo,disposition:'attachment'}]}:{})});
    await env.DB.prepare('UPDATE messages SET mailed=? WHERE id=?').bind(now(),m.id).run();return true;
  }catch(e){console.error('message mail',e&&e.message);return false;}
}
async function send(env,req){
  /* a live shop that can't pass a message on says so, instead of taking it */
  if(!env.ORDER_KEY||live(env)&&!ready(env))stop(503,"We can't take messages right now. Please try again later.");
  if(!(+req.headers.get('content-length')<=LIMIT.photo+50000))stop(413,'This photo is too big. Please pick a smaller one.');
  const f=await req.formData().catch(()=>stop(400,"We couldn't read that message.")),get=k=>{const v=f.get(k);return typeof v==='string'?v:'';};
  const email=get('email').trim(),subject=line(get('subject'),120)||'A question',body=get('message').replace(/\r\n?/g,'\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,' ').trim();
  /* a box people can't see. Whoever fills it in is a machine, and hears what everyone hears */
  if(get('website'))return json({ok:true});
  if(email.length>200||!/^[^\s@<>",;:()[\]\\]+@[^\s@<>",;:()[\]\\]+\.[a-z0-9-]{2,}$/i.test(email))stop(400,'Please check your email address, so we can write back.');
  if(!body)stop(400,'Please write your message first.');if(body.length>LIMIT.text)stop(400,`Please keep it under ${LIMIT.text} letters.`);
  const ip=req.headers.get('cf-connecting-ip')||'',who=(await hmac(env.ORDER_KEY,'who:'+(ip||'local'))).slice(0,24),since=now()-DAY;
  const [mine,all]=await env.DB.batch([env.DB.prepare('SELECT count(*) n FROM messages WHERE who=? AND created>?').bind(who,since),env.DB.prepare('SELECT count(*) n FROM messages WHERE created>?').bind(since)]);
  if(mine.results[0].n>=LIMIT.perVisitor||all.results[0].n>=LIMIT.perDay)stop(429,'Too many messages were sent just now. Please try again tomorrow.');
  if(!await person(env,get('cf-turnstile-response'),ip))stop(403,"We couldn't check that you're a person. Please reload the page and try again.");
  const p=f.get('photo');let photo=null,type=null;
  if(p&&typeof p!=='string'&&p.size){if(p.size>LIMIT.photo)stop(413,'This photo is too big. Please pick a smaller one.');photo=await p.arrayBuffer();type=kind(new Uint8Array(photo,0,Math.min(12,photo.byteLength)));if(!type)stop(415,"That file isn't a photo we can open. Use a JPEG or PNG.");}
  const o=line(get('order'),20).toUpperCase(),m={id:[...crypto.getRandomValues(new Uint8Array(10))].map(x=>x.toString(16).padStart(2,'0')).join(''),email,subject,body,order_no:/^CB-[A-Z0-9]{8}$/.test(o)?o:'',photo:type};
  if(photo)await env.FILES.put(photoAt(m.id),photo,{httpMetadata:{contentType:type}});
  await env.DB.prepare('INSERT INTO messages (id,created,who,email,subject,body,order_no,photo) VALUES (?,?,?,?,?,?,?,?)').bind(m.id,now(),who,email,subject,body,m.order_no,type).run();
  await deliver(env,m,photo);
  return json({ok:true,demo:!live(env)});
}
/* p = what comes after /api/messages/ */
export async function messages(env,req,p){
  if(!p.length&&req.method==='GET')return json({check:env.TURNSTILE_KEY&&env.TURNSTILE_SITE||null});
  if(!p.length&&req.method==='POST')return send(env,req);
  stop(404,'Not there.');
}
/* the shop's side, after the key was checked: every message, and one photo */
export async function messageList(env,p){
  if(!p.length)return json((await env.DB.prepare('SELECT id,created,email,subject,body,order_no,photo,mailed FROM messages ORDER BY created DESC LIMIT 200').all()).results);
  if(p[1]==='photo'&&/^[0-9a-f]{20}$/.test(p[0]))return file(env,photoAt(p[0]));
  stop(404,'Not there.');
}
export async function messagesDaily(env,t=now()){
  for(const m of (await env.DB.prepare('SELECT * FROM messages WHERE mailed IS NULL ORDER BY created LIMIT 20').all()).results)if(!await deliver(env,m))break;
  await env.DB.prepare("UPDATE messages SET who='' WHERE created<? AND who!=''").bind(t-2*DAY).run();
  const old=(await env.DB.prepare('SELECT id FROM messages WHERE created<? LIMIT 100').bind(t-KEEP*DAY).all()).results;
  for(const {id} of old){await wipe(env,`messages/${id}/`);await env.DB.prepare('DELETE FROM messages WHERE id=?').bind(id).run();}
  return old.length;
}
