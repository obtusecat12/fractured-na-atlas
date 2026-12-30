"""Shape fixed atlas lettering. Requires fontTools and uharfbuzz.
Run python pipeline/tools/inscriptions.py --extend ../google-fonts/ofl
to retain the existing eight outlines and rebuild the open-font additions.
Passing only a Script-Set root refreshes the original eight instead.
"""
import json,sys
from glob import escape
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.basePen import BasePen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.svgLib.path import parse_path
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

# More local names appear as the map opens up. Keep existing names first
# in the collision pass, including those at the edge of the screen.
extra += [
 ('Oregon Country','WindSong-Medium.ttf',153,6,0,0,[[-115.62,44.51],[-114.30,44.19],[-113.00,43.86]]),
 ('Coteau du Missouri','Italianno-Regular.ttf',159,-5,.02,0,[[-100.97,47.68],[-99.53,46.41],[-98.71,45.15]]),
 ('La Belle Rivière','Ballet*ttf',145,-5,0,0,[[-89.06,37.43],[-87.88,37.75],[-86.69,38.06]]),
 ('Transylvania','LavishlyYours-Regular.ttf',134,6,0,0,[[-85.79,36.96],[-84.55,37.12],[-83.31,37.26]]),
 ('Nieuw Nederland','UnifrakturMaguntia-Book.ttf',136,3,.02,.009,[[-74.99,41.90],[-74.22,42.64],[-73.43,43.37]]),
 ('Comanchería',escape('BodoniModa[opsz,wght].ttf'),155,6,0,.012,[[-101.84,35.08],[-100.14,35.44],[-98.68,35.48]])]

min_zoom={'Pays d’en Haut':.95, 'Oregon Country':1.1, 'Coteau du Missouri':1.06,
          'La Belle Rivière':1.5, 'Transylvania':1.5, 'Nieuw Nederland':2.0, 'Comanchería':1.25}

# Original display capitals drawn on a 1000-unit cap line, y up. The round
# O, broken crossbar, and trailing leg of R contrast with the narrow stems.
comancheria_caps={
 'O':(1040,'M520 1010 C808 1010 1020 795 1020 500 C1020 205 804 -10 520 -10 '
           'C233 -10 20 204 20 500 C20 796 233 1010 520 1010Z '
           'M520 992 C261 992 100 795 100 500 C100 207 261 8 520 8 '
           'C778 8 940 207 940 500 C940 795 778 992 520 992Z'),
 'A':(653,'M8 0V13 Q88 11 102 65 L347 1010 H363 L595 60 Q606 15 647 14 V0 H420 V13 '
          'Q510 13 496 72 L314 845 L121 64 Q108 14 198 13 V0Z '
          'M135 257 Q215 295 257 349 Q314 296 453 263 L456 253 Q322 270 256 302 Q209 273 133 247Z'),
 'R':(601,'M0 1000 H264 C464 1000 558 918 558 761 C558 614 464 525 303 510 '
          'C584 472 480 -142 937 -142 Q1034 -142 1117 -93 L1123 -105 '
          'Q1026 -177 896 -177 C391 -177 463 493 261 501 H185 V76 Q185 14 272 14 V0 H0 V14 '
          'Q86 14 86 76 V924 Q86 986 0 986Z M185 983 V518 H244 C403 518 456 614 456 761 '
          'C456 926 393 983 251 983Z'),
 'Í':(253,'M0 1000 H253 V988 Q166 985 166 880 V603 Q166 530 224 515 V506 '
          'Q166 497 166 428 V117 Q166 17 253 12 V0 H0 V12 Q86 17 86 117 V428 '
          'Q86 497 27 506 V515 Q86 530 86 603 V880 Q86 985 0 988Z '
          'M105 1060 L212 1225 Q245 1268 268 1234 Q278 1210 242 1184 L115 1051Z')
}

def make(row,root):
 name,pattern,width,bow,slant,track,guide=row
 glyphs=[];x=0;bounds=BoundsPen(None)
 # Mix a generous roundhand capital with condensed, high-contrast Roman caps.
 runs=[(name,pattern,1,1)]
 if name=='Comanchería':runs=[(name.upper(),pattern,.77,1)]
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
   if name=='Comanchería' and word[i.cluster] in comancheria_caps:
    advance,d=comancheria_caps[word[i.cluster]]
    pen=RecordingPen();parse_path(d,pen)
    # Bodoni Moda cap height is 1500 units per 2000 em.
    unit=.75/1000
    mat=(unit,0,0,unit,x,0)
    pen.replay(TransformPen(bounds,mat));glyphs.append((pen.replay,mat,gs))
    x+=advance*unit+track
    continue
   g=gs[f.getGlyphName(i.codepoint)]
   mat=(sx/em,0,slant/em,sy/em,x+sx*p.x_offset/em,sy*p.y_offset/em)
   g.draw(TransformPen(bounds,mat));glyphs.append((g.draw,mat,gs))
   x+=p.x_advance*sx/em+track
 x0,y0,x1,y1=bounds.bounds;s=width/(x1-x0)
 # Bend the entire ink outline continuously so cursive joins stay welded.
 stretch={"Cíbola":1.12,"Nieuw Nederland":1.21,"Coteau du Missouri":1.10}.get(name,1.)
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
 for draw,m,glyphset in glyphs:draw(TransformPen(Bend(glyphset),m))
 h=round((y1-y0)*s*stretch)
 print(name,h)
 result=dict(name=name,guide=guide,width=width,h=h,d=out.getCommands())
 if name in min_zoom:result['minK']=min_zoom[name]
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
