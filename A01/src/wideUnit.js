// F uses E's upper suite, site access and fittings. Dimensions are inside the perimeter.
export function wideUnit(data,items){
  const find=list=>id=>list.find(o=>o.id===id);
  const room=find(data.rooms),wall=find(data.walls),opening=find(data.openings),item=find(items);
  function move(id,x,z,rotationY=item(id).rotationY){
    const i=item(id);
    i.position=[x,i.position[1],z];
    i.rotationY=rotationY;
    return i;
  }
  const pi=Math.PI;
  courtyardStairs(data,items,move);
  // The street is +X. Facing the house, +Z is left and the shared wall is at Z=0.
  wall('W10').end[1]=9.3;
  Object.assign(wall('W09'),{start:[17.34,9.45],end:[24.44,9.45]});
  Object.assign(wall('W08'),{start:[17.49,4.45],end:[17.49,9.3]});
  data.meta.roofs.ground.splice(2,1,[24.44,9.6],[17.34,9.6],[17.34,7.12]);

  // Extend the main hall and courtyard to meet the shallower apartment.
  wall('W07').end[0]=17.64;
  Object.assign(wall('W16'),{start:[17.49,2.24],end:[17.49,4.15],thickness:.3});
  wall('W17').end[0]=17.64;
  Object.assign(wall('wardrobe-end'),{start:[17.545,.3],end:[17.545,2.14],thickness:.19});
  for(const id of ['hall','porch'])
    for(const v of room(id).vertices)if(v[0]===16.24)v[0]=17.34;

  // Four metres of bedroom frontage, then a 10 cm partition and 4.90 m of living space.
  Object.assign(wall('W19'),{start:[20.54,4.35],end:[24.14,4.35]});
  Object.assign(wall('W20'),{start:[20.59,.3],end:[20.59,4.3]});
  Object.assign(wall('unit-bath-return'),{start:[17.64,2.75],end:[20.54,2.75]});
  Object.assign(room('unit-bedroom'),{vertices:[[20.64,.3],[24.14,.3],[24.14,4.3],[20.64,4.3]],
    eye:[21.5,3.46],target:[22.63,.6]});
  Object.assign(room('unit-bath'),{vertices:[[17.64,.3],[20.54,.3],[20.54,2.7],[17.64,2.7]],
    eye:[19.42,1.84],target:[18.12,1.13]});
  Object.assign(room('unit-living'),{vertices:[[17.64,2.8],[20.54,2.8],[20.54,4.4],[24.14,4.4],[24.14,9.3],[17.64,9.3]],
    eye:[23.28,6.49],target:[19.48,4.38],lights:[[19.22,4.2],[21.55,7.4]]});
  Object.assign(opening('unit-bedroom-door'),{offset:.73,swingDirection:'start-'});
  Object.assign(opening('O13'),{offset:1.35,swingDirection:'end+'});
  Object.assign(opening('suite-window'),{wallId:'W10',offset:.77,width:2.24,height:1.52,sillHeight:.83});
  Object.assign(opening('unit-entry'),{offset:4.22,swingDirection:'start+'});
  Object.assign(opening('unit-slider'),{offset:5.64,width:2.04,stackAt:'end'});
  Object.assign(opening('O07'),{offset:2.15,width:1.87,sillHeight:.9,height:1.4});
  opening('closet-window').offset=.76;
  opening('closet-light').offset=5.47;
  move('unit-bed',22.45,1.36,0);
  for(const side of [-1,1])move('unit-night-'+side,22.45+side*1.08,.57,0);
  move('unit-wardrobe',23.15,3.97,pi).dimensions[0]=1.86;
  move('unit-vanity',20.05,.6,0);
  move('unit-toilet',19.23,.67,0);
  move('unit-shower',18.17,.97,-pi/2);
  for(const id of ['unit-washer','unit-dryer'])move(id,18.03,2.3,pi/2);

  move('unit-pantry',17.96,5.76,pi/2);
  move('unit-fridge',18.02,4.96,pi/2);
  move('unit-kitchen',19.09,3.13).dimensions[0]=2.86;
  move('unit-hob',19.66,3.13);
  move('unit-return',17.96,4,pi/2);
  move('unit-island',20.23,5.06).dimensions[0]=1.78;
  for(const side of [-1,1])move('unit-stool-'+side,20.23+side*.4,5.74);
  move('unit-tv',21.36,9.06,pi);
  move('unit-rug',21.36,7.79).dimensions[0]=3.16;
  move('unit-coffee',21.36,7.99);
  move('unit-sofa',21.36,6.93,0).dimensions[0]=2.3;

  // Leave the house-side strip of the patio open for access to the main entrance.
  data.meta.boundary.pedestrian[0]=4.46;
  const patio=room('unit-patio');
  Object.assign(patio,{vertices:[[24.44,5.79],[28.94,5.79],[28.94,7.91],[24.44,7.91]],
    eye:[25.13,6.63],target:[28.39,6.82]});
  move('patio-sofa',28.2,6.85).dimensions[0]=1.68;
  move('patio-chair',26.32,7.44,pi);
  move('patio-table',27.12,6.72);
  Object.assign(room('drive'),{eye:[29.76,5.12],target:[24.44,4.98],
    vertices:[[24.44,4.18],[30.19,4.18],[30.19,12.4294],[23.5473,12.4294],
      [23.5473,10.75],[16.16,10.75],[16.16,7.12],[17.34,7.12],[17.34,9.6],
      [24.44,9.6],[24.44,7.91],[28.94,7.91],[28.94,5.79],[24.44,5.79]]});
  for(const i of items)if(i.builder==='car')i.position[2]+=.17;
}

// The shared wall runs along Z=0. All floors approach the well from the hall (+Z).
function courtyardStairs({meta,rooms,walls},items,move){
  const room=id=>rooms.find(r=>r.id===id);
  const wall=id=>walls.find(w=>w.id===id);
  const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
  const left=8.64,right=11.53,foot=3.9;
  meta.stairs={opening:[left,.36,right,foot],run:2.4,count:8,reverse:true};
  for(const level of meta.levels){
    const x=level==='upper'?9.36:10.81;
    Object.assign(room(level+'-stairs'),{vertices:rect(left,.3,right,foot),eye:[x,4.71],target:[x,.94]});
  }
  Object.assign(wall('W13'),{start:[8.59,.3],end:[8.59,foot]});
  Object.assign(wall('court-west'),{start:[11.68,.3],end:[11.68,2.9],thickness:.3});
  room('living').vertices=[[4.2375,.3],[8.54,.3],[8.54,foot],[right,foot],[right,2.9],
    [11.83,2.9],[11.83,4.15],[right,4.15],[right,5.6],[4.65,5.6],[4.65,5.03],[4.2375,5.03]];
  const dining=room('dining');
  Object.assign(dining,{vertices:rect(6.74,5.6,9.43,9.2),eye:[9.53,5.18],target:[8.24,7.4]});
  delete dining.ceilingVertices;
  meta.diningCenter=[8.24,7.4];
  const [x,,z]=items.find(i=>i.id==='kitchen-table-187').position;
  for(const i of items.filter(i=>i.roomId==='dining')){
    i.position[0]+=meta.diningCenter[0]-x;
    i.position[2]+=meta.diningCenter[1]-z;
  }
  const office=room('bed3');
  room('upper-stairs').rooflight=office.rooflight;
  room('upper-stairs').lights=[[10,2.86]];
  office.lights=[[8.1,7.22]];
  delete office.rooflight;
  Object.assign(office,{vertices:rect(6.84,5.54,9.43,9.14),eye:[8.8,5.95],target:[7.33,7.25]});
  room('landing').vertices=[[2.45,3.54],[4.19,3.54],[8.53,3.54],[8.53,.3],[left,.3],
    [left,foot],[right,foot],[right,3.54],[11.83,3.54],[11.83,5.54],[9.43,5.54],[6.84,5.54],[6.84,4.54],[2.45,4.54]];
  room('open-basement').vertices=[[.3,3.9],[4.15,3.9],[4.15,.3],[left,.3],[left,foot],[right,foot],
    [right,.3],[24.14,.3],[24.14,6.82],[15.94,6.82],[12.85,6.82],[12.85,9.2],
    [5.7,9.2],[5.7,10.7],[3.3,10.7],[3.3,9.2],[.3,9.2]];
  move('living-art-67',8.517,1.43,-Math.PI/2);
  move('studio-workstation-406',7.34,7.25,Math.PI/2);
  move('studio-chair-407',8.28,7.25,-Math.PI/2);
  move('studio-rug-408',8,7.25,Math.PI/2);
  move('weights',8.45,8.78,Math.PI);
  move('gym-bench',8.45,7.11,Math.PI);
  move('exercise-mat',10.08,7.45);
}
