// fx.js — animated layers: TV-static fill for RADIO SILENCE, fragmented moving hatch for the Appalachian guerrilla zone
var FX = (function () {
  var T = 317, tiles = [], stripes = [], fxc = document.createElement('canvas'), mask = document.createElement('canvas');
  var POW_N = new Float32Array(256), POW_B = new Float32Array(256);
  for (var pi = 0; pi < 256; pi++) { POW_N[pi] = Math.pow(pi / 255, 1.76) * 175; POW_B[pi] = 70 + Math.pow(pi / 255, 0.8) * 110; }
  function mkNoise(seed) {
    var c = document.createElement('canvas'); c.width = T; c.height = T;
    var g = c.getContext('2d'), im = g.createImageData(T, T), d = im.data;
    for (var y = 0; y < T; y++) {
      var row = 0.75 + Math.random() * 0.5, prev = Math.random();
      for (var x = 0; x < T; x++) {
        // slight horizontal smear like an analogue tuner's snow
        var r = Math.random(); prev = prev * 0.35 + r * 0.65;
        var v = POW_N[(prev * 255) | 0] * (.86 + .14*row), i = (y * T + x) * 4;
        d[i] = v; d[i + 1] = v; d[i + 2] = v * 1.04; d[i + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0); return c;
  }
  // Slow column gain underneath fast tuner snow. The two layers have
  // independent periods; a block persists long enough to see a sync slip.
  var gain = [], reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function columnTile(seed) {
    var c = document.createElement('canvas'), w = c.width = 719, h = c.height = 509;
    var g = c.getContext('2d');
    function rand() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (var pass = 0; pass < 3; pass++) {
      for (var x = 0; x < w;) {
        var dx = 1 + Math.floor(Math.pow(rand(), 1.65) * [4, 13, 28][pass]);
        for (var y = -Math.floor(rand() * 52); y < h;) {
          var dy = dx + 2 + Math.floor(Math.pow(rand(), 1.6) * [15, 41, 125][pass]);
          var v = rand();
          if (v > .22) {
            g.fillStyle = v < .62 ? '#020408' : (rand() < .5 ? '#c2cddd' : '#d9d5cd');
            g.globalAlpha = (v < .62 ? .41 : .205) * (.25 + .75 * rand()) * [1,.92,.67][pass];
            g.fillRect(x,y,dx,dy);
          }
          y += dy;
        }
        x += dx;
      }
    }
    return c;
  }
  function signal(g,now,dpr) {
    var w = fxc.width, h = fxc.height, step = reduce.matches ? 0 : Math.floor(now/360);
    var tile = gain[step % gain.length], p = g.createPattern(tile,'repeat');
    p.setTransform(new DOMMatrix([dpr,0,0,dpr,(step*83)%719*dpr,(step*47)%509*dpr]));
    g.fillStyle=p; g.fillRect(0,0,w,h);
  }
  // Brief, stepped horizontal displacement of the same frame. The final
  // silence mask stays still, including at lakes and contested boundaries.
  function syncSlip(g,now,dpr) {
    if (reduce.matches) return;
    var w=fxc.width, h=fxc.height;
    if (now >= state.nextSlip) {
      state.slipStart=now;
      state.nextSlip=now+2700+Math.random()*5100;
      state.tearY=(.16+Math.random()*.68)*h;
      state.shift=(Math.random()<.5 ? 1 : -1)*(5+Math.random()*7);
    }
    var ms=now-state.slipStart;
    if (ms>=195) return;
    var dx=Math.round(state.shift*dpr*(ms<92 ? 1 : -.32));
    function band(off,len,amt) {
      var y=Math.round(state.tearY+off*dpr), hh=Math.ceil(len*dpr);
      g.drawImage(fxc,0,y,w,hh,Math.round(dx*amt),y,w,hh);
    }
    band(-4,3,-.4); band(0,15,1); band(15,6,.53); band(27,2,-.8);
  }
  function mkStripe(k) {
    var s = 36, c = document.createElement('canvas'); c.width = s; c.height = s;
    var g = c.getContext('2d'); g.lineCap = 'butt';
    for (var o = -s; o < s * 2; o += 6) {
      // diagonal line broken into short random dashes
      for (var t = 0; t < s * 1.5; t += 2 + Math.random() * 4) {
        var len = 1.5 + Math.random() * 4.5; if (Math.random() < 0.35) { t += len; continue; }
        g.globalAlpha = 0.55 + Math.random() * 0.45;
        g.beginPath(); g.moveTo(o + t, s - t); g.lineTo(o + t + len, s - t - len);
        g.lineWidth = 0.8 + Math.random() * 0.7; g.strokeStyle = '#183E74'; g.stroke(); t += len;
      }
    }
    return c;
  }
  function mkBlocks(seed) {
    var c = document.createElement('canvas'), n = 40, b = 4; c.width = n * b; c.height = n * b;
    var g = c.getContext('2d');
    for (var y = 0; y < n; y++) { var row = Math.random() < 0.12 ? 1.35 : 1;
      for (var x = 0; x < n; x++) { var v = Math.min(255, POW_B[(Math.random() * 255) | 0] * row) | 0;
        g.fillStyle = 'rgb(' + v + ',' + v + ',' + Math.min(255, v + 8) + ')'; g.fillRect(x * b, y * b, b, b); } }
    // horizontal dropout lines, like a worn VHS title card
    g.fillStyle = 'rgba(0,0,0,.55)'; for (var k = 0; k < 6; k++) g.fillRect(0, (Math.random() * n | 0) * b, c.width, 1 + (Math.random() * 2 | 0));
    return c;
  }
  var blocks = [], assetsReady = false;
  function ensureAssets() {
    if (assetsReady) return;
    assetsReady = true;
    for (var n = 0; n < 6; n++) gain.push(columnTile(9171+n*719));
    for (var i = 0; i < 6; i++) tiles.push(mkNoise(i));
    for (var j = 0; j < 4; j++) stripes.push(mkStripe(j));
    for (var bi = 0; bi < 4; bi++) blocks.push(mkBlocks(bi));
  }
  var word = document.createElement('canvas'), wtmp = document.createElement('canvas');
  // giant stretched RADIO SILENCE anchored to the map (centre of the dark interior)
  function rebuildWord() {
    var t = S.t, dpr = S.dpr; word.width = canvas.width; word.height = canvas.height; wtmp.width = canvas.width; wtmp.height = canvas.height;
    var g = word.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, word.width, word.height);
    var P0 = D.proj, pr = d3.geoConicEqualArea().parallels(P0.parallels).rotate(P0.rotate).scale(P0.scale).translate(P0.translate);
    var c = pr([-98.2, 39.3]), wMap = 1180, fs = 150;
    g.setTransform(dpr * t.k, 0, 0, dpr * t.k, dpr * (t.x + c[0] * t.k), dpr * (t.y + c[1] * t.k));
    g.font = 'italic ' + fs + 'px "IM Fell English",Georgia,serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = (fs * 0.04) + 'px';
    var tw = g.measureText('Radio Silence').width, sx = wMap / tw;
    g.scale(sx, sx * 1.55); g.rotate(-0.06);
    g.fillStyle = '#fff'; g.fillText('Radio Silence', 0, 0);
    // carved scan gaps through the letters so the word reads as a broadcast card
    g.globalCompositeOperation = 'destination-out';
    for (var y = -fs * 0.5; y < fs * 0.5; y += fs * 0.085) g.fillRect(-tw, y, tw * 2, fs * 0.014);
    g.globalCompositeOperation = 'source-over';
    if ('letterSpacing' in g) g.letterSpacing = '0px';
  }
  var WV = [], wshad = document.createElement('canvas'), wred = document.createElement('canvas'), wcyan = document.createElement('canvas');
  function tintMask(dst, color) {
    if (dst.width !== word.width || dst.height !== word.height) { dst.width = word.width; dst.height = word.height; }
    var tg = dst.getContext('2d');
    tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, dst.width, dst.height);
    tg.drawImage(word, 0, 0);
    tg.globalCompositeOperation = 'source-in'; tg.fillStyle = color; tg.fillRect(0, 0, dst.width, dst.height);
  }
  function buildWordVariants() {
    WV = [];
    if (!word.width || !word.height) return;
    tintMask(wshad, '#000');
    tintMask(wred, '#e04030');
    tintMask(wcyan, '#30d0e0');
    var dpr = S.dpr, zz = S.t.k / S.base0, mainA = Math.max(0.25, Math.min(0.9, 1.25 - zz * 0.22));
    for (var vi = 0; vi < 3; vi++) {
      var vc = document.createElement('canvas'); vc.width = word.width; vc.height = word.height;
      var g = vc.getContext('2d');
      var w2 = wtmp.getContext('2d'); w2.setTransform(1, 0, 0, 1, 0, 0); w2.globalCompositeOperation = 'source-over'; w2.clearRect(0, 0, wtmp.width, wtmp.height);
      var bp = w2.createPattern(blocks[(Math.random() * blocks.length) | 0], 'repeat'), bs = 1.6 * dpr;
      bp.setTransform(new DOMMatrix([bs, 0, 0, bs, Math.random() * 160 * bs, Math.random() * 160 * bs]));
      w2.fillStyle = bp; w2.fillRect(0, 0, wtmp.width, wtmp.height);
      w2.globalCompositeOperation = 'destination-in'; w2.drawImage(word, 0, 0);
      // dark drop edge first (pushes the word off the background snow), then faint red/cyan chromatic split, then block-noise letters
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 0.7; g.drawImage(wshad, 3 * dpr, 4 * dpr);
      g.globalAlpha = 0.22; g.drawImage(wred, -2 * dpr, 0); g.drawImage(wcyan, 2 * dpr, 0);
      g.globalAlpha = mainA; g.drawImage(wtmp, 0, 0); g.globalAlpha = 1;
      WV.push(vc);
    }
  }
  var front = document.createElement('canvas'), fr2 = document.createElement('canvas'), frc3 = document.createElement('canvas');
  var state = { roll: 0, nextSlip: performance.now()+1700, slipStart: -999, tearY: 0, agg: null, timer: null };

  // An ink plate in CSS pixels. Guides follow the local projected ridge
  // or river; increase spacing on the map without stretching the lettering.
  var plate = document.createElement('canvas'), ink = plate.getContext('2d');
  var guides = null;
  function engrave(t, frame) {
    if (!guides) {
      var pj = D.proj, project = d3.geoConicEqualArea().parallels(pj.parallels)
        .rotate(pj.rotate).scale(pj.scale).translate(pj.translate);
      guides = OldNames.map(function(n) {
        return { path:new Path2D(n.d), pts:n.guide.map(project), w:n.width, h:n.h,
          ribbon:n.ribbon ? new Path2D(n.ribbon) : null, offset:n.offset || 0, minK:n.minK || 0 };
      });
    }
    var d=S.dpr, w=S.w, h=S.h, used=[];
    if (plate.width!==canvas.width || plate.height!==canvas.height) {
      plate.width=canvas.width; plate.height=canvas.height;
    }
    ink.setTransform(1,0,0,1,0,0); ink.clearRect(0,0,plate.width,plate.height);
    ink.globalCompositeOperation='source-over';
    guides.forEach(function(n,i) {
      if (t.k < n.minK) return;
      var a=n.pts[0], b=n.pts[2], c=t.apply(n.pts[1]);
      var ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
      var x=c[0], y=c[1], r=n.w*.5;
      if (x < -r || y < -r || x>w+r || y>h+r) return;
      var rx=Math.abs(Math.cos(ang))*r+Math.abs(Math.sin(ang))*n.h*.43;
      var ry=Math.abs(Math.sin(ang))*r+Math.abs(Math.cos(ang))*n.h*.43;
      if (used.some(function(u){return Math.abs(u.x-x)<(rx+u.rx)*.83 && Math.abs(u.y-y)<(ry+u.ry)*.83;})) return;
      used.push({x:x,y:y,rx:rx,ry:ry});
      ink.setTransform(d,0,0,d,x*d,y*d); ink.rotate(ang); ink.translate(n.offset,0); ink.scale(.1,.1);
      ink.lineJoin='round'; ink.strokeStyle='rgba(4,8,13,.8)'; ink.lineWidth=23;
      ink.stroke(n.path);
      if (n.ribbon) ink.stroke(n.ribbon);
      ink.fillStyle=i%2 ? '#ddd8c8' : '#c7d2dd';
      ink.fill(n.path); ink.strokeStyle=ink.fillStyle; ink.lineWidth=i===3?1.5:6.2; ink.stroke(n.path);
      if (n.ribbon) {
        ink.lineWidth=7.5;
        ink.stroke(n.ribbon);
      }
    });
    // Let the primary title read through the secondary inscriptions.
    ink.setTransform(1,0,0,1,0,0);
    ink.globalCompositeOperation='destination-out';
    ink.globalAlpha=.66;
    var zoom=t.k/frame.k;
    ink.drawImage(word,d*(t.x-zoom*frame.x),d*(t.y-zoom*frame.y),word.width*zoom,word.height*zoom);
    ink.globalAlpha=1;
    ink.globalCompositeOperation='destination-in';
    var ratio=t.k/frame.k;
    ink.setTransform(ratio,0,0,ratio,d*(t.x-ratio*frame.x),d*(t.y-ratio*frame.y));
    // An explicit transparent margin clears the plate outside the old frame.
    ink.fillStyle=ink.createPattern(mask,'no-repeat');
    ink.fillRect((ratio*frame.x-t.x)*d/ratio-2,(ratio*frame.y-t.y)*d/ratio-2,plate.width/ratio+4,plate.height/ratio+4);
  }
  function names(gesture) {
    if (gesture) engrave(S.t,S.frameT);
    ctx.save(); ctx.setTransform(1,0,0,1,0,0);
    ctx.globalAlpha=(S.mode==='night' ? .265 : .485) * (S.t.k<.68 ? .77 : 1);
    ctx.drawImage(plate,0,0); ctx.restore();
  }
  // rebuilt after every full render: where the silence is, in device pixels
  function rebuildMask() {
    ensureAssets();
    var t = S.t, dpr = S.dpr;
    if (mask.width !== canvas.width || mask.height !== canvas.height) { mask.width = canvas.width; mask.height = canvas.height; fxc.width = canvas.width; fxc.height = canvas.height; }
    var m = mask.getContext('2d');
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, mask.width, mask.height);
    m.setTransform(dpr * t.k, 0, 0, dpr * t.k, dpr * t.x, dpr * t.y);
    m.fillStyle = '#fff'; m.fill(P(D.nation));
    m.globalCompositeOperation = 'destination-out';
    D.factions.forEach(function (f) { m.fill(P(f)); });
    m.fill(P(D.lakes));
    // Keep the cut inside the narrowest (1.1 px) painted border.
    m.lineWidth = .7 / t.k; m.strokeStyle = '#000'; D.factions.forEach(function (f) { m.stroke(P(f)); });
    m.globalCompositeOperation = 'source-over';
    state.agg = D.byId.agg && D.byId.agg.feature;
    rebuildWord(); buildWordVariants(); engrave(t,t);
    // Blackwater / Gilead front: a band straddling their shared border (near both boundaries, inside either)
    var bw = D.byId.bw && D.byId.bw.feature, gl = D.byId.gilead && D.byId.gilead.feature;
    state.front = false;
    if (bw && gl) {
      if (front.width !== canvas.width || front.height !== canvas.height) { front.width = canvas.width; front.height = canvas.height; fr2.width = canvas.width; fr2.height = canvas.height; }
      var a = front.getContext('2d'), b = fr2.getContext('2d'), bwid = Math.max(16, Math.min(44, t.k * 7)) / t.k;
      [a, b].forEach(function (c) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, front.width, front.height); c.setTransform(dpr * t.k, 0, 0, dpr * t.k, dpr * t.x, dpr * t.y); c.lineJoin = 'round'; c.lineWidth = bwid; c.strokeStyle = '#fff'; });
      a.stroke(P(bw)); b.stroke(P(gl));
      a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'destination-in'; a.drawImage(fr2, 0, 0);
      b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, fr2.width, fr2.height); b.setTransform(dpr * t.k, 0, 0, dpr * t.k, dpr * t.x, dpr * t.y);
      b.fillStyle = '#fff'; b.fill(P(bw)); b.fill(P(gl));
      a.drawImage(fr2, 0, 0);
      a.setTransform(1, 0, 0, 1, 0, 0); a.drawImage(fr2, 0, 0); a.globalCompositeOperation = 'source-over';
      state.front = true;
    }
  }
  function draw() {
    ensureAssets();
    var now = performance.now(), dpr = S.dpr, night = S.mode === 'night';
    if (!mask.width) return;
    var g = fxc.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.clearRect(0, 0, fxc.width, fxc.height);
    var pat = g.createPattern(tiles[(Math.random() * tiles.length) | 0], 'repeat'), sc = 1.25 * dpr;
    pat.setTransform(new DOMMatrix([sc, 0, 0, sc, Math.random() * T * sc, Math.random() * T * sc]));
    g.fillStyle = pat; g.fillRect(0, 0, fxc.width, fxc.height);
    g.imageSmoothingEnabled=false;
    signal(g,now,dpr);
    g.imageSmoothingEnabled=true;
    // slow rolling hum bar
    state.roll = (now / 9000) % 1;
    var by = state.roll * fxc.height * 1.4 - fxc.height * 0.2, bh = fxc.height * 0.18;
    var gr = g.createLinearGradient(0, by - bh, 0, by + bh);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.07)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, by - bh, fxc.width, bh * 2);
    if (word.width && WV.length) {
      var zz = S.t.k / S.base0; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.drawImage(WV[((now / 140) | 0) % WV.length], 0, 0);
    }
    syncSlip(g,now,dpr);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = night ? 0.32 : 0.95; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(fxc, 0, 0);
    ctx.restore();
    // guerrilla zone: fine, broken diagonal hatch creeping along the slope
    if (state.agg) {
      var t = S.t;
      ctx.save(); ctx.setTransform(dpr * t.k, 0, 0, dpr * t.k, dpr * t.x, dpr * t.y);
      ctx.clip(P(state.agg));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      var sp = stripes[((now / 230) | 0) % stripes.length], p2 = ctx.createPattern(sp, 'repeat'), off = (now / 1000 * 7) % 36;
      p2.setTransform(new DOMMatrix([dpr, 0, 0, dpr, (t.x * dpr + off * dpr), (t.y * dpr - off * dpr)]));
      ctx.globalAlpha = night ? 0.4 : 0.85; ctx.fillStyle = night ? 'rgba(0,0,0,0)' : p2;
      if (night) { ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'invert(1) brightness(.35)'; ctx.fillStyle = p2; }
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
    drawFront(now);
  }
function drawFront(now) {
    if (!state.front) return;
    var dpr = S.dpr, t = S.t, night = S.mode === 'night';
    if (frc3.width !== canvas.width || frc3.height !== canvas.height) { frc3.width = canvas.width; frc3.height = canvas.height; }
    var g = frc3.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, frc3.width, frc3.height);
    var sp = stripes[((now / 200) | 0) % stripes.length], p2 = g.createPattern(sp, 'repeat'), off = (now / 1000 * 9) % 36;
    p2.setTransform(new DOMMatrix([dpr, 0, 0, dpr, (t.x * dpr + off * dpr), (t.y * dpr - off * dpr)]));
    g.fillStyle = p2; g.fillRect(0, 0, frc3.width, frc3.height);
    if (night) { g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(255,190,90,.55)'; g.fillRect(0, 0, frc3.width, frc3.height); }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(front, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = night ? 0.8 : 1; ctx.drawImage(frc3, 0, 0); ctx.restore();
  }
  function tick() {
    if (S.mode === 'night' || document.hidden || S.gesture || S.pending || !S.baseSnap) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(S.baseSnap, 0, 0); draw(); names(); ctx.drawImage(S.labelSnap, 0, 0);
  }
  function start() { if (!state.timer) state.timer = setInterval(tick, 70); }
  return { names: names, rebuildMask: rebuildMask, draw: draw, start: start };
})();
