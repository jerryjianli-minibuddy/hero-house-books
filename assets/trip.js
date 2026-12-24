/* "The Delgados vs. the Ocean": a family's own trip photos become a comic book, told like a legend (Jian, Dec 23, 2026).
   Everything happens in this browser: toon.js paints the photos, trip-lines.js has the words, this file lays out the pages. Nothing is uploaded.
   state S: Family, foe, foeName, forgot, wrong, heroes [{name,title}], shots [{id,file,url,w,h,map,t,tag,who,line,own,sfx,bub,faces,hand,fx,fy,z,big,at}]
   faces are where people look out of the photo; crops, captions, bubbles and sounds keep clear of them (find, place, spot). */
(function(){
if(document.body.dataset.page!=="trip")return;
const W=window.HHTripLines,app=document.getElementById("app"),$=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MOST=40,KEEP=14*864e5,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const blank=()=>({Family:"",foe:"ocean",foeName:"",forgot:"sunscreen",wrong:"none",heroes:[{name:"",title:W.titles[0]},{name:"",title:W.titles[1]}],shots:[]});
const SAMPLE=window.HHTripSample||null;
let S=blank(),mine=false,spread=0,pages=[],busy=0;
/* ---- words ---- */
const foe=s=>W.foes.find(f=>f.id===s.foe)||W.foes[0],foeName=s=>s.foe==="own"?(s.foeName.trim()||"the Unknown"):foe(s).name;
const crew=s=>{const l=s.heroes.filter(h=>h.name.trim());return l.length?l:[{name:"our hero",title:W.titles[0]}];};
const family=s=>s.Family.trim().replace(/^the\s+/i,"")||"Heroes";
const up1=t=>t.replace(/(^\s*|[.!?]\s+)([“"‘(]?)([a-z])/g,(m,a,q,b)=>a+q+b.toUpperCase());
function say(t,s,who){const c=crew(s),a=c[who]||c[0],b=c.find(h=>h!==a);
  return t.replace(/\{(\w+)\}/g,(m,k)=>({Family:family(s),foe:foeName(s),forgot:s.forgot||"map",A:a.name.trim(),T:a.title,B:b?b.name.trim():"",n:W.nums[c.length]||String(c.length)}[k]??m));}
/* the lines a photo may have, best first */
function bank(p,s){const f=foe(s),one=crew(s).length<2,g=(W.tags.find(t=>t.id===p.tag)||{l:[]}).l;
  const l=p.tag==="big"?[f.big]:p.tag==="wrong"?[W.wrong.find(w=>w.id===s.wrong).l]:p.tag==="arrive"?f.arrive.concat(g):p.tag==="home"?f.home.concat(g):g;
  return l.filter(t=>!(one&&/\{B\}|\{n\}/.test(t)));}
/* no line twice in a book; when a label runs out of lines the picture speaks for itself, which a comic needs now and then */
function words(s){const used=new Set(),n={};s.shots.forEach(p=>{if(p.own==null&&p.line!=null)used.add(p.line);});
  s.shots.forEach((p,i)=>{p.text="";if(p.own!=null){p.text=p.own;return;}const l=bank(p,s);let t=p.line!=null&&l.includes(p.line)?p.line:null;
    if(!t){if(p.tag==="any"&&(n.any=(n.any||0)+1)%2===0)return;t=l.find(x=>!used.has(x));if(!t)return;used.add(t);}
    p.text=up1(say(t,s,p.who||0));p.src=t;});}
const boom=(p,s)=>{if(p.sfx===false)return "";if(typeof p.sfx==="string")return p.sfx;return p.tag==="big"?foe(s).sfx:p.tag==="wrong"?W.wrong.find(w=>w.id===s.wrong).sfx:(W.tags.find(t=>t.id===p.tag)||{}).sfx||"";};
/* ---- layout: a page is a square of 100, cut again and again with slightly tilted cuts, as in a drawn comic ---- */
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],G=1.15;
const cutH=(q,f,k)=>{const [a,b,c,d]=q,l=f-k,r=f+k,hl=Math.hypot(d[0]-a[0],d[1]-a[1]),hr=Math.hypot(c[0]-b[0],c[1]-b[1]);return [[a,b,mix(b,c,r-G/hr),mix(a,d,l-G/hl)],[mix(a,d,l+G/hl),mix(b,c,r+G/hr),c,d]];};
const cutV=(q,f,k)=>{const [a,b,c,d]=q,t=f+k,u=f-k,wt=Math.hypot(b[0]-a[0],b[1]-a[1]),wb=Math.hypot(c[0]-d[0],c[1]-d[1]);return [[a,mix(a,b,t-G/wt),mix(d,c,u-G/wb),d],[mix(a,b,t+G/wt),b,c,mix(d,c,u+G/wb)]];};
/* [direction, where, tilt, first part, second part]; 0 is a panel */
const T={1:[0],2:[["h",.5,.03,0,0],["h",.58,-.025,0,0],["h",.42,.025,0,0],["v",.5,.04,0,0],["v",.6,-.03,0,0],["v",.4,.03,0,0]],
 3:[["h",.55,.02,0,["v",.5,.035,0,0]],["h",.45,-.02,["v",.5,-.035,0,0],0],["h",.55,.02,0,["v",.62,.03,0,0]],["h",.45,-.02,["v",.38,.03,0,0],0],["v",.46,.025,0,["h",.5,.03,0,0]],["v",.54,-.025,["h",.5,-.03,0,0],0],["h",.34,.02,0,["h",.5,-.03,0,0]]],
 4:[["h",.5,.02,["v",.58,.03,0,0],["v",.42,.03,0,0]],["h",.5,-.02,["v",.42,-.03,0,0],["v",.58,-.03,0,0]],["h",.5,.02,["v",.5,.03,0,0],["v",.5,-.03,0,0]],["v",.45,.02,["h",.62,.03,0,0],["h",.38,.03,0,0]]]};
const FULL=[[3.6,3.6],[96.4,3.6],[96.4,96.4],[3.6,96.4]];
const carve=(t,q)=>{if(!t)return [q];const [a,b]=(t[0]==="h"?cutH:cutV)(q,t[1],t[2]);return carve(t[3],a).concat(carve(t[4],b));};
const bbox=q=>{const x=q.map(p=>p[0]),y=q.map(p=>p[1]),l=Math.min(...x),t=Math.min(...y);return {x:l,y:t,w:Math.max(...x)-l,h:Math.max(...y)-t};};
const LAY={};for(const k in T)LAY[k]=T[k].map(t=>carve(t,FULL));
/* ---- what to show of a photo and where the words go, so that no head is cut off or covered. Sizes are in hundredths of a page, as in the css ---- */
/* heads as boxes in the photo (0 to 1), a bit bigger than the faces, with how sure we are */
const heads=p=>(p.faces||[]).map(f=>{const s=f.s,t=s*p.w/p.h;return {x:f.x-s*.62,y:f.y-t*.85,w:s*1.24,h:t*1.5,k:cl((f.q==null?99:f.q)/30,.4,1)*cl(s/Math.max(...p.faces.map(g=>g.s))*1.4,.5,1)};});
const hit=(a,b)=>{const w=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),h=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);return w>0&&h>0?w*h/(a.w*a.h):0;};
/* how much of what matters lies in a part of the photo, 0 to 1 */
const sums=new WeakMap(),upTo=(M,x,y)=>{x=cl(x,0,1)*16;y=cl(y,0,1)*16;const i=Math.min(15,x|0),j=Math.min(15,y|0),u=x-i,v=y-j,a=M[j*17+i],b=M[j*17+i+1],c=M[j*17+17+i],d=M[j*17+18+i];return (a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v;};
function mass(p,r){let M=sums.get(p.map);if(!M){M=new Float64Array(289);for(let y=0;y<16;y++)for(let x=0;x<16;x++)M[(y+1)*17+x+1]=p.map[y*16+x]**2+.004+M[y*17+x+1]+M[(y+1)*17+x]-M[y*17+x];sums.set(p.map,M);}
  return (upTo(M,r.x+r.w,r.y+r.h)-upTo(M,r.x,r.y+r.h)-upTo(M,r.x+r.w,r.y)+upTo(M,r.x,r.y))/M[288];}
/* the size of a box with words in it */
const wrap=(t,ch,max,line,px,py)=>{const L=t.length*ch,n=Math.max(1,Math.ceil(L*1.06/(max-px)));return {w:Math.min(max,L/n*(n>1?1.14:1)+px),h:n*line+py};};
const AT={tl:[0,0],tr:[1,0],bl:[0,1],br:[1,1]},into=(v,b,r)=>({x:v.x+(r.x-b.x)/b.w*v.w,y:v.y+(r.y-b.y)/b.h*v.h,w:r.w/b.w*v.w,h:r.h/b.h*v.h});
const inCorner=(b,z,at,m)=>({x:AT[at][0]?b.x+b.w-z.w-m:b.x+m,y:AT[at][1]?b.y+b.h-z.h-m:b.y+m,w:z.w,h:z.h});
/* what it costs to lay a box over a photo */
const cover=(p,H,r)=>H.reduce((a,h)=>a+hit(h,r)*h.k*4,0)+mass(p,r)*1.5;
/* the parts of a photo a box of this shape could show; one that was moved by hand stays put */
function views(p,ratio){const r=p.w/p.h,z=p.z||1,w=(r>ratio?ratio/r:1)/z,h=(r>ratio?1:r/ratio)/z,l=[];if(p.hand||z>1)return [{x:cl(p.fx-w/2,0,1-w),y:cl(p.fy-h/2,0,1-h),w,h}];
  const n=w>.995&&h>.995?0:14;for(let i=0;i<=n;i++)l.push({x:n?(1-w)*i/n:0,y:n?(1-h)*i/n:0,w,h});return l;}
const lost=(p,H,v)=>H.reduce((a,h)=>a+(1-hit(h,v))*h.k*4,0)+(1-mass(p,v))*1.6;
/* where a bubble's tail points: where it was dragged to, or the biggest face, over the head if there is room and else under the chin */
function talk(p,v,b){const t=p.bub&&p.bub.text;if(!t)return null;const z=wrap(t,1.75,36,3.8,5.8,3.6);let x=p.bub.x,y=p.bub.y,low;const Y=y=>(y-v.y)/v.h*b.h;
  if(x==null){const f=(p.faces||[]).slice().sort((a,c)=>c.s-a.s)[0]||{x:v.x+v.w/2,y:v.y+v.h*.5,s:.1},k=f.s*p.w/p.h;x=f.x;low=Y(f.y-k*.75)<z.h+4;y=low?f.y+k*.55:f.y-k*.75;}else low=Y(y)<z.h+4;
  const u=cl((x-v.x)/v.w,.04,.96),w=cl((y-v.y)/v.h,.03,.97);return {u,w,low,box:{x:b.x+u*b.w-z.w*u,y:b.y+w*b.h+(low?3:-3-z.h),w:z.w,h:z.h}};}
function place(p,q,s,only){const b=bbox(q),H=heads(p),cap=p.text,cz=cap?wrap(cap,1.68,Math.min(b.w*.84,58),3.98,4.8,3.3):null,fx=boom(p,s);let r=null;
  for(const v of views(p,b.w/b.h)){const c0=lost(p,H,v),tk=talk(p,v,b),tb=tk&&into(v,b,tk.box),c1=c0+(tk?H.reduce((a,h)=>a+hit(h,tb)*h.k*2.5,0):0);
    for(const at of cap?(p.at?[p.at]:["tl","tr","bl","br"]):[""]){let c=c1+(at==="tl"||!at?0:.04),cb=null;if(at){cb=inCorner(b,cz,at,1);c+=cover(p,H,into(v,b,cb))+(tk?hit(tk.box,cb)*4:0);}
      if(!r||c<r.c)r={c,v,at,cb,tk};}}
  if(only)return r;
  /* the sound goes where it hides least; one nobody asked for stays out if it would land on a face */
  r.fx=fx;if(fx){const z=b.w<55?7.4:10,sz={w:fx.length*z*.5+2,h:z*1.15},l=["br","bl","tr","tl"].filter(a=>a!==r.at).map(a=>{const k=inCorner(b,sz,a,2.5),t=into(r.v,b,k);return {a,c:H.reduce((n,h)=>n+hit(h,t)*4,0)+(r.cb?hit(k,r.cb)*6:0)+(r.tk?hit(k,r.tk.box)*6:0)+mass(p,t)*.8};}).sort((a,c)=>a.c-c.c)[0];r.fxAt=l.a;if(l.c>1.1&&p.sfx==null)r.fx="";}
  return r;}
/* the big moment runs over two pages: big words along the top or the bottom, whichever is free */
function spot(p,s,own){const b={x:0,y:0,w:200,h:100},H=heads(p),n=family(s).length,cap=own&&p.text,cz=cap&&wrap(cap,1.68,58,3.98,4.8,3.3),fx=own&&boom(p,s);let r=null;
  for(const v of views(p,2))for(const top of [true,false])for(const z of [1,.7]){const fs=Math.min(27,175/n)*z,y=(o,h)=>top?o:100-o-h,A={x:28,y:y(9,12),w:68,h:12},N={x:104,y:y(5,fs*.9),w:Math.min(92,n*fs*.47+3),h:fs*.9},put=k=>cover(p,H,into(v,b,k)),row=top?"b":"t";
    let c=lost(p,H,v)+put(A)+put(N)+(top?0:.05)+(z<1?.2:0),at="",fxAt="";
    if(cap){const l=[row+"r",row+"l"].map(a=>[a,put(inCorner({x:100,y:0,w:100,h:100},cz,a,3.6))]).sort((a,b)=>a[1]-b[1])[0];at=l[0];c+=l[1];}
    if(fx){const l=[row+"l",row+"r"].map(a=>[a,put(inCorner({x:0,y:0,w:100,h:100},{w:fx.length*5+2,h:11.5},a,4))]).sort((a,b)=>a[1]-b[1])[0];fxAt=l[0];c+=l[1];}
    if(!r||c<r.c)r={c,v,top,z,at,fx,fxAt};}
  return r;}
/* how badly a photo sits in a panel: how much it hides (a tall photo in a wide strip loses heads, so that costs more), and what the words would cover */
const misfit=(p,q,s)=>{const b=bbox(q),r=Math.log((p.w/p.h)/(b.w/b.h));return r*r*(r<0?1.3:.9)+place(p,q,s,true).c*.45;};
const solo=p=>p.big||p.tag==="big";
function group(list,want,s){const n=list.length;if(!n)return [];const fit=new Map(),mis=(i,k,x,j)=>{const y=i*1e4+k*1e3+x*10+j;let c=fit.get(y);if(c==null)fit.set(y,c=misfit(list[i],LAY[k][x][j],s));return c;};const best=(i,k,last)=>{let r=null;LAY[k].forEach((q,x)=>{let c=0;for(let j=0;j<k;j++)c+=mis(i+j,k,x,j);c+=(k===1&&!solo(list[i])?.3:0)+(k===4?.12:0)+(last===k*10+x?.35:0);if(!r||c<r.c)r={c,x};});return r;};
  const memo={},go=(i,left,last)=>{if(i===n)return left?{c:left*3,p:[]}:{c:0,p:[]};if(left<=0)return {c:1e3+(n-i),p:[]};const key=i+"|"+left+"|"+last;if(memo[key])return memo[key];let r=null;
    for(let k=1;k<=4&&i+k<=n;k++){if(k>1&&list.slice(i,i+k).some(solo))break;const b=best(i,k,last),o=go(i+k,left-1,k*10+b.x);if(!r||b.c+o.c<r.c)r={c:b.c+o.c,p:[{k,x:b.x,i}].concat(o.p)};}
    return memo[key]=r;};
  let out=null;for(let w=want;w<=n;w++){const r=go(0,w,0);if(r.c<900){out=r;break;}}
  return (out||go(0,n,0)).p.map(g=>({t:"panels",items:list.slice(g.i,g.i+g.k).map((p,j)=>({p,q:LAY[g.k][g.x][j]}))}));}
/* ---- the book ---- */
function build(s){words(s);const f=foe(s),all=s.shots,n=all.length,left=x=>x.slice().sort((a,b)=>(b.w/b.h)-(a.w/a.h))[0];
  const big=all.find(p=>p.tag==="big")||null,wr=all.find(p=>p.tag==="wrong"),team=all.find(p=>p.tag==="crew"),face=team||big||all.find(p=>p.tag==="hero")||all[0]||null;
  /* the turn: after what went wrong, or two thirds of the way through */
  let at=wr?all.indexOf(wr)+1:big?all.indexOf(big):Math.ceil(n*.62);const flow=all.filter(p=>p!==big),before=all.slice(0,at).filter(p=>p!==big),after=flow.filter(p=>!before.includes(p));
  const per=n>16?2.7:2.2,A=group(before,Math.max(before.length?1:0,Math.round(before.length/per)),s),B=group(after,Math.max(after.length?1:0,Math.round(after.length/per)),s);
  const L=[{t:"text",look:"night",lines:f.open},{t:"cast"}];const mid=Math.max(1,Math.ceil(A.length/2));
  const X=A.slice();X.splice(Math.min(mid,X.length),0,{t:"text",look:"home",lines:s.forgot?W.mean:["Meanwhile, at home, it was very quiet.","They had forgotten nothing. The storyteller was amazed."]});
  L.push(...X);const w=W.wrong.find(x=>x.id===s.wrong);
  L.push({t:"text",look:"dark",lines:[wr?"":w.l,s.wrong==="none"?W.turnNone:W.turn].filter(Boolean)});
  if(L.length%2===0)L.unshift({t:"half"});               /* the big moment has to open on a left page */
  const hero=big||left(all.filter(p=>p.tag==="action"||p.tag==="crew"))||left(all);
  if(hero)L.push({t:"wide",p:hero,side:"l",own:hero===big},{t:"wide",p:hero,side:"r",own:hero===big});
  L.push(...B);
  const tail=[{t:"text",look:"foe",lines:f.end},{t:"text",look:"home",lines:s.forgot?W.last.concat("The end."):["Then the {Family} went to bed.","The end."]},{t:"oath"}];
  if((L.length+tail.length)%2)tail.push({t:"next"});L.push(...tail);
  return {cover:{t:"cover",p:face},back:{t:"back"},pages:L};}
/* ---- drawing a page ---- */
const n2=v=>v.toFixed(2),poly=(q,b)=>`polygon(${q.map(p=>`${n2((p[0]-b.x)/b.w*100)}% ${n2((p[1]-b.y)/b.h*100)}%`).join(",")})`;
const img=(p,v)=>`<img src="${p.url}" alt="" draggable="false" style="width:${n2(100/v.w)}%;height:${n2(100/v.h)}%;left:${n2(-v.x/v.w*100)}%;top:${n2(-v.y/v.h*100)}%">`;
/* the words lean away from the edge, the tail points at the mouth */
const bubble=(p,t)=>t?`<span class="tc-bub${t.low?" low":""}" style="left:${n2(t.u*100)}%;top:${n2(t.w*100)}%;--s:${n2(-t.u*100)}%;--t:${n2(t.u*100)}%"><i></i><em>${esc(p.bub.text)}</em></span>`:"";
function panel(it,s,edit){const {p,q}=it,b=bbox(q),{v,at,fx,fxAt,tk}=place(p,q,s),ed=.62,i=s.shots.indexOf(p);
  const inn=q.map((c,i)=>[c[0]+(i===0||i===3?ed:-ed),c[1]+(i<2?ed:-ed)]),small=b.w<55;
  return `<div class="tc-panel" data-i="${i}" style="left:${n2(b.x)}%;top:${n2(b.y)}%;width:${n2(b.w)}%;height:${n2(b.h)}%"><div class="tc-ink" style="clip-path:${poly(q,b)}"><div class="tc-pic" style="clip-path:${poly(inn,b)}">${img(p,v)}</div></div>
   ${fx?`<b class="tc-sfx ${fxAt}${small?" small":""}">${esc(fx)}</b>`:""}${at?`<p class="tc-cap ${at}" style="${corner(q,b,at)}">${esc(p.text)}</p>`:""}${bubble(p,tk)}${edit?pen(i,["tr","br","tl","bl"].find(c=>c!==at&&!(fx&&c===fxAt))):""}</div>`;}
/* a caption sits over its panel's own corner; where the edge is tilted it moves in, so it never reaches the next panel */
function corner(q,b,at){const e=at[0]==="t"?[q[0],q[1]]:[q[3],q[2]],far=at[1]==="l"?mix(e[0],e[1],.8)[1]:mix(e[1],e[0],.8)[1],near=at[1]==="l"?e[0]:e[1],y=at[0]==="t"?Math.max(near[1],far)-b.y:b.y+b.h-Math.min(near[1],far),x=at[1]==="l"?near[0]-b.x:b.x+b.w-near[0];
  return `--${at[1]}:${n2(x-.5)}cqw;--${at[0]}:${n2(y-.5)}cqw`;}
const pen=(i,at)=>`<button type="button" class="tc-pen ${at}" data-edit="${i}" aria-label="Change this panel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg></button>`;
const title=s=>`<span>The ${esc(family(s))}</span> <i>vs.</i> <span>${esc(foeName(s))}</span>`;
const len=t=>{const n=Math.max(...t.split(/\s+/).map(x=>x.length));return n>13?" xlong":n>9?" long":"";};
/* the cover shows the photo in its lower part, with a label at the bottom */
const front=p=>{const b={x:0,y:35,w:100,h:65},H=heads(p),k={x:24,y:86,w:52,h:10};return views(p,1/.65).map(v=>[v,lost(p,H,v)+cover(p,H,into(v,b,k))]).sort((a,b)=>a[1]-b[1])[0][0];};
function pageIn(g,s,edit){
  if(g.t==="panels")return `<div class="tc-page tc-panels">${g.items.map(x=>panel(x,s,edit)).join("")}</div>`;
  if(g.t==="cover")return `<div class="tc-page tc-cover">${g.p?`<i class="tc-edge"></i><div class="tc-pic">${img(g.p,front(g.p))}</div>`:""}<h3 class="tc-title${len(family(s)+" "+foeName(s))}">${title(s)}</h3><p class="tc-based">Based on actual photos</p></div>`;
  if(g.t==="back")return `<div class="tc-page tc-text foe tc-back"><div><p>This story was checked by everyone who was there.</p><p class="tc-last">They could not agree.</p></div><p class="tc-mark">Hero House Books</p></div>`;
  if(g.t==="half")return `<div class="tc-page tc-text foe"><h3 class="tc-title in${len(family(s)+" "+foeName(s))}">${title(s)}</h3></div>`;
  if(g.t==="text"){const l=g.lines.map((t,i)=>i&&/,$/.test(g.lines[i-1])?say(t,s):up1(say(t,s)));return `<div class="tc-page tc-text ${g.look}"><div>${l.map((t,i)=>`<p${t==="The end."?' class="tc-end"':i===l.length-1&&g.look!=="home"?' class="tc-last"':""}>${esc(t)}</p>`).join("")}</div></div>`;}
  if(g.t==="cast"){const h=crew(s);return `<div class="tc-page tc-cast n${h.length}"><h4>The heroes of this story</h4><ul>${h.map(x=>`<li><b>${esc(x.name)}</b><span>${esc(x.title)}</span></li>`).join("")}</ul></div>`;}
  if(g.t==="wide"){const {v,top,z,at,fx,fxAt}=spot(g.p,s,g.own),half={x:v.x+(g.side==="r"?v.w/2:0),y:v.y,w:v.w/2,h:v.h};
    return `<div class="tc-page tc-wide ${g.side} ${top?"top":"low"}"><div class="tc-pic">${img(g.p,half)}</div>${g.side==="l"?`<p class="tc-these">${esc(W.these)}</p>`:`<p class="tc-name${len(family(s))}" style="--n:${family(s).length};--z:${z}">${esc(family(s))}.</p>`}${at&&g.side==="r"?`<p class="tc-cap ${at}">${esc(g.p.text)}</p>`:""}${fx&&g.side==="l"?`<b class="tc-sfx ${fxAt}">${esc(fx)}</b>`:""}${edit&&g.side==="r"?pen(s.shots.indexOf(g.p),(top?"b":"t")+(at[1]==="l"?"r":"l")):""}</div>`;}
  if(g.t==="oath")return `<div class="tc-page tc-oath"><h4>We swear it happened exactly like this.</h4><ul>${crew(s).slice(0,7).map(h=>`<li><i></i><span>${esc(h.name)}, ${esc(h.title)}</span></li>`).join("")}</ul></div>`;
  if(g.t==="next")return `<div class="tc-page tc-text night tc-next"><div><p>The ${esc(family(s))} will return in</p><p class="tc-last">The ${esc(family(s))} vs.</p><i></i></div><p class="tc-mark">Hero House Books</p></div>`;
  return "";}
const vars=s=>{const c=s.foe==="own"?W.foes[W.foes.length-1].c:foe(s).c;return `--ink:#14172b;--deep:${c[0]};--hot:${c[1]};--box:${c[2]}`;};
/* ---- reading and changing it ---- */
const cur=()=>mine?S:SAMPLE||S;
let B=null;
function total(){return 1+B.pages.length/2;}
function show(old,fwd){const s=cur(),bk=$(".hb-book"),n=total();spread=cl(spread,0,n-1);const L=spread?B.pages[spread*2-2]:B.back,R=spread?B.pages[spread*2-1]:B.cover;
  bk.innerHTML=`<div class="hb-spread${spread?"":" is-cover"}" style="${vars(s)}"><div class="hb-pg l">${pageIn(L,s,mine)}</div><div class="hb-pg r">${pageIn(R,s,mine)}</div></div>`;
  /* the next pages' pictures, ready before the page turns */
  if(n>1)[spread*2,spread*2+1].forEach(k=>{const g=B.pages[k];(g?g.items?g.items.map(x=>x.p):g.p?[g.p]:[]:[]).forEach(p=>{new Image().src=p.url;});});
  $(".hb-count").textContent=spread?`Pages ${spread*2-1} and ${spread*2} of ${B.pages.length}`:"Cover";fitText(bk);
  if(old&&window.HHMotion){const sp=$(".hb-spread",bk),now=[...sp.querySelectorAll(":scope > .hb-pg")];if(!HHMotion.flip(sp,old,now,fwd))HHMotion.turn(bk,fwd);else HHMotion.rustle("family-epic");}}
/* words on a text page shrink until they fit */
function fitText(r){/* a box as wide as its words, also when they break into even lines */
  r.querySelectorAll(".tc-cap,.tc-bub em").forEach(e=>{e.style.width="";const g=document.createRange();g.selectNodeContents(e);const w=Math.max(...[...g.getClientRects()].map(x=>x.width),0),pg=e.closest(".tc-page,.tc-in,.tc-stage"),k=pg.getBoundingClientRect().width/pg.offsetWidth||1,c=getComputedStyle(e);if(w)e.style.width=((w/k+parseFloat(c.paddingLeft)+parseFloat(c.paddingRight)+parseFloat(c.borderLeftWidth)*2+1.5)/pg.offsetWidth*100).toFixed(2)+"cqw";});r.querySelectorAll(".tc-text>div,.tc-cast ul,.tc-oath ul,.tc-title span,.tc-name").forEach(d=>{const pg=d.closest(".tc-page"),W=pg.clientWidth,H=pg.clientHeight;if(!W)return;let k=1;d.style.setProperty("--k",1);const lim=d.matches("ul")?.68:.9;while(k>.3&&(d.scrollWidth>W*.9||d.offsetWidth>W*.92||d.offsetHeight>H*lim)){k-=.04;d.style.setProperty("--k",k.toFixed(2));}});}
function go(d){const n=spread+d;if(n<0||n>=total())return;const old=[...document.querySelectorAll(".hb-book .hb-pg")].map(x=>x.cloneNode(true));spread=n;show(old,d>0);}
function redraw(stay){B=build(cur());if(!stay)spread=0;show();strip();keep();}
/* ---- photos in ---- */
/* when a photo was taken, from the photo itself (EXIF); the file's own date if it doesn't say */
async function taken(f){try{const v=new DataView(await f.slice(0,131072).arrayBuffer());if(v.getUint16(0)!==0xFFD8)return f.lastModified;let o=2;while(o<v.byteLength-10){const m=v.getUint16(o),l=v.getUint16(o+2);if(m===0xFFE1&&v.getUint32(o+4)===0x45786966){const b=o+10,le=v.getUint16(b)===0x4949,u2=x=>v.getUint16(x,le),u4=x=>v.getUint32(x,le);
    const find=(i,t)=>{const n=u2(i);for(let k=0;k<n;k++)if(u2(i+2+k*12)===t)return i+2+k*12;return 0;};const e0=find(b+u4(b+4),0x8769);if(!e0)break;const d=find(b+u4(e0+8),0x9003);if(!d)break;let s="";for(let k=0,a=b+u4(d+8);k<19;k++)s+=String.fromCharCode(v.getUint8(a+k));const m2=/(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/.exec(s);if(m2)return new Date(+m2[1],m2[2]-1,+m2[3],+m2[4],+m2[5],+m2[6]).getTime();break;}
    if((m&0xFF00)!==0xFF00)break;o+=2+l;}}catch(e){}return f.lastModified;}
const pic=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>i.naturalWidth?ok(i):no();i.onerror=no;i.src=src;});
const LONG=1500;
/* faces, found on this device: pico.js and its model load with the first photo (a quarter of a megabyte) */
let eyes=null;const root=document.currentScript?document.currentScript.src.replace(/[^/]*$/,""):"assets/";
const look=()=>eyes||(eyes=(async()=>{await new Promise((ok,no)=>{const e=document.createElement("script");e.src=root+"faces/pico.js";e.onload=ok;e.onerror=no;document.head.append(e);});const r=await fetch(root+"faces/facefinder.bin");if(!r.ok)throw 0;return pico.unpack_cascade(new Int8Array(await r.arrayBuffer()));})().catch(()=>{eyes=null;return null;}));
async function find(im){const see=await look();if(!see)return [];const k=640/Math.max(im.naturalWidth,im.naturalHeight),c=document.createElement("canvas"),w=c.width=Math.round(im.naturalWidth*k),h=c.height=Math.round(im.naturalHeight*k),x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";x.drawImage(im,0,0,w,h);
  const a=x.getImageData(0,0,w,h).data,g=new Uint8Array(w*h);for(let i=0;i<g.length;i++)g[i]=(2*a[i*4]+7*a[i*4+1]+a[i*4+2])/10;
  return pico.cluster_detections(pico.run_cascade({pixels:g,nrows:h,ncols:w,ldim:w},see,{shiftfactor:.08,minsize:22,maxsize:512,scalefactor:1.1}),.2).filter(f=>f[3]>8.5).sort((a,b)=>b[3]-a[3]).slice(0,24).map(f=>({x:+(f[1]/w).toFixed(3),y:+(f[0]/h).toFixed(3),s:+(f[2]/w).toFixed(3),q:Math.round(f[3])}));}
async function paint(file){const u=URL.createObjectURL(file);try{const im=await pic(u),k=Math.min(1,LONG/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);const x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";x.drawImage(im,0,0,c.width,c.height);
    const faces=await find(im).catch(()=>[]),o=await HHToon.run(c),b=await new Promise(r=>c.toBlob(r,"image/jpeg",.9));if(!b)throw 0;const out={toon:b,url:URL.createObjectURL(b),w:c.width,h:c.height,map:o.map,faces,fx:o.fx,fy:o.fy,px:Math.max(im.naturalWidth,im.naturalHeight)};c.width=c.height=1;return out;}finally{URL.revokeObjectURL(u);}}
async function add(files){files=[...files].filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp|heic)$/i.test(f.name));if(!files.length||busy)return;
  const room=MOST-S.shots.length,over=files.length-room;files=files.slice(0,Math.max(0,room));if(!files.length)return note(`A book holds ${MOST} photos. Take one out to add another.`);
  busy=1;const L=(await Promise.all(files.map(async f=>({f,t:await taken(f)})))).sort((a,b)=>a.t-b.t),bad=[];let first=!mine;mine=true;document.body.classList.add("tc-mine");
  for(let i=0;i<L.length;i++){note(`Painting photo ${i+1} of ${L.length}`,(i+.4)/L.length);try{const p=await paint(L[i].f);Object.assign(p,{id:Date.now()+"-"+i,t:L[i].t,tag:"any",who:0,line:null,own:null,z:1});S.shots.push(p);S.shots.sort((a,b)=>a.t-b.t);if(i%3===0||i===L.length-1)redraw(true);}catch(e){bad.push(L[i].f.name);}}
  busy=0;if(!S.shots.length){mine=false;document.body.classList.remove("tc-mine");}
  redraw(!first);note([bad.length?`We couldn’t open ${bad.length===1?bad[0]:bad.length+" of the files"}. JPEG and PNG photos work.`:"",over>0?`A book holds ${MOST} photos, so the last ${over} stayed out.`:"",!bad.length&&over<=0&&S.shots.length?"Your comic is ready. Now add your names, then tap each photo and say what it shows. The words change to fit.":""].filter(Boolean).join(" "));}
function note(t,part){const e=$("#tc-say");e.innerHTML=part!==undefined?`<span>${esc(t)}</span><progress max="1" value="${part}"></progress>`:`<span>${esc(t)}</span>`;}
/* ---- kept in this browser for two weeks ---- */
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open("hh-trip",1);r.onupgradeneeded=()=>r.result.createObjectStore("b");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
async function tx(mode,f){try{const d=await db();return await new Promise((ok,no)=>{const t=d.transaction("b",mode),q=f(t.objectStore("b"));t.oncomplete=()=>{d.close();ok(q.result);};t.onerror=t.onabort=()=>{d.close();no();};});}catch(e){}}
let kt=0;function keep(){clearTimeout(kt);if(!mine)return;kt=setTimeout(()=>tx("readwrite",s=>s.put({t:Date.now(),S:Object.assign({},S,{shots:S.shots.map(p=>Object.assign({},p,{url:null}))})},"now")),400);}
/* ---- the form, the strip and the panel box ---- */
const opt=(l,v)=>l.map(x=>`<option${x===v?" selected":""}>${esc(x)}</option>`).join("");
function form(){const s=S;$("#tc-form").innerHTML=`
  <fieldset><legend>Where did you go?</legend><div class="tc-chips" data-set="foe">${W.foes.map(f=>`<button type="button" data-v="${f.id}" aria-pressed="${s.foe===f.id}">${f.chip}</button>`).join("")}</div>
   <label class="fld" ${s.foe==="own"?"":"hidden"} id="tc-own"><span>The {foe} on the cover. What were you up against?</span><input type="text" id="tc-foe" maxlength="22" autocomplete="off" placeholder="the Grand Canyon" value="${esc(s.foeName)}"></label></fieldset>
  <fieldset><legend>Who went?</legend><label class="fld"><span>Family name, as in “the Delgados”</span><input type="text" id="tc-fam" maxlength="18" autocomplete="off" placeholder="Delgados" value="${esc(s.Family)}"></label>
   <div id="tc-heroes">${s.heroes.map((h,i)=>`<div class="tc-hero"><input type="text" data-h="${i}" maxlength="14" autocomplete="off" aria-label="Name ${i+1}" placeholder="${["Lucia","Mateo","Mom","Dad"][i]||"Name"}" value="${esc(h.name)}"><select data-ht="${i}" aria-label="Title for name ${i+1}">${opt(W.titles.includes(h.title)?W.titles:W.titles.concat(h.title),h.title)}<option value="+">Write our own…</option></select>${s.heroes.length>1?`<button type="button" class="tc-x" data-hx="${i}" aria-label="Take out name ${i+1}">×</button>`:""}</div>`).join("")}</div>
   ${s.heroes.length<7?`<button type="button" class="btn ghost tc-more" id="tc-hadd">Add someone</button>`:""}</fieldset>
  <fieldset><legend>Two things only you know</legend>
   <label class="fld"><span>What did you forget at home?</span><select id="tc-forgot">${opt(W.forgot.includes(s.forgot)||!s.forgot?W.forgot:W.forgot.concat(s.forgot),s.forgot)}<option value="+">Something else…</option><option value=""${s.forgot?"":" selected"}>We forgot nothing</option></select></label>
   <label class="fld"><span>What went wrong?</span><select id="tc-wrong">${W.wrong.map(w=>`<option value="${w.id}"${w.id===s.wrong?" selected":""}>${w.chip}</option>`).join("")}</select></label></fieldset>`.replace("The {foe} on the cover. ","");}
function strip(){const e=$("#tc-strip");if(!mine){e.hidden=true;return;}e.hidden=false;const left=S.shots.filter(p=>!p.set).length;
  e.innerHTML=`<div class="tc-strip-h"><h2>What does each photo show?</h2><p>${left?`Tap a photo and pick. ${left===S.shots.length?"The words change to fit it.":`${left} to go.`}`:"Every photo has its part. Tap any of them to change it."}</p></div><div class="tc-thumbs">${S.shots.map((p,i)=>`<button type="button" class="${p.set?"":"todo"}" data-edit="${i}"><img src="${p.url}" alt="Photo ${i+1}" loading="lazy"><span>${p.set?esc(W.tags.find(t=>t.id===p.tag).chip):"What is it?"}</span></button>`).join("")}</div>`;}
function ask(q,max,then){const d=document.createElement("dialog");d.className="ph-dlg";d.innerHTML=`<form method="dialog" class="ph-in"><header><b>${esc(q)}</b></header><label class="fld"><input type="text" maxlength="${max}" aria-label="${esc(q)}"></label><footer><button class="btn ghost" value="no" type="button">Cancel</button><button class="btn" value="ok">Use it</button></footer></form>`;
  document.body.append(d);d.showModal();const i=$("input",d);$('[value="no"]',d).onclick=()=>d.close("no");d.onclose=()=>{const v=i.value.trim();d.remove();then(d.returnValue==="ok"?v:"");};}
let box=null;
function edit(i){const p=S.shots[i];if(!p||box)return;const d=box=document.createElement("dialog");d.className="ph-dlg tc-dlg";d.setAttribute("aria-label","Change this panel");
  /* the panel as it is in the book, only bigger */
  const where=()=>{for(const g of B.pages){if(g.t==="wide"&&g.p===p&&p.tag==="big")return null;const it=g.t==="panels"&&g.items.find(x=>x.p===p);if(it)return it.q;}return FULL;};
  const seen=()=>{const q=where();return q?{b:bbox(q),v:place(p,q,S,true).v}:{b:{x:0,y:0,w:200,h:100},v:spot(p,S,true).v};};
  const inside=()=>{const q=where();if(!q)return `<div class="tc-pic">${img(p,spot(p,S,true).v)}</div>`;const b=bbox(q);return `<div class="tc-in" style="left:${n2(-b.x/b.w*100)}%;top:${n2(-b.y/b.h*100)}%;width:${n2(1e4/b.w)}%;height:${n2(1e4/b.h)}%">${panel({p,q},S,false)}</div>`;};
  const draw=()=>{const h=crew(S),tg=W.tags.find(t=>t.id===p.tag),l=bank(p,S),sb=seen().b,r=sb.w/sb.h,keepTop=$(".tc-body",d)?$(".tc-body",d).scrollTop:0;
    d.innerHTML=`<div class="ph-in"><header><b>Photo ${S.shots.indexOf(p)+1}</b><button type="button" class="ph-x" data-a="shut" aria-label="Done">×</button></header><div class="tc-body">
     <div class="tc-stage" style="${vars(S)};aspect-ratio:${n2(r)};width:min(100%,calc(34vh*${n2(r)}))">${inside()}</div>
     <div class="tc-row"><span class="tc-hint">Drag the photo to move it</span><input type="range" id="tc-z" min="100" max="300" value="${Math.round((p.z||1)*100)}" aria-label="Zoom"></div>
     <h3>What does it show?</h3><div class="tc-chips" data-set="tag">${W.tags.map(t=>`<button type="button" data-v="${t.id}" aria-pressed="${!!p.set&&t.id===p.tag}">${t.chip}</button>`).join("")}</div>
     ${tg.ask&&h.length>1?`<h3>Who is it?</h3><div class="tc-chips" data-set="who">${h.map((x,k)=>`<button type="button" data-v="${k}" aria-pressed="${k===(p.who||0)}">${esc(x.name)}</button>`).join("")}</div>`:""}
     <h3>What the storyteller says</h3><textarea id="tc-cap" rows="2" maxlength="130" placeholder="No words here. The picture does it alone.">${esc(p.text)}</textarea>${l.length>1?`<button type="button" class="btn ghost tc-more" data-a="next">Another line</button>`:""}${p.text&&p.tag!=="big"?`<button type="button" class="btn ghost tc-more" data-a="at">Move the words</button>`:""}
     <h3>What somebody says</h3><input type="text" id="tc-bub" maxlength="60" placeholder="Are we there yet?" value="${esc(p.bub?p.bub.text:"")}"><p class="tc-hint">${p.bub&&p.bub.text?"Drag the bubble’s tail to whoever is talking.":"It goes in a speech bubble."}</p>
     <h3>Sound</h3><input type="text" id="tc-sfx" maxlength="12" placeholder="No sound" value="${esc(boom(p,S))}">
     ${p.tag==="big"?"":`<label class="tc-check"><input type="checkbox" id="tc-big"${p.big?" checked":""}> Give it a whole page</label>`}</div>
     <footer><button type="button" class="btn ghost" data-a="out">Take it out</button><button type="button" class="btn" data-a="shut">Done</button></footer></div>`;$(".tc-body",d).scrollTop=keepTop;fitText($(".tc-stage",d));};
  const again=()=>{B=build(S);draw();};
  const pics=()=>{const st=$(".tc-stage",d);st.innerHTML=inside();fitText(st);};
  document.body.append(d);d.showModal();draw();$(".tc-stage",d).tabIndex=-1;
  let g=null;
  d.addEventListener("pointerdown",e=>{const st=e.target.closest(".tc-stage");if(!st)return;e.preventDefault();g={x:e.clientX,y:e.clientY,b:!!e.target.closest(".tc-bub"),r:st.getBoundingClientRect(),id:e.pointerId};try{st.setPointerCapture(e.pointerId);}catch(x){}});
  d.addEventListener("pointermove",e=>{if(!g||e.pointerId!==g.id)return;const dx=(e.clientX-g.x)/g.r.width,dy=(e.clientY-g.y)/g.r.height;g.x=e.clientX;g.y=e.clientY;
    const {v,b}=seen();if(g.b){const t=talk(p,v,b);p.bub.x=v.x+cl(t.u+dx,.04,.96)*v.w;p.bub.y=v.y+cl(t.w+dy,.05,.95)*v.h;}else{p.hand=true;p.fx=cl(v.x+v.w/2-dx*v.w,v.w/2,1-v.w/2);p.fy=cl(v.y+v.h/2-dy*v.h,v.h/2,1-v.h/2);}pics();});
  ["pointerup","pointercancel"].forEach(t=>d.addEventListener(t,()=>{g=null;}));
  d.addEventListener("input",e=>{const v=e.target.value;if(e.target.id==="tc-z"){const n=seen().v;p.fx=n.x+n.w/2;p.fy=n.y+n.h/2;p.hand=true;p.z=v/100;pics();}
    if(e.target.id==="tc-cap"){p.own=v;p.text=v;pics();}
    if(e.target.id==="tc-bub"){p.bub=v.trim()?Object.assign({},p.bub,{text:v}):null;pics();}
    if(e.target.id==="tc-sfx"){p.sfx=v.trim()?v:false;pics();}if(e.target.id==="tc-big"){p.big=e.target.checked;again();}});
  d.addEventListener("click",e=>{const c=e.target.closest(".tc-chips button");if(c){const k=c.parentNode.dataset.set,v=c.dataset.v;
      if(k==="tag")p.set=true;if(k==="tag"&&v!==p.tag){if(v==="big"||v==="wrong")S.shots.forEach(x=>{if(x.tag===v){x.tag="any";x.set=false;x.line=null;x.own=null;}});p.tag=v;p.line=null;p.own=null;p.sfx=undefined;}
      if(k==="who"){p.who=+v;p.own=null;}again();return;}
    const a=e.target.closest("[data-a]");if(!a)return;const x=a.dataset.a;
    if(x==="next"){const l=bank(p,S),n=l.indexOf(p.own==null?p.src:p.line);p.own=null;p.line=l[(n+1)%l.length];again();}
    if(x==="at"){const o=["tl","tr","br","bl"],now=place(p,where()||FULL,S,true).at;p.at=o[(o.indexOf(now)+1)%4];again();}
    if(x==="out"){URL.revokeObjectURL(p.url);S.shots.splice(S.shots.indexOf(p),1);if(!S.shots.length){mine=false;document.body.classList.remove("tc-mine");tx("readwrite",s=>s.delete("now"));}d.close();}
    if(x==="shut")d.close();});
  d.addEventListener("close",()=>{d.remove();box=null;const keepAt=spread;redraw(true);
    /* open the book where this photo is now */
    const at=B.pages.findIndex(q=>q.t==="panels"?q.items.some(z=>z.p===p):q.t==="wide"&&q.p===p&&p.tag==="big");spread=at<0?keepAt:Math.floor(at/2)+1;show();},{once:true});}
/* ---- the page itself ---- */
app.innerHTML=`<div class="wrap tc-wrap"><section class="tc-hero-top"><h1>Your trip, told like a legend.</h1><p class="lede">Add your photos and they turn into a comic book, right here. The pictures are yours. The storyteller has gotten a little carried away.</p>
  <p class="tc-go"><button type="button" class="btn" data-pick>Add your trip photos</button><span>Your photos stay on this device.</span></p><div id="tc-say" role="status"></div></section>
 <section class="tc-book hb${SAMPLE?"":" wait"}"><p class="tc-eg">${SAMPLE?"An example. The Delgados are made up.":""}</p><div class="hb-stage" tabindex="0" aria-roledescription="book" aria-label="Your comic, use the arrow keys to turn pages"><div class="hb-book" aria-live="polite"></div><button type="button" class="look-nav prev" aria-label="Previous pages">&#8249;</button><button type="button" class="look-nav next" aria-label="Next pages">&#8250;</button></div><div class="look-bar"><span class="hb-count"></span></div></section>
 <form id="tc-form" class="panel" onsubmit="return false"></form>
 <section id="tc-strip" hidden></section>
 <p class="tc-foot"><button type="button" class="btn ghost" data-pick>Add photos</button><button type="button" class="btn ghost" id="tc-over">Start over</button></p>
 <input type="file" id="tc-file" accept="image/jpeg,image/png,image/webp" multiple class="ph-file" aria-hidden="true" tabindex="-1"></div>`;
document.addEventListener("click",e=>{if(e.target.closest("[data-pick]")&&!busy)$("#tc-file").click();const b=e.target.closest("[data-edit]");if(b&&!busy&&!box)edit(+b.dataset.edit);});
$("#tc-file").onchange=e=>{const f=[...e.target.files];e.target.value="";add(f);};
$(".tc-wrap").addEventListener("dragover",e=>e.preventDefault());$(".tc-wrap").addEventListener("drop",e=>{e.preventDefault();add(e.dataTransfer.files);});
$("#tc-over").onclick=()=>{const d=document.createElement("dialog");d.className="ph-dlg";d.innerHTML=`<form method="dialog" class="ph-in"><header><b>Start over?</b></header><p>This takes out every photo and every word you wrote.</p><footer><button class="btn ghost" value="no">Keep it</button><button class="btn" value="yes">Start over</button></footer></form>`;document.body.append(d);d.showModal();d.onclose=()=>{d.remove();if(d.returnValue!=="yes")return;S.shots.forEach(p=>URL.revokeObjectURL(p.url));S=blank();mine=false;clearTimeout(kt);tx("readwrite",s=>s.delete("now"));document.body.classList.remove("tc-mine");note("");form();redraw();scrollTo({top:0});};};
$(".prev").onclick=()=>go(-1);$(".next").onclick=()=>go(1);
$(".hb-stage").addEventListener("keydown",e=>{if(e.target!==e.currentTarget)return;if(e.key==="ArrowLeft"){go(-1);e.preventDefault();}if(e.key==="ArrowRight"){go(1);e.preventDefault();}});
const F=$("#tc-form"),live=()=>{if(mine){B=build(S);show();keep();}};
F.addEventListener("input",e=>{const t=e.target;if(t.id==="tc-fam")S.Family=t.value;else if(t.id==="tc-foe")S.foeName=t.value;else if(t.dataset.h)S.heroes[+t.dataset.h].name=t.value;else return;live();});
F.addEventListener("change",e=>{const t=e.target;if(t.dataset.ht){const h=S.heroes[+t.dataset.ht];if(t.value==="+")ask("Their title",30,v=>{if(v)h.title=v;form();live();});else{h.title=t.value;live();}}
  if(t.id==="tc-forgot"){if(t.value==="+")ask("What did you forget?",28,v=>{if(v)S.forgot=v.replace(/^(the|our|my)\s+/i,"");form();live();});else{S.forgot=t.value;live();}}
  if(t.id==="tc-wrong"){S.wrong=t.value;live();}});
F.addEventListener("click",e=>{const c=e.target.closest(".tc-chips button"),x=e.target.closest("[data-hx]");if(c){S.foe=c.dataset.v;form();live();}
  if(x){const k=+x.dataset.hx;S.heroes.splice(k,1);S.shots.forEach(p=>{if(p.who===k)p.who=0;else if(p.who>k)p.who--;});form();live();}
  if(e.target.id==="tc-hadd"){S.heroes.push({name:"",title:W.titles[S.heroes.length%W.titles.length]});form();const l=F.querySelectorAll("[data-h]");l[l.length-1].focus();}});
const hook=()=>{const bk=$(".hb-book"),el=$(".tc-book");if(window.HHMotion){HHMotion.turnGestures(bk,go);bk.style.cursor="pointer";$(".look-bar").prepend(HHMotion.fullButton(el),HHMotion.soundButton());}};
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",hook):hook();
let rz=0;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>fitText($(".hb-book")),120);});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>fitText($(".hb-book")));
form();B=build(cur());show();
tx("readonly",s=>s.get("now")).then(v=>{if(!v||!v.S||mine||busy)return;if(Date.now()-v.t>KEEP)return tx("readwrite",s=>s.delete("now"));S=Object.assign(blank(),v.S);S.shots=S.shots.filter(p=>p.toon);S.shots.forEach(p=>p.url=URL.createObjectURL(p.toon));if(!S.shots.length)return;mine=true;document.body.classList.add("tc-mine");form();redraw();});
window.HHTrip={build,find,state:()=>S,load:s=>{S=s;mine=true;document.body.classList.add("tc-mine");form();redraw();},go:n=>{spread=n;show();},total};
})();
