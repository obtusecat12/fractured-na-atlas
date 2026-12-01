/* Automatic 2009 popup menus for <input list="..."> (Google Suggest)
 * and <select> (Windows 7 Aero), excluding .win7 so 7.css stays untouched.
 */
(function () {
  'use strict';

  function inWin7(el) {
    return !!(el && el.closest && el.closest('.win7'));
  }

  /* ---------- 1. <input list="..."> -> 2009 Google Suggest ---------- */
  var acBox = null, acInput = null, acItems = [], acIdx = -1;

  function claimDatalist(inp) {
    if (!inp || inp.tagName !== 'INPUT' || inWin7(inp)) return;
    var lid = inp.getAttribute('list');
    if (lid) {
      inp.setAttribute('data-ui09-list', lid);
      inp.removeAttribute('list');
      inp.setAttribute('autocomplete', 'off');
    }
  }

  function scanLists(root) {
    if (!root || !root.querySelectorAll) return;
    var els = root.querySelectorAll('input[list]');
    for (var i = 0; i < els.length; i++) claimDatalist(els[i]);
  }

  function closeAc() {
    if (acBox) { acBox.remove(); acBox = null; }
    acInput = null; acItems = []; acIdx = -1;
  }

  function highlightAc(idx) {
    if (!acBox) return;
    var rows = acBox.children;
    if (acIdx >= 0 && rows[acIdx]) rows[acIdx].classList.remove('on');
    acIdx = idx;
    if (acIdx >= 0 && rows[acIdx]) {
      rows[acIdx].classList.add('on');
      rows[acIdx].scrollIntoView({ block: 'nearest' });
    }
  }

  function pickAc(val) {
    if (!acInput) return;
    var inp = acInput;
    inp.value = val;
    closeAc();
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function openAc(inp) {
    claimDatalist(inp);
    var lid = inp.getAttribute('data-ui09-list');
    if (!lid || inWin7(inp)) return;
    var dl = document.getElementById(lid);
    if (!dl) { closeAc(); return; }
    var q = (inp.value || '').trim().toLowerCase();
    var opts = dl.options || dl.querySelectorAll('option');
    var list = [];
    for (var i = 0; i < opts.length; i++) {
      var v = opts[i].value || opts[i].textContent || '';
      if (!v) continue;
      if (!q || v.toLowerCase().indexOf(q) !== -1) list.push(v);
    }
    if (!list.length) { closeAc(); return; }
    if (!acBox) {
      acBox = document.createElement('div');
      acBox.className = 'ui09-ac';
      document.body.appendChild(acBox);
    }
    acInput = inp;
    acItems = list;
    acIdx = -1;
    acBox.innerHTML = '';
    for (var j = 0; j < list.length; j++) {
      (function (idx, text) {
        var row = document.createElement('div');
        row.className = 'ui09-ac-item';
        row.textContent = text;
        row.onmouseenter = function () { highlightAc(idx); };
        row.onmousedown = function (e) { e.preventDefault(); pickAc(text); };
        acBox.appendChild(row);
      })(j, list[j]);
    }
    var r = inp.getBoundingClientRect();
    acBox.style.left = Math.round(r.left) + 'px';
    acBox.style.minWidth = Math.round(r.width) + 'px';
    acBox.style.maxWidth = Math.max(Math.round(r.width), 280) + 'px';
    var spaceBelow = window.innerHeight - r.bottom - 6;
    if (spaceBelow < 110 && r.top > spaceBelow) {
      acBox.style.top = 'auto';
      acBox.style.bottom = Math.round(window.innerHeight - r.top + 1) + 'px';
    } else {
      acBox.style.bottom = 'auto';
      acBox.style.top = Math.round(r.bottom) + 'px';
    }
  }

  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (t && t.tagName === 'INPUT' && t.hasAttribute('list') && !inWin7(t)) {
      claimDatalist(t);
    }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.tagName === 'INPUT' && t.hasAttribute('data-ui09-list') && !inWin7(t)) {
      openAc(t);
    }
  });
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.tagName === 'INPUT' && (t.hasAttribute('list') || t.hasAttribute('data-ui09-list')) && !inWin7(t)) {
      if (!acBox || acInput !== t) openAc(t);
    }
  });
  document.addEventListener('focusout', function (e) {
    if (acInput && e.target === acInput) setTimeout(closeAc, 120);
  });

  /* ---------- 2. <select> -> 2009 Windows 7 Popup Menu ---------- */
  var selBox = null, selEl = null, selIdx = -1;

  function closeSel() {
    if (selBox) { selBox.remove(); selBox = null; }
    selEl = null; selIdx = -1;
  }

  function highlightSel(idx) {
    if (!selBox) return;
    var rows = selBox.children;
    if (selIdx >= 0 && rows[selIdx]) rows[selIdx].classList.remove('on');
    selIdx = idx;
    if (selIdx >= 0 && rows[selIdx]) {
      rows[selIdx].classList.add('on');
      rows[selIdx].scrollIntoView({ block: 'nearest' });
    }
  }

  function pickSel(idx) {
    if (!selEl) return;
    var s = selEl;
    var changed = s.selectedIndex !== idx;
    s.selectedIndex = idx;
    closeSel();
    if (changed) {
      s.dispatchEvent(new Event('input', { bubbles: true }));
      s.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function openSel(s) {
    if (!s || s.disabled || s.multiple || s.size > 1 || inWin7(s)) return;
    if (selEl === s && selBox) { closeSel(); return; }
    closeAc();
    closeSel();
    selEl = s;
    selBox = document.createElement('div');
    selBox.className = 'ui09-selmenu';
    for (var i = 0; i < s.options.length; i++) {
      (function (idx, opt) {
        var row = document.createElement('div');
        row.className = 'ui09-sel-opt';
        row.textContent = opt.textContent;
        if (opt.disabled) row.style.color = '#888';
        row.onmouseenter = function () { if (!opt.disabled) highlightSel(idx); };
        row.onmousedown = function (e) {
          e.preventDefault();
          if (!opt.disabled) pickSel(idx);
        };
        selBox.appendChild(row);
      })(i, s.options[i]);
    }
    document.body.appendChild(selBox);
    var r = s.getBoundingClientRect();
    selBox.style.left = Math.round(r.left) + 'px';
    selBox.style.minWidth = Math.round(r.width) + 'px';
    var mh = selBox.offsetHeight;
    if (r.bottom + mh + 4 > window.innerHeight && r.top > mh + 4) {
      selBox.style.top = Math.round(r.top - mh) + 'px';
    } else {
      selBox.style.top = Math.round(r.bottom - 1) + 'px';
    }
    highlightSel(Math.max(0, s.selectedIndex));
  }

  function onPointerDownSelect(e) {
    var s = e.target && e.target.closest ? e.target.closest('select') : null;
    if (s && !s.disabled && !s.multiple && s.size <= 1 && !inWin7(s)) {
      e.preventDefault();
      s.focus();
      openSel(s);
      return;
    }
    if (selBox && !selBox.contains(e.target)) closeSel();
    if (acBox && !acBox.contains(e.target) && e.target !== acInput) closeAc();
  }
  // 自定义 <select> 弹出菜单：桌面鼠标 + 移动端触摸都能唤出
  document.addEventListener('mousedown', onPointerDownSelect, true);
  document.addEventListener('touchstart', onPointerDownSelect, true);

  document.addEventListener('keydown', function (e) {
    if (acBox && acInput && document.activeElement === acInput) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        highlightAc((acIdx + 1) % acItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        highlightAc(acIdx <= 0 ? acItems.length - 1 : acIdx - 1);
      } else if (e.key === 'Enter' && acIdx >= 0) {
        e.preventDefault();
        e.stopPropagation();
        pickAc(acItems[acIdx]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeAc();
      } else if (e.key === 'Tab') {
        closeAc();
      }
      return;
    }
    if (selBox && selEl) {
      var n = selEl.options.length;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        highlightSel(Math.min(n - 1, selIdx + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        highlightSel(Math.max(0, selIdx - 1));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (selIdx >= 0) pickSel(selIdx);
      } else if (e.key === 'Escape' || e.key === 'Tab') {
        closeSel();
      }
      return;
    }
    var t = e.target;
    if (t && t.tagName === 'INPUT' && t.hasAttribute('data-ui09-list') && !inWin7(t) && e.key === 'ArrowDown') {
      e.preventDefault();
      openAc(t);
      if (acItems.length) highlightAc(0);
      return;
    }
    if (t && t.tagName === 'SELECT' && !t.multiple && t.size <= 1 && !inWin7(t)) {
      if (e.key === ' ' || e.key === 'Enter' || (e.altKey && e.key === 'ArrowDown')) {
        e.preventDefault();
        openSel(t);
      }
    }
  }, true);

  window.addEventListener('resize', function () { closeAc(); closeSel(); });
  window.addEventListener('scroll', function (e) {
    if (acBox && e.target !== acBox) closeAc();
    if (selBox && e.target !== selBox) closeSel();
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { scanLists(document); });
  } else {
    scanLists(document);
  }
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var added = muts[i].addedNodes;
      for (var j = 0; j < added.length; j++) {
        var n = added[j];
        if (n.nodeType !== 1) continue;
        if (n.tagName === 'INPUT' && n.hasAttribute('list')) claimDatalist(n);
        else scanLists(n);
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
