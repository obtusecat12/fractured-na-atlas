"""Rebuild the atlas from pre-lake site/map.topo.json and ne_10m_lakes.zip.
Usage: python pipeline/tools/compile_shores.py BASE_TOPO NE_ZIP
Edits two western arcs and water. Synchronizes civil county codes with states.
"""
import hashlib
import json
import sys
from pathlib import Path
import shapefile
import numpy as np
from shapely.geometry import shape, LineString, Polygon, Point
from shapely.ops import transform
from shapely import set_precision
from topo_py import load, features, geom
import v35_proj as pj

site = Path(__file__).resolve().parents[2] / 'site'
source, data = sys.argv[1:]
assert hashlib.sha256(Path(data).read_bytes()).hexdigest() == '0803a06f9c3cb4671d89b68c48b142aad9366ba40f665245e12a913fbc61722a'
t, arcs = load(source)
objects = t['objects']
sx, sy = t['transform']['scale']
tx, ty = t['transform']['translate']
lake = shape(json.loads((site/'smokeglass.js').read_text().split(' = ')[1].split(';')[0]))

def encode(points):
    a = b = 0
    result = []
    for x, y in points:
        u, v = round((x-tx)/sx), round((y-ty)/sy)
        if not result or (u,v) != (a,b):
            result.append([u-a, v-b])
        a, b = u, v
    assert len(result) >= 2
    return result

def indices(seq):
    if isinstance(seq, list):
        for item in seq:
            yield from indices(item)
    else:
        yield seq if seq >= 0 else ~seq

def part(layer, key):
    g = next(g for g in objects[layer]['geometries'] if g.get('id') == key)
    return set(indices(g['arcs']))

# Lassen/Washoe share this entire arc with CA/NV. The middle reach follows
# the actual west bank, including the peninsula separating the two arms.
arc, = part('counties','06035') & part('counties','32031') & part('states','06') & part('states','32')
base = arcs[arc]
assert len(base) == 6 and 1856 < base[0][0] < 1857
rim = list(lake.exterior.coords)
def closest(x,y):
    return min(range(len(rim)), key=lambda i:Point(rim[i]).distance(Point(x,y)))
i,j = closest(1872,1928),closest(1872,1961)
assert i < j and max(x for x,y in rim[i:j+1]) < 1877
bank = rim[i:j+1][::-1]
# Allocate the bank once for all six polygons (including water). Defer
# remapping until county assignment has finished with the original arcs.
def append_arc(points):
    t['arcs'].append(encode(points))
    return len(t['arcs']) - 1

coast = append_arc(bank)
legal_south = base[:2] + [(1861.1,1965.3),(1865.7,1964.4),(1868.6,1962.3),bank[0]]
legal_north = [bank[-1],(1870.4,1924.3)] + base[3:]
replacements = {arc: [append_arc(legal_south), coast, append_arc(legal_north)]}

# Leave the outer ridge and Red Bluff Accord line intact. Follow the
# shore north to south, in the opposite direction to the civil arc.
jid, = [n for n in part('factions','jefferson') if LineString(arcs[n]).intersects(LineString([(1856,1935),(1874,1935)]))]
prior = arcs[jid]
assert len(prior)==124 and 1918 < prior[99][1] < 1919
north = prior[:100] + [(1870.6,1921.8),(1869.7,1925.4),(1870.8,1926.1),bank[-1]]
south = [bank[0],(1868.6,1962.3),(1865.7,1964.4)] + prior[116:]
replacements[jid] = [append_arc(north), ~coast, append_arc(south)]

def splice(row):
    if not row or isinstance(row[0],list):
        return [splice(r) for r in row]
    result = []
    for idx in row:
        key = idx if idx >= 0 else ~idx
        seq = replacements.get(key, [key])
        result.extend(seq if idx >= 0 else [~n for n in reversed(seq)])
    return result

# Assign the pre-crisis civil overlay independently of county control.
state_shapes = {f['id']:f['geom'].buffer(0) for f in features(t,arcs,'states') if f['id'] in ('DS','SQ','FR')}
for code,parent,count in [('FR','47',11),('DS','49',5),('SQ','40',41)]:
    assigned = []
    for g in objects['counties']['geometries']:
        if not str(g.get('id','')).startswith(parent) or not g.get('arcs'): continue
        if state_shapes[code].covers(geom(arcs,g).representative_point()):
            assigned.append(g['id'])
            g['properties']['s'] = code
    assert len(assigned)==count,(code,assigned)
    print(code,len(assigned))
# Match existing footprints near the contiguous US. Never add dry basins.
catalog = []
for row in shapefile.Reader(data).iterShapeRecords():
    x,y,_,_ = row.shape.bbox
    if -127 < x < -65 and 24 < y < 50:
        g = transform(pj.fwd,shape(row.shape.__geo_interface__)).buffer(0)
        catalog.append((g,row.record['name'],row.record['featurecla']))

def add(ring):
    a = len(t['arcs'])
    t['arcs'].append(encode(ring.coords))
    return [a]

def water(g, props):
    # Snap in integer tile coordinates before encoding, so narrow coves
    # cannot become crossed rings or isolated zero-width slivers.
    g = transform(lambda x,y: ((np.asarray(x)-tx)/sx,(np.asarray(y)-ty)/sy),g)
    g = set_precision(g,1)
    g = transform(lambda x,y: (tx+np.asarray(x)*sx,ty+np.asarray(y)*sy),g)
    polys = [g] if g.geom_type == 'Polygon' else list(g.geoms)
    assert polys
    rings = [[add(p.exterior)]+[add(r) for r in p.interiors] for p in polys]
    return dict(type='MultiPolygon', arcs=rings, properties=props)

out, seen = [], []
changed = 0
for original, obj in zip(features(t,arcs,'lakes'),objects['lakes']['geometries']):
    g=original['geom']
    if not g or g.is_empty:
        continue
    name=original['properties'].get('n')
    if any(g.equals(prev) for prev in seen):
        print('duplicate',name)
        continue
    seen.append(g)
    if name=='Pyramid Lake':
        out.append(water(lake,dict(n='Lake Smokeglass',zh='烟镜湖',kind='scenario')))
        continue
    lon,lat=pj.inv(g.centroid.x,g.centroid.y)
    if -125<lon<-68 and 25<lat<49.1:
        matches=[(g.intersection(h).area/g.union(h).area,h,n,c) for h,n,c in catalog if h.intersects(g)]
        score,h,n,c=max(matches,key=lambda x:x[0],default=(0,None,None,None))
        if score>.45 or (score>.24 and name and name==n):
            result=h.simplify(.095,preserve_topology=True)
            out.append(water(result,dict(n=n or name,kind=c)))
            changed+=1
            continue
    out.append(obj)
objects['lakes']['geometries']=out
# The repaired water ring may have a different starting vertex. Match
# the snapped shore and keep the remaining shoreline and islands intact.
smoke, = [g for g in out if g['properties'].get('kind') == 'scenario']
water_arc, = smoke['arcs'][0][0]
def absolute(idx):
    return np.cumsum(t['arcs'][idx], axis=0).tolist()
shore = absolute(coast)[::-1]
ring = absolute(water_arc)[:-1]
start = ring.index(shore[0])
ring = ring[start:] + ring[:start+1]
assert ring[:len(shore)] == shore
t['arcs'][water_arc] = encode([(tx+sx*x,ty+sy*y) for x,y in ring[len(shore)-1:]])
smoke['arcs'][0][0] = [~coast, water_arc]
for layer in objects.values():
    for obj in layer['geometries']:
        if 'arcs' in obj: obj['arcs'] = splice(obj['arcs'])
for layer,key in [('factions','jefferson'),('states','06'),('states','32'),('counties','06035'),('counties','32031')]:
    assert coast in part(layer,key)

# Strip unused low-resolution arcs while preserving winding and shared IDs.
used=sorted({a for layer in objects.values() for obj in layer['geometries'] for a in indices(obj.get('arcs',[]))})
remap={old:new for new,old in enumerate(used)}
def compact(v):
    if isinstance(v,list): return [compact(x) for x in v]
    return remap[v] if v>=0 else ~remap[~v]
for layer in objects.values():
    for obj in layer['geometries']:
        if 'arcs' in obj: obj['arcs']=compact(obj['arcs'])
t['arcs']=[t['arcs'][a] for a in used]
(site/'map.topo.json').write_text(json.dumps(t,separators=(',',':'),ensure_ascii=False))
print('upgraded',changed,'total',len(out))
