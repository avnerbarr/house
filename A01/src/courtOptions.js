// L/M put the stair against the guest bathroom. N/O turn it along the shared wall.
export function courtOptions(data,items,design){
  const {meta,rooms,walls,openings}=data;
  const find=list=>id=>list.find(v=>v.id===id);
  const room=find(rooms),wall=find(walls),door=find(openings),item=find(items);
  const line=(id,x,z,u,v)=>Object.assign(wall(id),{start:[x,z],end:[u,v]});
  const rect=(x,z,u,v)=>[[x,z],[u,z],[u,v],[x,v]];
  function place(id,x,z){const p=item(id).position;p[0]=x;p[2]=z}
  const shallow=design==='S';
  const along=design==='N'||design==='O',large=['M','O','Q','R','S'].includes(design);
  if(['P','Q','R','S'].includes(design)){
    // Extend only the slab above the entrance, leaving the inner patio open.
    const id='hall-terrace',vertices=rect(14.34,5.1,17.34,6.7);
    rooms.push({...room('balcony'),id,name:'Hall terrace',vertices,eye:[15.58,5.85],target:[14,9]});
    meta.roofs.ground.splice(4,1,vertices[2],vertices[3],[14.34,5.5]);
    Object.assign(door('landing-light'),{type:'sliding',stackAt:'end',sillHeight:0,height:2.35});
    items.push({...item('balcony-plant-55'),id:'terrace-plant',roomId:id,position:[14.71,0,5.5]});
    for(const [x,angle] of [[14.81,Math.PI/2],[16.87,-Math.PI/2]]){
      items.push({id:'terrace-chair-'+x,roomId:id,builder:'chair',position:[x,0,6.16],
        rotationY:angle,dimensions:[.55,.8,.55],style:{material:'clay'}});
    }
  }
  const dx=along?0:-2.3,dz=along?2.3:0;
  const [west,top,east,edge]=meta.court=meta.court.map((n,i)=>n+(i%2?dz:dx));
  const face=west-.1,front=edge+.1,turn=face-1.2;
  const start=along?11.53:12.63,end=along?2.5:3.6;
  meta.stairs={opening:[start,.3,14.83,end],run:2.2,count:8,alongX:along,reverse:!along,courtSide:true};
  for(const level of meta.levels){
    const offset=level==='upper'?.55:1.65;
    Object.assign(room(level+'-stairs'),{vertices:rect(...meta.stairs.opening),
      eye:along?[start-.65,.3+offset]:[start+offset,4.22],
      target:along?[14.5,.3+offset]:[start+offset,.75]});
  }
  const court=room('court');
  court.vertices=rect(...meta.court);
  for(const p of [court.eye,court.target,...items.filter(i=>i.roomId==='court').map(i=>i.position)]){
    p[0]+=dx;p[p.length-1]+=dz;
  }
  if(!large)place('inner-court-coffee',west+1.85,top+1.77);
  // Both glass fronts open onto the timber deck. Keep the room-side threshold clear.
  for(const level of ['ground','upper']){
    const side=level==='ground'?'court-west':'W49';
    wall(side).thickness=.1;
    line(side,face+.05,along?2.6:.3,face+.05,front);
    line(level+'-glass',west,edge+.05,east+.1,edge+.05);
    const view=door(level+'-court-view');
    if(level==='ground')Object.assign(view,{type:'sliding',sillHeight:0});
    if(!along){
      line(level+'-return',east+.05,.3,east+.05,edge);
      openings.push({...view,id:level+'-stair-light',wallId:level+'-return',type:'window',foldAway:false,sillHeight:.1,height:2.57});
      walls.push({...wall(side),id:level+'-bath-side',start:[14.88,.3],end:[14.88,3.6]});
    }else{
      line(level+'-return',14.88,.3,14.88,edge);
      walls.push({...wall(side),id:level+'-stair-screen',start:[face,2.55],end:[14.83,2.55]});
      openings.push({...door(level+'-court-glass'),id:level+'-stair-light',wallId:level+'-stair-screen',
        offset:.08,width:14.83-face-.16,type:'window',foldAway:false,sillHeight:.1,height:2.57});
    }
  }
  const living=room('living'),hall=room('hall'),landing=room('landing'),lounge=room('lounge');
  meta.void[2][0]=face;
  meta.atriumRail=[[2.45,2.52],[face-.02,2.52]];
  living.target=[west+1,top+1.42];
  living.rooflight=[face-2.27,1.19,face-.51,2.17];
  place('stair-plant',face-.54,.73);
  meta.solarRows[0][2]=Math.floor((face-2.14)/1.24)+1;
  if(!along){
    const join=living.vertices[4][0];
    living.vertices.splice(1,3,[face,.3],[face,front],[join,front]);
    const threshold=large&&!shallow?[]:[[12.63,front],[12.63,3.6]];
    hall.vertices.splice(0,large?2:4,[join,front],...threshold,[14.93,3.6]);
    landing.vertices.splice(1,4,[face,2.54],[face,front],[west,front],[west,4.8]);
    lounge.vertices.splice(0,2,[west,front],...threshold,[14.93,3.6]);
    lounge.vertices.at(-1)[0]=west;
    hall.eye=[11.7,4.18];
    lounge.lights[0]=[13.4,4.2];
  }else{
    // A continuous 1.20 m path links the two stair mouths to the entry and bedrooms.
    meta.void[2][0]=turn;
    meta.atriumRail=[[2.45,2.52],[turn-.02,2.52],[turn-.02,.3]];
    living.rooflight=[turn-2.27,1.19,turn-.51,2.17];
    rooms.push({...hall,id:'stair-entry',name:'Stair approach',vertices:rect(face,.3,start,2.5),
      eye:[start-.68,1.54],target:[14,1.5],clearWidth:undefined});
    const dining=room('dining'),kitchen=room('kitchen');
    const divide=large?4.58:6;
    living.vertices=[[.3,.3],[face,.3],[face,4.8],[divide,4.8],[divide,4.1],[4.2375,4.1],[4.2375,3.1],[.3,3.1]];
    if(large){
      kitchen.lights[2][0]=4.1;
      kitchen.vertices.splice(3,2,[divide,4.1],[divide,7.56]);
      kitchen.eye=[4.1,4.2];
      for(const i of items.filter(i=>i.roomId==='dining')){
        i.position[0]=5.6+Math.sign(i.position[0]-7.16)*.74;
        i.position[2]-=.37;
      }
      item('kitchen-table-187').dimensions[2]=.88;
      item('kitchen-cabinet-186').roomId='dining';
      meta.diningCenter=[5.6,5.76];
    }
    dining.vertices=rect(divide,4.8,turn,7.56);
    dining.eye=[turn+.6,5.86];dining.target=[large?5.6:7.16,6];
    hall.vertices=[[turn,4.8],[face,4.8],[face,front],[14.93,front],[14.93,3.2],[17.34,3.2],
      [17.34,7.2],[9.25,7.2],[9.25,7.56],[turn,7.56]];
    Object.assign(hall,{clearWidth:1.2,eye:[12,6.43],target:[6.9,6.43]});
    door('hall-light').width=1.2;
    place('entry-coats',16.8,7.01);
    room('porch').vertices=rect(9.55,7.5,17.34,10.5);
    room('porch').eye=[11.08,9.46];
    meta.entryBenchShift+=2;meta.entryBedZ=9.07;
    line('W07',9.25,7.35,17.34,7.35);
    wall('W06').start[1]=7.5;
    wall('W16').end[1]=wall('W08').start[1]=7.2;
    for(const p of meta.roofs.ground)if(p[1]===5.5)p[1]=7.5;
    meta.roofs.upper.splice(4,3,[17.64,7.5]);
    line('W53',9.55,7.35,17.34,7.35);
    line('W52',17.49,7.12,17.49,7.5);
    door('landing-light').offset=5.56;
    // Replace the now internal side window with a bedroom partition.
    for(const id of ['bed-jamb','bed-return','W31']){
      const w=wall(id);if(w)walls.splice(walls.indexOf(w),1);
    }
    openings.splice(openings.indexOf(door('O34')),1);
    line('W23',turn-.05,3.94,turn-.05,7.2);
    Object.assign(wall('W23'),{type:'interior',thickness:.1});
    line('W29',2.35,3.89,turn,3.89);
    Object.assign(door('O20'),{wallId:'W29',offset:1.34});
    room('bed2').vertices=rect(3.57,3.94,turn-.1,7.2);
    Object.assign(room('bed2'),{eye:[4.38,4.41],target:[turn-.65,6.2]});
    place('bed2-bed-43',turn-1.12,6.59);
    place('bed2-desk-182',large?5.5:6,4.27);
    place('bed2-chair-183',large?5.5:6,4.99);
    place('bed2-rug-184',large?5.5:6,5.28);
    if(large)door('O18').width=2;
    landing.vertices=[[2.45,2.54],[turn,2.54],[turn,.3],[start,.3],[start,2.5],[face,2.5],[face,front],[west,front],[west,7.2],[turn,7.2],[turn,3.84],[2.45,3.84]];

    landing.eye=[turn+.54,3.27];
    lounge.vertices=[[west,front],[14.93,front],[14.93,2.8],[20.3,2.8],[20.3,6.82],[17.34,6.82],[17.34,7.2],[west,7.2]];
    lounge.lights[0]=[12.44,6.5];
  }

  // Align the basement opening and the compact shelter perimeter with the new stack.
  const basement=room('open-basement'),shelter=room('mamad'),{full,reduced}=meta.basementOptions;
  const delta=(along?10.18:start)-shelter.vertices[1][0]-.25;
  const translate=p=>{p[0]+=delta};
  for(const p of [...shelter.vertices,shelter.eye,shelter.target])translate(p);
  for(const id of ['mamad-back','mamad-entry','shelter-side']){
    translate(wall(id).start);translate(wall(id).end);
  }
  const a=wall('mamad-entry').start[0],b=wall('mamad-entry').end[0];
  const path=[[b,3.9],...(along?[[b,.3],[start,.3]]:[]),[start,end],[14.83,end]];
  full.splice(1,6,[a,.3],[a,3.9],...path,[14.83,.3]);
  // In the short basement, stop the wall at the stair instead of excavating
  // a second landing underneath the courtyard.
  const limit=along?start:14.83;
  reduced.splice(0,reduced.length,[a+.25,3.9],...(along?path.slice(0,-1):path),[limit,5.1],[a+.25,5.1]);
  basement.eye=along?[10.83,1.97]:[14,4.27];
  basement.target=[b-.65,4.4];
  landing.lights=along?[[3.4,3.16],[turn+.56,3.06],[turn+.53,6.12],[10.57,1.43]]:[[3.4,3.16],[face-.65,3.24]];
  if(['P','Q','R','S'].includes(design)){
    // Stop the hall at Bedroom 1. Q can absorb the return beside Bedroom 2 as well.
    const stop=large?4.28:4.85,depth=large?4.8:3.84;
    wall('terrace-front').end[0]=stop;
    line('study-return',stop-.05,2.64,stop-.05,depth);
    line('W29',3.47,depth+.05,large?stop:6.63,depth+.05);
    wall('W30').start[1]=large?4.9:3.94;
    room('bed1').vertices.splice(1,3,[stop-.1,2.64],[stop-.1,depth],[3.47,depth]);
    if(large)wall('bed-return').start[0]=stop;
    Object.assign(door('O19'),{wallId:'study-return',offset:.16,width:.86,swingDirection:'start+'});
    Object.assign(door('O20'),{offset:large?.15:1.58,width:.86,swingDirection:'start+'});
    landing.vertices[0]=[stop,2.54];
    landing.vertices.splice(-3,3,...(large?[]:[[6.63,4.8],[6.63,depth]]),[stop,depth]);
    meta.atriumRail[0][0]=stop;
    landing.lights=large?[[4.88,3.54]]:[[5.53,3.16],[7.28,3.24]];
  }
  if(design==='R'||shallow){
    // Move Q's suite and sitting area into the width freed by the shared shower.
    const shift=2.62;
    const back=p=>{p[0]-=shift};
    const wing=['master','closet','guest-bath','lounge','hall-terrace'];
    for(const id of wing){
      const r=room(id);
      for(const p of r.vertices)if(p[0]>17||id==='hall-terrace')back(p);
      back(r.target);
      if(id!=='lounge')back(r.eye);
      for(const p of r.lights??[])if(p[0]>17)back(p);
    }
    lounge.eye=[15.76,3.89];
    lounge.lights[1]=[16.4,4.73];
    items.splice(items.indexOf(item('lounge-lamp-411')),1);
    for(const i of items)if(wing.includes(i.roomId))back(i.position);
    for(const id of ['W50','W51','W52','guest-side','guest-store']){
      back(wall(id).start);back(wall(id).end);
    }
    for(const id of ['W21','W53','upper-core'])back(wall(id).end);
    door('guest-bath-door').offset-=shift;
    room('guest-bath').rooflight=[18.68,.95,20.51,1.86];
    meta.roofs.upper.splice(1,6,[21.82,0],[21.82,7.12],[14.72,7.12],[14.72,5.1],[10.15,5.1],[10.15,7.5]);
    // Terrace corners are shared with the supporting slab in Q.
    meta.roofs.ground.splice(4,5,[17.34,7.12],[14.72,7.12],[14.72,6.7],[11.72,6.7],[11.72,5.5],[10.15,5.5],[10.15,7.86]);
    meta.solarRows.splice(2,3,[15.36,4.43,1],[17.37,3.28,4],[17.37,5.47,4]);

    // Put the shared shower directly off the hall, next to the children's rooms.
    line('linen-side',7.9,4.9,7.9,7.2);
    line('bed-jamb',9.8,4.9,9.8,5.1);
    wall('bed-return').end[0]=wall('W53').start[0]=9.85;
    line('W23',10,5.1,10,7.2);
    wall('W28').end[0]=10.15;
    Object.assign(door('O32'),{offset:.12,width:1.62});
    door('landing-light').offset=2.54;
    door('O33').width=.74;
    Object.assign(door('shower-door'),{wallId:'bed-return',offset:3.79,swingDirection:'start+'});
    Object.assign(room('shower'),{vertices:[[7.95,4.9],[9.75,4.9],[9.75,5.1],[9.85,5.1],[9.85,7.2],[7.95,7.2]],
      eye:[8.56,5.68],target:[9.42,6.43],rooflight:[8.23,5.48,9.38,6.52]});
    place('second-shower',8.9,6.73);
    Object.assign(item('second-shower'),{dimensions:[.9,2.1,1.84],rotationY:Math.PI/2});
    place('second-basin',9.48,5.29);
    Object.assign(item('second-basin'),{dimensions:[.62,.89,.46],rotationY:-Math.PI/2});
    place('second-wc',9.49,5.96);
    if(shallow){
      // Let the landing turn into the wider space outside the shower.
      line('study-return',4.23,2.64,4.23,4.1);
      line('W29',3.5,4.15,4.28,4.15);
      line('W30',3.55,4.2,3.55,7.2);
      line('bed-return',4.28,4.15,7.95,4.15);
      wall('linen-side').start[1]=4.2;
      walls.push({...wall('bed-return'),id:'shower-front',start:[7.95,4.85],end:[9.85,4.85]});
      Object.assign(door('shower-door'),{wallId:'shower-front',offset:.12});
      landing.vertices.splice(-2,2,[west,4.1],[4.28,4.1]);
      lounge.vertices.splice(-1,1,[7.95,4.8],[7.95,4.1],[west,4.1]);
      room('bed1').vertices.splice(2,3,[4.18,4.1],[3.5,4.1],[3.5,7.2]);
      room('bed2').vertices=rect(3.6,4.2,7.85,7.2);
      const slider=door('O01'),gardenWall=wall(slider.wallId);
      const kitchen=wall('W04'),run=item('window-cabinet-left');
      // Carry the sofa–island aisle through the open half of the slider onto the deck.
      gardenWall.end[1]=kitchen.start[1]=4.34;
      slider.width=gardenWall.end[1]-gardenWall.start[1]-2*slider.offset;
      slider.foldAway=true;
      slider.backyard=true;
      room('kitchen').floorMaterial=living.floorMaterial;
      // Keep the parked leaves clear of the deck seating.
      place('deck-sofa-33',-3.39,2.16);
      item('deck-sofa-33').rotationY=Math.PI/2;
      const deck=room('deck').vertices;
      deck[2][1]=deck[3][1]=gardenWall.end[1];
      for(const opening of openings.filter(o=>o.wallId===kitchen.id && o.french))
        openings.splice(openings.indexOf(opening),1);
      items.splice(items.indexOf(item('window-cabinet-right')),1);
      run.position[2]=(kitchen.start[1]+kitchen.end[1])/2;
      run.dimensions[0]=kitchen.end[1]-kitchen.start[1]-.02;
      run.style={...run.style,upper:true};
      kitchen.overhead={bottom:2.45,depth:.354,panels:5};
      item('kitchen-island-11').style.material=run.style.material;
      item('kitchen-cabinet-186').style.material='veneer';

      const roomId='primary-terrace';
      const [street,sideEdge]=meta.roofs.ground[2], [facade]=meta.roofs.upper[2];
      rooms.push({...room('balcony'),id:roomId,name:'Primary terrace',
        vertices:rect(facade,0,street,sideEdge),eye:[22.8,5.68],target:[23.25,2.3]});
      Object.assign(door('guest-light'),{type:'sliding',stackAt:'start',sillHeight:0,height:2.4});
      for(const [z,angle] of [[1.46,.32],[3.76,Math.PI-.32]]){
        items.push({id:'primary-seat-'+z,roomId,builder:'sofa',position:[22.74,0,z],
          rotationY:angle,dimensions:[.92,.85,.82],style:{material:'green'}});
      }
      items.push({id:'primary-coffee',roomId,builder:'round',position:[23.08,0,2.61],
        rotationY:0,dimensions:[.66,.42,.66],style:{material:'oak'}});
      for(const [x,z,h] of [[22.32,.47,1.65],[23.14,.52,.94],[23.81,3.22,1.15],
          [22.35,7.97,1.54],[23.2,8.17,.88],[23.81,7.4,1.31]]){
        items.push({...item('balcony-plant-55'),id:'primary-pot-'+z,roomId,
          position:[x,0,z],dimensions:[.66,h,.66]});
      }

      // Meet the folding tracks at their centre lines without a fixed corner jamb.
      const side=wall('court-west'),frontGlass=wall('ground-glass');
      const view=door('ground-court-view'),glass=door('ground-court-glass');
      view.width=side.end[1]-side.start[1]-view.offset;
      view.trackEnd=-side.thickness/2;
      Object.assign(glass,{trackStart:-side.thickness/2,offset:0,width:east-.06-frontGlass.start[0],height:view.height});
      for(const id of ['inner-court-settee','inner-court-chair']){
        const seat=item(id);
        if(seat)items.splice(items.indexOf(seat),1);
      }
      place('inner-court-coffee',7.96,1.85);
      door('O16').stackAt='end';
      place('bed1-bed-39',1.39,6.57);
      place('bed1-cabinet-42',3.23,5.32);
      place('bed2-cabinet-46',3.87,5.66);
    }else{
      // Move the shared partition and keep the balcony exit on the clear side of the bed.
      line('W30',2.35,4.9,2.35,7.2);
      wall('W29').start[0]=2.3;
      room('bed1').vertices[3][0]=room('bed1').vertices[4][0]=2.3;
      room('bed1').eye=[2.46,3.62];
      door('O17').width=1.49;
      door('O16').stackAt='end';
      place('bed1-bed-39',1.30,6.61);
      place('bed1-cabinet-42',3.24,4.54);
      item('bed1-cabinet-42').rotationY=Math.PI;
      room('bed2').vertices=rect(2.4,4.9,7.85,7.2);
      place('bed2-cabinet-46',2.67,6.1);
    }
    room('bed2').target=[7.24,6.1];
    place('bed2-bed-43',7.28,6.13);
    item('bed2-bed-43').rotationY=Math.PI;
    place('bed2-desk-182',5.88,6.88);
    item('bed2-desk-182').rotationY=Math.PI;
    place('bed2-chair-183',5.88,6.17);
    item('bed2-chair-183').rotationY=0;
    place('bed2-rug-184',5.88,6.12);
  }
  hall.lights=along?[[10.7,6.48],[14.3,6.46],[16.23,4.01]]:[[10.7,4.27],[14,4.28],[16.23,4.01]];
  if(meta.smallBasement){
    wall('limit-north').start[0]=a;
    wall('limit-north').end[0]=15.13;
    line('limit-east',14.98,.3,14.98,along?end:5.1);
    if(along){
      walls.push({...wall('limit-east'),id:'limit-under-court',start:[start,end+.15],end:[15.13,end+.15]},
        {...wall('limit-east'),id:'limit-turn',start:[start+.15,end+.3],end:[start+.15,5.1]});
    }
    line('limit-south',a-.05,5.25,limit+.3,5.25);
    line('limit-west',a+.1,3.9,a+.1,5.1);
    basement.lights=[[b-.85,4.51],[limit-.7,4.44]];
  }else{
    for(const i of items){
      if(i.id.startsWith('media-'))i.position[0]=along?4.2:5.8;
      if(['play-mat','play-tent','blocks'].includes(i.id))i.position[0]-=7.7;
    }
    place('billiards',6.28,5.47);
    meta.daylightPanels.court=along?[west+.25,edge-.87,west+1.82,edge-.24]:[west+.09,edge-.82,large?7.52:8.43,edge-.22];
    if(shallow)meta.daylightPanels.court=[8.68,1.92,10.08,2.57];
    if(along)delete meta.daylightPanels.porch;
    basement.lights=[[2,5],[4,1],[8,5],[13,4],[16,4],[17,6],[19,2],[22,2]];
  }
}
