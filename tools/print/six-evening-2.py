import sys,numpy as np,cv2;sys.path.insert(0,'/home/user/hero-house-books/tools/print')
from PIL import Image
from paint import Paint
z=np.load('/tmp/s6/s.npz');M,e,sn,bad=z['M'],z['e'],z['sn'],z['bad'];k=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
full=sn;sn=cv2.morphologyEx(sn,cv2.MORPH_OPEN,k(8));n,lab,st,_=cv2.connectedComponentsWithStats(sn);sn=(lab==1+st[1:,4].argmax()).astype(np.uint8)
F=1700/1275
gone=cv2.dilate(sn,k(7))>0
B=M.copy();hole=np.isnan(B).any(2);B[hole]=e[hole]
# paint out the noon flowers
p=Paint(B,0,0,2)
def disc(x,y,r):return [(x+r*np.cos(t),y+r*np.sin(t)) for t in np.linspace(0,6.28,30)]
for x,y in ((259,290),(400,302),(373,238),(306,212)):p.heal(disc(x,y,27),9)
p.clone([(490,190),(585,190),(592,268),(490,272)],96,4,5)
p.clone([(548,88),(660,88),(660,167),(548,167)],115,0,5)
p.fill([(560,160),(655,160),(655,180),(560,180)],(94,108,74),3) if 0 else None
# the light meets the evening picture at the edge
ring=(cv2.dilate(sn,k(40))>0)&~(cv2.dilate(sn,k(10))>0)&~hole;d=np.where(ring[...,None],(e-B).clip(-22,22),0);lum=lambda a:a@np.float32([.3,.59,.11]);good=ring&(lum(e)>70)&(lum(B)>70);d*=good[...,None]
g1=cv2.GaussianBlur(good.astype(np.float32),(0,0),35)[...,None]+1e-3;B+=cv2.GaussianBlur(d.astype(np.float32),(0,0),35)/g1*np.minimum(1,g1*6)
a=cv2.GaussianBlur(gone.astype(np.float32),(0,0),2)[...,None];V=e*(1-a)+np.nan_to_num(B)*a
h=(gone&hole).astype(np.uint8);V=np.where(h[...,None]>0,cv2.inpaint(V.clip(0,255).astype(np.uint8),h,9,cv2.INPAINT_TELEA),V).astype(np.float32)
p=Paint(V,0,0,2);c1=V[2*196:2*200,2*735:2*755].reshape(-1,3).mean(0);p.fill([(490,184),(560,186),(640,187),(725,186),(725,216),(690,214),(640,217),(590,213),(530,216),(490,213)],c1,2.5)
p.ink([(536,169),(570,171),(610,168),(645,171),(684,174)],6)
# whiskers of old line left outside stay: they belong to the garden. the snail itself: a mouth instead of the peg
s=np.dstack([e,sn*255.]).astype(np.float32);q=lambda P:[(x*F,y*F) for x,y in P]
cut=np.zeros(sn.shape,np.uint8);cv2.fillPoly(cut,[np.int32(q([(1031,425),(1080,430),(1080,475),(1026,468),(1033,452),(1034,438)]))],1);s[...,3]*=1-cut
p=Paint(s,0,0,F);p.ink([(1022,415),(1030,436),(1030,452),(1020,470),(1008,484)],15,(12,10,9),alpha=True);p.fill([(1008,430),(1022,428),(1023,462),(1010,470)],(196,158,103),3)
p.ink([(1029,446),(1012,452),(996,449),(984,440)],8,(22,16,12),taper=(0,.6))
A=cv2.GaussianBlur(s[...,3],(0,0),1.1);z=.69;H,W=A.shape;sm=cv2.resize(s[...,:3],None,fx=z,fy=z,interpolation=cv2.INTER_AREA);am=cv2.resize(A,None,fx=z,fy=z,interpolation=cv2.INTER_AREA)/255
tx,ty=round(156*F),round(1108*F);ox,oy=round(tx+34-tx*z),round(ty-6-ty*z)
sh=np.zeros((H,W),np.float32);hh,ww=am.shape;y1=min(H,oy+hh);x1=min(W,ox+ww);al=np.zeros((H,W),np.float32);col=np.zeros((H,W,3),np.float32);al[oy:y1,ox:x1]=am[:y1-oy,:x1-ox];col[oy:y1,ox:x1]=sm[:y1-oy,:x1-ox]
low=al.copy();low[:round(760*F)]=0;sh=cv2.GaussianBlur(np.roll(np.roll(low,16,0),22,1),(0,0),12)*.38
V=V*(1-sh[...,None])+np.float32([60,44,50])*sh[...,None];V=V*(1-al[...,None])+col*al[...,None]
E=np.asarray(Image.open('/tmp/fs-before/who-took-six/garden-evening.webp').convert('RGB')).copy();E[1050:2625,1000:2700]=V.clip(0,255).astype(np.uint8);Image.fromarray(E).save('/tmp/s6/garden-evening.png')
Image.fromarray(E[900:,300:3300]).resize((1500,862),Image.LANCZOS).save('/tmp/z/a.png')
p=Paint(E.astype(np.float32),1500,1300,2/3);p.clone([(850,100),(1310,100),(1310,158),(850,162)],0,-62,3);p.ink([(850,149),(920,152),(990,147),(1060,152),(1130,147),(1210,152),(1310,149)],6);p.heal([(864,478),(884,478),(884,496),(866,500)],5)
p.at(1900,1900-606*.7273,.7273);p.heal([(384,1126),(418,1122),(418,1148),(384,1148)],5);p.clone([(518,828),(548,826),(546,846),(516,846)],40,26,2);p.ink([(500,826),(530,822),(566,823)],8);p.ink([(436,988),(458,996),(486,1012)],8);p.ink([(432,1023),(456,1034),(484,1049)],8);p.ink([(520,772),(560,786),(604,794)],8)
p.image().save('/tmp/s6/garden-evening.png')
i=p.image();i.putalpha(Image.open('/tmp/fs-before/who-took-six/garden-evening.webp').getchannel('A'));i.save('/tmp/s6/garden-evening.png')  # the child's hands and neck stay open
