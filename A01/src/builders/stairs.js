import * as T from 'three';
import {group,box} from './materials.js';

export function buildStairs(root,level,meta,M,blocks){
  const {opening:[left,start,right,end],run,count}=meta.stairs;
  const rise=(meta.defaultCeilingHeight+meta.slab)/2;
  const middle=(left+right)/2,turn=start+run,width=(right-left)/2;
  const tread=run/count,step=rise/(count+1);
  const stairs=group(root,'steps');
  M.strip??=new T.MeshStandardMaterial({color:0xffe2b3,emissive:0xffab45,emissiveIntensity:.52});
  function slope(parent,mat,x,y,w,h,sign){
    const m=box(parent,mat,x,y,start+run/2,w,h,run);
    m.geometry.applyMatrix4(new T.Matrix4().makeShear(0,0,0,0,0,sign*rise/run));
    return m;
  }
  // Each storey owns the flight from its threshold to the shared half landing.
  function flight(sign){
    const g=group(stairs,level+(sign>0?'-up-flight':'-down-flight'));
    const x=middle+sign*width/2;
    slope(g,M.metal,x,sign*rise/2-.272,.166,.172,sign);
    for(let i=0;i<count;i++){
      const y=sign*step*(i+1),z=start+tread*(i+.5);
      box(g,M.oak,x,y-.042,z,width-.046,.084,tread-.004);
      const support=sign*rise*(i+.5)/count-.22;
      box(g,M.metal,x,(support+y-.09)/2,z,.126,y-.09-support,.115);
      box(g,M.metal,x,y-.09,z,width*.71,.018,tread*.66);
      box(g,M.walnut,x,y-.002,z-sign*(tread/2-.021),width-.055,.006,.026);
      box(g,M.strip,x,y-.069,z-sign*(tread/2-.003),width-.096,.014,.006).castShadow=false;
    }
    const z=(turn+end)/2;
    box(g,M.oak,x,sign*rise-.045,z,width-.001,.09,end-turn);
    box(g,M.metal,x,sign*rise-.135,z,width-.018,.09,end-turn-.02);
    for(const edge of [start,turn]){
      const y=edge===start?0:sign*rise;
      box(g,M.metal,x,y-.226,edge,.19,.27,.058);
    }
    for(const edge of [-1,1]){
      const rail=x+edge*(width/2-.046);
      slope(g,M.metal,rail,sign*rise/2+.937,.05,.064,sign);
      slope(g,M.walnut,rail,sign*rise/2+.983,.058,.03,sign);
      slope(g,M.glass,rail,sign*rise/2+.423,.016,1.01,sign);
      if(edge===sign){
        box(g,M.glass,rail,sign*rise+.46,z,.016,.92,end-turn);
        box(g,M.walnut,rail,sign*rise+.966,z,.058,.06,end-turn);
      }
    }
    box(g,M.glass,x,sign*rise+.46,end-.043,width-.092,.92,.016);
    box(g,M.walnut,x,sign*rise+.966,end-.043,width,.06,.058);
  }
  // Full-height battens and concealed light channels at the rear of the well.
  if(level!=='upper'){
    box(stairs,M.metal,middle,rise,end+.042,right-left,rise*2,.035);
    for(let i=0;i<31;i++){
      const x=left+(i+.5)*(right-left)/31;
      box(stairs,M.walnut,x,rise,end+.012,.047,rise*2,.028);
      if(i%6===3)box(stairs,M.strip,x+.035,rise,end+.018,.012,rise*2-.14,.014);
    }
    flight(1);
  }
  if(level!=='basement')flight(-1);
  if(level==='upper'){
    box(stairs,M.metal,middle,-.101,start-.017,right-left,.202,.033);
    box(stairs,M.glass,middle+width/2,.48,start,width,.96,.018);
    box(stairs,M.walnut,middle+width/2,.99,start,width,.06,.059);
    blocks.push([middle,start,right,start]);
  }
  if(level==='ground'){
    box(stairs,M.metal,middle,-.101,start-.017,right-left,.202,.033);
    // Continue the kitchen partition alongside the descending flight to its landing.
    box(stairs,M.wall,left-.05,-rise/2,(start+end)/2,.1,rise,end-start);
    slope(stairs,M.strip,left+.006,.85-rise/2,.012,.022,-1);
  }
  if(level==='basement')blocks.push([left,start,middle,start]);
  blocks.push([middle-.042,start,middle+.042,turn],[left,start,left,end],[right,start,right,end],[left,end,right,end]);
  return {left,right,middle,start,turn,end,rise,count};
}
