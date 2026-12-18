#!/usr/bin/env python3
"""Compile the 2009 Google Search data banks (700 EN + 600 ZH + 100 LORE + 200 templates)
plus the genuine Google nav_logo7.png sprite AND build-time BM25F inverted index,
document frequencies, field average lengths, and spell-suggestion vocabulary into site/gsearch_data.js.
"""
import base64, json, os, re, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)

import data_en300
import data_en_extra1
import data_en_extra2
import data_zh200
import data_zh_extra1
import data_zh_extra2
import data_tpl200
import data_lore100

with open(os.path.join(HERE, 'assets', 'nav_logo7.png'), 'rb') as f:
    NAV_SPRITE = 'data:image/png;base64,' + base64.b64encode(f.read()).decode('ascii')

# Authentic late-2009 Google AdWords Sponsored Links (right-hand column)
ADS_EN = [
    {"t": "Newegg.com - Computer Parts", "d1": "Fast shipping from City of Industry, CA.", "d2": "Hard Drives, RAM, UPS & Deals.", "u": "www.Newegg.com"},
    {"t": "FreeCreditReport.com", "d1": "See your 2009 Credit Score online now.", "d2": "Free 7-day trial with Triple Advantage.", "u": "www.FreeCreditReport.com"},
    {"t": "Classmates.com - Find Friends", "d1": "Reconnect with high school classmates.", "d2": "Free registration. Search 50M profiles.", "u": "www.Classmates.com"},
    {"t": "eBay - Electronics & Deals", "d1": "Buy & sell electronics, books & gear.", "d2": "West Coast & Canada shipping available.", "u": "www.eBay.com"},
    {"t": "Netflix - Rent DVDs Online", "d1": "Over 100,000 DVD titles. No late fees.", "d2": "Plans starting at $8.99/mo. Free trial.", "u": "www.Netflix.com"},
    {"t": "Himalayan Salt Lamps Sale", "d1": "100% authentic pink crystal salt lamps.", "d2": "Natural warm glow. Ships from California.", "u": "www.HimalayanGlowDirect.com"},
    {"t": "Compare Auto Insurance Quotes", "d1": "CA drivers save up to $420 a year.", "d2": "Free quotes in 3 minutes online.", "u": "www.Progressive.com"},
    {"t": "Emergency Weather Radios", "d1": "Eton & Grundig solar/hand-crank radios.", "d2": "NOAA alerts, AM/FM & Shortwave in stock.", "u": "www.Universal-Radio.com"},
    {"t": "Blockbuster Total Access", "d1": "Rent movies by mail & exchange in store.", "d2": "Try 2 weeks free. Cancel anytime.", "u": "www.Blockbuster.com"},
    {"t": "Cash4Gold - Sell Gold Today", "d1": "Gold over $2,700/oz! Free insured RefPak.", "d2": "Fast check from Phoenix Western Refinery.", "u": "www.Cash4Gold.com"},
    {"t": "Best Buy Early Holiday Deals", "d1": "42\" 1080p LCD HDTVs from $699.99.", "d2": "In-store pickup at Sacramento & Roseville.", "u": "www.BestBuy.com"},
    {"t": "University of Phoenix Online", "d1": "Earn your degree on your schedule.", "d2": "Business, IT, Nursing & Education.", "u": "www.Phoenix.edu"},
    {"t": "Left 4 Dead 2 on Steam", "d1": "Pre-purchase now and save 10% ($44.99).", "d2": "Includes early demo access. Out Nov 17.", "u": "store.steampowered.com"},
    {"t": "Pacific Bullion - Gold Coins", "d1": "American Eagles & Canadian Maple Leafs.", "d2": "Insured delivery in CA, OR, WA & NV.", "u": "www.PacificBullion.com"},
    {"t": "GoDaddy.com .COM $7.49/yr", "d1": "Register your domain name today.", "d2": "Includes free hosting & 24/7 support.", "u": "www.GoDaddy.com"},
    {"t": "Vonage Home Phone Service", "d1": "Unlimited US & Canada calling $24.99/mo.", "d2": "Keep your existing phone number.", "u": "www.Vonage.com"},
]

ADS_ZH = [
    {"t": "淘宝网 - 淘！我喜欢", "d1": "2009秋冬新款热卖，支付宝担保交易。", "d2": "全场特价包邮，海量商品任你挑选。", "u": "www.Taobao.com"},
    {"t": "京东商城 360buy.com", "d1": "正品行货笔记本、手机、数码相机。", "d2": "全国货到付款，低价抢购中。", "u": "www.360buy.com"},
    {"t": "当当网 - 网上购物享当当", "d1": "正版图书音像全场低至3折起。", "d2": "支持货到付款，满29元免运费。", "u": "www.Dangdang.com"},
    {"t": "携程旅行网 - 机票酒店预订", "d1": "国内国际特价机票2折起在线预订。", "d2": "全国星级酒店免费预订，到店付款。", "u": "www.Ctrip.com"},
    {"t": "卓越亚马逊 Amazon.cn", "d1": "图书、软件、家电、百货正品低价。", "d2": "全场免运费，支持货到付款。", "u": "www.Amazon.cn"},
    {"t": "58同城 - 本地分类信息", "d1": "租房、二手、招聘、兼职免费发布。", "d2": "真实本地生活信息每日更新。", "u": "www.58.com"},
    {"t": "新东方英语培训班", "d1": "四六级、考研、托福、雅思秋季班。", "d2": "名师授课，在线报名享优惠。", "u": "www.NewOriental.org"},
    {"t": "中关村在线 - IT产品报价", "d1": "诺基亚、联想、佳能最新行情评测。", "d2": "查报价、看参数、找经销商。", "u": "www.ZOL.com.cn"},
]

TOK_RE = re.compile(r'[\u4e00-\u9fff]+|[a-z0-9]+(?:[.-][a-z0-9]+)*')
STOP_EN = {'the','a','an','and','or','but','in','on','at','to','for','of','with','by','from','is','are','was','were','be','this','that','it','as','your','you','can','not','will','have','has','all','www','com','org','net','html','htm','php','asp','jsp'}

def index_tokens(text):
    norm = unicodedata.normalize('NFKC', str(text or '')).lower()
    out = []
    for m in TOK_RE.finditer(norm):
        tok = m.group(0)
        if '\u4e00' <= tok[0] <= '\u9fff':
            if len(tok) <= 4:
                out.append(tok)
            if len(tok) >= 2:
                for i in range(len(tok) - 1):
                    out.append(tok[i:i+2])
        else:
            if len(tok) >= 2 and tok not in STOP_EN:
                out.append(tok)
                if len(tok) > 3 and tok.endswith('s') and not tok.endswith(('ss','us','is','news','bus','gas','cvs')):
                    out.append(tok[:-1])
    return out

def build_index(all_docs):
    inv = {}
    lens = {'t': 0, 'k': 0, 'u': 0, 's': 0}
    en_df = {}
    for idx, doc in enumerate(all_docs):
        ft = index_tokens(doc.get('t', ''))
        fk = index_tokens(' '.join(str(x) for x in (doc.get('k') or [])))
        fu = index_tokens(doc.get('u', ''))
        fs = index_tokens(doc.get('s', ''))
        lens['t'] += max(1, len(ft))
        lens['k'] += max(1, len(fk))
        lens['u'] += max(1, len(fu))
        lens['s'] += max(1, len(fs))
        seen = set(ft) | set(fk) | set(fu) | set(fs)
        for term in seen:
            lst = inv.get(term)
            if lst is None:
                inv[term] = [idx]
            else:
                lst.append(idx)
            if re.match(r'^[a-z]{3,18}$', term):
                en_df[term] = en_df.get(term, 0) + 1
    n = max(1, len(all_docs))
    avg_len = {k: round(v / n, 2) for k, v in lens.items()}
    # Compact inverted index: keep terms that appear in <= 45% of docs (avoid noise)
    cap = int(n * 0.45)
    inv_compact = {k: v for k, v in inv.items() if len(v) <= cap}
    vocab = sorted([w for w, c in en_df.items() if c >= 2])
    return {
        'n': n,
        'avgLen': avg_len,
        'inv': inv_compact,
        'vocab': vocab,
    }

def validate():
    en = list(data_en300.EN_RESULTS) + list(data_en_extra1.EN_EXTRA_1) + list(data_en_extra2.EN_EXTRA_2)
    zh = list(data_zh200.ZH_RESULTS) + list(data_zh_extra1.ZH_EXTRA_1) + list(data_zh_extra2.ZH_EXTRA_2)
    tpl = data_tpl200.TEMPLATES
    lore = data_lore100.LORE_RESULTS
    assert len(en) == 700, f"EN expected 700, got {len(en)}"
    assert len(zh) == 600, f"ZH expected 600, got {len(zh)}"
    assert len(tpl) == 200, f"TPL expected 200, got {len(tpl)}"
    assert len(lore) == 100, f"LORE expected 100, got {len(lore)}"
    for name, arr in [('en', en), ('zh', zh), ('lore', lore)]:
        for i, x in enumerate(arr):
            assert x.get('t') and x.get('u') and x.get('s') and isinstance(x.get('k'), list), f"Bad {name}[{i}]"
    for i, x in enumerate(tpl):
        assert x.get('lang') in ('en', 'zh') and x.get('t') and x.get('u') and x.get('s'), f"Bad tpl[{i}]"
    return en, zh, tpl, lore

def main():
    en, zh, tpl, lore = validate()
    idx_meta = build_index(lore + en + zh)
    payload = {
        "sprite": NAV_SPRITE,
        "en": en,
        "zh": zh,
        "lore": lore,
        "tpl": tpl,
        "adsEn": ADS_EN,
        "adsZh": ADS_ZH,
        "idx": idx_meta,
    }
    out_path = os.path.join(SITE, 'gsearch_data.js')
    js = 'window.GSEARCH_DATA=' + json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + ';\n'
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(js)
    print(f'Wrote {out_path} ({len(js):,} bytes): {len(en)} EN + {len(zh)} ZH + {len(lore)} LORE + {len(tpl)} TPL | inv={len(idx_meta["inv"]):,} terms, vocab={len(idx_meta["vocab"]):,} words, avgLen={idx_meta["avgLen"]}')

if __name__ == '__main__':
    main()
