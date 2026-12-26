/* The child's real head, cut out of a photo with a paper edge, to put on a cartoon player (Jian, Dec 25). Loaded only when there is a photo.
   Everything runs on the visitor's own device: assets/faces finds the face, assets/cutout says what is background. The print page runs the same code.
   HHHeads.get(url) -> {src, r: width / height, chin, mid: where the chin is, as shares, tall: height in face sizes, tone: a color for the arms, neck: the face's own color, for the bit of neck under the chin}. Never fails: without the model it is the face in an oval. */
(function(){
const HERE=document.currentScript.src.replace(/[^/]*$/,""),done={},wait={},cl=(v,a,b)=>v<a?a:v>b?b:v;
const script=(ok,src)=>ok()?Promise.resolve():new Promise((y,n)=>{const s=document.createElement("script");s.src=HERE+src;s.onload=y;s.onerror=n;document.head.append(s);});
const box=(s,w,h,r)=>{const a=new Float32Array(s.length),b=new Float32Array(s.length),q=2*r+1;
  for(let y=0;y<h;y++){const o=y*w;let t=s[o]*(r+1);for(let i=1;i<=r;i++)t+=s[o+Math.min(w-1,i)];for(let x=0;x<w;x++){a[o+x]=t/q;t+=s[o+Math.min(w-1,x+r+1)]-s[o+Math.max(0,x-r)];}}
  for(let x=0;x<w;x++){let t=a[x]*(r+1);for(let i=1;i<=r;i++)t+=a[Math.min(h-1,i)*w+x];for(let y=0;y<h;y++){b[y*w+x]=t/q;t+=a[Math.min(h-1,y+r+1)*w+x]-a[Math.max(0,y-r)*w+x];}}return b;};
/* how far each point is from the nearest "on" one: two sweeps, close enough for an edge of a few points */
const far=(on,w,h)=>{const d=new Float32Array(w*h),D=Math.SQRT2;for(let i=0;i<d.length;i++)d[i]=on[i]?0:1e6;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let v=d[i];if(x)v=Math.min(v,d[i-1]+1);if(y){v=Math.min(v,d[i-w]+1);if(x)v=Math.min(v,d[i-w-1]+D);if(x<w-1)v=Math.min(v,d[i-w+1]+D);}d[i]=v;}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;let v=d[i];if(x<w-1)v=Math.min(v,d[i+1]+1);if(y<h-1){v=Math.min(v,d[i+w]+1);if(x<w-1)v=Math.min(v,d[i+w+1]+D);if(x)v=Math.min(v,d[i+w-1]+D);}d[i]=v;}return d;};
async function face(c){try{const f=await HHPhotos.faces(),k=480/Math.max(c.width,c.height),t=document.createElement("canvas"),w=t.width=Math.round(c.width*k),h=t.height=Math.round(c.height*k),x=t.getContext("2d",{willReadFrequently:true});x.drawImage(c,0,0,w,h);
  const a=x.getImageData(0,0,w,h).data,g=new Uint8Array(w*h);for(let i=0;i<g.length;i++)g[i]=(2*a[i*4]+7*a[i*4+1]+a[i*4+2])/10;
  const b=pico.cluster_detections(pico.run_cascade({pixels:g,nrows:h,ncols:w,ldim:w},f,{shiftfactor:.06,minsize:Math.round(h*.25),maxsize:h,scalefactor:1.06}),.2).filter(q=>q[3]>12).sort((p,q)=>q[2]*Math.min(q[3],80)-p[2]*Math.min(p[3],80))[0];
  if(b)return {x:b[1]/k,y:b[0]/k,s:b[2]/k};}catch(e){}return null;}
/* arms and legs follow the face only part of the way, between a light and a deep tan: a photo in the shade must not make them dark, a flash not pale */
const LIGHT=[232,190,150],MID=[211,160,119],DEEP=[164,112,76];
function tone(X,f){const S=f.s,l=[];for(const [dx,dy] of [[-.2,.1],[.2,.1],[0,-.27]]){const r=Math.max(2,Math.round(.05*S)),a=X.getImageData(Math.round(f.x+dx*S)-r,Math.round(f.y+dy*S)-r,2*r,2*r).data;for(let i=0;i<a.length;i+=4)if(a[i+3])l.push([.3*a[i]+.59*a[i+1]+.11*a[i+2],a[i]-a[i+2],[a[i],a[i+1],a[i+2]]]);}
  if(l.length<20)return {};l.sort((p,q)=>p[0]-q[0]);const y=l[Math.round(l.length*.55)][0],n=l.slice(Math.round(l.length*.35),Math.round(l.length*.65)),avg=i=>Math.round(n.reduce((s,v)=>s+v[2][i],0)/n.length),t=cl((y-150)/70*.8,-1,1),B=t<0?DEEP:LIGHT;return {tone:`rgb(${MID.map((v,i)=>Math.round(v+(B[i]-v)*Math.abs(t))).join()})`,neck:[avg(0),avg(1),avg(2)]};}
async function make(url){
  const im=new Image();im.src=url;await im.decode();const k=Math.min(1,1000/im.naturalHeight),c=document.createElement("canvas"),w=c.width=Math.round(im.naturalWidth*k),h=c.height=Math.round(im.naturalHeight*k),X=c.getContext("2d",{willReadFrequently:true});X.imageSmoothingQuality="high";X.drawImage(im,0,0,w,h);
  const found=await face(c),f=found||{x:w/2,y:h*.53,s:h/1.9},S=f.s,chin=f.y+.52*S,b=.39*S;let m=null;
  try{await script(()=>window.HHCut,"cutout.js");m=await HHCut.find(c);}catch(e){}
  const on=new Float32Array(w*h),n=m&&m.n;
  const mask=(x,y)=>{const u=cl((x+.5)*n/w-.5,0,n-1.01),v=cl((y+.5)*n/h-.5,0,n-1.01),i=u|0,j=v|0,p=u-i,q=v-j,o=j*n+i;return ((m.px[o]*(1-p)+m.px[o+1]*p)*(1-q)+(m.px[o+n]*(1-p)+m.px[o+n+1]*p)*q)/255;};
  /* below the ears the edge follows the jaw; long hair may hang to the chin on both sides */
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=Math.abs(x-f.x)/b,jaw=f.y+(chin-f.y)*Math.sqrt(Math.max(0,1-Math.pow(Math.min(1,u),2.6))),hair=u>.9?chin+.03*S-Math.pow((u-1.25)*b/(.26*S),2)*.057*S:0,egg=Math.hypot((x-f.x)/(.43*S),(y-f.y+.08*S)/(.6*S))<1;
    on[y*w+x]=m?(mask(x,y)>.6||(egg&&y>f.y-.3*S&&u<.8))&&y<Math.max(jaw,hair)?1:0:egg?1:0;}
  let z=box(box(on,w,h,Math.round(.011*S)),w,h,Math.round(.011*S));for(let i=0;i<on.length;i++)on[i]=z[i]>.5?1:0;
  /* beside the chin only hair may stay: no shoulder, no garden between two strands. Its color comes from beside the eyes, darker is shade between the strands */
  {const px=X.getImageData(0,0,w,h).data,l=[[],[],[]];for(let y=Math.max(0,Math.round(f.y-.35*S));y<f.y-.05*S;y+=2)for(let x=0;x<w;x+=2)if(on[y*w+x]&&Math.abs(x-f.x)>1.15*b)for(let c=0;c<3;c++)l[c].push(px[(y*w+x)*4+c]);
   if(l[0].length>40){const H=l.map(v=>v.sort((p,q)=>p-q)[v.length>>1]),d=new Float32Array(w*h);for(let i=0;i<d.length;i++){const q=px[i*4]-H[0],r=px[i*4+1]-H[1],t=px[i*4+2]-H[2];d[i]=q+r+t<0?0:Math.hypot(q,r,t);}const D=box(d,w,h,Math.round(.02*S));
    for(let y=Math.max(0,Math.round(f.y+.1*S));y<h;y++)for(let x=0;x<w;x++)if(Math.abs(x-f.x)>1.15*b&&D[y*w+x]>85)on[y*w+x]=0;}}
  /* nothing thinner than a finger: no spike beside the chin, no loose strand with garden around it */
  {const R=.055*S,out=far(on.map(v=>1-v),w,h),core=far(out.map(v=>v>R?1:0),w,h);for(let i=0;i<on.length;i++)on[i]=on[i]&&core[i]<=R+.5?1:0;}
  /* only the piece the face is in */
  const keep=new Uint8Array(w*h),st=[Math.round(f.y)*w+Math.round(f.x)];keep[st[0]]=1;while(st.length){const i=st.pop(),x=i%w;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<keep.length&&on[j]&&!keep[j]){keep[j]=1;st.push(j);}}
  /* room for the paper edge, also where the photo ends */
  /* along the jaw the edge gets thinner and is gone before the chin: a white line over the neck looked like a cut (Jian, Dec 25) */
  const rim=(x,y)=>{const u=Math.abs(x-f.x)/b;return Math.max(cl(1-(y-f.y-.02*S)/(.2*S),0,1),cl((u-1.08)/.14,0,1));};
  const E=Math.max(4,.033*S),P=Math.ceil(E)+3,W=w+2*P,H=h+2*P,big=new Uint8Array(W*H);for(let y=0;y<h;y++)for(let x=0;x<w;x++)big[(y+P)*W+x+P]=keep[y*w+x];
  const out=far(big,W,H),inn=far(big.map(v=>1-v),W,H),src=X.getImageData(0,0,w,h).data,q=document.createElement("canvas");q.width=W;q.height=H;const Q=q.getContext("2d"),D=Q.createImageData(W,H),o=D.data;let x0=W,x1=0,y0=H,y1=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,d=big[i]?.5-inn[i]:out[i]-.5,e=E*rim(x-P,y-P),paper=cl(e-d+.5,0,1);if(!paper)continue;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
    let r=253,g=250,l=243,cut=0;const px=x-P,py=y-P;if(px>=0&&py>=0&&px<w&&py<h){const j=(py*w+px)*4,R=src[j],G=src[j+1],B=src[j+2],lum=(R+G+B)/3,sat=Math.max(R,G,B)-Math.min(R,G,B),inFace=Math.hypot((px-f.x)/(.41*S),(py-f.y-.04*S)/(.52*S))<1;
      /* pale wall seen between curls becomes paper, or nothing beside the jaw */
      const edge=cl(1-inn[i]/(.3*S),0,1),wall=inFace?0:cl((lum-105)/60,0,1)*cl((62-sat)/22,0,1)*edge,t=cl(-2*e/E-d+.5,0,1)*(1-wall);cut=wall*(1-e/E);r+=(R-r)*t;g+=(G-g)*t;l+=(B-l)*t;}
    o[i*4]=r;o[i*4+1]=g;o[i*4+2]=l;o[i*4+3]=paper*(1-cut)*255;}
  Q.putImageData(D,0,0);const nw=x1-x0+1,nh=y1-y0+1,F=document.createElement("canvas");F.width=nw;F.height=nh;F.getContext("2d").drawImage(q,-x0,-y0);
  return {src:await new Promise(r=>F.toBlob(v=>r(URL.createObjectURL(v)),"image/png")),r:nw/nh,chin:(chin+P-y0)/nh,mid:(f.x+P-x0)/nw,tall:nh/S,...(found?tone(X,f):{})};}
/* one after the other: the model takes a second or two for each photo */
let line=Promise.resolve();
window.HHHeads={now:u=>done[u],get:u=>done[u]?Promise.resolve(done[u]):wait[u]||(wait[u]=line=line.catch(()=>{}).then(()=>make(u)).then(h=>(delete wait[u],done[u]=h)))};
})();
