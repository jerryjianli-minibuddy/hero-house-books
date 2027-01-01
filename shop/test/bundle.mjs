// Coach and teacher books together, now and with the family copies counted. node test/bundle.mjs
import {build} from 'esbuild';import fs from 'fs';import path from 'path';import vm from 'vm';
const here=path.join(import.meta.dirname,'..'),cfg=JSON.parse(fs.readFileSync(path.join(here,'config.json'),'utf8'));
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};
const load=async families=>{const b=await build({entryPoints:[path.join(here,'src/price.js')],bundle:true,format:'esm',write:false,loader:{'.json':'json'},plugins:[{name:'f',setup(x){x.onLoad({filter:/config\.json$/},()=>({loader:'json',contents:JSON.stringify({...cfg,bundle:{...cfg.bundle,families}})}));}}]});return (await import('data:text/javascript,'+encodeURIComponent(b.outputFiles[0].text))).price;};
/* the cart's own sums (pages/assets/checkout.js) and the book page's (assets/team.js), run with the same books */
const cart=families=>{const w={document:{getElementById:()=>null,addEventListener(){}},addEventListener(){},location:{search:''},sessionStorage:{getItem:()=>null},localStorage:{},Event:class{}};w.window=w;vm.createContext(w);
  w.HHShop={...cfg,bundle:{...cfg.bundle,families}};const src=f=>fs.readFileSync(path.join(here,f),'utf8');vm.runInContext(src('../assets/gifts.js').replace('families:false','families:'+families),w);vm.runInContext(src('pages/assets/checkout.js'),w);return w;};
const C=(k,fam=0)=>({book:'coach-'+k,copies:1,fam}),K=(c=1)=>({book:'keys-asleep',copies:c,fam:0}),five=['soccer','basketball','football','softball','cheer'].map(k=>C(k)),ten=[...five,...['volleyball','hockey','lacrosse','flag-football','basketball'].map(k=>C(k))];
for(const fam of [false,true]){const price=await load(fam),w=cart(fam),is=(items,want,t,offer)=>{const p=price(items,offer),sum=p.lines.reduce((s,l)=>s+l.unit*l.n,0),c=w.HHOrder.price(items,offer?[offer]:[]);ok(p.subtotal===want&&sum===want,`${fam} ${t}: ${p.subtotal}, not ${want}`);ok(c.total===p.total,`${fam} ${t}: the cart says ${c.total}, the shop ${p.total}`);};
  is([C('soccer')],4799,'one');is(five.slice(0,4),4799+3*4299,'four');is(five,5*4199,'five');is(ten.slice(0,9),9*4199,'nine');is(ten,10*4099,'ten');
  is([...five,K()],5*4199+4299,'five and another book');is([K(6)],4799+5*4299,'six other books get no bundle');is([...five,K()],5*4199+3339,'in a sale',{pct:20,label:'x'});is(five,5*4199-1000,'with $10 off a first order',{off:1000});
  const f=k=>fam?k+1<5?4799+k*4299:(k+1)*(k+1<10?4199:4099):4799+k*(k<5?2999:k<10?2799:2499);for(const k of [1,3,4,8,9,12])is([C('soccer',k)],f(k),k+' family copies');}
console.log(`bundle: ${n-bad} of ${n} checks passed`);process.exit(bad?1:0);
