import * as T from 'three';
import {contact} from './details.js';
import {box,group,mesh,timber} from './materials.js';

// Coordinates relative to the centre of the raised bed. Keep the sliding
// doors and the standing space on the dining side clear.
export function tropical(ground,M){
  const garden=group(ground.root,'tropical-court');
  garden.position.set(13.38,0,1.42);
  ground.blocks.push([12.49,.64,14.27,2.2]);
  box(garden,M.stone,0,.19,0,1.78,.38,1.56);
  box(garden,M.walnut,0,.385,0,1.66,.02,1.44);

  // Timber battens on the solid back wall behind the foliage.
  for(let i=0;i<25;i++)box(garden,M.walnut,-1.13+i*.09,1.32,-1.08,.052,2.48,.075);

  plantBed(garden,M,false);
  return garden;
}

export function entranceCourt(ground,M,{entryBedZ:bedZ,entryBedX:bedX=14.45,entryBenchShift:benchShift=0,stepped}){
  const court=group(ground.root,'entrance-court');
  court.position.z=benchShift;
  // The palm bed sits below the canopy. Keep 1.23 m along the hall slider.
  const bed=group(court,'entry-palms');
  bed.position.set(bedX,0,bedZ-benchShift);
  bed.scale.set(.83,1,.76);
  box(bed,M.stone,0,.19,0,1.78,.38,1.56);
  box(bed,M.walnut,0,.385,0,1.66,.02,1.44);
  plantBed(bed,M,true);
  ground.blocks.push([bedX-.74,bedZ-.6,bedX+.74,bedZ+.6]);

  // A slatted seat and backrest face the palms from the solid foyer wall.
  const seat=group(court,'entry-bench');
  const underSeat=contact(seat,.64,2.05,.001);
  underSeat.position.x=12.13;
  underSeat.position.z=5.71;
  underSeat.material=underSeat.material.clone();
  underSeat.material.opacity=.4;
  for(const z of [4.94,6.48]){
    const height=M.hardware?.38:.4;
    const foot=box(seat,M.stone,12.15,height/2,z,.42,height,.18);
    if(M.hardware)box(seat,M.hardware,12.15,.389,z,.39,.018,.145);
    const uv=foot.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,.05+uv.getX(i)*.42,.05+uv.getY(i)*.4);
    contact(seat,.48,.24,.002).position.set(12.15,.002,z);
  }
  for(let i=0;i<6;i++)timber(seat,M.joinery,11.93+i*.088,.43,5.71,.077,.065,1.97,i);
  box(seat,M.walnut,11.863,.84,5.71,.018,1.49,1.856);
  for(let i=0;i<19;i++)timber(seat,M.battens,11.9,.84,4.81+i*.1,.055,1.5,.065,i);
  box(seat,M.strip,11.92,1.54,5.71,.026,.022,1.88);
  if(stepped){
    // Face the drive from the old doorway, clear of the approach beside the palms.
    seat.rotation.y=-Math.PI/2;
    seat.scale.z=.75;
    seat.position.set(12.47+5.71*.75,0,8.32-11.83-benchShift);
    ground.blocks.push([11.72,8.32,13.22,8.93]);
  }else ground.blocks.push([11.83,4.72+benchShift,12.44,6.7+benchShift]);
  return court;
}

function plantBed(garden,M,entry){
  const V=T.Vector3,up=new V(0,1,0);
  const radial=a=>new V(Math.cos(a),0,Math.sin(a));
  const offset=(p,d,t,h)=>p.clone().addScaledVector(d,t).addScaledVector(up,h);
  const points=[],colors=[],indices=[],uv=[];
  // Batch all the curved leaves into one mesh. Each cross-section folds
  // along a light central vein, shading from a dark base to a fresh tip.
  function blade(path,side,width,color,n=9){
    const base=points.length/3,tint=new T.Color(color);
    for(let i=0;i<=n;i++){
      const t=i/n,p=path(t);
      const w=width*Math.pow(Math.sin(Math.PI*t),.68)*(.85+.3*t);
      for(const [j,u] of [-1,-.05,0,.05,1].entries()){
        const q=offset(p,side,u*w,w*Math.abs(u)*.34);
        points.push(q.x,q.y,q.z);
        uv.push((u+1)/2,t);
        const k=(.48+.72*t)*(j===2?1.19:j===0?.8:1);
        colors.push(tint.r*k,tint.g*k,tint.b*k);
        if(i&&j){
          const b=base+i*5+j;
          indices.push(b-6,b-5,b,b-6,b,b-1);
        }
      }
    }
  }
  function stem(a,b,r,s,mat){
    const v=b.clone().sub(a),mid=a.clone().lerp(b,.5);
    const m=mesh(garden,new T.CylinderGeometry(s,r,v.length(),9),mat,...mid.toArray());
    m.quaternion.setFromUnitVectors(up,v.normalize());
  }
  const jade=new T.MeshStandardMaterial({color:0x71943f});
  const palmColors=[0x297354,0x478e41,0x6aa646,0x236347];
  const palms=entry?[[.15,-.08,1.86,.16],[-.3,.02,1.55,-.14]]:[[.1,-.16,4.04,.12],[-.17,-.05,2.74,-.26],[.28,.1,2.08,.24]];
  for(const [x,z,y,lean] of palms){
    const root=new V(x,.39,z),neck=new V(x+lean,y-.53,z),top=new V(x+lean,y,z);
    stem(root,neck,.075,.045,M.walnut);
    stem(neck,top,.055,.039,jade);
    for(let i=0;i<11;i++){
      const a=i*2.4+y,d=radial(a),side=radial(a+Math.PI/2);
      const size=entry?.62:1;
      const arch=t=>offset(top,d,size*t*(.97-i*.05),size*t*(1.33+.04*i-t*(1.86-.12*i)));
      blade(arch,side,.028,0x98b64c);
      for(let j=1;j<15;j++){
        const t=j/16,p=arch(t),size=Math.sin(Math.PI*t)**.65;
        for(const sign of [-1,1]){
          const dir=side.clone().multiplyScalar(sign).addScaledVector(d,.55);
          blade(u=>offset(p,dir,u*.29*size,size*(.15*u-.32*u*u)),d,.033,palmColors[i%4],5);
        }
      }
    }
  }
  // Upright heliconias and low rosettes around the palm stems.
  function fan(x,z,h,r,count,palette,phase){
    const root=new V(x,.39,z);
    for(let i=0;i<count;i++){
      const a=i*2.4+phase,d=radial(a),f=i/count;
      const base=offset(root,d,r*.22*(1-f),h*(.1+.36*f));
      if(h>.7)stem(root,base,.014,.009,jade);
      else base.copy(root);
      blade(t=>offset(base,d,r*t*(1-.75*f),h*t*(1.1-t*(.93-.55*f))),
        radial(a+Math.PI/2),r*(h>.7?.29:.2),palette[i%palette.length],12);
    }
  }
  for(const [x,z,h] of [[-.48,-.35,1.46],[.59,-.31,1.58],[.43,.29,1.22],[-.34,.13,1.08]])
    fan(x,z,entry?h*.54:h,.62,10,[0x247554,0x4e9f50,0x94be49,0x17624b],h);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,x=.71*Math.cos(a),z=.61*Math.sin(a);
    fan(x,z,.47,.32,11,[0x76ad37,0x408747,0x99c54e],a);
    if(i%3===1)fan(x,z,.69,.22,9,[0xff5521,0xc92129,0xff9922],a);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  M.frond??=frondMaterial();
  mesh(garden,geo,M.frond,0,0,0);
}

function frondMaterial(){
  const canvas=document.createElement('canvas');
  canvas.width=128;canvas.height=256;
  const ctx=canvas.getContext('2d');
  const tint=ctx.createLinearGradient(0,0,128,0);
  for(const [stop,color] of [[0,'#bfc9ae'],[.44,'#ffffff'],[.5,'#dce5c6'],[.56,'#eff4e7'],[1,'#bccbb9']])
    tint.addColorStop(stop,color);
  ctx.fillStyle=tint;
  ctx.fillRect(0,0,128,256);
  ctx.strokeStyle='#f5ffc94d';
  for(let y=16;y<318;y+=8)for(const side of [-1,1]){
    ctx.beginPath();
    ctx.moveTo(64,y);
    ctx.quadraticCurveTo(64+side*43,y-24,64+side*66,y-59);
    ctx.stroke();
  }
  ctx.fillStyle='#ffffda';
  ctx.fillRect(63,0,2,256);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map,side:T.DoubleSide,vertexColors:true,roughness:.55});
}
