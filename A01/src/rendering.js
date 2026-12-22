import {advance} from './motion.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Batch only rigid siblings. Parent groups retain IDs, transforms and click actions.
export function batchDetails(scene){
  scene.traverse(group=>{
    if(!group.isGroup)return;
    const name=group.name;
    if(group.userData.builder){
      if(['hob','rug'].includes(group.userData.builder))return;
    }else if(!['neighbors','olive','tropical-court','entry-palms','entrance-court','street','left-neighbor','portico','steps','sunshades','landscape','living-chandelier'].includes(name)
      &&!/-flight$|-hinge$|-glazing$|-casing$|-gate-\d+$|^tree-/.test(name))return;
    const batches=new Map();
    for(const part of group.children){
      if(!part.isMesh||part.material.transparent||part.isReflector)continue;
      const key=part.material.id+':'+Object.keys(part.geometry.attributes).sort().join(',');
      const list=batches.get(key)??[];
      list.push(part);
      batches.set(key,list);
    }
    for(const parts of batches.values()){
      if(parts.length<2)continue;
      const geometries=parts.map(part=>{
        part.updateMatrix();
        const g=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone();
        return g.applyMatrix4(part.matrix);
      });
      const merged=mergeGeometries(geometries);
      if(!merged)continue;
      const first=parts[0];
      first.geometry=merged;
      first.position.setScalar(0);
      first.quaternion.identity();
      first.scale.setScalar(1);
      group.remove(...parts.slice(1));
    }
  });
}

export function renderLoop(renderer,scene,cameras,tools,sky,M){
  const clock=new T.Clock();
  const panes=[];
  scene.traverse(o=>{if(o.material===M.glass)panes.push(o)});
  const movingGlass=M.glass.clone();
  movingGlass.transmission=0;
  movingGlass.opacity=.14;
  const cameraMatrix=new T.Matrix4(),projection=new T.Matrix4();
  let dirty=true,moving=false,lastMotion=-Infinity;
  renderer.shadowMap.autoUpdate=false;
  function invalidate(){
    dirty=true;
    renderer.shadowMap.needsUpdate=true;
  }
  // Doors, finish controls, levels, lighting and furniture can change the static scene.
  for(const event of ['click','change','resize','pageshow'])window.addEventListener(event,invalidate);
  window.addEventListener('keydown',()=>{dirty=true});
  function quality(fast){
    moving=fast;
    movingGlass.clippingPlanes=M.glass.clippingPlanes;movingGlass.clipIntersection=true;
    for(const pane of panes)pane.material=fast?movingGlass:M.glass;
    const ratio=fast?Math.min(devicePixelRatio,1.25,Math.sqrt(1500000/(innerWidth*innerHeight))):Math.min(devicePixelRatio,2);
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
  }
  invalidate();
  renderer.setAnimationLoop(()=>{
    const dt=clock.getDelta(),now=performance.now();
    const cam=cameras.camera;
    const walking=cameras.active;
    cam.updateMatrix();
    const changed=!cam.matrix.equals(cameraMatrix)||!cam.projectionMatrix.equals(projection);
    if(advance(now,renderer)){dirty=true;lastMotion=now}
    if(walking||(!dirty&&changed))lastMotion=now;
    const fast=now-lastMotion<220;
    if(!dirty&&!changed&&!fast&&!moving)return;
    cameras.update(dt);
    cam.updateMatrix();
    cameraMatrix.copy(cam.matrix);
    projection.copy(cam.projectionMatrix);
    if(fast!==moving||dirty)quality(fast);
    sky.visible=['walk','person','house'].includes(cameras.mode);
    renderer.render(scene,cameras.camera);
    tools.update();
    dirty=false;
  });
}
