"""Images for the Great Cataracts of Columbia article (articles/coulee.*.md).

  python3 mkcoulee.py photos   # thumbs from the Place Page gallery (sites/gsearch/web09/web09_coulee_N.svg)
  python3 mkcoulee.py maps     # locator + course map, drawn here (needs shapely, numpy, python playwright; CHROMIUM=path)

Photos are re-used from the in-world gallery; no image is generated. The two maps are plain
cartography from the atlas data: _states_ll / _counties_ll (pipeline/build), the Columbia from
map.topo.json and the fictional distributary from site/coulee-map.js (`reach`).
"""
import base64, io, json, os, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE = HERE.parent
ROOT = SITE.parent
MB = HERE / 'mb'

PHOTOS = {  # gallery id -> (file, width px)
    0: ('coulee_rim_2009.jpg', 250), 32: ('coulee_aerial_2008.jpg', 220), 14: ('coulee_plunge_pool.jpg', 170),
    6: ('coulee_august_low_water.jpg', 220), 4: ('coulee_winter_ice.jpg', 220), 16: ('coulee_powerhouse_1936.jpg', 220),
    18: ('coulee_turbine_hall_1941.jpg', 220), 24: ('coulee_tram_cabin.jpg', 220), 19: ('coulee_overlook_1957.jpg', 220),
    20: ('coulee_postcard_1948.jpg', 220)}


def photos():
    from PIL import Image
    for i, (fn, w) in PHOTOS.items():
        s = (SITE / 'sites/gsearch/web09/web09_coulee_%d.svg' % i).read_text()
        raw = base64.b64decode(re.search(r'base64,([A-Za-z0-9+/=]+)', s).group(1))
        im = Image.open(io.BytesIO(raw)).convert('L' if i in (16, 18) else 'RGB')
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        im.save(MB / fn, quality=74, optimize=True)
        print(fn, im.size, os.path.getsize(MB / fn))


def reach():
    s = (SITE / 'coulee-map.js').read_text()
    body = re.search(r'const reach=\[(.*?)\];', s, re.S).group(1)
    return [tuple(map(float, m)) for m in re.findall(r'\[(-?[\d.]+),(-?[\d.]+)\]', body)]


def columbia():
    sys.path.insert(0, str(ROOT / 'pipeline/tools'))
    import numpy as np
    from topo_py import load, features
    from v35_proj import inv
    t, arcs = load(SITE / 'map.topo.json')
    out = []
    for f in features(t, arcs, 'rivers'):
        if f['properties'].get('n') not in ('Columbia', None): continue
        g = f['geom']
        for l in ([g] if g.geom_type == 'LineString' else list(g.geoms)):
            x, y = np.array(l.coords).T
            lo, la = inv(x, y)
            out.append(list(zip(lo.tolist(), la.tolist())))
    return out


def gj(name):
    return json.load(open(ROOT / 'pipeline/build' / name))


def rings(geom):
    polys = [geom['coordinates']] if geom['type'] == 'Polygon' else geom['coordinates']
    for p in polys:
        for r in p: yield r


class Frame:
    def __init__(self, lon0, lat0, lon1, lat1, w):
        import math
        self.k = math.cos(math.radians((lat0 + lat1) / 2))
        self.lon0, self.lat1 = lon0, lat1
        self.s = w / ((lon1 - lon0) * self.k)
        self.w, self.h = w, round((lat1 - lat0) * self.s)

    def xy(self, lo, la):
        return ((lo - self.lon0) * self.k * self.s, (self.lat1 - la) * self.s)

    def d(self, pts, close=False):
        return 'M' + ' '.join('%.1f,%.1f' % self.xy(*p) for p in pts) + ('Z' if close else '')

    def poly(self, geom):
        return ''.join(self.d(r, True) for r in rings(geom))


def raster(svg, out, w, h, colours=None):
    from playwright.sync_api import sync_playwright
    from PIL import Image
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        p = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2)
        p.set_content('<html><body style="margin:0">%s</body></html>' % svg)
        png = p.screenshot(clip={'x': 0, 'y': 0, 'width': w, 'height': h})
        b.close()
    im = Image.open(io.BytesIO(png)).convert('RGB').resize((w, h), Image.LANCZOS)
    if colours: im = im.quantize(colours, dither=Image.Dither.NONE)
    im.save(out, optimize=True)
    print(out.name, im.size, os.path.getsize(out))


def maps():
    from shapely.geometry import shape
    states = {f['properties']['name']: f['geometry'] for f in gj('_states_ll.geojson')['features']}
    wa = shape(states['Washington'])
    counties = [(f['properties']['name'], f['geometry']) for f in gj('_counties_ll.geojson')['features']
                if wa.buffer(-0.01).contains(shape(f['geometry']).representative_point())]
    counties.sort(key=lambda c: c[0] == 'Grant')  # the atlas Douglas polygon overlaps Grant; draw Grant last
    can = [f['geometry'] for f in gj('_countries_ll.geojson')['features'] if f['properties'].get('n', f['properties'].get('name')) in ('Canada',)]
    col = columbia(); rc = reach()
    falls = (-119.3569, 47.6000)

    # --- locator: Washington, Grant County shaded, red dot (infobox-style, no text) ---
    F = Frame(-124.95, 45.45, -116.75, 49.12, 250)
    s = ['<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" stroke-linejoin="round">' % (F.w, F.h),
         '<rect width="100%" height="100%" fill="#c6ecff"/>']
    for g in can: s.append('<path d="%s" fill="#e0e0e0" stroke="#a0a0a0" stroke-width=".6"/>' % F.poly(g))
    for n in ('Oregon', 'Idaho'): s.append('<path d="%s" fill="#e0e0e0" stroke="#a0a0a0" stroke-width=".6"/>' % F.poly(states[n]))
    for n, g in counties:
        s.append('<path d="%s" fill="%s" stroke="#9a9a9a" stroke-width=".4"/>' % (F.poly(g), '#f2b8a2' if n == 'Grant' else '#fefee9'))
    s.append('<path d="%s" fill="none" stroke="#555" stroke-width=".8"/>' % F.poly(states['Washington']))
    for l in col: s.append('<path d="%s" fill="none" stroke="#5a8fc6" stroke-width=".9"/>' % F.d(l))
    s.append('<path d="%s" fill="none" stroke="#5a8fc6" stroke-width=".7"/>' % F.d(rc))
    x, y = F.xy(*falls)
    s.append('<circle cx="%.1f" cy="%.1f" r="3.4" fill="#e00000" stroke="#000" stroke-width=".7"/>' % (x, y))
    s.append('</svg>')
    raster(''.join(s), MB / 'coulee_locator.png', F.w, F.h, 96)

    # --- course map: Banks Lake to lower Crab Creek ---
    F = Frame(-120.12, 46.68, -118.80, 48.06, 250)
    font = 'font-family="DejaVu Sans,Arial,sans-serif"'
    s = ['<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" stroke-linejoin="round" stroke-linecap="round" %s>' % (F.w, F.h, font),
         '<rect width="100%" height="100%" fill="#f3eedc"/>']
    for n, g in counties:
        s.append('<path d="%s" fill="%s" stroke="#a39e8e" stroke-width=".6" stroke-dasharray="3 2"/>' % (F.poly(g), '#fbf6e6' if n == 'Grant' else 'none'))
    for l in col: s.append('<path d="%s" fill="none" stroke="#7fb1dc" stroke-width="2.6"/>' % F.d(l))
    # Lake Roosevelt upstream of Grand Coulee Dam
    for l in col:
        up = [p for p in l if p[0] > -118.975 and p[1] > 47.9]
        if len(up) > 1: s.append('<path d="%s" fill="none" stroke="#a6cbe9" stroke-width="5"/>' % F.d(up))
    banks = [p for p in rc if p[1] >= 47.615]
    s.append('<path d="%s" fill="none" stroke="#a6cbe9" stroke-width="5.5"/>' % F.d(banks))
    s.append('<path d="%s" fill="none" stroke="#2d6db5" stroke-width="1.7"/>' % F.d(rc))
    for lo, la, rx, ry in ((-119.488, 47.400, 1.6, 3.2), (-119.318, 47.115, 2.2, 7.5), (-119.335, 46.995, 4.0, 3.0)):
        x, y = F.xy(lo, la)
        s.append('<ellipse cx="%.1f" cy="%.1f" rx="%s" ry="%s" fill="#a6cbe9" stroke="#2d6db5" stroke-width=".5"/>' % (x, y, rx, ry))
    def town(lo, la, name, dx=4, dy=3, anchor='start', size=7.2):
        x, y = F.xy(lo, la)
        return ('<circle cx="%.1f" cy="%.1f" r="1.7" fill="#000"/><text x="%.1f" y="%.1f" font-size="%s" text-anchor="%s" fill="#000">%s</text>'
                % (x, y, x + dx, y + dy, size, anchor, name))
    for t in ((-119.003, 47.941, 'Grand Coulee', -4, 7, 'end'), (-119.290, 47.611, 'Coulee City', 4, 6), (-119.491, 47.389, 'Soap Lake', -4, 6, 'end'),
              (-119.553, 47.318, 'Ephrata', -4, 3, 'end'), (-119.278, 47.130, 'Moses Lake', 6, 3), (-119.176, 46.826, 'Othello', 4, 3),
              (-119.852, 47.234, 'Quincy', -4, 3, 'end'), (-119.931, 46.836, 'Beverly', -4, 9, 'end')):
        s.append(town(*t))
    def dam(lo, la, name, dx, dy, anchor='start'):
        x, y = F.xy(lo, la)
        return ('<rect x="%.1f" y="%.1f" width="5" height="1.8" fill="#333" transform="rotate(-30 %.1f %.1f)"/><text x="%.1f" y="%.1f" font-size="6.2" font-style="italic" text-anchor="%s" fill="#333">%s</text>'
                % (x - 2.5, y - .9, x, y, x + dx, y + dy, anchor, name))
    s.append(dam(-118.981, 47.957, 'Grand Coulee Dam', -4, -4, 'end'))
    s.append(dam(-119.972, 46.875, 'Wanapum Dam', 4, -2))
    x, y = F.xy(*falls)
    s.append('<path d="M%.1f %.1fl4.2 -7.4 4.2 7.4z" fill="#d00" stroke="#600" stroke-width=".6"/>' % (x - 4.2, y + 3.5))
    s.append('<text x="%.1f" y="%.1f" font-size="7.4" font-weight="bold" fill="#600" text-anchor="end">Great Cataracts</text>' % (x - 6, y + 2))
    def water(lo, la, name, rot=0, size=7):
        x, y = F.xy(lo, la)
        return '<text x="%.1f" y="%.1f" font-size="%s" font-style="italic" fill="#1d5a9e" transform="rotate(%s %.1f %.1f)">%s</text>' % (x, y, size, rot, x, y, name)
    s += [water(-119.18, 47.80, 'Banks Lake', -52), water(-120.10, 47.58, 'Columbia River', 78), water(-119.72, 46.80, 'Crab Creek', -4),
          water(-119.36, 47.49, 'Coulee Branch', -62, 6.4), water(-119.45, 46.96, 'Potholes Res.', 0, 6)]
    for lo, la, name in ((-119.03, 47.36, 'GRANT'), (-119.79, 47.70, 'DOUGLAS'), (-119.06, 47.00, 'ADAMS')):
        x, y = F.xy(lo, la)
        s.append('<text x="%.1f" y="%.1f" font-size="6.6" letter-spacing="1.2" fill="#8c8673">%s</text>' % (x, y, name))
    # scale bar (20 mi) + north arrow
    mi = 20 * 1.609344 / 111.32 * F.s
    y0 = F.h - 12
    s.append('<rect x="8" y="%d" width="%.1f" height="3" fill="#000"/><rect x="%.1f" y="%d" width="%.1f" height="3" fill="#fff" stroke="#000" stroke-width=".5"/>' % (y0, mi / 2, 8 + mi / 2, y0, mi / 2))
    s.append('<text x="8" y="%d" font-size="6.4">0</text><text x="%.1f" y="%d" font-size="6.4" text-anchor="middle">20 mi</text>' % (y0 - 2, 8 + mi, y0 - 2))
    s.append('<text x="%d" y="%d" font-size="7" font-weight="bold" text-anchor="middle">N</text><path d="M%d %dl3 9 -3 -2 -3 2z" fill="#000"/>' % (F.w - 12, 12, F.w - 12, 14))
    s.append('<rect x=".5" y=".5" width="%d" height="%d" fill="none" stroke="#888"/></svg>' % (F.w - 1, F.h - 1))
    raster(''.join(s), MB / 'coulee_course.png', F.w, F.h, 128)


if __name__ == '__main__':
    what = sys.argv[1:] or ['photos', 'maps']
    if 'photos' in what: photos()
    if 'maps' in what: maps()
