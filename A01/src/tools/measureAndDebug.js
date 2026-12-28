import {planDimensions} from './dimensions.js?v=2';
import * as T from 'three';
export function measureAndDebug(scene,canvas,cameras,getModels,data){
  const drawDimensions=planDimensions(data);
  const ray=new T.Raycaster(), layer=document.querySelector('#labels');
  const marks=new T.Group();
  scene.add(marks);
  const dot=new T.SphereGeometry(.055);
  const ink=new T.MeshBasicMaterial({color:0xf26c35,depthTest:false});
  const stroke=new T.LineBasicMaterial({color:0xf26c35,depthTest:false});
  const result=document.querySelector('#distance');
  let debug=false,measuring=false,points=[],labels=[],down;
  function reset(){
    for(const m of marks.children)if(m.isLine)m.geometry.dispose();
    marks.clear();points=[];result.hidden=true;
  }
  function refresh(){
    reset();layer.replaceChildren();
    labels=getModels().flatMap(model=>model.labels.filter(([id])=>model.root.getObjectByName(id)?.visible!==false).map(([id,x,z,y,type])=>{
      const el=document.createElement('span');
      el.className=type;el.textContent=id;layer.append(el);
      return {el,p:new T.Vector3(x,y+model.root.position.y,z),type,width:10+id.length*6.7};
    }));
    layer.hidden=!debug;
  }
  function place(el,p){
    const v=p.clone().project(cameras.camera);
    el.hidden=Math.abs(v.z)>1;
    el.style.left=(1+v.x)*50+'%';el.style.top=(1-v.y)*50+'%';
  }
  function update(ratio){
    drawDimensions(cameras.camera,getModels()[0],debug||measuring,ratio);
    const occupied=[];
    if(debug)for(const {el,p,type,width} of labels){
      const q=p.clone();
      if(cameras.mode==='plan'&&type!=='room')q.y=type==='wall'?1.2:.5;
      q.project(cameras.camera);
      el.hidden=Math.abs(q.z)>1||Math.abs(q.x)>1||Math.abs(q.y)>1;
      if(el.hidden)continue;
      const x=(1+q.x)*innerWidth/2;
      let y=(1-q.y)*innerHeight/2;
      while(occupied.some(b=>Math.abs(b.x-x)<(b.width+width)/2+3&&Math.abs(b.y-y)<21))y+=22;
      occupied.push({x,y,width});
      el.style.left=x+'px';el.style.top=y+'px';
    }
    if(points.length===2)place(result,points[0].clone().lerp(points[1],.5));
  }
  canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
  canvas.addEventListener('click',e=>{
    if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
    const mouse=document.pointerLockElement?new T.Vector2():new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
    ray.setFromCamera(mouse,cameras.camera);
    const targets=[];
    for(const model of getModels())model.root.traverseVisible(o=>{if(o.isMesh)targets.push(o)});
    const person=cameras.mode==='person';
    const hit=ray.intersectObjects(targets,false)[0];
    if(!hit)return;
    if(!measuring){
      if(api.selectPiece?.(hit.object))return;
      if(hit.object.userData.toggleDoor){
        if(e.detail!==2)hit.object.userData.toggleDoor();
      }
      else if((person||cameras.mode==='walk'&&e.detail===2)&&(Math.abs(hit.point.y-cameras.resident.elevation)<.085||
        hit.object.parent.name.endsWith('-flight')&&hit.face.normal.y>.9))cameras.go(hit.point);
      return;
    }
    if(points.length===2)reset();
    points.push(hit.point);
    const marker=new T.Mesh(dot,ink);
    marker.renderOrder=50;marker.position.copy(hit.point);marks.add(marker);
    if(points.length===2){
      const line=new T.Line(new T.BufferGeometry().setFromPoints(points),stroke);
      line.renderOrder=49;marks.add(line);
      result.textContent=points[0].distanceTo(points[1]).toFixed(3)+' m';
      result.hidden=false;
    }
  });
  const api={refresh,update,toggleIds(){layer.hidden=debug;return debug=!debug},
    measure(){reset();measuring=!measuring;canvas.classList.toggle('measure',measuring);return measuring},
    get active(){return measuring}};
  return api;
}
