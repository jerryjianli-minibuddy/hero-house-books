/* Books a whole team gives its coach (team:true in the book's data, and in gifts.js).
   One page for each player, so the book grows and shrinks with the team. Loaded after book.js and before site.js. English only for now.
   Everything the families write or send is a spot, as in the other books made of the customer's own answers (see tools/print/README.md). */
(function(){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fill=(s,o)=>String(s==null?"":s).replace(/\{(\w+)\}/g,(m,k)=>k in o?esc(o[k]):m);
const unq=t=>String(t||"").replace(/^[\u201c"]|[\u201d"]$/g,"");
const MOST=24,LEAST=5;
const WORD=["","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty","twenty-one","twenty-two","twenty-three","twenty-four"];
/* the color, its darker shade, and the ink that reads on it */
const COLORS={"Royal blue":["#1f4fa3","#163a7a","#ffffff"],Navy:["#1d2a52","#121b38","#ffffff"],Red:["#b3232b","#84171e","#ffffff"],Maroon:["#6e1f2e","#4c1520","#ffffff"],Orange:["#c9500f","#96390a","#ffffff"],Gold:["#f0b429","#8a5a00","#23242a"],Green:["#1e6b3f","#144a2b","#ffffff"],Purple:["#55308d","#3b2064","#ffffff"],Black:["#23242a","#23242a","#ffffff"]};
const color=o=>COLORS[o.Color]||COLORS["Royal blue"];
const size=o=>Math.max(LEAST,Math.min(MOST,parseInt(o.Size,10)||12));
const vars=o=>{o.Size=String(size(o));o.Count=WORD[size(o)];return o;};

/* ---------- the spots ---------- */
const PH={chip:"Your photo"};
function spots(book){const S={cover:[],team:[],season:[],last:[]};let ph=0;const W={opt:true,open:true};
  for(let n=1;n<=MOST;n++){const d=book.players[n-1]||["","","",""];
    S.team.push({k:"f"+n,n,ratio:1,inch:5,art:true,...PH,src:d[0]?"p"+n:null,name:`Player ${n}’s photo`,note:"Leave it out and the page has a big first letter instead."},
     {k:"n"+n,n,max:24,...W,name:"First name",note:"First names only.",def:d[0]},{k:"t"+n,n,max:36,...W,name:"Their title",note:"Funny, true and kind.",def:d[1]},
     {k:"y"+n,n,max:90,...W,name:"How they earned it",note:"One line the whole team will recognize.",def:d[2]},{k:"q"+n,n,max:130,...W,name:"What they want to tell {Coach}",note:"In their own words.",def:d[3]});}
  book.spreads.flat().forEach(p=>{const A=(g,x)=>{S[g].push(x);return x.k;};
    if(p.t==="cover")p.pk=A("cover",{k:"cover",src:p.art,ratio:1,inch:6,must:true,...PH,name:"{Coach} on the cover",note:"With the kids is better than alone. A little messy is fine."});
    if(p.t==="photo"){ph++;p.pk=A("season",{k:"p"+ph,ratio:1,inch:8.75,art:true,...PH,src:p.src,name:ph===5?"The photo next to {Coach}’s title":`Photo page ${ph}`,note:ph===5?"{Coach} when nobody was posing. It fills the whole page.":"It fills the whole page."});p.wk=A("season",{k:"c"+ph,max:36,...W,name:"The words under it",note:"",def:p.cap});}
    if(p.t==="qa"){p.wk=A("season",{k:p.k,qk:"q"+p.k,max:p.big?90:260,...W,wrap:!!p.said,name:p.qr||p.q,note:p.said?"It goes on the back cover too.":"",def:unq(p.a)});p.qk=A("season",{k:"q"+p.k,max:60,opt:true,hide:true,name:"The question",note:"",def:p.qr||p.q});}
    if(p.t==="stats")p.ks=p.rows.map((r,i)=>A("season",{k:"r"+(i+1),qk:"qr"+(i+1),max:44,...W,name:r[0],note:"",def:r[1]})),p.qs=p.rows.map((r,i)=>A("season",{k:"qr"+(i+1),max:34,opt:true,hide:true,name:"What to count",note:"",def:r[0]}));
    if(p.t==="grid")p.pks=p.src.map((u,i)=>A("season",{k:p.id+(i+1),ratio:1,inch:4,art:true,...PH,src:u,name:`Snapshot ${i+1}`,note:i?"":"Up to four share a page."}));
    if(p.t==="ride"){p.wk=A("last",{k:"ride",max:220,...W,wrap:true,name:"From {Coach}’s own kid on the team",note:"If there is one. Leave it empty and the page is left out.",def:p.a});p.bk=A("last",{k:"rideby",max:24,...W,name:"Their name",note:"",def:p.by});}
    if(p.t==="letter")p.wk=A("last",{k:"letter",max:800,multi:true,...W,name:"A letter from the parents",note:"What you saw that {Coach} thinks nobody saw.",def:p.a});
    if(p.t==="teampic")p.pk=A("last",{k:"team",ratio:1.5,inch:7.4,must:true,...PH,box:"3/2",src:p.src,name:"The team picture",note:"The sideways one with everybody in it. Nobody lands in the fold."});
    if(p.t==="award"){p.wk=A("last",{k:"title",max:48,...W,name:"{Coach}’s title",note:"The last title in the book. It gets its own page.",def:p.a});p.yk=A("last",{k:"why",max:90,...W,name:"How {Coach} earned it",note:"",def:p.why});}
    if(p.t==="end")p.wk=A("last",{k:"bye",max:80,...W,name:"The last words in the book",note:"",def:p.bye});});
  S.last.sort((a,b)=>["team","title","why","letter","ride","rideby","bye"].indexOf(a.k)-["team","title","why","letter","ride","rideby","bye"].indexOf(b.k));
  return Object.entries(S).flatMap(([grp,l])=>l.map(x=>Object.assign(x,{grp})));}

/* ---------- the pages, in order ----------
   In the print file a page nobody filled in is left out. Its partner moves next to another one, so there is never a blank page in the middle,
   and a page to sign fills any gap. The printer needs 24 pages, two of which print.html adds. */
const ROOM=[["Sign here","There’s room for everybody."],["Draw the coach","Everybody gets a corner."],["One more thing","For anything that didn’t fit on your page."],["The best play","Draw it with the X’s and O’s."],["Next season","What we want to learn."],["Team doodles","No rules on this one."]];
let room=0;const SIGN=()=>{const [title,sub]=ROOM[room++%ROOM.length];return {t:"sign",title,sub};};
const used=(p,own)=>{const h=k=>own.has(k),u=k=>own.url(k);
  return p.t==="qa"||p.t==="ride"||p.t==="letter"?!!h(p.wk):p.t==="photo"?!!u(p.pk):p.t==="grid"?p.pks.some(u):p.t==="stats"?p.ks.some(h):true;};
function shape(book,o,own){const pr=!!(own&&window.HHPrintRun),n=size(o),out=[],lone=[];room=0;
  const pairs=l=>l.forEach(s=>{if(!pr||s[0].t==="back")return out.push(s);const k=s.filter(p=>used(p,own));if(k.length===2)out.push(s);
    else if(s[0].t==="award")out.push([s[0],SIGN()]);else k.forEach(p=>lone.push(p));if(lone.length===2)out.push(lone.splice(0,2));}),
   flush=()=>{if(lone.length)out.push([lone.pop(),SIGN()]);};
  const head=book.before.slice(0,-1),[st,sec]=book.before[book.before.length-1];pairs(head);
  /* the page that opens the roster is always on the right, so the first player is the turn of a page */
  if(pr&&!used(st,own))out.push([lone.length?lone.pop():SIGN(),sec]);else{flush();out.push([st,sec]);}
  const pl=Array.from({length:n},(_,i)=>({t:"player",n:i+1,d:book.players[i]||["","","",""]}));if(n%2)pl.push({t:"sign",title:"The bench",sub:"For anybody who needs more room to sign."});
  for(let i=0;i<pl.length;i+=2)out.push([pl[i],pl[i+1]]);
  const tail=book.after.findIndex(s=>s[0].t==="teampic");pairs(book.after.slice(0,tail));flush();pairs(book.after.slice(tail));
  while(pr&&(out.length-1)*2+2<24)out.splice(out.length-1,0,[SIGN(),SIGN()]);
  return Object.assign({},book,{spreads:out});}

/* ---------- page templates ---------- */
const words=(k,def,o,c,q)=>{const t=c.own.has(k),w=s=>q?`\u201c${unq(s)}\u201d`:s;return t?c.own.tap(k,w(esc(t)),o):c.own.print?"":c.own.tap(k,def?w(fill(def,o)):"+ Add",o,true);};
const head=(p,o,c)=>c.own.tap(p.qk,c.own.has(p.qk)?esc(c.own.has(p.qk)):fill(c.own.real&&p.qr||p.q,o),o);
const shot=(k,src,alt,o,c)=>{const u=c.own.url(k);if(u||(src&&!c.own.real))return c.own.photo(k,`<img src="${u?esc(u):c.base+src+".webp"}" alt="${u?"Your photo":esc(fill(alt,o))}">`,o);return c.own.print?"":c.own.photo(k,`<span class="tm-empty"></span>`,o);};
const left=c=>c.own.real&&!c.own.print;
const P={
  back(p,o,c){return `<div class="hb-back"><p class="hb-pull">${c.own.has("said")?c.own.tap("said",`\u201c${esc(unq(c.own.has("said")))}\u201d`,o):c.own.print?"Every player has a title. There was one left.":c.own.tap("said",fill(p.quote,o),o,true)}</p>${c.own.has("said")||!c.own.print?`<p class="hb-pullwho">${fill(p.who,o)}</p>`:""}<p class="hb-mark">Hero House Books</p></div>`;},
  cover(p,o,c){const T=fill(c.book.title,o);return `<div class="hb-cover${T.length>26?" long":""}"><h3 class="hb-booktitle">${T}</h3><div class="hb-window">${shot(p.pk,p.art,p.alt,o,c)}</div><p class="hb-by">${fill(p.by,o)}</p></div>`;},
  title(p,o,c){return `<div class="hb-center"><h3 class="hb-booktitle">${fill(c.book.title,o)}</h3><p class="hb-sub">${fill(p.sub,o)}</p></div>`;},
  note(p,o){return `<div class="hb-center tm-say">${p.lines.map(l=>`<p>${fill(l,o)}</p>`).join("")}</div>`;},
  last(p,o){return P.note(p,o);},
  section(p,o){return `<div class="hb-center tm-sec"><h4>${fill(p.title,o)}</h4><p>${fill(p.sub,o)}</p></div>`;},
  qa(p,o,c){return `<div class="hb-qa tm-fit${p.big?" big":""}"><p class="hb-q">${head(p,o,c)}</p><p class="hb-a">${words(p.wk,p.a,o,c,p.said)}</p></div>`;},
  photo(p,o,c){const cap=words(p.wk,p.cap,o,c);return `<figure class="hb-photo">${shot(p.pk,p.src,p.alt,o,c)}${cap&&(p.cap||c.own.has(p.wk)||left(c))?`<figcaption${p.up?' class="up"':""}>${cap}</figcaption>`:""}</figure>`;},
  stats(p,o,c){const R=p.rows.map((r,i)=>[c.own.tap(p.qs[i],c.own.has(p.qs[i])?esc(c.own.has(p.qs[i])):fill(r[0],o),o),words(p.ks[i],r[1],o,c)]).filter(r=>r[1]);return `<div class="tm-stats tm-fit"><h4>${fill(p.title,o)}</h4><dl>${R.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join("")}</dl></div>`;},
  grid(p,o,c){const ks=p.pks.map((k,i)=>[k,p.src[i]]).filter(x=>!c.own.print||c.own.url(x[0]));return `<div class="tm-grid n${ks.length}">${ks.map(x=>`<div>${shot(x[0],x[1],p.alt,o,c)}</div>`).join("")}</div>`;},
  player(p,o,c){const n=p.n,d=c.own.real?["","","",""]:p.d,nm=c.own.has("n"+n)||d[0],u=c.own.url("f"+n),A=(k,def,ask)=>{const t=c.own.has(k+n);return t?c.own.tap(k+n,esc(t),o):c.own.print?"":c.own.tap(k+n,def?esc(def):ask,o,true);};
    const why=A("y",d[2],"+ How they earned it"),q=A("q",d[3],`+ What they want to tell ${esc(o.Coach)}`),pic=u||(d[0]&&!c.own.real)?shot("f"+n,"p"+n,nm,o,c):`<span class="tm-letter" aria-hidden="true">${esc([...String(nm||"")][0]||"?")}</span>`;
    return `<div class="tm-player ${n%2?"a":"b"}"><div class="tm-pic">${u||c.own.print||(d[0]&&!c.own.real)?pic:c.own.photo("f"+n,pic,o)}</div><div class="tm-txt tm-fit"><p class="tm-name">${A("n",d[0],`+ Player ${n}’s name`)}</p><h4>${A("t",d[1],"+ Their title")}</h4>${why?`<p class="tm-why">${why}</p>`:""}${q?`<p class="tm-q">${q}</p>`:""}</div></div>`;},
  ride(p,o,c){const by=words(p.bk,p.by,o,c);return `<div class="hb-qa tm-fit"><p class="hb-q">${fill(p.q,o)}</p><p class="hb-a">${words(p.wk,p.a,o,c)}</p>${by?`<p class="tm-by">${by}</p>`:""}${left(c)&&!c.own.has(p.wk)?`<p class="tm-skip">Leave this empty and the page is left out.</p>`:""}</div>`;},
  letter(p,o,c){const t=c.own.has(p.wk);return `<div class="tm-letterpg tm-fit"><h4>${fill(p.title,o)}</h4>${(t||p.a).split(/\n+/).filter(x=>x.trim()).map(x=>`<p>${c.own.tap(p.wk,t?esc(x):fill(x,o),o,!t)}</p>`).join("")}<p class="tm-by">${fill(p.by,o)}</p></div>`;},
  teampic(p,o,c){const N=Array.from({length:size(o)},(_,i)=>c.own.has("n"+(i+1))||(c.own.real?"":(c.book.players[i]||[""])[0])).filter(Boolean);
    return `<div class="tm-team"><figure>${shot(p.pk,p.src,p.alt,o,c)}</figure><div class="tm-fit"><h4>The ${fill("{Season} {Team}",o)}</h4><p>${N.map(esc).join(", ")}${N.length?" and ":""}${esc(o.Coach)}</p></div></div>`;},
  award(p,o,c){const y=words(p.yk,p.why,o,c);return `<div class="tm-award tm-fit"><p class="tm-name">${esc(o.Coach)}</p><h4>${words(p.wk,p.a,o,c)}</h4>${y?`<p class="tm-why">${y}</p>`:""}</div>`;},
  sign(p,o){return `<div class="tm-sign"><h4>${fill(p.title,o)}</h4><p>${fill(p.sub,o)}</p></div>`;},
  end(p,o,c){const b=words(p.wk,p.bye,o,c);return `<div class="hb-center hb-end">${b?`<p>${b}</p>`:""}${p.lines.map(l=>`<p>${fill(l,o)}</p>`).join("")}<p class="hb-mark">Hero House Books</p></div>`;}
};
const noOwn={has:()=>"",url:()=>"",tap:(k,h)=>h,photo:(k,h)=>h,real:false};
function pageHtml(p,o,ctx,side){const c=Object.assign({},ctx,{own:Object.assign({},ctx.own||noOwn,{print:!!ctx.own&&!!window.HHPrintRun})}),k=color(o);
  return `<div class="hb-pg tm ${side} t-${p.t}" style="--tc:${k[0]};--td:${k[1]};--ti:${k[2]}">${P[p.t](p,o,c)}</div>`;}
/* long words shrink until they fit their part of the page; returns the smallest size used */
function fit(root){let least=1;root.querySelectorAll(".tm-fit").forEach(b=>{b.style.removeProperty("--k");for(let k=1;k>.46&&b.clientHeight&&(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1);){k-=.04;b.style.setProperty("--k",k);least=Math.min(least,k);}});return least;}

/* ---------- what a team order must have before it can print ---------- */
function check(o,own,problems,warnings){const n=size(o),no=[],nt=[],np=[],nq=[];for(let i=1;i<=n;i++){const nm=own.has("n"+i);if(!nm)no.push(i);if(!own.has("t"+i))nt.push(nm||"player "+i);if(!own.url("f"+i))np.push(nm||"player "+i);if(!own.has("q"+i))nq.push(nm||"player "+i);}
  if(no.length)problems.push(`No name for player ${no.join(", ")} (the order says ${n} players)`);if(nt.length)problems.push(`No title for ${nt.join(", ")}. Everybody on the team needs one`);if(!own.has("title"))problems.push(`${o.Coach} has no title, and the book ends on it`);
  for(let i=n+1;i<=MOST;i++)if(["n","t","y","q"].some(k=>own.has(k+i))||own.url("f"+i)){problems.push(`Player ${i}${own.has("n"+i)?` (${own.has("n"+i)})`:""} is filled in, but the order says ${n} players`);break;}
  if(np.length)warnings.push(`No photo of ${np.join(", ")}; their pages have a big first letter`);if(nq.length)warnings.push(`No words from ${nq.join(", ")}`);}

/* ---------- ideas for titles: [title, how they earned it]. Always about something good the kid does. Never size, speed, weight, looks or a mistake. ---------- */
const IDEAS=[["Captain of Loud","You could hear the cheering from the parking lot."],["Minister of Snacks","Knew the snack schedule by heart."],["Director of High Fives","Nobody left without one."],["The Wall","Nothing got by."],["The Human Vacuum","If it was loose, it was already picked up."],["Secretary of Hustle","Ran to everything, including the water."],["Chief of Good Questions","Asked the one we were all wondering about."],["Head of Morale","One joke per bad inning, on schedule."],["Most Likely to Coach You Back","Had a plan. Drew it in the dirt."],["The Engine","Still going when everybody else sat down."],["Keeper of the Water Bottles","Knew whose was whose. Nobody else did."],["First One There","Beat the coach twice."],["Last One Out","Always stayed to help carry."],["The Calm One","Two seconds left and not a blink."],["Ambassador to the Other Team","Made a friend at every game."],["One More Try","Heard “last one” and asked for another."],["The Quiet Cannon","Didn’t say much. Didn’t have to."],["Weather Reporter","Told us about every cloud."],["Best Celebration","Practiced it more than anything else."],["The Glue","Made sure nobody sat alone."],["President of the Bench","Best seat, best cheering."],["Shoelace Commissioner","Always one untied. Never the same one."],["Official Bug Finder","Every one of them got a name."],["The Surprise","Nobody saw that last play coming."]];
const BY={Baseball:[["Mayor of Second Base","Welcomed everybody who got there."],["Dandelion Inspector","Nothing in the outfield went unnoticed."],["Director of Sliding","Whether it was needed or not."]],Basketball:[["Rebound Department","Every miss came home."],["The Assist","Gave it away at just the right time."],["Buzzer’s Best Friend","Always one more shot in there."]],Soccer:[["The Whole Midfield","Was somehow everywhere."],["Goalkeeper of the Year, Every Year","Dove for all of them."],["The Extra Mile","Ran it. Then ran it again."]],Football:[["The Front Door","It was closed."],["Handoff Specialist","Never dropped the ball or a joke."],["Flag Collector","Went home with a full set."]],Hockey:[["Mayor of the Ice","Knew every inch of it."],["Zamboni’s Biggest Fan","Waved every time."],["Glove First","If it moved, it was caught."]],Volleyball:[["The Save","It was never really going to hit the floor."],["Serve and Smile","In that order."],["Got It","Said it. Meant it."]],Swimming:[["The Cannonball","Even when it was supposed to be a dive."],["Lane Four Forever","Asked for it by name."],["Relay Heart","Swam faster when it was for somebody else."]]};
BY.Softball=BY["T-ball"]=BY.Baseball;
const ideas=o=>[...(BY[o.Sport]||[]),...IDEAS];

/* ---------- the roster on the order page: one card a player ---------- */
const ask=o=>`Hi ${o.Team} families! We're making ${o.Coach} a real book to say thank you, with a page for every player. Please don't tell ${o.Coach}. I need three things from each family:\n1. One photo of your kid from this season.\n2. Their answer to this, in their own words: what do you want to tell ${o.Coach}?\n3. An idea for a funny title, like "Dandelion Inspector" or "Captain of Loud."\nIf you'd rather your kid's photo not be in it, just say so. Their page works without one.`;
function roster(g,o){return `<label class="fld tm-size"><span>Players on the team</span><select data-tm-size>${Array.from({length:MOST-LEAST+1},(_,i)=>`<option${i+LEAST===size(o)?" selected":""}>${i+LEAST}</option>`).join("")}</select></label><details class="tm-paste"><summary>Have a list of names? Paste it in</summary><textarea rows="4" id="tm-names" aria-label="The team’s first names" placeholder="Mateo&#10;Ruby&#10;Owen"></textarea><button type="button" class="btn ghost" data-tm-paste>Put them in the book</button><p class="notice" aria-live="polite"></p></details>
  <ul class="ph-cards tm-cards">${Array.from({length:MOST},(_,i)=>i+1).map(n=>{const box=(k,tag,ph)=>{const s=g.spots.find(x=>x.k===k+n);return `<label class="fld"><span>${esc(fill(s.name,{Coach:o.Coach}))}</span>${tag==="i"?`<input type="text" data-wk="${k+n}" maxlength="${s.max}" autocomplete="off">`:`<textarea data-wk="${k+n}" rows="${k==="q"?3:2}" maxlength="${s.max}"></textarea>`}</label>`;};
   return `<li class="tm-card" data-player="${n}"><details${n===1?" open":""}><summary><b>Player ${n}</b><span></span></summary><div class="tm-body"><div data-card="f${n}" class="tm-face"></div><div class="tm-in">${box("n","i")}${box("t","i")}<details class="ws-q"><summary>Give me title ideas</summary><div class="ws-more" data-ideas="${n}"></div></details>${box("y","t")}${box("q","t")}</div></div></details></li>`;}).join("")}</ul>`;}
const chips=(n,o,from)=>{const l=ideas(o),k=6,s=Array.from({length:k},(_,i)=>l[(from+i)%l.length]);return s.map(x=>`<button type="button" class="btn ghost" data-idea="${n}" data-t="${esc(x[0])}" data-y="${esc(x[1])}">${esc(x[0])}</button>`).join("")+`<button type="button" class="btn ghost tm-more" data-more="${(from+k)%l.length}">More ideas</button>`;};
/* el = the panel; o() = the names as they are now; setSize(n) = tell the page how many players there are */
function wire(el,g,o,setSize){const put=(k,v)=>HHPhotos.setWords(g.spots.find(s=>s.k===k),v),show=()=>{const N=size(o()),z=el.querySelector("[data-tm-size]");if(z)z.value=String(N);
    el.querySelectorAll("[data-player]").forEach(c=>{const n=+c.dataset.player,w=k=>HHPhotos.words(k+n).trim();c.hidden=n>N;c.querySelector("summary b").textContent=w("n")||"Player "+n;c.querySelector("summary span").textContent=w("t")||(w("n")||HHPhotos.get("f"+n)?"Needs a title":"");});};show();
  el.addEventListener("input",()=>show());document.addEventListener("hh-photo",()=>el.isConnected&&show());
  el.addEventListener("change",e=>{if(e.target.matches("[data-tm-size]")){setSize(+e.target.value);show();}});
  el.addEventListener("toggle",e=>{const b=e.target.open&&e.target.matches(".ws-q")&&e.target.querySelector("[data-ideas]");if(b&&!b.innerHTML)b.innerHTML=chips(+b.dataset.ideas,o(),(+b.dataset.ideas-1)*5%ideas(o()).length);},true);
  el.addEventListener("click",e=>{const m=e.target.closest("[data-more]"),i=e.target.closest("[data-idea]"),p=e.target.closest("[data-tm-paste]");
    if(m){const b=m.parentNode;b.innerHTML=chips(+b.dataset.ideas,o(),+m.dataset.more);b.querySelector("button").focus();}
    if(i){const n=i.dataset.idea,was=HHPhotos.words("y"+n).trim();put("t"+n,i.dataset.t);if(!was||ideas(o()).some(x=>x[1]===was))put("y"+n,i.dataset.y);i.closest("details").open=false;}
    if(p){const l=[...new Set(el.querySelector("#tm-names").value.split(/[\n,;]+/).map(x=>x.replace(/^[\s\d.#)-]+/,"").trim()).filter(Boolean))],say=p.nextElementSibling;
      if(!l.length){say.textContent="Type or paste the names first, one on each line.";return;}
      const u=l.slice(0,MOST);u.forEach((x,k)=>put("n"+(k+1),x.slice(0,24)));for(let k=u.length+1;k<=MOST;k++)put("n"+k,"");setSize(Math.max(LEAST,u.length));show();
      say.textContent=`${u.length} names are in.${l.length>MOST?` The book holds ${MOST} players, so ${l.length-MOST} didn’t fit.`:u.length<LEAST?` The book needs at least ${LEAST} players.`:""}`;}});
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
function names(o){const N=size(o),w=(k,n)=>HHPhotos.words(k+n).trim(),l=Array.from({length:N},(_,i)=>i+1),no=l.filter(n=>!w("n",n)),nt=l.filter(n=>w("n",n)&&!w("t",n));
  return `<ol class="tm-names">${l.filter(n=>w("n",n)).map(n=>`<li><b>${esc(w("n",n))}</b>${w("t",n)?` ${esc(w("t",n))}`:""}</li>`).join("")}</ol>${no.length||nt.length?`<p class="notice w">${no.length?`${no.length} of ${N} players ${no.length===1?"has":"have"} no name yet. `:""}${nt.length?`Still need a title: ${nt.map(n=>esc(w("n",n))).join(", ")}. `:""}Every player needs both before we print.</p>`:""}`;}
window.HHTeam={names,steps,spots,shape,pageHtml,fit,vars,color,size,check,ask,roster,wire,each,copies,ideas,COLORS,MAXC};
})();
