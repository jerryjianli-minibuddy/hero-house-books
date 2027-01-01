// Team and class books that every family fills in through one link.
// Three kinds of key, all sent as "Authorization: Bearer": the join link (one per team), the team parent's own, and one for each family's page.
// A family sees first names and who is in, and can open or change only its own page. The team parent sees everything.
// In the browser: assets/team-link.js. The pretend version for the test site (assets/team-demo.js) answers the same calls.
import {DAY,MB,now,json,stop,hmac,same,bearer,kind,file,wipe} from './lib.js';

/* the books made by a whole group, and the most pages each holds */
const BOOKS={'thank-you-coach':24,'coach-basketball':24,'coach-soccer':24,'coach-softball':24,'coach-flag-football':24,'coach-football':24,'coach-cheer':24,'coach-volleyball':24,'coach-hockey':24,'coach-lacrosse':24,'coach-rules':24,'coach-at-home':24,'how-we-got-coach':24,'everybodys-here':30,'tell-you-something':30,'again':30};
const LIMIT={json:20000,photo:8*MB,perVisitor:6,perDay:200,held:3000*MB};
const INFO=['Coach','Team','Sport','Lesson','Color','Season'];
export const KEEP=60;

const joinKey=(env,t)=>hmac(env.ORDER_KEY,`join:${t.id}:${t.v}`).then(h=>h.slice(0,32));
const ownerKey=(env,id)=>hmac(env.ORDER_KEY,'team:'+id).then(h=>h.slice(0,40));
const pageKey=(env,p)=>p.salt?hmac(env.ORDER_KEY,`page:${p.team_id}:${p.salt}`).then(h=>h.slice(0,40)):null;
const rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,'0')).join('');
const photoAt=p=>`teams/${p.team_id}/${p.salt}`;
const getTeam=async(env,id)=>/^[0-9a-f]{20}$/.test(id)?await env.DB.prepare('SELECT * FROM teams WHERE id=?').bind(id).first():null;
const getPlayer=async(env,id,n)=>/^\d{1,3}$/.test(n)?await env.DB.prepare('SELECT * FROM players WHERE team_id=? AND n=?').bind(id,+n).first():null;
const touch=(env,id)=>env.DB.prepare('UPDATE teams SET updated=? WHERE id=?').bind(now(),id);

async function read(req){if(+req.headers.get('content-length')>LIMIT.json)stop(413,'That is too long.');const s=await req.text();if(s.length>LIMIT.json)stop(413,'That is too long.');let b;try{b=JSON.parse(s);}catch{}if(!b||typeof b!=='object'||Array.isArray(b))stop(400,"We couldn't read that.");return b;}
const tidy=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n):'';
const firstName=v=>tidy(v,24)||stop(400,'Please type a first name.');
const words=o=>{const w={};if(o&&typeof o==='object'){for(const k of 'tyq'){const v=tidy(o[k],200);if(v)w[k]=v;}const j=tidy(o.j,9).replace(/\D/g,'').slice(0,2);if(j)w.j=j;/* the skin color of the cartoon player */if(/^[1-6]$/.test(o.s))w.s=String(o.s);}return JSON.stringify(w);};
const look=v=>/^[gb][1-6][a-e]$/.test(v)?v:'';
const due=v=>/^\d{4}-\d\d-\d\d$/.test(v)?v:'';
const info=(b,old={})=>{const o={};for(const k of INFO){const v=b[k]===undefined?old[k]||'':tidy(b[k],40);if(v)o[k]=v;}if(!o.Coach||!o.Team)stop(400,'Please fill in the names first.');return o;};

const page=p=>({n:p.n,name:p.name,in:!!p.salt,words:JSON.parse(p.words),look:p.look,photo:p.photo,updated:p.updated});
async function everything(env,t){const ps=(await env.DB.prepare('SELECT * FROM players WHERE team_id=? ORDER BY n').bind(t.id).all()).results;
  return {id:t.id,book:t.book,info:JSON.parse(t.info),due:t.due,locked:!!t.locked,updated:t.updated,max:BOOKS[t.book],join:await joinKey(env,t),players:await Promise.all(ps.map(async p=>({...page(p),key:await pageKey(env,p)})))};}

async function create(env,req){
  if(!env.ORDER_KEY)stop(503,"We can't make links right now.");
  const b=await read(req);if(!Object.hasOwn(BOOKS,b.book))stop(400,"This book can't be shared.");
  const i=info(b.info||{}),names=Array.isArray(b.names)?b.names.map(x=>tidy(x,24)).filter(Boolean).slice(0,BOOKS[b.book]):[];
  const who=(await hmac(env.ORDER_KEY,'who:'+(req.headers.get('cf-connecting-ip')||'local'))).slice(0,24),since=now()-DAY;
  const [mine,all]=await env.DB.batch([env.DB.prepare('SELECT count(*) n FROM teams WHERE who=? AND created>?').bind(who,since),env.DB.prepare('SELECT count(*) n FROM teams WHERE created>?').bind(since)]);
  if(mine.results[0].n>=LIMIT.perVisitor||all.results[0].n>=LIMIT.perDay)stop(429,'Too many links were made just now. Please try again tomorrow.');
  const t={id:rnd(10),v:1},at=now();
  await env.DB.batch([env.DB.prepare('INSERT INTO teams (id,created,updated,who,book,info,due) VALUES (?,?,?,?,?,?,?)').bind(t.id,at,at,who,b.book,JSON.stringify(i),due(b.due)),
    ...names.map((x,k)=>env.DB.prepare('INSERT INTO players (team_id,n,name,listed,updated) VALUES (?,?,?,1,?)').bind(t.id,k+1,x,at))]);
  return json({id:t.id,join:await joinKey(env,t),owner:await ownerKey(env,t.id)});
}
/* a new row only while there is room, in one step, so thirty families at once can't overfill a book */
async function addRow(env,t,name,listed,salt){
  return env.DB.prepare('INSERT INTO players (team_id,n,name,listed,salt,updated) SELECT ?1,coalesce(max(n),0)+1,?2,?3,?4,?5 FROM players WHERE team_id=?1 HAVING count(*)<?6 RETURNING *').bind(t.id,name,listed,salt,now(),BOOKS[t.book]).first();
}
async function join(env,req,t){
  if(t.locked)stop(409,'The book is closed. Ask the team parent to open it again.');
  const b=await read(req);if(b.adult!==true)stop(400,'Please tick the box first.');
  const salt=rnd(12);let p;
  if(b.n!==undefined){if(!Number.isInteger(b.n))stop(400,"We couldn't read that.");
    p=await env.DB.prepare('UPDATE players SET salt=?,updated=? WHERE team_id=? AND n=? AND salt IS NULL RETURNING *').bind(salt,now(),t.id,b.n).first();
    if(!p)stop(409,'That page is already filled in. To change it, open it on the phone that made it, or ask the team parent.');}
  else{const name=firstName(b.name),is=await env.DB.prepare('SELECT n,salt FROM players WHERE team_id=? AND lower(name)=lower(?)').bind(t.id,name).all(),free=is.results.find(x=>!x.salt);
    if(free)p=await env.DB.prepare('UPDATE players SET salt=?,updated=? WHERE team_id=? AND n=? AND salt IS NULL RETURNING *').bind(salt,now(),t.id,free.n).first();
    else if(is.results.length)stop(409,`${name} is already in the book. If there are two, add the first letter of the last name.`);
    else p=await addRow(env,t,name,0,salt);
    if(!p)stop(409,"The book is full. Ask the team parent to make room.");}
  await env.DB.batch([env.DB.prepare('UPDATE players SET name=?,words=?,look=? WHERE team_id=? AND n=?').bind(b.name===undefined?p.name:firstName(b.name),words(b.words),look(b.look),t.id,p.n),touch(env,t.id)]);
  return json({n:p.n,key:await pageKey(env,p)});
}
async function change(env,req,t,p,own){
  const b=await read(req),salt=p.salt||rnd(12);
  await env.DB.batch([env.DB.prepare('UPDATE players SET name=?,words=?,look=?,salt=?,updated=? WHERE team_id=? AND n=?').bind(b.name===undefined?p.name:firstName(b.name),b.words===undefined?p.words:words(b.words),b.look===undefined?p.look:look(b.look),own&&b.words===undefined&&!p.salt?null:salt,now(),t.id,p.n),touch(env,t.id)]);
  return json({ok:true});
}
async function addPhoto(env,req,t,p){
  if(!p.salt)stop(409,'Save the page first.');
  const len=+req.headers.get('content-length');if(!(len>0))stop(400,'The photo changed on the way. Please try again.');if(len>LIMIT.photo)stop(413,'This photo is too big.');
  const held=await env.DB.prepare('SELECT coalesce(sum(size),0) n FROM players').first();if(held.n+len>LIMIT.held)stop(429,"We can't take more photos right now. Please try again later.");
  const body=await req.arrayBuffer();if(body.byteLength!==len)stop(400,'The photo changed on the way. Please try again.');
  const type=kind(new Uint8Array(body,0,Math.min(12,len)));if(!type)stop(415,"That file isn't a photo we can print. Use a JPEG or PNG.");
  await env.FILES.put(photoAt(p),body,{httpMetadata:{contentType:type}});const at=now();
  const r=await env.DB.prepare('UPDATE players SET photo=?,size=?,type=?,updated=? WHERE team_id=? AND n=? AND salt=?').bind(at,len,type,at,t.id,p.n,p.salt).run();
  /* taken out while the photo was on its way */
  if(!r.meta.changes){await env.FILES.delete(photoAt(p));stop(404,"That page isn't there any more.");}
  await touch(env,t.id).run();return json({photo:at});
}
async function dropPhoto(env,t,p){if(p.salt)await env.FILES.delete(photoAt(p));await env.DB.batch([env.DB.prepare('UPDATE players SET photo=0,size=0,type=NULL,updated=? WHERE team_id=? AND n=?').bind(now(),t.id,p.n),touch(env,t.id)]);return json({ok:true});}
/* a filled-in page is emptied, and its key stops working. The name stays if the team parent had it on the list */
async function takeOut(env,t,p){
  if(p.salt)await env.FILES.delete(photoAt(p));
  await env.DB.batch([p.salt&&p.listed?env.DB.prepare("UPDATE players SET salt=NULL,words='{}',look='',photo=0,size=0,type=NULL,updated=? WHERE team_id=? AND n=?").bind(now(),t.id,p.n):env.DB.prepare('DELETE FROM players WHERE team_id=? AND n=?').bind(t.id,p.n),touch(env,t.id)]);
  return json({ok:true});
}
async function dropTeam(env,id){await wipe(env,`teams/${id}/`);await env.DB.batch([env.DB.prepare('DELETE FROM players WHERE team_id=?').bind(id),env.DB.prepare('DELETE FROM teams WHERE id=?').bind(id)]);}

/* p = what comes after /api/teams/ */
export async function teams(env,req,p){
  const m=req.method;if(!p.length&&m==='POST')return create(env,req);
  const t=await getTeam(env,p[0]||''),k=bearer(req),gone=()=>stop(404,"This link doesn't work any more. Ask the team parent for the new one.");if(!t)gone();
  const own=await same(k,await ownerKey(env,t.id));
  if(p[1]==='players'&&p.length>=3){
    const x=await getPlayer(env,t.id,p[2]),key=x&&await pageKey(env,x);if(!x||!own&&!(key&&await same(k,key)))gone();
    const photo=p[3]==='photo'&&p.length===4;if(p.length>3&&!photo)stop(404,'Not there.');
    if(m==='GET'){if(!photo)return json({...page(x),book:t.book,info:JSON.parse(t.info),locked:!!t.locked});if(!x.photo)stop(404,'No photo.');return file(env,photoAt(x),x.type);}
    if(t.locked&&!own&&m!=='DELETE')stop(409,'The book is closed. Ask the team parent to open it again.');
    if(m==='PUT')return photo?addPhoto(env,req,t,x):change(env,req,t,x,own);
    if(m==='DELETE')return photo?dropPhoto(env,t,x):takeOut(env,t,x);
    stop(404,'Not there.');
  }
  if(own){
    if(p.length===2&&p[1]==='all'&&m==='GET')return json(await everything(env,t));
    if(p.length===1&&m==='PUT'){const b=await read(req),i=info(b.info||{},JSON.parse(t.info));
      await env.DB.prepare('UPDATE teams SET info=?,due=?,locked=?,updated=? WHERE id=?').bind(JSON.stringify(i),b.due===undefined?t.due:due(b.due),b.locked===undefined?t.locked:b.locked===true?1:0,now(),t.id).run();
      if(Array.isArray(b.names)){const have=new Set((await env.DB.prepare('SELECT name FROM players WHERE team_id=?').bind(t.id).all()).results.map(x=>x.name.toLowerCase()));
        for(const x of b.names.map(x=>tidy(x,24)).filter(Boolean).slice(0,BOOKS[t.book])){if(have.has(x.toLowerCase()))continue;have.add(x.toLowerCase());if(!await addRow(env,t,x,1,null))stop(409,`This book holds ${BOOKS[t.book]} pages, so ${x} didn't fit.`);}}
      return json(await everything(env,await getTeam(env,t.id)));}
    if(p.length===2&&p[1]==='link'&&m==='POST'){await env.DB.prepare('UPDATE teams SET v=v+1,updated=? WHERE id=?').bind(now(),t.id).run();return json(await everything(env,await getTeam(env,t.id)));}
    if(p.length===1&&m==='DELETE'){await dropTeam(env,t.id);return json({ok:true});}
  }
  if(!await same(k,await joinKey(env,t)))gone();
  if(p.length===1&&m==='GET'){const l=(await env.DB.prepare('SELECT n,name,salt FROM players WHERE team_id=? ORDER BY n').bind(t.id).all()).results;
    return json({id:t.id,book:t.book,info:JSON.parse(t.info),due:t.due,locked:!!t.locked,max:BOOKS[t.book],players:l.map(x=>({n:x.n,name:x.name,in:!!x.salt}))});}
  if(p.length===2&&p[1]==='players'&&m==='POST')return join(env,req,t);
  stop(404,'Not there.');
}
export async function teamsDaily(env,t=now()){
  await env.DB.prepare("UPDATE teams SET who='' WHERE created<? AND who!=''").bind(t-2*DAY).run();
  const old=(await env.DB.prepare('SELECT id FROM teams WHERE updated<? LIMIT 40').bind(t-KEEP*DAY).all()).results;for(const {id} of old)await dropTeam(env,id);
  return old.length;
}
