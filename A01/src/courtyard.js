// Apply Option B to a freshly loaded A.01 drawing. All dimensions are metres.
export function courtyard(data,items){
  const {meta,rooms,walls,openings}=data;
  meta.court=[11.83,.3,14.83,2.8];
  const room=id=>rooms.find(r=>r.id===id);
  const wall=id=>walls.find(w=>w.id===id);
  const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
  function space(id,name,level,vertices,eye,target,floorMaterial='oak'){
    const r={id,name,level,vertices,eye,target,floorMaterial,outside:false};
    rooms.push(r);
    return r;
  }
  function partition(id,level,x,z,a,b){
    walls.push({id,level,start:[x,z],end:[a,b],thickness:.1,height:meta.defaultCeilingHeight,type:'interior'});
  }
  function opening(id,wallId,offset,width,swingDirection=null,sillHeight=.08,height=2.52){
    openings.push({id,wallId,offset,width,swingDirection,type:swingDirection?'door':'window',
      sillHeight:swingDirection?0:sillHeight,height:swingDirection?2.16:height});
  }
  for(let i=openings.length-1;i>=0;i--)
    if(['guest-door','O11','O08','O31','O30'].includes(openings[i].id))openings.splice(i,1);
  walls.splice(walls.indexOf(wall('guest-partition')),1);
  for(const level of ['ground','upper']){
    const west=level==='ground'?'court-west':'W49';
    if(level==='ground')partition(west,level,11.78,.3,11.78,2.9);
    opening(level+'-court-view',west,.08,2.32);
    partition(level+'-glass',level,11.83,2.85,14.93,2.85);
    opening(level+'-court-glass',level+'-glass',.07,2.86,null,.06,2.55);
    if(level==='ground')Object.assign(openings.at(-1),{type:'sliding',sillHeight:0,stackAt:'end'});
    partition(level+'-return',level,14.88,.3,14.88,2.8);
  }
  space('court','Olive courtyard','ground',box(...meta.court),[12.22,2.36],[13.6,1.15],'stone').outside=true;
  room('living').vertices=[[4.2375,.3],[8.03,.3],[8.03,3.79],[11.53,3.79],...room('living').vertices.slice(2)];
  space('dining','Dining for eight','ground',[[8.03,.3],[11.73,.3],[11.73,2.9],[11.83,2.9],[11.83,3.79],[8.03,3.79]],[10.96,3.52],[9.52,1.66]);
  Object.assign(room('hall'),{name:'Courtyard passage',vertices:[[11.83,2.9],[14.93,2.9],[14.93,1.89],[16.24,1.89],[16.24,3.79],[11.83,3.79]],eye:[12.27,3.46],target:[13.23,1.47],targetHeight:1.92});
  Object.assign(room('guest-wc'),{vertices:box(14.93,.3,17.45,1.79),eye:[15.45,1.24],target:[16.72,.63]});
  wall('W17').start=[14.93,1.84];
  wall('W17').end=[17.55,1.84];
  wall('W16').start[1]=1.89;
  partition('wardrobe-end','ground',17.5,.3,17.5,1.79);
  opening('wc-door','W17',.13,.86,'start-');
  opening('primary-door','W16',.3,.92,'start-');
  room('bath').eye=[22.15,1.97];
  room('balcony').eye=[-.95,7.72];
  room('master').vertices.splice(1,1,[17.55,1.89],[17.55,.3],[20.95,.3]);
  Object.assign(room('closet'),{name:'Laundry & service entry',floorMaterial:'tile',eye:[22.4,6.22],target:[23.3,4.2]});
  opening('service-door','W09',5.44,1,'start-');
  opening('laundry-light','W09',6.68,1.04,null,1.15,1.19);
  // Extend the two bedrooms into the former balcony strip.
  for(const id of ['W25','W30','W31'])wall(id).end[1]=8.74;
  wall('W26').start[1]=wall('W26').end[1]=8.89;
  wall('W27').start[1]=9.04;
  for(const id of ['bed1','bed2','balcony'])for(const p of room(id).vertices){
    if(p[1]===7.7)p[1]=8.74;
    if(p[1]===8)p[1]=9.04;
  }
  for(const p of meta.roofs.upper)if(p[1]===8)p[1]=9.04;
  Object.assign(room('bed3'),{name:'Private office',eye:[8.68,3.25],target:[10,1.34]});
  Object.assign(room('studio'),{name:'Reading gallery',vertices:[[11.83,2.9],[14.93,2.9],[14.93,2.8],[16.54,2.8],[16.54,5.65],[11.83,5.65]],eye:[15.9,4.1],target:[13.35,1.3]});
  delete room('studio').rooflight;
  Object.assign(room('lounge'),{vertices:box(16.54,2.8,20.3,6.82),eye:[16.98,3.55],target:[18.5,5.9]});
  delete room('lounge').rooflight;
  space('shower','Shower room','upper',box(14.93,.3,17.45,2.7),[16.28,2.2],[15.61,.89],'tile').rooflight=[15.38,.67,16.86,1.56];
  space('linen','Linen storage','upper',box(17.55,.3,20.3,2.7),[19.1,1.8],[19.27,.69]);
  space('guest','Guest bedroom','upper',box(20.4,2.8,24.14,6.82),[21.12,5.88],[22.62,3.68]);
  space('dressing','Guest dressing','upper',box(20.4,.3,24.14,2.7),[21.38,2.18],[22.78,.74]).rooflight=[21.3,.95,23.13,1.86];
  partition('upper-core','upper',14.93,2.75,24.14,2.75);
  partition('linen-side','upper',17.5,.3,17.5,2.7);
  partition('guest-store','upper',20.35,.3,20.35,2.7);
  partition('guest-side','upper',20.35,2.8,20.35,6.82);
  opening('shower-door','upper-core',.94,.86,'end-');
  opening('linen-door','upper-core',3.37,.85,'start-');
  opening('dressing-door','upper-core',5.7,.87,'start-');
  opening('guest-entry','guest-side',.15,.89,'start+');
  opening('guest-light','W50',3,2.83,null,.65,1.75);
  opening('lounge-light','W51',.48,3.28,null,.56,1.88);
  opening('guest-front','W51',4.59,2.88,null,.56,1.88);
  furnish(items);
}

function furnish(items){
  const keep=items.filter(i=>!['living-sofa-4','living-lamp-412','bed3-nightstand-48','bed3-art-69','studio-art-77',
    'lounge-sofa-80','lounge-cabinet-84','master-cabinet-379','master-plant-380',
    'closet-stool-384','closet-rug-385','guest-fern'].includes(i.id)&&!/^kitchen-chair-18[89]|^kitchen-chair-19[01]/.test(i.id));
  const chair=items.find(i=>i.id==='kitchen-chair-188');
  items.splice(0,items.length,...keep);
  function move(id,roomId,x,z,dimensions,angle){
    const i=items.find(i=>i.id===id);
    i.position=[x,i.position[1],z];
    i.roomId=roomId;
    if(dimensions)i.dimensions=dimensions;
    if(angle!==undefined)i.rotationY=angle;
  }
  function add(id,roomId,builder,x,z,dimensions,material,rotationY=0,wardrobe=false){
    items.push({id,roomId,builder,position:[x,0,z],dimensions,rotationY,style:{material,wardrobe}});
  }
  for(const i of items){
    if(i.roomId==='living'&&i.builder!=='art')i.position[0]-=.85;
    if(i.roomId==='hall')i.roomId='open-basement';
    if(['bed1','bed2'].includes(i.roomId)&&i.builder==='bed')i.position[2]+=.88;
    if(i.roomId==='studio'){
      i.roomId='bed3';
      i.position[0]-=4.18;
    }else if(i.roomId==='bed3'){
      i.roomId='guest';
      i.position[0]+=12.48;
      i.position[2]+=2.52;
    }
  }
  move('living-plant-7','living',4.72,.72);
  move('living-sofa-3','living',5.29,1.76);
  move('kitchen-table-187','dining',9.59,1.98,[2.64,.76,1.02],Math.PI/2);
  for(const side of [-1,1])for(let j=0;j<4;j++)
    add('seat-'+side+'-'+j,'dining','chair',9.59+.84*side,1.02+.64*j,chair.dimensions,chair.style.material,-side*Math.PI/2);
  add('pantry','kitchen','cabinet',6.39,7.92,[2.15,2.44,.58],'oak',-Math.PI/2,true);
  move('guest-vanity','guest-wc',16.19,.61,[.74,.9,.52]);
  move('guest-toilet','guest-wc',17.07,1.12);
  move('closet-cabinet-382','master',19.2,.62);
  move('closet-cabinet-383','dressing',22.58,.62,null,0);
  for(let j=0;j<2;j++)add('laundry-'+j,'closet','washer',21.47+j*.69,4.1,[.64,.88,.68],'white');
  add('wash-basin','closet','basin',23.39,4.08,[1.26,.9,.61],'oak');
  add('laundry-shelf','closet','cabinet',23.85,5.56,[1.95,.9,.54],'oak',-Math.PI/2);
  move('bed3-cabinet-50','dressing',23.87,1.79,[1.66,2.45,.48],-Math.PI/2);
  move('bed3-plant-185','guest',23.69,6.38);
  move('studio-plant-76','studio',12.22,3.43);
  move('studio-rug-408','bed3',9.93,1.79,[2.74,.012,1.99]);
  move('lounge-rug-78','lounge',18.42,5.17,[3.16,.012,2.74]);
  move('lounge-sofa-79','lounge',18.37,6.19,[2.66,.88,.93],Math.PI);
  move('lounge-sofa-81','lounge',19.67,4.73);
  move('lounge-round-82','lounge',18.28,4.84,[.85,.39,.85]);
  move('lounge-plant-83','lounge',17.04,4.98);
  move('lounge-bookcase-410','linen',18.97,.56);
  move('lounge-lamp-411','lounge',20,6.4);
  add('reading-seat','studio','sofa',15.88,4.98,[1.06,.78,.78],'linen',-Math.PI/2);
  add('linen-rack','linen','cabinet',19.96,1.75,[1.71,2.3,.58],'oak',-Math.PI/2,true);
  add('second-shower','shower','shower',15.43,1.08,[.95,2.1,1.48],'white');
  add('second-wc','shower','toilet',17.03,1.18,[.42,.8,.66],'white',-Math.PI/2);
  add('second-basin','shower','basin',16.49,.57,[.92,.89,.49],'oak');
}
