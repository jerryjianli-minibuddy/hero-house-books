import numpy as np, cv2
from PIL import Image
d='/tmp/fs-before/who-took-six/';o=lambda n:np.asarray(Image.open(d+n+'.webp').convert('RGB'))
N=o('garden-noon');E=o('garden-evening')
g=lambda a:cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(cv2.resize(a,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),cv2.COLOR_RGB2GRAY))
s=cv2.SIFT_create(12000);k1,d1=s.detectAndCompute(g(N)[:,:2000],None);k2,d2=s.detectAndCompute(g(E)[:,:2000],None)
m=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<.75*b.distance]
A=np.float32([k1[x.queryIdx].pt for x in m])*2;B=np.float32([k2[x.trainIdx].pt for x in m])*2
# near the snail
q=(B[:,0]>500)&(B[:,0]<3300)&(B[:,1]>1100);A,B=A[q],B[q]
H,i=cv2.findHomography(A,B,cv2.RANSAC,8);print(len(m),q.sum(),i.sum(),H.round(3).tolist())
W=cv2.warpPerspective(N,H,(5250,2625),borderValue=(255,0,255));Image.fromarray(W).save('/tmp/s6/warp.png')
b=(np.float32(E)*.5+np.float32(W)*.5).astype(np.uint8);Image.fromarray(b[1000:,300:3300]).resize((1500,812)).save('/tmp/z/a.png')
P=np.array([(1205,2545),(1290,2400),(1420,2330),(1300,2120),(1270,1950),(1330,1720),(1480,1590),(1660,1530),(1860,1550),(2010,1660),(2030,1740),(2060,1700),(2090,1530),(2010,1500),(2010,1440),(2070,1410),(2090,1320),(2070,1240),(2090,1190),(2150,1190),(2160,1260),(2160,1310),(2230,1290),(2290,1330),(2340,1260),(2350,1200),(2390,1190),(2440,1220),(2435,1280),(2390,1390),(2430,1440),(2430,1490),(2360,1530),(2390,1620),(2440,1630),(2430,1690),(2370,1690),(2310,1800),(2310,1960),(2270,2120),(2230,2290),(2090,2380),(1900,2430),(1700,2470),(1500,2560),(1260,2570)])
P=((P-P.mean(0))*1.0+P.mean(0)).astype(np.int32)
near=np.zeros(E.shape[:2],np.uint8);cv2.fillPoly(near,[P],1);near=cv2.dilate(near,np.ones((41,41)))
x0,y0,x1,y1=1000,1050,2700,2625
e=np.float32(E[y0:y1,x0:x1]);w=np.float32(W[y0:y1,x0:x1]);nr=near[y0:y1,x0:x1]>0
bad=(np.abs(w-(255,0,255)).sum(2)<80);bad=cv2.dilate(bad.astype(np.uint8),np.ones((9,9)))>0
ok=~nr&~bad
S=w[ok];T=e[ok];r=np.random.default_rng(0).choice(len(S),60000,replace=False)
_,l,c=cv2.kmeans(S[r],36,None,(3,40,.5),3,cv2.KMEANS_PP_CENTERS);l=l[:,0]
t=np.stack([np.median(T[r][l==k],0) for k in range(36)])
flat=w.reshape(-1,3);out=np.zeros_like(flat)
for a in range(0,len(flat),200000):
    f=flat[a:a+200000];dd=((f[:,None]-c[None])**2).sum(2);ww=np.exp(-(dd-dd.min(1,keepdims=True))/ (2*9**2));ww/=ww.sum(1,keepdims=True);out[a:a+200000]=f+ww@(t-c)
M=out.reshape(w.shape).clip(0,255)
# light: evening differs smoothly from place to place
gd=cv2.GaussianBlur(ok.astype(np.float32),(0,0),60)[...,None]+1e-4;M+=cv2.GaussianBlur((e-M)*ok[...,None],(0,0),60)/gd*np.minimum(1,gd*4);M=M.clip(0,255)

import sys;sys.path.insert(0,'/home/user/hero-house-books/tools/print')
from paint import Paint
lum=lambda a:a@np.float32([.3,.59,.11])
ink=np.clip((95-lum(w))/50,0,1)[...,None];M=M*(1-ink)+np.float32([16,17,16])*ink;M[bad]=np.nan
# the snail: what can't be reached from outside without crossing its thick line
L=lum(e);free=((L>62)|~nr).astype(np.uint8);free=cv2.erode(free,np.ones((3,3)));ff=free.copy();mk=np.zeros((ff.shape[0]+2,ff.shape[1]+2),np.uint8)
n,lab=cv2.connectedComponents(free,connectivity=4);out_=np.isin(lab,np.unique(lab[~nr&(free>0)]))&(free>0)
sn=(~out_&nr).astype(np.uint8);k=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
sn=cv2.morphologyEx(sn,cv2.MORPH_OPEN,k(4));n,lab,st,_=cv2.connectedComponentsWithStats(sn);sn=(lab==1+st[1:,4].argmax()).astype(np.uint8)
Image.fromarray(np.where(sn[...,None]>0,e,(255,0,255)).astype(np.uint8)).save('/tmp/s6/sn.png')
Image.fromarray(np.where(sn[...,None]>0,e,(255,0,255)).astype(np.uint8)).resize((1275,1181)).save('/tmp/z/a.png')
np.savez('/tmp/s6/s.npz',M=M,e=e,sn=sn,bad=bad)
