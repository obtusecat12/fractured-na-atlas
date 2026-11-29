#!/usr/bin/env python3
"""
mk_maps2009.py — Builds site/maps2009_data.js and appends genuine Nov 2009
Google Maps sprite classes to site/sprites.css.

Sources:
  - site/maps2009_assets/  (genuine Nov 2009 Wayback Machine maps.gstatic.com sprites)
  - site/sites/flickr/     (in-world Flickr photos + raw images for Photos layer)
  - site/ytpage.js         (in-world 2009 YouTube videos + real thumbnails for Videos layer)
  - site/wiki/             (in-world Wikipedia articles EN/ZH excerpts for Wikipedia layer)
"""
import os, sys, re, json, base64, io
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, 'maps2009_assets')


def b64_file(path, mime='image/png'):
    return 'data:%s;base64,%s' % (mime, base64.b64encode(open(path, 'rb').read()).decode('ascii'))


def jpg_b64(img_path, max_w, max_h, square=False, quality=76):
    im = Image.open(img_path).convert('RGB')
    if square:
        w, h = im.size
        s = min(w, h)
        im = im.crop(((w - s) // 2, (h - s) // 2, (w + s) // 2, (h + s) // 2))
        im = im.resize((max_w, max_h), Image.LANCZOS)
    else:
        im.thumbnail((max_w, max_h), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, format='JPEG', quality=quality, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')


# 1. Genuine 2009 Google Maps sprites
SPRITES = {
    'cs': b64_file(os.path.join(ASSETS, 'cs_sprites.png')),
    'hp': b64_file(os.path.join(ASSETS, 'hpimgs13.png')),
    'zippy': b64_file(os.path.join(ASSETS, 'zippy_sprites.png')),
    'greenA': b64_file(os.path.join(ASSETS, 'marker_greenA.png')),
    'greenB': b64_file(os.path.join(ASSETS, 'marker_greenB.png')),
    'swap': b64_file(os.path.join(ASSETS, 'swap_icon.png')),
    'transit': b64_file(os.path.join(ASSETS, 'transit_icon.png')),
    'walk': b64_file(os.path.join(ASSETS, 'walk_icon.png')),
    'trf_cons': b64_file(os.path.join(ASSETS, 'trf_construction.png')),
    'trf_closed': b64_file(os.path.join(ASSETS, 'trf_closed.png')),
    'trf_inc': b64_file(os.path.join(ASSETS, 'trf_incident.png')),
    'trf_al': b64_file(os.path.join(ASSETS, 'trf_arrow_l.png')),
    'trf_ar': b64_file(os.path.join(ASSETS, 'trf_arrow_r.png')),
}

# 2. Photos layer (real in-world Flickr photos with geo-coordinates across North America)
sys.path.insert(0, os.path.join(HERE, 'sites', 'flickr'))
import fl_content

PHOTO_COORDS = {
    # Sacramento area (slight geographic spread across real landmarks)
    '4004118837': (-121.505, 38.601, 'Discovery Park, Sacramento, CA'),
    '3352874410': (-121.494, 38.578, 'Capitol Mall, Sacramento, CA'),
    '3700815534': (-121.433, 38.591, 'Cal Expo, Sacramento, CA'),
    '3812044590': (-121.425, 38.595, 'Cal Expo, Sacramento, CA'),
    '3296032871': (-121.372, 38.409, 'Elk Grove Blvd, Elk Grove, CA'),
    '3655219908': (-121.468, 38.565, 'Midtown, Sacramento, CA'),
    '3291105468': (-121.471, 38.572, 'Sutter General Hospital, Sacramento, CA'),
    '3305962217': (-121.442, 38.545, 'St. Joseph Parish, Sacramento, CA'),
    # Other North American cities in Flickr dataset
    '3293305517': (-94.581, 39.099, 'Kansas City, MO'),
    '2216053448': (-94.595, 39.032, 'Brookside, Kansas City, MO'),
    '3296902148': (-104.990, 39.739, 'I-25 South, Denver, CO'),
    '3322560931': (-83.001, 39.961, 'Columbus, OH'),
    '3354211876': (-83.062, 40.004, 'Upper Arlington, OH'),
    '3329197406': (-71.045, 42.338, 'South Boston, MA'),
    '3309516244': (-71.049, 42.336, 'Broadway, South Boston, MA'),
    '3009875120': (-90.062, 35.134, 'Tom Lee Park, Memphis, TN'),
}

raw_dir = os.path.join(HERE, 'sites', 'flickr', 'raw')
photos_out = []
for tup in fl_content.PHOTOS:
    pid, img_key, user, title, desc, date_taken = tup[0], tup[1], tup[2], tup[3], tup[4], tup[5]
    if pid not in PHOTO_COORDS:
        continue
    raw_path = os.path.join(raw_dir, img_key + '.png')
    if not os.path.exists(raw_path):
        continue
    lon, lat, place = PHOTO_COORDS[pid]
    photos_out.append({
        'id': pid,
        'user': user,
        'title': title,
        'desc': desc[:160] + ('...' if len(desc) > 160 else ''),
        'date': date_taken,
        'place': place,
        'lon': lon,
        'lat': lat,
        'path': f'/photos/{user}/{pid}/',
        'sq': jpg_b64(raw_path, 24, 24, square=True, quality=72),
        'img': jpg_b64(raw_path, 224, 150, square=False, quality=72),
    })

# 3. Videos layer (real 2009 YouTube videos + genuine thumbnails extracted from site/ytpage.js)
yt_raw = open(os.path.join(HERE, 'ytpage.js'), encoding='utf-8').read()
dec = json.JSONDecoder()
pos = yt_raw.find('var HOME = ') + 11
yt_home, _ = dec.raw_decode(yt_raw, pos)

# Parse video cards from HOME
yt_map = {}
for m in re.finditer(r'href="/watch\?v=([A-Za-z0-9_-]{8,14})[^"]*"[^>]*>(.*?)</a>', yt_home, re.S):
    vid = m.group(1)
    inner = m.group(2)
    img_m = re.search(r'<img[^>]*src="(data:image/[^"]+)"', inner)
    if img_m and vid not in yt_map:
        # look in surrounding chunk for title, views, user, len
        chunk = yt_home[max(0, m.start() - 120):min(len(yt_home), m.end() + 1400)]
        tm = re.search(r'class="(?:video-title|video-long-title|video-mini-title)"[^>]*>.*?<a[^>]*title="([^"]+)"', chunk, re.S)
        if not tm:
            tm = re.search(r'href="/watch\?v=' + re.escape(vid) + r'[^"]*"[^>]*title="([^"]+)"', chunk)
        vm = re.search(r'video-view-count">([^<]+)<', chunk)
        um = re.search(r'video-username"><a[^>]*>([^<]+)<', chunk)
        lm = re.search(r'video-time"><span>([^<]+)<', chunk)
        yt_map[vid] = {
            'v': vid,
            'thumb': img_m.group(1),
            'title': (tm.group(1) if tm else '').replace('&amp;', '&').replace('&quot;', '"'),
            'views': (vm.group(1).strip() if vm else ''),
            'user': (um.group(1).strip() if um else ''),
            'len': (lm.group(1).strip() if lm else '2:14'),
        }

VIDEO_PINS = [
    ('8oHL54vJ8wc', -89.898, 35.341, 'Millington, TN', "I CAN'T HEAR! oh my. 11/4/09", 'memphiskid91', '41,892 views', '0:47'),
    ('a2griwId2CY', -118.329, 34.093, 'Hollywood, CA', 'Will Ferrell and Adam McKay Talk YouTube', 'FunnyorDie', '58,188 views', '1:54'),
    ('429l13dS6kQ', -118.499, 34.159, 'Encino, Los Angeles, CA', 'Call of Duty: Modern Warfare 2 Launch Trailer (Official HD)', 'InfinityWard', '1,482,910 views', '1:33'),
    ('MaraIpqf1rM', -122.201, 47.610, 'Bellevue, WA', 'Left 4 Dead 2: 100 Witches (Gameplay)', 'ValveTime09', '114,205 views', '3:12'),
    ('KZiOnhRGE_w', -122.676, 45.523, 'Portland, OR', 'Relax: An Autumn Afternoon', 'ScenicVideos', '53,690 views', '4:05'),
    ('2bJ2Q6KYuR8', -86.781, 36.163, 'Nashville, TN', 'Jump Then Fall - Taylor Swift (Lyrics On Screen)', 'countrylyrics09', '392,140 views', '3:57'),
    ('FJsQSb9RFo0', -90.026, 35.048, 'Graceland, Memphis, TN', 'Elvis Presley - Hound Dog', 'spellerine', '790,007 views', '2:16'),
    ('e3vccYHM6KA', -97.743, 30.267, 'Austin, TX', 'Dust My Broom - Acoustic Blues', 'wilsonmohill', '23,202 views', '3:28'),
    ('0ZK5OBJf0j0', -90.071, 29.951, 'New Orleans, LA', "scrapomatic- moanin'", 'jenandtonics', '1,312 views', '4:11'),
    ('t1V5LCivbWM', -73.986, 40.750, 'New York, NY', 'WWE RAW 11/2/09 PART 1', 'wwefanatic2009', '87,420 views', '9:48'),
    ('Y1cAO08EYLg', -75.165, 39.953, 'Philadelphia, PA', 'Bertie , like Nora the piano playing cat', 'springhill6', '81,156 views', '1:22'),
    ('8L9kcpD9qgw', -104.990, 39.739, 'Denver, CO', 'Halloween Decorations : Making Halloween Paper Decorations', 'eHow', '870 views', '2:08'),
]

videos_out = []
for vid, lon, lat, place, fb_title, fb_user, fb_views, fb_len in VIDEO_PINS:
    item = yt_map.get(vid, {})
    thumb = item.get('thumb', '')
    if not thumb:
        continue
    videos_out.append({
        'v': vid,
        'title': item.get('title') or fb_title,
        'user': item.get('user') or fb_user,
        'views': item.get('views') or fb_views,
        'len': item.get('len') or fb_len,
        'place': place,
        'lon': lon,
        'lat': lat,
        'thumb': thumb,
    })

# 4. Wikipedia layer (all 9 real in-world Wikipedia articles with EN/ZH excerpts)
WIKI_COORDS = [
    ('usg', -121.494, 38.581, 'Federal Government of the United States (2009–present)', '美国联邦政府 (2009年至今)'),
    ('gilead', -71.109, 42.373, 'Republic of Gilead', '基列共和国'),
    ('jefferson', -122.634, 41.735, 'State of Jefferson', '杰斐逊州'),
    ('lincoln', -117.426, 47.658, 'State of Lincoln', '林肯州'),
    ('sup', -87.395, 46.544, 'State of Superior', '苏必利尔州'),
    ('frk', -82.473, 36.294, 'Franklin (U.S. state)', '富兰克林州'),
    ('dst', -111.637, 39.268, 'Deseret', '德塞雷特州'),
    ('sequoyah', -95.369, 35.748, 'Sequoyah (U.S. state)', '塞阔亚州'),
    ('abs', -106.956, 44.797, 'State of Absaroka', '阿布萨罗卡州'),
]


def wiki_excerpt(fname, max_chars):
    p = os.path.join(HERE, 'wiki', fname)
    if not os.path.exists(p):
        return ''
    h = open(p, encoding='utf-8').read()
    for m in re.finditer(r'<p>(.*?)</p>', h, re.S):
        t = re.sub(r'<[^>]+>', '', m.group(1))
        t = re.sub(r'\[\d+\]', '', t)
        t = re.sub(r'\s+', ' ', t).strip()
        if len(t) > 50:
            if len(t) > max_chars:
                t = t[:max_chars].rsplit(' ', 1)[0] if max_chars > 140 else t[:max_chars]
                t = t.rstrip(' ,，。.') + ' ...'
            return t
    return ''


wiki_out = []
for wid, lon, lat, en_t, zh_t in WIKI_COORDS:
    flag_p = os.path.join(HERE, 'wiki', 'flags', f'{wid}.png')
    thumb = jpg_b64(flag_p, 96, 72, square=False, quality=80) if os.path.exists(flag_p) else ''
    wiki_out.append({
        'id': wid,
        'en': en_t,
        'zh': zh_t,
        'lon': lon,
        'lat': lat,
        'ex_en': wiki_excerpt(f'{wid}_en.html', 290),
        'ex_zh': wiki_excerpt(f'{wid}_zh.html', 120),
        'thumb': thumb,
    })

# Write site/maps2009_data.js
payload = {
    'sprites': {
        'cs': SPRITES['cs'],
        'greenA': SPRITES['greenA'],
        'greenB': SPRITES['greenB'],
        'trf_cons': SPRITES['trf_cons'],
        'trf_closed': SPRITES['trf_closed'],
        'trf_inc': SPRITES['trf_inc'],
    },
    'photos': photos_out,
    'videos': videos_out,
    'wiki': wiki_out,
}
js_path = os.path.join(HERE, 'maps2009_data.js')
with open(js_path, 'w', encoding='utf-8') as f:
    f.write('// maps2009_data.js — generated by mk_maps2009.py (genuine 2009 Google Maps sprites & Photos/Videos/Wikipedia/Traffic layers)\n')
    f.write('window.GM09_DATA = ' + json.dumps(payload, ensure_ascii=False) + ';\n')
print(f'Wrote {js_path}: {os.path.getsize(js_path)} bytes ({len(photos_out)} photos, {len(videos_out)} videos, {len(wiki_out)} wiki)')

# Update site/sprites.css idempotently with genuine 2009 Directions, More-layer & Traffic sprite rules
MARKER = '/* ===== v4.2: genuine Nov 2009 Google Maps Directions & More-layers sprites ===== */'
sp_path = os.path.join(HERE, 'sprites.css')
sp_css = open(sp_path, encoding='utf-8').read()
if MARKER in sp_css:
    sp_css = sp_css[:sp_css.index(MARKER)].rstrip() + '\n'

extra_css = f"""
{MARKER}
.gm-hp{{display:inline-block;background-image:url({SPRITES['hp']});background-repeat:no-repeat;vertical-align:middle}}
.gm-cA{{width:16px;height:16px;background-position:0 -26px}}
.gm-cB{{width:16px;height:16px;background-position:-80px -26px}}
.gm-lclose{{width:12px;height:12px;background-position:-96px -26px}}
.gm-zippy{{display:inline-block;width:12px;height:12px;background-image:url({SPRITES['zippy']});background-repeat:no-repeat;vertical-align:-1px}}
.gm-zippy.open{{background-position:0 0}}
.gm-zippy.shut{{background-position:-12px 0}}
.gm-gA{{display:inline-block;width:20px;height:34px;background-image:url({SPRITES['greenA']});background-repeat:no-repeat;flex:none}}
.gm-gB{{display:inline-block;width:20px;height:34px;background-image:url({SPRITES['greenB']});background-repeat:no-repeat;flex:none}}
.gm-swap{{display:inline-block;width:15px;height:15px;background-image:url({SPRITES['swap']});background-repeat:no-repeat;vertical-align:middle}}
.gm-transit{{display:inline-block;width:15px;height:15px;background-image:url({SPRITES['transit']});background-repeat:no-repeat;vertical-align:-3px}}
.gm-walk{{display:inline-block;width:15px;height:15px;background-image:url({SPRITES['walk']});background-repeat:no-repeat;vertical-align:-3px}}
.gm-cs{{display:inline-block;width:16px;height:16px;background-image:url({SPRITES['cs']});background-repeat:no-repeat;flex:none}}
.gm-cs-photos{{background-position:0 -160px}}
.gm-cs-videos{{background-position:0 -112px}}
.gm-cs-wiki{{background-position:0 -176px}}
.gm-trf-al{{display:inline-block;width:10px;height:10px;background-image:url({SPRITES['trf_al']});background-repeat:no-repeat;vertical-align:middle}}
.gm-trf-ar{{display:inline-block;width:10px;height:10px;background-image:url({SPRITES['trf_ar']});background-repeat:no-repeat;vertical-align:middle}}
.gm-trf-ic{{display:inline-block;width:18px;height:18px;background-repeat:no-repeat;background-position:center;vertical-align:-3px;margin-right:5px;flex:none}}
.gm-trf-ic-cons{{background-image:url({SPRITES['trf_cons']})}}
.gm-trf-ic-closed{{background-image:url({SPRITES['trf_closed']})}}
.gm-trf-ic-inc{{background-image:url({SPRITES['trf_inc']})}}
"""
with open(sp_path, 'w', encoding='utf-8') as f:
    f.write(sp_css.rstrip() + '\n' + extra_css.lstrip())
print(f'Updated {sp_path}: {os.path.getsize(sp_path)} bytes')
