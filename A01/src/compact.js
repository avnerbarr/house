// Option C builds on Olive Court. The outside walls, stair core and courtyard stay put.
export function compact(data,items){
  basementStudy(data);
  const {rooms,walls,openings}=data;
  const find=list=>id=>list.find(o=>o.id===id);
  const room=find(rooms),wall=find(walls),opening=find(openings),item=find(items);
  const rect=(x,z,a,b)=>[[x,z],[a,z],[a,b],[x,b]];
  function door(id,wallId,offset,width,swingDirection){
    openings.push({id,wallId,type:'door',offset,width,height:2.16,sillHeight:0,swingDirection});
  }
  function place(id,roomId,builder,x,z,dimensions,material,rotationY=0){
    items.push({id,roomId,builder,position:[x,0,z],dimensions,rotationY,
      style:{material,wardrobe:builder==='cabinet'}});
  }

  // Stop the corridor at the paired bedroom doors. Keep public access to
  // the garden terrace through the right half of the shortened slider.
  const landing=room('landing');
  landing.vertices[0][0]=landing.vertices.at(-1)[0]=2.45;
  room('bed1').vertices=[[.0167,3.54],[2.35,3.54],[2.35,4.64],[3.47,4.64],
    [3.47,8.74],[.3,8.74],[.3,4.54],[.0167,4.54]];
  wall('W29').start[0]=2.35;
  for(const id of ['O19','O20'])opening(id).offset-=2.05;
  walls.push({...wall('W29'),id:'study-return',start:[2.4,3.54],end:[2.4,4.54]});
  Object.assign(opening('terrace-slider'),{offset:2.77,width:1.66});
  openings.push({...opening('O17'),id:'study-window',wallId:'terrace-front',offset:.57,
    width:1.83,sillHeight:.92,height:1.45});
  for(const id of ['bed1-desk-179','bed1-chair-180','bed1-rug-181'])item(id).position[2]-=1.04;

  // Take 44 cm from the wider part of the landing, preserving 1.20 m clear.
  for(const id of ['W32','W49'])wall(id).end[1]=4.34;
  wall('W33').start[1]=wall('W33').end[1]=4.2909;
  room('bed3').vertices=rect(8.13,.3,11.53,4.2418);
  landing.vertices[3][1]=landing.vertices[4][1]=4.34;
  place('office-files','bed3','cabinet',10.38,4.02,[2,.85,.4],'walnut',Math.PI);

  // A low seating group under the court glazing faces the terrace.
  // Keep the full 1.20 m strip from z=4.45 to 5.65 clear of furniture.
  const lounge=room('lounge');
  lounge.name='Family lounge & library';
  lounge.vertices=[[11.83,2.9],[14.93,2.9],[14.93,2.8],[20.3,2.8],
    [20.3,6.82],[16.54,6.82],[16.54,5.65],[11.83,5.65]];
  lounge.eye=[15.93,4.96];
  lounge.target=[13.72,3.5];
  lounge.lights=[[13.78,3.9],[18.45,4.76]];
  rooms.splice(rooms.indexOf(room('studio')),1);
  Object.assign(item('reading-seat'),{roomId:'lounge',position:[13.96,0,3.38],
    rotationY:0,dimensions:[2.44,.8,.84],style:{material:'green'}});
  Object.assign(item('studio-plant-76'),{roomId:'lounge',position:[12.26,0,3.32]});
  place('court-rug','lounge','rug',13.9,3.76,[2.88,.012,1.31],'rug');
  place('court-table','lounge','round',14.04,4.15,[.52,.38,.52],'walnut');
  place('court-books','lounge','bookcase',15.66,3.05,[.89,1.62,.36],'oak');
  opening('shower-door').offset=1.36;

  // Shorten the primary suite lobby and use its depth for the WC.
  wall('W17').start=[14.93,2.19];
  wall('W17').end=[20.95,2.19];
  wall('wardrobe-end').end[1]=2.14;
  wall('W16').start[1]=2.24;
  room('guest-wc').vertices=rect(14.93,.3,17.45,2.14);
  room('hall').vertices[2][1]=room('hall').vertices[3][1]=2.24;
  room('master').vertices=[[16.3567,2.24],[20.95,2.24],[20.95,6.82],
    [16.54,6.82],[16.54,3.79],[16.3567,3.79]];
  door('dressing-suite','W17',3.85,.94,'start+');
  rooms.push({id:'walk-in',level:'ground',name:'Walk-in closet',vertices:rect(17.55,.3,20.95,2.14),
    eye:[19.52,1.68],target:[18.22,.56],floorMaterial:'oak',outside:false});
  item('closet-cabinet-382').roomId='walk-in';
  place('shoe-rack','walk-in','cabinet',17.78,1.53,[1.02,.88,.39],'oak',Math.PI/2);

  // Retain the wide approach to the stair and fit coat storage behind the entry.
  items.splice(items.indexOf(item('entry-art-405')),1);
  place('coats','entry','cabinet',10.44,8.88,[1.94,2.4,.59],'oak',Math.PI);
  room('entry').eye=[10.42,8.22];
}

// Spatial reservation only. The wall widths and fittings are schematic,
// not a specification for a protected enclosure.
function basementStudy({rooms,walls,openings,meta}){
  const open=rooms.find(r=>r.id==='open-basement');
  // The first flight stays in the original opening. The lower flight
  // turns along the wall, returning the unused strip to the open floor.
  const stairs=rooms.find(r=>r.id==='basement-stairs');
  const {opening:[left,start,right],run}=meta.stairs;
  const middle=(left+right)/2,turn=start+run,toe=middle+run;
  const rear=stairs.vertices[2][1];
  meta.stairs.wallReturn={toe,rear};
  stairs.vertices=[[left,start],[middle,start],[middle,turn],[toe,turn],[toe,rear],[left,rear]];
  stairs.eye=[toe+1.25,(turn+rear)/2];
  stairs.target=[middle,(turn+rear)/2];
  const notch=open.vertices.findIndex(([x,z])=>x===right&&z===rear);
  open.vertices.splice(notch,2,[toe,rear],[toe,turn],[middle,turn],[middle,start]);
  // Garden end, opposite the future street-side flat. Reuse the two
  // perimeter edges and reserve two new internal walls.
  const [x,z]=open.vertices[0];
  const a=x+3.6,b=z+3.35,t=.25;
  open.vertices.splice(0,1,[x,b+t],[a+t,b+t],[a+t,z]);
  rooms.push({id:'mamad',name:'Mamad (proposed)',level:'basement',outside:false,
    vertices:[[x,z],[a,z],[a,b],[x,b]],floorMaterial:'tile',
    eye:[3.12,2.89],target:[1.08,1.11]});
  for(const [id,start,end] of [
    ['entry',[a+t/2,z],[a+t/2,b]],
    ['south',[x,b+t/2],[a+t,b+t/2]]
  ])walls.push({id:'mamad-'+id,start,end,thickness:t,height:meta.defaultCeilingHeight,
    level:'basement',type:'interior'});
  openings.push({id:'mamad-door',wallId:'mamad-entry',offset:1.92,width:1,
    height:2.15,sillHeight:0,type:'door',swingDirection:'start-'});
}
