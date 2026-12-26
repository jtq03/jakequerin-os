import shapely.affinity
import json,math,os,sys,glob
import duckdb,shapely
from shapely import wkb,STRtree
from shapely.geometry import box,shape,mapping
from shapely.ops import unary_union
import numpy as np
import json as _j,os as _o
_A=[p for p in _j.load(open(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'../../content/places.json')))['places'] if 'at' in p]
P={};C={} # P: the centre each map file is cut around. C: every town that shares that file
for p in _A:P.setdefault(p['area'],tuple(p['at']));C.setdefault(p['area'],[]).append(p['at'])
B=json.load(open('tone/bounds.json'))
c=duckdb.connect();os.makedirs('out',exist_ok=True)
def rows(k,n):
    f=f'geo/{k}-{n}.parquet'
    return c.execute(f"select * from '{f}'").fetchall() if os.path.exists(f) and os.path.getsize(f) else []
def feats(g,p,d):
    g=shapely.set_precision(g,10**-d)
    return [] if g.is_empty else [{'type':'Feature','properties':p,'geometry':json.loads(shapely.to_geojson(g))}]
def fc(l):return {'type':'FeatureCollection','features':l}
CUT={'geneva':(-180,-85,6.5,85),'chamonix':(6.5,-85,180,85),'milan':(-180,-85,180,45.72),'lake-como':(-180,45.72,180,85)} # where two maps overlap, each keeps its own side
def patch(k):
    w,n,e,s=B[k];g=box(w,s,e,n)
    if k in CUT:g=g.intersection(box(*CUT[k]))
    return g
def polys(g):
    return [q for q in shapely.get_parts(g) if q.geom_type=='Polygon']
base=json.load(open('out/world.json'))['water']['features'] if 'worldonly' in sys.argv else []
for k in ([] if 'worldonly' in sys.argv else P):
    bx=patch(k);cs=math.cos(math.radians(P[k][1]))
    G=[];
    for r in rows(k,'water'):
        g=wkb.loads(bytes(r[2]))
        if r[1] in('swimming_pool','fountain','wastewater'):continue
        if g.area*cs*111.3**2<.004:continue
        if not g.is_valid:g=shapely.make_valid(g)
        g=g.intersection(bx)
        G+=[q for q in shapely.get_parts(shapely.simplify(g,.00005)) if q.geom_type=='Polygon']
    U=unary_union([q if q.is_valid else q.buffer(0) for q in G])
    det=[q for q in polys(U) if q.area*cs*111.3**2>.008]
    # drop specks of land, keep the coast honest
    det=[shapely.Polygon(q.exterior,[h for h in q.interiors if shapely.Polygon(h).area*cs*111.3**2>.002]) for q in det]
    U=shapely.MultiPolygon(det)
    W=feats(U,{},5)
    R=[]
    by={}
    for r in rows(k,'roads'):by.setdefault(r[0],[]).append(wkb.loads(bytes(r[2])))
    for cl,l in by.items():
        g=shapely.simplify(shapely.line_merge(shapely.union_all(l)).intersection(bx),.00004)
        R+=feats(g,{'c':cl},5)
    T=[]
    tw=[(r[3] or 0,r[0],wkb.loads(bytes(r[2])),r[1]) for r in rows(k,'towns') if r[0]]
    for p,nm,g,cl in sorted(tw,key=lambda t:-t[0])[:26]:
        if bx.contains(g):T.append({'type':'Feature','properties':{'n':nm,'p':p},'geometry':{'type':'Point','coordinates':[round(g.x,4),round(g.y,4)]}})
    json.dump({'water':fc(W),'roads':fc(R),'towns':fc(T)},open(f'out/{k}.json','w'),separators=(',',':'),ensure_ascii=False)
    lo=shapely.MultiPolygon([q for q in polys(shapely.make_valid(shapely.simplify(U,.0012))) if q.area*cs*111.3**2>.6])
    base+=feats(lo,{'k':k},4)
    print(k,len(det),'water',len(R),'road classes',len(T),'towns',os.path.getsize(f'out/{k}.json')//1024,'KB',flush=True)
if 'world' in sys.argv or 'worldonly' in sys.argv or not os.path.exists('out/world.json'):
    # Natural Earth land from world-atlas topojson
    def topo(f):
        t=json.load(open(f));s,tr=t['transform']['scale'],t['transform']['translate'];A=[]
        for a in t['arcs']:
            x=y=0;l=[]
            for d in a:x+=d[0];y+=d[1];l.append((x*s[0]+tr[0],y*s[1]+tr[1]))
            A.append(l)
        def ring(r):
            o=[]
            for i in r:
                l=A[i] if i>=0 else A[~i][::-1];o+=l[1:] if o else l
            return o
        G=[]
        for g in t['objects']['land']['geometries']:
            for p in (g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]):
                R=[ring(r) for r in p];R=[r for r in R if len(r)>3]
                if not R:continue
                def un(r):
                    o=[r[0]];k=0
                    for p,q in zip(r,r[1:]):
                        if q[0]-p[0]>180:k-=360
                        elif q[0]-p[0]<-180:k+=360
                        o.append((q[0]+k,q[1]))
                    if abs(o[-1][0]-o[0][0])>180:o+=[(o[-1][0],-89),(o[0][0],-89)]  # Antarctica closes over the pole
                    return o
                g=shapely.make_valid(shapely.Polygon(un(R[0]),[un(r) for r in R[1:]]))
                for d in(-360,0,360):
                    h=shapely.affinity.translate(g,d).intersection(box(-180,-89,180,89))
                    if not h.is_empty:G.append(h)
        return unary_union(G)
    D='pk/world-atlas-2.0.2/package/'
    L50,L10=topo(D+'land-50m.json'),topo(D+'land-10m.json')
    near=unary_union([box(-8,42,22,63),box(-126,47,-110,55),box(-88,7,-80,13),box(-84,41,-74,47)])
    land=unary_union([shapely.simplify(L50.difference(near),.01),shapely.simplify(L10.intersection(near),.004)])
    sea=box(-180,-85.05,180,85.05).difference(land).difference(unary_union([patch(k).buffer(-.002) for k in P]))
    lk=json.load(open('geo/lakes.json'))['features'];ex=unary_union([patch(k).buffer(-.002) for k in P])
    lk=[shapely.make_valid(shape(f['geometry'])).difference(ex) for f in lk if (f['properties'].get('scalerank') or 0)<=3]
    sea=unary_union([shapely.make_valid(sea)]+lk);cells=[]
    for a in range(-180,180,15):
        for b in range(-86,86,12):
            g=sea.intersection(box(a-.02,b-.02,a+15.02,b+12.02));pp=[q for q in shapely.get_parts(g) if q.geom_type=='Polygon']
            pp=[q for q in shapely.get_parts(shapely.set_precision(shapely.MultiPolygon(pp),.001)) if q.geom_type=='Polygon' and q.area>1e-4] if pp else []
            if pp:cells+=feats(shapely.MultiPolygon(pp),{},3)
    json.dump({'sea':fc(cells),'water':fc(base)},open('out/world.json','w'),separators=(',',':'))
    print('world',os.path.getsize('out/world.json')//1024,'KB')
