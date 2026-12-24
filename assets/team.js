/* Books a whole team gives its coach, or a whole class gives its teacher (team:true in the book's data, and in gifts.js).
   One page for each player, so the book grows and shrinks with the team. Loaded after book.js and before site.js. English only for now.
   Everything the families write or send is a spot, as in the other books made of the customer's own answers (see tools/print/README.md). */
(function(){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fill=(s,o)=>String(s==null?"":s).replace(/\{(\w+)\}/g,(m,k)=>k in o?esc(o[k]):m);
const unq=t=>String(t||"").replace(/^[\u201c"]|[\u201d"]$/g,"");
const MOST=30,LEAST=5;
const WORD=["","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty","twenty-one","twenty-two","twenty-three","twenty-four","twenty-five","twenty-six","twenty-seven","twenty-eight","twenty-nine","thirty"];
/* the color, its darker shade, and the ink that reads on it */
const COLORS={"Royal blue":["#1f4fa3","#163a7a","#ffffff"],Navy:["#1d2a52","#121b38","#ffffff"],Red:["#b3232b","#84171e","#ffffff"],Maroon:["#6e1f2e","#4c1520","#ffffff"],Orange:["#c9500f","#96390a","#ffffff"],Gold:["#f0b429","#8a5a00","#23242a"],Green:["#1e6b3f","#144a2b","#ffffff"],Purple:["#55308d","#3b2064","#ffffff"],Black:["#23242a","#23242a","#ffffff"]};
/* in Can I Tell You Something? every child has a different color, starting from the one next to the cover's */
const TURN=["Orange","Royal blue","Gold","Green","Red","Purple"];
const color=(o,b,p)=>b&&b.kind==="tell"&&p&&p.t==="player"?COLORS[TURN[(p.n+Math.max(0,TURN.indexOf(o.Color)))%TURN.length]]:COLORS[o.Color]||COLORS["Royal blue"];
/* what the group is called on the order page and in the messages */
const TEAM={one:"player",many:"players",cap:"Player",all:"team",roster:"The players",part:"The season",last:"The team picture and the last pages"},CLASS={one:"child",many:"children",cap:"Child",all:"class",roster:"The children",part:"The year",last:"The class picture and the last pages",cls:true,size:"Children in the class"},STUDIO={...CLASS,one:"student",many:"students",cap:"Student",roster:"The students",size:"Students in the class"};
/* the four kinds of coach book, and three for a teacher (max = most pages in the group, u = what the group is called; without them it is a team of up to 24). keys = what each player's card asks for, in order: [spot, longest, box, name, note]. t is always the words the page is built on.
   say = the words on the order page: what the group note says, what the counter counts, the page's heading */
const KINDS={
 titles:{keys:[["n",24,"i","First name","First names only."],["t",36,"i","Their title","Funny, true and kind."],["y",90,"t","How they earned it","One line the whole team will recognize."],["q",130,"t","What they want to tell {Coach}","In their own words."]],
  photo:{ratio:1,inch:5},need:"title",note:"A photo, a title and a line from each player. The title is the one thing every page needs.",head:"The players and the season",idea:"Give me title ideas"},
 rules:{keys:[["n",24,"i","First name","First names only."],["t",60,"i","The rule","It doesn’t have to be about the sport."],["y",110,"t","How they learned it","The way they’d say it."]],
  photo:{ratio:1,inch:2.6},need:"rule",note:"One rule from each player, the way they’d say it. Photos are a bonus.",head:"The rules and the season",idea:"Give me rule ideas"},
 home:{keys:[["n",24,"i","First name","First names only."],["t",140,"t","What happens at home","Something small that {Coach} would never see."],["y",36,"i","Who’s telling it","Like: his grandmother"]],
  photo:{ratio:1.6,inch:8.6,box:"8/5"},need:"story from home",note:"One small thing that happens at home because of {Coach}, told by whoever saw it.",head:"The stories from home"},
 story:{keys:[["n",24,"i","First name","Everybody gets a line in the story."],["t",60,"i","Their line on the list","Leave it empty and we write one."]],
  need:"",note:"The story needs everybody’s first name. That’s all. You can change the line that goes with a name.",head:"The team",idea:"Give me other lines"},
 here:{max:30,u:CLASS,keys:[["n",24,"i","First name","The name you’d call out loud."],["t",130,"t","“I was here when…”","One small thing they saw, in their words. Start with “I” to write the whole sentence yourself."],["y",32,"i","How they answer the roll","Leave it empty and the page says “Here.”"]],
  photo:{ratio:1,inch:3},need:"memory",note:"One line from each child that finishes “I was here when…” Photos are a bonus.",head:"The roll and the year",idea:"Give me ideas"},
 tell:{max:30,u:CLASS,keys:[["n",24,"i","First name","First names only."],["t",80,"t","“Can I tell you something?”","What they’d raise a hand to say. It doesn’t have to be about school."],["y",120,"t","“Also…”","The thing they’d want {Coach} to know. This one can be quiet."]],
  photo:null,need:"thing to say",note:"The thing each child would raise a hand to say, exactly the way they’d say it.",head:"What everybody wants to say",idea:"Give me ideas"}};
KINDS.again={max:30,u:STUDIO,keys:[["n",24,"i","First name","First names only."],["t",60,"i","What they worked on","A step, a song, a line, being brave. Anything they did more than once."],["y",12,"i","How many tries","A number, or a guess. Leave it empty if nobody counted."],["q",110,"t","How it went","Finished or not. “Not yet” is a good answer."]],
  photo:null,need:"thing they worked on",note:"One thing each student did again and again, and about how many tries it took.",head:"The students and the season",idea:"Give me ideas"};
const maxOf=K=>K.max||24,uOf=K=>K.u||TEAM;
const kind=b=>KINDS[b&&b.kind||"titles"];
const bookOf=g=>(window.HHBooks||{})[g.id]||{};
const PLACE={Basketball:"court",Volleyball:"court",Hockey:"rink",Swimming:"pool"};
/* what the list says about each player in the drawn story, until the family writes their own */
const ROLL=["was there first.","had a question.","had nine more questions.","brought a snack for later and ate it.","already had grass stains.","waved at everybody.","wore two different shoes.","knew a shortcut to everywhere.","had a loose tooth and showed it.","could do a cartwheel, and did.","said nothing and noticed everything.","wanted to know when the big game was.","needed to tell you about a dog.","had a plan.","had a louder plan.","was ready.","was almost ready.","found a bug and named it.","ran a lap nobody asked for.","had been practicing a wink.","saved somebody a seat.","asked if there would be sharks.","was wearing the shirt already.","got there last and got the biggest hello."];
const size=o=>Math.max(LEAST,Math.min(MOST,parseInt(o.Size,10)||12));
const vars=o=>{o.Size=String(size(o));o.Count=WORD[size(o)];o.Next=String(size(o)+1);o.Place=PLACE[o.Sport]||"field";return o;};

/* ---------- the spots ---------- */
const PH={chip:"Your photo"};
function spots(book){const S={cover:[],team:[],season:[],last:[]};let ph=0;const W={opt:true,open:true};
  const K=kind(book),U=uOf(K);
  for(let n=1;n<=maxOf(K);n++){const d=book.players[n-1]||[];
    if(K.photo)S.team.push({k:"f"+n,n,...K.photo,art:true,...PH,src:d[0]&&book.pics!=null?book.pics+"p"+n:null,name:`${U.cap} ${n}’s photo`,note:"Leave it out and the page has a big first letter instead."});
    K.keys.forEach((f,i)=>S.team.push({k:f[0]+n,n,max:f[1],...W,name:f[3],note:f[4],def:d[i]||(f[0]==="t"&&book.kind==="story"?ROLL[n-1]:"")}));}
  book.spreads.flat().forEach(p=>{const A=(g,x)=>{S[g].push(x);return x.k;};
    if(p.t==="cover"&&p.art)p.pk=A("cover",{k:"cover",src:p.art,ratio:book.kind==="home"?1.6:1,inch:book.kind==="home"?8.75:6,must:true,...PH,...(book.kind==="home"?{box:"8/5"}:{}),name:p.name||"{Coach} on the cover",note:p.note||"With the kids is better than alone. A little messy is fine."});
    if(p.t==="photo"){ph++;p.pk=A("season",{k:"p"+ph,ratio:1,inch:8.75,art:!p.must,must:!!p.must,...PH,src:p.src,name:p.name||(ph===5?"The photo next to {Coach}’s title":`Photo page ${ph}`),note:p.note||(ph===5?"{Coach} when nobody was posing. It fills the whole page.":"It fills the whole page.")});p.wk=A("season",{k:"c"+ph,max:36,...W,name:"The words under it",note:"",def:p.cap});}
    if(p.t==="qa"){p.wk=A("season",{k:p.k,qk:"q"+p.k,max:p.big?90:260,...W,wrap:!!p.said,name:p.qr||p.q,note:p.said?"It goes on the back cover too.":"",def:unq(p.a)});p.qk=A("season",{k:"q"+p.k,max:60,opt:true,hide:true,name:"The question",note:"",def:p.qr||p.q});}
    if(p.t==="stats")p.ks=p.rows.map((r,i)=>A("season",{k:"r"+(i+1),qk:"qr"+(i+1),max:44,...W,name:r[0],note:"",def:r[1]})),p.qs=p.rows.map((r,i)=>A("season",{k:"qr"+(i+1),max:34,opt:true,hide:true,name:"What to count",note:"",def:r[0]}));
    if(p.t==="grid")p.pks=p.src.map((u,i)=>A("season",{k:p.id+(i+1),ratio:1,inch:4,art:true,...PH,src:u,name:`Snapshot ${i+1}`,note:i?"":"Up to four share a page."}));
    if(p.t==="ride"){p.wk=A("last",{k:"ride",max:220,...W,wrap:true,name:"From {Coach}’s own kid on the team",note:"If there is one. Leave it empty and the page is left out.",def:p.a});p.bk=A("last",{k:"rideby",max:24,...W,name:"Their name",note:"",def:p.by});}
    if(p.t==="letter")p.wk=A("last",{k:"letter",max:800,multi:true,...W,name:"A letter from the parents",note:"What you saw that {Coach} thinks nobody saw.",def:p.a});
    if(p.t==="teampic")p.pk=A("last",{k:"team",ratio:1.5,inch:7.4,must:!p.mine,art:!!p.mine,...PH,box:"3/2",src:p.src,name:`The ${U.all} picture`,note:"The sideways one with everybody in it. Nobody lands in the fold."});
    if(p.t==="award"){p.wk=A("last",{k:"title",max:48,...W,name:{rules:"The last rule, from all of you",home:"What the families saw {Coach} do",here:"What {Coach} answers",tell:"The one thing everybody has to say",again:"The last thing the class says"}[book.kind]||"{Coach}’s title",note:{rules:"Rule {Next}. It gets its own page.",home:"The last page of the book. The thing {Coach} thinks nobody noticed.",here:"Leave it empty and we print ours.",tell:"Leave it empty and we print ours.",again:"Leave it empty and we print ours."}[book.kind]||"The last title in the book. It gets its own page.",def:p.a});p.yk=A("last",{k:"why",max:90,...W,name:{rules:"The small print under it",home:"And how they saw it",here:"The line under it",tell:"The line under it",again:"The line under it"}[book.kind]||"How {Coach} earned it",note:"",def:p.why});}
    if(p.t==="end")p.wk=A("last",{k:"bye",max:80,...W,name:"The last words in the book",note:"",def:p.bye});});
  S.last.sort((a,b)=>["team","title","why","letter","ride","rideby","bye"].indexOf(a.k)-["team","title","why","letter","ride","rideby","bye"].indexOf(b.k));
  return Object.entries(S).flatMap(([grp,l])=>l.map(x=>Object.assign(x,{grp})));}

/* ---------- the pages, in order ----------
   In the print file a page nobody filled in is left out. Its partner moves next to another one, so there is never a blank page in the middle,
   and a page to sign fills any gap. The printer needs 24 pages, two of which print.html adds. */
const ROOM=[["Sign here","There’s room for everybody."],["Draw the coach","Everybody gets a corner."],["One more thing","For anything that didn’t fit on your page."],["The best play","Draw it with the X’s and O’s."],["Next season","What we want to learn."],["Team doodles","No rules on this one."]];
const CROOM=[["Sign here","There’s room for everybody."],["Draw the teacher","Everybody gets a corner."],["Show your work","Any subject."],["A word you taught us","Spelled right, or close."],["When we’re grown","We’ll come back and tell you."],["Doodles","You always knew we were doing these."]];
let room=0,rooms=ROOM;const SIGN=()=>{const [title,sub]=rooms[room++%rooms.length];return {t:"sign",title,sub};};
const used=(p,own)=>{const h=k=>own.has(k),u=k=>own.url(k);
  return p.t==="qa"||p.t==="ride"||p.t==="letter"?!!h(p.wk):p.t==="photo"?!!u(p.pk):p.t==="grid"?p.pks.some(u):p.t==="stats"?p.ks.some(h):p.mine?!!u(p.pk):true;};
function shape(book,o,own){const pr=!!(own&&window.HHPrintRun),n=size(o),out=[],lone=[],cls=!!uOf(kind(book)).cls;room=0;rooms=cls?CROOM:ROOM;
  /* a spread for photos only shows once there is one */
  const show=l=>l.filter(s=>!s[0].mine||own&&s.some(p=>used(p,own)));
  const pairs=l=>l.forEach(s=>{if(!pr||s[0].t==="back")return out.push(s);const k=s.filter(p=>used(p,own));if(k.length===2)out.push(s);
    else if(s[0].t==="award")out.push([s[0],SIGN()]);else k.forEach(p=>lone.push(p));if(lone.length===2)out.push(lone.splice(0,2));}),
   flush=()=>{if(lone.length)out.push([lone.pop(),SIGN()]);};
  const after=show(book.after),head=book.before.slice(0,-1),[st,sec]=book.before[book.before.length-1];pairs(head);
  /* the page that opens the roster is always on the right, so the first player is the turn of a page */
  if(pr&&!used(st,own))out.push([lone.length?lone.pop():SIGN(),sec]);else{flush();out.push([st,sec]);}
  const story=book.kind==="story",pl=story?Array.from({length:Math.ceil(n/4)},(_,i)=>({t:"roll",from:i*4+1,to:Math.min(n,i*4+4)})):Array.from({length:n},(_,i)=>({t:"player",n:i+1,d:book.players[i]||["","","",""]}));
  if(pl.length%2)pl.push(story?book.rollArt:cls?{t:"sign",title:"The empty chair",sub:"For anybody who joined late, or moved away."}:{t:"sign",title:"The bench",sub:"For anybody who needs more room to sign."});
  for(let i=0;i<pl.length;i+=2)out.push([pl[i],pl[i+1]]);
  const tail=cls?after.findIndex(s=>s[1].t==="last"):after.findIndex(s=>s[0].t==="teampic");pairs(after.slice(0,tail));flush();pairs(after.slice(tail));
  while(pr&&(out.length-1)*2+2<24)out.splice(out.length-1,0,[SIGN(),SIGN()]);
  return Object.assign({},book,{spreads:out});}

/* ---------- page templates ---------- */
const words=(k,def,o,c,q)=>{const t=c.own.has(k),w=s=>q?`\u201c${unq(s)}\u201d`:s;return t?c.own.tap(k,w(esc(t)),o):c.own.print?"":c.own.tap(k,def?w(fill(def,o)):"+ Add",o,true);};
const head=(p,o,c)=>c.own.tap(p.qk,c.own.has(p.qk)?esc(c.own.has(p.qk)):fill(c.own.real&&p.qr||p.q,o),o);
const shot=(k,src,alt,o,c)=>{const u=c.own.url(k);if(u||(src&&!c.own.real))return c.own.photo(k,`<img src="${u?esc(u):c.base+src+".webp"}" alt="${u?"Your photo":esc(fill(alt,o))}">`,o);return c.own.print?"":c.own.photo(k,`<span class="tm-empty"></span>`,o);};
/* the title, with a short "Coach Dan" kept on one line */
const named=(b,o)=>{const C=fill("{Coach}",o),F=fill(b.title,o);return b.kind&&C.length<13?F.replace(C,C.replace(/ /g,"\u00a0")):F;};
const left=c=>c.own.real&&!c.own.print;
const P={
  back(p,o,c){if(p.line)return `<div class="hb-back"><p class="hb-pull">${fill(p.line,o)}</p><p class="hb-mark">Hero House Books</p></div>`;return `<div class="hb-back"><p class="hb-pull">${c.own.has("said")?c.own.tap("said",`\u201c${esc(unq(c.own.has("said")))}\u201d`,o):c.own.print?"Every player has a title. There was one left.":c.own.tap("said",fill(p.quote,o),o,true)}</p>${c.own.has("said")||!c.own.print?`<p class="hb-pullwho">${fill(p.who,o)}</p>`:""}<p class="hb-mark">Hero House Books</p></div>`;},
  cover(p,o,c){const k=c.book.kind,T=named(c.book,o);
    if(k==="rules")return `<div class="tm-rcover"><p class="tm-no">1–${size(o)+1}</p><h3 class="hb-booktitle">${T}</h3><p class="hb-by">${fill(p.by,o)}</p></div>`;
    if(k==="here")return `<div class="tm-lcover"><h3 class="hb-booktitle">${T}</h3>${list(o,c,false)}<p class="hb-by">${fill(p.by,o)}</p></div>`;
    if(k==="again")return `<div class="tm-acover tm-fit"><h3 class="hb-booktitle"><span>Again.</span><span>Again.</span><span>Again.</span>Again, ${esc(o.Coach).replace(/ /g,"\u00a0")}</h3><p class="hb-by">${fill(p.by,o)}</p></div>`;
    if(k==="tell")return `<div class="tm-tcover"><h3 class="hb-booktitle"><span>${esc(o.Coach)},</span> Can I Tell You Something?</h3><p class="hb-by">${fill(p.by,o)}</p></div>`;
    if(k==="home")return `<div class="tm-hcover">${shot(p.pk,p.art,p.alt,o,c)}</div><div class="tm-hband tm-fit"><h3 class="hb-booktitle">${T}</h3><p class="hb-by">${fill(p.by,o)}</p></div>`;
    if(k==="story")return `${art({src:p.scene,alt:p.alt},o,c,"r")}<div class="tm-scover"><h3 class="hb-booktitle">${T}</h3><p class="hb-by">${fill(p.by,o)}</p></div>`;return `<div class="hb-cover${T.length>26?" long":""}"><h3 class="hb-booktitle">${T}</h3><div class="hb-window">${shot(p.pk,p.art,p.alt,o,c)}</div><p class="hb-by">${fill(p.by,o)}</p></div>`;},
  title(p,o,c){return `<div class="hb-center"><h3 class="hb-booktitle">${named(c.book,o)}</h3><p class="hb-sub">${fill(p.sub,o)}</p></div>`;},
  note(p,o){return `<div class="hb-center tm-say">${p.lines.map(l=>`<p>${fill(l,o)}</p>`).join("")}</div>`;},
  last(p,o){return P.note(p,o);},
  list(p,o,c){return `<div class="tm-lcover in">${list(o,c,true)}</div>`;},
  chorus(p,o,c){const N=Array.from({length:size(o)},(_,i)=>c.own.has("n"+(i+1))||(c.own.real?"":(c.book.players[i]||[""])[0])).filter(Boolean);return `<div class="tm-chorus tm-fit${N.length>16?" many":""}"><ul>${N.map(n=>`<li>${fill(p.line,o)} <b>${esc(n)}</b></li>`).join("")}</ul></div>`;},
  reply(p,o){return `<div class="tm-reply"><h4>${fill(p.title,o)}</h4><i></i><i></i><i></i><i></i><i></i><i></i></div>`;},
  say(p,o,c){const N=who(o,c);return `<div class="tm-tell tm-fit">${p.lines.map(l=>`<p>${fill(l,N)}</p>`).join("")}</div>`;},
  scene(p,o,c,side){return art(p,who(o,c),c,side);},
  roll(p,o,c){const L=[];for(let n=p.from;n<=p.to;n++){const nm=c.own.has("n"+n)||(c.own.real?"":(c.book.players[n-1]||[""])[0]),t=c.own.has("t"+n),tap=(k,h,eg)=>c.own.tap(k+n,h,o,eg);
    L.push(`<li><b>${nm?tap("n",esc(nm)):c.own.print?"":tap("n",`+ ${uOf(kind(c.book)).cap} ${n}’s name`,true)}</b> ${tap("t",esc(t||ROLL[n-1]),!t&&!c.own.print)}</li>`);}
    return `<div class="tm-roll tm-fit"><ul>${L.join("")}</ul></div>`;},
  section(p,o){return `<div class="hb-center tm-sec"><h4>${fill(p.title,o)}</h4><p>${fill(p.sub,o)}</p></div>`;},
  qa(p,o,c){return `<div class="hb-qa tm-fit${p.big?" big":""}"><p class="hb-q">${head(p,o,c)}</p><p class="hb-a">${words(p.wk,p.a,o,c,p.said)}</p></div>`;},
  photo(p,o,c){const cap=words(p.wk,p.cap,o,c);return `<figure class="hb-photo">${shot(p.pk,p.src,p.alt,o,c)}${cap&&(p.cap||c.own.has(p.wk)||left(c))?`<figcaption${p.up?' class="up"':""}>${cap}</figcaption>`:""}</figure>`;},
  stats(p,o,c){const R=p.rows.map((r,i)=>[c.own.tap(p.qs[i],c.own.has(p.qs[i])?esc(c.own.has(p.qs[i])):fill(r[0],o),o),words(p.ks[i],r[1],o,c)]).filter(r=>r[1]);return `<div class="tm-stats tm-fit"><h4>${fill(p.title,o)}</h4><dl>${R.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join("")}</dl></div>`;},
  grid(p,o,c){const ks=p.pks.map((k,i)=>[k,p.src[i]]).filter(x=>!c.own.print||c.own.url(x[0]));return `<div class="tm-grid n${ks.length}">${ks.map(x=>`<div>${shot(x[0],x[1],p.alt,o,c)}</div>`).join("")}</div>`;},
  player(p,o,c){if(c.book.kind)return card2(p,o,c);const n=p.n,d=c.own.real?["","","",""]:p.d,nm=c.own.has("n"+n)||d[0],u=c.own.url("f"+n),A=(k,def,ask)=>{const t=c.own.has(k+n);return t?c.own.tap(k+n,esc(t),o):c.own.print?"":c.own.tap(k+n,def?esc(def):ask,o,true);};
    const why=A("y",d[2],"+ How they earned it"),q=A("q",d[3],`+ What they want to tell ${esc(o.Coach)}`),pic=u||(d[0]&&!c.own.real)?shot("f"+n,"p"+n,nm,o,c):`<span class="tm-letter" aria-hidden="true">${esc([...String(nm||"")][0]||"?")}</span>`;
    return `<div class="tm-player ${n%2?"a":"b"}"><div class="tm-pic">${u||c.own.print||(d[0]&&!c.own.real)?pic:c.own.photo("f"+n,pic,o)}</div><div class="tm-txt tm-fit"><p class="tm-name">${A("n",d[0],`+ ${uOf(kind(c.book)).cap} ${n}’s name`)}</p><h4>${A("t",d[1],"+ Their title")}</h4>${why?`<p class="tm-why">${why}</p>`:""}${q?`<p class="tm-q">${q}</p>`:""}</div></div>`;},
  ride(p,o,c){const by=words(p.bk,p.by,o,c);return `<div class="hb-qa tm-fit"><p class="hb-q">${fill(p.q,o)}</p><p class="hb-a">${words(p.wk,p.a,o,c)}</p>${by?`<p class="tm-by">${by}</p>`:""}${left(c)&&!c.own.has(p.wk)?`<p class="tm-skip">Leave this empty and the page is left out.</p>`:""}</div>`;},
  letter(p,o,c){const t=c.own.has(p.wk);return `<div class="tm-letterpg tm-fit"><h4>${fill(p.title,o)}</h4>${(t||p.a).split(/\n+/).filter(x=>x.trim()).map(x=>`<p>${c.own.tap(p.wk,t?esc(x):fill(x,o),o,!t)}</p>`).join("")}<p class="tm-by">${fill(p.by,o)}</p></div>`;},
  teampic(p,o,c){const N=Array.from({length:size(o)},(_,i)=>c.own.has("n"+(i+1))||(c.own.real?"":(c.book.players[i]||[""])[0])).filter(Boolean);
    return `<div class="tm-team"><figure>${shot(p.pk,p.src,p.alt,o,c)}</figure><div class="tm-fit"><h4>${uOf(kind(c.book)).cls?fill("{Team}, {Season}",o):`The ${fill("{Season} {Team}",o)}`}</h4><p>${N.map(esc).join(", ")}${N.length?" and ":""}${esc(o.Coach)}</p></div></div>`;},
  award(p,o,c){if(p.ours){const w=(k,d)=>c.own.has(k)||!c.own.print?words(k,d,o,c):fill(d,o);return `<div class="tm-award tm-fit">${p.call?`<p class="tm-call">${esc(o.Coach)}?</p>`:""}<h4>${w(p.wk,p.a)}</h4><p class="tm-why">${w(p.yk,p.why)}</p></div>`;}
    const y=words(p.yk,p.why,o,c);return `<div class="tm-award tm-fit"><p class="tm-name">${c.book.kind==="rules"?`Rule ${o.Next}`:esc(o.Coach)}</p><h4>${words(p.wk,p.a,o,c)}</h4>${y?`<p class="tm-why">${y}</p>`:""}</div>`;},
  sign(p,o){return `<div class="tm-sign"><h4>${fill(p.title,o)}</h4><p>${fill(p.sub,o)}</p></div>`;},
  end(p,o,c){const b=words(p.wk,p.bye,o,c);return `<div class="hb-center hb-end">${b?`<p>${b}</p>`:""}${p.lines.map(l=>`<p>${fill(l,o)}</p>`).join("")}<p class="hb-mark">Hero House Books</p></div>`;}
};
/* a drawn page of the story. The picture is gray; -c.webp marks what the coach wears and carries, and takes the team's color. wide = one 2:1 picture across both pages */
function art(p,o,c,side){const b=c.base+p.src,w=p.wide?" w"+p.wide:"",u=esc(b);
  return `<div class="tm-art${w}${p.band?" band":""}"><img src="${u}.webp" alt="${esc(fill(p.alt||"",o))}"><i style="-webkit-mask-image:url('${u}-c.webp');mask-image:url('${u}-c.webp')"></i></div>${p.lines?`<div class="tm-on ${p.band?"b":p.at||"t"}">${p.lines.map(l=>`<p>${fill(l,o)}</p>`).join("")}</div>`:""}`;}
/* {P1} to {P10}: the players' names in order. Ours until the first name is typed, then only theirs, starting over on a small team */
function who(o,c){const l=[];for(let n=1;n<=size(o);n++){const w=c.own.has("n"+n);if(w)l.push(w);}
  const N=l.length?l:c.own.print?[]:c.book.players.map(p=>p[0]).slice(0,size(o)),r=Object.assign({},o);for(let i=1;i<=10&&N.length;i++)r["P"+i]=N[(i-1)%N.length];return r;}
/* one player's page in Coach's Rules and in Coach, You Should See Them at Home */
function card2(p,o,c){const n=p.n,ex=!c.own.real,d=ex?p.d:[],nm=c.own.has("n"+n)||d[0]||"",u=c.own.url("f"+n),A=(k,def,ask)=>{const t=c.own.has(k+n);return t?c.own.tap(k+n,esc(c.book.kind==="here"&&k==="t"||c.book.kind==="tell"&&k==="y"?low(t):t),o):c.own.print?"":c.own.tap(k+n,def?esc(def):ask,o,true);};
  const has=u||(ex&&d[0]&&c.book.pics!=null),name=A("n",d[0],`+ ${uOf(kind(c.book)).cap} ${n}’s name`),letter=`<span class="tm-letter" aria-hidden="true">${esc([...nm][0]||"?")}</span>`,pic=has?shot("f"+n,(c.book.pics||"")+"p"+n,nm,o,c):c.own.print||!kind(c.book).photo?letter:c.own.photo("f"+n,letter,o);
  if(c.book.kind==="rules"){const how=A("y",d[2],"+ How they learned it");return `<div class="tm-rule"><p class="tm-no">${n}</p><div class="tm-rtxt tm-fit"><h4>${A("t",d[1],"+ The rule")}</h4>${how?`<p class="tm-q">${how}</p>`:""}</div><div class="tm-sig">${has||!c.own.print?`<div class="tm-pic">${pic}</div>`:""}<p class="tm-name">${name}</p></div></div>`;}
  if(c.book.kind==="here"){const t=c.own.has("t"+n)||d[1]||"";
    return `<div class="tm-here${has?" pic":""}"><p class="tm-no">${n}</p><div class="tm-ltxt tm-fit"><h4>${name}${nm?"?":""}</h4><p class="tm-ans">${A("y",d[2]||"Here.","Here.")||"Here."}</p><p class="tm-mem">${/^I\b/.test(t)?"":"I was here when "}${A("t",d[1],"+ what happened")}</p></div>${has?`<div class="tm-pic">${pic}</div>`:c.own.print||ex?"":`<div class="tm-pic add">${c.own.photo("f"+n,`<span class="tm-empty"></span>`,o)}</div>`}</div>`;}
  if(c.book.kind==="again"){const num=c.own.has("y"+n)||d[2]||"",dg=/^[\d,]+\+?$/.test(num),y=A("y",d[2],"+ How many tries"),q=A("q",d[3],"+ How it went");
    return `<div class="tm-again tm-fit">${y?`<p class="tm-try${dg?"":" w"}">${y}${dg?`<small>${num==="1"?"try":"tries"}</small>`:""}</p>`:""}<h4>${A("t",d[1],"+ What they worked on")}</h4>${q?`<p class="tm-q">${q}</p>`:""}<p class="tm-name">${name}</p></div>`;}
  if(c.book.kind==="tell"){const al=A("y",d[2],"+ What they’d want you to know");return `<div class="tm-tellpg tm-fit"><h4>${A("t",d[1],"+ What they’d raise a hand to say")}</h4>${al?`<p class="tm-also"><span>Also,</span> ${al}</p>`:""}<p class="tm-name">${name}</p></div>`;}
  const by=A("y",d[2],"+ who’s telling it");return `<div class="tm-home"><div class="tm-pic">${pic}</div><div class="tm-htxt tm-fit"><p class="tm-what">${A("t",d[1],"+ What happens at home")}</p><p class="tm-name"><b>${name}</b>${by?`, told by ${by}`:""}</p></div></div>`;}
/* a sentence that carries on from ours starts small: "I was here when The bus came" */
const low=t=>String(t).replace(/^(The|We|You|A|An|It|It[’']s|My|Our|Your|Everybody|Everyone|Somebody|Someone|Nobody|There|He|She|They|One|Thank|When)\b/,w=>w.toLowerCase());
/* the class list with its check boxes. all = the teacher is checked off too: only on the last pages */
function list(o,c,all){const N=Array.from({length:size(o)},(_,i)=>c.own.has("n"+(i+1))||(c.own.real?"":(c.book.players[i]||[""])[0])),li=(n,on)=>`<li class="${on?"on":""}"><i></i><span>${esc(n)||"&nbsp;"}</span></li>`;
  return `<div class="tm-list tm-fit${N.length>20?" many":""}"><ol style="--n:${Math.ceil(N.length/(N.length>20?3:2))}">${N.map(n=>li(n,true)).join("")}</ol><ul>${li(o.Coach,all)}</ul></div>`;}
const noOwn={has:()=>"",url:()=>"",tap:(k,h)=>h,photo:(k,h)=>h,real:false};
function pageHtml(p,o,ctx,side){const c=Object.assign({},ctx,{own:Object.assign({},ctx.own||noOwn,{print:!!ctx.own&&!!window.HHPrintRun})}),k=color(o,ctx.book,p);
  return `<div class="hb-pg tm k-${ctx.book.kind||"titles"} ${side} t-${p.t}" style="--tc:${k[0]};--td:${k[1]};--ti:${k[2]}">${P[p.t](p,o,c,side)}</div>`;}
/* the paper of the printed cover sheet, behind both boards */
const coverInk=(b,o)=>b.kind==="rules"||b.kind==="story"||b.kind==="here"?"#f6f0e2":b.kind==="home"?color(o)[1]:color(o)[0];
/* long words shrink until they fit their part of the page; returns the smallest size used */
function fit(root){let least=1;root.querySelectorAll(".tm-fit").forEach(b=>{b.style.removeProperty("--k");for(let k=1;k>.46&&b.clientHeight&&(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1);){k-=.04;b.style.setProperty("--k",k);least=Math.min(least,k);}});return least;}

/* ---------- what a team order must have before it can print ---------- */
function check(o,own,problems,warnings,g){const K=kind(bookOf(g)),story=!K.need,U=uOf(K),cls=!!U.cls;const n=size(o),no=[],nt=[],np=[],nq=[];for(let i=1;i<=n;i++){const nm=own.has("n"+i);if(!nm)no.push(i);if(K.need&&!own.has("t"+i))nt.push(nm||U.one+" "+i);if(K.photo&&!own.url("f"+i))np.push(nm||U.one+" "+i);if(!own.has((K.keys[3]||K.keys[2]||["n"])[0]+i))nq.push(nm||U.one+" "+i);}
  if(no.length)problems.push(`No name for ${U.one} ${no.join(", ")} (the order says ${n} ${U.many})`);if(nt.length)problems.push(`No ${K.need} for ${nt.join(", ")}. Everybody on the list needs one`);if(cls&&!own.has("title"))warnings.push("The last page has our words, because nobody changed them");if(!story&&!cls&&!own.has("title"))problems.push(K===KINDS.titles?`${o.Coach} has no title, and the book ends on it`:"The last page, the one for the coach, is empty");
  for(let i=n+1;i<=MOST;i++)if(["n","t","y","q"].some(k=>own.has(k+i))||own.url("f"+i)){problems.push(`${U.cap} ${i}${own.has("n"+i)?` (${own.has("n"+i)})`:""} is filled in, but the order says ${n} ${U.many}`);break;}
  if(np.length&&!cls)warnings.push(`No photo of ${np.join(", ")}; their pages have a big first letter`);if(nq.length&&K!==KINDS.here)warnings.push(`${K===KINDS.home?"Nobody is named as telling it for":"No words from"} ${nq.join(", ")}`);}

/* ---------- ideas for titles: [title, how they earned it]. Always about something good the kid does. Never size, speed, weight, looks or a mistake. ---------- */
const IDEAS=[["Captain of Loud","You could hear the cheering from the parking lot."],["Minister of Snacks","Knew the snack schedule by heart."],["Director of High Fives","Nobody left without one."],["The Wall","Nothing got by."],["The Human Vacuum","If it was loose, it was already picked up."],["Secretary of Hustle","Ran to everything, including the water."],["Chief of Good Questions","Asked the one we were all wondering about."],["Head of Morale","One joke per bad inning, on schedule."],["Most Likely to Coach You Back","Had a plan. Drew it in the dirt."],["The Engine","Still going when everybody else sat down."],["Keeper of the Water Bottles","Knew whose was whose. Nobody else did."],["First One There","Beat the coach twice."],["Last One Out","Always stayed to help carry."],["The Calm One","Two seconds left and not a blink."],["Ambassador to the Other Team","Made a friend at every game."],["One More Try","Heard “last one” and asked for another."],["The Quiet Cannon","Didn’t say much. Didn’t have to."],["Weather Reporter","Told us about every cloud."],["Best Celebration","Practiced it more than anything else."],["The Glue","Made sure nobody sat alone."],["President of the Bench","Best seat, best cheering."],["Shoelace Commissioner","Always one untied. Never the same one."],["Official Bug Finder","Every one of them got a name."],["The Surprise","Nobody saw that last play coming."]];
const BY={Baseball:[["Mayor of Second Base","Welcomed everybody who got there."],["Dandelion Inspector","Nothing in the outfield went unnoticed."],["Director of Sliding","Whether it was needed or not."]],Basketball:[["Rebound Department","Every miss came home."],["The Assist","Gave it away at just the right time."],["Buzzer’s Best Friend","Always one more shot in there."]],Soccer:[["The Whole Midfield","Was somehow everywhere."],["Goalkeeper of the Year, Every Year","Dove for all of them."],["The Extra Mile","Ran it. Then ran it again."]],Football:[["The Front Door","It was closed."],["Handoff Specialist","Never dropped the ball or a joke."],["Flag Collector","Went home with a full set."]],Hockey:[["Mayor of the Ice","Knew every inch of it."],["Zamboni’s Biggest Fan","Waved every time."],["Glove First","If it moved, it was caught."]],Volleyball:[["The Save","It was never really going to hit the floor."],["Serve and Smile","In that order."],["Got It","Said it. Meant it."]],Swimming:[["The Cannonball","Even when it was supposed to be a dive."],["Lane Four Forever","Asked for it by name."],["Relay Heart","Swam faster when it was for somebody else."]]};
BY.Softball=BY["T-ball"]=BY.Baseball;
/* rules a kid might have learned: [rule, how]. */
const RULES=[["Say hi to the other team.","You said it first."],["If you’re early, help carry.","If you’re late, help carry more."],["Ask the question.","Somebody else had the same one."],["Everybody gets a turn.","Even when it’s close."],["Say their name when you pass.","It works at lunch, too."],["Drink water before you’re thirsty.","I still forget this one."],["Clap for the other side’s good ones.","Some of them were really good."],["Nobody sits alone.","There’s always room on the bench."],["Try it the wrong way once.","Then we know."],["Shake it off.","You have to really shake."],["Look up.","That’s where everybody is."],["The last one in turns off the lights.","It was always you."],["Sorry is one word.","You don’t need the rest of the speech."],["Tie them before you run.","I know, I know."],["Be somebody’s good luck.","It’s mostly standing near them."],["You can be nervous and go anyway.","You told me you were, too."]];
/* ways to finish "I was here when…" and things a hand goes up for. The second one is empty: that part only the child knows */
const HERE=["we laughed and couldn’t stop.","you read the last chapter.","something got loose in the classroom.","the power went out.","you did the voice.","it finally made sense.","we had a different teacher and missed you.","you danced.","somebody new came and you made room.","it snowed.","I read out loud and my voice didn’t shake.","the experiment worked too well.","you forgot, and we reminded you.","we all sang it.","you told us about when you were little.","I was having a bad day and you knew."];
const TELL=["I have a loose tooth.","It’s not really a question.","My dog knows my name.","I forgot what I was going to say.","My cousin can drive.","I had a dream and you were in it.","We’re having pancakes for dinner.","I can almost whistle.","Something funny happened on the way here.","My grandma says hi.","I finished the book.","I know a really long word.","I’m wearing two pairs of socks.","I made up a joke.","I saw you at the store.","I like your sweater."];
const AGAIN={Dance:["The spin","Pointing my toes","Left and right","The big jump","Counting to eight"],Music:["The middle part","Both hands at once","Reading the notes","The high one","Keeping time"],Theater:["My one line","Being loud enough","Not laughing","Crying on purpose","Finding my light"],Gymnastics:["The cartwheel","The beam","Sticking the landing","The bridge","The handstand"],"Martial arts":["The bow","The high kick","Standing still","Falling the right way","The first form"],Art:["Hands","The first line","Mixing the right green","Leaving it alone","Drawing what I see"]};
const EVERY=["Walking out on stage","Being in the front","Waiting my turn","Not giving up on it","Starting over","The hard part","Practicing at home","Looking up"];
const ideas=(o,g)=>g&&bookOf(g).kind==="again"?[...(AGAIN[o.Lesson]||[]),...EVERY].map(x=>[x,""]):g&&bookOf(g).kind==="here"?HERE.map(x=>[x,""]):g&&bookOf(g).kind==="tell"?TELL.map(x=>[x,""]):g&&bookOf(g).kind==="rules"?RULES:g&&bookOf(g).kind==="story"?ROLL.map(x=>[x,""]):[...(BY[o.Sport]||[]),...IDEAS];

/* ---------- the roster on the order page: one card a player ---------- */
const ask=(o,g)=>{const k=g&&bookOf(g).kind,hi=`Hi ${o.Team} families! We're making ${o.Coach} a real book to say thank you. Please don't tell ${o.Coach}. `,no=`\nIf you'd rather your kid's photo not be in it, just say so. Their page works without one.`;
  const ch=`Hi ${o.Team} families! We're making ${o.Coach} a real book from the whole class to say thank you. Please don't tell ${o.Coach}. `;
  if(k==="here")return `${ch}It's the class taking attendance one last time, and every child gets a page. Please ask your child and send me:\n1. Finish this sentence: "I was here when..." Small is good, like "I was here when the caterpillar got out."\n2. How they answer when their name is called. "Here," "Present," a wave, anything.\n3. A photo, if you'd like one on the page. It's fine without.`;
  if(k==="again")return `Hi ${o.Team} families! We're making ${o.Coach} a real book from the whole class to say thank you. Please don't tell ${o.Coach}. Every student gets a page about something they did again and again. Please ask and send me:\n1. One thing you worked on this season. A step, a song, or just walking out on stage.\n2. About how many tries it took. A guess is fine.\n3. How it went. "Not yet" is a good answer.`;
  if(k==="tell")return `${ch}Every child gets a page for one last raised hand. Please ask your child and send me, exactly the way they say it:\n1. If you could raise your hand right now and tell ${o.Coach} something, what would it be? It doesn't have to be about school.\n2. Is there anything else you'd want ${o.Coach} to know?`;
  if(k==="rules")return `${hi}Every kid gets a page with one rule they learned from ${o.Coach}. Please ask your kid and send me:\n1. One rule they learned from ${o.Coach}. It doesn't have to be about the sport.\n2. How they learned it, in their own words.\n3. A photo from this season, if you have one.${no}`;
  if(k==="home")return `${hi}Every family gets a page about what ${o.Coach} never gets to see. Please send me:\n1. One small thing your kid does at home because of ${o.Coach}. Small is good.\n2. Who's telling it, like "her dad" or "his grandmother."\n3. A photo of your kid at home. It doesn't have to be a good one.${no}`;
  if(k==="story")return `${hi}It's a story with every kid's name in it. Please send me your kid's first name, spelled the way you spell it.`;
  return `Hi ${o.Team} families! We're making ${o.Coach} a real book to say thank you, with a page for every player. Please don't tell ${o.Coach}. I need three things from each family:\n1. One photo of your kid from this season.\n2. Their answer to this, in their own words: what do you want to tell ${o.Coach}?\n3. An idea for a funny title, like "Dandelion Inspector" or "Captain of Loud."\nIf you'd rather your kid's photo not be in it, just say so. Their page works without one.`;};
function roster(g,o){const K=kind(bookOf(g)),U=uOf(K),st=!K.photo;return `<label class="fld tm-size"><span>${U.cls?U.size:"Players on the team"}</span><select data-tm-size>${Array.from({length:maxOf(K)-LEAST+1},(_,i)=>`<option${i+LEAST===size(o)?" selected":""}>${i+LEAST}</option>`).join("")}</select></label><details class="tm-paste"><summary>Have a list of names? Paste it in</summary><textarea rows="4" id="tm-names" aria-label="The ${U.all}’s first names" placeholder="Mateo&#10;Ruby&#10;Owen"></textarea><button type="button" class="btn ghost" data-tm-paste>Put them in the book</button><p class="notice" aria-live="polite"></p></details>
  <ul class="ph-cards tm-cards">${Array.from({length:maxOf(K)},(_,i)=>i+1).map(n=>{const box=(k,tag,ph)=>{const s=g.spots.find(x=>x.k===k+n);return `<label class="fld"><span>${esc(fill(s.name,{Coach:o.Coach}))}</span>${tag==="i"?`<input type="text" data-wk="${k+n}" maxlength="${s.max}" autocomplete="off">`:`<textarea data-wk="${k+n}" rows="${k==="q"?3:2}" maxlength="${s.max}"></textarea>`}</label>`;};
   return `<li class="tm-card" data-player="${n}"><details${n===1?" open":""}><summary><b>${U.cap} ${n}</b><span></span></summary><div class="tm-body${st?" nopic":""}">${st?"":`<div data-card="f${n}" class="tm-face"></div>`}<div class="tm-in">${K.keys.map(f=>box(f[0],f[2])+(f[0]==="t"&&K.idea?`<details class="ws-q"><summary>${K.idea}</summary><div class="ws-more" data-ideas="${n}"></div></details>`:"")).join("")}</div></div></details></li>`;}).join("")}</ul>`;}
const chips=(n,o,from,g)=>{const l=ideas(o,g),k=6,s=Array.from({length:k},(_,i)=>l[(from+i)%l.length]);return s.map(x=>`<button type="button" class="btn ghost" data-idea="${n}" data-t="${esc(x[0])}" data-y="${esc(x[1])}">${esc(x[0])}</button>`).join("")+`<button type="button" class="btn ghost tm-more" data-more="${(from+k)%l.length}">More ideas</button>`;};
/* el = the panel; o() = the names as they are now; setSize(n) = tell the page how many players there are */
function wire(el,g,o,setSize){const need=kind(bookOf(g)).need,U=uOf(kind(bookOf(g)));const put=(k,v)=>HHPhotos.setWords(g.spots.find(s=>s.k===k),v),show=()=>{const N=size(o()),z=el.querySelector("[data-tm-size]");if(z)z.value=String(N);
    el.querySelectorAll("[data-player]").forEach(c=>{const n=+c.dataset.player,w=k=>HHPhotos.words(k+n).trim();c.hidden=n>N;c.querySelector("summary b").textContent=w("n")||U.cap+" "+n;c.querySelector("summary span").textContent=w("t")||(need&&(w("n")||HHPhotos.get("f"+n))?`Needs a ${need}`:"");});};show();
  el.addEventListener("input",()=>show());document.addEventListener("hh-photo",()=>el.isConnected&&show());
  el.addEventListener("change",e=>{if(e.target.matches("[data-tm-size]")){setSize(+e.target.value);show();}});
  el.addEventListener("toggle",e=>{const b=e.target.open&&e.target.matches(".ws-q")&&e.target.querySelector("[data-ideas]");if(b&&!b.innerHTML)b.innerHTML=chips(+b.dataset.ideas,o(),(+b.dataset.ideas-1)*5%ideas(o(),g).length,g);},true);
  el.addEventListener("click",e=>{const m=e.target.closest("[data-more]"),i=e.target.closest("[data-idea]"),p=e.target.closest("[data-tm-paste]");
    if(m){const b=m.parentNode;b.innerHTML=chips(+b.dataset.ideas,o(),+m.dataset.more,g);b.querySelector("button").focus();}
    if(i){const n=i.dataset.idea,was=HHPhotos.words("y"+n).trim();put("t"+n,i.dataset.t);if(i.dataset.y&&(!was||ideas(o(),g).some(x=>x[1]===was)))put("y"+n,i.dataset.y);i.closest("details").open=false;}
    if(p){const l=[...new Set(el.querySelector("#tm-names").value.split(/[\n,;]+/).map(x=>x.replace(/^[\s\d.#)-]+/,"").trim()).filter(Boolean))],say=p.nextElementSibling;
      if(!l.length){say.textContent="Type or paste the names first, one on each line.";return;}
      const M=maxOf(kind(bookOf(g))),u=l.slice(0,M);u.forEach((x,k)=>put("n"+(k+1),x.slice(0,24)));for(let k=u.length+1;k<=M;k++)put("n"+k,"");setSize(Math.max(LEAST,u.length));show();
      say.textContent=`${u.length} names are in.${l.length>M?` The book holds ${M} ${U.many}, so ${l.length-M} didn’t fit.`:u.length<LEAST?` The book needs at least ${LEAST} ${U.many}.`:""}`;}});
  return show;}

/* ---------- team copies: the more families want one, the less each costs. Every extra copy gets the lower price, and it's the same book in the same box. ---------- */
const MAXC=60;
const each=(g,n)=>g.bulk.reduce((p,t)=>n>=t[0]?t[1]:p,g.bulk[0][1]);
const tiers=g=>g.bulk.map((t,i)=>[g.bulk[i+1]?`${t[0]} to ${g.bulk[i+1][0]-1}`:`${t[0]} or more`,t[1],t[0]]);
function copies(g,o,n,money,name,base){const e=each(g,n),tot=base+e*n,N=size(o),next=g.bulk.find(t=>t[0]>n),all=base+each(g,N)*N;
  return `<legend>Copies for the families</legend><p class="notice">The same book, so every kid keeps the season too. All copies ship free in one box to you, to hand out at the party.</p>
   <div class="tm-step"><button type="button" class="btn ghost" data-fam="${Math.max(0,n-1)}" aria-label="One copy fewer"${n?"":" disabled"}>−</button><label><input type="number" inputmode="numeric" min="0" max="${MAXC}" value="${n}" id="${name}" aria-label="Copies for families"><span>${n===1?"copy":"copies"}</span></label><button type="button" class="btn ghost" data-fam="${Math.min(MAXC,n+1)}" aria-label="One copy more"${n<MAXC?"":" disabled"}>+</button><button type="button" class="btn ghost tm-all" data-fam="${N}" aria-pressed="${n===N}">One for each of ${N} families</button></div>
   <table class="tm-tiers"><thead><tr><th scope="col">Family copies</th><th scope="col">Each</th></tr></thead><tbody>${tiers(g).map(t=>`<tr${n&&t[1]===e?' class="on" aria-current="true"':""}><td>${t[0]}</td><td>${money(t[1])}</td></tr>`).join("")}</tbody></table>
   <p class="pair-total">${n?`<b>${money(tot)} for ${n+1} books:</b> ${money(base)} for ${esc(o.Coach)}’s and ${money(e)} for each family copy.${next&&next[0]-n<=3?` ${next[0]-n===1?"One more copy brings":`${next[0]-n} more copies bring`} every one down to ${money(next[1])}.`:""}`:`<b>${money(base)} for ${esc(o.Coach)}’s book.</b> Split by ${N} families, that’s about ${money(Math.ceil(base/N*100)/100)} each.`}</p>
   ${n>=N?`<p class="notice">Split by ${N} families, it’s about ${money(Math.ceil(tot/N*100)/100)} each. That covers ${esc(o.Coach)}’s book and a copy for every family.</p>`:`<p class="notice">If all ${N} families take one, it’s ${money(all)}, or about ${money(Math.ceil(all/N*100)/100)} a family with ${esc(o.Coach)}’s book covered.</p>`}`;}
/* the - and + buttons, "one for each family" and typing a number. The box is drawn again after each, so the same button gets the focus back. */
function steps(box,get,set){box.addEventListener("click",e=>{const b=e.target.closest(".tm-step [data-fam]");if(!b)return;const at=[...b.parentNode.querySelectorAll("[data-fam]")].indexOf(b);set(+b.dataset.fam);const f=box.querySelectorAll(".tm-step [data-fam]")[at];if(f&&!f.disabled)f.focus({preventScroll:true});});
  box.addEventListener("change",e=>{if(e.target.matches(".tm-step input"))set(e.target.value);});}
/* the whole team's names to read out loud, and who still needs a name or a title */
function names(o,g){const need=kind(bookOf(g)).need,U=uOf(kind(bookOf(g)));const N=size(o),w=(k,n)=>HHPhotos.words(k+n).trim(),l=Array.from({length:N},(_,i)=>i+1),no=l.filter(n=>!w("n",n)),nt=need?l.filter(n=>w("n",n)&&!w("t",n)):[];
  return `<ol class="tm-names">${l.filter(n=>w("n",n)).map(n=>`<li><b>${esc(w("n",n))}</b>${w("t",n)?` ${esc(w("t",n))}`:""}</li>`).join("")}</ol>${no.length||nt.length?`<p class="notice w">${no.length?`${no.length} of ${N} ${U.many} ${no.length===1?"has":"have"} no name yet. `:""}${nt.length?`Still need a ${need}: ${nt.map(n=>esc(w("n",n))).join(", ")}. `:""}${need?`Every ${U.one} needs a name and a ${need} before we print.`:`Every ${U.one} needs a name before we print.`}</p>`:""}`;}
window.HHTeam={kind:g=>kind(bookOf(g)),say:g=>uOf(kind(bookOf(g))),coverInk,names,steps,spots,shape,pageHtml,fit,vars,color,size,check,ask,roster,wire,each,copies,ideas,COLORS,MAXC};
})();
