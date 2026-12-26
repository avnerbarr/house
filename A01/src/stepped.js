import {lot} from './plot.js';
// H uses G's stair bay within the stepped envelope. The rear wing starts at 7.50 m, the street wing 8.70 m.
export function stepped(data,items){
  const {meta,rooms,walls,openings}=data;
  const find=list=>id=>list.find(o=>o.id===id);
  const room=find(rooms),wall=find(walls),door=find(openings),item=find(items);
  const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
  function set(id,vertices,eye,target){
    Object.assign(room(id),{vertices,eye,target});
  }
  function line(id,x,z,u,v){
    Object.assign(wall(id),{start:[x,z],end:[u,v]});
  }
  function move(id,x,z,width){
    const i=item(id);
    i.position=[x,i.position[1],z];
    if(width)i.dimensions[0]=width;
  }
  const remove=['unit-return','entry-rug-404','hall-bookcase-400','hall-cabinet-402','hall-art-403','prep-station','window-drawers','tall-pantry','seat-1-3','seat--1-3'];
  for(let i=items.length-1;i>=0;i--)
    if(items[i].roomId==='bed3'||remove.includes(items[i].id))items.splice(i,1);
  rooms.splice(rooms.indexOf(room('bed3')),1);
  meta.stepped=true;
  const [origin,front,rear,end]=lot;
  meta.lot=lot;
  meta.site=[rear[0],0,origin[0],front[1]];
  meta.boundary.vehicle=[7.42,4.62];
  const sideAt=x=>rear[1]+(x-rear[0])*(front[1]-rear[1])/(front[0]-rear[0]);
  for(const list of [meta.trees,meta.cypresses])for(const p of list)p[1]=Math.min(p[1],sideAt(p[0])-.76);
  set('pool',[[-13.6,1.52],[-10.1,1.52],[-10.1,7.05],[-8.83,7.05],[-8.83,8.74],[-13.6,8.74]],
    [-11.77,8.18],[-11.77,2]);
  for(const p of [...meta.trees,...meta.cypresses])if(p[0]<-12)p[0]=-15.1;
  room('drive').vertices.splice(1,4,[29.98,4.18],[29.56,12.22],[23.55,11.98],[23.55,10.75]);
  for(const i of items)if(i.builder==='car')i.position[0]=27.32;
  meta.roofs.ground=[[3.89,0],[24.44,0],[24.44,8.7],[17.34,8.7],[17.34,7.12],[16.24,7.12],
    [16.24,5.95],[13.45,5.95],[13.45,8.32],[11.53,8.32],[11.53,7.86],[4.24,7.86],[4.24,7.5],
    [-1.6667,7.5],[-1.6667,4.8168],[-.2833,4.8168],[-.2833,2.54],[3.89,2.54]];
  meta.roofs.upper=[[3.89,0],[24.44,0],[24.44,7.12],[16.24,7.12],[16.24,5.95],[11.83,5.95],
    [11.83,7.5],[-.2833,7.5],[-.2833,2.54],[3.89,2.54]];
  meta.solarRows=[[1.56,3.91,8],[1.56,6.14,8],...meta.solarRows.slice(2)];
  line('W09',17.34,8.55,24.44,8.55);
  wall('W10').end[1]=wall('W08').end[1]=8.4;
  Object.assign(door('O07'),{offset:.78,width:1.82});
  for(const p of room('drive').vertices)if(p[1]===9.6)p[1]=8.7;
  for(const p of room('unit-living').vertices)if(p[1]===9.3)p[1]=8.4;
  room('unit-living').lights[1][1]=6.8;
  move('unit-tv',21.36,8.16);
  move('unit-sofa',21.36,6.55);
  move('unit-coffee',21.36,7.48);
  move('unit-rug',21.36,7.25);
  item('unit-rug').dimensions[2]=2.15;

  // The returns preserve H’s three ground-floor extensions.
  function outside(id,x,z,u,v){
    walls.push({...wall('W05'),id,start:[x,z],end:[u,v]});
  }
  outside('garden-side',0,7.35,4.24,7.35);
  outside('kitchen-step',4.39,7.2,4.39,7.56);
  line('W05',4.24,7.71,11.53,7.71);
  door('O03').offset=1.05;
  outside('entry-step',11.68,7.56,11.68,8.02);
  outside('entry-side',11.53,8.17,13.45,8.17);
  line('W06',13.3,5.5,13.3,8.02);
  line('W07',13.15,5.35,17.64,5.35);
  // Enter straight across from the inner court, with a clear line of sight through the hall.
  Object.assign(door('O04'),{wallId:'entry-side',offset:.39,swingDirection:'end-'});
  Object.assign(door('O05'),{offset:.055,width:.26});
  door('O06').offset=.44;
  set('entry',[[9.43,5.2],[13.15,5.2],[13.15,8.02],[11.83,8.02],[11.83,7.56],[9.43,7.56]],
    [12.45,7.35],[12.45,1.72]);
  set('porch',[[13.45,5.5],[17.34,5.5],[17.34,7.12],[16.16,7.12],[16.16,9.5],[11.53,9.5],
    [11.53,8.32],[13.45,8.32]],[12.45,9.14],[12.45,2.1]);
  meta.entryBedX=15.35;
  meta.entryBenchShift=1.17;
  meta.court=[11.83,.3,14.83,3.5];
  set('court',rect(...meta.court),[12.32,3.05],[13.52,1.42]);
  line('court-west',11.68,.3,11.68,3.6);
  line('W49',11.68,.3,11.68,3.6);
  for(const level of ['ground','upper']){
    line(level+'-glass',11.83,3.55,14.93,3.55);
    line(level+'-return',14.88,.3,14.88,3.5);
    door(level+'-court-view').width=3.04;
  }
  line('wardrobe-end',17.49,.3,17.49,3.1);
  wall('wardrobe-end').thickness=.3;
  line('W17',14.93,3.15,17.64,3.15);
  line('W16',17.49,3.2,17.49,5.2);
  set('guest-wc',rect(14.93,.3,17.34,3.1),[15.54,2.05],[16.71,.74]);
  move('guest-toilet',16.97,1.12);
  set('hall',[[11.83,3.6],[14.93,3.6],[14.93,3.2],[17.34,3.2],[17.34,5.2],[11.83,5.2]],
    [13.42,4],[18.82,4]);
  room('hall').clearWidth=1.6;
  openings.push({...door('wc-door'),id:'unit-link',wallId:'W16',offset:.35,width:.9,swingDirection:'end-'});

  wall('W02').end[1]=2.8;
  line('W03',0,2.95,4.2375,2.95);
  line('W04',.15,3.1,.15,7.2);
  Object.assign(door('O01'),{type:'window',width:2.3,sillHeight:1.02,height:1.33});
  delete door('O01').stackAt;
  door('O02').width=2.9;
  set('deck',rect(0,.2,3.949,2.8),[3.42,2.31],[1,1.4]);
  move('deck-sofa-31',2.27,1.5);
  move('deck-sofa-32',.61,1);
  move('deck-sofa-33',.61,2);
  move('deck-table-34',1.44,1.5);
  move('deck-plant-35',2.98,.57);
  // The lounge keeps the garden slider. The former north slider is glazing over the counter.
  set('living',[[.3,3.1],[4.2375,3.1],[4.2375,3.9],[6.74,3.9],[6.74,7.56],
    [4.54,7.56],[4.54,7.2],[.3,7.2]],[5.62,4.53],[2.47,4.89]);
  delete room('living').openToAbove;
  room('living').lights=[[2.24,4.86],[5.42,5.67]];
  move('living-tv-6',2.42,3.35);
  move('living-rug-1',2.92,5.31);
  move('living-sofa-2',2.63,6.44);
  move('living-sofa-3',4.45,5.29);
  item('living-sofa-3').rotationY=-Math.PI/2;
  move('living-round-5',2.68,5.16);
  move('living-plant-7',6.15,6.86);
  move('living-art-66',1.17,3.123);
  move('living-art-67',6.717,5.28);
  set('kitchen',rect(4.2375,.3,8.48,3.9),[7.92,3.19],[5.22,1.1]);
  room('kitchen').openToAbove=true;
  delete room('kitchen').lights;
  move('kitchen-cabinet-8',4.55,1.92,1.68);
  move('kitchen-cabinet-9',6.93,.61);
  move('kitchen-hob-16',6.82,.61);
  move('kitchen-cabinet-10',4.68,.69,.78);
  move('kitchen-cabinet-186',5.32,.65,.48);
  for(const id of ['kitchen-cabinet-9','kitchen-hob-16','kitchen-cabinet-10','kitchen-cabinet-186'])
    item(id).rotationY=0;
  move('kitchen-island-11',6.87,2.32,1.98);
  item('kitchen-island-11').rotationY=Math.PI;
  move('kitchen-stool-12',6.08,2.99);
  move('kitchen-stool-13',6.61,2.99);
  for(const id of ['kitchen-stool-12','kitchen-stool-13'])item(id).rotationY=Math.PI;
  set('dining',[[8.48,.3],[11.53,.3],[11.53,3.6],[11.83,3.6],[11.83,5.2],[9.43,5.2],
    [9.43,3.9],[8.48,3.9]],[10.58,3.65],[9.98,1.41]);
  Object.assign(room('dining'),{name:'Dining for six',openToAbove:true,rooflight:room('upper-stairs').rooflight});
  delete room('upper-stairs').rooflight;
  delete room('upper-stairs').lights;
  meta.diningCenter=[10,1.52];
  move('kitchen-table-187',10,1.52,1.92);
  item('kitchen-table-187').rotationY=0;
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const id='seat-'+s+'-'+j;
    move(id,9.36+j*.64,1.52+s*.83);
    item(id).rotationY=s===1?Math.PI:0;
  }

  // Keep G's 2.59 m stair width and approach. H's shallower wing has a 2.20 m run.
  meta.stairs={opening:[6.84,3.9,9.43,7.2],run:2.2,count:8};
  line('W13',6.79,3.9,6.79,7.56);
  for(const level of meta.levels){
    const x=level==='upper'?7.49:8.78;
    set(level+'-stairs',rect(...meta.stairs.opening),[x,3.19],[x,6.45]);
  }
  outside('stair-back',6.84,7.38,9.43,7.38);
  Object.assign(wall('stair-back'),{type:'interior',thickness:.36});
  meta.entryVoid=[9.43,5.2,11.53,7.2];
  meta.void=[[4.19,.3],[4.19,2.64],[11.53,2.64]];
  meta.atriumRail=[[4.19,2.62],[11.53,2.62]];
  line('W23',11.68,5.2,11.68,7.2);
  line('W28',6.84,7.35,11.83,7.35);
  line('W26',-.2833,7.35,6.84,7.35);
  walls.splice(walls.indexOf(wall('W27')),1);
  door('O34').width=1.48;
  wall('W25').end[1]=7.2;
  door('O16').offset=.22;
  wall('W22').end[1]=2.54;
  door('O14').width=2.04;
  line('terrace-front',-.2833,2.59,4.19,2.59);
  wall('W24').start[1]=2.64;
  line('study-return',2.4,2.64,2.4,3.84);
  line('W29',2.35,3.89,6.84,3.89);
  line('W30',3.52,3.94,3.52,7.2);
  line('W31',6.79,3.94,6.79,7.2);
  set('landing',[[2.45,2.64],[4.19,2.64],[11.53,2.64],[11.53,3.6],[11.83,3.6],[11.83,5.2],
    [9.43,5.2],[9.43,3.9],[6.84,3.9],[6.84,3.84],[2.45,3.84]],[7.62,3.21],[6,1.2]);
  room('lounge').vertices[0][1]=room('lounge').vertices[1][1]=3.6;
  move('reading-seat',13.92,5.2,1.9);
  move('court-table',15.37,5.19);
  move('studio-plant-76',16.14,4.53);
  room('landing').clearWidth=1.2;
  set('balcony',rect(-1.6667,4.8168,-.2833,7.5),[-.95,6.64],[-1,5.2]);
  move('balcony-plant-55',-1.18,7.06);
  set('bed1',[[.0167,2.64],[2.35,2.64],[2.35,3.94],[3.47,3.94],[3.47,7.2],[.3,7.2],[.3,4.54],[.0167,4.54]],[2.74,4.22],[.75,6.1]);
  set('bed2',rect(3.57,3.94,6.74,7.2),[4.38,4.33],[6,6.38]);
  for(const i of items.filter(i=>['bed1','bed2'].includes(i.roomId))){
    if(i.builder==='cabinet'){i.position[2]=5.98;i.dimensions[0]=1.86}
    else i.position[2]-=i.builder==='bed'?1.43:i.roomId==='bed1'?.9:.7;
  }

  // Keep the basement inside the ground contour, including the courtyard recess.
  data.walls=walls.filter(w=>w.level!=='basement');
  function below(id,x,z,u,v,thickness=.3,type='exterior'){
    data.walls.push({id,level:'basement',start:[x,z],end:[u,v],thickness,type,height:meta.defaultCeilingHeight});
  }
  below('W36',3.95,.15,11.83,.15);
  below('rear-return',4.1,.3,4.1,3.55);
  below('rear-step',0,3.7,4.25,3.7);
  below('W37',.15,3.85,.15,7.2);
  below('W41',0,7.35,11.83,7.35);
  below('porch-return',11.68,5.5,11.68,7.2);
  below('passage',11.53,5.35,17.64,5.35);
  below('court-left',11.68,.3,11.68,3.6);
  below('court-link',11.83,3.45,14.83,3.45);
  below('court-right',14.98,.3,14.98,3.6);
  below('front-north',14.83,.15,24.44,.15);
  below('W54',24.29,.3,24.29,8.4);
  below('W55',17.34,8.55,24.44,8.55);
  below('W56',17.49,5.5,17.49,8.4);
  // Leave the stair threshold and its east-west approach clear on the basement level.
  below('mamad-entry',4.025,3.85,4.025,7.2,.25,'interior');
  Object.assign(door('mamad-door'),{offset:.36,swingDirection:'start+'});
  set('mamad',rect(.3,3.85,3.9,7.2),[3.13,5.16],[1.31,6.66]);
  below('laundry-entry',15.13,2.85,17.6,2.85,.1,'interior');
  below('laundry-back',17.55,.3,17.55,2.8,.1,'interior');
  Object.assign(door('laundry-door'),{offset:.26,swingDirection:'end-'});
  set('laundry',rect(15.13,.3,17.5,2.8),[15.76,2.26],[16.33,.56]);
  move('laundry-0',15.52,.67);move('laundry-1',16.22,.67);
  move('wash-basin',17.04,.63,.84);move('laundry-shelf',17.21,1.91);
  const basement=room('open-basement');
  delete basement.rooflight;
  basement.vertices=[[4.25,3.85],[4.25,.3],[11.53,.3],[11.53,3.6],[15.13,3.6],
    [15.13,2.9],[17.6,2.9],[17.6,.3],[24.14,.3],[24.14,8.4],[17.64,8.4],
    [17.64,5.2],[11.53,5.2],[11.53,7.2],[9.43,7.2],[9.43,3.9],[6.84,3.9],
    [6.84,7.2],[4.15,7.2],[4.15,3.85]];
  basement.eye=[12.5,4.14];
  basement.lights=[[5.6,2],[5.6,5.6],[9,2],[10.5,5.6],[13,4],[16,4],[19,2],[19,6],[22,2],[22,6]];
  move('media-console',9.71,.59);
  move('media-sofa',9.71,2.24);
  move('media-rug',9.71,1.54);item('media-rug').dimensions[2]=2.2;
  move('media-table',9.71,1.3,.62);item('media-table').dimensions[2]=.49;
  item('media-console').rotationY=0;
  item('media-sofa').rotationY=Math.PI;
  move('treadmill',4.96,1.48);move('weights',6.83,.67);
  item('weights').rotationY=0;
  move('gym-bench',6.31,1.91);move('exercise-mat',7.41,1.98);
  move('play-mat',5.53,6.11);item('play-mat').dimensions[2]=1.97;
  move('play-tent',5.04,6.37);move('blocks',6.23,5.97);
  move('hall-piano-396',19.5,.68);move('hall-art-399',19.5,.323);
  move('hall-stool-397',19.5,1.53);move('hall-lamp-401',18.23,.62);
  move('hall-rug-398',19.5,1.12);item('hall-rug-398').dimensions[2]=1.6;
  move('ping-pong',18.57,4.32);move('billiards',21.9,4.35);
}
