// E starts from D. The gate is on +X and W10 faces the pedestrian gate.
export function drivewayUnit(data,items){
  const room=id=>data.rooms.find(r=>r.id===id);
  const opening=id=>data.openings.find(o=>o.id===id);
  const wall=data.walls.find(w=>w.id==='W20');
  const pi=Math.PI;
  const living='unit-living',bed='unit-bedroom',bath='unit-bath';
  for(let i=items.length-1;i>=0;i--)
    if(['master','closet','bath','guest','linen'].includes(items[i].roomId))items.splice(i,1);
  function place(roomId,id,builder,x,z,dimensions,material,rotationY=0,y=0,style={}){
    items.push({id,roomId,builder,position:[x,y,z],dimensions,rotationY,
      style:{material,wardrobe:builder==='cabinet'&&roomId!==living,...style}});
  }

  // Leave a clear turn at the corner of the house with both cars parked.
  for(const item of items)if(item.roomId==='drive'&&item.builder==='car')item.position[0]=27.59;
  data.openings=data.openings.filter(o=>o.id!=='primary-door');
  // Align the front door with the pedestrian gate. Stack the sliders by the kitchen.
  Object.assign(opening('O09'),{id:'unit-entry',type:'door',offset:4.59,
    width:1.08,height:2.24,sillHeight:0,swingDirection:'end+'});
  data.openings.push({id:'unit-slider',wallId:'W10',type:'sliding',offset:1.76,
    width:2.28,height:2.35,sillHeight:0,stackAt:'start'});
  Object.assign(opening('suite-window'),{offset:2.57,width:1.05});
  Object.assign(opening('O07'),{sillHeight:1.48,height:.85});

  const divider=data.walls.find(w=>w.id==='W19');
  divider.start[0]=divider.end[0]=20.1;
  Object.assign(wall,{start:[17.55,3],end:[20.05,3]});
  data.walls.push({...wall,id:'unit-bath-return',start:[17.5,2.24],end:[17.5,3.05]});
  Object.assign(room('master'),{id:living,name:'Unit · Living & kitchen',eye:[23.46,4.66],target:[21.74,1.83],
    vertices:[[20.15,.3],[24.14,.3],[24.14,6.82],[20.15,6.82]],lights:[[22.18,1.55],[22.18,5.13]]});
  place(living,'unit-fridge','fridge',20.53,1.35,[.8,2.1,.72],'chrome',pi/2);
  place(living,'unit-pantry','cabinet',20.55,.62,[.74,2.28,.6],'oak',0,0,{tall:true});
  place(living,'unit-kitchen','island',22.56,.63,[3.12,.91,.64],'oak',0,0,
    {oven:.57,dishwasher:-.15,hoodUnits:true});
  place(living,'unit-hob','hob',23.13,.63,[.78,.035,.49],'black',0,.91);
  place(living,'unit-return','cabinet',23.82,1.47,[1.04,.91,.6],'oak',-pi/2,0,{drawers:true});
  place(living,'unit-island','cabinet',21.93,3.01,[1.5,.91,.8],'walnut',pi,0,{drawers:true,overhang:.25});
  for(const side of [-1,1])
    place(living,'unit-stool-'+side,'stool',21.93+side*.37,3.66,[.4,.68,.4],'green');
  place(living,'unit-rug','rug',21.58,5.48,[2.22,.012,2.33],'rug');
  place(living,'unit-sofa','sofa',22.53,5.48,[2.04,.85,.84],'green',-pi/2);
  place(living,'unit-coffee','round',21.48,5.48,[.62,.38,.62],'walnut');
  place(living,'unit-tv','tv',20.39,5.48,[1.48,1.23,.43],'oak',pi/2);

  Object.assign(room('bath'),{id:bath,name:'Unit · Bath & laundry',eye:[18.85,2.38],target:[18.84,.62],
    vertices:[[17.55,.3],[20.05,.3],[20.05,2.95],[17.55,2.95]]});
  Object.assign(opening('O13'),{wallId:wall.id,offset:1.32,width:.9,swingDirection:'end-'});
  place(bath,'unit-washer','washer',19.67,.67,[.64,.88,.68],'white');
  place(bath,'unit-dryer','washer',19.67,.67,[.64,.88,.68],'white',0,.88);
  place(bath,'unit-vanity','basin',18.94,.61,[.74,.91,.59],'oak');
  place(bath,'unit-shower','shower',18.06,.96,[1.28,2.12,.98],'white',-pi/2);
  place(bath,'unit-toilet','toilet',17.92,2.31,[.43,.8,.67],'white',pi/2);
  Object.assign(room('closet'),{id:bed,name:'Unit · Bedroom',eye:[19.55,3.66],target:[18.06,5.94],
    vertices:[[16.3567,2.24],[17.45,2.24],[17.45,3.05],[20.05,3.05],
      [20.05,6.82],[16.54,6.82],[16.54,4.15],[16.3567,4.15]]});
  Object.assign(opening('closet-door'),{id:'unit-bedroom-door',offset:2.87,width:.9,swingDirection:'end+'});
  place(bed,'unit-wardrobe','cabinet',16.68,3.18,[1.8,2.4,.6],'oak',pi/2);
  place(bed,'unit-bed','bed',18.22,5.75,[1.6,1.06,2.06],'green',pi);
  for(const side of [-1,1])
    place(bed,'unit-night-'+side,'nightstand',18.22+side*1.06,6.55,[.42,.51,.44],'walnut',pi);

  Object.assign(room('drive'),{eye:[29.62,6.66],target:[24.46,4.16]});
  const patio='unit-patio';
  data.rooms.push({id:patio,name:'Unit · Garden patio',level:'ground',outside:true,floorMaterial:'deck',
    vertices:[[24.44,1.58],[27.86,1.58],[27.86,4.35],[24.44,4.35]],eye:[24.95,3.65],target:[27,2.72]});
  data.meta.cypresses.find(([x])=>x===25.67).splice(0,2,28.08,.85);
  data.meta.trees.find(([x])=>x===26.98)[1]=.65;
  place(patio,'patio-sofa','sofa',27.06,2.95,[1.84,.81,.78],'clay',-pi/2);
  place(patio,'patio-chair','sofa',25.37,2.07,[.88,.8,.76],'green');
  place(patio,'patio-table','round',26.04,2.91,[.65,.4,.65],'oak');

  // The dressing room is private to the suite, reached through the en suite.
  Object.assign(room('guest'),{id:'master',name:'Primary bedroom'});
  room('guest-bath').name='Primary en suite';
  Object.assign(room('linen'),{id:'closet',name:'Walk-in closet'});
  Object.assign(opening('linen-door'),{id:'closet-door',wallId:'guest-store',offset:1.17,width:.9,swingDirection:'end+'});
  place('master','master-bed-374','bed',22.69,3.96,[1.94,1.12,2.2],'green');
  place('master','master-rug-375','rug',22.65,4.97,[2.78,.012,2.28],'rug');
  place('master','master-nightstand-377','nightstand',23.9,3.11,[.4,.53,.46],'walnut');
  place('master','master-workstation','workstation',22.33,6.39,[2.1,1.51,.8],'walnut',pi);
  place('master','master-chair','chair',22.33,5.54,[.56,.9,.54],'green');
  place('closet','closet-rail','cabinet',18.93,.62,[2.68,2.5,.6],'oak');
  place('closet','closet-return','cabinet',17.87,1.81,[1.68,2.5,.6],'oak',pi/2);
}
