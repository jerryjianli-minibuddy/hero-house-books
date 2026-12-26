/* The pretend version of shop/src/teams.js for a site without the shop behind it: the same calls, kept in this browser only, so the shared link can be tried before the shop opens.
   HHTeamDemo(method, path after /api/teams, key, body) -> json, or a Blob for a photo. Throws the same messages. */
(function(){
const MOST={"everybodys-here":30,"tell-you-something":30,"again":30},max=b=>MOST[b]||24,rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,"0")).join("");
const no=m=>{throw new Error(m);},GONE="This link doesn't work any more. Ask the team parent for the new one.",SHUT="The book is closed. Ask the team parent to open it again.";
const db=()=>new Promise((ok,bad)=>{const r=indexedDB.open("hh-team-demo",1);r.onupgradeneeded=()=>r.result.createObjectStore("t",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(new Error("This browser doesn't let the page keep anything. Try it outside a private window."));});
const tx=async(mode,f)=>{const d=await db();return new Promise((ok,bad)=>{const t=d.transaction("t",mode),q=f(t.objectStore("t"));t.oncomplete=()=>{d.close();ok(q.result);};t.onerror=t.onabort=()=>{d.close();bad(t.error);};});};
const put=t=>{t.updated=Date.now();return tx("readwrite",s=>s.put(t));};
const page=p=>({n:p.n,name:p.name,in:!!p.key,words:p.words,look:p.look,photo:p.photo?p.at:0,updated:p.updated}),all=t=>({id:t.id,book:t.book,info:t.info,due:t.due,locked:t.locked,updated:t.updated,max:max(t.book),join:t.join,players:t.players.map(p=>({...page(p),key:p.key}))});
const row=(t,name,listed,key)=>{if(t.players.length>=max(t.book))return null;const p={n:t.players.reduce((m,x)=>Math.max(m,x.n),0)+1,name,listed,key,words:{},look:"",photo:null,at:0,updated:Date.now()};t.players.push(p);return p;};
const same=(a,b)=>a.toLowerCase()===b.toLowerCase();
window.HHTeamDemo=async function(m,path,key,body){const p=path.split("/").filter(Boolean),b=body||{};
  if(!p.length){const t={id:rnd(10),join:rnd(16),owner:rnd(20),book:b.book,info:b.info,due:b.due||"",locked:false,players:[]};(b.names||[]).forEach(x=>row(t,x,true,null));await put(t);return {id:t.id,join:t.join,owner:t.owner};}
  const t=await tx("readonly",s=>s.get(p[0]));if(!t)no("In this demo a link only opens in the browser that made it.");const own=key===t.owner;
  if(p[1]==="players"&&p[2]){const x=t.players.find(q=>q.n===+p[2]);if(!x||!own&&!(x.key&&x.key===key))no(GONE);const ph=p[3]==="photo";
    if(m==="GET")return ph?x.photo:{...page(x),book:t.book,info:t.info,locked:t.locked};
    if(t.locked&&!own&&m!=="DELETE")no(SHUT);x.updated=Date.now();
    if(ph){x.photo=m==="PUT"?body:null;x.at=Date.now();}
    else if(m==="PUT"){if(b.name!==undefined)x.name=b.name.trim()||x.name;if(b.words){x.words=b.words;x.key=x.key||rnd(20);}if(b.look!==undefined)x.look=b.look;}
    else if(x.key&&x.listed)Object.assign(x,{key:null,words:{},look:"",photo:null,at:0});else t.players=t.players.filter(q=>q!==x);
    await put(t);return {ok:true,photo:x.at};}
  if(own){
    if(p[1]==="all")return all(t);
    if(p[1]==="link"){t.join=rnd(16);await put(t);return all(t);}
    if(m==="DELETE"){await tx("readwrite",s=>s.delete(t.id));return {ok:true};}
    if(m==="PUT"){Object.assign(t.info,b.info);if(b.due!==undefined)t.due=b.due;if(b.locked!==undefined)t.locked=b.locked;(b.names||[]).forEach(x=>t.players.some(q=>same(q.name,x))||row(t,x,true,null)||no(`This book holds ${max(t.book)} pages, so ${x} didn't fit.`));await put(t);return all(t);}}
  if(key!==t.join)no(GONE);
  if(m==="GET")return {id:t.id,book:t.book,info:t.info,due:t.due,locked:t.locked,max:max(t.book),players:t.players.map(x=>({n:x.n,name:x.name,in:!!x.key}))};
  if(t.locked)no(SHUT);let x=b.n!==undefined?t.players.find(q=>q.n===b.n):t.players.find(q=>same(q.name,b.name)&&!q.key);
  if(x&&x.key)no("That page is already filled in. To change it, open it on the phone that made it, or ask the team parent.");
  if(!x&&t.players.some(q=>same(q.name,b.name)))no(`${b.name} is already in the book. If there are two, add the first letter of the last name.`);
  x=x||row(t,b.name,false,null)||no("The book is full. Ask the team parent to make room.");Object.assign(x,{key:rnd(20),words:b.words||{},look:b.look||"",name:b.name||x.name,updated:Date.now()});await put(t);return {n:x.n,key:x.key};};
})();
