// D keeps C's indoor rooms. Only the side balcony remains above the garden.
export function openTerraces(data,items){
  const {meta,rooms,walls,openings}=data;
  meta.openTerraces=true;
  const removed=['loft','loggia'];
  data.rooms=rooms.filter(r=>!removed.includes(r.id));
  for(let i=items.length-1;i>=0;i--)if(removed.includes(items[i].roomId))items.splice(i,1);
  const balcony=rooms.find(r=>r.id==='balcony').vertices;
  const front=walls.find(w=>w.id==='W22');
  const west=front.start[0]-front.thickness/2;
  walls.find(w=>w.id==='W21').start[0]=west;
  const [a,b,c]=meta.roofs.ground;
  const [,,,[east],,[left,lip]]=meta.roofs.upper;
  meta.roofs.ground=[[west,a[1]],b,c,[east,c[1]],[east,lip],[left,lip],
    [left,9.5],[0,9.5],[0,9.39],balcony.at(-1),balcony[0],balcony[1],
    [balcony[1][0],front.end[1]],[west,front.end[1]]];
  for(const o of openings.filter(o=>['terrace-slider','O32'].includes(o.id))){
    o.type='window';
    o.sillHeight=.92;
    o.height-=o.sillHeight;
    delete o.stackAt;
  }
}
