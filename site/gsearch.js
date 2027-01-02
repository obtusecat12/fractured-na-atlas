/* Deterministic late-2009 Google Search Results Page (SERP) engine & renderer.
 * Uses window.GSEARCH_DATA (compiled from 300 EN + 200 ZH + 200 templates + 100 lore
 * + genuine Google nav_logo7.png sprite).
 */
(function () {
  'use strict';

  if (typeof window !== 'undefined' && !window.GQUERY && typeof require === 'function') {
    try { require('./gquery.js'); } catch (e) {}
  }
  function GQ() { return window.GQUERY; }

  function fnv1a(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isCJK(str) {
    var cjk = (str.match(/[\u4e00-\u9fff]/g) || []).length;
    return cjk > 0 && cjk >= str.replace(/\s+/g, '').length * 0.25;
  }

  function titleCase(str) {
    if (isCJK(str)) return str;
    return str.replace(/\b([a-z])([a-z0-9']*)/gi, function (_, a, b) {
      return a.toUpperCase() + b;
    });
  }

  function makeSlug(str, seed) {
    var ascii = str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (ascii.length >= 3) return ascii.slice(0, 42);
    return 'topic-' + ((seed >>> 0) % 89999 + 10000);
  }

  var STOP_EN = {
    the:1, a:1, an:1, and:1, or:1, but:1, in:1, on:1, at:1, to:1, for:1, of:1, with:1,
    by:1, from:1, is:1, are:1, was:1, were:1, be:1, been:1, am:1, do:1, does:1, did:1,
    have:1, has:1, had:1, can:1, could:1, will:1, would:1, should:1, may:1, might:1,
    i:1, you:1, he:1, she:1, it:1, we:1, they:1, my:1, your:1, his:1, her:1, our:1,
    this:1, that:1, these:1, those:1, what:1, which:1, who:1, how:1, why:1, when:1, where:1,
    please:1, help:1, me:1, about:1, into:1, out:1, up:1, down:1, just:1, very:1, really:1
  };

  function tokenize(norm) {
    var out = [];
    var parts = norm.split(/[\s,.;:!?()[\]"'\/\\|+-]+/).filter(Boolean);
    var isLong = parts.length > 6 || norm.length > 26;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (isLong && STOP_EN[p]) continue;
      if (p.length >= 2 || /[\u4e00-\u9fff]/.test(p)) out.push(p);
      // Add CJK 2-char bigrams for Chinese substring matching
      if (/[\u4e00-\u9fff]{3,}/.test(p)) {
        for (var j = 0; j < p.length - 1; j++) {
          var bg = p.slice(j, j + 2);
          if (/[\u4e00-\u9fff]{2}/.test(bg) && !/^(怎么|什么|为什么|请问|可以|有没有|是不是|应该|一下|一个|这个|那个|还是|或者|如果|但是|因为|所以)$/.test(bg)) {
            out.push(bg);
          }
        }
      }
    }
    if (!out.length && parts.length) out = parts.slice(0, 6);
    return out.slice(0, 24);
  }

  function compactQueryForTpl(rawQ, cjk) {
    var s = String(rawQ || '').trim();
    if (cjk) {
      if (s.length <= 20) return s;
      var stripped = s.replace(/^(请问|我想问一下|大家知道|谁知道|帮我查一下|帮忙看看)/, '').replace(/[？?！!。，,]+$/g, '');
      return stripped.length > 22 ? stripped.slice(0, 22) : stripped;
    }
    var words = s.split(/\s+/);
    if (words.length <= 6 && s.length <= 44) return s;
    var core = words.filter(function (w) { return !STOP_EN[w.toLowerCase().replace(/[^a-z0-9]/g, '')]; });
    var joined = (core.length >= 2 ? core : words).slice(0, 6).join(' ');
    return joined.length > 48 ? joined.slice(0, 48) : joined;
  }

  // --- 2009 Google Special Query / OneBox Detection (Math, Numbers, URLs, Translate, Long Queries) ---
  var INAPP_DOMAINS = {
    'gmail.com': 'gmail', 'mail.google.com': 'gmail',
    'youtube.com': 'youtube', 'www.youtube.com': 'youtube',
    'en.wikipedia.org': 'wiki', 'zh.wikipedia.org': 'wiki', 'wikipedia.org': 'wiki', 'www.wikipedia.org': 'wiki',
    'cnn.com': 'cnn', 'www.cnn.com': 'cnn',
    'craigslist.org': 'cl', 'sacramento.craigslist.org': 'cl', 'sfbay.craigslist.org': 'cl',
    'finance.yahoo.com': 'yf',
    'finviz.com': 'fv', 'www.finviz.com': 'fv',
    'flickr.com': 'flickr', 'www.flickr.com': 'flickr',
    'maps.google.com': 'maps',
    'boston.com': 'bp', 'www.boston.com': 'bp'
  };

  var AREA_CODES = {
    '916': 'Sacramento, CA (Northern California)',
    '415': 'San Francisco, CA', '510': 'Oakland / East Bay, CA', '408': 'San Jose / Silicon Valley, CA',
    '213': 'Los Angeles, CA', '310': 'West Los Angeles / Santa Monica, CA', '619': 'San Diego, CA',
    '206': 'Seattle, WA', '503': 'Portland, OR', '702': 'Las Vegas, NV', '602': 'Phoenix, AZ',
    '512': 'Austin, TX', '214': 'Dallas, TX', '713': 'Houston, TX', '303': 'Denver, CO',
    '312': 'Chicago, IL', '212': 'New York, NY (Manhattan)', '718': 'New York, NY (Outer Boroughs)',
    '617': 'Boston, MA', '202': 'Washington, D.C.', '305': 'Miami, FL', '404': 'Atlanta, GA',
    '901': 'Memphis, TN — Notice: Partial carrier outage reported', '416': 'Toronto, ON (Canada)', '604': 'Vancouver, BC (Canada)'
  };

  var ZIP_MAP = {
    '95814': 'Sacramento, CA (Downtown / State Capitol)', '95819': 'Sacramento, CA (East Sacramento / CSUS)',
    '95616': 'Davis, CA', '94105': 'San Francisco, CA', '90210': 'Beverly Hills, CA',
    '90001': 'Los Angeles, CA', '98101': 'Seattle, WA', '97201': 'Portland, OR',
    '85001': 'Phoenix, AZ', '78701': 'Austin, TX', '10001': 'New York, NY',
    '02138': 'Cambridge, MA', '20001': 'Washington, D.C.', '60601': 'Chicago, IL',
    '38103': 'Memphis, TN', '38053': 'Millington, TN'
  };

  var TRANS_DICT_EN_ZH = {
    'hello': '你好', 'hi': '嗨', 'world': '世界', 'hello world': '你好世界',
    'good morning': '早上好', 'good night': '晚安', 'thank you': '谢谢', 'thanks': '谢谢',
    'sorry': '对不起', 'please': '请', 'yes': '是', 'no': '不是', 'water': '水', 'food': '食物',
    'apple': '苹果', 'computer': '电脑', 'internet': '互联网', 'search': '搜索', 'map': '地图',
    'weather': '天气', 'news': '新闻', 'time': '时间', 'today': '今天', 'tomorrow': '明天',
    'yesterday': '昨天', 'friend': '朋友', 'family': '家人', 'love': '爱', 'school': '学校',
    'university': '大学', 'hospital': '医院', 'police': '警察', 'emergency': '紧急情况',
    'highway': '高速公路', 'road': '道路', 'city': '城市', 'country': '国家', 'america': '美国',
    'california': '加利福尼亚', 'china': '中国', 'japan': '日本', 'canada': '加拿大',
    'radio': '收音机', 'battery': '电池', 'gas': '汽油', 'bank': '银行', 'money': '钱',
    'dollar': '美元', 'gold': '黄金', 'power': '电力', 'outage': '停电', 'shelter': '避难所',
    'how are you': '你好吗', 'where is': '在哪里', 'i love you': '我爱你', 'goodbye': '再见'
  };
  var TRANS_DICT_ZH_EN = {};
  (function () {
    for (var k in TRANS_DICT_EN_ZH) {
      if (Object.prototype.hasOwnProperty.call(TRANS_DICT_EN_ZH, k)) {
        TRANS_DICT_ZH_EN[TRANS_DICT_EN_ZH[k]] = k;
      }
    }
    TRANS_DICT_ZH_EN['翻译'] = 'translate';
    TRANS_DICT_ZH_EN['谷歌'] = 'Google';
    TRANS_DICT_ZH_EN['地图'] = 'map';
    TRANS_DICT_ZH_EN['电脑'] = 'computer';
    TRANS_DICT_ZH_EN['手机'] = 'mobile phone';
    TRANS_DICT_ZH_EN['谢谢'] = 'thank you';
    TRANS_DICT_ZH_EN['你好'] = 'hello';
    TRANS_DICT_ZH_EN['再见'] = 'goodbye';
    TRANS_DICT_ZH_EN['加油站'] = 'gas station';
    TRANS_DICT_ZH_EN['超市'] = 'supermarket';
    TRANS_DICT_ZH_EN['火车站'] = 'train station';
    TRANS_DICT_ZH_EN['机场'] = 'airport';
  })();
  var TRANS_DICT_EN_ES = {
    'hello': 'hola', 'hello world': 'hola mundo', 'thank you': 'gracias', 'good morning': 'buenos días',
    'water': 'agua', 'food': 'comida', 'friend': 'amigo', 'love': 'amor', 'goodbye': 'adiós',
    'please': 'por favor', 'sorry': 'lo siento', 'yes': 'sí', 'no': 'no', 'how are you': '¿cómo estás?'
  };
  var TRANS_DICT_EN_FR = {
    'hello': 'bonjour', 'hello world': 'bonjour le monde', 'thank you': 'merci', 'good morning': 'bonjour',
    'water': 'eau', 'food': 'nourriture', 'friend': 'ami', 'love': 'amour', 'goodbye': 'au revoir',
    'please': 's\'il vous plaît', 'sorry': 'désolé', 'yes': 'oui', 'no': 'non'
  };
  var TRANS_DICT_EN_JA = {
    'hello': 'こんにちは', 'thank you': 'ありがとう', 'good morning': 'おはようございます',
    'water': '水', 'food': '食べ物', 'friend': '友達', 'love': '愛', 'goodbye': 'さようなら',
    'world': '世界', 'apple': 'りんご', 'computer': 'コンピュータ'
  };

  function evalMathExpr(raw) {
    var s = raw.trim().replace(/,/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**');
    s = s.replace(/\bpi\b/gi, String(Math.PI)).replace(/\bsqrt\(([^()]+)\)/gi, 'Math.sqrt($1)');
    if (!/^[\d.\s+\-*/()Mathsqrt]+$/.test(s)) return null;
    if (!/[+\-*/]|sqrt/.test(s)) return null;
    try {
      var val = Function('"use strict";return (' + s + ')')();
      if (typeof val !== 'number' || !isFinite(val)) return null;
      var formatted = Math.abs(val - Math.round(val)) < 1e-9
        ? Math.round(val).toLocaleString('en-US')
        : Number(val.toPrecision(10)).toString();
      return { expr: raw.trim(), result: formatted };
    } catch (e) {
      return null;
    }
  }

  var CURR_META = {
    USD: { r: 1, zh: '美元', en: 'US Dollar' },
    CNY: { r: 6.827, zh: '人民币', en: 'Chinese Yuan' },
    EUR: { r: 0.672, zh: '欧元', en: 'Euro' },
    JPY: { r: 90.42, zh: '日元', en: 'Japanese Yen' },
    GBP: { r: 0.604, zh: '英镑', en: 'British Pound' },
    CAD: { r: 1.068, zh: '加元', en: 'Canadian Dollar' },
    HKD: { r: 7.75, zh: '港币', en: 'Hong Kong Dollar' },
    AUD: { r: 1.102, zh: '澳元', en: 'Australian Dollar' },
    TWD: { r: 32.48, zh: '新台币', en: 'New Taiwan Dollar' },
    KRW: { r: 1178.0, zh: '韩元', en: 'South Korean Won' },
    CHF: { r: 1.018, zh: '瑞士法郎', en: 'Swiss Franc' },
    MXN: { r: 13.34, zh: '墨西哥比索', en: 'Mexican Peso' }
  };

  // Ordered longest-first so multi-char/multi-word currency tokens match cleanly
  var CURR_ALIASES = [
    ['canadian dollars', 'CAD'], ['canadian dollar', 'CAD'], ['hong kong dollars', 'HKD'], ['hong kong dollar', 'HKD'],
    ['australian dollars', 'AUD'], ['australian dollar', 'AUD'], ['us dollars', 'USD'], ['us dollar', 'USD'],
    ['mexican pesos', 'MXN'], ['mexican peso', 'MXN'], ['british pounds', 'GBP'], ['british pound', 'GBP'],
    ['chinese yuan', 'CNY'], ['swiss francs', 'CHF'], ['swiss franc', 'CHF'],
    ['澳大利亚元', 'AUD'], ['墨西哥比索', 'MXN'], ['加拿大元', 'CAD'], ['瑞士法郎', 'CHF'],
    ['人民币', 'CNY'], ['人名币', 'CNY'], ['软妹币', 'CNY'], ['新台币', 'TWD'],
    ['dollars', 'USD'], ['dollar', 'USD'], ['renminbi', 'CNY'], ['sterling', 'GBP'],
    ['pounds', 'GBP'], ['pound', 'GBP'], ['euros', 'EUR'], ['euro', 'EUR'],
    ['francs', 'CHF'], ['franc', 'CHF'], ['pesos', 'MXN'], ['peso', 'MXN'],
    ['bucks', 'USD'], ['buck', 'USD'], ['yuan', 'CNY'], ['usd', 'USD'], ['cny', 'CNY'],
    ['rmb', 'CNY'], ['eur', 'EUR'], ['jpy', 'JPY'], ['yen', 'JPY'], ['gbp', 'GBP'],
    ['cad', 'CAD'], ['hkd', 'HKD'], ['aud', 'AUD'], ['twd', 'TWD'], ['ntd', 'TWD'],
    ['krw', 'KRW'], ['won', 'KRW'], ['chf', 'CHF'], ['mxn', 'MXN'],
    ['us$', 'USD'], ['ca$', 'CAD'], ['hk$', 'HKD'], ['au$', 'AUD'], ['nt$', 'TWD'],
    ['美元', 'USD'], ['美金', 'USD'], ['美刀', 'USD'], ['美圆', 'USD'], ['美币', 'USD'],
    ['欧元', 'EUR'], ['欧币', 'EUR'], ['日元', 'JPY'], ['日币', 'JPY'], ['日圆', 'JPY'],
    ['英镑', 'GBP'], ['加元', 'CAD'], ['加币', 'CAD'], ['港币', 'HKD'], ['港元', 'HKD'],
    ['澳元', 'AUD'], ['澳币', 'AUD'], ['台币', 'TWD'], ['韩元', 'KRW'], ['韩币', 'KRW'],
    ['瑞郎', 'CHF'], ['比索', 'MXN'],
    ['$', 'USD'], ['€', 'EUR'], ['£', 'GBP']
  ];

  function parseAmount(str) {
    var m = str.match(/(\d+(?:,\d{3})*(?:\.\d+)?)\s*(亿|万|千|百|k|m)?/i);
    if (!m) return null;
    var v = parseFloat(m[1].replace(/,/g, ''));
    if (!isFinite(v)) return null;
    var u = (m[2] || '').toLowerCase();
    if (u === '亿') v *= 1e8;
    else if (u === '万') v *= 1e4;
    else if (u === '千' || u === 'k') v *= 1e3;
    else if (u === '百') v *= 100;
    else if (u === 'm') v *= 1e6;
    return v;
  }

  function findCurrencies(raw) {
    var low = raw.toLowerCase();
    var hits = [];
    // Scan string left-to-right for all currency mentions with positions
    var i = 0;
    while (i < low.length) {
      var matched = null;
      for (var ai = 0; ai < CURR_ALIASES.length; ai++) {
        var tok = CURR_ALIASES[ai][0];
        var code = CURR_ALIASES[ai][1];
        if (low.slice(i, i + tok.length) === tok) {
          var isAsciiWord = /^[a-z]+$/.test(tok);
          var prevOk = !isAsciiWord || i === 0 || !/[a-z]/.test(low.charAt(i - 1));
          var nextOk = !isAsciiWord || (i + tok.length >= low.length) || !/[a-z]/.test(low.charAt(i + tok.length));
          if (prevOk && nextOk) {
            matched = { code: code, pos: i, len: tok.length };
            break;
          }
        }
      }
      if (!matched && (low.charAt(i) === '¥' || low.charAt(i) === '￥')) {
        var cCode = (/日元|日币|jpy|yen/i.test(raw) || (!/人民币|rmb|cny/i.test(raw) && !isCJK(raw))) ? 'JPY' : 'CNY';
        matched = { code: cCode, pos: i, len: 1 };
      }
      if (!matched && /[刀块元镑]/.test(low.charAt(i))) {
        var ch = low.charAt(i);
        var hasRateCtx = /汇率|换算|兑换|等于|多少|折合|转|换|美元|美金|人民币|日元|欧元|英镑|港币|加元|usd|cny|rmb|\d/.test(raw);
        if (hasRateCtx) {
          var map1 = { '刀': 'USD', '块': 'CNY', '元': 'CNY', '镑': 'GBP' };
          matched = { code: map1[ch], pos: i, len: 1 };
        }
      }
      if (matched) {
        if (!hits.length || hits[hits.length - 1].code !== matched.code) hits.push(matched);
        i += matched.len;
      } else {
        i++;
      }
    }
    return hits;
  }

  function evalCurrency(raw, cjk) {
    var trimmed = raw.trim();
    if (trimmed.length > 64) return null;
    var hasFxWord = /汇率|换算|兑换|外汇|牌价|货币|exchange\s*rate|currency|forex|convert|how\s+much/i.test(trimmed);
    // Generic exchange-rate query with no specific currency
    if (/^(?:今日|最新|实时|银行|2009)?(?:汇率|汇率换算|汇率查询|货币换算|外汇牌价|exchange\s*rate|currency\s*converter|forex\s*rates?)$/i.test(trimmed)) {
      var defTo = cjk ? 'CNY' : 'EUR';
      return { type: 'fx', amount: 1, from: 'USD', to: defTo };
    }
    var hits = findCurrencies(trimmed);
    if (!hits.length) return null;
    var amt = parseAmount(trimmed);
    if (hits.length >= 2) {
      // Two distinct currencies: trigger cleanly if query looks like a rate/conversion query
      var leftover = trimmed
        .replace(/(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:亿|万|千|百|k|m)?/gi, '')
        .replace(/how\s+much\s+is|convert|exchange\s*rate|currency|rate|worth|equals?|into|to|in|vs|versus|against|per|for|the|of/gi, '')
        .replace(/今日|最新|实时|今天|现在|银行|牌价|汇率|换算|兑换|等于|是多少|多少|折合|能换|可换|换|转|兑|对|比|查一下|查询|价格|人民币|人名币|美元|美金|美刀|欧元|日元|日币|英镑|加元|加拿大元|港币|港元|澳元|新台币|台币|韩元|韩币|瑞士法郎|瑞郎|墨西哥比索|比索/g, '')
        .replace(/[a-zA-Z$€£¥￥\s=/:?？\-_,，。!！刀块元镑]/g, '');
      // Guard against long prose sentences that just happen to mention two currencies
      if (leftover.length <= 6 && trimmed.split(/\s+/).length <= 9) {
        return { type: 'fx', amount: amt != null ? amt : 1, from: hits[0].code, to: hits[1].code };
      }
      return null;
    }
    // Single currency: trigger if explicit fx keyword OR bare "<amount><currency>" (e.g. "$100", "100美元")
    var c1 = hits[0].code;
    var isBareAmtCurr = /^(?:[$€£¥￥]\s*\d+(?:,\d{3})*(?:\.\d+)?|\d+(?:,\d{3})*(?:\.\d+)?\s*(?:亿|万|千|百|k|m)?\s*(?:usd|cny|rmb|eur|jpy|gbp|cad|hkd|aud|twd|krw|chf|mxn|dollars?|euros?|pounds?|yen|yuan|美元|美金|美刀|刀|人民币|欧元|日元|英镑|加元|港币|澳元|台币|新台币|韩元|比索|[$€£¥￥]))$/i.test(trimmed);
    if (hasFxWord || isBareAmtCurr) {
      var target = c1 === 'CNY' ? 'USD' : (cjk ? 'CNY' : (c1 === 'USD' ? 'EUR' : 'USD'));
      return { type: 'fx', amount: amt != null ? amt : 1, from: c1, to: target };
    }
    return null;
  }

  function evalUnitOrCurrency(raw, cjk) {
    var fx = evalCurrency(raw, cjk);
    if (fx) return fx;
    // Unit conversions (temperature, length, mass)
    var m = raw.trim().match(/^(-?\d+(?:\.\d+)?)\s*([a-zA-Z\u4e00-\u9fff°]+)\s*(?:to|in|=|换算|等于多少|是多少|等于|转|换)\s*(?:多少)?\s*([a-zA-Z\u4e00-\u9fff°]+)$/i);
    if (!m) return null;
    var num = parseFloat(m[1]);
    var u1 = m[2].toLowerCase(), u2 = m[3].toLowerCase();
    if ((u1 === 'f' || u1 === '°f' || u1 === '华氏度') && (u2 === 'c' || u2 === '°c' || u2 === '摄氏度' || u2 === '度')) {
      return { type: 'calc', expr: num + ' °F', result: ((num - 32) * 5 / 9).toFixed(2) + ' °C' };
    }
    if ((u1 === 'c' || u1 === '°c' || u1 === '摄氏度' || u1 === '度') && (u2 === 'f' || u2 === '°f' || u2 === '华氏度')) {
      return { type: 'calc', expr: num + ' °C', result: (num * 9 / 5 + 32).toFixed(2) + ' °F' };
    }
    var lenM = { km: 1000, m: 1, cm: 0.01, mm: 0.001, mi: 1609.344, mile: 1609.344, miles: 1609.344, ft: 0.3048, foot: 0.3048, feet: 0.3048, in: 0.0254, inch: 0.0254, inches: 0.0254, '公里': 1000, '千米': 1000, '米': 1, '厘米': 0.01, '毫米': 0.001, '英里': 1609.344, '英尺': 0.3048, '英寸': 0.0254 };
    if (lenM[u1] && lenM[u2]) {
      var lv = (num * lenM[u1]) / lenM[u2];
      return { type: 'calc', expr: num + ' ' + m[2], result: Number(lv.toPrecision(6)) + ' ' + m[3] };
    }
    var massKg = { kg: 1, g: 0.001, lb: 0.453592, lbs: 0.453592, oz: 0.0283495, '公斤': 1, '千克': 1, '克': 0.001, '斤': 0.5, '磅': 0.453592, '盎司': 0.0283495 };
    if (massKg[u1] && massKg[u2]) {
      var mv = (num * massKg[u1]) / massKg[u2];
      return { type: 'calc', expr: num + ' ' + m[2], result: Number(mv.toPrecision(6)) + ' ' + m[3] };
    }
    return null;
  }

  function translateTextLocal(text, fromL, toL) {
    var raw = String(text || '').trim();
    if (!raw) return '';
    var low = raw.toLowerCase();
    if (toL === 'zh') {
      if (TRANS_DICT_EN_ZH[low]) return TRANS_DICT_EN_ZH[low];
      var words = low.split(/\s+/);
      var hit = 0;
      var mapped = words.map(function (w) {
        var clean = w.replace(/[^a-z0-9']/g, '');
        if (TRANS_DICT_EN_ZH[clean]) { hit++; return TRANS_DICT_EN_ZH[clean]; }
        return w;
      });
      return hit > 0 ? mapped.join('') : (raw + '（词典直译：' + raw + '）');
    }
    if (toL === 'en') {
      if (TRANS_DICT_ZH_EN[raw]) return TRANS_DICT_ZH_EN[raw];
      var out = raw;
      var matched = false;
      for (var zk in TRANS_DICT_ZH_EN) {
        if (out.indexOf(zk) !== -1) {
          out = out.split(zk).join(' ' + TRANS_DICT_ZH_EN[zk] + ' ');
          matched = true;
        }
      }
      return matched ? out.replace(/\s+/g, ' ').trim() : ('[Translation] ' + raw);
    }
    if (toL === 'es') return TRANS_DICT_EN_ES[low] || ('[ES] ' + raw);
    if (toL === 'fr') return TRANS_DICT_EN_FR[low] || ('[FR] ' + raw);
    if (toL === 'ja') return TRANS_DICT_EN_JA[low] || ('[JA] ' + raw);
    return raw;
  }

  function detectSpecial(q, cjk) {
    var trimmed = q.trim();
    var low = trimmed.toLowerCase();

    // 1. URL / Domain direct query
    var local = window.Coast09 && Coast09.resolve(trimmed);
    if (local) return {type:'url',host:Coast09.docs.find(d=>d.site===local.site).host,full:trimmed.replace(/^https?:\/\//i,''),site:local.site};
    var urlM = trimmed.match(/^(?:https?:\/\/)?((?:www\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.(?:com|org|net|gov|edu|mil|io|co\.uk|com\.cn|cn|jp|ca|de|fr|uk|au|tv|me|info|biz|us))(\/[^\s]*)?$/i);
    if (urlM && trimmed.indexOf(' ') === -1) {
      var host = urlM[1].toLowerCase();
      var full = host + (urlM[2] || '');
      var siteKey = INAPP_DOMAINS[host] || INAPP_DOMAINS[host.replace(/^www\./, '')] || '';
      return { type: 'url', host: host, full: full, site: siteKey };
    }

    // 2. Translate trigger
    var trEn = trimmed.match(/^translate\s+(.+?)(?:\s+(?:to|into|in)\s+(chinese|english|spanish|french|japanese|zh|en|es|fr|ja))?$/i);
    var trIn = !trEn && trimmed.match(/^(.+?)\s+(?:in|to)\s+(chinese|english|spanish|french|japanese)$/i);
    var trZh = !trEn && !trIn && (
      trimmed.match(/^(?:谷歌)?翻译[:：\s]*(.+)$/) ||
      trimmed.match(/^(.+?)\s*(?:翻译|英语怎么说|英文怎么说|中文怎么说|什么意思)$/)
    );
    if (/^(google\s+translate|translate|谷歌翻译|在线翻译)$/i.test(trimmed)) {
      return { type: 'translate', src: '', from: cjk ? 'zh' : 'en', to: cjk ? 'en' : 'zh', out: '' };
    }
    if (trEn || trIn || trZh) {
      var srcText = (trEn ? trEn[1] : (trIn ? trIn[1] : trZh[1])).trim();
      var langRaw = trEn ? (trEn[2] || '') : (trIn ? trIn[2] : '');
      var srcCjk = isCJK(srcText);
      var langMap = { chinese: 'zh', zh: 'zh', english: 'en', en: 'en', spanish: 'es', es: 'es', french: 'fr', fr: 'fr', japanese: 'ja', ja: 'ja' };
      var toL = langMap[langRaw.toLowerCase()] || (srcCjk ? 'en' : 'zh');
      if (trZh && /中文/.test(trimmed)) toL = 'zh';
      if (trZh && /英/.test(trimmed)) toL = 'en';
      var fromL = srcCjk ? 'zh' : 'en';
      if (fromL === toL) toL = fromL === 'zh' ? 'en' : 'zh';
      return { type: 'translate', src: srcText, from: fromL, to: toL, out: translateTextLocal(srcText, fromL, toL) };
    }

    // 3. Google Calculator (Math / Unit / Currency)
    if (low === 'answer to life the universe and everything' || low === 'the answer to life the universe and everything') {
      return { type: 'calc', expr: 'the answer to life, the universe, and everything', result: '42' };
    }
    var calcRes = evalMathExpr(trimmed) || evalUnitOrCurrency(trimmed, cjk);
    if (calcRes) {
      if (calcRes.type === 'fx') return calcRes;
      return { type: 'calc', expr: calcRes.expr, result: calcRes.result, note: calcRes.note || '' };
    }

    // 4. Pure Numbers (ZIP, Area Code, Tracking, Hotlines, Numbers)
    if (/^1Z[0-9A-Z]{10,16}$/i.test(trimmed)) {
      return { type: 'num', kind: 'track', carrier: 'UPS', code: trimmed.toUpperCase(), desc: 'Track UPS package ' + trimmed.toUpperCase() + ' (West Coast & Regional Ground)' };
    }
    if (/^\d{12,22}$/.test(trimmed)) {
      return { type: 'num', kind: 'track', carrier: trimmed.length >= 20 ? 'USPS' : 'FedEx', code: trimmed, desc: 'Track shipment number ' + trimmed };
    }
    if (/^\d{5}$/.test(trimmed)) {
      var zDesc = ZIP_MAP[trimmed] || ('United States Postal ZIP Code ' + trimmed);
      return { type: 'num', kind: 'zip', code: trimmed, desc: zDesc };
    }
    if (/^\d{3}$/.test(trimmed) && AREA_CODES[trimmed]) {
      return { type: 'num', kind: 'area', code: trimmed, desc: AREA_CODES[trimmed] };
    }
    if (/^(911|110|119|120|10086|10010|10000|411|311)$/.test(trimmed)) {
      var hot = {
        '911': 'Emergency Services (United States & Canada)',
        '110': '中国大陆报警电话 (China Emergency Police)',
        '119': '中国大陆火警电话 (China Fire Emergency)',
        '120': '中国大陆医疗急救电话 (China Medical Emergency)',
        '10086': '中国移动客服热线 (China Mobile Customer Service)',
        '10010': '中国联通客服热线 (China Unicom Customer Service)',
        '10000': '中国电信客服热线 (China Telecom Customer Service)',
        '411': 'Directory Assistance (US / Canada)',
        '311': 'Non-Emergency Municipal Services'
      };
      return { type: 'num', kind: 'hotline', code: trimmed, desc: hot[trimmed] };
    }
    if (/^\d{3}[-.\s]?\d{3}[-.\s]?\d{4}$/.test(trimmed)) {
      var ac = trimmed.replace(/\D/g, '').slice(0, 3);
      return { type: 'num', kind: 'phone', code: trimmed, desc: 'US/Canada Phone Number — Area Code ' + ac + (AREA_CODES[ac] ? (' (' + AREA_CODES[ac] + ')') : '') };
    }
    if (/^\d+$/.test(trimmed)) {
      var nv = parseInt(trimmed, 10);
      var hex = isFinite(nv) && nv <= 0xffffffff ? ('0x' + nv.toString(16).toUpperCase()) : '';
      return { type: 'num', kind: 'int', code: trimmed, desc: trimmed + (hex ? (' (Hex: ' + hex + ')') : '') };
    }

    return null;
  }

  var DATES_EN = [
    'Nov 4, 2009', 'Nov 3, 2009', 'Nov 2, 2009', 'Oct 31, 2009', 'Oct 28, 2009',
    'Oct 24, 2009', 'Oct 19, 2009', 'Oct 14, 2009', 'Oct 7, 2009', 'Sep 29, 2009',
    'Sep 18, 2009', 'Sep 4, 2009', 'Aug 22, 2009', 'Jul 15, 2009', 'Jun 11, 2009',
    'May 19, 2009', 'Apr 8, 2009', 'Mar 12, 2009', 'Jan 27, 2009', 'Nov 14, 2008'
  ];
  var DATES_ZH = [
    '2009年11月4日', '2009年11月2日', '2009年10月30日', '2009年10月25日', '2009年10月18日',
    '2009年10月11日', '2009年10月3日', '2009年9月26日', '2009年9月15日', '2009年8月29日',
    '2009年8月12日', '2009年7月20日', '2009年6月14日', '2009年5月8日', '2009年4月2日',
    '2009年3月19日', '2009年2月11日', '2009年1月18日', '2008年12月6日', '2008年10月22日'
  ];

  function fillTemplate(tpl, rawQ, normQ, rng) {
    var seed = Math.floor(rng() * 0xffffffff) >>> 0;
    var id = String(100000 + (seed % 899999));
    var n = String(4 + (seed % 240));
    var compact = compactQueryForTpl(rawQ, tpl.lang === 'zh');
    var slug = makeSlug(compact.toLowerCase(), seed);
    var plus = encodeURIComponent(compact).replace(/%20/g, '+');
    var Q = titleCase(compact);
    var dates = tpl.lang === 'zh' ? DATES_ZH : DATES_EN;
    var dt = dates[seed % dates.length];
    function rep(s) {
      return s
        .replace(/\{Q\}/g, Q)
        .replace(/\{q\}/g, compact)
        .replace(/\{slug\}/g, slug)
        .replace(/\{plus\}/g, plus)
        .replace(/\{id\}/g, id)
        .replace(/\{n\}/g, n)
        .replace(/\{date\}/g, dt);
    }
    return {
      t: rep(tpl.t),
      u: rep(tpl.u),
      s: rep(tpl.s),
      sz: tpl.sz || (14 + (seed % 48)) + 'k',
      cat: tpl.cat || 'farm',
      isTpl: true
    };
  }

  var FCC_RE = /millington|memphis|convoy|09-4a|gilead|capitol|nuclear|wwv|fort collins|ration|fedex|checkpoint|artcc|eam|基列|米林顿|核爆|车队|配给|紧急指令|戒严|庇护所|难民|停电/i;

  var _docCache = null;
  var _vocabSetCache = null;

  function getUnifiedDocs(DATA) {
    if (_docCache && _docCache.ref === DATA) return _docCache.docs;
    var docs = [];
    var pools = [DATA.lore, DATA.en, DATA.zh];
    for (var p = 0; p < pools.length; p++) {
      var arr = pools[p] || [];
      for (var i = 0; i < arr.length; i++) docs.push(arr[i]);
    }
    // Keep the compiled postings stable. Score the local pages with the same
    // query operators, term weights and exclusions as the archived documents.
    var localStart = docs.length;
    if (window.KC09) docs.push(...KC09.docs);
    if (window.Coast09) docs.push(...Coast09.docs);
    docs.push({
      site:'sunlakes', t:'Sun Lakes-Dry Falls State Park - Washington State Parks',
      u:'www.parks.wa.gov/parks/?selectedpark=Sun%20Lakes', sz:'14k',
      s:'Park overview, visitor center, campsite information, maps and photographs of the Great Cataracts of Columbia near Coulee City.',
      k:['sun lakes','sun lakes state park','dry falls','great cataracts of columbia','grand coulee','coulee city','wa','camping','parks.wa.gov','visitor center','park lake','waterfall','washington state parks','干瀑布','大瀑布','哥伦比亚大瀑布群','瀑布','太阳湖','太阳湖州立公园','州立公园','华盛顿州立公园','干瀑布官网','大库利','库利城','露营','游客中心']
    },{
      site:'spillway', t:'Spillway Restaurant & Lounge - East Falls, Coulee City, WA',
      u:'www.spillway.example/', sz:'3k',
      s:'Dinner with a view of Dry Falls. Northwest seafood, steaks and Washington wines. Lunch and dinner menus, directions and private dining.',
      k:['spillway','spillway restaurant','spillway restaurant & lounge','restaurant','dining','east falls','dry falls','sun lakes','coulee city','grand coulee','salmon','seafood','waterfall','great cataracts of columbia','干瀑布','大瀑布','哥伦比亚大瀑布群','瀑布','太阳湖','东瀑','东瀑餐厅','餐厅','瀑布餐厅','瀑布附近的餐厅','干瀑布餐厅','溢洪道餐厅','餐馆','吃饭','海鲜','烤三文鱼','牛排','库利城','景观餐厅']
    },{
      site:'inn', t:'Coulee Falls Bed & Breakfast - Dry Falls, Coulee City, WA',
      u:'www.couleefalls.example/', sz:'4k',
      s:'Three guest rooms near Dry Falls in Coulee City, Washington. Rooms from $85 with a full country breakfast. Photos, rates and directions from Jim & Linda.',
      k:['coulee falls','couleefalls','bed and breakfast','b&b','inn','waterfall','waterfalls','lodging','guest house','hotel','accommodation','sagebrush room','falls suite','bunkhouse','dry falls','great cataracts of columbia','sun lakes','wa 17','大库利','库利城','库利瀑布','干瀑布','瀑布','大瀑布','哥伦比亚大瀑布群','民宿','住宿','客栈','酒店','旅馆','早餐','华盛顿州','瀑布民宿','干瀑布民宿','瀑布附近的民宿']
    });
    _docCache = { ref: DATA, docs: docs, localStart: localStart };
    return docs;
  }

  function getVocabSet(DATA) {
    if (_vocabSetCache && _vocabSetCache.ref === DATA) return _vocabSetCache.set;
    var v = (DATA.idx && DATA.idx.vocab) || [];
    var s = {};
    for (var i = 0; i < v.length; i++) s[v[i]] = 1;
    _vocabSetCache = { ref: DATA, set: s };
    return s;
  }

  function webDomainOf(u) {
    return String(u || '').toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
  }

  function webAuthority(u) {
    var d = webDomainOf(u);
    if (/wikipedia\.org|gov$|edu$|bbc\.co|reuters|cnn\.com|nytimes|wsj|sacbee|sfgate|microsoft\.com|apple\.com|google\.com|mozilla|adobe|nokia|canon|sony|hp\.com|dell\.com|intel|nvidia|amd|imdb|mlb|espn|nih\.gov|cdc\.gov|redcross\.org/.test(d)) return 0.9;
    if (/youtube|vimeo|flickr|yahoo|amazon|newegg|ebay|cnet|engadget|ign|gamespot|wowhead|stackoverflow|github|sourceforge|download\.com|zol\.com\.cn|sina\.com\.cn|sohu|163\.com|qq\.com|douban|baidu\.com|youku|tudou|weather\.com|wunderground/.test(d)) return 0.65;
    if (/craigslist|blogspot|wordpress|tianya|mop|tieba|reddit|digg|slashdot|ehow|answers|zhidao|wenwen/.test(d)) return 0.4;
    return 0.25;
  }

  function matchWebCategory(it, filterCat) {
    if (!filterCat || filterCat === 'all') return true;
    var ul = String(it.u || '').toLowerCase();
    var tl = String(it.t || '').toLowerCase();
    var cat = it.cat || '';
    if (filterCat === 'videos') return cat === 'vid' || /youtube|youku|tudou|vimeo|video|56\.com|metacafe|dailymotion|视频/.test(ul + ' ' + tl);
    if (filterCat === 'forums') return cat === 'forum' || cat === 'qa' || /forum|bbs|tieba|tianya|mop|reddit|digg|slashdot|answers|zhidao|wenwen|douban|thread|topic|论坛|贴吧|问答|知道/.test(ul + ' ' + tl);
    if (filterCat === 'reviews') return cat === 'shop' || cat === 'blog' || /review|rating|imdb|rotten|ign|pitchfork|douban|zol|cnet|amazon|newegg|dianping|评测|影评|评价/.test(ul + ' ' + tl);
    return true;
  }

  function runSearch(rawQuery, filterCat) {
    var DATA = window.GSEARCH_DATA;
    var gq = GQ();
    var qFull = String(rawQuery || '').trim();
    if (!qFull || !DATA || !gq) return null;

    // Authentic 2009 Google 32-word query limit
    var rawWords = qFull.split(/\s+/);
    var truncatedWord = '';
    var q = qFull;
    if (rawWords.length > 32) {
      truncatedWord = rawWords[32];
      q = rawWords.slice(0, 32).join(' ');
    }

    var parsed = gq.parse(q);
    var cjk = parsed.cjk;
    var seed = fnv1a(parsed.norm + '|' + (filterCat || 'all'));
    var rng = mulberry32(seed);
    var special = detectSpecial(q, cjk);

    var docs = getUnifiedDocs(DATA);
    var idxObj = DATA.idx || {};
    var inv = idxObj.inv || {};
    var N = idxObj.n || docs.length || 1;
    var avgLen = idxObj.avgLen || { t: 16, k: 12, u: 3.5, s: 40 };

    // 1. Candidate generation via build-time inverted index (fast + exact)
    var candIdxSet = {};
    var candIndices = [];
    var isOperatorOnly = (!parsed.terms.length && !parsed.phrases.length && (parsed.sites.length || parsed.filetypes.length));

    function addPosting(term) {
      var arr = inv[term];
      if (!arr) return;
      for (var i = 0; i < arr.length; i++) {
        var di = arr[i];
        if (!candIdxSet[di]) { candIdxSet[di] = 1; candIndices.push(di); }
      }
    }

    if (isOperatorOnly) {
      for (var ai = 0; ai < docs.length; ai++) candIndices.push(ai);
    } else {
      for (var ei = 0; ei < parsed.expansions.length; ei++) {
        var ex = parsed.expansions[ei];
        for (var j = 0; j < ex.exact.length; j++) addPosting(ex.exact[j]);
        for (var a = 0; a < ex.aliases.length; a++) {
          addPosting(ex.aliases[a]);
          // Multi-word alias tokens
          var parts = ex.aliases[a].split(/\s+/);
          for (var ap = 0; ap < parts.length; ap++) if (parts[ap].length >= 2) addPosting(parts[ap]);
        }
      }
      if (candIndices.length) {
        for (var li = _docCache.localStart; li < docs.length; li++) candIndices.push(li);
      }
      // Fallback scan for multi-char CJK or punctuation phrases not split in inv
      if (!candIndices.length && (parsed.phrases.length || parsed.cleanNorm.length >= 2)) {
        for (var fi = 0; fi < docs.length; fi++) candIndices.push(fi);
      }
    }

    // BM25F field weights per SEARCH_2009_PLAN.md: title=5, keywords=3.5, anchor=3, url=2, snippet=1.5, body=1
    var W_T = 5.0, W_K = 3.5, W_A = 3.0, W_U = 2.0, W_S = 1.5, W_B = 1.0;
    var B_T = 0.65, B_K = 0.5, B_A = 0.5, B_U = 0.5, B_S = 0.75, B_B = 0.75;
    var K1 = 1.2;

    var scored = [];
    var fccHits = 0;

    for (var ci = 0; ci < candIndices.length; ci++) {
      var it = docs[candIndices[ci]];
      if (!matchWebCategory(it, filterCat)) continue;

      // Hard site: filter
      if (parsed.sites.length) {
        var siteOk = false;
        for (var si = 0; si < parsed.sites.length; si++) {
          if (gq.matchSite(it.u, parsed.sites[si])) { siteOk = true; break; }
        }
        if (!siteOk) continue;
      }

      // Hard filetype: filter
      if (parsed.filetypes.length) {
        var ftOk = false;
        for (var fti = 0; fti < parsed.filetypes.length; fti++) {
          if (gq.matchFiletype(it.u, parsed.filetypes[fti])) { ftOk = true; break; }
        }
        if (!ftOk) continue;
      }

      var tl = String(it.t || '').toLowerCase();
      var ul = String(it.u || '').toLowerCase();
      var sl = String(it.s || '').toLowerCase();
      var kl = (it.k || []).join(' ').toLowerCase();
      var al = it.a ? String(it.a).toLowerCase() : '';
      var bl = it.b ? String(it.b).toLowerCase() : '';
      var fullText = tl + ' ' + kl + ' ' + ul + ' ' + sl + (al ? ' ' + al : '') + (bl ? ' ' + bl : '');

      // Hard -exclude filter
      if (parsed.excludes.length) {
        var excl = false;
        for (var xi = 0; xi < parsed.excludes.length; xi++) {
          if (gq.hasWord(fullText, parsed.excludes[xi])) { excl = true; break; }
        }
        if (excl) continue;
      }

      // Hard "phrase" filter
      if (parsed.phrases.length) {
        var phOk = true;
        for (var pi = 0; pi < parsed.phrases.length; pi++) {
          if (!gq.hasWord(fullText, parsed.phrases[pi])) { phOk = false; break; }
        }
        if (!phOk) continue;
      }

      if (isOperatorOnly) {
        var opScore = 2.0 + webAuthority(it.u) + ((fnv1a(parsed.norm + '|' + it.u) % 100) / 1000);
        if (it.fcc) fccHits++;
        scored.push({ it: it, score: opScore });
        continue;
      }

      // Strict model check: if query specifies a model (e.g. n97, 3gs, powershot), doc must contain it (or exact alias)
      if (parsed.models.length) {
        var modOk = true;
        for (var mi = 0; mi < parsed.models.length; mi++) {
          var mod = parsed.models[mi];
          var hitM = gq.hasWord(fullText, mod);
          if (!hitM) {
            for (var ue = 0; ue < parsed.expansions.length; ue++) {
              if (parsed.expansions[ue].term === mod) {
                var als = parsed.expansions[ue].aliases;
                for (var am = 0; am < als.length; am++) {
                  if (gq.hasWord(fullText, als[am])) { hitM = true; break; }
                }
                break;
              }
            }
          }
          if (!hitM) { modOk = false; break; }
        }
        if (!modOk) continue;
      }

      // Field lengths (skip missing optional fields a, b)
      var lenT = Math.max(1, tl.split(/\s+/).length + (tl.match(/[\u4e00-\u9fff]/g) || []).length * 0.5);
      var lenK = Math.max(1, (it.k || []).length * 1.5);
      var lenU = Math.max(1, ul.split(/[\/._-]+/).length);
      var lenS = Math.max(1, sl.split(/\s+/).length + (sl.match(/[\u4e00-\u9fff]/g) || []).length * 0.5);

      var bm25 = 0;
      var coreHits = 0, coreTotal = 0;
      var exactModelBonus = 0;

      for (var ui = 0; ui < parsed.expansions.length; ui++) {
        var ex = parsed.expansions[ui];
        if (ex.isCompound) {
          if (gq.hasWord(tl, ex.term)) bm25 += 8.0;
          else if (gq.hasWord(kl, ex.term)) bm25 += 6.0;
          else if (gq.hasWord(sl, ex.term)) bm25 += 3.0;
          continue;
        }

        // Compute weighted field TF for exact term (1.0x) and bilingual aliases (0.78x)
        var tfT = 0, tfK = 0, tfA = 0, tfU = 0, tfS = 0, tfB = 0;
        var matchedThis = false;

        for (var e1 = 0; e1 < ex.exact.length; e1++) {
          var et = ex.exact[e1];
          var cT = gq.countWordHits(tl, et);
          var cK = gq.countWordHits(kl, et);
          var cU = gq.countWordHits(ul, et);
          var cS = gq.countWordHits(sl, et);
          var cA = al ? gq.countWordHits(al, et) : 0;
          var cB = bl ? gq.countWordHits(bl, et) : 0;
          if (cT || cK || cU || cS || cA || cB) {
            matchedThis = true;
            tfT += cT; tfK += cK; tfU += cU; tfS += cS; tfA += cA; tfB += cB;
            if (ex.isModel) exactModelBonus += 5.0;
          }
        }
        if (!matchedThis) {
          for (var a1 = 0; a1 < ex.aliases.length; a1++) {
            var at = ex.aliases[a1];
            var aT = gq.countWordHits(tl, at);
            var aK = gq.countWordHits(kl, at);
            var aU = gq.countWordHits(ul, at);
            var aS = gq.countWordHits(sl, at);
            if (aT || aK || aU || aS) {
              matchedThis = true;
              tfT += aT * 0.78; tfK += aK * 0.78; tfU += aU * 0.78; tfS += aS * 0.78;
              break;
            }
          }
        }

        if (ex.isCore) {
          coreTotal++;
          if (matchedThis) coreHits++;
        }

        if (!matchedThis) continue;

        // Per-field length normalization -> sum weighted TF -> BM25F saturation
        var effTf =
          W_T * (tfT / (1 - B_T + B_T * (lenT / avgLen.t))) +
          W_K * (tfK / (1 - B_K + B_K * (lenK / avgLen.k))) +
          W_U * (tfU / (1 - B_U + B_U * (lenU / avgLen.u))) +
          W_S * (tfS / (1 - B_S + B_S * (lenS / avgLen.s)));
        if (al && tfA > 0) effTf += W_A * (tfA / (1 - B_A + B_A));
        if (bl && tfB > 0) effTf += W_B * (tfB / (1 - B_B + B_B));

        var df = (inv[ex.term] && inv[ex.term].length) || 1;
        var idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        var mult = ex.isCore ? 1.0 : 0.45;
        bm25 += mult * idf * ((effTf * (K1 + 1)) / (effTf + K1));
      }

      // Hard core entity gate: must match at least one core term
      if (coreTotal > 0 && coreHits === 0) continue;
      // Multi-term queries require reasonable coverage
      var coreCov = coreTotal > 0 ? (coreHits / coreTotal) : 1;
      if (coreTotal >= 3 && coreCov < 0.4) continue;

      // Full phrase bonus
      if (parsed.cleanNorm.length >= 2) {
        if (gq.hasWord(tl, parsed.cleanNorm)) bm25 += 7.5;
        else if (gq.hasWord(kl, parsed.cleanNorm)) bm25 += 5.5;
        else if (gq.hasWord(sl, parsed.cleanNorm)) bm25 += 2.5;
      }

      // Gentle adjustments (language, authority, intent — NEVER overrides exact model hit!)
      var itemCjk = isCJK(it.t);
      var langAdj = (itemCjk === cjk) ? 1.2 : 0;
      var authAdj = webAuthority(it.u) * 1.1;
      var intentAdj = 0;
      if (parsed.intents.download && /download|sourceforge|filehippo|softpedia|skycn|onlinedown|下载|软件/.test(ul + ' ' + tl)) intentAdj += 1.4;
      if (parsed.intents.weather && /weather|wunderground|noaa|天气|预报/.test(ul + ' ' + tl)) intentAdj += 1.4;
      if (parsed.intents.product && /review|cnet|engadget|zol|amazon|newegg|gsmarena|dpreview|评测|参数/.test(ul + ' ' + tl)) intentAdj += 1.2;
      if (parsed.intents.meme && /forum|bbs|reddit|digg|knowyourmeme|tieba|tianya|笑话|梗/.test(ul + ' ' + tl)) intentAdj += 1.0;

      var stableTie = ((fnv1a(parsed.norm + '|' + it.u) % 100) / 1000);
      var finalScore = bm25 * (0.6 + 0.4 * coreCov) + exactModelBonus + langAdj + authAdj + intentAdj + stableTie;

      if (finalScore >= 2.2) {
        if (it.fcc) fccHits++;
        scored.push({ it: it, score: finalScore });
      }
    }

    scored.sort(function (a, b) {
      if (Math.abs(b.score - a.score) > 1e-6) return b.score - a.score;
      return a.it.u < b.it.u ? -1 : 1;
    });

    // 2. Domain diversity spacing (avoid 3+ consecutive items from identical domain)
    var results = [];
    var usedUrls = {};
    var pool = scored.slice();
    var lastDom = '', domRun = 0;
    while (pool.length && results.length < 80) {
      var pick = 0;
      if (domRun >= 2 && pool.length > 1) {
        for (var dp = 1; dp < Math.min(pool.length, 6); dp++) {
          if (webDomainOf(pool[dp].it.u) !== lastDom && (pool[0].score - pool[dp].score) < 3.0) {
            pick = dp; break;
          }
        }
      }
      var ch = pool.splice(pick, 1)[0];
      if (usedUrls[ch.it.u]) continue;
      usedUrls[ch.it.u] = 1;
      var dm = webDomainOf(ch.it.u);
      if (dm === lastDom) domRun++; else { lastDom = dm; domRun = 1; }
      results.push(ch.it);
    }

    // 3. Gated templates (Plan Section 4): ONLY participate when real entity evidence exists
    //    AND no strict site:/filetype:/"phrase" operator would be violated; NEVER pad zero-hit gibberish!
    //    Always appended AFTER authoritative curated hits so Top-1..N precision is never degraded,
    //    while restoring authentic 2009 Yahoo! Answers / eHow / Baidu Zhidao / forum / content-farm tail results.
    var allowTpls = results.length > 0 && !parsed.sites.length && !parsed.filetypes.length && !parsed.phrases.length && results.length < 30;
    if (allowTpls) {
      var tplPool = [];
      for (var ti2 = 0; ti2 < DATA.tpl.length; ti2++) {
        var tp = DATA.tpl[ti2];
        if ((cjk && tp.lang !== 'zh') || (!cjk && tp.lang !== 'en')) continue;
        if (filterCat === 'videos' && tp.cat !== 'vid') continue;
        if (filterCat === 'forums' && tp.cat !== 'forum' && tp.cat !== 'qa') continue;
        if (filterCat === 'reviews' && tp.cat !== 'shop' && tp.cat !== 'blog') continue;
        // Prefer category-appropriate templates
        if (parsed.intents.download && tp.cat !== 'dl' && tp.cat !== 'forum' && tp.cat !== 'qa') continue;
        if ((parsed.intents.product || parsed.models.length) && tp.cat !== 'shop' && tp.cat !== 'forum' && tp.cat !== 'blog' && tp.cat !== 'qa' && tp.cat !== 'farm') continue;
        tplPool.push(tp);
      }
      // Deterministic shuffle
      for (var si2 = tplPool.length - 1; si2 > 0; si2--) {
        var sj = Math.floor(rng() * (si2 + 1));
        var tmp = tplPool[si2]; tplPool[si2] = tplPool[sj]; tplPool[sj] = tmp;
      }
      var maxExtra = parsed.models.length
        ? Math.min(4, Math.max(2, 12 - results.length))
        : (results.length < 8 ? Math.min(8, 16 - results.length) : 5);
      var added = 0;
      for (var tk = 0; tk < tplPool.length && added < maxExtra; tk++) {
        var filled = fillTemplate(tplPool[tk], parsed.cleanNorm || q, parsed.norm, rng);
        // Respect -exclude on template outputs too
        if (parsed.excludes.length) {
          var ft = (filled.t + ' ' + filled.u + ' ' + filled.s).toLowerCase();
          var hitEx = false;
          for (var xe = 0; xe < parsed.excludes.length; xe++) {
            if (gq.hasWord(ft, parsed.excludes[xe])) { hitEx = true; break; }
          }
          if (hitEx) continue;
        }
        if (usedUrls[filled.u]) continue;
        usedUrls[filled.u] = 1;
        results.push(filled);
        added++;
      }
    }

    // 4. Spell suggestion ("Did you mean") when results are empty/sparse
    var suggestion = null;
    if (results.length < 3 && !special) {
      suggestion = gq.suggest(parsed, (DATA.idx && DATA.idx.vocab) || [], getVocabSet(DATA));
    }

    // 5. Real result count, timing, FCC notice, co-occurrence related searches, and separate ads
    var totalNum = results.length;
    var elapsed = (0.05 + ((seed % 19) / 100)).toFixed(2);

    var fccRemoved = 0;
    if (results.length > 0 && (fccHits > 0 || FCC_RE.test(q))) {
      fccRemoved = 1 + (seed % 4);
    }

    // Co-occurrence related searches built from actual matched results (empty when 0 hits)
    var related = [];
    if (results.length > 0) {
      var relSeen = {};
      var baseLow = (parsed.cleanNorm || parsed.norm).toLowerCase();
      relSeen[baseLow] = 1;
      var relBase = compactQueryForTpl(parsed.cleanNorm || q, cjk);
      for (var r1 = 0; r1 < Math.min(results.length, 12) && related.length < 8; r1++) {
        var rks = results[r1].k || [];
        for (var r2 = 0; r2 < rks.length && related.length < 8; r2++) {
          var kw = String(rks[r2]).trim();
          var klw = kw.toLowerCase();
          if (klw.length < 2 || relSeen[klw] || baseLow.indexOf(klw) !== -1) continue;
          if (isCJK(kw) !== cjk) continue;
          relSeen[klw] = 1;
          related.push(relBase + ' ' + kw);
        }
      }
    }

    // Sponsored Links (ads ranked separately, only shown when query has matches or a commercial/special match)
    var ads = [];
    if (results.length > 0 || special) {
      var adPool = (cjk ? DATA.adsZh : DATA.adsEn).slice();
      for (var ai2 = adPool.length - 1; ai2 > 0; ai2--) {
        var aj = Math.floor(rng() * (ai2 + 1));
        var atmp = adPool[ai2]; adPool[ai2] = adPool[aj]; adPool[aj] = atmp;
      }
      ads = adPool.slice(0, 3 + (seed % 2));
    }

    return {
      query: q,
      parsed: parsed,
      cjk: cjk,
      results: results,
      total: totalNum,
      totalStr: totalNum.toLocaleString('en-US'),
      elapsed: elapsed,
      fccRemoved: fccRemoved,
      related: related,
      ads: ads,
      tokens: parsed.terms,
      special: special,
      suggestion: suggestion,
      truncatedWord: truncatedWord
    };
  }

  function highlightTerms(text, tokens, rawQ) {
    var safe = esc(text);
    var words = [];
    if (rawQ && rawQ.length >= 2) words.push(rawQ);
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].length >= 2) words.push(tokens[i]);
    }
    if (!words.length) return safe;
    // Dedupe and sort longest first
    var seen = {}, uniq = [];
    for (var j = 0; j < words.length; j++) {
      var w = words[j].toLowerCase();
      if (!seen[w]) { seen[w] = 1; uniq.push(words[j]); }
    }
    uniq.sort(function (a, b) { return b.length - a.length; });
    var pat = uniq.slice(0, 8).map(function (w) {
      return esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('|');
    if (!pat) return safe;
    try {
      return safe.replace(new RegExp('(' + pat + ')', 'gi'), '<b>$1</b>');
    } catch (e) {
      return safe;
    }
  }

  function buildSerpDocument(state) {
    var DATA = window.GSEARCH_DATA || {};
    var sprite = DATA.sprite || '';
    var res = runSearch(state.query, state.filter);
    if (!res) return '';
    var totalItems = res.results.length;
    var totalPages = totalItems > 0 ? Math.ceil(totalItems / 10) : 0;
    var page = totalPages > 0 ? Math.max(1, Math.min(totalPages, state.page || 1)) : 1;
    var startIdx = (page - 1) * 10;
    var slice = res.results.slice(startIdx, startIdx + 10);
    var lang = state.lang || (res.cjk ? 'zh' : 'en');
    var zh = lang === 'zh';
    var showOpts = !!state.showOpts;
    var visited = state.visited || {};

    function L(z, e) { return zh ? z : e; }

    var endIdx = startIdx + slice.length;
    var countText = totalItems === 0
      ? (zh ? '没有找到符合 <b>' + esc(res.query) + '</b> 的网页（用时 <b>' + res.elapsed + '</b> 秒）'
            : 'No results for <b>' + esc(res.query) + '</b>.  (<b>' + res.elapsed + '</b> seconds)&nbsp;')
      : (zh
          ? '共有 <b>' + res.totalStr + '</b> 项符合 <b>' + esc(res.query) + '</b> 的查询结果，以下是第 <b>' + (startIdx + 1) + '</b> - <b>' + endIdx + '</b> 项 （搜索用时 <b>' + res.elapsed + '</b> 秒）'
          : 'Results <b>' + (startIdx + 1) + '</b> - <b>' + endIdx + '</b> of <b>' + res.totalStr + '</b> for <b>' + esc(res.query) + '</b>.  (<b>' + res.elapsed + '</b> seconds)&nbsp;');

    var sugHtml = '';
    if (res.suggestion) {
      sugHtml = '<div class="gsug">' + L('您是不是要找：', 'Did you mean: ') + '<a href="#" data-q="' + esc(res.suggestion) + '"><b><i>' + esc(res.suggestion) + '</i></b></a></div>';
    }

    // Build results HTML (or genuine 2009 empty-result state)
    var itemsHtml = '';
    var noResHtml = '';
    if (totalItems === 0 && !res.special) {
      var fltReset = (state.filter && state.filter !== 'all')
        ? '<p><a href="#" data-flt="all"><b>' + L('显示所有结果（清除筛选）', 'Show all results (clear filter)') + '</b></a></p>'
        : '';
      noResHtml =
        '<div id="nores">' +
          '<p>' + (zh
            ? '找不到和您的查询 “<b>' + esc(res.query) + '</b>” 相符的网页。'
            : 'Your search - <b>' + esc(res.query) + '</b> - did not match any documents.') + '</p>' +
          fltReset +
          '<p>' + L('建议：', 'Suggestions:') + '</p>' +
          '<ul>' +
            '<li>' + L('请检查输入字词有无错误。', 'Make sure all words are spelled correctly.') + '</li>' +
            '<li>' + L('请尝试其他查询词。', 'Try different keywords.') + '</li>' +
            '<li>' + L('请改用较常见的字词或减少限制条件。', 'Try more general keywords or fewer operators.') + '</li>' +
          '</ul>' +
        '</div>';
    } else {
      for (var i = 0; i < slice.length; i++) {
        var it = slice[i];
        var fullUrl = /^https?:\/\//i.test(it.u) ? it.u : 'http://' + it.u;
        var isVis = !!visited[it.u];
        var linkAttr = it.site
          ? 'data-site="' + esc(it.site) + '"'
          : 'data-dead="' + esc(fullUrl) + '"';
        var poi = it.site && window.KC09 && window.KCMap ? KC09.docs.findIndex(function (doc) { return doc.site === it.site; }) : -1;
        var reviewLink = '';
        var coastal = it.site && window.Coast09 ? Coast09.docs.findIndex(d=>d.site===it.site) : -1;
        if (coastal >= 0) {
          var n = CoastMaps[coastal >> 2].reviews[coastal % 4].length;
          reviewLink = ' - <a href="#" class="fl" data-site="maps" data-kc="coast' + coastal + '">' +
            L('Google 地图上的 ' + n + ' 条评论', n + ' reviews on Google Maps') + '</a>';
        }
        if (poi >= 0) {
          var count = KCMap.reviewCount(poi);
          reviewLink = ' - <a href="#" class="fl" data-site="maps" data-kc="' + poi + '">' +
            L('Google 地图上的 ' + count + ' 条评论', count + ' reviews on Google Maps') + '</a>';
        }
        if (poi === 0) {
          reviewLink += ' - <a href="#" class="fl" data-site="kcguide">' + L('地下城六层剖面图', 'Guide to the six levels') + '</a>';
        }
        var titleHtml = highlightTerms(it.t, res.tokens, res.query);
        var snipHtml = highlightTerms(it.s, res.tokens, res.query);
        var szStr = it.sz ? (' - ' + esc(it.sz) + ' - ') : ' - ';
        itemsHtml +=
          '<li class="g">' +
            '<h3 class="r"><a href="#" class="l' + (isVis ? ' vis' : '') + '" ' + linkAttr + ' data-url="' + esc(fullUrl) + '">' + titleHtml + '</a></h3>' +
            '<div class="s">' + snipHtml + '<br>' +
              '<cite>' + esc(it.u) + '</cite>' +
              '<span class="gl">' + szStr +
                '<a href="#" class="fl" data-cached="' + esc(it.u) + '">' + L('网页快照', 'Cached') + '</a> - ' +
                '<a href="#" class="fl" data-sim="' + esc((it.k && it.k[0]) || res.query) + '">' + L('类似网页', 'Similar') + '</a>' + reviewLink +
              '</span>' +
            '</div>' +
          '</li>';
      }
    }

    // Build Sponsored Links HTML
    var adsHtml = '';
    for (var ai = 0; ai < res.ads.length; ai++) {
      var ad = res.ads[ai];
      adsHtml +=
        '<div class="ad">' +
          '<a href="#" class="adt" data-dead="http://' + esc(ad.u) + '" data-url="http://' + esc(ad.u) + '">' + esc(ad.t) + '</a><br>' +
          '<span class="add">' + esc(ad.d1) + '<br>' + esc(ad.d2) + '</span><br>' +
          '<span class="adu">' + esc(ad.u) + '</span>' +
        '</div>';
    }

    // Build Related Searches (only when related terms exist)
    var brsHtml = '';
    if (res.related && res.related.length) {
      var relRows = '';
      var halfR = Math.ceil(res.related.length / 2);
      for (var ri = 0; ri < halfR; ri++) {
        var r1 = res.related[ri] || '';
        var r2 = res.related[ri + halfR] || '';
        relRows += '<tr><td>' + (r1 ? ('<a href="#" data-q="' + esc(r1) + '">' + esc(r1) + '</a>') : '') + '</td><td>' + (r2 ? ('<a href="#" data-q="' + esc(r2) + '">' + esc(r2) + '</a>') : '') + '</td></tr>';
      }
      brsHtml = '<div id="brs"><div class="brsh">' + L('与 <b>' + esc(compactQueryForTpl(res.query, res.cjk)) + '</b> 相关的搜索', 'Searches related to: <b>' + esc(compactQueryForTpl(res.query, res.cjk)) + '</b>') + '</div><table>' + relRows + '</table></div>';
    }

    // Build authentic 2009 Goooooooooogle dynamic pagination (hidden when <= 1 page)
    var navHtml = '';
    if (totalPages > 1) {
      var winStart = Math.max(1, page - 4);
      var winEnd = Math.min(totalPages, winStart + 9);
      if (winEnd - winStart < 9) winStart = Math.max(1, winEnd - 9);
      var navCells = '';
      if (page > 1) {
        navCells += '<td class="b"><a href="#" data-p="' + (page - 1) + '"><span class="csb gprev"></span><div>' + L('上一页', 'Previous') + '</div></a></td>';
      } else {
        navCells += '<td class="b"><span class="csb gstart"></span></td>';
      }
      for (var pn = winStart; pn <= winEnd; pn++) {
        if (pn === page) {
          navCells += '<td class="cur"><span class="csb gcur"></span>' + pn + '</td>';
        } else {
          navCells += '<td><a href="#" data-p="' + pn + '"><span class="csb go"></span>' + pn + '</a></td>';
        }
      }
      if (page < totalPages) {
        navCells += '<td class="b"><a href="#" data-p="' + (page + 1) + '"><span class="csb gnext"></span><div>' + L('下一页', 'Next') + '</div></a></td>';
      } else {
        navCells += '<td class="b"><span class="csb gend"></span></td>';
      }
      navHtml = '<table id="nav"><tr>' + navCells + '</tr></table>';
    }

    // Optional FCC 09-4A bottom notice (authentic 2009 DMCA/ChillingEffects style)
    var fccHtml = '';
    if (res.fccRemoved > 0) {
      fccHtml = '<p class="fcc-note"><i>' + (zh
        ? '根据联邦通信委员会（FCC）第 09-4A 号紧急指令，我们已从本页中移除了 ' + res.fccRemoved + ' 条搜索结果。如需了解详情，请查阅 <a href="#" data-dead="http://www.fcc.gov/emergency09-4a/" data-url="http://www.fcc.gov/emergency09-4a/">联邦通知</a>。'
        : 'In response to a federal order received by Google under FCC Emergency Directive 09-4A, we have removed ' + res.fccRemoved + ' result(s) from this page. If you wish, you may <a href="#" data-dead="http://www.fcc.gov/emergency09-4a/" data-url="http://www.fcc.gov/emergency09-4a/">read the notice</a>.') + '</i></p>';
    }

    // Optional 2009 Search Options left sidebar
    var optsHtml = '';
    if (showOpts) {
      var cats = [
        ['all', L('所有结果', 'All results')],
        ['videos', L('视频', 'Videos')],
        ['forums', L('论坛', 'Forums')],
        ['reviews', L('评论', 'Reviews')]
      ];
      optsHtml = '<td id="leftnav" valign="top"><ul class="optl">';
      for (var oi = 0; oi < cats.length; oi++) {
        var cid = cats[oi][0], clbl = cats[oi][1];
        var active = (state.filter || 'all') === cid;
        optsHtml += '<li class="' + (active ? 'on' : '') + '">' + (active ? ('<b>' + clbl + '</b>') : ('<a href="#" data-flt="' + cid + '">' + clbl + '</a>')) + '</li>';
      }
      optsHtml += '</ul><div class="optsep"></div><ul class="optl">' +
        '<li class="on"><b>' + L('时间不限', 'Any time') + '</b></li>' +
        '<li><a href="#" data-flt="all">' + L('过去 24 小时', 'Past 24 hours') + '</a></li>' +
        '<li><a href="#" data-flt="all">' + L('过去 1 周', 'Past week') + '</a></li>' +
        '<li><a href="#" data-flt="all">' + L('过去 1 年', 'Past year') + '</a></li>' +
      '</ul></td>';
    }

    // Authentic 2009 32-word limit notice + Special OneBoxes (only on page 1)
    var oneboxHtml = '';
    if (res.truncatedWord) {
      oneboxHtml += '<div class="gwarn">' + (zh
        ? '“<b>' + esc(res.truncatedWord) + '</b>”及其后的字词已被忽略，因为 Google 将查询限制在 32 个字词以内。'
        : '"<b>' + esc(res.truncatedWord) + '</b>" (and any subsequent words) was ignored because we limit queries to 32 words.') + '</div>';
    }
    if (page === 1 && res.special) {
      var sp = res.special;
      if (sp.type === 'fx') {
        var fm = CURR_META[sp.from] || CURR_META.USD;
        var tm = CURR_META[sp.to] || CURR_META.CNY;
        var rate = tm.r / fm.r;
        var converted = sp.amount * rate;
        var amtStr = Number(sp.amount.toPrecision(10)).toLocaleString('en-US');
        var outStr = converted >= 100 ? converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : converted.toFixed(converted < 1 ? 4 : 2);
        var unitRateStr = rate < 0.1 ? rate.toFixed(4) : rate.toFixed(3);
        var currKeys = Object.keys(CURR_META);
        function currOpts(sel) {
          return currKeys.map(function (ck) {
            var lbl = zh ? (ck + ' - ' + CURR_META[ck].zh) : (ck + ' - ' + CURR_META[ck].en);
            return '<option value="' + ck + '"' + (ck === sel ? ' selected' : '') + '>' + lbl + '</option>';
          }).join('');
        }
        oneboxHtml += '<div class="ob ob-fx">' +
          '<div class="ob-fxtop">' +
            '<div class="ob-cico">&#9638;</div>' +
            '<div>' +
              '<div class="ob-cres"><b>' + esc(amtStr) + ' ' + esc(zh ? fm.zh : fm.en) + ' (' + sp.from + ') = ' + esc(outStr) + ' ' + esc(zh ? tm.zh : tm.en) + ' (' + sp.to + ')</b></div>' +
              '<div class="ob-sub">1 ' + sp.from + ' = ' + unitRateStr + ' ' + sp.to + ' &middot; ' + L('2009年11月5日 参考汇率（数据仅供参考）', 'Nov 5, 2009 indicative exchange rate (Disclaimer)') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="ob-trbar" style="margin:7px 0 0">' +
            '<input id="fx-amt" type="text" value="' + esc(sp.amount) + '" style="width:76px;height:20px;font:12px arial,sans-serif;padding:1px 4px;border:1px solid #999">' +
            '<select id="fx-from">' + currOpts(sp.from) + '</select>' +
            '<button type="button" id="fx-swp" title="' + L('互换货币', 'Swap') + '">&#8644;</button>' +
            '<select id="fx-to">' + currOpts(sp.to) + '</select>' +
            '<button type="button" id="fx-go">' + L('换算', 'Convert') + '</button>' +
          '</div>' +
        '</div>';
      } else if (sp.type === 'calc') {
        oneboxHtml += '<div class="ob ob-calc">' +
          '<div class="ob-cico">&#9638;</div>' +
          '<div><div class="ob-cres"><b>' + esc(sp.expr) + ' = ' + esc(sp.result) + '</b></div>' +
          (sp.note ? '<div class="ob-sub">' + esc(sp.note) + '</div>' : '') +
          '<div class="ob-sub"><a href="#" data-dead="http://www.google.com/help/calculator.html" data-url="http://www.google.com/help/calculator.html">' + L('有关计算器的详细信息', 'More about calculator.') + '</a></div></div></div>';
      } else if (sp.type === 'url') {
        var uHref = 'http://' + sp.full;
        var uAttr = sp.site ? ('data-site="' + esc(sp.site) + '"') : ('data-dead="' + esc(uHref) + '"');
        oneboxHtml += '<div class="ob ob-url">' +
          '<div>' + L('直接访问该网址：', 'Try the web address directly: ') + '<a href="#" ' + uAttr + ' data-url="' + esc(uHref) + '"><b>' + esc(sp.full) + '</b></a></div>' +
          '<div class="ob-sub" style="margin-top:6px">' + L('Google 还提供有关此网址的以下信息：', 'Google can show you the following information for this URL:') + '</div>' +
          '<ul class="ob-ul">' +
            '<li><a href="#" data-q="' + esc(sp.host.replace(/^www\./, '').split('.')[0]) + '">' + L('查找与 ', 'Find web pages that are similar to ') + esc(sp.host) + L(' 类似的网页', '') + '</a></li>' +
            '<li><a href="#" data-q="link:' + esc(sp.host) + '">' + L('查找链接到 ', 'Find web pages that link to ') + esc(sp.host) + L(' 的网页', '') + '</a></li>' +
            '<li><a href="#" data-q="' + esc(sp.host) + ' news">' + L('查找来自 ', 'Find web pages from the site ') + esc(sp.host) + L(' 的网页', '') + '</a></li>' +
            '<li><a href="#" data-q="&quot;' + esc(sp.host) + '&quot;">' + L('查找包含“', 'Find web pages that contain the term "') + esc(sp.host) + (zh ? '”的网页' : '"') + '</a></li>' +
          '</ul></div>';
      } else if (sp.type === 'translate') {
        var langs = [['en', L('英语', 'English')], ['zh', L('中文(简体)', 'Chinese (Simplified)')], ['es', L('西班牙语', 'Spanish')], ['fr', L('法语', 'French')], ['ja', L('日语', 'Japanese')]];
        function optSel(sel) {
          return langs.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === sel ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('');
        }
        oneboxHtml += '<div class="ob ob-tr">' +
          '<div class="ob-trh"><b>Google ' + L('翻译', 'Translate') + '</b> <span class="ob-sub">— translate.google.com</span></div>' +
          '<div class="ob-trbar">' +
            '<label>' + L('源语言：', 'From:') + ' <select id="tr-from">' + optSel(sp.from) + '</select></label> ' +
            '<label>' + L('目标语言：', 'To:') + ' <select id="tr-to">' + optSel(sp.to) + '</select></label> ' +
            '<button type="button" id="tr-go">' + L('翻译', 'Translate') + '</button>' +
          '</div>' +
          '<div class="ob-trgrid">' +
            '<textarea id="tr-in" rows="2" placeholder="' + L('输入文字或网址...', 'Enter text or a webpage URL...') + '">' + esc(sp.src) + '</textarea>' +
            '<div id="tr-out">' + (sp.out ? esc(sp.out) : '<span class="ob-sub">' + L('翻译结果将显示在此处', 'Translation will appear here') + '</span>') + '</div>' +
          '</div></div>';
      } else if (sp.type === 'num') {
        var nTitle = sp.kind === 'zip' ? L('邮政编码查询：', 'ZIP Code / Map: ') + sp.code
          : sp.kind === 'area' ? L('电话区号：', 'Area Code ') + sp.code
          : sp.kind === 'track' ? sp.carrier + L(' 快递单号查询：', ' Package Tracking: ') + sp.code
          : sp.kind === 'hotline' ? L('公共服务号码：', 'Service Number: ') + sp.code
          : sp.kind === 'phone' ? L('电话号码查询：', 'Phone Number Lookup: ') + sp.code
          : L('数字信息：', 'Number: ') + sp.code;
        var extraLk = sp.kind === 'zip'
          ? ' <a href="#" data-site="maps" data-url="http://maps.google.com/maps?q=' + esc(sp.code) + '">' + L('在 Google 地图上查看', 'View on Google Maps') + '</a>'
          : (sp.kind === 'track' ? ' <a href="#" data-dead="http://www.ups.com/WebTracking/track?trackNums=' + esc(sp.code) + '" data-url="http://www.ups.com/WebTracking/track?trackNums=' + esc(sp.code) + '">' + L('查看物流状态', 'Track status on ' + sp.carrier + '.com') + '</a>' : '');
        oneboxHtml += '<div class="ob ob-num">' +
          '<div class="ob-nt">' + esc(nTitle) + '</div>' +
          '<div class="ob-nd">' + esc(sp.desc) + extraLk + '</div>' +
        '</div>';
      }
    }

    return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="fna-responsive" content="1"><title>' + esc(res.query) + ' - Google Search</title><style>' +
      'html,body{margin:0;padding:0;background:#fff;color:#000;font:13px/1.35 arial,sans-serif}' +
      'a{color:#00c}a:visited,a.vis{color:#551a8b}a:active{color:#c00}' +
      '#gbar{height:22px;padding:0 8px;font-size:13px;border-bottom:1px solid #c9d7f1;display:flex;justify-content:space-between;align-items:center;white-space:nowrap}' +
      '#gbar .glk a,#gbar .glk b{margin-right:10px}#gbar .grk{font-size:12px}#gbar .grk a{margin:0 4px}' +
      '#shead{padding:10px 10px 10px 12px;display:flex;align-items:center;gap:12px}' +
      '#logo{display:block;width:103px;height:39px;background:url("' + sprite + '") 0 -26px no-repeat;flex:none;cursor:pointer;text-decoration:none}' +
      '#sfrm{display:flex;align-items:center;gap:5px;flex:1;max-width:560px;min-width:0}' +
      '#qinp{flex:1;min-width:0;height:24px;font:16px arial,sans-serif;padding:2px 5px;border:1px solid #999;border-top-color:#666;border-left-color:#666;color:#000;background:#fff;outline:none}' +
      '#sbtn{height:28px;padding:0 12px;font:14px arial,sans-serif;cursor:pointer;flex:none}' +
      '#sadv{font-size:11px;line-height:14px;white-space:nowrap}' +
      '#ssb{background:#e5ecf9;border-top:1px solid #36c;padding:4px 10px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}' +
      '#ssb .opts{font-size:12px;margin-left:10px}#ssb .cnt{font-size:12px;color:#000}' +
      '#main{width:100%;border-collapse:collapse;margin-top:8px}' +
      '#leftnav{width:138px;padding:4px 8px 0 12px;border-right:1px solid #d3e1f9;font-size:12px}' +
      '.optl{list-style:none;margin:0;padding:0;line-height:22px}.optl li.on{color:#000}.optsep{height:1px;background:#d3e1f9;margin:8px 0}' +
      '#rescol{padding:4px 16px 10px 14px;vertical-align:top;max-width:640px}' +
      '.gwarn{margin:0 0 10px;padding:5px 8px;background:#fff8dc;border:1px solid #e6db55;font-size:12px;color:#333;max-width:536px}' +
      '.gsug{font-size:14px;color:#cc0000;margin:0 0 12px}.gsug a{color:#00c}' +
      '#nores{padding:4px 0 20px;max-width:546px;font-size:13px;line-height:1.5}#nores ul{margin:6px 0 0 20px;padding:0}' +
      '.ob{margin:0 0 14px;padding:8px 10px;max-width:536px;border:1px solid #c9d7f1;background:#f5f8fd;font-size:13px}' +
      '.ob-calc{display:flex;align-items:flex-start;gap:10px;background:#fff;border:none;border-bottom:1px solid #e5ecf9;padding:4px 0 10px}' +
      '.ob-fxtop{display:flex;align-items:flex-start;gap:10px}' +
      '.ob-cico{width:28px;height:30px;line-height:28px;text-align:center;font-size:20px;color:#555;background:#eee;border:1px solid #bbb;flex:none}' +
      '.ob-cres{font-size:16px;color:#000;line-height:1.3}.ob-sub{font-size:11px;color:#666;margin-top:2px}' +
      '.ob-url{background:#fff;border:1px solid #c9d7f1;padding:8px 10px}.ob-ul{margin:4px 0 0 18px;padding:0;font-size:12px;line-height:1.6}' +
      '.ob-num{background:#f5f8fd;border:1px solid #c9d7f1}.ob-nt{font-size:14px;font-weight:bold;color:#000;margin-bottom:3px}.ob-nd{font-size:12px;color:#222}' +
      '.ob-trh{font-size:13px;margin-bottom:6px}.ob-trbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px;margin-bottom:6px}' +
      '.ob-trbar select,.ob-trbar button{font:12px arial,sans-serif;padding:1px 5px}' +
      '.ob-trgrid{display:flex;gap:8px}.ob-trgrid textarea{flex:1;font:13px arial,sans-serif;padding:4px;border:1px solid #999;resize:none;background:#fff;color:#000}' +
      '#tr-out{flex:1;padding:5px 7px;background:#fff;border:1px solid #c9d7f1;min-height:42px;font-size:14px;color:#000;word-break:break-word}' +
      '#rso{list-style:none;margin:0;padding:0}' +
      'li.g{margin:0 0 15px;max-width:546px;word-wrap:break-word;overflow-wrap:break-word}' +
      'h3.r{margin:0;font-size:16px;font-weight:normal;line-height:1.25}' +
      'h3.r a.l{color:#00c;text-decoration:underline}h3.r a.l.vis{color:#551a8b}' +
      '.s{font-size:13px;line-height:1.38;color:#000;margin-top:1px}' +
      '.s b{font-weight:bold}' +
      'cite{font-style:normal;color:#008000;font-size:12px;word-break:break-all}' +
      '.gl{color:#666;font-size:12px}.gl a.fl{color:#77c;text-decoration:underline}' +
      '#rhscol{width:210px;padding:4px 10px 10px 12px;border-left:1px solid #c9d7f1;vertical-align:top}' +
      '.rhsh{color:#676767;font-size:11px;margin:0 0 8px}' +
      '.ad{margin:0 0 12px;font-size:12px;line-height:1.35}.adt{font-size:13px;color:#00c;text-decoration:underline}.add{color:#000}.adu{color:#008000;font-size:11px}' +
      '.fcc-note{margin:10px 0 14px;font-size:12px;color:#333;max-width:546px;line-height:1.45}' +
      '#brs{margin:16px 0 14px;padding-top:8px;border-top:1px solid #e5ecf9;max-width:546px}' +
      '#brs .brsh{font-size:13px;color:#676767;margin-bottom:6px}' +
      '#brs table{border-collapse:collapse;font-size:13px}#brs td{padding:2px 24px 2px 0}' +
      '#nav{margin:18px auto 16px;border-collapse:collapse;text-align:center;font-size:13px}' +
      '#nav td{padding:0 1px;vertical-align:top;text-align:center}#nav td.cur{font-weight:bold;color:#000}#nav td a{text-decoration:none;color:#00c}#nav td a:hover{text-decoration:underline}' +
      '#nav td.b a{font-weight:bold}#nav td.b div{margin-top:2px}' +
      '.csb{display:block;height:26px;background:url("' + sprite + '") no-repeat;margin:0 auto}' +
      '.gstart{width:22px;background-position:-24px 0}.gprev{width:44px;background-position:0 0}' +
      '.gcur{width:16px;background-position:-44px 0}.go{width:16px;background-position:-60px 0}' +
      '.gnext{width:60px;background-position:-76px 0}.gend{width:38px;background-position:-76px 0}' +
      '#bsf{background:#f0f0f0;border-top:1px solid #c9d7f1;border-bottom:1px solid #c9d7f1;padding:12px 10px;text-align:center;margin-top:14px}' +
      '#bsf input[type=text]{width:320px;height:22px;font:14px arial,sans-serif;padding:1px 4px;border:1px solid #999;border-top-color:#666}' +
      '#bsf input[type=submit]{height:26px;padding:0 10px;font:13px arial,sans-serif;margin-left:4px;cursor:pointer}' +
      '#ft{text-align:center;font-size:11px;color:#666;padding:10px 0 18px}#ft a{color:#00c;margin:0 6px}' +
      '#stbar{position:fixed;left:0;bottom:0;max-width:75%;padding:2px 7px;background:#e4ebf5;border-top:1px solid #b8c6db;border-right:1px solid #b8c6db;border-top-right-radius:3px;font:11px/15px Tahoma,Arial,sans-serif;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:none;pointer-events:none;z-index:99}' +
      '#toast{position:fixed;right:12px;bottom:10px;background:#fff9d7;border:1px solid #e2c822;padding:4px 9px;font-size:11px;color:#333;box-shadow:1px 1px 3px rgba(0,0,0,.18);display:none;z-index:100}' +
      '@media (max-width:640px){' +
        '#gbar{overflow-x:auto;font-size:12px;gap:8px}#gbar .grk{display:none}' +
        '#shead{flex-wrap:wrap;gap:6px;padding:6px 8px}#sadv{display:none}' +
        '#sfrm{flex-basis:100%;max-width:100%}#qinp{font-size:14px}#sbtn{padding:0 8px;font-size:12px}' +
        '#main,#main>tbody,#main>tbody>tr{display:block;width:100%}' +
        '#leftnav{display:block;width:auto;border-right:0;border-bottom:1px solid #d3e1f9;padding:4px 10px 6px}' +
        '.optl{display:flex;flex-wrap:wrap;gap:4px 12px;line-height:20px}' +
        '#rescol{display:block;max-width:100%;padding:6px 10px}' +
        '#rhscol{display:block;width:auto;border-left:0;border-top:1px solid #c9d7f1;padding:8px 10px;margin-top:8px}' +
        '.ob-trgrid{flex-direction:column}#brs td{padding:2px 12px 2px 0;font-size:12px}' +
        '#bsf input[type=text]{width:calc(100% - 76px);max-width:240px}' +
      '}' +
    'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}input[type=submit],input[type=text],#qinp,#sbtn{-webkit-appearance:none;appearance:none;border-radius:0;color:#000}input[type=submit],#sbtn{background:linear-gradient(#fff,#e2e2e2);border:1px solid #999}' +
      '</style></head><body>' +
      '<div id="gbar">' +
        '<div class="glk"><b>' + L('网页', 'Web') + '</b>' +
          '<a href="#" data-tab="images">' + L('图片', 'Images') + '</a>' +
          '<a href="#" data-tab="videos">' + L('视频', 'Videos') + '</a>' +
          '<a href="#" data-site="maps">' + L('地图', 'Maps') + '</a>' +
          '<a href="#" data-site="cnn">' + L('资讯', 'News') + '</a>' +
          '<a href="#" data-nav="shopping">' + L('购物', 'Shopping') + '</a>' +
          '<a href="#" data-site="gmail">Gmail</a>' +
          '<a href="#" data-nav="more">' + L('更多', 'more') + ' <small>&#9660;</small></a>' +
        '</div>' +
        '<div class="grk"><b>bmiller79@gmail.com</b> | <a href="#" data-nav="settings">' + L('设置', 'Settings') + '</a> | <a href="#" data-nav="signout">' + L('退出', 'Sign out') + '</a></div>' +
      '</div>' +
      '<div id="shead">' +
        '<a id="logo" href="#" title="Go to Google Home"></a>' +
        '<form id="sfrm"><input id="qinp" type="text" value="' + esc(res.query) + '" maxlength="2048" autocomplete="off"><input id="sbtn" type="submit" value="' + L('Google 搜索', 'Search') + '"></form>' +
        '<div id="sadv"><a href="#" data-nav="adv">' + L('高级搜索', 'Advanced Search') + '</a><br><a href="#" data-nav="pref">' + L('使用偏好', 'Preferences') + '</a></div>' +
      '</div>' +
      '<div id="ssb">' +
        '<div><b>' + L('网页', 'Web') + '</b> <a href="#" id="opt-tgl" class="opts">' + (showOpts ? L('隐藏选项', 'Hide options') : L('显示选项...', 'Show options...')) + '</a></div>' +
        '<div class="cnt">' + countText + '</div>' +
      '</div>' +
      '<table id="main"><tr>' +
        optsHtml +
        '<td id="rescol">' +
          sugHtml +
          oneboxHtml +
          (noResHtml || ('<ol id="rso">' + itemsHtml + '</ol>')) +
          fccHtml +
          brsHtml +
          navHtml +
        '</td>' +
        (adsHtml ? ('<td id="rhscol"><div class="rhsh">' + L('赞助商链接', 'Sponsored Links') + '</div>' + adsHtml + '</td>') : '') +
      '</tr></table>' +
      '<div id="bsf"><form id="bfrm"><input id="bq" type="text" value="' + esc(res.query) + '" autocomplete="off"><input type="submit" value="' + L('搜索', 'Search') + '"></form></div>' +
      '<div id="ft">&copy;2009 Google - <a href="#" data-home="1">' + L('Google 首页', 'Google Home') + '</a> - <a href="#" data-nav="ads">' + L('广告计划', 'Advertising Programs') + '</a> - <a href="#" data-nav="biz">' + L('商业解决方案', 'Business Solutions') + '</a> - <a href="#" data-nav="priv">' + L('隐私权', 'Privacy') + '</a> - <a href="#" data-nav="about">' + L('Google 大全', 'About Google') + '</a></div>' +
      '<div id="stbar"></div><div id="toast"></div>' +
      '<script>(function(){' +
        'var st=document.getElementById("stbar"),tt=document.getElementById("toast"),tm=0;' +
        'function toast(m){tt.textContent=m;tt.style.display="block";clearTimeout(tm);tm=setTimeout(function(){tt.style.display="none";},2400);}' +
        'var trg=document.getElementById("tr-go");' +
        'if(trg){trg.onclick=function(){var v=(document.getElementById("tr-in").value||"").trim(),to=document.getElementById("tr-to").value;if(!v)return;var lm={zh:"chinese",en:"english",es:"spanish",fr:"french",ja:"japanese"};parent.postMessage({cw:"gsearch",q:"translate "+v+" to "+(lm[to]||"chinese"),p:1},"*");};}' +
        'var fxg=document.getElementById("fx-go"),fxs=document.getElementById("fx-swp"),fxa=document.getElementById("fx-amt");' +
        'function runFx(){var a=(fxa&&fxa.value||"1").trim()||"1",f=document.getElementById("fx-from").value,t=document.getElementById("fx-to").value;parent.postMessage({cw:"gsearch",q:a+" "+f+" to "+t,p:1},"*");}' +
        'if(fxg){fxg.onclick=runFx;}' +
        'if(fxa){fxa.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();runFx();}};}' +
        'if(fxs){fxs.onclick=function(){var sf=document.getElementById("fx-from"),st2=document.getElementById("fx-to"),tmp=sf.value;sf.value=st2.value;st2.value=tmp;runFx();};}' +
        'document.addEventListener("mouseover",function(e){var a=e.target.closest("a[data-url]");if(a){st.textContent=a.getAttribute("data-url");st.style.display="block";}});' +
        'document.addEventListener("mouseout",function(e){if(e.target.closest("a[data-url]"))st.style.display="none";});' +
        'document.getElementById("logo").onclick=function(e){e.preventDefault();parent.postMessage({cw:"ghome"},"*");};' +
        'document.getElementById("sfrm").onsubmit=function(e){e.preventDefault();var v=document.getElementById("qinp").value.trim();if(v)parent.postMessage({cw:"gsearch",q:v,p:1},"*");};' +
        'document.getElementById("bfrm").onsubmit=function(e){e.preventDefault();var v=document.getElementById("bq").value.trim();if(v)parent.postMessage({cw:"gsearch",q:v,p:1},"*");};' +
        'document.getElementById("opt-tgl").onclick=function(e){e.preventDefault();parent.postMessage({cw:"gopts"},"*");};' +
        'document.addEventListener("click",function(e){' +
          'var a=e.target.closest("a");if(!a)return;' +
          'if(a.id==="logo")return;' +
          'e.preventDefault();' +
          'var tb=a.getAttribute("data-tab");if(tb){parent.postMessage({cw:"gtab",tab:tb},"*");return;}' +
          'var sk=a.getAttribute("data-site");if(sk){a.classList.add("vis");parent.postMessage({cw:"gvis",u:a.getAttribute("data-url")||""},"*");parent.postMessage({cw:"open",key:sk,kc:a.getAttribute("data-kc")},"*");return;}' +
          'var pq=a.getAttribute("data-q");if(pq){parent.postMessage({cw:"gsearch",q:pq,p:1},"*");return;}' +
          'var sm=a.getAttribute("data-sim");if(sm){parent.postMessage({cw:"gsearch",q:sm,p:1},"*");return;}' +
          'var pn=a.getAttribute("data-p");if(pn){parent.postMessage({cw:"gpage",p:+pn},"*");return;}' +
          'var fl=a.getAttribute("data-flt");if(fl){parent.postMessage({cw:"gflt",f:fl},"*");return;}' +
          'if(a.getAttribute("data-home")){parent.postMessage({cw:"ghome"},"*");return;}' +
          'var ca=a.getAttribute("data-cached");if(ca){toast(' + JSON.stringify(L('网页快照暂时无法连接：', 'Google Cache temporarily unavailable: ')) + '+ca);return;}' +
          'var dead=a.getAttribute("data-dead");if(dead){a.classList.add("vis");parent.postMessage({cw:"gvis",u:dead},"*");return;}' +
        '});' +
      '})();<\/script>' +
    '</body></html>';
  }

  window.GSEARCH = {
    run: runSearch,
    render: buildSerpDocument
  };
})();
