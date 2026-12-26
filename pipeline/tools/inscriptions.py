"""Shape eight private study inscriptions from a local Script-Set folder.
No font binaries, runtime font downloads or editable character tables in the output.
Run python pipeline/tools/inscriptions.py ../Script-Set from the repository root.
"""
import json,sys,math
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
def make(row):
 name,pattern,width,bow,slant,track,guide=row
 path=next(Path(sys.argv[1]).glob('*/'+pattern))
 f=TTFont(path);face=hb.Face(path.read_bytes());font=hb.Font(face);em=face.upem
 gs=f.getGlyphSet();buf=hb.Buffer();word=name
 if name=='Old Southwest':word=word.translate(str.maketrans('Olt','\uf02a\uf030\uf032'))
 if name=='Ohio Country':word=word.replace('n','\ue08f')
 buf.add_str(word);buf.guess_segment_properties()
 hb.shape(font,buf,{'kern':True,'liga':True,'calt':True,'ss01':True,'swsh':True})
 glyphs=[];x=0;bounds=BoundsPen(gs)
 for i,p in zip(buf.glyph_infos,buf.glyph_positions):
  assert i.codepoint or word[i.cluster]==' ',name
  if word[i.cluster]==' ' and not i.codepoint:x+=em*.26;continue
  g=gs[f.getGlyphName(i.codepoint)]
  mat=(1,0,slant,1,x+p.x_offset,p.y_offset)
  g.draw(TransformPen(bounds,mat));glyphs.append((g,mat))
  x+=p.x_advance+em*track
 x0,y0,x1,y1=bounds.bounds;s=width/(x1-x0)
 # Bend the entire ink outline continuously so cursive joins stay welded.
 out=SVGPathPen(gs,ntos=lambda n:str(round(n*10)))
 class Bend(BasePen):
  def at(self,p):
   u=(p[0]-(x0+x1)*.5)*s;v=((y0+y1)*.5-p[1])*s
   return u,v+bow*((u*2/width)**2-.45)
  def _moveTo(self,p):out.moveTo(self.at(p))
  def _lineTo(self,p):out.lineTo(self.at(p))
  def _qCurveToOne(self,*ps):out.qCurveTo(*map(self.at,ps))
  def _curveToOne(self,*ps):out.curveTo(*map(self.at,ps))
  def _closePath(self):out.closePath()
 for g,m in glyphs:g.draw(TransformPen(Bend(gs),m))
 h=round((y1-y0)*s)
 print(name,h)
 return dict(name=name,guide=guide,width=width,h=h,d=out.getCommands())
Path('site/inscriptions.js').write_text('// Personal atlas study — fixed lettering, not a webfont.\nvar OldNames = '+json.dumps(list(map(make,spec)),separators=(',',':'))+';\n')
