"""Apply the 2009 Red River and Salton scenarios to the post-Smokeglass base.
Usage: python pipeline/tools/two_lakes.py BASE_TOPO gz_2010_us_050_00_500k.zip
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import shapefile
from rasterio.features import shapes
from scipy.ndimage import label, gaussian_filter
from shapely import set_precision
from shapely.geometry import Polygon, shape, Point, LineString
from shapely.ops import transform, substring, unary_union
from topo_py import load, features
import v35_dem as d
import v35_proj as pj

base, counties = sys.argv[1:]
assert hashlib.sha256(Path(counties).read_bytes()).hexdigest() == 'ae991faa0152d7df94cf65e07d8b561ebc0059bb4acf133a64d53fca0df71e4c'
t, arcs = load(base)
obj = t['objects']
sx,sy = t['transform']['scale']
tx,ty = t['transform']['translate']
site = Path(__file__).resolve().parents[2]/'site'
assert d.Z == 9

def encode(coords):
    last=(0,0)
    result=[]
    for x,y in coords:
        pt=round((x-tx)/sx),round((y-ty)/sy)
        if not result or pt!=last:
            result.append([pt[0]-last[0],pt[1]-last[1]])
        last=pt
    assert len(result)>1
    return result

def terrain(a,b,c,e):
    z=np.block([[d._tile(x,y) for x in range(a,c+1)] for y in range(b,e+1)])
    def ll(x,y):
        return (np.asarray(x)+a*256)*360/131072-180,np.degrees(np.arctan(np.sinh(np.pi*(1-(np.asarray(y)+b*256)/65536))))
    def project(x,y):
        return pj.fwd(*ll(x,y))
    lon,lat=ll(np.arange(z.shape[1])[None,:]+.5,np.arange(z.shape[0])[:,None]+.5)
    return z,lon,lat,project

def add_ring(r):
    t['arcs'].append(encode(r.coords))
    return [len(t['arcs'])-1]

def fill_basin(key,name,zh,h,box,x,y):
    z,lon,lat,f=terrain(*box)
    if key=='agassiz':
        # Counterfactual northern sill. Uplift is a scenario parameter, not a DEM measurement.
        z=z+np.clip((lat-48.65)/1.35,0,1)**2*80
    ids=label(z<=h)[0]
    seed=ids[np.argmin(abs(lat-y)),np.argmin(abs(lon-x))]
    assert seed
    wet=ids==seed
    assert not wet[[0,-1],:].any() and not wet[:,[0,-1]].any()
    area=float((wet*(2*np.pi*6371/131072*np.cos(np.radians(lat)))**2).sum())
    # Generalize narrow drainage ditches and individual pixels at atlas scale.
    mask=gaussian_filter(wet.astype('f'),2.2)>.5
    raw=max((shape(a) for a,_ in shapes(mask.astype('uint8'),mask=mask)),key=lambda p:p.area)
    g=transform(f,raw).buffer(0)
    g=Polygon(g.exterior,[r for r in g.interiors if Polygon(r).area>.18]).simplify(.113)
    g=transform(lambda x,y: ((np.asarray(x)-tx)/sx,(np.asarray(y)-ty)/sy),g)
    g=transform(lambda x,y: (tx+np.asarray(x)*sx,ty+np.asarray(y)*sy),set_precision(g,1))
    assert g.is_valid and abs(g.area*(6371/pj.k)**2/area-1)<.025
    print(key,round(area),round(g.area*(6371/pj.k)**2),g.bounds,len(g.exterior.coords),len(g.interiors),g.representative_point())
    obj['lakes']['geometries'].append(dict(type='MultiPolygon',properties=dict(n=name,zh=zh,kind='scenario',key=key),
        arcs=[[add_ring(g.exterior)]+[add_ring(r) for r in g.interiors]]))
    return g

records=obj['lakes']['geometries']
assert len(records)==166
records.remove(next(r for r in records if r['properties'].get('n')=='Salton Sea'))
ag=fill_basin('agassiz','Lake Agassiz','阿加西兹湖',280,(114,172,120,182),-97.15,48)
ca=fill_basin('cahuilla','Lake Cahuilla','卡惠拉湖',9,(89,204,93,208),-115.8,33.3)
for name,x,y in [('Fargo',-96.79,46.88),('Winnipeg',-97.14,49.9),('Grand Forks',-97.03,47.92),('El Centro',-115.56,32.79),('Mexicali',-115.47,32.62),('Indio',-116.215,33.72)]:
    print(name,any(g.contains(Point(pj.fwd(x,y))) for g in (ag,ca)))

# Use the contiguous west coast of the five counties; leave original county junctions fixed.
land=[]
for r in shapefile.Reader(counties, encoding='latin1').iterShapeRecords():
    if r.record['STATE']+r.record['COUNTY'] in ('06045','06023','06015','41015','41011','06097','41019'):
        land.append(transform(pj.fwd,shape(r.shape.__geo_interface__)).buffer(0))
main=unary_union(land)
coast=LineString(main.exterior.coords)
for k in range(1186,1193):
    old=LineString(arcs[k])
    a,b=[coast.project(Point(p)) for p in (arcs[k][0],arcs[k][-1])]
    section=substring(coast,a,b)
    assert section.length<old.length*3,(k,section.length,old.length)
    path=[arcs[k][0],*section.simplify(.077).coords[1:-1],arcs[k][-1]]
    t['arcs'][k]=encode(path)
t['arcs'][11118]=t['arcs'][1188] # Cape Mendocino also has a separate civil arc

# Locally seek ridge crests in a corridor around each long control-line segment.
# Penalize lateral jumps. Retain county agreement, shore, junctions and short segments.
def ridgeline(a,b):
    a,b=np.array(a),np.array(b)
    length=np.linalg.norm(b-a)
    if length<2.2:
        return [tuple(b)]
    n=int(length/.32)
    unit=(b-a)/length
    u=np.linspace(0,1,n+1)
    offsets=np.sin(u*np.pi)[:,None]*np.linspace(-1,1,21)[None,:]*min(2.8,length*.23)
    xy=a+u[:,None,None]*(b-a)+offsets[:,:,None]*np.array([-unit[1],unit[0]])
    heights=d.elevation(*pj.inv(xy[:,:,0],xy[:,:,1]))
    score=heights-9*offsets**2
    steps=[]
    for i in range(1,n+1):
        options=score[i-1][None,:]-250*(offsets[i,:,None]-offsets[i-1,None,:])**2
        score[i]+=options.max(axis=1)
        steps.append(options.argmax(axis=1))
    j=10
    path=[]
    for i in range(n,0,-1):
        path.append(xy[i,j])
        j=steps[i-1][j]
    return list(LineString([a,*path[::-1]]).simplify(.078).coords)[1:]

for k in (628,1194,1198,12446,12447):
    old=arcs[k]
    # Remove the old Harney wedge. Follow the high ground above the
    # Alvord basin into the Steens and back across the Warner uplands.
    if k==12446:
        controls=[(-118.48,43.18),(-118.47,42.97),(-118.55,42.76),
                  (-118.62,42.63),(-118.75,42.60),(-118.87,42.67),
                  (-119.09,42.69),(-119.29,42.64),(-119.55,42.76),
                  (-119.66,42.95)]
        old=old[:9]+[pj.fwd(*pt) for pt in controls]+old[22:]
    path=[old[0]]
    for i,(a,b) in enumerate(zip(old,old[1:])):
        if (k==12446 and i>=len(old)-6) or (k==12447 and i<3) or (k==628 and i>=27):
            path.append(b)
        else:
            path.extend(ridgeline(a,b))
    print(k,len(old),len(path))
    t['arcs'][k]=encode(path)
# The old Lincoln boundary alternated short shared segments with tiny
# mismatched connector arcs. Replace both complete runs by one shared ridge.
north=[arcs[1129][0]]+[pj.fwd(*pt) for pt in [
    (-121.50,43.99),(-121.27,44.02),(-121.13,43.93),(-120.95,43.84),
    (-120.77,43.87),(-120.62,44.04),(-120.50,44.09),(-120.26,44.09),
    (-120.07,44.04),(-119.95,44.07),(-119.65,44.04),(-119.54,44.08),
    (-119.34,44.26),(-119.17,44.24),(-118.94,44.15)
]]+[arcs[1179][-1]]
line=[north[0]]
for a,b in zip(north,north[1:]):
    line.extend(ridgeline(a,b))
assert LineString(line).is_simple
t['arcs'][1129]=encode(line)
def replace_run(a,start,end):
    if a and isinstance(a[0],int):
        if start in a:
            lo,hi=a.index(start),a.index(end)
            assert hi-lo==50
            a[lo:hi+1]=[1129 if start>0 else ~1129]
            return 1
        return 0
    return sum(replace_run(sub,start,end) for sub in a)
for name,start,end in [('jefferson',1129,1179),('lincoln',~1179,~1129)]:
    area=next(g for g in obj['factions']['geometries'] if g['id']==name)
    assert replace_run(area['arcs'],start,end)==1

out=site/'map.topo.json'
out.write_text(json.dumps(t,separators=(',',':'),ensure_ascii=False))
