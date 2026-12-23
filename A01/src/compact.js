// Option C builds on Olive Court. The stair core and inner courtyard stay put.
export function compact(data,items){
  basementStudy(data);
  const {rooms,walls,openings}=data;
  const find=list=>id=>list.find(o=>o.id===id);
  const room=find(rooms),wall=find(walls),opening=find(openings),item=find(items);
  data.meta.tropical=true;
  data.meta.cypresses=[[-13.15,4.2,8.6],[-13.15,6.8,7.6],[-12.75,10.95,8.1],
    [-5.15,1.08,7.2],[-3.34,11.38,7.6],[2.07,11.4,6.9],[8.62,11.42,7.8],
    [16.91,11.42,6.8],[21.77,11.45,7.8],[25.67,1.31,7.6],[29.23,3.52,8.3]];
  data.meta.flowerBeds=[[.42,2.91],[6.7,10.91]];
  // First panel centre, row centre and number of south-facing modules.
  data.meta.solarRows=[[1.56,4.97,8],[1.56,7.2,8],[17.37,3.28,5],[17.37,5.47,5]];
  Object.assign(room('porch'),{name:'Entrance courtyard',eye:[12.91,7.91],
    target:[14.25,5.68],targetHeight:1.12,focusHeight:1.05});

  Object.assign(room('court'),{name:'Tropical courtyard',focusHeight:2.2,eye:[12.15,2.47],target:[13.53,1.35],targetHeight:1.8});
  const rect=(x,z,a,b)=>[[x,z],[a,z],[a,b],[x,b]];
  function door(id,wallId,offset,width,swingDirection){
    openings.push({id,wallId,type:'door',offset,width,height:2.16,sillHeight:0,swingDirection});
  }
  function place(id,roomId,builder,x,z,dimensions,material,rotationY=0){
    items.push({id,roomId,builder,position:[x,0,z],dimensions,rotationY,
      style:{material,wardrobe:builder==='cabinet'&&roomId!=='kitchen'}});
  }

  // Continue the kitchen floor through the former window seat to the stair wall.
  const seam=[[4.65,5.03],[4.65,5.6],[6.74,5.6]];
  Object.assign(room('kitchen'),{
    vertices:[[.3,5.03],...seam,[6.74,9.2],[.3,9.2]],eye:[4.66,5.18],target:[4.32,8.82],
    targetHeight:1.32,lights:[[3.14,6.82],[1.6,7.88],[5.45,7.38]]
  });
  const living=room('living');
  living.vertices=[...living.vertices.slice(0,6),...seam.slice().reverse(),[4.2375,5.03]];
  items.splice(items.indexOf(item('pantry')),1);
  item('kitchen-cabinet-186').dimensions[1]=2.44;
  for(const id of ['kitchen-island-11','kitchen-stool-12','kitchen-stool-13'])
    item(id).position[0]+=.23;
  Object.assign(opening('O03'),{offset:5.29,width:1.22,sillHeight:.96,height:1.29});
  place('window-drawers','kitchen','cabinet',5.96,8.89,[1.54,.91,.6],'oak',Math.PI);
  place('prep-station','kitchen','cabinet',6.43,7.66,[1.82,.91,.6],'oak',-Math.PI/2);
  place('tall-pantry','kitchen','cabinet',6.43,6.19,[1.08,2.44,.6],'oak',-Math.PI/2);
  Object.assign(item('window-drawers').style,{drawers:true,blind:.67});
  item('prep-station').style.upper=true;
  item('tall-pantry').style.tall=true;
  item('kitchen-cabinet-9').style.hoodUnits=true;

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

  // Align the office with the balcony edge and extend the overlook.
  // The living-room void also controls the slab cut, rail and walking bounds.
  const overlook=data.meta.void[2];
  overlook[0]=8.53;
  const [edge,front]=overlook;
  landing.vertices.splice(2,3,[edge,front],[11.83,front]);
  landing.eye=[7.55,4.19];
  landing.target=[6.58,1.85];
  landing.targetHeight=-1.55;
  data.meta.atriumRail=[...data.meta.void.slice(1),[edge,.3]];
  wall('W49').end[1]=front;
  Object.assign(room('bed3'),{vertices:rect(edge,.3,11.53,front),
    eye:[9.31,2.81],target:[10.11,.83]});
  // The extra strip of open ceiling crosses the dining floor finish.
  room('dining').ceilingVertices=[[edge,.3],...room('dining').vertices.slice(1),
    [8.03,front],[edge,front]];
  function refit(id,x,z,w,d,angle=0){
    const part=item(id);
    part.position=[x,0,z];
    part.dimensions=[w,part.dimensions[1],d];
    part.rotationY=angle;
  }
  refit('studio-workstation-406',10.08,.81,2.08,.9);
  refit('studio-chair-407',10.08,1.71,.56,.54,Math.PI);
  refit('studio-rug-408',10.08,1.48,2.42,1.94);
  items.splice(items.indexOf(item('studio-bookcase-409')),1);

  // Reuse the guest suite door and skylight. Keep the shared shower room.
  for(let i=items.length-1;i>=0;i--)if(items[i].roomId==='dressing')items.splice(i,1);
  Object.assign(room('dressing'),{id:'guest-bath',name:'Guest en suite',floorMaterial:'tile',
    eye:[21.22,2.24],target:[22.95,.86],targetHeight:1.04,lights:[[21.14,1.24],[23.44,1.38]]});
  opening('dressing-door').id='guest-bath-door';
  place('suite-vanity','guest-bath','basin',21.28,.62,[1.46,.9,.58],'oak');
  place('suite-toilet','guest-bath','toilet',22.51,.68,[.42,.8,.69],'white');
  place('guest-shower','guest-bath','shower',23.54,1.14,[1.1,2.12,1.6],'white',Math.PI);

  data.materials.marble={color:'#fffaf3',roughness:.44,texture:'marble'};
  for(const id of ['bath','guest-wc','shower','guest-bath']){
    room(id).floorMaterial='marble';
    for(const i of items.filter(i=>i.roomId===id&&i.builder==='basin')){
      i.style.wallGap=i.position[2]-i.dimensions[2]/2-.3;
      i.style.marble=true;
    }
  }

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
  wall('W17').end=[17.55,2.19];
  wall('wardrobe-end').end[1]=2.14;
  wall('W16').start[1]=2.24;
  room('guest-wc').vertices=rect(14.93,.3,17.45,2.14);
  // Move the full slider toward the entrance deck. Carry the wider
  // passage through the dining threshold without a projecting wall end.
  const hall=room('hall'),porch=room('porch'),slider=wall('W07');
  hall.clearWidth=1.25;
  const inner=hall.vertices[0][1]+hall.clearWidth,outer=inner+slider.thickness;
  const shift=outer-porch.vertices[0][1];
  hall.vertices[2][1]=hall.vertices[3][1]=2.24;
  hall.vertices[4][1]=hall.vertices[5][1]=inner;
  hall.eye=[12.18,inner-hall.clearWidth/2];
  hall.target=[16.2,hall.eye[1]];
  hall.targetHeight=1.36;
  porch.vertices[0][1]=porch.vertices[1][1]=outer;
  slider.start[1]=slider.end[1]=inner+slider.thickness/2;
  wall('W06').start[1]=wall('W08').start[1]=outer;
  wall('W16').end[1]=inner;
  for(const id of ['O04','O05'])opening(id).offset-=shift;
  opening('O07').width-=shift;
  living.vertices.splice(3,1,[11.83,3.79],[11.83,inner],[11.53,inner]);
  data.meta.entryBedZ=outer+1.23+.60;

  // End the partition at the WC so the former dressing area opens fully
  // into the bedroom. The large walk-in provides the suite's storage.
  room('master').vertices=[[16.3567,2.24],[17.55,2.24],[17.55,.3],[20.95,.3],
    [20.95,6.82],[16.54,6.82],[16.54,inner],[16.3567,inner]];
  // Centre the workstation on the rear wall, clear of both suite doors.
  place('master-workstation','master','workstation',19.25,.75,[2.1,1.51,.8],'walnut');
  place('master-chair','master','chair',19.25,1.56,[.56,.9,.54],'green',Math.PI);
  room('master').lights=[[19.25,1.28],[18.7,4.26]];
  items.splice(items.indexOf(item('closet-cabinet-382')),1);

  // Keep the bedroom connection private. Preserve the service bay as
  // a raised window that could become the future flat's entrance.
  Object.assign(room('closet'),{name:'Walk-in closet',floorMaterial:'oak',
    eye:[22.2,5.55],target:[23.48,4.38],targetHeight:1.35});
  Object.assign(opening('service-door'),{id:'closet-window',type:'window',
    swingDirection:null,sillHeight:1.15,height:1.19});
  opening('laundry-light').id='closet-light';
  place('closet-rail','closet','cabinet',22.59,4.02,[3.02,2.5,.6],'oak');
  place('closet-return','closet','cabinet',23.82,5.58,[2.38,2.5,.6],'oak',-Math.PI/2);
  place('closet-drawers','closet','cabinet',22.44,6.54,[2.02,.85,.5],'walnut',Math.PI);
  place('closet-runner','closet','rug',22.77,5.32,[1.15,.012,1.32],'rug');

  // Enclose the recess beside the stair foot, keeping the landing clear.
  const basement=room('open-basement');
  const corner=basement.vertices.findIndex(([x,z])=>x===15.94&&z===9.2);
  basement.vertices.splice(corner,1,[12.85,6.82],[12.85,9.2]);
  rooms.push({id:'laundry',level:'basement',name:'Laundry',outside:false,
    vertices:rect(12.95,6.92,15.94,9.2),floorMaterial:'tile',
    eye:[14.25,8.37],target:[14.28,7.22],targetHeight:1.05});
  for(const [id,start,end] of [
    ['laundry-entry',[12.9,6.92],[12.9,9.2]],
    ['laundry-back',[12.85,6.87],[15.94,6.87]]
  ])walls.push({id,start,end,level:'basement',type:'interior',
    thickness:.1,height:data.meta.defaultCeilingHeight});
  door('laundry-door','laundry-entry',1.1,1,'end-');
  for(const [id,x,z] of [['laundry-0',13.34,7.29],['laundry-1',14.03,7.29],
    ['wash-basin',15.13,7.26],['laundry-shelf',15.64,8.43]]){
    Object.assign(item(id),{roomId:'laundry',position:[x,0,z]});
  }
  item('laundry-shelf').dimensions=[1.4,.9,.54];

  // Keep the stair approach and cross-aisle between the gym and lounge open.
  Object.assign(basement,{eye:[11.4,5.2],target:[18.8,3.1],targetHeight:.95});
  place('billiards',basement.id,'billiards',21.85,3.56,[2.54,.82,1.42],'green',Math.PI/2);
  place('ping-pong',basement.id,'ping-pong',17.85,3.76,[1.525,.76,2.74],'blue');
  place('treadmill',basement.id,'treadmill',6.52,1.54,[.9,1.38,1.98],'black');
  place('weights',basement.id,'weights',9.05,.66,[1.65,.89,.56],'metal');
  place('gym-bench',basement.id,'gym-bench',9.05,2.48,[.46,.5,1.48],'black');
  place('exercise-mat',basement.id,'rug',10.87,2.42,[.76,.012,1.91],'sage');

  place('media-console',basement.id,'tv',.59,6.65,[2.45,1.78,.48],'walnut',Math.PI/2);
  place('media-sofa',basement.id,'sofa',3.51,6.65,[2.64,.91,.97],'green',-Math.PI/2);
  place('media-rug',basement.id,'rug',2.39,6.65,[2.44,.012,3.1],'rug');
  place('media-table',basement.id,'round',2.13,6.65,[.8,.39,.8],'oak');
  place('play-mat',basement.id,'rug',5.43,7.73,[2.27,.012,2.82],'sand');
  place('play-tent',basement.id,'play-tent',5.06,8.55,[1.34,1.43,1.18],'clay',Math.PI);
  place('blocks',basement.id,'blocks',5.91,6.88,[.99,.58,.64],'oak');

  // Keep the foyer wall and the approach to the stairs clear.
  items.splice(items.indexOf(item('entry-art-405')),1);

  // The entry shares one continuous slab opening with the stairwell.
  // The landing's edge is 60 mm forward of the stair threshold.
  const partitions=new Set(['W32','W33','W34','W35']);
  for(const list of [openings,walls,items,rooms]){
    for(let i=list.length-1;i>=0;i--){
      const o=list[i];
      if(o.id==='mainbath'||o.roomId==='mainbath'||partitions.has(o.id)||partitions.has(o.wallId))
        list.splice(i,1);
    }
  }
  const [,,stairEdge,rear]=data.meta.stairs.opening;
  data.meta.entryVoid=[stairEdge,wall('W23').start[1],room('entry').vertices[1][0],rear];
  Object.assign(room('entry'),{name:'Double-height entrance',openToAbove:true,
    eye:[10.36,5.7],target:[10.49,8.46],targetHeight:3.96});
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
