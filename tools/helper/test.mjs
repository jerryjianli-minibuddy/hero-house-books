/* Checks the book helper's thinking (assets/advisor.js) without a browser: node tools/helper/test.mjs
   1. plain sentences lead to the right first book, 2. 20,000 random visits all end, and end with a book. */
import fs from 'fs';import vm from 'vm';import path from 'path';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..'),w={document:{getElementById:()=>null},localStorage:{},location:{search:''}};w.window=w;vm.createContext(w);
for(const f of ['gifts','advisor'])vm.runInContext(fs.readFileSync(`${root}/assets/${f}.js`,'utf8'),w);
const B=w.HHBrain(w.HHGifts.filter(g=>!g.draft));let bad=0;const fail=t=>{bad++;console.log('FAIL',t);};
for(const [text,id] of [["My son Leo is 4 and scared of the dark","night-shift"],["My daughter Mia is 6 and hates losing","best-loser"],["my son isn't scared of the dark but he hates broccoli, he is 3","nervous-food"],["My niece Zoe has curly red hair. She's 5 and starting school","boring-day"],["our dog Biscuit died","our-pet"],["my grandpa's stories","grandpas-stories"],["My mother passed away","in-loving-memory"],["my wife is pregnant, for the new baby","welcome-baby"],["Emma turns seven next week","the-year-you-were"],["something nice",null]]){
  const a=B.fresh(),ok=B.take(a,B.read(text)),got=ok?B.pick(a)[0].g.id:null;if(got!==id)fail(`"${text}" gives ${got}, not ${id}`);}
let most=0;for(let i=0;i<20000;i++){const a=B.fresh();let n=0,q;while((q=B.next(a))&&n<20){n++;if(q.opts){const o=q.opts(a);if(!o.length)fail('no answers to tap: '+q.id);if(Math.random()>.1||q.id==='who'||q.id==='kind')B.set(a,q.id,o[Math.floor(Math.random()*o.length)][0]);else a.done[q.id]=true;}
    else{if(q.form==='about')a[q.id==='kids'?'kidAge':'age']=Math.floor(Math.random()*15);if(q.form==='sibs')a.count=2+Math.floor(Math.random()*4);a.done[q.id]=true;}}
  most=Math.max(most,n);const r=B.pick(a),k=B.said(a).map(x=>x[1]).join(' / ');if(n>=20)fail('never ends: '+k);if(!r.length)fail('no book: '+k);
  for(const x of r)for(const f in B.given(x.g,a))if(!x.g.fields.some(y=>y.k===f))fail(`${x.g.id} has no field ${f}`);if(bad>20)break;}
console.log(bad?`${bad} problems`:`All good. The longest visit was ${most} questions.`);process.exit(bad?1:0);
