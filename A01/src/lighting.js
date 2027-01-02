import {solarControls} from './solar.js';
import {skybox} from './sky.js';
import {animate} from './motion.js';
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {mesh,group,box} from './builders/materials.js';

function center(points){
  let area=0,x=0,z=0;
  points.forEach(([a,b],i)=>{
    const [c,d]=points[(i+1)%points.length],cross=a*d-b*c;
    x+=(a+c)*cross;z+=(b+d)*cross;area+=cross;
  });
  return [x/(3*area),z/(3*area)];
}

export function lighting(renderer,scene,models,meta,M,enhanced){
  const sky=skybox();
  // Keep the daylight shader's point-light count constant as storeys enter and leave view.
  const spare=meta.tropical?Array.from({length:3},()=>new T.PointLight(0,0,1)):[];
  if(spare.length)scene.add(...spare);
  if(renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')){
    const pmrem=new T.PMREMGenerator(renderer);
    const studio=enhanced?new T.Scene():new RoomEnvironment();
    if(enhanced)studio.add(sky);
    scene.environment=pmrem.fromScene(studio,.035).texture;
    studio.dispose?.();pmrem.dispose();
  }
  const bounce=new T.HemisphereLight(0xd4e7ff,0xbd9269,.45);
  const sun=new T.DirectionalLight(0xffe2bc);
  sun.position.set(-20,22,21);sun.target.position.set(8,0,4);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-30,right:30,top:26,bottom:-26,near:.2,far:85});
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.normalBias=.015;sun.shadow.bias=-.0005;
  if(enhanced||meta.solar){
    sun.shadow.radius=1.65;
    sun.shadow.normalBias=.023;
    if(!matchMedia('(pointer:coarse)').matches&&renderer.capabilities.maxTextureSize>=4096)
      sun.shadow.mapSize.set(4096,4096);
  }
  scene.add(sun,sun.target,bounce);
  const trim=new T.CylinderGeometry(.089,.089,.015,32);
  const disk=new T.CylinderGeometry(.064,.064,.006,32);
  const bulb=new T.MeshStandardMaterial({color:0xfff9e8,emissive:0xffe4c4});
  const lamps=[];
  const brass=new T.MeshStandardMaterial({color:0xbd8644,roughness:.3,metalness:.76});
  const globe=new T.SphereGeometry(.116,24,16);
  function pendant(parent,x,z,drop,radius){
    mesh(parent,new T.CylinderGeometry(.008,.008,drop,8),M.metal,x,-drop/2,z);
    mesh(parent,new T.CylinderGeometry(.04,.04,.094,16),brass,x,-drop,z);
    const lamp=mesh(parent,globe,bulb,x,-drop-radius,z);
    lamp.scale.setScalar(radius/.116);lamp.castShadow=false;
  }
  function glow(parent,x,y,z,power,range,zone="accent"){
    const point=new T.PointLight(0xffd4a0,0,range,2);
    point.position.set(x,y,z);parent.add(point);
    lamps.push({point,power,zone});
  }
  const [left,start,right,rear]=meta.stairs.opening;
  for(const model of Object.values(models)){
    const ceiling=model.root.getObjectByName('ceilings');
    for(const room of model.rooms.filter(r=>!r.outside)){
      if(room.id.endsWith('-stairs')&&room.level!=='upper')continue;
      const double=room.openToAbove;
      const [x,z]=double&&room.id!=='entry'?meta.void[0].map((v,i)=>(v+meta.void[2][i])/2):center(room.vertices);
      const height=meta.defaultCeilingHeight+(double?meta.defaultCeilingHeight+meta.slab:0);
      if(double&&room.id==='entry'){
        const fixture=group(ceiling,'entry-pendants');
        const [l,t,r,b]=meta.entryVoid??[x,z,x,z];
        fixture.position.set((l+r)/2,height,(t+b)/2);
        mesh(fixture,new T.CylinderGeometry(.39,.39,.05,40),brass,0,-.025,0);
        for(let i=0;i<5;i++){
          const angle=i*2.4;
          pendant(fixture,.29*Math.cos(angle),.29*Math.sin(angle),1.32+.36*i,.135);
        }
        glow(model.root,fixture.position.x,height-2.5,fixture.position.z,10,5.6);
        continue;
      }
      if(double&&room.id==='dining')continue;
      if(double){
        const fixture=group(ceiling,room.id+'-chandelier');
        fixture.position.set(x,height,z);
        mesh(fixture,new T.CylinderGeometry(.64,.64,.055,64),brass,0,-.028,0);
        for(let i=0;i<13;i++){
          const a=i*2.4,r=.55*Math.sqrt(i/12);
          pendant(fixture,r*Math.cos(a),r*Math.sin(a),2.61-i*.137,.125+i%3*.021);
        }
        glow(model.root,x,height-2.52,z,12,6);
        continue;
      }
      if(room.coffers){
        const {bounds:[l,t,r,b],columns,rows}=room.coffers;
        for(let i=0;i<columns;i++)for(let j=0;j<rows;j++)
          glow(ceiling,l+(i+.5)*(r-l)/columns,height-.36,t+(j+.5)*(b-t)/rows,.58,1.65);
      }
      const positions=room.lights??(room.id==='open-basement'?
        [2,6,10,14,18,22].flatMap(a=>(a>16?[1.6,5.1]:[1.6,4.5,7.7]).map(b=>[a,b])).filter(([u,v])=>!model.rooms.some(r=>(r.id==='mamad'&&u===2&&v===1.6)||(r.id==='laundry'&&u===14&&v===7.7))):
        room.id==='kitchen'?[[2.5,7.15]]:room.id==='bed3'?[[10,2.86]]:[[x,z]]);
      for(const [a,b] of positions){
        if(room.id==='open-basement'&&meta.stairs.reverse&&a>left&&a<right&&b>start&&b<rear)continue;
        const lamp=group(ceiling,room.id+'-downlight');
        lamp.position.set(a,height,b);
        mesh(lamp,trim,M.white,0,-.008,0).castShadow=false;
        mesh(lamp,disk,bulb,0,-.017,0).castShadow=false;
        const lower=room.id==='open-basement';
        if(lower&&!(b===4.5 || (a>16&&b===5.1) || ((a===6||a===22)&&b===1.6)))continue;
        const point=new T.SpotLight(0xffe4c4,0,lower?6.6:4.6,lower?1.37:1.24,.7,2);
        point.position.set(a,height-.21,b);
        point.target.position.set(a,0,b);
        model.root.add(point,point.target);
        lamps.push({point,power:lower?9.6:6.8,zone:'ceiling'});
      }
    }
  }

  for(const level of [models.basement,models.ground])
    glow(level.root,meta.stairs.alongX?right-.6:meta.stairs.reverse?(left+right)/2:left+1.29,
      2.27,meta.stairs.alongX?(start+rear)/2:meta.stairs.reverse?start+.36:rear-.36,1.84,2.74);
  const dining=group(models.ground.root.getObjectByName('ceilings'),'dining-pendants');
  const [dx,dz]=meta.diningCenter??(meta.court?[9.59,1.98]:[5.49,6.83]);
  const rise=models.ground.rooms.find(r=>r.id==='dining')?.openToAbove?meta.defaultCeilingHeight+meta.slab:0;
  dining.position.set(dx,meta.defaultCeilingHeight+rise,dz);
  if(rise)mesh(dining,new T.BoxGeometry(.08,.05,1.65),M.metal,0,0,0);
  if(meta.court)glow(models.ground.root,meta.stairs.courtSide?meta.court[2]-2.43:12.4,.64,meta.court[1]+1.22,6.5,4.8);
  if(meta.tropical)glow(models.ground.root,meta.stepped?meta.entryBedX:13.65,.58,meta.entryBedZ+.36,4.1,3.4);
  for(const z of [-.49,0,.49]){
    mesh(dining,trim,brass,0,-.01,z);
    pendant(dining,0,z,rise+.91,.129);
  }
  glow(models.ground.root,dx,1.68,dz,3.4,3.1);
  const exterior=group(models.ground.root.getObjectByName('landscape'),'garden-lights');
  const pathLights=models.ground.rooms.find(r=>r.id==='drive')?.path?.lights??[[20.7,9.72],[29.95,6.74]];
  for(const [x,z] of [[-4.72,4.6],[-4.72,9.38],meta.stepped?[10,8.74]:[14.6,7.51],...pathLights]){
    mesh(exterior,new T.CylinderGeometry(.072,.096,.72,16),M.metal,x,.32,z);
    mesh(exterior,new T.CylinderGeometry(.07,.07,.16,16),bulb,x,.76,z).castShadow=false;
    mesh(exterior,trim,M.metal,x,.845,z);
    glow(exterior,x,.75,z,3.8,4);
    models.ground.blocks.push([x-.085,z-.085,x+.085,z+.085]);
  }
  if(meta.services){
    for(const [x,z] of meta.services.gardenLights){
      mesh(exterior,trim,M.metal,x,.004,z);
      mesh(exterior,disk,bulb,x,.016,z).castShadow=false;
      glow(exterior,x,.33,z,2.6,3.3);
    }
    const ground=models.ground.root;
    for(const [x,y,z] of meta.services.taskLights)glow(ground,x,y,z,2.5,2.45,'task');
    for(const [x,y,z] of meta.services.pictureLights){
      const rail=group(ground,'picture-light');
      rail.position.set(x,y,z);
      box(rail,brass,0,0,0,1.74,.028,.045);
      for(const side of [-1,1])box(rail,brass,side*.62,0,.071,.021,.021,.142);
      box(rail,M.strip,0,-.018,0,1.7,.009,.02);
      glow(rail,0,-.16,-.15,1.12,1.65);
    }
  }
  if(!meta.openTerraces){
    // Keep the brightest pool of light on the terrace, clear of the slider.
    const porch=group(models.upper.root.getObjectByName('ceilings'),'terrace-light');
    mesh(porch,trim,brass,14.145,2.66,7.78);
    mesh(porch,globe,bulb,14.145,2.55,7.78).castShadow=false;
    glow(models.upper.root,14.145,2.35,7.78,6.1,4.4);
  }
  for(const model of Object.values(models)){
    for(const item of model.furniture.children){
      if(item.userData.bedsideLight)glow(item,0,item.userData.dimensions[1]+.24,0,.55,1.8);
      if(item.userData.builder==='lamp')glow(item,0,1.36,0,3.1,3.6);
    }
  }
  const well=models.basement.rooms.find(room=>room.rooflight)?.rooflight;
  const daylight=new T.PointLight(0xd9efff,7,5,2);
  if(well){
  const [l,t,r,b]=well;
  daylight.position.set((l+r)/2,2.66,(t+b)/2);
  models.basement.root.add(daylight);
  }
  if(!meta.openTerraces){
    const portico=models.ground.root.getObjectByName('portico');
    for(const x of [12.6,15.5]){
      mesh(portico,trim,brass,x,2.67,8.2);
      mesh(portico,disk,bulb,x,2.66,8.2);
      glow(portico,x,2.43,8.2,7,4.6);
    }
  }
  // Cool light at glass and skylights, warmer bounce from interior finishes.
  // Keep only three nearby fills active regardless of the number of windows.
  const fills=[];
  if(meta.tropical){
    function portal(level,x,y,z,power,range,color=0xe4f0ff){
      const point=new T.PointLight(color,power,range,2);
      point.position.set(x,y,z);
      level.root.add(point);
      fills.push({point,power});
    }
    for(const [l,t,r,b] of Object.values(meta.daylightPanels??{}))
      portal(models.basement,(l+r)/2,2.65,(t+b)/2,7,5);
    const {ground,upper}=models;
    const [a,,b]=meta.void;
    portal(ground,(a[0]+b[0])/2,3.4,(a[1]+b[1])/2,11,6.5,0xffecd4);
    portal(ground,12.4,1.85,3.24,5,5.4);
    portal(ground,.76,1.94,6.36,5,5.3);
    portal(ground,5.88,1.86,8.88,2.6,3.4);
    portal(ground,15.26,2.21,1.13,1.9,2.5);
    portal(ground,23.74,2.24,2.22,3.1,3.4);
    for(const room of upper.rooms.filter(r=>r.rooflight)){
      const [l,t,r,b]=room.rooflight;
      portal(upper,(l+r)/2,2.62,(t+b)/2,4.6,4);
    }
    glow(ground.root,6.29,1.42,7.68,.57,1.15);
    glow(ground.root,1.45,1.43,8.76,.52,1.12);
  }
  // Bound the evening shader cost even when all three storeys are visible.
  // Prefer nearby rooms, retaining a small bias for already lit fixtures.
  const spot=lamps.filter(l=>l.point.isSpotLight);
  const local=lamps.filter(l=>l.point.isPointLight);
  const focus=new T.Vector3(),position=new T.Vector3();
  function prioritize(list,count){
    for(const lamp of list){
      const light=lamp.point;
      let parent=light.parent;
      while(parent&&parent.visible)parent=parent.parent;
      lamp.score=parent?Infinity:light.getWorldPosition(position).distanceToSquared(focus)*(light.visible?.88:1);
    }
    list.sort((a,b)=>a.score-b.score);
    let active=0;
    for(let i=0;i<list.length;i++){
      const point=list[i].point;
      point.visible=i<count&&Number.isFinite(list[i].score);
      if(point.visible)active++;
    }
    return active;
  }
  sky.selectLights=(camera,mode)=>{

    if(enhanced){
      const indoors=mode==='walk'||mode==='person';
      renderer.toneMappingExposure=(indoors?1.52:1.21)+.24*sky.material.uniforms.dusk.value;
    }
    sky.indirect?.(solarPosition?.hour,sky.material.uniforms.dusk.value,mode!=='plan');
    const distance=mode==='walk'?2:mode==='person'?5:Math.max(0,camera.position.y-1)/Math.max(.2,-camera.getWorldDirection(focus).y);
    camera.getWorldDirection(focus).multiplyScalar(distance).add(camera.position);
    const active=prioritize(fills,3)+Number(models.basement.root.visible);
    spare.forEach((light,i)=>light.visible=i<4-active);
    if(!sky.material.uniforms.dusk.value)return;
    prioritize(spot,10);
    prioritize(local,8);
  };
  scene.add(sky);
  const button=document.querySelector('#lighting');
  const warm=new T.Color(0xffe3c1),moon=new T.Color(0x9bbcff);
  const day=new T.Color(0xeeeee8),dusk=new T.Color(0x303e51);
  scene.background=day.clone();
  const direction=sky.material.uniforms.sunDirection.value;
  const sunset=new T.Vector3(-.93,.065,-.36).normalize();
  const lowSun=new T.Color(0xffab65);
  let solarPosition;
  let sceneName='Warm Evening';
  if(meta.services){
    const label=document.createElement('label'),select=document.createElement('select');
    select.id='evening-scene';
    for(const name of [sceneName,'Dinner','Reading'])select.add(new Option(name,name));
    select.onchange=()=>{
      sceneName=select.value;
      change(true,true);
    };
    label.append('Evening lights',select);
    document.querySelector('#floors').parentElement.after(label);
  }
  if(meta.tropical){
    const controls=solarControls(next=>{
      solarPosition=next;
      change(false,true);
    },meta.solar,meta.neighbors,visible=>{
      scene.getObjectByName('neighbor-houses').visible=visible;
      renderer.shadowMap.needsUpdate=true;
    });
    solarPosition=controls.initial;
    sky.updateCompass=cam=>controls.update(cam,button.getAttribute('aria-pressed')==='true');
  }
  function illuminate(t){
    const skylight=(1-t)*(!solarPosition?1:.36+.64*Math.sqrt(Math.max(0,solarPosition.y)));
    daylight.intensity=7*skylight;
    for(const {point,power} of fills)point.intensity=power*skylight;
    sky.material.uniforms.dusk.value=t;
    scene.background.lerpColors(day,dusk,t);
    scene.environmentIntensity=.15+.14*skylight;
    sun.intensity=3.05-2.81*t;
    sun.color.lerpColors(warm,moon,t);
    if(solarPosition){
      const {x,y,z}=solarPosition;
      direction.set(x,y,z).lerp(sunset,t).normalize();
      const shadowBounds=meta.solar?.shadowBounds;
      const distance=shadowBounds?Math.hypot(...shadowBounds.max.map((v,i)=>v-shadowBounds.min[i]))+10:42;
      sun.position.copy(sun.target.position).addScaledVector(direction,distance);
      sun.visible=y>0||t>0;
      if(meta.solar?.shadowBounds){
        // Fit all neighboring casters, including houses outside the property.
        sun.updateMatrixWorld();sun.target.updateMatrixWorld();sun.shadow.updateMatrices(sun);
        const {min,max}=meta.solar.shadowBounds;
        const bounds=new T.Box3(new T.Vector3(...min),new T.Vector3(...max)).applyMatrix4(sun.shadow.camera.matrixWorldInverse);
        Object.assign(sun.shadow.camera,{left:bounds.min.x-2,right:bounds.max.x+2,bottom:bounds.min.y-2,top:bounds.max.y+2,
          near:Math.max(.1,-bounds.max.z-2),far:-bounds.min.z+2});
        sun.shadow.camera.updateProjectionMatrix();
      }
      const strength=T.MathUtils.smoothstep(y,0,.45);
      sun.intensity*=strength+(1-strength)*t;
      sun.color.lerp(lowSun,(1-strength)*(1-t));
      renderer.shadowMap.needsUpdate=true;
    }
    bounce.intensity=.18+.34*skylight;
    if(enhanced){
      // Align the filtered daylight panorama with the live sun without rebaking it.
      scene.environmentRotation.y=Math.atan2(direction.x,direction.z)-Math.atan2(-.82,.5);
      scene.environmentIntensity=.11+.29*skylight;
      bounce.intensity=.14+.25*skylight;
    }
    M.strip.emissiveIntensity=.52+3*t;
    bulb.emissiveIntensity=3.2*t;
    const dinner=sceneName==='Dinner',reading=sceneName==='Reading';
    for(const {point,power,zone} of lamps){
      if(!t)point.visible=false;
      const scale=zone==='ceiling'?(dinner?.24:reading?.55:1):
        zone==='task'?(dinner?1.35:reading?.25:1):
        point.parent.userData.bedsideLight?(reading?4:1):1;
      point.intensity=power*t*scale;
    }
  }
  function change(evening,instant=false){
    animate(sky,sky.material.uniforms.dusk.value,Number(evening),instant?0:1.4,illuminate,false);
    button.setAttribute('aria-pressed',evening);
    button.textContent=evening?'☾  '+sceneName:'☀  Daylight';
  }
  button.onclick=()=>change(button.getAttribute('aria-pressed')!=='true');
  change(false);
  return sky;
}
