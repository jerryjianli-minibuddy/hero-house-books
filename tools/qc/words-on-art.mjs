/* Words lying on something drawn (Jian, Dec 28, 2026: "words cover the things on the page, very unprofessional").
   wordLines() finds every line of words on a page with a picture, except words on a solid card, on buttons or in photo spots.
   gradeLines() looks at a photo of the same page with its words hidden and measures what is behind each line:
     wide = how much of the line's length has a drawn edge behind it (a face, a door, a frame), 0 to 1
     low  = how much of the line has too little contrast to be read, 0 to 1
   Both run in the page. The limits are at the bottom; pages that a person has looked at and accepted are in words-on-art.json. */
export function wordLines(q){const R=[];document.querySelectorAll(q).forEach((x,n)=>{const pg=x.matches('.ppg')&&x.querySelector('.page,.hb-pg')||x,P=pg.getBoundingClientRect();if(!P.width||!pg.querySelector('img'))return;
 const vis=e=>{for(let y=e;y&&y!==document.body;y=y.parentElement){const c=getComputedStyle(y);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05)return false;}return true;};
 const card=e=>{for(let y=e;y&&y!==pg;y=y.parentElement){if(y.matches('.cv,.front'))continue;const c=getComputedStyle(y),m=/rgba?\(([^)]+)\)/.exec(c.backgroundColor),a=m?m[1].split(',').map(Number):[0,0,0,0];if((a.length<4||a[3]>.6))return true;}return false;};
 const w=document.createTreeWalker(pg,4);for(let t;t=w.nextNode();){const e=t.parentElement;if(!t.data.trim()||e.closest('svg,.ph-slot,.ph-chip,.ph-own,.ph-win,button:not(.ws),style,script,[aria-hidden="true"]')||!vis(e)||card(e))continue;
  const r=document.createRange(),c=getComputedStyle(e),m=/rgba?\(([^)]+)\)/.exec(c.color)[1].split(',').map(Number).slice(0,3);
  /* one box per line, cut to where the letters are */
  r.selectNodeContents(t);for(const b of r.getClientRects()){if(b.width<3||b.height<3)continue;const l=Math.max(b.left,P.left),z=Math.min(b.right,P.right);if(z-l<3)continue;
   R.push({n,t:t.data.trim().replace(/\s+/g,' ').slice(0,60),x:l,y:b.top+b.height*.2,w:z-l,h:b.height*.62,ink:m,pw:P.width,em:parseFloat(c.fontSize)});}}});
 return R;}
export async function gradeLines([url,R,sx,sy,scale]){const im=new Image();im.src=url;await im.decode();const pw=R[0].pw,k=Math.min(1,420/pw/scale),W=Math.round(im.width*k),H=Math.round(im.height*k),cv=new OffscreenCanvas(W,H),g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H).data,f=k*scale;
 const lum=(r,g,b)=>{const c=v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4;return .2126*c(r)+.7152*c(g)+.0722*c(b);};
 return R.map(o=>{const x0=Math.max(1,Math.round((o.x-sx)*f)),x1=Math.min(W-3,Math.round((o.x+o.w-sx)*f)),y0=Math.max(1,Math.round((o.y-sy)*f)),y1=Math.min(H-3,Math.round((o.y+o.h-sy)*f));let n=0,e=0,lo=0,L=lum(...o.ink);const cols=new Set();
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*W+x)*4,j=i+8,v=i+W*8;const D=(a,b)=>Math.hypot(d[a]-d[b],d[a+1]-d[b+1],d[a+2]-d[b+2]);const q=Math.max(D(i,j),D(i,v));n++;if(q>45){e++;cols.add(x);}const B=lum(d[i],d[i+1],d[i+2]);if((Math.max(L,B)+.05)/(Math.min(L,B)+.05)<3)lo++;}
  return {...o,edge:n?+(e/n).toFixed(3):0,wide:x1>x0?+(cols.size/(x1-x0)).toFixed(3):0,low:n?+(lo/n).toFixed(3):0};});}
export const HIDE=`.qc-nowords :is(.page,.cv-real) *:not(svg *),.qc-nowords .hb-pg *:not(svg *){color:transparent!important;-webkit-text-fill-color:transparent!important;-webkit-text-stroke:0!important;text-shadow:none!important;text-decoration-color:transparent!important}`;
/* an accepted line: the book, the words it starts with, and why it is fine */
export const covers=(line,ok)=>(line.wide>WIDE||line.low>LOW)&&!(ok||[]).some(x=>x.words==='*'||line.t.startsWith(x.words));
export const WIDE=.12,LOW=.35;
