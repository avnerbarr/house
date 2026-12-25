// E starts from D. The gate is on +X and the paved drive runs along W09.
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
  Object.assign(opening('suite-window'),{id:'unit-entry',type:'door',offset:3.38,
    width:1.08,height:2.24,sillHeight:0,swingDirection:'start-'});
  Object.assign(opening('O07'),{sillHeight:1.48,height:.85});
  Object.assign(room('master'),{id:living,name:'Unit · Living & kitchen',eye:[19.95,5.28],target:[18.67,2.2]});
  // The fridge and pantry use the recess, leaving the full back wall for prep.
  place(living,'unit-fridge','fridge',16.74,2.68,[.8,2.1,.72],'chrome',pi/2);
  place(living,'unit-pantry','cabinet',16.68,3.6,[.98,2.28,.6],'oak',pi/2,0,{tall:true});
  place(living,'unit-kitchen','island',19.25,.63,[3.36,.91,.64],'oak',0,0,
    {oven:.57,dishwasher:-.15,hoodUnits:true});
  place(living,'unit-hob','hob',19.82,.63,[.78,.035,.49],'black',0,.91);
  place(living,'unit-return','cabinet',20.64,1.49,[1.08,.91,.6],'oak',-pi/2,0,{drawers:true});
  place(living,'unit-island','cabinet',18.85,3.03,[1.5,.91,.8],'walnut',pi,0,{drawers:true,overhang:.25});
  for(const side of [-1,1])
    place(living,'unit-stool-'+side,'stool',18.85+side*.37,3.67,[.4,.68,.4],'green');
  place(living,'unit-rug','rug',18.12,5.52,[2.22,.012,2.33],'rug');
  place(living,'unit-sofa','sofa',18.97,5.55,[2.04,.85,.84],'green',-pi/2);
  place(living,'unit-coffee','round',17.94,5.52,[.62,.38,.62],'walnut');
  place(living,'unit-tv','tv',16.78,5.52,[1.48,1.23,.43],'oak',pi/2);

  // Move the one cross-wall towards the bathroom to fit a double bed and storage.
  wall.start[1]=wall.end[1]=2.55;
  Object.assign(room('bath'),{id:bath,name:'Unit · Bath & laundry',eye:[22.1,1.95],target:[22.3,.62],
    vertices:[[21.05,.3],[24.14,.3],[24.14,2.5],[21.05,2.5]]});
  Object.assign(opening('O13'),{wallId:wall.id,offset:.45,width:.9,swingDirection:'start-'});
  place(bath,'unit-washer','washer',21.45,.67,[.64,.88,.68],'white');
  place(bath,'unit-dryer','washer',21.45,.67,[.64,.88,.68],'white',0,.88);
  place(bath,'unit-vanity','basin',22.35,.61,[.97,.91,.59],'oak');
  place(bath,'unit-shower','shower',23.53,.9,[1.16,2.12,1.15],'white',pi);
  place(bath,'unit-toilet','toilet',23.77,2,[.43,.8,.67],'white',-pi/2);
  Object.assign(room('closet'),{id:bed,name:'Unit · Bedroom',eye:[21.68,5.62],target:[23.5,4.86],
    vertices:[[21.05,2.6],[24.14,2.6],[24.14,6.82],[21.05,6.82]]});
  Object.assign(opening('closet-door'),{id:'unit-bedroom-door',offset:2.48,width:.9});
  place(bed,'unit-wardrobe','cabinet',23.3,2.92,[1.6,2.4,.6],'oak');
  place(bed,'unit-bed','bed',23.08,5.18,[1.6,1.06,2.06],'green',-pi/2);
  for(const side of [-1,1])
    place(bed,'unit-night-'+side,'nightstand',23.87,5.18+side*1.06,[.42,.51,.44],'walnut',-pi/2);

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
