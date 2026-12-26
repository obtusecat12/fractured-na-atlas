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
  const marks = {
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
