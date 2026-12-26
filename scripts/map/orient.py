import json,glob,shapely
from shapely.geometry import shape
from shapely.geometry.polygon import orient
def fix(fc):
    o=[]
    for f in fc['features']:
        for q in shapely.get_parts(shape(f['geometry'])):
            if q.geom_type=='Polygon' and q.area>0:o.append({'type':'Feature','properties':f['properties'],'geometry':json.loads(shapely.to_geojson(orient(q)))})
    return {'type':'FeatureCollection','features':o}
for f in glob.glob('out/*.json'):
    d=json.load(open(f))
    for k in('sea','water'):
        if k in d:d[k]=fix(d[k])
    json.dump(d,open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../../map/')+f.split('/')[-1],'w'),separators=(',',':'),ensure_ascii=False)
