import * as T from 'three';
import {box,group,mesh} from './materials.js';

export function hingedDoor(frame,o,t,M,blocks){
  const {width:s,height:h,swingDirection}=o;
  const start=swingDirection.startsWith('start'), sign=swingDirection.endsWith('+')?1:-1;
  const trim=group(frame,o.id+'-casing');
  for(const x of [.011,s-.011]){
    box(trim,M.white,x,h/2,0,.022,h,t+.008);
    for(const side of [-1,1])box(trim,M.white,x,h/2,side*(t/2+.011),.054,h,.018);
  }
  box(trim,M.white,s/2,h-.012,0,s-.044,.024,t+.012);
  for(const side of [-1,1])box(trim,M.white,s/2,h+.015,side*(t/2+.011),s+.032,.045,.019);
  box(frame,M.oak,s/2,-.015,0,s,.03,t);
  const leaf=group(frame,o.id+'-hinge'), width=s-.081, height=h-.043;
  leaf.position.set(start?.04:s-.04,0,sign*(t/2+.004));
  box(leaf,M.walnut,width/2,.01+height/2,0,width,height,.033);
  for(const side of [-1,1]){
    for(const [bottom,top] of [[.105,.85],[.98,height-.09]]){
      const z=side*.02;
      box(leaf,M.walnut,width/2,(bottom+top)/2,z,width-.17,top-bottom,.009);
      for(const y of [bottom,top])box(leaf,M.walnut,width/2,y,z*1.21,width-.13,.019,.009);
      for(const x of [.075,width-.075])box(leaf,M.walnut,x,(bottom+top)/2,z*1.21,.019,top-bottom,.009);
    }
    const x=width-.066;
    mesh(leaf,new T.CylinderGeometry(.033,.033,.012,24),M.chrome,x,1.02,side*.025).rotation.x=Math.PI/2;
    box(leaf,M.chrome,x,1.02,side*.05,.019,.019,.048);
    box(leaf,M.chrome,x-.055,1.02,side*.075,.131,.022,.022);
  }
  const arc=Array.from({length:33},(_,i)=>{
    const angle=i*Math.PI/64;
    return new T.Vector3(leaf.position.x+(start?1:-1)*width*Math.cos(angle),.024,leaf.position.z+sign*width*Math.sin(angle));
  });
  const line=new T.Line(new T.BufferGeometry().setFromPoints(arc),new T.LineBasicMaterial({color:0x835234}));
  frame.add(line);
  const bounds=[];
  blocks.push(bounds);
  let open=false;
  function toggle(){
    open=!open;
    leaf.rotation.y=open?-sign*Math.PI/2:start?0:Math.PI;
    // Store collision in level coordinates even when the floors are separated.
    const a=leaf.localToWorld(new T.Vector3()),b=leaf.localToWorld(new T.Vector3(width,0,0));
    bounds.splice(0,4,Math.min(a.x,b.x)-.022,Math.min(a.z,b.z)-.022,Math.max(a.x,b.x)+.022,Math.max(a.z,b.z)+.022);
    line.visible=!trim.visible&&open;
  }
  leaf.children.forEach(m=>m.userData.toggleDoor=toggle);
  toggle();
  return plan=>{
    trim.visible=!plan;
    leaf.scale.y=plan?.48/h:1;
    line.visible=plan&&open;
  };
}
