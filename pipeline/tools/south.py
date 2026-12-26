"""From repo root: git show 7876c90:site/map.topo.json >pipeline/work/south/base.json
python pipeline/tools/south.py ; node pipeline/tools/south.mjs
Use z8 AWS Terrarium (v35_dem) to resolve ridges, valley bottlenecks and coastal plain.
"""
from pathlib import Path
import json,numpy as np
from scipy import ndimage as ndi
from shapely.geometry import Point,LineString,shape,Polygon,mapping
from shapely.ops import unary_union
from shapely.geometry import box
import rasterio.features as rf
from affine import Affine
from topo_py import load,features
import v34_edit_lib as L, v35_dem as dem
dem.Z=8
root=Path('pipeline/work/south')
t,arcs=load(root/'base.json')
F={f['id']:L.clean(f['geom']) for f in features(t,arcs,'factions')}
C=features(t,arcs,'counties')
land=unary_union([L.clean(f['geom']) for f in features(t,arcs,'nation')])
meta=json.load(open('site/factions_meta.json'))
M={f['id']:f for f in meta['factions']}
old=F.copy()
def grid(b):
 global tr,H,sz,res
 res=.28
 x,y,x1,y1=b
 tr=Affine(res,0,x,0,res,y)
 X,Y,z=dem.grid(x,y,x1,y1,res)
 H=ndi.gaussian_filter(z,2.2)
 sz=z.shape
def stamp(g):
 return rf.rasterize([(g,1)],out_shape=sz,transform=tr).astype(bool)
def field(*routes):
 # Each station is (longitude, latitude, radius in km). Interpolate control
 # distance on the map grid, not in angular coordinates.
 out=np.full(sz,-1000.,dtype='float32')
 for route in routes:
  for a,b in zip(route,route[1:]):
   x,y0=~tr*L.fwd(*a[:2]);u,v=~tr*L.fwd(*b[:2]);d=np.hypot(u-x,v-y0)
   for s in np.linspace(0,1,int(d/2)+2):
    i,j=x+s*(u-x),y0+s*(v-y0); r=(a[2]+s*(b[2]-a[2]))/2.342/res
    l=max(0,int(i-r-45));h=min(sz[1],int(i+r+46));m=max(0,int(j-r-45));n=min(sz[0],int(j+r+46))
    if h<=l or n<=m:continue
    yy,xx=np.ogrid[m:n,l:h]
    part=out[m:n,l:h];np.maximum(part,r-np.hypot(xx+.5-i,yy+.5-j),out=part)
 return out*res*2.342
def vector(f):
 m=ndi.binary_fill_holes(ndi.binary_closing(ndi.binary_opening(f>0,iterations=2),iterations=3))
 return unary_union([shape(g).simplify(.39) for g,v in rf.shapes(m.astype('uint8'),transform=tr) if v and shape(g).area>4])
def claim(k,g,keep=8,replace=False):
 other=unary_union([p for j,p in F.items() if j!=k and g.intersects(p)])
 g=g.intersection(land).difference(other)
 if not replace:g=g.union(F[k])
 pieces=[p for p in L.polys(L.clean(g)) if p.area>keep or (not replace and p.intersection(old[k]).area>.1)]
 F[k]=L.clean(unary_union(pieces))
 print(k,round(old[k].area),round(F[k].area),[round(p.area) for p in pieces if p.area>15],flush=True)
 assert F[k].covers(Point(L.fwd(*M[k]['capital_ll'])))
def desc(k,zh,en):
 M[k].update(terrain_zh=zh,terrain_en=en)
# Tidewater: keep the James estuary, Chesapeake inlets and barrier islands cut
# by the original nation coastline. The inland gap west of Albemarle remains.
grid((3250,1960,3460,2275))
tide=field([(-77.31,38.64,23),(-77.45,38.32,27),(-77.46,37.54,28),(-76.71,37.27,31),(-76.29,36.85,39),(-76.22,36.30,27),(-76.61,36.06,22),(-76.99,35.87,19),(-77.05,35.55,24),(-77.04,35.11,24),(-76.73,34.73,16)],
 [(-77.46,37.54,29),(-76.98,38.09,30),(-76.35,37.77,23),(-76.34,37.33,18)],
 [(-76.29,36.85,26),(-75.94,36.35,14),(-75.62,35.89,10),(-75.54,35.24,7)],
 [(-77.04,35.11,20),(-77.42,34.75,15),(-77.94,34.23,24),(-78.01,33.91,9)])
claim('gilead',vector(tide+np.clip((22-H)*.38,-15,8)),2)
# The station buffers used to cut right across the Outer Banks and leave
# isolated pockets on the sound. Close only the disconnected coastal pieces,
# using the original mainland, inlet and barrier-island vertices.
coast=box(3350,2060,3460,2270)
held=F['gilead']
pockets=[p for p in L.polys(land.difference(held).intersection(coast))
         if not p.intersects(coast.boundary) and p.area>0.02]
F['gilead']=L.clean(unary_union([held,*pockets]))
print('Outer Banks and sound', [round(p.area,1) for p in pockets])
desc('gilead','东北走廊经华盛顿、弗雷德里克斯堡南下里士满，沿詹姆斯河口控制汉普顿锚地。海岸驻军延伸至阿尔伯马尔湾、新伯尔尼与威尔明顿，内陆仍有大片静默区。','The Northeast Corridor continues through Washington and Fredericksburg to Richmond and down the James to Hampton Roads. Coastal posts reach Albemarle Sound, New Bern and Wilmington, leaving the interior out of contact.')
# Keep the base Appalachian and Franklin boundaries byte-for-byte in the input.
M['frk']['color']='#527FB8';M['agg']['color']='#608FC2'
grid((3045,2000,3310,2290))
# Coal country of the upper Kanawha and Guyandotte. No isolated finger
# along the old VA boundary. Preserve Charleston and Beckley.
coal=field([(-82.42,38.42,18),(-81.63,38.35,39),(-81.18,37.77,38),(-81.22,37.30,16)],
 [(-82.27,37.67,21),(-81.96,37.85,34),(-81.16,38.05,37),(-80.86,38.28,21)],
 [(-81.63,38.35,26),(-81.35,38.65,22),(-81.04,38.88,12)])
wv=unary_union([a['geom'].buffer(0) for a in C if a['id'].startswith('54') and a['geom']])
claim('wvbc',vector(coal+np.clip((H-420)*.039,-9,10)).intersection(wv),15,True)
desc('wvbc','以贝克利为中心，沿新河与卡诺瓦河谷连接查尔斯顿和亨廷顿，南抵布卢菲尔德附近的煤田。','Centered on Beckley, the New and Kanawha valleys connect the coalfields to Charleston and Huntington, with a southern outpost near Bluefield.')
# River crossings, fall line and the I-75 chain of mill towns.
grid((2970,2230,3220,2455))
low=ndi.gaussian_filter(H,16)-H
river=field([(-87.02,32.41,19),(-86.77,32.35,12),(-86.54,32.39,15),(-86.30,32.38,27),(-86.19,32.54,16),(-86.03,32.55,8)],
 [(-86.7,32.04,7),(-86.30,32.38,22),(-86.46,32.47,18),(-86.45,32.63,10)])
claim('csa',vector(river+np.clip(low*.37,-6,6)+np.clip((85-H)*.10,-6,4)),10,True)
desc('csa','控制蒙哥马利、普拉特维尔和韦图姆卡的河渡，沿亚拉巴马河冲积平原向西伸至塞尔玛。','Holds the crossings at Montgomery, Prattville and Wetumpka, reaching Selma along the Alabama River floodplain.')
mill=field([(-84.30,33.78,15),(-84.15,33.61,13),(-84.15,33.45,11),(-83.96,33.10,9),(-83.64,32.84,17)],
 [(-84.27,33.76,11),(-84.02,33.67,9),(-83.86,33.60,6)],
 [(-84.15,33.45,9),(-84.27,33.25,11),(-83.96,33.10,6)])
claim('srl',vector(mill+np.clip(low*.26,-4,4)),8)
desc('srl','以迪凯特为中心，沿皮德蒙特的纺织城镇东抵科文顿，南经麦克多诺、格里芬和福赛斯至梅肯。','Based in Decatur, the Piedmont mill belt reaches Covington to the east and Macon via McDonough, Griffin and Forsyth to the south.')
changed=[k for k in F if F[k] is not old[k]]
def dump(path,value):
 Path(path).write_text(json.dumps(value,ensure_ascii=False,indent=1))
dump('site/factions_meta.json',meta)
out=L.fc([{'id':k,'geom':F[k],'properties':{'id':k}} for k in F])
dump(root/'revised.json',{f['id']:f['geometry'] for f in out['features'] if f['id'] in changed})
Path('pipeline/build/_pf.json').write_text(json.dumps(out))
cf=json.load(open('site/county_factions_final.json'))
for a in C:
 if a['geom'] is None: continue
 g=a['geom'].buffer(0)
 if not g.area or not any(F[k].intersects(g) or old[k].intersects(g) for k in changed):continue
 share,k=max((p.intersection(g).area/g.area,k) for k,p in F.items() if p.intersects(g)) if any(p.intersects(g) for p in F.values()) else (0,'none')
 if share>.5 or cf.get(a['id']) in changed:cf[a['id']]=k if share>.5 else 'none'
Path('site/county_factions_final.json').write_text(json.dumps(cf))
