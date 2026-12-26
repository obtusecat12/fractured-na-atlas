// Offline web09 asset builder. Hash decisions are independent of input order,
// search query, pagination and locale. Never modify the original.
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../site/sites/gsearch/', import.meta.url));
const readJSON = async name => JSON.parse(await readFile(root + name, 'utf8'));
const {seed, hosts, routes, overrides} = await readJSON('repost_rules.json');
const hash = (...parts) => createHash('sha256').update([seed,...parts].join('|')).digest('hex');
const roll = (...parts) => parseInt(hash(...parts).slice(0,8),16) % 100;
for (const [name,host] of Object.entries(hosts)) {
  const weights = Object.values(host.errors || {}).flat();
  if (!host.domain || !(host.bound > 0) || !(host.quality >= 1 && host.quality <= 100) ||
      !((host.crop ?? 0) >= 0 && (host.crop ?? 0) < 0.5) ||
      weights.some(v => !Number.isInteger(v) || v < 0) || weights.reduce((a,b)=>a+b,0) > 100)
    throw Error('Invalid host profile: '+name);
}
for (const {match,percent,second} of routes) {
  if (![percent,second].every(n => Number.isInteger(n) && n >= 0 && n <= 100))
    throw Error('Invalid route probability: '+match);
}
for (const list of [...routes.map(r=>r.hosts), ...Object.values(overrides)]) {
  if (new Set(list).size !== list.length || list.some(k=>!Object.hasOwn(hosts,k)))
    throw Error('Unknown or repeated publisher: '+list);
}
const rules = routes.map(r => ({...r, pattern:new RegExp(r.match)}));

function publishers(image) {
  if (overrides[image.id]) return overrides[image.id];
  const rule = rules.find(r => r.pattern.test(image.id));
  if (!rule || roll(image.id,'publish') >= rule.percent) return [];
  const possible = rule.hosts.filter(key => hosts[key].domain !== image.d);
  possible.sort((a,b) => hash(image.id,a).localeCompare(hash(image.id,b)));
  return possible.slice(0,roll(image.id,'again') < rule.second ? 2 : 1);
}

function access(id, profile) {
  // Thresholds are percentages [thumbnail blocked, cached but origin blocked].
  let p = roll(id,'access');
  for (const [status,[thumb,remote]] of Object.entries(profile.errors || {})) {
    if (p < thumb + remote) return {status,failMode:p < thumb ? 'thumb':'remote'};
    p -= thumb + remote;
  }
  return {};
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
  return Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 320 '+H+'" font-family="Liberation Sans, sans-serif" fill="white">'+marks[style]+'</svg>');
}

async function original(id) {
  const base = root+'web09/'+id;
  if (/^web09_(site_|10[1-4]_01$)/.test(id)) return base+'.jpg';
  const contents = await readFile(base+'.svg','utf8');
  return Buffer.from(contents.split('data:image/jpeg;base64,')[1].split('"')[0], 'base64');
}
const out = root+'reprints/';
await mkdir(out,{recursive:true});
const copies = [], files = new Set();
const gallery = await readJSON('web09.json');
for (const id in overrides) if (!gallery.some(im=>im.id===id)) throw Error('Stale override '+id);
for (const image of gallery) {
  for (const key of publishers(image)) {
    const host = hosts[key], id=image.id+'__rp_'+key;
    if (host.domain===image.d) throw Error('Repost loops back to source '+id);
    const token=hash(id).slice(0,10), serial=parseInt(token.slice(0,6),16);
    const state=access(id,host);
    const copy = {base:image.id,suffix:key,tags:host.tags||[],d:host.domain,u:host.domain+'/'+host.path+'/'+token+'.jpg',
      t:image.t+' - '+host.title,lang:host.lang||image.lang,w:image.w,h:image.h,kb:image.kb,...state};
    if (state.failMode!=='thumb') {
      const trim=host.crop || 0;
      const left=Math.round(image.w*trim), top=Math.round(image.h*trim);
      const width=image.w-left*2, height=image.h-top*2;
      const sc=Math.min(1,host.bound/Math.max(width,height));
      const w=Math.round(width*sc), h=Math.round(height*sc);
      const source = sharp(await original(image.id)).extract({left,top,width,height}).resize(w,h);
      if (host.stamp) {
        source.composite([{input:overlay(host.stamp,w,h,serial)}]);
        copy.wm=host.domain;
        copy.stamp=host.stamp;
      }
      const bytes=await source.jpeg({quality:host.quality}).toBuffer();
      const name=id+'.svg';
      if (files.has(name)) throw Error('Duplicate '+id);
      files.add(name);
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><image width="'+w+'" height="'+h+'" href="data:image/jpeg;base64,'+bytes.toString('base64')+'"/></svg>\n';
      await writeFile(out+name,svg);
      Object.assign(copy,{w,h,kb:Math.ceil(bytes.length/1024)+'k',q:host.quality,trim,asset:'reprints/'+name});
    }
    copies.push(copy);
  }
}
await writeFile(root+'reprints.json','[\n'+copies.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
for (const f of await readdir(out)) {
  if (/^web09_\w+__rp_\w+\.svg$/.test(f) && !files.has(f)) await unlink(out+f);
}
console.log(copies.length,'reposts,',files.size,'JPEGs,',copies.filter(x=>x.wm).length,'watermarked');
