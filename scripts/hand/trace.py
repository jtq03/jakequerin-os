# Finds the pen path inside each letter of a handwriting font, so text can be written stroke by stroke.
# usage: python3 trace.py font.woff2 out.json "characters"
import sys,json,math
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt
from skimage.morphology import skeletonize
f=TTFont(sys.argv[1]);gs=f.getGlyphSet();cm=f.getBestCmap();U=f['head'].unitsPerEm;K=1000/U;R=.4;P=60;H=1500
def flat(name):
    pen=DecomposingRecordingPen(gs);gs[name].draw(pen);C=[];c=[]
    for op,a in pen.value:
        if op=='moveTo':c=[a[0]]
        elif op=='lineTo':c.append(a[0])
        elif op=='qCurveTo':
            pts=list(a);p0=c[-1]
            for i in range(len(pts)-1):
                q=pts[i];e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                for t in np.linspace(.2,1,5):c.append(tuple((1-t)**2*p0[k]+2*t*(1-t)*q[k]+t*t*e[k] for k in(0,1)))
                p0=e
        elif op=='curveTo':
            p0=c[-1]
            for t in np.linspace(.15,1,7):c.append(tuple((1-t)**3*p0[k]+3*t*(1-t)**2*a[0][k]+3*t*t*(1-t)*a[1][k]+t**3*a[2][k] for k in(0,1)))
        elif op in('closePath','endPath') and c:C.append(c);c=[]
    return C
def trace(name):
    C=flat(name)
    if not C:return [],0
    W=int(max(x for c in C for x,_ in c)*K*R)+2*P+20
    im=np.zeros((int(H*R)+2*P,W),bool)
    for c in C: # even-odd is wrong for overlapping strokes: use winding by signed area
        g=Image.new('1',(im.shape[1],im.shape[0]));ImageDraw.Draw(g).polygon([(x*K*R+P,(1050-y*K)*R+P) for x,y in c],fill=1);g=np.asarray(g)
        A=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(c,c[1:]+c[:1]))
        im=im|g if A<0 else im&~g
    if im.sum()==0:return [],0
    D=distance_transform_edt(im);S=skeletonize(im);px={tuple(p) for p in np.argwhere(S)}
    nb=lambda p:[(p[0]+a,p[1]+b) for a in(-1,0,1) for b in(-1,0,1) if (a or b) and (p[0]+a,p[1]+b) in px]
    w=np.median([D[p] for p in px])
    left=set(px);out=[]
    def walk(s):
        L=[s];left.discard(s)
        while 1:
            p=L[-1];N=[q for q in nb(p) if q in left]
            if not N:break
            k=L[max(0,len(L)-9)];v=(p[0]-k[0],p[1]-k[1])
            q=max(N,key=lambda q:((q[0]-p[0])*v[0]+(q[1]-p[1])*v[1])/math.hypot(q[0]-p[0],q[1]-p[1]) if v!=(0,0) else -abs(q[0]-p[0])-abs(q[1]-p[1]))
            for n in N:
                if n!=q and abs(n[0]-q[0])+abs(n[1]-q[1])==1 and len(nb(n))<=3:left.discard(n)
            L.append(q);left.discard(q)
        return L
    while left:
        ends=[p for p in left if sum(q in left for q in nb(p))<=1] or list(left)
        s=min(ends,key=lambda p:p[1]*.9+p[0]*.7);L=walk(s)
        if len(L)>w*1.1 or (not out and not left):out.append(L)
    # pen order: roughly left to right, top first
    out.sort(key=lambda L:min(p[1] for p in L)+.25*L[0][0])
    res=[]
    for L in out:
        # run each end out to the edge of the ink
        L=L[::4]+([L[-1]] if (len(L)-1)%4 else [])
        if len(L)>2:
            for a,b,i in((L[0],L[min(3,len(L)-1)],0),(L[-1],L[max(-4,-len(L))],1)):
                n=math.hypot(a[0]-b[0],a[1]-b[1]) or 1;e=(a[0]+(a[0]-b[0])/n*w*.9,a[1]+(a[1]-b[1])/n*w*.9)
                L=[e]+L if i==0 else L+[e]
        if len(L)<2:L=L*2
        res.append([round(v) for p in L for v in((p[1]-P)/R,(p[0]-P)/R-1050)])
    return res,round(2*np.percentile([D[p] for p in px],97)/R*1.35+14)
o={}
for ch in sys.argv[3]:
    if ord(ch) not in cm:print('missing',ch);continue
    n=cm[ord(ch)];sp=SVGPathPen(gs,ntos=lambda v:str(round(v)));gs[n].draw(TransformPen(sp,(K,0,0,-K,0,0)))
    s,m=trace(n);o[ch]={'w':round(gs[n].width*K),'d':sp.getCommands(),'s':s,'m':m}
json.dump(o,open(sys.argv[2],'w'),separators=(',',':'));print(len(o),{c:len(o[c]['s']) for c in o})
