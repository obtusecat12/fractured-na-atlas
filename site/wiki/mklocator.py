"""US infobox maps. Same published TopoJSON as Google Maps. Run without arguments for all articles."""
import json
import subprocess
import sys
from pathlib import Path
from functools import lru_cache
from pyproj import Transformer
from shapely.geometry import box
from shapely.ops import transform, unary_union

HERE = Path(__file__).resolve().parent
TOOLS = HERE.parents[1]/'pipeline/tools'
sys.path.insert(0, str(TOOLS))
from topo_py import load, features
from v35_proj import inv

topo, arcs = load(HERE.parent/'map.topo.json')
def layer(key):
    return {x['id']:transform(inv, x['geom'].buffer(0)) for x in features(topo,arcs,key) if x['geom']}

states = layer('states')
areas = layer('factions')
countries = [transform(inv,f['geom'].buffer(0)) for f in features(topo,arcs,'countries') if f['geom']]
lake = unary_union([transform(inv,f['geom']) for f in features(topo,arcs,'lakes') if f['properties'].get('kind')=='scenario'])
# The primary article describes the full legal state. Only Sequoyah also
# distinguishes territory administered in November 2009, including Pawnee.
civil = {'frk':'FR', 'dst':'DS', 'sequoyah':'SQ'}
assert set(civil.values()) <= states.keys()

def proj(args):
    return Transformer.from_crs(4326, '+proj=aea '+args,always_xy=True).transform

frames = [
    (proj('+lat_1=29.5 +lat_2=45.5 +lat_0=37.5 +lon_0=-96'),1,132.5,75.2,box(-130,22,-60,52),None),
    (proj('+lat_1=55 +lat_2=65 +lat_0=50 +lon_0=-154'),.35,27.5,156.8,box(-180,50,-129,72),(1.25,105.6,66.25,53.6)),
    (proj('+lat_1=8 +lat_2=18 +lat_0=13 +lon_0=-157'),.9,90.75,186.24,box(-161,18,-154,23),(67.5,128,37.5,31.2))]
# Palette of the 2008-09 Commons "USA location map" (File:USA_location_map.svg, rev. 2008-07-30):
# land #FEFEE9, foreign land #E0E0E0, political borders #646464, water #C6ECFF, coast/lake lines #0978AB.
# Subject area: locator-map red #C12838 with a darker edge; claimed-but-not-held area at half strength.
# No other faction boundaries are drawn (Wikipedia locators show only recognised state lines), and the
# three old states of this timeline (Franklin, Deseret, Sequoyah) are ordinary state lines like the rest.
sea = '#c6ecff'
LAND, FOREIGN, BORDER, COAST = '#fefee9', '#e0e0e0', '#646464', '#0978ab'
RED, RED_EDGE, RED_HALF = '#c12838', '#8c1c2a', '#df9390'

def polygons(g):
    if g.is_empty: return
    if g.geom_type=='Polygon': yield g
    elif hasattr(g,'geoms'):
        for part in g.geoms: yield from polygons(part)

@lru_cache(None)
def path(g, fr):
    project,scale,x0,y0,clip,_=frames[fr]
    scale*=250/5500000
    if not g.intersects(clip): return ''
    lines=[]
    for p in polygons(g.buffer(0).intersection(clip)):
        for ring in [p.exterior,*p.interiors]:
            xy=[(x0+x*scale,y0-y*scale) for x,y in zip(*project(*ring.xy))]
            lines.append('M'+' '.join('%.3f,%.3f'%v for v in xy)+'Z')
    return ''.join(lines)

def lines(g):
    if g.is_empty: return
    if g.geom_type in ('LineString','LinearRing'): yield g
    elif hasattr(g,'geoms'):
        for part in g.geoms: yield from lines(part)

# internal state lines grey, outer coast/border of the US drawn separately (coast in water blue)
_nation = unary_union(list(states.values())).buffer(0)
_internal = unary_union([g.boundary for g in states.values()]).difference(_nation.boundary.buffer(0.02))

_foreign = unary_union(countries).buffer(0.05)
_landborder = _nation.boundary.intersection(_foreign)
_coast = _nation.boundary.difference(_foreign)

@lru_cache(None)
def lpath(which, fr):
    g = {'internal': _internal, 'landborder': _landborder, 'outline': _coast}[which]
    project,scale,x0,y0,clip,_=frames[fr]
    scale*=250/5500000
    out=[]
    for ln in lines(g.intersection(clip)):
        xy=[(x0+x*scale,y0-y*scale) for x,y in zip(*project(*ln.xy))]
        out.append('M'+' '.join('%.3f,%.3f'%v for v in xy))
    return ''.join(out)

def stroke(which,fr,color,width):
    d=lpath(which,fr)
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}"/>' if d else ''

def draw(g,fr,fill,stroke='none',width=0):
    d=path(g,fr)
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}"/>' if d else ''

def build(out,ids):
    svg=['<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="640" viewBox="0 0 250 160" fill-rule="evenodd" stroke-linejoin="round">',
         f'<rect width="250" height="160" fill="{sea}"/>']
    for g in countries: svg.append(draw(g,0,FOREIGN,BORDER,.3))
    for fr,(*_,inset) in enumerate(frames):
        if inset:
            x,y,w,h=inset
            rect=f'<rect x="{x}" y="{y}" width="{w}" height="{h}"'
            svg.append(rect+f' fill="{sea}"/>')
        for code,g in states.items():
            svg.append(draw(g,fr,RED_HALF if code=='SQ' and 'sequoyah' in ids else LAND))
        for key in ids:
            g=states[civil[key]] if key in ('frk','dst') else areas[key]
            svg.append(draw(g,fr,RED,RED_EDGE,.3))
        svg.append(stroke('internal',fr,BORDER,.3))
        svg.append(stroke('outline',fr,COAST,.25))
        svg.append(stroke('landborder',fr,BORDER,.3))
        svg.append(draw(lake,fr,sea,COAST,.25))
        if inset: svg.append(rect+f' stroke="{BORDER}" stroke-width=".5" fill="none"/>')
    svg.append('</svg>')
    subprocess.run(['node','-e',"""const sharp=require('sharp'),fs=require('fs');
      sharp(fs.readFileSync(0)).resize(500,320).png({palette:true,colours:144}).toFile(process.argv[1]);""",
                    str(out.resolve())],cwd=TOOLS,input=''.join(svg).encode(),check=True)

if __name__=='__main__':
    if len(sys.argv)>1:
        build(Path(sys.argv[1]),sys.argv[2].split(','))
    else:
        for article in sorted((HERE/'mb').glob('*_locator.png')):
            key=article.stem.removesuffix('_locator')
            ids=[k for k in areas if k==key or k.startswith(key+'_')]
            if ids or key in civil: build(article,ids)  # coulee_locator.png is drawn by mkcoulee.py
