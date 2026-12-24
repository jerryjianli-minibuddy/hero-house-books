/* The customer's own pet, cut out of their photo and standing in the book's paper pictures (Jian, Dec 23: part art, part real photo).
   Everything runs on the visitor's own device. The model (assets/cutout/) says which part of the photo is the pet; the rest is drawing.
   find(canvas)            -> a mask, {n, px: n*n bytes}, or an error where the browser can't
   judge(mask)             -> what is wrong with it, or ""
   compose(photo, mask, world, size) -> the finished page as a canvas. The site and the print file both use it, so the book prints what the parent said yes to.
   A world is one paper picture (see "worlds" in a book's book.js), measured on a page 952 wide: bg, front (what stands in front of the pet, optional),
   cx (middle), foot (where the pet stands), w and h (the most room it gets), and lip (optional: the edge it stands behind, so its lower part is hidden). */
(function(){
const PAGE=952,N=320,cl=(v,a,b)=>v<a?a:v>b?b:v;
/* ---- in the worker: the model ---- */
if(typeof window==="undefined"){let ses=null;
  const start=()=>ses||(ses=(async()=>{importScripts("cutout/ort.wasm.min.js");ort.env.wasm.wasmPaths=new URL("cutout/",self.location.href).href;ort.env.wasm.numThreads=1;return ort.InferenceSession.create(new URL("cutout/u2netp.onnx",self.location.href).href);})());
  self.onmessage=async e=>{const {id,rgba}=e.data;try{const s=await start();if(!rgba){self.postMessage({id,ok:true});return;}
    const d=new Uint8ClampedArray(rgba),a=new Float32Array(3*N*N),M=[.485,.456,.406],S=[.229,.224,.225];for(let i=0;i<N*N;i++)for(let k=0;k<3;k++)a[k*N*N+i]=(d[i*4+k]/255-M[k])/S[k];
    const o=(await s.run({[s.inputNames[0]]:new ort.Tensor("float32",a,[1,3,N,N])}))[s.outputNames[0]].data,px=new Uint8Array(N*N);let lo=9,hi=-9;for(let i=0;i<px.length;i++){lo=Math.min(lo,o[i]);hi=Math.max(hi,o[i]);}
    /* a photo with nothing in it gives a weak answer everywhere: don't stretch that into a pet */
    if(hi<.5)lo=0,hi=1;for(let i=0;i<px.length;i++)px[i]=Math.round(255*cl((o[i]-lo)/(hi-lo||1),0,1));self.postMessage({id,px:px.buffer},[px.buffer]);}
    catch(x){ses=null;self.postMessage({id,err:String(x&&x.message||x)});}};return;}
const src=document.currentScript.src,ROOT=new URL("./",src).href,wait={};let wk=null,n=0;
function ask(rgba,ms){return new Promise((ok,no)=>{const id=++n,t=setTimeout(()=>{delete wait[id];no(new Error("slow"));},ms);wait[id]=r=>{clearTimeout(t);r.err?no(new Error(r.err)):ok(r);};
  try{if(!wk){wk=new Worker(src);wk.onmessage=e=>{const f=wait[e.data.id];delete wait[e.data.id];f&&f(e.data);};wk.onerror=()=>{wk=null;for(const k in wait){const f=wait[k];delete wait[k];f({err:"worker"});}};}
    wk.postMessage({id,rgba},rgba?[rgba]:[]);}catch(x){clearTimeout(t);delete wait[id];no(x);}});}
const sheet=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h||w;const x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";return x;};
async function find(photo){/* halve big photos step by step: one big jump loses whiskers and ears */
  let c=photo;while(c.width>N*2){const x=sheet(Math.round(c.width/2),Math.round(c.height/2));x.drawImage(c,0,0,x.canvas.width,x.canvas.height);c=x.canvas;}
  const x=sheet(N);x.drawImage(c,0,0,N,N);const r=await ask(x.getImageData(0,0,N,N).data.buffer,90000);return {n:N,px:new Uint8Array(r.px)};}
/* a mask as a small gray PNG, for the browser's storage and for the order */
function pack(m){const x=sheet(m.n),im=x.createImageData(m.n,m.n);for(let i=0;i<m.px.length;i++){im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=m.px[i];im.data[i*4+3]=255;}x.putImageData(im,0,0);return x.canvas.toDataURL("image/png");}
const load=u=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error("Missing picture "+String(u).split("/").pop().slice(0,40)));im.src=u;});
async function unpack(url){const im=await load(url),x=sheet(im.naturalWidth);x.drawImage(im,0,0);const d=x.getImageData(0,0,im.naturalWidth,im.naturalWidth).data,px=new Uint8Array(im.naturalWidth**2);for(let i=0;i<px.length;i++)px[i]=d[i*4];return {n:im.naturalWidth,px};}
/* ---- the outline ---- */
function box(s,w,h,r){const a=new Float32Array(s.length),b=new Float32Array(s.length),q=2*r+1;
  for(let y=0;y<h;y++){const o=y*w;let t=s[o]*(r+1);for(let i=1;i<=r;i++)t+=s[o+Math.min(w-1,i)];for(let x=0;x<w;x++){a[o+x]=t/q;t+=s[o+Math.min(w-1,x+r+1)]-s[o+Math.max(0,x-r)];}}
  for(let x=0;x<w;x++){let t=a[x]*(r+1);for(let i=1;i<=r;i++)t+=a[Math.min(h-1,i)*w+x];for(let y=0;y<h;y++){b[y*w+x]=t/q;t+=a[Math.min(h-1,y+r+1)*w+x]-a[Math.max(0,y-r)*w+x];}}return b;}
/* exact distance to the nearest "on" cell (Felzenszwalb and Huttenlocher, 2012) */
function dist(on,w,h){const I=1e9,f=new Float64Array(w*h);for(let i=0;i<f.length;i++)f[i]=on[i]?0:I;const m=Math.max(w,h),v=new Int32Array(m),z=new Float64Array(m+1),g=new Float64Array(m);
  const line=(o,st,len)=>{for(let i=0;i<len;i++)g[i]=f[o+i*st];let k=0;v[0]=0;z[0]=-Infinity;z[1]=Infinity;for(let q=1;q<len;q++){let s;do{const p=v[k];s=((g[q]+q*q)-(g[p]+p*p))/(2*q-2*p);}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=Infinity;}
    k=0;for(let q=0;q<len;q++){while(z[k+1]<q)k++;const p=v[k];f[o+q*st]=(q-p)*(q-p)+g[p];}};
  for(let x=0;x<w;x++)line(x,w,h);for(let y=0;y<h;y++)line(y*w,1,w);const o=new Float32Array(w*h);for(let i=0;i<o.length;i++)o[i]=Math.sqrt(f[i]);return o;}
/* patches that hang together, with their sizes */
function patches(on,w,h){const l=new Int32Array(on.length),size=[0],st=[];let k=0;for(let i=0;i<on.length;i++){if(!on[i]||l[i])continue;k++;let c=0;st.push(i);l[i]=k;while(st.length){const j=st.pop(),x=j%w;c++;if(x&&on[j-1]&&!l[j-1])l[j-1]=k,st.push(j-1);if(x<w-1&&on[j+1]&&!l[j+1])l[j+1]=k,st.push(j+1);if(j>=w&&on[j-w]&&!l[j-w])l[j-w]=k,st.push(j-w);if(j<w*(h-1)&&on[j+w]&&!l[j+w])l[j+w]=k,st.push(j+w);}size.push(c);}return {l,size};}
/* one smooth outline from the mask, kept as "how far from the edge" in steps of 1/G of the photo: below 0 inside, above 0 outside.
   It covers the photo and a border of P around it, because the paper edge runs outside the pet. */
const G=640,P=96,W=G+2*P,shapes=new WeakMap();
function shape(m){if(shapes.has(m))return shapes.get(m);const s=new Float32Array(W*W),k=m.n/G;
  for(let y=0;y<G;y++)for(let x=0;x<G;x++){const u=cl((x+.5)*k-.5,0,m.n-1),v=cl((y+.5)*k-.5,0,m.n-1),i=Math.min(m.n-2,u|0),j=Math.min(m.n-2,v|0),a=u-i,b=v-j,o=j*m.n+i;s[(y+P)*W+x+P]=((m.px[o]*(1-a)+m.px[o+1]*a)*(1-b)+(m.px[o+m.n]*(1-a)+m.px[o+m.n+1]*a)*b)/255;}
  const f=box(box(s,W,W,2),W,W,2),on=new Uint8Array(W*W);for(let i=0;i<on.length;i++)on[i]=f[i]>.4?1:0;
  /* keep the pet (and a second one nearly as big), drop crumbs, close small holes */
  const p=patches(on,W,W),big=Math.max(...p.size);for(let i=0;i<on.length;i++)if(on[i]&&p.size[p.l[i]]<big*.3)on[i]=0;
  const off=on.map(v=>1-v),q=patches(off,W,W);for(let i=0;i<on.length;i++)if(off[i]&&q.size[q.l[i]]<big*.012)on[i]=1;
  let x0=W,x1=0,y0=W,y1=0,area=0;const edge={l:0,r:0,t:0,b:0};for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(on[y*W+x]){area++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  for(let i=P;i<P+G;i++){edge.l+=on[i*W+P+2];edge.r+=on[i*W+P+G-3];edge.t+=on[(P+2)*W+i];edge.b+=on[(P+G-3)*W+i];}for(const e in edge)edge[e]/=G;
  const out=dist(on,W,W),inn=dist(on.map(v=>1-v),W,W),d=new Float32Array(W*W);for(let i=0;i<d.length;i++)d[i]=on[i]?.5-inn[i]:out[i]-.5;
  const r={d:box(box(d,W,W,2),W,W,1),area:area/(G*G),x0:x0-P,x1:x1+1-P,y0:y0-P,y1:y1+1-P,edge};shapes.set(m,r);return r;}
/* "none": no pet to be seen. "close": it fills the picture. "side": part of it is outside the photo. Feet and chest may be: most scenes hide them. */
function judge(m){const s=shape(m);if(s.area<.015)return "none";if(s.area>.86||s.edge.l>.3&&s.edge.r>.3)return "close";if(s.edge.l>.12||s.edge.r>.12||s.edge.t>.1)return "side";return "";}
/* where the photo's square lands on the page: {x,y,k}, k = page units for the whole photo */
function place(m,w){const s=shape(m),bw=(s.x1-s.x0)/G,bh=(s.y1-s.y0)/G;let k,foot;
  if(w.lip){k=Math.min(w.w/bw,(w.h+w.foot-w.lip)/bh);const high=bh*k;foot=w.lip+Math.max(w.dip||30,high-w.h);if(foot>w.foot)foot=w.foot;}
  else{k=Math.min(w.w/bw,w.h/bh);foot=w.foot;}
  return {k,x:w.cx-(s.x0+s.x1)/2/G*k,y:foot-s.y1/G*k};}
/* the paper pictures, each loaded once; the print page points "from" at its folder of large ones */
const pics={},art=t=>{const u=(HHCut.from||(b=>`${ROOT}books/${b}.webp`))(t);return pics[u]||(pics[u]=load(u).catch(e=>{delete pics[u];throw e;}));};
async function compose(photo,m,w,size){size=size||1200;const s=shape(m),at=place(m,w),q=size/PAGE,[bg,fr]=await Promise.all([w.bg,w.front].map(t=>t?art(t):null)),X=sheet(size);X.drawImage(bg,0,0,size,size);
  /* the pet, at its size on the page */
  const Y=sheet(size);let c=photo;while(c.width>at.k*q*2){const x=sheet(Math.round(c.width/2),Math.round(c.height/2));x.drawImage(c,0,0,x.canvas.width,x.canvas.height);c=x.canvas;}Y.drawImage(c,at.x*q,at.y*q,at.k*q,at.k*q);
  const A=X.getImageData(0,0,size,size),B=Y.getImageData(0,0,size,size),a=A.data,b=B.data,u=at.k/G,cell=1/(u*q);
  const far=(x,y)=>{/* distance from the pet's edge, in page units */const i=(x/q-at.x)/u+P-.5,j=(y/q-at.y)/u+P-.5,cx=cl(i,0,W-1.001),cy=cl(j,0,W-1.001),I=cx|0,J=cy|0,f=cx-I,g=cy-J,o=J*W+I;
    return ((s.d[o]*(1-f)+s.d[o+1]*f)*(1-g)+(s.d[o+W]*(1-f)+s.d[o+W+1]*f)*g+Math.hypot(i-cx,j-cy))*u;};
  const IN=1.6,EDGE=5.6,DX=5*q,DY=8*q,SH=13,ramp=Math.min(1.4,q),x0=Math.max(0,Math.floor((at.x+(s.x0/G)*at.k-30)*q)),x1=Math.min(size,Math.ceil((at.x+(s.x1/G)*at.k+30)*q)),y0=Math.max(0,Math.floor((at.y+(s.y0/G)*at.k-30)*q)),y1=Math.min(size,Math.ceil((at.y+(s.y1/G)*at.k+40)*q));
  let seed=7;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*size+x)*4,d=far(x,y),paper=cl((EDGE-d)*ramp+.5,0,1);let r=a[i],g=a[i+1],l=a[i+2];
    if(paper<1){/* a soft shadow, as if the cut paper lay on the page */const e=far(x-DX,y-DY),t=cl(1-(e-EDGE+5)/SH,0,1),n=cl(1-(d-EDGE)/5,0,1),sh=1-Math.max(.4*t*t*(3-2*t),.24*n*n);r*=sh;g*=sh;l*=sh;}
    if(paper>0){seed=(seed*16807)%2147483647;const gr=(seed%9-4)*.9;r+=(250+gr-r)*paper;g+=(244+gr-g)*paper;l+=(229+gr-l)*paper;}
    const pet=cl((-IN-d)*ramp+.5,0,1)*b[i+3]/255;if(pet>0){r+=(b[i]-r)*pet;g+=(b[i+1]-g)*pet;l+=(b[i+2]-l)*pet;}
    a[i]=r;a[i+1]=g;a[i+2]=l;}
  X.putImageData(A,0,0);if(fr)X.drawImage(fr,0,0,size,size);return X.canvas;}
/* how many photo pixels go into an inch of the 8.75 inch page */
const ppi=(m,w,px)=>Math.round(px/(place(m,w).k/PAGE*8.75));
window.HHCut={width:async w=>(await art(w.bg)).naturalWidth,find,judge,compose,ppi,pack,unpack,warm:()=>ask(null,120000).catch(()=>{}),blob:(c)=>new Promise(ok=>c.toBlob(b=>ok(URL.createObjectURL(b)),"image/jpeg",.92))};
})();
