/* The book that opens as you scroll. No library: a small WebGL drawing of one hardcover (boards, spine, page block, three leaves that bend).
   Lengths are in pages: a page is 1 wide and 1 high, the spine is x = 0, z points at the reader. Time T runs with the scroll:
   0-1 the name is written on the cover, 1-2 the cover opens, then the leaves turn at TURN. README.md says how to change the pages. */
(()=>{
const $=s=>document.querySelector(s),stage=$("#stage"),cv=$("#gl"),run=$("#run"),kid=$("#kid"),head=$("#head"),hint=$("#hint"),end=$("#end"),caps=[...document.querySelectorAll(".cap")];
const calm=matchMedia("(prefers-reduced-motion:reduce)"),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t);},ramp=(t,a,b)=>ease((t-a)/(b-a));
const LAST=9.3,TURN=[[2.7,3.6],[5,5.9],[7.7,8.6]],STOPS=[1,2.4,3.9,4.7,6.2,7.2,LAST];
const EG="Leo";let name="",shown=0;/* letters of the example already written */

/* ---------- the pages, drawn as pictures with the family's name ---------- */
const N=1024,F='"Bricolage Grotesque",Arial,sans-serif',HAND='Caveat,cursive',DARK="#3d2333",LIGHT="#fff3dc";
const pic=src=>{const i=new Image();i.decoding="async";i.src=src;return i;};
const ART={cover:pic("cover.webp")};let fonts=false;
const font=(c,size,w,f,tr)=>{c.font=`${w} ${size*N}px ${f}`;if("letterSpacing" in c)c.letterSpacing=(tr||0)*size*N+"px";};
const wrap=(c,t,max)=>{const out=[];let l="";for(const w of t.split(" ")){const n=l?l+" "+w:w;if(l&&c.measureText(n).width>max){out.push(l);l=w;}else l=n;}out.push(l);const a=out.at(-2),b=a&&a.split(" ");/* no word alone on the last line */if(b&&!l.includes(" ")&&b.length>3&&c.measureText(b.at(-1)+" "+l).width<=max){out[out.length-1]=b.pop()+" "+l;out[out.length-2]=b.join(" ");}return out;};
/* paragraphs [text, size, line height, weight, tracking] from the left edge x; top = from there down, otherwise in the middle of the page. Smaller when a long name needs it. */
function words(c,list,color,{x=.1653,w=.6694,top,gap=.0274}={}){c.fillStyle=color;c.textBaseline="alphabetic";c.textAlign="left";
  for(let k=1;;k-=.05){let h=-gap,wide=false;const set=list.map(([t,s,lh,wt,tr])=>{font(c,s*k,wt,F,tr);const ls=wrap(c,t,w*N);wide=wide||ls.some(l=>c.measureText(l).width>w*N);h+=gap+ls.length*s*k*lh;return ls;});
    if(k>.45&&(wide||h>(top===undefined?.74:.3)))continue;
    let y=top===undefined?(1-h)/2:top;list.forEach(([,s,lh,wt,tr],i)=>{font(c,s*k,wt,F,tr);for(const l of set[i]){c.fillText(l,x*N,(y+s*k*(lh/2+.35))*N);y+=s*k*lh;}y+=gap;});return;}}
const paint=(c,art,color)=>{c.fillStyle=color;c.fillRect(0,0,N,N);if(art&&art.complete&&art.naturalWidth)c.drawImage(art,0,0,N,N);};
const who=()=>name||EG,Q=t=>`“${t}”`;
const PAGES={
  cover(c){paint(c,ART.cover,"#fbdb86");if(!fonts)return;const full=`It’s ${who()}.`,part=name?full:shown>=EG.length?full:`It’s ${EG.slice(0,shown)}`;let s=.1045;const lines=["Knock Knock.",full],wide=()=>{font(c,s,700,F,-.04);return Math.max(...lines.map(l=>c.measureText(l).width));};while(wide()>.88*N&&s>.04)s-=.004;
    c.fillStyle=DARK;c.textAlign="left";c.textBaseline="alphabetic";const mid=.1286,at=(l,y,draw=l)=>c.fillText(draw,(N-c.measureText(l).width)/2,y*N);at(lines[0],mid-s*.13);at(full,mid+s*.825,part);},
  inside(c){paint(c,0,"#faf6ea");},
  belongs(c){paint(c,0,"#f8f3e7");c.fillStyle=DARK;c.textAlign="center";c.textBaseline="alphabetic";font(c,.04,500,F,-.03);c.fillText("This book belongs to",N/2,.434*N);let s=.1118;do{font(c,s,700,HAND,0);s-=.005;}while(c.measureText(who()).width>.8*N&&s>.04);c.fillText(who(),N/2,.572*N);},
  knock(c){paint(c,0,"#d3402f");words(c,[["KNOCK KNOCK.",.1265,.95,700,-.035],[`“Who’s there?” said Rhino.`,.0539,1.2,600],[Q(who()+"."),.0539,1.2,600],[`${Q(who()+" who?")} said Rhino.`,.0539,1.2,600]],LIGHT);},
  listening(c){paint(c,ART.listening,"#fbdb86");},
  bike(c){paint(c,0,"#dccdf0");words(c,[[Q(who()+" who can ride a bike."),.0825,1.08,700,-.015],["“Wow,” said Rhino. “Are you five?”",.0539,1.2,600],["“Not yet.”",.0539,1.2,600],["“Me neither,” said Rhino.",.0539,1.2,600]],DARK);},
  door(c){paint(c,ART.door,"#fbdb86");},
  jumpL(c){paint(c,ART.jumpL,"#fbdb86");words(c,[[`“${who()} who’s`,.0935,1,700,-.03],["FIVE.”",.165,.86,700,-.03]],DARK,{x:.0676,w:.86,top:.0368,gap:.0055});},
  jumpR(c){paint(c,ART.jumpR,"#fbdb86");}
};

/* ---------- WebGL ---------- */
const gl=cv.getContext("webgl",{alpha:true,antialias:true,powerPreference:"high-performance"});
const canvasOf=k=>{const e=document.createElement("canvas");e.width=e.height=N;PAGES[k](e.getContext("2d"));return e;};
const ready=()=>{fonts=true;all();};
const loadFonts=()=>Promise.race([Promise.all([`700 40px ${F}`,`600 40px ${F}`,`500 40px ${F}`,`700 40px ${HAND}`].map(f=>document.fonts.load(f,"Knock “Leo”"))),new Promise(r=>setTimeout(r,3000))]).then(ready,ready);
const setLinks=()=>{document.querySelectorAll("[data-kid]").forEach(e=>e.textContent=who());$("#go").href="../../start.html?gift=knock-knock"+(name?"&Kid="+encodeURIComponent(name):"");};
let redo=new Set();const again=(...k)=>{k.forEach(x=>redo.add(x));wake();},all=()=>again(...Object.keys(PAGES));

if(!gl){/* no 3D here: the plain cover */
  document.documentElement.classList.add("flat");shown=9;cv.width=cv.height=N;const c=cv.getContext("2d"),d=()=>PAGES.cover(c);var wake=d;ART.cover.onload=d;stage.insertBefore(cv,end);kid.oninput=()=>{name=kid.value.trim();setLinks();d();};loadFonts();return;}

const VS=`attribute vec3 p;attribute vec3 n;attribute vec2 t;uniform mat4 m,v;varying vec3 P,V;varying vec2 U;void main(){P=p;U=t;V=(v*vec4(n,0.)).xyz;gl_Position=m*vec4(p,1.);}`;
const FS=`precision highp float;varying vec3 P,V;varying vec2 U;uniform sampler2D s;uniform vec4 c,box,lit;uniform vec3 thr,flat3;uniform float kind,back,fold;
void main(){
 if(kind>2.5){vec2 a=smoothstep(box.xy-c.w,box.xy+c.w,P.xy),b=1.-smoothstep(box.zw-c.w,box.zw+c.w,P.xy);gl_FragColor=vec4(c.rgb,1.)*(a.x*a.y*b.x*b.y*lit.w);return;}
 vec3 k=c.rgb;if(kind<.5)k=texture2D(s,vec2(back>.5?1.-U.x:U.x,U.y)).rgb;
 if(kind>1.5)k*=.93+.07*sin(U.y*150.);
 float d=dot(normalize(V)*(back>.5?-1.:1.),lit.xyz);
 k*=clamp(.76+.25*d/flat3.x,.66,1.04);
 k*=1.-fold*exp(-U.x*flat3.y);
 float x=P.x<0.?-1.:1.;k*=1.-thr.x*(1.-smoothstep(thr.y*x-.12,thr.y*x+.22,P.x*x));
 gl_FragColor=vec4(k,1.);}`;
let U={},buf,idx,tex={},aniso;
const COLS=30,ROWS=6,STRIDE=8;
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;}
function setup(){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(gl.getProgramInfoLog(p));gl.useProgram(p);
  U={};for(const k of ["m","v","s","c","box","lit","thr","flat3","kind","back","fold"])U[k]=gl.getUniformLocation(p,k);
  buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);[["p",3,0],["n",3,12],["t",2,24]].forEach(([k,n,o])=>{const l=gl.getAttribLocation(p,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o);});
  const I=[];for(let i=0;i<COLS;i++)for(let j=0;j<ROWS;j++){const a=i*(ROWS+1)+j,b=a+ROWS+1;I.push(a,b,a+1,a+1,b,b+1);}idx=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);aniso=gl.getExtension("EXT_texture_filter_anisotropic");tex={};redo=new Set(Object.keys(PAGES));}
const scratch=document.createElement("canvas");scratch.width=scratch.height=N;const sc=scratch.getContext("2d");
function upload(k){PAGES[k](sc);if(!tex[k])tex[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,scratch);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);}

/* column-major 4x4 */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;};
const move=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),rot=(ax,a)=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array(ax==="x"?[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]:ax==="y"?[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]:[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]);};

const B=.016,T=.036,EPS=.0011,CW=1.022,CH=.5185,GUT=.012;
const rise=s=>1-Math.exp(-s/.05);
function quad(a,b,c,d,n,uv=[0,0,1,0,1,1,0,1]){const o=[];[a,b,c,a,c,d].forEach((p,i)=>{const k=[0,1,2,0,2,3][i];o.push(...p,...n,uv[k*2],uv[k*2+1]);});gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,6);}
const look=(kind,o={})=>{gl.uniform1f(U.kind,kind);gl.uniform1f(U.back,o.back?1:0);gl.uniform1f(U.fold,o.fold||0);gl.uniform4f(U.c,...(o.c||[1,1,1,1]));gl.uniform3f(U.flat3,flatD,o.deep||17,0);if(o.t&&tex[o.t])gl.bindTexture(gl.TEXTURE_2D,tex[o.t]);};
let flatD=1;
const G=new Float32Array((COLS+1)*(ROWS+1)*STRIDE);
/* one sheet, t from 0 (lies right) to 1 (lies left). The outer edge is lifted first and arrives last. order = place in the pile */
function sheet(t,order){const lift=Math.sin(Math.PI*t),ds=1/COLS,hR=T-GUT+order*EPS,hL=.004+(3-order)*EPS,H=mix(hR,hL,ease(t));
  for(let j=0;j<=ROWS;j++){const v=j/ROWS,tt=clamp(t+.045*(.5-v)*lift);let x=0,z=0,px=0,pz=GUT;
    for(let i=0;i<=COLS;i++){const s=i*ds,bend=.42*Math.cos(Math.PI*tt)*Math.sin(Math.PI*tt),a=Math.PI*clamp(ease(tt)+bend*(s-.42)*1.25);if(i){x+=Math.cos(a)*ds;z+=Math.sin(a)*ds;}
      const X=x,Z=GUT+z+H*rise(s),nx=i?X-px:1,nz=i?Z-pz:0,l=Math.hypot(nx,nz)||1,o=(i*(ROWS+1)+j)*STRIDE;G.set([X,v-.5,Z,-nz/l,0,nx/l,s,v],o);px=X;pz=Z;}
    G.copyWithin((j)*STRIDE+3,((ROWS+1)+j)*STRIDE+3,((ROWS+1)+j)*STRIDE+6);}
  return G[(COLS*(ROWS+1)+(ROWS>>1))*STRIDE];}
function drawSheet(front,back,fold=.34){gl.bufferData(gl.ARRAY_BUFFER,G,gl.DYNAMIC_DRAW);gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);look(0,{t:front,fold});gl.drawElements(gl.TRIANGLES,COLS*ROWS*6,gl.UNSIGNED_SHORT,0);
  if(back){gl.cullFace(gl.FRONT);look(0,{t:back,back:1,fold});gl.drawElements(gl.TRIANGLES,COLS*ROWS*6,gl.UNSIGNED_SHORT,0);}gl.disable(gl.CULL_FACE);}

/* a board of the cover: from the hinge h=[x,z] at angle a; out = which side faces the world */
function board(h,a,out,texture,u0){const c=Math.cos(a),s=Math.sin(a),q=(u,w,y)=>[h[0]+c*u-s*w,y,h[1]+s*u+c*w],w0=0,w1=out*B,RED=[.827,.251,.184,1],n=[-s*out,0,c*out],m=[s*out,0,-c*out];
  look(texture?0:1,{t:texture,c:RED,fold:texture?.16:0,deep:60});quad(q(u0,w1,-CH),q(CW,w1,-CH),q(CW,w1,CH),q(u0,w1,CH),n);
  look(0,{t:"inside",fold:.12});quad(q(u0,w0,-CH),q(CW,w0,-CH),q(CW,w0,CH),q(u0,w0,CH),m);
  look(1,{c:texture?[.93,.77,.44,1]:RED});quad(q(CW,w0,-CH),q(CW,w1,-CH),q(CW,w1,CH),q(CW,w0,CH),[c,0,s]);[-1,1].forEach(y=>quad(q(u0,w0,y*CH),q(CW,w0,y*CH),q(CW,w1,y*CH),q(u0,w1,y*CH),[0,y,0]));}

let W=0,H=0,cur=0,target=0,raf=0,last=0,tx=0,ty=0,px=0,py=0,wideView=false;
function size(){W=stage.clientWidth;H=stage.clientHeight;wideView=W>=900||W>H*1.25;const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*d);cv.height=Math.round(H*d);gl.viewport(0,0,cv.width,cv.height);}
/* where the eye is at time t: S = pixels per page, x = the point of the book in the middle, (ox,oy) = where that point stands on the screen, from the middle */
const path=(keys,t)=>{let i=keys.findIndex(k=>k[0]>t);if(i<0)return keys.at(-1).slice(1);if(!i)return keys[0].slice(1);const a=keys[i-1],b=keys[i],e=ease((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],e));};
function eye(t){
  if(wideView){const low=H<520,E=low?[W*.222,0,-W*.235,0]:[Math.min(W*.42,H*.6),0,0,-H*.115];const C=Math.min(H*.66,W*.36),S=Math.min(W*.42,H*.66),y=H*.005;return path([[0,C,.5,W*.225,H*.01],[.9,C*1.03,.5,W*.225,H*.01],[2,S,0,0,y],[7.8,S,0,0,y],[8.7,...E],[LAST,...E]],t);}
  const top=head.offsetTop+head.offsetHeight,room=H-top-64,C=Math.min(W*.7,room*.86),y0=top+room/2-H/2,S=W*.455,R=Math.min(W*.86,H*.56),y=-H*.05,M=mix(S,R,.45);
  return path([[0,C,.5,0,y0],[.9,C,.5,0,y0],[1.55,S*1.5,.42,0,y],[2.1,R,.5,0,y],[2.7,R,.5,0,y],[3.1,M,.1,0,y],[3.6,R,-.5,0,y],[4.1,R,-.5,0,y],[4.6,R,.5,0,y],[5,R,.5,0,y],[5.4,M,.1,0,y],[5.9,R,-.5,0,y],[6.4,R,-.5,0,y],[6.95,R,.5,0,y],[7.7,R,.5,0,y],[8.7,S,0,0,-H*.13],[LAST,S,0,0,-H*.13]],t);}

function draw(t){
  const open=ramp(t,1,2),turns=TURN.map(([a,b])=>clamp((t-a)/(b-a))),[S,fx,ox,oy]=eye(t),fov=.5,D=H/(2*Math.tan(fov/2)*S);
  const idle=1-ramp(t,.6,1.7),tilt=mix(.3,.34,open)-py*.05,yaw=.52*idle*(1-.35*ramp(t,0,1))+px*.07,roll=-.05*idle;
  const near=Math.max(.1,D-1.7),far=D+2.4,f=1/Math.tan(fov/2),proj=new Float32Array([f*H/W,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]);
  const v=mul(move(ox/S,-oy/S,-D),mul(rot("z",roll),mul(rot("x",-tilt),mul(rot("y",yaw),move(-fx,0,0)))));
  gl.uniformMatrix4fv(U.m,false,mul(proj,v));gl.uniformMatrix4fv(U.v,false,v);
  let L=[-.34,.42,.84];const ll=Math.hypot(...L);L=L.map(x=>x/ll);/* paper that lies open, and the closed cover, are both in full light */const up=[v[8],v[9],v[10]];flatD=mix(L[0]*up[0]+L[1]*up[1]+L[2]*up[2],L[1]*Math.sin(.34)+L[2]*Math.cos(.34),open);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const phi=open*Math.PI/2,ang=Math.PI*open,hinge=[-T*Math.sin(phi),T*Math.cos(phi)+(1-open)*.005],tip=hinge[0]+Math.cos(ang)*CW;
  /* the shadow under the book: a wide soft one and a narrow dark one */
  const left=Math.min(0,tip);gl.enable(gl.BLEND);gl.depthMask(false);
  [[.17,.05,.3],[.035,.012,.34]].forEach(([soft,off,a])=>{look(3,{c:[.05,.17,.15,soft]});gl.uniform4f(U.box,left+off*.5,-CH-off*2,CW+off,CH-off*1.5);gl.uniform4f(U.lit,0,0,0,a);const z=-B-.012;quad([-1.6,-1.1,z],[1.6,-1.1,z],[1.6,1.1,z],[-1.6,1.1,z],[0,0,1]);});
  gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform4f(U.lit,...L,1);gl.uniform3f(U.thr,0,0,0);
  /* boards and spine */
  const joint=-B*Math.cos(phi);board([0,0],0,-1,"",joint);
  look(1,{c:[.827,.251,.184,1]});const cf=Math.cos(phi),sf=Math.sin(phi),up1=[hinge[0]-B*cf-B*cf*sf,hinge[1]-B*sf+B*cf*cf],lo=[-B*cf+B*cf*sf,-B*sf-B*cf*cf];quad([up1[0],-CH,up1[1]],[lo[0],-CH,lo[1]],[lo[0],CH,lo[1]],[up1[0],CH,up1[1]],[-cf,0,-sf]);
  if(open>0){look(0,{t:"inside",fold:.3});quad([hinge[0],-CH,hinge[1]],[0,-CH,0],[0,CH,0],[hinge[0],CH,hinge[1]],[Math.cos(phi),0,Math.sin(phi)]);}
  /* what a turning leaf (or the cover) throws on the pages below */
  const now=turns.findIndex(x=>x>0&&x<1);let tipX=0;
  /* page block: its three cut edges */
  const PAPER=[.965,.94,.87,1];look(2,{c:PAPER});quad([1,-.5,0],[1,.5,0],[1,.5,T],[1,-.5,T],[1,0,0],[0,0,0,0,0,1,0,1]);[-1,1].forEach(y=>quad([0,y*.5,0],[1,y*.5,0],[1,y*.5,T],[0,y*.5,GUT],[0,y,0]));
  if(now>=0){tipX=sheet(turns[now],3-now);gl.uniform3f(U.thr,.3*Math.sin(Math.PI*turns[now]),tipX,0);}
  else if(open>0&&open<1)gl.uniform3f(U.thr,.38*Math.sin(Math.PI*Math.min(1,open*1.1)),tip,0);
  const FR=["belongs","listening","door"],BK=["knock","bike","jumpL"];
  /* the last right page lies on the block; only leaves that can be seen are drawn */
  sheet(0,0);drawSheet("jumpR");
  turns.forEach((x,i)=>{if(i===now)return;if(x===0&&(i===0||turns[i-1]>0)||x===1&&(i===2||turns[i+1]<1)){sheet(x,3-i);drawSheet(FR[i],BK[i]);}});
  if(now>=0){gl.uniform3f(U.thr,0,0,0);sheet(turns[now],3-now);drawSheet(FR[now],BK[now]);}
  gl.uniform3f(U.thr,0,0,0);board(hinge,ang,1,"cover",joint);
}

const show=(e,o)=>{o=clamp(o);if(e._o===o)return;e._o=o;e.style.opacity=o;e.style.visibility=o<.02?"hidden":"visible";};
function face(t){show(head,1-ramp(t,.95,1.3));show(hint,1-ramp(t,.15,.5));caps.forEach(c=>{const [a,b]=c.dataset.at.split(",").map(Number);show(c,Math.min(ramp(t,a-.2,a),1-ramp(t,b,b+.2)));});show(end,ramp(t,8.55,8.95));}
let written=0;/* the example name is written by the scroll, or by itself if nobody scrolls */
function frame(ms){raf=0;const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;
  if(calm.matches){cur=target=STOPS.reduce((a,b)=>Math.abs(b-target)<Math.abs(a-target)?b:a);if(scrollY<20)cur=0;}else cur+=(target-cur)*(1-Math.exp(-dt*10));if(Math.abs(target-cur)<.0008)cur=target;
  px+=(tx-px)*(1-Math.exp(-dt*6));py+=(ty-py)*(1-Math.exp(-dt*6));
  const n=calm.matches?EG.length:Math.max(written,Math.floor(clamp((cur-.12)/.5)*(EG.length+.99)));if(n!==shown&&n>shown){shown=n;if(!name)redo.add("cover");}
  /* at most one page is drawn anew per frame, so typing stays smooth; the cover first */
  if(redo.size){const k=redo.has("cover")?"cover":[...redo][0];redo.delete(k);upload(k);}
  draw(cur);face(cur);
  if(cur!==target||redo.size||Math.abs(tx-px)+Math.abs(ty-py)>.002)wake();}
function wake(){if(!raf)raf=requestAnimationFrame(frame);}
const onScroll=()=>{const max=run.offsetHeight-H;target=clamp(scrollY/max)*LAST;wake();};

setup();size();
gl.canvas.addEventListener("webglcontextlost",e=>e.preventDefault());gl.canvas.addEventListener("webglcontextrestored",()=>{setup();size();wake();});
ART.cover.onload=()=>again("cover");
/* the inside pictures come after the cover */
const rest=()=>{for(const [k,f,p] of [["listening","listening"],["door","door"],["jumpL","jump-l"],["jumpR","jump-r"]]){ART[k]=pic(f+".webp");ART[k].onload=()=>again(k);}};
if(ART.cover.complete){again("cover");rest();}else{ART.cover.addEventListener("load",rest);ART.cover.addEventListener("error",rest);}
loadFonts().then(()=>{let i=0;setTimeout(function next(){if(name||written>=EG.length)return;written=++i;wake();setTimeout(next,230);},1800);});
addEventListener("scroll",onScroll,{passive:true});new ResizeObserver(()=>{size();onScroll();}).observe(stage);
if(matchMedia("(hover:hover) and (pointer:fine)").matches&&!calm.matches)addEventListener("pointermove",e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;wake();},{passive:true});
let wait;kid.addEventListener("input",()=>{name=kid.value.trim().replace(/\s+/g," ");shown=EG.length;setLinks();again("cover");clearTimeout(wait);wait=setTimeout(all,250);});
kid.addEventListener("keydown",e=>{if(e.key==="Enter")kid.blur();});
name=kid.value.trim();setLinks();onScroll();
window.HHOpening={draw:t=>{target=cur=t;draw(t);face(t);},busy:()=>redo.size};
})();
