// Offline web09 asset builder. Hash decisions are independent of input order,
// search query, pagination and locale. Never modify the original.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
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

// The browser draws each visible copy from its parent. No duplicate image files.
const copies = [], ids = new Set();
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
      if (host.stamp) Object.assign(copy, {wm:host.domain, stamp:host.stamp, serial});
      // Search shows a period file-size estimate independent of the browser encoder.
      const area = w*h/(image.w*image.h);
      const kb = Math.max(1,Math.round(parseFloat(image.kb)*area*host.quality/80));
      if (!Number.isFinite(kb)) throw Error('Missing base size '+id);
      Object.assign(copy,{w,h,kb:kb+'k',q:host.quality,trim});
    }
    if (ids.has(id)) throw Error('Duplicate '+id);
    ids.add(id);
    copies.push(copy);
  }
}
await writeFile(root+'reprints.json','[\n'+copies.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
console.log(copies.length,'reposts,',copies.filter(x=>x.q).length,'runtime variants,',copies.filter(x=>x.wm).length,'watermarked');
