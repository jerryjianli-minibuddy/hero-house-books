/* A photo becomes a comic picture: flat paint, ink lines and printed dots. Everything runs on the visitor's own device, so photos never leave it.
   Works in a page (HHToon.run) and inside its own worker, where the same file does the slow part.
   draw(rgba,w,h) changes the pixels and returns {fx,fy,map}: the middle of the people and details (0 to 1), and a 16 by 16 map of how busy each part is. */
(function(){
const lum=(r,g,b)=>.299*r+.587*g+.114*b,cl=(v,a,b)=>v<a?a:v>b?b:v;
/* three quick box blurs are close enough to a soft (Gaussian) one */
function box(src,w,h,r){r=Math.max(1,Math.round(r));const a=new Float32Array(src.length),b=new Float32Array(src.length),n=2*r+1;
  for(let y=0;y<h;y++){const o=y*w;let s=src[o]*(r+1);for(let i=1;i<=r;i++)s+=src[o+Math.min(w-1,i)];for(let x=0;x<w;x++){a[o+x]=s/n;s+=src[o+Math.min(w-1,x+r+1)]-src[o+Math.max(0,x-r)];}}
  const s=new Float32Array(w);for(let x=0;x<w;x++){s[x]=a[x]*(r+1);for(let i=1;i<=r;i++)s[x]+=a[Math.min(h-1,i)*w+x];}
  for(let y=0;y<h;y++){const o=y*w,p=Math.min(h-1,y+r+1)*w,m=Math.max(0,y-r)*w;for(let x=0;x<w;x++){b[o+x]=s[x]/n;s[x]+=a[p+x]-a[m+x];}}
  return b;}
const soft=(s,w,h,sig)=>{/* small blurs mix two box sizes, so the line width follows the picture size smoothly */
  const r=Math.sqrt(sig*sig*12/3+1)/2-.5,lo=Math.floor(r),t=r-lo;const go=q=>q<1?s:box(box(box(s,w,h,q),w,h,q),w,h,q);if(t<.05)return go(lo);const A=go(lo),B=go(lo+1),o=new Float32Array(s.length);for(let i=0;i<o.length;i++)o[i]=A[i]+(B[i]-A[i])*t;return o;};
/* smooths the paint but keeps the edges (He, Sun and Tang, guided filter, 2010), guided by the brightness */
function flatten(ch,g,w,h,r,eps){const mg=box(g,w,h,r),n=g.length,t=new Float32Array(n);for(let i=0;i<n;i++)t[i]=g[i]*g[i];const vg=box(t,w,h,r);for(let i=0;i<n;i++)vg[i]-=mg[i]*mg[i];
  return ch.map(c=>{const mc=box(c,w,h,r);for(let i=0;i<n;i++)t[i]=g[i]*c[i];const cv=box(t,w,h,r),a=new Float32Array(n),b=new Float32Array(n);for(let i=0;i<n;i++){a[i]=(cv[i]-mg[i]*mc[i])/(vg[i]+eps);b[i]=mc[i]-a[i]*mg[i];}
    const ma=box(a,w,h,r),mb=box(b,w,h,r),o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=ma[i]*g[i]+mb[i];return o;});}
function draw(d,w,h){const n=w*h,S=Math.sqrt(n)/1000;let R=new Float32Array(n),G=new Float32Array(n),B=new Float32Array(n),L=new Float32Array(n);
  /* light: stretch dull photos, lift dark ones */
  const hist=new Uint32Array(256);for(let i=0;i<n;i++)hist[lum(d[i*4],d[i*4+1],d[i*4+2])|0]++;
  let lo=0,hi=255,c=0,sum=0;while(c+hist[lo]<n*.006)c+=hist[lo++];c=0;while(c+hist[hi]<n*.006)c+=hist[hi--];lo=Math.min(lo,60);hi=Math.max(hi,170);for(let i=0;i<256;i++)sum+=hist[i]*cl((i-lo)/(hi-lo),0,1);
  const gm=cl(Math.log(.57)/Math.log(cl(sum/n,.08,.92)),.55,1.05),lut=new Float32Array(256);for(let i=0;i<256;i++)lut[i]=Math.pow(cl((i-lo)/(hi-lo),0,1),gm);
  for(let i=0;i<n;i++){R[i]=lut[d[i*4]];G[i]=lut[d[i*4+1]];B[i]=lut[d[i*4+2]];L[i]=lum(R[i],G[i],B[i]);}
  /* skin gets softer lines and no dots, so faces stay kind */
  const skin=new Float32Array(n);for(let i=0;i<n;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2],y=lum(r,g,b),cb=128+(b-y)*.564,cr=128+(r-y)*.713;skin[i]=y>35&&cr>134&&cr<180&&cb>74&&cb<127&&r>g&&g>b*.86?1:0;}
  const sk=box(box(skin,w,h,6*S),w,h,6*S);
  const g0=L;let P=[R,G,B];for(let k=0;k<2;k++){P=flatten(P,k?P[0].map((v,i)=>lum(v,P[1][i],P[2][i])):g0,w,h,Math.max(2,(k?3:5)*S),k?.0016:.0035);}
  const F=new Float32Array(n);for(let i=0;i<n;i++)F[i]=lum(P[0][i],P[1][i],P[2][i]);
  /* ink: where a fine blur and a wider one disagree (Winnemoeller's extended difference of Gaussians) */
  const m=new Float32Array(n);for(let i=0;i<n;i++)m[i]=F[i]*.55+L[i]*.45;
  const a=soft(m,w,h,1.05*S+.25),b=soft(m,w,h,1.7*S+.4),ink=new Float32Array(n);
  for(let i=0;i<n;i++){const e=(a[i]-b[i])*(1-.42*cl(sk[i]*1.3,0,1))+.0055;ink[i]=e>=0?1:1+Math.tanh(e*95);}
  const blk=soft(F,w,h,2.2*S);
  /* paint: brightness in steps with soft borders, richer color */
  const st=6,pitch=Math.max(5,7.4*S),cs=Math.cos(.785),sn=Math.sin(.785);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const l=F[i],s=cl(sk[i]*1.4,0,1),q=Math.round(l*st)/st,t=q+Math.tanh((l-q)*st*(5.5-2.5*s))/(2*st)*.95,k=l>.004?t/l:1,sat=1.45-.42*s;
    let r=t+(P[0][i]*k-t)*sat,g=t+(P[1][i]*k-t)*sat,bb=t+(P[2][i]*k-t)*sat;
    /* printed dots, only in the shadows */
    const sh=cl((.5-l)/.34,0,1)*(1-s);if(sh>.03){const u=(x*cs+y*sn)/pitch,v=(-x*sn+y*cs)/pitch,du=u-Math.round(u),dv=v-Math.round(v),dist=Math.sqrt(du*du+dv*dv),rad=.16+.34*sh,dot=cl((rad-dist)*pitch*.9+.5,0,1),f=1-.33*dot;r*=f*.98;g*=f*.98;bb*=1-.2*dot;}
    /* deep shadow goes to ink, a dark blue-black */
    let v=ink[i]*cl((blk[i]-.045)*16,0,1);v=cl(v,0,1);
    d[i*4]=(.07+(cl(r,0,1)*1.02+.01-.07)*v)*255;d[i*4+1]=(.08+(cl(g,0,1)*1.01+.008-.08)*v)*255;d[i*4+2]=(.15+(cl(bb,0,1)*.97+.01-.15)*v)*255;}
  /* a 16 by 16 map of what matters: parts whose color is not the color of the photo's edges at the sides and top (so sand, sea, sky and walls count little), plus some detail, plus skin where skin is rare */
  const N=16,Z=N*N,cnt=new Float32Array(Z),C=[0,1,2,3,4].map(()=>new Float32Array(Z)),step=Math.max(1,Math.round(3*S));let skn=0,tot=0,X=0,Y=0,T=0;
  for(let y=step;y<h;y+=step)for(let x=step;x<w;x+=step){const i=y*w+x,c=Math.min(N-1,y*N/h|0)*N+Math.min(N-1,x*N/w|0),p=sk[i]>.5?1:0;skn+=p;tot++;C[0][c]+=P[0][i];C[1][c]+=P[1][i];C[2][c]+=P[2][i];C[3][c]+=Math.abs(F[i]-F[i-step])+Math.abs(F[i]-F[i-step*w]);C[4][c]+=p;cnt[c]++;}
  C.forEach(a=>{for(let c=0;c<Z;c++)a[c]/=Math.max(1,cnt[c]);});
  const edge=[];for(let k=0;k<N;k++)edge.push(k,k*N,k*N+N-1);const rare=skn/Math.max(1,tot)<.25,map=[];
  for(let c=0;c<Z;c++){const near=edge.map(e=>e===c?9:Math.hypot(C[0][c]-C[0][e],C[1][c]-C[1][e],C[2][c]-C[2][e])).sort((a,b)=>a-b);
    const z=cl((near[1]-.05)*2.6,0,1)+cl(C[3][c]*2,0,.4)+(rare?.5*C[4][c]:0);map.push(+z.toFixed(2));const q=z*z;X+=(c%N+.5)*q;Y+=((c/N|0)+.5)*q;T+=q;}
  return {fx:T?X/T/N:.5,fy:T?Y/T/N:.5,map};}
if(typeof window==="undefined"){self.onmessage=e=>{const {id,buf,w,h}=e.data,d=new Uint8ClampedArray(buf);let o;try{o=draw(d,w,h);}catch(x){o={err:String(x)};}self.postMessage({id,buf,o},[buf]);};return;}
const src=document.currentScript&&document.currentScript.src;let wk=null,n=0;const wait={};
function worker(){if(wk!==null)return wk;try{wk=new Worker(src);wk.onmessage=e=>{const f=wait[e.data.id];delete wait[e.data.id];f&&f(e.data);};wk.onerror=()=>{wk=false;for(const k in wait){const f=wait[k];delete wait[k];f({fail:true});}};}catch(e){wk=false;}return wk;}
/* a canvas with the plain photo in, the same canvas with the comic picture out */
async function run(cv){const x=cv.getContext("2d",{willReadFrequently:true}),im=x.getImageData(0,0,cv.width,cv.height),W=worker();
  if(W){const r=await new Promise(ok=>{const id=++n,b=im.data.slice().buffer;wait[id]=ok;W.postMessage({id,buf:b,w:cv.width,h:cv.height},[b]);});if(!r.fail&&!r.o.err){x.putImageData(new ImageData(new Uint8ClampedArray(r.buf),cv.width,cv.height),0,0);return r.o;}}
  const o=draw(im.data,cv.width,cv.height);x.putImageData(im,0,0);return o;}
window.HHToon={run,draw};
})();
