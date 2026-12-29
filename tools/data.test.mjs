import assert from 'node:assert/strict';
import fs from 'node:fs';
import {variantKey} from '../A01/src/design.js';
const root=new URL('../',import.meta.url),read=file=>fs.readFileSync(new URL(file,root),'utf8');
const catalog=JSON.parse(read('designs/index.json'));
let shared;
for(const entry of catalog){
  const base='designs/'+entry.directory+'/',config=JSON.parse(read(base+'design.json'));
  assert.equal(config.id,entry.id);
  const html=read(entry.output);
  const match=html.match(/<script id="house-data" type="application\/json">([\s\S]*?)<\/script>\s*<script>([\s\S]*?)<\/script>/);
  assert.ok(match,entry.output+' lacks embedded data or JavaScript');
  const payload=JSON.parse(match[1]);
  assert.deepEqual(payload.config,config);
  assert.deepEqual(payload.catalog,catalog);
  shared??=match[2];assert.equal(match[2],shared,'Standalone viewers must use identical shared JavaScript');
  assert.ok(!/<script[^>]+src=|<link rel="stylesheet"/.test(html),'Standalone viewer has external code or styles');
  for(const variant of config.variants){
    const {data,items}=payload.variants[variant];
    assert.deepEqual(data,JSON.parse(read(base+variant+'/structure.json')));
    assert.deepEqual(items,JSON.parse(read(base+variant+'/furniture.json')));
    const ids=[...data.rooms,...data.walls,...data.openings,...items].map(r=>r.id);
    assert.equal(new Set(ids).size,ids.length,entry.id+'/'+variant+' duplicate IDs');
    const roomIds=new Set(data.rooms.map(r=>r.id)),wallIds=new Set(data.walls.map(w=>w.id));
    for(const item of items)assert.ok(roomIds.has(item.roomId),item.id+' has no room');
    for(const opening of data.openings)assert.ok(wallIds.has(opening.wallId),opening.id+' has no wall');
  }
}
for(const [query,key] of [['','default'],['suite=1','suite'],['basement=mamad','mamad'],['suite=1&basement=mamad','suite-mamad']])
  assert.equal(variantKey(new URLSearchParams(query),['default','suite','mamad','suite-mamad']),key);
assert.equal(variantKey(new URLSearchParams('suite=1'),['default']),'default');
console.log('PASS: all standalone viewers embed current data and identical JavaScript; variants and references are valid.');
