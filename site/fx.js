// fx.js — monochrome receiver inside the silence boundary, plus front hatching.
var FX = (function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mask = document.createElement('canvas'), word = document.createElement('canvas');
  var fxc = document.createElement('canvas'), output = fxc.getContext('2d');
  var stripes = [], tv = null, slip = null, roll = null, nextSlip = 0;
  var state = { agg: null, running: false, last: 0, sampled: 0 };

  // A packed RGB table clips signed voltages to the black and white points.
  // Preserve coverage from the geographic mask, including fractional edges.
  var little = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
  var alpha = little ? 0xff000000 : 0xff, grey = new Uint32Array(1152);
  for (var i=0;i<grey.length;i++) {
    grey[i]=Math.min(255,Math.max(0,i-512)) * (little ? 0x10101 : 0x1010100);
  }

  // Keep the original type, projection and letter spacing. Overscan gives a
  // displaced scan line real samples even when a letter straddles the viewport.
  function rebuildWord(pad) {
    var t = S.t, dpr = S.dpr, g = word.getContext('2d', {willReadFrequently:true});
    if (word.width !== canvas.width + 2*pad || word.height !== canvas.height) {
      word.width = canvas.width + 2*pad; word.height = canvas.height;
    }
    g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,word.width,word.height);
    var P0 = D.proj, pr = d3.geoConicEqualArea().parallels(P0.parallels).rotate(P0.rotate).scale(P0.scale).translate(P0.translate);
    var c = pr([-98.2, 39.3]), wMap = 1180, fs = 150;
    g.setTransform(dpr * t.k, 0, 0, dpr * t.k, pad + dpr * (t.x + c[0] * t.k), dpr * (t.y + c[1] * t.k));
    g.font = 'italic ' + fs + 'px "IM Fell English",Georgia,serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = (fs * 0.04) + 'px';
    var tw = g.measureText('Radio Silence').width, sx = wMap / tw;
    g.scale(sx, sx * 1.55); g.rotate(-0.06);
    g.fillStyle = '#fff'; g.fillText('Radio Silence', 0, 0);
  }

  // Only the map matte and the clean video level survive a frame. Alpha
  // comes exclusively from geography, including antialiased coastlines.
  function tune(m) {
    var w = mask.width, h = mask.height, pad = Math.ceil(122*S.dpr);
    rebuildWord(pad);
    if (!w || !h) { tv = null; return; }
    var image = m.getImageData(0,0,w,h), pixels = image.data;
    var stride = word.width, title = word.getContext('2d').getImageData(0,0,stride,h).data;
    var level = tv && tv.level.length === stride*h ? tv.level : new Int16Array(stride*h);
    var rows = [], titleRows = [], first = h, last = -1, xMin = w, xMax = 0;
    var echo = Math.round(S.dpr*3), shadow = echo + stride*Math.round(2*S.dpr);
    var contrast = Math.max(58, Math.min(126, 159 - 16*S.t.k/S.base0));
    for (var y=0; y<h; y++) {
      var base = y*w, left = 0, right = w;
      while (left < w && !pixels[4*(base+left)+3]) left++;
      if (left === w) continue;
      while (right > left && !pixels[4*(base+right-1)+3]) right--;
      var offset = y*stride, letters = 0;
      // The delayed dark edge and faint positive reflection are part of
      // the received luminance. Both follow the same timebase as the snow.
      for (var x=left; x<right+2*pad; x++) {
        var j=offset+x, a=title[4*j+3];
        var edge=x>=echo && j>=shadow ? title[4*(j-shadow)+3] : 0;
        var ghost=x>=echo*3 ? title[4*(j-echo*3)+3] : 0;
        level[j]=(contrast*a - 60*Math.max(0,edge-a) + 17*Math.max(0,ghost-a)) >> 8;
        if (a>128 && x>=pad && x<w+pad && pixels[4*(base+x-pad)+3]) letters++;
      }
      rows.push(y,left,right);
      xMin=Math.min(left,xMin); xMax=Math.max(right,xMax);
      if (letters>Math.max(5,w*.035)) titleRows.push(y);
      first=Math.min(first,y); last=y;
    }
    tv = { image:image, rgb:new Uint32Array(pixels.buffer), pad:pad,
      x:xMin, y:first, w:xMax-xMin, h:last-first+1, rows:rows, titleRows:titleRows, level:level,
      line:new Int16Array(stride), held:false };
    if (!nextSlip) nextSlip=performance.now()+1500;
    slip=null; roll=null;
  }

  // A band has a persistent pattern of head contacts. Vary the signal inside
  // those tracks every field, but keep their relative positions as they roll.
  function band(y, height, swing, travel, d) {
    var rand=Math.random, tracks=[], top=0;
    while (top<height) {
      var bottom=top+Math.round(d*(2+10*rand()));
      if (height-bottom<2*d) bottom=height-top<=12*d ? height : height-Math.ceil(2*d);
      tracks.push({top:top, bottom:bottom, x:rand(), span:.30+.50*rand(),
        rate:1/(8+12*rand()), step:rand()*.54-.27, lift:rand()*88-12,
        drop:rand()<.16, hot:false});
      top=bottom;
    }
    var i=(rand()*tracks.length)|0;
    tracks[i].hot=true;
    if (tracks.length>=6 && rand()<.52) tracks[(i+(tracks.length>>1))%tracks.length].hot=true;
    return {y:y, height:height, swing:swing, travel:travel, tracks:tracks, phase:rand()*6.28};
  }

  function tracking(now,d) {
    if (reduce.matches) { slip=null; roll=null; return; }
    var rand=Math.random, rows=tv.rows, title=tv.titleRows;
    // A weaker rolling disturbance continues between short losses of lock.
    if (!roll || now>=roll.end) {
      var sign=rand()<.5 ? -1 : 1, h=Math.round(d*(22+rand()*28));
      roll=band(tv.y+(sign>0 ? -h : tv.h),h,d*(5+rand()*9),sign*(tv.h+h),d);
      roll.start=now; roll.end=now+2800+rand()*2100;
    }
    roll.top=roll.y+roll.travel*(now-roll.start)/(roll.end-roll.start);
    roll.index=0;
    if (now>=nextSlip) {
      slip={start:now, life:100+rand()*200, bands:[]};
      nextSlip=now+1500+rand()*1500;
      var count=1+(rand()*3|0);
      for (var i=0;i<count;i++) {
        // Aim one hit at the type, spread the others across actual signal rows.
        var height=Math.round(d*(20+60*rand()));
        var y, space, best=-Infinity;
        for (var attempt=0;attempt<6;attempt++) {
          var candidate=!i && title.length ? title[rand()*title.length|0] :
            rows[3*Math.floor(rand()*(rows.length/3))];
          space=Infinity;
          for (var a=0;a<i;a++) {
            var other=slip.bands[a];
            space=Math.min(space,Math.abs(candidate-other.y-other.height*.5)-(height+other.height)*.5);
          }
          if (space>best) { best=space; y=candidate; }
          if (space>=6*d) break;
        }
        var shift=d*(40+rand()*80)*(rand()<.5?-1:1);
        slip.bands.push(band(y-height*.5,height,shift,(rand()-.5)*height,d));
      }
    }
    if (!slip) return;
    var p=(now-slip.start)/slip.life;
    if (p>=1) { slip=null; return; }
    // Fast attack, hold briefly at peak deflection, then pull back into lock.
    slip.power=p<.2 ? .5+p*2.5 : p<.48 ? 1 : Math.cos((p-.48)*3.02);
    for (var j=0;j<slip.bands.length;j++) {
      var b=slip.bands[j];
      b.top=b.y+(p-.35)*b.travel; b.index=0;
    }
  }

  // Read a short slice of this very scan line before overwriting it. Stretch
  // it through a slow sample clock with a fast attack and a capacitive decay.
  // Only write the damaged interval. Never translate the map's alpha channel.
  function smear(pixels, start, length, rate, lift, energy, d) {
    var sample=tv.line, shift=little?0:8;
    for (var n=0;n<=Math.floor(length*rate);n++) sample[n]=(pixels[start+n]>>>shift)&255;
    var tail=sample[0], decay=.21/d, attack=1/(4*d), fade=1/length;
    for (var i=0;i<length;i++) {
      var dst=start+i, raw=pixels[dst], v=(raw>>>shift)&255;
      var held=sample[i*rate|0];
      tail+=(held-tail)*(held>tail ? .72 : decay);
      var t=i*fade, wet=energy*Math.min(1,(i+1)*attack,(1-t)*6);
      var signal=tail+lift*(1-t)*(.98+.55*t);
      var luma=v+wet*(signal-v);
      pixels[dst]=(raw&alpha)|grey[512+Math.floor(luma)];
    }
  }

  // Keep the common scan path in a tight integer loop. Step the
  // oscillator through the left margin before sampling the visible row.
  function scan(seed, skip, level, offset, pixels, dst, count, bias) {
    for (var n=0;n<skip;n++) {
      seed^=seed<<13; seed^=seed>>>17; seed^=seed<<5;
    }
    var prev=(seed>>>24)+((seed>>>8)&255)+level[offset-1];
    for (var i=0;i<count;i++) {
      seed^=seed<<13; seed^=seed>>>17; seed^=seed<<5;
      var v=(seed>>>24)+((seed>>>8)&255)+level[offset+i];
      // Limited video bandwidth smears some charge into the next dot.
      var intensity=bias+((11*v+5*prev)>>4);
      prev=v;
      pixels[dst]=(pixels[dst]&alpha)|grey[512+intensity];
      dst++;
    }
  }

  function sweep(now,night) {
    var d=S.dpr, w=fxc.width, rows=tv.rows, pixels=tv.rgb;
    var level=tv.level, pad=tv.pad;
    if (reduce.matches && tv.held) return;
    var still=reduce.matches;
    tracking(now,d);
    var seed=still ? 0x45ac713 : (Math.random()*4294967296)|1;
    var field=still ? 0 : Math.floor(now*.03), phase=field&1;
    var hum=still ? 0 : now*.0011, wander=0, gain=0;
    for (var r=0;r<rows.length;r+=3) {
      var y=rows[r], left=rows[r+1], right=rows[r+2], offset=y*tv.line.length;
      var drift=Math.sin(y*.021/d-hum);
      var bias=(night?-239:-191) + (((y+phase)&1)?-13:13) + (drift*10|0);
      var dx=0, track=null, energy=0, lift=0, start=0, length=0;
      if (!still) {
        wander=wander*.79+(Math.random()-.5)*.65;
        dx=d*(wander+drift*.48);
        gain=.72*gain+(Math.random()-.5)*16;
        bias+=(gain|0);
        var b=roll;
        if (slip) {
          for (var k=0;k<slip.bands.length;k++) {
            var hit=slip.bands[k];
            if (y>=hit.top && y<hit.top+hit.height) { b=hit; break; }
          }
        }
        var pos=y-b.top;
        if (pos>=0 && pos<b.height) {
          while (pos>=b.tracks[b.index].bottom) b.index++;
          track=b.tracks[b.index];
          var u=pos/b.height, f=(pos-track.top)/(track.bottom-track.top);
          var burst=b!==roll, power=burst ? slip.power : .72;
          var wave=Math.sin(u*Math.PI);
          var skew=.78+.22*Math.sin(b.phase+u*8+now*.022)+track.step+(f-.5)*.23;
          dx+=b.swing*power*wave*skew+d*(Math.random()-.5)*3;
          var span=right-left;
          length=Math.min(span*.91, w*track.span*(burst?1:.65))|0;
          var x=track.x+.06*(f-.5)+.037*Math.sin(now*.023+b.phase)+.022*(Math.random()-.5);
          start=Math.round((span-length)*Math.max(0,Math.min(1,x)));
          var hot=track.hot && pos-track.top<d*(burst?1.85:1.2);
          var drop=!hot && track.drop && f<.58;
          lift=hot ? 320 : drop ? -360 : track.lift;
          energy=power*(burst ? .92 : .62)*(.48+.52*wave);
          if (hot || drop) energy=Math.max(energy,burst ? power : .73);
          if (!burst && !hot && Math.random()>.54) track=null;
        }
      }
      var src=pad+left-Math.round(Math.max(1-pad,Math.min(pad-1,dx)));
      var count=right-left, dst=y*w+left;
      seed=(Math.imul(seed,1664525)+1013904223)|0;
      scan(seed|1,src-left,level,offset+src,pixels,dst,count,bias);
      if (track && length>1) smear(pixels,dst+start,length,track.rate,lift,energy,d);
    }
    output.putImageData(tv.image,0,0,tv.x,tv.y,tv.w,tv.h);
    tv.held=still;
    state.sampled=now;
  }

  // Keep snow out of the gesture snapshot. Reproject its live raster using
  // the exact same transform as the cached geography until the next tune.
  function snow(gesture) {
    if (!tv || !tv.rows.length) return;
    var now=performance.now();
    if (!gesture || now-state.sampled>=32) sweep(now,S.mode==='night');
    ctx.save();
    if (gesture) {
      var r=S.t.k/S.frameT.k, d=S.dpr;
      ctx.setTransform(r,0,0,r,d*(S.t.x-r*S.frameT.x),d*(S.t.y-r*S.frameT.y));
      ctx.imageSmoothingEnabled=false;
    } else ctx.setTransform(1,0,0,1,0,0);
    ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
    ctx.drawImage(fxc,tv.x,tv.y,tv.w,tv.h,tv.x,tv.y,tv.w,tv.h);
    ctx.restore();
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
  var front = document.createElement('canvas'), fr2 = document.createElement('canvas'), frc3 = document.createElement('canvas');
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
    ink.drawImage(word,d*(t.x-zoom*frame.x)-(word.width-canvas.width)*.5*zoom,d*(t.y-zoom*frame.y),word.width*zoom,word.height*zoom);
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
  // Don't repaint two viewport-sized hatch layers at the snow frame rate.
  function visibleBox(f,padding) {
    if (!f) return null;
    var b=f.meta.bounds, d=S.dpr, t=S.t;
    var x=Math.max(0,Math.floor((t.applyX(b[0][0])-padding)*d));
    var y=Math.max(0,Math.floor((t.applyY(b[0][1])-padding)*d));
    var w=Math.min(canvas.width,Math.ceil((t.applyX(b[1][0])+padding)*d))-x;
    var h=Math.min(canvas.height,Math.ceil((t.applyY(b[1][1])+padding)*d))-y;
    return w>0 && h>0 ? {x:x,y:y,w:w,h:h} : null;
  }
  // rebuilt after every full render: where the silence is, in device pixels
  function rebuildMask() {
    if (!stripes.length) for (var i=0;i<4;i++) stripes.push(mkStripe(i));
    var t = S.t, dpr = S.dpr;
    if (mask.width !== canvas.width || mask.height !== canvas.height) { mask.width = canvas.width; mask.height = canvas.height; fxc.width = canvas.width; fxc.height = canvas.height; }
    var m = mask.getContext('2d',{willReadFrequently:true});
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
    state.hatch=visibleBox(state.agg,2);
    tune(m); engrave(t,t);
    // Blackwater / Gilead front: a band straddling their shared border (near both boundaries, inside either)
    var bw = D.byId.bw && D.byId.bw.feature, gl = D.byId.gilead && D.byId.gilead.feature;
    state.front = visibleBox(bw,24);
    if (state.front && gl) {
      if (front.width !== canvas.width || front.height !== canvas.height) { front.width = canvas.width; front.height = canvas.height; fr2.width = canvas.width; fr2.height = canvas.height; }
      var a = front.getContext('2d'), b = fr2.getContext('2d'), bwid = Math.max(16, Math.min(44, t.k * 7)) / t.k;
      [a, b].forEach(function (c) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, front.width, front.height); c.setTransform(dpr * t.k, 0, 0, dpr * t.k, dpr * t.x, dpr * t.y); c.lineJoin = 'round'; c.lineWidth = bwid; c.strokeStyle = '#fff'; });
      a.stroke(P(bw)); b.stroke(P(gl));
      a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'destination-in'; a.drawImage(fr2, 0, 0);
      b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, fr2.width, fr2.height); b.setTransform(dpr * t.k, 0, 0, dpr * t.k, dpr * t.x, dpr * t.y);
      b.fillStyle = '#fff'; b.fill(P(bw)); b.fill(P(gl));
      a.drawImage(fr2, 0, 0);
      a.setTransform(1, 0, 0, 1, 0, 0); a.drawImage(fr2, 0, 0); a.globalCompositeOperation = 'source-over';
    } else state.front=null;
  }

  function draw() {
    var now=performance.now(), dpr=S.dpr, night=S.mode==='night';
    // guerrilla zone: fine, broken diagonal hatch creeping along the slope
    if (state.hatch) {
      var t = S.t, box = state.hatch;
      ctx.save(); ctx.setTransform(dpr * t.k, 0, 0, dpr * t.k, dpr * t.x, dpr * t.y);
      ctx.clip(P(state.agg));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      var sp = stripes[((now / 230) | 0) % stripes.length], p2 = ctx.createPattern(sp, 'repeat'), off = (now / 1000 * 7) % 36;
      p2.setTransform(new DOMMatrix([dpr, 0, 0, dpr, (t.x * dpr + off * dpr), (t.y * dpr - off * dpr)]));
      ctx.globalAlpha = night ? 0.4 : 0.85; ctx.fillStyle = night ? 'rgba(0,0,0,0)' : p2;
      if (night) { ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'invert(1) brightness(.35)'; ctx.fillStyle = p2; }
      ctx.fillRect(box.x,box.y,box.w,box.h);
      ctx.restore();
    }
    drawFront(now);
  }
  function drawFront(now) {
    var box = state.front;
    if (!box) return;
    var dpr = S.dpr, t = S.t, night = S.mode === 'night';
    if (frc3.width !== canvas.width || frc3.height !== canvas.height) { frc3.width = canvas.width; frc3.height = canvas.height; }
    var g = frc3.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.save(); g.beginPath(); g.rect(box.x,box.y,box.w,box.h); g.clip(); g.clearRect(box.x,box.y,box.w,box.h);
    var sp = stripes[((now / 200) | 0) % stripes.length], p2 = g.createPattern(sp, 'repeat'), off = (now / 1000 * 9) % 36;
    p2.setTransform(new DOMMatrix([dpr, 0, 0, dpr, (t.x * dpr + off * dpr), (t.y * dpr - off * dpr)]));
    g.fillStyle = p2; g.fillRect(box.x,box.y,box.w,box.h);
    if (night) { g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(255,190,90,.55)'; g.fillRect(box.x,box.y,box.w,box.h); }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(front,box.x,box.y,box.w,box.h,box.x,box.y,box.w,box.h); g.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = night ? 0.8 : 1; ctx.drawImage(frc3,box.x,box.y,box.w,box.h,box.x,box.y,box.w,box.h); ctx.restore();
  }

  // One display clock serves day, relief and night. Lights keep their own
  // slower modulation without compositing a second copy of the frame.
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden || (!S.gesture && S.pending) || !S.baseSnap) return;
    var step=reduce.matches ? 83 : 1000/30;
    var elapsed=now-state.last;
    if (elapsed<step-.5) return;
    state.last=elapsed>2*step ? now : state.last+step;
    if (S.gesture) {
      if (S.frame && !reduce.matches && now-state.sampled>=32) quickDraw();
      return;
    }
    ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
    ctx.drawImage(S.baseSnap,0,0);
    if (S.mode==='night' && window.Lights) Lights.drawAnim();
    draw(); snow(); names(); ctx.drawImage(S.labelSnap,0,0);
  }
  function start() {
    if (state.running) return;
    state.running=true;
    requestAnimationFrame(tick);
  }
  return { names: names, snow: snow, rebuildMask: rebuildMask, draw: draw, start: start };
})();
