/* The child's real head, cut out of a photo with a paper edge, to put on a cartoon player (Jian, Dec 25). Loaded only when there is a photo.
   Everything runs on the visitor's own device: assets/faces finds the face, assets/cutout says what is background. The print page runs the same code.
   HHHeads.get(url) -> {src, r: width / height, chin, mid: where the chin is, as shares, tall: height in face sizes}. Never fails: without the model it is the face in an oval. */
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
async function make(url){
  const im=new Image();im.src=url;await im.decode();const k=Math.min(1,1000/im.naturalHeight),c=document.createElement("canvas"),w=c.width=Math.round(im.naturalWidth*k),h=c.height=Math.round(im.naturalHeight*k),X=c.getContext("2d",{willReadFrequently:true});X.imageSmoothingQuality="high";X.drawImage(im,0,0,w,h);
  const f=await face(c)||{x:w/2,y:h*.53,s:h/1.9},S=f.s,chin=f.y+.52*S,b=.39*S;let m=null;
  try{await script(()=>window.HHCut,"cutout.js");m=await HHCut.find(c);}catch(e){}
  const on=new Float32Array(w*h),n=m&&m.n;
  const mask=(x,y)=>{const u=cl((x+.5)*n/w-.5,0,n-1.01),v=cl((y+.5)*n/h-.5,0,n-1.01),i=u|0,j=v|0,p=u-i,q=v-j,o=j*n+i;return ((m.px[o]*(1-p)+m.px[o+1]*p)*(1-q)+(m.px[o+n]*(1-p)+m.px[o+n+1]*p)*q)/255;};
  /* below the ears the edge follows the jaw; long hair may hang to the chin on both sides */
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=Math.abs(x-f.x)/b,jaw=f.y+(chin-f.y)*Math.sqrt(Math.max(0,1-Math.pow(Math.min(1,u),2.6))),hair=u>.9?chin+.03*S-Math.pow((u-1.25)*b/(.26*S),2)*.057*S:0,egg=Math.hypot((x-f.x)/(.43*S),(y-f.y+.08*S)/(.6*S))<1;
    on[y*w+x]=m?(mask(x,y)>.42||(egg&&y>f.y-.3*S&&u<.8))&&y<Math.max(jaw,hair)?1:0:egg?1:0;}
  let z=box(box(on,w,h,Math.round(.011*S)),w,h,Math.round(.011*S));for(let i=0;i<on.length;i++)on[i]=z[i]>.5?1:0;
  /* only the piece the face is in */
  const keep=new Uint8Array(w*h),st=[Math.round(f.y)*w+Math.round(f.x)];keep[st[0]]=1;while(st.length){const i=st.pop(),x=i%w;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<keep.length&&on[j]&&!keep[j]){keep[j]=1;st.push(j);}}
  /* room for the paper edge, also where the photo ends */
  const E=Math.max(4,.033*S),P=Math.ceil(E)+3,W=w+2*P,H=h+2*P,big=new Uint8Array(W*H);for(let y=0;y<h;y++)for(let x=0;x<w;x++)big[(y+P)*W+x+P]=keep[y*w+x];
  const out=far(big,W,H),inn=far(big.map(v=>1-v),W,H),src=X.getImageData(0,0,w,h).data,q=document.createElement("canvas");q.width=W;q.height=H;const Q=q.getContext("2d"),D=Q.createImageData(W,H),o=D.data;let x0=W,x1=0,y0=H,y1=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,d=big[i]?.5-inn[i]:out[i]-.5,paper=cl(E-d+.5,0,1);if(!paper)continue;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
    let r=253,g=250,l=243;const px=x-P,py=y-P;if(px>=0&&py>=0&&px<w&&py<h){const j=(py*w+px)*4,R=src[j],G=src[j+1],B=src[j+2],lum=(R+G+B)/3,sat=Math.max(R,G,B)-Math.min(R,G,B),inFace=Math.hypot((px-f.x)/(.41*S),(py-f.y-.04*S)/(.52*S))<1;
      /* pale wall seen between curls becomes paper */
      const edge=cl(1-inn[i]/(.3*S),0,1),wall=inFace?0:cl((lum-105)/60,0,1)*cl((62-sat)/22,0,1)*edge,t=cl(-2-d+.5,0,1)*(1-wall);r+=(R-r)*t;g+=(G-g)*t;l+=(B-l)*t;}
    o[i*4]=r;o[i*4+1]=g;o[i*4+2]=l;o[i*4+3]=paper*255;}
  Q.putImageData(D,0,0);const nw=x1-x0+1,nh=y1-y0+1,F=document.createElement("canvas");F.width=nw;F.height=nh;F.getContext("2d").drawImage(q,-x0,-y0);
  return {src:await new Promise(r=>F.toBlob(v=>r(URL.createObjectURL(v)),"image/png")),r:nw/nh,chin:(chin+P-y0)/nh,mid:(f.x+P-x0)/nw,tall:nh/S};}
/* one after the other: the model takes a second or two for each photo */
let line=Promise.resolve();
window.HHHeads={now:u=>done[u],get:u=>done[u]?Promise.resolve(done[u]):wait[u]||(wait[u]=line=line.catch(()=>{}).then(()=>make(u)).then(h=>(delete wait[u],done[u]=h)))};
})();
