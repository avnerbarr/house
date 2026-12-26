import {animate} from '../motion.js';
import {box,group} from './materials.js';

export function boundary(ground,meta,M){
  const [left,back,right,front]=meta.site;
  const {height:h,thickness:t,vehicle:[car,cw],pedestrian:[walk,pw],apron}=meta.boundary;
  const [,street,rear,endPoint]=meta.lot??[];
  const sideAt=x=>meta.lot?rear[1]+(x-left)*(front-rear[1])/(street[0]-left):front;
  const streetAt=z=>meta.lot?right+(street[0]-right)*z/front:right;
  const root=group(ground.root,'boundary');
  const floors=ground.root.getObjectByName('floors');
  const parts=ground.boundaryParts=[];
  function wall(id,x,z,length,vertical=false,drift=0){
    const run=group(root,id);
    parts.push(run);
    run.position.set(x,0,z);
    if(vertical)run.rotation.y=-Math.PI/2;
    if(drift){
      run.rotation.y-=Math.atan2(vertical?-drift:drift,length);
      const n=Math.ceil(length);
      for(let i=0;i<n;i++){
        const a=length*i/n,b=length*(i+1)/n,d=drift*(i+.5)/n;
        ground.blocks.push(vertical?[x+d-t/2,z+a,x+d+t/2,z+b]:[x+a,z+d-t/2,x+b,z+d+t/2]);
      }
      length=Math.hypot(length,drift);
    }
    box(run,M.sand,length/2,h/2-.05,0,length,h,t);
    box(run,M.stone,length/2,h-.025,0,length,.05,t+.045);
    box(run,M.stone,length/2,.075,0,length,.22,t+.012);
    const count=Math.ceil(length/3.6);
    for(let i=1;i<count;i++)box(run,M.wall,length*i/count,h/2,0,.11,h-.1,t+.04);
    if(!drift)ground.blocks.push(vertical?[x-t/2,z,x+t/2,z+length]:[x,z-t/2,x+length,z+t/2]);
  }
  const shared=ground.root.getObjectByName(meta.boundary.sharedWall[0]);
  const start=shared.position.x,end=ground.rooms.find(r=>r.id==='drive').vertices[0][0];
  const west=endPoint?.[0]??left,east=street?.[0]??right;
  wall('rear-west',west,back+t/2,start-west);
  wall('rear-east',end,back+t/2,right-end);
  wall('west',west+t/2,back+t,sideAt(left)-back-2*t,true,left-west);
  wall('front',left,sideAt(left)-t/2,east-left,false,front-sideAt(left));
  function frontage(id,a,b){
    wall(id,streetAt(a)-t/2,a,b-a,true,streetAt(b)-streetAt(a));
  }
  frontage('drive-north',back+t,walk);
  frontage('gate-divider',walk+pw,car);
  frontage('drive-south',car+cw,front-t);
  ground.gates=[];
  // Four overlapping sections park in the short wall between the two entrances.
  function gate(id,z,width,count){
    const panels=[];
    const size=width/count;
    const bounds=[];
    ground.blocks.push(bounds);
    for(let i=0;i<count;i++){
      const leaf=group(root,id+'-'+i);
      parts.push(leaf);
      panels.push(leaf);
      leaf.rotation.y=-Math.PI/2;
      box(leaf,M.metal,size/2,h/2,0,size,h-.12,.054);
      const n=Math.round(size/.119);
      for(let j=0;j<n;j++)for(const side of [-1,1])
        box(leaf,M.walnut,(j+.5)*size/n,h/2,side*.037,size/n-.012,h-.22,.02);
      for(const side of [-1,1]){
        box(leaf,M.metal,size/2,h/2,side*.049,size,.065,.01);
        if(count===1)box(leaf,M.metal,size-.14,1.07,side*.077,.034,.61,.052);
      }
      leaf.children.forEach(m=>m.userData.toggleDoor=()=>set(!control.open));
    }
    for(const end of [-.07,width+.07]){
      const post=group(root,id+'-pier-'+end);
      parts.push(post);
      post.position.set(streetAt(z+end)-.1,0,z+end);
      box(post,M.metal,0,h/2,0,.215,h+.06,.14);
      for(const side of [-1,1])box(post,M.white,side*.11,1.56,0,.009,.48,.052);
    }
    const control={name:count>1?'Vehicle gate':'Pedestrian gate',set,open:false};
    ground.gates.push(control);
    let progress=0;
    function set(value){
      control.open=value;
      animate(control,progress,Number(value),count>1?1.65:.85,move);
    }
    function move(t){
      progress=t;
      panels.forEach((leaf,i)=>{
        const v=z+i*size-t*((i+1)*size+.03);
        leaf.position.set(streetAt(v)+.11+i*.116,0,v);
      });
      bounds.splice(0,4,streetAt(z+width)+.045,panels[0].position.z,streetAt(panels[0].position.z)+.175+(count-1)*.116,panels[count-1].position.z+size);
    }
    set(false);
  }
  gate('vehicle-gate',car,cw,4);
  gate('pedestrian-gate',walk,pw,1);
  ground.sitePaving=[];
  const driveEnd=Math.max(...ground.rooms.find(r=>r.id==='drive').vertices.map(v=>v[0]));
  for(const [id,start,width] of [['entry-apron',walk,pw],['drive-apron',car,cw]]){
    const slab=box(floors,M.paver,(driveEnd+right+apron)/2,-.044,start+width/2,right+apron-driveEnd,.076,width);
    slab.name=slab.userData.id=id;
    ground.sitePaving.push(slab);
  }
  ground.blocks.push([right,back,right+apron,walk],[right,walk+pw,right+apron,car],
    [right,car+cw,right+apron,front],[right+apron,walk,right+apron,car+cw]);
  return root;
}
