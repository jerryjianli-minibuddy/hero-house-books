"""Do It!, the knot: the arm right of the fold goes on in one bend, no stump; smooth lines where two pieces met. python3 knot2.py <knot 5250 wide> <out>"""
import sys,cv2,numpy as np
from scipy.interpolate import splprep,splev
f=cv2.imread(sys.argv[1])[...,:3];X0,Y0=2850,1775;s=4;c=f[Y0:Y0+850,X0:X0+900].copy();b=cv2.resize(c,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC)
def cur(p,n=200):t,_=splprep(np.array(p,float).T,s=0,k=min(3,len(p)-1));return np.array(splev(np.linspace(0,1,n),t)).T
v=lambda q:[np.round(np.asarray(q)*s).astype(np.int32)]
ink=tuple(int(k) for k in c[300:304,474:477].reshape(-1,3).mean(0));bg=tuple(int(k) for k in np.median(c[560:640,560:640].reshape(-1,3),0));lo=tuple(int(k) for k in np.median(c[400:430,500:530].reshape(-1,3),0));hi=tuple(int(k) for k in np.median(c[250:290,560:590].reshape(-1,3),0))
print(ink,bg,lo,hi)
out=cur([(731,176),(722,198),(684,292),(628,382),(575,455),(530,520),(494,565),(462,592)]);inn=cur([(478,300),(473,345),(461,420),(453,500),(460,585),(478,650),(505,705)])
# sky outside, then the arm
cv2.fillPoly(b,v(np.vstack([out[::-1],[(466,622),(500,640),(560,600),(600,500),(640,400),(700,300),(721,235),(726,195)]])),bg,cv2.LINE_AA)
cv2.fillPoly(b,v(np.vstack([out,inn[inn[:,1]<592][::-1],[(600,240)]])),lo,cv2.LINE_AA)
cv2.fillPoly(b,v(cur([(585,196),(640,212),(646,250),(606,322),(556,392),(512,452),(480,486),(474,440),(486,385),(510,330),(540,260),(585,196)])),hi,cv2.LINE_AA)
cv2.polylines(b,v(out),False,ink,13*s,cv2.LINE_AA);cv2.polylines(b,v(inn),False,ink,12*s,cv2.LINE_AA)
cv2.polylines(b,v(cur([(335,290),(333,330),(324,370),(308,415),(297,455)])),False,ink,12*s,cv2.LINE_AA);cv2.polylines(b,v(cur([(565,790),(590,815),(618,839),(642,862)])),False,ink,12*s,cv2.LINE_AA)
f[Y0:Y0+850,X0:X0+900]=cv2.resize(b,(900,850),interpolation=cv2.INTER_AREA);cv2.imwrite(sys.argv[2],f)
