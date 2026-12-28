import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {group,mesh} from './materials.js';
import {contact} from './details.js';

export const residentHeight=1.85;
const scale=residentHeight/1.8;
// Hip height, head offset and pupil centre in the original model.
export const eyeHeight=(.955+.686+.003)*scale;

export function personBuilder(scene){
  const root=group(scene,'resident'),body=group(root,'body');
  const material=color=>new T.MeshStandardMaterial({color,roughness:.78});
  const skin=material(0xbb7753),hair=material(0x392722),shirt=material(0xb94c29);
  const pants=material(0x23334a),white=material(0xf6f0df),dark=material(0x1a2025);
  const shoe=material(0xb8c2bb),trim=material(0x80341c);
  const sphere=new T.SphereGeometry(1,20,14);
  function oval(parent,m,x,y,z,rx,ry,rz){
    const o=mesh(parent,sphere,m,x,y,z);
    o.scale.set(rx,ry,rz);
    return o;
  }
  function profile(parent,m,points,depth){
    const geometry=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),24);
    const obj=mesh(parent,geometry,m,0,0,0);
    obj.scale.z=depth;
    return obj;
  }
  // All joints are relative to the hips, with the figure facing local +Z.
  body.position.y=.955;
  oval(body,pants,0,.016,0,.184,.134,.132);
  profile(body,shirt,[[0,-.015],[.19,-.015],[.194,.015],[.173,.18],[.215,.384],[.22,.457],[.19,.506],[.079,.546],[0,.546]],.69);
  for(let i=0;i<5;i++)oval(body,trim,0,.065+i*.085,i<2?.125:.142,.008,.008,.007);
  oval(body,skin,0,.563,0,.073,.097,.072);
  profile(body,trim,[[.069,.516],[.1,.538],[.092,.568],[.065,.561]],.86);
  for(const s of [-1,1])oval(body,shirt,.059*s,.508,.092,.033,.058,.022).rotation.z=.58*s;
  const head=group(body,'head');
  head.position.y=.686;
  oval(head,skin,0,0,.009,.101,.133,.108);
  oval(head,hair,0,-.063,.037,.094,.084,.089);
  oval(head,skin,0,-.014,.067,.088,.073,.064);
  oval(head,skin,0,-.021,.124,.018,.026,.022);
  oval(head,hair,0,.048,-.014,.108,.111,.114);
  oval(head,hair,.021,.104,.047,.097,.052,.078).rotation.z=-.15;
  oval(head,hair,0,-.068,.122,.032,.009,.006);
  const limbs=[];
  for(const s of [-1,1]){
    oval(head,skin,s*.098,-.017,.001,.018,.033,.019);
    oval(head,hair,s*.089,.025,.035,.015,.054,.038);
    oval(head,dark,s*.038,.003,.122,.008,.01,.006);
    oval(head,hair,s*.039,.021,.119,.023,.006,.005).rotation.z=.1*s;
    const arm=group(body,'sleeve'+s);
    arm.position.set(s*.218,.439,0);
    arm.rotation.z=s*.095;
    oval(arm,shirt,0,-.069,0,.083,.149,.087);
    profile(arm,shirt,[[.076,-.206],[.082,-.175],[.081,-.092]],1);
    oval(arm,skin,0,-.235,0,.055,.11,.054);
    const elbow=group(arm,'elbow'+s);
    elbow.position.y=-.3;
    profile(elbow,skin,[[.035,-.246],[.058,-.069],[.052,.016]],1);
    if(s===-1)mesh(elbow,new T.CylinderGeometry(.044,.044,.029,20),dark,0,-.213,0);
    oval(elbow,skin,0,-.292,0,.037,.081,.048);
    oval(elbow,skin,-s*.022,-.279,.037,.017,.045,.018);
    const thigh=group(body,'thigh'+s);
    thigh.position.set(s*.101,0,0);
    profile(thigh,pants,[[.073,-.456],[.08,-.34],[.104,-.106],[.096,.024]],1.09);
    const knee=group(thigh,'knee'+s);
    knee.position.y=-.458;
    oval(knee,pants,0,0,0,.074,.081,.081);
    profile(knee,pants,[[.052,-.41],[.058,-.35],[.078,-.131],[.07,0]],1.1);
    const ankle=group(knee,'ankle'+s);
    ankle.position.y=-.444;
    mesh(ankle,new T.CylinderGeometry(.046,.045,.075,16),white,0,.03,0);
    mesh(ankle,new RoundedBoxGeometry(.126,.032,.275,3,.016),white,0,-.064,.068);
    mesh(ankle,new RoundedBoxGeometry(.123,.076,.262,3,.035),shoe,0,-.021,.064);
    oval(ankle,shoe,0,.008,.019,.062,.051,.09);
    for(let i=0;i<3;i++)oval(ankle,white,0,.043-i*.009,.065+i*.019,.041,.005,.007);
    limbs.push({s,arm,elbow,thigh,knee,ankle});
  }
  contact(root,.5,.44,.003);
  let phase=0,weight=0;
  function animate(distance,dt){
    phase+=distance*Math.PI/.6;
    weight=T.MathUtils.damp(weight,distance>0?1:0,17,dt);
    body.position.y=.955-weight*(.022-.016*Math.cos(2*phase));
    body.rotation.y=.054*Math.sin(phase)*weight;
    for(const {s,arm,elbow,thigh,knee,ankle} of limbs){
      const t=phase+(s===1?Math.PI:0);
      const forward=.294*weight*Math.cos(t);
      const down=body.position.y-.08-.11*weight*Math.max(0,-Math.sin(t));
      const a=-knee.position.y,b=-ankle.position.y;
      const bend=Math.acos(T.MathUtils.clamp((forward**2+down**2-a*a-b*b)/(2*a*b),-1,1));
      thigh.rotation.x=-Math.atan2(forward,down)-Math.atan2(b*Math.sin(bend),a+b*Math.cos(bend));
      knee.rotation.x=bend;
      ankle.rotation.x=-bend-thigh.rotation.x;
      arm.rotation.x=(head.visible?.085:-.22)+forward*1.13;
      elbow.rotation.x=(head.visible?-.23:-.50)-.19*weight;
    }
  }
  animate(0,0);
  root.scale.setScalar(scale);
  const bounds=new T.Box3().setFromObject(root,true);
  console.assert(Math.abs(bounds.max.y-residentHeight)<.002&&Math.abs(bounds.min.y)<.002,'Resident scale');
  root.visible=false;
  return {root,head,animate};
}
