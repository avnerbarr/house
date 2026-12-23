// A layout contains only changed floor positions. Geometry, heights and
// rotations always come from the selected design.
export function footprint(item,x,z){
  const [w,,d]=item.dimensions;
  const c=Math.abs(Math.cos(item.rotationY)),s=Math.abs(Math.sin(item.rotationY));
  const a=(w*c+d*s)/2,b=(w*s+d*c)/2;
  return [x-a,z-b,x+a,z+b];
}

function inside(vertices,x,z){
  let odd=false;
  for(let i=0,j=vertices.length-1;i<vertices.length;j=i++){
    const [a,b]=vertices[i],[c,d]=vertices[j];
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))odd=!odd;
  }
  return odd;
}

export function placement(data){
  const walls=data.walls.map(({start:[x,z],end:[a,b],thickness,level})=>{
    const w=x===a?thickness/2:0,h=z===b?thickness/2:0;
    return {level,rect:[Math.min(x,a)-w,Math.min(z,b)-h,Math.max(x,a)+w,Math.max(z,b)+h]};
  });
  const rooms=new Map(data.rooms.map(r=>[r.id,r]));
  return (item,x,z)=>{
    const {level,outside}=rooms.get(item.roomId);
    const [l,t,r,b]=footprint(item,x,z);
    if(walls.some(({level:f,rect:[u,v,a,d]})=>f===level&&
      l<a-.001&&r>u+.001&&t<d-.001&&b>v+.001))return false;
    const [west,north,east,south]=data.meta.site;
    for(const u of [l+.001,x,r-.001])for(const v of [t+.001,z,b-.001]){
      if(u<west||u>east||v<north||v>south)return false;
      const matches=data.rooms.filter(room=>room.level===level&&inside(room.vertices,u,v));
      if(matches.some(room=>room.id==='pool'||room.id.endsWith('-stairs')))return false;
      if(!matches.length&&!(level==='ground'&&outside))return false;
    }
    return true;
  };
}

export function readLayout(doc,design,records,valid){
  if(doc?.format!=='house-layout'||doc.version!==1||!Array.isArray(doc.moves))
    throw Error('Choose a house layout JSON file');
  if(doc.design!==design)throw Error('This layout belongs to a different design');
  const moves=new Map();
  for(const move of doc.moves){
    const record=records.get(move?.id);
    if(!record||moves.has(move.id)||!Number.isFinite(move.x)||!Number.isFinite(move.z)
      ||!valid(record.item,move.x,move.z))throw Error('Invalid item or placement in layout');
    moves.set(move.id,[move.x,move.z]);
  }
  return moves;
}
