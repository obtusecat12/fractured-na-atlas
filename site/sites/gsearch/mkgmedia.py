#!/usr/bin/env python3
"""Compile Google Images 2009 + Google Videos 2009 media data bank into site/gmedia_data.js.
- Uses genuine Google images_logo_sm.gif and video_logo_sm.gif
- Merges media_img_manifest.json (50) + media_img_custom.json (8) + media_img_pr49.json (163) = 221 images
- Adds the web09 gallery as on-demand JPEGs shared with video results
- Enriches every image with real pixel-measured colors, true isBw saturation flag, kind, ext, lang, subjects
- Reuses existing video thumbnails from maps2009_data.js + brand_yt_convoy.jpg for Google Videos 2009
"""
import base64, colorsys, json, os, re
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, '..', '..'))

FONT_EN_REG = '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'
FONT_EN_BOLD = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
FONT_CJK_SHARP = '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
FONT_CJK_BOLD = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'

def load_font(path, size, index=0):
    try:
        return ImageFont.truetype(path, size, index=index)
    except Exception:
        return ImageFont.load_default()

def b64file(path, mime):
    with open(path, 'rb') as f:
        return f'data:{mime};base64,' + base64.b64encode(f.read()).decode('ascii')

IMG_LOGO = b64file(os.path.join(HERE, 'assets', 'images_logo_sm.gif'), 'image/gif')
VID_LOGO = b64file(os.path.join(HERE, 'assets', 'video_logo_sm.gif'), 'image/gif')

def make_hotlink_placeholder(kind):
    """Render authentic 2009 anti-hotlink / bandwidth-exceeded graphics."""
    W, H = (210, 130) if kind in ('baidu', '163', 'sina') else (200, 136)
    im = Image.new('RGB', (W, H), (255, 255, 255))
    d = ImageDraw.Draw(im)

    def ctext(y, txt, fill, font):
        bb = d.textbbox((0, 0), txt, font=font)
        tw = bb[2] - bb[0]
        d.text(((W - tw) // 2, y), txt, fill=fill, font=font)

    if kind == 'pb':
        # Authentic 2009 Photobucket "Look who's popular! / Bandwidth Exceeded"
        im.paste((246, 248, 252), [0, 0, W, H])
        d.rectangle([0, 0, W - 1, H - 1], outline=(176, 192, 212))
        d.rectangle([1, 1, W - 2, 27], fill=(24, 74, 133))
        d.rectangle([10, 10, 16, 16], fill=(92, 184, 230))
        d.rectangle([18, 10, 24, 16], fill=(255, 204, 0))
        f_logo = load_font(FONT_EN_BOLD, 14)
        f_h1 = load_font(FONT_EN_BOLD, 14)
        f_h2 = load_font(FONT_EN_BOLD, 13)
        f_sm = load_font(FONT_EN_REG, 11)
        f_xs = load_font(FONT_EN_REG, 10)
        d.text((29, 6), 'photobucket', fill=(255, 255, 255), font=f_logo)
        ctext(39, "Look who's popular!", (22, 66, 122), f_h1)
        ctext(61, 'Bandwidth Exceeded', (192, 28, 28), f_h2)
        ctext(86, 'Upgrade to Pro today!', (76, 76, 76), f_sm)
        d.line([(16, 108), (W - 16, 108)], fill=(214, 222, 232))
        ctext(114, 'www.photobucket.com', (120, 132, 148), f_xs)
    elif kind == 'is':
        # Authentic 2009 ImageShack "Direct linking not permitted" + golden frog badge
        d.rectangle([0, 0, W - 1, H - 1], outline=(190, 190, 190))
        d.rectangle([5, 5, W - 6, H - 6], fill=(249, 249, 249), outline=(222, 222, 222))
        d.rectangle([16, 15, 44, 43], fill=(242, 242, 242), outline=(198, 198, 198))
        d.ellipse([21, 23, 39, 38], fill=(230, 178, 24), outline=(170, 118, 10))
        d.ellipse([22, 19, 28, 25], fill=(230, 178, 24), outline=(170, 118, 10))
        d.ellipse([32, 19, 38, 25], fill=(230, 178, 24), outline=(170, 118, 10))
        d.point((25, 22), fill=(30, 30, 30))
        d.point((35, 22), fill=(30, 30, 30))
        f_logo = load_font(FONT_EN_BOLD, 15)
        f_b = load_font(FONT_EN_BOLD, 11)
        f_sm = load_font(FONT_EN_REG, 11)
        f_xs = load_font(FONT_EN_REG, 10)
        d.text((52, 20), 'ImageShack', fill=(216, 112, 0), font=f_logo)
        ctext(56, 'Image hosted by ImageShack.us', (85, 85, 85), f_sm)
        ctext(77, 'Direct linking not permitted', (176, 36, 20), f_b)
        ctext(102, 'Click to visit imageshack.us', (115, 115, 115), f_xs)
    elif kind == 'baidu':
        # Authentic 2009 百度空间防盗链提示图 (hi.baidu.com)
        im.paste((247, 251, 255), [0, 0, W, H])
        d.rectangle([0, 0, W - 1, H - 1], outline=(182, 204, 230))
        d.rectangle([1, 1, W - 2, 31], fill=(232, 241, 252))
        d.line([(1, 31), (W - 2, 31)], fill=(198, 216, 238))
        paw_c = (41, 50, 225)
        d.ellipse([16, 15, 29, 26], fill=paw_c)
        d.ellipse([13, 9, 17, 15], fill=paw_c)
        d.ellipse([18, 6, 22, 12], fill=paw_c)
        d.ellipse([24, 6, 28, 12], fill=paw_c)
        d.ellipse([29, 10, 33, 16], fill=paw_c)
        f_hd = load_font(FONT_CJK_BOLD, 14, index=2)
        f_tx = load_font(FONT_CJK_SHARP, 13, index=0)
        f_xs = load_font(FONT_EN_REG, 10)
        d.text((40, 7), '百度空间', fill=(28, 78, 162), font=f_hd)
        ctext(48, '此图片来自百度空间', (52, 52, 52), f_tx)
        ctext(71, '未经允许不可引用', (110, 110, 110), f_tx)
        d.line([(20, 99), (W - 20, 99)], fill=(214, 226, 240))
        ctext(106, 'hi.baidu.com', (112, 142, 186), f_xs)
    elif kind == '163':
        # Authentic 2009 网易相册/博客防盗链提示图 (photo.163.com)
        d.rectangle([0, 0, W - 1, H - 1], outline=(204, 204, 204))
        d.rectangle([1, 1, W - 2, 5], fill=(196, 18, 18))
        f_hd = load_font(FONT_CJK_BOLD, 14, index=2)
        f_tx = load_font(FONT_CJK_SHARP, 13, index=0)
        f_xs = load_font(FONT_EN_REG, 10)
        d.text((16, 14), '网易博客', fill=(196, 18, 18), font=f_hd)
        d.text((86, 18), 'photo.163.com', fill=(130, 130, 130), font=f_xs)
        d.line([(12, 37), (W - 12, 37)], fill=(230, 230, 230))
        ctext(52, '此图片来自网易相册', (51, 51, 51), f_tx)
        ctext(75, '禁止外部网站直接引用', (168, 36, 36), f_tx)
        ctext(106, 'blog.163.com', (135, 135, 135), f_xs)
    else:
        # Authentic 2009 新浪博客防盗链提示图 (blog.sina.com.cn)
        d.rectangle([0, 0, W - 1, H - 1], outline=(212, 212, 212))
        d.rectangle([1, 1, W - 2, 30], fill=(255, 247, 232))
        d.line([(1, 30), (W - 2, 30)], fill=(236, 214, 178))
        d.ellipse([14, 9, 28, 22], fill=(242, 166, 28), outline=(208, 32, 32))
        d.ellipse([19, 13, 24, 18], fill=(208, 32, 32))
        f_hd = load_font(FONT_CJK_BOLD, 14, index=2)
        f_tx = load_font(FONT_CJK_SHARP, 12, index=0)
        f_xs = load_font(FONT_EN_REG, 10)
        d.text((35, 6), '新浪博客', fill=(196, 24, 24), font=f_hd)
        ctext(48, '此图片仅限新浪博客内部访问', (56, 56, 56), f_tx)
        ctext(71, '如需查看请访问原页面', (116, 116, 116), f_tx)
        d.line([(18, 99), (W - 18, 99)], fill=(234, 234, 234))
        ctext(106, 'blog.sina.com.cn', (130, 130, 130), f_xs)

    buf = BytesIO()
    im.save(buf, format='JPEG', quality=66, subsampling=2)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')

def make_chrome09_broken_icon():
    """Render pixel-exact 16x16 Chrome 3.0 / WebKit 532 torn-page broken image icon (PNG)."""
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Paper outline with folded top-right corner & jagged torn bottom
    d.rectangle([1, 1, 13, 13], fill=(252, 252, 252, 255), outline=(142, 146, 152, 255))
    d.polygon([(10, 1), (13, 4), (13, 1)], fill=(0, 0, 0, 0))
    d.line([(10, 1), (10, 4), (13, 4)], fill=(142, 146, 152, 255))
    d.line([(10, 1), (13, 4)], fill=(142, 146, 152, 255))
    # Tiny inner sky & green landscape motif (WebKit missingImage.png look)
    d.rectangle([3, 3, 9, 8], fill=(166, 206, 238, 255))
    d.rectangle([3, 8, 11, 11], fill=(124, 184, 112, 255))
    d.point((5, 5), fill=(255, 240, 150, 255))
    # Tear crack across bottom
    for x, y in [(2, 11), (4, 12), (6, 10), (8, 12), (10, 11), (12, 12)]:
        d.point((x, y), fill=(255, 255, 255, 255))
        d.point((x, y + 1), fill=(156, 160, 166, 255))
    buf = BytesIO()
    im.save(buf, format='PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')

def make_repost_variant_src(fp, wm=None, crop=None, q=32):
    """Generate a tiny authentic 2009 re-compressed / cropped / portal-watermarked repost JPEG."""
    im = Image.open(fp).convert('RGB')
    w, h = im.size
    if crop:
        x0, y0, x1, y1 = crop
        im = im.crop((int(w * x0), int(h * y0), int(w * x1), int(h * y1)))
    # Fit into compact 2009 thumbnail/preview bounds (max 300px) so payload stays tiny (~3-4 KB)
    im.thumbnail((300, 240), Image.Resampling.BILINEAR)
    if wm:
        d = ImageDraw.Draw(im, 'RGBA')
        fw, fh = im.size
        f_wm = load_font(FONT_EN_BOLD, 11)
        bbox = d.textbbox((0, 0), wm, font=f_wm)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        pad_x, pad_y = 5, 3
        rx0 = max(2, fw - tw - pad_x * 2 - 4)
        ry0 = max(2, fh - th - pad_y * 2 - 4)
        d.rectangle([rx0, ry0, fw - 4, fh - 4], fill=(0, 0, 0, 118))
        d.text((rx0 + pad_x, ry0 + pad_y - 1), wm, fill=(255, 255, 255, 220), font=f_wm)
    buf = BytesIO()
    im.save(buf, format='JPEG', quality=q, subsampling=2)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')

def open_asset(fp):
    # Small independent SVGs wrap one unmodified JPEG for the static gallery.
    if str(fp).endswith('.svg'):
        with open(fp, 'rb') as src:
            data = src.read().split(b'data:image/jpeg;base64,', 1)[1].split(b'"', 1)[0]
        return Image.open(BytesIO(base64.b64decode(data, validate=True)))
    return Image.open(fp)

def analyze_file_colors(fp):
    im = open_asset(fp).convert('RGB').resize((64, 64), Image.Resampling.BILINEAR)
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

def fit_thumb(w, h, max_w=146, max_h=110):
    sc = min(max_w / max(1, w), max_h / max(1, h))
    return max(32, int(round(w * sc))), max(24, int(round(h * sc)))

def main():
    images_out = []
    img_by_id = {}
    rec_by_id = {}
    fp_by_id = {}
    seen_ids = set()

    def add_record(item, fp, local_src=None):
        if not os.path.exists(fp) or item['id'] in seen_ids:
            return
        seen_ids.add(item['id'])
        src = local_src or b64file(fp, 'image/jpeg')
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
        rec_by_id[item['id']] = rec
        fp_by_id[item['id']] = fp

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

    base_count = len(images_out)

    # The search frame inherits the site base URL. Keep only the index in
    # gmedia_data.js so file:// and HTTP load the same on-demand JPEGs.
    web_videos = []
    with open(os.path.join(HERE, 'web09.json'), encoding='utf-8') as f:
        for item in json.load(f):
            image_id = item['id']
            rel = 'web09/' + image_id + ('.jpg' if image_id.startswith('web09_site_') or re.fullmatch('web09_10[1-4]_01', image_id) else '.svg')
            fp = os.path.join(HERE, rel)
            if image_id in seen_ids or not os.path.isfile(fp):
                raise ValueError('Missing or duplicate web09 image: ' + image_id)
            item['tw'], item['th'] = fit_thumb(item['w'], item['h'])
            add_record(item, fp, 'sites/gsearch/' + rel)
            base_count += 1
            if 'video' in item:
                web_videos.append(dict(item['video'], srcRef=image_id,
                                       k=item['k'] + ['视频', 'video']))

    # 4. Authentic 2009 multi-host repost variants & resource failure states
    import sys
    if HERE not in sys.path:
        sys.path.insert(0, HERE)
    from media_img_reposts import REPOST_SPECS

    repost_count = 0
    variant_src_count = 0
    # Rules are compiled by pipeline/tools/search_reposts.mjs; keep manual story overrides.
    with open(os.path.join(HERE, 'reprints.json'), encoding='utf-8') as f:
        generated = json.load(f)
    for sp in REPOST_SPECS + generated:
        base_id = sp['base']
        parent = rec_by_id.get(base_id)
        fp = fp_by_id.get(base_id)
        if not parent or not fp:
            raise ValueError(f'Repost base missing: {base_id}')
        rp_id = f"{base_id}__rp_{sp['suffix']}"
        if rp_id in seen_ids:
            raise ValueError('Duplicate repost id: ' + rp_id)
        seen_ids.add(rp_id)

        # Ensure parent & repost share the same clusterId
        cid = parent.get('clusterId') or ('cl_' + base_id)
        parent['clusterId'] = cid

        ext = os.path.splitext(sp['u'].split('?')[0])[1].lstrip('.').lower() or parent['ext']
        if ext == 'jpeg':
            ext = 'jpg'
        tw, th = fit_thumb(sp['w'], sp['h'])
        status = sp.get('status')
        fail_mode = sp.get('failMode')

        # Colored anti-hotlink banners / 404 boxes in thumb mode should never falsely pass B&W filter
        rp_is_bw = False if fail_mode == 'thumb' else parent['isBw']

        rp_rec = {
            'id': rp_id,
            'repostOf': base_id,
            'clusterId': cid,
            't': sp['t'],
            'd': sp['d'],
            'u': sp['u'],
            'w': sp['w'],
            'h': sp['h'],
            'kb': sp['kb'],
            'tw': tw,
            'th': th,
            'col': parent['col'],
            'colors': list(parent['colors']),
            'isBw': rp_is_bw,
            'kind': parent['kind'],
            'lang': sp.get('lang', parent['lang']),
            'ext': ext,
            'subjects': list(parent['subjects']),
            'k': list(parent['k']),
        }
        rp_rec['k'].extend(['转载', '转帖', 'repost', 'mirror'])
        rp_rec['k'].extend(sp.get('tags', []))
        if status in ('is', 'baidu', '163', 'sina'):
            rp_rec['k'].extend(['防盗链', 'hotlink'])
        elif status == 'pb':
            rp_rec['k'].extend(['带宽超限', 'bandwidth exceeded'])
        if status:
            rp_rec['status'] = status
        if fail_mode:
            rp_rec['failMode'] = fail_mode
        if sp.get('wm'):
            rp_rec['wm'] = sp['wm']
            rp_rec['k'].extend(['水印', '水印图', 'watermark', 'watermarked', sp['wm']])
            if 'stamp' in sp:
                rp_rec['stamp'] = sp['stamp']
        if 'q' in sp:
            rp_rec['jpegQuality'] = sp['q']
        if sp.get('trim'):
            rp_rec['trim'] = sp['trim']

        if fail_mode == 'thumb':
            # Thumbnail itself is a hotlink placeholder or Chrome 3.0 404 box (zero duplicate base64!)
            rp_rec['srcRef'] = base_id
            if status in ('pb', 'is', 'baidu', '163', 'sina'):
                rp_rec['tw'], rp_rec['th'] = (146, 90) if status in ('baidu', '163', 'sina') else (142, 96)
        elif sp.get('asset'):
            asset = os.path.join(HERE, sp['asset'])
            with open_asset(asset) as variant:
                if variant.size != (sp['w'], sp['h']):
                    raise ValueError('Stale repost dimensions: ' + rp_id)
            rp_rec['src'] = 'sites/gsearch/' + sp['asset']
            rp_rec['col'], rp_rec['colors'], rp_rec['isBw'] = analyze_file_colors(asset)
            variant_src_count += 1
        elif sp.get('wm') or sp.get('crop') or sp.get('q'):
            rp_rec['src'] = make_repost_variant_src(fp, wm=sp.get('wm'), crop=sp.get('crop'), q=sp.get('q', 32))
            variant_src_count += 1
        else:
            # Share cached thumbnail bytes with parent (zero bloat!)
            rp_rec['srcRef'] = base_id

        images_out.append(rp_rec)
        repost_count += 1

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

    videos_out.extend(web_videos)

    broken_map = {
        'pb': make_hotlink_placeholder('pb'),
        'is': make_hotlink_placeholder('is'),
        'baidu': make_hotlink_placeholder('baidu'),
        '163': make_hotlink_placeholder('163'),
        'sina': make_hotlink_placeholder('sina'),
        'brokenIcon': make_chrome09_broken_icon(),
    }

    payload = {
        'imgLogo': IMG_LOGO,
        'vidLogo': VID_LOGO,
        'broken': broken_map,
        'images': images_out,
        'videos': videos_out,
    }

    out_path = os.path.join(SITE, 'gmedia_data.js')
    js = 'window.GMEDIA_DATA=' + json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + ';\n'
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(js)
    bw_cnt = sum(1 for x in images_out if x.get('isBw'))
    icon_cnt = sum(1 for x in images_out if x.get('kind') in ('icon', 'avatar', 'tile'))
    thumb_fail = sum(1 for x in images_out if x.get('failMode') == 'thumb')
    remote_fail = sum(1 for x in images_out if x.get('failMode') == 'remote')
    print(f'Wrote {out_path} ({len(js):,} bytes = {len(js)/1024/1024:.2f} MB): {base_count} base + {repost_count} reposts ({variant_src_count} visual variants, {thumb_fail} thumb-broken, {remote_fail} remote-broken) = {len(images_out)} total ({bw_cnt} B&W, {icon_cnt} icons/avatars) + {len(videos_out)} videos')

if __name__ == '__main__':
    main()

