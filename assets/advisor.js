/* The book helper on choose.html (Jian, Dec 23): asks a few questions that change with the answers, takes a photo of the child, and shows the books that fit.
   Everything runs in the browser. Nothing a parent types or adds is sent anywhere, and there is no AI service behind it: it is a list of questions, a reader for plain sentences, and points for each book.
   HHBrain is the thinking and touches no page, so it can be tested in Node. The page itself is at the bottom.
   A new book works without any change here: its fit (who, occasion, ages) in gifts.js is enough. Add it to an option's b list, TONE or ONLY to have it come up for a reason. */
(function(){
/* ---------- what each book is like ---------- */
const list=s=>s.split(" ");
const TONE={
  funny:list("not-a-rex clover-happy has-a-dragon own-room what-cat half-of one-of-each has-feet kid-parade coming-this-way do-it knock-knock but-why who-took-six museum crowd ten-years stay-there except our-bed stork first-everything bear-smaller found-a-hand same-age goat-reason big-bedtime not-a-hat nervous-food best-loser loudest-no illustrator voted-to-keep oldest-quits all-did-it cant-find-shoe used-to-be-quiet never-bremen three-houses put-him-back in-the-hair terribly uh-oh sit-down fairest still-up mitten-fits needs-something doctor-now eight-oh-one heard-half boring-day our-words call-back you-asleep nothing-to-see clang a-pear socks shh family-epic in-my-words coach-rules you-were-right applause starts-with-u thank-you-coach each-other keys-asleep one-question wave disappear very-old just-a-minute"),
  warm:list("not-a-rex clover-happy has-a-dragon own-room what-cat half-of one-of-each found-a-hand coming-this-way do-it knock-knock but-why who-took-six museum crowd ten-years has-feet stay-there except stork first-everything bear-smaller goat-reason old-house very-old call-back step-over two-mints applause starts-with-u just-a-minute voted-to-keep slowpoke cant-find-shoe tell-you-something everybodys-here grandpas-stories two-sides our-bed youre-welcome kid-parade far-youve-come our-pet socks goodnight-goes welcome-baby thank-you-coach again in-my-words used-to-be-quiet"),
  calm:list("goodnight goodnight-goes goes-first other-sock keys-asleep big-bedtime first-big-bedtime night-shift old-house disappear wave")};
/* books that only make sense for one situation: never shown unless an answer asked for them */
const ONLY=list("own-room half-of one-of-each in-loving-memory welcome-baby big-sibling far-youve-come from-all-of-us our-pet socks shh clang nothing-to-see call-back step-over applause two-mints");
/* books about several brothers and sisters */
const SIBS={"all-did-it":[2,5],slowpoke:[2,5],"cant-find-shoe":[2,5],"each-other":[2,5],"voted-to-keep":[2,5],"used-to-be-quiet":[2,5],"oldest-quits":[2,5],"very-old":[2,5],"never-bremen":[4,4],"three-houses":[3,3]};
const TO={child:["child"],sibs:["child"],baby:["child","family"],mom:["mom"],dad:["dad"],parents:["parents"],grandma:["grandma"],grandpa:["grandpa"],partner:["partner"],teacher:["teacher"],arts:["teacher"],coach:["teacher"],coworker:["coworker"],friend:["friend"],family:["family"],pet:null,memory:null};
const kidlike=a=>a.who==="child"||a.who==="sibs"||a.who==="baby",grown=a=>["mom","dad","parents","grandma","grandpa"].includes(a.who);
/* books about one worry: for a child who doesn't have it, a plain good story comes first */
const WORRY=list("boring-day loudest-no night-shift nervous-food one-second-ouch best-loser not-a-hat");
const NUM=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen"];

/* ---------- options: [key, label, what it says in a reason, {book: points}] ---------- */
const WHO=[["child","A child"],["sibs","Siblings"],["baby","A new baby"],["parent","Mom or Dad"],["grand","A grandparent"],["partner","My partner"],["teach","A teacher or coach"],["work","A coworker or friend"],["family","The whole family"],["pet","A pet"],["memory","Someone we lost"]];
const KIND={parent:[["mom","Mom"],["dad","Dad"],["parents","Both of them, as a couple"]],grand:[["grandma","Grandma"],["grandpa","Grandpa"]],teach:[["teacher","A classroom teacher"],["arts","A dance, music or theater teacher"],["coach","A coach"]],work:[["coworker","A coworker or boss"],["friend","A friend"]]};
const NEED=[
  ["bed","Bedtime","It's a bedtime book",{goodnight:6,"other-sock":6,"goes-first":6,"goodnight-goes":6,"goat-reason":7,"big-bedtime":5,"first-big-bedtime":5,wave:6,disappear:6,"eight-oh-one":6,"keys-asleep":6,"heard-half":6,"one-question":6,"just-a-minute":6,"old-house":4,"night-shift":4}],
  ["hard","Something they're stuck on","",{"boring-day":3,"loudest-no":3,"night-shift":3,"nervous-food":3,"one-second-ouch":3,"best-loser":3,"not-a-hat":3,illustrator:3}],
  ["birthday","A birthday","It works as a birthday present",{"found-a-hand":9,"bear-smaller":8,"youre-welcome":14,"kid-parade":14,"coming-this-way":14,"do-it":14,"knock-knock":14,"but-why":14,"who-took-six":14,"museum":14,"crowd":14,"ten-years":14,"goat-reason":3,"best-loser":2,goodnight:2,"family-epic":2}],
  ["newsib","A new baby is on the way","It's for a child who is about to be a big brother or sister",{"big-sibling":12,clang:6}],
  ["laugh","Just to laugh together","It's a funny one",{illustrator:6,"put-him-back":5,"in-the-hair":5,terribly:4,"uh-oh":4,"sit-down":4,fairest:4,"still-up":4,"mitten-fits":4,"needs-something":5,"doctor-now":4,"nervous-food":3,"a-pear":5,"goat-reason":5,"not-a-hat":2,"best-loser":3,"family-epic":5,"keys-asleep":4,disappear:4,"eight-oh-one":4,"boring-day":2,wave:4,"what-cat":5,"has-a-dragon":5}],
  ["cook","They love to cook","It gives them the kitchen for a night",{"needs-something":14}],
  ["job","They want to be a doctor","It gives them the job right away",{"doctor-now":14}],
  ["school","The end of a school year","It fits the end of a school year",{"far-youve-come":10,"fridge-gallery":9,applause:8}],
  ["art","A pile of their drawings","It's made from their drawings",{"fridge-gallery":14,illustrator:7,"in-my-words":2}],
  ["dog","Their dog","It's about a child who knows the puppy's name while everybody shouts the wrong one",{"not-a-rex":14}],
  ["cat","Their cat","It's about a child and a cat who hides",{"what-cat":14}],
  ["pig","Their guinea pig","It's about a child and a guinea pig who hears everything",{peanut:14}],
  ["rabbit","Their rabbit","It's about a child who tries everything to find out if the rabbit is happy",{"clover-happy":14}],
  ["lizard","Their bearded dragon","It's about a child and a bearded dragon who gets bigger every time somebody tells it",{"has-a-dragon":14}],
  ["trip","A family trip","It's about a family trip",{"family-epic":14,"starts-with-u":11}],
  ["grandhouse","Nights at the grandparents' house","It's about sleeping over at their house",{"old-house":14,"a-pear":7}],
  ["just","No reason. I just want a good one","",{"goat-reason":5,goodnight:3,"keys-asleep":4,disappear:3,"other-sock":3,"one-question":3,illustrator:3,"eight-oh-one":3,"what-cat":3,peanut:3,"has-a-dragon":3,"clover-happy":3,"not-a-rex":3}]];
const BED=[
  ["never","They say they aren't tired",{goodnight:8,"goes-first":6,"big-bedtime":3,"first-big-bedtime":3}],
  ["question","One more question, every night",{"one-question":10}],
  ["stay","They want me to lie down with them",{"just-a-minute":10}],
  ["missing","They think they're missing something",{"eight-oh-one":10,"heard-half":9,"goes-first":7}],
  ["dark","They're scared of the dark",{"night-shift":12,"goes-first":2}],
  ["everyone","Everybody and everything needs a goodnight",{"goodnight-goes":9,"keys-asleep":9}],
  ["more","One more story. Then one more",{"big-bedtime":10,"first-big-bedtime":10}],
  ["baby","They're little. It's the cuddle that counts",{"other-sock":8,wave:8,disappear:7,"keys-asleep":4}],
  ["fine","Bedtime goes fine. We just love a story",{"goat-reason":7,goodnight:3,"other-sock":3,disappear:4,"keys-asleep":4,"heard-half":3,"goodnight-goes":3}]];
const HARD=[
  ["bye","Saying goodbye at school",{"boring-day":14}],["no","Big feelings and a loud no",{"loudest-no":14}],["dark","The dark",{"night-shift":14,"goes-first":3}],["monster","Monsters",{illustrator:13,"night-shift":8}],
  ["potty","The potty",{"not-a-hat":14}],["lose","Losing a game",{"best-loser":14}],["shot","A shot at the doctor's",{"one-second-ouch":14,"doctor-now":6}],["food","New food",{"nervous-food":14}],["sleep","Going to sleep",{goodnight:8,"goes-first":7,"one-question":7,"just-a-minute":7,"eight-oh-one":7,"keys-asleep":6,disappear:5,"night-shift":5}],
  ["fight","Fighting with a brother or sister",{"very-old":13,"oldest-quits":9,"each-other":8,"best-loser":3}]];
const TONES=[["funny","Make us laugh"],["warm","Make me tear up a little"],["calm","Slow and quiet"]];
const OCC=[["birthday","A birthday"],["mothers","Mother's Day"],["fathers","Father's Day"],["grandparent","Grandparents Day"],["anniversary","An anniversary"],["valentines","Valentine's Day"],["holidays","The holidays"],["lunar","Lunar New Year"],["schoolyear","The end of the school year"],["retirement","A retirement or farewell"],["graduation","A graduation"],["just","Just because"]];
const occFor=a=>{const w=a.who,k=grown(a)?["birthday",w==="mom"||w==="grandma"?"mothers":"fathers",...(w.startsWith("grand")?["grandparent"]:[]),"holidays","lunar",...(w==="parents"?["anniversary"]:[]),"just"]:w==="partner"?["anniversary","valentines","birthday","holidays","just"]:w==="teacher"?["schoolyear","retirement","just"]:w==="coworker"?["retirement","birthday","just"]:["birthday","holidays","just"];return OCC.filter(o=>k.includes(o[0]));};
const FROM=[["kids","The kids"],["grownkid","Me. I'm their grown-up child"],["me","Me"],["group","A group of us"]];
const WANT={
  parent:[["news","The news that a baby is coming","It tells them that a baby is coming",{"nothing-to-see":14}],["words","What the kids say about them","It's in the kids' own words",{"in-my-words":12,"each-other":4}],["laugh","Something that makes them laugh","It's a funny one",{"voted-to-keep":9,"call-back":8,"our-words":7,"keys-asleep":3,"eight-oh-one":3}],["stories","Their own stories, written down","It saves their own stories",{"grandpas-stories":12}],["couple","The two of them together","It's about the two of them",{"two-sides":12,"our-words":6}],["read","A story to read with the kids","It's a story to read together",{"just-a-minute":8,"one-question":8,"keys-asleep":7,"a-pear":9,"old-house":9,"used-to-be-quiet":6}],["dog","The dog is their favorite child","It's about the dog",{socks:12,"our-pet":9}]],
  partner:[["both","Both sides of our story","You each answer the same questions",{"two-sides":12}],["laugh","Something funny about us","It's a funny one",{"you-were-right":12,"our-bed":12,"you-asleep":11,"two-sides":3}],["dog","The dog, mostly","It's about the dog",{socks:12,"our-pet":9}]],
  family:[["talk","How we talk to each other","It's about the words only your family uses",{"our-words":12}],["trip","The trips we take","It's about a family trip",{"family-epic":12,"starts-with-u":10}],["baby","The new baby","It's for the first year with a baby",{"welcome-baby":12,"found-a-hand":11,stork:11,"bear-smaller":10,clang:8}],["dog","The dog or cat","It's about your pet",{"our-pet":12,"what-cat":9,socks:4}],["loud","How loud it got","It's about a loud house",{"used-to-be-quiet":12,"our-words":4}]]};
const wantSet=a=>grown(a)?"parent":a.who==="partner"?"partner":a.who==="family"?"family":null;
const LOOK={skin:["Light","Tan","Brown","Deep brown"],hair:["Black","Dark brown","Blond","Red"],cut:["Short","Long","Curly","Two puffs"],color:["Red","Orange","Yellow","Green","Blue","Purple","Pink"]};
const SW={Light:"#f3d3b8",Tan:"#dcaa7c",Brown:"#a56b43","Deep brown":"#5f3a26",Black:"#25211f","Dark brown":"#553a2a",Blond:"#e2bd6b",RedHair:"#b9552b",Red:"#c8403a",Orange:"#e9803e",Yellow:"#efbd42",Green:"#5f9a62",Blue:"#5f9bd0",Purple:"#8d73b8",Pink:"#ec92a8"};

/* ---------- the questions, in order. when: ask it only if the earlier answers call for it ---------- */
const nm=a=>a.name||(a.who==="baby"?"the baby":a.who==="child"?"your child":"them"),inAge=(g,n)=>{const A=g&&(g.fit.near||g.fit.ages);return !A||n>=A[0]&&n<=A[1];};
const MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
/* birth year and month to an age. In the birth month itself the birthday counts as here; with no month, the birthday counts as past. */
const ageOf=(y,m,now=new Date())=>Math.min(17,Math.max(0,now.getFullYear()-y-(m&&now.getMonth()+1<m?1:0)));
/* the other way: they said the age, then tap the month. "Turns 7 next week" is an age still to come. */
const yearOf=(age,m,soon,now=new Date())=>{const M=now.getMonth()+1;return now.getFullYear()-age+(soon?(m<M?1:0):(m>M?-1:0));};
const monthsTo=(m,now=new Date())=>(m-1-now.getMonth()+12)%12;
function brain(G){
  const by=id=>G.find(g=>g.id===id);
  /* an option is offered only while it leads to a book that exists and suits the age */
  const live=(a,opts,i)=>opts.filter(o=>{const b=o[i];return Object.keys(b).some(id=>{const g=by(id);return g&&b[id]>=(o[0]==="hard"?3:i===3?5:7)&&(a.who!=="child"||a.age===undefined||inAge(g,a.age));})||o[0]==="just"||o[0]==="fine";});
  /* somebody we have no book for right now isn't offered */
  const can=w=>G.some(g=>{const x=score(g,{who:w,done:{}});return x&&x.s>0;}),kinds=k=>KIND[k].filter(o=>can(o[0]));
  const Q=[
    {id:"who",ask:()=>"Who is the book for?",opts:()=>WHO.filter(o=>KIND[o[0]]?kinds(o[0]).length:can(o[0])).map(o=>KIND[o[0]]&&kinds(o[0]).length===1?[o[0],kinds(o[0])[0][1]]:o),cur:a=>a.kind0},
    {id:"kind",when:a=>!!KIND[a.kind0]&&kinds(a.kind0).length>1,ask:a=>a.kind0==="teach"?"What do they teach?":"Which one?",opts:a=>kinds(a.kind0)},
    {id:"about",when:a=>a.who==="child",form:"about",ask:a=>a.name&&a.age!==undefined&&!a.bY?`When was ${a.name} born?`:"What's their name, and when were they born?",note:()=>"The year finds books for their age. The month tells me if a birthday is close."},
    {id:"sibs",when:a=>a.who==="sibs",form:"sibs",ask:()=>"How many of them, and what are their names?",note:()=>"Oldest first, as the oldest will tell you. Everybody's name goes in the book."},
    {id:"baby",when:a=>a.who==="baby",form:"name",ask:()=>"Does the baby have a name yet?",note:()=>"Skip it if nobody has agreed on one.",label:"Baby's name"},
    {id:"pet",when:a=>a.who==="pet",form:"pet",ask:()=>"Tell me about the pet."},
    {id:"lost",when:a=>a.who==="memory",form:"lost",ask:()=>"Who would you like to remember?",note:()=>"Take your time. Skip anything you like."},
    {id:"their",when:a=>grown(a)||["partner","teacher","arts","coach","coworker","friend","family"].includes(a.who),form:"their",ask:a=>grown(a)?`What do the ${a.who.startsWith("grand")?"grandkids":"kids"} call ${a.who==="parents"?"them":a.who==="mom"||a.who==="grandma"?"her":"him"}?`:a.who==="partner"?"What are your names?":a.who==="family"?"What's your family name?":"What's their name?",note:()=>"Only so you can see it in the books. Skip it if you like."},
    {id:"sport",when:a=>a.who==="coach",ask:()=>"What does the team play?",opts:()=>[...G.filter(g=>g.set==="coach").map(g=>[g.id,g.name.replace(/^Thank You, | Coach$/g,"")]),["other","Something else"]]},
    {id:"photo",when:a=>a.who!=="memory"&&!["teacher","arts","coach","coworker"].includes(a.who),form:"photo",ask:a=>a.who==="child"?`Would you like to see ${a.name||"your child"} in the books?`:a.who==="pet"?`Do you have a photo of ${a.pet||"your pet"}?`:"Do you have a photo to put in the book?",
      note:a=>a.who==="child"?"Add a photo and I'll put it at the front of every book that has room for one.":a.who==="partner"?"One of the two of you is perfect.":grown(a)?"One of them with the kids is perfect.":"I'll put it at the front of every book that has room for one."},
    {id:"look",when:a=>a.who==="child"||a.who==="sibs",form:"look",ask:a=>a.who==="sibs"?"What do they look like?":`What does ${nm(a)} look like?`,note:a=>a.who==="sibs"?"I'll match the pictures where the book can.":"Four quick taps. I'll match the child in the pictures where the book can."},
    {id:"need",when:a=>a.who==="child",ask:()=>"What's the book for?",opts:a=>live(a,NEED,3)},
    {id:"bed",when:a=>a.need==="bed",ask:a=>`What happens at bedtime with ${nm(a)}?`,opts:a=>live(a,BED,2)},
    {id:"hard",when:a=>a.need==="hard",ask:a=>`What is ${nm(a)} stuck on right now?`,opts:a=>live(a,HARD,2)},
    {id:"from",when:grown,ask:()=>"Who is it from?",opts:a=>FROM.filter(f=>f[0]!=="me"&&(f[0]!=="group"))},
    {id:"kids",when:a=>grown(a)&&a.from==="kids",form:"about",ask:()=>"What's the child's name, and when were they born?",note:()=>"If there are more of them, start with whoever talks the most."},
    {id:"want",when:a=>!!wantSet(a),ask:a=>a.who==="partner"?"What sounds like the two of you?":a.who==="family"?"What should it be about?":"What would they love most?",opts:a=>WANT[wantSet(a)].filter(o=>Object.keys(o[3]).some(by)).filter(o=>o[0]!=="words"||a.from!=="grownkid").filter(o=>o[0]!=="couple"||a.who==="parents").filter(o=>o[0]!=="party"||!a.occ||a.occ==="birthday")},
    {id:"occ",when:a=>!kidlike(a)&&a.who!=="pet"&&a.who!=="memory"&&a.who!=="family"&&a.who!=="arts"&&a.who!=="coach"&&a.want!=="party",ask:()=>"What's the occasion?",opts:occFor},
    {id:"tone",when:a=>a.who==="sibs"||a.who==="teacher"||(a.who==="child"&&(a.need==="just"||a.need==="birthday"||a.bed==="fine")),ask:()=>"How should it feel when you close it?",opts:a=>TONES.filter(t=>t[0]!=="calm"||a.who==="child")}];
  const asked=a=>Q.filter(q=>!q.when||q.when(a)),next=a=>asked(a).find(q=>!a.done[q.id]);
  /* an answer that no longer belongs (the age changed, say) is forgotten */
  function clean(a){for(const q of Q){if(a.done[q.id]&&q.when&&!q.when(a)){delete a.done[q.id];if(q.opts)delete a[q.id];}else if(q.opts&&q.id!=="who"&&q.id!=="kind"&&a[q.id]!==undefined&&!q.opts(a).some(o=>o[0]===a[q.id])){delete a[q.id];delete a.done[q.id];}}return a;}
  function set(a,id,v){
    if(id==="who"){const f=a.photo;Object.keys(a).forEach(k=>{if(k!=="done")delete a[k];});a.done={};if(f)a.photo=f;a.kind0=v;if(!KIND[v])a.who=v;else if(kinds(v).length===1)a.who=kinds(v)[0][0];}
    else if(id==="kind"){a.who=v;["from","want","occ","tone","kids"].forEach(k=>{delete a[k];delete a.done[k];});a.kind=v;}
    else a[id]=v;
    a.done[id]=true;onDay(a,id);return clean(a);}
  /* the holidays, when a link named them: the day stays while they go through their list, one person after another */
  let day="";
  function onDay(a,id){if(day&&(id==="who"||id==="kind")&&a.who&&a.who!=="memory"&&a.occ===undefined&&occFor(a).some(o=>o[0]===day)){a.occ=day;const q=Q.find(x=>x.id==="occ");if(q.when(a))a.done.occ=true;}}
  const picked=a=>[["need",NEED,3],["bed",BED,2],["hard",HARD,2],["want",WANT[wantSet(a)]||[],3]].map(([k,l,i])=>{const o=l.find(x=>x[0]===a[k]);return o&&o[0]!=="hard"&&{k,o,b:o[i],say:i===3?o[2]:o[1]};}).filter(Boolean);
  function score(g,a){
    let s=0;const why=[],warn=[],P=picked(a),hit=P.filter(p=>p.b[g.id]),n=a.who==="sibs"?a.count||3:0,sb=SIBS[g.id];
    const only=a.who==="pet"?{"our-pet":12,"what-cat":a.kindOf==="Cat"&&!a.gone?14:0,socks:a.kindOf==="Cat"||a.gone?0:9,"step-over":!a.gone?0:a.kindOf==="Cat"?14:11}:a.who==="memory"?{"in-loving-memory":12,"two-mints":a.from==="kids"&&by("in-loving-memory")?0:9}:null;
    if(only){if(!only[g.id])return null;s+=only[g.id];}
    else if(a.who&&!g.fit.to.some(t=>TO[a.who].includes(t)))return null;
    if(a.who&&!only)s+=4;
    if(hit.length){hit.forEach(p=>s+=p.b[g.id]);}else if(WORRY.includes(g.id))s-=5;
    const wanted=hit.length||only||(a.who==="baby"&&(g.id==="first-everything"||g.id==="welcome-baby"||g.id==="clang"))||(g.id==="from-all-of-us"&&(a.who==="coworker"||a.who==="friend"||a.who==="teacher"))||(g.id==="shh"&&a.occ==="birthday")||(g.id==="call-back"&&a.from==="grownkid");
    if(ONLY.includes(g.id)&&!wanted)return null;
    if(g.id==="call-back"&&a.from==="kids")return null;
    if(a.who==="baby"){if(g.id==="first-everything")s+=11;else if(g.id==="welcome-baby")s+=10;else if(g.id==="clang")s+=8;else if(g.id==="coming-this-way"){if(a.occ!=="birthday")return null;s+=9;}else if(!g.fit.ages||g.fit.ages[0]>0||(g.id==="youre-welcome"||g.id==="kid-parade")&&(s+=2,false))return null;else s+=3;}
    if(a.who==="sibs"){if(!sb){if(g.id!=="family-epic"&&g.id!=="fridge-gallery")return null;}else{if(n<sb[0]||n>sb[1])return null;s+=8;why.push(sb[0]===sb[1]?`Made for exactly ${NUM[n]} children`:`All ${NUM[n]} names are in it`);}}
    else if(sb&&!hit.length&&!grown(a))return null;
    else if(sb&&sb[0]===4)return null;
    else if(sb&&(a.who==="child"||grown(a)))warn.push("This one needs two or more children");
    if(a.who==="arts")s+=g.id==="again"?10:-2;if(a.who==="coach"){if(g.set!=="coach"||a.sport&&a.sport!=="other"&&a.sport!==g.id)return null;s+=4;if(a.sport==="other")warn.push("Made for another sport. On the home page, next to the coach books, you can ask us for yours");else if(a.sport)why.push("Made for your sport, with your team on the shirts");}if(a.who==="teacher"){if(g.set==="coach"||g.id==="again")return null;s+=g.set==="teacher"?4:0;}
    const age=a.who==="child"?a.age:a.from==="kids"?a.kidAge:undefined,A=g.fit.ages;
    if(age!==undefined&&A&&!(a.from==="kids"&&A[1]>90)){const far=age<A[0]?A[0]-age:age>A[1]?age-A[1]:0;
      if(g.fit.near&&far){const N=g.fit.near;if(age<N[0]||age>N[1])return null;s+=2;why.push(`Made for turning ${A[0]}, and it works at ${age}`);}
      else if(far>1)return null;else if(far){s-=5;warn.push(`Best for ages ${A[0]} to ${A[1]}`);}else{s+=3;why.push(A[0]===A[1]?`Made for turning ${A[0]}`:A[1]-A[0]<9?`For ages ${A[0]} to ${A[1]}`:age?`Works at age ${age}`:"Works for a baby under 1");if(A[1]-A[0]<5)s+=1;}}
    if(a.occ){if(g.fit.occ.includes(a.occ)){s+=3;const o=OCC.find(x=>x[0]===a.occ);if(a.occ!=="just")why.push(a.occ==="lunar"&&g.id==="in-my-words"?"Comes in a red and gold Lunar New Year edition":`Fits ${/^A/.test(o[1])?o[1].charAt(0).toLowerCase()+o[1].slice(1):o[1].replace(/^The/,"the")}`);}else s-=3;}
    if(a.tone){if(TONE[a.tone].includes(g.id)){s+=4;why.push({funny:"It's funny",warm:"It may make you tear up a little",calm:"It's slow and quiet"}[a.tone]);}else s-=2;}
    hit.forEach(p=>{if(p.say)why.unshift(p.k==="want"||p.k==="need"?p.say:`You said: \u201c${p.say}\u201d`);});
    if(g.id==="our-pet"&&a.kindOf==="Cat")warn.push("The cat pictures aren't ready yet, so we can't print this one for a cat today");
    const spots=(g.spots||[]).filter(x=>x.ratio).length;
    if(a.photo&&spots)s+=1.5;if((a.skin||a.hair)&&g.fields.some(f=>f.k==="Skin"||f.k==="Hair"))s+=1;
    if(g.sample&&g.sample.night)s+=1;
    return {g,s,why:[...new Set(why)],warn,hit:hit.length};}
  const rank=a=>G.map(g=>score(g,a)).filter(x=>x&&x.s>0).sort((x,y)=>y.s-x.s);
  /* the books worth showing: the best one and what comes close to it */
  function pick(a){let r=rank(a);if(!r.length&&a.from==="kids"&&a.kidAge!==undefined)r=rank(Object.assign({},a,{kidAge:undefined})); /* a gift for a grandparent still works when the grandkid is a baby or a teenager */if(!r.length)return [];const top=r[0].s;return r.filter((x,i)=>i<3||x.s>=Math.min(8,top*.45)).slice(0,9);}

  /* ---------- the answers as the book's own fields ---------- */
  function given(g,a,mapTo){
    const kid=a.who==="child"?a.name:a.kid,old={to:a.who==="sibs"||a.who==="baby"?"child":a.who==="arts"||a.who==="coach"?"teacher":a.who==="pet"||a.who==="memory"?"family":a.who,name:a.who==="sibs"?(a.names||[])[0]:a.name,age:a.age===undefined?"":String(a.age),kid:a.kid,giver:a.giver,years:a.years,kidAge:a.kidAge===undefined?"":String(a.kidAge),from:a.from==="kids"?"kids":"me",occ:a.occ};
    const v=mapTo?mapTo(g,old):{},F=k=>g.fields.find(f=>f.k===k),put=(k,x)=>{const f=F(k);if(!f||x===undefined||x===null||String(x).trim()==="")return;if(f.type==="select"&&!f.opts.includes(x))return;v[k]=String(x);},drop=k=>{delete v[k];};
    if(kid&&!g.fields.some(f=>f.k==="Kid"&&g.siblings))put("Kid",kid);
    const age=a.who==="child"?a.age:a.kidAge;["Old","Age"].forEach(k=>{const f=F(k);if(f&&age!==undefined&&age!==null&&!(k==="Age"&&v.Age&&a.who!=="child")){if(age>=(f.min||0)&&age<=(f.max||99))put(k,age);else drop(k);}});
    if(a.who==="child"||a.who==="sibs"){put("Skin",a.skin);if(a.who==="child"){put("Hair",a.hair);put("HairCut",a.cut);}["Fav","Paj","Cap","Light"].forEach(k=>put(k,a.color));}
    if(a.who==="sibs"){const N=a.names||[];put("SibCount",String(a.count||3));const f=F("SibCount");if(f&&a.count)v.SibCount=String(a.count);[1,2,3,4,5].forEach(i=>{if(N[i-1]&&i<=(a.count||3))put("Sib"+i,N[i-1]);});}
    if(grown(a)&&a.from==="kids"){put("Sib1",a.kid);const w={mom:"Mom",dad:"Dad",grandma:"Grandma",grandpa:"Grandpa"}[a.who];["Grown","Tuck","VoteFor"].forEach(k=>put(k,w));}
    if(a.who==="baby")put("Baby",a.name);
    if(a.who==="pet"){put("Pet",a.pet);put("Dog",a.pet);if(a.kindOf==="Cat")put("Cat",a.pet);put("Kind",a.kindOf);const e=F("Ed");if(a.gone&&e&&e.opts){const o=e.opts.find(x=>/^Forever/.test(x));put("Ed",o);}}
    if(a.who==="memory")put("Loved",a.name);if(grown(a)&&a.name){put("Call",a.name);put("Elder",a.name);}
    return v;}

  /* ---------- plain sentences: "My son Leo is 4 and scared of the dark" ---------- */
  function read(text){
    const t=" "+String(text).slice(0,400).replace(/[\u2018\u2019]/g,"'")+" ",l=t.toLowerCase(),f={},has=(re,s)=>{const m=re.exec(s||l);if(!m)return false;return !/\b(not|isn't|aren't|no longer|never|doesn't|don't)\s+(\w+\s+)?$/.test((s||l).slice(0,m.index+(/^\W/.test(m[0])?1:0)));};
    const K=[["memory",/\b(passed away|in memory of|we lost|died|memorial|funeral)\b/],["coach",/\bcoach(es)?\b/],["arts",/\b(dance|ballet|music|piano|violin|theater|drama) teacher\b/],["teacher",/\bteachers?\b/],["partner",/\b(husband|wife|partner|girlfriend|boyfriend|fianc[eé]e?|spouse)\b/],["coworker",/\b(co-?worker|boss|colleague|manager)\b/],
      ["baby",/\b(newborn|new baby|baby shower|unborn|pregnant|expecting)\b/],["sibs",/\b(twins|triplets|siblings|brothers and sisters|my (two|three|four|five|2|3|4|5)?\s*(kids|children|boys|girls|sons|daughters)|(two|three|four|five|2|3|4|5) (kids|children|boys|girls|sons|daughters|grandkids|grandchildren)|grandkids|grandchildren)\b/],
      ["child",/\b(son|daughter|kid|child|toddler|nephew|niece|grand(son|daughter|child)|god(son|daughter|child)|little (boy|girl)|boy|girl|preschooler|kindergartner|stepson|stepdaughter|baby|\d+[- ]year[- ]old)\b/],["grandma",/\b(grandma|grandmother|nana|abuela|granny|nai nai)\b/],["grandpa",/\b(grandpa|grandfather|abuelo|granddad|ye ye)\b/],["parents",/\bmy parents\b|\bmom and dad\b/],["mom",/\b(mom|mother|mama|mommy|mum)\b/],["dad",/\b(dad|father|papa|daddy)\b/],["pet",/\b(dog|cat|puppy|kitten|pet)\b/],["friend",/\bfriend\b/],["family",/\b(my|our|the|whole) (whole )?family\b/]];
    const find=s=>{let b=null;K.forEach(([k,re],i)=>{const m=re.exec(s);if(m&&(!b||m.index<b.at||(m.index===b.at&&i<b.i)))b={k,at:m.index,i};});return b&&b.k;};
    const lost=/\b(passed away|in memory|died|we lost)\b/.test(l);
    const lp=l.replace(/\b(kid|son|daughter|child|mom|dad|boy|girl|friend)'s\s+(?=(\w+\s+)?(teacher|coach|birthday|class))/g,"");const m1=/\b(?:for|about)\s+(?:(?:my|our|a|an|the|his|her|their)\s+)?([^.,;!?]{2,60})/.exec(lp);
    f.who=lost?(/\b(dog|cat|puppy|kitten)\b/.test(l)?"pet":"memory"):(m1&&find(" "+m1[1]+" "))||find(lp);
    if(f.who==="coach"){const S=[["coach-flag-football",/\bflag\b/],["coach-football",/\bfootball\b/],["coach-basketball",/\bbasketball\b/],["coach-softball",/\bsoftball\b/],["thank-you-coach",/\b(baseball|t-?ball)\b/],["coach-soccer",/\bsoccer\b/],["coach-cheer",/\bcheer/],["coach-volleyball",/\bvolleyball\b/],["coach-hockey",/\bhockey\b/],["coach-lacrosse",/\blacrosse\b/]].find(x=>x[1].test(l));if(S)f.sport=by(S[0])?S[0]:"other";}
    if(!f.who)delete f.who;if(f.who==="pet"){if(/\b(dog|puppy)\b/.test(l))f.kindOf="Dog";if(/\b(cat|kitten)\b/.test(l))f.kindOf="Cat";if(lost)f.gone=true;}
    /* age */
    const w=NUM.slice(1).join("|"),num=x=>/^\d+$/.test(x)?+x:NUM.indexOf(x);let m;
    if((m=new RegExp(`\\b(\\d{1,2}|${w})[\\s-]*(?:months?|mos?)\\b`).exec(l)))f.age=Math.floor(num(m[1])/12);
    else if((m=new RegExp(`\\b(\\d{1,2}|${w})[\\s-]*(?:years?|yrs?|yo|y/o)\\b`).exec(l))||(m=new RegExp(`\\b(?:is|just|turned|turning|turns|age|aged|almost|nearly|he's|she's|they're)\\s+(?:turning\\s+)?(\\d{1,2}|${w})\\b(?!\\s+(?:kids|children|of|books|boys|girls))`).exec(l))||(m=/,\s*(\d{1,2})\s*[,.]/.exec(l)))f.age=num(m[1]);
    if(f.age!==undefined&&(f.age<0||f.age>17))delete f.age;
    if(f.age!==undefined&&/\b(turning|turns|almost|nearly)\b/.test(l))f.soon=true;
    if(f.who===undefined&&f.age!==undefined)f.who="child";
    if((m=/\b(two|three|four|five|2|3|4|5)\s+(?:kids|children|boys|girls|sons|daughters|grandkids|grandchildren|siblings)\b/.exec(l)))f.count=num(m[1]);if(/\btwins\b/.test(l))f.count=2;if(/\btriplets\b/.test(l))f.count=3;
    /* names are the words with a capital that follow a person, or that a sentence says something about */
    const CAP="([A-Z\\u00C0-\\u00DE][\\w\\u00C0-\\u017F'-]{0,19})",bad=/^(I|I'm|He|She|They|My|Our|It|The|A|We|His|Her|Mom|Dad|Mama|Papa|Grandma|Grandpa|Christmas|Mother|Father|Valentine|Lunar|And|Is|But)$/i;
    if((m=new RegExp(`\\b(?:(Coach|Ms\\.?|Mrs\\.?|Mr\\.?|Miss)\\s+)${CAP}`).exec(t))&&["teacher","arts","coach",undefined].includes(f.who)){f.name=`${m[1]} ${m[2]}`.replace(/'s$/,"");if(!f.who)f.who=m[1]==="Coach"?"coach":"teacher";}
    if(/\bfrom (the|my|our) kids\b/.test(l))f.from="kids";if((m=/\b(\d{1,2})(?:st|nd|rd|th)? (?:years?|anniversary|wedding)/.exec(l))&&f.who==="partner"){f.years=m[1];delete f.age;}
    const N=[new RegExp(`\\b(?:named|called|[Nn]ame is|[Nn]ame's)\\s+${CAP}`),new RegExp(`\\b(?:[Ss]on|[Dd]aughter|[Kk]id|[Cc]hild|[Nn]ephew|[Nn]iece|[Gg]rand(?:son|daughter|child)|[Bb]oy|[Gg]irl|[Bb]aby|[Tt]oddler|[Hh]usband|[Ww]ife|[Pp]artner|[Dd]og|[Cc]at|[Tt]eacher|[Ff]riend|[Pp]uppy|[Kk]itten),?\\s+${CAP}`),new RegExp(`${CAP}(?:\\s+is|,)\\s+(?:turning\\s+|almost\\s+)?(?:\\d|${w})`),new RegExp(`\\bfor\\s+${CAP}`),new RegExp(`^\\s*${CAP}\\s+(?:is|won't|hates|loves|can't|doesn't|turns|gets|has|wants|needs|keeps|likes)\\b`)];
    if(!f.name)for(const re of N){const x=re.exec(t);if(x&&!bad.test(x[1])){f.name=x[1].replace(/'s$/,"");break;}}
    if(f.who==="sibs"){const x=new RegExp(`${CAP}(?:,\\s*${CAP})?(?:,\\s*${CAP})?(?:,\\s*${CAP})?,?\\s+and\\s+${CAP}`).exec(t);if(x){const n=x.slice(1).filter(Boolean).filter(y=>!bad.test(y));if(n.length>1){f.names=n.slice(0,5);f.count=f.names.length;}}delete f.name;delete f.age;}
    /* what it's for */
    const H=[["potty",/\b(potty|toilet|diapers?)\b/],["shot",/\b(shots?|vaccine|needles?|doctor)\b/],["food",/\b(picky|vegetables|veggies|broccoli|new foods?|won't eat|doesn't eat|eating)\b/],["lose",/\b(sore loser|losing|hates to lose|loses|lose)\b/],["monster",/\bmonsters?\b/],["bye",/\b(separation|drop-?off|goodbyes?|school goodbye|starting (pre)?school|first day of|daycare|preschool)\b/],["no",/\b(tantrums?|meltdowns?|anger|angry|says no|big feelings|screams?|yells?)\b/],["fight",/\b(fight(s|ing)?|argu(e|es|ing))\b/]];
    const B=[["dark",/\b(the dark|afraid of dark)\b/],["question",/\b(questions?)\b/],["stay",/\b(lie down with|stay with (him|her|them)|own (bed|room))\b/],["missing",/\b(missing out|fomo|what we do|sneaks? out|gets? up)\b/],["never",/\b(won't (go to )?sleep|not tired|refuses (to )?(sleep|bed)|fights sleep|never sleeps|hates bedtime|doesn't sleep|sleep)\b/],["more",/\b(one more (story|book))\b/]];
    if(!f.who&&(/^\s*\d{1,2}\s*$/.test(l)&&+l<=17)){f.who="child";f.age=+l;}
    if(!f.who&&(/\bbed ?time\b/.test(l)||[...H,...B].some(x=>has(x[1]))))f.who="child"; /* "scared of the dark": nobody is named, and it is a child's worry */
    if(f.who==="child"){const d=has(B[0][1]),h=H.find(x=>has(x[1])),b=B.find((x,i)=>i&&has(x[1]));
      if(h){f.need="hard";f.hard=h[0];}else if(d&&!/bed ?time/.test(l)){f.need="hard";f.hard="dark";}else if(b||d){f.need="bed";f.bed=d?"dark":b[0];}
      else if(/\bbed ?time\b/.test(l))f.need="bed";else if(/\bgraduat|school year\b/.test(l))f.need="school";else if(/\b(big (brother|sister)|baby on the way|new sibling)\b/.test(l))f.need="newsib";else if(/\bdrawings?|artwork\b/.test(l))f.need="art";else if(/\b(birthday|turning|turns)\b/.test(l))f.need="birthday";else if(/\b(trip|camping|vacation)\b/.test(l))f.need="trip";else if(/\b(funny|laugh)\b/.test(l))f.need="laugh";}
    else{if(/\bmother'?s'? day\b/.test(l))f.occ="mothers";else if(/\bfather'?s'? day\b/.test(l))f.occ="fathers";else if(/\bbirthday\b/.test(l))f.occ="birthday";else if(/\banniversary\b/.test(l))f.occ="anniversary";else if(/\bvalentine/.test(l))f.occ="valentines";else if(/\b(christmas|hanukkah|holidays)\b/.test(l))f.occ="holidays";else if(/\b(retir|farewell|last day)/.test(l))f.occ="retirement";
      if(/\b(funny|laugh)\b/.test(l))f.want="laugh";if(/\bstories\b/.test(l)&&/^(mom|dad|grand)/.test(f.who||""))f.want="stories";}
    if(f.who==="child"||f.who==="sibs"){if((m=/\b(blond|blonde|red|black|brown)[\s-]+(?:\w+\s+)?hair/.exec(l)))f.hair={blond:"Blond",blonde:"Blond",red:"Red",black:"Black",brown:"Dark brown"}[m[1]];if(/\bredhead\b/.test(l))f.hair="Red";if(/\bcurly\b|\bcurls\b/.test(l))f.cut="Curly";if((m=/\b(?:loves|likes|favorite color(?: is|:)?)\s+(?:the color\s+)?(red|orange|yellow|green|blue|purple|pink)\b/.exec(l)))f.color=m[1].charAt(0).toUpperCase()+m[1].slice(1);}
    return f;}
  /* puts what was read into the answers; returns false when nothing was understood */
  function take(a,f){
    const G0={mom:"parent",dad:"parent",parents:"parent",grandma:"grand",grandpa:"grand",teacher:"teach",arts:"teach",coach:"teach",coworker:"work",friend:"work"};
    if(!f.who&&!a.who)return false;const before=JSON.stringify(a);
    if(f.who&&f.who!==a.who&&(!a.who||f.name||f.age!==undefined||f.count||!kidlike(a))){set(a,"who",G0[f.who]||f.who);if(G0[f.who])set(a,"kind",f.who);}
    if(a.who==="child"){if(f.name)a.name=f.name;if(f.age!==undefined&&f.age!==a.age){a.age=f.age;delete a.bY;delete a.bM;if(f.soon)a.soon=true;else delete a.soon;}if(a.name&&a.bY)a.done.about=true;}
    if(a.who==="sibs"){if(f.count)a.count=f.count;if(f.names)a.names=f.names;if(f.names)a.done.sibs=true;}
    if(a.who==="pet"){if(f.name)a.pet=f.name;if(f.kindOf)a.kindOf=f.kindOf;if(f.gone)a.gone=true;if(a.pet&&a.kindOf)a.done.pet=true;}
    if(["partner","friend","coworker","memory","baby","teacher","arts","coach"].includes(a.who)&&f.name){a.name=f.name;if(a.who!=="partner"&&Q.find(q=>q.id==="their").when(a))a.done.their=true;}if(f.years)a.years=f.years;
    ["hair","cut","color"].forEach(k=>{if(f[k])a[k]=f[k];});
    clean(a);
    ["need","bed","hard","from","want","occ","sport"].forEach(k=>{const q=Q.find(x=>x.id===k);if(f[k]&&(!q.when||q.when(a))&&q.opts(a).some(o=>o[0]===f[k])){a[k]=f[k];a.done[k]=true;}});
    return JSON.stringify(a)!==before;}
  /* the answers so far, for the row above the question: [question to go back to, words] */
  function said(a){const r=[],lab=(l,k)=>(l.find(o=>o[0]===k)||[])[1];
    if(a.kind0)r.push(["who",lab(WHO,a.kind0)]);if(KIND[a.kind0]&&a.who)r.push(["kind",lab(KIND[a.kind0],a.who)]);
    if(a.done.about||a.who==="child"&&(a.name||a.age!==undefined))r.push(["about",[a.name,a.age===undefined?"":a.age===0?"under 1":a.age].filter(x=>x!==""&&x!==undefined).join(", ")||"No name yet"]);
    if(a.done.sibs)r.push(["sibs",(a.names||[]).slice(0,a.count).filter(Boolean).join(", ")||`${a.count||3} children`]);
    if(a.who==="baby"&&a.name)r.push(["baby",a.name]);if(a.who==="pet"&&(a.pet||a.kindOf))r.push(["pet",[a.pet,a.kindOf&&a.kindOf.toLowerCase()].filter(Boolean).join(", ")]);if(a.who==="memory"&&a.name)r.push(["lost",a.name]);
    if(a.done.their&&a.name)r.push(["their",a.name]);if(a.done.photo)r.push(["photo",a.photo?"Photo added":"No photo"]);
    if(a.done.look)r.push(["look",[a.skin&&`${a.skin} skin`,a.hair&&`${a.hair.toLowerCase()} hair`,a.color&&a.color.toLowerCase()].filter(Boolean).join(", ")||"Look skipped"]);
    ["need","bed","hard","from","kids","want","occ","sport","tone"].forEach(k=>{if(!a.done[k])return;const q=Q.find(x=>x.id===k);if(k==="kids"){r.push([k,[a.kid,a.kidAge].filter(x=>x!==undefined&&x!=="").join(", ")||"No name yet"]);return;}r.push([k,lab(q.opts(a),a[k])||"Doesn't matter"]);});
    return r;}
  return {Q,asked,next,set,clean,rank,pick,given,read,take,said,LOOK,SW,MON,ageOf,yearOf,monthsTo,fresh:()=>({done:{}}),get day(){return day;},set day(d){day=OCC.some(o=>o[0]===d)?d:"";}};
}
window.HHBrain=brain;

/* ================= the page ================= */
const host=typeof document!=="undefined"&&document.getElementById&&document.getElementById("advisor");if(!host)return;
const P=window.HHPrint,S=P.site,G=S.G,PH=window.HHPhotos,B=brain(G),esc=S.esc,root=S.root,STASH="_helper",KEY="hh-helper";
let a=B.fresh(),back=null,heard="",shown=false,face=null,job=0;
const quiet=matchMedia("(prefers-reduced-motion: reduce)").matches;
const keep=()=>{try{sessionStorage.setItem(KEY,JSON.stringify({a,shown,day:B.day}));}catch(e){}};
const given=g=>B.given(g,a,S.mapTo);
const v=(/\?v=\d+/.exec((document.querySelector('script[src*="advisor.js"]')||{}).src||"")||[""])[0];
/* a finished layout is a file of its own: fetched only when its book is opened here */
const got={};const layout=g=>P.gift(g.id)&&!(g.sample&&g.sample.night)&&!(window.HHBooks&&HHBooks[g.id])?got[g.id]=got[g.id]||new Promise(ok=>{const s=document.createElement("script");s.src=`${root}assets/books/${g.id}/book.js${v}`;s.onload=()=>{P.ownSpots();ok();};s.onerror=()=>ok();document.body.append(s);}):Promise.resolve();

/* ---------- the photo: fitted once, then put on the first page of every book that has a place for it ---------- */
const FACE={k:"ded",ratio:1,inch:4.7};
const dedOf=g=>(g.spots||[]).find(s=>s.k==="ded"&&s.ratio);
async function spread(books){if(!face)return;for(const g of books){const s=dedOf(g);if(s)await PH.stash(g.id,s,face);}}
function takePhoto(){PH.pick(FACE,async p=>{face=p;a.photo=true;a.done.photo=true;back=null;await PH.stash(STASH,FACE,p);keep();render(true);});}
async function dropPhoto(){face=null;delete a.photo;await PH.unstash();}

/* ---------- asking ---------- */
const field=(k,label,val,more)=>`<label class="fld"><span>${esc(label)}</span><input type="text" data-a="${k}" maxlength="40" autocomplete="off" value="${esc(val||"")}"${more||""}></label>`;
const taps=(k,opts,cur,label)=>`<div class="fld"><span id="ad-${k}">${esc(label)}</span><div class="tapset${k==="age"||k==="kidAge"||k==="count"?" num":""}" role="radiogroup" aria-labelledby="ad-${k}">${opts.map(([v,t,c])=>`<button type="button" role="radio" aria-checked="${String(cur)===String(v)}" data-tap="${k}" data-v="${esc(v)}"${c?' class="sw"':""}>${c?`<i style="background:${c}"></i>`:""}${esc(t)}</button>`).join("")}</div></div>`;
const AGES=[[0,"Under 1"],...Array.from({length:12},(_,i)=>[i+1,String(i+1)]),[14,"13 to 17"]];
/* where a child's answers are kept: the child the book is for, or the child it is from */
const KEYS=q=>q.id==="kids"?{n:"kid",age:"kidAge",y:"kidY",m:"kidM"}:{n:"name",age:"age",y:"bY",m:"bM"};
const pickOne=(k,label,none,opts,cur)=>`<label class="fld"><span>${label}</span><select data-born="${k}"><option value="">${none}</option>${opts.map(([v,x])=>`<option value="${v}"${v===cur?" selected":""}>${x}</option>`).join("")}</select></label>`;
function bornLine(q){const K=KEYS(q),n=esc(a[K.n]||"your child"),N=n.charAt(0).toUpperCase()+n.slice(1),g=a[K.age],m=a[K.m];if(!a[K.y])return "";
  if(!m)return g?`${N} is about ${g}.`:`${N} is under 1.`;const w=B.monthsTo(m);
  return w===0?`${N} has a birthday this month.`:`${N} is ${g||"under 1"}, and turns ${g+1} ${w===1?"next month":`in ${B.MON[m-1]}`}.`;}
const grown0=a=>/^(mom|dad|parents|grandma|grandpa)$/.test(a.who);
const FORMS={
  about(q){const K=KEYS(q),c=a[K.age]>12?14:a[K.age],y=new Date().getFullYear();
    return field(K.n,"First name",a[K.n])+(a.byAge?taps(K.age,AGES,c,"Age"):`<div class="ad-born">${pickOne("m","Birth month","Month",B.MON.map((x,i)=>[i+1,x]),a[K.m])}${pickOne("y","Birth year","Year",Array.from({length:19},(_,i)=>[y-i,y-i]),a[K.y])}</div><p class="ad-note" id="ad-born" aria-live="polite">${bornLine(q)}</p>`)
      +`<div><button type="button" class="linkish" data-do="byage">${a.byAge?"Use the birth month and year":"I only know the age"}</button></div>`;},
  sibs(){const n=a.count||3;return taps("count",[2,3,4,5].map(x=>[x,String(x)]),n,"How many")+`<div class="fields">${Array.from({length:n},(_,i)=>`<label class="fld"><span>${i===0?"Oldest":i===n-1?"Youngest":"Next"}</span><input type="text" data-name="${i}" maxlength="40" autocomplete="off" value="${esc((a.names||[])[i]||"")}"></label>`).join("")}</div>`;},
  name(q){return field("name",q.label,a.name);},
  pet(){return field("pet","Their name",a.pet)+taps("kindOf",[["Dog","Dog"],["Cat","Cat"]],a.kindOf,"Dog or cat")+taps("gone",[["","They live with us"],["1","We're missing them"]],a.gone?"1":"","Right now");},
  their(){return field("name",grown0(a)?"Mom, Papa, Nana, Abuelo":a.who==="partner"?"Their first name":a.who==="family"?"Family name":a.who==="coach"?"Coach's name":"Name",a.name)+(a.who==="partner"?field("giver","Your first name",a.giver):"");},
  lost(){return field("name","What the family called them",a.name);},
  look(){const L=B.LOOK,c=x=>B.SW[x];return taps("skin",L.skin.map(x=>[x,x,c(x)]),a.skin,"Skin")+(a.who==="child"?taps("hair",L.hair.map(x=>[x,x,x==="Red"?B.SW.RedHair:c(x)]),a.hair,"Hair color")+taps("cut",L.cut.map(x=>[x,x]),a.cut,"Hair style"):"")+taps("color",L.color.map(x=>[x,x,c(x)]),a.color,a.who==="sibs"?"A color they like":"Favorite color");},
  photo(){return `<div class="ad-photo">${face?`<img src="${esc(face.url)}" alt="Your photo"><div class="ad-row"><button type="button" class="btn" data-do="photo">Pick another</button><button type="button" class="btn ghost" data-do="nophoto">Take it out</button></div>`:`<button type="button" class="ad-drop" data-do="photo"><b aria-hidden="true">+</b><span>Add a photo</span></button>`}<p class="notice">The photo stays on this device. Nothing is uploaded.</p></div>`;}};
const filled=q=>q.form==="about"?a[q.id==="kids"?"kidAge":"age"]!==undefined||a[q.id==="kids"?"kid":"name"]:q.form==="photo"?!!face:q.form==="look"?!!(a.skin||a.hair||a.cut||a.color):q.form==="name"||q.form==="lost"||q.form==="their"?!!(a.name||a.giver):true;
/* what changed since the last answer, said in one line */
function echo(){if(heard)return heard;const n=B.rank(a).length;if(!a.who)return "";
  if(a.hard||a.bed&&a.bed!=="fine")return "Good. There's a book about exactly that.";
  if(a.done.photo&&face&&!a.done.look)return "Lovely photo. It goes at the front, over your message.";
  if(a.who==="child"&&a.bM&&a.done.about&&!a.done.photo&&[1,2].includes(B.monthsTo(a.bM)))return `${a.name||"Your child"} turns ${a.age+1} ${B.monthsTo(a.bM)===1?"next month":`in ${B.MON[a.bM-1]}`}. ${n} ${n===1?"book fits":"books fit"} so far.`;
  if(a.who==="child"&&a.age!==undefined)return `${n} ${n===1?"book fits":"books fit"} ${a.name||"your child"} so far.`;
  if(a.who==="memory")return "I'm sorry. We'll keep this short.";
  return `${n} ${n===1?"book fits":"books fit"} so far.`;}
function shelf(){const r=a.who?B.rank(a):[],n=r.length;
  return `<aside class="ad-shelf"><p aria-live="polite"><b>${a.who?n:G.length}</b> ${a.who?(n===1?"book fits":"books fit"):"books to choose from"}</p><div>${(a.who?r.map(x=>x.g):["goat-reason","in-my-words","two-sides","best-loser","youre-welcome","our-bed"].map(id=>P.gift(id)).filter(Boolean)).slice(0,4).map(g=>`<img src="${root}assets/img/${g.id}-sm.webp" alt="${esc(g.name)}" width="640" height="480">`).join("")}</div>${a.who&&n&&Object.keys(a.done).length>1?`<button type="button" class="btn ghost" data-do="show">Show me the books now</button>`:""}</aside>`;}
function chips(){const s=B.said(a);return s.length?`<div class="ad-said" role="group" aria-label="Your answers. Tap one to change it.">${s.map(([q,t])=>`<button type="button" data-back="${q}" title="Change this">${esc(t)}</button>`).join("")}</div>`:"";}
function render(focus){
  const q=back?B.Q.find(x=>x.id===back):B.next(a);if(!q){results();return;}
  shown=false;keep();
  const left=B.asked(a).filter(x=>!a.done[x.id]).length,first=q.id==="who",say=echo(),note=q.note?q.note(a):"";
  host.innerHTML=`<div class="ad-grid"><section class="ad-talk">${chips()}
    ${say?`<p class="ad-echo" aria-live="polite">${esc(say)}</p>`:""}
    <h2 tabindex="-1" id="ad-q">${esc(q.ask(a))}</h2>${note?`<p class="ad-note">${esc(note)}</p>`:""}
    ${first?`<form class="ad-say" data-say><label for="ad-text">Tell me in your own words</label><p class="ad-eg" id="ad-eg">For example: my son Leo is 4 and scared of the dark</p><div><input id="ad-text" type="text" maxlength="400" autocomplete="off" placeholder="Type here" aria-describedby="ad-eg"><button class="btn">Go</button></div></form><p class="ad-or"><span>or tap one</span></p>`:""}
    ${q.opts?`<div class="opts" role="radiogroup" aria-labelledby="ad-q">${q.opts(a).map(o=>`<button type="button" role="radio" aria-checked="${(q.cur?q.cur(a):q.id==="kind"?a.who:a[q.id])===o[0]}" data-opt="${o[0]}">${esc(o[1])}</button>`).join("")}</div>`:`<div class="ad-form">${FORMS[q.form](q)}</div>`}
    ${q.opts&&!first&&q.id!=="kind"&&(q.id==="need"||q.id==="want")?`<form class="ad-say small" data-say><label for="ad-text">None of these? Say it your way</label><div><input id="ad-text" type="text" maxlength="400" autocomplete="off"><button class="btn ghost">Go</button></div></form>`:""}
    <div class="ad-nav">${first?"":`<button type="button" class="linkish" data-do="prev">Back</button>`}${q.form?`<button type="button" class="btn" data-do="next">${filled(q)?"Next":"Skip"}</button>`:first||q.id==="kind"?"":`<button type="button" class="linkish" data-do="next">Doesn't matter</button>`}${first?"":`<span class="ad-left">${left<=1?"Last question":`About ${left} questions left`}</span>`}</div>
  </section>${a.who==="memory"?"":shelf()}</div>`;
  heard="";
  if(focus){const h=document.getElementById("ad-q");h.focus({preventScroll:true});const y=host.getBoundingClientRect().top;if(y<0||y>innerHeight*.5)host.scrollIntoView({behavior:quiet?"auto":"smooth",block:"start"});}}
const go=()=>{back=null;B.clean(a);render(true);};

/* ---------- showing the books ---------- */
const nice=g=>{const l=[];if(g.fields.some(f=>f.k==="Skin")&&a.skin)l.push("skin");if(g.fields.some(f=>f.k==="Hair")&&a.hair&&a.who==="child")l.push("hair");if(a.color&&g.fields.some(f=>["Fav","Paj","Cap","Light"].includes(f.k)&&f.opts&&f.opts.includes(a.color)))l.push("favorite color");return l;};
const and=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" and "+l[l.length-1];
function reasons(x){const g=x.g,w=x.why.slice(0,3),n=nice(g),sp=(g.spots||[]).filter(s=>s.ratio).length,ready=P.ready(g);
  if(n.length)w.push(`The pictures match the ${and(n)} you picked`);if(a.photo&&dedOf(g)&&ready)w.push(sp>1?`Your photo is at the front, and there's room for ${sp-1} more`:"Your photo is at the front");
  if(ready&&a.who==="child"&&(a.skin||a.hair)&&!g.fields.some(f=>f.k==="Skin"||f.k==="Hair"))w.push("The pictures in this one are the same for every child. The name and the details change");
  if(!ready)w.push(`Made from your own answers. We'll need ${g.time&&g.time.needs||"a few things from you"}`);
  return `<ul class="ticks">${w.map(t=>`<li>${esc(t)}</li>`).join("")}${x.warn.map(t=>`<li class="w">${esc(t)}</li>`).join("")}</ul>`;}
/* a real cover with their name, skin, hair and color on it. A book made from the family's own answers shows its photo instead. */
function cover(g){
  if(!P.ready(g))return `<div class="ad-cov photo"><img src="${root}assets/img/${g.id}-sm.webp" alt="" width="640" height="480" loading="lazy"></div>`;
  const o=P.storyVars(g,given(g)),base=`${root}assets/books/${g.id}/`,c=P.storySpreads(g,o)[0][0],two=!!(face&&dedOf(g));
  return `<div class="ad-cov ${two?"two":"one"} book ${P.storyCls(g,c)}" inert aria-hidden="true"><div class="spread">${two?P.storyPage(g,o,{ded:1},base):""}${P.storyPage(g,o,c,base)}${two?"":'<div class="page"></div>'}</div></div>`.replace(/ decoding="async"/g,"");}
const more=g=>{const p={};if(a.occ==="lunar"&&g.id==="in-my-words")p.edn="lunar";return p;};
async function open(x,scroll){const me=++job,g=x.g,el=document.getElementById("ad-open");
  el.innerHTML=`<div class="ad-open-head"><span class="eyebrow">${x.first?"My first pick":"Also a good fit"}</span><h2 tabindex="-1">${esc(P.title(g,given(g)))}</h2>${P.title(g,given(g))===g.name?"":`<p class="ad-note">${esc(g.name)}</p>`}<p class="lede">${esc(g.tagline)}</p>${reasons(x)}
     <p class="ad-price"><b>$${g.price}</b> ${esc(g.priceNote||"")}. ${S.shipLine(g.price)}</p>
     <div class="ad-row"><a class="btn lg" href="${esc(S.startUrl(g,given(g),more(g)))}">Make this one</a><a class="btn ghost" href="${esc(S.giftUrl(g,given(g),null))}">Read more about it</a></div></div>
     <div class="ad-book"><div class="book" id="ad-book" tabindex="0" aria-label="Sample pages with your names"></div></div>`;
  document.querySelectorAll("[data-look]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.look===g.id));
  if(scroll){el.scrollIntoView({behavior:quiet?"auto":"smooth",block:"start"});el.querySelector("h2").focus({preventScroll:true});}
  await layout(g);await PH.swap(g.id,(g.spots||[]).filter(s=>s.ratio));if(me!==job)return;
  PH.book=g.id;P.last(given(g));S.open(document.getElementById("ad-book"),g,given(g));}
let found=[],all=6;
async function results(scroll=true){
  shown=true;keep();const r=B.pick(a);found=r;r.forEach((x,i)=>x.first=i===0);const me=++job;
  if(!r.length){host.innerHTML=`<section class="ad-talk">${chips()}<h2 tabindex="-1">I don't have a book for that yet.</h2><p class="ad-note">Change one of your answers above, or look through all of them.</p><div class="ad-row"><a class="btn" href="${root}index.html#gifts">See all the books</a><button type="button" class="btn ghost" data-do="restart">Start over</button></div></section>`;return;}
  const who=a.who==="child"?a.name||"your child":a.who==="sibs"?(a.names||[]).filter(Boolean).slice(0,a.count).join(", ").replace(/, ([^,]*)$/," and $1")||"all of them":a.who==="pet"?a.pet||"your pet":a.who==="memory"?a.name||"them":a.name||({mom:"Mom",dad:"Dad",grandma:"Grandma",grandpa:"Grandpa",parents:"your parents",partner:"your partner",baby:"the baby",family:"your family"}[a.who]||"them");
  const n=Math.min(r.length,all);
  host.innerHTML=`<section class="ad-done"><div class="ad-top">${chips()}<h2 class="ad-h" id="ad-h" tabindex="-1">${r.length===1?`One book fits ${esc(who)}.`:`${n} books for ${esc(who)}`}</h2>${r.length<4&&a.who!=="memory"?`<p class="ad-note">I'd rather show you ${r.length===1?"the right one":"the right ones"} than fill the page.</p>`:""}</div>
    <div class="ad-open" id="ad-open"></div>
    ${r.length>1?`<div class="ad-rest"><h3>All ${n}, best fit first</h3><div class="ad-cards" id="ad-cards"></div>${r.length>all?`<button type="button" class="btn ghost" data-do="more">Show ${r.length-all} more</button>`:""}</div>`:""}
    <div id="ad-pack"></div><div id="ad-coupon"></div>
    ${B.day?`<div class="ad-row"><button type="button" class="btn ghost" data-do="restart">Next person on my list</button></div>`:""}
    <p class="ad-end">${B.day?"":`<button type="button" class="linkish" data-do="restart">Start over</button> or `}<a href="${root}index.html#gifts">${B.day?"See":"see"} every book</a></p></section>`;
  if(scroll){host.scrollIntoView({behavior:quiet?"auto":"smooth",block:"start"});document.getElementById("ad-h").focus({preventScroll:true});}
  await PH.swap(STASH,[FACE]);if(me!==job)return;face=PH.get("ded")||face;await spread(r.map(x=>x.g));if(me!==job)return;
  cards();pack();if(window.HHCoupons&&a.who!=="memory"){const [y,m]=a.who==="child"?[a.bY,a.bM]:[a.kidY,a.kidM];HHCoupons.mount(document.getElementById("ad-coupon"),y&&m?`${y}-${String(m).padStart(2,"0")}`:"");}await open(r[0],false);}
/* a cover is a painting with thin color layers over it: shown once all of them are here, never in pieces */
const whole=el=>el.querySelectorAll(".ad-cov").forEach(c=>{const l=[...c.querySelectorAll(".spread img")];if(!l.length)return;c.classList.add("wait");Promise.all(l.map(i=>i.decode().catch(()=>{}))).then(()=>c.classList.remove("wait"));});
function cards(){const el=document.getElementById("ad-cards");if(!el)return;
  el.innerHTML=found.slice(0,all).map(x=>{const g=x.g;return `<article class="ad-card">${cover(g)}<div><h4>${esc(P.title(g,given(g)))}</h4><p>${esc(x.why[0]||g.pick||g.forLine)}${x.warn.length?`. ${esc(x.warn[0])}.`:""}</p><p class="ad-price"><b>$${g.price}</b></p><div class="ad-row"><button type="button" class="btn ghost" data-look="${g.id}" aria-pressed="${x.first}">Look inside</button><a class="btn" href="${esc(S.startUrl(g,given(g),more(g)))}" aria-label="Make ${esc(g.name)}">Make this one</a></div></div></article>`;}).join("");
  whole(el);P.storyFit(el);if(document.fonts)document.fonts.ready.then(()=>P.storyFit(el));}
/* the Family Pack: any three of them, the second and third $5 off each */
function pack(){const el=document.getElementById("ad-pack"),l=found.slice(0,all).map(x=>x.g).filter(g=>!g.team&&g.id!=="from-all-of-us");if(l.length<3||a.who==="memory")return;
  el.innerHTML=`<details class="ad-pk"><summary>Buying more than one? Each extra book is $5 off</summary><div class="fp-list" role="group" aria-label="Choose three books">${l.map(g=>`<label class="fp-opt"><input type="checkbox" value="${g.id}"><span class="fp-art" aria-hidden="true"><img src="${root}assets/img/${g.id}-sm.webp" alt="" loading="lazy"></span><span><b>${esc(g.name)}</b></span><em>$${g.price}</em></label>`).join("")}</div><div id="ad-pks" aria-live="polite"><p class="fp-total">Pick 3.</p></div></details>`;
  el.addEventListener("change",()=>{const bx=[...el.querySelectorAll("input")],gs=bx.filter(b=>b.checked).map(b=>P.gift(b.value)),out=document.getElementById("ad-pks");bx.forEach(b=>{b.disabled=!b.checked&&gs.length>2;b.closest("label").classList.toggle("on",b.checked);});
    if(gs.length<3){out.innerHTML=`<p class="fp-total">Pick ${3-gs.length}${gs.length?" more":""}.</p>`;return;}
    const t=S.packTotal(gs),q="pack="+gs.map(g=>g.id).join(",");out.innerHTML=`<p class="fp-total"><b>${S.money(t)} for all three.</b> You save ${S.money(gs.reduce((s,g)=>s+g.price,0)-t)}, and shipping is free.</p><div class="ad-row">${gs.map((g,i)=>{const u=S.giftUrl(g,given(g),null);return `<a class="btn${i?" ghost":""}" href="${esc(u+(u.includes("?")?"&":"?")+q)}">${i?"":"Start with "}${esc(g.name)}</a>`;}).join("")}</div>`;});}

/* ---------- taps and typing ---------- */
host.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b||!host.contains(b))return;const d=b.dataset;
  const q=back?B.Q.find(x=>x.id===back):B.next(a);
  if(d.opt){B.set(a,q.id,d.opt);go();return;}
  if(d.tap){const k=d.tap,now=k==="age"||k==="kidAge"||k==="count"?+d.v:k==="gone"?!!d.v:d.v;if(a[k]===now&&k!=="count"&&k!=="gone")delete a[k];else a[k]=now;
    if(k==="age"){delete a.bY;delete a.bM;}if(k==="kidAge"){delete a.kidY;delete a.kidM;}
    if(k==="count"){render();}else b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-checked",String(x===b&&a[k]!==undefined)));
    const n=host.querySelector('[data-do="next"]');if(n&&q)n.textContent=filled(q)?"Next":"Skip";keep();return;}
  if(d.back){back=d.back;render(true);return;}
  if(d.look){open(found.find(x=>x.g.id===d.look),true);return;}
  if(d.do==="next"){a.done[q.id]=true;if(q.opts)delete a[q.id];go();}
  else if(d.do==="prev"){const l=B.asked(a),i=l.indexOf(q);back=l[Math.max(0,i-1)].id;render(true);}
  else if(d.do==="byage"){if(a.byAge)delete a.byAge;else a.byAge=true;keep();render();}
  else if(d.do==="photo")takePhoto();
  else if(d.do==="nophoto"){await dropPhoto();render(true);}
  else if(d.do==="show"){back=null;results();}
  else if(d.do==="more"){all=99;await PH.swap(STASH,[FACE]);results(false);}
  else if(d.do==="restart"){await dropPhoto();a=B.fresh();back=null;all=6;render(true);}});
host.addEventListener("input",e=>{const t=e.target,k=t.dataset.a;if(k){const x=t.value.trim();if(x)a[k]=x;else delete a[k];}else if(t.dataset.name!==undefined){a.names=a.names||[];a.names[+t.dataset.name]=t.value.trim();}else return;
  const q=back?B.Q.find(x=>x.id===back):B.next(a),n=host.querySelector('[data-do="next"]');if(n&&q)n.textContent=filled(q)?"Next":"Skip";keep();});
host.addEventListener("change",e=>{const k=e.target.dataset.born;if(!k)return;const q=back?B.Q.find(x=>x.id===back):B.next(a),K=KEYS(q),v=+e.target.value;
  if(v)a[K[k]]=v;else delete a[K[k]];
  /* the age is known already, so the month gives the year away */
  if(k==="m"&&v&&!a[K.y]&&a[K.age]!==undefined){a[K.y]=B.yearOf(a[K.age],v,a.soon);host.querySelector('[data-born="y"]').value=a[K.y];}
  if(a[K.y])a[K.age]=B.ageOf(a[K.y],a[K.m]);
  else if(k==="y")delete a[K.age];
  document.getElementById("ad-born").innerHTML=bornLine(q);const n=host.querySelector('[data-do="next"]');if(n)n.textContent=filled(q)?"Next":"Skip";keep();});
host.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches(".ad-form input")){e.preventDefault();host.querySelector('[data-do="next"]').click();}});
/* Go always answers: with the next question, or with a line right under the box that says what is missing */
function miss(form,text){
  const t=form.querySelector("input"),old=form.querySelector(".ad-miss"),p=document.createElement("p");if(old)old.remove();
  p.className="ad-miss";p.id="ad-miss";p.setAttribute("role","alert");p.textContent=text;form.append(p);t.setAttribute("aria-describedby","ad-miss");
  /* on a phone the keyboard goes away, because it covers the answers to tap; the page moves while it does, so look again after that */
  if(matchMedia("(pointer: coarse)").matches)t.blur();else t.focus({preventScroll:true});
  const see=()=>p.isConnected&&p.scrollIntoView({block:"nearest"});requestAnimationFrame(see);setTimeout(see,450);}
host.addEventListener("submit",e=>{const f=e.target;if(!f.matches("[data-say]"))return;e.preventDefault();const x=f.querySelector("input").value.trim(),first=!f.matches(".small");
  if(!x)return miss(f,first?"The box is still empty. Type a few words, or tap an answer below. \u201cLeo, 4, not tired\u201d is plenty.":"The box is still empty. Type a few words, or tap the closest answer above.");
  if(!B.take(a,B.read(x)))return miss(f,first?"I can't tell who the book is for yet. Add a word like son, wife or grandma, or tap an answer below.":"I don't have an answer for that one yet. Tap the closest one above, or \u201cDoesn't matter\u201d, and we'll carry on.");
  back=null;heard=`Got it: ${B.said(a).map(s=>s[1]).join(", ")}.`;render(true);});
host.addEventListener("input",e=>{const f=e.target.closest("[data-say]"),p=f&&f.querySelector(".ad-miss");if(p)p.remove();});

/* ---------- start: come back to where they were, or to the occasion the link named ---------- */
(async()=>{const occ=new URLSearchParams(location.search).get("occ");let old=null;try{old=JSON.parse(sessionStorage.getItem(KEY));}catch(e){}
  await PH.swap(STASH,[FACE]);face=PH.get("ded")||null;
  if(occ){const F={birthday:["child","need","birthday"],baby:["baby"],graduation:["child","need","school"],schoolyear:["child","need","school"],anniversary:["partner","occ","anniversary"],valentines:["partner","occ","valentines"],mothers:["parent","","","mom"],fathers:["parent","","","dad"],grandparent:["grand"],retirement:["work","occ","retirement","coworker"],teacher:["teach"],pet:["pet"],memorial:["memory"]}[occ];
    if(F){B.set(a,"who",F[0]);if(F[3])B.set(a,"kind",F[3]);if(F[1]){a[F[1]]=F[2];a.done[F[1]]=true;}else if(occ==="mothers"||occ==="fathers"){a.occ=occ;a.done.occ=true;}}}
  else if(old&&old.a&&old.a.done){a=old.a;}
  if(occ==="holidays"||!occ&&old&&old.day){B.day=occ||old.day;const T=document.querySelector(".ad-intro");if(T){T.querySelector(".eyebrow").textContent="Christmas and Hanukkah gifts";T.querySelector("h1").textContent="Who's on your list?";T.querySelector(".lede").textContent="Take them one person at a time. A few quick questions, most of them one tap, and you'll see the books that fit, with their name in them. When one is done, go on to the next.";}}
  /* back from a book's page, their answers are still there instead of a fresh start */
  if(occ)history.replaceState(history.state,"",location.pathname+location.hash);
  if(!face)delete a.photo;else if(a.who)a.photo=true;
  if(old&&old.shown&&!occ)results(false);else render();})();
})();
