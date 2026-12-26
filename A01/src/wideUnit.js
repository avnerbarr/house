// F uses E's upper suite, site access and fittings. Dimensions are inside the perimeter.
export function wideUnit(data,items,keepCompact=false){
  const find=list=>id=>list.find(o=>o.id===id);
  const room=find(data.rooms),wall=find(data.walls),opening=find(data.openings),item=find(items);
  function move(id,x,z,rotationY=item(id).rotationY){
    const i=item(id);
    i.position=[x,i.position[1],z];
    i.rotationY=rotationY;
    return i;
  }
  const pi=Math.PI;
  if(!keepCompact)courtyardStairs(data,items,move);
  // The street is +X. Facing the house, +Z is left and the shared wall is at Z=0.
  wall('W10').end[1]=9.3;
  Object.assign(wall('W09'),{start:[17.34,9.45],end:[24.44,9.45]});
  Object.assign(wall('W08'),{start:[17.49,5.5],end:[17.49,9.3]});
  data.meta.roofs.ground.splice(2,1,[24.44,9.6],[17.34,9.6],[17.34,7.12]);

  wall('W17').end[0]=17.64;
  Object.assign(wall('wardrobe-end'),{start:[17.545,.3],end:[17.545,2.14],thickness:.19});
  if(keepCompact){
    // Join the wider apartment to C's original courtyard and entrance.
    wall('W08').start[1]=4.45;
    wall('W07').end[0]=17.64;
    Object.assign(wall('W16'),{start:[17.49,2.24],end:[17.49,4.15],thickness:.3});
    room('hall').vertices=[[11.83,2.9],[14.93,2.9],[14.93,2.24],[17.34,2.24],[17.34,4.15],[11.83,4.15]];
    room('porch').vertices=[[11.83,4.45],[17.34,4.45],[17.34,7.12],[13.0297,7.12],[13.0297,9.5],[11.83,9.5]];
    openDining(data,items);
  }else{
    // Carry a 1.30 m passage past the stair foot into the courtyard hall.
    Object.assign(wall('W07'),{start:[11.53,5.35],end:[17.64,5.35]});
    Object.assign(wall('W16'),{start:[17.49,2.24],end:[17.49,5.2],thickness:.3});
    Object.assign(room('hall'),{vertices:[[11.83,2.9],[14.93,2.9],[14.93,2.24],[17.34,2.24],
      [17.34,5.2],[11.83,5.2]],clearWidth:1.3,eye:[12.54,4.53],target:[16.23,3.53]});
    // Enter from the patio beside the stair landing. Keep the open leaf away from the stairs.
    wall('W06').start[1]=5.5;
    Object.assign(opening('O04'),{offset:.17,width:1.06,height:2.3,swingDirection:'end+'});
    Object.assign(opening('O05'),{offset:1.3,width:.3,height:2.15,sillHeight:.15});
    move('entry-rug-404',10.38,7.95);
    Object.assign(room('entry'),{eye:[10.82,6.23],target:[10.51,2.71],targetHeight:1.35});
    data.meta.entryBedZ=7.33;
    data.meta.entryBenchShift=2.45;
    Object.assign(room('porch'),{vertices:[[11.83,5.5],[17.34,5.5],[17.34,7.12],[16.16,7.12],
      [16.16,9.5],[11.83,9.5]],eye:[13.26,6.23],target:[10.75,6.19]});

    // Put the reading nook on the patio side and keep the inner gallery clear.
    move('reading-seat',14.57,5.2,pi);
    move('court-rug',14.65,4.96);
    move('court-table',14.57,4.48);
    move('court-books',16.3,5.18,-pi/2);
    move('studio-plant-76',16.04,4.45).dimensions=[.44,1.3,.44];
    Object.assign(room('lounge'),{eye:[12.55,4.08],target:[15.55,4.51]});
  }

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
  Object.assign(opening('O07'),{offset:keepCompact?2.15:1.1,width:1.87,sillHeight:.9,height:1.4});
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
    [11.83,2.9],[11.83,5.2],[right,5.2],[right,5.6],[4.65,5.6],[4.65,5.03],[4.2375,5.03]];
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

// G keeps the stairs, entrance void and terraces of C.
function openDining(data,items){
  const {meta,rooms,walls}=data;
  const room=id=>rooms.find(r=>r.id===id);
  const wall=id=>walls.find(w=>w.id===id);
  const office=room('bed3');
  const [edge,front]=office.vertices[2];
  meta.void[2]=[edge,front];
  meta.atriumRail=meta.void.slice(1).map(([x,z])=>[x,z-.02]); // Keep the 40 mm guard inside the void.
  const dining=room('dining');
  Object.assign(dining,{openToAbove:true,rooflight:office.rooflight});
  delete dining.ceilingVertices;
  rooms.splice(rooms.indexOf(office),1);

  // W29 carries both bedroom doors. Keep the turn at the stairs wider.
  const landing=room('landing');
  landing.clearWidth=1.2;
  landing.vertices=[[2.45,front],[4.19,front],[edge,front],[11.83,front],[11.83,5.54],
    [9.43,5.54],[9.43,5.6],[6.84,5.6],[6.84,4.74],[2.45,4.74]];
  wall('W29').start[1]=wall('W29').end[1]=4.79;
  wall('study-return').end[1]=4.74;
  for(const id of ['W30','W31'])wall(id).start[1]=4.84;
  for(const id of ['bed1','bed2'])for(const v of room(id).vertices)if(v[1]===4.64)v[1]=4.84;
  for(const id of ['bed2-desk-182','bed2-chair-183','bed2-rug-184']){
    const item=items.find(i=>i.id===id);
    item.position[2]+=.2;
  }

  // Return the window bay to the oak living floor, keeping the island and appliance run.
  for(let i=items.length-1;i>=0;i--){
    if(items[i].roomId==='bed3'||['window-drawers','prep-station','tall-pantry'].includes(items[i].id))
      items.splice(i,1);
  }
  const kitchen=room('kitchen');
  kitchen.vertices=[[.3,5.03],[4.65,5.03],[4.65,5.6],[5.18,5.6],[5.18,9.2],[.3,9.2]];
  kitchen.lights[2]=[4.67,7.38];
  room('living').vertices.splice(8,1,[6.74,9.2],[5.18,9.2],[5.18,5.6]);
}
