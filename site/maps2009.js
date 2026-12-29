// maps2009.js — Late-2009 Google Maps "Get Directions" (Suggested Routes + Turn-by-Turn)
// and "More..." Overlay Layers (Photos / Videos / Wikipedia) with genuine 2009 assets.
(function () {
  var DATA = window.GM09_DATA || { sprites: {}, photos: [], videos: [], wiki: [] };
  var IMG_CS = new Image(), IMG_GA = new Image(), IMG_GB = new Image();
  var PHOTO_IMGS = {};
  if (DATA.sprites.cs) { IMG_CS.onload = function () { if (S.opt.videos || S.opt.wikipedia) render(); }; IMG_CS.src = DATA.sprites.cs; }
  if (DATA.sprites.greenA) { IMG_GA.onload = function () { if (DIR.active) render(); }; IMG_GA.src = DATA.sprites.greenA; }
  if (DATA.sprites.greenB) { IMG_GB.onload = function () { if (DIR.active) render(); }; IMG_GB.src = DATA.sprites.greenB; }

  // Project lon/lat to map space [x, y]
  function proj(lon, lat) {
    if (D.projFwd) return D.projFwd([lon, lat]);
    return [0, 0];
  }

  // Pre-project overlay markers
  function initMarkers() {
    DATA.photos.forEach(function (p) {
      var xy = proj(p.lon, p.lat); p.x = xy[0]; p.y = xy[1];
      var im = new Image();
      im.onload = function () { if (S.opt.photos) render(); };
      im.src = p.sq;
      PHOTO_IMGS[p.id] = im;
    });
    DATA.videos.forEach(function (v) { var xy = proj(v.lon, v.lat); v.x = xy[0]; v.y = xy[1]; });
    DATA.wiki.forEach(function (w) { var xy = proj(w.lon, w.lat); w.x = xy[0]; w.y = xy[1]; });
  }

  // =========================================================================
  // PART 1: NORTH AMERICA 2009 ROAD GRAPH (for Get Directions)
  // Passable highway corridors across active territories; disconnected across
  // Radio Silence interior, Gilead cordon, and Millington/Memphis cut-off.
  // =========================================================================
  var NODES = {
    dry: { en:'Dry Falls, WA', zh:'哥伦比亚大瀑布群, WA', lon:-119.364385, lat:47.606672, st:'WA', street:'WA-17 N' },
    // Pacific Coast & West (USG / Jefferson / Cascadia / Lincoln / Deseret / BC-AB)
    sd:  { en: 'San Diego, CA', zh: '圣迭戈, CA', lon: -117.16, lat: 32.72, st: 'CA', street: 'Broadway' },
    la:  { en: 'Los Angeles, CA', zh: '洛杉矶, CA', lon: -118.24, lat: 34.05, st: 'CA', street: 'W Temple St' },
    slo: { en: 'San Luis Obispo, CA', zh: '圣路易斯奥比斯波, CA', lon: -120.66, lat: 35.28, st: 'CA', street: 'Marsh St' },
    bak: { en: 'Bakersfield, CA', zh: '贝克斯菲尔德, CA', lon: -119.02, lat: 35.37, st: 'CA', street: 'Truxtun Ave' },
    fres:{ en: 'Fresno, CA', zh: '弗雷斯诺, CA', lon: -119.79, lat: 36.74, st: 'CA', street: 'Tulare St' },
    sj:  { en: 'San Jose, CA', zh: '圣何塞, CA', lon: -121.89, lat: 37.34, st: 'CA', street: 'W Santa Clara St' },
    sf:  { en: 'San Francisco, CA', zh: '旧金山, CA', lon: -122.42, lat: 37.77, st: 'CA', street: 'Market St' },
    stk: { en: 'Stockton, CA', zh: '斯托克顿, CA', lon: -121.29, lat: 37.96, st: 'CA', street: 'E Weber Ave' },
    sac: { en: 'Sacramento, CA', zh: '萨克拉门托, CA', lon: -121.49, lat: 38.58, st: 'CA', street: 'Capitol Mall' },
    rno: { en: 'Reno, NV', zh: '里诺, NV', lon: -119.81, lat: 39.53, st: 'NV', street: 'E 2nd St' },
    red: { en: 'Redding, CA', zh: '雷丁, CA', lon: -122.39, lat: 40.59, st: 'CA', street: 'Cypress Ave' },
    eur: { en: 'Eureka, CA', zh: '尤里卡, CA', lon: -124.16, lat: 40.80, st: 'CA', street: '5th St' },
    yrk: { en: 'Yreka, CA', zh: '怀里卡, CA', lon: -122.63, lat: 41.73, st: 'CA', street: 'W Miner St' },
    med: { en: 'Medford, OR', zh: '梅德福, OR', lon: -122.87, lat: 42.33, st: 'OR', street: 'E Main St' },
    klm: { en: 'Klamath Falls, OR', zh: '克拉马斯福尔斯, OR', lon: -121.78, lat: 42.22, st: 'OR', street: 'Main St' },
    eug: { en: 'Eugene, OR', zh: '尤金, OR', lon: -123.09, lat: 44.05, st: 'OR', street: 'Franklin Blvd' },
    bnd: { en: 'Bend, OR', zh: '本德, OR', lon: -121.31, lat: 44.06, st: 'OR', street: 'NE 3rd St' },
    pdx: { en: 'Portland, OR', zh: '波特兰, OR', lon: -122.68, lat: 45.52, st: 'OR', street: 'SW Broadway' },
    sea: { en: 'Seattle, WA', zh: '西雅图, WA', lon: -122.33, lat: 47.61, st: 'WA', street: '4th Ave' },
    yak: { en: 'Yakima, WA', zh: '亚基马, WA', lon: -120.51, lat: 46.60, st: 'WA', street: 'E Yakima Ave' },
    spk: { en: 'Spokane, WA', zh: '斯波坎, WA', lon: -117.43, lat: 47.66, st: 'WA', street: 'W Riverside Ave' },
    boi: { en: 'Boise, ID', zh: '博伊西, ID', lon: -116.20, lat: 43.62, st: 'ID', street: 'W Front St' },
    slc: { en: 'Salt Lake City, UT', zh: '盐湖城, UT', lon: -111.89, lat: 40.76, st: 'UT', street: 'State St' },
    mnt: { en: 'Manti, DS', zh: '曼泰, DS', lon: -111.64, lat: 39.27, st: 'DS', street: 'N Main St' },
    lv:  { en: 'Las Vegas, NV', zh: '拉斯维加斯, NV', lon: -115.14, lat: 36.17, st: 'NV', street: 'Fremont St' },
    phx: { en: 'Phoenix, AZ', zh: '凤凰城, AZ', lon: -112.07, lat: 33.45, st: 'AZ', street: 'W Washington St' },
    tuc: { en: 'Tucson, AZ', zh: '图森, AZ', lon: -110.93, lat: 32.22, st: 'AZ', street: 'W Congress St' },
    lc:  { en: 'Las Cruces, NM', zh: '拉斯克鲁塞斯, NM', lon: -106.76, lat: 32.32, st: 'NM', street: 'N Main St' },
    elp: { en: 'El Paso, TX', zh: '埃尔帕索, TX', lon: -106.49, lat: 31.76, st: 'TX', street: 'N Mesa St' },
    abq: { en: 'Albuquerque, NM', zh: '阿尔伯克基, NM', lon: -106.65, lat: 35.08, st: 'NM', street: 'Central Ave NW' },
    gtf: { en: 'Great Falls, MT', zh: '大瀑布城, MT', lon: -111.30, lat: 47.50, st: 'MT', street: 'Central Ave' },
    shr: { en: 'Sheridan, WY', zh: '谢里登, WY', lon: -106.96, lat: 44.80, st: 'WY', street: 'N Main St' },
    tij: { en: 'Tijuana, BC', zh: '蒂华纳, BC', lon: -117.04, lat: 32.51, st: 'BC', street: 'Av. Revolución' },

    // Texas / Sequoyah / Mexico
    sat: { en: 'San Antonio, TX', zh: '圣安东尼奥, TX', lon: -98.49, lat: 29.42, st: 'TX', street: 'E Houston St' },
    aus: { en: 'Austin, TX', zh: '奥斯汀, TX', lon: -97.74, lat: 30.27, st: 'TX', street: 'Congress Ave' },
    dal: { en: 'Dallas, TX', zh: '达拉斯, TX', lon: -96.80, lat: 32.78, st: 'TX', street: 'Main St' },
    hou: { en: 'Houston, TX', zh: '休斯敦, TX', lon: -95.37, lat: 29.76, st: 'TX', street: 'Texas Ave' },
    cc:  { en: 'Corpus Christi, TX', zh: '科珀斯克里斯蒂, TX', lon: -97.40, lat: 27.80, st: 'TX', street: 'N Shoreline Blvd' },
    lrd: { en: 'Laredo, TX', zh: '拉雷多, TX', lon: -99.51, lat: 27.53, st: 'TX', street: 'Matamoros St' },
    okc: { en: 'Oklahoma City, OK', zh: '俄克拉何马城, OK', lon: -97.52, lat: 35.47, st: 'OK', street: 'W Main St' },
    tul: { en: 'Tulsa, SQ', zh: '塔尔萨, SQ', lon: -95.99, lat: 36.15, st: 'SQ', street: 'S Main St' },
    mty: { en: 'Monterrey, NL', zh: '蒙特雷, NL', lon: -100.32, lat: 25.69, st: 'NL', street: 'Av. Constitución' },
    mex: { en: 'Mexico City, DF', zh: '墨西哥城, DF', lon: -99.13, lat: 19.43, st: 'DF', street: 'Av. Juárez' },
    gdl: { en: 'Guadalajara, JAL', zh: '瓜达拉哈拉, JAL', lon: -103.35, lat: 20.67, st: 'JAL', street: 'Av. Vallarta' },

    // Canada (Trans-Canada corridor — open)
    van: { en: 'Vancouver, BC', zh: '温哥华, BC', lon: -123.12, lat: 49.28, st: 'BC', street: 'W Georgia St' },
    cal: { en: 'Calgary, AB', zh: '卡尔加里, AB', lon: -114.07, lat: 51.05, st: 'AB', street: '9 Ave SW' },
    wpg: { en: 'Winnipeg, MB', zh: '温尼伯, MB', lon: -97.14, lat: 49.90, st: 'MB', street: 'Portage Ave' },
    tor: { en: 'Toronto, ON', zh: '多伦多, ON', lon: -79.38, lat: 43.65, st: 'ON', street: 'Yonge St' },
    ott: { en: 'Ottawa, ON', zh: '渥太华, ON', lon: -75.70, lat: 45.42, st: 'ON', street: 'Wellington St' },
    mtl: { en: 'Montréal, QC', zh: '蒙特利尔, QC', lon: -73.57, lat: 45.50, st: 'QC', street: 'Rue Sainte-Catherine' },

    // Southeast / Appalachia / Florida local cluster
    mia: { en: 'Miami, FL', zh: '迈阿密, FL', lon: -80.19, lat: 25.76, st: 'FL', street: 'Flagler St' },
    tpa: { en: 'Tampa, FL', zh: '坦帕, FL', lon: -82.46, lat: 27.95, st: 'FL', street: 'E Kennedy Blvd' },
    jax: { en: 'Jacksonville, FL', zh: '杰克逊维尔, FL', lon: -81.66, lat: 30.33, st: 'FL', street: 'W Bay St' },
    tlh: { en: 'Tallahassee, FL', zh: '塔拉哈西, FL', lon: -84.28, lat: 30.44, st: 'FL', street: 'S Monroe St' },
    atl: { en: 'Atlanta, GA', zh: '亚特兰大, GA', lon: -84.39, lat: 33.75, st: 'GA', street: 'Peachtree St' },
    bhm: { en: 'Birmingham, AL', zh: '伯明翰, AL', lon: -86.80, lat: 33.52, st: 'AL', street: '20th St N' },
    knx: { en: 'Knoxville, TN', zh: '诺克斯维尔, TN', lon: -83.92, lat: 35.96, st: 'TN', street: 'S Gay St' },
    jcy: { en: 'Johnson City, FR', zh: '约翰逊城, FR', lon: -82.35, lat: 36.31, st: 'FR', street: 'E Main St' },
    roa: { en: 'Roanoke, VA', zh: '罗阿诺克, VA', lon: -79.94, lat: 37.27, st: 'VA', street: 'Campbell Ave SW' },
    clt: { en: 'Charlotte, NC', zh: '夏洛特, NC', lon: -80.84, lat: 35.23, st: 'NC', street: 'S Tryon St' },
    rdu: { en: 'Raleigh, NC', zh: '罗利, NC', lon: -78.64, lat: 35.78, st: 'NC', street: 'Fayetteville St' },
    nsh: { en: 'Nashville, TN', zh: '纳什维尔, TN', lon: -86.78, lat: 36.16, st: 'TN', street: 'Broadway' },
    crw: { en: 'Charleston, WV', zh: '查尔斯顿, WV', lon: -81.63, lat: 38.35, st: 'WV', street: 'Capitol St' },

    // Disconnected / cut-off cities (recognized by geocoder, intentionally isolated so routing returns authentic 2009 Google Maps "We could not calculate directions between A and B.")
    bos: { en: 'Boston, MA', zh: '波士顿, MA', lon: -71.06, lat: 42.36, st: 'MA', street: 'Tremont St' },
    nyc: { en: 'New York, NY', zh: '纽约, NY', lon: -74.00, lat: 40.71, st: 'NY', street: 'Broadway' },
    phl: { en: 'Philadelphia, PA', zh: '费城, PA', lon: -75.17, lat: 39.95, st: 'PA', street: 'Market St' },
    dc:  { en: 'Washington, DC', zh: '华盛顿, DC', lon: -77.04, lat: 38.90, st: 'DC', street: 'Pennsylvania Ave NW' },
    chi: { en: 'Chicago, IL', zh: '芝加哥, IL', lon: -87.63, lat: 41.88, st: 'IL', street: 'S Michigan Ave' },
    det: { en: 'Detroit, MI', zh: '底特律, MI', lon: -83.05, lat: 42.33, st: 'MI', street: 'Woodward Ave' },
    msp: { en: 'Minneapolis, MN', zh: '明尼阿波利斯, MN', lon: -93.27, lat: 44.98, st: 'MN', street: 'Hennepin Ave' },
    den: { en: 'Denver, CO', zh: '丹佛, CO', lon: -104.99, lat: 39.74, st: 'CO', street: '16th St' },
    kc:  { en: 'Kansas City, MO', zh: '堪萨斯城, MO', lon: -94.58, lat: 39.10, st: 'MO', street: 'Main St' },
    stl: { en: 'St. Louis, MO', zh: '圣路易斯, MO', lon: -90.20, lat: 38.63, st: 'MO', street: 'Market St' },
    mem: { en: 'Memphis, TN', zh: '孟菲斯, TN', lon: -90.05, lat: 35.15, st: 'TN', street: 'Beale St' },
    nola:{ en: 'New Orleans, LA', zh: '新奥尔良, LA', lon: -90.07, lat: 29.95, st: 'LA', street: 'Canal St' },
    oma: { en: 'Omaha, NE', zh: '奥马哈, NE', lon: -95.94, lat: 41.26, st: 'NE', street: 'Dodge St' },
    cmh: { en: 'Columbus, OH', zh: '哥伦布, OH', lon: -83.00, lat: 39.96, st: 'OH', street: 'N High St' },
    pit: { en: 'Pittsburgh, PA', zh: '匹兹堡, PA', lon: -79.99, lat: 40.44, st: 'PA', street: 'Liberty Ave' },
    anc: { en: 'Anchorage, AK', zh: '安克雷奇, AK', lon: -149.90, lat: 61.22, st: 'AK', street: 'W 4th Ave' },
    hnl: { en: 'Honolulu, HI', zh: '檀香山, HI', lon: -157.86, lat: 21.31, st: 'HI', street: 'S King St' },
    mqt: { en: 'Marquette, MI', zh: '马凯特, MI', lon: -87.40, lat: 46.55, st: 'MI', street: 'W Washington St' },
  };

  // [u, v, roadName, miles, mins, isHighway, isToll, intermediateWaypoints[[lon,lat],...]]
  var EDGES = [
    ['spk','dry','US-2 / WA-17',108,124,false,false,[[-117.66,47.65],[-118.15,47.66],[-118.69,47.76],[-118.98,47.76],[-119.29,47.62],[-119.35,47.63]]],
    ['sea','dry','I-90 / WA-28 / WA-17',208,222,true,false,[[-121.41,47.42],[-120.55,47.00],[-119.98,46.95],[-119.85,47.23],[-119.55,47.32],[-119.49,47.39],[-119.45,47.48],[-119.37,47.58]]],
    // California & West Coast
    ['tij', 'sd',  'I-5', 18, 25, true, false, []],
    ['sd',  'la',  'I-5', 120, 118, true, false, [[-117.38, 33.19], [-117.75, 33.65]]],
    ['sd',  'phx', 'CA-86 / I-10', 402, 378, true, false, [[-116.50, 32.82], [-116.47, 33.32], [-116.41, 33.77], [-116.17, 33.84], [-115.47, 33.72], [-114.51, 33.61], [-112.76, 32.95]]],
    ['la',  'bak', 'I-5', 112, 114, true, false, [[-118.61, 34.49], [-118.88, 34.88]]],
    ['la',  'slo', 'US-101', 190, 198, false, false, [[-119.29, 34.28], [-119.70, 34.42], [-120.43, 34.95]]],
    ['slo', 'sj',  'US-101', 185, 185, false, false, [[-120.69, 35.63], [-121.12, 36.21], [-121.65, 36.68]]],
    ['sj',  'sf',  'US-101', 48, 52, true, false, [[-122.14, 37.44], [-122.32, 37.56]]],
    ['sj',  'stk', 'I-580 / I-205', 69, 76, true, false, [[-121.77, 37.68], [-121.43, 37.74]]],
    ['bak', 'fres','CA-99', 109, 108, false, false, [[-119.34, 36.07], [-119.35, 36.33]]],
    ['bak', 'stk', 'I-5', 238, 215, true, false, [[-119.86, 35.98], [-120.62, 36.68], [-121.08, 37.29]]],
    ['fres','stk', 'CA-99', 125, 124, false, false, [[-120.48, 37.30], [-120.99, 37.64]]],
    ['fres','sj',  'CA-152', 150, 155, false, false, [[-120.85, 37.06], [-121.57, 37.01]]],
    ['stk', 'sac', 'I-5', 48, 49, true, false, [[-121.38, 38.24]]],
    ['stk', 'sac', 'CA-99', 49, 55, false, false, [[-121.27, 38.13], [-121.37, 38.41]]],
    ['sf',  'sac', 'I-80', 88, 92, true, true, [[-122.27, 37.81], [-122.13, 38.10], [-121.98, 38.35]]],
    ['sf',  'eur', 'US-101', 272, 305, false, true, [[-122.71, 38.44], [-123.21, 39.15], [-123.72, 40.09]]],
    ['sac', 'rno', 'I-80', 132, 138, true, false, [[-121.07, 38.90], [-120.33, 39.32]]],
    ['sac', 'red', 'I-5', 162, 152, true, false, [[-122.19, 39.15], [-122.24, 39.93], [-122.24, 40.18]]],
    ['sac', 'red', 'CA-99', 166, 174, false, false, [[-121.62, 39.14], [-121.84, 39.73]]],
    ['red', 'eur', 'CA-299', 146, 178, false, false, [[-122.94, 40.73], [-123.63, 40.94]]],
    ['red', 'yrk', 'I-5', 97, 94, true, false, [[-122.36, 41.05], [-122.31, 41.31]]],
    ['red', 'klm', 'US-97', 142, 156, false, false, [[-122.31, 41.42], [-121.92, 41.96]]],
    ['eur', 'med', 'US-199', 173, 210, false, false, [[-124.20, 41.76], [-123.65, 42.16], [-123.33, 42.44]]],
    ['yrk', 'med', 'I-5', 52, 54, true, false, [[-122.63, 42.02], [-122.71, 42.19]]],
    ['med', 'eug', 'I-5', 167, 162, true, false, [[-123.33, 42.44], [-123.34, 43.22]]],
    ['med', 'klm', 'OR-140', 77, 92, false, false, [[-122.34, 42.36]]],
    ['klm', 'bnd', 'US-97', 138, 148, false, false, [[-121.79, 43.23], [-121.50, 43.67]]],
    ['eug', 'pdx', 'I-5', 111, 108, true, false, [[-123.09, 44.63], [-123.03, 44.94]]],
    ['bnd', 'pdx', 'US-26', 163, 195, false, false, [[-121.70, 45.28], [-122.26, 45.40]]],
    ['bnd', 'yak', 'US-97', 208, 224, false, false, [[-121.14, 44.63], [-120.82, 45.67]]],
    ['pdx', 'sea', 'I-5', 174, 176, true, false, [[-122.91, 46.14], [-122.90, 47.04], [-122.44, 47.25]]],
    ['pdx', 'yak', 'I-84 / US-97', 184, 196, true, false, [[-121.52, 45.71], [-120.82, 45.67]]],
    ['pdx', 'boi', 'I-84', 431, 412, true, false, [[-121.18, 45.60], [-118.79, 45.67], [-117.83, 44.78], [-116.96, 44.03]]],
    ['sea', 'van', 'I-5 / BC-99', 143, 158, true, false, [[-122.20, 48.00], [-122.48, 48.75], [-122.75, 49.00]]],
    ['sea', 'yak', 'I-90 / I-82', 142, 142, true, false, [[-121.41, 47.42], [-120.55, 47.00]]],
    ['yak', 'spk', 'I-90', 200, 194, true, false, [[-119.28, 47.13], [-118.37, 47.13]]],
    ['spk', 'boi', 'US-95', 386, 445, false, false, [[-117.02, 46.42], [-116.12, 45.93], [-116.10, 44.91]]],
    ['spk', 'gtf', 'I-90 / US-287', 367, 365, true, false, [[-116.78, 47.68], [-114.00, 46.87], [-112.03, 46.60]]],
    ['rno', 'slc', 'I-80', 518, 465, true, false, [[-119.25, 39.59], [-118.77, 39.93], [-118.49, 40.28], [-117.74, 40.97], [-115.76, 40.83], [-114.04, 40.74]]],
    ['rno', 'lv',  'US-95', 449, 448, false, false, [[-118.63, 38.52], [-117.23, 38.07], [-116.76, 36.91]]],
    ['boi', 'slc', 'I-84', 340, 315, true, false, [[-114.46, 42.56], [-112.83, 42.06], [-111.97, 41.22]]],
    ['la',  'lv',  'I-15', 270, 260, true, false, [[-117.29, 34.11], [-117.02, 34.90], [-116.07, 35.27]]],
    ['lv',  'slc', 'I-15', 421, 382, true, false, [[-113.58, 37.10], [-113.06, 37.68], [-112.63, 38.28], [-111.66, 40.23]]],
    ['slc', 'mnt', 'I-15 / US-89', 124, 130, false, false, [[-111.66, 40.23], [-111.84, 39.71]]],
    ['la',  'phx', 'I-10', 372, 342, true, false, [[-116.55, 33.83], [-114.60, 33.61], [-113.34, 33.65]]],
    ['lv',  'phx', 'US-93', 297, 305, false, false, [[-114.05, 35.19], [-112.73, 33.97]]],
    ['phx', 'tuc', 'I-10', 116, 112, true, false, [[-111.75, 32.88]]],
    ['tuc', 'lc',  'I-10', 274, 248, true, false, [[-109.83, 32.25], [-108.71, 32.35], [-107.76, 32.27]]],
    ['lc',  'elp', 'I-10', 46, 48, true, false, []],
    ['lc',  'abq', 'I-25', 224, 210, true, false, [[-107.25, 33.13], [-106.89, 34.06]]],
    ['phx', 'abq', 'I-40', 465, 440, true, false, [[-111.65, 35.20], [-110.16, 34.91], [-108.74, 35.53]]],
    ['slc', 'gtf', 'I-15', 562, 515, true, false, [[-112.45, 42.87], [-112.03, 43.49], [-112.53, 46.00]]],
    ['gtf', 'shr', 'I-90', 348, 330, true, false, [[-110.45, 46.44], [-108.50, 45.78]]],
    ['gtf', 'cal', 'I-15 / AB-2', 318, 310, true, false, [[-111.96, 48.99], [-112.83, 49.69]]],

    // Texas / Sequoyah / Mexico
    ['elp', 'sat', 'I-10', 551, 492, true, false, [[-104.83, 31.04], [-102.88, 30.89], [-100.64, 30.57]]],
    ['elp', 'dal', 'I-20', 635, 570, true, false, [[-103.50, 31.42], [-102.08, 31.99], [-99.73, 32.45]]],
    ['sat', 'aus', 'I-35', 80, 82, true, false, [[-98.12, 29.70], [-97.94, 29.88]]],
    ['sat', 'hou', 'I-10', 197, 186, true, false, [[-97.45, 29.67], [-96.54, 29.71]]],
    ['sat', 'cc',  'I-37', 143, 138, true, false, [[-98.11, 28.43]]],
    ['sat', 'lrd', 'I-35', 156, 148, true, false, [[-99.10, 28.67]]],
    ['aus', 'dal', 'I-35', 195, 190, true, false, [[-97.34, 31.10], [-97.15, 31.55]]],
    ['aus', 'dal', 'US-281 / US-67', 216, 232, false, false, [[-98.27, 30.76], [-98.20, 32.22]]],
    ['aus', 'hou', 'US-290', 165, 174, false, false, [[-96.93, 30.18], [-96.39, 30.16]]],
    ['dal', 'hou', 'I-45', 239, 224, true, false, [[-96.47, 32.09], [-95.55, 30.72]]],
    ['cc',  'hou', 'US-59', 210, 206, false, false, [[-97.00, 28.80], [-96.10, 29.31]]],
    ['cc',  'lrd', 'US-59', 142, 146, false, false, [[-98.24, 27.75]]],
    ['dal', 'okc', 'I-35', 206, 196, true, false, [[-97.13, 33.21], [-97.14, 34.17]]],
    ['okc', 'tul', 'I-44', 107, 102, true, true, [[-96.65, 35.80]]],
    ['dal', 'tul', 'US-75', 257, 260, false, false, [[-96.61, 33.64], [-96.14, 34.93]]],
    ['lrd', 'mty', 'MEX-85D', 141, 152, true, true, [[-99.95, 26.55]]],
    ['mty', 'mex', 'MEX-57D', 563, 560, true, true, [[-100.99, 25.42], [-100.98, 22.15], [-100.39, 20.59]]],
    ['mex', 'gdl', 'MEX-15D', 336, 330, true, true, [[-101.19, 19.70], [-102.28, 20.21]]],

    // Canada Trans-Canada corridor
    ['van', 'cal', 'Trans-Canada Hwy / BC-1', 604, 625, true, false, [[-120.33, 50.68], [-118.20, 51.00], [-115.57, 51.18]]],
    ['cal', 'wpg', 'Trans-Canada Hwy / Hwy 1', 825, 765, true, false, [[-110.68, 50.04], [-104.62, 50.45], [-99.95, 49.85]]],
    ['wpg', 'tor', 'Trans-Canada Hwy / ON-17', 1295, 1340, false, false, [[-89.25, 48.38], [-84.33, 46.52], [-80.99, 46.49]]],
    ['tor', 'ott', 'ON-401 E & ON-416 N', 280, 275, true, false, [[-77.38, 44.16], [-76.49, 44.23], [-75.64, 44.72]]],
    ['tor', 'ott', 'ON-7 E', 248, 282, false, false, [[-78.32, 44.30], [-76.25, 44.90]]],
    ['ott', 'mtl', 'ON-417 E / A-40 E', 124, 128, true, false, [[-74.60, 45.45]]],
    ['tor', 'mtl', 'ON-401 E / A-20 E', 336, 318, true, false, [[-77.38, 44.16], [-76.49, 44.23], [-74.73, 45.02]]],

    // Southeast / Florida / Appalachia cluster
    ['mia', 'tpa', 'I-75', 280, 262, true, true, [[-81.79, 26.14], [-82.53, 27.34]]],
    ['mia', 'jax', 'I-95', 347, 315, true, false, [[-80.05, 26.71], [-80.68, 28.08], [-81.02, 29.21]]],
    ['tpa', 'jax', 'I-75 / US-301', 199, 198, true, false, [[-82.14, 29.19], [-82.32, 29.65]]],
    ['tpa', 'tlh', 'US-19 / US-98', 275, 290, false, false, [[-82.58, 28.89], [-83.58, 30.11]]],
    ['jax', 'tlh', 'I-10', 166, 155, true, false, [[-82.64, 30.19], [-83.41, 30.47]]],
    ['jax', 'atl', 'I-75', 346, 320, true, false, [[-83.28, 30.83], [-83.63, 32.84]]],
    ['tlh', 'atl', 'US-27 / I-75', 260, 268, false, false, [[-84.16, 31.58], [-83.63, 32.84]]],
    ['atl', 'bhm', 'I-20', 147, 140, true, false, [[-85.83, 33.66]]],
    ['atl', 'knx', 'I-75', 213, 206, true, false, [[-85.31, 35.05]]],
    ['atl', 'clt', 'I-85', 245, 232, true, false, [[-82.40, 34.85]]],
    ['bhm', 'nsh', 'I-65', 191, 182, true, false, [[-86.95, 34.77]]],
    ['nsh', 'knx', 'I-40', 180, 172, true, false, [[-85.50, 36.16]]],
    ['knx', 'jcy', 'I-81', 105, 102, true, false, [[-83.29, 36.21]]],
    ['knx', 'clt', 'I-40 / US-321', 235, 238, true, false, [[-82.55, 35.60], [-81.34, 35.73]]],
    ['jcy', 'roa', 'I-81', 164, 156, true, false, [[-81.08, 36.95]]],
    ['jcy', 'clt', 'US-321', 132, 152, false, false, [[-81.67, 36.22], [-81.34, 35.73]]],
    ['clt', 'rdu', 'I-85 / I-40', 167, 162, true, false, [[-80.24, 36.10], [-79.79, 36.07]]],
    ['roa', 'crw', 'I-64 / I-77', 176, 182, true, true, [[-80.45, 37.80], [-81.19, 37.78]]],
  ];

  // Build adjacency list
  var ADJ = {};
  Object.keys(NODES).forEach(function (k) { ADJ[k] = []; });
  EDGES.forEach(function (e, idx) {
    var u = e[0], v = e[1], road = e[2], mi = e[3], min = e[4], hwy = e[5], toll = e[6], wps = e[7];
    ADJ[u].push({ to: v, road: road, mi: mi, min: min, hwy: hwy, toll: toll, wps: wps, id: idx });
    ADJ[v].push({ to: u, road: road, mi: mi, min: min, hwy: hwy, toll: toll, wps: wps.slice().reverse(), id: idx });
  });

  // Alias map (cities + factions -> node id)
  function resolvePlace(raw) {
    var q = (raw || '').trim().toLowerCase().replace(/[,.\s]+/g, ' ').trim();
    if (!q) return null;
    if (window.Coulee && Coulee.find(raw) >= 0) return {id:'dry', node:NODES.dry, label:LANG.t(NODES.dry.zh,NODES.dry.en)};
    // Exact or partial match on NODES
    var best = null, score = 0;
    Object.keys(NODES).forEach(function (k) {
      var n = NODES[k];
      var en = n.en.toLowerCase(), enShort = en.split(',')[0], zh = n.zh.toLowerCase(), zhShort = zh.split(',')[0];
      var s = 0;
      if (q === en || q === enShort || q === zh || q === zhShort || q === k) s = 100;
      else if (enShort.indexOf(q) === 0 || zhShort.indexOf(q) === 0) s = 80;
      else if (en.indexOf(q) >= 0 || zh.indexOf(q) >= 0) s = 60;
      else if (q.indexOf(enShort) >= 0 && enShort.length >= 4) s = 70;
      else if (q.indexOf(zhShort) >= 0 && zhShort.length >= 2) s = 70;
      if (s > score) { score = s; best = k; }
    });
    if (best) return { id: best, node: NODES[best], label: LANG.t(NODES[best].zh, NODES[best].en) };
    // Try faction names -> map to their capital city node!
    var fMap = {
      usg: 'sac', gilead: 'bos', jefferson: 'yrk', lincoln: 'spk', cascadia: 'pdx',
      dst: 'mnt', lds: 'slc', texas: 'aus', sequoyah: 'tul', frk: 'jcy', agg: 'knx',
      frc: 'tpa', fla: 'tlh', sbc: 'nsh', mcs: 'clt', mxo: 'lc', usg_elp: 'elp',
      usg_stx: 'cc', usg_ak: 'anc', usg_hi: 'hnl', sup: 'mqt', abs: 'shr', dwg: 'chi', wvbc: 'crw'
    };
    if (D.meta && D.meta.factions) {
      for (var i = 0; i < D.meta.factions.length; i++) {
        var f = D.meta.factions[i];
        var hay = (f.zh + ' ' + f.en + ' ' + (f.capital_zh || '') + ' ' + (f.capital_en || '')).toLowerCase();
        if (hay.indexOf(q) >= 0 && fMap[f.id]) {
          var nid = fMap[f.id];
          return { id: nid, node: NODES[nid], label: LANG.t(NODES[nid].zh, NODES[nid].en) };
        }
      }
    }
    // Check D.cities fallback (for disconnected smaller cities)
    if (D.cities) {
      for (var j = 0; j < D.cities.length; j++) {
        var c = D.cities[j];
        if ((c.en + ' ' + c.zh).toLowerCase().indexOf(q) >= 0) {
          return { id: null, node: { en: c.en, zh: c.zh, lon: c.lon, lat: c.lat }, label: LANG.t(c.zh, c.en) };
        }
      }
    }
    return null;
  }

  function dijkstra(startId, endId, opts, penMap) {
    var dist = {}, prev = {}, used = {};
    Object.keys(NODES).forEach(function (k) { dist[k] = Infinity; });
    dist[startId] = 0;
    while (true) {
      var u = null, best = Infinity;
      Object.keys(dist).forEach(function (k) { if (!used[k] && dist[k] < best) { best = dist[k]; u = k; } });
      if (!u || u === endId) break;
      used[u] = true;
      (ADJ[u] || []).forEach(function (e) {
        if (opts.noTolls && e.toll) return;
        var w = e.min;
        if (opts.noHwy && e.hwy) w *= 4.5;
        if (penMap && penMap[e.id]) w *= penMap[e.id];
        if (dist[u] + w < dist[e.to]) {
          dist[e.to] = dist[u] + w;
          prev[e.to] = { u: u, edge: e };
        }
      });
    }
    if (!prev[endId]) return null;
    var edges = [], cur = endId;
    while (cur !== startId) {
      edges.unshift(prev[cur].edge);
      cur = prev[cur].u;
    }
    return edges;
  }

  function bearingDir(a, b) {
    var dx = b.lon - a.lon, dy = b.lat - a.lat;
    var ang = Math.atan2(dx, dy) * 180 / Math.PI;
    if (ang < 0) ang += 360;
    var dirs = [
      { en: 'north', zh: '北', c: 'N' }, { en: 'northeast', zh: '东北', c: 'NE' },
      { en: 'east', zh: '东', c: 'E' }, { en: 'southeast', zh: '东南', c: 'SE' },
      { en: 'south', zh: '南', c: 'S' }, { en: 'southwest', zh: '西南', c: 'SW' },
      { en: 'west', zh: '西', c: 'W' }, { en: 'northwest', zh: '西北', c: 'NW' }
    ];
    return dirs[Math.round(ang / 45) % 8];
  }

  function fmtDur(mins, mode) {
    if (mode === 'walk') mins = Math.round(mins * 19.5);
    var d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = Math.round(mins % 60);
    if (d > 0) {
      return {
        en: d + (d === 1 ? ' day ' : ' days ') + h + (h === 1 ? ' hour' : ' hours'),
        zh: d + ' 天 ' + h + ' 小时'
      };
    }
    if (h > 0) {
      return {
        en: h + (h === 1 ? ' hour ' : ' hours ') + m + (m === 1 ? ' min' : ' mins'),
        zh: h + ' 小时 ' + m + ' 分钟'
      };
    }
    return { en: m + (m === 1 ? ' min' : ' mins'), zh: m + ' 分钟' };
  }

  function buildRouteObj(startId, endId, edges, mode) {
    var totalMi = 0, totalMin = 0, pts = [], roadMi = {}, hasToll = false;
    var curId = startId;
    var startN = NODES[startId], endN = NODES[endId];
    pts.push(proj(startN.lon, startN.lat));

    // Group consecutive edges on the same road
    var steps = [];
    var d0 = bearingDir(startN, NODES[edges[0].to]);
    steps.push({
      en: 'Head <b>' + d0.en + '</b> on <b>' + startN.street + '</b> toward <b>' + edges[0].road + '</b>',
      zh: '沿 <b>' + startN.street + '</b> 向<b>' + d0.zh + '</b>行驶，前往 <b>' + edges[0].road + '</b>',
      mi: 0.6, noteEn: '', noteZh: ''
    });

    for (var i = 0; i < edges.length; i++) {
      var e = edges[i], uN = NODES[curId], vN = NODES[e.to];
      totalMi += e.mi; totalMin += e.min;
      if (e.toll) hasToll = true;
      roadMi[e.road] = (roadMi[e.road] || 0) + e.mi;
      e.wps.forEach(function (w) { pts.push(proj(w[0], w[1])); });
      pts.push(proj(vN.lon, vN.lat));

      var dir = bearingDir(uN, vN);
      var card = e.road.match(/^I-|US-|CA-|OR-|MEX-|ON-/) ? (' ' + (dir.c.length === 1 ? dir.c : dir.c[0])) : '';
      var roadFull = e.road + (/[NSEW]$/.test(e.road) ? '' : card);
      var crossState = uN.st !== vN.st;
      var noteEn = [];
      var noteZh = [];
      if (e.toll) { noteEn.push('Partial toll road'); noteZh.push('部分收费路段'); }
      if (crossState) {
        var stEn = { FR: 'Franklin', DS: 'Deseret', SQ: 'Sequoyah', CA: 'California', OR: 'Oregon', WA: 'Washington', NV: 'Nevada', UT: 'Utah', ID: 'Idaho', AZ: 'Arizona', NM: 'New Mexico', TX: 'Texas', OK: 'Oklahoma', MT: 'Montana', WY: 'Wyoming', FL: 'Florida', GA: 'Georgia', AL: 'Alabama', TN: 'Tennessee', NC: 'North Carolina', VA: 'Virginia', WV: 'West Virginia', BC: 'British Columbia', AB: 'Alberta', MB: 'Manitoba', ON: 'Ontario', QC: 'Québec', NL: 'Nuevo León', DF: 'Mexico City', JAL: 'Jalisco' };
        var stZh = { FR: '富兰克林州', DS: '德塞雷特州', SQ: '塞阔亚州', CA: '加利福尼亚州', OR: '俄勒冈州', WA: '华盛顿州', NV: '内华达州', UT: '犹他州', ID: '爱达荷州', AZ: '亚利桑那州', NM: '新墨西哥州', TX: '得克萨斯州', OK: '俄克拉何马州', MT: '蒙大拿州', WY: '怀俄明州', FL: '佛罗里达州', GA: '佐治亚州', AL: '亚拉巴马州', TN: '田纳西州', NC: '北卡罗来纳州', VA: '弗吉尼亚州', WV: '西弗吉尼亚州', BC: '不列颠哥伦比亚省', AB: '艾伯塔省', MB: '马尼托巴省', ON: '安大略省', QC: '魁北克省', NL: '新莱昂州', DF: '墨西哥城', JAL: '哈利斯科州' };
        noteEn.push('Entering ' + (stEn[vN.st] || vN.st));
        noteZh.push('进入' + (stZh[vN.st] || stEn[vN.st] || vN.st));
      }
      var verbEn = i === 0 ? 'Merge onto' : (edges[i - 1].road === e.road ? 'Continue on' : 'Take the exit onto');
      var verbZh = i === 0 ? '并入' : (edges[i - 1].road === e.road ? '继续沿' : '驶入');
      steps.push({
        en: verbEn + ' <b>' + roadFull + '</b>' + (i < edges.length - 1 ? ' toward <b>' + vN.en.split(',')[0] + '</b>' : ''),
        zh: verbZh + ' <b>' + roadFull + '</b>' + (i < edges.length - 1 ? '，前往 <b>' + vN.zh.split(',')[0] + '</b>' : ''),
        mi: e.mi,
        noteEn: noteEn.join(' · '),
        noteZh: noteZh.join(' · ')
      });
      curId = e.to;
    }
    steps.push({
      en: 'Take the exit toward <b>' + endN.street + '</b> (' + endN.en + ')',
      zh: '驶出前往 <b>' + endN.street + '</b>（' + endN.zh + '）',
      mi: 0.8, noteEn: '', noteZh: ''
    });

    // Pick headline road name (longest segment road)
    var topRoads = Object.keys(roadMi).sort(function (a, b) { return roadMi[b] - roadMi[a]; });
    var primary = topRoads[0];
    if (topRoads.length > 1 && roadMi[topRoads[1]] > totalMi * 0.25) primary += ' & ' + topRoads[1];
    // Add cardinal suffix to primary if single interstate
    var ovDir = bearingDir(startN, endN);
    if (topRoads.length === 1 && /^(I-|US-|CA-)/.test(primary)) primary += ' ' + ovDir.c[0];

    var km = Math.round(totalMi * 1.60934);
    var dur = fmtDur(totalMin, mode);
    return {
      name: primary,
      mi: Math.round(totalMi),
      km: km,
      min: totalMin,
      durEn: dur.en,
      durZh: dur.zh,
      hasToll: hasToll,
      pts: pts,
      steps: steps,
      sig: edges.map(function (e) { return e.id; }).join(',')
    };
  }

  function findRoutes(startId, endId, opts, mode) {
    var out = [], seen = {};
    var pen = {};
    for (var k = 0; k < 3; k++) {
      var edges = dijkstra(startId, endId, opts, pen);
      if (!edges) break;
      var sig = edges.map(function (e) { return e.id; }).join(',');
      if (!seen[sig]) {
        seen[sig] = true;
        var r = buildRouteObj(startId, endId, edges, mode);
        // Only include reasonable alternates (< 1.55x primary distance)
        if (out.length === 0 || r.mi <= out[0].mi * 1.55) out.push(r);
      }
      edges.forEach(function (e) { pen[e.id] = (pen[e.id] || 1) * 2.4; });
    }
    out.sort(function (a, b) { return a.min - b.min; });
    return out;
  }

  // =========================================================================
  // PART 2: GET DIRECTIONS STATE & 2009 UI
  // =========================================================================
  var DIR = {
    open: false,
    active: false,
    aText: '',
    bText: '',
    mode: 'car', // 'car' | 'walk' | 'transit'
    noHwy: false,
    noTolls: false,
    optsOpen: false,
    sugOpen: true,
    routes: [],
    selIdx: 0,
    startNode: null,
    endNode: null,
    error: null
  };

  function cityDatalist() {
    if (document.getElementById('gm-cities-dl')) return;
    var dl = document.createElement('datalist');
    dl.id = 'gm-cities-dl';
    Object.keys(NODES).forEach(function (k) {
      var o = document.createElement('option');
      o.value = NODES[k].en;
      dl.appendChild(o);
    });
    document.body.appendChild(dl);
  }

  function setBarActive(mode) {
    var fl = document.getElementById('factlink'), dl = document.getElementById('dirlink');
    if (fl) fl.classList.toggle('bar-on', mode === 'factions');
    if (dl) dl.classList.toggle('bar-on', mode === 'directions');
  }

  function showFactions() {
    DIR.open = false;
    DIR.active = false;
    DIR.routes = [];
    setBarActive('factions');
    var dp = document.getElementById('dirpanel'), res = document.getElementById('results');
    if (dp) dp.hidden = true;
    if (res) res.hidden = false;
    render();
  }

  function openDirections(aVal, bVal, autoRun) {
    cityDatalist();
    DIR.open = true;
    if (aVal != null) DIR.aText = aVal;
    if (bVal != null) DIR.bText = bVal;
    setBarActive('directions');
    document.body.classList.remove('collapsed');
    var dp = document.getElementById('dirpanel'), res = document.getElementById('results');
    if (res) res.hidden = true;
    if (dp) dp.hidden = false;
    renderDirPanel();
    if (autoRun && DIR.aText && DIR.bText) runDirections();
    else {
      var inp = document.getElementById(!DIR.aText ? 'dir-a' : 'dir-b');
      if (inp) inp.focus();
    }
  }

  function runDirections() {
    var ia = document.getElementById('dir-a'), ib = document.getElementById('dir-b');
    if (ia) DIR.aText = ia.value.trim();
    if (ib) DIR.bText = ib.value.trim();
    DIR.error = null;
    DIR.routes = [];
    DIR.selIdx = 0;
    DIR.active = false;
    DIR.startNode = null;
    DIR.endNode = null;

    if (!DIR.aText || !DIR.bText) {
      DIR.error = { type: 'empty' };
      renderDirPanel(); render(); return;
    }

    var pA = resolvePlace(DIR.aText), pB = resolvePlace(DIR.bText);
    if (!pA) {
      DIR.error = { type: 'unknown', query: DIR.aText };
      renderDirPanel(); render(); return;
    }
    if (!pB) {
      DIR.error = { type: 'unknown', query: DIR.bText };
      renderDirPanel(); render(); return;
    }
    DIR.aText = LANG.t(pA.node.zh, pA.node.en);
    DIR.bText = LANG.t(pB.node.zh, pB.node.en);
    DIR.startNode = pA.node;
    DIR.endNode = pB.node;

    if (pA.id && pB.id && pA.id === pB.id) {
      DIR.error = { type: 'same', a: pA.label, b: pB.label };
      renderDirPanel(); render(); return;
    }

    if (DIR.mode === 'transit') {
      DIR.error = { type: 'transit', a: pA.label, b: pB.label };
      renderDirPanel(); render(); return;
    }

    if (!pA.id || !pB.id) {
      DIR.error = { type: 'noroute', a: pA.node, b: pB.node };
      renderDirPanel(); render(); return;
    }

    var routes = findRoutes(pA.id, pB.id, { noHwy: DIR.noHwy, noTolls: DIR.noTolls }, DIR.mode);
    if (!routes.length) {
      DIR.error = { type: 'noroute', a: pA.node, b: pB.node };
      renderDirPanel(); render(); return;
    }

    DIR.routes = routes;
    DIR.selIdx = 0;
    DIR.active = true;
    renderDirPanel();
    fitRoute(routes[0]);
    render();
  }

  function fitRoute(r) {
    if (!r || !r.pts.length) return;
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    r.pts.forEach(function (p) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    });
    var pad = Math.max(80, Math.max(x1 - x0, y1 - y0) * 0.22);
    fitView(x0 - pad, y0 - pad, x1 + pad, y1 + pad, 550);
  }

  function renderDirPanel() {
    var dp = document.getElementById('dirpanel');
    if (!dp) return;
    var h = '';
    // Classic Nov 2009 #d_launcher box (matched to suggested_routes_1.png & Wayback HTML)
    h += '<div class="gm-launcher"><div class="gm-lbody">';
    h += '<div class="gm-lclose-wrap"><a href="#" id="dir-close" title="' + esc(LANG.t('关闭', 'Close')) + '"><i class="gm-hp gm-lclose"></i></a></div>';
    h += '<form id="dir-form" autocomplete="off">';
    h += '<div class="gm-wps">';
    h += '<div class="gm-drow"><i class="gm-hp gm-cA"></i><input id="dir-a" list="gm-cities-dl" type="text" value="' + esc(DIR.aText) + '" placeholder="' + esc(LANG.t('起点 (如 Sacramento, CA)', 'Start address (e.g. Sacramento, CA)')) + '"></div>';
    h += '<a href="#" id="dir-swap" title="' + esc(LANG.t('获取反向路线', 'Get reverse directions')) + '"><i class="gm-swap"></i></a>';
    h += '<div class="gm-drow"><i class="gm-hp gm-cB"></i><input id="dir-b" list="gm-cities-dl" type="text" value="' + esc(DIR.bText) + '" placeholder="' + esc(LANG.t('终点 (如 Portland, OR)', 'End address (e.g. Portland, OR)')) + '"></div>';
    h += '</div>';
    h += '<div class="gm-dlinks"><a href="#" id="dir-opt-tgl">' + (DIR.optsOpen ? B('隐藏选项', 'Hide options', ' ') : B('显示选项', 'Show options', ' ')) + '</a></div>';
    if (DIR.optsOpen) {
      h += '<div class="gm-dopts">';
      h += '<label><input type="checkbox" id="dir-nohwy"' + (DIR.noHwy ? ' checked' : '') + '> ' + B('避开高速公路', 'Avoid highways', ' ') + '</label>';
      h += '<label><input type="checkbox" id="dir-notoll"' + (DIR.noTolls ? ' checked' : '') + '> ' + B('避开收费站', 'Avoid tolls', ' ') + '</label>';
      h += '</div>';
    }
    h += '<div class="gm-dact">';
    h += '<select id="dir-mode">';
    h += '<option value="car"' + (DIR.mode === 'car' ? ' selected' : '') + '>' + esc(LANG.t('驾车', 'By car')) + '</option>';
    h += '<option value="walk"' + (DIR.mode === 'walk' ? ' selected' : '') + '>' + esc(LANG.t('步行', 'Walking')) + '</option>';
    h += '<option value="transit"' + (DIR.mode === 'transit' ? ' selected' : '') + '>' + esc(LANG.t('公交', 'Public transit')) + '</option>';
    h += '</select>';
    h += '<button type="submit" id="dir-sub">' + B('获取路线', 'Get Directions', ' ') + '</button>';
    h += '</div></form></div></div>';

    // "Also available: [bus] Public Transit [walk] Walking" strip (exact 2009 suggested_routes_1.png!)
    if (DIR.active || DIR.error) {
      h += '<div class="gm-also"><b>' + B('也提供：', 'Also available:', ' ') + '</b> ';
      if (DIR.mode !== 'transit') h += '<a href="#" data-dmode="transit"><i class="gm-transit"></i> ' + B('公交', 'Public Transit', ' ') + '</a> &nbsp; ';
      if (DIR.mode !== 'walk') h += '<a href="#" data-dmode="walk"><i class="gm-walk"></i> ' + B('步行', 'Walking', ' ') + '</a>';
      if (DIR.mode !== 'car') h += ' &nbsp; <a href="#" data-dmode="car">' + B('驾车', 'Driving', ' ') + '</a>';
      h += '</div>';
    }

    // Error states — 100% genuine 2009 Google Maps syntax, ZERO dramatic lore!
    if (DIR.error) {
      h += '<div class="gm-err">';
      if (DIR.error.type === 'noroute') {
        var aEn = esc(DIR.error.a.en), bEn = esc(DIR.error.b.en);
        var aZh = esc(DIR.error.a.zh), bZh = esc(DIR.error.b.zh);
        h += '<p class="gm-errmsg">' + B(
          '我们无法计算从 <b>' + aZh + '</b> 到 <b>' + bZh + '</b> 的路线。',
          'We could not calculate directions between <b>' + aEn + '</b> and <b>' + bEn + '</b>.',
          '<br>'
        ) + '</p>';
      } else if (DIR.error.type === 'unknown') {
        h += '<p class="gm-errmsg">' + B(
          '我们无法识别位置“<b>' + esc(DIR.error.query) + '</b>”。',
          'We could not understand the location <b>' + esc(DIR.error.query) + '</b>.',
          '<br>'
        ) + '</p>';
      } else if (DIR.error.type === 'transit') {
        h += '<p class="gm-errmsg">' + B(
          '此路线暂不提供公共交通路线。',
          'Public transit directions are not available for this route.',
          '<br>'
        ) + '</p>';
      } else if (DIR.error.type === 'same') {
        h += '<p class="gm-errmsg">' + B(
          '起点与终点相同。',
          'Start and end locations are the same.',
          '<br>'
        ) + '</p>';
      } else {
        h += '<p class="gm-errmsg">' + B('请输入起点和终点。', 'Please enter both a start and end address.', '<br>') + '</p>';
      }
      h += '</div>';
    } else if (!DIR.active) {
      // Quick example routes (2009 Google Maps style examples)
      h += '<div class="gm-examples">';
      h += '<div class="gm-exh">' + B('示例路线', 'Example directions', ' ') + '</div>';
      var exs = [
        ['Sacramento, CA', 'Portland, OR'],
        ['Sacramento, CA', 'Los Angeles, CA'],
        ['San Francisco, CA', 'Salt Lake City, UT'],
        ['Dallas, TX', 'San Antonio, TX'],
        ['Toronto, ON', 'Montréal, QC'],
        ['Sacramento, CA', 'Boston, MA']
      ];
      exs.forEach(function (pair) {
        h += '<a href="#" class="gm-exlk" data-exa="' + esc(pair[0]) + '" data-exb="' + esc(pair[1]) + '">' + esc(pair[0]) + ' &rarr; ' + esc(pair[1]) + '</a>';
      });
      h += '</div>';
    } else if (DIR.routes.length) {
      var cur = DIR.routes[DIR.selIdx] || DIR.routes[0];
      var destEn = esc(DIR.endNode.en), destZh = esc(DIR.endNode.zh);
      var hdrEn = (DIR.mode === 'walk' ? 'Walking directions to ' : 'Driving directions to ') + destEn;
      var hdrZh = '前往 ' + destZh + (DIR.mode === 'walk' ? ' 的步行路线' : ' 的驾车路线');
      h += '<div class="gm-rtitle">' + B(hdrZh, hdrEn, '<br>') + '</div>';

      // Collapsible "[-] Suggested routes" (exact match to suggested_routes_1.png!)
      h += '<div class="gm-sughead" id="dir-sug-tgl"><i class="gm-zippy ' + (DIR.sugOpen ? 'open' : 'shut') + '"></i><span>' + B('建议路线', 'Suggested routes', ' ') + '</span></div>';
      if (DIR.sugOpen) {
        h += '<div class="gm-suglist">';
        DIR.routes.forEach(function (r, idx) {
          var sel = idx === DIR.selIdx;
          h += '<div class="gm-sugitem' + (sel ? ' sel' : '') + '" data-ridx="' + idx + '">';
          h += '<div class="gm-sugtop"><span class="gm-sugnm">' + esc(r.name) + '</span><span class="gm-sugtm">' + B(esc(r.durZh), esc(r.durEn), ' ') + '</span></div>';
          h += '<div class="gm-sugmi">' + r.mi + ' mi' + (LANG.mode() !== 'en' ? ' (' + r.km + ' km)' : '') + (r.hasToll ? ' <span class="gm-toll">' + B('· 含收费站', '· Tolls', ' ') + '</span>' : '') + '</div>';
          h += '</div>';
        });
        h += '</div>';
      }

      // Start A header
      h += '<div class="gm-ep"><i class="gm-gA"></i><div><b>' + B(esc(DIR.startNode.zh), esc(DIR.startNode.en), ' ') + '</b><div class="gm-epsub">' +
        cur.mi + ' mi &ndash; ' + B('约 ' + esc(cur.durZh), 'about ' + esc(cur.durEn), ' ') + '</div></div></div>';

      // Numbered turn-by-turn steps
      h += '<table class="gm-steps">';
      cur.steps.forEach(function (st, idx) {
        h += '<tr><td class="gm-snum">' + (idx + 1) + '.</td><td class="gm-stxt">' + B(st.zh, st.en, '<br>') +
          ((st.noteEn || st.noteZh) ? '<div class="gm-snote">' + B(esc(st.noteZh), esc(st.noteEn), ' ') + '</div>' : '') +
          '</td><td class="gm-smi">' + st.mi + ' mi</td></tr>';
      });
      h += '</table>';

      // End B footer
      h += '<div class="gm-ep gm-epb"><i class="gm-gB"></i><div><b>' + B(esc(DIR.endNode.zh), esc(DIR.endNode.en), ' ') + '</b></div></div>';

      // Genuine 2009 Google Maps planning disclaimer
      h += '<div class="gm-disc">' + B(
        '这些路线仅供规划参考。施工项目、交通、天气或其他情况可能导致实际路况与地图结果有所不同，请据此合理规划路线。',
        'These directions are for planning purposes only. You may find that construction projects, traffic, weather, or other events may cause conditions to differ from the map results, and you should plan your route accordingly.',
        '<br>'
      ) + '</div>';
    }

    dp.innerHTML = h;
    bindDirEvents();
  }

  function bindDirEvents() {
    var f = document.getElementById('dir-form');
    if (f) f.onsubmit = function (e) { e.preventDefault(); runDirections(); };
    var cl = document.getElementById('dir-close');
    if (cl) cl.onclick = function (e) { e.preventDefault(); showFactions(); };
    var sw = document.getElementById('dir-swap');
    if (sw) sw.onclick = function (e) {
      e.preventDefault();
      var ia = document.getElementById('dir-a'), ib = document.getElementById('dir-b');
      var tmp = ia ? ia.value : DIR.aText;
      DIR.aText = ib ? ib.value : DIR.bText;
      DIR.bText = tmp;
      if (ia) ia.value = DIR.aText;
      if (ib) ib.value = DIR.bText;
      if (DIR.aText && DIR.bText) runDirections();
    };
    var ot = document.getElementById('dir-opt-tgl');
    if (ot) ot.onclick = function (e) {
      e.preventDefault();
      var ia = document.getElementById('dir-a'), ib = document.getElementById('dir-b');
      if (ia) DIR.aText = ia.value; if (ib) DIR.bText = ib.value;
      DIR.optsOpen = !DIR.optsOpen;
      renderDirPanel();
    };
    var nh = document.getElementById('dir-nohwy');
    if (nh) nh.onchange = function () { DIR.noHwy = this.checked; if (DIR.active) runDirections(); };
    var nt = document.getElementById('dir-notoll');
    if (nt) nt.onchange = function () { DIR.noTolls = this.checked; if (DIR.active) runDirections(); };
    var dm = document.getElementById('dir-mode');
    if (dm) dm.onchange = function () { DIR.mode = this.value; if (DIR.aText && DIR.bText) runDirections(); };
    var st = document.getElementById('dir-sug-tgl');
    if (st) st.onclick = function () { DIR.sugOpen = !DIR.sugOpen; renderDirPanel(); };
    document.querySelectorAll('#dirpanel .gm-sugitem').forEach(function (el) {
      el.onclick = function () {
        DIR.selIdx = +el.dataset.ridx;
        renderDirPanel();
        fitRoute(DIR.routes[DIR.selIdx]);
        render();
      };
    });
    document.querySelectorAll('#dirpanel a[data-dmode]').forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); DIR.mode = a.dataset.dmode; runDirections(); };
    });
    document.querySelectorAll('#dirpanel a.gm-exlk').forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); openDirections(a.dataset.exa, a.dataset.exb, true); };
    });
  }

  // =========================================================================
  // PART 3: CANVAS RENDERING (Routes + A/B Pins + Photos / Videos / Wikipedia)
  // =========================================================================
  var HIT_LIST = []; // screen-space clickable overlay items rebuilt each render()

  function drawRoutePolyline(pts, selected) {
    if (!pts || pts.length < 2) return;
    var t = S.t, dpr = S.dpr;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var x = t.applyX(pts[i][0]), y = t.applyY(pts[i][1]);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    if (selected) {
      ctx.strokeStyle = 'rgba(42, 52, 185, 0.85)';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(104, 114, 255, 0.82)';
      ctx.lineWidth = 4.5;
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(80, 90, 125, 0.52)';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(160, 168, 200, 0.55)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCanvas() {
    var t = S.t, dpr = S.dpr;
    HIT_LIST = [];

    // 1. Active Get Directions routes (alternates behind active route, then A & B green markers)
    if (DIR.active && DIR.routes.length) {
      DIR.routes.forEach(function (r, idx) {
        if (idx !== DIR.selIdx) drawRoutePolyline(r.pts, false);
      });
      var selR = DIR.routes[DIR.selIdx] || DIR.routes[0];
      drawRoutePolyline(selR.pts, true);

      // Draw genuine 2009 green A & B pins
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var pA = selR.pts[0], pB = selR.pts[selR.pts.length - 1];
      var ax = Math.round(t.applyX(pA[0])), ay = Math.round(t.applyY(pA[1]));
      var bx = Math.round(t.applyX(pB[0])), by = Math.round(t.applyY(pB[1]));
      if (IMG_GA.complete && IMG_GA.naturalWidth) ctx.drawImage(IMG_GA, ax - 10, ay - 33, 20, 34);
      if (IMG_GB.complete && IMG_GB.naturalWidth) ctx.drawImage(IMG_GB, bx - 10, by - 33, 20, 34);
      ctx.restore();
    }

    // 2. "More..." Overlay Layers: Photos / Videos / Wikipedia
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var placed = [];
    function tryPlace(sx, sy, w, h, pad) {
      pad = pad || 0;
      if (sx + w < -10 || sx > S.w + 10 || sy + h < -10 || sy > S.h + 10) return false;
      for (var i = 0; i < placed.length; i++) {
        var b = placed[i];
        if (sx - pad < b[2] && sx + w + pad > b[0] && sy - pad < b[3] && sy + h + pad > b[1]) return false;
      }
      placed.push([sx, sy, sx + w, sy + h]);
      return true;
    }

    // 2a. Wikipedia layer — genuine 16x16 cs_sprites.png "W" icon inside crisp 2009 white-bordered square
    if (S.opt.wikipedia) {
      DATA.wiki.forEach(function (w) {
        var x = Math.round(t.applyX(w.x)), y = Math.round(t.applyY(w.y));
        var sx = x - 10, sy = y - 10;
        if (!tryPlace(sx, sy, 20, 20, 1)) return;
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.fillRect(sx + 2, sy + 2, 20, 20);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx, sy, 20, 20);
        ctx.strokeStyle = '#666666';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + 0.5, sy + 0.5, 19, 19);
        if (IMG_CS.complete && IMG_CS.naturalWidth) {
          ctx.drawImage(IMG_CS, 0, 176, 16, 16, sx + 2, sy + 2, 16, 16);
        }
        HIT_LIST.push({ kind: 'wiki', item: w, x0: sx, y0: sy, x1: sx + 20, y1: sy + 20 });
      });
    }

    // 2b. Videos layer — genuine 16x16 cs_sprites.png YouTube icon inside crisp 2009 square pin
    if (S.opt.videos) {
      DATA.videos.forEach(function (v) {
        var x = Math.round(t.applyX(v.x)), y = Math.round(t.applyY(v.y));
        var sx = x - 10, sy = y - 10;
        if (!tryPlace(sx, sy, 20, 20, 1)) return;
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.fillRect(sx + 2, sy + 2, 20, 20);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx, sy, 20, 20);
        ctx.strokeStyle = '#666666';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + 0.5, sy + 0.5, 19, 19);
        if (IMG_CS.complete && IMG_CS.naturalWidth) {
          ctx.drawImage(IMG_CS, 0, 112, 16, 16, sx + 2, sy + 2, 16, 16);
        }
        HIT_LIST.push({ kind: 'video', item: v, x0: sx, y0: sy, x1: sx + 20, y1: sy + 20 });
      });
    }

    // 2c. Photos layer — iconic 2009 Google Maps / Panoramio white-framed square miniature thumbnails!
    if (S.opt.photos) {
      DATA.photos.forEach(function (p) {
        var x = Math.round(t.applyX(p.x)), y = Math.round(t.applyY(p.y));
        var sx = x - 12, sy = y - 12;
        if (!tryPlace(sx, sy, 24, 24, 2)) return;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(sx + 2, sy + 2, 24, 24);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx, sy, 24, 24);
        ctx.strokeStyle = '#555555';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + 0.5, sy + 0.5, 23, 23);
        var im = PHOTO_IMGS[p.id];
        if (im && im.complete && im.naturalWidth) {
          ctx.drawImage(im, sx + 2, sy + 2, 20, 20);
        } else if (IMG_CS.complete && IMG_CS.naturalWidth) {
          ctx.drawImage(IMG_CS, 0, 160, 16, 16, sx + 4, sy + 4, 16, 16);
        }
        HIT_LIST.push({ kind: 'photo', item: p, x0: sx, y0: sy, x1: sx + 24, y1: sy + 24 });
      });
    }
    ctx.restore();
  }

  // =========================================================================
  // PART 4: OVERLAY HIT TESTING & AUTHENTIC 2009 INFO WINDOWS
  // =========================================================================
  function hitOverlay(mx, my) {
    for (var i = HIT_LIST.length - 1; i >= 0; i--) {
      var h = HIT_LIST[i];
      if (mx >= h.x0 - 2 && mx <= h.x1 + 2 && my >= h.y0 - 2 && my <= h.y1 + 2) return h;
    }
    return null;
  }

  function openPhotoBubble(p) {
    S.info = { x: p.x, y: p.y, id: '_photo_' + p.id, place: p.place };
    var html = '<div class="gm-iw-photo">' +
      '<h3>' + esc(p.title) + '</h3>' +
      '<div class="gm-iw-pimg"><a href="#" data-gm-open="flickr" data-gm-path="' + esc(p.path) + '"><img src="' + p.img + '" alt=""></a></div>' +
      '<div class="gm-iw-pmeta">' +
        '<span>' + B('摄影：', 'By ', '') + '<a href="#" data-gm-open="flickr" data-gm-path="' + esc(p.path) + '">' + esc(p.user) + '</a></span>' +
        '<span class="gm-iw-pdate">' + esc(p.date.split(' at ')[0]) + '</span>' +
      '</div>' +
      '<div class="gm-iw-pdesc">' + esc(p.desc) + '</div>' +
      '<div class="lk">' +
        '<a href="#" data-gm-open="flickr" data-gm-path="' + esc(p.path) + '">' + B('在 Flickr 查看', 'View on Flickr', ' ') + ' &raquo;</a> - ' +
        '<a href="#" data-gm-dirto="' + esc(p.place) + '">' + B('获取路线', 'Get directions', ' ') + '</a>' +
      '</div></div>';
    document.getElementById('infobody').innerHTML = html;
    info.hidden = false;
    updateInfoPos();
  }

  function openVideoBubble(v) {
    S.info = { x: v.x, y: v.y, id: '_video_' + v.v, place: v.place };
    var html = '<div class="gm-iw-vid">' +
      '<h3><a href="#" data-gm-open="youtube" data-gm-vid="' + esc(v.v) + '">' + esc(v.title) + '</a></h3>' +
      '<div class="gm-iw-vrow">' +
        '<a href="#" class="gm-iw-vthumb" data-gm-open="youtube" data-gm-vid="' + esc(v.v) + '">' +
          '<img src="' + v.thumb + '" width="120" height="90" alt="">' +
          '<span class="gm-iw-vlen">' + esc(v.len) + '</span>' +
        '</a>' +
        '<div class="gm-iw-vmeta">' +
          '<div>' + B('上传者：', 'From: ', '') + '<b>' + esc(v.user) + '</b></div>' +
          '<div class="muted">' + esc(v.views) + '</div>' +
          '<div class="muted">' + esc(v.place) + '</div>' +
          '<div style="margin-top:6px"><a href="#" data-gm-open="youtube" data-gm-vid="' + esc(v.v) + '">' + B('在 YouTube 播放', 'Watch on YouTube', ' ') + ' &raquo;</a></div>' +
        '</div>' +
      '</div>' +
      '<div class="lk"><span class="gm-grn">youtube.com</span> &nbsp; <a href="#" data-gm-dirto="' + esc(v.place) + '">' + B('获取路线', 'Get directions', ' ') + '</a></div>' +
      '</div>';
    document.getElementById('infobody').innerHTML = html;
    info.hidden = false;
    updateInfoPos();
  }

  // Pixel-faithful to Feb 2009 Google Maps Wikipedia info bubble (interesting_places_1.png!)
  function openWikiBubble(w) {
    S.info = { x: w.x, y: w.y, id: '_wiki_' + w.id };
    var F = (window.FACTION_FLAGS || {})[w.id];
    var tsrc = w.thumb || (F && F.src) || '';
    var thumbHtml = tsrc ? '<img class="gm-iw-wthumb" src="' + tsrc + '" alt="">' : '';
    var dom = LANG.mode() === 'zh' ? 'zh.wikipedia.org' : 'en.wikipedia.org';
    var placeHint = (D.byId[w.id] && D.byId[w.id].capital_en) ? D.byId[w.id].capital_en : w.en;
    var html = '<div class="gm-iw-wiki">' +
      '<h3>' + B(esc(w.zh), esc(w.en), ' ') + '</h3>' +
      '<div class="gm-iw-wmore"><a href="#" data-gm-open="wiki" data-gm-wid="' + esc(w.id) + '">' + B('更多信息', 'more info', ' ') + ' &raquo;</a></div>' +
      '<div class="gm-iw-wbody">' + thumbHtml + '<p>' + B(esc(w.ex_zh), esc(w.ex_en), '<br>') + '</p></div>' +
      '<div class="gm-iw-gfdl">' + B('所有文本均在 GNU 自由文档许可证下发布', 'All text is available under the terms of the GNU Free Documentation License', '<br>') + '</div>' +
      '<div class="gm-iw-wfull"><a href="#" data-gm-open="wiki" data-gm-wid="' + esc(w.id) + '">' + B('完整条目', 'Full article', ' ') + '</a> &nbsp;<span class="gm-grn">' + dom + '</span></div>' +
      '<div class="lk"><a href="#" data-gm-dirto="' + esc(placeHint) + '">' + B('获取路线', 'Get directions', ' ') + '</a> - <a href="#" data-act="zin">' + B('放大', 'Zoom in', ' ') + '</a></div>' +
      '</div>';
    document.getElementById('infobody').innerHTML = html;
    info.hidden = false;
    updateInfoPos();
  }

  function onMapClick(e) {
    var r = canvas.getBoundingClientRect();
    var mx = e.clientX - r.left, my = e.clientY - r.top;
    var hit = hitOverlay(mx, my);
    if (!hit) return false;
    var tipEl = document.getElementById('tip'); if (tipEl) tipEl.hidden = true;
    if (hit.kind === 'photo') openPhotoBubble(hit.item);
    else if (hit.kind === 'video') openVideoBubble(hit.item);
    else if (hit.kind === 'wiki') openWikiBubble(hit.item);
    return true;
  }

  // Handle clicks inside our 2009 overlay info bubbles
  document.getElementById('infobody').addEventListener('click', function (e) {
    var op = e.target.closest('a[data-gm-open]');
    if (op) {
      e.preventDefault();
      var kind = op.dataset.gmOpen;
      if (kind === 'wiki' && window.openWiki) {
        openWiki(op.dataset.gmWid);
      } else if (kind === 'flickr' && window.CW) {
        CW.show();
        var ft = CW.openSite('flickr');
        if (ft && ft.go) ft.go(op.dataset.gmPath);
      } else if (kind === 'youtube' && window.CW) {
        var vid = op.dataset.gmVid;
        var vObj = DATA.videos.filter(function (x) { return x.v === vid; })[0];
        CW.show();
        var yt = CW.openSite('youtube');
        if (yt && yt.watch && vObj) {
          var lp = (vObj.len || '2:00').split(':');
          yt.watch({ v: vObj.v, title: vObj.title, thumb: vObj.thumb, views: vObj.views, user: vObj.user, len: (+lp[0] || 0) * 60 + (+lp[1] || 0) });
        }
      }
      return;
    }
    var dt = e.target.closest('a[data-gm-dirto]');
    if (dt) {
      e.preventDefault();
      openDirections(DIR.aText || 'Sacramento, CA', dt.dataset.gmDirto, false);
      return;
    }
    var df = e.target.closest('a[data-gm-dirfrom]');
    if (df) {
      e.preventDefault();
      openDirections(df.dataset.gmDirfrom, DIR.bText || '', false);
      return;
    }
  });

  // Wire #dirlink in top blue bar
  var dirLink = document.getElementById('dirlink');
  if (dirLink) {
    dirLink.onclick = function (e) {
      e.preventDefault();
      openDirections(DIR.aText, DIR.bText, false);
    };
  }

  // Re-render Directions panel on language change if open
  if (window.LANG && LANG.set) {
    var _origSet = LANG.set;
    LANG.set = function (m) {
      _origSet(m);
      if (DIR.open) renderDirPanel();
    };
  }

  initMarkers();

  window.GM09 = {
    drawCanvas: drawCanvas,
    hit: hitOverlay,
    onMapClick: onMapClick,
    openDirections: openDirections,
    showFactions: showFactions,
    parseSearchDirections: function (q) {
      q = (q || '').trim();
      var m = /^from\s+(.+?)\s+to\s+(.+)$/i.exec(q) || /^(.+?)\s+to\s+(.+)$/i.exec(q) || /^从\s*(.+?)\s*到\s*(.+)$/.exec(q);
      if (!m) return false;
      openDirections(m[1].trim(), m[2].trim(), true);
      return true;
    },
    isDirectionsOpen: function () { return DIR.open; }
  };
})();
