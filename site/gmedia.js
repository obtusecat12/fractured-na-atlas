/* Pixel-accurate late-2009 Google Images & Google Videos search engine & renderer.
 * Uses window.GQUERY (shared parser/alias/entity module), window.GMEDIA_DATA (including
 * on-demand web09 images and shared video covers), and window.GSEARCH_DATA.sprite.
 * Follows docs/SEARCH_2009_PLAN.md: zero filler padding, strict hard filters, real dynamic
 * pagination, true saturation-based B&W, multi-signal normalized ranking, cluster folding,
 * and credible 2009 sources.
 */
(function () {
  'use strict';

  if (typeof window !== 'undefined' && !window.GQUERY && typeof require === 'function') {
    try { require('./gquery.js'); } catch (e) {}
  }

  if (window.KC09 && window.GMEDIA_DATA) KC09.media(GMEDIA_DATA.images);
  if (window.Coast09 && window.GMEDIA_DATA) Coast09.media(GMEDIA_DATA.images);

  function GQ() { return window.GQUERY; }

  function fnv1a(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function isCJK(str) {
    var gq = GQ();
    if (gq) return gq.isCJK(str);
    var cjk = (str.match(/[\u4e00-\u9fff]/g) || []).length;
    return cjk > 0 && cjk >= str.replace(/\s+/g, '').length * 0.25;
  }

  function highlight(text, tokens, rawQ) {
    var safe = esc(text);
    var words = [];
    if (rawQ && rawQ.length >= 2 && rawQ.indexOf('"') === -1 && rawQ.indexOf(':') === -1) words.push(rawQ);
    for (var i = 0; i < tokens.length; i++) if (tokens[i].length >= 2) words.push(tokens[i]);
    if (!words.length) return safe;
    var seen = {}, uniq = [];
    for (var j = 0; j < words.length; j++) {
      var w = words[j].toLowerCase();
      if (!seen[w]) { seen[w] = 1; uniq.push(words[j]); }
    }
    uniq.sort(function (a, b) { return b.length - a.length; });
    var pat = uniq.slice(0, 8).map(function (w) { return esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|');
    if (!pat) return safe;
    try { return safe.replace(new RegExp('(' + pat + ')', 'gi'), '<b>$1</b>'); } catch (e) { return safe; }
  }

  // Authority prior for authentic 2009 image hosts (0..1)
  function sourceAuthority(domain) {
    var d = String(domain || '').toLowerCase();
    if (/wikimedia|wikipedia|nps\.gov|parks\.ca\.gov|redcross\.org|mlb\.com|dpreview|newegg|allrecipes|wowhead|mobygames|zol\.com\.cn|sfgate|sacbee|kitco|finance\.yahoo|wunderground|petfinder|eham\.net|winamp|microsoft/.test(d)) return 0.92;
    if (/flickr\.com|panoramio|webshots|deviantart|youtube|vimeo|knowyourmeme|reddit|digg|slideshare|manualslib|bleepingcomputer|fredmiranda|valpak|autotrader|taobaocdn/.test(d)) return 0.78;
    if (/photobucket|imageshack|tinypic|craigslist|baidu|yupoo|qq\.com|sina|163\.com|tianya|pcgames|17173|chinaz|myspacecdn|failblog|icanhascheezburger|collegehumor|funnyjunk/.test(d)) return 0.64;
    return 0.50;
  }

  let indexedImages, imageMap;
  // Add local photographs before building image and similarity lookups.
  if (window.GMEDIA_DATA) {
    const domain='www.couleefalls.example';
    const innPhotos=[
      ['dryfalls','Dry Falls from the inn','blue','瀑布 大瀑布 干瀑布 哥伦比亚大瀑布群 waterfall panorama basalt canyon river 河流 峡谷 风景 瀑布群',327],
      ['inn','Coulee Falls Bed & Breakfast','brown','farmhouse house porch exterior 干瀑布 木屋 旅馆 房子 门廊 瀑布 酒店',70],
      ['falls','The Falls Suite','red','four poster bed bedroom guest room suite 干瀑布 套房 酒店 卧室 床 客房',48],
      ['sagebrush','The Sagebrush Room','blue','bedroom guest room queen floral bed flowers 卧室 床 鲜花 客房',48],
      ['bunkhouse','The Bunkhouse','green','attic twin beds pine bedroom guest room 阁楼 双床房 木屋 卧室 客房',53],
      ['pancakes','Blueberry pancakes','yellow','blueberry blueberries pancakes butter syrup breakfast 蓝莓 松饼 黄油 早餐 美食',53],
      ['country','Our country breakfast','yellow','bacon eggs scrambled toast coffee breakfast 培根 鸡蛋 炒蛋 吐司 咖啡 早餐 美食',51],
      ['dining','The breakfast table','brown','dining room breakfast table chairs 餐厅 早餐 餐桌 椅子',46],
      ['porch','View from the porch','green','flowers rocking chair waterfall garden 门廊 摇椅 瀑布 花园 花',60]
    ];
    for (const [file,title,col,terms,size] of innPhotos) {
      const k=['coulee falls','coulee city','grand coulee','washington','bed and breakfast','b&b','lodging','inn','库利瀑布','库利城','民宿','住宿','大库利','华盛顿州','瀑布民宿','瀑布附近的民宿','干瀑布民宿',...terms.split(' ')];
      const wide=file==='dryfalls';
      window.GMEDIA_DATA.images.push({id:'inn09_'+file,site:'inn',t:title+' - Coulee Falls B&B',d:domain,
        u:domain+'/photos/'+file+'.jpg',src:'sites/inn/'+file+'.jpg',w:wide?1680:640,h:wide?560:426,
        gridSrc:wide?'sites/inn/panorama.jpg':'sites/inn/thumb/'+file+'.jpg',
        tw:wide?146:144,th:wide?49:96,kb:size+'k',col,colors:[col],isBw:false,kind:'photo',lang:'en',ext:'jpg',subjects:k,k});
    }
    const localPhotos = [
      ["sunlakes", "parks/images/6650021", "Great Cataracts of Columbia", "blue", "waterfalls panorama 瀑布 全景 哥伦比亚大瀑布群", 54],
      ["sunlakes", "parks/images/6650022", "North Rim Overlook", "blue", "waterfall tourists railing 瀑布 游客 观景台 北缘", 74],
      ["sunlakes", "parks/images/6650023", "Umatilla Rock", "brown", "river basalt rock coulee 峡谷 乌马蒂拉岩 河流", 77],
      ["sunlakes", "parks/images/6650024", "Rainbow at East Falls", "blue", "rainbow spray waterfall east falls 彩虹 东瀑 瀑布 水雾", 54],
      ["sunlakes", "parks/images/6650025", "Dry Falls Visitor Center", "brown", "cars parking visitor center 游客中心 停车场", 45],
      ["sunlakes", "parks/images/6650026", "Interpretive exhibits", "brown", "museum geology water waterfall visitor center 地质 展览 游客中心 博物馆 瀑布", 52],
      ["sunlakes", "parks/images/6650027", "Camping at Park Lake", "green", "camping trees lake RV family 露营 房车 野餐 湖泊", 85],
      ["sunlakes", "parks/images/6650028", "Ice below the falls", "white", "snow winter waterfall ice 瀑布 冬季 雪 冰瀑", 66],
      ["spillway", "01-entrance", "Spillway entrance", "blue", "building parking car sign 门头 建筑 停车场", 56],
      ["spillway", "02-window-tables", "Window tables at East Falls", "brown", "booth lunch dining interior waterfall 餐桌 室内 包间 瀑布", 67],
      ["spillway", "03-grilled-salmon", "Grilled salmon with asparagus", "red", "salmon fish seafood potatoes dinner food 海鲜 三文鱼 土豆 烤鱼 西餐 芦笋 美食", 63],
      ["spillway", "04-terrace", "East Falls from the terrace", "blue", "river waterfalls neon evening sunset 露台 夜景 瀑布 霓虹灯", 58],
      ["spillway", "falls", "Spillway at blue hour", "blue", "dusk neon cliffs waterfall 建筑 霓虹灯 黄昏 瀑布", 57, 920, 353],
      ["spillway", "window", "Dry Falls through the glass", "blue", "window view lake water canyon waterfall 玻璃 峡谷 窗景 瀑布", 50, 920, 353],
      ["spillway", "sirloin", "Sirloin with sautéed mushrooms", "brown", "steak beef dinner mushroom potato beans steakhouse 牛肉 西餐 牛排 蘑菇 烤土豆", 58, 920, 353],
      ["spillway", "rainbow", "Rainbow in the spray", "blue", "rainbow falls terrace waterfall mist 彩虹 水雾 露台 瀑布", 69, 920, 353],
      ["spillway", "crisp", "Washington apple crisp", "brown", "apple vanilla ice cream dessert baking fruit 苹果 甜品 冰淇淋 烘焙", 46],
      ["spillway", "baseball", "Ballgame in the lounge", "brown", "draft beer tv sports bar baseball pint 电视 啤酒 酒吧 棒球", 35],
      ["spillway", "reservations", "Our reservation desk", "brown", "telephone book pen service bell reception 座机 电话 服务铃 前台 预订", 50],
      ["spillway", "turnoff", "East Bench Road turnoff", "blue", "sign driving road direction lake highway 公路 路牌 导航 湖", 52],
      ["spillway", "birthday", "A birthday in the Cascade Room", "red", "private dining anniversary chocolate birthday cake wine flower 包间 生日 蛋糕 巧克力 酒杯 鲜花", 33]
    ];
    for (const [site,file,title,col,terms,size,w=640,h=480] of localPhotos) {
      const park=site==='sunlakes', domain=park?'www.parks.wa.gov':'www.spillway.example';
      const labels=park?['sun lakes state park','washington state parks','太阳湖州立公园','州立公园']:
        ['spillway','restaurant','lounge','east falls','spillway restaurant','餐厅','瀑布餐厅','东瀑餐厅','餐馆','干瀑布餐厅'];
      const k=['sun lakes','coulee city','dry falls','grand coulee','washington','干瀑布','太阳湖','大库利','库利城',...labels,...terms.split(' ')];
      window.GMEDIA_DATA.images.push({id:site+'_'+file.split('/').pop(),site,t:title+' - '+(park?'Sun Lakes State Park':'Spillway Restaurant'),
        d:domain,u:domain+'/'+file+'.jpg',src:'sites/'+site+'/'+file+'.jpg',w,h,tw:144,th:Math.round(144*h/w),
        kb:size+'k',col,colors:[col],isBw:false,kind:'photo',lang:'en',ext:'jpg',subjects:k,k});
    }
  }

  function getImageMap(M) {
    if (indexedImages !== M.images) {
      indexedImages = M.images;
      imageMap = Object.create(null);
      for (const im of indexedImages) imageMap[im.id] = im;
    }
    return imageMap;
  }

  function resolveCachedSrc(M, im) {
    if (!im) return '';
    if (im.src) return im.src;
    if (im.srcRef) {
      const parent = getImageMap(M)[im.srcRef];
      return parent && parent.src || '';
    }
    return '';
  }

  function resolveBrokenBanner(M, status) {
    var br = M && M.broken;
    if (!br) return '';
    if (!Array.isArray(br)) return br[status] || '';
    if (status === 'pb') return br[0] || '';
    if (status === 'is') return br[1] || '';
    return '';
  }

  function overlay(style,w,h,serial) {
    // 320 logical pixels wide. Centre proofs scale to narrow crops and portraits.
    const H = Math.round(h * 320 / w);
    const label = (x,y,size,s,more='') => '<text x="'+x+'" y="'+y+'" font-size="'+size+'" '+more+'>'+s+'</text>';
    const user = ['bluejay','starlite','kevin','darkroom','pinetree','skylark','river','jenny'][serial % 8] + serial % 97;
    const nick = ['风中的云','小雨点','蓝调空间','路过的人','天涯客','光影往事','秋水','小飞侠'][serial % 8];
    const ink = serial % 3 ? '#fff' : '#ffe7ac';
    const corner = (width,body) => {
      const inset = 4 + serial % 7;
      const x = serial % 4 ? 320 - width - inset : inset;
      return '<g transform="translate('+x+' '+(H-30-inset)+')" opacity="'+(.72+serial%24/100)+'">'+body+'</g>';
    };
    const bold = 'font-weight="bold"';
    const edged = 'stroke="#151515" stroke-width=".42" font-weight="bold"';
    const mono = 'font-family="monospace"';
    const marks = {
      space:corner(136, '<path d="M12 2L16 10L26 11L19 18L20 27L12 22L4 27L6 18L0 11L9 10Z" fill="#ffc326" stroke="white"/>'+
        label(8,19,12,'Z','font-style="italic" fill="#066fc5" '+bold)+label(29,14,13,'QQ空间 · '+nick,edged)+label(29,26,10,'qzone.qq.com/'+serial,edged)),
      tieba:corner(112, '<rect y="12" width="112" height="18" rx="3" fill="#1342a4" opacity=".65"/>'+label(5,25,11,'百度贴吧 | '+nick,bold)),
      tianya:corner(125,label(0,15,15,'天涯社区',edged)+label(0,27,10,'www.tianya.cn  /  '+serial%10000,edged)),
      poco:corner(142,label(0,19,22,'POCO','font-style="italic" '+edged)+label(69,18,12,'摄影社区',edged)+label(2,29,9,user+'.poco.cn',edged)),
      nipic:'<g transform="translate(160 '+H/2+') rotate(-21)" opacity=".47" text-anchor="middle">'+
        label(0,0,21,'昵图网  nipic.com',edged)+label(0,14,10,'BY: '+user+'   NO. 2009'+serial,edged)+'</g>',
      pacific:corner(121,'<path fill="#116998" d="M7 0H121L113 20H0Z"/>'+label(10,15,14,'PConline.com.cn','font-style="italic" '+bold)+label(18,30,11,'太平洋电脑网',edged)),
      walls:'<rect y="'+(H-14)+'" width="320" height="14" fill="#122350" opacity=".58"/>'+label(160,H-4,9,'FREE WALLPAPERS   //   THEMESWORLD.NET','letter-spacing="1" text-anchor="middle"'),
      artist:corner(111,'<path d="M1 24Q42 18 103 22" fill="none" stroke="white"/>'+label(3,19,14,'© '+user+'  09','font-style="italic" font-family="serif" '+edged)),
      scan:corner(123,'<g transform="rotate(-3)" fill="#1b3162"><rect width="122" height="29" stroke="#1b3162" stroke-width="1.4" fill-opacity=".09"/>'+label(5,12,10,'DIGITIZED BY P.I.',mono)+label(5,24,9,'BOX '+serial%91+'  /  F. '+serial%1000,mono)+'</g>'),
      ghost:corner(139,'<rect y="2" width="139" height="28" fill="black" opacity=".68"/>'+label(6,15,12,'NIGHTREPORTS.NET','fill="#ffba60" '+bold)+label(6,26,9,'CASE #09-'+serial%10000+'    FILE '+serial%10,mono)),
      bucket:corner(140,label(1,16,13,'Photobucket',edged)+label(1,28,10,'albums / '+user,'fill="'+ink+'" '+edged)),
      board:corner(143,'<rect y="14" width="143" height="16" fill="#222" opacity=".69"/>'+label(5,26,10,'URBEXBOARD  |  '+user,'fill="'+ink+'" '+mono)),
      proof: '<g transform="translate(160 '+H/2+') rotate(-25)" opacity=".52" text-anchor="middle" stroke="#555" stroke-width=".65">'+
        label(0,6,26,'STOCK PHOTO','font-weight="bold"')+'<path d="M-126 -23H126M-126 13H126" stroke="white"/>'+label(0,27,11,'PREVIEW  •  '+serial)+'</g>',
      strip:'<rect y="'+(H-21)+'" width="320" height="21" fill="#111" opacity=".67"/>'+label(7,H-6,14,'FotoSearch','font-weight="bold"')+label(310,H-6,11,'RF '+serial,'text-anchor="end"'),
      blog:'<g opacity=".87" stroke="#222" stroke-width=".5">'+label(312,H-10,15,'blog.sina.com.cn','text-anchor="end" font-style="italic" font-weight="bold"')+'</g>',
      album:'<rect x="6" y="'+(H-23)+'" height="17" width="118" fill="#111" opacity=".5"/>'+label(11,H-10,13,'photo.163.com','font-weight="bold"'),
      tech:'<g transform="translate(209 '+(H-34)+')" opacity=".85"><ellipse cx="28" cy="15" rx="28" ry="14" fill="#005eb8"/>'+label(6,21,21,'ZOL','font-weight="bold" font-style="italic"')+label(56,21,12,'.COM.CN','stroke="#333" stroke-width=".5" font-weight="bold"')+'</g>',
      tv:'<g transform="translate(264 '+(H-48)+')" opacity=".85"><rect width="45" height="37" fill="#132956"/><rect x="8" width="29" height="25" fill="#bb1010"/>'+label(14,23,26,'8','font-weight="bold" font-style="italic"')+label(5,35,11,'NEWS','font-weight="bold"')+'</g>',
      wall:label(160,H-6,11,'www.wallpaperswide.com','opacity=".78" text-anchor="middle" stroke="#222" stroke-width=".45"'),
      archive:'<rect x="4" y="'+(H-20)+'" width="114" height="16" fill="black" opacity=".58"/>'+label(9,H-8,11,'NEG. NO. '+serial,'font-family="monospace"')
    };
    if (!marks[style]) throw Error('Unknown stamp '+style);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 320 '+H+'" font-family="Liberation Sans, sans-serif" fill="white">'+marks[style]+'</svg>';
  }

  // Shared by the srcdoc grid, Similar Images strip and preview. Cache encoded
  // JPEGs only, never canvases, frames or full-size decoded source images.
  const rendered = new Map();
  const rendering = new Map();
  const MAX_COPIES = 48;
  const MAX_CHARS = 3 * 1024 * 1024;
  let retained = 0;

  function readImage(src) {
    return new Promise(function(resolve, reject) {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Could not decode repost layer'));
      image.src = src;
    });
  }

  async function compose(im, src) {
    const source = await readImage(src);
    const sw = source.naturalWidth, sh = source.naturalHeight;
    const trim = im.trim || 0;
    let x = Math.round(sw * trim), y = Math.round(sh * trim);
    let cw = sw - 2*x, ch = sh - 2*y;
    let w = im.w, h = im.h;
    if (im.serial == null && !im.id.startsWith('web09_')) {
      // Legacy story images use asymmetric fractional crops and small previews.
      const box = im.crop || [0, 0, 1, 1];
      x = Math.floor(sw * box[0]); y = Math.floor(sh * box[1]);
      cw = Math.floor(sw * box[2]) - x; ch = Math.floor(sh * box[3]) - y;
      const scale = Math.min(1, 300/cw, 240/ch);
      w = Math.round(cw * scale); h = Math.round(ch * scale);
    }
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    try {
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(source, x, y, cw, ch, 0, 0, w, h);
      if (im.stamp) {
        const svg = overlay(im.stamp, w, h, im.serial);
        const stamp = await readImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
        ctx.drawImage(stamp, 0, 0);
      } else if (im.wm) {
        ctx.font = 'bold 11px Arial, sans-serif';
        const left = Math.max(2, w - Math.ceil(ctx.measureText(im.wm).width) - 14);
        ctx.fillStyle = 'rgba(0,0,0,.46)';
        ctx.fillRect(left, h - 20, w - 4 - left, 16);
        ctx.fillStyle = 'rgba(255,255,255,.86)';
        ctx.fillText(im.wm, left + 5, h - 8);
      }
      return canvas.toDataURL('image/jpeg', im.jpegQuality / 100);
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  function renderCopy(im, src) {
    const id = im.id;
    if (rendered.has(id)) {
      const cached = rendered.get(id);
      rendered.delete(id);
      rendered.set(id, cached);
      return Promise.resolve(cached);
    }
    if (!rendering.has(id)) {
      const task = compose(im, src).then(function(data) {
        rendered.set(id, data);
        retained += data.length;
        while (rendered.size > MAX_COPIES || retained > MAX_CHARS) {
          const first = rendered.keys().next().value;
          retained -= rendered.get(first).length;
          rendered.delete(first);
        }
        return data;
      }).finally(() => rendering.delete(id));
      rendering.set(id, task);
    }
    return rendering.get(id);
  }

  function imageAttrs(im, src) {
    const row = getImageMap(window.GMEDIA_DATA)[im.id];
    if (row && row.repostOf && row.jpegQuality && row.failMode !== 'thumb') {
      return 'data-reprint="' + esc(row.id) + '"';
    }
    return 'src="' + esc(src) + '"';
  }

  function paintReposts(doc) {
    const M = window.GMEDIA_DATA;
    const nodes = Array.from(doc.querySelectorAll('img[data-reprint]'));
    async function paintNext() {
      while (nodes.length && doc.defaultView && doc.defaultView.document === doc) {
        const node = nodes.shift();
        const im = getImageMap(M)[node.dataset.reprint];
        if (!im || !im.jpegQuality || im.failMode === 'thumb') continue;
        const src = resolveCachedSrc(M, im);
        try {
          node.src = await renderCopy(im, src);
        } catch (_) {
          // Local file restrictions or an unavailable canvas must not break navigation.
          node.src = src;
        }
      }
    }
    // Limit simultaneous decodes on phones, including a page of just watermarks.
    for (let i = 0; i < 3; i++) paintNext();
  }

  function resolveGridSrc(M, im) {
    if (!im) return '';
    if (im.failMode === 'thumb' && im.status && im.status !== '404' && im.status !== 'geocities') {
      return resolveBrokenBanner(M, im.status) || resolveCachedSrc(M, im);
    }
    return im.gridSrc || resolveCachedSrc(M, im);
  }

  function shortFileName(u, t) {
    var path = String(u || '').split('?')[0];
    var parts = path.split('/');
    var last = parts[parts.length - 1] || '';
    if (last && /\.[a-z0-9]{2,4}$/i.test(last)) return last;
    return String(t || 'image.jpg').split(/\s+-\s+/)[0].slice(0, 28);
  }

  // Lazy-built image corpus vocabulary for "Did you mean" spell suggestions
  var _imgVocab = null;
  function getImgVocab(M) {
    if (_imgVocab) return _imgVocab;
    var freq = {}, list = [], set = {};
    var imgs = (M && M.images) || [];
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      var bag = (im.t || '') + ' ' + (im.k || []).join(' ') + ' ' + (im.subjects || []).join(' ');
      var ms = bag.toLowerCase().match(/[a-z]{3,18}/g) || [];
      var seenDoc = {};
      for (var j = 0; j < ms.length; j++) {
        if (!seenDoc[ms[j]]) { seenDoc[ms[j]] = 1; freq[ms[j]] = (freq[ms[j]] || 0) + 1; }
      }
    }
    for (var w in freq) {
      if (freq[w] >= 1) { list.push(w); set[w] = 1; }
    }
    // For equally close spelling corrections prefer words seen in more documents.
    list.sort(function (a, b) { return freq[b] - freq[a] || (a < b ? -1 : a > b ? 1 : 0); });
    _imgVocab = { list: list, set: set };
    return _imgVocab;
  }

  function matchTermInText(gq, text, exactList, aliasList, hyperList) {
    for (var i = 0; i < exactList.length; i++) {
      if (gq.hasWord(text, exactList[i])) return 1.0;
    }
    for (var j = 0; j < aliasList.length; j++) {
      if (gq.hasWord(text, aliasList[j])) return 0.82;
    }
    for (var k = 0; k < hyperList.length; k++) {
      if (gq.hasWord(text, hyperList[k])) return 0.35;
    }
    return 0;
  }

  function matchTermInList(gq, arr, exactList, aliasList, hyperList) {
    if (!arr || !arr.length) return 0;
    var best = 0;
    for (var i = 0; i < arr.length; i++) {
      var item = String(arr[i]).toLowerCase();
      for (var e = 0; e < exactList.length; e++) {
        if (item === exactList[e]) return 1.0;
        if (gq.hasWord(item, exactList[e])) best = Math.max(best, 0.90);
      }
      for (var a = 0; a < aliasList.length; a++) {
        if (item === aliasList[a]) best = Math.max(best, 0.85);
        else if (gq.hasWord(item, aliasList[a])) best = Math.max(best, 0.72);
      }
      for (var h = 0; h < hyperList.length; h++) {
        if (item === hyperList[h]) best = Math.max(best, 0.35);
      }
    }
    return best;
  }

  function buildRelatedImages(parsed, items) {
    var seen = {};
    var base = parsed.cleanNorm;
    seen[base] = 1;
    var out = [];
    var zh = parsed.cjk;
    for (var i = 0; i < Math.min(items.length, 10) && out.length < 6; i++) {
      var kws = items[i].k || [];
      for (var j = 0; j < kws.length && out.length < 6; j++) {
        var kw = String(kws[j]).trim();
        var kl = kw.toLowerCase();
        if (kl.length < 2 || seen[kl] || base.indexOf(kl) !== -1) continue;
        if (isCJK(kw) !== zh) continue;
        seen[kl] = 1;
        out.push(parsed.cleanNorm + ' ' + kw);
      }
    }
    return out;
  }

  // A single token like "cover" or "box" is insufficient evidence for a named object.
  var objectNames = [
    'app store', 'dice game', 'voice memos', 'android market', 'google talk',
    'alarm clock', 'file manager', 'rinse cup', 'dental floss', 'shower gel',
    'bath puff', 'nail clippers', 'towel rack', 'shower curtain', 'bath mat',
    'floor drain', 'toilet paper', 'wooden soaking tub', 'shower enclosure', 'bath stools',
    'communal bath', 'locker room', 'snowy onsen', 'ryokan bath', 'sulfur spring',
    'natural hot spring', 'hot spring spout', 'thermal pool', 'swimming pool', 'indoor pool',
    'paddling pool', 'garden pond', 'cutting board', 'kitchen knife', 'frying pan',
    'clay pot', 'kitchen tongs', 'measuring cup', 'rolling pin', 'rice bowl',
    'bento box', 'kitchen sink', 'vegetable sink', 'mop sink', 'laundry sink',
    'dish sink', 'dish rack', 'kitchen cabinets', 'kitchen island', 'dining table',
    'rice cooker', 'gas stove', 'range hood', 'japanese curry', 'miso soup',
    'rinsing rice', 'slicing scallions', 'grating wasabi', 'rolling sushi', 'making onigiri',
    'folding gyoza', 'beating eggs', 'frying shrimp', 'boiling noodles', 'grilled mackerel',
    'simmered pork', 'stir fry', 'hot spring', 'hot springs', 'kitchen appliances',
    'kitchen furniture', 'japanese food', 'iphone icons', 'android icons', 'iphone apps',
    'android apps', 'app icons',
    'star anise', 'fried egg', 'french horn', 'drum kit', 'baseball glove',
    'basketball hoop', 'soccer ball', 'tennis racket', 'jump rope', 'knee pads',
    'ice skates', 'life jacket', 'sleeping bag', 'fishing rod', 'hot air balloon',
    'landing gear', 'fishing boat', 'cargo ship', 'cruise ship', 'ship wheel',
    'coral reef', 'sea arch', 'musical instruments', 'tennis racquet',
    'blood pressure monitor', 'first aid kit', 'rain boots', 'baseball cap', 'maple leaf',
    'palm tree', 'tape measure', 'metal file', 'spirit level', 'utility knife',
    'steering wheel', 'rearview mirror', 'seat belt', 'wheel hub', 'tail light',
    'gear shift', 'spark plugs', 'fuel cap', 'shock absorber', 'fire hydrant',
    'traffic lights', 'manhole cover', 'street sign', 'parking meter', 'bus stop',
    'traffic cone', 'drinking fountain', 'storm drain', 'newspaper box', 'bicycle basket',
    'bicycle chain', 'trash can', 'vending machine', 'body parts', 'medical supplies',
    'car parts', 'auto parts', 'traffic light', 'street signs', 'bicycle rack',
    'pine cone', 'sewing buttons', 'shirt buttons', 'clothing buttons', 'bike basket',
    'bike chain', 'rear view mirror', 'hex nut'
  ];

  /* ---------- Run Deterministic, Relevance-First Image Search ---------- */
  function runImages(rawQ, opts) {
    var M = window.GMEDIA_DATA;
    var gq = GQ();
    var q = String(rawQ || '').trim();
    if (!q || !M || !gq) return null;
    opts = opts || {};

    var parsed = gq.parse(q);
    var sizeF = opts.size || 'any';
    var colorF = opts.color || 'any';
    var seed = fnv1a('img|' + parsed.norm + '|' + sizeF + '|' + colorF);

    // Resource queries are constraints, so a plain image cannot outrank
    // the requested marked copy merely by matching the subject.
    var wantsCopy = parsed.terms.some(function (t) { return /^(转载|转帖|repost|reposts|reposted)$/.test(t); });
    var wantsMark = parsed.terms.some(function (t) { return /^(水印|水印图|watermark|watermarked)$/.test(t); });
    var namedObject = objectNames.indexOf(parsed.cleanNorm) !== -1;
    // Matching only "antiques" mixes unrelated regions and objects into narrow queries.
    var wantsAntiques = parsed.terms.some(function (t) { return /(?:古董|古玩)$|^antiques?$/.test(t); });
    var wantsVariant = wantsCopy || wantsMark || parsed.terms.some(function (t) {
      return /^(中文水印|英文水印|台标|角标|防盗链|带宽超限|图床|新浪博客|网易相册|百度空间|斜水印|底栏水印|商业水印图|hotlink)$/.test(t);
    });
    var candidates = [];
    var isWildcard = (!parsed.terms.length && !parsed.phrases.length && (parsed.sites.length || parsed.filetypes.length));

    for (var i = 0; i < M.images.length; i++) {
      var im = M.images[i];
      if (wantsCopy && !im.repostOf) continue;
      if (wantsMark && !im.wm && (im.k || []).indexOf('watermark') < 0 && (im.k || []).indexOf('水印') < 0) continue;

      // --- 1. Hard Filters (NEVER fallback to full pool when empty!) ---
      if (sizeF === 'large' && !(im.w >= 1024 || im.h >= 768)) continue;
      if (sizeF === 'medium') {
        var mx = Math.max(im.w, im.h);
        if (mx < 400 || mx > 1024 || im.kind === 'icon' || im.kind === 'avatar' || im.kind === 'tile') continue;
      }
      if (sizeF === 'icon') {
        var isIconKind = (im.kind === 'icon' || im.kind === 'avatar' || im.kind === 'tile');
        var isSmallDim = Math.max(im.w, im.h) <= 256;
        if (!isIconKind && !isSmallDim) continue;
      }

      if (colorF === 'bw') {
        if (!im.isBw) continue;
      } else if (colorF && colorF !== 'any') {
        var cols = im.colors || [im.col];
        if (cols.indexOf(colorF) === -1 && im.col !== colorF) continue;
      }

      // site: hard filter
      if (parsed.sites.length) {
        var siteOk = false;
        for (var si = 0; si < parsed.sites.length; si++) {
          if (gq.matchSite(im.d || im.u, parsed.sites[si])) { siteOk = true; break; }
        }
        if (!siteOk) continue;
      }

      // filetype: hard filter
      if (parsed.filetypes.length) {
        var ftOk = false;
        var imExt = im.ext || 'jpg';
        for (var fi = 0; fi < parsed.filetypes.length; fi++) {
          if (gq.matchFiletype(imExt, parsed.filetypes[fi]) || gq.matchFiletype(im.u, parsed.filetypes[fi])) {
            ftOk = true; break;
          }
        }
        if (!ftOk) continue;
      }

      var tl = String(im.t || '').toLowerCase();
      var ul = String(im.u || '').toLowerCase();
      var dl = String(im.d || '').toLowerCase();
      var kwList = im.k || [];
      var subjList = im.subjects || [];
      var fullText = tl + ' ' + dl + ' ' + ul + ' ' + kwList.join(' ').toLowerCase() + ' ' + subjList.join(' ').toLowerCase();

      // -exclude hard filter
      if (parsed.excludes.length) {
        var excluded = false;
        for (var ei = 0; ei < parsed.excludes.length; ei++) {
          if (gq.hasWord(fullText, parsed.excludes[ei])) { excluded = true; break; }
        }
        if (excluded) continue;
      }

      // "exact phrase" hard filter
      if (parsed.phrases.length) {
        var phraseOk = true;
        for (var pi = 0; pi < parsed.phrases.length; pi++) {
          if (!gq.hasWord(fullText, parsed.phrases[pi])) { phraseOk = false; break; }
        }
        if (!phraseOk) continue;
      }

      if (isWildcard) {
        var wAuth = sourceAuthority(im.d);
        var wJit = ((fnv1a(parsed.norm + '|' + im.id) % 1000) / 1000);
        candidates.push({ im: im, score: 0.6 * wAuth + 0.05 * wJit, exactCore: 1 });
        continue;
      }

      // --- 2. Strict Model & Core Entity Evidence Check ---
      if (parsed.models.length) {
        var modelOk = true;
        for (var mi = 0; mi < parsed.models.length; mi++) {
          var mod = parsed.models[mi];
          var modExp = null;
          for (var xe = 0; xe < parsed.expansions.length; xe++) {
            if (parsed.expansions[xe].term === mod) { modExp = parsed.expansions[xe]; break; }
          }
          var exL = modExp ? modExp.exact : [mod];
          var alL = modExp ? modExp.aliases : [];
          // Strict model match: exact or exact model alias only (no hypernyms!)
          var mHit = Math.max(
            matchTermInList(gq, subjList, exL, alL, []),
            matchTermInList(gq, kwList, exL, alL, []),
            matchTermInText(gq, tl + ' ' + ul, exL, alL, [])
          );
          if (mHit < 0.7) { modelOk = false; break; }
        }
        if (!modelOk) continue;
      }

      // Evaluate every expansion unit
      var subjScoreSum = 0, titleScoreSum = 0, ctxScoreSum = 0;
      var coreMatched = 0, coreTotal = 0;
      var modMatched = 0, modTotal = 0;
      var compoundBoost = 0;

      for (var ui = 0; ui < parsed.expansions.length; ui++) {
        var ex = parsed.expansions[ui];
        var sSubj = matchTermInList(gq, subjList, ex.exact, ex.aliases, ex.hypernyms);
        var sKw = matchTermInList(gq, kwList, ex.exact, ex.aliases, ex.hypernyms);
        var sTit = matchTermInText(gq, tl, ex.exact, ex.aliases, []);
        var sCtx = matchTermInText(gq, dl + ' ' + ul, ex.exact, ex.aliases, []);

        var unitSubjKw = Math.max(sSubj, sKw * 0.92);
        var unitAny = Math.max(unitSubjKw, sTit, sCtx * 0.7);

        if (ex.isCompound) {
          if (unitAny >= 0.7) compoundBoost = Math.max(compoundBoost, unitAny);
          continue;
        }
        if (ex.isCore) {
          coreTotal++;
          if (unitAny >= 0.65) coreMatched++;
          subjScoreSum += unitSubjKw;
          titleScoreSum += sTit;
          ctxScoreSum += Math.max(sCtx, sKw * 0.55);
        } else if (ex.isModifier) {
          modTotal++;
          // Color modifiers can also match measured image color!
          var colHit = (im.colors && im.colors.indexOf(ex.term) !== -1) || im.col === ex.term ? 0.85 : 0;
          var mAny = Math.max(unitAny, colHit);
          if (mAny >= 0.65) modMatched++;
          subjScoreSum += mAny * 0.45;
          titleScoreSum += sTit * 0.45;
          ctxScoreSum += sCtx * 0.35;
        }
      }

      // HARD CORE-ENTITY GATE: must have solid evidence for core entity (prevents "black cat" -> black iPhone!)
      if (coreTotal > 0 && coreMatched === 0 && compoundBoost < 0.7) continue;
      if ((namedObject || wantsVariant || wantsAntiques) && coreMatched < coreTotal) continue;

      // For multi-entity queries (e.g. "canon powershot", "网吧 比赛 海报"), require >= 50% core coverage unless exact compound matched
      var coreCov = coreTotal > 0 ? (coreMatched / coreTotal) : 1;
      // For a named tutorial, matching only the word "tutorial" is insufficient.
      if (coreTotal > 1 && coreMatched === 1 &&
          (parsed.terms.indexOf('教程') >= 0 || parsed.terms.indexOf('tutorial') >= 0)) continue;
      if (coreTotal >= 2 && coreCov < 0.5 && compoundBoost < 0.7) continue;

      // --- 3. Normalized 0..1 Multi-Signal Scoring (Plan Section 4, visual disabled -> renorm to 1.0) ---
      var denom = Math.max(1, coreTotal + modTotal * 0.45);
      var fSubjKw = Math.min(1, (subjScoreSum / denom) * (0.55 + 0.45 * coreCov) + compoundBoost * 0.25);
      var fCtx = Math.min(1, ctxScoreSum / denom);
      var fTitle = Math.min(1, (titleScoreSum / denom) + (gq.hasWord(tl, parsed.cleanNorm) ? 0.35 : 0));
      var fAuth = sourceAuthority(im.d);
      var fLang = (im.lang === 'both' || (im.lang === 'zh') === parsed.cjk) ? 1.0 : 0.35;
      var fJitter = ((fnv1a(parsed.norm + '|' + im.id) % 1000) / 1000);

      // Intent & photo-vs-graphic alignment bonus (kept gentle inside [0, 0.14] so relevance stays king)
      var intentBonus = 0;
      if (parsed.intents.poster && (im.kind === 'poster' || im.kind === 'banner' || im.kind === 'coupon')) intentBonus += 0.12;
      if (parsed.intents.meme && im.kind === 'meme') intentBonus += 0.10;
      if (parsed.intents.product && im.kind === 'product') intentBonus += 0.08;
      if (parsed.intents.graphic && (im.kind === 'wallpaper' || im.kind === 'icon' || im.kind === 'avatar' || im.kind === 'tile')) intentBonus += 0.08;
      if (parsed.intents.tutorial && (im.kind === 'screenshot' || im.kind === 'scan')) intentBonus += 0.06;
      if (parsed.intents.weather && /weather|forecast|fresno|snow|rain|天气|暴雨/.test(fullText)) intentBonus += 0.08;
      // When user searches a concrete food/animal/place without asking for poster/coupon/meme, prefer real photos slightly over coupons/memes
      if (!parsed.intents.poster && !parsed.intents.meme && !parsed.intents.graphic) {
        if (im.kind === 'photo' || im.kind === 'product') intentBonus += 0.05;
        else if (im.kind === 'coupon' || im.kind === 'banner') intentBonus -= 0.03;
      }

      // Modifier satisfaction bonus (e.g. "black cat": black cat > orange tabby cat!)
      var modBonus = modTotal > 0 ? (0.09 * (modMatched / modTotal)) : 0;

      // Gentle canonical & resource-health adjustment (keeps working canonical image #1 while reposts & broken mirrors stay indexed!)
      var healthAdj = 0;
      // Prefer a full image to a thumbnail-only result of similar relevance.
      if (Math.max(im.w, im.h) <= 256 && im.kind === 'photo') healthAdj -= 0.055;
      if (im.repostOf) healthAdj -= 0.075;
      if (im.failMode === 'thumb') healthAdj -= 0.10;
      else if (im.failMode === 'remote') healthAdj -= 0.02;

      // Exact weights from SEARCH_2009_PLAN.md (35, 20, 15, 8, 5, 2 -> /85)
      var score =
        (35 / 85) * fSubjKw +
        (20 / 85) * fCtx +
        (15 / 85) * fTitle +
        (8 / 85) * fAuth +
        (5 / 85) * fLang +
        (2 / 85) * fJitter +
        intentBonus + modBonus + healthAdj;

      if (score < 0.24) continue;
      candidates.push({ im: im, score: score, coreCov: coreCov });
    }

    candidates.sort(function (a, b) {
      if (Math.abs(b.score - a.score) > 1e-6) return b.score - a.score;
      return a.im.id < b.im.id ? -1 : 1;
    });

    // --- 4. Diversity: fold same-cluster retries & gently space same-domain bursts ---
    var primary = [], folded = [];
    var seenCluster = {};
    for (var ci = 0; ci < candidates.length; ci++) {
      var c = candidates[ci];
      var cl = c.im.clusterId;
      if (cl) {
        if (seenCluster[cl]) { folded.push(c); continue; }
        seenCluster[cl] = 1;
      }
      primary.push(c);
    }

    // Reorder primary slightly to avoid 3+ consecutive items from identical domain
    var ordered = [];
    var pool = primary.slice();
    var lastDom = '', domRun = 0;
    while (pool.length) {
      var pick = 0;
      if (domRun >= 2 && pool.length > 1) {
        for (var pi2 = 1; pi2 < Math.min(pool.length, 6); pi2++) {
          if (pool[pi2].im.d !== lastDom && (pool[0].score - pool[pi2].score) < 0.08) {
            pick = pi2; break;
          }
        }
      }
      var chosen = pool.splice(pick, 1)[0];
      if (chosen.im.d === lastDom) domRun++; else { lastDom = chosen.im.d; domRun = 1; }
      ordered.push(chosen.im);
    }
    // Append folded cluster alternates at the end (still reachable on later pages, never crowding top hits)
    for (var fi2 = 0; fi2 < folded.length; fi2++) ordered.push(folded[fi2].im);

    // Optional spell suggestion ("Did you mean") when results are zero or very sparse
    var suggestion = null;
    if (ordered.length < 3) {
      var v = getImgVocab(M);
      suggestion = gq.suggest(parsed, v.list, v.set);
    }

    var related = buildRelatedImages(parsed, ordered);
    var elapsed = (0.04 + ((seed % 18) / 100)).toFixed(2);

    return {
      query: q,
      parsed: parsed,
      cjk: parsed.cjk,
      items: ordered,
      tokens: parsed.terms,
      total: ordered.length,
      totalStr: ordered.length.toLocaleString('en-US'),
      elapsed: elapsed,
      suggestion: suggestion,
      related: related
    };
  }

  /* ---------- Authentic Late-2009 "Find Similar Images" (Oct 2009 Labs Graduate) ---------- */
  function runSimilarImages(refId, opts) {
    var M = window.GMEDIA_DATA;
    if (!refId || !M || !M.images) return null;
    opts = opts || {};
    var sizeF = opts.size || 'any';
    var colorF = opts.color || 'any';

    var ref = null;
    for (var i = 0; i < M.images.length; i++) {
      if (M.images[i].id === refId) { ref = M.images[i]; break; }
    }
    if (!ref) return null;

    var refSubj = {}, refKw = {}, refCol = {};
    (ref.subjects || []).forEach(function (s) { refSubj[String(s).toLowerCase()] = 1; });
    (ref.k || []).forEach(function (k) { refKw[String(k).toLowerCase()] = 1; });
    (ref.colors || [ref.col]).forEach(function (c) { refCol[c] = 1; });

    var sameCluster = [];
    var similar = [];
    for (var j = 0; j < M.images.length; j++) {
      var im = M.images[j];
      if (im.id === ref.id) continue;

      if (sizeF === 'large' && !(im.w >= 1024 || im.h >= 768)) continue;
      if (sizeF === 'medium') {
        var mx = Math.max(im.w, im.h);
        if (mx < 400 || mx > 1024 || im.kind === 'icon' || im.kind === 'avatar' || im.kind === 'tile') continue;
      }
      if (sizeF === 'icon') {
        var isIconKind = (im.kind === 'icon' || im.kind === 'avatar' || im.kind === 'tile');
        if (!isIconKind && Math.max(im.w, im.h) > 256) continue;
      }
      if (colorF === 'bw') {
        if (!im.isBw) continue;
      } else if (colorF && colorF !== 'any') {
        var cols = im.colors || [im.col];
        if (cols.indexOf(colorF) === -1 && im.col !== colorF) continue;
      }

      // Same-cluster reposts / alternate versions ALWAYS come first!
      if (ref.clusterId && im.clusterId === ref.clusterId) {
        var cScore = (im.repostOf ? 0.9 : 1.0) - (im.failMode === 'thumb' ? 0.12 : 0) + (im.w * im.h) / 1e8;
        sameCluster.push({ im: im, score: cScore });
        continue;
      }

      // Visual/subject similarity for the rest of the image bank
      var sHit = 0, kHit = 0, colHit = 0;
      (im.subjects || []).forEach(function (s) { if (refSubj[String(s).toLowerCase()]) sHit++; });
      (im.k || []).forEach(function (k) { if (refKw[String(k).toLowerCase()]) kHit++; });
      (im.colors || [im.col]).forEach(function (c) { if (refCol[c]) colHit++; });
      var kindMatch = im.kind === ref.kind ? 1 : 0;
      if (!sHit && kHit < 2) continue;

      var simScore = sHit * 0.42 + Math.min(4, kHit) * 0.14 + colHit * 0.06 + kindMatch * 0.08 - (im.repostOf ? 0.08 : 0) - (im.failMode === 'thumb' ? 0.15 : 0);
      if (simScore >= 0.25) similar.push({ im: im, score: simScore });
    }

    sameCluster.sort(function (a, b) { return b.score - a.score; });
    similar.sort(function (a, b) {
      if (Math.abs(b.score - a.score) > 1e-6) return b.score - a.score;
      return a.im.id < b.im.id ? -1 : 1;
    });

    // Fold duplicate clusters inside the secondary similar list
    var items = sameCluster.map(function (x) { return x.im; });
    var seenCl = {};
    if (ref.clusterId) seenCl[ref.clusterId] = 1;
    for (var k = 0; k < similar.length && items.length < 32; k++) {
      var cl2 = similar[k].im.clusterId;
      if (cl2 && seenCl[cl2]) continue;
      if (cl2) seenCl[cl2] = 1;
      items.push(similar[k].im);
    }

    var seed = fnv1a('sim|' + ref.id + '|' + sizeF + '|' + colorF);
    return {
      query: (ref.subjects && ref.subjects[0]) || shortFileName(ref.u, ref.t),
      ref: ref,
      cjk: ref.lang === 'zh',
      items: items,
      tokens: [],
      total: items.length,
      totalStr: items.length.toLocaleString('en-US'),
      elapsed: (0.04 + ((seed % 14) / 100)).toFixed(2),
      suggestion: null,
      related: []
    };
  }

  /* ---------- Run Deterministic, Relevance-First Video Search ---------- */
  function runVideos(rawQ, opts) {
    var M = window.GMEDIA_DATA;
    var gq = GQ();
    var q = String(rawQ || '').trim();
    if (!q || !M || !gq) return null;
    opts = opts || {};

    var parsed = gq.parse(q);
    var durF = opts.dur || 'any';
    var srcF = opts.src || 'any';
    var seed = fnv1a('vid|' + parsed.norm + '|' + durF + '|' + srcF);

    var scored = [];
    for (var i = 0; i < M.videos.length; i++) {
      var v = M.videos[i];
      if (durF === 'short' && v.sec > 240) continue;
      if (durF === 'med' && (v.sec <= 240 || v.sec > 1200)) continue;
      if (durF === 'long' && v.sec <= 1200) continue;
      if (srcF && srcF !== 'any' && v.d.indexOf(srcF) === -1) continue;

      if (parsed.sites.length) {
        var sOk = false;
        for (var si = 0; si < parsed.sites.length; si++) {
          if (gq.matchSite(v.d || v.u, parsed.sites[si])) { sOk = true; break; }
        }
        if (!sOk) continue;
      }

      var tl = String(v.t || '').toLowerCase();
      var sl = String(v.s || '').toLowerCase();
      var kws = v.k || [];
      var full = tl + ' ' + sl + ' ' + kws.join(' ').toLowerCase() + ' ' + String(v.u || '').toLowerCase();

      if (parsed.excludes.length) {
        var exHit = false;
        for (var ei = 0; ei < parsed.excludes.length; ei++) {
          if (gq.hasWord(full, parsed.excludes[ei])) { exHit = true; break; }
        }
        if (exHit) continue;
      }
      if (parsed.phrases.length) {
        var phOk = true;
        for (var pi = 0; pi < parsed.phrases.length; pi++) {
          if (!gq.hasWord(full, parsed.phrases[pi])) { phOk = false; break; }
        }
        if (!phOk) continue;
      }

      var needsSubject = parsed.terms.indexOf('教程') >= 0 || parsed.terms.indexOf('tutorial') >= 0;
      var coreHits = 0, coreTot = 0, sc = 0;
      for (var ui = 0; ui < parsed.expansions.length; ui++) {
        var ex = parsed.expansions[ui];
        if (ex.isCompound) continue;
        var hT = matchTermInText(gq, tl, ex.exact, ex.aliases, []);
        var hK = matchTermInList(gq, kws, ex.exact, ex.aliases, ex.hypernyms);
        var hS = matchTermInText(gq, sl, ex.exact, ex.aliases, []);
        var h = Math.max(hT, hK, hS * 0.6);
        if (ex.isCore) {
          coreTot++;
          if (h >= 0.65) coreHits++;
          sc += hT * 4.0 + hK * 3.0 + hS * 1.5;
        } else {
          sc += h * 1.0;
        }
      }
      if (coreTot > 0 && coreHits === 0) continue;
      if (needsSubject && coreTot > 1 && coreHits === 1) continue;
      if (isCJK(v.t) === parsed.cjk) sc += 0.8;
      sc += ((fnv1a(parsed.norm + '|' + v.u) % 100) / 1000);
      if (sc >= 1.2) scored.push({ v: v, sc: sc });
    }
    scored.sort(function (a, b) { return b.sc - a.sc; });
    var items = scored.map(function (x) { return x.v; });

    return {
      query: q,
      parsed: parsed,
      cjk: parsed.cjk,
      items: items,
      tokens: parsed.terms,
      total: items.length,
      totalStr: items.length.toLocaleString('en-US'),
      elapsed: (0.05 + ((seed % 16) / 100)).toFixed(2)
    };
  }

  /* ---------- Shared Nav Bar & Dynamic Pagination Helper ---------- */
  function buildNavBar(tab, zh) {
    function L(z, e) { return zh ? z : e; }
    return '<div id="gbar">' +
      '<div class="glk">' +
        (tab === 'web' ? '<b>' + L('网页', 'Web') + '</b>' : '<a href="#" data-tab="web">' + L('网页', 'Web') + '</a>') +
        (tab === 'images' ? '<b>' + L('图片', 'Images') + '</b>' : '<a href="#" data-tab="images">' + L('图片', 'Images') + '</a>') +
        (tab === 'videos' ? '<b>' + L('视频', 'Videos') + '</b>' : '<a href="#" data-tab="videos">' + L('视频', 'Videos') + '</a>') +
        '<a href="#" data-site="maps">' + L('地图', 'Maps') + '</a>' +
        '<a href="#" data-site="cnn">' + L('资讯', 'News') + '</a>' +
        '<a href="#" data-nav="shop">' + L('购物', 'Shopping') + '</a>' +
        '<a href="#" data-site="gmail">Gmail</a>' +
        '<a href="#" data-nav="more">' + L('更多', 'more') + ' <small>&#9660;</small></a>' +
      '</div>' +
      '<div class="grk"><b>bmiller79@gmail.com</b> | <a href="#" data-nav="set">' + L('设置', 'Settings') + '</a> | <a href="#" data-nav="out">' + L('退出', 'Sign out') + '</a></div>' +
    '</div>';
  }

  function buildPagination(page, totalPages, zh) {
    if (totalPages <= 1) return '';
    function L(z, e) { return zh ? z : e; }
    // Authentic 2009 sliding window (up to 10 page links at a time, supporting any totalPages)
    var winStart = Math.max(1, page - 4);
    var winEnd = Math.min(totalPages, winStart + 9);
    if (winEnd - winStart < 9) winStart = Math.max(1, winEnd - 9);
    var c = '';
    if (page > 1) c += '<td class="b"><a href="#" data-p="' + (page - 1) + '"><span class="csb gprev"></span><div>' + L('上一页', 'Previous') + '</div></a></td>';
    else c += '<td class="b"><span class="csb gstart"></span></td>';
    for (var pn = winStart; pn <= winEnd; pn++) {
      if (pn === page) c += '<td class="cur"><span class="csb gcur"></span>' + pn + '</td>';
      else c += '<td><a href="#" data-p="' + pn + '"><span class="csb go"></span>' + pn + '</a></td>';
    }
    if (page < totalPages) c += '<td class="b"><a href="#" data-p="' + (page + 1) + '"><span class="csb gnext"></span><div>' + L('下一页', 'Next') + '</div></a></td>';
    else c += '<td class="b"><span class="csb gend"></span></td>';
    return '<table id="nav"><tr>' + c + '</tr></table>';
  }

  /* ---------- Render Google Images 2009 ---------- */
  function renderImages(state) {
    var M = window.GMEDIA_DATA || {};
    var sprite = (window.GSEARCH_DATA && GSEARCH_DATA.sprite) || '';
    var isSimMode = !!state.simImgId;
    var res = isSimMode ? runSimilarImages(state.simImgId, state.imgOpts) : runImages(state.query, state.imgOpts);
    if (!res && isSimMode) { isSimMode = false; res = runImages(state.query, state.imgOpts); }
    if (!res) return '';
    var zh = (state.lang || (res.cjk ? 'zh' : 'en')) === 'zh';
    function L(z, e) { return zh ? z : e; }
    var brokenIconUri = (M.broken && !Array.isArray(M.broken) && M.broken.brokenIcon) || '';

    // Authentic Late-2009 Google Images Split-Frame View (images.google.com/imgres)
    if (state.previewImg) {
      var pi = state.previewImg;
      var extLabel = esc(pi.ext || 'jpg');
      var stCode = pi.status || '';
      var fMode = pi.failMode || '';
      var cachedSrc = pi.cachedSrc || pi.src || resolveCachedSrc(M, pi);
      var gridSrc = pi.gridSrc || resolveGridSrc(M, pi) || cachedSrc;
      var topThumbHtml = '';
      if (fMode === 'thumb' && (stCode === '404' || stCode === 'geocities')) {
        topThumbHtml = '<div class="fth-brok"><img src="' + brokenIconUri + '" width="16" height="16" alt=""><span>' + esc(shortFileName(pi.u, pi.t)) + '</span></div>';
      } else {
        topThumbHtml = '<img class="fth" ' + imageAttrs(pi, fMode === 'thumb' ? gridSrc : cachedSrc) + ' alt="' + esc(pi.t) + '">';
      }

      var srcLinkHtml = pi.site
        ? '<a href="#" id="src-site" data-site="' + esc(pi.site) + '"><b>' + L('在站内打开来源页', 'Open source page') + '</b></a>'
        : '<a href="#" id="full-lnk"><b>' + L('查看完整尺寸图片', 'See full size image') + '</b></a>';

      // Bottom pane = simulated live remote host response in 2009 Chrome 3.0
      var remoteBodyHtml = '';
      var urlPath = '/' + String(pi.u || '').replace(/^[^/]+\/?/, '');
      if (stCode === 'pb' || stCode === 'is' || stCode === 'baidu' || stCode === '163' || stCode === 'sina') {
        var banSrc = resolveBrokenBanner(M, stCode);
        var hostNote = stCode === 'pb'
          ? L('远程图床 Photobucket 返回了带宽超限占位图。', 'Remote host Photobucket returned a Bandwidth Exceeded replacement image.')
          : stCode === 'is'
          ? L('远程图床 ImageShack.us 禁止直接外链该图片。', 'Remote host ImageShack.us does not permit direct linking to this image.')
          : stCode === 'baidu'
          ? L('远程主机 hiphotos.baidu.com 启用了防盗链保护。', 'Remote host hiphotos.baidu.com blocked external hotlinking.')
          : stCode === '163'
          ? L('远程主机 ' + esc(pi.d) + ' 禁止外部网站直接引用该图片。', 'Remote host ' + esc(pi.d) + ' blocked external image embedding.')
          : L('远程主机 sinaimg.cn 仅允许新浪博客内部访问该图片。', 'Remote host sinaimg.cn restricted direct access to Sina Blog.');
        remoteBodyHtml =
          '<div class="rem-plain">' +
            '<img class="rem-ban" src="' + banSrc + '" alt="' + esc(shortFileName(pi.u, pi.t)) + '">' +
            '<div class="rem-cap">' + esc(hostNote) + '</div>' +
            '<div class="rem-url">http://' + esc(pi.u) + '</div>' +
          '</div>';
      } else if (stCode === '404') {
        remoteBodyHtml =
          '<div class="rem-apache">' +
            '<h1>Not Found</h1>' +
            '<p>The requested URL ' + esc(urlPath) + ' was not found on this server.</p>' +
            '<hr>' +
            '<address>Apache/2.2.11 (Unix) Server at ' + esc(pi.d) + ' Port 80</address>' +
          '</div>';
      } else if (stCode === 'geocities') {
        remoteBodyHtml =
          '<div class="rem-geo">' +
            '<div class="geo-hd">Yahoo! GeoCities</div>' +
            '<h2>Yahoo! GeoCities has closed.</h2>' +
            '<p>As of October 26, 2009, Yahoo! GeoCities is no longer available. The page or image at <code>http://' + esc(pi.u) + '</code> can no longer be reached.</p>' +
            '<p class="geo-ft">Copyright &copy; 2009 Yahoo! Inc. All rights reserved.</p>' +
          '</div>';
      } else if (stCode === 'fcc') {
        remoteBodyHtml =
          '<div class="rem-fcc" role="region" aria-labelledby="fcc-title">' +
            '<div class="fcc-bar"><span>HTTP 403</span>Western Regional Gateway</div>' +
            '<h1 id="fcc-title">' +
              '<svg width="28" height="26" viewBox="0 0 28 26" aria-hidden="true" shape-rendering="crispEdges">' +
                '<path fill="#777" d="M15 2L28 25H2Z"/><path fill="#ffe251" stroke="#382b00" stroke-width="1.5" d="M14 1L27 24H1Z"/>' +
                '<path fill="none" stroke="#fffbd3" d="M3 22L14 3L25 22Z"/><path d="M12 8h4l-1 9h-2zM12.5 19h3v3h-3z"/>' +
              '</svg>' + L('无法显示该图片', 'Access to this image has been denied') +
            '</h1>' +
            '<div class="fcc-body"><p>' + L(
              '根据《国内安全与通信法》及联邦通信委员会（FCC）第 09-4A 号紧急指令，您所在的地区暂时无法访问下列图片。',
              'Access to the following image has been temporarily restricted in your area under FCC Emergency Directive 09-4A (Domestic Security &amp; Communications Act).'
            ) + '</p>' +
            '<table><tr><th>' + L('请求地址', 'URL') + '</th><td>http://' + esc(pi.u) + '</td></tr>' +
            '<tr><th>' + L('错误信息', 'Error') + '</th><td>HTTP/1.1 403 Forbidden</td></tr>' +
            '<tr><th>' + L('参考编号', 'Reference') + '</th><td>DSCA-09-4A</td></tr></table>' +
            '<button type="button" id="fcc-back">' + L('返回搜索结果', 'Back to search results') + '</button></div>' +
          '</div>';
      } else {
        remoteBodyHtml =
          '<div id="fcard">' +
            '<img ' + imageAttrs(pi, cachedSrc) + ' alt="' + esc(pi.t) + '">' +
            '<div class="fcap"><b>' + esc(pi.t) + '</b></div>' +
            '<div class="fdim">' + pi.w + ' &times; ' + pi.h + ' &bull; ' + esc(pi.kb) + ' &bull; ' + extLabel + ' &bull; ' + esc(pi.d) + '</div>' +
            '<div class="fnote">' + L('以下是该图片在原网页中的位置。由于部分外部主机响应缓慢，此处显示已抓取的图片预览。', 'Below is the image in its original context on the page: http://' + esc(pi.d) + '/') + '</div>' +
          '</div>';
      }

      var isPlainRemote = (stCode === '404' || stCode === 'geocities' || stCode === 'fcc' || stCode === 'pb' || stCode === 'is' || stCode === 'baidu' || stCode === '163' || stCode === 'sina');
      return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="fna-responsive" content="1"><title>' + esc(pi.t) + ' - Google Images</title><style>' +
        'html,body{margin:0;padding:0;height:100%;background:#fff;color:#000;font:12px/1.4 arial,sans-serif;display:flex;flex-direction:column}' +
        'a{color:#00c}#fbar{background:#fff;border-bottom:2px solid #999;box-shadow:inset 0 -3px 0 #e5ecf9;padding:7px 12px 9px;display:flex;align-items:center;gap:12px;flex:none;flex-wrap:wrap}' +
        '#fbar .glogo{display:block;border:0;cursor:pointer}' +
        '.fth{display:block;max-width:74px;max-height:54px;border:1px solid #00c;flex:none;background:#fff}' +
        '.fth-brok{display:inline-flex;align-items:center;gap:4px;border:1px solid #b8b8b8;padding:4px 6px;background:#fff;font:11px arial,sans-serif;color:#333;max-width:118px;overflow:hidden;white-space:nowrap}' +
        '.fth-brok span{overflow:hidden;text-overflow:ellipsis}' +
        '#finfo{flex:1;min-width:200px;line-height:17px}' +
        '#finfo .ft{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        '#finfo .fm{font-size:12px;color:#333}#finfo .fu{font-size:11px;color:#008000;word-break:break-all}' +
        '#finfo .fcpy{font-size:11px;color:#666}' +
        '#fcls{white-space:nowrap;font-size:12px;align-self:flex-start}' +
        '#fbody{flex:1;overflow:auto;background:' + (isPlainRemote ? '#fff' : '#f4f4f4') + ';display:flex;flex-direction:column;align-items:' + (stCode === '404' || stCode === 'geocities' || stCode === 'fcc' ? 'flex-start' : 'center') + ';padding:' + (isPlainRemote ? '20px 24px' : '22px 16px') + '}' +
        '#fcard{background:#fff;border:1px solid #ccc;padding:14px;text-align:center;max-width:560px;width:100%;box-sizing:border-box}' +
        '#fcard img{display:block;margin:0 auto 10px;border:1px solid #999;max-width:100%;height:auto}' +
        '.fcap{font-size:12px;color:#333;margin-bottom:4px;word-break:break-word}.fdim{font-size:11px;color:#666;margin-bottom:8px}' +
        '.fnote{font-size:11px;color:#666;border-top:1px solid #e5e5e5;padding-top:8px;margin-top:8px;text-align:left}' +
        '.rem-plain{text-align:center;padding:24px 12px;max-width:460px}' +
        '.rem-ban{display:block;margin:0 auto 14px;border:1px solid #ccc}' +
        '.rem-cap{font-size:12px;color:#444;margin-bottom:4px}.rem-url{font-size:11px;color:#008000;word-break:break-all}' +
        '.rem-apache{font-family:"Times New Roman",Times,serif;color:#000;max-width:640px;width:100%}' +
        '.rem-apache h1{font-size:24px;margin:0 0 12px}.rem-apache p{font-size:15px;margin:0 0 14px;word-break:break-all}.rem-apache address{font-size:14px;font-style:italic}' +
        '.rem-geo{font-family:arial,helvetica,sans-serif;max-width:560px;color:#333;border:1px solid #d8d0e4;padding:18px 20px;background:#faf8fc}' +
        '.geo-hd{font-size:20px;font-weight:bold;color:#7b0099;border-bottom:2px solid #7b0099;padding-bottom:6px;margin-bottom:12px}' +
        '.rem-geo h2{font-size:15px;margin:0 0 8px;color:#000}.rem-geo p{font-size:12px;line-height:1.55;margin:0 0 10px;word-break:break-all}.geo-ft{font-size:11px;color:#777;margin-top:14px}' +
        '.rem-fcc{box-sizing:border-box;width:100%;max-width:528px;border:1px solid #78889e;color:#000;background:white;font:12px/18px Tahoma,Arial,SimSun,"Songti SC","Noto Serif CJK SC",serif}' +
        '.fcc-bar{color:white;background:#234870;font:bold 11px/20px Tahoma,Arial,sans-serif;padding:0 8px;border:1px solid #fff}.fcc-bar span{float:right;font-weight:normal}' +
        '.rem-fcc h1{margin:0;padding:9px 12px;background:#ffffe1;border-bottom:1px solid #ccc9b0;font:bold 16px/22px Arial,SimSun,"Songti SC","Noto Serif CJK SC",serif;display:flex;align-items:center}' +
        '.rem-fcc svg{margin-right:9px;flex:none}.fcc-body{padding:0 14px 13px}.fcc-body p{margin:11px 0}' +
        '.fcc-body table{width:100%;table-layout:fixed;border-collapse:collapse;text-align:left;background:#f7f7f7}.fcc-body td,.fcc-body th{padding:3px 6px;border:1px solid #ccc;vertical-align:top}' +
        '.fcc-body th{width:66px;background:#e9edf3;font-weight:normal}.fcc-body td{font:12px/18px "Courier New",monospace;overflow-wrap:anywhere}' +
        '#fcc-back{border:1px solid #383838;border-radius:0;background:#ece9d8;box-shadow:inset 1px 1px white,inset -1px -1px #aca899;color:#000;margin:12px 0 0;padding:2px 12px;font:inherit;appearance:none}#fcc-back:active{box-shadow:inset 1px 1px #888}' +
      'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}input[type=submit],input[type=text],#qinp,#sbtn{-webkit-appearance:none;appearance:none;border-radius:0;color:#000}input[type=submit],#sbtn{background:linear-gradient(#fff,#e2e2e2);border:1px solid #999}' +
      '</style></head><body>' +
        '<div id="fbar">' +
          '<a href="#" id="back-grid"><img class="glogo" src="' + M.imgLogo + '" width="146" height="30" alt="Google Images"></a>' +
          '<a href="#" id="thumb-lnk" title="' + esc(pi.t) + '">' + topThumbHtml + '</a>' +
          '<div id="finfo">' +
            '<div class="fm">' + srcLinkHtml + ' &nbsp;&middot;&nbsp; ' + pi.w + ' &times; ' + pi.h + ' - ' + esc(pi.kb) + ' - ' + extLabel + ' &nbsp;&middot;&nbsp; <a href="#" id="sim-lnk" data-simid="' + esc(pi.id) + '">' + L('查找类似图片', 'Find similar images') + '</a></div>' +
            '<div class="fu">' + L('图片来源网页：', 'Website for this image: ') + 'http://' + esc(pi.u) + '</div>' +
            '<div class="fcpy">' + L('图片可能受版权保护。', 'Image may be subject to copyright.') + ' &nbsp;&middot;&nbsp; <a href="#" id="back-grid2">' + L('返回图片搜索结果', 'Back to Google Images') + '</a></div>' +
          '</div>' +
          '<div id="fcls"><a href="#" id="rm-frame">' + L('移除框架', 'Remove frame') + '</a></div>' +
        '</div>' +
        '<div id="fbody">' + remoteBodyHtml + '</div>' +
        '<script>(function(){' +
        'parent.GMEDIA.paintReposts(document);' +
          'function back(e){e.preventDefault();parent.postMessage({cw:"gimgclose"},"*");}' +
          'document.getElementById("back-grid").onclick=back;' +
          'document.getElementById("back-grid2").onclick=back;' +
          'var fb=document.getElementById("fcc-back");if(fb)fb.onclick=back;' +
          'document.getElementById("rm-frame").onclick=back;' +
          'var sm=document.getElementById("sim-lnk");if(sm)sm.onclick=function(e){e.preventDefault();parent.postMessage({cw:"gimgsim",id:sm.getAttribute("data-simid")},"*");};' +
          'var fl=document.getElementById("full-lnk");if(fl)fl.onclick=function(e){e.preventDefault();alert(' + JSON.stringify(L('无法连接到远程图片服务器：http://', 'Unable to connect to remote image server: http://')) + '+' + JSON.stringify(pi.u) + ');};' +
          'var th=document.getElementById("thumb-lnk");if(th)th.onclick=function(e){e.preventDefault();};' +
          'var ss=document.getElementById("src-site");if(ss)ss.onclick=function(e){e.preventDefault();parent.postMessage({cw:"open",key:ss.getAttribute("data-site")},"*");};' +
        '})();<\/script>' +
      '</body></html>';
    }

    var perPage = 16;
    var totalItems = res.items.length;
    var totalPages = totalItems > 0 ? Math.ceil(totalItems / perPage) : 0;
    var page = totalPages > 0 ? Math.max(1, Math.min(totalPages, state.page || 1)) : 1;
    var startIdx = (page - 1) * perPage;
    var slice = res.items.slice(startIdx, startIdx + perPage);
    var opts = state.imgOpts || {};
    var hasActiveFilter = (opts.size && opts.size !== 'any') || (opts.color && opts.color !== 'any');
    var visited = state.visited || {};

    // Authentic Oct/Nov 2009 Similar Images reference strip
    var simRefHtml = '';
    if (isSimMode && res.ref) {
      var rf = res.ref;
      var rfThumb = resolveGridSrc(M, rf) || resolveCachedSrc(M, rf);
      simRefHtml =
        '<div id="simref">' +
          '<img ' + imageAttrs(rf, rfThumb) + ' alt="' + esc(rf.t) + '">' +
          '<div class="srinfo">' +
            '<div class="srhd"><b>' + L('显示与此图片类似的图片', 'Showing images similar to:') + '</b></div>' +
            '<div class="srmeta">' + esc(rf.t) + ' (' + rf.w + ' &times; ' + rf.h + ' - ' + esc(rf.kb) + ' - ' + esc(rf.d) + ')</div>' +
            '<div class="srback"><a href="#" data-simexit="1">&laquo; ' + L('返回 “' + esc(state.query || res.query) + '” 的图片搜索结果', 'Back to results for "' + esc(state.query || res.query) + '"') + '</a></div>' +
          '</div>' +
        '</div>';
    }

    // Spell suggestion bar ("Did you mean")
    var sugHtml = '';
    if (res.suggestion) {
      sugHtml = '<div class="gsug">' + L('您是不是要找：', 'Did you mean: ') + '<a href="#" data-sim="' + esc(res.suggestion) + '"><b><i>' + esc(res.suggestion) + '</i></b></a></div>';
    }

    // Build 4-column authentic 2009 Google Images table grid OR genuine zero-results state
    var mainBodyHtml = '';
    if (totalItems === 0) {
      var resetLink = hasActiveFilter
        ? '<p><a href="#" data-iclear="1"><b>' + L('清除尺寸与颜色筛选条件', 'Clear size and color filters') + '</b></a></p>'
        : '';
      mainBodyHtml =
        '<div id="nores">' +
          '<p>' + (zh
            ? '找不到和您的查询 “<b>' + esc(res.query) + '</b>” 相符的图片。'
            : 'Your search - <b>' + esc(res.query) + '</b> - did not match any image results.') + '</p>' +
          resetLink +
          '<p>' + L('建议：', 'Suggestions:') + '</p>' +
          '<ul>' +
            '<li>' + L('请检查输入字词有无错误。', 'Make sure all words are spelled correctly.') + '</li>' +
            '<li>' + L('请尝试其他查询词。', 'Try different keywords.') + '</li>' +
            '<li>' + L('请改用较常见的字词或放宽筛选条件。', 'Try more general keywords or fewer filters.') + '</li>' +
          '</ul>' +
        '</div>';
    } else {
      var rowsHtml = '';
      for (var r = 0; r < slice.length; r += 4) {
        rowsHtml += '<tr>';
        for (var c = 0; c < 4; c++) {
          var it = slice[r + c];
          if (!it) { rowsHtml += '<td width="25%"></td>'; continue; }
          var isVis = !!visited[it.u];
          var tShort = it.t.length > 36 ? it.t.slice(0, 34) + '...' : it.t;
          var extStr = esc(it.ext || 'jpg');
          var thumbInner = '';
          if (it.failMode === 'thumb' && (it.status === '404' || it.status === 'geocities')) {
            // Authentic Chrome 3.0 / WebKit 532 broken <img> placeholder box inside <a> border
            var bw = Math.min(138, Math.max(96, it.tw || 124));
            var bh = Math.min(96, Math.max(68, it.th || 84));
            thumbInner =
              '<span class="ibrok" style="width:' + bw + 'px;height:' + bh + 'px">' +
                '<img src="' + brokenIconUri + '" width="16" height="16" alt="">' +
                '<span class="ibalt">' + esc(shortFileName(it.u, it.t)) + '</span>' +
              '</span>';
          } else {
            var gSrc = resolveGridSrc(M, it);
            thumbInner = '<img ' + imageAttrs(it, gSrc) + ' width="' + it.tw + '" height="' + it.th + '" alt="' + esc(it.t) + '">';
          }
          rowsHtml +=
            '<td width="25%" valign="bottom" class="icell">' +
              '<a href="#" class="ith' + (isVis ? ' vis' : '') + '" data-idx="' + (startIdx + r + c) + '" data-url="http://' + esc(it.u) + '">' +
                thumbInner +
              '</a>' +
              '<div class="itit">' + highlight(tShort, res.tokens, isSimMode ? '' : res.query) + '</div>' +
              '<div class="idim">' + it.w + ' &times; ' + it.h + ' - ' + esc(it.kb) + ' - ' + extStr + '</div>' +
              '<div class="idom">' + esc(it.d) + '</div>' +
              '<div class="isim"><a href="#" data-simid="' + esc(it.id) + '">' + L('类似图片', 'Find similar images') + '</a></div>' +
            '</td>';
        }
        rowsHtml += '</tr>';
      }
      var relHtml = '';
      if (res.related && res.related.length) {
        relHtml = '<div id="irel"><span>' + L('相关搜索：', 'Related searches: ') + '</span>' +
          res.related.map(function (rq) { return '<a href="#" data-sim="' + esc(rq) + '">' + esc(rq) + '</a>'; }).join(' &nbsp;&middot;&nbsp; ') +
        '</div>';
      }
      mainBodyHtml = '<table id="igrid">' + rowsHtml + '</table>' + relHtml + buildPagination(page, totalPages, zh);
    }

    // Optional Show options left sidebar (size + B&W + 10 color swatches)
    var optsHtml = '';
    if (state.showOpts) {
      var szs = [['any', L('所有尺寸', 'Any size')], ['large', L('大', 'Large')], ['medium', L('中', 'Medium')], ['icon', L('图标', 'Icon')]];
      var cols = [['any', L('所有颜色', 'Any color')], ['bw', L('黑白', 'Black and white')]];
      var swatches = [['red', '#cc0000'], ['orange', '#fb940b'], ['yellow', '#ffff00'], ['green', '#00cc00'], ['blue', '#0000ff'], ['purple', '#800080'], ['pink', '#ff99cc'], ['brown', '#8b4513'], ['white', '#ffffff'], ['gray', '#888888'], ['black', '#000000']];
      optsHtml = '<td id="leftnav" valign="top"><ul class="optl">';
      for (var si = 0; si < szs.length; si++) {
        var act = (opts.size || 'any') === szs[si][0];
        optsHtml += '<li>' + (act ? ('<b>' + szs[si][1] + '</b>') : ('<a href="#" data-isz="' + szs[si][0] + '">' + szs[si][1] + '</a>')) + '</li>';
      }
      optsHtml += '</ul><div class="optsep"></div><ul class="optl">';
      for (var ci = 0; ci < cols.length; ci++) {
        var actc = (opts.color || 'any') === cols[ci][0];
        optsHtml += '<li>' + (actc ? ('<b>' + cols[ci][1] + '</b>') : ('<a href="#" data-icol="' + cols[ci][0] + '">' + cols[ci][1] + '</a>')) + '</li>';
      }
      optsHtml += '</ul><div class="swatches">';
      for (var sw = 0; sw < swatches.length; sw++) {
        var sck = swatches[sw][0], shex = swatches[sw][1];
        optsHtml += '<a href="#" data-icol="' + sck + '" class="sw' + (opts.color === sck ? ' on' : '') + '" style="background:' + shex + '" title="' + sck + '"></a>';
      }
      optsHtml += '</div>';
      if (hasActiveFilter) {
        optsHtml += '<div style="margin-top:8px"><a href="#" data-iclear="1">' + L('重置筛选', 'Reset filters') + '</a></div>';
      }
      optsHtml += '</td>';
    }

    var countText = totalItems === 0
      ? (zh ? '没有找到符合 <b>' + esc(res.query) + '</b> 的图片（用时 <b>' + res.elapsed + '</b> 秒）'
            : 'No image results for <b>' + esc(res.query) + '</b>.  (<b>' + res.elapsed + '</b> seconds)')
      : isSimMode
      ? (zh
          ? '共有 <b>' + res.totalStr + '</b> 项类似图片，以下是第 <b>' + (startIdx + 1) + '</b> - <b>' + (startIdx + slice.length) + '</b> 项 （用时 <b>' + res.elapsed + '</b> 秒）'
          : 'Similar images <b>' + (startIdx + 1) + '</b> - <b>' + (startIdx + slice.length) + '</b> of <b>' + res.totalStr + '</b>.  (<b>' + res.elapsed + '</b> seconds)')
      : (zh
          ? '共有 <b>' + res.totalStr + '</b> 项符合 <b>' + esc(res.query) + '</b> 的图片结果，以下是第 <b>' + (startIdx + 1) + '</b> - <b>' + (startIdx + slice.length) + '</b> 项 （用时 <b>' + res.elapsed + '</b> 秒）'
          : 'Results <b>' + (startIdx + 1) + '</b> - <b>' + (startIdx + slice.length) + '</b> of <b>' + res.totalStr + '</b> for <b>' + esc(res.query) + '</b>.  (<b>' + res.elapsed + '</b> seconds)');

    // Only serialize current page slice for preview click lookup (keeps srcdoc tiny and fast!)
    var sliceJson = JSON.stringify(slice.map(function (x) {
      var cSrc = resolveCachedSrc(M, x);
      var gSrc = resolveGridSrc(M, x);
      return {
        id: x.id, t: x.t, d: x.d, u: x.u, w: x.w, h: x.h, kb: x.kb, ext: x.ext || 'jpg',
        src: cSrc, cachedSrc: cSrc, gridSrc: gSrc,
        site: x.site || '', status: x.status || '', failMode: x.failMode || ''
      };
    }));

    return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="fna-responsive" content="1"><title>' + esc(state.query || res.query) + ' - Google Images</title><style>' +
      'html,body{margin:0;padding:0;background:#fff;color:#000;font:13px/1.35 arial,sans-serif}' +
      'a{color:#00c}a:visited,a.vis{color:#551a8b}' +
      '#gbar{height:22px;padding:0 8px;font-size:13px;border-bottom:1px solid #c9d7f1;display:flex;justify-content:space-between;align-items:center;white-space:nowrap}' +
      '#gbar .glk a,#gbar .glk b{margin-right:10px}#gbar .grk{font-size:12px}#gbar .grk a{margin:0 4px}' +
      '#shead{padding:10px 12px;display:flex;align-items:center;gap:12px}' +
      '#logo img{display:block;border:0}' +
      '#sfrm{display:flex;align-items:center;gap:5px;flex:1;max-width:560px;min-width:0}' +
      '#qinp{flex:1;min-width:0;height:24px;font:16px arial,sans-serif;padding:2px 5px;border:1px solid #999;border-top-color:#666;border-left-color:#666;color:#000;background:#fff;outline:none}' +
      '#sbtn{height:28px;padding:0 12px;font:13px arial,sans-serif;cursor:pointer;flex:none}' +
      '#sadv{font-size:11px;line-height:14px;white-space:nowrap}' +
      '#ssb{background:#e5ecf9;border-top:1px solid #36c;padding:4px 10px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}' +
      '#ssb .opts{font-size:12px;margin-left:10px}#ssb .cnt{font-size:12px}' +
      '#main{width:100%;border-collapse:collapse;margin-top:8px}' +
      '#leftnav{width:136px;padding:4px 8px 0 12px;border-right:1px solid #d3e1f9;font-size:12px}' +
      '.optl{list-style:none;margin:0;padding:0;line-height:21px}.optsep{height:1px;background:#d3e1f9;margin:7px 0}' +
      '.swatches{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.sw{display:block;width:15px;height:15px;border:1px solid #888}.sw.on{outline:2px solid #000}' +
      '#simref{display:flex;align-items:center;gap:12px;background:#f4f7fc;border:1px solid #c9d7f1;padding:7px 10px;margin:4px 6px 10px;font-size:12px}' +
      '#simref img{display:block;max-width:74px;max-height:54px;border:1px solid #999;background:#fff;flex:none}' +
      '.srinfo{min-width:0;line-height:17px}.srmeta{font-size:11px;color:#666;word-break:break-word}.srback{font-size:11px;margin-top:2px}' +
      '.gsug{font-size:14px;color:#cc0000;margin:4px 6px 10px}.gsug a{color:#00c}' +
      '#nores{padding:10px 8px 24px;max-width:560px;font-size:13px;line-height:1.5}#nores ul{margin:6px 0 0 20px;padding:0}' +
      '#igrid{width:100%;border-collapse:collapse;table-layout:fixed}' +
      '.icell{padding:10px 8px 16px;text-align:center;vertical-align:bottom}' +
      '.ith{display:inline-block;line-height:0;border:1px solid #00c;padding:0;text-decoration:none}.ith.vis{border-color:#551a8b}' +
      '.ith img{display:block;max-width:148px;max-height:112px}' +
      '.ibrok{display:flex;align-items:flex-start;gap:4px;box-sizing:border-box;padding:5px;background:#fff;border:1px solid #c8c8c8;text-align:left;overflow:hidden;line-height:14px}' +
      '.ibrok img{width:16px;height:16px;flex:none;display:block}' +
      '.ibalt{font:11px/14px arial,sans-serif;color:#333;word-break:break-all;overflow:hidden;max-height:56px}' +
      '.itit{margin-top:4px;font-size:12px;color:#000;line-height:15px;word-wrap:break-word}' +
      '.idim{font-size:11px;color:#666;line-height:14px}.idom{font-size:11px;color:#008000;line-height:14px}.isim{font-size:11px;line-height:14px}.isim a{color:#77c}' +
      '#irel{margin:8px 8px 6px;padding:8px 0;border-top:1px solid #e5ecf9;font-size:12px;color:#666}#irel a{color:#00c}' +
      '#nav{margin:14px auto 16px;border-collapse:collapse;text-align:center;font-size:13px}' +
      '#nav td{padding:0 1px;vertical-align:top;text-align:center}#nav td.cur{font-weight:bold;color:#000}#nav td a{text-decoration:none;color:#00c}#nav td a:hover{text-decoration:underline}' +
      '#nav td.b a{font-weight:bold}#nav td.b div{margin-top:2px}' +
      '.csb{display:block;height:26px;background:url("' + sprite + '") no-repeat;margin:0 auto}' +
      '.gstart{width:22px;background-position:-24px 0}.gprev{width:44px;background-position:0 0}' +
      '.gcur{width:16px;background-position:-44px 0}.go{width:16px;background-position:-60px 0}' +
      '.gnext{width:60px;background-position:-76px 0}.gend{width:38px;background-position:-76px 0}' +
      '#ft{text-align:center;font-size:11px;color:#666;padding:10px 0 18px;border-top:1px solid #c9d7f1;margin-top:10px}#ft a{color:#00c;margin:0 6px}' +
      '#stbar{position:fixed;left:0;bottom:0;max-width:75%;padding:2px 7px;background:#e4ebf5;border-top:1px solid #b8c6db;border-right:1px solid #b8c6db;border-top-right-radius:3px;font:11px/15px Tahoma,Arial,sans-serif;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:none;pointer-events:none;z-index:99}' +
      '@media (max-width:640px){' +
        '#gbar{overflow-x:auto;font-size:12px}#gbar .grk{display:none}' +
        '#shead{flex-wrap:wrap;gap:6px;padding:6px 8px}#sadv{display:none}' +
        '#sfrm{flex-basis:100%;max-width:100%}#qinp{font-size:14px}#sbtn{padding:0 8px;font-size:12px}' +
        '#main,#main>tbody,#main>tbody>tr,#main>tbody>tr>td{display:block;width:auto!important}' +
        '#leftnav{border-right:0;border-bottom:1px solid #d3e1f9;padding:4px 10px 6px}' +
        '.optl{display:flex;flex-wrap:wrap;gap:4px 12px;line-height:20px}' +
        '#igrid,#igrid>tbody{display:block;width:100%}' +
        '#igrid tr{display:flex;flex-wrap:wrap;width:100%}' +
        '.icell{display:block;width:50%;box-sizing:border-box;padding:8px 5px 14px;overflow:hidden}' +
        '.ith{max-width:100%}.ith img{max-width:100%;height:auto;max-height:112px}' +
        '.ibrok{max-width:100%}' +
        '.idom{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '}' +
    'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}input[type=submit],input[type=text],#qinp,#sbtn{-webkit-appearance:none;appearance:none;border-radius:0;color:#000}input[type=submit],#sbtn{background:linear-gradient(#fff,#e2e2e2);border:1px solid #999}' +
      '</style></head><body>' +
      buildNavBar('images', zh) +
      '<div id="shead">' +
        '<a id="logo" href="#" title="Go to Google Home"><img src="' + M.imgLogo + '" width="146" height="30" alt="Google Images"></a>' +
        '<form id="sfrm"><input id="qinp" type="text" value="' + esc(state.query || res.query) + '" maxlength="2048" autocomplete="off"><input id="sbtn" type="submit" value="' + L('搜索图片', 'Search Images') + '"></form>' +
        '<div id="sadv"><a href="#" data-nav="adv">' + L('高级图片搜索', 'Advanced Image Search') + '</a><br><a href="#" data-nav="pref">' + L('使用偏好', 'Preferences') + '</a></div>' +
      '</div>' +
      '<div id="ssb">' +
        '<div><b>' + L('图片', 'Images') + '</b> <a href="#" id="opt-tgl" class="opts">' + (state.showOpts ? L('隐藏选项', 'Hide options') : L('显示选项...', 'Show options...')) + '</a></div>' +
        '<div class="cnt">' + countText + '</div>' +
      '</div>' +
      '<table id="main"><tr>' + optsHtml + '<td valign="top" style="padding:4px 10px;">' + simRefHtml + sugHtml + mainBodyHtml + '</td></tr></table>' +
      '<div id="ft">&copy;2009 Google - <a href="#" data-home="1">' + L('Google 首页', 'Google Home') + '</a> - <a href="#" data-nav="priv">' + L('隐私权', 'Privacy') + '</a></div>' +
      '<div id="stbar"></div>' +
      '<script>(function(){' +
        'parent.GMEDIA.paintReposts(document);' +
        'var START=' + startIdx + ';var SLICE=' + sliceJson + ';' +
        'var st=document.getElementById("stbar");' +
        'document.addEventListener("mouseover",function(e){var a=e.target.closest("a[data-url]");if(a){st.textContent=a.getAttribute("data-url");st.style.display="block";}});' +
        'document.addEventListener("mouseout",function(e){if(e.target.closest("a[data-url]"))st.style.display="none";});' +
        'document.getElementById("logo").onclick=function(e){e.preventDefault();parent.postMessage({cw:"ghome"},"*");};' +
        'document.getElementById("sfrm").onsubmit=function(e){e.preventDefault();var v=document.getElementById("qinp").value.trim();if(v)parent.postMessage({cw:"gsearch",q:v,p:1,tab:"images"},"*");};' +
        'document.getElementById("opt-tgl").onclick=function(e){e.preventDefault();parent.postMessage({cw:"gopts"},"*");};' +
        'document.addEventListener("click",function(e){' +
          'var a=e.target.closest("a");if(!a||a.id==="logo")return;e.preventDefault();' +
          'var tb=a.getAttribute("data-tab");if(tb){parent.postMessage({cw:"gtab",tab:tb},"*");return;}' +
          'var sk=a.getAttribute("data-site");if(sk){parent.postMessage({cw:"open",key:sk},"*");return;}' +
          'var ix=a.getAttribute("data-idx");if(ix!=null){var item=SLICE[(+ix)-START];if(item){a.classList.add("vis");parent.postMessage({cw:"gvis",u:item.u},"*");parent.postMessage({cw:"gimgopen",item:item},"*");}return;}' +
          'var sid=a.getAttribute("data-simid");if(sid){parent.postMessage({cw:"gimgsim",id:sid},"*");return;}' +
          'if(a.getAttribute("data-simexit")){parent.postMessage({cw:"gimgsim",id:""},"*");return;}' +
          'var pn=a.getAttribute("data-p");if(pn){parent.postMessage({cw:"gpage",p:+pn},"*");return;}' +
          'var isz=a.getAttribute("data-isz");if(isz){parent.postMessage({cw:"gimgopt",k:"size",v:isz},"*");return;}' +
          'var ico=a.getAttribute("data-icol");if(ico){parent.postMessage({cw:"gimgopt",k:"color",v:ico},"*");return;}' +
          'if(a.getAttribute("data-iclear")){parent.postMessage({cw:"gimgopt",k:"reset",v:"any"},"*");return;}' +
          'var sm=a.getAttribute("data-sim");if(sm){parent.postMessage({cw:"gsearch",q:sm,p:1,tab:"images"},"*");return;}' +
          'if(a.getAttribute("data-home")){parent.postMessage({cw:"ghome"},"*");return;}' +
        '});' +
      '})();<\/script>' +
    '</body></html>';
  }

  /* ---------- Render Google Videos 2009 ---------- */
  function renderVideos(state) {
    var M = window.GMEDIA_DATA || {};
    var sprite = (window.GSEARCH_DATA && GSEARCH_DATA.sprite) || '';
    var res = runVideos(state.query, state.vidOpts);
    if (!res) return '';
    var zh = (state.lang || (res.cjk ? 'zh' : 'en')) === 'zh';
    function L(z, e) { return zh ? z : e; }

    var perPage = 10;
    var totalItems = res.items.length;
    var totalPages = totalItems > 0 ? Math.ceil(totalItems / perPage) : 0;
    var page = totalPages > 0 ? Math.max(1, Math.min(totalPages, state.page || 1)) : 1;
    var startIdx = (page - 1) * perPage;
    var slice = res.items.slice(startIdx, startIdx + perPage);
    var opts = state.vidOpts || {};
    var hasActiveFilter = (opts.dur && opts.dur !== 'any') || (opts.src && opts.src !== 'any');
    var visited = state.visited || {};

    function starsHtml(val) {
      var full = Math.floor(val || 4);
      var half = (val - full) >= 0.4;
      var s = '';
      for (var i = 0; i < 5; i++) {
        if (i < full) s += '<span class="st sf">&#9733;</span>';
        else if (i === full && half) s += '<span class="st sf">&#9733;</span>';
        else s += '<span class="st se">&#9734;</span>';
      }
      return '<span class="stars">' + s + '</span>';
    }

    var bodyHtml = '';
    if (totalItems === 0) {
      bodyHtml = '<div id="nores"><p>' + (zh
        ? '找不到和您的查询 “<b>' + esc(res.query) + '</b>” 相符的视频。'
        : 'Your search - <b>' + esc(res.query) + '</b> - did not match any videos.') + '</p>' +
        (hasActiveFilter ? '<p><a href="#" data-vclear="1"><b>' + L('清除视频筛选条件', 'Clear video filters') + '</b></a></p>' : '') +
        '</div>';
    } else {
      var rowsHtml = '';
      for (var i = 0; i < slice.length; i++) {
        var v = slice[i];
        var isVis = !!visited[v.u];
        var actAttr = v.site
          ? 'data-site="' + esc(v.site) + '"'
          : 'data-vplay="' + i + '"';
        rowsHtml +=
          '<li class="vg">' +
            '<table cellpadding="0" cellspacing="0" border="0"><tr>' +
              '<td valign="top" width="128">' +
                '<a href="#" class="vth' + (isVis ? ' vis' : '') + '" ' + actAttr + ' data-url="http://' + esc(v.u) + '">' +
                  '<img src="' + resolveCachedSrc(M, v) + '" width="116" height="87" style="object-fit:contain;background:#000" alt="' + esc(v.t) + '">' +
                  '<span class="vdur">' + esc(v.dur) + '</span>' +
                '</a>' +
              '</td>' +
              '<td valign="top">' +
                '<h3 class="vr"><a href="#" class="vl' + (isVis ? ' vis' : '') + '" ' + actAttr + ' data-url="http://' + esc(v.u) + '">' + highlight(v.t, res.tokens, res.query) + '</a></h3>' +
                '<div class="vmeta">' + esc(v.dur) + ' - ' + esc(v.date) + ' - ' + L('上传者：', 'Uploaded by ') + esc(v.user) + ' &nbsp;' + starsHtml(v.stars) + '</div>' +
                '<div class="vsn">' + highlight(v.s, res.tokens, res.query) + '</div>' +
                '<div class="vu"><cite>' + esc(v.u) + '</cite> - <span class="vv">' + esc(v.views) + '</span> - <a href="#" class="fl" data-q="' + esc(res.query) + '">' + L('相关视频', 'Related videos') + '</a></div>' +
              '</td>' +
            '</tr></table>' +
          '</li>';
      }
      bodyHtml = '<ol id="vrso">' + rowsHtml + '</ol>' + buildPagination(page, totalPages, zh);
    }

    var optsHtml = '';
    if (state.showOpts) {
      var durs = [['any', L('任意时长', 'Any duration')], ['short', L('短片 (0-4 分钟)', 'Short (0-4 min.)')], ['med', L('中等 (4-20 分钟)', 'Medium (4-20 min.)')], ['long', L('长片 (20+ 分钟)', 'Long (20+ min.)')]];
      var srcs = [['any', L('所有来源', 'Any source')], ['youtube.com', 'youtube.com'], ['video.google.com', 'video.google.com'], ['vimeo.com', 'vimeo.com'], ['youku.com', 'youku.com'], ['tudou.com', 'tudou.com']];
      optsHtml = '<td id="leftnav" valign="top"><ul class="optl">';
      for (var di = 0; di < durs.length; di++) {
        var ad = (opts.dur || 'any') === durs[di][0];
        optsHtml += '<li>' + (ad ? ('<b>' + durs[di][1] + '</b>') : ('<a href="#" data-vdur="' + durs[di][0] + '">' + durs[di][1] + '</a>')) + '</li>';
      }
      optsHtml += '</ul><div class="optsep"></div><ul class="optl">';
      for (var si = 0; si < srcs.length; si++) {
        var as = (opts.src || 'any') === srcs[si][0];
        optsHtml += '<li>' + (as ? ('<b>' + srcs[si][1] + '</b>') : ('<a href="#" data-vsrc="' + srcs[si][0] + '">' + srcs[si][1] + '</a>')) + '</li>';
      }
      optsHtml += '</ul></td>';
    }

    var countText = totalItems === 0
      ? (zh ? '没有找到符合 <b>' + esc(res.query) + '</b> 的视频（用时 <b>' + res.elapsed + '</b> 秒）'
            : 'No video results for <b>' + esc(res.query) + '</b>.  (<b>' + res.elapsed + '</b> seconds)')
      : (zh
          ? '共有 <b>' + res.totalStr + '</b> 项符合 <b>' + esc(res.query) + '</b> 的视频结果，以下是第 <b>' + (startIdx + 1) + '</b> - <b>' + (startIdx + slice.length) + '</b> 项 （用时 <b>' + res.elapsed + '</b> 秒）'
          : 'Results <b>' + (startIdx + 1) + '</b> - <b>' + (startIdx + slice.length) + '</b> of <b>' + res.totalStr + '</b> for <b>' + esc(res.query) + '</b>.  (<b>' + res.elapsed + '</b> seconds)');

    return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="fna-responsive" content="1"><title>' + esc(res.query) + ' - Google Videos</title><style>' +
      'html,body{margin:0;padding:0;background:#fff;color:#000;font:13px/1.35 arial,sans-serif}' +
      'a{color:#00c}a:visited,a.vis{color:#551a8b}' +
      '#gbar{height:22px;padding:0 8px;font-size:13px;border-bottom:1px solid #c9d7f1;display:flex;justify-content:space-between;align-items:center;white-space:nowrap}' +
      '#gbar .glk a,#gbar .glk b{margin-right:10px}#gbar .grk{font-size:12px}#gbar .grk a{margin:0 4px}' +
      '#shead{padding:10px 12px;display:flex;align-items:center;gap:12px}' +
      '#logo img{display:block;border:0}' +
      '#sfrm{display:flex;align-items:center;gap:5px;flex:1;max-width:560px;min-width:0}' +
      '#qinp{flex:1;min-width:0;height:24px;font:16px arial,sans-serif;padding:2px 5px;border:1px solid #999;border-top-color:#666;border-left-color:#666;color:#000;background:#fff;outline:none}' +
      '#sbtn{height:28px;padding:0 12px;font:13px arial,sans-serif;cursor:pointer;flex:none}' +
      '#sadv{font-size:11px;line-height:14px;white-space:nowrap}' +
      '#ssb{background:#e5ecf9;border-top:1px solid #36c;padding:4px 10px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}' +
      '#ssb .opts{font-size:12px;margin-left:10px}#ssb .cnt{font-size:12px}' +
      '#main{width:100%;border-collapse:collapse;margin-top:8px}' +
      '#leftnav{width:146px;padding:4px 8px 0 12px;border-right:1px solid #d3e1f9;font-size:12px}' +
      '.optl{list-style:none;margin:0;padding:0;line-height:21px}.optsep{height:1px;background:#d3e1f9;margin:7px 0}' +
      '#nores{padding:12px 14px 24px;max-width:560px;font-size:13px;line-height:1.5}' +
      '#vrso{list-style:none;margin:0;padding:4px 14px}' +
      'li.vg{margin:0 0 16px;max-width:640px}' +
      '.vth{position:relative;display:inline-block;line-height:0;border:1px solid #00c}.vth.vis{border-color:#551a8b}' +
      '.vth img{display:block;object-fit:cover}' +
      '.vdur{position:absolute;right:2px;bottom:2px;background:#000;color:#fff;font:bold 10px/13px arial,sans-serif;padding:0 3px;opacity:.86}' +
      'h3.vr{margin:0;font-size:15px;font-weight:normal;line-height:1.25}' +
      '.vmeta{font-size:11px;color:#666;margin:2px 0 3px}.stars{letter-spacing:-1px}.sf{color:#e89c00}.se{color:#bbb}' +
      '.vsn{font-size:13px;color:#000;line-height:1.38;margin-bottom:2px}' +
      '.vu{font-size:12px;color:#666}cite{font-style:normal;color:#008000}.vu a.fl{color:#77c}' +
      '#nav{margin:14px auto 16px;border-collapse:collapse;text-align:center;font-size:13px}' +
      '#nav td{padding:0 1px;vertical-align:top;text-align:center}#nav td.cur{font-weight:bold;color:#000}#nav td a{text-decoration:none;color:#00c}#nav td a:hover{text-decoration:underline}' +
      '#nav td.b a{font-weight:bold}#nav td.b div{margin-top:2px}' +
      '.csb{display:block;height:26px;background:url("' + sprite + '") no-repeat;margin:0 auto}' +
      '.gstart{width:22px;background-position:-24px 0}.gprev{width:44px;background-position:0 0}' +
      '.gcur{width:16px;background-position:-44px 0}.go{width:16px;background-position:-60px 0}' +
      '.gnext{width:60px;background-position:-76px 0}.gend{width:38px;background-position:-76px 0}' +
      '#ft{text-align:center;font-size:11px;color:#666;padding:10px 0 18px;border-top:1px solid #c9d7f1;margin-top:10px}#ft a{color:#00c;margin:0 6px}' +
      '#stbar{position:fixed;left:0;bottom:0;max-width:75%;padding:2px 7px;background:#e4ebf5;border-top:1px solid #b8c6db;border-right:1px solid #b8c6db;border-top-right-radius:3px;font:11px/15px Tahoma,Arial,sans-serif;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:none;pointer-events:none;z-index:99}' +
      '#vmodal{position:fixed;inset:0;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center;z-index:200}' +
      '#vbox{width:460px;background:#fff;border:1px solid #666;box-shadow:0 3px 12px rgba(0,0,0,.35)}' +
      '#vbh{background:#e5ecf9;border-bottom:1px solid #36c;padding:6px 10px;display:flex;justify-content:space-between;font-weight:bold;font-size:12px}' +
      '#vscr{background:#111;color:#ddd;height:240px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px;box-sizing:border-box}' +
      '#vbar{background:linear-gradient(#e8e8e8,#c8c8c8);border-top:1px solid #888;padding:4px 8px;font:11px Arial;color:#333;display:flex;justify-content:space-between}' +
      '@media (max-width:640px){' +
        '#gbar{overflow-x:auto;font-size:12px}#gbar .grk{display:none}' +
        '#shead{flex-wrap:wrap;gap:6px;padding:6px 8px}#sadv{display:none}' +
        '#sfrm{flex-basis:100%;max-width:100%}#qinp{font-size:14px}#sbtn{padding:0 8px;font-size:12px}' +
        '#main,#main>tbody,#main>tbody>tr,#main>tbody>tr>td{display:block;width:auto!important}' +
        '#leftnav{border-right:0;border-bottom:1px solid #d3e1f9;padding:4px 10px 6px}' +
        '.optl{display:flex;flex-wrap:wrap;gap:4px 12px;line-height:20px}' +
        '#vrso{padding:4px 10px}' +
        'li.vg table,li.vg tbody,li.vg tr,li.vg td{display:block;width:auto!important}' +
        '.vth{margin-bottom:6px}#vbox{width:calc(100vw - 24px);max-width:460px}' +
      '}' +
    'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}input[type=submit],input[type=text],#qinp,#sbtn{-webkit-appearance:none;appearance:none;border-radius:0;color:#000}input[type=submit],#sbtn{background:linear-gradient(#fff,#e2e2e2);border:1px solid #999}' +
      '</style></head><body>' +
      buildNavBar('videos', zh) +
      '<div id="shead">' +
        '<a id="logo" href="#" title="Go to Google Home"><img src="' + M.vidLogo + '" width="139" height="30" alt="Google Videos"></a>' +
        '<form id="sfrm"><input id="qinp" type="text" value="' + esc(res.query) + '" maxlength="2048" autocomplete="off"><input id="sbtn" type="submit" value="' + L('搜索视频', 'Search Videos') + '"></form>' +
        '<div id="sadv"><a href="#" data-nav="adv">' + L('高级视频搜索', 'Advanced Video Search') + '</a><br><a href="#" data-nav="pref">' + L('使用偏好', 'Preferences') + '</a></div>' +
      '</div>' +
      '<div id="ssb">' +
        '<div><b>' + L('视频', 'Videos') + '</b> <a href="#" id="opt-tgl" class="opts">' + (state.showOpts ? L('隐藏选项', 'Hide options') : L('显示选项...', 'Show options...')) + '</a></div>' +
        '<div class="cnt">' + countText + '</div>' +
      '</div>' +
      '<table id="main"><tr>' + optsHtml + '<td valign="top">' + bodyHtml + '</td></tr></table>' +
      '<div id="ft">&copy;2009 Google - <a href="#" data-home="1">' + L('Google 首页', 'Google Home') + '</a> - <a href="#" data-nav="priv">' + L('隐私权', 'Privacy') + '</a></div>' +
      '<div id="stbar"></div>' +
      '<div id="vmodal"><div id="vbox"><div id="vbh"><span id="vbt"></span><a href="#" id="vcls" style="color:#00c;text-decoration:none;">[&times;]</a></div><div id="vscr"><div style="font-size:13px;font-weight:bold;color:#fff;margin-bottom:8px;" id="vmsg1"></div><div style="font-size:11px;color:#aaa;max-width:360px;line-height:16px;" id="vmsg2"></div></div><div id="vbar"><span>&#9654; 0:00 / <b id="vbdur">0:00</b></span><span>Adobe Flash Player 10</span></div></div></div>' +
      '<script>(function(){' +
        'var SLICE=' + JSON.stringify(slice.map(function (x) { return { t: x.t, u: x.u, dur: x.dur, fcc: !!x.fcc }; })) + ';' +
        'var st=document.getElementById("stbar"),vm=document.getElementById("vmodal");' +
        'document.addEventListener("mouseover",function(e){var a=e.target.closest("a[data-url]");if(a){st.textContent=a.getAttribute("data-url");st.style.display="block";}});' +
        'document.addEventListener("mouseout",function(e){if(e.target.closest("a[data-url]"))st.style.display="none";});' +
        'document.getElementById("logo").onclick=function(e){e.preventDefault();parent.postMessage({cw:"ghome"},"*");};' +
        'document.getElementById("sfrm").onsubmit=function(e){e.preventDefault();var v=document.getElementById("qinp").value.trim();if(v)parent.postMessage({cw:"gsearch",q:v,p:1,tab:"videos"},"*");};' +
        'document.getElementById("opt-tgl").onclick=function(e){e.preventDefault();parent.postMessage({cw:"gopts"},"*");};' +
        'document.getElementById("vcls").onclick=function(e){e.preventDefault();vm.style.display="none";};' +
        'vm.onclick=function(e){if(e.target===vm)vm.style.display="none";};' +
        'document.addEventListener("click",function(e){' +
          'var a=e.target.closest("a");if(!a||a.id==="logo"||a.id==="vcls")return;e.preventDefault();' +
          'var tb=a.getAttribute("data-tab");if(tb){parent.postMessage({cw:"gtab",tab:tb},"*");return;}' +
          'var sk=a.getAttribute("data-site");if(sk){a.classList.add("vis");parent.postMessage({cw:"gvis",u:a.getAttribute("data-url")||""},"*");parent.postMessage({cw:"open",key:sk},"*");return;}' +
          'var vp=a.getAttribute("data-vplay");if(vp!=null){var item=SLICE[+vp];if(item){a.classList.add("vis");parent.postMessage({cw:"gvis",u:item.u},"*");document.getElementById("vbt").textContent=item.t;document.getElementById("vbdur").textContent=item.dur;document.getElementById("vmsg1").textContent=item.fcc?' + JSON.stringify(L('视频暂不可用', 'This video is temporarily unavailable')) + ':' + JSON.stringify(L('无法连接到视频流服务器', 'Unable to connect to remote video stream')) + ';document.getElementById("vmsg2").textContent=item.fcc?' + JSON.stringify(L('根据联邦通信委员会（FCC）第 09-4A 号紧急指令，该视频访问已受限。', 'Access to this video is restricted pursuant to FCC Emergency Directive 09-4A.')) + ':("http://"+item.u+" — "+' + JSON.stringify(L('远程主机超时或需要更新 Adobe Flash Player 10 插件。', 'Remote host timed out or Adobe Flash Player 10 plug-in required.')) + ');vm.style.display="flex";}return;}' +
          'var pn=a.getAttribute("data-p");if(pn){parent.postMessage({cw:"gpage",p:+pn},"*");return;}' +
          'var vd=a.getAttribute("data-vdur");if(vd){parent.postMessage({cw:"gvidopt",k:"dur",v:vd},"*");return;}' +
          'var vs=a.getAttribute("data-vsrc");if(vs){parent.postMessage({cw:"gvidopt",k:"src",v:vs},"*");return;}' +
          'if(a.getAttribute("data-vclear")){parent.postMessage({cw:"gvidopt",k:"reset",v:"any"},"*");return;}' +
          'var pq=a.getAttribute("data-q");if(pq){parent.postMessage({cw:"gsearch",q:pq,p:1,tab:"videos"},"*");return;}' +
          'if(a.getAttribute("data-home")){parent.postMessage({cw:"ghome"},"*");return;}' +
        '});' +
      '})();<\/script>' +
    '</body></html>';
  }

  window.GMEDIA = {
    paintReposts: paintReposts,
    runImages: runImages,
    runSimilarImages: runSimilarImages,
    runVideos: runVideos,
    renderImages: renderImages,
    renderVideos: renderVideos
  };
})();
