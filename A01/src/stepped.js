import {lot} from './plot.js';
// H starts with F's party-wall stairs. The rear wing starts at 7.50 m, the street wing 8.70 m.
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
  const remove=['entry-rug-404','hall-bookcase-400','hall-cabinet-402','hall-art-403','prep-station','window-drawers','tall-pantry','seat-1-3','seat--1-3'];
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

  // Three ground-only additions. Keep the step returns clear of the kitchen window.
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
  door('O06').offset=.44;
  door('O05').width=.29;
  set('entry',[[9.43,5.2],[13.15,5.2],[13.15,8.02],[11.83,8.02],[11.83,7.56],[9.43,7.56]],
    [12.27,6.23],[10.4,3.1]);
  set('porch',[[13.45,5.5],[17.34,5.5],[17.34,7.12],[16.16,7.12],[16.16,9.5],[11.83,9.5],
    [11.83,8.32],[13.45,8.32]],[14.49,6.15],[11.7,6.18]);
  meta.entryBedX=15.35;
  wall('W02').end[1]=2.8;
  line('W03',0,2.95,4.2375,2.95);
  line('W04',.15,3.1,.15,7.2);
  door('O01').width=2.3;
  door('O02').width=2.9;
  set('deck',rect(0,.2,3.949,2.8),[3.42,2.31],[1,1.4]);
  move('deck-sofa-31',2.27,1.5);
  move('deck-sofa-32',.61,1);
  move('deck-sofa-33',.61,2);
  move('deck-table-34',1.44,1.5);
  move('deck-plant-35',2.98,.57);
  set('living',[[4.2375,.3],[8.54,.3],[8.54,3.9],[11.53,3.9],[11.53,2.9],[11.83,2.9],
    [11.83,5.2],[9.43,5.2],[9.43,4.7],[6.74,4.7],[6.74,4.1],[4.2375,4.1]],[8.2,4.32],[6,1.3]);
  move('living-sofa-2',6.62,2.79);
  move('living-round-5',6.49,1.78);
  set('kitchen',[[.3,3.1],[4.2375,3.1],[4.2375,4.1],[6.74,4.1],[6.74,7.56],
    [4.54,7.56],[4.54,7.2],[.3,7.2]],[5.7,4.54],[2.55,6.8]);
  room('kitchen').lights=[[3.14,5.18],[1.6,6.3],[5.45,5.7]];
  for(const i of items.filter(i=>i.roomId==='kitchen'))i.position[2]-=2;
  move('kitchen-cabinet-8',1.68,3.41);
  item('kitchen-cabinet-8').rotationY=0;
  move('kitchen-cabinet-186',4.91,7.18);
  move('kitchen-island-11',3.12,5.17);
  move('kitchen-stool-12',2.74,4.48);
  move('kitchen-stool-13',3.52,4.48);
  set('dining',rect(6.74,4.7,9.43,7.56),[9.33,4.6],[8.12,6]);
  Object.assign(room('dining'),{name:'Dining for six',openToAbove:true});
  meta.diningCenter=[8.12,6.13];
  move('kitchen-table-187',8.12,6.13,1.92);
  for(const s of [-1,1])for(let j=0;j<3;j++)move('seat-'+s+'-'+j,8.12+s*.83,5.49+j*.64);

  // The guard spans the entrance and dining room. The bedroom wall closes its west end.
  meta.entryVoid=[6.84,5.2,11.53,7.2];
  meta.void=[[4.19,.3],[4.19,2.64],[8.53,2.64]];
  meta.atriumRail=[[4.19,2.62],[8.53,2.62],[8.53,.3]];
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
  set('landing',[[2.45,2.64],[4.19,2.64],[8.53,2.64],[8.53,.3],[8.64,.3],[8.64,3.9],[11.53,3.9],
    [11.53,3.54],[11.83,3.54],[11.83,5.2],[6.84,5.2],[6.84,3.84],[2.45,3.84]],[7.62,3.78],[6,1.2]);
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
  below('rear-return',4.1,.3,4.1,3.8);
  below('rear-step',0,3.95,4.25,3.95);
  below('W37',.15,4.1,.15,7.2);
  below('W41',0,7.35,11.83,7.35);
  below('porch-return',11.68,5.5,11.68,7.2);
  below('passage',11.53,5.35,17.64,5.35);
  below('court-left',11.68,.3,11.68,2.9);
  below('court-link',11.83,2.75,14.83,2.75);
  below('court-right',14.98,.3,14.98,2.9);
  below('front-north',14.83,.15,24.44,.15);
  below('W54',24.29,.3,24.29,8.4);
  below('W55',17.34,8.55,24.44,8.55);
  below('W56',17.49,5.5,17.49,8.4);
  below('mamad-entry',4.25,3.775,8.1,3.775,.25,'interior');
  below('mamad-side',7.975,.3,7.975,3.65,.25,'interior');
  Object.assign(door('mamad-door'),{offset:1.9,swingDirection:'start-'});
  set('mamad',rect(4.25,.3,7.85,3.65),[7.13,2.89],[5,1.11]);
  below('laundry-entry',15.13,2.85,17.6,2.85,.1,'interior');
  below('laundry-back',17.55,.3,17.55,2.8,.1,'interior');
  Object.assign(door('laundry-door'),{offset:.26,swingDirection:'end-'});
  set('laundry',rect(15.13,.3,17.5,2.8),[15.76,2.26],[16.33,.56]);
  move('laundry-0',15.52,.67);move('laundry-1',16.22,.67);
  move('wash-basin',17.04,.63,.84);move('laundry-shelf',17.21,1.91);
  const basement=room('open-basement');
  delete basement.rooflight;
  basement.vertices=[[.3,4.1],[4.25,4.1],[4.25,3.9],[8.1,3.9],[8.1,.3],[8.64,.3],[8.64,3.9],
    [11.53,3.9],[11.53,2.9],[17.6,2.9],[17.6,.3],[24.14,.3],[24.14,8.4],[17.64,8.4],
    [17.64,5.2],[11.53,5.2],[11.53,7.2],[.3,7.2]];
  basement.eye=[12.5,4.14];
  basement.lights=[[2,5.6],[5.6,5.6],[9,5.6],[13,4],[16,4],[19,2],[19,6],[22,2],[22,6]];
  for(const i of items.filter(i=>i.id.startsWith('media-')))i.position[2]-=1;
  move('treadmill',4.66,5.57);move('weights',6.6,6.83);
  move('gym-bench',5.62,5.65);move('exercise-mat',7.7,5.55);
  move('play-mat',9.66,6.11);item('play-mat').dimensions[2]=1.97;
  move('play-tent',9.08,6.37);move('blocks',10.47,5.97);
  move('hall-piano-396',19.5,.68);move('hall-art-399',19.5,.323);
  move('hall-stool-397',19.5,1.53);move('hall-lamp-401',18.23,.62);
  move('hall-rug-398',19.5,1.12);item('hall-rug-398').dimensions[2]=1.6;
  move('ping-pong',18.57,4.32);move('billiards',21.9,4.35);
}
