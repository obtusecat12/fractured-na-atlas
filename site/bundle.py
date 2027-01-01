#!/usr/bin/env python3
"""Build site/index.html + optimized lazy/split bundles from site/src.html.

  python3 site/bundle.py site/src.html site/index.html            # default: ultra-fast external + lazy/split bundles
  python3 site/bundle.py site/src.html site/index.html --inline   # legacy single-file inline bundle

Generated artifacts (external mode):
  site/map_data.js            Base topojson (counties split out, silence precomputed) + meta/cities/proj/night/extras/labels
  site/map_counties.js        US county lines topojson (loaded on-demand only when County lines option is enabled)
  site/wiki_chunks/_css.js    Shared deduplicated 2009 Monobook CSS (48 KB, loaded once across all 9 articles)
  site/wiki_chunks/<id>.js    Per-article Wikipedia chunks (~140-250 KB each instead of 3.86 MB monolith)
  site/opt/{yt,fl,fv}page.js  Losslessly deduplicated sub-site bundles (dedups repeated inline base64 data URIs)
  site/lazy_meta.js           Tiny (~18 KB) bookmark favicons + WIKI_HAS + versioned ?v=<sha1> lazy manifest
"""
import sys, base64, json, re, os, hashlib, copy, math

D = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
INLINE = '--inline' in sys.argv
src = open(args[0], encoding='utf-8').read()

def pth(*parts): return os.path.join(D, *parts)
def rd(f, mode='r'): return open(pth(f), mode, **({} if 'b' in mode else {'encoding': 'utf-8'})).read()
def wr(f, txt):
    full = pth(f)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w', encoding='utf-8').write(txt)
def ver(f): return hashlib.sha1(rd(f, 'rb')).hexdigest()[:10]


# ---------------------------------------------------------------------------
# 1. TopoJSON splitter: strip unused 3,100 county polygons from initial load
#    and precompute the 3 Radio Silence label coordinates.
# ---------------------------------------------------------------------------
def decode_arc(arc, transform):
    sx, sy = transform['scale']
    tx, ty = transform['translate']
    x = y = 0
    pts = []
    for dx, dy in arc:
        x += dx; y += dy
        pts.append((x * sx + tx, y * sy + ty))
    return pts

def ring_area_centroid(pts):
    if len(pts) < 3:
        return 0.0, (0.0, 0.0)
    a = cx = cy = 0.0
    for i in range(len(pts)):
        x0, y0 = pts[i]
        x1, y1 = pts[(i + 1) % len(pts)]
        cr = x0 * y1 - x1 * y0
        a += cr
        cx += (x0 + x1) * cr
        cy += (y0 + y1) * cr
    if abs(a) < 1e-9:
        return 0.0, pts[0]
    return abs(a) * 0.5, (cx / (3.0 * a), cy / (3.0 * a))

def compute_silence_spots(topo):
    o = topo.get('objects', {})
    if 'counties' not in o:
        return []
    tr = topo.get('transform')
    arcs_dec = [decode_arc(a, tr) for a in topo['arcs']] if tr else topo['arcs']
    def stitch(ring):
        pts = []
        for idx in ring:
            a = arcs_dec[~idx][::-1] if idx < 0 else arcs_dec[idx]
            if pts: pts.extend(a[1:])
            else: pts.extend(a)
        return pts
    candidates = []
    for g in o['counties'].get('geometries', []):
        if (g.get('properties') or {}).get('f') != 'none' or not g.get('arcs'):
            continue
        if g.get('type') == 'Polygon':
            rings = g['arcs']
        elif g.get('type') == 'MultiPolygon':
            rings = [p[0] for p in g['arcs']]
        else:
            continue
        tot_a = 0.0
        best_a = -1.0
        best_c = (0.0, 0.0)
        for r in rings:
            a, c = ring_area_centroid(stitch(r))
            tot_a += a
            if a > best_a:
                best_a = a; best_c = c
        candidates.append((tot_a, best_c))
    candidates.sort(key=lambda x: -x[0])
    out = []
    for _, p in candidates:
        if all(math.hypot(q[0] - p[0], q[1] - p[1]) > 500 for q in out):
            out.append([round(p[0], 2), round(p[1], 2)])
            if len(out) >= 3:
                break
    return out

def subset_topo(topo, keep_keys):
    used = set()
    def collect(g):
        if isinstance(g, dict):
            if 'arcs' in g: collect(g['arcs'])
            if 'geometries' in g:
                for x in g['geometries']: collect(x)
        elif isinstance(g, list):
            for x in g:
                if isinstance(x, int): used.add(~x if x < 0 else x)
                else: collect(x)
    for k in keep_keys:
        if k in topo['objects']:
            collect(topo['objects'][k])
    sorted_used = sorted(used)
    idx_map = {old: new for new, old in enumerate(sorted_used)}
    def remap(a):
        if isinstance(a, int):
            return ~idx_map[~a] if a < 0 else idx_map[a]
        return [remap(x) for x in a]
    out = {
        'type': topo['type'],
        'bbox': topo.get('bbox'),
        'transform': topo.get('transform'),
        'objects': {},
        'arcs': [topo['arcs'][i] for i in sorted_used]
    }
    for k in keep_keys:
        if k not in topo['objects']:
            continue
        vv = copy.deepcopy(topo['objects'][k])
        def walk(g):
            if isinstance(g, dict):
                if 'arcs' in g: g['arcs'] = remap(g['arcs'])
                if 'geometries' in g:
                    for x in g['geometries']: walk(x)
        walk(vv)
        out['objects'][k] = vv
    return out


# ---------------------------------------------------------------------------
# 2. Lossless JS string-literal data-URI deduplicator (ytpage/flpage/fvpage)
# ---------------------------------------------------------------------------
DATA_URI_RE = re.compile(r'data:image/(?:png|jpeg|jpg|gif|webp|x-icon);base64,[A-Za-z0-9+/=]{120,}')

def dedup_js_images(src_rel, dst_rel):
    txt = rd(src_rel)
    counts = {}
    for m in DATA_URI_RE.finditer(txt):
        u = m.group(0)
        counts[u] = counts.get(u, 0) + 1
    dups = [u for u, c in counts.items() if c >= 2]
    if not dups:
        wr(dst_rel, txt)
        return
    # Sort longest first
    dups.sort(key=len, reverse=True)
    idx_of = {u: i for i, u in enumerate(dups)}

    # Walk JS token stream safely so we only replace inside string literals (preserving quote char)
    out = []
    n = len(txt)
    i = 0
    while i < n:
        ch = txt[i]
        if ch in ('"', "'"):
            q = ch
            j = i + 1
            while j < n:
                c2 = txt[j]
                if c2 == '\\':
                    j += 2
                    continue
                if c2 == q:
                    j += 1
                    break
                j += 1
            lit = txt[i:j]
            if 'data:image/' in lit:
                def repl(m):
                    u = m.group(0)
                    ix = idx_of.get(u)
                    if ix is None:
                        return u
                    return q + '+__D[' + str(ix) + ']+' + q
                lit = DATA_URI_RE.sub(repl, lit)
            out.append(lit)
            i = j
        elif ch == '/' and i + 1 < n and txt[i + 1] == '/':
            j = txt.find('\n', i)
            if j < 0: j = n
            out.append(txt[i:j])
            i = j
        elif ch == '/' and i + 1 < n and txt[i + 1] == '*':
            j = txt.find('*/', i + 2)
            j = n if j < 0 else j + 2
            out.append(txt[i:j])
            i = j
        else:
            out.append(ch)
            i += 1

    body = ''.join(out)
    table = 'var __D=' + json.dumps(dups, separators=(',', ':')) + ';\n'
    # Wrap inside the IIFE or prepend inside its own closure
    wr(dst_rel, '(function(){\n' + table + body + '\n})();\n')


# ---------------------------------------------------------------------------
# 3. Wikipedia splitter: deduplicate Monobook CSS + split 9 articles into
#    individual ~150-250 KB chunks under site/wiki_chunks/
# ---------------------------------------------------------------------------
def build_wiki_chunks():
    s = rd('wikipage.js')
    dec = json.JSONDecoder()
    p_pos = s.index('var P = ') + len('var P = ')
    P, end_p = dec.raw_decode(s, p_pos)
    f_pos = s.index('FAV = ', end_p) + len('FAV = ')
    FAV, end_f = dec.raw_decode(s, f_pos)
    m_pos = s.index('META = ', end_f) + len('META = ')
    META, _ = dec.raw_decode(s, m_pos)

    # Extract shared Monobook <style>...</style> blocks (first 2 blocks = 46.3 KB, identical across all zh/en articles)
    first_id = next(iter(P))
    first_html = P[first_id]['zh']
    style_blocks = re.findall(r'<style>[\s\S]*?</style>', first_html)
    shared_css = ''.join(style_blocks[:2]) if len(style_blocks) >= 2 else ''
    # Verify all articles contain this exact shared_css block before stripping
    if shared_css and all(shared_css in lang_html for art in P.values() for lang_html in art.values()):
        wr('wiki_chunks/_css.js', 'window.__WIKI_CSS__=' + json.dumps(shared_css).replace('</', '<\\/') + ';\n')
        for wid, langs in P.items():
            stripped = {l: h.replace(shared_css, '<!--WIKI_CSS-->', 1) for l, h in langs.items()}
            wr('wiki_chunks/%s.js' % wid, '(window.__WIKI_PAGES__=window.__WIKI_PAGES__||{})[%s]=%s;\n' % (
                json.dumps(wid), json.dumps(stripped, ensure_ascii=False).replace('</', '<\\/')))
    else:
        wr('wiki_chunks/_css.js', 'window.__WIKI_CSS__="";\n')
        for wid, langs in P.items():
            wr('wiki_chunks/%s.js' % wid, '(window.__WIKI_PAGES__=window.__WIKI_PAGES__||{})[%s]=%s;\n' % (
                json.dumps(wid), json.dumps(langs, ensure_ascii=False).replace('</', '<\\/')))
    return META, FAV


# ---------------------------------------------------------------------------
# 4. Extract lightweight favicon + metadata stub (site/lazy_meta.js)
# ---------------------------------------------------------------------------
def extract_var_str(filename, varname):
    s = rd(filename)
    m = re.search(r'window\.' + re.escape(varname) + r'\s*=\s*("[^"]*"|\'[^\']*\')', s)
    if not m:
        return ''
    lit = m.group(1)
    if lit.startswith("'"):
        lit = '"' + lit[1:-1].replace('"', '\\"') + '"'
    return json.loads(lit)

def extract_wsites_favs():
    s = rd('wsites.js')
    dec = json.JSONDecoder()
    out = {}
    for k in ('skulls', 'rasph', 'nurse'):
        tok = 'META.' + k + ' = '
        pos = s.find(tok)
        if pos >= 0:
            obj, _ = dec.raw_decode(s, pos + len(tok))
            out[k] = {'fav': obj.get('fav', '')}
    return out


# ---------------------------------------------------------------------------
# Build optimized bundles in external mode
# ---------------------------------------------------------------------------
if not INLINE:
    # A. Split map.topo.json -> map_data.js + map_counties.js
    topo_full = json.loads(rd('map.topo.json'))
    silence = compute_silence_spots(topo_full)
    base_keys = [k for k in topo_full['objects'].keys() if k != 'counties']
    topo_base = subset_topo(topo_full, base_keys)
    topo_base['silence'] = silence
    topo_counties = subset_topo(topo_full, ['counties'])

    map_bundle = {
        'topo': topo_base,
        'meta': json.loads(rd('factions_meta.json')),
        'cities': json.loads(rd('cities.json')),
        'proj': json.loads(rd('projection.json')),
        'nightlayers': json.loads(rd('night_layers.json')),
        'extras': json.loads(rd('extras.json')),
        'labels': json.loads(rd('labels.json')),
    }
    wr('map_data.js', 'window.__MAP_DATA__=' + json.dumps(map_bundle, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n')
    wr('map_counties.js', 'window.__MAP_COUNTIES__=' + json.dumps(topo_counties, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n')

    # B. Deduplicate heavy sub-sites
    dedup_js_images('ytpage.js', 'opt/ytpage.js')
    dedup_js_images('flpage.js', 'opt/flpage.js')
    dedup_js_images('fvpage.js', 'opt/fvpage.js')

    # C. Split Wikipedia into shared CSS + 9 article chunks
    wiki_meta, wiki_fav = build_wiki_chunks()

    # D. Build lazy_meta.js (favicons + WIKI_HAS + sha1 manifest)
    lazy_files = [
        'gmailpage.js', 'opt/ytpage.js', 'cnnpage.js', 'yfpage.js', 'opt/fvpage.js',
        'opt/flpage.js', 'clpage.js', 'bppage.js', 'topopage.js', 'wsites.js',
        'gquery.js', 'gsearch_data.js', 'gsearch.js', 'gmedia_data.js', 'singles09.js', 'gmedia.js',
        'maps2009_data.js', 'maps2009.js', 'traffic2009.js',
        'cursors.js', 'logon.js', 'map_counties.js',
        'wiki_chunks/_css.js'
    ] + ['wiki_chunks/%s.js' % wid for wid in wiki_meta.keys()]
    lazy_ver = {f: ver(f) for f in lazy_files}

    meta_lines = [
        '// lazy_meta.js — auto-generated by bundle.py: bookmark favicons, WIKI_HAS & lazy asset hashes',
        'window.GMAIL_FAV=' + json.dumps(extract_var_str('gmailpage.js', 'GMAIL_FAV')) + ';',
        'window.YT_FAV=' + json.dumps(extract_var_str('ytpage.js', 'YT_FAV')) + ';',
        'window.YF_FAV=' + json.dumps(extract_var_str('yfpage.js', 'YF_FAV')) + ';',
        'window.FV_FAV=' + json.dumps(extract_var_str('fvpage.js', 'FV_FAV')) + ';',
        'window.FL_FAV=' + json.dumps(extract_var_str('flpage.js', 'FL_FAV')) + ';',
        'window.CL_FAV=' + json.dumps(extract_var_str('clpage.js', 'CL_FAV')) + ';',
        'window.BP_FAV=' + json.dumps(extract_var_str('bppage.js', 'BP_FAV')) + ';',
        'window.CWSITE_META=' + json.dumps(extract_wsites_favs()) + ';',
        'window.WIKI_HAS=' + json.dumps(wiki_meta, ensure_ascii=False) + ';',
        'window.WIKI_FAV=' + json.dumps(wiki_fav) + ';',
        'window.__LAZY_VER__=' + json.dumps(lazy_ver) + ';',
    ]
    wr('lazy_meta.js', '\n'.join(meta_lines) + '\n')


# ---------------------------------------------------------------------------
# Assemble site/index.html from site/src.html
# ---------------------------------------------------------------------------
def font(fam, f, w):
    return "@font-face{font-family:'%s';src:url(data:font/woff2;base64,%s) format('woff2');font-weight:%d;font-display:block}" % (fam, base64.b64encode(rd(f, 'rb')).decode(), w)

if '<!--FONTS-->' in src:
    fonts = '<style>' + font('VT323', 'VT323.woff2', 400) + font('ShareTechMono', 'ShareTechMono.woff2', 400) + font('IBMPlexMono', 'IBMPlexMono-400.woff2', 400) + font('IBMPlexMono', 'IBMPlexMono-600.woff2', 600) + '</style>'
    src = src.replace('<!--FONTS-->', fonts)

if INLINE:
    src = re.sub(r'<!--INLINE_CSS:([\w.\-]+)-->', lambda m: '<style>' + rd(m.group(1)) + '</style>', src)
    src = re.sub(r'<!--INLINE_JS:([\w.\-]+)-->', lambda m: '<script>' + rd(m.group(1)).replace('</script', '<\\/script') + '</script>', src)
    def data(m):
        f, i = m.group(1), m.group(2); txt = rd(f)
        if f in ('factions_meta.json', 'cities.json'): txt = json.dumps(json.loads(txt), ensure_ascii=False, indent=1)
        return '<script type="application/json" id="%s">%s</script>' % (i, txt.replace('</', '<\\/'))
    src = re.sub(r'<!--DATA:([\w.\-]+):([\w\-]+)-->', data, src)
    src = src.replace('<!--PRELOADS-->', '')
    src = src.replace('<!--MAP_DATA-->', '')
    src = src.replace('__RELIEF_DATAURL__', 'data:image/jpeg;base64,' + base64.b64encode(rd('relief.jpg', 'rb')).decode())
else:
    NON_BLOCKING_CSS = {'libfonts.css', 'fell.css'}
    def css_tag(m):
        f = m.group(1)
        href = '%s?v=%s' % (f, ver(f))
        if f in NON_BLOCKING_CSS:
            return '<link rel="stylesheet" href="%s" media="print" onload="this.media=\'all\'"><noscript><link rel="stylesheet" href="%s"></noscript>' % (href, href)
        return '<link rel="stylesheet" href="%s">' % href
    src = re.sub(r'<!--INLINE_CSS:([\w.\-]+)-->', css_tag, src)
    src = re.sub(r'<!--INLINE_JS:([\w.\-]+)-->', lambda m: '<script src="%s?v=%s" defer></script>' % (m.group(1), ver(m.group(1))), src)
    # Remove inline <!--DATA:...--> markers in external mode (served from map_data.js)
    src = re.sub(r'<!--DATA:([\w.\-]+):([\w\-]+)-->\n?', '', src)
    preloads = (
        '<link rel="preload" href="map_data.js?v=%s" as="script">\n'
        '<link rel="preload" href="d3.min.js?v=%s" as="script">\n'
        '<link rel="preload" href="night/static.jpg?v=%s" as="image">'
    ) % (ver('map_data.js'), ver('d3.min.js'), ver('night/static.jpg'))
    src = src.replace('<!--PRELOADS-->', preloads)
    src = src.replace('<!--MAP_DATA-->', '<script src="map_data.js?v=%s" defer></script>' % ver('map_data.js'))
    src = src.replace('__RELIEF_DATAURL__', 'relief.jpg?v=' + ver('relief.jpg'))

ns = {}
for n in json.loads(rd('night_layers.json'))['layers']:
    f = 'night/%s.jpg' % n
    ns[n] = ('data:image/jpeg;base64,' + base64.b64encode(rd(f, 'rb')).decode()) if INLINE else (f + '?v=' + ver(f))
src = src.replace('__NIGHT_SRC__', json.dumps(ns))
src = src.replace('__BOOT_V__', ver('boot.mp4'))
src = src.replace('__SW_V__', ver('sw.js'))
open(args[1], 'w', encoding='utf-8').write(src)
print('wrote', args[1], len(src), 'bytes', '(inline)' if INLINE else '(external + lazy/split)')
