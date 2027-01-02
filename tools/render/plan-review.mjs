// Bundle like export-context.mjs (see README). Run with a Plan S variant argument.
import assert from 'node:assert/strict';
import * as T from 'three';
import {planScene} from './plan-scene.mjs';
import {personView} from '../../A01/src/controls/personView.js';
import {areas} from '../../A01/src/ui/areas.js';
import {setbacks} from '../../A01/src/plot.js';
import {solarPosition} from '../../A01/src/solar.js';

const variant=process.argv[2]??'suite';
assert.ok(['suite','default','suite-mamad','mamad'].includes(variant));
const {scene,data,models,M}=planScene(variant);
const report=areas(data).report;
assert.ok(report[0][1]<250);
console.log(report.slice(0,3),setbacks(data).map(i=>[i.name,i.actual,i.min,i.point]));

const events={addEventListener(){},removeEventListener(){}};
document.querySelector=()=>({...events,querySelectorAll:()=>[]});
const canvas={...events,ownerDocument:events,getRootNode:()=>events,style:{}};
const view=personView(scene,canvas,()=>{},models);
function check(start,end){
  const path=view.routeTo(start,end);
  assert.ok(path.length,JSON.stringify({start,end}));
  let a=start;
  for(const b of path){
    const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.025);
    for(let i=0;i<=n;i++){
      const t=n?i/n:0;
      assert.ok(!view.blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t),JSON.stringify({a,b}));
    }
    a=b;
  }
}
// Entry to fridge, sink, hob, dining and cleaning stations, garden and shed.
// Landing to laundry, linen cupboard and bedroom viewpoints.
for(const [level,from,ends] of [
  ['ground',[11.08,4.37],[[4.14,6.68],[1.41,5.55],[2.72,6.65],[7.18,4.55],[8.62,6.25],
    [16.03,1.67],[-1.1,3.65],[-7.83,4.84],[-16.27,1.64],[-14.65,5.55]]],
  ['upper',[13.4,4.26],[[16.05,2.16],[17.16,1.54],...['linen-store','master','bed4','bed2','bed1'].map(id=>data.rooms.find(r=>r.id===id).eye)]]
]){
  view.bind(models[level]);
  const start={x:from[0],z:from[1]};
  for(const [x,z] of ends){
    check(start,{x,z});
    check({x,z},start);
  }
  console.log(level,ends.length,'round trips passed');
}

// Sun visibility at fixed samples. Glass transmits fully. No weather or diffuse light.
const geometry=[];
scene.traverseVisible(o=>{
 if(!o.isMesh||o.material.transparent||o.material===M.glass||o.material===M.water)return
 if(o.isInstancedMesh)o.computeBoundingBox()
 else o.geometry.computeBoundingBox()
 const bounds=(o.isInstancedMesh?o.boundingBox:o.geometry.boundingBox).clone().applyMatrix4(o.matrixWorld)
 if(bounds.max.y>.05)geometry.push([o,bounds])
})
const sites={pool:[[-12.8,3],[-11.8,5],[-10.8,7]],deck:[[-1,1],[-2,2],[-3,3]],court:[[7,1.5],[9,1.5],[11,1.5]],solar:data.meta.solarRows.flatMap(([x,z,n])=>Array.from({length:n},(_,i)=>[x+1.24*i,z])),living:[[.6,1.1],[.6,2.3],[.6,3.65]],dining:[[6.9,8.1],[7.45,8.1]]}
const ray=new T.Raycaster(),hits=[]
for(const [index,date] of ['2026-03-20','2026-06-21','2026-12-21'].entries()){
 const stats={},hours=[];
 let panelHours=0;
 for(let h=5;h<21;h+=.5){
  const sun=solarPosition(date,h,data.meta.solar)
  if(sun.y<=0)continue
  hours.push(h)
  ray.ray.direction.set(sun.x,sun.y,sun.z)
  for(const [key,pts] of Object.entries(sites)){
   stats[key]??=0
   for(const [x,z] of pts){
    ray.ray.origin.set(x,key==='solar'?2*(data.meta.defaultCeilingHeight+data.meta.slab)+.37:['living','dining'].includes(key)?1.4:.09,z)
    hits.length=0
    for(const [obj,bounds] of geometry)if(ray.ray.intersectsBox(bounds)){
      obj.raycast(ray,hits)
      if(hits.length)break
    }
    if(!hits.length){
      stats[key]+=.5/pts.length;
      const tilt=12*Math.PI/180;
      if(key==='solar')panelHours+=.5*Math.max(0,sun.y*Math.cos(tilt)+sun.z*Math.sin(tilt))/pts.length;
    }
   }
  }
 }
 assert.ok(stats.solar>0 && panelHours<=stats.solar);
 const measured=[stats.pool,stats.deck,stats.court,stats.solar].map(h=>Number(h.toFixed(1)));
 assert.deepEqual(measured,data.meta.services.sunHours.slice(1).map(row=>row[index+1]),'Refresh seasonal table');
 console.log(date,hours.length/2,stats,{panelHours});
}
