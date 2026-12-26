// Rebuild the shared topology on the original quantization grid.
import fs from 'node:fs';
import {feature} from 'topojson-client';
import {topology} from 'topojson-server';
const read = p => JSON.parse(fs.readFileSync(p));
const t = read('pipeline/work/south/base.json');
const land = read('pipeline/work/south/revised.json');
const cf = read('site/county_factions_final.json');
const layers = Object.fromEntries(Object.entries(t.objects).map(([key, obj]) => [key, feature(t, obj)]));
for (const f of layers.factions.features) if (land[f.id]) f.geometry = land[f.id];
for (const c of layers.counties.features) if (cf[c.id]) c.properties.f = cf[c.id];
const topo = topology(layers,40000);
fs.writeFileSync('site/map.topo.json',JSON.stringify(topo));
