import * as T from 'three';
import {box,group,mesh} from './materials.js';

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

  const V=T.Vector3,up=new V(0,1,0);
  const radial=a=>new V(Math.cos(a),0,Math.sin(a));
  const offset=(p,d,t,h)=>p.clone().addScaledVector(d,t).addScaledVector(up,h);
  const points=[],colors=[],indices=[];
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
        const k=(.48+.72*t)*(j===2?1.9:j===0?.8:1);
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
  for(const [x,z,y,lean] of [[.1,-.16,4.04,.12],[-.17,-.05,2.74,-.26],[.28,.1,2.08,.24]]){
    const root=new V(x,.39,z),neck=new V(x+lean,y-.53,z),top=new V(x+lean,y,z);
    stem(root,neck,.075,.045,M.walnut);
    stem(neck,top,.055,.039,jade);
    for(let i=0;i<11;i++){
      const a=i*2.4+y,d=radial(a),side=radial(a+Math.PI/2);
      const arch=t=>offset(top,d,t*(.97-i*.05),t*(1.33+.04*i)-t*t*(1.86-.12*i));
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
    fan(x,z,h,.62,10,[0x247554,0x4e9f50,0x94be49,0x17624b],h);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,x=.71*Math.cos(a),z=.61*Math.sin(a);
    fan(x,z,.47,.32,11,[0x76ad37,0x408747,0x99c54e],a);
    if(i%3===1)fan(x,z,.69,.22,9,[0xff5521,0xc92129,0xff9922],a);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  mesh(garden,geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.58}),0,0,0);
  return garden;
}
