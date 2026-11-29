// traffic2009.js — Genuine late-2009 Google Maps "Traffic" overlay layer
// Exact colors sampled from Aug 2009 & Apr 2008 Google Maps screenshots:
//   Fast: #31ad00 | Moderate: #ffce00 | Slow: #9c0000 | Stop&Go: #010101+#9c0000 | No data: #bdbdbd
// Includes Live traffic (Nov 5, 2009 ~4:30 PM PST) + historical "Traffic at day and time" predictor
// where offline Gilead / Radio Silence DOT feeds light back up with pre-collapse 2008 rush-hour patterns.
(function () {
  var DATA = window.GM09_DATA || { sprites: {} };
  var ICONS = { cons: new Image(), closed: new Image(), inc: new Image() };
  if (DATA.sprites.trf_cons) { ICONS.cons.onload = function () { if (S.opt.traffic) render(); }; ICONS.cons.src = DATA.sprites.trf_cons; }
  if (DATA.sprites.trf_closed) { ICONS.closed.onload = function () { if (S.opt.traffic) render(); }; ICONS.closed.src = DATA.sprites.trf_closed; }
  if (DATA.sprites.trf_inc) { ICONS.inc.onload = function () { if (S.opt.traffic) render(); }; ICONS.inc.src = DATA.sprites.trf_inc; }

  // Late-2009 Traffic state
  // day: 0=Sun..6=Sat (Nov 5, 2009 = Thursday = 4); mins: 360 (6:00am) .. 1320 (10:00pm), default 990 (4:30pm)
  var ST = {
    mode: 'live',     // 'live' | 'pred'
    expanded: false,
    day: 4,           // Thursday
    mins: 990         // 4:30pm
  };
  var MIN_M = 360, MAX_M = 1320, STEP_M = 15; // 6:00am .. 10:00pm (matches 8a 12p 5p scale)
  var DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var DAYS_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  var HIT_LIST = [];

  function proj(lon, lat) { return D.projFwd ? D.projFwd([lon, lat]) : [0, 0]; }

  function fmtTimeEn(m) {
    var h = Math.floor(m / 60), mm = m % 60;
    var ap = h >= 12 ? 'pm' : 'am';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + (mm < 10 ? '0' + mm : mm) + ap;
  }
  function fmtTimeZh(m) {
    var h = Math.floor(m / 60), mm = m % 60;
    var ap = h < 12 ? '上午' : (h < 18 ? '下午' : '晚上');
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return ap + h12 + ':' + (mm < 10 ? '0' + mm : mm);
  }

  // =========================================================================
  // PART 1: NORTH AMERICAN TRAFFIC CORRIDORS & METRO FREEWAY NETWORKS
  // Each segment:
  //   z:    min zoom level (0 = continental interstate, 1.5 = regional, 2.2 = metro ring/freeway)
  //   live: -1 (No data gray), 0 (green), 1 (yellow), 2 (red), 3 (stop&go black-red), 4 (road closed)
  //   peak: typical pre-collapse weekday peak severity (0..3) used by "Traffic at day and time"
  //   tz:   UTC offset for local rush-hour calculation in prediction mode (-8 PST .. -5 EST)
  //   bi:   optional [fwdDelta, revDelta] for dual-carriageway inbound/outbound variation
  //   pts:  [[lon, lat], ...]
  // =========================================================================
  var RAW_ROADS = [
    // ----- WEST COAST / USG CORE / JEFFERSON / CASCADIA -----
    // I-5 Pacific Spine (split cleanly at metros, El Toro closure, Red Bluff/Yreka & Blaine queues)
    { z: 0, live: 1, peak: 2, tz: -8, pts: [[-117.04, 32.51], [-117.16, 32.72], [-117.24, 32.92], [-117.38, 33.19], [-117.61, 33.46]] },
    { z: 0, live: 4, peak: 2, tz: -8, pts: [[-117.61, 33.46], [-117.71, 33.62], [-117.77, 33.68]] }, // El Toro closure
    { z: 0, live: 2, peak: 3, tz: -8, bi: [0, -1], pts: [[-117.77, 33.68], [-117.92, 33.81], [-118.14, 33.99], [-118.24, 34.05], [-118.44, 34.25], [-118.61, 34.49]] },
    { z: 0, live: 0, peak: 1, tz: -8, pts: [[-118.61, 34.49], [-118.88, 34.88], [-119.02, 35.37], [-119.86, 35.98], [-120.62, 36.68], [-121.08, 37.29], [-121.29, 37.96]] },
    { z: 0, live: 1, peak: 2, tz: -8, pts: [[-121.29, 37.96], [-121.38, 38.24], [-121.49, 38.58], [-121.62, 38.68]] },
    { z: 0, live: 0, peak: 0, tz: -8, pts: [[-121.62, 38.68], [-122.19, 39.15], [-122.22, 39.75], [-122.24, 40.08]] },
    { z: 0, live: 3, peak: 0, tz: -8, pts: [[-122.24, 40.08], [-122.23, 40.18], [-122.28, 40.32]] }, // Red Bluff stop-and-go bottleneck
    { z: 0, live: 1, peak: 0, tz: -8, pts: [[-122.28, 40.32], [-122.39, 40.59], [-122.36, 41.05], [-122.31, 41.31], [-122.63, 41.73]] },
    { z: 0, live: 1, peak: 1, tz: -8, pts: [[-122.63, 41.73], [-122.63, 42.02], [-122.87, 42.33], [-123.33, 42.44], [-123.34, 43.22], [-123.09, 44.05], [-123.09, 44.63], [-123.03, 44.94]] },
    { z: 0, live: 2, peak: 2, tz: -8, bi: [0, -1], pts: [[-123.03, 44.94], [-122.75, 45.38], [-122.68, 45.52], [-122.66, 45.65]] }, // Portland rush hour
    { z: 0, live: 0, peak: 1, tz: -8, pts: [[-122.66, 45.65], [-122.91, 46.14], [-122.90, 47.04], [-122.52, 47.20]] },
    { z: 0, live: 2, peak: 3, tz: -8, bi: [0, -1], pts: [[-122.52, 47.20], [-122.44, 47.25], [-122.29, 47.45], [-122.33, 47.61], [-122.26, 47.82], [-122.20, 48.00]] }, // Tacoma-Seattle-Everett
    { z: 0, live: 0, peak: 1, tz: -8, pts: [[-122.20, 48.00], [-122.34, 48.42], [-122.48, 48.75], [-122.68, 48.94]] },
    { z: 0, live: 3, peak: 1, tz: -8, pts: [[-122.68, 48.94], [-122.75, 49.00], [-122.78, 49.05]] }, // Blaine / Peace Arch queue
    { z: 0, live: 1, peak: 2, tz: -8, pts: [[-122.78, 49.05], [-123.05, 49.18], [-123.12, 49.28]] }, // BC-99 Vancouver

    // US-101 & CA-99 California
    { z: 0, live: 1, peak: 2, tz: -8, pts: [[-118.24, 34.05], [-118.60, 34.17], [-119.29, 34.28], [-119.70, 34.42], [-120.43, 34.95], [-120.66, 35.28]] },
    { z: 0, live: 0, peak: 1, tz: -8, pts: [[-120.66, 35.28], [-120.69, 35.63], [-121.12, 36.21], [-121.65, 36.68], [-121.75, 37.13]] },
    { z: 0, live: 2, peak: 3, tz: -8, bi: [0, -1], pts: [[-121.75, 37.13], [-121.89, 37.34], [-122.14, 37.44], [-122.32, 37.56], [-122.42, 37.77]] },
    { z: 1.4, live: 1, peak: 2, tz: -8, pts: [[-122.42, 37.77], [-122.48, 37.83], [-122.53, 37.97], [-122.71, 38.44]] },
    { z: 1.4, live: 0, peak: 0, tz: -8, pts: [[-122.71, 38.44], [-123.21, 39.15], [-123.72, 40.09], [-124.16, 40.80]] },
    { z: 1.3, live: 1, peak: 1, tz: -8, pts: [[-119.02, 35.37], [-119.34, 36.07], [-119.79, 36.74], [-120.48, 37.30], [-120.99, 37.64], [-121.29, 37.96], [-121.37, 38.41], [-121.49, 38.58]] },

    // I-80 Transcontinental (SF -> Concord CLOSED -> Sac -> Reno -> SLC -> [DEAD GRAY across WY/NE/IA/IL/IN/OH/PA/NJ/NYC!])
    { z: 0, live: 3, peak: 3, tz: -8, pts: [[-122.42, 37.77], [-122.36, 37.81], [-122.29, 37.83], [-122.31, 37.93]] }, // Bay Bridge + Eastshore
    { z: 0, live: 4, peak: 2, tz: -8, pts: [[-122.31, 37.93], [-122.28, 38.01], [-122.22, 38.10]] }, // Concord-Mare Island closure
    { z: 0, live: 1, peak: 2, tz: -8, pts: [[-122.22, 38.10], [-122.04, 38.25], [-121.98, 38.35], [-121.74, 38.54]] },
    { z: 0, live: 2, peak: 2, tz: -8, bi: [1, -1], pts: [[-121.74, 38.54], [-121.49, 38.58], [-121.42, 38.60], [-121.29, 38.74]] }, // Sacramento I-80/Arden heavy
    { z: 0, live: 0, peak: 1, tz: -8, pts: [[-121.29, 38.74], [-121.07, 38.90], [-120.33, 39.32], [-119.81, 39.53]] },
    { z: 0, live: 0, peak: 0, tz: -8, pts: [[-119.81, 39.53], [-117.74, 40.97], [-115.76, 40.83], [-114.04, 40.74], [-112.15, 40.75]] },
    { z: 0, live: 1, peak: 2, tz: -7, pts: [[-112.15, 40.75], [-111.89, 40.76], [-111.50, 40.75], [-111.02, 41.26]] }, // SLC to WY line
    // I-80 East of Evanston WY -> Radio Silence & Gilead (DEAD GRAY in Live, ALIVE in Historical!)
    { z: 0, live: -1, peak: 0, tz: -7, pts: [[-111.02, 41.26], [-109.20, 41.58], [-107.23, 41.79], [-104.82, 41.14], [-100.76, 41.13], [-96.68, 40.81]] },
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-96.68, 40.81], [-95.94, 41.26], [-93.62, 41.60], [-90.58, 41.52], [-88.25, 41.53]] }, // Omaha-Des Moines-Quad Cities (rural green!)
    { z: 0, live: -1, peak: 3, tz: -6, pts: [[-88.25, 41.53], [-87.55, 41.58], [-87.10, 41.60]] }, // South Chicago / Gary rush hour!
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-87.10, 41.60], [-85.97, 41.68], [-83.54, 41.65], [-82.10, 41.36]] }, // Indiana / Ohio Turnpike (rural green)
    { z: 0, live: -1, peak: 2, tz: -5, pts: [[-82.10, 41.36], [-81.69, 41.32], [-81.20, 41.26]] }, // Cleveland metro
    { z: 0, live: -1, peak: 0, tz: -5, pts: [[-81.20, 41.26], [-80.50, 41.12], [-78.80, 41.12], [-76.88, 41.05], [-75.19, 40.98], [-74.75, 40.91]] }, // Rural PA I-80 (green!)
    { z: 0, live: -1, peak: 3, tz: -5, pts: [[-74.75, 40.91], [-74.38, 40.88], [-74.00, 40.85]] }, // North NJ / GWB NYC rush hour!

    // I-84 & I-90 Northwest -> Northern Plains (turns dead gray east of Billings!)
    { z: 0, live: 0, peak: 0, tz: -8, pts: [[-122.68, 45.52], [-121.18, 45.60], [-118.79, 45.67], [-117.83, 44.78], [-116.20, 43.62], [-114.46, 42.56], [-112.83, 42.06], [-111.97, 41.22]] },
    { z: 0, live: 1, peak: 1, tz: -8, pts: [[-122.33, 47.61], [-121.41, 47.42], [-120.55, 47.00], [-119.28, 47.13], [-117.43, 47.66]] },
    { z: 0, live: 0, peak: 0, tz: -7, pts: [[-117.43, 47.66], [-116.78, 47.68], [-114.00, 46.87], [-111.04, 45.68], [-108.50, 45.78], [-106.96, 44.80]] },
    { z: 0, live: -1, peak: 0, tz: -7, pts: [[-106.96, 44.80], [-105.50, 44.29], [-103.23, 44.08], [-96.73, 43.55], [-92.46, 43.88], [-89.40, 43.07]] }, // Dead gray WY/SD/MN/WI
    { z: 0, live: -1, peak: 1, tz: -6, pts: [[-89.40, 43.07], [-88.28, 42.10], [-87.92, 41.98]] }, // Madison -> NW suburbs
    { z: 0, live: -1, peak: 0, tz: -5, pts: [[-81.69, 41.50], [-80.08, 42.12], [-79.15, 42.75]] }, // Cleveland -> Erie (rural green)
    { z: 0, live: -1, peak: 2, tz: -5, pts: [[-79.15, 42.75], [-78.88, 42.89], [-78.55, 42.96]] }, // Buffalo metro
    { z: 0, live: -1, peak: 0, tz: -5, pts: [[-78.55, 42.96], [-76.15, 43.05], [-73.76, 42.65], [-72.10, 42.20]] }, // Upstate NY Thruway (rural green!)
    { z: 0, live: -1, peak: 2, tz: -5, pts: [[-72.10, 42.20], [-71.80, 42.26], [-71.36, 42.31], [-71.06, 42.36]] }, // Worcester -> Boston Mass Pike

    // I-15 & I-8 Southwest / Mountain
    { z: 0, live: 1, peak: 1, tz: -8, pts: [[-117.16, 32.72], [-117.14, 33.49], [-117.29, 34.11], [-117.02, 34.90], [-116.07, 35.27], [-115.14, 36.17]] },
    { z: 0, live: 0, peak: 0, tz: -7, pts: [[-115.14, 36.17], [-113.58, 37.10], [-113.06, 37.68], [-112.63, 38.28], [-111.66, 40.23], [-111.89, 40.76]] },
    { z: 0, live: 0, peak: 0, tz: -7, pts: [[-111.89, 40.76], [-112.45, 42.87], [-112.03, 43.49], [-112.53, 46.00], [-111.30, 47.50], [-111.96, 48.99], [-112.83, 49.69], [-114.07, 51.05]] },
    { z: 1.2, live: 0, peak: 0, tz: -7, pts: [[-117.16, 32.72], [-115.56, 32.79], [-114.62, 32.69], [-112.76, 32.95], [-112.07, 33.45]] },

    // I-10 Southern Transcontinental (LA -> PHX -> ELP -> SAT -> HOU -> [CLOSED at Sabine] -> [DEAD GRAY LA/MS] -> TLH -> JAX!)
    { z: 0, live: 2, peak: 3, tz: -8, bi: [0, -1], pts: [[-118.49, 34.02], [-118.24, 34.05], [-117.65, 34.07], [-117.29, 34.06]] },
    { z: 0, live: 0, peak: 0, tz: -7, pts: [[-117.29, 34.06], [-116.55, 33.83], [-114.60, 33.61], [-113.34, 33.65], [-112.35, 33.46]] },
    { z: 0, live: 2, peak: 2, tz: -7, pts: [[-112.35, 33.46], [-112.07, 33.45], [-111.90, 33.32]] }, // Phoenix
    { z: 0, live: 0, peak: 0, tz: -7, pts: [[-111.90, 33.32], [-111.75, 32.88], [-110.93, 32.22], [-109.83, 32.25], [-107.76, 32.27], [-106.76, 32.32], [-106.49, 31.76]] },
    { z: 0, live: 0, peak: 0, tz: -6, pts: [[-106.49, 31.76], [-104.83, 31.04], [-102.88, 30.89], [-100.64, 30.57], [-98.65, 29.52]] },
    { z: 0, live: 1, peak: 1, tz: -6, pts: [[-98.65, 29.52], [-98.49, 29.42], [-97.45, 29.67], [-96.54, 29.71], [-95.65, 29.78]] },
    { z: 0, live: 2, peak: 3, tz: -6, bi: [0, -1], pts: [[-95.65, 29.78], [-95.37, 29.76], [-95.02, 29.79], [-94.13, 30.08]] }, // Houston-Beaumont
    { z: 0, live: 4, peak: 0, tz: -6, pts: [[-94.13, 30.08], [-93.73, 30.11]] }, // Sabine River closure
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-93.73, 30.11], [-93.22, 30.23], [-92.02, 30.22], [-91.19, 30.45], [-90.35, 30.00]] }, // Rural LA
    { z: 0, live: -1, peak: 2, tz: -6, pts: [[-90.35, 30.00], [-90.07, 29.95], [-89.80, 30.05]] }, // New Orleans metro
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-89.80, 30.05], [-88.04, 30.69], [-87.22, 30.47]] }, // Gulf Coast MS/AL
    { z: 0, live: 0, peak: 0, tz: -5, pts: [[-87.22, 30.47], [-85.66, 30.72], [-84.28, 30.44], [-82.64, 30.19], [-81.66, 30.33]] }, // FL panhandle -> Jax live!

    // I-40 (Barstow -> Kingman CLOSED -> ABQ -> [DEAD GRAY NM/TX panhandle] -> OKC -> [DEAD GRAY AR/Memphis/Millington!] -> Nashville -> Knoxville -> Raleigh)
    { z: 0, live: 0, peak: 0, tz: -8, pts: [[-117.02, 34.90], [-115.60, 34.72], [-114.61, 34.84]] },
    { z: 0, live: 4, peak: 0, tz: -7, pts: [[-114.61, 34.84], [-114.05, 35.19], [-113.55, 35.22]] }, // Kingman strike closure
    { z: 0, live: 0, peak: 0, tz: -7, pts: [[-113.55, 35.22], [-111.65, 35.20], [-110.16, 34.91], [-108.74, 35.53], [-106.65, 35.08]] },
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-106.65, 35.08], [-104.68, 34.94], [-101.83, 35.22], [-99.40, 35.41], [-97.80, 35.46]] }, // Dead gray east NM & TX panhandle
    { z: 0, live: 1, peak: 2, tz: -6, pts: [[-97.80, 35.46], [-97.52, 35.47], [-96.92, 35.33]] }, // OKC live
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-96.92, 35.33], [-94.42, 35.39], [-92.29, 34.75], [-90.30, 35.14]] }, // Rural AR
    { z: 0, live: -1, peak: 2, tz: -6, pts: [[-90.30, 35.14], [-90.05, 35.15], [-89.70, 35.20]] }, // Memphis metro!
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-89.70, 35.20], [-88.81, 35.61], [-87.40, 36.02]] }, // West TN rural
    { z: 0, live: 1, peak: 1, tz: -6, pts: [[-87.40, 36.02], [-86.78, 36.16], [-85.50, 36.15], [-83.92, 35.96]] }, // Nashville-Knoxville
    { z: 0, live: 0, peak: 0, tz: -5, pts: [[-83.92, 35.96], [-82.55, 35.60], [-81.34, 35.73], [-80.24, 36.10], [-78.64, 35.78]] }, // Knoxville-Asheville-Raleigh

    // I-25 (El Paso/Las Cruces/ABQ live -> DEAD GRAY north into Colorado Springs/Denver/Cheyenne!)
    { z: 0, live: 0, peak: 0, tz: -7, pts: [[-106.76, 32.32], [-107.25, 33.13], [-106.89, 34.06], [-106.65, 35.08], [-105.94, 35.69]] },
    { z: 0, live: -1, peak: 0, tz: -7, pts: [[-105.94, 35.69], [-104.51, 37.17], [-104.61, 38.25], [-104.82, 38.83], [-104.92, 39.48]] },
    { z: 0, live: -1, peak: 3, tz: -7, pts: [[-104.92, 39.48], [-104.99, 39.74], [-105.00, 40.02]] }, // Denver I-25 metro
    { z: 0, live: -1, peak: 0, tz: -7, pts: [[-105.00, 40.02], [-105.00, 40.58], [-104.82, 41.14]] },

    // Texas & Sequoyah (I-35, I-45, I-20, I-44) — Live in TX/OK, DEAD GRAY north into KS/MO/IA/MN!
    { z: 0, live: 1, peak: 1, tz: -6, pts: [[-99.51, 27.53], [-99.10, 28.67], [-98.49, 29.42], [-97.94, 29.88], [-97.74, 30.27]] },
    { z: 0, live: 2, peak: 2, tz: -6, pts: [[-97.74, 30.27], [-97.34, 31.10], [-97.15, 31.55], [-96.80, 32.78]] }, // Austin-Waco-Dallas
    { z: 0, live: 1, peak: 1, tz: -6, pts: [[-96.80, 32.78], [-97.13, 33.21], [-97.14, 34.17], [-97.52, 35.47]] }, // Dallas-OKC
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-97.52, 35.47], [-97.34, 37.69], [-96.18, 38.40], [-94.80, 38.92]] }, // KS rural
    { z: 0, live: -1, peak: 2, tz: -6, pts: [[-94.80, 38.92], [-94.58, 39.10], [-94.45, 39.32]] }, // Kansas City metro
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-94.45, 39.32], [-93.62, 41.60], [-93.30, 44.65]] }, // IA/MN rural
    { z: 0, live: -1, peak: 2, tz: -6, pts: [[-93.30, 44.65], [-93.27, 44.98], [-93.20, 45.15]] }, // Minneapolis metro
    { z: 0, live: 1, peak: 1, tz: -6, pts: [[-95.37, 29.76], [-95.55, 30.72], [-96.47, 32.09], [-96.80, 32.78]] }, // I-45 Houston-Dallas
    { z: 0, live: 0, peak: 0, tz: -6, pts: [[-106.49, 31.76], [-103.50, 31.42], [-102.08, 31.99], [-99.73, 32.45], [-97.33, 32.75], [-96.80, 32.78], [-95.30, 32.49]] }, // I-20 TX
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-95.30, 32.49], [-93.75, 32.52], [-92.11, 32.51], [-90.18, 32.30], [-88.70, 32.36]] }, // Dead gray Shreveport-Jackson MS
    { z: 0, live: 1, peak: 1, tz: -5, pts: [[-88.70, 32.36], [-86.80, 33.52], [-85.83, 33.65], [-84.39, 33.75], [-81.97, 33.47], [-81.03, 34.00]] }, // Birmingham-Atlanta-Columbia
    { z: 0, live: 0, peak: 0, tz: -6, pts: [[-97.52, 35.47], [-96.65, 35.80], [-95.99, 36.15]] }, // I-44 OKC-Tulsa
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-95.99, 36.15], [-94.51, 37.08], [-93.29, 37.21], [-91.77, 37.95], [-90.20, 38.63]] }, // Dead gray Tulsa-Springfield-STL

    // Midwest / Plains Dead-in-Live Interstates (I-70, I-55, I-65, I-94, I-75 N) — rural green, metro cores yellow/red in Historical!
    { z: 0, live: -1, peak: 0, tz: -7, pts: [[-104.99, 39.74], [-102.27, 39.30], [-99.33, 38.88], [-97.61, 38.84], [-95.68, 39.05], [-94.58, 39.10]] }, // I-70 Denver-KC
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-94.58, 39.10], [-92.33, 38.95], [-90.50, 38.75]] }, // I-70 KC-STL rural
    { z: 0, live: -1, peak: 2, tz: -6, pts: [[-90.50, 38.75], [-90.20, 38.63], [-89.95, 38.68]] }, // St. Louis metro
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-89.95, 38.68], [-88.54, 39.12], [-86.45, 39.68]] }, // IL/IN rural
    { z: 0, live: -1, peak: 2, tz: -5, pts: [[-86.45, 39.68], [-86.16, 39.77], [-85.88, 39.82]] }, // Indianapolis metro
    { z: 0, live: -1, peak: 0, tz: -5, pts: [[-85.88, 39.82], [-84.19, 39.84], [-83.30, 39.96]] }, // West OH rural
    { z: 0, live: -1, peak: 2, tz: -5, pts: [[-83.30, 39.96], [-83.00, 39.96], [-82.70, 39.96]] }, // Columbus metro
    { z: 0, live: -1, peak: 0, tz: -5, pts: [[-82.70, 39.96], [-80.72, 40.06], [-80.25, 40.32]] }, // East OH/WV
    { z: 0, live: -1, peak: 2, tz: -5, pts: [[-80.25, 40.32], [-79.99, 40.44], [-79.65, 40.42]] }, // Pittsburgh metro
    { z: 0, live: -1, peak: 0, tz: -5, pts: [[-79.65, 40.42], [-77.72, 39.64], [-76.95, 39.32]] }, // Rural PA/MD
    { z: 0, live: -1, peak: 2, tz: -5, pts: [[-76.95, 39.32], [-76.61, 39.29]] }, // Baltimore approach
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-90.07, 29.95], [-90.18, 32.30], [-90.05, 35.15], [-89.52, 37.30], [-90.20, 38.63], [-89.65, 39.78], [-88.99, 40.48], [-88.08, 41.68]] }, // I-55 rural
    { z: 0, live: -1, peak: 3, tz: -6, pts: [[-88.08, 41.68], [-87.82, 41.79], [-87.63, 41.88]] }, // I-55 Chicago Stevenson!
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-86.78, 36.16], [-86.44, 36.99], [-85.76, 38.25], [-86.16, 39.77], [-86.89, 40.42], [-87.34, 41.58]] }, // I-65 rural
    { z: 0, live: -1, peak: 0, tz: -6, pts: [[-93.27, 44.98], [-91.50, 44.81], [-89.40, 43.07], [-88.15, 43.04]] }, // I-94 WI rural
    { z: 0, live: -1, peak: 2, tz: -6, pts: [[-88.15, 43.04], [-87.91, 43.04], [-87.85, 42.35], [-87.63, 41.88]] }, // Milwaukee-Chicago I-94
    { z: 0, live: -1, peak: 0, tz: -5, pts: [[-87.63, 41.88], [-85.59, 42.29], [-83.55, 42.25]] }, // MI rural I-94
    { z: 0, live: -1, peak: 2, tz: -5, pts: [[-83.55, 42.25], [-83.05, 42.33]] }, // Detroit metro I-94

    // Southeast / Florida / Appalachia -> Gilead Boundary!
    // I-75: Miami -> Tampa -> Ocala/Gainesville heavy -> Atlanta -> Knoxville -> [DEAD GRAY KY/OH/MI!]
    { z: 0, live: 1, peak: 1, tz: -5, pts: [[-80.19, 25.76], [-81.79, 26.14], [-82.53, 27.34], [-82.46, 27.95], [-82.34, 28.80]] },
    { z: 0, live: 3, peak: 0, tz: -5, pts: [[-82.34, 28.80], [-82.22, 29.42], [-82.35, 29.68]] }, // FRC <-> North FL bottleneck
    { z: 0, live: 0, peak: 0, tz: -5, pts: [[-82.35, 29.68], [-82.64, 30.19], [-83.28, 30.83], [-83.63, 32.84]] },
    { z: 0, live: 2, peak: 2, tz: -5, bi: [0, -1], pts: [[-83.63, 32.84], [-84.39, 33.75], [-84.55, 34.05], [-85.31, 35.05], [-83.92, 35.96]] }, // Atlanta-Chatt-Knox
    { z: 0, live: -1, peak: 0, tz: -5, pts: [[-83.92, 35.96], [-84.50, 38.04], [-84.51, 38.90]] }, // Rural KY
    { z: 0, live: -1, peak: 2, tz: -5, pts: [[-84.51, 38.90], [-84.51, 39.10], [-84.35, 39.32]] }, // Cincinnati metro
    { z: 0, live: -1, peak: 0, tz: -5, pts: [[-84.35, 39.32], [-84.19, 39.76], [-83.54, 41.65], [-83.25, 42.10]] }, // Rural OH
    { z: 0, live: -1, peak: 2, tz: -5, pts: [[-83.25, 42.10], [-83.05, 42.33], [-83.12, 42.58]] }, // Detroit I-75

    // I-85 & I-81 Southeast / Appalachia -> Gilead
    { z: 0, live: 1, peak: 1, tz: -5, pts: [[-86.30, 32.37], [-84.39, 33.75], [-82.40, 34.85], [-80.84, 35.23], [-79.79, 36.07], [-78.64, 35.78]] },
    { z: 0, live: 0, peak: 0, tz: -5, pts: [[-83.92, 35.96], [-82.35, 36.31], [-79.94, 37.27], [-79.07, 38.15]] }, // I-81 Knox-Roanoke live
    { z: 0, live: -1, peak: 0, tz: -5, pts: [[-79.07, 38.15], [-78.16, 39.18], [-76.89, 40.27], [-75.66, 41.41], [-76.15, 43.05]] }, // Dead gray I-81 rural (green in Historical!)

    // I-95 East Coast: Miami -> Jax -> Savannah -> Raleigh -> [DEAD GRAY entering Gilead: DC -> Balt -> Philly -> NYC -> New Haven -> Boston -> Maine!]
    { z: 0, live: 2, peak: 3, tz: -5, pts: [[-80.19, 25.76], [-80.14, 26.12], [-80.05, 26.71]] }, // Miami-Ft Laud-WPB
    { z: 0, live: 1, peak: 0, tz: -5, pts: [[-80.05, 26.71], [-80.68, 28.08], [-81.02, 29.21], [-81.66, 30.33], [-81.10, 32.08], [-79.76, 34.20], [-78.64, 35.78], [-77.44, 37.54]] },
    { z: 0, live: -1, peak: 1, tz: -5, pts: [[-77.44, 37.54], [-77.46, 38.30], [-77.26, 38.64]] }, // Richmond -> N. Virginia
    { z: 0, live: -1, peak: 3, tz: -5, bi: [0, -1], pts: [[-77.26, 38.64], [-77.04, 38.90], [-76.61, 39.29]] }, // DC -> Baltimore rush hour!
    { z: 0, live: -1, peak: 1, tz: -5, pts: [[-76.61, 39.29], [-75.95, 39.62], [-75.55, 39.74]] }, // Baltimore -> Wilmington (yellow)
    { z: 0, live: -1, peak: 3, tz: -5, bi: [0, -1], pts: [[-75.55, 39.74], [-75.17, 39.95], [-74.85, 40.15]] }, // Philadelphia metro rush hour!
    { z: 0, live: -1, peak: 1, tz: -5, pts: [[-74.85, 40.15], [-74.66, 40.30], [-74.42, 40.48]] }, // Central NJ Turnpike (yellow)
    { z: 0, live: -1, peak: 3, tz: -5, bi: [0, -1], pts: [[-74.42, 40.48], [-74.17, 40.73], [-74.00, 40.71], [-73.78, 40.91], [-73.55, 41.05]] }, // NYC / Newark / Stamford!
    { z: 0, live: -1, peak: 1, tz: -5, pts: [[-73.55, 41.05], [-72.93, 41.31], [-72.10, 41.36], [-71.41, 41.82]] }, // New Haven -> Providence (yellow)
    { z: 0, live: -1, peak: 3, tz: -5, bi: [0, -1], pts: [[-71.41, 41.82], [-71.21, 42.16], [-71.06, 42.36], [-71.04, 42.55]] }, // Boston metro I-95/93!
    { z: 0, live: -1, peak: 0, tz: -5, pts: [[-71.04, 42.55], [-70.76, 43.07], [-70.26, 43.66], [-69.78, 44.31], [-68.78, 44.80]] }, // NH / Maine (rural green!)

    // ----- CANADA (100% LIVE NORMAL RUSH HOUR!) -----
    { z: 0, live: 1, peak: 0, tz: -8, pts: [[-123.12, 49.28], [-122.30, 49.05], [-121.44, 49.38], [-120.33, 50.68], [-118.20, 51.00], [-115.57, 51.18], [-114.07, 51.05]] }, // BC-1 Trans-Canada
    { z: 0, live: 0, peak: 0, tz: -6, pts: [[-114.07, 51.05], [-110.68, 50.04], [-104.62, 50.45], [-99.95, 49.85], [-97.14, 49.90]] }, // Calgary-Regina-Winnipeg
    { z: 0, live: 0, peak: 0, tz: -5, pts: [[-97.14, 49.90], [-89.25, 48.38], [-84.33, 46.52], [-80.99, 46.49], [-79.69, 44.39], [-79.38, 43.65]] }, // Trans-Canada ON
    { z: 0, live: 0, peak: 0, tz: -5, pts: [[-82.90, 42.30], [-81.25, 42.98], [-80.22, 43.45]] }, // ON-401 Windsor-London-Kitchener (green)
    { z: 0, live: 2, peak: 3, tz: -5, bi: [0, -1], pts: [[-80.22, 43.45], [-79.65, 43.65], [-79.38, 43.76], [-78.86, 43.89]] }, // GTA Toronto ON-401 rush hour!
    { z: 0, live: 0, peak: 0, tz: -5, pts: [[-78.86, 43.89], [-77.38, 44.16], [-76.49, 44.23], [-75.64, 44.72], [-75.70, 45.42]] }, // ON-401/416 rural
    { z: 0, live: 1, peak: 1, tz: -5, pts: [[-75.70, 45.42], [-74.60, 45.45], [-73.57, 45.50], [-72.55, 46.34], [-71.21, 46.81]] }, // Ottawa-Montréal-Québec
    { z: 0, live: 0, peak: 0, tz: -5, pts: [[-75.64, 44.72], [-74.73, 45.02], [-73.57, 45.50]] }, // ON-401/A-20
    { z: 0, live: 2, peak: 2, tz: -5, pts: [[-79.38, 43.65], [-79.87, 43.26], [-79.09, 43.09], [-78.92, 42.90]] }, // QEW Toronto-Hamilton-Niagara

    // ----- MEXICO (100% LIVE!) -----
    { z: 0, live: 1, peak: 2, tz: -6, pts: [[-99.51, 27.53], [-99.95, 26.55], [-100.32, 25.69]] }, // MEX-85D Laredo-Monterrey
    { z: 0, live: 1, peak: 2, tz: -6, pts: [[-100.32, 25.69], [-100.99, 25.42], [-100.98, 22.15], [-100.39, 20.59], [-99.13, 19.43]] }, // MEX-57D MTY-CDMX
    { z: 0, live: 1, peak: 2, tz: -6, pts: [[-99.13, 19.43], [-101.19, 19.70], [-102.28, 20.21], [-103.35, 20.67]] }, // MEX-15D CDMX-GDL

    // =========================================================================
    // TIER 2: DETAILED METRO FREEWAY RINGS, BRIDGES & EXPRESSWAYS (minZ: 2.0)
    // =========================================================================
    // --- SACRAMENTO METRO (Live) ---
    { z: 1.9, live: 3, peak: 3, tz: -8, bi: [0, -1], pts: [[-121.52, 38.57], [-121.46, 38.58], [-121.42, 38.60], [-121.37, 38.64], [-121.29, 38.74]] }, // Bus-80 Cap City Fwy / Arden
    { z: 1.9, live: 2, peak: 2, tz: -8, bi: [0, -1], pts: [[-121.52, 38.57], [-121.45, 38.55], [-121.32, 38.58], [-121.18, 38.66]] }, // US-50 to Rancho Cordova / Folsom
    { z: 1.9, live: 2, peak: 2, tz: -8, pts: [[-121.48, 38.56], [-121.44, 38.49], [-121.37, 38.41]] }, // CA-99 South / Elk Grove
    { z: 1.9, live: 1, peak: 1, tz: -8, pts: [[-121.58, 38.67], [-121.50, 38.65], [-121.38, 38.65]] }, // I-80 North bypass

    // --- SF BAY AREA METRO (Live + Concord/Mare Island closures & I-680 detour!) ---
    { z: 1.9, live: 4, peak: 2, tz: -8, pts: [[-122.14, 38.01], [-122.02, 38.01], [-121.88, 38.01]] }, // CA-4 Concord CLOSED
    { z: 1.9, live: 3, peak: 2, tz: -8, bi: [0, -1], pts: [[-122.13, 38.08], [-122.07, 37.95], [-122.05, 37.89], [-121.92, 37.70], [-121.89, 37.34]] }, // I-680 detour heavy!
    { z: 1.9, live: 2, peak: 3, tz: -8, bi: [0, -1], pts: [[-122.29, 37.82], [-122.23, 37.75], [-122.12, 37.65], [-122.03, 37.54], [-121.89, 37.34]] }, // I-880 Nimitz
    { z: 1.9, live: 2, peak: 2, tz: -8, pts: [[-122.29, 37.82], [-122.18, 37.78], [-122.05, 37.70], [-121.77, 37.68], [-121.43, 37.74]] }, // I-580 Altamont
    { z: 1.9, live: 1, peak: 2, tz: -8, pts: [[-122.42, 37.77], [-122.46, 37.66], [-122.34, 37.50], [-122.18, 37.35], [-121.95, 37.32]] }, // I-280 Junipero Serra
    { z: 1.9, live: 2, peak: 2, tz: -8, pts: [[-122.30, 37.58], [-122.16, 37.63]] }, // San Mateo Bridge

    // --- LOS ANGELES & ORANGE COUNTY METRO (Live + El Toro closure) ---
    { z: 1.9, live: 3, peak: 3, tz: -8, bi: [0, -1], pts: [[-118.47, 34.28], [-118.47, 34.12], [-118.44, 34.04], [-118.39, 33.94], [-118.18, 33.80], [-117.92, 33.68], [-117.77, 33.68]] }, // I-405 Sepulveda-OC
    { z: 1.9, live: 2, peak: 3, tz: -8, pts: [[-118.28, 33.75], [-118.28, 33.93], [-118.25, 34.05], [-118.19, 34.12]] }, // I-110 Harbor/Pasadena
    { z: 1.9, live: 3, peak: 2, tz: -8, pts: [[-118.25, 33.87], [-118.02, 33.86], [-117.80, 33.86], [-117.56, 33.88], [-117.38, 33.98]] }, // CA-91 Riverside detour!
    { z: 1.9, live: 1, peak: 2, tz: -8, pts: [[-118.44, 34.28], [-118.15, 34.15], [-117.85, 34.13], [-117.29, 34.14]] }, // I-210 Foothill
    { z: 1.9, live: 2, peak: 2, tz: -8, pts: [[-118.21, 33.78], [-118.19, 33.95], [-118.16, 34.07]] }, // I-710 Long Beach

    // --- SAN DIEGO / PORTLAND / SEATTLE / PHOENIX / LAS VEGAS / SLC (Live) ---
    { z: 2.0, live: 2, peak: 2, tz: -8, pts: [[-117.24, 32.76], [-117.13, 32.77], [-116.96, 32.79]] }, // SD I-8
    { z: 2.0, live: 1, peak: 2, tz: -8, pts: [[-117.16, 32.88], [-117.11, 32.75], [-117.04, 32.56]] }, // SD I-805
    { z: 2.0, live: 2, peak: 2, tz: -8, pts: [[-122.56, 45.63], [-122.56, 45.52], [-122.58, 45.41], [-122.74, 45.36]] }, // Portland I-205
    { z: 2.0, live: 2, peak: 2, tz: -8, pts: [[-122.88, 45.54], [-122.75, 45.51], [-122.68, 45.52]] }, // Portland US-26
    { z: 2.0, live: 2, peak: 3, tz: -8, bi: [0, -1], pts: [[-122.27, 47.82], [-122.19, 47.62], [-122.21, 47.47], [-122.27, 47.45]] }, // Seattle I-405 Eastside
    { z: 2.0, live: 2, peak: 2, tz: -8, pts: [[-122.32, 47.64], [-122.20, 47.64], [-122.12, 47.66]] }, // Seattle SR-520
    { z: 2.0, live: 2, peak: 2, tz: -7, pts: [[-112.11, 33.66], [-112.11, 33.52], [-112.09, 33.44]] }, // Phoenix I-17
    { z: 2.0, live: 1, peak: 2, tz: -7, pts: [[-112.26, 33.46], [-112.23, 33.64], [-111.90, 33.65], [-111.88, 33.42], [-111.96, 33.30]] }, // Phoenix Loop 101
    { z: 2.0, live: 1, peak: 2, tz: -8, pts: [[-115.30, 36.28], [-115.20, 36.17], [-115.05, 36.07]] }, // Las Vegas US-95
    { z: 2.0, live: 1, peak: 1, tz: -8, pts: [[-115.32, 36.14], [-115.24, 36.06], [-115.06, 36.03]] }, // Las Vegas I-215
    { z: 2.0, live: 1, peak: 2, tz: -7, pts: [[-111.95, 40.82], [-111.82, 40.72], [-111.85, 40.63], [-111.98, 40.66], [-111.96, 40.76]] }, // SLC I-215 Belt

    // --- TEXAS METROS: DALLAS / HOUSTON / AUSTIN / SAN ANTONIO (Live) ---
    { z: 2.0, live: 2, peak: 3, tz: -6, pts: [[-96.98, 32.92], [-96.79, 32.92], [-96.65, 32.88], [-96.64, 32.72], [-96.82, 32.66]] }, // Dallas I-635 LBJ
    { z: 2.0, live: 2, peak: 3, tz: -6, pts: [[-96.78, 32.78], [-96.76, 32.91], [-96.71, 33.04]] }, // Dallas US-75
    { z: 2.0, live: 2, peak: 2, tz: -6, pts: [[-97.33, 32.75], [-97.06, 32.75], [-96.80, 32.77], [-96.59, 32.81]] }, // Dallas I-30
    { z: 2.0, live: 2, peak: 3, tz: -6, bi: [0, -1], pts: [[-95.46, 29.81], [-95.32, 29.81], [-95.27, 29.73], [-95.37, 29.68], [-95.46, 29.74], [-95.46, 29.81]] }, // Houston I-610 Loop
    { z: 2.0, live: 2, peak: 3, tz: -6, pts: [[-95.62, 29.62], [-95.45, 29.73], [-95.36, 29.76], [-95.28, 29.89]] }, // Houston US-59
    { z: 2.0, live: 2, peak: 2, tz: -6, pts: [[-97.76, 30.40], [-97.77, 30.28], [-97.81, 30.20]] }, // Austin MoPac
    { z: 2.0, live: 1, peak: 2, tz: -6, pts: [[-98.61, 29.47], [-98.48, 29.52], [-98.39, 29.46], [-98.48, 29.35], [-98.61, 29.40], [-98.61, 29.47]] }, // San Antonio I-410

    // --- SOUTHEAST METROS: MIAMI / TAMPA / ATLANTA / CHARLOTTE (Live) ---
    { z: 2.0, live: 2, peak: 3, tz: -5, pts: [[-80.32, 25.92], [-80.32, 25.77], [-80.31, 25.67]] }, // Miami SR-826 Palmetto
    { z: 2.0, live: 2, peak: 2, tz: -5, pts: [[-80.38, 25.78], [-80.26, 25.78], [-80.19, 25.78]] }, // Miami SR-836 Dolphin
    { z: 2.0, live: 2, peak: 2, tz: -5, pts: [[-82.64, 27.77], [-82.52, 27.94], [-82.45, 27.96], [-82.45, 28.08]] }, // Tampa I-275
    { z: 2.0, live: 1, peak: 2, tz: -5, pts: [[-82.45, 27.96], [-82.12, 28.02], [-81.38, 28.54]] }, // Tampa-Orlando I-4
    { z: 2.0, live: 2, peak: 3, tz: -5, pts: [[-84.49, 33.86], [-84.35, 33.92], [-84.24, 33.82], [-84.28, 33.65], [-84.46, 33.64], [-84.50, 33.76], [-84.49, 33.86]] }, // Atlanta I-285 Perimeter
    { z: 2.0, live: 1, peak: 2, tz: -5, pts: [[-80.98, 35.24], [-80.84, 35.34], [-80.70, 35.21], [-80.84, 35.09], [-80.98, 35.19], [-80.98, 35.24]] }, // Charlotte I-485

    // --- CANADA & MEXICO METROS (Live) ---
    { z: 2.0, live: 3, peak: 3, tz: -5, bi: [0, -1], pts: [[-79.62, 43.67], [-79.48, 43.73], [-79.33, 43.77], [-79.18, 43.80]] }, // Toronto Hwy 401
    { z: 2.0, live: 2, peak: 3, tz: -5, pts: [[-79.35, 43.65], [-79.34, 43.72], [-79.34, 43.82]] }, // Toronto DVP / 404
    { z: 2.0, live: 2, peak: 2, tz: -5, pts: [[-79.55, 43.62], [-79.38, 43.64], [-79.33, 43.66]] }, // Toronto Gardiner
    { z: 2.0, live: 2, peak: 3, tz: -5, pts: [[-73.75, 45.48], [-73.65, 45.52], [-73.57, 45.57], [-73.51, 45.62]] }, // Montréal A-40
    { z: 2.0, live: 2, peak: 2, tz: -5, pts: [[-73.68, 45.55], [-73.63, 45.48], [-73.53, 45.44]] }, // Montréal A-15 Décarie
    { z: 2.0, live: 3, peak: 3, tz: -6, pts: [[-99.23, 19.51], [-99.21, 19.41], [-99.19, 19.31], [-99.09, 19.30]] }, // Mexico City Periférico
    { z: 2.0, live: 2, peak: 3, tz: -6, pts: [[-99.20, 19.40], [-99.13, 19.40], [-99.06, 19.41]] }, // Mexico City Viaducto

    // =========================================================================
    // TIER 2B: DEAD-IN-LIVE / ALIVE-IN-HISTORICAL METROS (GILEAD & RADIO SILENCE!)
    // In Live mode: #bdbdbd (No data). In "Traffic at day and time": full 2008 rush hour!
    // =========================================================================
    // --- BOSTON / CAMBRIDGE (Gilead) ---
    { z: 1.9, live: -1, peak: 3, tz: -5, bi: [0, -1], pts: [[-71.10, 42.50], [-71.08, 42.41], [-71.06, 42.36], [-71.04, 42.26], [-71.08, 42.21]] }, // I-93
    { z: 1.9, live: -1, peak: 3, tz: -5, pts: [[-71.03, 42.53], [-71.23, 42.48], [-71.26, 42.36], [-71.21, 42.22], [-71.08, 42.21]] }, // I-95 / Route 128 Belt
    { z: 1.9, live: -1, peak: 2, tz: -5, pts: [[-71.36, 42.31], [-71.18, 42.35], [-71.06, 42.35]] }, // I-90 Mass Pike

    // --- NEW YORK CITY METRO (Gilead) ---
    { z: 1.9, live: -1, peak: 3, tz: -5, bi: [0, -1], pts: [[-73.96, 40.75], [-73.85, 40.73], [-73.68, 40.78], [-73.45, 40.79]] }, // I-495 Long Island Expy
    { z: 1.9, live: -1, peak: 3, tz: -5, pts: [[-74.04, 40.62], [-73.99, 40.69], [-73.91, 40.76], [-73.84, 40.82]] }, // I-278 BQE / Verrazzano
    { z: 1.9, live: -1, peak: 3, tz: -5, pts: [[-73.93, 40.80], [-73.91, 40.88], [-73.86, 41.02]] }, // I-87 Major Deegan
    { z: 1.9, live: -1, peak: 2, tz: -5, pts: [[-74.32, 40.55], [-74.22, 40.74], [-74.08, 40.92]] }, // Garden State Pkwy
    { z: 1.9, live: -1, peak: 2, tz: -5, pts: [[-74.46, 40.65], [-74.41, 40.85], [-74.16, 41.09], [-73.85, 41.07]] }, // I-287 NY/NJ Loop

    // --- PHILADELPHIA METRO (Gilead) ---
    { z: 1.9, live: -1, peak: 3, tz: -5, pts: [[-75.38, 40.09], [-75.23, 40.01], [-75.17, 39.95], [-75.14, 39.90]] }, // I-76 Schuylkill
    { z: 1.9, live: -1, peak: 2, tz: -5, pts: [[-75.34, 40.11], [-75.33, 39.98], [-75.35, 39.86]] }, // I-476 Blue Route

    // --- WASHINGTON DC METRO (Gilead) ---
    { z: 1.9, live: -1, peak: 3, tz: -5, bi: [0, -1], pts: [[-77.19, 38.98], [-77.04, 39.02], [-76.87, 38.98], [-76.86, 38.84], [-77.04, 38.79], [-77.22, 38.87], [-77.19, 38.98]] }, // I-495 Capital Beltway!
    { z: 1.9, live: -1, peak: 3, tz: -5, pts: [[-77.38, 38.86], [-77.22, 38.88], [-77.06, 38.89]] }, // I-66
    { z: 1.9, live: -1, peak: 3, tz: -5, pts: [[-77.18, 38.79], [-77.09, 38.85], [-77.03, 38.88]] }, // I-395
    { z: 1.9, live: -1, peak: 2, tz: -5, pts: [[-77.15, 39.02], [-77.22, 39.15], [-77.38, 39.35]] }, // I-270

    // --- CHICAGO METRO (Radio Silence / DWG) ---
    { z: 1.9, live: -1, peak: 3, tz: -6, bi: [0, -1], pts: [[-87.92, 41.98], [-87.74, 41.94], [-87.64, 41.88], [-87.63, 41.74], [-87.60, 41.65]] }, // I-90/94 Kennedy-Dan Ryan
    { z: 1.9, live: -1, peak: 3, tz: -6, pts: [[-88.02, 41.88], [-87.82, 41.87], [-87.64, 41.88]] }, // I-290 Eisenhower
    { z: 1.9, live: -1, peak: 2, tz: -6, pts: [[-87.91, 42.15], [-87.88, 41.94], [-87.90, 41.78], [-87.72, 41.61]] }, // I-294 Tri-State

    // --- DETROIT / DENVER / KC / ST LOUIS / MINNEAPOLIS / MEMPHIS / NOLA (Radio Silence) ---
    { z: 2.0, live: -1, peak: 2, tz: -5, pts: [[-83.42, 42.48], [-83.24, 42.39], [-83.05, 42.33]] }, // Detroit I-96
    { z: 2.0, live: -1, peak: 2, tz: -5, pts: [[-83.43, 42.48], [-83.14, 42.48], [-82.91, 42.48]] }, // Detroit I-696
    { z: 2.0, live: -1, peak: 3, tz: -7, pts: [[-105.08, 39.77], [-104.99, 39.74], [-104.86, 39.67], [-104.87, 39.58]] }, // Denver I-25/I-225
    { z: 2.0, live: -1, peak: 2, tz: -6, pts: [[-94.71, 39.20], [-94.46, 39.18], [-94.48, 38.96], [-94.68, 38.94], [-94.75, 39.09], [-94.71, 39.20]] }, // KC I-435 Loop
    { z: 2.0, live: -1, peak: 2, tz: -6, pts: [[-90.44, 38.76], [-90.26, 38.79], [-90.15, 38.68], [-90.30, 38.51], [-90.44, 38.62], [-90.44, 38.76]] }, // STL I-270
    { z: 2.0, live: -1, peak: 2, tz: -6, pts: [[-93.45, 45.05], [-93.20, 45.08], [-93.02, 44.95], [-93.20, 44.86], [-93.42, 44.89], [-93.45, 45.05]] }, // MSP I-494/694
    { z: 2.0, live: -1, peak: 2, tz: -6, pts: [[-90.06, 35.16], [-89.88, 35.16], [-89.86, 35.06], [-90.02, 35.05], [-90.06, 35.16]] }, // Memphis I-240 Loop
    { z: 2.0, live: -1, peak: 2, tz: -6, pts: [[-90.05, 35.15], [-89.96, 35.25], [-89.90, 35.34]] }, // US-51 North to Millington!
    { z: 2.0, live: -1, peak: 2, tz: -6, pts: [[-90.16, 29.99], [-90.07, 29.98], [-89.98, 29.99]] }, // NOLA I-610
  ];

  // =========================================================================
  // PART 2: AUTHENTIC 2009 TRAFFIC INCIDENT MARKERS (LIVE MODE ONLY)
  // Strictly dry, real-world 2009 Caltrans / ADOT / WSDOT / TxDOT / MTO / Traffic.com wording.
  // =========================================================================
  var INCIDENTS = [
    {
      id: 'i80_vallejo', type: 'closed', lon: -122.24, lat: 38.06, minZ: 0.9,
      tip_en: 'Road closed: I-80 near Vallejo, CA', tip_zh: '道路封闭：I-80 瓦列霍附近',
      hd_en: 'Road closed', hd_zh: '道路封闭',
      rt_en: 'I-80 E/W between Pinole Valley Rd and I-780', rt_zh: 'I-80 东西向（Pinole Valley Rd 至 I-780）',
      desc_en: 'All lanes closed in both directions. Traffic diverted to I-680 via Benicia-Martinez Bridge.',
      desc_zh: '双向全车道封闭，车辆请经由 I-680 贝尼西亚-马丁内斯大桥绕行。',
      upd: 'Nov 5, 2009 4:18 PM PST', src: 'Caltrans District 4'
    },
    {
      id: 'ca4_concord', type: 'closed', lon: -122.02, lat: 38.01, minZ: 2.2,
      tip_en: 'Road closed: CA-4 near Concord, CA', tip_zh: '道路封闭：CA-4 康科德附近',
      hd_en: 'Road closed', hd_zh: '道路封闭',
      rt_en: 'CA-4 E/W between I-680 and Port Chicago Hwy', rt_zh: 'CA-4 东西向（I-680 至 Port Chicago Hwy）',
      desc_en: 'Roadway closed until further notice. Use local surface detours south of Willow Pass.',
      desc_zh: '路段封闭，恢复时间待定。请使用 Willow Pass 以南地面道路绕行。',
      upd: 'Nov 5, 2009 4:10 PM PST', src: 'Caltrans District 4'
    },
    {
      id: 'i5_eltoro', type: 'closed', lon: -117.73, lat: 33.65, minZ: 0.9,
      tip_en: 'Road closed: I-5 near Irvine, CA', tip_zh: '道路封闭：I-5 尔湾附近',
      hd_en: 'Road closed', hd_zh: '道路封闭',
      rt_en: 'I-5 N/S between Sand Canyon Ave and Bake Pkwy', rt_zh: 'I-5 南北向（Sand Canyon Ave 至 Bake Pkwy）',
      desc_en: 'Freeway closed near El Toro Y interchange. Divert via I-405 or SR-133.',
      desc_zh: 'El Toro 互通附近高速封闭，请改道 I-405 或 SR-133。',
      upd: 'Nov 5, 2009 4:22 PM PST', src: 'Caltrans District 12'
    },
    {
      id: 'i40_kingman', type: 'closed', lon: -114.05, lat: 35.19, minZ: 0.8,
      tip_en: 'Road closed: I-40 near Kingman, AZ', tip_zh: '道路封闭：I-40 金曼附近',
      hd_en: 'Road closed', hd_zh: '道路封闭',
      rt_en: 'I-40 E/W between MP 44 and MP 66', rt_zh: 'I-40 东西向（44 至 66 英里标）',
      desc_en: 'Closed in both directions near Kingman. Commercial and thru traffic use I-10.',
      desc_zh: '金曼附近双向封闭。货运及过境车辆请绕行 I-10。',
      upd: 'Nov 5, 2009 5:05 PM MST', src: 'Arizona DOT (ADOT)'
    },
    {
      id: 'i10_sabine', type: 'closed', lon: -93.84, lat: 30.10, minZ: 0.9,
      tip_en: 'Road closed: I-10 at TX/LA state line', tip_zh: '道路封闭：I-10 得州/路易斯安那州界',
      hd_en: 'Road closed', hd_zh: '道路封闭',
      rt_en: 'I-10 E at Sabine River (Exit 880)', rt_zh: 'I-10 东向萨宾河口（880 号出口）',
      desc_en: 'Eastbound lanes closed at state line. No traffic data reported east of Orange, TX.',
      desc_zh: '州界东向车道封闭，奥兰治以东暂无路况数据。',
      upd: 'Nov 5, 2009 6:12 PM CST', src: 'TxDOT Beaumont'
    },
    {
      id: 'i5_redbluff', type: 'inc', lon: -122.23, lat: 40.18, minZ: 1.0,
      tip_en: 'Delays: I-5 near Red Bluff, CA', tip_zh: '拥堵延误：I-5 雷德布拉夫附近',
      hd_en: 'Delays', hd_zh: '拥堵延误',
      rt_en: 'I-5 N/S near Red Bluff (Exit 649)', rt_zh: 'I-5 南北向雷德布拉夫附近（649 号出口）',
      desc_en: 'Stop-and-go traffic for 4 miles in both directions. Expect delays of 35-45 minutes.',
      desc_zh: '双向约 4 英里路段走走停停，预计延误 35 至 45 分钟。',
      upd: 'Nov 5, 2009 4:24 PM PST', src: 'Caltrans District 2'
    },
    {
      id: 'i80_sac', type: 'inc', lon: -121.43, lat: 38.60, minZ: 1.7,
      tip_en: 'Delays: Bus-80 at Exposition Blvd, Sacramento', tip_zh: '拥堵延误：萨克拉门托 Bus-80 Exposition Blvd',
      hd_en: 'Delays', hd_zh: '拥堵延误',
      rt_en: 'Bus-80 E / I-80 at Exposition Blvd & Arden Way', rt_zh: 'Bus-80 东向 Exposition Blvd 与 Arden Way 出口',
      desc_en: 'Heavy afternoon congestion. Queue spilling back onto right lane near Exposition Blvd off-ramp.',
      desc_zh: '晚高峰车流密集，Exposition Blvd 下匝道排队溢出至最右侧主线车道。',
      upd: 'Nov 5, 2009 4:26 PM PST', src: 'Caltrans District 3'
    },
    {
      id: 'i80_baybridge', type: 'inc', lon: -122.36, lat: 37.81, minZ: 1.9,
      tip_en: 'Delays: I-80 Bay Bridge, San Francisco', tip_zh: '拥堵延误：I-80 旧金山-奥克兰海湾大桥',
      hd_en: 'Delays', hd_zh: '拥堵延误',
      rt_en: 'I-80 E San Francisco-Oakland Bay Bridge', rt_zh: 'I-80 东向海湾大桥路段',
      desc_en: 'Slow traffic from 5th St to Treasure Island. Average speed 12 mph; 25 min delay.',
      desc_zh: '第 5 街至金银岛段缓慢通行，均速约 12 mph，延误约 25 分钟。',
      upd: 'Nov 5, 2009 4:25 PM PST', src: '511 SF Bay / Traffic.com'
    },
    {
      id: 'i5_blaine', type: 'inc', lon: -122.75, lat: 49.00, minZ: 1.0,
      tip_en: 'Delays: I-5 at Blaine / Peace Arch, WA', tip_zh: '拥堵延误：I-5 布莱恩/和平拱门边境口岸',
      hd_en: 'Delays', hd_zh: '拥堵延误',
      rt_en: 'I-5 N at US/Canada Border Crossing', rt_zh: 'I-5 北向美加边境口岸',
      desc_en: 'Heavy northbound queue approaching Peace Arch port of entry. Current wait time: 95 minutes.',
      desc_zh: '北向排队较长，小客车通关等候时间约 95 分钟。',
      upd: 'Nov 5, 2009 4:15 PM PST', src: 'WSDOT'
    },
    {
      id: 'i75_ocala', type: 'inc', lon: -82.22, lat: 29.42, minZ: 1.0,
      tip_en: 'Delays: I-75 between Ocala and Gainesville, FL', tip_zh: '拥堵延误：I-75 奥卡拉至盖恩斯维尔段',
      hd_en: 'Delays', hd_zh: '拥堵延误',
      rt_en: 'I-75 N/S between MP 358 and MP 374', rt_zh: 'I-75 南北向（358 至 374 英里标）',
      desc_en: 'Reduced to single lane in both directions near Marion/Alachua county line. Heavy backup.',
      desc_zh: '郡界附近双向缩窄为单车道通行，排队拥堵明显。',
      upd: 'Nov 5, 2009 7:18 PM EST', src: 'FL511 / FDOT'
    },
    {
      id: 'i80_evanston', type: 'inc', lon: -111.02, lat: 41.26, minZ: 1.2,
      tip_en: 'Delays: I-80 at UT/WY state line', tip_zh: '拥堵延误：I-80 犹他/怀俄明州界',
      hd_en: 'Delays', hd_zh: '拥堵延误',
      rt_en: 'I-80 E near Evanston (UT/WY State Line)', rt_zh: 'I-80 东向埃文斯顿州界附近',
      desc_en: 'Traffic delayed approaching state line. Real-time sensor data unavailable east of MP 3.',
      desc_zh: '接近州界路段通行缓慢，3 号英里标以东暂无实时传感器数据。',
      upd: 'Nov 5, 2009 5:14 PM MST', src: 'UDOT'
    },
    {
      id: 'qew_peacebridge', type: 'inc', lon: -78.92, lat: 42.90, minZ: 1.2,
      tip_en: 'Delays: QEW at Peace Bridge, Fort Erie, ON', tip_zh: '拥堵延误：QEW 和平桥口岸（安大略省）',
      hd_en: 'Delays', hd_zh: '拥堵延误',
      rt_en: 'QEW E approaching Peace Bridge (Fort Erie)', rt_zh: 'QEW 东向和平桥路段（伊利堡）',
      desc_en: 'Southbound US entry restricted; traffic backed up to Gilmore Rd. Use local exits.',
      desc_zh: '南向出境通道管制，车流倒灌至 Gilmore Rd，请提前驶离高速。',
      upd: 'Nov 5, 2009 7:20 PM EST', src: 'MTO Ontario'
    },
    {
      id: 'i10_dtla', type: 'inc', lon: -118.14, lat: 34.03, minZ: 1.9,
      tip_en: 'Accident: I-10 W at I-110, Los Angeles', tip_zh: '交通事故：洛杉矶 I-10 西向 I-110 互通',
      hd_en: 'Accident', hd_zh: '交通事故',
      rt_en: 'I-10 W at I-110 Interchange', rt_zh: 'I-10 西向与 I-110 互通处',
      desc_en: 'Two left lanes blocked following collision. Heavy congestion back to Alameda St.',
      desc_zh: '两车碰撞占用左侧两车道，后方拥堵至 Alameda St。',
      upd: 'Nov 5, 2009 4:23 PM PST', src: 'CHP / Traffic.com'
    },
    {
      id: 'i45_houston', type: 'inc', lon: -95.33, lat: 29.71, minZ: 1.7,
      tip_en: 'Accident: I-45 S at Wayside Dr, Houston', tip_zh: '交通事故：休斯敦 I-45 南向 Wayside Dr',
      hd_en: 'Accident', hd_zh: '交通事故',
      rt_en: 'I-45 S (Gulf Fwy) at Wayside Dr', rt_zh: 'I-45 南向海湾高速 Wayside Dr 附近',
      desc_en: 'Multi-vehicle incident on right shoulder. Slow traffic from I-610 South Loop.',
      desc_zh: '右侧路肩发生多车事故，I-610 南环线以来通行缓慢。',
      upd: 'Nov 5, 2009 6:21 PM CST', src: 'Houston TranStar'
    },
    {
      id: 'i405_sepulveda', type: 'cons', lon: -118.50, lat: 34.21, minZ: 1.7,
      tip_en: 'Construction: I-405 Sepulveda Pass, Los Angeles', tip_zh: '道路施工：洛杉矶 I-405 塞普尔韦达山口',
      hd_en: 'Construction', hd_zh: '道路施工',
      rt_en: 'I-405 N/S between Sunset Blvd and Ventura Blvd', rt_zh: 'I-405 南北向（Sunset Blvd 至 Ventura Blvd）',
      desc_en: 'Ongoing Sepulveda Pass widening project. Expect intermittent ramp closures and delays.',
      desc_zh: '塞普尔韦达山口拓宽工程持续进行，沿线匝道间歇封闭并伴有延误。',
      upd: 'Nov 5, 2009 4:00 PM PST', src: 'Caltrans District 7'
    },
    {
      id: 'i5_tacoma', type: 'cons', lon: -122.38, lat: 47.24, minZ: 1.6,
      tip_en: 'Construction: I-5 S near Tacoma, WA', tip_zh: '道路施工：华盛顿州塔科马 I-5 南向',
      hd_en: 'Construction', hd_zh: '道路施工',
      rt_en: 'I-5 S near Port of Tacoma Rd (Exit 136)', rt_zh: 'I-5 南向塔科马港路附近（136 号出口）',
      desc_en: 'Right lane closed for bridge deck maintenance until 7:00 PM. Expect 15 min delay.',
      desc_zh: '桥面维护封闭右侧车道至 19:00，预计延误 15 分钟。',
      upd: 'Nov 5, 2009 4:05 PM PST', src: 'WSDOT'
    },
    {
      id: 'i10_phoenix', type: 'cons', lon: -112.16, lat: 33.46, minZ: 1.6,
      tip_en: 'Construction: I-10 W near 35th Ave, Phoenix', tip_zh: '道路施工：凤凰城 I-10 西向 35th Ave 附近',
      hd_en: 'Construction', hd_zh: '道路施工',
      rt_en: 'I-10 W between 35th Ave and 51st Ave', rt_zh: 'I-10 西向（35th Ave 至 51st Ave）',
      desc_en: 'Roadwork in progress; HOV lane restricted. Minor slowing during afternoon rush.',
      desc_zh: '路面维护施工中，HOV 车道限行，晚高峰轻度缓行。',
      upd: 'Nov 5, 2009 5:10 PM MST', src: 'Arizona DOT (ADOT)'
    },
    {
      id: 'i635_dallas', type: 'cons', lon: -96.79, lat: 32.92, minZ: 1.6,
      tip_en: 'Construction: I-635 LBJ Fwy at US-75, Dallas', tip_zh: '道路施工：达拉斯 I-635 与 US-75 互通',
      hd_en: 'Construction', hd_zh: '道路施工',
      rt_en: 'I-635 E/W near US-75 High Five Interchange', rt_zh: 'I-635 东西向 US-75 立交附近',
      desc_en: 'Utility relocation on frontage roads and shoulders. Heavy evening commute volume.',
      desc_zh: '辅路及路肩管线迁移施工，晚高峰车流密集。',
      upd: 'Nov 5, 2009 6:08 PM CST', src: 'TxDOT Dallas'
    },
    {
      id: 'on401_toronto', type: 'cons', lon: -79.42, lat: 43.75, minZ: 1.4,
      tip_en: 'Construction: Hwy 401 W at Yonge St, Toronto', tip_zh: '道路施工：多伦多 401 高速西向 Yonge St',
      hd_en: 'Construction', hd_zh: '道路施工',
      rt_en: 'Hwy 401 W Collector near Yonge St', rt_zh: '安大略 401 高速西向辅线（Yonge St 附近）',
      desc_en: 'Right lane blocked for barrier repair. Slow traffic back to Don Valley Pkwy.',
      desc_zh: '护栏维修占用右侧车道，缓慢车流延至 Don Valley Pkwy。',
      upd: 'Nov 5, 2009 7:15 PM EST', src: 'MTO Ontario'
    },
    {
      id: 'i85_atlanta', type: 'cons', lon: -84.39, lat: 33.78, minZ: 1.6,
      tip_en: 'Construction: I-75/85 S at 14th St, Atlanta', tip_zh: '道路施工：亚特兰大 I-75/85 南向 14th St',
      hd_en: 'Construction', hd_zh: '道路施工',
      rt_en: 'I-75/85 S (Downtown Connector) near 14th St', rt_zh: 'I-75/85 南向市中心连接线 14th St 附近',
      desc_en: 'Paving preparation along right shoulder. Slow traffic approaching I-20.',
      desc_zh: '右侧路肩铺装准备施工，临近 I-20 路段通行缓慢。',
      upd: 'Nov 5, 2009 7:12 PM EST', src: 'Georgia Navigator'
    }
  ];

  // Pre-project all roads & incidents into map space once
  var ROADS = [];
  function initGeo() {
    ROADS = RAW_ROADS.map(function (r, idx) {
      var pts = r.pts.map(function (ll) { return proj(ll[0], ll[1]); });
      var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      pts.forEach(function (p) {
        if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
        if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      });
      return {
        idx: idx, z: r.z, live: r.live, peak: r.peak, tz: r.tz, bi: r.bi || null,
        pts: pts, bb: [x0, y0, x1, y1]
      };
    });
    INCIDENTS.forEach(function (inc) {
      var xy = proj(inc.lon, inc.lat);
      inc.x = xy[0]; inc.y = xy[1];
    });
  }

  // =========================================================================
  // PART 3: HISTORICAL PREDICTION MODEL ("Traffic at day and time")
  // Computes realistic pre-collapse 2008 rush-hour curves across ALL of North America
  // (so Gilead & Radio Silence metros come back to life when switching from Live!)
  // =========================================================================
  function predictedLevel(r, dirOffset) {
    var weekend = (ST.day === 0 || ST.day === 6);
    var friday = (ST.day === 5);
    // Slider time is user's local (PST = UTC-8); keep slider time as local time of that road (just like Google Maps!)
    var h = ST.mins / 60;
    var factor = 0;
    if (weekend) {
      // Midday shopping / leisure bump (11am - 5pm), lighter on Sunday
      var mid = Math.exp(-Math.pow((h - 13.8) / 2.8, 2));
      factor = mid * (ST.day === 6 ? 0.58 : 0.42);
    } else {
      // Classic weekday bimodal rush hour: AM peak ~8:15am, PM peak ~5:15pm (heavier Fri PM)
      var am = Math.exp(-Math.pow((h - 8.25) / 1.15, 2)) * 0.90;
      var pm = Math.exp(-Math.pow((h - 17.25) / 1.55, 2)) * (friday ? 1.12 : 1.0);
      var midday = Math.exp(-Math.pow((h - 12.8) / 2.2, 2)) * 0.32;
      factor = Math.max(am, pm, midday);
    }
    // Slight deterministic per-segment variation
    var jitter = ((r.idx * 37) % 100) / 100 * 0.24 - 0.12;
    var score = r.peak * factor + jitter + (dirOffset || 0) * 0.35;
    if (r.peak === 0) return score > 0.55 ? 1 : 0;
    if (score >= 2.35) return 3;
    if (score >= 1.55) return 2;
    if (score >= 0.72) return 1;
    return 0;
  }

  // Exact late-2009 Google Maps Traffic palette (sampled from gos_crowd_2009_1.png & gos_realtime_2007_1.png)
  var COLORS = {
    '-1': '#bdbdbd', // No data (gray)
    '0': '#31ad00',  // Fast (green)
    '1': '#ffce00',  // Moderate (yellow)
    '2': '#9c0000',  // Slow (dark red)
    '3': '#010101',  // Stop & go (black base + #9c0000 stripe)
    '4': '#cc0000'   // Road closed (red base + white dash)
  };

  // Helper: offset a screen-space polyline perpendicularly by `off` px (for dual-carriageway zoom view)
  function offsetPoly(spts, off) {
    if (!off) return spts;
    var n = spts.length, out = [];
    for (var i = 0; i < n; i++) {
      var p0 = spts[Math.max(0, i - 1)], p1 = spts[Math.min(n - 1, i + 1)];
      var dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      var len = Math.hypot(dx, dy) || 1;
      out.push([spts[i][0] - dy / len * off, spts[i][1] + dx / len * off]);
    }
    return out;
  }

  function tracePoly(spts) {
    ctx.beginPath();
    for (var i = 0; i < spts.length; i++) {
      if (i === 0) ctx.moveTo(spts[i][0], spts[i][1]);
      else ctx.lineTo(spts[i][0], spts[i][1]);
    }
  }

  function strokeTrafficLine(spts, lv, lw) {
    var col = COLORS[String(lv)] || '#31ad00';
    tracePoly(spts);
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.setLineDash([]);
    ctx.stroke();
    if (lv === 3) {
      // Stop-and-go red-on-black dashes (exact 2009 Google Maps style!)
      ctx.strokeStyle = '#9c0000';
      ctx.lineWidth = lw;
      ctx.setLineDash([Math.max(3, lw * 1.4), Math.max(3, lw * 1.4)]);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (lv === 4) {
      // Road closed crisp white-on-red dashes
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.4, lw * 0.72);
      ctx.setLineDash([Math.max(3, lw * 1.3), Math.max(3, lw * 1.3)]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // =========================================================================
  // PART 4: CANVAS RENDERING (Roads under labels, Incident icons above labels)
  // =========================================================================
  function drawRoads() {
    if (!S.opt.traffic) return;
    var t = S.t, dpr = S.dpr, z = t.k / S.base0, night = S.mode === 'night';
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    var casingCol = night ? 'rgba(10,14,22,0.88)' : '#ffffff';
    var dual = z >= 3.2;
    var baseW = z < 1.2 ? 2.1 : (z < 2.2 ? 2.7 : (z < 3.6 ? 3.2 : 3.5));

    // Cull and project visible segments
    var vis = [];
    for (var i = 0; i < ROADS.length; i++) {
      var r = ROADS[i];
      if (z < r.z) continue;
      var sx0 = t.applyX(r.bb[0]), sy0 = t.applyY(r.bb[1]);
      var sx1 = t.applyX(r.bb[2]), sy1 = t.applyY(r.bb[3]);
      if (sx1 < -20 || sx0 > S.w + 20 || sy1 < -20 || sy0 > S.h + 20) continue;
      var spts = [];
      for (var j = 0; j < r.pts.length; j++) {
        spts.push([t.applyX(r.pts[j][0]), t.applyY(r.pts[j][1])]);
      }
      var lvA, lvB;
      if (ST.mode === 'live') {
        lvA = r.live;
        lvB = r.live;
        if (r.bi && r.live >= 0 && r.live <= 3) {
          lvA = Math.max(0, Math.min(3, r.live + r.bi[0]));
          lvB = Math.max(0, Math.min(3, r.live + r.bi[1]));
        }
      } else {
        lvA = predictedLevel(r, r.bi ? r.bi[0] : 0);
        lvB = predictedLevel(r, r.bi ? r.bi[1] : 0);
      }
      vis.push({ r: r, spts: spts, lvA: lvA, lvB: lvB });
    }

    // Pass 1: White (or dark-night) highway outer casing for ALL visible roads (so junctions merge cleanly like real Google Maps!)
    ctx.strokeStyle = casingCol;
    for (var a = 0; a < vis.length; a++) {
      var v = vis[a];
      var w = v.r.z >= 1.8 ? baseW * 0.85 : baseW;
      if (dual) {
        var off = w * 0.82;
        tracePoly(offsetPoly(v.spts, off)); ctx.lineWidth = w + 2.4; ctx.stroke();
        tracePoly(offsetPoly(v.spts, -off)); ctx.lineWidth = w + 2.4; ctx.stroke();
      } else {
        tracePoly(v.spts); ctx.lineWidth = w + 2.2; ctx.stroke();
      }
    }

    // Pass 2: Draw dead-gray No-Data segments first, then colored Live/Predicted segments on top
    for (var pass = 0; pass < 2; pass++) {
      for (var b = 0; b < vis.length; b++) {
        var u = vis[b];
        var isGray = (u.lvA < 0);
        if ((pass === 0 && !isGray) || (pass === 1 && isGray)) continue;
        var w2 = u.r.z >= 1.8 ? baseW * 0.85 : baseW;
        if (dual) {
          var off2 = w2 * 0.82;
          strokeTrafficLine(offsetPoly(u.spts, off2), u.lvA, w2);
          strokeTrafficLine(offsetPoly(u.spts, -off2), u.lvB, w2);
        } else {
          strokeTrafficLine(u.spts, u.lvA, w2);
        }
      }
    }
    ctx.restore();
  }

  function drawIcons() {
    HIT_LIST = [];
    // Real 2009 Google Maps only shows live incident icons in Live traffic mode (hidden in historical prediction)
    if (!S.opt.traffic || ST.mode !== 'live') return;
    var t = S.t, dpr = S.dpr, z = t.k / S.base0;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var placed = [];
    function tryPlace(sx, sy, w, h) {
      if (sx + w < -10 || sx > S.w + 10 || sy + h < -10 || sy > S.h + 10) return false;
      for (var i = 0; i < placed.length; i++) {
        var b = placed[i];
        if (sx - 2 < b[2] && sx + w + 2 > b[0] && sy - 2 < b[3] && sy + h + 2 > b[1]) return false;
      }
      placed.push([sx, sy, sx + w, sy + h]);
      return true;
    }

    INCIDENTS.forEach(function (inc) {
      if (z < inc.minZ) return;
      var x = Math.round(t.applyX(inc.x)), y = Math.round(t.applyY(inc.y));
      var sx = x - 9, sy = y - 9;
      if (!tryPlace(sx, sy, 18, 18)) return;
      var im = ICONS[inc.type];
      if (im && im.complete && im.naturalWidth) {
        ctx.drawImage(im, sx, sy, 18, 18);
      }
      HIT_LIST.push({ kind: 'traffic', item: inc, x0: sx, y0: sy, x1: sx + 18, y1: sy + 18 });
    });
    ctx.restore();
  }

  // =========================================================================
  // PART 5: HIT TESTING & AUTHENTIC 2009 TRAFFIC INCIDENT INFO BUBBLE
  // =========================================================================
  function hitTestIcon(mx, my) {
    if (!S.opt.traffic || ST.mode !== 'live') return null;
    for (var i = HIT_LIST.length - 1; i >= 0; i--) {
      var h = HIT_LIST[i];
      if (mx >= h.x0 - 2 && mx <= h.x1 + 2 && my >= h.y0 - 2 && my <= h.y1 + 2) return h;
    }
    return null;
  }

  function openIncidentBubble(inc) {
    S.info = { x: inc.x, y: inc.y, id: '_trf_' + inc.id };
    var icCls = inc.type === 'closed' ? 'gm-trf-ic-closed' : (inc.type === 'cons' ? 'gm-trf-ic-cons' : 'gm-trf-ic-inc');
    var html = '<div class="gm-iw-trf">' +
      '<div class="gm-iw-trf-hd"><i class="gm-trf-ic ' + icCls + '"></i><span>' + B(esc(inc.hd_zh), esc(inc.hd_en), ' ') + '</span></div>' +
      '<div class="gm-iw-trf-rt">' + B(esc(inc.rt_zh), esc(inc.rt_en), '<br>') + '</div>' +
      '<div class="gm-iw-trf-desc">' + B(esc(inc.desc_zh), esc(inc.desc_en), '<br>') + '</div>' +
      '<div class="gm-iw-trf-meta">' +
        B('最后更新：', 'Last updated: ', '') + esc(inc.upd) + '<br>' +
        B('数据来源：', 'Source: ', '') + esc(inc.src) +
      '</div>' +
      '<div class="lk"><a href="#" data-act="zin">' + B('放大', 'Zoom in', ' ') + '</a></div>' +
      '</div>';
    document.getElementById('infobody').innerHTML = html;
    info.hidden = false;
    updateInfoPos();
  }

  function onMapClick(e) {
    var r = canvas.getBoundingClientRect();
    var hit = hitTestIcon(e.clientX - r.left, e.clientY - r.top);
    if (!hit) return false;
    var tipEl = document.getElementById('tip'); if (tipEl) tipEl.hidden = true;
    openIncidentBubble(hit.item);
    return true;
  }

  // =========================================================================
  // PART 6: PIXEL-ACCURATE LATE-2009 TRAFFIC LEGEND & PREDICTION WIDGET
  // Matched to gos_crowd_2009_1.png (collapsed) & gos_predict_2008_1.png (expanded)
  // =========================================================================
  var tbtn = document.getElementById('trafficbtn');
  var tbox = document.getElementById('trafficbox');

  function setTraffic(on) {
    S.opt.traffic = !!on;
    if (tbtn) tbtn.classList.toggle('sel', S.opt.traffic);
    if (tbox) {
      tbox.hidden = !S.opt.traffic;
      if (S.opt.traffic) renderBox();
    }
    if (!S.opt.traffic && S.info && String(S.info.id).indexOf('_trf_') === 0) closeInfo();
    render();
  }

  function pctOfMins(m) {
    return ((m - MIN_M) / (MAX_M - MIN_M)) * 100;
  }

  function renderBox() {
    if (!tbox) return;
    tbox.classList.toggle('exp', ST.expanded);
    tbox.classList.toggle('pred', ST.mode === 'pred');

    var titleHtml = ST.mode === 'live'
      ? B('实时路况', 'Live traffic', ' ')
      : B(DAYS_ZH[ST.day] + ' ' + fmtTimeZh(ST.mins), DAYS_EN[ST.day] + ' ' + fmtTimeEn(ST.mins), ' ');
    var tglHtml = ST.expanded ? B('完成', 'done', ' ') : B('更改', 'change', ' ');

    var h = '';
    h += '<div class="trf-head">';
    h += '<div class="trf-hl"><span class="trf-title">' + titleHtml + '</span><a href="#" id="trf-tgl" class="trf-tgl">' + tglHtml + '</a></div>';
    h += '<div class="trf-leg" title="' + esc(LANG.t('灰色路段表示暂无实时数据', 'Gray roads indicate no traffic data available')) + '">';
    h += '<div class="trf-leg-lbl"><span>' + B('拥堵', 'Slow', ' ') + '</span><span>' + B('畅通', 'Fast', ' ') + '</span></div>';
    h += '<div class="trf-sws">' +
      '<span class="trf-sw trf-sw-blk" title="' + esc(LANG.t('严重拥堵 (< 15 mph)', 'Stop & go (< 15 mph)')) + '"></span>' +
      '<span class="trf-sw trf-sw-red" title="' + esc(LANG.t('缓慢 (15-25 mph)', 'Slow (15-25 mph)')) + '"></span>' +
      '<span class="trf-sw trf-sw-yel" title="' + esc(LANG.t('中等 (25-45 mph)', 'Moderate (25-45 mph)')) + '"></span>' +
      '<span class="trf-sw trf-sw-grn" title="' + esc(LANG.t('畅通 (> 45 mph)', 'Fast (> 45 mph)')) + '"></span>' +
      '</div></div></div>';

    if (ST.expanded) {
      h += '<div class="trf-body">';
      h += '<label class="trf-rad"><input type="radio" name="trf_m" value="live"' + (ST.mode === 'live' ? ' checked' : '') + '> ' + B('实时路况', 'Live traffic', ' ') + '</label>';
      h += '<label class="trf-rad"><input type="radio" name="trf_m" value="pred"' + (ST.mode === 'pred' ? ' checked' : '') + '> ' + B('按星期和时间查看路况：', 'Traffic at day and time:', ' ') + '</label>';

      h += '<div class="trf-ctrl' + (ST.mode === 'live' ? ' dis' : '') + '">';
      // Day selector
      h += '<div class="trf-row"><span class="trf-lbl">' + B('星期：', 'Day:', ' ') + '</span><select id="trf-day">';
      for (var d = 0; d < 7; d++) {
        h += '<option value="' + d + '"' + (d === ST.day ? ' selected' : '') + '>' + esc(LANG.t(DAYS_ZH[d], DAYS_EN[d])) + '</option>';
      }
      h += '</select></div>';

      // Time slider (genuine 2008 Google Maps horizontal tick track + crisp vertical thumb + blue arrows)
      h += '<div class="trf-row trf-row-sl"><span class="trf-lbl">' + B('时间：', 'Time:', ' ') + '</span>';
      h += '<div class="trf-slwrap">';
      h += '<button type="button" class="trf-arr" id="trf-prev" title="-15 min"><i class="gm-trf-al"></i></button>';
      h += '<div class="trf-slcol"><div class="trf-track" id="trf-track"><div class="trf-bar"></div>';
      for (var tm = MIN_M; tm <= MAX_M; tm += 60) {
        h += '<i class="trf-tk" style="left:' + pctOfMins(tm).toFixed(2) + '%"></i>';
      }
      h += '<div class="trf-thumb" id="trf-thumb" style="left:' + pctOfMins(ST.mins).toFixed(2) + '%"></div></div>';
      // Exact 8a  12p  5p scale labels positioned directly under their exact hour tick marks
      h += '<div class="trf-tscale">' +
        '<span style="left:' + pctOfMins(480).toFixed(1) + '%">8a</span>' +
        '<span style="left:' + pctOfMins(720).toFixed(1) + '%">12p</span>' +
        '<span style="left:' + pctOfMins(1020).toFixed(1) + '%">5p</span>' +
        '</div></div>';
      h += '<button type="button" class="trf-arr" id="trf-next" title="+15 min"><i class="gm-trf-ar"></i></button>';
      h += '</div></div>';
      h += '</div>'; // .trf-ctrl
      h += '<div class="trf-note">' + B('（数据基于历史路况预测）', '(Data is predicted based on past conditions)', ' ') + '</div>';
      h += '</div>';
    }

    tbox.innerHTML = h;
    bindBoxEvents();
  }

  function updateSliderFromEvent(e, track) {
    var rect = track.getBoundingClientRect();
    var p = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    var raw = MIN_M + p * (MAX_M - MIN_M);
    var snapped = Math.round(raw / STEP_M) * STEP_M;
    snapped = Math.max(MIN_M, Math.min(MAX_M, snapped));
    if (snapped !== ST.mins || ST.mode !== 'pred') {
      ST.mode = 'pred';
      ST.mins = snapped;
      var th = document.getElementById('trf-thumb');
      if (th) th.style.left = pctOfMins(ST.mins).toFixed(2) + '%';
      var ttl = tbox.querySelector('.trf-title');
      if (ttl) ttl.innerHTML = B(DAYS_ZH[ST.day] + ' ' + fmtTimeZh(ST.mins), DAYS_EN[ST.day] + ' ' + fmtTimeEn(ST.mins), ' ');
      render();
    }
  }

  function bindBoxEvents() {
    var tgl = document.getElementById('trf-tgl');
    if (tgl) {
      tgl.onclick = function (e) {
        e.preventDefault();
        ST.expanded = !ST.expanded;
        renderBox();
      };
    }
    tbox.querySelectorAll('input[name="trf_m"]').forEach(function (rad) {
      rad.onchange = function () {
        ST.mode = rad.value;
        if (ST.mode === 'pred' && S.info && String(S.info.id).indexOf('_trf_') === 0) closeInfo();
        renderBox();
        render();
      };
    });
    var daySel = document.getElementById('trf-day');
    if (daySel) {
      daySel.onchange = function () {
        ST.mode = 'pred';
        ST.day = +daySel.value;
        renderBox();
        render();
      };
    }
    var prevB = document.getElementById('trf-prev'), nextB = document.getElementById('trf-next');
    if (prevB) {
      prevB.onclick = function () {
        ST.mode = 'pred';
        ST.mins = Math.max(MIN_M, ST.mins - STEP_M);
        renderBox(); render();
      };
    }
    if (nextB) {
      nextB.onclick = function () {
        ST.mode = 'pred';
        ST.mins = Math.min(MAX_M, ST.mins + STEP_M);
        renderBox(); render();
      };
    }
    var track = document.getElementById('trf-track');
    if (track) {
      var dragging = false;
      track.addEventListener('mousedown', function (e) {
        e.preventDefault();
        dragging = true;
        updateSliderFromEvent(e, track);
        function onMove(ev) { if (dragging) updateSliderFromEvent(ev, track); }
        function onUp() { dragging = false; window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); renderBox(); }
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      });
    }
  }

  if (tbtn) {
    tbtn.onclick = function (e) {
      e.stopPropagation();
      // Close #moremenu if open
      var mm = document.getElementById('moremenu'), mb = document.getElementById('morebtn');
      if (mm && !mm.hidden) { mm.hidden = true; if (mb) mb.classList.remove('sel'); }
      setTraffic(!S.opt.traffic);
    };
  }
  if (tbox) {
    tbox.addEventListener('click', function (e) { e.stopPropagation(); });
    tbox.addEventListener('mousedown', function (e) { e.stopPropagation(); });
  }

  // Re-render Traffic widget cleanly when user switches Language (both / zh / en)
  if (window.LANG && LANG.set) {
    var _origSet2 = LANG.set;
    LANG.set = function (m) {
      _origSet2(m);
      if (S.opt.traffic) renderBox();
    };
  }

  initGeo();

  window.GM09T = {
    drawRoads: drawRoads,
    drawIcons: drawIcons,
    hit: hitTestIcon,
    onMapClick: onMapClick,
    setTraffic: setTraffic,
    setState: function (o) {
      if (o.mode) ST.mode = o.mode;
      if (o.expanded != null) ST.expanded = !!o.expanded;
      if (o.day != null) ST.day = o.day;
      if (o.mins != null) ST.mins = o.mins;
      if (S.opt.traffic) renderBox();
      render();
    },
    getState: function () { return { on: S.opt.traffic, mode: ST.mode, expanded: ST.expanded, day: ST.day, mins: ST.mins }; }
  };
})();
