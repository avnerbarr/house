// Move the whole stair stack and its shelter together. Both variants align
// the new garden facade with the kitchen and keep the front wing fixed.
export function rearCourt(data,items,design){
  const {meta,rooms,walls,openings}=data;
  const find=list=>id=>list.find(v=>v.id===id);
  const room=find(rooms),wall=find(walls),door=find(openings),item=find(items);
  items.splice(items.indexOf(item('kitchen-cabinet-8')),1);
  const large=['J','M','O','Q','R','S'].includes(design),shift=large?3.95:1.5;
  const left=9.33-shift,right=11.53-shift,west=11.83-shift;
  const edge=design==='S'?2.8:large?3.5:3.3;
  const slide=p=>{p[0]-=shift};
  const moveWall=id=>{slide(wall(id).start);slide(wall(id).end)};
  const moveRoom=r=>{r.vertices.forEach(slide);slide(r.eye);slide(r.target)};
  const place=(id,x,z)=>{const p=item(id).position;p[0]=x;p[2]=z};
  meta.stairs.opening=[left,.3,right,3.6];
  for(const level of meta.levels)moveRoom(room(level+'-stairs'));
  for(const id of ['court-west','W49'])moveWall(id);
  meta.court=[west,.3,14.83,edge];
  Object.assign(room('court'),{floorMaterial:'deck',vertices:[[west,.3],[14.83,.3],[14.83,edge],[west,edge]],
    eye:[13.86,edge-.41],target:[west+.74,1.38],targetHeight:1.27});
  const seat=(source,id,x,z,rotationY)=>items.push({...item(source),roomId:'court',id,position:[x,0,z],rotationY});
  if(large){
    seat('deck-sofa-31','inner-court-settee',9.6,.89,0);
    seat('deck-sofa-32','inner-court-chair',8.53,2.16,Math.PI/2);
    seat('deck-table-34','inner-court-coffee',9.93,1.98,Math.PI/2);
    seat('deck-plant-35','inner-court-fern',11.35,.69,0);
  }else{
    seat('deck-sofa-32','inner-court-chair',11.12,1.25,.55);
    seat('living-round-5','inner-court-coffee',11.83,2.08,0);
  }
  for(const level of ['ground','upper']){
    const glass=wall(level+'-glass');
    glass.start=[west,edge+.05];glass.end[1]=edge+.05;
    wall(level+'-return').end[1]=edge;
    const panel=door(level+'-court-glass');
    Object.assign(panel,{offset:.06,width:14.83-west-.12,foldAway:true,stackAt:'end'});
    Object.assign(door(level+'-court-view'),{width:edge-.46,foldAway:true,stackAt:'start'});
  }
  const hall=room('hall'),boundary=Math.min(right,9.25);
  if(large){
    hall.vertices[0][0]=boundary;
    hall.vertices.push([9.25,4.8],[boundary,4.8]);
  }else hall.vertices.splice(1,1,[west,3.6],[west,3.4],[14.93,3.4]);
  const lounge=room('lounge');
  lounge.vertices[0]=[west,edge+.1];lounge.vertices[1][1]=edge+.1;
  lounge.vertices.at(-1)[0]=west;

  // Move the deck, slider and chairs beyond the old seating area.
  wall('W01').start[0]=wall('W21').start[0]=0;
  for(const id of ['W02','W22']){
    const w=wall(id);w.start[0]=w.end[0]=.15;w.thickness=.3;
  }
  wall('W02').end[1]=3.1;
  walls.splice(walls.indexOf(wall('W03')),1);
  const deck=room('deck');
  for(const p of [...deck.vertices,deck.eye,deck.target])p[0]-=3.949;
  for(const i of items)if(i.roomId==='deck')i.position[0]-=3.949;
  meta.trees.find(p=>p[0]===-3.8)[0]=-6.55;
  for(const roof of Object.values(meta.roofs)){
    roof[0][0]=0;roof.at(-1)[0]=0;
  }
  const living=room('living');
  living.vertices=[[.3,.3],[left,.3],[left,3.6],[boundary,3.6],[boundary,4.8],[6,4.8],[6,4.1],[4.2375,4.1],[4.2375,3.1],[.3,3.1]];
  living.eye=[.83,1.54];living.target=[left+1,2.18];
  living.rooflight=[left+.19,1.29,right-.25,2.32];
  const center=large?3.26:4.25;
  for(const i of items)if(i.roomId==='living')i.position[0]+=center-7.04;
  if(large)place('living-art-67',4.68,.323);
  place('living-plant-7',.91,.7);place('stair-plant',left-.45,1.42);
  item('living-sofa-3').position[2]=1.54;
  place('living-sofa-2',center,2.61);
  place('living-rug-1',center,1.72);item('living-rug-1').dimensions[2]=2.66;
  place('living-round-5',center,1.58);
  if(!large){
    items.push({...item('living-sofa-3'),id:'garden-armchair',rotationY:-Math.PI/2,position:[6.36,0,1.81]});
  }

  // Keep the study window on an outside wall as the living void moves behind it.
  Object.assign(door('study-window'),{wallId:'W24',offset:.1,width:1.65});
  wall('terrace-front').end[0]=2.45;
  openings.splice(openings.indexOf(door('terrace-slider')),1);
  meta.void=[[.3,.3],[.3,2.54],[left,2.54]];
  meta.atriumRail=[[2.45,2.52],[left-.02,2.52],[left-.02,3.6]];
  const bend=large?3.57:left-1.2;
  wall('W29').end[0]=bend;
  wall('W31').start[0]=wall('W31').end[0]=bend-.05;
  wall('bed-return').start[0]=bend-.1;
  room('bed2').vertices[1][0]=room('bed2').vertices[2][0]=bend-.1;
  const landing=room('landing');
  landing.vertices=[[2.45,2.54],[left,2.54],[left,3.6],[west,3.6],[west,4.8],[bend,4.8],[bend,3.84],[2.45,3.84]];
  landing.eye=[left-.55,3.21];landing.target=[left-2,1.4];
  if(large){
    // Run the partition straight through instead of leaving a 51 cm recess.
    wall('bed-return').start[0]=3.57;
    room('bed2').vertices.splice(0,3,[3.57,4.9]);
    walls.splice(walls.indexOf(wall('W31')),1);
    Object.assign(door('O20'),{wallId:'bed-return',offset:.83});
    room('bed2').eye=[5,5.82];
    place('bed2-cabinet-46',3.84,6.16);
  }
  place('lounge-lamp-411',17.95,3.4);
  place('bed2-desk-182',6.1,5.22);
  place('bed2-chair-183',6.1,5.95);
  place('bed2-rug-184',6.1,6.13);
  meta.solarRows[0][2]=large?5:7;

  moveRoom(room('mamad'));
  for(const id of ['mamad-back','mamad-entry','shelter-side'])moveWall(id);
  const {full,reduced}=meta.basementOptions;
  full.slice(1,7).forEach(slide);reduced.forEach(slide);
  const basement=room('open-basement');
  slide(basement.eye);slide(basement.target);
  if(meta.smallBasement){
    for(const w of walls)if(w.id.startsWith('limit-'))moveWall(w.id);
    basement.lights.forEach(slide);
  }else{
    delete meta.daylightPanels.deck;
    meta.daylightPanels.court=large?[10.35,2.58,11.86,3.22]:[10.55,2.55,11.98,3.13];
    place('treadmill',15.79,6.67);place('weights',17.68,7.76);
    place('gym-bench',17.11,6.27);place('exercise-mat',18.43,6.13);
    place('billiards',12.76,5.25);
    basement.lights=[[2,5],[7,5],[11,2],[13,4],[16,4],[17,6],[19,2],[22,2]];
  }
}
