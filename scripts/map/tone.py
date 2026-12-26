import math,io,os,sys,json,urllib.request,concurrent.futures as cf
import numpy as np
from PIL import Image
import json as _j,os as _o
_A=[p for p in _j.load(open(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'../../content/places.json')))['places'] if 'at' in p]
P={};C={} # P: the centre each map file is cut around. C: every town that shares that file
for p in _A:P.setdefault(p['area'],tuple(p['at']));C.setdefault(p['area'],[]).append(p['at'])
def t(lng,lat,z):
    n=2**z;return (lng+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def ll(x,y,z):
    n=2**z;return x/n*360-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*y/n))))
def get(a):
    z,x,y=a;f=f'tiles/{z}-{x}-{y}.png'
    if not os.path.exists(f):
        for i in range(4):
            try:d=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=20).read();break
            except Exception as e:
                if i==3:raise
        open(f,'wb').write(d)
    im=np.asarray(Image.open(f).convert('RGB'),dtype=np.float32)
    return im[...,0]*256+im[...,1]+im[...,2]/256-32768
def make(name,z,x0,y0,nx,ny,q=60):
    J=[(z,(x0+i),y0+j) for j in range(ny) for i in range(nx)]
    with cf.ThreadPoolExecutor(24) as e:R=list(e.map(get,J))
    E=np.vstack([np.hstack(R[j*nx:(j+1)*nx]) for j in range(ny)])
    lat=np.array([math.radians(ll(0,y0+(r+.5)/256,z)[1]) for r in range(E.shape[0])])[:,None]
    mpp=40075016/256/2**z*np.cos(lat)
    H=np.maximum(E,0)
    gy,gx=np.gradient(H);ex={4:15,7:5}.get(z,1.55)
    gx=gx/mpp*ex;gy=gy/mpp*ex
    L=np.array([-.55,-.55,.63]);nrm=np.sqrt(gx**2+gy**2+1)
    s=(-gx*L[0]-gy*L[1]+L[2])/nrm      # light from the north-west
    d=.15+(L[2]-s)*1.15+.12*np.minimum(H/2500,1)
    d=np.clip(d,.045,.9 if z<11 else .8)
    im=Image.fromarray((255*(1-d)).astype('uint8'))
    im.save(f'tone/{name}.webp',quality=q,method=6)
    a=ll(x0,y0,z);b=ll(x0+nx,y0+ny,z)
    print(name,im.size,os.path.getsize(f'tone/{name}.webp')//1024,'KB',flush=True)
    return [a[0],a[1],b[0],b[1]]
M={}
M['world']=make('world',4,0,1,16,12)
x0,y1=map(int,t(-6,42.5,7));x1,y0=map(int,t(24,64,7))
M['europe']=make('europe',7,x0,y0,x1-x0+1,y1-y0+1)
for k,(x,y) in P.items():
    a,b=t(x,y,11);M[k]=make(k,11,round(a)-4,round(b)-4,8,8)
json.dump({k:[round(v,5) for v in b] for k,b in M.items()},open('tone/bounds.json','w'))
