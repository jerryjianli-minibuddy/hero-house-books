// Small helpers every part of the service shares. worker.js handles orders; another part goes in its own file beside it.
export const DAY=864e5, MB=1048576;
export const now=()=>Date.now();
export const json=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});
export class Stop extends Error{constructor(status,msg){super(msg);this.status=status;}}
export const stop=(s,m)=>{throw new Stop(s,m);};
const enc=new TextEncoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function hmac(key,text){const k=await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',k,enc.encode(text)));}
/* compares without giving away how much matched */
export async function same(a,b){const [x,y]=await Promise.all([a,b].map(s=>crypto.subtle.digest('SHA-256',enc.encode(String(s)))));return crypto.subtle.timingSafeEqual(x,y);}
export const live=env=>env.MODE==='live';
export const bearer=req=>(req.headers.get('authorization')||'').replace(/^Bearer /,'');
export const str=(v,n)=>typeof v==='string'&&v.length<=n;
/* only real pictures get in, whatever the browser calls them */
export const kind=b=>b[0]===0xff&&b[1]===0xd8&&b[2]===0xff?'image/jpeg':b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47?'image/png':String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP'?'image/webp':null;
export async function file(env,key,type){const f=await env.FILES.get(key);if(!f)stop(404,'Not there.');return new Response(f.body,{headers:{'content-type':type||f.httpMetadata?.contentType||'application/octet-stream','cache-control':'private, no-store','x-content-type-options':'nosniff'}});}
/* one photo of an order, which has to be on its list already with the size it was announced with */
export async function takePhoto(env,req,id,k){
  const f=await env.DB.prepare('SELECT size FROM files WHERE order_id=? AND k=?').bind(id,k).first();if(!f)stop(404,"That photo isn't part of this order.");
  if(+req.headers.get('content-length')!==f.size)stop(400,'The photo changed on the way. Please try again.');
  const body=await req.arrayBuffer();if(body.byteLength!==f.size)stop(400,'The photo changed on the way. Please try again.');
  const type=kind(new Uint8Array(body,0,Math.min(12,body.byteLength)));if(!type)stop(415,"That file isn't a photo we can print. Use a JPEG or PNG.");
  await env.FILES.put(`${id}/photos/${k}`,body,{httpMetadata:{contentType:type}});
  await env.DB.prepare('UPDATE files SET done=1,type=? WHERE order_id=? AND k=?').bind(type,id,k).run();
  return json({ok:true});}
export async function wipe(env,prefix){for(;;){const l=await env.FILES.list({prefix});if(!l.objects.length)return;await env.FILES.delete(l.objects.map(x=>x.key));if(!l.truncated)return;}}
