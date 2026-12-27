# Makes cutout/upright.bin, the network that finds which way up a garment is. The app does not need this file to run.
# Put the four Fashion-MNIST .gz files (MIT licence) in a folder, then: pip install numpy opencv-python-headless; python3 tools/train_upright.py <folder>
# It writes upright.bin to that folder. outline() in js/rotate.js must match fit() here.
import gzip,numpy as np,cv2,sys,time
from multiprocessing import Pool
D=(sys.argv[1] if len(sys.argv)>1 else '.').rstrip('/')+'/'
def load(p):
    X=np.frombuffer(gzip.open(D+p+'-images-idx3-ubyte.gz').read(),np.uint8,offset=16).reshape(-1,28,28)
    y=np.frombuffer(gzip.open(D+p+'-labels-idx1-ubyte.gz').read(),np.uint8,offset=8)
    k=np.isin(y,[0,1,2,3,4,6]); return X[k],y[k]
def fit(m):  # same steps as js/rotate.js: box round the garment, longest side 28, centred, area average
    ys,xs=np.where(m>.5)
    if len(ys)<20: return None
    m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]; h,w=m.shape; k=28/max(h,w)
    r=cv2.resize(m,(max(1,round(w*k)),max(1,round(h*k))),interpolation=cv2.INTER_AREA); o=np.zeros((28,28),np.float32)
    y=(28-r.shape[0])//2;x=(28-r.shape[1])//2;o[y:y+r.shape[0],x:x+r.shape[1]]=r; return o
def real(X,y,r):
    a=cv2.copyMakeBorder((X>12).astype(np.uint8),1,1,1,1,cv2.BORDER_CONSTANT)
    c,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); m=np.zeros((30,30),np.uint8); cv2.drawContours(m,c,-1,1,-1)
    m=cv2.resize(m.astype(np.float32),(120,120),interpolation=cv2.INTER_CUBIC); m=(m>.5).astype(np.float32)
    if y==1 and r.random()<.45: m[int(r.uniform(35,85)):]=0          # shorts
    if y==3 and r.random()<.35: m[:int(r.uniform(35,60))]=0          # skirts
    return m
def poly(r):
    m=np.zeros((160,160),np.float32);c=80;kind=r.integers(5)
    P=lambda pts:cv2.fillPoly(m,[np.round(np.array(pts)).astype(np.int32)],1)
    if kind<=2: # tops, sleeves at any angle
        sw=r.uniform(20,32);nk=r.uniform(7,12);L=r.uniform(40,85);hem=sw*r.uniform(.85,1.3);t=40;drop=r.uniform(3,10)
        P([(c-nk,t),(c+nk,t),(c+sw,t+drop),(c+sw*.95,t+30),(c+hem,t+L),(c-hem,t+L),(c-sw*.95,t+30),(c-sw,t+drop)])
        if kind: 
            an=r.uniform(-.1,1.35);SL=r.uniform(15,72);tk=r.uniform(8,13)
            for s in(-1,1):
                q=an+r.normal(0,.08);dx,dy=s*np.sin(q),np.cos(q);x0,y0=c+s*(sw-3),t+drop+tk*.8
                cv2.line(m,(int(x0),int(y0)),(int(x0+dx*SL),int(y0+dy*SL)),1,int(tk*1.6))
        if r.random()<.35: cv2.ellipse(m,(c,t),(int(nk*1.3),int(r.uniform(6,14))),0,180,360,1,-1)  # collar or hood
    elif kind==3: # trousers, shorts, sideways legs
        w=r.uniform(16,26);L=r.uniform(35,110);rise=min(L*.7,r.uniform(22,34));sp=r.uniform(0,16);lw=w*r.uniform(.5,1.05);t=25;h=w*r.uniform(1.05,1.4)
        for s in(-1,1): P([(c,t),(c+s*w,t),(c+s*h,t+rise),(c+s*(sp+lw),t+L),(c+s*sp,t+L),(c,t+rise)])
    else: # skirts, strap dresses
        w=r.uniform(14,24);L=r.uniform(40,90);P([(c-w,40),(c+w,40),(c+w*r.uniform(1.25,2.2),40+L),(c-w*r.uniform(1.25,2.2),40+L)])
        if r.random()<.5:
            for s in(-1,1): cv2.line(m,(int(c+s*w*.7),40),(int(c+s*w*.5),int(r.uniform(12,30))),1,2)
    return m
def warp(m,r):
    n=m.shape[0]; a=np.deg2rad(r.normal(0,6)); sx,sy=r.uniform(.8,1.2,2)*.75; sh=r.normal(0,.06)
    A=np.array([[np.cos(a)*sx,(-np.sin(a)+sh)*sy],[np.sin(a)*sx,np.cos(a)*sy]]);c=np.array([n/2,n/2]);M=np.c_[A,c-A@c]
    m=cv2.warpAffine(m,M,(n,n))
    if r.random()<.2:  # hanger hook
        ys,xs=np.where(m>.5)
        if len(ys): x=int(xs[ys==ys.min()].mean());cv2.line(m,(x,ys.min()),(x,max(0,int(ys.min()-r.uniform(5,14)))),1,2)
    if r.random()<.25: # a missed bit
        cv2.circle(m,tuple(int(v) for v in r.integers(20,n-20,2)),int(r.uniform(4,11)),0,-1)
    return m
def job(a):
    X,y,seed,syn=a;r=np.random.default_rng(seed);o=[]
    for i in range(len(X)):
        f=fit(warp(poly(r) if r.random()<syn else real(X[i],y[i],r),r))
        if f is not None:o.append(f)
    return np.array(o,np.float32)
def build(X,y,seed,syn):
    n=max(1,len(X)//2000)
    with Pool(4) as p: return np.concatenate(p.map(job,[(a,b,seed+i,syn) for i,(a,b) in enumerate(zip(np.array_split(X,n),np.array_split(y,n)))]))
rots=lambda A:np.stack([np.rot90(A,k,(1,2)) for k in range(4)],1).reshape(len(A),4,784)  # k quarter turns anticlockwise
def fwd(W,R):
    h=np.maximum(0,R@W[0]+W[1]);return h,(h@W[2])[...,0]
if __name__=='__main__':
    t=time.time();Xt,yt=load('train');Xe,ye=load('t10k');r=np.random.default_rng(0);H=96
    TR=[rots(build(Xt,yt,1000*(e+1),.35)) for e in range(6)]
    print('data',time.time()-t,flush=True)
    W=[(r.normal(0,.05,(784,H))).astype('f'),np.zeros(H,'f'),r.normal(0,.1,(H,1)).astype('f')];m=[0*w for w in W];v=[0*w for w in W];n=0;E=24
    for e in range(E):
        A=TR[e%6];o=r.permutation(len(A));B=256
        for j in range(0,len(o)-B,B):
            R=A[o[j:j+B]];h,z=fwd(W,R);q=np.exp(z-z.max(1,keepdims=True));q/=q.sum(1,keepdims=True);d=q;d[:,0]-=1;d/=B
            gh=(d[...,None]*W[2][:,0])*(h>0);G=[np.tensordot(R,gh,((0,1),(0,1)))+1e-5*W[0],gh.sum((0,1)),np.tensordot(h,d,((0,1),(0,1)))[:,None]]
            n+=1;lr=.002*(1-n/(E*len(o)/B)*.95)
            for i in range(3): m[i]=.9*m[i]+.1*G[i];v[i]=.999*v[i]+.001*G[i]**2;W[i]-=(lr*(m[i]/(1-.9**n))/(np.sqrt(v[i]/(1-.999**n))+1e-7)).astype('f')
        print(e,round(time.time()-t),flush=True)
    np.concatenate([W[0].T.ravel(),W[1],W[2].ravel()]).astype('<f4').tofile(D+'upright.bin')
    for nm,syn in(('held-out Fashion-MNIST',0),('drawn shapes',1)):
        A=rots(build(Xe,ye,777777,syn));z=fwd(W,A)[1];q=np.exp(z-z.max(1,keepdims=True));q/=q.sum(1,keepdims=True)
        print(nm,len(A),'right',(q.argmax(1)==0).mean().round(4))
        for th in(.9,.97,.99): 
            print(' th',th,'upright photo wrongly turned %.3f%%'%(100*(q[:,1:].max(1)>th).mean()),'sideways turned correctly %.1f%%'%(100*(q[:,0]>th).mean()))
