import {performancePanel} from './performance.js';
import {stillLighting} from './still.js';
import {advance} from './motion.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Batch only rigid siblings. Parent groups retain IDs, transforms and click actions.
export function batchDetails(scene){
  scene.traverse(group=>{
    if(!group.isGroup)return;
    const name=group.name;
    if(group.userData.builder||group.userData.household){
      if(['hob','rug'].includes(group.userData.builder))return;
    }else if(!['pool-screen','fittings','context-roads','solar-array','neighbors','olive','tropical-court','entry-palms','entrance-court','street','left-neighbor','portico','steps','sunshades','primary-privacy','court-pyramid','landscape','living-chandelier'].includes(name)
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

export function renderLoop(renderer,scene,cameras,tools,sky,compact,startup){
  const still=compact?stillLighting(renderer):null;
  const metrics=compact?performancePanel(renderer,cameras,startup):null;
  let previous=performance.now();
  const cameraMatrix=new T.Matrix4(),projection=new T.Matrix4();
  let dirty=true,moving=false,lastMotion=-Infinity;
  renderer.shadowMap.autoUpdate=false;
  function invalidate(event){
    if(event?.target?.closest?.('#performance'))return;
    if(event?.type==='click'&&event.target.closest?.('#solar,#trace')){
      if(event.target.closest('#trace'))dirty=true;
      return;
    }
    dirty=true;
    if(event?.target!==renderer.domElement)renderer.shadowMap.needsUpdate=true;
  }
  // Doors, finish controls, levels, lighting and furniture can change the static scene.
  for(const event of ['click','change','resize','pageshow','shadowview'])window.addEventListener(event,invalidate);
  document.addEventListener('input',event=>{if(event.target.closest('#solar')){invalidate(event);lastMotion=performance.now()}});
  window.addEventListener('layoutchange',event=>{
    dirty=true;
    if(event.detail.preview)lastMotion=performance.now();
    else renderer.shadowMap.needsUpdate=true;
  });
  window.addEventListener('keydown',e=>{if(!compact||e.code!=='KeyP')dirty=true});
  const touch=compact&&matchMedia('(pointer:coarse)').matches;
  const hd=document.querySelector('#hd'),png=document.querySelector('#png');
  if(png)png.onclick=()=>{
    const ratio=(3840+.01)/Math.max(innerWidth,innerHeight);
    const previous=renderer.getPixelRatio();
    const output=document.createElement('canvas');
    try{
      renderer.setPixelRatio(ratio);
      renderer.render(scene,cameras.camera);
      tools.update(ratio);
      const source=renderer.domElement,dimensions=document.querySelector('#dimensions');
      output.width=source.width;output.height=source.height;
      const ctx=output.getContext('2d');
      ctx.drawImage(source,0,0);
      if(!dimensions.hidden)ctx.drawImage(dimensions,0,0,output.width,output.height);
      const variant=document.querySelector('#suite').ariaPressed==='true'?'suite':'unit';
      const filename=document.body.dataset.option+'-'+variant+(new URLSearchParams(location.search).get('basement')==='mamad'?'-mamad':'')+'-'+document.querySelector('#level').value+'-'+cameras.mode+'.png';
      output.toBlob(blob=>{
        if(!blob){png.textContent='Export failed · Retry';return}
        const link=document.createElement('a');
        link.download=filename;link.href=URL.createObjectURL(blob);link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      });
    }finally{
      renderer.setPixelRatio(previous);
      dirty=true;
    }
  };
  function quality(fast){
    moving=fast;
    renderer.userDataMoving=fast;
    const walking=cameras.mode==='person'||cameras.mode==='walk';
    const pixels=touch?(fast?380000:950000):fast?(walking?540000:800000):2400000;
    const ratio=hd?.checked&&!fast
      ? Math.min(3,Math.sqrt(8294400/(innerWidth*innerHeight)),4096/Math.max(innerWidth,innerHeight))
      : Math.min(devicePixelRatio,fast?1:1.75,Math.sqrt(pixels/(innerWidth*innerHeight)));
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
  }
  invalidate();
  renderer.setAnimationLoop(()=>{
    const now=performance.now(),dt=(now-previous)/1000;
    previous=now;
    const cam=cameras.camera;
    const walking=cameras.active;
    cam.updateMatrix();
    const changed=!cam.matrix.equals(cameraMatrix)||!cam.projectionMatrix.equals(projection);
    if(advance(now,renderer)){dirty=true;lastMotion=now}
    if(walking||(!dirty&&changed))lastMotion=now;
    const fast=now-lastMotion<220;
    // Do not draw identical frames while waiting for the final sharp frame.
    if(!walking&&!dirty&&!changed&&fast===moving){
      if(still?.pending){
        metrics.begin();
        still.refine();
        metrics.end(now,now,now,performance.now(),'refine',false);
      }
      return;
    }
    metrics?.begin();
    // Substep a slow frame so movement keeps its speed without tunnelling.
    let remaining=Math.min(dt,.15);
    do{
      const step=Math.min(.04,remaining);
      remaining-=step;
      cameras.update(step,remaining>0);
    }while(remaining>0);
    cam.updateMatrix();
    cameraMatrix.copy(cam.matrix);
    projection.copy(cam.projectionMatrix);
    if(fast!==moving||dirty)quality(fast);
    sky.visible=['walk','person','house'].includes(cameras.mode);
    sky.selectLights(cam,cameras.mode);
    const shadow=renderer.shadowMap.needsUpdate;
    const sceneStart=performance.now();
    renderer.render(scene,cameras.camera);
    const sceneEnd=performance.now();
    sky.updateCompass?.(cameras.camera);
    still?.capture(scene,cameras.camera,fast);
    const effectEnd=performance.now();
    tools.update(hd?.checked&&!fast?renderer.getPixelRatio():undefined);
    tools.editor.update();
    metrics?.end(now,sceneStart,sceneEnd,effectEnd,fast?'moving':'full',shadow);
    dirty=false;
  });
}
