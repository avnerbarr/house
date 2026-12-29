import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../A01/render-tools/node_modules/three/build/three.module.js';
import {solarPosition} from '../A01/src/solar.js';
const data=JSON.parse(fs.readFileSync(new URL('../designs/olive-court-s/default/structure.json',import.meta.url)));
const {neighbors,solar,court}=data.meta;
const boxes=neighbors.map(n=>{
  const [x,z,a,b]=n.bounds;
  assert.ok(a>x&&b>z&&n.height>0);
  assert.equal(n.estimated,true);
  for(const [u,v] of [[x,z],[a,b]]){
    assert.ok(u>=solar.shadowBounds.min[0]&&u<=solar.shadowBounds.max[0]);
    assert.ok(v>=solar.shadowBounds.min[2]&&v<=solar.shadowBounds.max[2]);
  }
  assert.ok(n.height<=solar.shadowBounds.max[1]);
  return new T.Box3(new T.Vector3(x,0,z),new T.Vector3(a,n.height,b));
});
const samples=[];
for(const hour of [8,10,12,14,16,18]){
  const sun=solarPosition('2026-07-15',hour,solar);
  let shaded=0,total=0;
  for(let x=court[0]+.2;x<court[2];x+=.5)for(let z=court[1]+.2;z<court[3];z+=.5){
    const ray=new T.Ray(new T.Vector3(x,.05,z),new T.Vector3(sun.x,sun.y,sun.z));
    shaded+=Number(boxes.some(box=>ray.intersectBox(box,new T.Vector3())));total++;
  }
  samples.push({hour,shaded,total});
}
assert.ok(samples.some(s=>s.shaded>0),'Neighbor geometry must cast a shadow into the courtyard');
assert.ok(samples.some(s=>s.shaded===0),'Neighbor shadows must change with the sun, rather than permanently darkening the courtyard');
console.log('PASS: neighboring casters fit the shadow volume; courtyard occlusion changes with solar time.',JSON.stringify(samples));
