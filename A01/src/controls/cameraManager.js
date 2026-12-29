import {stairHeight,stairLevel} from './stairTravel.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {PointerLockControls} from 'three/addons/controls/PointerLockControls.js';

import {personView} from './personView.js?v=suite2';

export function cameraManager(canvas,scene,models,responsive){
  let levelChanged=()=>{};
  const levels=[models.basement,models.ground,models.upper];
  function transition(delta){
    building=levels[levels.indexOf(building)+delta];
    levelChanged(building.root.name);
    return building;
  }
  const resident=personView(scene,canvas,transition,levels);
  const orbitCam=new T.PerspectiveCamera(36,1,.05,500);
  const plan=new T.OrthographicCamera(-1,1,1,-1,.1,100);
  plan.up.set(0,0,-1);
  const fov=document.querySelector('#walk-fov'),height=document.querySelector('#walk-height');
  const eye=new T.PerspectiveCamera(+fov.value,1,.035,140);
  let eyeHeight=+height.value;
  const walk=new PointerLockControls(eye,canvas);
  const orbit=new OrbitControls(orbitCam,canvas), pan=new OrbitControls(plan,canvas);
  pan.enableRotate=false;
  pan.mouseButtons.LEFT=T.MOUSE.PAN;
  pan.touches.ONE=T.TOUCH.PAN;
  orbit.minDistance=1;orbit.maxDistance=240;
  orbit.maxPolarAngle=Math.PI*.49;
  const zoomLock=document.querySelector('#zoom-lock');
  zoomLock.onclick=()=>zoomLock.setAttribute('aria-pressed',zoomLock.getAttribute('aria-pressed')!=='true');
  const keys=new Set();
  let camera,mode,building,span=12;
  eye.rotation.order='YXZ';
  function setLens(){
    const next=+height.value;
    if(mode==='walk')eye.position.y+=next-eyeHeight;
    eyeHeight=next;
    eye.fov=+fov.value;eye.updateProjectionMatrix();
    document.querySelector('#fov-value').textContent=eye.fov+'°';
    document.querySelector('#eye-value').textContent=eyeHeight.toFixed(2)+' m';
  }
  for(const slider of [fov,height]){
    const key='olive-'+slider.id;
    try{slider.value=localStorage.getItem(key)??slider.defaultValue}catch{}
    slider.oninput=setLens;
    slider.onchange=()=>{try{localStorage.setItem(key,slider.value)}catch{}};
  }
  setLens();
  document.querySelector('#reset-camera').onclick=()=>{
    for(const slider of [fov,height]){slider.value=slider.defaultValue;slider.onchange()}
    setLens();
  };
  const pad=document.querySelector('#pad');
  let drag=null,path=[];
  function go(point){
    if(mode==='person')return resident.go(point);
    path=resident.routeTo(eye.position,point);
    document.querySelector('#hint').textContent=path.length?'Double-click floor to move · WASD to steer':'No clear path · Open the door or try another spot';
  }
  function clear(){
    keys.clear();
    drag=null;path=[];
  }
  window.addEventListener('keydown',e=>{
    if(!['person','walk'].includes(mode)||e.target.matches('input,select')||e.metaKey||e.ctrlKey)return;
    if(e.code.startsWith('Arrow'))e.preventDefault();
    if(/^(Arrow(Left|Right|Up|Down)|Key[WASD]|Escape)$/.test(e.code))keys.add(e.code);
  });
  for(const button of pad.querySelectorAll('[data-key]')){
    button.onpointerdown=e=>{
      button.setPointerCapture(e.pointerId);
      keys.add(button.dataset.key);
    };
    button.onlostpointercapture=()=>keys.delete(button.dataset.key);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(mode!=='walk'||walk.isLocked)return;
    canvas.focus();
    canvas.setPointerCapture(e.pointerId);
    drag=[e.clientX,e.clientY];
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||walk.isLocked)return;
    eye.rotation.y-=(e.clientX-drag[0])*.005;
    eye.rotation.x=T.MathUtils.clamp(eye.rotation.x-(e.clientY-drag[1])*.005,-1.5,1.5);
    drag=[e.clientX,e.clientY];
  });
  canvas.addEventListener('lostpointercapture',()=>drag=null);
  document.querySelector('#lock').onclick=()=>{
    if(canvas.requestPointerLock)canvas.requestPointerLock()?.catch(lockError);
    else lockError();
  };
  function lockError(){
    document.querySelector('#hint').textContent='Mouse lock unavailable · Drag to look · WASD or arrows to walk';
  }
  document.addEventListener('pointerlockerror',lockError);
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',clear);
  walk.addEventListener('unlock',()=>keys.clear());
  let fitDistance,fitSpan;
  function resize(){
    const aspect=innerWidth/innerHeight;
    if(responsive&&mode==='plan')span=fitSpan(aspect);
    if(responsive&&orbit.enabled&&fitDistance&&aspect!==orbitCam.aspect){
      const ratio=fitDistance(aspect)/fitDistance(orbitCam.aspect);
      orbitCam.position.sub(orbit.target).multiplyScalar(ratio).add(orbit.target);
    }
    for(const cam of [orbitCam,eye,resident.camera]){
      cam.aspect=aspect;cam.updateProjectionMatrix();
    }
    Object.assign(plan,{left:-span*aspect/2,right:span*aspect/2,top:span/2,bottom:-span/2});
    plan.updateProjectionMatrix();
  }
  function show(model,next,room,site,spread){
    clear();
    const transfer=model===building&&!room&&mode!==next&&
      [mode,next].every(view=>view==='person'||view==='walk');
    const heading=transfer?camera.getWorldDirection(new T.Vector3()).setY(0).normalize():null;
    const keepPlan=mode==='plan'&&next==='plan'&&building!==model&&zoomLock.getAttribute('aria-pressed')==='true';
    building=model;mode=next;
    if(keepPlan)return;
    if(walk.isLocked)walk.unlock();
    orbit.enabled=mode==='orbit'||mode==='house';pan.enabled=mode==='plan';
    pad.hidden=mode!=='walk';
    if(mode==='person'){
      camera=resident.camera;
      resident.show(model,transfer?{eye:[eye.position.x,eye.position.z]}:room??model.rooms[0],heading);
      return;
    }
    if(mode==='walk'){
      const r=room??model.rooms[0];
      const elevation=model.root.position.y;
      resident.bind(model);
      if(transfer){
        const {x,z}=resident.position;
        eye.position.set(x,elevation+eyeHeight+stairHeight(model.stair,x,z,true),z);
        eye.lookAt(eye.position.clone().add(heading));
      }else{
        const [x,z]=resident.standingPoint(r);
        eye.position.set(x,elevation+eyeHeight+stairHeight(model.stair,x,z,true),z);
        eye.lookAt(r.target[0],elevation+(r.targetHeight??1.18),r.target[1]);
      }
      camera=eye;canvas.focus();
      return;
    }
    const bounds=new T.Box2();
    if(site&&!room&&!spread){
      const [a,b,c,d]=model.site;
      bounds.expandByPoint(new T.Vector2(a,b));
      bounds.expandByPoint(new T.Vector2(c,d));
    }
    for(const r of room?[room]:model.rooms){
      if(!room&&(!site||spread)&&['drive','pool','sun','bbq'].includes(r.id))continue;
      for(const p of r.vertices)bounds.expandByPoint(new T.Vector2(...p));
    }
    // Include perimeter walls and outside dimension arrows on the short basement plan.
    if(pan.enabled&&!room&&model.stair.smallBasement)bounds.expandByScalar(.55);
    const center=bounds.getCenter(new T.Vector2()),size=bounds.getSize(new T.Vector2());
    const controls=pan.enabled?pan:orbit;
    camera=controls.object;
    controls.target.set(center.x,pan.enabled ? .4 : (room?.focusHeight??.4),center.y);
    const aspect=innerWidth/innerHeight;
    if(pan.enabled){
      fitSpan=aspect=>Math.max(size.y*innerHeight/Math.max(innerHeight-250,innerHeight*.5),size.x*innerWidth/Math.max(innerWidth-108,innerWidth*.72)/aspect);
      span=fitSpan(aspect);
      camera.zoom=1;
      camera.position.copy(controls.target).y=40;
    }else{
      // Reserve room for both toolbars in phone landscape.
      fitDistance=aspect=>Math.max((size.x+.13*size.y)*1.17/aspect,
        (size.y+.13*size.x+1)*(responsive&&aspect>1.9?1.57:1.22))/.65+(room?.focusHeight??1);
      camera.position.copy(controls.target).addScaledVector(new T.Vector3(.095,.83,.55).normalize(),fitDistance(aspect));
    }
    if(mode==='house'){
      controls.target.y=spread?6:1.8;
      if(!spread){controls.target.x+=3;controls.target.z+=1.5}
      const direction=new T.Vector3(spread?-.38:.85,spread?.75:.94,1).normalize();
      fitDistance=aspect=>spread?Math.max(40,54/aspect):Math.max(74,96/aspect+13);
      camera.position.copy(controls.target).addScaledVector(direction,fitDistance(aspect));
    }
    orbitCam.aspect=aspect;
    resize();controls.update();
  }
  function shadowView(bounds){
    if(!bounds)return;
    const [left,,back]=bounds.min,[right,,front]=bounds.max;
    orbit.target.set((left+right)/2,.4,(back+front)/2);
    fitDistance=aspect=>Math.max((right-left)/aspect,front-back)*.62/Math.tan(orbitCam.fov*Math.PI/360);
    orbitCam.position.copy(orbit.target).addScaledVector(new T.Vector3(.12,1,.4).normalize(),fitDistance(orbitCam.aspect));
    orbit.update();
  }
  function update(dt,intermediate=false){
    if(mode==='person')return resident.update(dt,keys,intermediate);
    if(mode!=='walk')return;
    if(!keys.size&&!path.length){
      resident.firstPerson(eye,eyeHeight,0,1);
      return;
    }
    eye.rotation.y+=1.8*Math.min(dt,.05)*(keys.has('ArrowLeft')-keys.has('ArrowRight'));
    const fwd=eye.getWorldDirection(new T.Vector3());
    fwd.y=0;fwd.normalize();
    const step=new T.Vector3(-fwd.z,0,fwd.x).multiplyScalar(keys.has('KeyD')-keys.has('KeyA'))
      .addScaledVector(fwd,(keys.has('KeyW')||keys.has('ArrowUp'))-(keys.has('KeyS')||keys.has('ArrowDown'))).normalize().multiplyScalar(2.35*Math.min(dt,.05));
    const {x:previousX,z:previousZ}=eye.position;
    if(step.lengthSq()||keys.has('Escape'))path=[];
    if(path.length){
      const {x,z}=path[0];
      step.set(x-eye.position.x,0,z-eye.position.z).clampLength(0,2.35*Math.min(dt,.05));
      if(resident.blocked(eye.position.x+step.x,eye.position.z+step.z)){path=[];return}
      eye.position.add(step);
      if(Math.hypot(x-eye.position.x,z-eye.position.z)<.001)path.shift();
    }else for(const axis of ['x','z']){
      const p=eye.position.clone();
      p[axis]+=step[axis];
      if(!resident.blocked(p.x,p.z))
        eye.position.copy(p);
    }
    const {x,z}=eye.position;
    const change=stairLevel(building.stair,x,z,previousX,previousZ);
    if(change)resident.bind(transition(change));
    eye.position.y=building.root.position.y+eyeHeight+stairHeight(building.stair,x,z,true);
    resident.firstPerson(eye,eyeHeight,Math.hypot(x-previousX,z-previousZ),dt);
  }
  resize();
  return {show,shadowView,resize,update,walk,resident,
    onLevelChange(fn){levelChanged=fn},
    get active(){return (mode==='person'&&(resident.walking||keys.size>0))||(mode==='walk'&&(keys.size>0||path.length>0))},
    go,hidePerson:resident.hide,get camera(){return camera},get mode(){return mode}};
}
