import {reflections} from './reflections.mjs';
// Bake projected floor/ceiling irradiance and a waist-height probe plane.
// Units are metres. Only permanent architecture participates in visibility.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {telAvivSun} from '../src/solar.js';

const open=process.argv.includes('--open');
const directory=new URL('../../designs/olive-court-'+(open?'d':'c')+'/default/',import.meta.url);
const [data,items]=['structure','furniture'].map(k=>JSON.parse(fs.readFileSync(new URL(k+'.json',directory))));
const width=100,depth=44,step=.25,H=data.meta.defaultCeilingHeight;
const pixels=[];
const hours=[8,13,17,20];
const {hypot,abs,max,min}=Math;
for(const level of ['basement','ground','upper']){
  const walls=data.walls.filter(w=>w.level===level).map(w=>({
    ...w,vertical:w.start[0]===w.end[0],holes:data.openings.filter(o=>o.wallId===w.id)
  }));
  const rooms=data.rooms.filter(r=>r.level===level&&!r.outside);
  const sources=[];
  for(const wall of walls){
    const [x,z]=wall.start;
    for(const o of wall.holes){
      if(o.type==='door')continue;
      const count=Math.ceil(o.width/.6);
      for(let i=0;i<count;i++){
        const u=o.offset+(i+.5)*o.width/count;
        sources.push({x:x+(wall.vertical?0:u),z:z+(wall.vertical?u:0),y:o.sillHeight+o.height*.55,
          power:o.width*o.height/count,wall});
      }
    }
  }
  for(const room of rooms){
    if(room.rooflight){
      const [x,z,a,b]=room.rooflight;
      sources.push({x:(a+x)/2,z:(b+z)/2,y:H,power:(a-x)*(b-z)});
    }
    const fixtures=room.lights??(room.id==='open-basement'?
      [2,6,10,14,18,22].flatMap(x=>[1.6,4.5,7.7].filter(z=>!(x===2&&z===1.6||x>=14&&z>7)).map(z=>[x,z]))
      :[room.eye]);
    for(const [x,z] of fixtures)sources.push({x,z,y:H-.25,lamp:true,power:2.5});
  }
  function visible(x,y,z,source){
    for(const w of walls){
      if(w===source.wall)continue;
      const [a,b]=w.start,[c,d]=w.end;
      const t=w.vertical?(a-x)/(source.x-x):(b-z)/(source.z-z);
      if(!(t>0&&t<1))continue;
      const u=w.vertical?z+t*(source.z-z)-b:x+t*(source.x-x)-a;
      if(u<0||u>c-a+d-b)continue;
      const h=y+(source.y-y)*t;
      if(!w.holes.some(o=>u>=o.offset&&u<=o.offset+o.width&&h>=o.sillHeight&&h<=o.sillHeight+o.height))return false;
    }
    return true;
  }
  const suns=hours.map(telAvivSun);
  const maps=hours.map(()=>[]);
  for(const y of [.08,H/2,H-.08])for(let j=0;j<depth;j++)for(let i=0;i<width;i++){
    const x=(i+.5)*step,z=(j+.5)*step;
    const rgb=hours.map(()=>[0,0,0]);
    let edge=1;
    for(const {start:[a,b],end:[c,d],thickness} of walls){
      const gap=hypot(max(a-x,x-c,0),max(b-z,z-d,0))-thickness/2;
      edge=min(edge,.55+.45*min(1,max(0,gap)*2.6));
    }
    for(const s of sources){
      const dx=s.x-x,dz=s.z-z,dy=s.y-y,r=hypot(dx,dy,dz);
      if(r>8||!visible(x,y,z,s))continue;
      const incidence=s.wall?abs(s.wall.vertical?dx:dz):abs(dy);
      const gain=s.power*(.24+.76*incidence/max(.1,r))/(1.3+r*r);
      for(const [k,sun] of suns.entries()){
        if(Boolean(s.lamp)!==(k===3))continue;
        const facing=max(0,(dx*sun.x+dz*sun.z+dy*sun.y)/max(.1,r));
        const warm=s.lamp?gain:gain*facing**3*.85;
        const sky=s.lamp?0:gain*(.24+.32*sun.y);
        rgb[k][0]+=warm+sky*.82;
        rgb[k][1]+=warm*.74+sky*.92;
        rgb[k][2]+=warm*.48+sky;
      }
    }
    for(let k=0;k<4;k++){
      const [r,g,b]=rgb[k];
      // Square-root encoding keeps dark gradients while storing up to 4x white.
      for(const v of [r,g,b])maps[k].push(Math.round(255*Math.sqrt(min(4,v*edge)/4)));
    }
  }
  // Transfer one diffuse bounce from nearby lit patches, rejecting paths through walls.
  const direct=maps.map(m=>m.slice());
  for(let layer=0;layer<3;layer++)for(let j=0;j<depth;j++)for(let i=0;i<width;i++){
    const x=(i+.5)*step,z=(j+.5)*step,y=[.08,H/2,H-.08][layer];
    const dest=((layer*depth+j)*width+i)*3;
    const neighbors=[];
    for(const u of [-4,0,4])for(const v of [-4,0,4]){
      if(!u&&!v||i+u<0||i+u>=width||j+v<0||j+v>=depth)continue;
      if(visible(x,y,z,{x:x+u*step,y,z:z+v*step}))neighbors.push(dest+(v*width+u)*3);
    }
    for(const [k,map] of maps.entries())for(let c=0;c<3;c++){
      let bounce=0;
      for(const n of neighbors)bounce+=direct[k][n+c]**2;
      const reflectance=layer===0?[.51,.38,.26][c]:.46;
      map[dest+c]=min(255,Math.round(Math.sqrt(map[dest+c]**2+reflectance*bounce/8)));
    }
  }
  for(const map of maps){
    assert.equal(map.length,width*depth*3*3);
    assert(map.some(v=>v>0)&&map.every(Number.isFinite));
    pixels.push(...map);
  }
}
assert(pixels.some(v=>v>128));
const output=JSON.stringify({width,depth,step,hours,...reflections(data,{width,depth,step}),bytes:Buffer.from(pixels).toString('base64')})+'\n';
const path=new URL('../../assets/lighting/'+(open?'open':'closed')+'.json',import.meta.url);
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(path,'utf8'),output,'Stale irradiance bake');
else fs.writeFileSync(path,output);
