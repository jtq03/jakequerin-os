import duckdb,sys,os,time
import duckdb_extension_httpfs
P={'lake-como':(9.24,45.99),'chamonix':(6.87,45.93),'bergen':(5.32,60.39),'banff':(-116.0,51.35),'copenhagen-christmas':(12.58,55.68),'stockholm':(18.07,59.325),'costa-rica':(-84.1,9.95),'porsche-tour':(-79.38,43.66)}
R='s3://overturemaps-us-west-2/release/2026-12-16.0/'
k=sys.argv[1];x,y=P[k]
c=duckdb.connect()
import glob,importlib
for m in('httpfs','spatial'):
    f=glob.glob(importlib.import_module('duckdb_extension_'+m).__path__[0]+'/**/*.duckdb_extension',recursive=True)[0]
    c.sql(f"load '{f}'")
c.sql("set s3_region='us-west-2';set enable_progress_bar=false;set threads=6;set memory_limit='3GB';set preserve_insertion_order=false")
ca=os.environ.get('SSL_CERT_FILE') or '/root/.ccr/ca-bundle.crt'
for s in (f"set ca_cert_file='{ca}'",f"set http_proxy='{os.environ['HTTPS_PROXY'].replace('http://','')}'"):
    try:c.sql(s)
    except Exception as e:print(s,e)
def box(w,h):return f"bbox.xmin<{x+w} and bbox.xmax>{x-w} and bbox.ymin<{y+h} and bbox.ymax>{y-h}"
Q={'water':(f"select subtype,class,ST_AsWKB(geometry) g from read_parquet('{R}theme=base/type=water/*.parquet') where {box(1.0,.6)} and ST_GeometryType(geometry) in ('POLYGON','MULTIPOLYGON')"),
'roads':(f"select class as subtype,'' as class,ST_AsWKB(geometry) g from read_parquet('{R}theme=transportation/type=segment/*.parquet') where {box(.9,.5)} and subtype='road' and ((class in ('motorway','trunk','primary') and {box(.9,.5)}) or (class in ('secondary','tertiary') and {box(.3,.18)}) or (class in ('residential','living_street','unclassified','pedestrian') and {box(.075,.042)}))"),
'towns':(f"select names.primary as subtype,class,ST_AsWKB(geometry) g, population from read_parquet('{R}theme=divisions/type=division/*.parquet') where subtype in ('locality') and {box(1.0,.6)}")}
for n,q in Q.items():
    if os.path.exists(f'geo/{k}-{n}.parquet'):continue
    t=time.time()
    c.sql(f"copy ({q}) to 'geo/{k}-{n}.parquet'")
    print(k,n,c.sql(f"select count(*) from 'geo/{k}-{n}.parquet'").fetchall(),round(time.time()-t),flush=True)
