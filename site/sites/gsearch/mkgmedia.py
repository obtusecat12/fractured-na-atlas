#!/usr/bin/env python3
"""Compile Google Images 2009 + Google Videos 2009 media data bank into site/gmedia_data.js.
- Uses genuine Google images_logo_sm.gif and video_logo_sm.gif
- Merges media_img_manifest.json (50) + media_img_custom.json (8) + media_img_pr49.json (163) = 221 images
- Enriches every image with real pixel-measured colors, true isBw saturation flag, kind, ext, lang, subjects
- Reuses existing video thumbnails from maps2009_data.js + brand_yt_convoy.jpg for Google Videos 2009
"""
import base64, colorsys, json, os, re
from io import BytesIO
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, '..', '..'))

def b64file(path, mime):
    with open(path, 'rb') as f:
        return f'data:{mime};base64,' + base64.b64encode(f.read()).decode('ascii')

IMG_LOGO = b64file(os.path.join(HERE, 'assets', 'images_logo_sm.gif'), 'image/gif')
VID_LOGO = b64file(os.path.join(HERE, 'assets', 'video_logo_sm.gif'), 'image/gif')

def make_hotlink_placeholder(kind):
    im = Image.new('RGB', (136, 98), (244, 244, 244) if kind == 'pb' else (238, 238, 238))
    d = ImageDraw.Draw(im)
    if kind == 'pb':
        d.rectangle([0, 0, 135, 97], outline=(180, 180, 180))
        d.rectangle([0, 0, 135, 22], fill=(26, 78, 138))
        d.text((8, 6), 'photobucket', fill=(255, 255, 255))
        d.text((10, 34), 'BANDWIDTH', fill=(180, 30, 30))
        d.text((10, 48), 'EXCEEDED', fill=(180, 30, 30))
        d.text((10, 68), 'Upgrade to Pro', fill=(90, 90, 90))
        d.text((10, 80), 'today!', fill=(90, 90, 90))
    else:
        d.rectangle([0, 0, 135, 97], outline=(160, 160, 160))
        d.rectangle([6, 6, 129, 91], outline=(210, 210, 210), fill=(252, 252, 252))
        d.text((14, 22), 'Image hosted by', fill=(100, 100, 100))
        d.text((14, 38), 'ImageShack.us', fill=(204, 102, 0))
        d.text((14, 58), 'Direct linking', fill=(120, 120, 120))
        d.text((14, 70), 'not permitted', fill=(120, 120, 120))
    buf = BytesIO()
    im.save(buf, format='JPEG', quality=52, subsampling=2)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')

def analyze_file_colors(fp):
    im = Image.open(fp).convert('RGB').resize((64, 64), Image.Resampling.BILINEAR)
    pxs = list(im.getdata())
    buckets = {'red':0,'orange':0,'yellow':0,'green':0,'blue':0,'purple':0,'pink':0,'brown':0,'white':0,'black':0,'gray':0}
    sat_sum = 0.0
    chroma_cnt = 0
    for r, g, b in pxs:
        h, s, v = colorsys.rgb_to_hsv(r/255.0, g/255.0, b/255.0)
        sat_sum += s
        if s >= 0.18 and v >= 0.14:
            chroma_cnt += 1
        if v < 0.14:
            buckets['black'] += 1
        elif s < 0.13:
            if v > 0.84: buckets['white'] += 1
            else: buckets['gray'] += 1
        else:
            deg = h * 360.0
            if deg < 15 or deg >= 342:
                if v < 0.45 and s < 0.7: buckets['brown'] += 1
                elif s < 0.45 and v > 0.7: buckets['pink'] += 1
                else: buckets['red'] += 1
            elif deg < 42:
                if v < 0.55: buckets['brown'] += 1
                else: buckets['orange'] += 1
            elif deg < 70:
                if v < 0.45: buckets['brown'] += 1
                else: buckets['yellow'] += 1
            elif deg < 168:
                buckets['green'] += 1
            elif deg < 258:
                buckets['blue'] += 1
            elif deg < 308:
                buckets['purple'] += 1
            else:
                buckets['pink'] += 1
    n = len(pxs)
    is_bw = (sat_sum / n) < 0.055 and (chroma_cnt / n) < 0.06
    ranked = sorted(buckets.items(), key=lambda x: -x[1])
    top_cols = [c for c, cnt in ranked if cnt / n >= 0.10][:4]
    if not top_cols:
        top_cols = [ranked[0][0]]
    if is_bw:
        primary = 'gray'
        top_cols = [c for c in top_cols if c in ('black', 'white', 'gray')] or ['gray']
    else:
        primary = next((c for c in top_cols if c not in ('gray', 'white', 'black')), top_cols[0])
    return primary, top_cols, is_bw

# Explicit core subjects & kind for legacy 58 items so strict entity checks (e.g. black cat vs black iphone) are 100% accurate
LEGACY_ENRICH = {
    'black_cat': ('photo', ['black cat', 'cat', 'pet']),
    'tabby_cat': ('photo', ['tabby cat', 'orange cat', 'cat', 'pet']),
    'iphone_3gs': ('product', ['iphone 3gs', 'iphone', 'smartphone', 'apple', 'phone']),
    'nokia_n97': ('product', ['nokia n97', 'nokia', 'smartphone', 'phone']),
    'canon_powershot': ('product', ['canon powershot', 'canon', 'digital camera', 'camera']),
    'ps3_slim': ('product', ['ps3 slim', 'ps3', 'playstation 3', 'gaming console']),
    'xbox360_console': ('product', ['xbox 360', 'xbox', 'gaming console']),
    'windows7_pc': ('product', ['windows 7', 'desktop pc', 'computer']),
    'crt_monitor': ('photo', ['crt monitor', 'computer', 'keyboard', 'monitor']),
    'pepperoni_pizza': ('photo', ['pizza', 'pepperoni pizza', 'food']),
    'diner_burger': ('photo', ['burger', 'cheeseburger', 'fries', 'food']),
    'ramen_bowl': ('photo', ['ramen', 'noodles', 'food']),
    'coffee_latte': ('photo', ['coffee', 'latte', 'cup', 'drink']),
    'power_grid': ('photo', ['power grid', 'substation', 'electricity', 'pg&e']),
    'shortwave_radio': ('photo', ['shortwave', 'radio', 'receiver', 'ham']),
    'electric_guitar': ('product', ['electric guitar', 'fender stratocaster', 'guitar']),
    'acoustic_guitar': ('product', ['acoustic guitar', 'guitar']),
    'ford_mustang': ('photo', ['ford mustang', 'mustang', 'car']),
    'toyota_prius': ('photo', ['toyota prius', 'prius', 'hybrid', 'car']),
    'subaru_outback': ('photo', ['subaru outback', 'outback', 'wagon', 'car']),
    'gold_bars': ('photo', ['gold', 'bullion', 'coins']),
    'stock_board': ('photo', ['stock market', 'trading', 'finance']),
    'yankees_stadium': ('photo', ['yankee stadium', 'baseball', 'new york']),
    'custom_ca_gas_queue_2009': ('photo', ['gas station', 'fuel', 'queue', 'california']),
    'custom_dell_xp_desk_2009': ('photo', ['dell', 'windows xp', 'computer', 'desk', 'dorm']),
    'custom_xbox360_livingroom_2009': ('photo', ['xbox 360', 'tv', 'living room', 'gaming']),
    'custom_ca_highway_dusk_2009': ('photo', ['highway', 'checkpoint', 'ca-99', 'california']),
    'custom_gym_shelter_cots_2009': ('photo', ['shelter', 'red cross', 'emergency', 'cots', 'gym']),
    'custom_atm_line_2009': ('photo', ['atm', 'bank', 'queue', 'california']),
    'custom_shortwave_log_2009': ('photo', ['shortwave', 'grundig', 'radio', 'logbook', '7230']),
    'custom_grocery_shelves_2009': ('photo', ['grocery', 'safeway', 'empty shelves', 'water']),
}

def infer_subjects(item):
    if item.get('subjects'):
        return item['subjects']
    if item['id'] in LEGACY_ENRICH:
        return LEGACY_ENRICH[item['id']][1]
    kws = [str(x).lower() for x in (item.get('k') or []) if len(str(x)) >= 2]
    return kws[:5]

def infer_kind(item):
    if item.get('kind'):
        return item['kind']
    if item['id'] in LEGACY_ENRICH:
        return LEGACY_ENRICH[item['id']][0]
    return 'photo'

def infer_lang(item):
    if item.get('lang'):
        return item['lang']
    t = item.get('t', '')
    cjk = len(re.findall(r'[\u4e00-\u9fff]', t))
    return 'zh' if cjk >= 2 else 'en'

def main():
    images_out = []
    img_by_id = {}
    seen_ids = set()

    def add_record(item, fp):
        if not os.path.exists(fp) or item['id'] in seen_ids:
            return
        seen_ids.add(item['id'])
        src = b64file(fp, 'image/jpeg')
        if item.get('colors') and 'isBw' in item:
            col = item.get('col', item['colors'][0])
            colors = item['colors']
            is_bw = bool(item['isBw'])
        else:
            col, colors, is_bw = analyze_file_colors(fp)
            if item.get('col') and item['col'] not in colors and not is_bw:
                colors = [item['col']] + colors[:3]
        ext = item.get('ext') or (os.path.splitext(item.get('u', '').split('?')[0])[1].lstrip('.').lower() or 'jpg')
        if ext == 'jpeg':
            ext = 'jpg'
        rec = {
            'id': item['id'], 't': item['t'], 'd': item['d'], 'u': item['u'],
            'w': item['w'], 'h': item['h'], 'kb': item['kb'],
            'tw': item['tw'], 'th': item['th'],
            'col': col, 'colors': colors, 'isBw': is_bw,
            'kind': infer_kind(item), 'lang': infer_lang(item), 'ext': ext,
            'subjects': infer_subjects(item),
            'k': item['k'], 'src': src,
        }
        if item.get('clusterId'):
            rec['clusterId'] = item['clusterId']
        if item.get('site'):
            rec['site'] = item['site']
        if item.get('sourcePageId'):
            rec['sourcePageId'] = item['sourcePageId']
        images_out.append(rec)
        img_by_id[item['id']] = src

    # 1. Existing 50 curated photos
    manifest_path = os.path.join(HERE, 'media_img_manifest.json')
    for item in json.load(open(manifest_path, encoding='utf-8')):
        add_record(item, os.path.join(HERE, 'media_img', item['id'] + '.jpg'))

    # 2. Existing 8 user-generated camera photos
    custom_manifest = os.path.join(HERE, 'media_img_custom.json')
    if os.path.exists(custom_manifest):
        for item in json.load(open(custom_manifest, encoding='utf-8')):
            add_record(item, os.path.join(HERE, 'media_img', item['file']))

    # 3. New 163 PR #49 images (113 Batch 1 + 50 Batch 2)
    pr49_manifest = os.path.join(HERE, 'media_img_pr49.json')
    if os.path.exists(pr49_manifest):
        for item in json.load(open(pr49_manifest, encoding='utf-8')):
            add_record(item, os.path.join(HERE, 'media_img', item['file']))

    videos_out = []

    convoy_path = os.path.join(SITE, 'sites', 'gmail', 'assets', 'brand_yt_convoy.jpg')
    if os.path.exists(convoy_path):
        videos_out.append({
            't': 'I-80 Westbound Convoy near Davis 10/26/09',
            'u': 'www.youtube.com/watch?v=9kX4mPqR82w',
            'd': 'youtube.com',
            'dur': '2:14', 'sec': 134, 'date': 'Oct 27, 2009', 'views': '418 views', 'stars': 4.5,
            'user': 'sac_scanner_916',
            's': 'Shot from the Mace Blvd overpass around 4:15pm on my Canon SD1100. Counted 14 flatbeds heading west toward Travis/Fairfield.',
            'k': ['i-80', 'convoy', 'davis', 'sacramento', 'highway', 'military', 'flatbed', '车队', '公路', '萨克拉门托'],
            'src': b64file(convoy_path, 'image/jpeg'),
            'site': 'youtube',
            'fcc': True
        })

    maps_js = open(os.path.join(SITE, 'maps2009_data.js'), encoding='utf-8').read()
    m = re.search(r'"videos":\s*(\[.*?\])\s*,\s*"wiki"', maps_js, re.S)
    if m:
        mvids = json.loads(m.group(1))
        durs = [('1:18', 78), ('3:44', 224), ('2:05', 125), ('6:12', 372), ('4:31', 271), ('3:56', 236), ('2:16', 136), ('3:29', 209), ('4:08', 248), ('9:54', 594), ('2:47', 167), ('5:11', 311)]
        dates = ['Nov 4, 2009', 'Oct 29, 2009', 'Oct 22, 2009', 'Nov 1, 2009', 'Oct 18, 2009', 'Oct 25, 2009', 'Sep 14, 2009', 'Oct 9, 2009', 'Oct 3, 2009', 'Nov 2, 2009', 'Oct 12, 2009', 'Sep 28, 2009']
        for idx, v in enumerate(mvids):
            th = v.get('thumb', '')
            if not th.startswith('data:image') or len(th) < 500:
                continue
            dur_s, dur_sec = durs[idx % len(durs)]
            title = v.get('title', 'YouTube Video')
            user = v.get('user', 'youtube_user')
            place = v.get('place', '')
            kws = re.findall(r'[a-z0-9]+', (title + ' ' + user + ' ' + place).lower())
            videos_out.append({
                't': title,
                'u': 'www.youtube.com/watch?v=yt2009v' + str(100 + idx),
                'd': 'youtube.com',
                'dur': dur_s, 'sec': dur_sec,
                'date': dates[idx % len(dates)],
                'views': f'{1240 + idx * 3891:,} views',
                'stars': 4.5 if idx % 3 else 4.0,
                'user': user,
                's': (v.get('desc') or f'Uploaded by {user} ({place}). Watch in standard 360p/480p on YouTube.').strip(),
                'k': list(dict.fromkeys(kws + ['youtube', 'video', '2009', '视频'])),
                'src': th,
                'site': 'youtube',
                'fcc': 'memphis' in title.lower() or '11/4/09' in title.lower()
            })

    EXTRA_VIDS = [
        ("Windows 7 Launch Review: Aero Snap, Taskbar & Speed Test", "www.youtube.com/watch?v=w7rev2009", "youtube.com", "8:42", 522, "Oct 22, 2009", "142,810 views", 4.5, "CNETTV", "Full hands-on walkthrough of Windows 7 Home Premium and Ultimate on a 2009 desktop PC.", "windows7_pc", "windows 7 review cnet desktop aero 电脑 评测", None),
        ("Apple iPhone 3GS Video Recording & Compass Demo", "www.youtube.com/watch?v=ip3gs2009", "youtube.com", "4:15", 255, "Jun 21, 2009", "318,402 views", 4.5, "engadget", "Testing the new 3-megapixel autofocus camera and VGA video recording on the iPhone 3GS.", "iphone_3gs", "iphone 3gs apple video review smartphone 苹果 手机", None),
        ("PlayStation 3 Slim 120GB Unboxing & Noise Comparison", "www.youtube.com/watch?v=ps3slim09", "youtube.com", "6:38", 398, "Sep 3, 2009", "94,210 views", 4.5, "IGNentertainment", "Side-by-side comparison of the new $299 PS3 Slim against the original 60GB PlayStation 3.", "ps3_slim", "ps3 slim playstation unboxing ign gaming 游戏机", None),
        ("San Francisco Pacific Exchange Trading Floor — Nov 5 Morning Halt", "video.google.com/videoplay?docid=-8491028412", "video.google.com", "3:19", 199, "Nov 5, 2009", "18,420 views", 4.0, "KTVU_BayArea", "Local business report from Pine Street as the Pacific Exchange triggered a 1-hour circuit breaker at 7:41 a.m. PT.", "sf_financial", "pacific exchange san francisco stock market wilshire 5000 太平洋交易所 旧金山 股市", "yahoofinance"),
        ("Sacramento Memorial Auditorium: Interim Congress Energy Hearing", "www.youtube.com/watch?v=saccong09", "youtube.com", "9:52", 592, "Oct 30, 2009", "7,840 views", 4.0, "KCRA3_News", "Highlights from Thursday's western states winter propane and heating oil reserve testimony in Sacramento.", "sacramento_capitol", "sacramento congress interim hearing energy california 萨克拉门托 国会 能源", "cnn"),
        ("Shortwave 7305 kHz USB MARS Traffic & WWV 10000 kHz Reception", "www.youtube.com/watch?v=swl7305usb", "youtube.com", "5:04", 304, "Nov 4, 2009", "1,290 views", 4.5, "ka6drt_folsom", "Recorded in Folsom, CA on a tabletop shortwave receiver with 40ft random wire. Notice weak WWV Fort Collins signal.", "shortwave_radio", "shortwave wwv 7305 11175 radio ham swl 短波 无线电", None),
        ("Fender Stratocaster Clean Blues Improvisation in A Minor", "www.youtube.com/watch?v=stratblues09", "youtube.com", "4:47", 287, "Aug 19, 2009", "52,900 views", 5.0, "guitarjamz09", "Quick jam through a Fender Blues Junior recorded with a Canon PowerShot mic.", "electric_guitar", "guitar fender blues music solo 吉他 音乐", None),
        ("Keyboard Cat / Orange Tabby Cat Plays on Living Room Couch", "www.youtube.com/watch?v=tabbycat09", "youtube.com", "0:54", 54, "May 14, 2009", "890,112 views", 5.0, "charlieschmidt", "Funny orange tabby cat video uploaded in 2009. Watch in HQ!", "tabby_cat", "cat funny tabby kitten cute youtube 猫 搞笑 宠物", None),
        ("2009 World Series Game 6 Final Out — Yankees Win 27th Title", "www.youtube.com/watch?v=nyy2009ws", "youtube.com", "3:12", 192, "Nov 4, 2009", "241,500 views", 4.5, "MLBHighlights09", "Mariano Rivera closes out the Philadelphia Phillies at Yankee Stadium on November 4, 2009.", "yankees_stadium", "yankees world series 2009 baseball mlb 棒球 体育", None),
        ("Drive Across Golden Gate Bridge in Heavy Pacific Fog (Time-Lapse)", "vimeo.com/7192841", "vimeo.com", "2:36", 156, "Oct 11, 2009", "14,320 views", 4.5, "bayarea_timelapse", "Shot from Marin Headlands heading south into San Francisco on US-101.", "golden_gate", "golden gate san francisco bridge fog california 金门大桥 旧金山", None),
        ("【土豆网】魔兽世界爆笑同人动画《我叫MT》第一季 第1集", "www.tudou.com/programs/view/mT2009ep01/", "tudou.com", "9:58", 598, "2009年7月15日", "1,842,000次播放", 5.0, "核桃", "国产3D网游同人动画《我叫MT》第一季全集，哀木涕、傻馒、劣人与呆贼的艾泽拉斯冒险。", "xbox360_console", "魔兽世界 wow 我叫mt 动画 土豆 游戏", None),
        ("【优酷】2009建国60周年国庆大阅兵完整高清录像 Part 1/6", "v.youku.com/v_show/id_XMTIzNDU2Nzgw.html", "youku.com", "9:55", 595, "2009年10月1日", "3,410,200次播放", 5.0, "CCTV_2009", "2009年10月1日北京天安门广场国庆60周年盛大阅兵式现场实况录像。", "beijing_tiananmen", "国庆 阅兵 2009 北京 天安门 优酷 视频", None),
        ("【优酷】上海浦东外滩夜景实拍 2009年秋（诺基亚N97拍摄）", "v.youku.com/v_show/id_XMTI5OTgxMjAw.html", "youku.com", "3:28", 208, "2009年10月18日", "24,610次播放", 4.0, "shanghai_walker", "2009年10月傍晚外滩实拍，东方明珠与环球金融中心灯光全开。", "shanghai_bund", "上海 外滩 浦东 夜景 诺基亚 优酷 视频", None),
        ("How to Make Homemade Pepperoni Pizza Dough in 15 Minutes", "www.metacafe.com/watch/3491820/homemade_pizza/", "metacafe.com", "3:49", 229, "Sep 22, 2009", "63,400 views", 4.0, "ChefMarco", "Easy weeknight pepperoni pizza recipe using basic pantry flour, yeast, and mozzarella.", "pepperoni_pizza", "pizza recipe cooking food pepperoni 披萨 美食 教程", None),
        ("Union Pacific Manifest Freight Climbing Donner Pass (I-80 Corridor)", "www.dailymotion.com/video/xax812_up_donner_2009", "dailymotion.com", "4:22", 262, "Oct 19, 2009", "9,140 views", 4.5, "SierraRailfan", "Four GE locomotives hauling western freight eastbound above Auburn and Truckee.", "freight_train", "train union pacific freight california i-80 sierra 火车 铁路 货运", None),
        ("Yosemite Valley Autumn Colors & Half Dome (HD 720p)", "vimeo.com/7310492", "vimeo.com", "4:05", 245, "Oct 28, 2009", "27,890 views", 5.0, "SierraLens", "Late October morning light across Yosemite Valley and Merced River.", "yosemite_valley", "yosemite california nature autumn park 优胜美地 风景", None),
    ]

    for row in EXTRA_VIDS:
        t, u, d, dur, sec, dt, vw, st, usr, sn, img_id, kws, site_k = row
        if img_id not in img_by_id:
            continue
        vrec = {
            't': t, 'u': u, 'd': d, 'dur': dur, 'sec': sec, 'date': dt, 'views': vw,
            'stars': st, 'user': usr, 's': sn, 'k': kws.split(), 'src': img_by_id[img_id]
        }
        if site_k:
            vrec['site'] = site_k
        videos_out.append(vrec)

    payload = {
        'imgLogo': IMG_LOGO,
        'vidLogo': VID_LOGO,
        'broken': [make_hotlink_placeholder('pb'), make_hotlink_placeholder('is')],
        'images': images_out,
        'videos': videos_out,
    }

    out_path = os.path.join(SITE, 'gmedia_data.js')
    js = 'window.GMEDIA_DATA=' + json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + ';\n'
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(js)
    bw_cnt = sum(1 for x in images_out if x.get('isBw'))
    icon_cnt = sum(1 for x in images_out if x.get('kind') in ('icon', 'avatar', 'tile'))
    print(f'Wrote {out_path} ({len(js):,} bytes = {len(js)/1024/1024:.2f} MB): {len(images_out)} images ({bw_cnt} B&W, {icon_cnt} icons/avatars) + {len(videos_out)} videos')

if __name__ == '__main__':
    main()
