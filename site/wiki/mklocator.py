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
sea = '#c6ecff'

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

def draw(g,fr,fill,stroke='none',width=0):
    d=path(g,fr)
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}"/>' if d else ''

def build(out,ids):
    svg=['<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="640" viewBox="0 0 250 160" fill-rule="evenodd" stroke-linejoin="round">',
         f'<rect width="250" height="160" fill="{sea}"/>']
    for g in countries: svg.append(draw(g,0,'#e6e6e6','#aaa',.4))
    for fr,(*_,inset) in enumerate(frames):
        if inset:
            x,y,w,h=inset
            rect=f'<rect x="{x}" y="{y}" width="{w}" height="{h}"'
            svg.append(rect+f' fill="{sea}"/>')
        for code,g in states.items():
            svg.append(draw(g,fr,'#efb7a7' if code=='SQ' and 'sequoyah' in ids else '#fefee9'))
        for key in ids:
            g=states[civil[key]] if key in ('frk','dst') else areas[key]
            svg.append(draw(g,fr,'#c00000'))
        for code,g in states.items():
            if code not in civil.values(): svg.append(draw(g,fr,'none','#717171',.44))
        for code in civil.values(): svg.append(draw(states[code],fr,'none','#403c38',.74))
        svg.append(draw(lake,fr,sea,'#6496ac',.27))
        if inset: svg.append(rect+' stroke="#888" stroke-width=".7" fill="none"/>')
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
            build(article,[k for k in areas if k==key or k.startswith(key+'_')])
