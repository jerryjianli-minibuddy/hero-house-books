# sticker-rim.py <pictures folder> : You're Welcome is drawn as stickers. The white edge around the child's hair lies BEHIND the drawn body: this finds, for each picture with the child,
# everything around the head that isn't the body (kidBk in gifts.js). The drawn body = the ink line around the shirt and all it encloses, and the holes for the hands.
import os,re,sys,numpy as np,cv2
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../'); D=sys.argv[1]; G=R+'assets/gifts.js'
def region(f,k):
    im=Image.open(f).convert('RGBA').resize((1500,1500),Image.LANCZOS); a=np.asarray(im).astype(int); s=15.; H=1500
    x0,y0,x1,y1=[v*s for v in k[:4]]; e=y1-y0; mid=(x0+x1)/2; rgb=a[...,:3]; hole=a[...,3]<128; lum=rgb.sum(-1)
    yy,xx=np.mgrid[:H,:H]; head=((xx-mid)/((x1-x0)*.5+10))**2+((yy-(y0+y1)/2)/(e*.5+10))**2<=1
    # the shirt, below the collar
    c=np.median(rgb[int(y1+.32*e)-6:int(y1+.32*e)+7,int(mid)-6:int(mid)+7].reshape(-1,3),0); n=lambda v:v/(v.sum(-1,keepdims=True)+1)
    shirt=(np.abs(n(rgb)-n(c)).sum(-1)<.12)&(np.abs(lum-c.sum())<230)
    ink=lum<300; bg=~ink&~shirt&~hole
    n_,l=cv2.connectedComponents(bg.astype(np.uint8),connectivity=4); near=np.zeros_like(bg); near[max(0,int(y0)):int(y1+1.1*e),max(0,int(mid-1.6*e)):int(mid+1.6*e)]=1
    # the page and the white edge: big pieces, or white ones that touch them
    size=np.bincount(l.ravel()); out=np.isin(l,[i for i in range(1,n_) if size[i]>.04*H*H])
    white=(rgb.min(-1)>236)&~hole
    # white between an arm and the body belongs to the edge too, not to the child: closed pieces of pure white beside the shirt, above the shoes
    for i in range(1,n_):
        if out.flat[0] is None or size[i]<200 or size[i]>.04*H*H: continue
        m=l==i
        if m[int(max(0,y0)):int(y1+1.0*e)].sum()>.8*size[i] and white[m].mean()>.75: out|=m
    body=~out
    n_,l=cv2.connectedComponents(body.astype(np.uint8),connectivity=4); body=l==l[int(y1+.32*e),int(mid)]
    z=(.19 if 'pool' in f else .145)*e; body[int(y1-.04*e):int(y1+.32*e),int(mid-z):int(mid+z)]=1  # neck and collar
    # page colour shut in by the ink of the child (hands, holes) is already in; hands lie apart when only the hole is there
    box=np.zeros((H,H),bool); box[max(0,int(y0-.35*e)):int(y1+.95*e),max(0,int(mid-1.35*(x1-x0))):int(mid+1.35*(x1-x0))]=1
    # a body that ends inside the box (the pool) would be lost as a hole: the outline is cut open under it
    ys=np.where(body[:,int(mid)])[0].max(); box[ys-4:,int(mid)-1:int(mid)+2]=0
    return body,box&~cv2.erode(body.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool),im
def path(M):
    o=[]
    for c in cv2.findContours(M.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]:
        if cv2.contourArea(c)<120: continue
        c=cv2.approxPolyDP(c,1.0,True)[:,0]; o.append(','.join(f'{x/15:.1f}% {y/15:.1f}%' for x,y in c))
    return ';'.join(o)
if __name__=='__main__':
    s=open(G).read(); i=s.index('id:"youre-welcome"'); j=s.index('kids:{',i); k=s.index('\n',j); t=s[j:k]; T=[]
    def one(name,nums,rest):
        f=f'{D}/{name}.webp'
        if not os.path.exists(f): f=sorted(x for x in (f'{D}/{n}' for n in os.listdir(D)) if x.startswith(f'{D}/{name}-') and not x.endswith(('-top.webp','-fr.webp')))[0]
        b,M,im=region(f,[float(v) for v in nums.split(',')]); v=np.asarray(im.convert('RGB')).copy(); v[M]=(v[M]*.35+np.array([255,0,255])*.65).astype(np.uint8); T.append((name,Image.fromarray(v).resize((500,500))))
        return re.sub(r', kidBk:"[^"]*"','',rest)+f', kidBk:"{path(M)}"'
    t=re.sub(r'"([\w-]+)":\{kid:\[([^\]]+)\]([^}]*)\}',lambda m:f'"{m[1]}":{{kid:[{m[2]}]{one(*m.groups())}}}',t); s=s[:j]+t+s[k:]
    s2=s[k:]; m=re.search(r'back:\{img:"back", kid:\[([^\]]+)\]([^}]*)\}',s[j:]); a=j+m.start(); s=s[:a]+f'back:{{img:"back", kid:[{m[1]}]{one("back",m[1],m[2])}}}'+s[a+len(m[0]):]
    if '-t' not in sys.argv: open(G,'w').write(s)
    S=Image.new('RGB',(2520,1520),'white')
    for q,(n,v) in enumerate(T): S.paste(v,(q%5*504,q//5*504))
    S.save('/tmp/w/rim.png')
