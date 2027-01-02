import * as T from 'three';
import {group,box,mesh,timber} from './materials.js';

function fixture(parent,x,y,z,angle=0){
  const g=group(parent,'fittings');
  g.position.set(x,y,z);
  g.rotation.y=angle;
  return g;
}

export function interior(root,ceilings,M,H,spec){
  const details=group(root,'room-details');
  for(const [x,z,a,w,finish] of spec.panels??[]){
    const g=fixture(details,x,0,z,a);
    box(g,finish==='walnut'?M.metal:M[finish],0,H/2,.006,w,H-.02,.012);
    if(finish==='walnut'){
      const n=Math.ceil(w/.058);
      for(let i=0;i<n;i++)timber(g,M.walnut,((i+.5)/n-.5)*w,H/2,.019,.043,H-.03,.014,i);
    }else for(const side of [-1,1])
      box(g,M.walnut,side*(w/2-.022),H/2,.015,.022,H-.024,.014);
  }
  for(const [x,z,a,w] of spec.curtains??[]){
    const g=fixture(details,x,0,z,a);
    box(g,M.metal,0,H-.1,0,w+.38,.025,.035);
    for(const sign of [-1,1]){
      const cloth=new T.PlaneGeometry(.32,H-.15,64,4);
      const p=cloth.attributes.position;
      for(let i=0;i<p.count;i++){
        const u=p.getX(i),flare=1-p.getY(i)*.09;
        p.setXYZ(i,u*flare,p.getY(i),.044*Math.sin(u*Math.PI*32)*flare);
      }
      cloth.computeVertexNormals();
      const linen=M.linen.clone();
      linen.side=T.DoubleSide;
      mesh(g,cloth,linen,sign*w/2,H/2-.035,0);
    }
  }
  for(const [x,z,a,y] of spec.ports){
    const g=fixture(details,x,y,z,a);
    box(g,M.white,0,0,.016,.23,.084,.024);
    for(const u of [-.073,0]){
      for(const i of [-1,1])box(g,M.metal,u+i*.011,.009,.029,.005,.006,.004);
      box(g,M.metal,u,-.011,.029,.005,.006,.004);
    }
    box(g,M.metal,.073,0,.029,.022,.018,.005);
  }
  for(const [x,z,a] of spec.vents){
    const g=fixture(details,x,H-.21,z,a);
    box(g,M.white,0,0,.019,1.17,.108,.02);
    for(const y of [-.021,.021])box(g,M.metal,0,y,.031,1.12,.014,.006);
  }
  const [x,z]=spec.wifi;
  mesh(ceilings,new T.CylinderGeometry(.106,.09,.045,24),M.white,x,H-.024,z);
  box(ceilings,M.strip,x,H-.048,z,.028,.004,.006);
  for(let i=0;i<7;i++)box(ceilings,M.metal,x+.85,H-.004,z+i*.028,.78,.01,.014);
  if(spec.network){
    const [x,z,a]=spec.network,g=fixture(details,x,1.55,z,a);
    box(g,M.white,0,0,.092,.53,.71,.18);
    box(g,M.metal,0,.06,.187,.43,.36,.017);
    for(const y of [0,.09,.18])for(let i=-4;i<=4;i++)
      box(g,i%2?M.green:M.strip,i*.04,y,.198,.018,.012,.008);
    for(let i=0;i<4;i++)box(g,M.metal,0,-.19-i*.025,.183,.33,.009,.006);
  }
  return details;
}

export function roofPlant(roof,M,height,[x,z]){
  const g=fixture(roof,x,height,z);
  box(g,M.stone,0,.06,0,2.65,.11,1.15);
  for(const u of [-.8,.13]){
    box(g,M.sand,u,.62,0,.88,.99,.51);
    for(const y of [.41,.85]){
      mesh(g,new T.CylinderGeometry(.201,.201,.04,32),M.metal,u,y,.27).rotation.x=Math.PI/2;
      for(let i=-4;i<=4;i++)box(g,M.chrome,u,y+i*.04,.295,.39,.009,.009);
    }
  }
  mesh(g,new T.CylinderGeometry(.29,.29,1.55,32),M.white,.94,.9,0);
  for(const y of [.24,1.53])mesh(g,new T.CylinderGeometry(.297,.297,.05,32),M.metal,.94,y,0);
  for(const y of [.36,1.35]){
    box(g,M.chrome,.94,y,.32,.035,.035,.15);
    box(g,M.chrome,.55,y,.4,.81,.034,.032);
  }
  box(g,M.chrome,.16,.89,.34,.036,1,.14);
}

export function gardenServices(parent,blocks,M,{shed,poolStation}){
  const [x,z]=shed,g=fixture(parent,x,0,z);
  const part=(m,u,y,v,w,h,d)=>box(g,M[m],u,y,v,w,h,d);
  part('stone',0,-.02,0,2.08,.11,1.63);
  part('metal',0,1.12,-.74,2,2.2,.08);
  for(const side of [-1,1]){
    part('metal',side*.96,1.12,0,.08,2.2,1.42);
    for(let i=-7;i<=7;i++)part('walnut',side*1.013,1.12,i*.094,.031,2.18,.08);
    blocks.push([x+side*.96-.07,z-.78,x+side*.96+.07,z+.78]);
  }
  blocks.push([x-1,z-.78,x+1,z-.31],[x-.02,z+.68,x+1,z+.85]);
  for(let i=0;i<12;i++)timber(g,M.walnut,.044+.082*i,1.1,.761,.076,2.12,.08,i);
  part('metal',.1,1.07,.826,.027,.39,.055);
  part('metal',0,2.17,.824,2.04,.07,.07);
  const cap=part('metal',0,2.27,0,2.21,.11,1.79);
  cap.rotation.x=-.035;
  part('metal',0,2.19,-.89,2.2,.106,.11);
  part('metal',.92,1.1,-.88,.086,2.2,.086);
  for(const y of [.36,.89,1.42,1.93])part('oak',.38,y,-.51,1.04,.046,.37);
  for(let i=0;i<3;i++)part(['sage','sand','clay'][i],.38,.55+.53*i,-.51,.77,.31,.31);
  for(const u of [-.74,-.39]){
    part('oak',u,.99,-.58,.038,1.47,.038);
    part('metal',u,1.56,-.65,.1,.05,.12);
  }
  part('chrome',-.74,.24,-.58,.215,.33,.05);
  part('metal',-.39,.24,-.58,.34,.052,.04);
  for(let i=-3;i<=3;i++)part('metal',-.39+.05*i,.16,-.58,.015,.15,.016);
  // Keep the timer and hose behind the fixed panel, clear of the sliding panel.
  const irrigation=fixture(g,.92,0,.18,Math.PI);
  const fitting=(m,u,y,v,w,h,d)=>box(irrigation,M[m],u,y,v,w,h,d);
  fitting('sand',.11,1.36,0,.16,.45,.47);
  fitting('metal',.2,1.4,0,.03,.19,.31);
  fitting('blue',.22,1.42,0,.015,.1,.21);
  fitting('chrome',.12,.51,0,.05,.05,.74);
  for(const v of [-.26,0,.26]){
    fitting('metal',.12,.25,v,.043,.59,.043);
    fitting('green',.12,.57,v,.111,.14,.11);
  }
  for(let i=0;i<5;i++)
    mesh(irrigation,new T.TorusGeometry(.191,.017,8,32),M.green,.05+.035*i,.94,0).rotation.y=Math.PI/2;
  fitting('metal',.12,1.08,0,.2,.038,.084);
  blocks.push([x+.68,z-.22,x+.92,z+.58]);
  const [a,b]=poolStation,p=fixture(parent,a,0,b,Math.PI/2);
  blocks.push([a-.46,b-1.06,a+.46,b+1.06]);
  box(p,M.stone,0,.005,0,2.12,.14,.92);
  box(p,M.metal,0,.78,-.39,2.06,1.44,.057);
  box(p,M.metal,0,1.54,0,2.16,.081,1);
  mesh(p,new T.CylinderGeometry(.29,.27,.8,32),M.sage,-.66,.51,.015);
  mesh(p,new T.CylinderGeometry(.204,.204,.12,24),M.metal,-.66,.97,.015);
  mesh(p,new T.CylinderGeometry(.14,.14,.47,20),M.blue,-.063,.25,.11).rotation.z=Math.PI/2;
  box(p,M.chrome,-.39,.56,.135,.042,.64,.042);
  box(p,M.chrome,-.52,.88,.135,.3,.042,.042);
  box(p,M.white,-.052,1.08,-.26,.42,.53,.23);
  box(p,M.metal,-.052,1.14,-.14,.3,.18,.025);
  box(p,M.walnut,.643,.59,0,.7,1.03,.68);
  for(const x of [.32,.96])box(p,M.walnut,x,1.3,0,.045,.395,.68);
  box(p,M.blue,.61,1.207,.032,.46,.196,.37);
  box(p,M.white,.61,1.235,.032,.466,.017,.378);
  box(p,M.metal,.61,1.331,.032,.19,.049,.045);
  box(p,M.chrome,.239,.73,.26,.03,1.09,.03);
  box(p,M.blue,.239,.19,.26,.082,.089,.34);
  for(let i=0;i<10;i++)box(p,M.oak,.643,.157+.101*i,.35,.66,.091,.038);
  box(p,M.metal,.409,.87,.385,.048,.22,.04);
  mesh(p,new T.CylinderGeometry(.017,.017,.02,12),M.chrome,.41,.94,.41).rotation.x=Math.PI/2;
  const screen=group(p,'pool-screen');
  for(const u of [-.99,-.33,.33,.99])
    box(screen,M.metal,u,.79,.443,.031,1.42,.035);
  for(let i=0;i<24;i++)
    box(screen,M.walnut,0,.112+i*.059,.462,2.03,.046,.043).rotation.x=-.31;
  for(const side of [-1,1])box(screen,M.metal,side*.057,.81,.508,.018,.29,.028);
  return cap;
}
