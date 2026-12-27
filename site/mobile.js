// mobile.js — mobile adaptation glue: saves a snapshot of what's on screen (map view, open
// browser windows, the traffic widget, the sidebar) just before the page is hidden or unloaded,
// and puts it back if this turn out to be a refresh rather than a fresh visit. Session-scoped
// (sessionStorage): a genuinely new visit — new tab — starts clean, same as the real thing.
// Runs after every page script (including the ones that auto-open the boot-time browser
// windows) so everything it touches already exists; its own 'load' listener fires after
// chrome.js's window-cascade listener because this script is included after chrome.js.
(function () {
  'use strict';
  if (!window.FNAState) return;

  function snapshot() {
    var s = { loggedIn: !document.body.classList.contains('fna-logon') };
    if (window.S && window.S.t) {
      s.map = { k: S.t.k, x: S.t.x, y: S.t.y, mode: S.mode, opt: {} };
      for (var k in S.opt) s.map.opt[k] = S.opt[k];
    }
    var q = document.getElementById('q');
    s.sidebar = { collapsed: document.body.classList.contains('collapsed'), q: q ? q.value : '' };
    if (window.GM09T && GM09T.getState) s.traffic = GM09T.getState();
    s.wins = [];
    document.querySelectorAll('.cwin[id]').forEach(function (w) {
      var r = { id: w.id, hidden: !!w.hidden, max: w.classList.contains('max'), left: w.style.left, top: w.style.top, width: w.style.width, z: +w.style.zIndex || 0 };
      var body = w.querySelector('.cwbody');
      if (body && body.style.height) r.bodyHeight = body.style.height;
      s.wins.push(r);
    });
    if (window.CW && window.CW.tabs) {
      var keys = [];
      CW.tabs.forEach(function (t) { if (t.key) keys.push(t.key); });
      var cur = CW.getCur && CW.getCur();
      s.cwTabs = { keys: keys, cur: (cur && cur.key) ? cur.key : null };
    }
    return s;
  }

  function save() { FNAState.save(snapshot()); }
  var saveSoon = (function () { var t = null; return function () { clearTimeout(t); t = setTimeout(save, 400); }; })();

  document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
  window.addEventListener('pagehide', save);
  setInterval(save, 5000); // safety net: a mobile browser can discard a background tab without any of the above firing first

  function restore() {
    var saved = FNAState.load();
    if (!saved || (!saved.map && !saved.wins)) return;

    if (saved.map && window.S && window.zoom && window.sel && window.d3) {
      for (var k in saved.map.opt) S.opt[k] = saved.map.opt[k];
      document.querySelectorAll('#moremenu input').forEach(function (c) {
        if (saved.map.opt.hasOwnProperty(c.name)) c.checked = !!S.opt[c.name];
      });
      if (window.setMode) setMode(saved.map.mode);
      // An explicit lake link takes priority over this tab's last camera.
      if (!D.scenarioLakes.has(new URLSearchParams(location.search).get('lake'))) {
        var kk = saved.map.k || S.t.k;
        var T = d3.zoomIdentity.scale(kk).translate(saved.map.x / kk, saved.map.y / kk);
        sel.call(zoom.transform, T);
      }
    }
    if (saved.traffic && window.GM09T) {
      GM09T.setTraffic(!!saved.traffic.on);
      GM09T.setState(saved.traffic);
    }
    if (saved.sidebar) {
      if (saved.sidebar.collapsed !== document.body.classList.contains('collapsed')) {
        document.body.classList.toggle('collapsed', saved.sidebar.collapsed);
        var cbtn = document.getElementById('collapse');
        if (cbtn) cbtn.innerHTML = saved.sidebar.collapsed ? '&raquo;' : '&laquo;';
        if (window.onResize) onResize();
      }
      if (saved.sidebar.q) {
        var q = document.getElementById('q');
        if (q) q.value = saved.sidebar.q;
        if (window.buildSidebar) buildSidebar(saved.sidebar.q);
      }
    }
    if (saved.cwTabs && window.CW) {
      saved.cwTabs.keys.forEach(function (key) { try { CW.openSite(key); } catch (e) {} });
    }
    if (saved.wins) {
      saved.wins.forEach(function (r) {
        var w = document.getElementById(r.id);
        if (!w) return;
        w.classList.toggle('max', !!r.max);
        if (!r.max) {
          if (r.left) { w.style.marginLeft = '0'; w.style.left = r.left; }
          if (r.top) w.style.top = r.top;
          if (r.width) w.style.width = r.width;
          var rect = w.getBoundingClientRect();
          var c = FNATouch.clampRect(rect.left, rect.top, rect.width);
          w.style.left = c.left + 'px'; w.style.top = c.top + 'px';
        }
        if (r.bodyHeight) { var body = w.querySelector('.cwbody'); if (body) body.style.height = r.bodyHeight; }
        w.hidden = !!r.hidden;
      });
      // Re-establish stacking order (lowest saved z first) using each window's own focus(),
      // since the z-index counter that assigns new values lives inside chrome.js's closure.
      saved.wins.filter(function (r) { return !r.hidden; }).sort(function (a, b) { return a.z - b.z; })
        .forEach(function (r) { var w = document.getElementById(r.id); if (w && w._cwApi) w._cwApi.focus(); });
    }
    if (saved.cwTabs && saved.cwTabs.cur && window.CW) {
      var have = CW.tabs.filter(function (t) { return t.key === saved.cwTabs.cur; })[0];
      if (have) CW.select(have);
    }
    return true;
  }

  function applyMobileDefaults() {
    var narrow = innerWidth <= 600 || (innerHeight <= 460 && innerWidth > innerHeight);
    if (!narrow) return;
    if (!document.body.classList.contains('collapsed')) {
      document.body.classList.add('collapsed');
      var cbtn = document.getElementById('collapse');
      if (cbtn) cbtn.innerHTML = '&raquo;';
      if (window.onResize) try { onResize(); } catch (e) {}
    }
    // Keep secondary boot-time floating windows out of the way on small screens so the map is immediately usable
    ['cw2', 'cw3'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = true;
    });
  }

  window.addEventListener('load', function () {
    setTimeout(function () {
      if (!restore()) applyMobileDefaults();
    }, 0);
  });
})();
