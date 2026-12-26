"""Regional rebake, run from pipeline/tools against the original 7876c90 night files."""
from pathlib import Path
import rasterio.features as rf
from affine import Affine
from topo_py import load, features
from shapely.geometry import mapping
from shapely.ops import unary_union
import v34_edit_lib as L
# Reuse v35 GIBS sampling and its amber response, without launching its CLI.
exec(Path('v35_lights.py').read_text().split('# ---------- calibration on')[0])
t,arcs=load('../work/south/base.json')
before={a['id']:mapping(L.clean(a['geom'])) for a in features(t,arcs,'factions')}
after={a['id']:a['geometry'] for a in pf}
x,y,x1,y1=4455,2940,5205,3645
tr=Affine(1/SC,0,x/SC,0,1/SC,y/SC)
def layer(g):
 return rf.rasterize([(g,1)],out_shape=(y1-y,x1-x),transform=tr).astype(bool)
gray=gray_patch(x,y,x1,y1)
R=radiance(gray,1.,1.25,.06)
for fid in ['srl','csa','wvbc']:
 a,b=layer(before[fid]),layer(after[fid])
 block=static[y:y1,x:x1]
 m=gaussian_filter((a|b).astype(float),.8)
 block[:]=block*(1-m[:,:,None])+tone(R*b*.38)*m[:,:,None]
Image.fromarray(static.astype('uint8')).save(SITE+'night/static.jpg',quality=94,optimize=True)
info=json.load(open(SITE+'night_layers.json'))
for fid in ['gilead']:
 a,b=layer(before[fid]),layer(after[fid])
 old=info['layers'][fid]
 im=Image.open(SITE+old['file'])
 COLD=[(0,(0,0,0)),(.1,(30,40,64)),(.4,(140,165,205)),(.7,(205,222,255)),(1,(255,255,255))]
 LUT=np.stack([np.interp(v,[p[0] for p in COLD],[p[1][ch] for p in COLD]) for ch in range(3)],1).astype(np.uint8)
 power=R*b*.06; yy,xx=np.ogrid[y:y1,x:x1]
 power[(yy%19==0)&(xx%19==0)&b]=1.4
 rgb=tone(power)
 # Retain the original grid, Washington and all other unchanged lights.
 yy,xx=np.where(b & ~a)
 l=min(x+xx.min()-12,old['x']);u=min(y+yy.min()-12,old['y'])
 r=max(x+xx.max()+13,old['x']+old['w']);d=max(y+yy.max()+13,old['y']+old['h'])
 new=Image.new('RGB',(r-l,d-u))
 new.paste(im,(old['x']-l,old['y']-u))
 mask=gaussian_filter((b&~a).astype(float),.8)
 new.paste(Image.fromarray(rgb),(x-l,y-u),Image.fromarray((mask*255).astype('uint8')))
 new.save(SITE+old['file'],quality=94,optimize=True)
 old.update(x=int(l),y=int(u),w=int(r-l),h=int(d-u))
for path in ['night_layers.json','night/layers.json']:Path(SITE+path).write_text(json.dumps(info))
