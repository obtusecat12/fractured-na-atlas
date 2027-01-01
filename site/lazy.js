// lazy.js — On-demand lazy loader, hover prefetcher, and 0ms tab hot-swapper for all sub-sites & heavy data
(function () {
  'use strict';
  var VER = window.__LAZY_VER__ || {};
  var loaded = {};
  var inflight = {};
  var prefetched = {};

  function urlOf(file) {
    var v = VER[file];
    return v ? (file + '?v=' + v) : file;
  }

  function loadScript(file) {
    if (loaded[file]) return Promise.resolve();
    if (inflight[file]) return inflight[file];
    inflight[file] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = urlOf(file);
      s.async = false; // parallel download, deterministic execution order when queued together
      s.onload = function () { loaded[file] = true; resolve(); };
      s.onerror = function (err) { delete inflight[file]; reject(err); };
      document.head.appendChild(s);
    });
    return inflight[file];
  }

  function loadScripts(files) {
    return Promise.all(files.map(loadScript));
  }

  function prefetch(file) {
    if (!file || loaded[file] || inflight[file] || prefetched[file]) return;
    prefetched[file] = true;
    var l = document.createElement('link');
    l.rel = 'prefetch';
    l.as = 'script';
    l.href = urlOf(file);
    document.head.appendChild(l);
  }

  // Site key -> optimized script path
  var SITE_FILE = {
    gmail: 'gmailpage.js',
    youtube: 'opt/ytpage.js',
    cnn: 'cnnpage.js',
    yahoofinance: 'yfpage.js',
    finviz: 'opt/fvpage.js',
    flickr: 'opt/flpage.js',
    craigslist: 'clpage.js',
    bigpicture: 'bppage.js',
    topo: 'topopage.js',
    skulls: 'wsites.js',
    rasph: 'wsites.js',
    nurse: 'wsites.js'
  };

  var SITE_HOST = {
    gmail: ['mail.google.com', '/mail/#inbox'],
    youtube: ['www.youtube.com', '/'],
    cnn: ['www.cnn.com', '/'],
    yahoofinance: ['finance.yahoo.com', '/'],
    finviz: ['finviz.com', '/'],
    flickr: ['www.flickr.com', '/photos/kmendoza916/'],
    craigslist: ['spokane.craigslist.org', '/'],
    bigpicture: ['www.boston.com', '/bigpicture/'],
    topo: ['noc.ncs.gov', '/'],
    skulls: ['skulls.neocities.org', '/'],
    rasph: ['rasphodel.net', '/'],
    nurse: ['www.sho.com', '/site/nursejackie/']
  };

  function beginChromeLoad(W, tab, host) {
    var h = host || tab.host || '';
    var en = window.LANG && LANG.mode && LANG.mode() === 'en';
    var waitMsg = en ? (h ? ('Waiting for ' + h + '...') : 'Connecting...') : (h ? ('正在等待 ' + h + '...') : '正在连接...');
    var loadMsg = en ? (h ? ('Transferring data from ' + h + '...') : 'Loading...') : (h ? ('正在传输来自 ' + h + ' 的数据...') : '正在载入...');
    if (W.setTabLoad) W.setTabLoad(tab, 'wait', waitMsg);
    var stageTimer = setTimeout(function () {
      if (tab._loadState === 'wait' && W.setTabLoad) {
        W.setTabLoad(tab, 'load', loadMsg);
      }
    }, 85);
    return function finishChromeLoad() {
      clearTimeout(stageTimer);
      var ifr = tab.page && tab.page.querySelector('iframe');
      if (ifr) {
        var cleared = false;
        var done = function () {
          if (cleared) return;
          cleared = true;
          if (W.setTabLoad) W.setTabLoad(tab, null);
        };
        if (W.setTabLoad) W.setTabLoad(tab, 'load', loadMsg);
        ifr.addEventListener('load', done, { once: true });
        setTimeout(done, 180);
      } else {
        if (W.setTabLoad) W.setTabLoad(tab, null);
      }
    };
  }

  function makeProxy(W, tab) {
    var swapped = false;
    return {
      el: W.el,
      tabs: W.tabs,
      FAV: W.FAV,
      openSite: W.openSite,
      close: W.close,
      focus: W.focus,
      hide: W.hide,
      show: W.show,
      newTab: W.newTab,
      reopenClosed: W.reopenClosed,
      closedTabs: W.closedTabs,
      getCur: W.getCur,
      reload: W.reload,
      open: function (opts) {
        if (W.tabs.indexOf(tab) < 0) return null;
        if (!swapped) {
          swapped = true;
          W.swapPage(tab, opts);
          return tab;
        }
        return W.open(opts);
      },
      select: function (t2) {
        if (W.tabs.indexOf(t2) < 0) return;
        if (t2 === tab && W.getCur && W.getCur() !== tab) {
          // Tab is in background while finishing load: update history/title silently without stealing focus
          if (W.syncBg) W.syncBg(tab);
          return;
        }
        W.select(t2);
      }
    };
  }

  window.CWSITES = window.CWSITES || {};

  // Register lazy stubs for every sub-site (real script overwrites CWSITES[key] when loaded)
  Object.keys(SITE_FILE).forEach(function (key) {
    if (window.CWSITES[key]) return;
    var stub = function (W) {
      var hp = SITE_HOST[key] || ['', '/'];
      var tab = W.open({
        title: hp[0] || '正在载入...',
        fav: W.PAGEICO || W.FAV,
        host: hp[0],
        path: hp[1],
        html: ''
      });
      var finishLoad = beginChromeLoad(W, tab, hp[0]);
      var queued = [];
      tab.go = function () { queued.push(['go', [].slice.call(arguments)]); };
      tab.watch = function () { queued.push(['watch', [].slice.call(arguments)]); };
      loadScript(SITE_FILE[key]).then(function () {
        if (W.tabs.indexOf(tab) < 0) return;
        var real = window.CWSITES[key];
        if (!real || real === stub) { finishLoad(); return; }
        real(makeProxy(W, tab));
        queued.forEach(function (q) {
          try { if (typeof tab[q[0]] === 'function') tab[q[0]].apply(tab, q[1]); } catch (_) {}
        });
        queued.length = 0;
        finishLoad();
      }, function () { finishLoad(); });
      return tab;
    };
    stub._lazy = true;
    window.CWSITES[key] = stub;
  });

  // Per-article Wikipedia lazy loader (loads ~48KB shared CSS once + ~150KB article chunk instead of 3.86MB monolith!)
  window.__WIKI_PAGES__ = window.__WIKI_PAGES__ || {};
  function mountWikiArticle(id, W, existingTab) {
    var META = window.WIKI_HAS || {};
    var FAV = window.WIKI_FAV || W.FAV;
    var lang = (window.LANG && LANG.mode && LANG.mode() === 'en') ? 'en' : 'zh';
    var ifr = document.createElement('iframe');
    ifr.setAttribute('title', 'Wikipedia');
    var initHost = lang + '.wikipedia.org';
    var initPath = '/wiki/' + (lang === 'zh' ? META[id].zh : META[id].en.replace(/ /g, '_'));
    var initTitle = META[id][lang] + (lang === 'zh' ? ' - 维基百科，自由的百科全书' : ' - Wikipedia, the free encyclopedia');
    var t = existingTab
      ? (W.swapPage(existingTab, { title: initTitle, fav: FAV, host: initHost, path: initPath, node: ifr }), existingTab)
      : W.open({ title: initTitle, fav: FAV, host: initHost, path: initPath, node: ifr });

    function htmlFor(l) {
      var pages = window.__WIKI_PAGES__[id];
      if (!pages || !pages[l]) return '';
      var raw = pages[l];
      if (raw.indexOf('<!--WIKI_CSS-->') >= 0 && window.__WIKI_CSS__) {
        return raw.replace('<!--WIKI_CSS-->', window.__WIKI_CSS__);
      }
      return raw;
    }

    function show(l) {
      lang = l;
      ifr.srcdoc = htmlFor(l);
      t.title = META[id][l] + (l === 'zh' ? ' - 维基百科，自由的百科全书' : ' - Wikipedia, the free encyclopedia');
      t.host = l + '.wikipedia.org';
      t.path = '/wiki/' + (l === 'zh' ? META[id].zh : META[id].en.replace(/ /g, '_'));
      t._hstate = l;
      if (W.getCur && W.getCur() !== t && W.syncBg) W.syncBg(t);
      else W.select(t);
    }

    t.go = function (p, entry) {
      var l = (entry && entry.state) || (entry && entry.host && entry.host.indexOf('en.') === 0 ? 'en' : (/^\/wiki\/[A-Za-z0-9_%()-]+$/.test(p || '') ? 'en' : 'zh'));
      show(l);
    };
    window.addEventListener('message', function (e) {
      if (e.data && e.data.wiki === id && e.source === ifr.contentWindow) show(e.data.lang);
    });
    show(lang);
    return t;
  }

  function registerWikiStubs() {
    var META = window.WIKI_HAS || {};
    Object.keys(META).forEach(function (id) {
      if (window.CWSITES['wiki_' + id]) return;
      window.CWSITES['wiki_' + id] = function (W) {
        if (window.__WIKI_PAGES__[id] && window.__WIKI_CSS__) {
          return mountWikiArticle(id, W, null);
        }
        var lang = (window.LANG && LANG.mode && LANG.mode() === 'en') ? 'en' : 'zh';
        var initHost = lang + '.wikipedia.org';
        var initPath = '/wiki/' + (lang === 'zh' ? META[id].zh : META[id].en.replace(/ /g, '_'));
        var tab = W.open({ title: initHost, fav: W.PAGEICO || W.FAV, host: initHost, path: initPath, html: '' });
        var finishLoad = beginChromeLoad(W, tab, initHost);
        loadScripts(['wiki_chunks/_css.js', 'wiki_chunks/' + id + '.js']).then(function () {
          if (W.tabs.indexOf(tab) < 0) return;
          mountWikiArticle(id, W, tab);
          finishLoad();
        }, function () { finishLoad(); });
        return tab;
      };
    });
  }
  registerWikiStubs();

  if (!window.openWiki) {
    window.openWiki = function (id) {
      if (!window.CWSITES['wiki_' + id] || !window.CW) return false;
      CW.show();
      CW.openSite('wiki_' + id);
      return true;
    };
  }

  function ensureGSearch() {
    if (window.GQUERY && window.GSEARCH && window.GSEARCH_DATA) return Promise.resolve();
    return loadScripts(['gquery.js', 'gsearch_data.js', 'gsearch.js']);
  }

  function ensureGMedia() {
    if (window.GQUERY && window.GMEDIA && window.GMEDIA_DATA && window.GSEARCH_DATA) return Promise.resolve();
    return loadScripts(['gquery.js', 'gsearch_data.js', 'gmedia_data.js', 'singles09.js', 'gmedia.js']);
  }

  function ensureMaps2009() {
    if (window.GM09 && window.GM09T) return Promise.resolve();
    return loadScripts(['maps2009_data.js', 'maps2009.js', 'traffic2009.js']);
  }

  function ensureCounties() {
    if (window.__MAP_COUNTIES__) return Promise.resolve(window.__MAP_COUNTIES__);
    return loadScript('map_counties.js').then(function () { return window.__MAP_COUNTIES__; });
  }

  function prefetchSite(key) {
    if (!key) return;
    if (key.indexOf('wiki_') === 0) {
      prefetch('wiki_chunks/_css.js');
      prefetch('wiki_chunks/' + key.slice(5) + '.js');
      return;
    }
    if (SITE_FILE[key]) prefetch(SITE_FILE[key]);
  }

  // Hover prefetching on bookmarks & wiki links so clicks open in <5ms
  document.addEventListener('mouseover', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('#bmlist a, .cwbm .it, a[data-sb="wiki"], a[data-act="wiki"]') : null;
    if (!t) return;
    if (t.dataset.i != null && window.CWBOOKMARKS) {
      var bm = CWBOOKMARKS[+t.dataset.i];
      if (bm && bm.key) prefetchSite(bm.key);
    } else if (t.dataset.sb === 'wiki') {
      var r = t.closest('.res');
      if (r && r.dataset.id && window.wikiOf) {
        var wid = wikiOf(r.dataset.id);
        if (wid) prefetchSite('wiki_' + wid);
      }
    } else if (t.dataset.act === 'wiki' && window.S && S.info && window.wikiOf) {
      var wid2 = wikiOf(S.info.id);
      if (wid2) prefetchSite('wiki_' + wid2);
    }
  }, { passive: true });

  // Early click proxy for Directions / Traffic / More menu if clicked in the first few ms before idle load finishes
  ['dirlink', 'trafficbtn', 'morebtn'].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', function onEarly(e) {
      if (window.GM09 && window.GM09T) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      ensureMaps2009().then(function () { el.click(); });
    }, true);
  });

  // Load non-critical interactive overlays + Win7 cursors AFTER window.load so they add 0ms to DCL & load
  function startIdleEnhancements() {
    var run = function () {
      loadScript('cursors.js');
      ensureMaps2009();
    };
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(run, { timeout: 600 });
    } else {
      setTimeout(run, 120);
    }
  }
  if (document.readyState === 'complete') startIdleEnhancements();
  else window.addEventListener('load', startIdleEnhancements, { once: true });

  window.FNALazy = {
    urlOf: urlOf,
    loadScript: loadScript,
    loadScripts: loadScripts,
    prefetch: prefetch,
    prefetchSite: prefetchSite,
    ensureGSearch: ensureGSearch,
    ensureGMedia: ensureGMedia,
    ensureMaps2009: ensureMaps2009,
    ensureCounties: ensureCounties
  };
})();
