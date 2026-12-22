import {stairHeight,stairLevel} from './stairTravel.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {personBuilder} from '../builders/person.js';
import {route,routeObstacles,clearance} from './navigation.js';

export function personView(scene,canvas,transition){
  const {root,animate}=personBuilder(scene);
  // Moving feet use the local contact shadow. Do not bake the person into the sun map.
  root.traverse(o=>o.castShadow=false);
  const camera=new T.PerspectiveCamera(42,1,.04,150);
  const orbit=new OrbitControls(camera,canvas);
  orbit.enabled=false;orbit.enablePan=false;
  orbit.minDistance=3.2;orbit.maxDistance=130;
  orbit.minPolarAngle=.18;orbit.maxPolarAngle=1.26;
  const goal=new T.Mesh(new T.RingGeometry(.145,.19,40),new T.MeshBasicMaterial({color:0x1aa482,side:T.DoubleSide}));
  goal.name='destination';goal.rotation.x=-Math.PI/2;goal.visible=false;
  scene.add(goal);
  const pos=root.position,ray=new T.Raycaster(),focus=new T.Vector3(),offset=new T.Vector3();
  let model,path=[],bounds,obstacles=[],occluders=[],lowered=[],floors=[],garden;
  // Cut a camera-aligned opening through the stories above the current floor.
  // Use the same half spaces for pointer picking and rendering.
  const planes=Array.from({length:5},()=>new T.Plane());
  // Reflector renders a second camera while the cutaway planes belong to
  // the follow camera. Use the mirror's metal backing in this mode.
  const mirrors=[];
  const surfaces=new Set();
  scene.traverse(o=>{
    if(o.isReflector)mirrors.push(o);
    if(o.isMesh&&!o.material.isShaderMaterial&&!o.material.isShadowMaterial)surfaces.add(o.material);
  });
  const marker=new T.Mesh(new T.ConeGeometry(.34,.86,5),
    new T.MeshBasicMaterial({color:0xea5924,depthTest:false,depthWrite:false}));
  marker.rotation.z=Math.PI;
  marker.renderOrder=100;
  marker.visible=false;
  scene.add(marker);
  let overview=false,elevation=0;
  function cut(active){
    for(const mat of surfaces){
      mat.clipIntersection=true;
      mat.clippingPlanes=active?planes:null;
    }
  }
  function clipped(point){
    return !overview&&planes.every(p=>p.distanceToPoint(point)<0);
  }
  function frame(wide,heading){
    overview=marker.visible=wide;
    cut(!wide);
    restore();
    if(wide){
      const [a,b,c,d]=model.site;
      orbit.target.set((a+c)/2,1.4,(b+d)/2);
      const dist=Math.max(35,(c-a+4)*1.48/camera.aspect);
      orbit.maxDistance=Math.max(130,dist);
      camera.position.copy(orbit.target).addScaledVector(new T.Vector3(.88,.79,1).normalize(),dist);
    }else{
      orbit.target.copy(pos);orbit.target.y+=.85;
      const behind=heading?heading.clone().multiplyScalar(-4.63).setY(3.43):new T.Vector3(2.24,3.43,4.05);
      camera.position.copy(orbit.target).add(behind);
    }
    orbit.update();
    canvas.focus();
  }
  const zoom=document.querySelector('#person-zoom');
  for(const button of zoom.querySelectorAll('[data-zoom]')){
    button.onclick=()=>{
      camera.position.sub(orbit.target).multiplyScalar(Number(button.dataset.zoom)).add(orbit.target);
      orbit.update();
      canvas.focus();
    };
  }
  function restore(){
    for(const obj of lowered){
      if(obj.userData.roomId)obj.traverse(o=>o.layers.enable(0));
      else obj.scale.y=1;
    }
    lowered=[];
  }
  function hide(){
    zoom.hidden=true;
    restore();
    if(root.visible){
      cut(false);
      for(const mirror of mirrors)mirror.visible=true;
    }
    overview=marker.visible=root.visible=goal.visible=orbit.enabled=false;
    path=[];
  }
  function blocked(x,z){
    const [l,t,r,b]=bounds;
    if(x<l||x>r||z<t||z>b)return true;
    for(const [a,c,d,e] of model.blocks)
      if(x>a-clearance&&x<d+clearance&&z>c-clearance&&z<e+clearance)return true;
    for(const [a,c,d,e,obj] of obstacles)
      if(obj.visible&&x>a&&x<d&&z>c&&z<e)return true;
    return false;
  }
  function height(){
    const y=stairHeight(model.stair,pos.x,pos.z);
    if(y)return elevation+y;
    ray.set(new T.Vector3(pos.x,elevation+.1,pos.z),new T.Vector3(0,-1,0));
    return ray.intersectObjects(floors,false).find(h=>h.object.parent.visible)?.point.y??elevation;
  }
  function bind(m){
    model=m;
    const g=m.root;
    elevation=g.position.y;
    garden=g.name==='ground';
    floors=g.getObjectByName('floors').children.filter(f=>f.visible);
    g.updateWorldMatrix(true,true);
    const walls=['interior','exterior'].flatMap(name=>g.getObjectByName(name).children);
    occluders=[];
    function watch(obj,box){
      box.expandByVector(new T.Vector3(.26,0,.26));
      occluders.push({obj,box,gateZ:obj.position.z});
    }
    for(const wall of walls){
      const box=new T.Box3();
      for(const part of wall.children)if(part.isMesh&&part.visible)box.expandByObject(part);
      watch(wall,box);
    }
    for(const part of m.boundaryParts??[])watch(part,new T.Box3().setFromObject(part));
    const area=new T.Box3().setFromObject(g.getObjectByName('floors'));
    bounds=[area.min.x+.23,area.min.z+.23,area.max.x-.23,area.max.z-.23];
    obstacles=[];

    for(const obj of m.furniture.children){
      if(obj.userData.builder==='rug'){
        floors.push(obj.children[0]);
        continue;
      }
      const box=new T.Box3();
      obj.updateWorldMatrix(true,true);
      for(const part of obj.children)if(part.material?.type!=='MeshBasicMaterial')box.expandByObject(part);
      const {min,max}=box;
      if(!['art','hob'].includes(obj.userData.builder))
        obstacles.push([min.x-clearance,min.z-clearance,max.x+clearance,max.z+clearance,obj]);
      if(max.y>elevation+.75)watch(obj,box);
    }
    if(garden){
      const pool=m.rooms.find(r=>r.id==='pool').vertices;
      for(const [start,end] of [[0,5],[2,4]]){
        const [x,z]=pool[start],[a,b]=pool[end];
        obstacles.push([x-.16,z-.16,(start===0?pool[1][0]:a)+.16,b+.16,g]);
      }
      for(const tree of g.getObjectByName('landscape').children.filter(o=>o.name.startsWith("tree-"))){
        const {x,z}=tree.position;
        obstacles.push([x-.35,z-.35,x+.35,z+.35,g]);
      }
    }
  }
  function standingPoint(room,limit=3){
    let [x,z]=room.eye;
    if(room.id==='pool')[x,z]=model.rooms.find(r=>r.id==='sun').eye;
    if(!blocked(x,z))return [x,z];
    for(let r=.05;r<limit;r+=.05)for(let i=0;i<32;i++){
      const a=x+r*Math.cos(i*Math.PI/16),b=z+r*Math.sin(i*Math.PI/16);
      if(!blocked(a,b))return [a,b];
    }
    return [x,z];
  }
  function routeTo(start,end){
    // A visible patch of floor beside a chair may be too small to stand on.
    // Snap only within a shoulder width, then test the entire route normally.
    const [x,z]=standingPoint({eye:[end.x,end.z]},.31);
    return route(start,{x,z},routeObstacles(bounds,model.blocks,obstacles),bounds);
  }
  function show(m,room,heading){
    bind(m);
    const [x,z]=standingPoint(room);
    pos.set(x,0,z);
    pos.y=height();
    animate(0,1);
    root.rotation.y=heading?Math.atan2(heading.x,heading.z):.8;
    for(const mirror of mirrors)mirror.visible=false;
    zoom.hidden=false;
    root.visible=orbit.enabled=true;
    frame(false,heading);
  }
  function go(point){
    path=routeTo(pos,point);
    const target=path.at(-1)??point;
    goal.position.set(target.x,point.y+.022,target.z);
    goal.visible=!!path.length;
    document.querySelector('#hint').textContent=goal.visible?'Walking · Click another spot to redirect':'No clear path · Open the door or choose another spot';
  }
  function update(dt,keys,intermediate){
    dt=Math.min(.06,dt);
    const forward=(keys.has('KeyW')||keys.has('ArrowUp'))-(keys.has('KeyS')||keys.has('ArrowDown'));
    const right=(keys.has('KeyD')||keys.has('ArrowRight'))-(keys.has('KeyA')||keys.has('ArrowLeft'));
    const oldX=pos.x,oldZ=pos.z;
    const speed=1.42*dt;
    if(forward||right){
      path=[];
      const f=camera.getWorldDirection(new T.Vector3()).setY(0).normalize();
      const step=new T.Vector3(-f.z,0,f.x).multiplyScalar(right).addScaledVector(f,forward).normalize().multiplyScalar(speed);
      if(!blocked(pos.x+step.x,pos.z))pos.x+=step.x;
      if(!blocked(pos.x,pos.z+step.z))pos.z+=step.z;
    }else if(path.length){
      const p=path[0],dx=p.x-pos.x,dz=p.z-pos.z;
      const f=Math.min(1,speed/Math.hypot(dx,dz));
      if(blocked(pos.x+dx*f,pos.z+dz*f))path=[];
      else{
        pos.x+=dx*f;pos.z+=dz*f;
        if(f===1)path.shift();
      }
    }
    if(goal.visible&&!path.length){
      goal.visible=false;
      document.querySelector('#hint').textContent='Tap floor or use WASD · Drag to orbit · Scroll or pinch to zoom';
    }
    const dx=pos.x-oldX,dz=pos.z-oldZ,distance=Math.hypot(dx,dz);
    if(distance>0){
      const angle=Math.atan2(dx,dz)-root.rotation.y;
      root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*15);
      const change=stairLevel(model.stair,pos.x,pos.z,oldX);
      if(change){
        restore();
        bind(transition(change));
      }
      pos.y=height();
    }
    animate(distance,dt);
    if(intermediate)return;
    if(overview){
      marker.position.copy(pos);marker.position.y+=2.45;
      orbit.update();
      return;
    }
    offset.subVectors(camera.position,orbit.target);
    orbit.target.copy(pos);orbit.target.y+=.85;
    camera.position.addVectors(orbit.target,offset);
    orbit.update();
    restore();
    focus.copy(pos);focus.y+=.06;
    // The sightline can pass through a stair opening while the camera
    // itself is inside an upstairs room. Keep the local cutaway active.
    const sight=offset.subVectors(orbit.target,camera.position).normalize();
    planes[0].normal.set(0,-1,0);
    const onStairs=stairHeight(model.stair,pos.x,pos.z)!==0;
    planes[0].constant=onStairs?pos.y+1.96:elevation+2.24;
    const gap=T.MathUtils.clamp(19/orbit.getDistance(),1.42,3.45);
    for(let i=0;i<4;i++){
      const n=planes[i+1].normal;
      n.set(i===0?1:i===1?-1:0,0,i===2?1:i===3?-1:0);
      n.y=-n.dot(sight)/sight.y;
      planes[i+1].constant=-n.dot(orbit.target)-gap;
      planes[i+1].normalize();
    }
    const direction=offset.subVectors(camera.position,focus);
    const length=direction.length();
    direction.normalize();
    const hit=new T.Vector3();
    for(const entry of occluders){
      const {obj,box}=entry;
      if(obj.name.includes('-gate-')&&entry.gateZ!==obj.position.z){
        entry.gateZ=obj.position.z;
        box.setFromObject(obj).expandByScalar(.26);
      }
      if(!obj.visible)continue;
      // A wall can cover the head even if the line from the feet is clear.
      ray.set(focus,direction);
      if(!ray.ray.intersectBox(box,hit)||hit.distanceTo(focus)>length){
        ray.ray.origin.y+=1.56;
        ray.ray.direction.subVectors(camera.position,ray.ray.origin).normalize();
        if(!ray.ray.intersectBox(box,hit)||hit.distanceTo(ray.ray.origin)>length)continue;
      }
      lowered.push(obj);
      if(obj.userData.roomId)obj.traverse(o=>o.layers.disable(0));
      else obj.scale.y=.085;
    }
  }
  return {bind,blocked,standingPoint,routeTo,camera,show,hide,go,update,frame,clipped,position:pos,get walking(){return path.length>0},get elevation(){return elevation}};
}
