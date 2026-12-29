import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../A01/render-tools/node_modules/three/build/three.module.js';
import {solarPosition} from '../A01/src/solar.js';
const data=JSON.parse(fs.readFileSync(new URL('../designs/olive-court-s/default/structure.json',import.meta.url)));
const {neighbors,solar,court}=data.meta;
const casters=neighbors.map(n=>{
  const [x,z,a,b]=n.bounds;
  assert.ok(a>x&&b>z&&n.height>0);
  assert.equal(n.estimated,true);
  for(const [u,v] of [[x,z],[a,b]]){
    assert.ok(u>=solar.shadowBounds.min[0]&&u<=solar.shadowBounds.max[0]);
    assert.ok(v>=solar.shadowBounds.min[2]&&v<=solar.shadowBounds.max[2]);
  }
  assert.ok((n.baseElevation??0)+n.height<=solar.shadowBounds.max[1]);
  assert.ok((n.foundationBase??0)>=solar.shadowBounds.min[1]);
  assert.equal(n.footprintSource,'municipal GIS');
  assert.equal(n.height,Math.round((n.floors*3.1+.6)*100)/100);
  const outline=new T.Shape(n.footprint.map(([u,v])=>new T.Vector2(u,-v)));
  const base=n.foundationBase??n.baseElevation??0,top=(n.baseElevation??0)+n.height;
  const geometry=new T.ExtrudeGeometry(outline,{depth:top-base,bevelEnabled:false});
  geometry.rotateX(-Math.PI/2);geometry.translate(0,base,0);geometry.computeBoundingBox();
  const box=geometry.boundingBox;
  for(const [actual,expected] of [[box.min.x,x],[box.min.z,z],[box.max.x,a],[box.max.z,b],[box.max.y,top]])
    assert.ok(Math.abs(actual-expected)<1e-4,'Municipal footprint extrusion changed its dimensions');
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial());mesh.updateMatrixWorld();
  if(n.clippedToSharedBoundary)assert.ok(n.footprint.every(p=>p[1]<=0),'Existing house must not overlap the designed replacement');
  return mesh;
});
const samples=[];
for(const hour of [8,10,12,14,16,18]){
  const sun=solarPosition('2026-07-15',hour,solar);
  let shaded=0,total=0;
  for(let x=court[0]+.2;x<court[2];x+=.5)for(let z=court[1]+.2;z<court[3];z+=.5){
    const ray=new T.Raycaster(new T.Vector3(x,.05,z),new T.Vector3(sun.x,sun.y,sun.z));
    shaded+=Number(ray.intersectObjects(casters,false).length>0);total++;
  }
  samples.push({hour,shaded,total});
}
assert.ok(samples.some(s=>s.shaded>0),'Neighbor geometry must cast a shadow into the courtyard');
assert.ok(samples.some(s=>s.shaded===0),'Neighbor shadows must change with the sun, rather than permanently darkening the courtyard');
const source=JSON.parse(fs.readFileSync(new URL('../designs/olive-court-s/environment-source.json',import.meta.url)));
assert.equal(neighbors.length,source.originalFeatures.length);
assert.ok(source.registration.rmsErrorMetres<.5);
console.log('PASS: neighboring casters fit the shadow volume; courtyard occlusion changes with solar time.',JSON.stringify(samples));
