/* Deterministic late-2009 Google Search Results Page (SERP) engine & renderer.
 * Uses window.GSEARCH_DATA (compiled from 300 EN + 200 ZH + 200 templates + 100 lore
 * + genuine Google nav_logo7.png sprite).
 */
(function () {
  'use strict';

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

  function tokenize(norm) {
    var out = [];
    var parts = norm.split(/[\s,.;:!?()[\]"'\/\\|+-]+/).filter(Boolean);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.length >= 2 || /[\u4e00-\u9fff]/.test(p)) out.push(p);
      // Add CJK 2-char bigrams for Chinese substring matching
      if (/[\u4e00-\u9fff]{3,}/.test(p)) {
        for (var j = 0; j < p.length - 1; j++) {
          var bg = p.slice(j, j + 2);
          if (/[\u4e00-\u9fff]{2}/.test(bg)) out.push(bg);
        }
      }
    }
    return out;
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
    var slug = makeSlug(normQ, seed);
    var plus = encodeURIComponent(rawQ).replace(/%20/g, '+');
    var Q = titleCase(rawQ);
    var dates = tpl.lang === 'zh' ? DATES_ZH : DATES_EN;
    var dt = dates[seed % dates.length];
    function rep(s) {
      return s
        .replace(/\{Q\}/g, Q)
        .replace(/\{q\}/g, rawQ)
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

  function runSearch(rawQuery, filterCat) {
    var DATA = window.GSEARCH_DATA;
    var q = String(rawQuery || '').trim();
    if (!q || !DATA) return null;
    var norm = q.toLowerCase().replace(/\s+/g, ' ');
    var seed = fnv1a(norm + '|' + (filterCat || 'all'));
    var rng = mulberry32(seed);
    var cjk = isCJK(q);
    var tokens = tokenize(norm);

    // 1. Score all 600 curated items (EN + ZH + LORE)
    var pools = [DATA.lore, DATA.en, DATA.zh];
    var scored = [];
    var fccHits = 0;

    for (var p = 0; p < pools.length; p++) {
      var arr = pools[p];
      for (var i = 0; i < arr.length; i++) {
        var it = arr[i];
        var tl = it.t.toLowerCase();
        var sl = it.s.toLowerCase();
        var ul = it.u.toLowerCase();
        var kws = it.k || [];
        var score = 0;

        if (tl.indexOf(norm) !== -1) score += 55;
        if (ul.indexOf(norm.replace(/\s+/g, '')) !== -1) score += 30;
        for (var ki = 0; ki < kws.length; ki++) {
          var kw = String(kws[ki]).toLowerCase();
          if (kw === norm) score += 65;
          else if (norm.indexOf(kw) !== -1 && kw.length >= 2) score += 28;
          else if (kw.indexOf(norm) !== -1 && norm.length >= 2) score += 24;
        }
        for (var ti = 0; ti < tokens.length; ti++) {
          var tk = tokens[ti];
          if (tl.indexOf(tk) !== -1) score += 14;
          if (sl.indexOf(tk) !== -1) score += 5;
          for (var kj = 0; kj < kws.length; kj++) {
            if (String(kws[kj]).toLowerCase().indexOf(tk) !== -1) {
              score += 16;
              break;
            }
          }
        }

        if (score >= 14) {
          // Language-affinity boost so English queries rank EN results first and Chinese queries rank ZH results first
          var itemCjk = isCJK(it.t);
          if (itemCjk === cjk) score += 60; else score -= 35;
          // Optional filterCat narrowing
          if (filterCat === 'videos' && !/youtube|youku|tudou|vimeo|video|56\.com|metacafe|dailymotion/i.test(ul + ' ' + tl)) {
            score -= 10;
          } else if (filterCat === 'forums' && !/forum|bbs|tieba|tianya|mop|reddit|digg|slashdot|answers|zhidao|wenwen|douban|thread|topic/i.test(ul + ' ' + tl)) {
            score -= 10;
          } else if (filterCat === 'reviews' && !/review|rating|imdb|rotten|ign|pitchfork|douban|zol|cnet|amazon|newegg|dianping/i.test(ul + ' ' + tl)) {
            score -= 10;
          }
          if (score >= 12) {
            if (it.fcc) fccHits++;
            scored.push({ it: it, score: score + rng() * 2.5 });
          }
        }
      }
    }

    scored.sort(function (a, b) { return b.score - a.score; });

    // 2. Build deterministic shuffled template stream matching language
    var primaryTpls = [];
    var secondaryTpls = [];
    for (var ti2 = 0; ti2 < DATA.tpl.length; ti2++) {
      var tp = DATA.tpl[ti2];
      var langMatch = cjk ? (tp.lang === 'zh') : (tp.lang === 'en');
      if (filterCat === 'videos' && tp.cat !== 'vid') continue;
      if (filterCat === 'forums' && tp.cat !== 'forum' && tp.cat !== 'qa') continue;
      if (filterCat === 'reviews' && tp.cat !== 'shop' && tp.cat !== 'blog' && tp.cat !== 'farm') continue;
      if (langMatch) primaryTpls.push(tp);
      else secondaryTpls.push(tp);
    }
    if (!primaryTpls.length) primaryTpls = DATA.tpl.slice();

    function shuffle(arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(rng() * (i + 1));
        var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
      }
      return a;
    }

    var shufPrimary = shuffle(primaryTpls);
    var shufSecondary = shuffle(secondaryTpls);
    var tplQueue = shufPrimary.concat(shufSecondary);
    var tplCursor = 0;

    // 3. Combine top curated matches (up to 18) + deterministic templates up to 100 results (10 pages)
    var results = [];
    var usedUrls = {};
    var maxCurated = Math.min(scored.length, 18);
    for (var ci = 0; ci < maxCurated; ci++) {
      var cItem = scored[ci].it;
      if (usedUrls[cItem.u]) continue;
      usedUrls[cItem.u] = 1;
      results.push(cItem);
    }

    // Interleave a few dynamic templates into positions 4..9 if curated hits are huge, so every query feels organic
    while (results.length < 100 && tplCursor < tplQueue.length) {
      var filled = fillTemplate(tplQueue[tplCursor++], q, norm, rng);
      if (usedUrls[filled.u]) continue;
      usedUrls[filled.u] = 1;
      results.push(filled);
    }
    // If filtered category had fewer than 100 templates, top up from all templates
    if (results.length < 40) {
      var extra = shuffle(DATA.tpl);
      for (var ei = 0; ei < extra.length && results.length < 40; ei++) {
        var f2 = fillTemplate(extra[ei], q, norm, rng);
        if (!usedUrls[f2.u]) { usedUrls[f2.u] = 1; results.push(f2); }
      }
    }

    // 4. Deterministic metadata: total results, timing, related searches, sponsored links, FCC 09-4A count
    var baseCount = scored.length >= 6 ? 1800000 : (scored.length >= 2 ? 340000 : 18400);
    var totalNum = Math.round((baseCount * (0.4 + rng() * 14.5)) / 100) * 100;
    if (totalNum < 1200) totalNum = 1200 + Math.floor(rng() * 8800);
    var elapsed = (0.09 + rng() * 0.27).toFixed(2);

    var fccRemoved = 0;
    if (fccHits > 0 || FCC_RE.test(q)) {
      fccRemoved = 1 + (seed % 4);
    }

    // Related searches (8 deterministic queries)
    var relSuffixEn = ['2009', 'wiki', 'forum', 'review', 'download', 'price', 'news', 'guide', 'video', 'faq', 'map', 'tips'];
    var relSuffixZh = ['2009', '百度百科', '下载', '怎么样', '论坛', '最新消息', '价格', '视频', '攻略', '问答', '图片', '官网'];
    var suf = shuffle(cjk ? relSuffixZh : relSuffixEn);
    var related = [];
    for (var ri = 0; ri < 8; ri++) {
      var cand = q + ' ' + suf[ri];
      related.push(cand);
    }

    // Sponsored Links (3-4 deterministic ads)
    var adPool = cjk ? DATA.adsZh : DATA.adsEn;
    var ads = shuffle(adPool).slice(0, 3 + (seed % 2));

    return {
      query: q,
      cjk: cjk,
      results: results,
      totalStr: totalNum.toLocaleString('en-US'),
      elapsed: elapsed,
      fccRemoved: fccRemoved,
      related: related,
      ads: ads,
      tokens: tokens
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
    var page = Math.max(1, Math.min(10, state.page || 1));
    var totalPages = Math.max(1, Math.min(10, Math.ceil(res.results.length / 10)));
    if (page > totalPages) page = totalPages;
    var startIdx = (page - 1) * 10;
    var slice = res.results.slice(startIdx, startIdx + 10);
    var lang = state.lang || (res.cjk ? 'zh' : 'en');
    var zh = lang === 'zh';
    var showOpts = !!state.showOpts;
    var visited = state.visited || {};

    function L(z, e) { return zh ? z : e; }

    var endIdx = startIdx + slice.length;
    var countText = zh
      ? '约有 <b>' + res.totalStr + '</b> 项符合 <b>' + esc(res.query) + '</b> 的查询结果，以下是第 <b>' + (startIdx + 1) + '</b> - <b>' + endIdx + '</b> 项 （搜索用时 <b>' + res.elapsed + '</b> 秒）'
      : 'Results <b>' + (startIdx + 1) + '</b> - <b>' + endIdx + '</b> of about <b>' + res.totalStr + '</b> for <b>' + esc(res.query) + '</b>.  (<b>' + res.elapsed + '</b> seconds)&nbsp;';

    // Build results HTML
    var itemsHtml = '';
    for (var i = 0; i < slice.length; i++) {
      var it = slice[i];
      var fullUrl = /^https?:\/\//i.test(it.u) ? it.u : 'http://' + it.u;
      var isVis = !!visited[it.u];
      var linkAttr = it.site
        ? 'data-site="' + esc(it.site) + '"'
        : 'data-dead="' + esc(fullUrl) + '"';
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
              '<a href="#" class="fl" data-sim="' + esc((it.k && it.k[0]) || res.query) + '">' + L('类似网页', 'Similar') + '</a>' +
            '</span>' +
          '</div>' +
        '</li>';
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

    // Build Related Searches (2 columns x 4 rows)
    var relRows = '';
    for (var ri = 0; ri < 4; ri++) {
      var r1 = res.related[ri] || '';
      var r2 = res.related[ri + 4] || '';
      relRows += '<tr><td><a href="#" data-q="' + esc(r1) + '">' + esc(r1) + '</a></td><td><a href="#" data-q="' + esc(r2) + '">' + esc(r2) + '</a></td></tr>';
    }

    // Build authentic 2009 Goooooooooogle pagination using nav_logo7.png sprite slices
    var navCells = '';
    if (page > 1) {
      navCells += '<td class="b"><a href="#" data-p="' + (page - 1) + '"><span class="csb gprev"></span><div>' + L('上一页', 'Previous') + '</div></a></td>';
    } else {
      navCells += '<td class="b"><span class="csb gstart"></span></td>';
    }
    for (var pn = 1; pn <= totalPages; pn++) {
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

    return '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(res.query) + ' - Google Search</title><style>' +
      'html,body{margin:0;padding:0;background:#fff;color:#000;font:13px/1.35 arial,sans-serif}' +
      'a{color:#00c}a:visited,a.vis{color:#551a8b}a:active{color:#c00}' +
      '#gbar{height:22px;padding:0 8px;font-size:13px;border-bottom:1px solid #c9d7f1;display:flex;justify-content:space-between;align-items:center;white-space:nowrap}' +
      '#gbar .glk a,#gbar .glk b{margin-right:10px}#gbar .grk{font-size:12px}#gbar .grk a{margin:0 4px}' +
      '#shead{padding:10px 10px 10px 12px;display:flex;align-items:center;gap:12px}' +
      '#logo{display:block;width:103px;height:39px;background:url("' + sprite + '") 0 -26px no-repeat;flex:none;cursor:pointer;text-decoration:none}' +
      '#sfrm{display:flex;align-items:center;gap:5px;flex:1;max-width:560px}' +
      '#qinp{flex:1;height:24px;font:16px arial,sans-serif;padding:2px 5px;border:1px solid #999;border-top-color:#666;border-left-color:#666;color:#000;background:#fff;outline:none}' +
      '#sbtn{height:28px;padding:0 12px;font:14px arial,sans-serif;cursor:pointer}' +
      '#sadv{font-size:11px;line-height:14px;white-space:nowrap}' +
      '#ssb{background:#e5ecf9;border-top:1px solid #36c;padding:4px 10px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}' +
      '#ssb .opts{font-size:12px;margin-left:10px}#ssb .cnt{font-size:12px;color:#000}' +
      '#main{width:100%;border-collapse:collapse;margin-top:8px}' +
      '#leftnav{width:138px;padding:4px 8px 0 12px;border-right:1px solid #d3e1f9;font-size:12px}' +
      '.optl{list-style:none;margin:0;padding:0;line-height:22px}.optl li.on{color:#000}.optsep{height:1px;background:#d3e1f9;margin:8px 0}' +
      '#rescol{padding:4px 16px 10px 14px;vertical-align:top;max-width:640px}' +
      '#rso{list-style:none;margin:0;padding:0}' +
      'li.g{margin:0 0 15px;max-width:546px}' +
      'h3.r{margin:0;font-size:16px;font-weight:normal;line-height:1.25}' +
      'h3.r a.l{color:#00c;text-decoration:underline}h3.r a.l.vis{color:#551a8b}' +
      '.s{font-size:13px;line-height:1.38;color:#000;margin-top:1px}' +
      '.s b{font-weight:bold}' +
      'cite{font-style:normal;color:#008000;font-size:12px}' +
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
          '<ol id="rso">' + itemsHtml + '</ol>' +
          fccHtml +
          '<div id="brs"><div class="brsh">' + L('与 <b>' + esc(res.query) + '</b> 相关的搜索', 'Searches related to: <b>' + esc(res.query) + '</b>') + '</div><table>' + relRows + '</table></div>' +
          '<table id="nav"><tr>' + navCells + '</tr></table>' +
        '</td>' +
        '<td id="rhscol"><div class="rhsh">' + L('赞助商链接', 'Sponsored Links') + '</div>' + adsHtml + '</td>' +
      '</tr></table>' +
      '<div id="bsf"><form id="bfrm"><input id="bq" type="text" value="' + esc(res.query) + '" autocomplete="off"><input type="submit" value="' + L('搜索', 'Search') + '"></form></div>' +
      '<div id="ft">&copy;2009 Google - <a href="#" data-home="1">' + L('Google 首页', 'Google Home') + '</a> - <a href="#" data-nav="ads">' + L('广告计划', 'Advertising Programs') + '</a> - <a href="#" data-nav="biz">' + L('商业解决方案', 'Business Solutions') + '</a> - <a href="#" data-nav="priv">' + L('隐私权', 'Privacy') + '</a> - <a href="#" data-nav="about">' + L('Google 大全', 'About Google') + '</a></div>' +
      '<div id="stbar"></div><div id="toast"></div>' +
      '<script>(function(){' +
        'var st=document.getElementById("stbar"),tt=document.getElementById("toast"),tm=0;' +
        'function toast(m){tt.textContent=m;tt.style.display="block";clearTimeout(tm);tm=setTimeout(function(){tt.style.display="none";},2400);}' +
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
          'var sk=a.getAttribute("data-site");if(sk){a.classList.add("vis");parent.postMessage({cw:"gvis",u:a.getAttribute("data-url")||""},"*");parent.postMessage({cw:"open",key:sk},"*");return;}' +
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
