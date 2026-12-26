import {animate} from '../motion.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {box,group,mesh,timber} from './materials.js';

export function hingedDoor(frame,o,t,M,blocks){
  const {width:s,height:h,swingDirection}=o;
  const start=swingDirection.startsWith('start'), sign=swingDirection.endsWith('+')?1:-1;
  const trim=group(frame,o.id+'-casing');
  for(const x of [.011,s-.011]){
    if(o.french&&start!==(x<s/2))continue;
    box(trim,M.white,x,h/2,0,.022,h,t+.008);
    for(const side of [-1,1])box(trim,M.white,x,h/2,side*(t/2+.011),.054,h,.018);
  }
  box(trim,M.white,s/2,h-.012,0,s-.044,.024,t+.012);
  for(const side of [-1,1])box(trim,M.white,s/2,h+.015,side*(t/2+.011),s+.032,.045,.019);
  box(frame,M.oak,s/2,-.015,0,s,.03,t);
  const leaf=group(frame,o.id+'-hinge'), width=s-(o.french?.043:.081), height=h-.043;
  leaf.position.set(start?.04:s-.04,0,sign*(t/2+.004));
  const steel=o.id==='mamad-door';
  if(o.french){
    box(leaf,M.glass,width/2,height/2,0,width-.12,height-.16,.014).castShadow=false;
    for(const x of [.035,width-.035])box(leaf,M.metal,x,height/2,0,.07,height,.045);
    for(const y of [.055,height-.055])box(leaf,M.metal,width/2,y,0,width,.11,.046);
    for(const y of [.34,.66])box(leaf,M.metal,width/2,height*y,0,width,.025,.033);
    box(leaf,M.metal,width/2,height/2,0,.023,height,.034);
  }else box(leaf,steel?M.metal:M.walnut,width/2,.01+height/2,0,width,height,steel?.06:.033);
  if(M.hardware&&!steel){
    for(const y of [.2,height/2,height-.18]){
      mesh(leaf,new T.CylinderGeometry(.009,.009,.095,12),M.chrome,0,y,.018);
      box(leaf,M.chrome,.016,y,.018,.03,.083,.003);
    }
  }
  for(const side of [-1,1]){
    if(o.french){
      box(leaf,M.chrome,width-.04,1.04,side*.052,.023,.028,.078);
      box(leaf,M.metal,width-.095,1.04,side*.088,.14,.024,.022);
      continue;
    }
    if(o.grand){
      for(let i=0;i<16;i++)timber(leaf,M.joinery,(i+.5)*width/16,height/2,side*.026,width/16-.009,height-.04,.019,i);
      for(const x of [.025,width-.025])box(leaf,M.metal,x,height/2,side*.04,.032,height,.014);
      for(const y of [.42,1.97])box(leaf,M.metal,width-.19,y,side*.076,.044,.044,.1);
      mesh(leaf,new RoundedBoxGeometry(.048,1.76,.044,2,.01),M.hardware??M.metal,width-.19,1.195,side*.125);
      continue;
    }
    if(steel){
      box(leaf,M.sage,width/2,height/2,side*.034,width-.087,height-.092,.008);
      box(leaf,M.metal,width-.13,1.03,side*.054,.095,.29,.04);
      box(leaf,M.chrome,width-.19,1.06,side*.096,.23,.034,.045);
      continue;
    }
    if(o.id==='O04'||o.id==='unit-entry'){
      for(let i=0;i<12;i++){
        const x=(i+.5)*width/12;
        if(M.joinery)timber(leaf,M.joinery,x,height/2,side*.023,width/12-.008,height-.04,.014,i);
        else box(leaf,M.oak,x,height/2,side*.023,width/12-.008,height-.04,.014);
      }
      for(const y of [.57,1.66])box(leaf,M.metal,width-.12,y,side*.064,.035,.035,.075);
      if(M.hardware){
        for(const y of [.57,1.66])
          mesh(leaf,new T.CylinderGeometry(.031,.031,.007,20),M.hardware,width-.12,y,side*.034).rotation.x=Math.PI/2;
        mesh(leaf,new RoundedBoxGeometry(.034,1.14,.036,1,.005),M.hardware,width-.12,1.115,side*.1);
      }else box(leaf,M.metal,width-.12,1.115,side*.1,.034,1.14,.036);
      continue;
    }
    for(const [bottom,top] of [[.105,.85],[.98,height-.09]]){
      const z=side*.02;
      box(leaf,M.walnut,width/2,(bottom+top)/2,z,width-.17,top-bottom,.009);
      for(const y of [bottom,top])box(leaf,M.walnut,width/2,y,z*1.21,width-.13,.019,.009);
      for(const x of [.075,width-.075])box(leaf,M.walnut,x,(bottom+top)/2,z*1.21,.019,top-bottom,.009);
    }
    const x=width-.066;
    mesh(leaf,new T.CylinderGeometry(.033,.033,.012,24),M.chrome,x,1.02,side*.025).rotation.x=Math.PI/2;
    box(leaf,M.chrome,x,1.02,side*.05,.019,.019,.048);
    if(M.hardware){
      mesh(leaf,new RoundedBoxGeometry(.131,.022,.022,1,.006),M.chrome,x-.055,1.02,side*.075);
      mesh(leaf,new T.CylinderGeometry(.026,.026,.01,20),M.chrome,x,.925,side*.023).rotation.x=Math.PI/2;
      box(leaf,M.hardware,x,.925,side*.029,.004,.017,.003);
    }else box(leaf,M.chrome,x-.055,1.02,side*.075,.131,.022,.022);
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
    const angle=open?-sign*Math.PI/2:start?0:Math.PI;
    // Turn through the shorter arc for hinges on the right.
    const delta=Math.atan2(Math.sin(angle-leaf.rotation.y),Math.cos(angle-leaf.rotation.y));
    if(!bounds.length)rotate(angle);
    else animate(leaf,leaf.rotation.y,leaf.rotation.y+delta,.55,rotate);
  }
  function rotate(angle){
    leaf.rotation.y=angle;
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
