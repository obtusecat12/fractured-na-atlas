#!/usr/bin/env node
/* Repeatable regression & relevance test suite for docs/SEARCH_2009_PLAN.md Section 6.
 * Run from repo root: node site/sites/gsearch/test_search2009.js
 */
'use strict';

global.window = global;
for (const f of ['gmedia_data', 'gsearch_data', 'gmedia', 'gsearch']) {
  require('../../' + f + '.js');
}

let passed = 0;
let failed = 0;

function check(cond, msg) {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error('[FAIL]', msg);
  }
}

// 1. Zero-result gibberish query
{
  const w = GSEARCH.run('zzxq91873');
  const im = GMEDIA.runImages('zzxq91873', {});
  const wHtml = GSEARCH.render({ query: 'zzxq91873', page: 1, lang: 'zh' });
  const iHtml = GMEDIA.renderImages({ query: 'zzxq91873', page: 1, lang: 'zh', imgOpts: {} });
  check(w.results.length === 0, 'zzxq91873 web == 0');
  check(im.items.length === 0, 'zzxq91873 images == 0');
  check(!wHtml.includes('id="nav"') && !iHtml.includes('id="nav"'), 'zzxq91873 hides pagination');
  check(wHtml.includes('id="qinp"') && iHtml.includes('id="qinp"'), 'zzxq91873 keeps search input');
  check(!w.suggestion && !im.suggestion, 'zzxq91873 disables spell guess');
}

// 2. Product model precision: nokia n97 / 诺基亚 N97
for (const q of ['nokia n97', '诺基亚 N97']) {
  const ids = GMEDIA.runImages(q, {}).items.map(x => x.id);
  check(ids[0] === 'nokia_n97', `${q} -> nokia_n97 first (got ${ids[0]})`);
  check(!ids.includes('canon_powershot') && !ids.includes('custom_gym_shelter_cots_2009'), `${q} excludes canon & redcross cots`);
}

// 3. Food vs non-food: pizza / 披萨
for (const q of ['pizza', '披萨']) {
  const ids = GMEDIA.runImages(q, {}).items.map(x => x.id);
  check(ids[0] === 'pepperoni_pizza' || ids[0] === 'b1_070', `${q} -> real food photo first (got ${ids.slice(0, 3)})`);
  check(ids.includes('web_120'), `${q} includes printable pizza coupon web_120`);
  check(!ids.includes('ps3_slim') && !ids.includes('i80_highway'), `${q} excludes PS3 & highway`);
}

// 4. Bilingual alias & poster intent: 网吧 / internet cafe / 网吧比赛海报
for (const q of ['网吧', 'internet cafe']) {
  const ids = GMEDIA.runImages(q, {}).items.map(x => x.id);
  check(ids.includes('b1_035') || ids.includes('b1_040'), `${q} hits real internet cafe photos`);
}
{
  const ids = GMEDIA.runImages('网吧比赛海报', {}).items.map(x => x.id);
  check(ids[0] === 'web_116', `网吧比赛海报 -> web_116 first (got ${ids[0]})`);
}

// 5. Modifier + entity protection & strict word boundary: black cat / canon powershot
{
  const bc = GMEDIA.runImages('black cat', {}).items.map(x => x.id);
  check(bc[0] === 'black_cat', `black cat -> black_cat first (got ${bc[0]})`);
  check(!bc.includes('iphone_3gs'), 'black cat excludes black iPhone 3GS');

  const cp = GMEDIA.runImages('canon powershot', {}).items.map(x => x.id);
  check(cp[0] === 'canon_powershot', `canon powershot -> canon_powershot first (got ${cp[0]})`);
  check(!cp.includes('power_grid'), 'canon powershot excludes PG&E substation');
}

// 6. Operators: quotes, -exclude, site:, filetype:
{
  const rSite = GMEDIA.runImages('site:flickr.com', {});
  check(rSite.items.length > 0 && rSite.items.every(x => /(^|\.)flickr\.com$/i.test(x.d)), 'images site:flickr.com');
  const rFt = GMEDIA.runImages('filetype:gif', {});
  check(rFt.items.length > 0 && rFt.items.every(x => x.ext === 'gif'), 'images filetype:gif');
  const rEx = GMEDIA.runImages('cat -tabby -lolcat', {});
  check(rEx.items.length > 0 && rEx.items.every(x => !/tabby|lolcat/i.test(x.t + ' ' + x.k.join(' '))), 'images -exclude');
  const rPh = GMEDIA.runImages('"windows xp"', {});
  check(rPh.items.length > 0 && rPh.items.every(x => /windows xp/i.test(x.t + ' ' + x.k.join(' ') + ' ' + x.subjects.join(' '))), 'images "exact phrase"');

  const wSite = GSEARCH.run('site:wikipedia.org');
  check(wSite.results.length > 0 && wSite.results.every(x => /wikipedia\.org/i.test(x.u)), 'web site:wikipedia.org');
  const wEx = GSEARCH.run('windows 7 -activation -激活');
  check(wEx.results.length > 0 && wEx.results.every(x => !/\bactivation\b|激活/i.test(x.t + ' ' + x.s)), 'web -exclude');
  const wPh = GSEARCH.run('"windows 7"');
  check(wPh.results.length > 0 && wPh.results.every(x => /windows 7/i.test(x.t + ' ' + x.s + ' ' + (x.k || []).join(' '))), 'web "exact phrase"');
}

// 7. True B&W, genuine Icon, impossible filter combo
{
  const bw = GMEDIA.runImages('2009', { color: 'bw' });
  const bwHtml = GMEDIA.renderImages({ query: '2009', page: 1, imgOpts: { color: 'bw' } });
  check(bw.items.every(x => x.isBw === true), 'B&W only returns genuine low-sat monochrome images');
  check(!bwHtml.includes('filter:grayscale'), 'B&W never uses fake CSS grayscale');

  const ic = GMEDIA.runImages('icon', { size: 'icon' });
  check(ic.items.length > 0 && ic.items.every(x => x.kind === 'icon' || x.kind === 'avatar' || x.kind === 'tile' || Math.max(x.w, x.h) <= 256), 'Icon filter matches genuine icons/avatars/small tiles');

  const imp = GMEDIA.runImages('nokia n97', { color: 'pink', size: 'icon' });
  check(imp.items.length === 0, 'Impossible filter combo returns 0 without fallback');
}

// 8. Dynamic pagination boundaries: 0, 1, 15, 16, 17, 65 matched images
{
  const origImgs = GMEDIA_DATA.images;
  for (const n of [0, 1, 15, 16, 17, 65]) {
    GMEDIA_DATA.images = origImgs.slice(0, n).map((x, idx) => Object.assign({}, x, { d: 'pagetest.example.com', u: 'pagetest.example.com/' + idx + '.jpg' }));
    const totalPages = n > 0 ? Math.ceil(n / 16) : 0;
    const seen = new Set();
    for (let p = 1; p <= Math.max(1, totalPages); p++) {
      const html = GMEDIA.renderImages({ query: 'site:pagetest.example.com', page: p, imgOpts: {} });
      const hasNav = html.includes('id="nav"');
      check(n <= 16 ? !hasNav : hasNav, `pagination visibility n=${n} p=${p}`);
      const m = html.match(/var SLICE=(\[.*?\]);/);
      const sl = m ? JSON.parse(m[1]) : [];
      const exp = n === 0 ? 0 : (p < totalPages ? 16 : (n - (totalPages - 1) * 16));
      check(sl.length === exp, `pagination slice len n=${n} p=${p} (${sl.length}==${exp})`);
      for (const it of sl) {
        check(!seen.has(it.u), `no cross-page dup n=${n} p=${p} ${it.u}`);
        seen.add(it.u);
      }
    }
    check(seen.size === n, `all ${n} unique items covered across ${totalPages} pages`);
  }
  GMEDIA_DATA.images = origImgs;
}

// 9. OneBoxes, spell suggestion, determinism, base+repost counts, Similar Images, and resource-state failures
{
  check(!GMEDIA_DATA.images.some(x => x.id.startsWith('patina_')), 'All 6 old AI patina_* images replaced');
  const baseImgs = GMEDIA_DATA.images.filter(x => !x.repostOf);
  const repostImgs = GMEDIA_DATA.images.filter(x => !!x.repostOf);
  const gallery = require('./web09.json');
  const added = baseImgs.filter(x => x.id.startsWith('web09_'));
  check(baseImgs.length - added.length === 221, 'All 221 original images remain');
  check(added.length === gallery.length && added.length >= 1000, 'Full web09 gallery compiled');
  const assets = new Map(added.map(x => [x.id, x.src]));
  check(assets.size === gallery.length && new Set(assets.values()).size === gallery.length,
    'One independent file per new image');
  check(gallery.every(x => require('fs').existsSync(__dirname + '/../../' + assets.get(x.id))),
    'All on-demand image paths resolve');
  const covers = GMEDIA_DATA.videos.filter(v => v.srcRef);
  check(covers.length === gallery.filter(x => x.video).length && covers.every(v => assets.has(v.srcRef)),
    'Shared video covers resolve');
  for (const q of ['苹果', '香蕉', '西瓜', 'apple', 'banana', 'watermelon']) {
    check(GMEDIA.runImages(q, {}).items.some(x => x.id === 'web09_101_01'), 'Fruit still life: ' + q);
    check(GMEDIA.runVideos(q, {}).items.some(v => v.srcRef === 'web09_101_01'), 'Fruit video: ' + q);
  }
  for (const [q, group] of [['网站截图','site'],['横幅','10'],['图标集合','15'],['商业水印图','16'],
    ['PPT图','17'],['memes','18'],['PS教程','19'],['网页模版','site']]) {
    check(GMEDIA.runImages(q, {}).items.slice(0, 10).some(x => x.id.startsWith('web09_' + group + '_')),
      'First page includes the requested format: ' + q);
  }
  check(GMEDIA.runImages('英文网页截图', {}).items.filter(x => x.id.startsWith('web09_site_')).length === 18,
    'All eighteen standalone English pages indexed');
  check(GMEDIA.renderVideos({query:'教程', lang:'zh', vidOpts:{}}).includes('sites/gsearch/web09/'),
    'Video results render the shared JPEG paths');
  check(repostImgs.length >= 50, `Authentic 2009 repost variants >= 50 (got ${repostImgs.length})`);

  const manifest = require('./reprints.json');
  const index = new Map(GMEDIA_DATA.images.map(im => [im.id, im]));
  const copies = manifest.map(m => index.get(m.base + '__rp_' + m.suffix));
  check(copies.length > 0 && copies.every(x => x && x.repostOf &&
    x.clusterId === index.get(x.repostOf).clusterId && x.d !== index.get(x.repostOf).d),
    'Reposts join the original cluster under a different publisher');
  check(repostImgs.every(x => !x.src && x.srcRef === x.repostOf && index.get(x.srcRef).src),
    'All reposts resolve to canonical bytes, including legacy variants');
  check(manifest.every((m, i) => !m.asset && (m.failMode === 'thumb' ? !copies[i].jpegQuality :
    m.q === copies[i].jpegQuality && m.q > 0 && m.q <= 100 && m.trim === (copies[i].trim || 0) &&
    (!m.stamp || (Number.isInteger(copies[i].serial) && copies[i].serial === parseInt(m.u.split('/').pop().slice(0, 6), 16))))),
    'Runtime recipes preserve quality, crop and deterministic publisher marks');
  check(copies.some(x => x.failMode === 'thumb' && x.status) &&
    copies.some(x => x.failMode === 'remote' && x.jpegQuality && x.status), 'Distinct thumbnail and full-size failures');
  const grid = GMEDIA.renderImages({query:'水印', lang:'zh', imgOpts:{}});
  check(grid.includes('data-reprint="') && !grid.includes('gsearch/reprints/'), 'Watermark search requests runtime copies');
  for (const failMode of [undefined, 'remote', 'thumb']) {
    const item = copies.find(x => x.failMode === failMode && (failMode || x.stamp));
    const html = GMEDIA.renderImages({query:'转载', lang:'zh', imgOpts:{}, previewImg:item});
    const layers = html.split('data-reprint="' + item.id + '"').length - 1;
    check(layers === (failMode === 'thumb' ? 0 : failMode === 'remote' ? 1 : 2),
      'Only accessible preview layers render: ' + (failMode || 'normal'));
  }
  check(new Set(copies.filter(x => x.wm).map(x => x.stamp)).size === 20,
    'All 20 host watermark presets generated');
  for (const [q,n] of Object.entries({frutiger_aero:18, 'frutiger aero':18, 怪核:9, 梦核:9,
    'liminal space':18, 阈限空间:18, 老手稿:9, 扫描件:27, 神秘主义:9, 阴谋论:9})) {
    const hits = GMEDIA.runImages(q, {}).items.filter(x => x.id.startsWith('web09_vault') && !x.repostOf);
    check(hits.length >= n, 'Search original archive images for ' + q);
    check(GMEDIA.runVideos(q, {}).items.length > 0, 'Find archive previews for ' + q);
  }
  for (const [q, n] of Object.entries({'办公室':9,'办公用品':5,'家具':8,'文件柜':1,'订书机':1,'office':9,'furniture':8,'stapler':1})) {
    const rows = GMEDIA.runImages(q, {}).items.filter(x => x.id.startsWith('web09_workroom_') && !x.repostOf);
    check(new Set(rows.map(x => x.id)).size >= n, 'Find original workroom photos for ' + q);
  }
  // Keep room compounds intact so 用品 alone does not mix the four sets.
  const rooms = { '厨房用品':'kitchen', '卧室用品':'bedroom', '浴室用品':'bathroom', '客厅用品':'living',
    kitchen:'kitchen', bedroom:'bedroom', bathroom:'bathroom', 'living room':'living' };
  for (const [q, group] of Object.entries(rooms)) {
    const ids = GMEDIA.runImages(q, {}).items.filter(x => x.id.startsWith('web09_home_') && !x.repostOf).map(x => x.id);
    check(new Set(ids).size === 6 && ids.every(id => id.startsWith('web09_home_' + group + '_')), 'Household set for ' + q);
  }
  for (const [q, item] of Object.entries({'咖啡机':'kitchen_05','床头灯':'bedroom_02','吹风机':'bathroom_04','电视机':'living_01'})) {
    const hits = GMEDIA.runImages(q, {}).items.filter(x => x.id.startsWith('web09_home_') && !x.repostOf);
    check(hits.length === 1 && hits[0].id === 'web09_home_' + item, 'Household item for ' + q);
  }
  for (const query of ['干瀑布', 'Dry Falls', '哥伦比亚大瀑布群']) {
    const photos = GMEDIA.runImages(query, {}).items.filter(x => x.id.startsWith('web09_coulee_') && !x.repostOf);
    check(new Set(photos.map(x => x.src)).size === 44, 'Complete Coulee archive for ' + query);
  }
  const pantry = GMEDIA_DATA.images.filter(x => x.id.startsWith('web09_pantry_') && !x.repostOf);
  check(new Set(pantry.map(x => x.src)).size === 160, 'Distinct pantry originals');
  for (const [query, group] of Object.entries({
    '泰式炒河粉': 'asean', '越南牛肉粉': 'asean', '印度烤饼': 'southasia', '南亚菜系': 'southasia',
    '烤箱': 'appliance', '搅拌机': 'appliance', '破壁机': 'appliance', '榨汁机': 'appliance',
    '法式压滤壶': 'brew', '法压壶': 'brew', '烤盘': 'brew', '上火烤': 'roast',
    'broiling': 'roast', '量杯': 'utensil', '烈酒杯': 'stemware', '香槟杯': 'stemware',
    '啤酒杯': 'stemware', '葡萄酒杯': 'stemware', '簪花酒瓶': 'barware', '浴盐': 'bath',
    '香氛': 'aroma', 'french press': 'brew', 'shot glass': 'stemware', 'bath salts': 'bath',
    'pad thai': 'asean',
  })) {
    const firstPage = GMEDIA.runImages(query, {}).items.slice(0, 16);
    check(firstPage.some(x => x.id.startsWith('web09_pantry_' + group + '_')), 'Pantry photo on first page for ' + query);
  }
  const guide = GMEDIA_DATA.images.filter(x => x.id.startsWith('web09_guide_') && !x.repostOf);
  check(new Set(guide.map(x => x.src)).size === 128, 'Distinct guide originals');
  for (const [query, group] of Object.entries({'显微镜':'science','刺绣':'craft','拖拉机':'farm',
    '口红':'fashion', 'jellyfish':'marine','帐篷':'outdoors','软盘':'computer','理发师':'town'})) {
    const matches = GMEDIA.runImages(query, {}).items.slice(0, 16);
    check(matches.some(x => x.id.startsWith('web09_guide_' + group + '_')), 'Guide photo on first page for ' + query);
  }
  const snaps = GMEDIA_DATA.images.filter(x => x.id.startsWith('web09_snap_') && !x.repostOf);
  check(snaps.length === 160, 'Eight digicam collections');
  for (const [query, group] of Object.entries({'安卓图标':'android','苹果图标':'iphone','卫浴用品':'bathroom',
    '温泉':'baths','日料':'washoku','厨房用品':'utensils','厨房电器':'fixtures','水槽':'fixtures','烹饪':'cooking'})) {
    const results = GMEDIA.runImages(query, {}).items;
    check(results.some(x => !x.repostOf && x.id.startsWith('web09_snap_' + group + '_')), 'Digicam search for ' + query);
  }
  const fieldPhotos = GMEDIA_DATA.images.filter(x => x.id.startsWith('web09_field_') && !x.repostOf);
  check(fieldPhotos.length === 120, 'Six illustrated topics');
  for (const item of fieldPhotos.filter((_, i) => i % 10 === 0)) {
    for (const q of item.subjects.slice(0, 2)) {
      const found = GMEDIA.runImages(q, {}).items.filter(x => !x.repostOf);
      check(found.slice(0, 5).some(x => x.id === item.id), 'Bilingual lookup for ' + q);
    }
  }
  const vocabulary = GMEDIA_DATA.images.filter(x => x.id.startsWith('web09_vocab_') && !x.repostOf);
  check(vocabulary.length === 120, 'Visual vocabulary photo count');
  const objects = {'车筐':'street_17','车链':'street_18','刹车':'car_07','后视镜':'car_04',
    'manhole cover':'street_07','rain boots':'clothes_06','rearview mirror':'car_04',
    '手腕':'health_01','树皮':'nature_01','pliers':'tools_01','拇指':'health_08','橡子':'nature_04'};
  for (const [q, key] of Object.entries(objects)) {
    const hits = GMEDIA.runImages(q, {}).items.filter(x => !x.repostOf);
    check(hits.slice(0, 5).some(x => x.id === 'web09_vocab_' + key), 'Find pictured object for ' + q);
    if (['车筐','车链','刹车','manhole cover','rearview mirror'].includes(q)) {
      check(hits.length < 10 && hits.every(x => !/dvd|wardrobe|绿皮火车/i.test(x.t)), 'No partial match for ' + q);
    }
  }
  const relics = q => GMEDIA.runImages(q, {}).items.filter(x => x.id.startsWith('web09_relic_') && !x.repostOf);
  const categories = {'中国古董':'china','欧洲古董':'europe','古家具':'furniture','美国古董':'usa',
    '东南亚古董':'southeast','南亚古董':'south','俄罗斯古董':'russia','教堂':'church','墓葬':'burial','哥特':'gothic'};
  for (const [q, group] of Object.entries(categories)) {
    const hits = relics(q).filter(x => x.id.startsWith('web09_relic_' + group + '_'));
    const expected = {church:12, burial:12, gothic:6, furniture:6}[group] || 7;
    check(new Set(hits.map(x => x.id)).size === expected, 'Original images for ' + q);
  }
  for (const [q, group] of Object.entries({'south asian antiques':'south','southeast asian antiques':'southeast','antique furniture':'furniture'})) {
    const hits = relics(q);
    check(hits.length && hits.every(x => x.id.startsWith('web09_relic_' + group + '_')), 'Specific antique query for ' + q);
  }
  check(relics('美国古董收音机').length === 1, 'Match both location and object');
  for (const q of ['南亚古董', '南亚', '印度']) {
    const hits = relics(q);
    check(hits.length && hits.every(x => !x.id.startsWith('web09_relic_southeast_')), 'Distinct regional results for ' + q);
  }
  for (const [q, item] of Object.entries({'陵园':'burial_04','墓穴':'burial_03','samovar':'russia_01','gargoyle':'gothic_03','皮影':'southeast_03'})) {
    check(relics(q).some(x => x.id === 'web09_relic_' + item), 'Find an individual image for ' + q);
  }
  for (const q of ['中文水印','英文水印']) {
    const hits = GMEDIA.runImages(q, {}).items;
    check(hits.length && hits.every(x => x.wm && x.k.includes(q)), 'Only tagged copies for ' + q);
  }
  for (const query of ['水果水印', 'fruit watermark']) {
    const matches = GMEDIA.runImages(query, {}).items;
    check(matches.some(x => x.id === 'web09_plus06_09__rp_stock') &&
      matches.every(x => (x.wm || x.k.includes('watermark')) && /水果|fruit/i.test(x.k.join(' '))),
      'Subject and watermark must both match ' + query);
  }
  const tv = GMEDIA.runImages('车队台标', {}).items;
  check(tv.length === 1 && tv[0].id === 'web09_plus03_09__rp_tv', 'News station bug on the convoy');
  const locks = GMEDIA.runImages('防盗链', {}).items;
  check(locks.length > 0 && locks.every(x => x.failMode), 'Hotlink query returns blocked images');
  const cafes = GMEDIA.runImages('网吧转载', {}).items;
  check(cafes.some(x => x.repostOf === 'web09_103_01') && cafes.every(x => x.repostOf),
    'Chinese repost query excludes originals');
  check(GMEDIA.runImages('网吧 -转载', {}).items.every(x => !x.repostOf), 'Exclude mirrored copies');
  const related = GMEDIA.runSimilarImages('web09_103_01', {}).items;
  check(related.slice(0,3).every(x => x.repostOf === 'web09_103_01') &&
    new Set(related.slice(0,3).map(x => x.d)).size === 3, 'Similar Images groups three hosts first');
  check(GMEDIA.runImages('短波', {}).items.some(x => x.id === 'web09_site_13'), 'Radio hobbyist page indexed');

  // Similar Images surfaces same-cluster reposts (different hosts/sizes/watermarks/mirrors) first
  const simN97 = GMEDIA.runSimilarImages('nokia_n97', {});
  check(simN97 && simN97.items.length >= 2, 'Similar Images returns reposts + similar items for nokia_n97');
  check(simN97.items[0].repostOf === 'nokia_n97' && simN97.items[1].repostOf === 'nokia_n97', 'Similar Images ranks same-cluster reposts first');
  const simHtml = GMEDIA.renderImages({ query: 'nokia n97', simImgId: 'nokia_n97', page: 1, lang: 'zh', imgOpts: {} });
  check(simHtml.includes('id="simref"') && simHtml.includes('显示与此图片类似的图片'), 'Similar Images renders 2009 #simref reference bar');

  // Resource-state broken/hotlink/GeoCities/FCC rendering (never fixed slot #12/#24)
  const pizzaGridHtml = GMEDIA.renderImages({ query: 'pizza', page: 1, lang: 'en', imgOpts: {} });
  check(pizzaGridHtml.includes('class="ibrok"'), 'GeoCities 404 thumb-broken item renders Chrome 3.0 broken-image box');
  const geoItem = GMEDIA_DATA.images.find(x => x.status === 'geocities');
  const geoFrameHtml = GMEDIA.renderImages({ query: 'pizza', previewImg: geoItem, lang: 'en', imgOpts: {} });
  check(geoFrameHtml.includes('Yahoo! GeoCities has closed') && geoFrameHtml.includes('October 26, 2009'), 'GeoCities imgres shows authentic Oct 26, 2009 closure notice');
  const fccItem = GMEDIA_DATA.images.find(x => x.status === 'fcc');
  const fccFrameHtml = GMEDIA.renderImages({ query: 'highway', previewImg: fccItem, lang: 'en', imgOpts: {} });
  check(fccFrameHtml.includes('403 Forbidden') && fccFrameHtml.includes('09-4A') && !fccFrameHtml.includes('451'), 'FCC restricted imgres uses authentic 2009 HTTP 403 (never anachronistic 451)');
  const baiduItem = GMEDIA_DATA.images.find(x => x.status === 'baidu');
  const baiduFrameHtml = GMEDIA.renderImages({ query: '网吧', previewImg: baiduItem, lang: 'zh', imgOpts: {} });
  check(baiduFrameHtml.includes('hiphotos.baidu.com') && baiduFrameHtml.includes('rem-ban'), 'Baidu Hi anti-hotlink imgres renders authentic banner');

  // 2009 content-farm / Q&A / forum templates appear after curated hits on real queries, never on gibberish
  const wPizza = GSEARCH.run('pizza');
  check(wPizza.results.some(x => x.isTpl), 'Real query "pizza" includes gated 2009 forum/Q&A/content-farm tail results');
  const wN97 = GSEARCH.run('nokia n97');
  check(wN97.results.length > 0 && !wN97.results[0].isTpl && wN97.results.some(x => x.isTpl), 'Model query "nokia n97" keeps curated authoritative hit #1 while including 2009 tail templates');

  check(GSEARCH.run('100美元等于多少人民币').special?.type === 'fx', 'FX OneBox preserved');
  check(GSEARCH.run('25 * 4 + 12').special?.result === '112', 'Calc OneBox preserved');
  check(GSEARCH.run('translate hello world to chinese').special?.out === '你好世界', 'Translate OneBox preserved');
  check(GSEARCH.run('95814').special?.kind === 'zip', 'ZIP OneBox preserved');
  check(GSEARCH.run('www.youtube.com').special?.site === 'youtube', 'URL OneBox preserved');
  check(GMEDIA.runImages('piza', {}).suggestion === 'pizza', 'Spell suggestion for piza -> pizza');
  const a1 = GMEDIA.runImages('2009', {}).items.map(x => x.id).join(',');
  const a2 = GMEDIA.runImages('2009', {}).items.map(x => x.id).join(',');
  check(a1 === a2, 'Deterministic repeat image ranking');
}

// 10. Mini Relevance Benchmark (Top-1, Precision@10, Zero-hit FP rate, Duplicate rate)
const BENCH = [
  { q: 'nokia n97', expect: ['nokia_n97'] },
  { q: '诺基亚 N97', expect: ['nokia_n97'] },
  { q: 'canon powershot', expect: ['canon_powershot'] },
  { q: 'black cat', expect: ['black_cat'] },
  { q: 'pizza', expect: ['pepperoni_pizza', 'b1_070', 'web_120'] },
  { q: '披萨', expect: ['pepperoni_pizza', 'b1_070', 'web_120'] },
  { q: '网吧', expect: ['b1_035', 'b1_040', 'b1_006', 'b1_053', 'web_116'] },
  { q: 'internet cafe', expect: ['b1_035', 'b1_040', 'b1_006', 'b1_053', 'web_116'] },
  { q: '网吧比赛海报', expect: ['web_116'] },
  { q: 'winamp', expect: ['b1_022'] },
  { q: 'bsod', expect: ['b1_042'] },
  { q: '蓝屏', expect: ['b1_042'] },
  { q: 'counter strike', expect: ['b1_067'] },
  { q: '暴走漫画', expect: ['web_132'] },
  { q: '甜甜圈优惠券', expect: ['web_149'] },
  { q: '斗牛犬', expect: ['web_147'] }
];
let top1Hits = 0, relSum = 0, dupTotal = 0, retTotal = 0;
for (const b of BENCH) {
  const items = GMEDIA.runImages(b.q, {}).items.slice(0, 10);
  if (items.length && b.expect.includes(items[0].id)) top1Hits++;
  const rel = items.filter(x => b.expect.includes(x.id) || (x.repostOf && b.expect.includes(x.repostOf))).length;
  relSum += items.length ? Math.min(1, rel / Math.min(items.length, b.expect.length)) : 0;
  const uniq = new Set(items.map(x => x.id));
  dupTotal += items.length - uniq.size;
  retTotal += items.length;
}
const zeroFPs = ['zzxq91873', 'qvbnm88210', '不存在的乱码词999'].filter(q => GMEDIA.runImages(q, {}).items.length > 0 || GSEARCH.run(q).results.length > 0).length;

console.log(`Assertions: ${passed} passed, ${failed} failed`);
console.log(`Benchmark (${BENCH.length} queries): Top-1=${(100 * top1Hits / BENCH.length).toFixed(1)}% | Coverage@10=${(100 * relSum / BENCH.length).toFixed(1)}% | Zero-Hit FP=${zeroFPs}/3 | Dup=${dupTotal}/${retTotal}`);
process.exit(failed ? 1 : 0);
