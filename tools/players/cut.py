#!/usr/bin/env python3
"""Cut a sheet of cartoon players or heads into layers.

    python3 cut.py <sheet.png> <out folder> <name1,name2,...> [--heads] [--h 1500] [--red 226]

Figures are named row by row, left to right. For each one it writes
  <name>.webp    the drawing, see-through where the team color and the skin go (ink lines stay)
  <name>-c.webp  where the team color goes          <name>-s.webp  where the skin goes
and prints a line for the table: width/height, the blank head (bodies) as shares of the picture.
Background: flat mint. Team color: royal blue. Skin: light peach. Needs numpy, scipy, Pillow.
"""
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage as N

args=[a for a in sys.argv[1:] if not a.startswith("--")]
heads="--heads" in sys.argv
H=int(sys.argv[sys.argv.index("--h")+1]) if "--h" in sys.argv else (700 if heads else 1500)
if "--h" in sys.argv: args.remove(str(H))
RED=int(sys.argv[sys.argv.index("--red")+1]) if "--red" in sys.argv else 226          # 240 keeps a wooden stick from being taken for skin
if "--red" in sys.argv: args.remove(str(RED))
sheet,out,names=args[0],args[1],args[2].split(",")
os.makedirs(out,exist_ok=True)
A=np.asarray(Image.open(sheet).convert("RGB")).astype(np.float32); h,w,_=A.shape
bg=np.median(np.concatenate([A[4:30].reshape(-1,3),A[:,4:30].reshape(-1,3)]),0)
d=lambda c:np.sqrt(((A-np.array(c,np.float32))**2).sum(2))
near=d(bg)<42
lab,_=N.label(near); e=np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])
back=np.isin(lab,[v for v in np.unique(e) if v])
p,k=N.label((d(bg)<20)&~back)                 # mint closed in between an arm and the body
if k: back|=np.isin(p,1+np.where(N.sum(p>0,p,range(1,k+1))>7)[0])
fig=~back; L,k=N.label(N.binary_opening(fig,iterations=1)); sz=N.sum(L>0,L,range(1,k+1))
big=[i+1 for i in np.argsort(sz)[::-1][:len(names)]]
box={i:N.find_objects((L==i).astype(int))[0] for i in big}
mid=sorted(big,key=lambda i:box[i][0].start); rows=[]
for i in mid:
    c=(box[i][0].start+box[i][0].stop)/2
    for r in rows:
        if abs(r[0]-c)<h*.18: r[1].append(i); break
    else: rows.append([c,[i]])
order=[i for r in sorted(rows,key=lambda r:r[0]) for i in sorted(r[1],key=lambda i:box[i][1].start)]

def unmix(rgb,area,col,wide):
    """in and next to a flat color area: how much ink covers the color (0 to 1)"""
    zone=N.binary_dilation(area,iterations=wide)
    lum=rgb@np.array([.299,.587,.114],np.float32); L0=float(np.array(col)@np.array([.299,.587,.114]))
    ink=np.clip(1-(lum-22)/max(1,L0-22),0,1)
    return zone,ink

for name,i in zip(names,order):
    s=box[i]; m=max(6,w//200)
    ys=slice(max(0,s[0].start-m),min(h,s[0].stop+m)); xs=slice(max(0,s[1].start-m),min(w,s[1].stop+m))
    rgb=A[ys,xs].copy(); mine=N.binary_dilation((L==i)[ys,xs],iterations=2)&~(back[ys,xs]&False)
    others=np.isin(L[ys,xs],[j for j in range(1,k+1) if j!=i and sz[j-1]>200])
    D=lambda c:np.sqrt(((rgb-np.array(c,np.float32))**2).sum(2))
    bk=back[ys,xs]; al=np.ones(bk.shape,np.float32)
    zone,ink=unmix(rgb,bk,bg,max(2,w//500)); rim=zone&~bk
    al[bk]=0; al[rim]=ink[rim]; al[others]=0
    q=np.clip(ink[rim],.2,1)[:,None]; rgb[rim]=np.clip((rgb[rim]-(1-q)*bg)/q,0,255)
    r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    blue=(b-r>45)&(b>r*1.45)&(b>g*1.12)&(al>.6)
    skin=(D([243,210,167])<44)&(r>RED)&(g>b)&(r-g>28)&(al>.6)      # khaki pants are less red than skin
    cheek=np.zeros(skin.shape,bool)
    if heads:                                                     # soft cheeks, so they suit every skin
        c0=(r>215)&(r-g>48)&(r-g<125)&(g-b<40)&(al>.6); n,c=N.label(N.binary_closing(c0,iterations=3))
        for j in range(1,c+1):
            o=N.find_objects((n==j).astype(int))[0]; hh0=o[0].stop-o[0].start; ww0=o[1].stop-o[1].start
            if ww0>w*.02 and .5<ww0/max(1,hh0)<2.2 and (n==j).sum()>w*w/9000 and not (rgb[max(0,o[0].start-6):o[0].stop,o[1]].max(2)<60).mean()>.25: cheek|=n==j
        cheek=N.binary_dilation(cheek,iterations=2)&(rgb.sum(2)>330); skin|=cheek
    def layer(area):
        n,c=N.label(area)
        if c: area=np.isin(n,1+np.where(N.sum(area,n,range(1,c+1))>w*w/90000)[0])
        col=np.median(rgb[area],0) if area.any() else np.array([1,1,1])
        zone,ink=unmix(rgb,area,col,max(2,w//420))
        # the color runs a little under the ink lines, so no light seam is left
        under=N.binary_dilation(area,iterations=max(1,w//600))&(al>.5)
        return area,under,zone&(al>.05),ink,col
    res={}
    for key,area in (("c",blue),("s",skin)):
        area,under,zone,ink,col=layer(area); res[key]=(area,under,col)
        al[area]=np.where(ink[area]<.10,0,ink[area]*.9)          # flat color becomes a hole, folds stay as thin shade
        rgb[area]=np.array([20,20,30])
        edge=under&~area; 
        dark=(rgb[edge]@np.array([.299,.587,.114]))<col@np.array([.299,.587,.114])
        a=al[edge]; a[dark]=np.maximum(ink[edge][dark],.0); al[edge]=a
        c=rgb[edge]; c[dark]=np.array([20,20,30]); rgb[edge]=c
    if cheek.any():
        soft=N.gaussian_filter(cheek.astype(np.float32),w/700)*.42; put=soft>al; rgb[put]=[240,120,110]; al[put]=soft[put]
    hh=rgb.shape[0]; t={}
    if heads:                                                     # soft cheeks, so they suit every skin
        n,c=N.label(res["s"][0]); o=N.find_objects((n==1+int(np.argmax(N.sum(n>0,n,range(1,c+1))))).astype(int))[0]
        t["chin"]=round(o[0].stop/hh,4); t["px"]=hh; t["mid"]=round((o[1].start+o[1].stop)/2/rgb.shape[1],4)
    else:
        wh=(rgb.min(2)>235)&(al>.9); n,c=N.label(wh); ss=N.sum(wh,n,range(1,c+1)); best=None
        for j in np.argsort(ss)[::-1][:6]:                        # the topmost large white shape; a ball's patches are too small
            if ss[j]<ss.max()*.35: continue
            o=N.find_objects((n==j+1).astype(int))[0]
            if best is None or o[0].start<best[0].start: best=o; egg=n==j+1
        t["head"]=[round(v,4) for v in (best[1].start/rgb.shape[1],best[0].start/hh,best[1].stop/rgb.shape[1],best[0].stop/hh)]; t["px"]=hh
        ys2,xs2=np.where(res["c"][0]&(np.arange(hh)[:,None]>best[0].stop)&(np.arange(hh)[:,None]<best[0].stop+hh*.3))
        t["shirt"]=[round(float(v),4) for v in (np.median(xs2)/rgb.shape[1],np.median(ys2)/hh)]
        gone=N.binary_dilation(N.binary_fill_holes(egg),iterations=14 if hh<1420 else 20); gone[best[0].stop+2:]=False; al[gone]=0   # the blank head goes, the head layer covers its place
    f=H/hh; size=(round(rgb.shape[1]*f),H)
    im=Image.fromarray(np.dstack([rgb,al*255]).astype(np.uint8)).resize(size,Image.LANCZOS); im.save(f"{out}/{name}.webp",quality=88,method=6)
    for key,(area,under,col) in res.items():
        if under.sum()<50: continue
        M=np.zeros(under.shape+(4,),np.uint8); M[...,3]=N.gaussian_filter(under.astype(np.float32)*255,.6)
        Image.fromarray(M).resize(size,Image.LANCZOS).save(f"{out}/{name}-{key}.webp",quality=80,method=6)
    t.update({"r":round(size[0]/size[1],4),"blue":[int(v) for v in res["c"][2]],"skin":[int(v) for v in res["s"][2]]})
    print(f' "{name}":{json.dumps(t)},')
