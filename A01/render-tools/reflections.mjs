// Compact equirectangular probes of the permanent room shell, excluding movable furniture.
export function reflections(data,{width,depth,step}){
  const size=48,pixels=[],index=[];
  const H=data.meta.defaultCeilingHeight;
  function inside({vertices},x,z){
    let odd=false;
    vertices.forEach(([a,b],i)=>{
      const [c,d]=vertices[(i+1)%vertices.length];
      if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))odd=!odd;
    });
    return odd;
  }
  for(const level of ['basement','ground','upper']){
    const walls=data.walls.filter(w=>w.level===level);
    const rooms=data.rooms.filter(r=>r.level===level&&!r.outside);
    const base=pixels.length/(size*size*2);
    for(let j=0;j<depth;j++)for(let i=0;i<width;i++){
      const k=rooms.findIndex(r=>inside(r,(i+.5)*step,(j+.5)*step));
      index.push(k<0?0:base+k+1);
    }
    for(const room of rooms){
      const [x,z]=room.eye;
      for(let j=0;j<size/2;j++)for(let i=0;i<size;i++){
        const az=((i+.5)/size*2-1)*Math.PI,el=((j+.5)*2/size-.5)*Math.PI;
        const dx=Math.cos(az)*Math.cos(el),dz=Math.sin(az)*Math.cos(el),dy=Math.sin(el);
        let distance=H/2/Math.abs(dy);
        let color=dy>0?[142,138,130]:[110,87,64];
        const light=room.rooflight;
        if(dy>0&&light&&x+dx*distance>light[0]&&x+dx*distance<light[2]&&
          z+dz*distance>light[1]&&z+dz*distance<light[3])color=[226,241,255];
        for(const {start:[a,b],end:[c,d],id} of walls){
          const t=a===c?(a-x)/dx:(b-z)/dz;
          const u=a===c?z+t*dz-b:x+t*dx-a;
          if(!(t>0&&t<distance&&u>=0&&u<=c-a+d-b))continue;
          const y=H/2+t*dy;
          const hole=data.openings.find(o=>o.wallId===id&&u>o.offset&&u<o.offset+o.width&&
            y>o.sillHeight&&y<o.sillHeight+o.height);
          distance=t;
          color=!hole?[122,117,108]:hole.type==='door'?[81,67,56]:[216,235,255];
        }
        pixels.push(...color,255);
      }
    }
  }
  return {size,indices:Buffer.from(index).toString('base64'),probes:Buffer.from(pixels).toString('base64')};
}
