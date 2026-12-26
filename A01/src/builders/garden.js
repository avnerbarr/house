import * as T from 'three';
import {group,mesh,box} from './materials.js';

// Reuse geometry and instance colours for the foliage and flower heads.
function instances(parent,name,geometry,rows,cast=false){
  const m=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.88}),rows.length);
  m.name=m.userData.id=name;
  rows.forEach(([matrix,color],i)=>{
    m.setMatrixAt(i,matrix);
    m.setColorAt(i,new T.Color(color));
  });
  m.receiveShadow=true;m.castShadow=cast;
  parent.add(m);
  return m;
}

export function summerGarden(ground,landscape,portico,canopy,meta,M){
  let seed=917;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const temp=new T.Object3D(),turn=2*Math.PI;
  function add(rows,color,x,y,z,w,h,d,yaw=0,lean=0){
    temp.position.set(x,y,z);
    temp.scale.set(w,h,d);
    temp.rotation.set(0,yaw,lean,'YXZ');
    temp.updateMatrix();
    rows.push([temp.matrix.clone(),color]);
  }

  const grove=group(landscape,'cypress-grove');
  const crowns=[],trunks=[];
  const greens=[0x183e30,0x275338,0x376341,0x426d43,0x5b8147];
  for(const [x,z,h] of meta.cypresses){
    ground.blocks.push([x-.18,z-.18,x+.18,z+.18]);
    add(trunks,0x775040,x,h*.36-.06,z,.155,h*.72,.155);
    // Spiral layers taper to a narrow crown above the perimeter hedge.
    for(let i=0;i<38;i++){
      const t=i/37,angle=i*2.4,r=.34*(1-t**2);
      const width=(.4+.13*rand())*(1-.78*t**3);
      add(crowns,greens[Math.floor(rand()*3+t*2)],x+r*Math.cos(angle),
        h*(.24+.715*t),z+r*Math.sin(angle),width,h*(.14-.085*t),
        width*.94,angle,-.14+rand()*.28);
    }
  }
  instances(grove,'cypress-trunks',new T.CylinderGeometry(.42,1,1,10),trunks,true);
  instances(grove,'cypress-crowns',new T.IcosahedronGeometry(1,1),crowns,true);

  const palettes={
    Spring:[0xff83ae,0x9356de,0xfff3db],
    Summer:[0xf33176,0xff7144,0xfff4cd],
    Autumn:[0xe55727,0xffbd25,0xae334b],
    Winter:[0xd63564,0xfff7f6,0x7158db]
  };
  const label=document.createElement('label');
  label.textContent='Flowers';
  const choice=document.createElement('select');
  choice.id='flower-season';
  for(const season of Object.keys(palettes))choice.add(new Option(season,season));
  choice.value='Summer';
  label.append(choice);
  document.querySelector('aside h3').after(label);
  const patches=[];
  function flowers(parent,id,plant){
    const garden=group(parent,id),leaves=[],petals=[],centres=[],tones=[];
    function sprig(x,y,z,size,tone){
      const angle=rand()*turn;
      for(let i=0;i<3;i++){
        const a=angle+i*turn/3;
        add(leaves,greens[2+i%3],x+size*.52*Math.cos(a),y-size*.76,z-size*.52*Math.sin(a),
          size*1.08,size*.38,size*.5,a,.48);
      }
      for(let i=0;i<5;i++){
        const a=angle+i*turn/5;
        add(petals,0xffffff,x+size*.55*Math.cos(a),y,z-size*.55*Math.sin(a),
          size*.62,size*.33,size*.46,a,.28);
        tones.push(tone);
      }
      add(centres,0xffbe37,x,y+size*.22,z,size*.34,size*.28,size*.34);
    }
    plant(garden,sprig);
    const bud=new T.IcosahedronGeometry(1,0);
    instances(garden,id+'-leaves',bud,leaves);
    instances(garden,id+'-pollen',bud,centres);
    const blooms=instances(garden,id+'-petals',bud,petals);
    patches.push(colors=>{
      tones.forEach((tone,i)=>blooms.setColorAt(i,colors[tone]));
      blooms.instanceColor.needsUpdate=true;
    });
  }
  flowers(landscape,'flower-borders',(g,sprig)=>{
    for(const [a,b] of meta.flowerBeds){
      for(let i=0;i<Math.floor((b-a)*28);i++){
        const x=a+.08+rand()*(b-a-.16);
        sprig(x,.53+.25*rand(),10.16+.18*rand(),.058+.035*rand(),Math.floor(x*1.8+rand()*.6)%3);
      }
    }
    for(const x of [13.38,meta.entryBedX??14.45]){
      const z=x===13.38?1.42:meta.entryBedZ;
      for(let i=0;i<54;i++){
        const a=i*turn/54;
        sprig(x+.68*Math.cos(a),.48+.14*rand(),z+.52*Math.sin(a),.077,i%3);
      }
    }
  });
  function hang(parent,id,positions,beam){
    flowers(parent,id,(g,sprig)=>{
      for(const [x,z] of positions){
        const y=beam-.34;
        mesh(g,new T.CylinderGeometry(.226,.143,.18,24),M.clay,x,y-.09,z);
        mesh(g,new T.TorusGeometry(.223,.018,8,24),M.clay,x,y,z).rotation.x=Math.PI/2;
        for(let i=0;i<3;i++){
          const a=i*turn/3;
          const cord=mesh(g,new T.CylinderGeometry(.006,.006,.41,5),M.metal,
            x+.1*Math.cos(a),y+.17,z+.1*Math.sin(a));
          cord.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-.2*Math.cos(a),.34,-.2*Math.sin(a)).normalize());
        }
        for(let i=0;i<55;i++){
          const a=i*2.4,r=.26*Math.sqrt(i/55);
          sprig(x+r*Math.cos(a),y+.16-r*.48+rand()*.046,z+r*Math.sin(a),.071,i%5===0?2:i%2);
        }
        for(let i=0;i<9;i++){
          const a=i*turn/9;
          for(let j=0;j<4+i%3;j++){
            const r=.26+.027*Math.sin(j);
            sprig(x+r*Math.cos(a),y-.048*j,z+r*Math.sin(a),.059-j*.004,i%3);
          }
        }
      }
    });
  }
  if(!meta.openTerraces){
    hang(portico,'porch-baskets',[[12.94,9.47],[15.45,9.47],[12.6,6.44]],2.6);
    hang(canopy,'terrace-baskets',[[12.53,9.46],[15.54,9.46]],2.62);
  }
  choice.onchange=()=>{
    const colors=palettes[choice.value].map(c=>new T.Color(c));
    patches.forEach(update=>update(colors));
  };
  choice.onchange();
  return grove;
}

export function photovoltaics(roof,meta,M,height){
  const rack=group(roof,'solar-array');
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=640;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#637689';ctx.fillRect(0,0,384,640);
  for(let j=0;j<10;j++)for(let i=0;i<6;i++){
    ctx.fillStyle=['#11253e','#172e48','#132941'][(i+j*2)%3];
    ctx.beginPath();ctx.roundRect(64*i+1,64*j+1,62,62,5);ctx.fill();
    ctx.fillStyle='#8ba5bc66';
    for(let k=1;k<=3;k++)ctx.fillRect(64*i+16*k,64*j+1,1,62);
  }
  const cells=new T.CanvasTexture(canvas);
  cells.colorSpace=T.SRGBColorSpace;cells.anisotropy=8;
  const panel=new T.MeshStandardMaterial({map:cells,roughness:.24,metalness:.32});
  const tilt=12*Math.PI/180;
  for(const [x,z,count] of meta.solarRows){
    for(let i=0;i<count;i++){
      const u=x+1.24*i;
      const frame=box(rack,M.metal,u,height+.31,z,1.16,.055,1.82);
      frame.rotation.x=tilt;
      const glass=mesh(rack,new T.PlaneGeometry(1.12,1.78),panel,u,height+.34,z+.006);
      glass.rotation.x=tilt-Math.PI/2;
      for(const side of [-1,1]){
        const h=.29-side*.71*Math.tan(tilt);
        box(rack,M.metal,u,height+h/2,z+side*.71,.79,h,.047);
      }
    }
  }
}
