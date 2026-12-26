import assert from 'node:assert/strict';
import fs from 'node:fs';
import {openTerraces} from './src/openTerraces.js';
import {wideUnit} from './src/wideUnit.js';
import {drivewayUnit} from './src/drivewayUnit.js';
import {compact} from './src/compact.js';
import {courtyard} from './src/courtyard.js';
import {placement,readLayout} from './src/tools/layout.js';

for(const design of ['A','B','C','D','E','F','G']){
  const [data,items]=['structure','furniture'].map(k=>
    JSON.parse(fs.readFileSync(new URL('./data/'+k+'.json',import.meta.url))));
  if(design!=='A')courtyard(data,items);
  if(['C','D','E','F','G'].includes(design))compact(data,items);
  if(['D','E','F'].includes(design)){
    const indoor=structuredClone(data.rooms.filter(r=>!r.outside));
    openTerraces(data,items);
    assert.deepEqual(data.rooms.filter(r=>!r.outside),indoor);
  }
  if(['E','F','G'].includes(design))drivewayUnit(data,items);
  if(design==='F'||design==='G')wideUnit(data,items,design==='G');
  if(design==="G"){
    const {report,groups}=areas(data);
    assert.equal(report[0][1].toFixed(2),"269.56");
    assert.equal(groups.find(([name])=>name.startsWith("Upper openings"))[1][1][1].toFixed(2),"7.56");
  }
  const valid=placement(data);
  const records=new Map(items.filter(i=>i.position[1]===0).map(i=>[i.id,{item:i}]));
  const moves=Array.from(records,([id,{item:{position:[x,,z]}}])=>({id,x,z}));
  const doc={format:'house-layout',version:1,design,moves};
  const parse=file=>readLayout(file,design,records,valid);
  assert.equal(parse(JSON.parse(JSON.stringify(doc))).size,records.size);
  assert.equal(parse({...doc,moves:[]}).size,0);
  const island={id:'kitchen-island-11',x:3.25,z:6.9};
  assert.deepEqual(parse({...doc,moves:[island]}).get(island.id),[3.25,6.9]);
  assert.throws(()=>parse({...doc,design:design==='A'?'B':'A'}));
  assert.throws(()=>parse({...doc,version:2}));
  assert.throws(()=>parse({...doc,moves:[island,island]}));
  for(const bad of [{id:'unknown'},{x:NaN},{x:'3'},{z:100},{x:.15},{x:-9,z:5}]){
    assert.throws(()=>parse({...doc,moves:[{...island,...bad}]}));
  }
}

import {areas} from './src/ui/areas.js';
import {wallSpans} from './src/tools/dimensions.js';
const span=wallSpans([0,3].map(x=>({start:[x,0],end:[x,4],thickness:.2})));
assert.deepEqual(span,[{axis:0,from:.1,to:2.9,lo:0,hi:4}]);
