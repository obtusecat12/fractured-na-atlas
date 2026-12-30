"""Shape fixed atlas lettering. Requires fontTools and uharfbuzz.
Run python pipeline/tools/inscriptions.py --extend ../google-fonts/ofl
to retain the existing eight outlines and rebuild the open-font additions.
Passing only a Script-Set root refreshes the original eight instead.
"""
import json,sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.basePen import BasePen
import uharfbuzz as hb
# Name, file, width in CSS pixels, bow, slant, tracking/em, geographic guide.
spec=[
 ('Alleghanies','UT Nikahan*otf',149,9,.01,0,[[-80.53,38.76],[-79.15,39.63],[-78.18,40.78]]),
 ('Stony Mountains','North Avellion*',165,-9,.02,0,[[-109.58,43.2],[-107.65,41.01],[-106.38,38.52]]),
 ('Old Southwest','Ocean Delight*ttf',155,7,.01,0,[[-91.22,32.80],[-89.07,33.67],[-87.30,33.82]]),
 ('Great American Desert','QuietStoryRegular*',197,6,.16,.065,[[-102.99,42.05],[-100.95,42.90],[-98.14,43.0]]),
 ('Pays des Illinois','QuietStoryScript*',154,6,.02,0,[[-91.07,38.12],[-89.78,39.80],[-88.96,40.75]]),
 ('Ohio Country','The Billion Monoline.otf',145,-5,.04,0,[[-85.3,39.78],[-83.39,40.75],[-81.30,40.81]]),
 ('La Louisiane','The Billion.otf',149,-8,.07,0,[[-92.66,31.22],[-92.29,32.68],[-90.24,35.19]]),
 ('La Florida','CSBonjour*',137,5,.12,0,[[-84.06,31.37],[-82.62,31.58],[-81.51,31.51]])]

# Geographic guides use west-to-east reading order, not political centroids.
# Width and curvature are in screen pixels. The revision of the OFL faces
# and the modern / legendary distinction are recorded in docs/SOUTH.md.
extra=[
 ('Quivira','PinyonScript-Regular.ttf',123,4,0,0,[[-99.8,37.83],[-98.45,38.28],[-97.57,38.43]]),
 ('Cíbola','ViaodaLibre-Regular.ttf',105,-3,.015,.009,[[-109.55,35.18],[-108.83,35.08],[-107.78,34.68]]),
 ('Pays d’en Haut','MonsieurLaDoulaise-Regular.ttf',150,5,0,0,[[-86.15,42.58],[-84.79,44.09],[-83.94,45.34]]),
 ('Ouisconsin','Ruthie-Regular.ttf',129,7,.015,0,[[-91.10,43.18],[-89.95,44.18],[-89.54,45.07]]),
 ('Llano Estacado','HerrVonMuellerhoff-Regular.ttf',158,-6,0,0,[[-103.43,34.82],[-101.98,33.9],[-101.3,32.32]]),
 ('The Great Basin','IMFeENsc28P.ttf',154,7,.08,.068,[[-117.25,38.12],[-115.96,39.27],[-114.28,40.78]]),
 ('Yazoo Country','Tangerine-Bold.ttf',138,4,.02,0,[[-90.89,32.55],[-90.41,33.88],[-90.14,34.9]])]

def make(row,root):
 name,pattern,width,bow,slant,track,guide=row
 glyphs=[];x=0;bounds=BoundsPen(None)
 # Mix a generous roundhand capital with condensed, high-contrast Roman caps.
 runs=[(name,pattern,1,1)]
 if name=='Cíbola':
  runs=[('C','GreatVibes-Regular.ttf',1.26,1.22),('ÍBOLA',pattern,.74,1)]
 for word,face_pattern,sx,sy in runs:
  if word=='ÍBOLA':x+=.185
  path=next(root.glob('*/'+face_pattern))
  f=TTFont(path);face=hb.Face(path.read_bytes());font=hb.Font(face);em=face.upem
  gs=f.getGlyphSet();bounds.glyphSet=gs;buf=hb.Buffer()
  if name=='Old Southwest':word=word.translate(str.maketrans('Olt','\uf02a\uf030\uf032'))
  if name=='Ohio Country':word=word.replace('n','\ue08f')
  buf.add_str(word);buf.guess_segment_properties()
  hb.shape(font,buf,{'kern':True,'liga':True,'calt':True,'ss01':name!='Cíbola','swsh':True})
  for i,p in zip(buf.glyph_infos,buf.glyph_positions):
   assert i.codepoint or word[i.cluster]==' ',name
   if word[i.cluster]==' ' and not i.codepoint:x+=.26;continue
   g=gs[f.getGlyphName(i.codepoint)]
   mat=(sx/em,0,slant/em,sy/em,x+sx*p.x_offset/em,sy*p.y_offset/em)
   g.draw(TransformPen(bounds,mat));glyphs.append((g,mat,gs))
   x+=p.x_advance*sx/em+track
 x0,y0,x1,y1=bounds.bounds;s=width/(x1-x0)
 # Bend the entire ink outline continuously so cursive joins stay welded.
 stretch=1.12 if name=="Cíbola" else 1.0
 out=SVGPathPen(gs,ntos=lambda n:str(round(n*10)))
 class Bend(BasePen):
  def at(self,p):
   u=(p[0]-(x0+x1)*.5)*s;v=((y0+y1)*.5-p[1])*s*stretch
   return u,v+bow*((u*2/width)**2-.45)
  def _moveTo(self,p):out.moveTo(self.at(p))
  def _lineTo(self,p):out.lineTo(self.at(p))
  def _qCurveToOne(self,*ps):out.qCurveTo(*map(self.at,ps))
  def _curveToOne(self,*ps):out.curveTo(*map(self.at,ps))
  def _closePath(self):out.closePath()
 for g,m,glyphset in glyphs:g.draw(TransformPen(Bend(glyphset),m))
 h=round((y1-y0)*s*stretch)
 print(name,h)
 result=dict(name=name,guide=guide,width=width,h=h,d=out.getCommands())
 if name=='Pays d’en Haut':result['minK']=.95
 if name=='Quivira':
  # A ribbon looping out of the Q. Coordinates are tenths of a CSS pixel.
  result['ribbon']=('M-520 -52 C-594 15 -655 -91 -704 -91 '
                    'C-734 -91 -712 -43 -668 -59 C-632 -72 -615 -132 -645 -120 '
                    'C-670 -109 -677 -65 -698 -42 C-736 1 -794 -68 -831 -30 '
                    'C-849 -10 -818 7 -814 -14')
  result['offset']=11
  result['width']+=22
 return result

target=Path('site/inscriptions.js')
old=json.loads(target.read_text().split('var OldNames = ',1)[1].strip().rstrip(';'))
by_name={r['name']:r for r in old}
rows=extra if sys.argv[1]=='--extend' else spec
for row in rows:
 by_name[row[0]]=make(row,Path(sys.argv[-1]))
ordered=[by_name[r[0]] for r in spec+extra]
target.write_text('// Fixed atlas lettering. Sources and type credits in docs/SOUTH.md.\nvar OldNames = '+json.dumps(ordered,separators=(',',':'))+';\n')
