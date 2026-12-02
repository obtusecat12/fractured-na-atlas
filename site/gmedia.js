/* Pixel-accurate late-2009 Google Images & Google Videos search engine & renderer.
 * Uses window.GMEDIA_DATA (fresh 2009-JPEG-compressed photos + reused video thumbs +
 * genuine Google images_logo_sm.gif / video_logo_sm.gif) and window.GSEARCH_DATA.sprite.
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
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function isCJK(str) {
    var cjk = (str.match(/[\u4e00-\u9fff]/g) || []).length;
    return cjk > 0 && cjk >= str.replace(/\s+/g, '').length * 0.25;
  }

  function tokenize(norm) {
    var out = [];
    var parts = norm.split(/[\s,.;:!?()[\]"'\/\\|+-]+/).filter(Boolean);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.length >= 2 || /[\u4e00-\u9fff]/.test(p)) out.push(p);
      if (/[\u4e00-\u9fff]{3,}/.test(p)) {
        for (var j = 0; j < p.length - 1; j++) {
          var bg = p.slice(j, j + 2);
          if (/[\u4e00-\u9fff]{2}/.test(bg)) out.push(bg);
        }
      }
    }
    return out;
  }

  function highlight(text, tokens, rawQ) {
    var safe = esc(text);
    var words = [];
    if (rawQ && rawQ.length >= 2) words.push(rawQ);
    for (var i = 0; i < tokens.length; i++) if (tokens[i].length >= 2) words.push(tokens[i]);
    if (!words.length) return safe;
    var seen = {}, uniq = [];
    for (var j = 0; j < words.length; j++) {
      var w = words[j].toLowerCase();
      if (!seen[w]) { seen[w] = 1; uniq.push(words[j]); }
    }
    uniq.sort(function (a, b) { return b.length - a.length; });
    var pat = uniq.slice(0, 6).map(function (w) { return esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|');
    if (!pat) return safe;
    try { return safe.replace(new RegExp('(' + pat + ')', 'gi'), '<b>$1</b>'); } catch (e) { return safe; }
  }

  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var IMG_HOSTS_EN = [
    'www.flickr.com', 'i42.tinypic.com', 'img194.imageshack.us', 'i281.photobucket.com',
    'upload.wikimedia.org', 'www.webshots.com', 'picasaweb.google.com', 'www.deviantart.com',
    'media.photobucket.com', 'www.city-data.com', 'images.craigslist.org', 'www.panoramio.com'
  ];
  var IMG_HOSTS_ZH = [
    'hiphotos.baidu.com', 'photo.yupoo.com', 'img1.qq.com', 'pic.tiexue.net',
    'img.zol.com.cn', 'p1.pstatp.com', 'img3.douban.com', 'photo.sina.com.cn'
  ];

  var VID_TPL_EN = [
    { d: 'youtube.com', t: '{Q} - Part 1/2 (HQ)', s: 'Uploaded Oct 2009. Quick clip about {q}, recorded on digital camcorder. Rate 5 stars and subscribe!' },
    { d: 'video.google.com', t: '{Q} Full Documentary / Lecture (2009)', s: 'Google Video archive clip covering {q}. Recorded in standard 4:3 definition.' },
    { d: 'metacafe.com', t: 'How to {Q} - Quick 2009 Tutorial', s: 'Step-by-step video guide to {q} in under 4 minutes. Watch more DIY clips on Metacafe.' },
    { d: 'dailymotion.com', t: '{Q} Live Footage & Commentary', s: 'Viewer-submitted clip about {q}. Tagged: 2009, news, footage, {q}.' },
    { d: 'vimeo.com', t: '{Q} — Short Film (HD)', s: 'Shot on Canon HV30 in autumn 2009. Independent video essay exploring {q}.' },
    { d: 'youtube.com', t: 'My Review of {Q} (2009 Update)', s: 'Hey guys, lots of people asked me about {q} so here is my honest 2009 review.' }
  ];
  var VID_TPL_ZH = [
    { d: 'youku.com', t: '【优酷】{Q} 2009最新实拍高清视频', s: '2009年10月网友上传关于{q}的现场实拍录像，清晰版在线观看。' },
    { d: 'tudou.com', t: '{Q} 完整版教程与评测 - 土豆网', s: '土豆网热门播客分享{q}全过程演示，支持标清/高清切换，欢迎评论收藏。' },
    { d: '56.com', t: '实拍：{Q} 现场直击（2009） - 56网', s: '网友用诺基亚手机拍摄的{q}片段，时长约3分钟。' },
    { d: 'youtube.com', t: '{Q} (2009) 片段合集 Part 1', s: '整理收录2009年关于{q}的相关新闻与网友录像。' }
  ];

  /* ---------- Run Deterministic Image Search ---------- */
  function runImages(rawQ, opts) {
    var M = window.GMEDIA_DATA;
    var q = String(rawQ || '').trim();
    if (!q || !M) return null;
    opts = opts || {};
    var norm = q.toLowerCase().replace(/\s+/g, ' ');
    var seed = fnv1a('img|' + norm + '|' + (opts.size || 'any') + '|' + (opts.color || 'any'));
    var rng = mulberry32(seed);
    var cjk = isCJK(q);
    var tokens = tokenize(norm);

    var scored = [];
    for (var i = 0; i < M.images.length; i++) {
      var im = M.images[i];
      if (opts.size === 'large' && im.w < 1024) continue;
      if (opts.size === 'medium' && (im.w < 640 || im.w > 1280)) continue;
      if (opts.size === 'icon' && im.w > 800) continue;
      if (opts.color && opts.color !== 'any' && opts.color !== 'bw' && im.col !== opts.color) continue;

      var tl = im.t.toLowerCase();
      var kws = im.k || [];
      var sc = 0;
      if (tl.indexOf(norm) !== -1) sc += 50;
      for (var ki = 0; ki < kws.length; ki++) {
        var kw = kws[ki].toLowerCase();
        if (kw === norm) sc += 60;
        else if (norm.indexOf(kw) !== -1 && kw.length >= 2) sc += 25;
        else if (kw.indexOf(norm) !== -1 && norm.length >= 2) sc += 20;
      }
      for (var ti = 0; ti < tokens.length; ti++) {
        var tk = tokens[ti];
        if (tl.indexOf(tk) !== -1) sc += 14;
        for (var kj = 0; kj < kws.length; kj++) {
          if (kws[kj].toLowerCase().indexOf(tk) !== -1) { sc += 16; break; }
        }
      }
      scored.push({ im: im, sc: sc + rng() * 3 });
    }
    if (!scored.length) {
      for (var fi = 0; fi < M.images.length; fi++) scored.push({ im: M.images[fi], sc: rng() * 3 });
    }
    scored.sort(function (a, b) { return b.sc - a.sc; });

    var hosts = cjk ? IMG_HOSTS_ZH : IMG_HOSTS_EN;
    var items = [];
    var idx = 0;
    while (items.length < 64) {
      var srcObj = scored[idx % scored.length];
      var base = srcObj.im;
      var pass = Math.floor(idx / scored.length);
      var isBroken = (pass === 0 && idx > 5 && (idx === 11 || idx === 23) && M.broken && M.broken.length);
      if (isBroken) {
        var bi = idx % M.broken.length;
        var bsrc = M.broken[bi];
        var bh = bi === 0 ? 'i281.photobucket.com' : 'img194.imageshack.us';
        items.push({
          id: 'brk_' + idx,
          t: q + '_' + (200900 + (seed + idx * 37) % 999) + '.jpg',
          d: bh,
          u: bh + '/albums/v' + (10 + (seed % 89)) + '/' + encodeURIComponent(q.slice(0, 12)) + '.jpg',
          w: 640, h: 480, kb: '42k', tw: 136, th: 98,
          src: bsrc, broken: true
        });
      } else if (srcObj.sc >= 14 && pass === 0) {
        items.push(base);
      } else {
        var hst = hosts[(seed + idx * 7) % hosts.length];
        var num = 1000 + ((seed + idx * 131) % 8999);
        var w = opts.size === 'icon' ? 128 : (opts.size === 'large' ? 1280 : base.w);
        var h = opts.size === 'icon' ? 96 : Math.round(w * base.th / Math.max(1, base.tw));
        items.push({
          id: base.id + '_v' + idx,
          t: (idx % 2 === 0 ? q + ' — ' + base.t : base.t + ' (' + q + ')'),
          d: hst,
          u: hst + '/img/' + num + '_' + base.id + '.jpg',
          w: w, h: h, kb: (18 + ((seed + idx * 19) % 140)) + 'k',
          tw: base.tw, th: base.th,
          src: base.src, bw: opts.color === 'bw'
        });
      }
      idx++;
    }

    var total = Math.round((84000 + rng() * 2400000) / 100) * 100;
    return {
      query: q, cjk: cjk, items: items, tokens: tokens,
      totalStr: total.toLocaleString('en-US'),
      elapsed: (0.08 + rng() * 0.24).toFixed(2)
    };
  }

  /* ---------- Run Deterministic Video Search ---------- */
  function runVideos(rawQ, opts) {
    var M = window.GMEDIA_DATA;
    var q = String(rawQ || '').trim();
    if (!q || !M) return null;
    opts = opts || {};
    var norm = q.toLowerCase().replace(/\s+/g, ' ');
    var seed = fnv1a('vid|' + norm + '|' + (opts.dur || 'any') + '|' + (opts.src || 'any'));
    var rng = mulberry32(seed);
    var cjk = isCJK(q);
    var tokens = tokenize(norm);

    var scored = [];
    for (var i = 0; i < M.videos.length; i++) {
      var v = M.videos[i];
      if (opts.dur === 'short' && v.sec > 240) continue;
      if (opts.dur === 'med' && (v.sec <= 240 || v.sec > 1200)) continue;
      if (opts.dur === 'long' && v.sec <= 1200) continue;
      if (opts.src && opts.src !== 'any' && v.d.indexOf(opts.src) === -1) continue;

      var tl = v.t.toLowerCase(), sl = v.s.toLowerCase(), kws = v.k || [];
      var sc = 0;
      if (tl.indexOf(norm) !== -1) sc += 55;
      for (var ki = 0; ki < kws.length; ki++) {
        var kw = kws[ki].toLowerCase();
        if (kw === norm) sc += 60;
        else if (norm.indexOf(kw) !== -1 && kw.length >= 2) sc += 24;
        else if (kw.indexOf(norm) !== -1 && norm.length >= 2) sc += 20;
      }
      for (var ti = 0; ti < tokens.length; ti++) {
        var tk = tokens[ti];
        if (tl.indexOf(tk) !== -1) sc += 14;
        if (sl.indexOf(tk) !== -1) sc += 5;
        for (var kj = 0; kj < kws.length; kj++) {
          if (kws[kj].toLowerCase().indexOf(tk) !== -1) { sc += 15; break; }
        }
      }
      if (isCJK(v.t) === cjk) sc += 20;
      scored.push({ v: v, sc: sc + rng() * 2 });
    }
    scored.sort(function (a, b) { return b.sc - a.sc; });

    var items = [];
    var used = {};
    for (var ci = 0; ci < scored.length && items.length < 12; ci++) {
      if (scored[ci].sc >= 14 || items.length < 3) {
        items.push(scored[ci].v);
        used[scored[ci].v.u] = 1;
      }
    }

    var tpls = shuffle(cjk ? VID_TPL_ZH : VID_TPL_EN, rng);
    var imgPool = shuffle(M.images, rng);
    var dates = cjk
      ? ['2009年11月3日', '2009年10月28日', '2009年10月19日', '2009年10月4日', '2009年9月16日', '2009年8月21日']
      : ['Nov 3, 2009', 'Oct 28, 2009', 'Oct 19, 2009', 'Oct 4, 2009', 'Sep 16, 2009', 'Aug 21, 2009'];
    var Q = cjk ? q : q.replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
    for (var k = 0; items.length < 40; k++) {
      var tp = tpls[k % tpls.length];
      if (opts.src && opts.src !== 'any' && tp.d.indexOf(opts.src) === -1) continue;
      var sec = opts.dur === 'short' ? (45 + Math.floor(rng() * 170))
        : (opts.dur === 'long' ? (1260 + Math.floor(rng() * 1800)) : (245 + Math.floor(rng() * 350)));
      var mm = Math.floor(sec / 60), ss = sec % 60;
      var durStr = mm + ':' + (ss < 10 ? '0' : '') + ss;
      var th = imgPool[k % imgPool.length].src;
      var vidId = 'v' + (100000 + ((seed + k * 7919) % 899999));
      items.push({
        t: tp.t.replace(/\{Q\}/g, Q).replace(/\{q\}/g, q),
        u: 'www.' + tp.d + '/watch?v=' + vidId,
        d: tp.d,
        dur: durStr, sec: sec,
        date: dates[(seed + k) % dates.length],
        views: (310 + ((seed + k * 4127) % 84000)).toLocaleString('en-US') + (cjk ? '次播放' : ' views'),
        stars: (k % 3 === 0) ? 5.0 : 4.0,
        user: (cjk ? 'user_' : 'clip_') + (100 + ((seed + k * 53) % 899)),
        s: tp.s.replace(/\{Q\}/g, Q).replace(/\{q\}/g, q),
        src: th
      });
      if (k > 60) break;
    }

    var total = Math.round((4200 + rng() * 380000) / 100) * 100;
    return {
      query: q, cjk: cjk, items: items, tokens: tokens,
      totalStr: total.toLocaleString('en-US'),
      elapsed: (0.10 + rng() * 0.25).toFixed(2)
    };
  }

  /* ---------- Shared Nav Bar & Pagination Helper ---------- */
  function buildNavBar(tab, zh) {
    function L(z, e) { return zh ? z : e; }
    return '<div id="gbar">' +
      '<div class="glk">' +
        (tab === 'web' ? '<b>' + L('网页', 'Web') + '</b>' : '<a href="#" data-tab="web">' + L('网页', 'Web') + '</a>') +
        (tab === 'images' ? '<b>' + L('图片', 'Images') + '</b>' : '<a href="#" data-tab="images">' + L('图片', 'Images') + '</a>') +
        (tab === 'videos' ? '<b>' + L('视频', 'Videos') + '</b>' : '<a href="#" data-tab="videos">' + L('视频', 'Videos') + '</a>') +
        '<a href="#" data-site="maps">' + L('地图', 'Maps') + '</a>' +
        '<a href="#" data-site="cnn">' + L('资讯', 'News') + '</a>' +
        '<a href="#" data-nav="shop">' + L('购物', 'Shopping') + '</a>' +
        '<a href="#" data-site="gmail">Gmail</a>' +
        '<a href="#" data-nav="more">' + L('更多', 'more') + ' <small>&#9660;</small></a>' +
      '</div>' +
      '<div class="grk"><b>bmiller79@gmail.com</b> | <a href="#" data-nav="set">' + L('设置', 'Settings') + '</a> | <a href="#" data-nav="out">' + L('退出', 'Sign out') + '</a></div>' +
    '</div>';
  }

  function buildPagination(page, totalPages, zh) {
    function L(z, e) { return zh ? z : e; }
    var c = '';
    if (page > 1) c += '<td class="b"><a href="#" data-p="' + (page - 1) + '"><span class="csb gprev"></span><div>' + L('上一页', 'Previous') + '</div></a></td>';
    else c += '<td class="b"><span class="csb gstart"></span></td>';
    for (var pn = 1; pn <= totalPages; pn++) {
      if (pn === page) c += '<td class="cur"><span class="csb gcur"></span>' + pn + '</td>';
      else c += '<td><a href="#" data-p="' + pn + '"><span class="csb go"></span>' + pn + '</a></td>';
    }
    if (page < totalPages) c += '<td class="b"><a href="#" data-p="' + (page + 1) + '"><span class="csb gnext"></span><div>' + L('下一页', 'Next') + '</div></a></td>';
    else c += '<td class="b"><span class="csb gend"></span></td>';
    return '<table id="nav"><tr>' + c + '</tr></table>';
  }

  /* ---------- Render Google Images 2009 ---------- */
  function renderImages(state) {
    var M = window.GMEDIA_DATA || {};
    var sprite = (window.GSEARCH_DATA && GSEARCH_DATA.sprite) || '';
    var res = runImages(state.query, state.imgOpts);
    if (!res) return '';
    var zh = (state.lang || (res.cjk ? 'zh' : 'en')) === 'zh';
    function L(z, e) { return zh ? z : e; }

    // If user clicked an image, render the iconic 2009 Google Images Frame View (imgres)!
    if (state.previewImg) {
      var pi = state.previewImg;
      return '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(pi.t) + ' - Google Images</title><style>' +
        'html,body{margin:0;padding:0;height:100%;background:#fff;color:#000;font:12px/1.4 arial,sans-serif;display:flex;flex-direction:column}' +
        'a{color:#00c}#fbar{background:#e5ecf9;border-bottom:1px solid #36c;padding:7px 12px;display:flex;align-items:center;gap:14px;flex:none}' +
        '#fbar img{display:block;cursor:pointer}#finfo{flex:1;min-width:0;line-height:17px}' +
        '#finfo .ft{font-size:13px;font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        '#finfo .fm{font-size:11px;color:#555}#finfo .fu{font-size:11px;color:#008000}' +
        '#fcls{white-space:nowrap;font-size:12px;font-weight:bold}' +
        '#fbody{flex:1;overflow:auto;background:#f4f4f4;display:flex;flex-direction:column;align-items:center;padding:24px 16px}' +
        '#fcard{background:#fff;border:1px solid #ccc;padding:14px;box-shadow:0 1px 4px rgba(0,0,0,.15);text-align:center;max-width:560px}' +
        '#fcard img{display:block;margin:0 auto 10px;border:1px solid #999;image-rendering:auto;width:320px;max-width:100%;height:auto}' +
        '.fcap{font-size:12px;color:#333;margin-bottom:4px}.fdim{font-size:11px;color:#666;margin-bottom:8px}' +
        '.fnote{font-size:11px;color:#666;border-top:1px solid #e5e5e5;padding-top:8px;margin-top:8px;text-align:left}' +
      '</style></head><body>' +
        '<div id="fbar">' +
          '<a href="#" id="back-grid"><img src="' + M.imgLogo + '" width="146" height="30" alt="Google Images"></a>' +
          '<div id="finfo">' +
            '<div class="ft">' + esc(pi.t) + '</div>' +
            '<div class="fm">' + pi.w + ' &times; ' + pi.h + ' - ' + esc(pi.kb) + ' - jpg &nbsp;&middot;&nbsp; <a href="#" id="full-lnk">' + L('查看完整尺寸图片', 'See full size image') + '</a> &nbsp;&middot;&nbsp; <a href="#" id="back-grid2">' + L('返回图片搜索结果', 'Back to Google Images') + '</a></div>' +
            '<div class="fu">' + L('图片来源网页：', 'Website for this image: ') + 'http://' + esc(pi.u) + '</div>' +
          '</div>' +
          '<div id="fcls"><a href="#" id="rm-frame">' + L('移除框架', 'Remove frame') + ' &times;</a></div>' +
        '</div>' +
        '<div id="fbody"><div id="fcard">' +
          '<img src="' + pi.src + '" alt="' + esc(pi.t) + '"' + (pi.bw ? ' style="filter:grayscale(1)"' : '') + '>' +
          '<div class="fcap"><b>' + esc(pi.t) + '</b></div>' +
          '<div class="fdim">' + pi.w + ' &times; ' + pi.h + ' &bull; ' + esc(pi.kb) + ' &bull; ' + esc(pi.d) + '</div>' +
          '<div class="fnote">' + L('以下是该图片在原网页中的预览。由于远程主机限制或网络延迟，完整原图可能无法直接加载。', 'Below is a cached preview of the image from its original page. Full-resolution remote host may be unreachable.') + '</div>' +
        '</div></div>' +
        '<script>(function(){' +
          'function back(e){e.preventDefault();parent.postMessage({cw:"gimgclose"},"*");}' +
          'document.getElementById("back-grid").onclick=back;' +
          'document.getElementById("back-grid2").onclick=back;' +
          'document.getElementById("rm-frame").onclick=back;' +
          'document.getElementById("full-lnk").onclick=function(e){e.preventDefault();alert(' + JSON.stringify(L('无法连接到远程图片服务器：http://', 'Unable to connect to remote image server: http://')) + '+' + JSON.stringify(pi.u) + ');};' +
        '})();<\/script>' +
      '</body></html>';
    }

    var page = Math.max(1, Math.min(4, state.page || 1));
    var perPage = 16;
    var startIdx = (page - 1) * perPage;
    var slice = res.items.slice(startIdx, startIdx + perPage);
    var opts = state.imgOpts || {};
    var visited = state.visited || {};

    // Build 4-column authentic 2009 Google Images table grid
    var rowsHtml = '';
    for (var r = 0; r < slice.length; r += 4) {
      rowsHtml += '<tr>';
      for (var c = 0; c < 4; c++) {
        var it = slice[r + c];
        if (!it) { rowsHtml += '<td width="25%"></td>'; continue; }
        var isVis = !!visited[it.u];
        var tShort = it.t.length > 36 ? it.t.slice(0, 34) + '...' : it.t;
        rowsHtml +=
          '<td width="25%" valign="bottom" class="icell">' +
            '<a href="#" class="ith' + (isVis ? ' vis' : '') + '" data-idx="' + (startIdx + r + c) + '" data-url="http://' + esc(it.u) + '">' +
              '<img src="' + it.src + '" width="' + it.tw + '" height="' + it.th + '" alt="' + esc(it.t) + '"' + (it.bw ? ' style="filter:grayscale(1)"' : '') + '>' +
            '</a>' +
            '<div class="itit">' + highlight(tShort, res.tokens, res.query) + '</div>' +
            '<div class="idim">' + it.w + ' &times; ' + it.h + ' - ' + esc(it.kb) + ' - jpg</div>' +
            '<div class="idom">' + esc(it.d) + '</div>' +
            '<div class="isim"><a href="#" data-sim="' + esc(res.query) + '">' + L('类似图片', 'Similar images') + '</a></div>' +
          '</td>';
      }
      rowsHtml += '</tr>';
    }

    // Optional Show options left sidebar (size + 12 color swatches)
    var optsHtml = '';
    if (state.showOpts) {
      var szs = [['any', L('所有尺寸', 'Any size')], ['large', L('大', 'Large')], ['medium', L('中', 'Medium')], ['icon', L('图标', 'Icon')]];
      var cols = [['any', L('所有颜色', 'Any color')], ['bw', L('黑白', 'Black and white')]];
      var swatches = [['red', '#cc0000'], ['orange', '#fb940b'], ['yellow', '#ffff00'], ['green', '#00cc00'], ['blue', '#0000ff'], ['gray', '#888888']];
      optsHtml = '<td id="leftnav" valign="top"><ul class="optl">';
      for (var si = 0; si < szs.length; si++) {
        var act = (opts.size || 'any') === szs[si][0];
        optsHtml += '<li>' + (act ? ('<b>' + szs[si][1] + '</b>') : ('<a href="#" data-isz="' + szs[si][0] + '">' + szs[si][1] + '</a>')) + '</li>';
      }
      optsHtml += '</ul><div class="optsep"></div><ul class="optl">';
      for (var ci = 0; ci < cols.length; ci++) {
        var actc = (opts.color || 'any') === cols[ci][0];
        optsHtml += '<li>' + (actc ? ('<b>' + cols[ci][1] + '</b>') : ('<a href="#" data-icol="' + cols[ci][0] + '">' + cols[ci][1] + '</a>')) + '</li>';
      }
      optsHtml += '</ul><div class="swatches">';
      for (var sw = 0; sw < swatches.length; sw++) {
        var sck = swatches[sw][0], shex = swatches[sw][1];
        optsHtml += '<a href="#" data-icol="' + sck + '" class="sw' + (opts.color === sck ? ' on' : '') + '" style="background:' + shex + '" title="' + sck + '"></a>';
      }
      optsHtml += '</div></td>';
    }

    var countText = zh
      ? '约有 <b>' + res.totalStr + '</b> 项符合 <b>' + esc(res.query) + '</b> 的图片结果，以下是第 <b>' + (startIdx + 1) + '</b> - <b>' + (startIdx + slice.length) + '</b> 项 （用时 <b>' + res.elapsed + '</b> 秒）'
      : 'Results <b>' + (startIdx + 1) + '</b> - <b>' + (startIdx + slice.length) + '</b> of about <b>' + res.totalStr + '</b> for <b>' + esc(res.query) + '</b>.  (<b>' + res.elapsed + '</b> seconds)';

    return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="fna-responsive" content="1"><title>' + esc(res.query) + ' - Google Images</title><style>' +
      'html,body{margin:0;padding:0;background:#fff;color:#000;font:13px/1.35 arial,sans-serif}' +
      'a{color:#00c}a:visited,a.vis{color:#551a8b}' +
      '#gbar{height:22px;padding:0 8px;font-size:13px;border-bottom:1px solid #c9d7f1;display:flex;justify-content:space-between;align-items:center;white-space:nowrap}' +
      '#gbar .glk a,#gbar .glk b{margin-right:10px}#gbar .grk{font-size:12px}#gbar .grk a{margin:0 4px}' +
      '#shead{padding:10px 12px;display:flex;align-items:center;gap:12px}' +
      '#logo img{display:block;border:0}' +
      '#sfrm{display:flex;align-items:center;gap:5px;flex:1;max-width:560px;min-width:0}' +
      '#qinp{flex:1;min-width:0;height:24px;font:16px arial,sans-serif;padding:2px 5px;border:1px solid #999;border-top-color:#666;border-left-color:#666;color:#000;background:#fff;outline:none}' +
      '#sbtn{height:28px;padding:0 12px;font:13px arial,sans-serif;cursor:pointer;flex:none}' +
      '#sadv{font-size:11px;line-height:14px;white-space:nowrap}' +
      '#ssb{background:#e5ecf9;border-top:1px solid #36c;padding:4px 10px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}' +
      '#ssb .opts{font-size:12px;margin-left:10px}#ssb .cnt{font-size:12px}' +
      '#main{width:100%;border-collapse:collapse;margin-top:8px}' +
      '#leftnav{width:136px;padding:4px 8px 0 12px;border-right:1px solid #d3e1f9;font-size:12px}' +
      '.optl{list-style:none;margin:0;padding:0;line-height:21px}.optsep{height:1px;background:#d3e1f9;margin:7px 0}' +
      '.swatches{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.sw{display:block;width:15px;height:15px;border:1px solid #888}.sw.on{outline:2px solid #000}' +
      '#igrid{width:100%;border-collapse:collapse;table-layout:fixed}' +
      '.icell{padding:10px 8px 16px;text-align:center;vertical-align:bottom}' +
      '.ith{display:inline-block;line-height:0;border:1px solid #00c;padding:0}.ith.vis{border-color:#551a8b}' +
      '.ith img{display:block;max-width:148px;max-height:112px}' +
      '.itit{margin-top:4px;font-size:12px;color:#000;line-height:15px;word-wrap:break-word}' +
      '.idim{font-size:11px;color:#666;line-height:14px}.idom{font-size:11px;color:#008000;line-height:14px}.isim{font-size:11px;line-height:14px}.isim a{color:#77c}' +
      '#nav{margin:14px auto 16px;border-collapse:collapse;text-align:center;font-size:13px}' +
      '#nav td{padding:0 1px;vertical-align:top;text-align:center}#nav td.cur{font-weight:bold;color:#000}#nav td a{text-decoration:none;color:#00c}#nav td a:hover{text-decoration:underline}' +
      '#nav td.b a{font-weight:bold}#nav td.b div{margin-top:2px}' +
      '.csb{display:block;height:26px;background:url("' + sprite + '") no-repeat;margin:0 auto}' +
      '.gstart{width:22px;background-position:-24px 0}.gprev{width:44px;background-position:0 0}' +
      '.gcur{width:16px;background-position:-44px 0}.go{width:16px;background-position:-60px 0}' +
      '.gnext{width:60px;background-position:-76px 0}.gend{width:38px;background-position:-76px 0}' +
      '#ft{text-align:center;font-size:11px;color:#666;padding:10px 0 18px;border-top:1px solid #c9d7f1;margin-top:10px}#ft a{color:#00c;margin:0 6px}' +
      '#stbar{position:fixed;left:0;bottom:0;max-width:75%;padding:2px 7px;background:#e4ebf5;border-top:1px solid #b8c6db;border-right:1px solid #b8c6db;border-top-right-radius:3px;font:11px/15px Tahoma,Arial,sans-serif;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:none;pointer-events:none;z-index:99}' +
      '@media (max-width:640px){' +
        '#gbar{overflow-x:auto;font-size:12px}#gbar .grk{display:none}' +
        '#shead{flex-wrap:wrap;gap:6px;padding:6px 8px}#sadv{display:none}' +
        '#sfrm{flex-basis:100%;max-width:100%}#qinp{font-size:14px}#sbtn{padding:0 8px;font-size:12px}' +
        '#main,#main>tbody,#main>tbody>tr,#main>tbody>tr>td{display:block;width:auto!important}' +
        '#leftnav{border-right:0;border-bottom:1px solid #d3e1f9;padding:4px 10px 6px}' +
        '.optl{display:flex;flex-wrap:wrap;gap:4px 12px;line-height:20px}' +
        '#igrid,#igrid>tbody{display:block;width:100%}' +
        '#igrid tr{display:flex;flex-wrap:wrap;width:100%}' +
        '.icell{display:block;width:50%;box-sizing:border-box;padding:8px 5px 14px;overflow:hidden}' +
        '.ith{max-width:100%}.ith img{max-width:100%;height:auto;max-height:112px}' +
        '.idom{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '}' +
    '</style></head><body>' +
      buildNavBar('images', zh) +
      '<div id="shead">' +
        '<a id="logo" href="#" title="Go to Google Home"><img src="' + M.imgLogo + '" width="146" height="30" alt="Google Images"></a>' +
        '<form id="sfrm"><input id="qinp" type="text" value="' + esc(res.query) + '" maxlength="2048" autocomplete="off"><input id="sbtn" type="submit" value="' + L('搜索图片', 'Search Images') + '"></form>' +
        '<div id="sadv"><a href="#" data-nav="adv">' + L('高级图片搜索', 'Advanced Image Search') + '</a><br><a href="#" data-nav="pref">' + L('使用偏好', 'Preferences') + '</a></div>' +
      '</div>' +
      '<div id="ssb">' +
        '<div><b>' + L('图片', 'Images') + '</b> <a href="#" id="opt-tgl" class="opts">' + (state.showOpts ? L('隐藏选项', 'Hide options') : L('显示选项...', 'Show options...')) + '</a></div>' +
        '<div class="cnt">' + countText + '</div>' +
      '</div>' +
      '<table id="main"><tr>' + optsHtml + '<td valign="top" style="padding:4px 10px;"><table id="igrid">' + rowsHtml + '</table>' + buildPagination(page, 4, zh) + '</td></tr></table>' +
      '<div id="ft">&copy;2009 Google - <a href="#" data-home="1">' + L('Google 首页', 'Google Home') + '</a> - <a href="#" data-nav="priv">' + L('隐私权', 'Privacy') + '</a></div>' +
      '<div id="stbar"></div>' +
      '<script>(function(){' +
        'var ITEMS=' + JSON.stringify(res.items.map(function (x) { return { t: x.t, d: x.d, u: x.u, w: x.w, h: x.h, kb: x.kb, src: x.src, bw: !!x.bw, site: x.site || '' }; })) + ';' +
        'var st=document.getElementById("stbar");' +
        'document.addEventListener("mouseover",function(e){var a=e.target.closest("a[data-url]");if(a){st.textContent=a.getAttribute("data-url");st.style.display="block";}});' +
        'document.addEventListener("mouseout",function(e){if(e.target.closest("a[data-url]"))st.style.display="none";});' +
        'document.getElementById("logo").onclick=function(e){e.preventDefault();parent.postMessage({cw:"ghome"},"*");};' +
        'document.getElementById("sfrm").onsubmit=function(e){e.preventDefault();var v=document.getElementById("qinp").value.trim();if(v)parent.postMessage({cw:"gsearch",q:v,p:1,tab:"images"},"*");};' +
        'document.getElementById("opt-tgl").onclick=function(e){e.preventDefault();parent.postMessage({cw:"gopts"},"*");};' +
        'document.addEventListener("click",function(e){' +
          'var a=e.target.closest("a");if(!a||a.id==="logo")return;e.preventDefault();' +
          'var tb=a.getAttribute("data-tab");if(tb){parent.postMessage({cw:"gtab",tab:tb},"*");return;}' +
          'var sk=a.getAttribute("data-site");if(sk){parent.postMessage({cw:"open",key:sk},"*");return;}' +
          'var ix=a.getAttribute("data-idx");if(ix!=null){var item=ITEMS[+ix];if(item){a.classList.add("vis");parent.postMessage({cw:"gvis",u:item.u},"*");parent.postMessage({cw:"gimgopen",item:item},"*");}return;}' +
          'var pn=a.getAttribute("data-p");if(pn){parent.postMessage({cw:"gpage",p:+pn},"*");return;}' +
          'var isz=a.getAttribute("data-isz");if(isz){parent.postMessage({cw:"gimgopt",k:"size",v:isz},"*");return;}' +
          'var ico=a.getAttribute("data-icol");if(ico){parent.postMessage({cw:"gimgopt",k:"color",v:ico},"*");return;}' +
          'var sm=a.getAttribute("data-sim");if(sm){parent.postMessage({cw:"gsearch",q:sm,p:1,tab:"images"},"*");return;}' +
          'if(a.getAttribute("data-home")){parent.postMessage({cw:"ghome"},"*");return;}' +
        '});' +
      '})();<\/script>' +
    '</body></html>';
  }

  /* ---------- Render Google Videos 2009 ---------- */
  function renderVideos(state) {
    var M = window.GMEDIA_DATA || {};
    var sprite = (window.GSEARCH_DATA && GSEARCH_DATA.sprite) || '';
    var res = runVideos(state.query, state.vidOpts);
    if (!res) return '';
    var zh = (state.lang || (res.cjk ? 'zh' : 'en')) === 'zh';
    function L(z, e) { return zh ? z : e; }

    var page = Math.max(1, Math.min(4, state.page || 1));
    var startIdx = (page - 1) * 10;
    var slice = res.items.slice(startIdx, startIdx + 10);
    var opts = state.vidOpts || {};
    var visited = state.visited || {};

    function starsHtml(val) {
      var full = Math.floor(val || 4);
      var half = (val - full) >= 0.4;
      var s = '';
      for (var i = 0; i < 5; i++) {
        if (i < full) s += '<span class="st sf">&#9733;</span>';
        else if (i === full && half) s += '<span class="st sf">&#9733;</span>';
        else s += '<span class="st se">&#9734;</span>';
      }
      return '<span class="stars">' + s + '</span>';
    }

    var rowsHtml = '';
    for (var i = 0; i < slice.length; i++) {
      var v = slice[i];
      var isVis = !!visited[v.u];
      var actAttr = v.site
        ? 'data-site="' + esc(v.site) + '"'
        : 'data-vplay="' + i + '"';
      rowsHtml +=
        '<li class="vg">' +
          '<table cellpadding="0" cellspacing="0" border="0"><tr>' +
            '<td valign="top" width="128">' +
              '<a href="#" class="vth' + (isVis ? ' vis' : '') + '" ' + actAttr + ' data-url="http://' + esc(v.u) + '">' +
                '<img src="' + v.src + '" width="116" height="87" alt="' + esc(v.t) + '">' +
                '<span class="vdur">' + esc(v.dur) + '</span>' +
              '</a>' +
            '</td>' +
            '<td valign="top">' +
              '<h3 class="vr"><a href="#" class="vl' + (isVis ? ' vis' : '') + '" ' + actAttr + ' data-url="http://' + esc(v.u) + '">' + highlight(v.t, res.tokens, res.query) + '</a></h3>' +
              '<div class="vmeta">' + esc(v.dur) + ' - ' + esc(v.date) + ' - ' + L('上传者：', 'Uploaded by ') + esc(v.user) + ' &nbsp;' + starsHtml(v.stars) + '</div>' +
              '<div class="vsn">' + highlight(v.s, res.tokens, res.query) + '</div>' +
              '<div class="vu"><cite>' + esc(v.u) + '</cite> - <span class="vv">' + esc(v.views) + '</span> - <a href="#" class="fl" data-q="' + esc(res.query) + '">' + L('相关视频', 'Related videos') + '</a></div>' +
            '</td>' +
          '</tr></table>' +
        '</li>';
    }

    var optsHtml = '';
    if (state.showOpts) {
      var durs = [['any', L('任意时长', 'Any duration')], ['short', L('短片 (0-4 分钟)', 'Short (0-4 min.)')], ['med', L('中等 (4-20 分钟)', 'Medium (4-20 min.)')], ['long', L('长片 (20+ 分钟)', 'Long (20+ min.)')]];
      var srcs = [['any', L('所有来源', 'Any source')], ['youtube.com', 'youtube.com'], ['video.google.com', 'video.google.com'], ['vimeo.com', 'vimeo.com'], ['youku.com', 'youku.com'], ['tudou.com', 'tudou.com']];
      optsHtml = '<td id="leftnav" valign="top"><ul class="optl">';
      for (var di = 0; di < durs.length; di++) {
        var ad = (opts.dur || 'any') === durs[di][0];
        optsHtml += '<li>' + (ad ? ('<b>' + durs[di][1] + '</b>') : ('<a href="#" data-vdur="' + durs[di][0] + '">' + durs[di][1] + '</a>')) + '</li>';
      }
      optsHtml += '</ul><div class="optsep"></div><ul class="optl">';
      for (var si = 0; si < srcs.length; si++) {
        var as = (opts.src || 'any') === srcs[si][0];
        optsHtml += '<li>' + (as ? ('<b>' + srcs[si][1] + '</b>') : ('<a href="#" data-vsrc="' + srcs[si][0] + '">' + srcs[si][1] + '</a>')) + '</li>';
      }
      optsHtml += '</ul></td>';
    }

    var countText = zh
      ? '约有 <b>' + res.totalStr + '</b> 项符合 <b>' + esc(res.query) + '</b> 的视频结果，以下是第 <b>' + (startIdx + 1) + '</b> - <b>' + (startIdx + slice.length) + '</b> 项 （用时 <b>' + res.elapsed + '</b> 秒）'
      : 'Results <b>' + (startIdx + 1) + '</b> - <b>' + (startIdx + slice.length) + '</b> of about <b>' + res.totalStr + '</b> for <b>' + esc(res.query) + '</b>.  (<b>' + res.elapsed + '</b> seconds)';

    return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="fna-responsive" content="1"><title>' + esc(res.query) + ' - Google Videos</title><style>' +
      'html,body{margin:0;padding:0;background:#fff;color:#000;font:13px/1.35 arial,sans-serif}' +
      'a{color:#00c}a:visited,a.vis{color:#551a8b}' +
      '#gbar{height:22px;padding:0 8px;font-size:13px;border-bottom:1px solid #c9d7f1;display:flex;justify-content:space-between;align-items:center;white-space:nowrap}' +
      '#gbar .glk a,#gbar .glk b{margin-right:10px}#gbar .grk{font-size:12px}#gbar .grk a{margin:0 4px}' +
      '#shead{padding:10px 12px;display:flex;align-items:center;gap:12px}' +
      '#logo img{display:block;border:0}' +
      '#sfrm{display:flex;align-items:center;gap:5px;flex:1;max-width:560px;min-width:0}' +
      '#qinp{flex:1;min-width:0;height:24px;font:16px arial,sans-serif;padding:2px 5px;border:1px solid #999;border-top-color:#666;border-left-color:#666;color:#000;background:#fff;outline:none}' +
      '#sbtn{height:28px;padding:0 12px;font:13px arial,sans-serif;cursor:pointer;flex:none}' +
      '#sadv{font-size:11px;line-height:14px;white-space:nowrap}' +
      '#ssb{background:#e5ecf9;border-top:1px solid #36c;padding:4px 10px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}' +
      '#ssb .opts{font-size:12px;margin-left:10px}#ssb .cnt{font-size:12px}' +
      '#main{width:100%;border-collapse:collapse;margin-top:8px}' +
      '#leftnav{width:146px;padding:4px 8px 0 12px;border-right:1px solid #d3e1f9;font-size:12px}' +
      '.optl{list-style:none;margin:0;padding:0;line-height:21px}.optsep{height:1px;background:#d3e1f9;margin:7px 0}' +
      '#vrso{list-style:none;margin:0;padding:4px 14px}' +
      'li.vg{margin:0 0 16px;max-width:640px}' +
      '.vth{position:relative;display:inline-block;line-height:0;border:1px solid #00c}.vth.vis{border-color:#551a8b}' +
      '.vth img{display:block;object-fit:cover}' +
      '.vdur{position:absolute;right:2px;bottom:2px;background:#000;color:#fff;font:bold 10px/13px arial,sans-serif;padding:0 3px;opacity:.86}' +
      'h3.vr{margin:0;font-size:15px;font-weight:normal;line-height:1.25}' +
      '.vmeta{font-size:11px;color:#666;margin:2px 0 3px}.stars{letter-spacing:-1px}.sf{color:#e89c00}.se{color:#bbb}' +
      '.vsn{font-size:13px;color:#000;line-height:1.38;margin-bottom:2px}' +
      '.vu{font-size:12px;color:#666}cite{font-style:normal;color:#008000}.vu a.fl{color:#77c}' +
      '#nav{margin:14px auto 16px;border-collapse:collapse;text-align:center;font-size:13px}' +
      '#nav td{padding:0 1px;vertical-align:top;text-align:center}#nav td.cur{font-weight:bold;color:#000}#nav td a{text-decoration:none;color:#00c}#nav td a:hover{text-decoration:underline}' +
      '#nav td.b a{font-weight:bold}#nav td.b div{margin-top:2px}' +
      '.csb{display:block;height:26px;background:url("' + sprite + '") no-repeat;margin:0 auto}' +
      '.gstart{width:22px;background-position:-24px 0}.gprev{width:44px;background-position:0 0}' +
      '.gcur{width:16px;background-position:-44px 0}.go{width:16px;background-position:-60px 0}' +
      '.gnext{width:60px;background-position:-76px 0}.gend{width:38px;background-position:-76px 0}' +
      '#ft{text-align:center;font-size:11px;color:#666;padding:10px 0 18px;border-top:1px solid #c9d7f1;margin-top:10px}#ft a{color:#00c;margin:0 6px}' +
      '#stbar{position:fixed;left:0;bottom:0;max-width:75%;padding:2px 7px;background:#e4ebf5;border-top:1px solid #b8c6db;border-right:1px solid #b8c6db;border-top-right-radius:3px;font:11px/15px Tahoma,Arial,sans-serif;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:none;pointer-events:none;z-index:99}' +
      '#vmodal{position:fixed;inset:0;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center;z-index:200}' +
      '#vbox{width:460px;background:#fff;border:1px solid #666;box-shadow:0 3px 12px rgba(0,0,0,.35)}' +
      '#vbh{background:#e5ecf9;border-bottom:1px solid #36c;padding:6px 10px;display:flex;justify-content:space-between;font-weight:bold;font-size:12px}' +
      '#vscr{background:#111;color:#ddd;height:240px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px;box-sizing:border-box}' +
      '#vbar{background:linear-gradient(#e8e8e8,#c8c8c8);border-top:1px solid #888;padding:4px 8px;font:11px Arial;color:#333;display:flex;justify-content:space-between}' +
      '@media (max-width:640px){' +
        '#gbar{overflow-x:auto;font-size:12px}#gbar .grk{display:none}' +
        '#shead{flex-wrap:wrap;gap:6px;padding:6px 8px}#sadv{display:none}' +
        '#sfrm{flex-basis:100%;max-width:100%}#qinp{font-size:14px}#sbtn{padding:0 8px;font-size:12px}' +
        '#main,#main>tbody,#main>tbody>tr,#main>tbody>tr>td{display:block;width:auto!important}' +
        '#leftnav{border-right:0;border-bottom:1px solid #d3e1f9;padding:4px 10px 6px}' +
        '.optl{display:flex;flex-wrap:wrap;gap:4px 12px;line-height:20px}' +
        '#vrso{padding:4px 10px}' +
        'li.vg table,li.vg tbody,li.vg tr,li.vg td{display:block;width:auto!important}' +
        '.vth{margin-bottom:6px}#vbox{width:calc(100vw - 24px);max-width:460px}' +
      '}' +
    '</style></head><body>' +
      buildNavBar('videos', zh) +
      '<div id="shead">' +
        '<a id="logo" href="#" title="Go to Google Home"><img src="' + M.vidLogo + '" width="139" height="30" alt="Google Videos"></a>' +
        '<form id="sfrm"><input id="qinp" type="text" value="' + esc(res.query) + '" maxlength="2048" autocomplete="off"><input id="sbtn" type="submit" value="' + L('搜索视频', 'Search Videos') + '"></form>' +
        '<div id="sadv"><a href="#" data-nav="adv">' + L('高级视频搜索', 'Advanced Video Search') + '</a><br><a href="#" data-nav="pref">' + L('使用偏好', 'Preferences') + '</a></div>' +
      '</div>' +
      '<div id="ssb">' +
        '<div><b>' + L('视频', 'Videos') + '</b> <a href="#" id="opt-tgl" class="opts">' + (state.showOpts ? L('隐藏选项', 'Hide options') : L('显示选项...', 'Show options...')) + '</a></div>' +
        '<div class="cnt">' + countText + '</div>' +
      '</div>' +
      '<table id="main"><tr>' + optsHtml + '<td valign="top"><ol id="vrso">' + rowsHtml + '</ol>' + buildPagination(page, Math.max(1, Math.min(4, Math.ceil(res.items.length / 10))), zh) + '</td></tr></table>' +
      '<div id="ft">&copy;2009 Google - <a href="#" data-home="1">' + L('Google 首页', 'Google Home') + '</a> - <a href="#" data-nav="priv">' + L('隐私权', 'Privacy') + '</a></div>' +
      '<div id="stbar"></div>' +
      '<div id="vmodal"><div id="vbox"><div id="vbh"><span id="vbt"></span><a href="#" id="vcls" style="color:#00c;text-decoration:none;">[&times;]</a></div><div id="vscr"><div style="font-size:13px;font-weight:bold;color:#fff;margin-bottom:8px;" id="vmsg1"></div><div style="font-size:11px;color:#aaa;max-width:360px;line-height:16px;" id="vmsg2"></div></div><div id="vbar"><span>&#9654; 0:00 / <b id="vbdur">0:00</b></span><span>Adobe Flash Player 10</span></div></div></div>' +
      '<script>(function(){' +
        'var SLICE=' + JSON.stringify(slice.map(function (x) { return { t: x.t, u: x.u, dur: x.dur, fcc: !!x.fcc }; })) + ';' +
        'var st=document.getElementById("stbar"),vm=document.getElementById("vmodal");' +
        'document.addEventListener("mouseover",function(e){var a=e.target.closest("a[data-url]");if(a){st.textContent=a.getAttribute("data-url");st.style.display="block";}});' +
        'document.addEventListener("mouseout",function(e){if(e.target.closest("a[data-url]"))st.style.display="none";});' +
        'document.getElementById("logo").onclick=function(e){e.preventDefault();parent.postMessage({cw:"ghome"},"*");};' +
        'document.getElementById("sfrm").onsubmit=function(e){e.preventDefault();var v=document.getElementById("qinp").value.trim();if(v)parent.postMessage({cw:"gsearch",q:v,p:1,tab:"videos"},"*");};' +
        'document.getElementById("opt-tgl").onclick=function(e){e.preventDefault();parent.postMessage({cw:"gopts"},"*");};' +
        'document.getElementById("vcls").onclick=function(e){e.preventDefault();vm.style.display="none";};' +
        'vm.onclick=function(e){if(e.target===vm)vm.style.display="none";};' +
        'document.addEventListener("click",function(e){' +
          'var a=e.target.closest("a");if(!a||a.id==="logo"||a.id==="vcls")return;e.preventDefault();' +
          'var tb=a.getAttribute("data-tab");if(tb){parent.postMessage({cw:"gtab",tab:tb},"*");return;}' +
          'var sk=a.getAttribute("data-site");if(sk){a.classList.add("vis");parent.postMessage({cw:"gvis",u:a.getAttribute("data-url")||""},"*");parent.postMessage({cw:"open",key:sk},"*");return;}' +
          'var vp=a.getAttribute("data-vplay");if(vp!=null){var item=SLICE[+vp];if(item){a.classList.add("vis");parent.postMessage({cw:"gvis",u:item.u},"*");document.getElementById("vbt").textContent=item.t;document.getElementById("vbdur").textContent=item.dur;document.getElementById("vmsg1").textContent=item.fcc?' + JSON.stringify(L('视频暂不可用', 'This video is temporarily unavailable')) + ':' + JSON.stringify(L('无法连接到视频流服务器', 'Unable to connect to remote video stream')) + ';document.getElementById("vmsg2").textContent=item.fcc?' + JSON.stringify(L('根据联邦通信委员会（FCC）第 09-4A 号紧急指令，该视频访问已受限。', 'Access to this video is restricted pursuant to FCC Emergency Directive 09-4A.')) + ':("http://"+item.u+" — "+' + JSON.stringify(L('远程主机超时或需要更新 Adobe Flash Player 10 插件。', 'Remote host timed out or Adobe Flash Player 10 plug-in required.')) + ');vm.style.display="flex";}return;}' +
          'var pn=a.getAttribute("data-p");if(pn){parent.postMessage({cw:"gpage",p:+pn},"*");return;}' +
          'var vd=a.getAttribute("data-vdur");if(vd){parent.postMessage({cw:"gvidopt",k:"dur",v:vd},"*");return;}' +
          'var vs=a.getAttribute("data-vsrc");if(vs){parent.postMessage({cw:"gvidopt",k:"src",v:vs},"*");return;}' +
          'var pq=a.getAttribute("data-q");if(pq){parent.postMessage({cw:"gsearch",q:pq,p:1,tab:"videos"},"*");return;}' +
          'if(a.getAttribute("data-home")){parent.postMessage({cw:"ghome"},"*");return;}' +
        '});' +
      '})();<\/script>' +
    '</body></html>';
  }

  window.GMEDIA = {
    runImages: runImages,
    runVideos: runVideos,
    renderImages: renderImages,
    renderVideos: renderVideos
  };
})();
