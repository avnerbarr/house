import {lot} from './plot.js';
// H places the stair beside the front unit and recesses the entrance beside dining.
export function stepped(data,items,small=false){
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
  const remove=['lounge-plant-83','reading-seat','court-table','court-books','court-rug','studio-plant-76','unit-return','entry-rug-404','hall-bookcase-400','hall-cabinet-402','hall-art-403','prep-station','window-drawers','tall-pantry','seat-1-3','seat--1-3'];
  for(let i=items.length-1;i>=0;i--)
    if(items[i].roomId==='bed3'||remove.includes(items[i].id))items.splice(i,1);
  for(const id of ['bed3','entry'])rooms.splice(rooms.indexOf(room(id)),1);
  meta.stepped=true;
  const [origin,front,rearLot]=lot;
  meta.lot=lot;
  meta.site=[rearLot[0],0,origin[0],front[1]];
  meta.boundary.vehicle=[7.42,4.62];
  const sideAt=x=>rearLot[1]+(x-rearLot[0])*(front[1]-rearLot[1])/(front[0]-rearLot[0]);
  for(const list of [meta.trees,meta.cypresses])for(const p of list)p[1]=Math.min(p[1],sideAt(p[0])-.76);
  set('pool',[[-13.6,1.52],[-10.1,1.52],[-10.1,7.05],[-8.83,7.05],[-8.83,8.74],[-13.6,8.74]],
    [-11.77,8.18],[-11.77,2]);
  for(const p of [...meta.trees,...meta.cypresses])if(p[0]<-12)p[0]=-15.1;
  room('drive').vertices.splice(1,4,[29.98,4.18],[29.56,12.22],[23.55,11.98],[23.55,10.75]);
  for(const i of items)if(i.builder==='car')i.position[0]=27.32;
  room('drive').vertices.splice(5,3,[14.64,10.75],[14.64,8.5],[17.34,8.5]);
  const courtEdge=[[14.64,8.5],[14.64,5.1],[9.55,5.1]];
  meta.roofs.ground=[[3.89,0],[24.44,0],[24.44,8.7],[17.34,8.7],[17.34,8.5],
    [14.64,8.5],[14.64,5.5],[9.55,5.5],[9.55,7.86],[4.24,7.86],[4.24,7.5],
    [-1.6667,7.5],[-1.6667,4.8168],[-.2833,4.8168],[-.2833,2.54],[3.89,2.54]];
  meta.roofs.upper=[[3.89,0],[24.44,0],[24.44,7.12],[17.64,7.12],[17.64,8.5],
    ...courtEdge,[9.55,7.5],[-.2833,7.5],[-.2833,2.54],[3.89,2.54]];
  meta.solarRows=[[1.56,3.91,8],[1.56,6.14,6],[15.36,6.51,1],[15.36,4.43,1],...meta.solarRows.slice(2)];
  line('W09',17.34,8.55,24.44,8.55);
  wall('W10').end[1]=wall('W08').end[1]=8.4;
  Object.assign(door('O07'),{wallId:'W09',offset:2,width:1.52});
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
  line('W05',4.24,7.71,9.55,7.71);
  door('O03').offset=1.05;
  line('W06',9.4,5.5,9.4,7.56);
  line('W07',9.25,5.35,14.64,5.35);
  outside('entry-side',14.79,4.8,14.79,8.2);
  outside('stair-end',14.64,8.35,17.34,8.35);
  walls.splice(walls.indexOf(wall('W13')),1);
  wall('W08').start[1]=4.8;
  wall('W08').type='interior';
  // The outward swing leaves the hall clear opposite the inner court.
  Object.assign(door('O04'),{wallId:'W07',offset:1.11,width:1.44,height:2.58,swingDirection:'start+',grand:true});
  Object.assign(door('O05'),{wallId:'W07',offset:2.61,width:.42,sillHeight:.08,height:2.5});
  Object.assign(door('O06'),{offset:3.18,width:2.06,stackAt:'end'});
  set('porch',rect(9.55,5.5,14.64,9.7),[11.08,7.63],[11.08,2.1]);
  meta.flowerBeds[1][1]=9.45;
  meta.entryBedX=13.57;
  meta.entryBedZ=7.64;
  meta.entryBenchShift=1.03;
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
  line('W16',17.49,3.2,17.49,4.8);
  set('guest-wc',rect(14.93,.3,17.34,3.1),[15.54,2.05],[16.71,.74]);
  move('guest-toilet',16.97,1.12);
  set('hall',[[9.25,3.6],[14.93,3.6],[14.93,3.2],[17.34,3.2],[17.34,4.8],[14.64,4.8],[14.64,5.2],[9.25,5.2]],
    [13.42,4],[18.82,4]);
  Object.assign(room('hall'),{name:'Entrance hall',clearWidth:1.6});
  items.push({id:'entry-coats',roomId:'hall',builder:'coatRack',position:[9.82,0,5.01],
    rotationY:Math.PI,dimensions:[.96,1.92,.36],style:{material:'oak'}});
  openings.push({...door('wc-door'),id:'unit-link',wallId:'W16',offset:.35,width:.9,swingDirection:'end-'});

  wall('W02').end[1]=2.8;
  line('W03',0,2.95,4.2375,2.95);
  line('W04',.15,3.1,.15,7.2);
  Object.assign(door('O01'),{type:'sliding',width:2.3,sillHeight:0,height:2.4,stackAt:'start'});
  const french=door('O02');
  delete french.stackAt;
  Object.assign(french,{type:'door',offset:.98,width:.75,swingDirection:'start+',french:true});
  openings.push({...french,id:'kitchen-french-right',offset:1.73,swingDirection:'end+'});
  set('deck',rect(0,.2,3.949,2.8),[3.42,2.31],[1,1.4]);
  move('deck-sofa-31',1.99,.65);
  move('deck-sofa-32',.51,.65);
  move('deck-sofa-33',3.46,.65);
  for(const id of ['deck-sofa-31','deck-sofa-32','deck-sofa-33'])item(id).rotationY=0;
  move('deck-table-34',2,1.42);
  item('deck-table-34').rotationY=Math.PI/2;
  move('deck-plant-35',.35,1.44);
  // Restore the lounge along the shared wall and use the previous stair bay for dining.
  set('living',[[4.2375,.3],[11.53,.3],[11.53,3.6],[9.25,3.6],[9.25,4.8],
    [6,4.8],[6,4.1],[4.2375,4.1]],[10.74,3.43],[7.51,1.68]);
  Object.assign(room('living'),{openToAbove:true,rooflight:room('upper-stairs').rooflight});
  delete room('upper-stairs').rooflight;
  delete room('upper-stairs').lights;
  move('living-tv-6',7.78,.56);
  move('living-rug-1',7.76,1.97);
  move('living-sofa-2',7.76,2.91);
  move('living-sofa-3',6.09,1.75);
  move('living-round-5',7.76,1.77);
  move('living-plant-7',4.8,.82);
  move('living-art-66',5.86,.323);
  move('living-art-67',10.32,.323);
  item('living-art-67').rotationY=0;
  set('kitchen',[[.3,3.1],[4.2375,3.1],[4.2375,4.1],[6,4.1],[6,7.56],
    [4.54,7.56],[4.54,7.2],[.3,7.2]],[5.65,4.55],[2.55,6.8]);
  room('kitchen').lights=[[3.14,5.18],[1.6,6.3],[5.45,5.7]];
  for(const i of items.filter(i=>i.roomId==='kitchen'))i.position[2]-=2;
  move('kitchen-cabinet-8',1.82,3.41);
  for(const [id,z,width] of [['left',3.56,.9],['right',6.43,1.52]]){
    items.push({...item('kitchen-cabinet-8'),id:'window-cabinet-'+id,position:[.605,0,z],
      rotationY:Math.PI/2,dimensions:[width,.91,.6]});
  }
  item('kitchen-cabinet-8').rotationY=0;
  move('kitchen-cabinet-186',4.91,7.18);
  move('kitchen-island-11',3.12,5.17);
  move('kitchen-stool-12',2.9,4.48);
  move('kitchen-stool-13',3.58,4.48);
  set('dining',rect(6,4.8,9.25,7.56),[8.77,4.43],[7.16,6.13]);
  room('dining').name='Dining for six';
  meta.diningCenter=[7.16,6.13];
  move('kitchen-table-187',7.16,6.13,1.92);
  for(const s of [-1,1])for(let j=0;j<3;j++)move('seat-'+s+'-'+j,7.16+s*.83,5.49+j*.64);

  // Eight 275 mm treads per flight and a 1.20 m turn within the side setback.
  meta.stairs={opening:[14.94,4.8,17.34,8.2],run:2.2,count:8};
  for(const level of meta.levels){
    const x=level==='upper'?15.54:16.74;
    set(level+'-stairs',rect(...meta.stairs.opening),[x,4.2],[x,7.6]);
  }
  delete meta.entryVoid;
  meta.void=[[4.19,.3],[4.19,2.64],[11.53,2.64]];
  meta.atriumRail=[[4.19,2.62],[11.53,2.62]];
  line('W23',9.4,5.1,9.4,7.2);
  line('W53',9.25,4.95,14.94,4.95);
  Object.assign(door('O32'),{offset:.42,width:4.85});
  line('W28',6.84,7.35,9.55,7.35);
  line('W51',17.34,6.97,24.44,6.97);
  Object.assign(door('lounge-light'),{offset:.26,width:2.38});
  door('guest-front').offset-=1.1;
  line('W52',17.49,7.12,17.49,8.2);
  for(const id of ['entry-side','stair-end'])walls.push({...wall(id),id:'upper-'+id,level:'upper'});
  wall('upper-entry-side').start=[14.79,5.1];
  wall('upper-stair-end').end=[17.64,8.35];
  for(const level of ['ground','upper']){
    const prefix=level==='upper'?'upper-':'';
    openings.push({...door('O32'),id:level+'-stair-court',wallId:prefix+'entry-side',offset:level==='ground'?.89:.19,width:level==='ground'?2.32:2.72,sillHeight:.24,height:2.32},
      {...door('O32'),id:level+'-stair-view',wallId:prefix+'stair-end',offset:.5,width:2,sillHeight:.24,height:2.32});
  }
  Object.assign(door('O33'),{offset:.12,width:1.13});
  line('W26',-.2833,7.35,6.84,7.35);
  walls.splice(walls.indexOf(wall('W27')),1);
  Object.assign(door('O34'),{wallId:'W23',offset:.26,width:1.56});
  wall('W25').end[1]=7.2;
  door('O16').offset=.22;
  wall('W22').end[1]=2.54;
  door('O14').width=2.04;
  line('terrace-front',-.2833,2.59,4.19,2.59);
  wall('W24').start[1]=2.64;
  line('study-return',2.4,2.64,2.4,3.84);
  line('W29',2.35,3.89,9.35,3.89);
  line('W30',3.52,3.94,3.52,7.2);
  line('W31',9.3,3.94,9.3,4.8);
  set('landing',[[2.45,2.64],[4.19,2.64],[11.53,2.64],[11.53,3.6],[11.83,3.6],[11.83,4.8],
    [9.35,4.8],[9.35,3.84],[2.45,3.84]],[8.92,3.43],[7,1.2]);
  set('lounge',[[11.83,3.6],[14.93,3.6],[14.93,2.8],[20.3,2.8],[20.3,6.82],
    [17.34,6.82],[17.34,4.8],[11.83,4.8]],[16.85,3.95],[18.41,5.42]);
  move('lounge-sofa-79',18.66,6.19,2.22);
  move('lounge-rug-78',18.81,5.39,2.84);item('lounge-rug-78').dimensions[2]=2.30;
  room('lounge').lights=[[14.24,4.2],[18.32,4.73]];
  room('landing').clearWidth=1.2;
  set('balcony',rect(-1.6667,4.8168,-.2833,7.5),[-.95,6.64],[-1,5.2]);
  move('balcony-plant-55',-1.18,7.06);
  set('bed1',[[.0167,2.64],[2.35,2.64],[2.35,3.94],[3.47,3.94],[3.47,7.2],[.3,7.2],[.3,4.54],[.0167,4.54]],[2.74,4.22],[.75,6.1]);
  set('bed2',rect(3.57,3.94,9.25,7.2),[4.38,4.33],[6,6.38]);
  for(const i of items.filter(i=>['bed1','bed2'].includes(i.roomId))){
    if(i.builder==='cabinet'){i.position[2]=5.98;i.dimensions[0]=1.86}
    else i.position[2]-=i.builder==='bed'?1.43:i.roomId==='bed1'?.9:.7;
  }

  move('bed2-bed-43',8.22,6.53);

  // Extend beneath the rear deck and both open courts, retaining the shelter and laundry fixtures.
  data.walls=walls.filter(w=>w.level!=='basement');
  function below(id,x,z,u,v,thickness=.3,type='exterior'){
    data.walls.push({id,level:'basement',start:[x,z],end:[u,v],thickness,type,height:meta.defaultCeilingHeight});
  }
  // The last eight treads run along the outside wall. The same door faces
  // the foot of the stairs in both basement footprints.
  const stairs=room('basement-stairs'),basement=room('open-basement');
  const {opening:[left,start,right,rear],run}=meta.stairs;
  const middle=(left+right)/2,turn=start+run,toe=middle+run;
  meta.stairs.wallReturn={toe,rear};
  set(stairs.id,[[left,start],[middle,start],[middle,turn],[toe,turn],[toe,rear],[left,rear]],
    [19.45,7.6],[middle,7.6]);
  below('basement-end',14.64,8.35,20.29,8.35);
  below('end-return',20.415,8.2,20.415,8.4,.25);
  below('W54',24.29,small?5.05:.3,24.29,8.4);
  below('W55',20.29,8.55,24.44,8.55);
  below('mamad-back',20.29,4.925,small?24.44:24.14,4.925,.25,small?'exterior':'interior');
  below('mamad-entry',20.415,5.05,20.415,8.2,.25,'interior');
  Object.assign(door('mamad-door'),{offset:2.05,swingDirection:'end+'});
  set('mamad',rect(20.54,5.05,24.14,8.4),[21.23,7.58],[23.47,5.7]);

  const approach=[[20.29,8.2],[toe,rear],[toe,turn],[middle,turn],[middle,start]];
  const reduced=[[right,start],[right,6.4],[20.29,6.4],...approach];
  const full=[[.3,.3],[15.13,.3],[15.13,2.9],[17.6,2.9],[17.6,.3],[24.14,.3],
    [24.14,4.8],[20.29,4.8],...approach,[left,start],[left,7.2],[.3,7.2]];
  delete basement.rooflight;
  basement.vertices=small?reduced:full;
  meta.smallBasement=small;
  meta.basementOptions={full,reduced,laundry:rect(15.13,.3,17.5,2.8)};
  if(small){
    below('limit-west',14.79,4.8,14.79,8.2);
    below('limit-north',14.64,4.65,17.64,4.65);
    below('limit-step',17.49,4.8,17.49,6.1);
    below('limit-landing',17.34,6.25,20.29,6.25);
    Object.assign(basement,{name:'Stair landing',eye:[19.39,7.57],target:[21.8,7.57],lights:[[19.31,7.28]]});
    rooms.splice(rooms.indexOf(room('laundry')),1);
    openings.splice(openings.indexOf(door('laundry-door')),1);
    for(let i=items.length-1;i>=0;i--)
      if(['laundry','open-basement'].includes(items[i].roomId))items.splice(i,1);
    return;
  }
  below('W36',0,.15,24.44,.15);
  below('W37',.15,.3,.15,7.2);
  below('W41',0,7.35,14.94,7.35);
  below('basement-step',14.79,7.5,14.79,8.2);
  below('laundry-entry',15.13,2.85,17.6,2.85,.1,'interior');
  below('laundry-back',17.55,.3,17.55,2.8,.1,'interior');
  Object.assign(door('laundry-door'),{offset:.26,swingDirection:'end-'});
  set('laundry',meta.basementOptions.laundry,[15.76,2.26],[16.33,.56]);
  move('laundry-0',15.52,.67);move('laundry-1',16.22,.67);
  move('wash-basin',17.04,.63,.84);move('laundry-shelf',17.21,1.91);
  meta.daylightPanels={deck:[.55,1.86,3.42,2.48],court:[12.08,2.45,14.58,3.25],porch:[11.98,5.85,14.25,6.77]};
  basement.eye=[11.74,4.23];
  basement.target=[6.5,1.8];
  basement.lights=[[2,1],[5.6,2],[5.6,5.6],[9,2],[8.8,5.6],[13,4],[16,4],[19,2],[19,6],[22,2]];
  move('media-console',9.71,.59);
  move('media-sofa',9.71,2.24);
  move('media-rug',9.71,1.54);item('media-rug').dimensions[2]=2.2;
  move('media-table',9.71,1.3,.62);item('media-table').dimensions[2]=.49;
  item('media-console').rotationY=0;
  item('media-sofa').rotationY=Math.PI;
  move('treadmill',1.05,1.65);move('weights',3.53,.67);
  item('weights').rotationY=0;
  move('gym-bench',2.72,2.19);move('exercise-mat',4.64,2.14);
  move('play-mat',10.13,5.98);item('play-mat').dimensions[2]=1.97;
  move('play-tent',9.64,6.24);move('blocks',10.83,5.84);
  move('hall-piano-396',6.7,.68);move('hall-art-399',6.7,.323);
  move('hall-stool-397',6.7,1.53);move('hall-lamp-401',5.43,.62);
  move('hall-rug-398',6.7,1.12);item('hall-rug-398').dimensions[2]=1.6;
  move('ping-pong',21,2.5);item('ping-pong').rotationY=Math.PI/2;
  move('billiards',4.51,5.06);item('billiards').rotationY=0;
}

// H only. Keep the outside shell, plumbing wall, hall door and terrace slider.
export function frontSuite({meta,rooms,walls,openings},items){
  meta.frontSuite=true;
  const room=id=>rooms.find(r=>r.id===id);
  const item=id=>items.find(i=>i.id===id);
  const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
  const living=room('unit-living');
  Object.assign(living,{name:'Private sitting room',vertices:rect(21.09,4.8,24.14,8.4),
    eye:[23.49,5.31],target:[21.57,6.76],lights:[[22.69,6.47]]});
  rooms.push({...living,id:'unit-dressing',name:'Walk-in wardrobe',vertices:rect(17.64,4.8,20.99,8.4),
    eye:[19.29,5.1],target:[19.29,8.32],lights:[[19.32,6.6]]},
    {...living,id:'unit-foyer',name:'Suite entry',vertices:[[17.64,2.8],[20.54,2.8],[20.54,3.5],[20.64,3.5],[20.64,4.8],[17.64,4.8]],
    eye:[18.76,3.65],target:[22,3.65],lights:[[19.1,3.8]]});
  Object.assign(room('unit-bedroom'),{name:'Master bedroom',vertices:rect(20.64,.3,24.14,4.8)});
  room('unit-bath').name='En suite';
  room('unit-patio').name='Private terrace';
  walls.find(w=>w.id==='W20').end=[20.59,3.5];
  Object.assign(walls.find(w=>w.id==='W19'),{start:[21.04,4.8],end:[21.04,8.4]});
  openings.splice(openings.findIndex(o=>o.id==='unit-bedroom-door'),1);
  Object.assign(openings.find(o=>o.id==='unit-entry'),{id:'suite-light',type:'window',sillHeight:.83,height:1.52,swingDirection:null});
  for(let i=items.length-1;i>=0;i--){
    const f=items[i];
    if(f.roomId==='unit-living'&&!['unit-rug','unit-sofa','unit-coffee'].includes(f.id)
       ||['unit-washer','unit-dryer','unit-wardrobe'].includes(f.id))items.splice(i,1);
  }
  const bed=item('unit-bed');
  bed.dimensions=[1.94,1.12,2.2];
  bed.position=[22.39,0,1.44];
  for(const side of [-1,1]){
    item('unit-night-'+side).position=[22.39+side*1.27,0,.59];
    items.push({...item('closet-rail'),id:'dressing-'+side,roomId:'unit-dressing',
      position:[19.315+side*1.35,0,6.57],rotationY:-side*Math.PI/2,dimensions:[3.23,2.5,.6]});
  }
  items.push({...item('closet-rail'),id:'suite-linen',roomId:'unit-bath',position:[17.96,0,2.25],
    dimensions:[.76,2.34,.58],rotationY:Math.PI/2});
  Object.assign(item('unit-sofa'),{position:[21.56,0,6.7],rotationY:Math.PI/2,dimensions:[2.26,.85,.84]});
  Object.assign(item('unit-rug'),{position:[22.32,0,6.7],dimensions:[2.32,.012,2.84]});
  item('unit-coffee').position=[22.72,0,6.7];
}
