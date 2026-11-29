/* Authentic late-2009 Google Chrome 3.0 (Windows 7 Aero) & Google Maps
 * context menus across all browser regions + same-origin iframes.
 * Reuses 7s.css's .win7 ul[role=menu] without modifying 7s.css.
 */
(function () {
  'use strict';

  function T(zh, en) {
    return (window.LANG && LANG.t) ? LANG.t(zh, en) : zh;
  }

  function copyText(str) {
    if (!str) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(str).catch(function () {});
    } else {
      var ta = document.createElement('textarea');
      ta.value = str;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      ta.remove();
    }
  }

  var curMenu = null;
  function closeMenu() {
    if (curMenu) { curMenu.remove(); curMenu = null; }
  }

  function placeMenu(el, x, y) {
    document.body.appendChild(el);
    var r = el.getBoundingClientRect();
    var left = (x + r.width + 4 > window.innerWidth) ? Math.max(4, x - r.width) : x;
    var top = (y + r.height + 4 > window.innerHeight) ? Math.max(4, window.innerHeight - r.height - 4) : y;
    el.style.left = Math.round(left) + 'px';
    el.style.top = Math.round(top) + 'px';
  }

  /* ---------- Utility 2009 Windows 7 Dialog (Page Info / Source / Task Manager) ---------- */
  function showDialog(title, bodyHtml) {
    var bg = document.createElement('div');
    bg.className = 'win7 ui09-dlg-bg';
    bg.innerHTML =
      '<div class="window glass active ui09-dlg">' +
        '<div class="title-bar">' +
          '<div class="title-bar-text"></div>' +
          '<div class="title-bar-controls"><button aria-label="Close"></button></div>' +
        '</div>' +
        '<div class="window-body">' + bodyHtml +
          '<div style="text-align:right;margin-top:10px;"><button type="button" class="ui09-dlg-ok">' + T('确定', 'OK') + '</button></div>' +
        '</div>' +
      '</div>';
    bg.querySelector('.title-bar-text').textContent = title;
    function rm() { bg.remove(); }
    bg.querySelector('[aria-label="Close"]').onclick = rm;
    bg.querySelector('.ui09-dlg-ok').onclick = rm;
    bg.addEventListener('mousedown', function (e) { if (e.target === bg) rm(); });
    document.body.appendChild(bg);
  }

  function showTaskManager() {
    var rows = '<tr><td>' + T('浏览器', 'Browser') + '</td><td>28,412 K</td><td>0</td><td>1412</td></tr>';
    document.querySelectorAll('.cwin').forEach(function (w) {
      var api = w._cwApi;
      if (!api || w.hidden) return;
      api.tabs.forEach(function (t, i) {
        var mem = (14200 + ((t.title.length * 913 + i * 3100) % 19000)).toLocaleString() + ' K';
        var pid = 2048 + i * 116 + (t.title.charCodeAt(0) % 90);
        rows += '<tr><td>' + T('标签页：', 'Tab: ') + (t.title || 'New Tab').replace(/</g, '&lt;') + '</td><td>' + mem + '</td><td>0</td><td>' + pid + '</td></tr>';
      });
    });
    rows += '<tr><td>' + T('标签页：Google 地图 Google Maps', 'Tab: Google Maps') + '</td><td>41,860 K</td><td>1</td><td>1896</td></tr>';
    showDialog(
      T('任务管理器 - Google Chrome', 'Task Manager - Google Chrome'),
      '<table class="ui09-tm"><thead><tr><th>' + T('页面', 'Page') + '</th><th>' + T('内存', 'Memory') + '</th><th>CPU</th><th>' + T('进程 ID', 'Process ID') + '</th></tr></thead><tbody>' + rows + '</tbody></table>'
    );
  }

  function showPageInfo(url, title) {
    var safeU = (url || 'http://maps.google.com/').replace(/</g, '&lt;');
    var safeT = (title || document.title).replace(/</g, '&lt;');
    showDialog(
      T('网页信息', 'Page Info'),
      '<div style="line-height:20px;">' +
        '<div><b>' + T('标题：', 'Title: ') + '</b>' + safeT + '</div>' +
        '<div><b>' + T('网址：', 'Address: ') + '</b>' + safeU + '</div>' +
        '<div><b>' + T('类型：', 'Type: ') + '</b>text/html</div>' +
        '<div><b>' + T('编码：', 'Encoding: ') + '</b>UTF-8</div>' +
        '<div><b>' + T('连接：', 'Connection: ') + '</b>' + T('未加密连接 (HTTP/1.1)', 'Connection is not encrypted (HTTP/1.1)') + '</div>' +
        '<div><b>' + T('修改时间：', 'Modified: ') + '</b>Thu, 05 Nov 2009 16:30:00 GMT</div>' +
      '</div>'
    );
  }

  function showPageSource(doc, url) {
    var html = '';
    try { html = '<!doctype html>\n' + doc.documentElement.outerHTML.slice(0, 6000) + '\n<!-- ... -->'; } catch (e) { html = '<!-- source unavailable -->'; }
    var pre = document.createElement('pre');
    pre.className = 'ui09-src';
    pre.textContent = html;
    showDialog('view-source:' + (url || 'http://maps.google.com/'), '');
    var body = document.querySelector('.ui09-dlg .window-body');
    if (body) body.insertBefore(pre, body.firstChild);
  }

  /* ---------- Build Windows 7 Aero Chrome Context Menu ---------- */
  function buildUl(items) {
    var ul = document.createElement('ul');
    ul.setAttribute('role', 'menu');
    ul.className = 'can-hover';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it === '-') {
        if (ul.lastElementChild) ul.lastElementChild.classList.add('has-divider');
        continue;
      }
      var li = document.createElement('li');
      li.setAttribute('role', 'menuitem');
      if (it.disabled) li.setAttribute('aria-disabled', 'true');
      if (it.sub) {
        li.setAttribute('aria-haspopup', 'true');
        li.setAttribute('tabindex', '0');
        li.appendChild(document.createTextNode(it.label));
        li.appendChild(buildUl(it.sub));
      } else {
        var btn = document.createElement('button');
        btn.type = 'button';
        if (it.checked) {
          var chk = document.createElement('i');
          chk.className = 'ui09-chk';
          chk.style.fontStyle = 'normal';
          chk.textContent = '✓';
          li.appendChild(chk);
        } else if (it.fav) {
          var img = document.createElement('img');
          img.className = 'ui09-fav';
          img.src = it.fav;
          li.appendChild(img);
        }
        var lbl = document.createElement('span');
        lbl.style.marginLeft = '0';
        lbl.textContent = it.label;
        btn.appendChild(lbl);
        if (it.key) {
          var k = document.createElement('span');
          k.className = 'ui09-k';
          k.textContent = it.key;
          btn.appendChild(k);
        }
        if (it.bold) btn.style.fontWeight = 'bold';
        (function (fn) {
          btn.onclick = function (e) {
            e.stopPropagation();
            closeMenu();
            if (fn) fn();
          };
        })(it.fn);
        li.appendChild(btn);
      }
      ul.appendChild(li);
    }
    return ul;
  }

  function showChromeMenu(items, x, y) {
    closeMenu();
    var wrap = document.createElement('div');
    wrap.className = 'win7 ui09-ctx';
    wrap.appendChild(buildUl(items));
    wrap.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    curMenu = wrap;
    placeMenu(wrap, x, y);
  }

  /* ---------- Build Late-2009 Google Maps White Canvas Context Menu ---------- */
  function showMapsMenu(items, x, y) {
    closeMenu();
    var box = document.createElement('div');
    box.className = 'ui09-gmctx';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it === '-') {
        var sep = document.createElement('div');
        sep.className = 'ui09-gmctx-sep';
        box.appendChild(sep);
        continue;
      }
      var row = document.createElement('div');
      row.className = 'ui09-gmctx-item';
      row.textContent = it.label;
      (function (fn) {
        row.onclick = function (e) {
          e.stopPropagation();
          closeMenu();
          if (fn) fn();
        };
      })(it.fn);
      box.appendChild(row);
    }
    box.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    curMenu = box;
    placeMenu(box, x, y);
  }

  /* ---------- Helpers for Google Maps Canvas Actions ---------- */
  function nearestCityLabel(mx, my) {
    if (!window.D || !D.cities || !D.cities.length) return '';
    var best = null, bestD = 1e18;
    for (var i = 0; i < D.cities.length; i++) {
      var c = D.cities[i];
      var dx = c.x - mx, dy = c.y - my;
      var d2 = dx * dx + dy * dy;
      if (d2 < bestD) { bestD = d2; best = c; }
    }
    return best ? (best.en || best.zh || '') : '';
  }

  function mapZoomAt(mx, my, factor) {
    if (!window.sel || !window.zoom || !window.S || !window.d3) return;
    var k = Math.max(0.5, Math.min(28, S.t.k * factor));
    sel.transition().duration(300).call(
      zoom.transform,
      d3.zoomIdentity.translate(S.w / 2, S.h / 2).scale(k).translate(-mx, -my)
    );
  }

  function handleMapContext(e) {
    var mapEl = document.getElementById('map');
    if (!mapEl || !window.S || !S.t) return false;
    var r = mapEl.getBoundingClientRect();
    var p = S.t.invert([e.clientX - r.left, e.clientY - r.top]);
    var mx = p[0], my = p[1];
    var city = nearestCityLabel(mx, my);
    var ll = (window.D && D.projInv) ? D.projInv(p) : null;
    var coordStr = ll ? (ll[1].toFixed(3) + ', ' + ll[0].toFixed(3)) : '';
    var place = city || coordStr;
    showMapsMenu([
      { label: T('从这里出发', 'Directions from here'), fn: function () { if (window.GM09) GM09.openDirections(place, null, false); } },
      { label: T('到这里去', 'Directions to here'), fn: function () { if (window.GM09) GM09.openDirections(null, place, false); } },
      { label: T('这里有什么？', "What's here?"), fn: function () {
        var f = (window.hitTest) ? hitTest(mx, my) : null;
        if (f && window.selectFaction) { selectFaction(f); return; }
        var q = document.getElementById('q');
        if (q) { q.value = place; q.focus(); }
      } },
      '-',
      { label: T('放大', 'Zoom in'), fn: function () { mapZoomAt(mx, my, 1.8); } },
      { label: T('缩小', 'Zoom out'), fn: function () { mapZoomAt(mx, my, 1 / 1.8); } },
      { label: T('将地图居中到此处', 'Center map here'), fn: function () { mapZoomAt(mx, my, 1); } }
    ], e.clientX, e.clientY);
    return true;
  }

  /* ---------- Helpers for Chrome Window Regions ---------- */
  function handleChromeRegion(t, x, y) {
    var cwin = t.closest('.cwin');
    if (!cwin) return false;
    var api = cwin._cwApi;

    // 1. Tab right-click
    var tabEl = t.closest('.tab');
    if (tabEl && api) {
      var tabObj = null, idx = -1;
      for (var i = 0; i < api.tabs.length; i++) {
        if (api.tabs[i].tab === tabEl) { tabObj = api.tabs[i]; idx = i; break; }
      }
      if (tabObj) {
        var hasOthers = api.tabs.length > 1;
        var hasRight = idx < api.tabs.length - 1;
        var hasClosed = api.closedTabs && api.closedTabs.length > 0;
        showChromeMenu([
          { label: T('新标签页', 'New tab'), fn: function () { api.newTab(); } },
          '-',
          { label: T('重新加载', 'Reload'), fn: function () { api.select(tabObj); api.reload(); } },
          { label: T('复制', 'Duplicate'), fn: function () {
            if (tabObj.key && window.CWSITES && CWSITES[tabObj.key]) {
              CWSITES[tabObj.key](api);
            } else {
              api.open({ title: tabObj.title, host: tabObj.host, path: tabObj.path, fav: tabObj.fav, html: tabObj.page.innerHTML });
            }
          } },
          '-',
          { label: T('关闭标签页', 'Close tab'), fn: function () { api.close(tabObj); } },
          { label: T('关闭其他标签页', 'Close other tabs'), disabled: !hasOthers, fn: function () {
            api.tabs.slice().forEach(function (o) { if (o !== tabObj) api.close(o); });
          } },
          { label: T('关闭右侧标签页', 'Close tabs to the right'), disabled: !hasRight, fn: function () {
            api.tabs.slice(idx + 1).forEach(function (o) { api.close(o); });
          } },
          '-',
          { label: T('重新打开关闭的标签页', 'Reopen closed tab'), key: 'Ctrl+Shift+T', disabled: !hasClosed, fn: function () { api.reopenClosed(); } },
          { label: T('任务管理器', 'Task manager'), key: 'Shift+Esc', fn: showTaskManager }
        ], x, y);
        return true;
      }
    }

    // 2. Omnibox / Address bar right-click
    var omni = t.closest('.omni');
    if (omni) {
      var h = (omni.querySelector('.h') || {}).textContent || '';
      var r = (omni.querySelector('.r') || {}).textContent || '';
      var fullUrl = h ? ('http://' + h + r) : '';
      showChromeMenu([
        { label: T('撤销', 'Undo'), key: 'Ctrl+Z', disabled: true },
        '-',
        { label: T('剪切', 'Cut'), key: 'Ctrl+X', disabled: true },
        { label: T('复制', 'Copy'), key: 'Ctrl+C', disabled: !fullUrl, fn: function () { copyText(fullUrl); } },
        { label: T('粘贴', 'Paste'), key: 'Ctrl+V', disabled: true },
        { label: T('粘贴并转到', 'Paste and go'), disabled: true },
        { label: T('删除', 'Delete'), disabled: true },
        '-',
        { label: T('全选', 'Select all'), key: 'Ctrl+A', disabled: !fullUrl, fn: function () {
          var u = omni.querySelector('.u');
          if (u && window.getSelection) {
            var rng = document.createRange();
            rng.selectNodeContents(u);
            var s = window.getSelection();
            s.removeAllRanges(); s.addRange(rng);
          }
        } },
        '-',
        { label: T('修改搜索引擎...', 'Edit search engines...'), disabled: true }
      ], x, y);
      return true;
    }

    // 3. Back / Forward toolbar buttons
    if (t.closest('.b.bk') || t.closest('.b.fw')) {
      var curT = api && api.getCur ? api.getCur() : null;
      var items = [];
      if (curT) items.push({ label: curT.title || 'New Tab', fav: curT.fav, bold: true, fn: function () {} });
      items.push({ label: 'Google', fav: api ? api.FAV : '', fn: function () { if (api) api.openSite('google'); } });
      items.push('-');
      items.push({ label: T('显示完整历史记录', 'Show full history'), key: 'Ctrl+H', disabled: true });
      showChromeMenu(items, x, y);
      return true;
    }

    // 4. Title bar / blank tab strip
    if (t.closest('.title-bar') || t.closest('.tb')) {
      var isMax = cwin.classList.contains('max');
      var hasClosed2 = api && api.closedTabs && api.closedTabs.length > 0;
      var mxBtn = cwin.querySelector('[aria-label="Maximize"],[aria-label="Restore"]');
      showChromeMenu([
        { label: T('还原', 'Restore'), disabled: !isMax, fn: function () { if (mxBtn) mxBtn.click(); } },
        { label: T('移动', 'Move'), disabled: true },
        { label: T('大小', 'Size'), disabled: true },
        { label: T('最小化', 'Minimize'), fn: function () { if (api) api.hide(); } },
        { label: T('最大化', 'Maximize'), disabled: isMax, fn: function () { if (mxBtn) mxBtn.click(); } },
        '-',
        { label: T('关闭', 'Close'), key: 'Alt+F4', bold: true, fn: function () { if (api) api.hide(); } },
        '-',
        { label: T('重新打开关闭的标签页', 'Reopen closed tab'), key: 'Ctrl+Shift+T', disabled: !hasClosed2, fn: function () { if (api) api.reopenClosed(); } },
        { label: T('任务管理器', 'Task manager'), key: 'Shift+Esc', fn: showTaskManager }
      ], x, y);
      return true;
    }

    return false;
  }

  /* ---------- Bookmark Item / Drawer Context Menu ---------- */
  function handleBookmarkContext(t, x, y) {
    var bm = t.closest('#bmlist .bm, .cwbm .it, #bmlist, #bmtab');
    if (!bm) return false;
    var item = t.closest('#bmlist .bm, .cwbm .it');
    var title = item ? (item.textContent || '').trim() : '';
    showChromeMenu([
      { label: T('在新标签页中打开', 'Open in new tab'), disabled: !item, fn: function () { if (item) item.click(); } },
      { label: T('在新窗口中打开', 'Open in new window'), disabled: !item, fn: function () { if (item) item.click(); } },
      { label: T('在隐身窗口中打开', 'Open in incognito window'), disabled: true },
      '-',
      { label: T('修改...', 'Edit...'), disabled: true },
      { label: T('剪切', 'Cut'), disabled: true },
      { label: T('复制', 'Copy'), disabled: !title, fn: function () { copyText(title); } },
      { label: T('删除', 'Delete'), disabled: true },
      '-',
      { label: T('显示书签栏', 'Show bookmarks bar'), checked: true, fn: function () {} }
    ], x, y);
    return true;
  }

  /* ---------- Standard Web Page Context Menu (Main Page + Same-Origin Iframes) ---------- */
  function buildWebPageMenu(target, doc, win, x, y, cwinApi) {
    var selText = '';
    try { selText = (win.getSelection ? win.getSelection().toString() : '').trim(); } catch (e) {}

    // 1. Editable input / textarea
    var ed = target.closest && target.closest('input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="range"]), textarea, [contenteditable="true"]');
    if (ed) {
      var hasSel = (ed.selectionStart != null && ed.selectionEnd > ed.selectionStart) || !!selText;
      showChromeMenu([
        { label: T('撤销', 'Undo'), key: 'Ctrl+Z', fn: function () { try { doc.execCommand('undo'); } catch (e) {} } },
        '-',
        { label: T('剪切', 'Cut'), key: 'Ctrl+X', disabled: !hasSel, fn: function () { try { doc.execCommand('cut'); } catch (e) {} } },
        { label: T('复制', 'Copy'), key: 'Ctrl+C', disabled: !hasSel, fn: function () { copyText(selText || (ed.value || '').slice(ed.selectionStart, ed.selectionEnd)); } },
        { label: T('粘贴', 'Paste'), key: 'Ctrl+V', fn: function () {
          if (navigator.clipboard && navigator.clipboard.readText) {
            navigator.clipboard.readText().then(function (txt) {
              if (ed.value != null) {
                var s = ed.selectionStart || 0, en = ed.selectionEnd || 0;
                ed.value = ed.value.slice(0, s) + txt + ed.value.slice(en);
                ed.dispatchEvent(new Event('input', { bubbles: true }));
              }
            }).catch(function () {});
          }
        } },
        { label: T('删除', 'Delete'), disabled: !hasSel, fn: function () { try { doc.execCommand('delete'); } catch (e) {} } },
        '-',
        { label: T('全选', 'Select all'), key: 'Ctrl+A', fn: function () { if (ed.select) ed.select(); } },
        '-',
        { label: T('拼写检查选项', 'Spell-checker options'), sub: [
          { label: T('检查键入时的拼写', 'Check the spelling of text fields'), checked: true, fn: function () {} },
          '-',
          { label: T('英语 (美国)', 'English (United States)'), checked: true, fn: function () {} }
        ] },
        { label: T('审查元素', 'Inspect element'), fn: function () { showPageSource(doc, getPageUrl(cwinApi)); } }
      ], x, y);
      return;
    }

    // 2. Link
    var link = target.closest && target.closest('a[href]');
    if (link) {
      var href = link.getAttribute('href') || '';
      showChromeMenu([
        { label: T('在新标签页中打开链接', 'Open link in new tab'), fn: function () { link.click(); } },
        { label: T('在新窗口中打开链接', 'Open link in new window'), fn: function () { link.click(); } },
        { label: T('在隐身窗口中打开链接', 'Open link in incognito window'), disabled: true },
        { label: T('将链接另存为...', 'Save link as...'), disabled: true },
        { label: T('复制链接地址', 'Copy link address'), fn: function () { copyText(href === '#' ? (link.textContent || '').trim() : link.href); } },
        '-',
        { label: T('审查元素', 'Inspect element'), fn: function () { showPageSource(doc, getPageUrl(cwinApi)); } }
      ], x, y);
      return;
    }

    // 3. Image
    var img = target.closest && target.closest('img');
    if (img && img.src) {
      showChromeMenu([
        { label: T('将图片另存为...', 'Save image as...'), fn: function () {
          var a = document.createElement('a');
          a.href = img.src;
          a.download = (img.alt || 'image').replace(/[^a-zA-Z0-9_-]/g, '_') + '.png';
          a.click();
        } },
        { label: T('复制图片网址', 'Copy image URL'), fn: function () { copyText(img.src); } },
        { label: T('复制图片', 'Copy image'), disabled: true },
        { label: T('在新标签页中打开图片', 'Open image in new tab'), fn: function () {
          if (window.CW) {
            CW.show();
            CW.open({ title: img.alt || 'Image', host: 'image', path: '', html: '<div style="background:#222;height:100%;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;"><img src="' + img.src + '" style="max-width:100%;max-height:100%;"></div>' });
          }
        } },
        '-',
        { label: T('审查元素', 'Inspect element'), fn: function () { showPageSource(doc, getPageUrl(cwinApi)); } }
      ], x, y);
      return;
    }

    // 4. Selected text
    if (selText) {
      var shortSel = selText.length > 18 ? selText.slice(0, 18) + '…' : selText;
      showChromeMenu([
        { label: T('复制', 'Copy'), key: 'Ctrl+C', fn: function () { copyText(selText); } },
        { label: T('使用 Google 搜索“' + shortSel + '”', 'Search Google for "' + shortSel + '"'), fn: function () {
          if (window.CW && CW.googleSearch) CW.googleSearch(selText);
          else if (window.CW) { CW.show(); CW.openSite('google'); }
        } },
        '-',
        { label: T('打印...', 'Print...'), key: 'Ctrl+P', fn: function () { window.print(); } },
        { label: T('审查元素', 'Inspect element'), fn: function () { showPageSource(doc, getPageUrl(cwinApi)); } }
      ], x, y);
      return;
    }

    // 5. Blank web page area
    var pageUrl = getPageUrl(cwinApi);
    var pageTitle = (cwinApi && cwinApi.getCur && cwinApi.getCur()) ? cwinApi.getCur().title : document.title;
    showChromeMenu([
      { label: T('返回', 'Back'), key: 'Alt+Left', disabled: true },
      { label: T('前进', 'Forward'), key: 'Alt+Right', disabled: true },
      { label: T('重新加载', 'Reload'), key: 'Ctrl+R', fn: function () { if (cwinApi) cwinApi.reload(); else if (window.render) render(); } },
      '-',
      { label: T('另存为...', 'Save as...'), key: 'Ctrl+S', disabled: true },
      { label: T('打印...', 'Print...'), key: 'Ctrl+P', fn: function () { window.print(); } },
      '-',
      { label: T('查看网页源代码', 'View page source'), key: 'Ctrl+U', fn: function () { showPageSource(doc, pageUrl); } },
      { label: T('查看网页信息', 'View page info'), fn: function () { showPageInfo(pageUrl, pageTitle); } },
      { label: T('审查元素', 'Inspect element'), fn: function () { showPageSource(doc, pageUrl); } }
    ], x, y);
  }

  function getPageUrl(cwinApi) {
    if (cwinApi && cwinApi.getCur) {
      var t = cwinApi.getCur();
      if (t && t.host) return 'http://' + t.host + (t.path || '/');
    }
    return 'http://maps.google.com/';
  }

  /* ---------- Main Document Context Menu Listener ---------- */
  document.addEventListener('contextmenu', function (e) {
    if (e.shiftKey) return; // Shift+Right-Click keeps native browser DevTools accessible if ever needed
    var t = e.target;
    if (!t || t.closest('.ui09-ctx,.ui09-gmctx,.ui09-dlg-bg')) return;
    e.preventDefault();

    // 1. Google Maps canvas
    if (t.id === 'cv' || (t.closest && t.closest('#map') && !t.closest('#trafficbox,#moremenu,#ctl,#mtbar,.gm-ov,#ov'))) {
      if (handleMapContext(e)) return;
    }
    // 2. Chrome window chrome (tabs, omnibox, back/fwd, titlebar)
    if (handleChromeRegion(t, e.clientX, e.clientY)) return;
    // 3. Bookmarks drawer / items
    if (handleBookmarkContext(t, e.clientX, e.clientY)) return;
    // 4. Web page content (sidebar, header, Chrome inline pages, etc.)
    var cwin = t.closest && t.closest('.cwin');
    buildWebPageMenu(t, document, window, e.clientX, e.clientY, cwin ? cwin._cwApi : null);
  }, true);

  /* ---------- Hook Same-Origin Iframes (Gmail, YouTube, Wikipedia, Google, etc.) ---------- */
  function hookIframe(ifr) {
    if (!ifr || ifr.tagName !== 'IFRAME') return;
    function attach() {
      var doc, win;
      try { doc = ifr.contentDocument; win = ifr.contentWindow; } catch (e) { return; }
      if (!doc || doc._ui09CtxHooked) return;
      doc._ui09CtxHooked = true;
      doc.addEventListener('mousedown', closeMenu, true);
      doc.addEventListener('contextmenu', function (e) {
        if (e.shiftKey) return;
        e.preventDefault();
        var r = ifr.getBoundingClientRect();
        var cwin = ifr.closest && ifr.closest('.cwin');
        if (cwin && cwin._cwApi) cwin._cwApi.focus();
        buildWebPageMenu(e.target, doc, win, r.left + e.clientX, r.top + e.clientY, cwin ? cwin._cwApi : null);
      }, true);
    }
    ifr.addEventListener('load', attach);
    attach();
  }

  function scanIframes(root) {
    if (!root || !root.querySelectorAll) return;
    var list = root.querySelectorAll('iframe');
    for (var i = 0; i < list.length; i++) hookIframe(list[i]);
  }

  document.addEventListener('mousedown', function (e) {
    if (curMenu && !curMenu.contains(e.target)) closeMenu();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  }, true);
  window.addEventListener('resize', closeMenu);
  window.addEventListener('blur', closeMenu);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { scanIframes(document); });
  } else {
    scanIframes(document);
  }
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var added = muts[i].addedNodes;
      for (var j = 0; j < added.length; j++) {
        var n = added[j];
        if (n.nodeType !== 1) continue;
        if (n.tagName === 'IFRAME') hookIframe(n);
        else scanIframes(n);
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
