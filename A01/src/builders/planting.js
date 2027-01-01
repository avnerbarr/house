import * as T from 'three';
import {group} from './materials.js';

export function planting(ground,meta){
  const [left,,right,front]=meta.site;
  const garden=group(ground.root,'privacy-planting');
  const dummy=new T.Object3D();
  let seed=413;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const shrubs=[],leaves=[],stems=[];
  const palette=[0x305439,0x416d3b,0x61853d,0x78974b,0x497039];
  function add(list,x,y,z,w,h,d,angle=0){
    dummy.position.set(x,y,z);
    dummy.scale.set(w,h,d);
    dummy.rotation.set(rand()*.29,rand()*.52,angle);
    dummy.updateMatrix();
    list.push([dummy.matrix.clone(),new T.Color(palette[Math.floor(rand()*5)])]);
  }
  function hedge(x,z,n,vertical=false,minHeight=1.37){
    for(let i=0;i<n;i++){
      const a=x+(vertical?0:i*.67),b=z+(vertical?i*.67:0),h=minHeight+rand()*(2.95-minHeight);
      for(let j=0;j<6;j++)
        add(shrubs,a+rand()*.23-.11,h*(.19+j*.115),b+rand()*.16-.08,.36+rand()*.12,h*.26,.39);
    }
    ground.blocks.push([x-.38,z-.38,x+.38+(vertical?0:(n-1)*.67),z+.38+(vertical?(n-1)*.67:0)]);
  }
  const sideAt=x=>meta.lot?meta.lot[2][1]+(x-left)*(front-meta.lot[2][1])/(meta.lot[1][0]-left):front;
  const rearHedges=meta.services?.hedges??[[left+(meta.lot?1.45:.73),.8,meta.lot?13:17]];
  for(const [x,z,n,h] of rearHedges)hedge(x,z,n,true,h);
  hedge(-12.9,.69,18);
  if(!meta.lot)hedge(-12.67,front-.72,21);
  hedge(16.55,sideAt(16.55)-.73,10);
  hedge(right-.77,.64,6,true);
  const facade=ground.rooms.find(r=>r.id==='drive').vertices[0][0];
  const count=Math.round((28.32-facade)/.67);
  hedge(28.32-(count-1)*.67,.76,count);
  // Winding stems on both faces, with paired individual leaves and cascading tips.
  for(let base=left+.86;base<right-.62;base+=1.2+rand()*2.3){
    for(const side of [-1,1]){
      const z=sideAt(base)-.1+side*.146;
      const top=1.55+rand()*.92;
      for(let k=0;k<7;k++){
        let prev=base+.18*rand(),last=0;
        const reach=(rand()-.5)*2.67;
        for(let j=1;j<=26;j++){
          const t=j/26;
          const x=base+reach*t+.073*Math.sin(j*.55+k)+.065*rand();
          const y=top*Math.min(1,t*1.31)-.18*t*Math.cos(k)-Math.max(0,t-.78)*rand();
          stems.push(prev,last,z,x,y,z);
          for(const sign of [-1,1])
            add(leaves,x+sign*rand()*.11,y,z+side*rand()*.075,.052+rand()*.042,.098,.036,sign*rand()*1.35);
          prev=x;last=y;
        }
      }
    }
  }
  function batch(name,rows,geo){
    const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.94}),rows.length);
    rows.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)});
    m.userData.id=m.name=name;m.receiveShadow=true;m.castShadow=true;
    garden.add(m);
  }
  batch('hedge',shrubs,new T.IcosahedronGeometry(1,1));
  batch('vine-leaves',leaves,new T.IcosahedronGeometry(1,0));
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(stems,3));
  garden.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x495431})));
  return garden;
}
