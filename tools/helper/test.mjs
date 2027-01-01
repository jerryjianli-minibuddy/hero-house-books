/* Checks the book helper's thinking (assets/advisor.js) without a browser: node tools/helper/test.mjs
   1. plain sentences lead to the right first book, 2. 20,000 random visits all end, and end with a book. */
import fs from 'fs';import vm from 'vm';import path from 'path';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..'),w={document:{getElementById:()=>null},localStorage:{},location:{search:''}};w.window=w;vm.createContext(w);
for(const f of ['gifts','coupons','advisor'])vm.runInContext(fs.readFileSync(`${root}/assets/${f}.js`,'utf8'),w);
const B=w.HHBrain(w.HHGifts.filter(g=>!g.draft));let bad=0;const fail=t=>{bad++;console.log('FAIL',t);};
for(const [text,who] of [["scared of the dark","child"],["bedtime","child"],["potty training","child"],["he won't sleep","child"],["4","child"],["Leo, 4, not tired","child"],["asdf",null],["hello",null],["gift",null]]){const a=B.fresh(),ok=B.take(a,B.read(text)),got=ok?a.who:null;if(got!==who)fail(`"${text}" is for ${got}, not ${who}`);}
for(const [text,id] of [["My son Leo is 4 and scared of the dark","night-shift"],["My daughter Mia is 6 and hates losing","best-loser"],["my son isn't scared of the dark but he hates broccoli, he is 3","nervous-food"],["My niece Zoe has curly red hair. She's 5 and starting school","boring-day"],/* while the made-for-you books are hidden (HHHidden in gifts.js); before: our-pet, in-loving-memory, welcome-baby */["our dog Biscuit died","step-over"],["My mother passed away","two-mints"],["my wife is pregnant, for the new baby","first-everything"],["Emma turns seven next week","who-took-six"],["Ivy turns eight next week","museum"],["Zoe turns ten next week","ten-years"],["Theo turns four next week","kid-parade"],["something nice",null]]){
  const a=B.fresh(),ok=B.take(a,B.read(text)),got=ok?B.pick(a)[0].g.id:null;if(got!==id)fail(`"${text}" gives ${got}, not ${id}`);}
/* 3. ages from a birth month and year, and the day each coupon would go out */
const D=(y,m,d)=>new Date(y,m-1,d,12),eq=(t,x,y)=>{if(String(x)!==String(y))fail(`${t}: ${x}, not ${y}`);},now=D(2026,12,23);
eq('born Mar 2022',B.ageOf(2022,3,now),4);eq('born Mar 2022, seen in Feb 2027',B.ageOf(2022,3,D(2027,2,1)),4);eq('born Dec 2022',B.ageOf(2022,12,now),4);eq('no month',B.ageOf(2022,0,now),4);
eq('4, March',B.yearOf(4,3,false,now),2022);eq('4, March, asked in January',B.yearOf(4,3,false,D(2027,1,5)),2022);eq('turns 7 in December',B.yearOf(7,12,true,now),2019);eq('turns 7 in January',B.yearOf(7,1,true,now),2020);
const day=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`,cp=(days,birth,n)=>w.HHCoupons.plan({days,birth},n||now).map(x=>`${x.key} ${day(x.on)} ${day(x.send)}`).join('; ');
eq('coupons',cp(['mothers','fathers','grandparent','valentines','lunar','holidays'],''),'lunar 2027-2-6 2027-1-6; valentines 2027-2-14 2027-1-14; mothers 2027-5-9 2027-4-9; fathers 2027-6-20 2027-5-20; grandparent 2027-9-12 2027-8-12; holidays 2027-12-25 2027-11-25');
eq('birthday in March',cp(['birthday'],'2022-03'),'birthday 2027-3-1 2027-2-1');eq('birthday in January',cp(['birthday'],'2022-01'),'birthday 2028-1-1 2027-12-1');
if(w.HHCoupons.ready())fail('the coupon signup is on: check that it really sends, then change this line');
let most=0;for(let i=0;i<20000;i++){const a=B.fresh();let n=0,q;while((q=B.next(a))&&n<20){n++;if(q.opts){const o=q.opts(a);if(!o.length)fail('no answers to tap: '+q.id);if(Math.random()>.1||q.id==='who'||q.id==='kind')B.set(a,q.id,o[Math.floor(Math.random()*o.length)][0]);else a.done[q.id]=true;}
    else{if(q.form==='about')a[q.id==='kids'?'kidAge':'age']=Math.floor(Math.random()*15);if(q.form==='sibs')a.count=2+Math.floor(Math.random()*4);a.done[q.id]=true;}}
  most=Math.max(most,n);const r=B.pick(a),k=B.said(a).map(x=>x[1]).join(' / ');if(n>=20)fail('never ends: '+k);if(!r.length&&!(a.who==='child'&&a.age>12))fail('no book: '+k); /* nothing for a teenager while those books are hidden; the page says so */
  for(const x of r)for(const f in B.given(x.g,a))if(!x.g.fields.some(y=>y.k===f))fail(`${x.g.id} has no field ${f}`);if(bad>20)break;}
console.log(bad?`${bad} problems`:`All good. The longest visit was ${most} questions.`);process.exit(bad?1:0);
