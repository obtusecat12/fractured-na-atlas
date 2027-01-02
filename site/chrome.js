// chrome.js — floating Google Chrome 10 window (Windows 7 Aero, 2011) shown when the atlas opens
(function () {
  var FAV = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAADCklEQVR4nCXSy2ucVRjA4d97zvdNJpPJbTJJE9rYaCINShZtRCFIA1bbLryBUlyoLQjqVl12W7UbN4qb1gtuYhFRRBCDBITaesFbbI3RFBLSptEY05l0ZjLfnMvrov/Bs3gAcF71x6VVHTk+o8nDH+hrH89rUK9Z9Yaen57S3wVtGaMBNGC0IegWKIDxTtVaOHVugZVmH3HX3Zz+4l+W1xvkOjuZfPsspY4CNkZELEgEIJKwYlBjEwjec/mfCMVuorVs76R8+P0KYMmP30U2dT8eIZqAR2ipRcWjEYxGSCRhV08e04oYMoxYLi97EI9YCJ0FHBYbIVGDlUBLwRlLIuYW6chEmQt/rJO09RJjhjEJEYvJYGNhkbUhw43OXtIWDFRq9G87nAaSK6sVRm8r8fzRMWbOX2Xx7ypd7ZET03sQhDOz73DqSJOrd+7HSo4QIu0Nx/4rOzx+cRXZ9+z7+uqJ+3hiepxK3fHZT2tMjXYzOtzL6dmznPzhLexgN0QlxAAYxAlqUqRmkf5j59RlNQ6MFHhgcpCTTx8EUb5e+plD7x4jjg1ANCAgrRQAdR7xKXjBlGyLYi7PxaUmb8z8xcpGHVXLHaXdjI0egKyJiQYTEhSPREVIEUBNC+Mqm+xpz3j0njLPHB2nsh1QgeG+IS48dYbD5YNoo0ZUAbVEuTUoKuBSZOarX/WhyQn6eg2+usDWf0s0tq8zNPYk+WI/Lnge++hlvlyfQ3NdECzGRWKwEEA0qNY251n69kV6+Y0kbaCZoebG2X3oU7pKoyxuXOPe945zs9DCeosGIXoBDyaLdf6ce4Hbk+/Y299ksKtAuaeNsiyw8c1LKIZ95b0MdgxA5giixACpTxEPSau6QdFfI5/2cLPmEW+JAQrtJUJzDXF1dkwHzVodJMX4HFEcQQMaFdPeM0Jb/4PUtzzaLKAhRyJFwo6lbegRNFfk819muV5dR4JBQoQdQ2xFiDmSNDHiaptamR9Gq5cQ18AledrGDpOfeI5Lq8u88smbhMRisoSAgAYghdfn5H/JkHuRB5lxEwAAAABJRU5ErkJggg==';
  var ico = {
    back: '<svg width="16" height="16"><path d="M13 8H4M8 3.5 3.5 8 8 12.5" fill="none" stroke="#3b4a5e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fwd: '<svg width="16" height="16"><path d="M3 8h9M8 3.5 12.5 8 8 12.5" fill="none" stroke="#3b4a5e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    reload: '<svg width="16" height="16"><path d="M12.6 6.2A5 5 0 1 0 13 9.6" fill="none" stroke="#3b4a5e" stroke-width="2.2" stroke-linecap="round"/><path d="M13.6 2.3v4.6H9z" fill="#3b4a5e"/></svg>',
    star: '<svg width="16" height="16"><path d="M8 1.6l1.9 4.1 4.5.5-3.3 3.1.9 4.4L8 11.5l-4 2.2.9-4.4L1.6 6.2l4.5-.5z" fill="#fff" stroke="#8a96a6"/></svg>',
    wrench: '<svg width="18" height="18"><path d="M12.6 2.2a3.6 3.6 0 0 0-4.4 4.6L2.6 12.4a1.5 1.5 0 0 0 2.1 2.1l5.6-5.6a3.6 3.6 0 0 0 4.6-4.4l-2 2-2-.4-.4-2z" fill="#6c7a8d" stroke="#3b4a5e" stroke-width=".9" stroke-linejoin="round"/></svg>',
    bm: '<svg width="18" height="18" viewBox="0 0 18 18"><defs><linearGradient id="cwbmg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ececec"/><stop offset="1" stop-color="#cfcfcf"/></linearGradient></defs><path d="M1.5 4.5V15c0 .6.4 1 1 1h13c.6 0 1-.4 1-1V6c0-.6-.4-1-1-1H8.2L6.8 3.3c-.2-.2-.4-.3-.7-.3H2.5c-.6 0-1 .4-1 1z" fill="url(#cwbmg)" stroke="#7b7f86"/><path d="M2.5 6.5h13" stroke="#fff"/><path d="M9 7.6l1.05 2.2 2.4.3-1.75 1.65.45 2.35L9 12.95 6.85 14.1l.45-2.35L5.55 10.1l2.4-.3z" fill="#9aa0a8" stroke="#6f747b" stroke-width=".6" stroke-linejoin="round"/></svg>',
    stop: '<svg width="16" height="16"><path d="M4 4l8 8M12 4 4 12" stroke="#3b4a5e" stroke-width="2.4" stroke-linecap="round"/></svg>',
    x: '<svg width="8" height="8"><path d="M1 1l6 6M7 1 1 7" stroke="#6a6a6a" stroke-width="1.6"/></svg>',
    throbWait: '<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.3" fill="none" stroke="#b9c8da" stroke-width="2" stroke-opacity=".35"/><path d="M8 2.7A5.3 5.3 0 0 0 3.2 10.2" fill="none" stroke="#8ea4be" stroke-width="2" stroke-linecap="round"/><path d="M8 2.7A5.3 5.3 0 0 0 4.3 4.3" fill="none" stroke="#6d86a4" stroke-width="2" stroke-linecap="round"/></svg>',
    throbLoad: '<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.3" fill="none" stroke="#a6c7f6" stroke-width="2" stroke-opacity=".38"/><path d="M8 2.7A5.3 5.3 0 0 1 12.9 10.1" fill="none" stroke="#4f8feb" stroke-width="2.2" stroke-linecap="round"/><path d="M8 2.7A5.3 5.3 0 0 1 12.2 4.8" fill="none" stroke="#256bd6" stroke-width="2.2" stroke-linecap="round"/></svg>',
    plus: '<svg width="32" height="20" viewBox="0 0 32 20"><g transform="translate(32 0) scale(-1 1)"><defs><linearGradient id="cwng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".72"/><stop offset="1" stop-color="#fff" stop-opacity=".34"/></linearGradient></defs><path d="M1.5 18.5L5.6 2.8C5.9 1.6 6.7 1 8 1H28.5C30 1 30.7 1.8 30.3 3L26.2 17.2C25.9 18.2 25.2 18.5 24 18.5Z" fill="url(#cwng)" stroke="#44566e" stroke-opacity=".75"/><path d="M6.8 2.6C7 2.2 7.4 2 8 2H28.4" fill="none" stroke="#fff" stroke-opacity=".8"/></g><g shape-rendering="crispEdges"><rect x="15" y="5" width="4" height="10" fill="#fff"/><rect x="12" y="8" width="10" height="4" fill="#fff"/><rect x="16" y="6" width="2" height="8" fill="#5a6b82"/><rect x="13" y="9" width="8" height="2" fill="#5a6b82"/></g></svg>'
  };

  var PAGEICO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><path d="M3.5 1.5h6l3 3v10h-9z" fill="#fff" stroke="#7a8796"/><path d="M9.5 1.5v3h3" fill="#e8edf3" stroke="#7a8796"/></svg>');
  function tabSVG(fg) {
    var id = 'cwt' + Math.random().toString(36).slice(2, 7);
    return '<svg class="sk" width="100%" height="26" viewBox="0 0 200 26" preserveAspectRatio="none"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      (fg ? '<stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#f3f6fa"/><stop offset="1" stop-color="#eaf0f7"/>'
          : '<stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#dfe8f3" stop-opacity=".45"/>') +
      '</linearGradient></defs><path d="M0 26C6 26 7.5 23 8.5 19L12 4.5C12.8 1.5 14.5 .5 17.5 .5H182.5C185.5 .5 187.2 1.5 188 4.5L191.5 19C192.5 23 194 26 200 26" fill="url(#' + id + ')" stroke="#5f6f86" stroke-opacity="' + (fg ? 1 : .7) + '"/>' +
      (fg ? '<path d="M13.5 5C14 2.6 15.2 1.6 17.6 1.6H182.4C184.8 1.6 186 2.6 186.5 5" fill="none" stroke="#fff" stroke-opacity=".9"/>' : '') + '</svg>';
  }
  var ZT = 100000;
  function make(o0) {
  o0 = o0 || {}; var api;
  var w = document.createElement('div'); w.className = 'win7 cwin'; if (o0.id) w.id = o0.id; w.style.zIndex = ++ZT;
  if (o0.left != null) { w.style.left = o0.left + 'px'; w.style.marginLeft = '0'; } if (o0.top != null) { w.style.top = o0.top + 'px'; } if (o0.width) w.style.width = Math.min(o0.width, innerWidth - 16) + 'px';
  w.innerHTML =
    '<div class="window glass active cwfocus">' +
      '<div class="title-bar">' +
        '<div class="tabs"><div class="tabrail"></div><div class="newtab" title="新标签页">' + ico.plus + '</div></div>' +
        '<div class="title-bar-controls"><button aria-label="Minimize"></button><button aria-label="Maximize"></button><button aria-label="Close"></button></div>' +
      '</div>' +
      '<div class="window-body">' +
        '<div class="tb"><span class="b bk dis" title="后退">' + ico.back + '</span><span class="b fw dis" title="前进">' + ico.fwd + '</span><span class="b rl">' + ico.reload + '</span>' +
          '<div class="omni"><img src="' + FAV + '"><span class="u"><span class="h"></span><span class="r"></span></span>' + ico.star + '</div>' +
          '<span class="b mfit on" title="适配屏幕 / 原始尺寸">Fit</span><span class="b bmb" title="书签">' + ico.bm + '</span><span class="b">' + ico.wrench + '</span></div>' +
        '<div class="cwbody"' + (o0.height ? ' style="height:' + o0.height + 'px"' : '') + '></div>' +
        '<div class="cwstat" data-nolang="1"></div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(w);
  var strip = w.querySelector('.tabrail'), nt = w.querySelector('.newtab'), body = w.querySelector('.cwbody'), statE = w.querySelector('.cwstat');
  var omImg = w.querySelector('.omni img'), omH = w.querySelector('.omni .h'), omR = w.querySelector('.omni .r');
  var tabs = [], cur = null;
  const display=omH.parentNode, editor=document.createElement('input');
  editor.type='text';
  editor.setAttribute('aria-label','Address or search');
  editor.autocomplete='off';
  editor.spellcheck=false;
  editor.hidden=true;
  editor.style.cssText='flex:1;min-width:0;border:0;padding:0;outline:0;background:white;color:black;font:inherit;user-select:text';
  display.after(editor);
  display.style.cursor='text';
  display.onclick=function(){
    display.hidden=true;
    editor.hidden=false;
    editor.value=omH.textContent?omH.textContent+omR.textContent:'';
    editor.focus();editor.select();
  };
  editor.onblur=function(){editor.hidden=true;display.hidden=false};
  editor.onkeydown=function(e){
    e.stopPropagation();
    if(e.isComposing)return;
    if(e.key==='Escape'){editor.blur();return}
    if(e.key!=='Enter')return;
    e.preventDefault();
    const q=editor.value.trim();
    editor.blur();
    if(!q)return;
    const target=window.Coast09?.resolve(q);
    if(target)openKCSection(api,target.site,target.hash);
    else if(window.CW?.googleSearch)CW.googleSearch(q);
  };
  function tabIconHtml(t) {
    if (t._loadState === 'wait') return '<span class="cw-throb wait">' + ico.throbWait + '</span>';
    if (t._loadState === 'load') return '<span class="cw-throb load">' + ico.throbLoad + '</span>';
    return '<img src="' + (t.fav || PAGEICO) + '">';
  }
  function layout() {
    tabs.forEach(function (t, i) { t.tab.title = t.title; t.tab.style.zIndex = t === cur ? tabs.length + 1 : tabs.length - i; t.tab.innerHTML = tabSVG(t === cur) + tabIconHtml(t) + '<span class="tt"></span><span class="tx">' + ico.x + '</span>'; t.tab.querySelector('.tt').textContent = t.title; t.tab.className = 'tab ' + (t === cur ? 'fg' : 'bg'); });
  }
  function revealTab() {
    if (!cur || !strip.clientWidth) return;
    var box = strip.getBoundingClientRect(), tab = cur.tab.getBoundingClientRect();
    if (tab.left < box.left) strip.scrollLeft += tab.left - box.left;
    else if (tab.right > box.right) strip.scrollLeft += tab.right - box.right;
  }
  strip.addEventListener('wheel', function (e) {
    if (!e.deltaX && strip.scrollWidth > strip.clientWidth) {
      strip.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, {passive:false});
  var bkB = w.querySelector('.tb .bk'), fwB = w.querySelector('.tb .fw'), rlB = w.querySelector('.tb .rl');
  function navState() {
    var t = cur; if (!t) return;
    bkB.classList.toggle('dis', !(t.hi > 0)); fwB.classList.toggle('dis', !(t.hist && t.hi < t.hist.length - 1));
  }
  function syncLoadUI() {
    var t = cur;
    if (!t || !t._loadState) {
      rlB.innerHTML = ico.reload; rlB.title = '重新加载';
      if (t) omImg.src = t.fav || PAGEICO;
      statE.classList.remove('on');
      return;
    }
    rlB.innerHTML = ico.stop; rlB.title = '停止';
    omImg.src = t._loadedOnce ? (t.fav || PAGEICO) : PAGEICO;
    if (t._loadText) { statE.textContent = t._loadText; statE.classList.add('on'); }
    else statE.classList.remove('on');
  }
  function setTabLoad(t, state, statusText) {
    if (!t || tabs.indexOf(t) < 0) return;
    t._loadState = state || null;
    t._loadText = statusText || '';
    if (!state) t._loadedOnce = true;
    layout();
    if (cur === t) syncLoadUI();
  }
  function makeHistEntry(t) {
    var h = t.host || '', p = t.path || '/';
    var k = h + p + (t._hkey ? '\x00' + t._hkey : '');
    return { host: h, path: p, key: k, state: t._hstate };
  }
  function select(t) {
    cur = t; tabs.forEach(function (o) { o.page.hidden = o !== t; });
    var ent = makeHistEntry(t);
    if (!t.hist) { t.hist = [ent]; t.hi = 0; }
    else if (!t._hnav) {
      var curEnt = t.hist[t.hi];
      if (!curEnt || curEnt.key !== ent.key) {
        t.hist.length = t.hi + 1; t.hist.push(ent); t.hi++;
      } else if (ent.state !== undefined) {
        curEnt.state = ent.state;
      }
    }
    omImg.src = (t._loadState && !t._loadedOnce) ? PAGEICO : (t.fav || PAGEICO);
    omH.textContent = t.host; omR.textContent = t.path;
    layout(); navState(); syncLoadUI(); revealTab();
    applyMobileFit(t.page.querySelector('iframe[data-fit-page]'));
  }
  var loadT1 = 0, loadTab = null;
  function clearLoading() {
    if (loadT1) { clearTimeout(loadT1); loadT1 = 0; }
    if (loadTab) {
      loadTab._loadState = null; loadTab._loadText = '';
      loadTab = null;
    }
    syncLoadUI();
  }
  function loading(t, fn) {
    // authentic Chrome 3.0 clockwise blue throbber + stop button during Back/Forward/Reload (no artificial blank flash)
    clearLoading();
    loadTab = t;
    var en = window.LANG && LANG.mode && LANG.mode() === 'en';
    t._loadState = 'load';
    t._loadText = t.host ? (en ? ('Waiting for ' + t.host + '...') : ('正在等待 ' + t.host + '...')) : '';
    t._hnav = true; try { fn && fn(); } catch (_) {} t._hnav = false;
    layout(); navState(); syncLoadUI();
    loadT1 = setTimeout(function () {
      loadT1 = 0;
      if (loadTab === t) {
        t._loadState = null; t._loadText = '';
        loadTab = null;
      }
      layout(); navState(); syncLoadUI();
    }, 36);
  }
  function hgo(d) {
    var t = cur; if (!t || !t.go || !t.hist) return;
    var j = t.hi + d; if (j < 0 || j >= t.hist.length) return;
    t.hi = j;
    var ent = t.hist[j];
    navState();
    loading(t, function () { t.go(ent.path, ent); });
  }
  bkB.addEventListener('click', function () { hgo(-1); });
  fwB.addEventListener('click', function () { hgo(1); });
  rlB.title = '重新加载';
  rlB.addEventListener('click', function () {
    var t = cur; if (!t) return;
    if (t._loadState) {
      if (loadTab === t) clearLoading();
      setTabLoad(t, null);
      return;
    }
    var ent = t.hist && t.hist[t.hi];
    loading(t, function () {
      if (t.go) { t.go(ent ? ent.path : t.path, ent); return; }
      var f = t.page.querySelector('iframe'); if (f && f.srcdoc) f.srcdoc = f.srcdoc;
    });
  });
  // srcdoc 页面里的 "#xxx" 链接和 action="#" 表单会按外层地址解析，点了会把整个站点（连同游戏）加载进标签页：拦下来，只在页内滚动
  function guardFrame(f) {
    function hook() {
      var d; try { d = f.contentDocument; } catch (e) { return; }
      if (!d || d.__cwGuard || !/^about:srcdoc/.test(d.URL)) return; d.__cwGuard = true;
      d.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented) return;
        var h = a.getAttribute('href') || '';
        if (h.charAt(0) === '#' || h === '') {
          e.preventDefault();
          var id = decodeURIComponent(h.slice(1)), el = id && (d.getElementById(id) || d.getElementsByName(id)[0]);
          if (el) el.scrollIntoView(); else if (h === '#' || h === '#top') d.documentElement.scrollTop = d.body.scrollTop = 0;
        }
      });
      d.addEventListener('submit', function (e) { var a = (e.target.getAttribute('action') || ''); if (a === '' || a.charAt(0) === '#') e.preventDefault(); }, true);
    }
    f.addEventListener('load', hook);
  }
  function open(o) {
    var t = { title: o.title, fav: o.fav || PAGEICO, host: o.host, path: o.path || '/', tab: document.createElement('div'), page: document.createElement('div') };
    t.page.className = 'cwp'; if (o.html) t.page.innerHTML = o.html; if (o.node) { t.page.appendChild(o.node); if (o.node.tagName === 'IFRAME') { t.page.className += ' ifr'; guardFrame(o.node); } }
    strip.appendChild(t.tab); body.appendChild(t.page); tabs.push(t);
    t.tab.addEventListener('mousedown', function (e) { if (e.target.closest('.tx')) return; select(t); });
    t.tab.addEventListener('click', function (e) { if (e.target.closest('.tx')) close(t); });
    select(t); return t;
  }
  var closedTabs = [];
  function close(t) {
    var i = tabs.indexOf(t); if (i < 0) return;
    closedTabs.push({ key: t.key, title: t.title, host: t.host, path: t.path, fav: t.fav, html: t.page.classList.contains('ifr') ? '' : t.page.innerHTML });
    tabs.splice(i, 1); t.tab.remove(); t.page.remove();
    if (!tabs.length) { w.hidden = true; return; }
    if (cur === t) select(tabs[Math.min(i, tabs.length - 1)]); else layout();
  }
  function reopenClosed() {
    var c = closedTabs.pop(); if (!c) return;
    if (c.key && window.CWSITES && CWSITES[c.key]) { openSite(c.key); return; }
    open({ title: c.title, host: c.host, path: c.path, fav: c.fav, html: c.html });
  }
  nt.onclick = function () {
    open({ title: '新标签页', host: '', path: '', fav: PAGEICO, html: '<div class="ntp"><div class="ntph">最常访问</div><div class="ntpg">' + new Array(9).join('<div class="th"></div>') + '</div></div>' });
  };
  function hide() { w.hidden = true; w.querySelector('.window').classList.remove('cwfocus', 'active'); topVisible(); }
  w.querySelector('[aria-label=Close]').onclick = hide;
  w.querySelector('[aria-label=Minimize]').onclick = hide;
  var mx = w.querySelector('[aria-label=Maximize]');
  mx.onclick = function () { w.classList.toggle('max'); mx.setAttribute('aria-label', w.classList.contains('max') ? 'Restore' : 'Maximize'); layout(); };
  // 标题栏拖动窗口：桌面鼠标 + 移动端单指触摸，双击/双指触摸两次点按等效最大化（真的拖动过就不算点按）
  var bar = w.querySelector('.title-bar'), dragOff = null, lastTap = 0, dragMoved = false;
  if (window.FNATouch) {
    FNATouch.bindDrag(bar, {
      start: function (e, x, y) {
        if ((e.target.closest && e.target.closest('button,.tab,.newtab')) || w.classList.contains('max')) return false;
        var r = w.getBoundingClientRect(); dragOff = { x: x - r.left, y: y - r.top }; dragMoved = false;
        if (e.cancelable) e.preventDefault();
        document.documentElement.classList.add('cwdrag');
      },
      move: function (e, x, y) {
        dragMoved = true;
        w.style.marginLeft = '0'; w.style.left = Math.max(-600, Math.min(innerWidth - 120, x - dragOff.x)) + 'px'; w.style.top = Math.max(0, Math.min(innerHeight - 40, y - dragOff.y)) + 'px';
      },
      end: function () { document.documentElement.classList.remove('cwdrag'); }
    });
  }
  bar.addEventListener('dblclick', function (e) { if (!e.target.closest('button,.tab,.newtab')) mx.onclick(); });
  bar.addEventListener('touchend', function (e) {
    if (dragMoved || (e.target.closest && e.target.closest('button,.tab,.newtab'))) return;
    var now = Date.now();
    if (now - lastTap < 350) { lastTap = 0; mx.onclick(); } else { lastTap = now; }
  });
  function focus() {
    if (FOC === api && +w.style.zIndex === ZT) return;
    FOC = api; w.style.zIndex = ++ZT;
    document.querySelectorAll('.cwin > .window').forEach(function (x) { x.classList.remove('cwfocus', 'active'); });
    w.querySelector('.window').classList.add('cwfocus', 'active');
  }
  w.addEventListener('mousedown', focus, true);
  w.addEventListener('touchstart', focus, { capture: true, passive: true });
  w.addEventListener('focusin', focus);
  var bmb = w.querySelector('.bmb'), menu = null;
  function closeMenu() { if (menu) { menu.remove(); menu = null; bmb.classList.remove('on'); document.removeEventListener('mousedown', outside, true); } }
  function outside(e) { if (menu && !menu.contains(e.target) && !bmb.contains(e.target)) closeMenu(); }
  bmb.addEventListener('mousedown', function (e) {
    e.preventDefault(); if (menu) { closeMenu(); return; }
    menu = document.createElement('div'); menu.className = 'cwbm';
    menu.innerHTML = (window.CWBOOKMARKS || []).map(function (b, i) { return b === '-' ? '<div class="sep"></div>' : '<div class="it" data-i="' + i + '"><img src="' + (b.fav || PAGEICO) + '"><span></span></div>'; }).join('');
    menu.querySelectorAll('.it').forEach(function (el) { el.querySelector('span').textContent = CWBOOKMARKS[+el.dataset.i].title; });
    var r = bmb.getBoundingClientRect(), wr = w.getBoundingClientRect(); w.appendChild(menu);
    menu.style.top = (r.bottom - wr.top + 1) + 'px'; menu.style.right = (wr.right - r.right) + 'px';
    bmb.classList.add('on'); document.addEventListener('mousedown', outside, true);
    menu.addEventListener('mouseup', function (ev) { var it = ev.target.closest('.it'); if (!it) return; closeMenu(); openSite(CWBOOKMARKS[+it.dataset.i].key); });
  });
  function swapPage(t, o) {
    if (tabs.indexOf(t) < 0) return;
    t.title = o.title || t.title;
    if (o.fav) t.fav = o.fav;
    if (o.host != null) t.host = o.host;
    if (o.path != null) t.path = o.path || '/';
    t.page.innerHTML = '';
    t.page.className = 'cwp';
    if (o.html) t.page.innerHTML = o.html;
    if (o.node) {
      t.page.appendChild(o.node);
      if (o.node.tagName === 'IFRAME') {
        t.page.className += ' ifr';
        guardFrame(o.node);
      }
    }
    var ent = makeHistEntry(t);
    t.hist = [ent]; t.hi = 0;
    if (cur === t) {
      omImg.src = (t._loadState && !t._loadedOnce) ? PAGEICO : (t.fav || PAGEICO);
      omH.textContent = t.host; omR.textContent = t.path;
      navState(); syncLoadUI();
    }
    layout();
  }
  function syncBg(t) {
    if (tabs.indexOf(t) < 0) return;
    var ent = makeHistEntry(t);
    if (!t.hist) { t.hist = [ent]; t.hi = 0; }
    else if (!t._hnav) {
      var curEnt = t.hist[t.hi];
      if (!curEnt || curEnt.key !== ent.key) { t.hist.length = t.hi + 1; t.hist.push(ent); t.hi++; }
      else if (ent.state !== undefined) { curEnt.state = ent.state; }
    }
    layout();
  }
  function openSite(key) {
    var have = tabs.filter(function (t) { return t.key === key; })[0]; if (have) { select(have); return have; }
    var f = window.CWSITES && CWSITES[key], meta = (window.CWBOOKMARKS || []).filter(function (b) { return b.key === key; })[0] || {};
    if (!f) return;
    if (meta.w && !w.classList.contains('max') && w.offsetWidth < meta.w) { var r0 = w.getBoundingClientRect(), cw2 = Math.min(meta.w, innerWidth - 8); w.style.marginLeft = '0'; w.style.width = cw2 + 'px'; w.style.left = Math.max(4, Math.min(r0.left, innerWidth - cw2 - 4)) + 'px'; }
    if (meta.h && !w.classList.contains('max') && body.offsetHeight < meta.h) body.style.height = Math.min(meta.h, innerHeight - 110) + 'px';
    var t = f(api); if (t) t.key = key; layout(); return t;
  }
  api = { el: w, openSite: openSite, open: open, swapPage: swapPage, syncBg: syncBg, setTabLoad: setTabLoad, close: close, select: select, tabs: tabs, FAV: FAV, PAGEICO: PAGEICO, focus: focus, hide: hide, show: function () { w.hidden = false; focus(); }, newTab: nt.onclick, reopenClosed: reopenClosed, closedTabs: closedTabs, getCur: function () { return cur; }, reload: function () { var b = w.querySelector('.b.rl'); if (b) b.click(); } };
  w._cwApi = api;
  WINS.push(api);
  var mfitB = w.querySelector('.tb .mfit'), mfitOn = true;
  function applyMobileFit(f) {
    if (!f || f.tagName !== 'IFRAME') return;
    try {
      var doc = f.contentDocument;
      if (!doc || !doc.documentElement) return;
      if ((innerWidth > 640 && !f.dataset.fitPage) || !mfitOn || doc.querySelector('meta[name="fna-responsive"]')) {
        doc.documentElement.style.zoom = '';
        return;
      }
      doc.documentElement.style.zoom = '';
      if (!f.clientWidth) return;
      var vw = Math.min(f.clientWidth, doc.documentElement.clientWidth || f.clientWidth);
      var sw = Math.max(doc.documentElement.scrollWidth || 0, (doc.body && doc.body.scrollWidth) || 0);
      if (sw > vw + (f.dataset.fitPage ? 1 : 24)) {
        var z = Math.max(f.dataset.fitPage ? 0.2 : 0.36, Math.min(1, vw / sw));
        doc.documentElement.style.zoom = String(Math.floor(z * 1000) / 1000);
      }
    } catch (er) {}
  }
  if (mfitB) {
    mfitB.onclick = function () {
      mfitOn = !mfitOn;
      mfitB.classList.toggle('on', mfitOn);
      mfitB.textContent = mfitOn ? 'Fit' : '1:1';
      w.querySelectorAll('iframe').forEach(applyMobileFit);
    };
  }
  window.addEventListener('resize', function () {
    if (!w.hidden) w.querySelectorAll('iframe').forEach(applyMobileFit);
  });
  // A window can be restored or maximised without a viewport resize.
  var resizer = new ResizeObserver(function () {
    revealTab();
    if (cur) applyMobileFit(cur.page.querySelector('iframe[data-fit-page]'));
  });
  resizer.observe(body);
  resizer.observe(strip);
  // clicks inside a tab's iframe never reach this document: hook the frame directly when it is reachable
  w.addEventListener('load', function (e) {
    var f = e.target; if (!f || f.tagName !== 'IFRAME') return;
    try { f.contentWindow.addEventListener('mousedown', focus, true); f.contentWindow.addEventListener('focus', focus); } catch (er) {}
    try {
      // Scrollbar pseudo-elements belong to the inner document.
      var doc = f.contentDocument;
      var css = document.querySelector('link[href*="aero-scroll.css"]');
      if (doc && doc.head && css && !doc.querySelector('link[data-cw-scroll]')) {
        var link = doc.createElement('link');
        link.rel = 'stylesheet';
        link.href = css.href;
        link.dataset.cwScroll = '1';
        link.onload = function () { applyMobileFit(f); };
        doc.head.appendChild(link);
      }
      if (f.dataset.fitPage) f.contentWindow.addEventListener('hashchange', function () { applyMobileFit(f); });
    } catch (err) { /* Opaque frames keep browser defaults. */ }
    setTimeout(function () { applyMobileFit(f); }, 60);
  }, true);
  return api;
  }
  var WINS = [], FOC = null;
  function topVisible() {
    var best = null; WINS.forEach(function (a) { if (!a.el.hidden && (!best || +a.el.style.zIndex > +best.el.style.zIndex)) best = a; });
    FOC = null; if (best) best.focus();
  }
  // fallback for sandboxed/opaque frames: focus moves into the iframe -> raise its window
  var lastAct = null;
  function frameCheck(force) {
    var a = document.activeElement; if (a === lastAct && force !== true) return; lastAct = a;
    if (a && a.tagName === 'IFRAME') { var c = a.closest('.cwin'); if (c && !c.hidden) WINS.forEach(function (x) { if (x.el === c) x.focus(); }); }
  }
  window.addEventListener('blur', function () { setTimeout(function () { frameCheck(true); }, 0); });
  setInterval(frameCheck, 150);
  // cascade the three windows so every title bar and a slice of each page stays visible; Google on top
  window.addEventListener('load', function () {
    var vw = innerWidth, g = document.getElementById('cw'), t = document.getElementById('cw2'), c = document.getElementById('cw3');
    function place(el, l, tp) { if (!el) return; el.style.marginLeft = '0'; el.style.left = Math.round(l) + 'px'; el.style.top = Math.round(tp) + 'px'; }
    var cwW = c ? c.offsetWidth : 0, gW = g ? g.offsetWidth : 800;
    place(t, 10, 56);
    place(c, Math.max(60, vw - cwW - 10), 92);
    place(g, Math.max(40, Math.min((vw - gW) / 2, vw - cwW - 10 + 60)), Math.max(150, Math.min(210, innerHeight - (g ? g.offsetHeight : 580) - 70)));
    [t, c].forEach(function (el) { WINS.forEach(function (a) { if (a.el === el) { FOC = null; a.focus(); } }); });
    window.CW.focus();
  });
  window.ChromeWin = make;
  window.CW = make({ id: 'cw' });
})();
