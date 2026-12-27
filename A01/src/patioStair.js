// I uses the H shell and both front layouts. Stack the flights beside the court.
export function patioStair(data,items){
  const {meta,rooms,openings}=data;
  const room=id=>rooms.find(r=>r.id===id);
  const wall=id=>data.walls.find(w=>w.id===id);
  const door=id=>openings.find(o=>o.id===id);
  const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
  const small=meta.smallBasement;
  meta.stairs={opening:[9.33,.3,11.53,3.6],run:2.2,count:8,reverse:true,patio:true};
  for(const level of meta.levels){
    const x=level==='upper'?9.88:10.98;
    Object.assign(room(level+'-stairs'),{vertices:rect(...meta.stairs.opening),eye:[x,4.23],target:[x,.85]});
    if(level!=='basement')Object.assign(door(level+'-court-view'),{sillHeight:.06,height:2.68});
  }
  // Close the old stair bay at the hall and carry the courtyard to the front wing.
  const removed=['entry-side','stair-end','upper-entry-side','upper-stair-end'];
  data.walls=data.walls.filter(w=>!removed.includes(w.id));
  data.openings=openings.filter(o=>!removed.includes(o.wallId));
  wall('W07').end[0]=17.34;
  wall('W08').start[1]=5.2;
  wall('W08').type='exterior';
  wall('W16').end[1]=5.2;
  for(const p of room('lounge').vertices)if(p[0]===17.34)p[0]=17.64;
  for(const i of items)if(i.id==='lounge-rug-78'||i.id==='lounge-sofa-79'){
    i.position[0]=18.96;
    i.dimensions[0]=Math.min(i.dimensions[0],2.56);
  }
  wall('W53').end[0]=17.64;
  Object.assign(wall('W52'),{start:[17.49,5.1],end:[17.49,6.82]});
  for(const [id,wallId] of [['hall-light','W07'],['landing-light','W53']])
    data.openings.push({...door('O32'),id,wallId,offset:5.76,width:2.1});
  room('hall').vertices.splice(4,3,[17.34,5.2]);
  room('porch').vertices=rect(9.55,5.5,17.34,9.7);
  room('drive').vertices.splice(5,3,[17.34,10.75]);
  meta.roofs.ground.splice(4,3,[17.34,5.5]);
  meta.roofs.upper.splice(4,3,[17.64,5.1]);
  meta.solarRows.splice(2,1);

  const living=room('living');
  living.vertices.splice(1,2,[9.33,.3],[9.33,3.6]);
  living.eye=[4.81,1.59];living.target=[10.42,2.18];living.targetHeight=2.5;
  living.rooflight=[9.52,1.29,11.28,2.32];
  meta.void[2][0]=9.33;
  meta.atriumRail=[[4.19,2.62],[9.31,2.62],[9.31,3.6]];
  for(const i of items.filter(i=>i.roomId==='living')){
    if(i.id==='living-art-67')i.position=[8.66,1,.323];
    else if(i.id!=='living-plant-7')i.position[0]-=.72;
  }
  items.push({...items.find(i=>i.id==='living-plant-7'),id:'stair-plant',position:[8.88,0,1.42]});
  // A 1.20 m bend around the stair leads into the existing bedroom passage.
  wall('W29').end[0]=8.13;
  Object.assign(wall('W31'),{start:[8.08,3.94],end:[8.08,4.8]});
  data.walls.push({...wall('W29'),id:'bed-return',start:[8.03,4.85],end:[9.25,4.85]},
    {...wall('W29'),id:'bed-jamb',start:[9.2,4.9],end:[9.2,5.1]});
  room('bed2').vertices=[[3.57,3.94],[8.03,3.94],[8.03,4.9],[9.15,4.9],[9.15,5.1],[9.25,5.1],[9.25,7.2],[3.57,7.2]];
  room('landing').vertices.splice(2,6,[9.33,2.64],[9.33,3.6],[11.83,3.6],[11.83,4.8],[8.13,4.8],[8.13,3.84]);

  // Shelter and landing share the same door and approach in both footprints.
  const hall=room('open-basement');
  Object.assign(room('mamad'),{vertices:rect(5.48,.3,9.08,3.65),eye:[8.26,3.14],target:[6.2,1]});
  Object.assign(wall('mamad-entry'),{start:[5.23,3.775],end:[9.33,3.775]});
  Object.assign(door('mamad-door'),{offset:2.63,swingDirection:'start+'});
  Object.assign(wall('mamad-back'),{start:[5.355,.3],end:[5.355,3.65]});
  data.walls.push({...wall('mamad-entry'),id:'shelter-side',start:[9.205,.3],end:[9.205,3.65]});
  const options=meta.basementOptions;
  options.reduced=[[5.48,3.9],[9.33,3.9],[9.33,3.6],[11.53,3.6],[11.53,5.1],[5.48,5.1]];
  options.full=[[.3,.3],[5.23,.3],[5.23,3.9],[9.33,3.9],[9.33,3.6],[11.53,3.6],[11.53,.3],
    [15.13,.3],[15.13,2.9],[17.6,2.9],[17.6,.3],[24.14,.3],[24.14,8.4],[20.54,8.4],[20.54,8.2],[14.94,8.2],[14.94,7.2],[.3,7.2]];
  hall.vertices=small?options.reduced:options.full;
  hall.eye=[10.92,4.47];hall.target=[8.22,4.47];
  if(small){
    data.walls=data.walls.filter(w=>!w.id.startsWith('limit-')&&!['W54','W55','basement-end','end-return'].includes(w.id));
    for(const [id,start,end] of [['north',[5.23,.15],[11.83,.15]],['east',[11.68,.3],[11.68,5.1]],
      ['west',[5.33,3.9],[5.33,5.1]],['south',[5.18,5.25],[11.83,5.25]]])
      data.walls.push({...wall('W05'),level:'basement',id:'limit-'+id,start,end});
    hall.lights=[[8,4.5],[10.5,4.5]];
    return;
  }
  wall('end-return').type='exterior';
  meta.daylightPanels.court=[12.08,2.82,14.58,3.38];
  hall.lights=[[2,1],[5.6,5.6],[8.8,5.6],[13,4],[16,4],[19,2],[19,6],[22,2]];
  for(const i of items){
    if(i.id==='billiards')i.position[0]=3.08;
    if(i.id.startsWith('media-'))i.position[0]+=3.58;
    if(i.roomId==='open-basement'&&i.id.startsWith('hall-')){
      i.position=[28.95-i.position[0],i.position[1],8.7-i.position[2]];
      i.rotationY+=Math.PI;
    }
  }
}
