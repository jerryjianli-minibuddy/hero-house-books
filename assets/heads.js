/* The child's real head, cut out of a photo with a paper edge, to put on a cartoon player (Jian, Dec 25). Loaded only when there is a photo.
   Everything runs on the visitor's own device, in a worker (this same file). The print page runs the same code. Three small models, see assets/heads/README.md:
   det finds faces, mesh says where the eyes and the chin are, seg says which points are hair, face, neck or clothes.
   The head is turned upright, then cut along its own line: hair, face, ears, a hat and a hood or headscarf stay; neck and shoulders go. Never a round head, in any book (Jian, Jan 1, 2027: "I want all pictures to be able to crop out the head, no circles").
   What made it hard (a hand in front, from the side, two children cheek to cheek, a head that leaves the photo) comes back as "weak", and the parent hears about it in the photo window (photos.js). When there is no head to cut at all it is the blank drawn one (blank), which never prints.
   HHHeads.find(image) -> {x, y, s}: the biggest face, in the photo's own points. HHHeads.get(url) -> {src, r: width / height, chin, mid: where the chin is, as shares, tall: height in face sizes, map: where long hair is, egg: why there is no head, only the blank one, or "", weak: why a cut isn't as good as it could be, or "",
   tone: a color for the arms, neck: the face's own color, for the bit of neck under the chin}. */
(function(){
if(typeof window==="undefined"){const ses={},DIM={det:[1,128,128,3],mesh:[1,256,256,3],seg:[1,256,256,3]};let on=null;
  const start=m=>{if(!on){importScripts("cutout/ort.wasm.min.js");ort.env.wasm.wasmPaths=new URL("cutout/",self.location.href).href;ort.env.wasm.numThreads=1;ort.env.logLevel="error";on=true;}return ses[m]||(ses[m]=ort.InferenceSession.create(new URL(`heads/${m}.onnx`,self.location.href).href));};
  self.onmessage=async e=>{const {id,m,a}=e.data;try{const s=await start(m),r=await s.run({[s.inputNames[0]]:new ort.Tensor("float32",new Float32Array(a),DIM[m])}),o=s.outputNames.map(n=>Float32Array.from(r[n].data));self.postMessage({id,o},o.map(x=>x.buffer));}catch(x){delete ses[m];self.postMessage({id,err:String(x&&x.message||x)});}};return;}
const SRC=document.currentScript.src,done={},wait={},calls={},cl=(v,a,b)=>v<a?a:v>b?b:v;let wk=null,n=0;
/* the same picture asked twice (another hair style on the same face) gets the same answer at once */
const told=new Map(),ask=(m,a)=>{let h=a.length;const u=new Uint32Array(a.buffer,a.byteOffset,a.length);for(let i=0;i<u.length;i++)h=Math.imul(h^u[i],16777619)+(h>>>15)|0;const k=m+h;if(told.has(k))return told.get(k);const r=run(m,a);told.set(k,r);r.catch(()=>told.delete(k));if(told.size>24)told.delete(told.keys().next().value);return r;};
const run=(m,a)=>new Promise((ok,no)=>{const id=++n,t=setTimeout(()=>{delete calls[id];no(new Error("slow"));},90000);calls[id]=r=>{clearTimeout(t);r.err?no(new Error(r.err)):ok(r.o);};
  if(!wk){wk=new Worker(SRC);wk.onmessage=e=>{const f=calls[e.data.id];delete calls[e.data.id];f&&f(e.data);};wk.onerror=()=>{wk=null;for(const k in calls){const f=calls[k];delete calls[k];f({err:"worker"});}};}
  wk.postMessage({id,m,a:a.buffer},[a.buffer]);});
const sheet=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h||w;const x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";return x;};
/* a square of the photo, "size" wide around x, y and turned by a, drawn n points wide */
const square=(c,x,y,size,a,n,bg)=>{const q=sheet(n);if(bg){q.fillStyle=bg;q.fillRect(0,0,n,n);}q.translate(n/2,n/2);q.scale(n/size,n/size);q.rotate(-a);q.translate(-x,-y);q.drawImage(c,0,0);return q;};
const back=(x,y,size,a,n)=>(u,v)=>{const p=(u/n-.5)*size,q=(v/n-.5)*size;return [x+p*Math.cos(a)-q*Math.sin(a),y+p*Math.sin(a)+q*Math.cos(a)];};
const floats=(q,lo)=>{const n=q.canvas.width,d=q.getImageData(0,0,n,n).data,a=new Float32Array(n*n*3);for(let i=0;i<n*n;i++)for(let k=0;k<3;k++)a[i*3+k]=lo?d[i*4+k]/127.5-1:d[i*4+k]/255;return a;};
const box=(s,w,h,r)=>{const a=new Float32Array(s.length),b=new Float32Array(s.length),q=2*r+1;
  for(let y=0;y<h;y++){const o=y*w;let t=s[o]*(r+1);for(let i=1;i<=r;i++)t+=s[o+Math.min(w-1,i)];for(let x=0;x<w;x++){a[o+x]=t/q;t+=s[o+Math.min(w-1,x+r+1)]-s[o+Math.max(0,x-r)];}}
  for(let x=0;x<w;x++){let t=a[x]*(r+1);for(let i=1;i<=r;i++)t+=a[Math.min(h-1,i)*w+x];for(let y=0;y<h;y++){b[y*w+x]=t/q;t+=a[Math.min(h-1,y+r+1)*w+x]-a[Math.max(0,y-r)*w+x];}}return b;};
/* how far each point is from the nearest "on" one: two sweeps, close enough for an edge of a few points */
const far=(on,w,h)=>{const d=new Float32Array(w*h),D=Math.SQRT2;for(let i=0;i<d.length;i++)d[i]=on[i]?0:1e6;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let v=d[i];if(x)v=Math.min(v,d[i-1]+1);if(y){v=Math.min(v,d[i-w]+1);if(x)v=Math.min(v,d[i-w-1]+D);if(x<w-1)v=Math.min(v,d[i-w+1]+D);}d[i]=v;}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;let v=d[i];if(x<w-1)v=Math.min(v,d[i+1]+1);if(y<h-1){v=Math.min(v,d[i+w]+1);if(x<w-1)v=Math.min(v,d[i+w+1]+D);if(x)v=Math.min(v,d[i+w-1]+D);}d[i]=v;}return d;};
/* all "on" points that hang together with point i */
const flood=(on,w,h,s)=>{const k=new Uint8Array(w*h),st=[];for(const i of s)if(on[i]&&!k[i]){k[i]=1;st.push(i);}while(st.length){const i=st.pop(),x=i%w;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<k.length&&on[j]&&!k[j]){k[j]=1;st.push(j);}}return k;};
/* ---------- where the faces are. A baby on a blanket may lie sideways, so the photo is tried turned too ---------- */
const ANCH=[];[[16,2],[8,6]].forEach(([g,k])=>{for(let y=0;y<g;y++)for(let x=0;x<g;x++)for(let i=0;i<k;i++)ANCH.push([(x+.5)/g,(y+.5)/g]);});
async function look(c,X,Y,size,a){const [r,s]=await ask("det",floats(square(c,X,Y,size,a,128,"#808080"),true)),at=back(X,Y,size,a,1),l=[];
  for(let i=0;i<896;i++){const p=1/(1+Math.exp(-cl(s[i],-50,50)));if(p<.5)continue;const v=k=>[r[i*16+k]/128+ANCH[i][0],r[i*16+k+1]/128+ANCH[i][1]],[x,y]=at(...v(0)),e=at(...v(4)),f=at(...v(6));l.push({p,x,y,s:r[i*16+2]/128*size,a:Math.atan2(f[1]-e[1],f[0]-e[0])});}
  return l;}
async function faces(c){const W=c.width,H=c.height;let most=[];for(const t of [0,90,-90,40,-40,180]){for(const z of [1.05,1.7]){if(t&&z>1.1)continue;const a=t*Math.PI/180,size=Math.max(W,H)*z*(t%90?1.35:1),l=await look(c,W/2,H/2,size,a);
    l.sort((p,q)=>q.p-p.p);const keep=[];for(const f of l)if(!keep.some(g=>Math.hypot(g.x-f.x,g.y-f.y)<.5*Math.max(g.s,f.s)))keep.push(f);
    if(keep.length&&(!most.length||keep[0].p>most[0].p+.05))most=keep;if(most.length&&most[0].p>.8)return most;}}
  return most;}
/* 478 points on a face, in the photo's own places; run twice, because the second look is upright and centered */
async function mesh(c,f){let x=f.x,y=f.y,s=f.s*1.7,a=f.a,P=null,sure=0;for(let k=0;k<2;k++){const [o,p]=await ask("mesh",floats(square(c,x,y,s,a,256,"#808080"))),at=back(x,y,s,a,256);P=Array.from({length:478},(_,i)=>at(o[i*3],o[i*3+1]));sure=p[0];
    let m=[1e9,1e9,-1e9,-1e9];const e=Math.atan2(P[263][1]-P[33][1],P[263][0]-P[33][0]),C=Math.cos(-e),S=Math.sin(-e);for(const [u,v] of P){const q=u*C-v*S,r=u*S+v*C;m=[Math.min(m[0],q),Math.min(m[1],r),Math.max(m[2],q),Math.max(m[3],r)];}
    const u=(m[0]+m[2])/2,v=(m[1]+m[3])/2;x=u*Math.cos(e)-v*Math.sin(e);y=u*Math.sin(e)+v*Math.cos(e);s=1.5*Math.max(m[2]-m[0],m[3]-m[1]);a=e;}
  return {P,sure,a};}
const OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
/* arms and legs have the color of the face: its own color, pulled a little toward drawn skin colors, because some light makes a photo too red or too gray. [how light the face is, color] */
const TANS=[[210,[243,211,182]],[185,[235,192,156]],[165,[219,168,128]],[145,[196,142,102]],[120,[158,106,74]],[95,[122,78,54]],[70,[96,60,43]]];
const tan=y=>{y=cl(y,70,210);const i=Math.max(1,TANS.findIndex(t=>y>=t[0])),[a,A]=TANS[i-1],[b,B]=TANS[i],t=(y-b)/(a-b);return B.map((v,k)=>v+(A[k]-v)*t);},skin=c=>{const y=.3*c[0]+.59*c[1]+.11*c[2],t=tan(y),d=cl(.3*(y-150),-8,10)/* a flat color looks darker beside a pale face and paler beside a dark one */;return `rgb(${c.map((v,k)=>Math.round(cl(.65*v+.35*t[k]+d,30,250))).join()})`;};
const arms=c=>({tone:skin(c),neck:c});
function tone(X,f){const S=f.s,l=[];for(const [dx,dy] of [[-.2,.1],[.2,.1],[-.15,.2],[.15,.2],[0,.02],[0,-.2]]){const r=Math.max(2,Math.round(.05*S)),a=X.getImageData(Math.round(f.x+dx*S)-r,Math.round(f.y+dy*S)-r,2*r,2*r).data;for(let i=0;i<a.length;i+=4)if(a[i+3])l.push([.3*a[i]+.59*a[i+1]+.11*a[i+2],0,[a[i],a[i+1],a[i+2]]]);}
  if(l.length<20)return {};l.sort((p,q)=>p[0]-q[0]);const of=(a,b)=>{const n=l.slice(Math.round(l.length*a),Math.round(l.length*b));return [0,1,2].map(i=>n.reduce((s,v)=>s+v[2][i],0)/n.length);},y=c=>.3*c[0]+.59*c[1]+.11*c[2],lit=of(.5,.8),mid=of(.28,.62),k=y(mid)/y(lit),/* the middle of the face, not its shine; a face with one half in shadow stays near its lit half */c=(k<.9?lit.map(v=>v*.92):mid).map(Math.round);
  /* the lit cheek as it will print: no drawn hand may be lighter than that (kidTone in site.js) */
  const cheek=[-.2,.2].map(dx=>{const r=Math.max(2,Math.round(.06*S)),a=X.getImageData(Math.round(f.x+dx*S)-r,Math.round(f.y+.1*S)-r,2*r,2*r).data,q=[[],[],[]];for(let i=0;i<a.length;i+=4)if(a[i+3])for(let k=0;k<3;k++)q[k].push(a[i+k]);return q.map(v=>v.sort((m,n)=>m-n)[v.length>>1]||0);}).sort((p,q)=>y(q)-y(p))[0];
  return {tone:skin(c),neck:c,cheek};}
/* the cut piece with its paper edge. on = the points that stay, f = {x, y, s: size of the face}, b = half as wide as the jaw */
async function paper(X,on,w,h,f,b,egg,colors,long){const S=f.s;
  /* along the jaw the edge gets thinner and is gone before the chin: a white line over the neck looked like a cut (Jian, Dec 25) */
  const rim=(x,y)=>{const u=Math.abs(x-f.x)/b;if(ink)return 1;return Math.max(cl(1-(y-f.y-(egg?.2:.02)*S)/(.2*S),0,1),cl((u-1.08)/.14,0,1));};
  /* the birthday books are drawn with an ink line around everything: there the head has one too, all the way around, chin and hair (HHLine, set by site.js). Team books keep the paper edge. "sticker" (You're Welcome): a white edge outside the line, like around the drawn stickers; site.js lays it behind the drawn body */
  const ink=!!window.HHLine,white=window.HHLine==="sticker",white0=white,I=Math.max(1.5,.0125*S),C=ink?[52,38,32]:[253,250,243],E=white?I+.05*S:ink?I:Math.max(4,.033*S),P=Math.ceil(E)+3,W=w+2*P,H=h+2*P,big=new Uint8Array(W*H);for(let y=0;y<h;y++)for(let x=0;x<w;x++)big[(y+P)*W+x+P]=on[y*w+x];
  const out=far(big,W,H),inn=far(big.map(v=>1-v),W,H),src=X.getImageData(0,0,w,h).data;let x0=W,x1=0,y0=H,y1=0;
  const E0=E;/* the paper edge needs room: in the small gap between the head and a pigtail there is none */
  const room=(()=>{const o=new Uint8Array(W*H),l=[],r=1.7*E;for(let i=0;i<W*H;i++)if((i<W||i>=W*(H-1)||i%W===0||i%W===W-1)&&!big[i]){o[i]=1;l.push(i);}for(let k=0;k<l.length;k++){const j=l[k],x=j%W;for(const q of [x?j-1:-1,x<W-1?j+1:-1,j-W,j+W])if(q>=0&&q<W*H&&!o[q]&&!big[q]&&(out[q]>r||k<0)){o[q]=1;l.push(q);}}const f=far(o,W,H);return f.map((v,i)=>v<=r+(big[i]?6:1.5)?1:0);})();
  /* a sticker is cut in one easy line: narrow bays between the hair and the cheek are white, not a sliver of the page */
  const bay=white&&(()=>{const f=far(big.map((v,i)=>v||out[i]<=3.2*E?0:1),W,H);return f.map(v=>v>2.2*E?1:0);})();
  /* in a hollow of the hair the line leaves a hair-thin gap to the hair: closed */
  if(ink){const z=Math.max(2,Math.round(I*.8)),full=room.map((v,i)=>v||big[i]?1:0);for(let y=z;y<H-z;y++)for(let x=z;x<W-z;x++){const i=y*W+x;if(full[i])continue;for(const q of [1,W,W+1,W-1]){let a=0,b=0;for(let k=1;k<=z;k++){a=a||full[i+q*k];b=b||full[i-q*k];}if(a&&b){room[i]=1;break;}}}}
  /* between two long locks the chin meets the neck without a line, and the line of the locks begins thin there: a sudden start looked like a step at the collar */
  const thin=long===2&&ink?(x,y)=>y<f.y+.3*S?1:cl((Math.abs(x-f.x)/S-.17)/.2,0,1):()=>1;
  const draw=(edge,plain)=>{const E=plain?I:E0,white=!plain&&white0,Q=sheet(W,H),D=Q.createImageData(W,H),o=D.data;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,d=big[i]?.5-inn[i]:out[i]-.5,e=room[i]?E*edge(x-P,y-P)*thin(x-P,y-P):0,a=white&&bay[i]&&edge(x-P,y-P)>.9?1:cl(e-d+.5,0,1);if(!a)continue;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
    let [r,g,l]=C;if(white&&!big[i]){const t=cl(d-I+.5,0,1);r+=(255-r)*t;g+=(255-g)*t;l+=(255-l)*t;}const px=x-P,py=y-P;if(px>=0&&py>=0&&px<w&&py<h){const j=(py*w+px)*4,t=cl(-2*e/E-d+.5,0,1)*src[j+3]/255;r+=(src[j]-r)*t;g+=(src[j+1]-g)*t;l+=(src[j+2]-l)*t;}
    o[i*4]=r;o[i*4+1]=g;o[i*4+2]=l;o[i*4+3]=a*255;}Q.putImageData(D,0,0);return Q.canvas;};
  const save=c=>{const F=sheet(x1-x0+1,y1-y0+1);F.drawImage(c,-x0,-y0);return new Promise(r=>F.canvas.toBlob(v=>r(URL.createObjectURL(v)),"image/png"));};
  /* long hair lies on the sleeves: no edge there, or it wipes out the elbow. `back` has the edge all around, for hair that hangs behind the body */
  const all=draw(rim),/* a sticker: the white edge (rim) lies behind the drawn body, the head on top has only the ink line */line=white&&draw(()=>1,true),chin=f.y+.52*S,top=long&&!ink&&draw((x,y)=>rim(x,y)*cl(1-(y-chin+.16*S)/(.16*S),0,1)),nw=x1-x0+1,nh=y1-y0+1;
  /* a small map of long hair, 72 wide: site.js cuts off what a raised arm parts from the head */
  const mw=72,mh=Math.round(72*nh/nw),map=long&&Array.from({length:mh},(_,y)=>Array.from({length:mw},(_,x)=>{const i=Math.round(y0+(y+.5)/mh*nh)*W+Math.round(x0+(x+.5)/mw*nw);return big[i]||out[i]<=E*.8?1:0;}).join("")).join("|");
  return {src:await save(line||top||all),...(line?{rim:await save(all)}:{}),...(top?{back:await save(all)}:{}),...(map?{map}:{}),r:nw/nh,chin:Math.min(1,(chin+P-y0)/nh),mid:(f.x+P-x0)/nw,tall:nh/S,egg:egg||"",...colors};}
/* no head to cut: the blank one, like in a book without a photo. why goes to the parent and stops the print file */
const BLANK="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100"><path d="M40 2C63 2 77 21 77 47C77 75 59 98 40 98C21 98 3 75 3 47C3 21 17 2 40 2Z" fill="#fffdf7" stroke="#1d5550" stroke-width="2" stroke-dasharray="5 4"/></svg>');
const blank=(why,colors)=>({src:BLANK,r:.8,chin:.98,mid:.5,tall:1.55,egg:why,weak:"",...colors});
/* the printed page gets more detail than the screen */
const N=window.HHPrintRun?1460:760;
async function make(url,twin){const hair=twin?null:hairOf(url);
  const im=new Image();im.src=url;await im.decode();const k=Math.min(1,1.45*N/Math.max(im.naturalWidth,im.naturalHeight)),A=sheet(Math.round(im.naturalWidth*k),Math.round(im.naturalHeight*k)),c=A.canvas,w=c.width,h=c.height;A.drawImage(im,0,0,w,h);
  /* a photo from a dark room prints nearly black. Only when nothing at all in it is bright (the lightest hundredth, whoever is on it) the whole photo is lifted, so a dark face in good light stays as it is */
  {const D=A.getImageData(0,0,w,h),d=D.data,H=new Uint32Array(256);let n=0,s=0,p=255;for(let i=0;i<d.length;i+=36)if(d[i+3]>200){H[Math.round(.3*d[i]+.59*d[i+1]+.11*d[i+2])]++;n++;}while(p>0&&s<n*.01)s+=H[p--];
   if(n&&p<195){const q=Math.min(1.75,1+(195-p)/60),t=Uint8ClampedArray.from({length:256},(_,v)=>255*(1-Math.pow(1-v/255,q)));for(let i=0;i<d.length;i++)if(i%4<3)d[i]=t[d[i]];A.putImageData(D,0,0);}}
  let F=[],m=null,off=false;/* off: the models didn't load */try{F=await faces(c);}catch(e){off=true;}
  /* the big one near the middle: that's who the parent framed */
  F.sort((p,q)=>{const v=f=>f.s*(1-.6*Math.min(1,Math.hypot(f.x-w/2,f.y-h/2)/Math.max(w,h)));return v(q)-v(p);});
  if(F.length)try{m=await mesh(c,F[0]);}catch(e){off=true;}
  if(!m||m.sure<.4)return blank(off?"no model":F.length?"face not clear":"no face",{});
  /* upright, with the face in the middle and room for hair; M = the whole face from the hairline to the chin */
  const mp=(i,j)=>[(m.P[i][0]+m.P[j][0])/2,(m.P[i][1]+m.P[j][1])/2],M=Math.hypot(m.P[10][0]-m.P[152][0],m.P[10][1]-m.P[152][1]),ca=mp(10,152),up=.12*M,X0=ca[0]+up*Math.sin(m.a),Y0=ca[1]-up*Math.cos(m.a),size=2.7*M,g=square(c,X0,Y0,size,m.a,N),z=N/size;if(twin)twin(g);
  const L=m.P.map(([x,y])=>{const p=x-X0,q=y-Y0,C=Math.cos(-m.a),S=Math.sin(-m.a);return [(p*C-q*S)*z+N/2,(p*S+q*C)*z+N/2];}),T=M*z,chin=L[152][1],cx=(L[234][0]+L[454][0])/2*.4+L[152][0]*.6,S=T*SIZE,f={x:cx,y:chin-.52*S,s:S},b=.39*S,eye=(L[33][1]+L[263][1])/2,brow=Math.min(L[105][1],L[334][1]),mouth=L[13][1],xl=L[234][0],xr=L[454][0];
  const jaw=(r,poly)=>{r.up=Math.min(1,r.chin+.03);/* the line of the jaw, from left to right, in shares of the picture: site.js takes long hair off a high collar right under it */const nh=r.tall*S;r.jaw=[];for(let k=-14;k<15;k++){const x=Math.round(cx+k*.03*T);let y=Math.min(N-1,Math.round(chin+.1*T));while(y>eye&&!poly[y*N+x])y--;if(y>eye)r.jaw.push([+(r.mid+(x-cx)/(nh*r.r)).toFixed(4),+(r.chin+(y+.008*T-chin)/nh).toFixed(4)]);}};
  const colors=tone(g,f),px=g.getImageData(0,0,N,N).data;
  let weak="",cloth=false;/* cloth: a hood or a headscarf. It stays on, down to the chin, or it would be cut into a cap */const hard=why=>{weak=weak||why;if(why==="hood")cloth=true;};
  /* the other faces nearby, turned like this one: what is nearer to them is theirs */
  const them=F.slice(1).filter(q=>q.p>.6&&q.s>.4*F[0].s&&Math.hypot(q.x-F[0].x,q.y-F[0].y)<3*F[0].s).map(q=>{const u=q.x-X0,v=q.y-Y0,C=Math.cos(-m.a),D=Math.sin(-m.a);return [(u*C-v*D)*z+N/2,(u*D+v*C)*z+N/2,q.s/F[0].s];});
  const ya=(L[1][0]-xl)/(xr-xl||1);if((ya<.14||ya>.86))hard("from the side");
  if(F.slice(1).some(q=>Math.hypot(q.x-F[0].x,q.y-F[0].y)<1.35*F[0].s&&q.p>.75&&q.s>.5*F[0].s))hard("two faces");
  let sg;try{const q=sheet(256);q.fillStyle="#808080";q.fillRect(0,0,256,256);q.drawImage(g.canvas,0,0,256,256);sg=(await ask("seg",floats(q)))[0];}catch(e){return blank("no model",colors);}
  /* 0 background, 1 hair, 2 neck and hands, 3 face, 4 clothes, 5 other things: hats, glasses. As shares that add up to 1 */
  const p=Array.from({length:6},()=>new Float32Array(65536));for(let i=0;i<65536;i++){let t=0,mx=-1e9;for(let k=0;k<6;k++)mx=Math.max(mx,sg[i*6+k]);for(let k=0;k<6;k++)t+=p[k][i]=Math.exp(sg[i*6+k]-mx);for(let k=0;k<6;k++)p[k][i]/=t;}
  /* a second, closer look at the hair on each side: only there does the model see the bit of room between the head and a pigtail, or a lawn between curls */
  const near=async d=>{const n=1.7*T,X=cx+d*.62*T,Y=chin-.5*T,q=sheet(256);q.fillStyle="#808080";q.fillRect(0,0,256,256);q.drawImage(g.canvas,(n/2-X)*256/n,(n/2-Y)*256/n,N*256/n,N*256/n);const r=(await ask("seg",floats(q)))[0],o=p.map(()=>new Float32Array(65536));
    for(let i=0;i<65536;i++){let t=0,m=-1e9;for(let k=0;k<6;k++)m=Math.max(m,r[i*6+k]);for(let k=0;k<6;k++)t+=o[k][i]=Math.exp(r[i*6+k]-m);for(let k=0;k<6;k++)o[k][i]/=t;}p.forEach((a,k)=>{a[d<0?"l":"r"]={a:o[k],x:X-n/2,y:Y-n/2,n};});};
  const get=(a,u,v)=>{u=cl(u*256-.5,0,254.99);v=cl(v*256-.5,0,254.99);const i=u|0,j=v|0,r=u-i,s=v-j,o=j*256+i;return (a[o]*(1-r)+a[o+1]*r)*(1-s)+(a[o+256]*(1-r)+a[o+257]*r)*s;};
  const at=(a,x,y)=>{const v=get(a,(x+.5)/N,(y+.5)/N),c=x<cx?a.l:a.r;if(!c)return v;const e=(x+.5-c.x)/c.n,f=(y+.5-c.y)/c.n,w=cl(Math.min(e,f,1-e,1-f)/.08,0,1)*cl((Math.abs(x-cx)/T-.3)/.08,0,1);return w?v*(1-w)+w*get(c.a,e,f):v;};
  const part=(x0,x1,y0,y1,...ks)=>{let t=0,n=0;for(let y=y0;y<y1;y+=4)for(let x=x0;x<x1;x+=4){n++;for(const k of ks)t+=at(p[k],x,y);}return n?t/n:0;};
  /* and at the ears, when the face is big enough in the photo to show them; on a team photo with fifteen small faces it would only take time */for(const d of [-1,1])if(M>110||part(Math.round(cx+Math.min(d*.5,d*.95)*T),Math.round(cx+Math.max(d*.5,d*.95)*T),Math.round(Math.max(0,brow)),Math.round(Math.min(N,chin+.3*T)),1)>.1)try{await near(d);}catch(e){}
  /* a hat sits on top; a hood or a scarf also runs down past the eyes */
  const top=part(cx-.3*T,cx+.3*T,L[10][1]-.3*T,L[10][1]-.05*T,4,5),side=Math.max(part(xl-.2*T,xl-.04*T,eye,L[1][1],4,5),part(xr+.04*T,xr+.2*T,eye,L[1][1],4,5));if(top>.35&&side>.45)hard("hood");
  /* a cap shades the face, and a small face has little skin between eyes, mouth and beard: the arms got far too dark (team photo, Dec 30). Then only the cheeks and the nose count */
  if(top>.35){const l=[50,280,101,330,117,346,205,425,6,197].map(i=>{const r=Math.max(2,Math.round(.03*S)),a=g.getImageData(Math.round(L[i][0])-r,Math.round(L[i][1])-r,2*r,2*r).data,t=[0,0,0];for(let j=0;j<a.length;j+=4)for(let q=0;q<3;q++)t[q]+=a[j+q]*4/a.length;return t;}).sort((a,b)=>.3*(a[0]-b[0])+.59*(a[1]-b[1])+.11*(a[2]-b[2])).slice(3,9),c=[0,1,2].map(i=>Math.round(l.reduce((v,t)=>v+t[i],0)/6));Object.assign(colors,arms(c));}
  /* the brim's shadow over the eyes prints as a dark band. Eyes and upper cheeks against the cheeks beside the mouth of the same face, so the color of the skin doesn't matter */
  if(top>.35){const lm=l=>{const v=l.map(i=>{const r=Math.max(2,Math.round(.025*S)),a=g.getImageData(Math.round(L[i][0])-r,Math.round(L[i][1])-r,2*r,2*r).data;let t=0;for(let j=0;j<a.length;j+=4)t+=(.3*a[j]+.59*a[j+1]+.11*a[j+2])*4/a.length;return t;}).sort((p,q)=>p-q);return v[v.length>>1];},q=lm([6,197,118,347,117,346,101,330])/lm([205,425,187,411,36,266]);if(q<.75)hard("cap shade");}
  {let wide=0;for(let y=Math.round(brow-.5*T);y<brow-.05*T;y+=6){let a=N,b=0;/* only cloth that touches the head: arms that are up beside it, with a bit of the room between, are no hood */if(y>0)for(const d of [-4,4])for(let x=cx,gap=0;x>=0&&x<N&&gap<.07*T;x+=d){if(at(p[0],x,y)>.5){gap+=4;continue;}gap=0;if(at(p[4],x,y)+at(p[5],x,y)>.5){a=Math.min(a,x);b=Math.max(b,x);}}wide=Math.max(wide,b-a);}wide/=xr-xl;/* hair shows in front of a hood, never in front of a cap */if(wide>1.75||wide>1.1&&top<.2||side>.75||Math.min(part(xl-.12*T,xl,eye,mouth,4,5),part(xr,xr+.12*T,eye,mouth,4,5))>.42)hard("hood");}/* the last one: a headscarf, never cut into a cap */
  /* the face itself: a hand or a sleeve in front of it can't be cut away */
  const poly=new Uint8Array(N*N);{const q=sheet(N);q.beginPath();OVAL.forEach((i,k)=>q[k?"lineTo":"moveTo"](...L[i]));q.fill();const d=q.getImageData(0,0,N,N).data;for(let i=0;i<poly.length;i++)poly[i]=d[i*4+3]>127?1:0;}
  let hid=0,skin=0,all=0,beard=0,bn=0;for(let y=0;y<N;y+=3)for(let x=0;x<N;x+=3)if(poly[y*N+x]){all++;const a=at(p[2],x,y)+at(p[4],x,y)+at(p[0],x,y);if(y<chin-.08*T){hid+=a;}skin+=at(p[3],x,y);if(y>mouth+.1*T){bn++;beard+=at(p[1],x,y);}}
  if(hid/all>.085)hard("something in front");if(skin/all<.45)hard("face not clear");const bd=beard/Math.max(1,bn)>.3;
  /* the photo's own hair color, as the nearest of the drawn ones */
  const hat=cloth||top>.35,hue=(()=>{const l=[];for(let y=Math.round(Math.max(0,chin-1.5*T));y<eye;y+=4)for(let x=Math.round(cx-.6*T);x<cx+.6*T;x+=4)if(x>=0&&x<N&&!poly[y*N+x]&&px[(y*N+x)*4+3]>250&&at(p[1],x,y)>.85){const i=(y*N+x)*4;l.push([px[i]+px[i+1]+px[i+2],px[i],px[i+1],px[i+2]]);}
    if(l.length<30)return 1;l.sort((a,b)=>a[0]-b[0]);const c=l[Math.floor(l.length*.66)];let b=0,m=1e9;HUES.forEach((h,i)=>{const v=Math.hypot(...h.map((u,t)=>(u-c[t+1])*(t===1?1.2:1)))+2.5*Math.abs((h[0]-h[2])-(c[1]-c[3]));if(v<m){m=v;b=i;}});return b===6&&c[1]-c[3]>22?4:b;/* very light blond isn't gray */})();
  if(hair&&!hat){const why=[["from the side",ya<.14||ya>.86],["something in front",hid/all>.085],["face not clear",skin/all<.45],["not all in the photo",OVAL.some(i=>{const X=Math.round(L[i][0]),Y=Math.round(L[i][1]);return !(px[(Y*N+X)*4+3]>128);})]].find(w=>w[1]);
    const bs=bd&&(()=>{const v=new Float32Array(N*N);for(let y=Math.round(mouth);y<Math.min(N,chin+.4*T);y++)for(let x=Math.round(xl);x<xr;x++)if(px[(y*N+x)*4+3]>250)v[y*N+x]=at(p[1],x,y)+at(p[3],x,y)>.5?1:0;return box(box(v,N,N,Math.round(.02*T)),N,N,Math.round(.02*T));})();
    const Q=await dress(g,L,T,colors.neck||[225,175,140],hair,bs&&((x,y)=>cl((bs[y*N+x]-.5)*6+.5,0,1))),qd=Q.getImageData(0,0,N,N).data,on=new Uint8Array(N*N);for(let i=0;i<on.length;i++)on[i]=qd[i*4+3]>127?1:0;
    const lg=HAIR[hair.k][2]?2:0,r=await paper(Q,on,N,N,f,b,"",colors,lg);if(lg)jaw(r,poly);return Object.assign(r,{weak:why?why[0]:"",hat,hue,hair:hair.k});}
  /* ears: the model often calls them neck, and then a boy with short hair got a head like an egg. Skin right beside the face, from the brows to the mouth, is an ear */
  const ear=(x,y)=>{const u=x<cx?xl-x:x-xr;return u>-.04*T&&u<.17*T&&y>brow&&y<mouth+.02*T?at(p[2],x,y):0;},earAt=(x,y)=>{const u=x<cx?xl-x:x-xr;return u>-.04*T&&u<.17*T&&y>brow&&y<mouth+.02*T&&at(p[3],x,y)+at(p[2],x,y)>.12;};
  const s=new Float32Array(N*N);let wl=0,wr=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;/* nobody's head is wider or taller than this: what lies outside is a neighbor's */
    if(px[i*4+3]<128||Math.hypot((x-cx)/(1.02*T),(y-chin+.72*T)/(1.2*T))>1)continue;if(them.length&&!poly[i]&&them.some(t=>Math.hypot(x-t[0],y-t[1])/t[2]<Math.hypot(x-cx,y-chin+.6*T)))continue;const hat=cloth?(Math.hypot((x-cx)/(.84*T),(y-chin+.66*T)/(1*T))<1?1:0):Math.abs(x-cx)<.68*T&&!(ya>.3&&ya<.7&&brow-y>.2*T&&Math.hypot((x-cx)/(.61*T),(brow-y)/(.9*T))>1)/* a shirt behind the cap is no cap */?cl((brow+.12*T-y)/(.08*T),0,1):0,v=at(p[1],x,y)+at(p[3],x,y)+ear(x,y)+hat*(at(p[4],x,y)+at(p[5],x,y));/* loose hair with the room shining through stays out */s[i]=poly[i]?Math.max(v,y<chin-.06*T?1:v):earAt(x,y)?v+.38:v-.12;
    if(y>brow&&y<mouth&&v>.5){wl=Math.max(wl,cx-x);wr=Math.max(wr,x-cx);}}
  /* below the eyes the hair gets shorter toward the chin in one round line, like a bob: no square ends, no strands over the shirt */
  const mass=d=>part(cx+Math.min(d*.3,d*.85)*T,cx+Math.max(d*.3,d*.85)*T,chin+.06*T,Math.min(N,chin+.36*T),1),long=!bd&&[mass(-1)>.22,mass(1)>.22],/* a ponytail that comes forward, loose hair beside the cheek, pigtails: all of it stays, or a girl reads as a boy with short hair. How much hair there is outside the face from the eyes down, in face sizes, and how wide it is at once */
    beside=d=>{const c=d<0?cx-xl:xr-cx;let n=0,w=0,o=0;for(let y=Math.round(eye+.1*T);y<Math.min(N,chin+.3*T);y+=3){let run=0,gap=0;for(let u=Math.round(c+.03*T);u<1.02*T;u+=3){const h=at(p[1],cx+u*d,y)>.45;if(at(p[0],cx+u*d,y)>.6)gap++;if(h){if(gap&&y<mouth)o+=gap;gap=0;n++;run++;if(y<mouth&&u>c+.2*T)w=Math.max(w,run*3/T);}else run=0;}}return [n*9/T/T,w,o*9/T/T];},
    sides=[beside(-1),beside(1)],/* hair that lies on the cheek is loose hair, even when the wall shows between two curls: taken for a pigtail it lost a square piece (Jan 1, 2027) */loose=[part(xl-.13*T,xl-.03*T,eye+.1*T,mouth,1),part(xr+.03*T,xr+.13*T,eye+.1*T,mouth,1)],pig=[0,1].map(k=>!bd&&!long[k]&&loose[k]<.6&&sides[k][1]>.15&&sides[k][0]>.05&&sides[k][2]>.004),/* a few wisps under a bun, more room than hair, are no lock */lock=[0,1].map(k=>!bd&&!long[k]&&!pig[k]&&sides[k][0]>.012&&!(sides[k][0]<.08&&sides[k][2]>.3*sides[k][0]&&loose[k]<.6));lock.forEach((v,k)=>{if(v)long[k]=true;});const end=u=>{const v=Math.abs(u)/T;return chin+(.34-1.5*Math.max(0,v-.5)**2-1.1*Math.max(0,.42-v)**2)*T;};
  /* loose hair in front of one shoulder and behind the other: cut out, one side was long and the other chopped (Jian, Jan 2, 2027). The long side is the same hair, so it goes on the other side too, seen in a mirror, and everything runs once more.
     Not a ponytail (the cheek is free), not from the side, not with a second head there */
  const down=[0,1].map(k=>{let yB=0;for(let y=Math.round(mouth);y<Math.min(N-2,chin+.34*T);y+=3){let n=0;for(let u=.25*T;u<T;u+=4)if(at(p[1],cx+(k?u:-u),y)>.5)n+=4;if(n>.08*T)yB=y;}return Math.max(yB,mouth);}),
    /* hair over the ear hangs loose, a ponytail leaves the ear free */over=[part(xl-.07*T,xl,eye,mouth-.05*T,1),part(xr,xr+.07*T,eye,mouth-.05*T,1)];
  {const k=down[0]>down[1]?0:1,d=k?-1:1;if(long&&long[k]&&!pig[0]&&!pig[1]&&down[k]-down[1-k]>.2*T&&loose[k]>.55&&(!lock[k]||over[k]>.55||loose[1-k]>.55)){
    if(ya>.24&&ya<.76&&!them.length&&!cloth){if(!twin){const from=new Int32Array(N*N),A=new Float32Array(N*N),own=d>0?xr-cx:cx-xl,oth=d>0?cx-xl:xr-cx,q=u=>Math.round(cx-(u-own+oth)*d),top=brow-.15*T;
      for(let y=Math.round(Math.max(0,top));y<N;y++){let uh=-1,n=0;for(let u=Math.round(own*(y>chin?.35:.85));u<1.05*T;u++){const x=q(u);if(x<0||x>=N||px[(y*N+x)*4+3]<128)break;n=at(p[1],x,y)>.6?n+1:0;if(n>.03*T){uh=u-n+1;break;}}if(uh<0)continue;
        for(let u=Math.round(own*(y>chin?.35:.5));u<1.05*T;u++){const x=Math.round(cx+u*d),i=y*N+x;if(x<0||x>=N||poly[i])continue;/* between the ear and the lock the hair goes on */const v=u<uh?uh+Math.min(uh-u,.12*T)+2:u,z=q(Math.round(v));if(z<0||z>=N||u<uh&&(y>chin||uh-u>.25*T))continue;
          from[i]=y*N+z;A[i]=cl((at(p[1],z,y)-.35)/.3,0,1)*cl((y-top)/(.3*T),0,1)*cl(1-2*(at(p[3],x,y)+ear(x,y)),0,1);}}
      const B=box(A,N,N,Math.max(1,Math.round(.005*T)));
      return Object.assign(await make(url,g=>{const I=g.getImageData(0,0,N,N),o=I.data,s=o.slice();for(let i=0;i<N*N;i++){const j=from[i];if(!B[i]||!j)continue;for(let t=0;t<3;t++)o[i*4+t]+=(s[j*4+t]-o[i*4+t])*B[i];if(B[i]>.5)o[i*4+3]=255;}g.putImageData(I,0,0);}),{twin:true});}}
    else hard("one side long");}}
  /* the end of a ponytail that looks out under an ear, but not beside the cheek, would be a lump */
  const cheek=(a,b)=>part(a,b,eye+.12*T,mouth-.04*T,1),stub=!bd&&!cloth&&[!long[0]&&!pig[0]&&cheek(xl-.16*T,xl-.02*T)<.5,!long[1]&&!pig[1]&&cheek(xr+.02*T,xr+.16*T)<.5];
  const low=chin+.045*T;wl=Math.min(wl+2,.95*T);wr=Math.min(wr+2,.95*T);
  for(let y=Math.round(eye);y<N;y++){const t=(y-eye)/(low-eye),q=t<1?Math.pow(1-t*t*t,1/3):0;for(let x=0;x<N;x++){const u=x-cx,i=y*N+x;if(bd&&Math.abs(u)<.3*T&&y<chin+.35*T)continue;if(long&&long[u<0?0:1]&&y>brow){if(y>end(u)||y>chin&&Math.abs(u)<.2*T)s[i]=0;else if(y>chin-.1*T&&!poly[i])s[i]=Math.min(1,at(p[1],x,y)*1.25);continue;}if(pig[u<0?0:1]){const c=u<0?cx-xl:xr-cx,a=Math.abs(u);if(a>c+.1*T){s[i]=y>chin+.2*T?0:Math.min(1,at(p[1],x,y)*1.35);continue;}}if(stub&&stub[u<0?0:1]&&y>L[1][1]){if(at(p[3],x,y)+ear(x,y)>.5)continue;const c=(u<0?cx-xl:xr-cx)+.05*T,k=cl((y-L[1][1])/(mouth-L[1][1]),0,1),j=cl((y-mouth+.06*T)/(chin-mouth),0,1);if(!poly[i]&&Math.abs(u)>c*(1-.6*j*j)-.03*T*j+(1-k)*.3*T){s[i]=0;continue;}}if((u<-wl*q||u>wr*q)&&!(at(p[3],x,y)+ear(x,y)>.5&&y<chin-.12*T))s[i]=0;}}
  let on=box(box(s,N,N,Math.round(.012*T)),N,N,Math.round(.012*T)).map(v=>v>.5?1:0);
  /* the jaw as wide as it is: the points of the face lie a little inside it */
  {const o=far(poly,N,N);for(let y=Math.round(L[1][1]);y<chin;y++){const m=.028*T*cl((y-L[1][1])/(.15*T),0,1)*cl((chin-y)/(.1*T)+.35,0,1);for(let x=0;x<N;x++){const i=y*N+x;if(!on[i]&&o[i]<=m&&at(p[3],x,y)+at(p[2],x,y)>.5)on[i]=1;}}}
  /* nothing thinner than a finger, no notch narrower than one, no holes, and only the piece the face is in */
  const R=.045*T,shrink=(a,r)=>far(a.map(v=>1-v),N,N).map(v=>v>r?1:0),grow=(a,r)=>far(a,N,N).map(v=>v<=r+.5?1:0);on=shrink(grow(on,.03*T),.03*T);on=grow(shrink(on,R),R);
  const slit=new Uint8Array(N*N);for(const k of [0,1])if(lock[k]){const h=new Uint8Array(N*N);for(let y=Math.round(brow);y<Math.min(N-2,chin+.34*T);y++)for(let x=0;x<N;x++){const i=y*N+x;if((x<cx)===(k===0)&&(on[i]||at(p[1],x,y)>.3&&y<end(x-cx)&&!(y>chin&&Math.abs(x-cx)<.3*T)))h[i]=1;}
    const q=shrink(grow(h,.075*T),.075*T);for(let y=Math.round(brow);y<Math.min(N-2,chin+.34*T);y++)for(let x=0;x<N;x++){const i=y*N+x;if((x<cx)===(k===0)&&q[i]&&!on[i]&&!(y>chin-.02*T&&Math.abs(x-cx)<.24*T)){on[i]=1;slit[i]=1;}}on=grow(shrink(on,R),R);}
  /* a calm line around the hair, no spikes and nicks */
  {const r=Math.round(.028*T),q=box(box(Float32Array.from(on),N,N,r),N,N,r);on=on.map((v,i)=>poly[i]&&i/N<chin-.06*T?v:q[i]>.5?1:0);}
  /* on a cap no more than a cap: when somebody stands close behind, their shirt or cap would grow on top of it */
  if(top>.35&&!cloth){let y=0,n=0,m=0;for(;y<brow&&n<.12*T;y++){n=m=0;for(let x=0;x<N;x++)if(on[y*N+x]){n++;m+=x-cx;}}if(brow-y>.95*T||Math.abs(m/n)>.17*T){hard("somebody behind");
    /* no higher and wider than a cap is */
    for(let v=0;v<brow;v++)for(let x=0;x<N;x++)if(on[v*N+x]&&Math.hypot((x-cx)/(.62*T),(brow-v)/(.74*T))>1)on[v*N+x]=0;}}
  /* short hair: no dark crumbs of it in the corner between the ear and the jaw */
  if(!bd&&!cloth)for(let y=Math.round(mouth-.12*T);y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(on[i]&&!poly[i]&&!(long&&long[x<cx?0:1])&&at(p[3],x,y)+ear(x,y)<.5&&Math.abs(x-cx)<.62*T)on[i]=0;}
  /* below the chin each side is one lock that gets narrower toward its end: no stubs, no bits of lawn between the curls */
  for(const d of [-1,1])if(long&&long[d<0?0:1]){const y0=Math.round(chin+.02*T),I=[],O=[];let yE=y0;for(let y=y0-Math.round(.05*T);y<Math.min(N-1,chin+.36*T);y++){let a=1e9,o=0;for(let x=0;x<N;x++){const u=(x-cx)*d;if(u>.2*T&&on[y*N+x]){a=Math.min(a,u);o=Math.max(o,u);}}if(o){I.push(a);O.push(o);yE=y;}else if(y>=y0)break;else{I.push(NaN);O.push(NaN);}}
    const k0=Math.round(.05*T);if(yE-y0<.08*T||!(O[k0]>I[k0]))continue;const r=Math.round(.12*T),calm=(a,k)=>{let t=0,n=0;for(let j=k-r;j<=k+r;j++)if(a[j]>=0){t+=a[j];n++;}return n?t/n:a[k];};
    const wide=O[k0]-I[k0],tip=I[k0]+.45*wide,e=1.8+2.5*wide/T;for(let y=y0;y<=yE+1;y++){const k=Math.min(y-y0+k0,I.length-1),t=cl((y-y0)/(yE-y0),0,1),m=1-(1-t**e)**.65,g=cl(t/.2,0,1),i0=calm(I,k)*g+I[k]*(1-g),o0=Math.max(calm(O,k)*g+O[k]*(1-g),O[k0]-.1*T*t),i1=i0*(1-m)+tip*m,o1=o0*(1-m)+tip*m;/* a lock that is wide enough ends in two round curls, one lower than the other, not in a blunt point */const two=wide>.2*T,mm=.35*cl((t-.3)/.7,0,1)**2,i2=i0*(1-mm)+tip*mm,o2=o0*(1-mm)+tip*mm,w2=Math.max(1,o2-i2),low=u=>{let q=-1e9;for(const [c,r,up] of [[.27,.3,0],[.76,.28,.07]]){const z=((u-i2)/w2-c)/r;if(z*z<1)q=Math.max(q,yE-up*T-1.5*r*wide*(1-Math.sqrt(1-z*z)));}return q;};for(let x=0;x<N;x++){const u=(x-cx)*d;if(u>.2*T)on[y*N+x]=two?(u>=i2&&u<=o2&&(y<=low(u)||y<yE-.07*T-.42*wide)?1:0):u>=i1&&u<=o1&&t<1?1:0;}}}
  /* between the jaw, the lock and the shoulder the page showed like a light collar: the hair goes on behind the neck there */
  /* round:true: the collar opens in one curve from under the chin, no square strip */
  const neckHalf=y=>{const t=Math.max(0,Math.min(1,(y-chin+.02*T)/(.21*T)));return (.05+.17*Math.sqrt(1-(1-t)*(1-t))+.3*t*t)*T;};
  const nk=window.HHNeck&&window.HHNeck!==.105?window.HHNeck:.135,nape=new Int32Array(N*N),/* a braid hangs free of the cheek and is narrow: the neck shows beside it, no dark web between the two */braid=[0,1].map(k=>{if(!long||!long[k]||loose[k]>.5)return false;const l=[];for(let y=Math.round(chin-.04*T);y<Math.min(N,chin+.16*T);y+=3){let n=0;for(let u=.15*T;u<.95*T;u+=3)if(at(p[1],cx+(k?u:-u),y)>.5)n+=3;l.push(n);}l.sort((a,b)=>a-b);const w=l[l.length>>1];return w>.05*T&&w<.24*T;});for(const d of [-1,1])if(long&&long[d<0?0:1]&&!braid[d<0?0:1])for(let y=Math.round(chin-.3*T);y<chin+.18*T;y++){const t=(y-chin-.045*T)/(.14*T),from=window.HHRound?(y>chin-.02*T?neckHalf(y):0):t<0?(y>chin-.01*T?nk*T:0):(nk+(.54-nk)*(1-Math.sqrt(1-t*t)))*T,at0=u=>y*N+Math.round(cx+u*d);let a=0,run=0;for(let u=Math.round(from);u<.75*T;u++){if(poly[at0(u)]){a=u+1;run=0;continue;}/* a dark bit right at the jaw isn't the lock yet */run=on[at0(u)]&&at(p[1],Math.round(cx+u*d),y)>.5?run+1:0;if(run>.05*T&&u>.24*T){for(let v=Math.round(.12*T);v<a;v++)if(poly[at0(v)])on[at0(v)]=1;for(let v=Math.max(a,Math.round(from));v<u;v++){const j=at0(v);if(!on[j]||y>chin-.12*T&&!poly[j]&&at(p[1],Math.round(cx+v*d),y)<.5){on[j]=1;/* the hair next to it, seen in a mirror */nape[j]=at0(Math.min(2*u-v+Math.round(.03*T),Math.round(.95*T)));}}break;}}}
  if(long&&(long[0]||long[1])){const r=Math.round(.03*T),q=box(box(Float32Array.from(on),N,N,r),N,N,r);for(let y=Math.round(chin-.12*T);y<chin+.3*T;y++)for(let x=0;x<N;x++){const i=y*N+x,u=x-cx;if(poly[i]||!long[u<0?0:1]||Math.abs(u)<.11*T||Math.abs(u)>.5*T)continue;const v=q[i]>.5?1:0;if(v&&!on[i])nape[i]=i+Math.sign(u)*Math.round(.12*T);on[i]=v;}}
  /* a pigtail hangs free: one clean gap between it and the head, from where it's tied down to its end, and an end like a brush, not two chopped points */
  for(const k of [0,1])if(pig[k]){const d=k?1:-1,c=k?xr-cx:cx-xl,A=[],B=[],y0=Math.round(brow-.45*T),y1=Math.round(Math.min(N-2,chin+.1*T));let first=0,tied=0;for(let y=y0;y<mouth&&!tied;y++)if(on[y*N+Math.round(cx+(c+.3*T)*d)])tied=y+Math.round(.03*T);if(!tied)continue;
    for(let y=y0;y<y1;y++){let a=0,g0=0,g1=0;for(let u=Math.round(c);u<c+.16*T;u++)if(at(p[3],cx+u*d,y)>.5||poly[y*N+Math.round(cx+u*d)])a=u+1;for(let u=Math.round(c+.02*T);u<c+.3*T;u++)if(at(p[0],cx+u*d,y)>.5){g0=g0||u;g1=u;}else if(g0&&u-g1>.05*T)break;
      if(g1-g0>.03*T&&y>tied+.035*T){if(!first)first=y;A.push(Math.max(a,g0));B.push(g1);}else{A.push(a?a:NaN);B.push(NaN);}}
    if(!first)continue;let q=0;for(let j=first-y0;j<A.length;j++){if(B[j]>=0)q=B[j];else B[j]=q;}for(let j=first-y0,q=A[first-y0];j<A.length;j++){if(A[j]>=0)q=A[j];else A[j]=q;}
    const r=Math.round(.05*T),calm=(a,j)=>{let t=0,n=0;for(let i=Math.max(first-y0,j-r);i<=Math.min(A.length-1,j+r);i++){t+=a[i];n++;}return t/n;},tail=new Uint8Array(N*N);
    /* the bit where it's tied is never thinner than this */
    {const l=[];for(let u=Math.round(c+.3*T);u>c*.85;u--){const X=Math.round(cx+u*d);let a=Math.round(tied-.16*T);while(a<tied+.08*T&&!on[a*N+X])a++;l.push([X,a<tied+.08*T?a:l.length?l[l.length-1][1]:Math.round(tied)]);}for(const [X,a] of l)for(let y=a;y<a+.075*T;y++){const i=y*N+X;if(!on[i]&&!poly[i]){on[i]=1;slit[i]=1;}}}
    for(let y=y0;y<y1;y++){const j=y-y0;if(y<first){for(let u=Math.round(c+.16*T);u<1.02*T;u++){const i=y*N+Math.round(cx+u*d);if(on[i])tail[i]=1;}continue;}const e=cl((y-first)/(.08*T),0,1),w=.075*T*Math.sqrt(e),a0=calm(A,j),b0=calm(B,j),m=(a0+b0)/2,a=Math.min(a0+.012*T,m),b=Math.max(b0,a+w);
      for(let u=Math.round(c*.9);u<1.05*T;u++){const i=y*N+Math.round(cx+u*d);if(poly[i])continue;if(u>=a&&u<=b)on[i]=0;else if(u>b&&on[i])tail[i]=1;}}
    const R1=.09*T,q1=box(box(Float32Array.from(shrink(grow(tail,R1),R1)),N,N,Math.round(.035*T)),N,N,Math.round(.035*T));for(let y=first;y<y1;y++){const j=y-y0,b=Math.max(calm(B,j),Math.min(calm(A,j)+.012*T,(calm(A,j)+calm(B,j))/2)+.075*T*Math.sqrt(cl((y-first)/(.08*T),0,1)));for(let u=Math.round(b);u<1.05*T;u++){const i=y*N+Math.round(cx+u*d);if(poly[i])continue;const v=q1[i]>.5?1:0;if(v&&!on[i]&&at(p[1],Math.round(cx+u*d),y)<.4)slit[i]=1;on[i]=v;}}}
  /* a ponytail ends in one round line, lower on the outside; near the neck it goes up behind the jaw */
  for(const k of [0,1])if(lock[k]){let yB=0;for(let y=Math.round(mouth);y<Math.min(N-2,chin+.3*T);y+=2){let n=0;for(let u=.3*T;u<.95*T;u+=4)if(at(p[1],cx+(k?u:-u),y)>.5)n++;if(n*4>.07*T)yB=y;}
    const top=chin-.07*T;yB=Math.max(yB,top);const z=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(!on[i])continue;const u=(x-cx)*(k?1:-1),v=cl((u/T-.2)/.36,0,1);z[i]=u>0&&!poly[i]&&y>top+(yB-top)*v*v*(3-2*v)-1.5*T*Math.max(0,u/T-.46)**2?0:1;}
    const r=Math.round(.03*T),q=box(box(z,N,N,r),N,N,r);for(let y=Math.round(mouth);y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if((x<cx)===(k===0)&&!poly[i])on[i]=on[i]&&q[i]>.5?1:0;}}
  on=flood(on,N,N,[Math.round(L[1][1])*N+Math.round(L[1][0])]);{const off=on.map(v=>1-v),e=[];for(let i=0;i<N;i++)e.push(i,(N-1)*N+i,i*N,i*N+N-1);const o=flood(off,N,N,e);
    /* a bit of the room that shows between the head and a pigtail stays open */
    const seen=Uint8Array.from(o);for(let i=0;i<off.length;i++)if(off[i]&&!seen[i]){const l=[i];seen[i]=1;let b=0;for(let k=0;k<l.length;k++){const j=l[k],x=j%N;b+=at(p[0],x,j/N|0);for(const q of [x?j-1:-1,x<N-1?j+1:-1,j-N,j+N])if(q>=0&&q<off.length&&off[q]&&!seen[q]){seen[q]=1;l.push(q);}}if(l.length>.005*T*T&&b/l.length>.55)for(const j of l)o[j]=1;}
    on=o.map(v=>1-v);}
  /* the line itself lies a hair inside, and lawn along it is peeled off: a green line showed on dark jaws */
  {on=shrink(on,.007*T);const d=g.getImageData(0,0,N,N).data;for(let k=0;k<.05*T;k++){const e=[];for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x,G=d[i*4+1];if(on[i]&&!nape[i]&&G>d[i*4]+3&&G>d[i*4+2]+3&&!(on[i-1]&&on[i+1]&&on[i-N]&&on[i+N]))e.push(i);}if(!e.length)break;for(const i of e)on[i]=0;}
    const r=Math.round(.012*T),q=box(Float32Array.from(on),N,N,r);on=flood(on.map((v,i)=>q[i]>.5?1:0),N,N,[Math.round(L[1][1])*N+Math.round(L[1][0])]);}
  /* between two locks the neck goes up to the chin itself: a strip of hair there ended in a straight dark line across the neck */
  const ng=window.HHNeck||.135;/* a book whose drawn neck is slim says so (slim:true) */if(long&&long[0]&&long[1])for(let y=Math.round(chin-.06*T);y<N;y++)for(let h=window.HHRound?Math.min(ng*T,neckHalf(y)):ng*T,x=Math.round(cx-h);x<=cx+h;x++){const i=y*N+x;if(on[i]&&!poly[i])on[i]=0;}
  /* the corners left where fill, lock and neck meet: one soft line from the jaw to the end of the lock */
  if(long&&(long[0]||long[1])){const r=Math.round(.035*T),q=box(box(Float32Array.from(on),N,N,r),N,N,r);for(let y=Math.round(chin-.05*T);y<Math.min(N-1,chin+.3*T);y++)for(let x=0;x<N;x++){const i=y*N+x,u=(x-cx)/T,a=Math.abs(u);if(poly[i]||!long[u<0?0:1]||a<.06||a>.6)continue;const v=q[i]>.5?1:0;if(v&&!on[i])nape[i]=i+Math.sign(u)*Math.round(.12*T);on[i]=v;}}
  /* long straight hair ends in uneven points, not in a round lobe like a helmet. Straight: the light changes from side to side far more than from top to bottom */
  if(long&&(long[0]||long[1])){const d=g.getImageData(0,0,N,N).data,m=Math.max(2,Math.round(.008*T)),lum=i=>d[i*4]+d[i*4+1]+d[i*4+2];const str=k=>{const s0=k?1:-1;let h=0,v=0;for(let y=Math.round(mouth-.2*T);y<chin+.02*T;y+=2)for(let u=Math.round(.44*T);u<.75*T;u+=2){const x=Math.round(cx+u*s0),i=y*N+x;if(x<m||x>=N-m||!on[i]||poly[i]||nape[i]||at(p[1],x,y)<.8)continue;h+=Math.abs(lum(i+m)-lum(i-m));v+=Math.abs(lum(i+m*N)-lum(i-m*N));}
    return h/(v+1);},sides=[0,1].filter(k=>long[k]),all=sides.map(str);if(all.reduce((a,b)=>a+b)>1.65*all.length)for(const k of sides){const s0=k?1:-1,E=[];for(let u=0;u<.95*T;u++){const x=Math.round(cx+u*s0);let y=N-2;if(x<1||x>N-2)break;while(y>chin&&!(on[y*N+x]&&!poly[y*N+x]))y--;if(y>chin+.06*T)E.push([x,y]);}
    const low=Math.max(...E.map(e=>e[1]));while(E.length&&E[0][1]<low-.13*T)E.shift();while(E.length&&E[E.length-1][1]<low-.13*T)E.pop();if(E.length<.12*T)continue;const n=Math.max(2,Math.round(E.length/(.12*T))),w=[.8,1.25,.95,1.35,.75,1.1,.9,1.2],W=[];let t=0;for(let j=0;j<n;j++){W.push([t,t+=w[(j+3*k)%8]]);}
    E.forEach(([x,y],j)=>{const q=(j+.5)/E.length*t,[a,b]=W.find(z=>q<=z[1])||W[n-1],c=W.findIndex(z=>q<=z[1]),f=(q-a)/(b-a),tip=.36+.28*((c*5+k)%3)/2,e=f<tip?(tip-f)/tip:(f-tip)/(1-tip),dp=[.075,.055,.09,.062][(c+k)%4]*T*(c===0&&f<tip||c===n-1&&f>tip?.25:1),up=Math.round(dp*e**1.25);for(let v=0;v<up;v++)on[(y-v)*N+x]=0;});}}
  on=flood(on,N,N,[Math.round(L[1][1])*N+Math.round(L[1][0])]);
  /* hair and cheeks in front of a lawn take its color along their edge */
  {const inn=far(on.map(v=>1-v),N,N),I=g.getImageData(0,0,N,N),d=I.data;
    /* tight curls let the lawn shine through: near the edge the green goes */
    for(let i=0;i<on.length;i++)if(on[i]&&inn[i]<.13*T){const v=at(p[1],i%N,i/N|0),m=(d[i*4]+d[i*4+2])/2+1;if(v>.4&&d[i*4+1]>m)d[i*4+1]+=(m-d[i*4+1])*cl((.13*T-inn[i])/(.05*T),0,1)*cl((v-.4)/.3,0,1);}
    for(let i=0;i<on.length;i++)if(on[i]&&inn[i]<.09*T){const x=i%N,y=i/N|0,r=d[i*4],b=d[i*4+2],m=Math.max(r*.93,b);if(d[i*4+1]>m&&at(p[1],x,y)+at(p[3],x,y)+at(p[0],x,y)>.6)d[i*4+1]=m;}g.putImageData(I,0,0);}
  /* what shows between the lowest curls (lawn, neck, a shirt) takes the color of the hair, softly, so it reads as more hair */
  if(long&&(long[0]||long[1]||pig[0]||pig[1])){const I=g.getImageData(0,0,N,N),d=I.data,lum=i=>d[i*4]+d[i*4+1]+d[i*4+2]+30,st=N>1000?3:2;for(const s0 of [-1,1]){if(!long[s0<0?0:1]&&!pig[s0<0?0:1])continue;const all=[];
    for(let y=Math.round(eye);y<chin;y+=st)for(let x=0;x<N;x+=st){const i=y*N+x;if((x-cx)*s0>.2*T&&on[i]&&!poly[i]&&at(p[1],x,y)>.9){const t=lum(i);all.push([t,(d[i*4]-d[i*4+2])/t,d[i*4+1]/t,d[i*4],d[i*4+1],d[i*4+2]]);}}if(all.length<(st>2?60:36))continue;/* the screen's head is half as big, so it is looked at more closely */
    const by=(k,v)=>all.map(a=>a[k]).sort((a,b)=>a-b)[Math.floor(v*(all.length-1))],mid=by(0,.6),top=by(0,.93),c1=by(1,.93),g1=by(2,.93),m=[3,4,5].map(k=>by(k,.6)),ms=m[0]+m[1]+m[2]+30;
    const lit=colors.neck?colors.neck.reduce((a,b)=>a+b)+30:900,fold=(v,n)=>{v=((v%(2*n))+2*n)%(2*n);return v<n?v:2*n-v;};
    /* loose hair and ponytails: where the wall showed between the strands, hair from beside the forehead goes on */
    const weave=(x,y)=>{for(const u of [.36,.42,.3]){const X=Math.round(cx+s0*(u*T+fold((x-cx)*s0,.07*T))),Y=Math.round(brow-.5*T+fold(y,.42*T)),j=Y*N+X;if(good(X,Y))return j;}return -1;};
    /* real curls from higher up in the same lock, not one flat brown */
    const own=d.slice(),good=(x,y)=>{const j=y*N+x;return x>=0&&x<N&&y>0&&on[j]&&!poly[j]&&own[j*4+3]>250&&at(p[1],x,y)>.85&&lum(j)<1.25*top&&own[j*4+1]/lum(j)<g1+.01;},above=(x,y,s)=>{for(let k=1;k<5;k++){const v=Math.round(y-k*.21*T),u=Math.round(x-s*.02*T*k);if(good(u,v))return v*N+u;const q=Math.round(x-s*.09*T*k);if(good(q,v))return v*N+q;}return -1;};
    for(let y=Math.round(lock[s0<0?0:1]||pig[s0<0?0:1]?brow-.1*T:chin-.3*T);y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if((x-cx)*s0<0||!on[i]||poly[i]||nape[i])continue;const wall=lock[s0<0?0:1]&&at(p[3],x,y)<.85&&lum(i)>1.12*lit&&at(p[1],x,y)<.9&&at(p[0],x,y)+at(p[4],x,y)>.15;if(wall||lock[s0<0?0:1]&&!slit[i]&&at(p[1],x,y)<.8&&at(p[3],x,y)<.35)slit[i]=1;if(!slit[i]&&(x-cx)*s0<.42*T)continue;const t=lum(i),e=wall?1:Math.max((t-top)/(.6*top),((d[i*4]-d[i*4+2])/t-c1)/.08,(d[i*4+1]/t-g1)/.025);if(e<=0)continue;
      const w=cl(e,0,1)*(slit[i]?1:cl((y-chin+.3*T)/(.15*T),0,1)*cl(((x-cx)*s0-.42*T)/(.05*T),0,1))*(y<chin&&!wall?cl(1-2.5*at(p[3],x,y),0,1):1),v=(mid+.4*(Math.min(t,1.7*top)-mid))/ms,c=slit[i]?weave(x,y):above(x,y,s0);for(let k=0;k<3;k++)d[i*4+k]+=((c>=0?.25*m[k]*v+.75*own[c*4+k]:m[k]*v)-d[i*4+k])*w;d[i*4+3]=255;}
    for(let i=0;i<nape.length;i++)if(nape[i]&&(i%N-cx)*s0>0&&on[i]){let c=nape[i],h=on[c]&&!poly[c]&&!nape[c]&&d[c*4+3]>250&&lum(c)<1.25*top;/* no hair right beside it: strands from higher up, never one flat brown */if(!h){const x=i%N,y=(i-x)/N;c=above(x,y,s0);if(c<0)c=weave(x,y);h=c>=0;}for(let k=0;k<3;k++)d[i*4+k]=.8*(h?.8*d[c*4+k]+.2*m[k]:.9*m[k]);d[i*4+3]=255;}}g.putImageData(I,0,0);px.set(d);}
  /* short dark hair: the room shines through the outermost curls, a pale gray rim. It gets as dark as the hair inside, curl by curl */
  if(!(long&&(long[0]||long[1]))&&!pig[0]&&!pig[1]){const I=g.getImageData(0,0,N,N),d=I.data,q=far(on.map(v=>1-v),N,N),lum=i=>d[i*4]+d[i*4+1]+d[i*4+2],V=new Float32Array(N*N),K=new Float32Array(N*N),all=[],R0=.13*T,hr=(x,y)=>at(p[1],x,y)>.35&&at(p[3],x,y)<.4;
    for(let y=0;y<chin;y++)for(let x=0;x<N;x++){const i=y*N+x;if(!on[i]||!hr(x,y))continue;V[i]=lum(i);K[i]=1;if(q[i]>R0&&x%3===0&&y%2===0)all.push([V[i],d[i*4],d[i*4+1],d[i*4+2]]);}
    if(all.length>80){const by=k=>all.map(a=>a[k]).sort((a,b)=>a-b)[all.length>>1],M=by(0),c=[by(1),by(2),by(3)],r=Math.round(.022*T);if(M<230){const v=box(V,N,N,r),n=box(K,N,N,r);
      for(let i=0;i<N*N;i++){if(!K[i]||q[i]>R0)continue;const m=v[i]/Math.max(.05,n[i]),f=Math.min(1,1.55*M/m),w=cl((R0-q[i])/(.09*T),0,1)*.9;if(f>=1)continue;const t=1+(f-1)*w,l=V[i]*t/M;for(let k=0;k<3;k++)d[i*4+k]=(d[i*4+k]*t)*(1-.35*w)+c[k]*l*.35*w;}
      g.putImageData(I,0,0);px.set(d);}}}
  /* does the head run out of the photo? A short bit is fine under the paper edge */
  let area=0,cutoff=0;for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(!on[i])continue;area++;if(px[(i-1)*4+3]<128||px[(i+1)*4+3]<128||px[(i-N)*4+3]<128||px[(i+N)*4+3]<128)cutoff++;}
  /* a hat the photo ends in: the calm line runs a little inside the edge of the photo */
  {const e=Math.ceil(.03*T);let n=0;for(let x=e;x<N-e;x++){let y=0;while(y<brow&&!on[y*N+x])y++;if(y<brow&&(y<e||px[((y-e)*N+x)*4+3]<128))n++;}if(n>.3*T)cutoff=T;}
  if(cutoff>.42*T)weak="not all in the photo";if(area<.5*T*T)return blank("face not clear",colors);
  if(bd){let y=N-1;while(y>chin&&!on[y*N+Math.round(cx)])y--;const r=await paper(g,on,N,N,Object.assign({},f,{y:f.y}),b,"",colors);return Object.assign(r,{weak,hat,hue});}
  const lg=long&&(long[0]&&long[1]?2:long[0]||long[1]),r=await paper(g,on,N,N,f,b,"",colors,lg);if(lg)jaw(r,poly);return Object.assign(r,{weak,hat,hue});}
/* how a face measured from hairline to chin compares to the size everything else here is measured in */
const SIZE=1.12;
/* ---- cartoon hair around the real face, when the parent wants it (Jian, Jan 2, 2027: "Real hair, cartoon hair as a choice") ----
   The choice rides on the address of the cut photo: blob:...#hair=g5-1, style and color. Each style is a map without colors (tools/players/hair.py); here: where the middle of the face and the chin are in it, and 1 for hair that hangs below the chin */
const HAIR={g1:[277,537,1],g2:[347,588],g3:[277,528],g4:[253,618],g5:[303,542,1],g6:[253,536],b1:[254,542],b2:[252,540],b3:[261,543],b4:[273,538],b5:[250,504],b6:[255,547]},
  HUES=[[46,37,38],[74,48,38],[122,79,51],[171,122,78],[227,189,106],[181,80,47],[185,180,174]],maps={};
const hairOf=u=>{const m=/#hair=([gb]\d)-(\d)$/.exec(u||"");return m&&HAIR[m[1]]&&HUES[m[2]]?{k:m[1],c:HUES[m[2]]}:null;};
const hairMap=k=>maps[k]||(maps[k]=(async()=>{const im=new Image();im.src=new URL(`heads/hair/${k}.webp`+new URL(SRC).search,SRC).href;await im.decode();return im;})().catch(e=>{delete maps[k];throw e;}));
/* the drawn head in this hair color and skin; part: only the hair above y, the piece that lies on the forehead */
async function drawn(k,c,skin,y){const im=await hairMap(k),w=im.naturalWidth,h=im.naturalHeight,q=sheet(w,h);q.drawImage(im,0,0);const I=q.getImageData(0,0,w,h),d=I.data,ink=[35,28,28];
  for(let i=0;i<d.length;i+=4){const a=d[i],g=d[i+1]/255,l=d[i+2]/255,row=(i>>2)/w|0;for(let t=0;t<3;t++)d[i+t]=ink[t]+(c[t]*g+skin[t]*(1-g)-ink[t])*l;d[i+3]=y===undefined?a:row<y?a*g:0;}
  q.putImageData(I,0,0);return q.canvas;}
/* L = the points of the face in the N x N picture g. Gives the same picture with the drawn hair and ears, and only the face out of the photo; beard(x, y): how much beard is there */
async function dress(g,L,T,skin,hair,beard){const [mx,my]=HAIR[hair.k],xs=OVAL.map(i=>L[i][0]),x0=Math.min(...xs),x1=Math.max(...xs),chin=L[152][1],s=(x1-x0)/366,X=(x0+x1)/2-mx*s,Y=chin-(my+6)*s,N=g.canvas.width,q=sheet(N);
  const all=await drawn(hair.k,hair.c,skin),front=await drawn(hair.k,hair.c,skin,my-215),path=c=>{c.beginPath();OVAL.forEach((i,k)=>c[k?"lineTo":"moveTo"](...L[i]));c.closePath();};
  q.drawImage(all,X,Y,all.width*s,all.height*s);
  /* hair below the chin parts into two locks, like real long hair, so the collar and a raised arm stay free */
  if(HAIR[hair.k][2]){const c=L[152][0],v=()=>{q.beginPath();q.moveTo(c-.13*T,chin-.12*T);q.quadraticCurveTo(c-.2*T,chin+.06*T,c-.33*T,chin+.2*T);q.lineTo(c-.33*T,chin+.5*T);q.lineTo(c+.33*T,chin+.5*T);q.lineTo(c+.33*T,chin+.2*T);q.quadraticCurveTo(c+.2*T,chin+.06*T,c+.13*T,chin-.12*T);q.closePath();};
    q.globalCompositeOperation="destination-out";v();q.fill();q.globalCompositeOperation="source-atop";q.strokeStyle="#231c1c";q.lineWidth=18*s;v();q.stroke();q.globalCompositeOperation="source-over";}
  const F=sheet(N);path(F);F.lineJoin="round";F.fill();if(beard){const I=F.getImageData(0,0,N,N),d=I.data,y0=Math.round(L[13][1]);for(let y=y0;y<N;y++)for(let x=Math.round(x0);x<x1;x++){const v=beard(x,y);if(v)d[(y*N+x)*4+3]=Math.max(d[(y*N+x)*4+3],255*v);}F.putImageData(I,0,0);}
  /* the ink line around the face: the same shape, a little wider, all around */
  const E=sheet(N),e=5*s;for(let a=0;a<16;a++)E.drawImage(F.canvas,e*Math.cos(a*Math.PI/8),e*Math.sin(a*Math.PI/8));E.globalCompositeOperation="source-in";E.fillStyle="#231c1c";E.fillRect(0,0,N,N);q.drawImage(E.canvas,0,0);
  /* where the photo ends inside the face there is skin, no dark hole */F.globalCompositeOperation="source-in";F.fillStyle=`rgb(${skin.map(Math.round).join()})`;F.fillRect(0,0,N,N);F.globalCompositeOperation="source-atop";F.drawImage(g.canvas,0,0);q.drawImage(F.canvas,0,0);q.drawImage(front,X,Y,front.width*s,front.height*s);return q;}
/* one after the other: the models take a second or two for each photo */
let line=Promise.resolve();
/* in a photo of a whole family the faces are too small for one look: then the photo is searched piece by piece. Only what the mesh also takes for a face counts */
async function find(im){const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),A=sheet(Math.round(im.naturalWidth*k),Math.round(im.naturalHeight*k)),c=A.canvas,W=c.width,H=c.height;A.drawImage(im,0,0,W,H);
  const real=async l=>{l.sort((p,q)=>q.s*q.p-p.s*p.p);for(const f of l.slice(0,5))if((await mesh(c,f)).sure>.5)return {x:f.x/k,y:f.y/k,s:f.s/k};return null;};
  let r=await real(await faces(c));for(const part of [.6,.32]){if(r)return r;const z=Math.max(W,H)*part,l=[];for(let y=0;y<H-.2*z||!y;y+=.7*z)for(let x=0;x<W-.2*z||!x;x+=.7*z)l.push(...await look(c,x+z/2,y+z/2,z,0));
    const keep=[];l.sort((p,q)=>q.p-p.p).forEach(f=>{if(!keep.some(g=>Math.hypot(g.x-f.x,g.y-f.y)<.5*Math.max(g.s,f.s)))keep.push(f);});r=await real(keep);}
  return r;}
/* the biggest face, hairline to chin: its middle, how tall (t) and how far it's turned (a), in the photo's own points; side = seen too much from the side to stand in an opening */
async function front(im){const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),A=sheet(Math.round(im.naturalWidth*k),Math.round(im.naturalHeight*k)),c=A.canvas;A.drawImage(im,0,0,c.width,c.height);const l=await faces(c);l.sort((p,q)=>q.s*q.p-p.s*p.p);
  for(const f of l.slice(0,5)){const m=await mesh(c,f);if(m.sure<.4)continue;const P=m.P,C=Math.cos(-m.a),S=Math.sin(-m.a),u=i=>P[i][0]*C-P[i][1]*S,v=i=>P[i][0]*S+P[i][1]*C,x0=u(234),x1=u(454),y0=v(10),y1=v(152),X=(x0+x1)/2,Y=(y0+y1)/2,ya=(u(1)-x0)/(x1-x0||1);
    return {x:(X*C+Y*S)/k,y:(-X*S+Y*C)/k,t:(y1-y0)/k,a:m.a,side:ya<.22||ya>.78};}
  return null;}
/* every face in a team photo (assets/team-photo.js), in the photo's own points and how far it's turned (a), row by row from left to right. The photo is searched in pieces of different sizes, and turned too, for a team lying in a circle.
   A face much smaller than the others is somebody in the stands. at = {x, y, s}: only look around one place, where the parent tapped */
async function team(im,at,tell){const W0=im.naturalWidth,H0=im.naturalHeight,z0=at?at.s*6:Math.max(W0,H0),k=Math.min(1,(at?700:2400)/z0),A=at?sheet(Math.round(z0*k)):sheet(Math.round(W0*k),Math.round(H0*k)),c=A.canvas,W=c.width,H=c.height,ox=at?at.x-z0/2:0,oy=at?at.y-z0/2:0;A.drawImage(im,-ox*k,-oy*k,W0*k,H0*k);
  const M=Math.max(W,H),jobs=[];for(const [z,turns] of at?[[1,[0,90,-90,180]],[.6,[0,90,-90,180]],[.3,[0]]]:[[1.05,[0]],[.6,[0,90,-90,180]],[.34,[0,90,-90,180]],[.19,[0]]]){const d=z*M;for(let y=Math.min(H,d)/2;;y+=.6*d){y=Math.min(y,Math.max(H-d/2,H/2));for(let x=Math.min(W,d)/2;;x+=.6*d){x=Math.min(x,Math.max(W-d/2,W/2));for(const t of turns)jobs.push([x,y,d,t*Math.PI/180]);if(x>=W-d/2-1)break;}if(y>=H-d/2-1)break;}}
  const l=[];let i=0;for(const j of jobs){l.push(...(await look(c,...j)).filter(f=>f.s>.09*j[2]));if(tell)tell(++i/jobs.length*.8);}
  l.sort((p,q)=>q.p-p.p);const keep=[];for(const f of l)if(!keep.some(g=>Math.hypot(g.x-f.x,g.y-f.y)<.6*Math.max(g.s,f.s)))keep.push(f);
  let r=[];i=0;for(const f of keep){try{const m=await mesh(c,f);if(m.sure>.5){const u=m.P[10],v=m.P[152],x=(u[0]+v[0])/2,y=(u[1]+v[1])/2;if(!r.some(g=>Math.hypot(g.x-x,g.y-y)<.6*f.s))r.push({x,y,s:Math.hypot(u[0]-v[0],u[1]-v[1])/1.12,a:m.a});}}catch(e){}if(tell)tell(.8+.2*++i/keep.length);}
  if(at)return r.map(f=>({x:f.x/k+ox,y:f.y/k+oy,s:f.s/k,a:f.a})).sort((p,q)=>Math.hypot(p.x-at.x,p.y-at.y)-Math.hypot(q.x-at.x,q.y-at.y)).filter(f=>Math.hypot(f.x-at.x,f.y-at.y)<1.6*Math.max(f.s,at.s*.6));
  const big=r.map(f=>f.s).sort((p,q)=>q-p),mid=big[Math.floor(big.length*.4)]||0;r=r.filter(f=>f.s>.45*mid).sort((p,q)=>p.y-q.y);
  const rows=[];for(const f of r){const w=rows[rows.length-1];if(w&&f.y-w.y/w.l.length<1.3*mid){w.l.push(f);w.y+=f.y;}else rows.push({y:f.y,l:[f]});}
  return rows.flatMap(w=>w.l.sort((p,q)=>p.x-q.x)).map(f=>({x:f.x/k,y:f.y/k,s:f.s/k,a:f.a}));}
const key=u=>(window.HHLine||"")+" "+u;
window.HHHeads={hairs:Object.keys(HAIR),hues:HUES,drawn,find,front,team,now:u=>done[key(u)],get:u=>{const k=key(u);return done[k]?Promise.resolve(done[k]):wait[k]||(wait[k]=line=line.catch(()=>{}).then(()=>make(u)).then(h=>(delete wait[k],done[k]=h)));}};
})();
