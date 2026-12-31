# hair-behind.py <book> <picture> "<kid>" "<kidTop>": where long hair may show again below a raised arm (kidBk in gifts.js), for a child that is part of the picture.
# The drawn child is found by the colors of the shirt; everything beside it on the side of the raised arm is the region. A loose child (kidp) needs none: its hair lies behind the cut-out.
import json,glob,os,sys,numpy as np,cv2
from PIL import Image,ImageDraw
from scipy import ndimage as ni
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/books/')
def region(b,img,kid,top,wide=False):
    f=glob.glob(f'{R}{b}/{img}.webp') or sorted(x for x in glob.glob(f'{R}{b}/{img}-*.webp') if not x.endswith('-top.webp'))
    im=Image.open(f[0]).convert('RGBA'); W,H=im.size; s=H/100
    k=[float(v) for v in kid.split(',')]; e=k[3]-k[1]; w=k[2]-k[0]; mid=(k[0]+k[2])/2
    a=np.asarray(im).astype(int); hole=a[...,3]<200; tp=Image.new('L',(W,H)); d=ImageDraw.Draw(tp); P=[]
    for q in top.split('M')[1:]:
        pts=[tuple(float(v) for v in p.split()) for p in q.replace('Z','').split('L')]; P+=pts
        if len(pts)>2: d.polygon([(x*s,y*s) for x,y in pts],fill=255)
    rgb=a[...,:3]; K=np.zeros((H,W),bool); n=lambda v:v/(v.sum(-1,keepdims=True)+1)
    for dx in(-.18,0,.18):
      for dy in(.14,.26,.4):
        x=int((mid+dx*w)*s);y=int((k[3]+dy*e)*s)
        if not(0<=x<W and 0<=y<H): continue
        c=np.median(rgb[max(0,y-3):y+4,max(0,x-3):x+4].reshape(-1,3),axis=0)
        if c.sum()<170: continue
        lab,_=ni.label((np.abs(n(rgb)-n(c)).sum(-1)<.09)&(np.abs(rgb.sum(-1)-c.sum())<190))
        if lab[y,x]:
            z=lab==lab[y,x]
            if z.sum()<(1.6*e*s)**2*1.6: K|=z
    K|=(np.asarray(tp)>0)|ni.binary_opening(hole)
    r=max(1,round(.045*e*s)); K=ni.binary_closing(np.pad(K,20),iterations=r)[20:-20,20:-20]; K=ni.binary_fill_holes(K)
    if b in('do-it','but-why'):  # the arm lies on top of the hair (kidTop), so the region goes on under it: no gap along the sleeve
        T=np.asarray(tp)>0; r2=max(1,round(.012*e*s)); K=ni.binary_dilation(ni.binary_opening(K&~ni.binary_dilation(T,iterations=r2+1),iterations=2),iterations=r2)&~T
    else: K=ni.binary_dilation(K,iterations=max(1,round((.075 if b=='youre-welcome' else .02)*e*s)))
    out=[]
    for sd in(-1,1):
        q=[p for p in P if (p[0]-mid)*sd>.45*w]
        if len(q)<4 or min(p[1] for p in q)>k[3]+.2*e: continue
        box=np.zeros((H,W),bool); xa,xb=sorted((mid+sd*.12*w,mid+sd*1.05*w)); box[max(0,int((k[3]-.25*e)*s)):int((k[3]+.75*e)*s),max(0,int(xa*s)):max(0,int(xb*s))]=1
        M=ni.binary_opening(box&~K,iterations=2)
        for c in cv2.findContours(M.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]:
            if cv2.contourArea(c)<(.12*e*s)**2: continue
            c=cv2.approxPolyDP(c,.0016*H,True)[:,0]; out.append(','.join(f'{x/W*100:.1f}% {y/H*100:.1f}%' for x,y in c))
    return ';'.join(out)
if __name__=='__main__': print(region(*sys.argv[1:5]))
