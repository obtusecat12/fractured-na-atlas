// touch.js — shared mobile helpers, loaded early so every later script (zoom slider,
// traffic time slider, floating browser windows) can use them.
// 1) FNATouch.bindDrag: one drag gesture that answers to both mouse and a single finger.
// 2) FNATouch.clampRect: keeps a floating window's position/width sane on a small screen.
// 3) FNAState: a tiny sessionStorage-backed store (survives a refresh, cleared when the tab closes).
window.FNATouch = (function () {
  function point(e) {
    var l = (e.touches && e.touches.length) ? e.touches : (e.changedTouches || null);
    return (l && l.length) ? l[0] : e;
  }
  // Binds `el` for a drag that may start with mousedown or a single touchstart, then tracks
  // movement on window (so the gesture keeps going even if the finger leaves `el`), and ends on
  // mouseup/touchend/touchcancel. h = { start(e,x,y), move(e,x,y), end(e) }. start() may return
  // false to decline the gesture (e.g. the touch began on a button inside a title bar).
  function bindDrag(el, h) {
    var active = false;
    function start(e) {
      if (active) return;
      if (e.type === 'mousedown' && e.button) return;
      var p = point(e);
      if (h.start && h.start(e, p.clientX, p.clientY) === false) return;
      active = true;
      window.addEventListener('mousemove', move);
      window.addEventListener('mouseup', end);
      window.addEventListener('touchmove', move, { passive: false });
      window.addEventListener('touchend', end);
      window.addEventListener('touchcancel', end);
    }
    function move(e) {
      if (!active) return;
      var p = point(e);
      if (e.cancelable) e.preventDefault();
      if (h.move) h.move(e, p.clientX, p.clientY);
    }
    function end(e) {
      if (!active) return;
      active = false;
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', end);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', end);
      window.removeEventListener('touchcancel', end);
      if (h.end) h.end(e);
    }
    el.addEventListener('mousedown', start);
    el.addEventListener('touchstart', start, { passive: true });
  }
  // Keeps at least `minVisible` px of a left/top-positioned box inside the viewport.
  function clampRect(left, top, w, minVisible) {
    minVisible = minVisible || 80;
    var maxLeft = window.innerWidth - minVisible, minLeft = minVisible - w;
    var maxTop = Math.max(0, window.innerHeight - 40);
    return { left: Math.max(minLeft, Math.min(maxLeft, left)), top: Math.max(0, Math.min(maxTop, top)) };
  }
  return { bindDrag: bindDrag, clampRect: clampRect };
})();

window.FNAState = (function () {
  var KEY = 'fna-session-v1';
  function load() {
    try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(obj) {
    try { sessionStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) {}
  }
  return { load: load, save: save, KEY: KEY };
})();
