import {footprint} from './layout.js';

// All room boundaries in A.01 are orthogonal. Pick a label point in the largest
// horizontal strip, including for L-shaped rooms.
export function roomSize({vertices}){
  const xs=vertices.map(p=>p[0]),zs=vertices.map(p=>p[1]);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs);
  const edges=vertices.map((p,i)=>[p,vertices[(i+1)%vertices.length]]);
  const area=Math.abs(edges.reduce((sum,[[x,z],[a,b]])=>sum+x*b-z*a,0))/2;
  const rows=[...new Set(zs)].sort((a,b)=>a-b);
  let best=0,anchor;
  for(let i=1;i<rows.length;i++){
    const z=(rows[i]+rows[i-1])/2;
    const cuts=edges.filter(([[,a],[,b]])=>(a>z)!==(b>z)).map(([[x]])=>x).sort((a,b)=>a-b);
    for(let j=0;j<cuts.length;j+=2){
      const score=(cuts[j+1]-cuts[j])*(rows[i]-rows[i-1]);
      if(score>best){best=score;anchor=[(cuts[j]+cuts[j+1])/2,z]}
    }
  }
  return {width:right-left,depth:bottom-top,area,anchor,irregular:Math.abs(area-(right-left)*(bottom-top))>.00001};
}

export function outsideFaces(walls){
  const x=[],z=[];
  for(const {start:[a,b],end:[c,d],thickness:t,type} of walls){
    if(type!=='exterior')continue;
    x.push(a-(a===c?t/2:0),c+(a===c?t/2:0));
    z.push(b-(b===d?t/2:0),d+(b===d?t/2:0));
  }
  return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)];
}

// Sweep strips between wall ends. Only consecutive facing walls bound a clear span.
export function wallSpans(walls){
  const spans=[];
  for(const axis of [0,1]){
    const k=1-axis;
    const faces=walls.filter(w=>w.start[axis]===w.end[axis]).sort((a,b)=>a.start[axis]-b.start[axis]);
    const cross=walls.filter(w=>w.start[k]===w.end[k]);
    const cuts=[...new Set([...faces.flatMap(w=>[w.start[k],w.end[k]]),
      ...cross.flatMap(w=>[w.start[k]-w.thickness/2,w.start[k]+w.thickness/2])])].sort((a,b)=>a-b);
    const pairs=new Map();
    for(let i=1;i<cuts.length;i++){
      const lo=cuts[i-1],hi=cuts[i];
      const active=faces.filter(w=>w.start[k]<=lo&&w.end[k]>=hi);
      for(let j=1;j<active.length;j++){
        const a=active[j-1],b=active[j];
        const from=a.start[axis]+a.thickness/2,to=b.start[axis]-b.thickness/2;
        if(to-from<.45||cross.some(w=>Math.abs(w.start[k]-(lo+hi)/2)<w.thickness/2&&
          w.start[axis]<to&&w.end[axis]>from))continue;
        const key=from+':'+to,last=pairs.get(key);
        if(last?.hi===lo)last.hi=hi;
        else{
          const span={axis,from,to,lo,hi};
          pairs.set(key,span);spans.push(span);
        }
      }
    }
  }
  return spans.filter(s=>s.hi-s.lo>.42);
}

export function planSpans(data,level){
  const walls=data.walls.filter(w=>w.level===level);
  if(data.meta.stepped){
    // Measure to the stair threshold and deck edge without building walls there.
    const [left,top,right]=data.meta.stairs.opening;
    if(data.meta.stairs.patio||data.meta.stairs.courtSide){
      const bottom=data.meta.stairs.opening[3];
      walls.push({start:[left,top],end:[left,bottom],thickness:0},
        {start:[left,bottom],end:[right,bottom],thickness:0});
      if(data.meta.stairs.courtSide)walls.push({start:[right,top],end:[right,bottom],thickness:0});
    }else if(level==='basement'){
      const {toe,rear}=data.meta.stairs.wallReturn;
      walls.push({start:[left,top],end:[(left+right)/2,top],thickness:0},
        {start:[toe,top+data.meta.stairs.run],end:[toe,rear],thickness:0});
    }else walls.push({start:[left,top],end:[right,top],thickness:0});
    if(level==='upper'&&!data.meta.stairs.patio&&!data.meta.stairs.courtSide)walls.push({start:[right,top],end:[right,walls.find(w=>w.id==='W51').start[1]],thickness:0});
    if(level==='ground'){
      const [,,end,start]=data.rooms.find(r=>r.id==='porch').vertices;
      walls.push({start,end,thickness:0});
    }
  }
  return wallSpans(walls);
}

// Recompute from the live layout so moving a counter also moves its arrows.
export function detailSpans(data,model,open){
  const ids=data.meta.planDetails;
  if(!ids||model.root.name!=='ground')return [];
  const box=key=>{
    const obj=model.furniture.getObjectByName(ids[key]);
    return footprint({dimensions:obj.userData.dimensions,rotationY:obj.rotation.y},obj.position.x,obj.position.z);
  };
  const spans=[];
  function add(axis,from,to,at,label){
    if(to>from)spans.push({axis,from,to,lo:at,hi:at,detail:true,label});
  }
  function gap(axis,a,b){
    const k=1-axis,lo=Math.max(a[k],b[k]),hi=Math.min(a[k+2],b[k+2]);
    if(lo<hi)add(axis,a[axis+2],b[axis],(lo+hi)/2);
  }
  const island=box('island'),side=box('side'),back=box('back'),fridge=box('fridge');
  gap(0,side,island);
  gap(1,island,back);
  gap(1,island,fridge);
  gap(1,box('sofa'),box('stool'));
  const door=data.openings.find(o=>o.id===ids.exit);
  const wall=data.walls.find(w=>w.id===door.wallId);
  const start=wall.start[1]+door.offset,end=start+door.width;
  add(1,start,end,wall.start[0]);
  if(open){
    const stack=model.root.getObjectByName(door.id+'-glazing').userData.stackWidth;
    add(1,start+stack,end,wall.start[0]-.65,'clear');
  }
  const hob=box('hob');
  for(const part of [island,side,back,fridge,box('pantry'),box('table'),hob]){
    const [l,t,r,b]=part;
    add(0,l,r,t+(b-t)*(part===back?.15:part===hob?.83:.35));
    add(1,t,b,l+(r-l)*.90);
  }
  return spans;
}

export function planDimensions(data){
  const layer=document.querySelector('#dimensions'),button=document.querySelector('#dims');
  const grid=document.querySelector('#grid');
  grid.onclick=()=>grid.setAttribute('aria-pressed',grid.getAttribute('aria-pressed')!=='true');
  const ctx=layer.getContext('2d');
  const sizes=new Map(data.rooms.map(r=>[r.id,roomSize(r)]));
  const bounds=new Map(data.meta.levels.map(id=>[id,outsideFaces(data.walls.filter(w=>w.level===id))]));
  const spans=new Map(data.meta.levels.map(id=>[id,planSpans(data,id)]));
  let mode=0;
  button.textContent='Wall arrows ↔';
  button.onclick=()=>{
    mode=(mode+1)%3;
    button.textContent=['Wall arrows ↔','Hide dimensions','Room dimensions'][mode];
    button.setAttribute('aria-pressed',mode!==2);
  };
  function dimension(x,y,length,value,vertical=false){
    ctx.save();ctx.translate(x,y);
    if(vertical)ctx.rotate(-Math.PI/2);
    ctx.beginPath();
    ctx.moveTo(-length/2,0);ctx.lineTo(length/2,0);
    for(const u of [-length/2,length/2]){
      ctx.moveTo(u,-8);ctx.lineTo(u,19);
      const v=u-Math.sign(u)*7;
      ctx.moveTo(v,-4);ctx.lineTo(u,0);ctx.lineTo(v,4);
    }
    ctx.stroke();
    ctx.fillStyle='#203f39';ctx.fillRect(-35,-10,70,20);
    ctx.fillStyle='white';ctx.font='600 12px system-ui';ctx.fillText(value.toFixed(2)+' m',0,0);
    ctx.restore();
  }
  return (camera,model,hide,dpr=Math.min(devicePixelRatio,2))=>{
    button.hidden=!camera.isOrthographicCamera;
    layer.hidden=button.hidden;
    if(layer.hidden)return;
    const w=innerWidth,h=innerHeight;
    if(layer.width!==Math.round(w*dpr)||layer.height!==Math.round(h*dpr)){
      layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='#203f39';
    const scale=h*camera.zoom/(camera.top-camera.bottom);
    const X=x=>w/2+(x-camera.position.x)*scale,Z=z=>h/2+(z-camera.position.z)*scale;
    const [l,t,r,b]=bounds.get(model.root.name);
    ctx.save();
    if(grid.getAttribute('aria-pressed')==='true'&&scale>=6){
      ctx.save();
      ctx.beginPath();
      ctx.rect(X(l-.5),Z(t-.5),(r-l+1)*scale,(b-t+1)*scale);
      if(model.root.name==='ground'&&model.rooms.some(room=>room.id==='pool'&&model.root.getObjectByName('pool')?.visible)){
        ctx.rect(0,0,w,h);
      }
      for(const room of model.rooms.filter(room=>room.outside&&model.root.getObjectByName(room.id)?.visible)){
        const {width,depth}=sizes.get(room.id);
        ctx.rect(X(Math.min(...room.vertices.map(v=>v[0]))),Z(Math.min(...room.vertices.map(v=>v[1]))),width*scale,depth*scale);
      }
      ctx.clip();ctx.beginPath();
      const step=scale/2;
      for(let x=X(0)%step;x<w;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,h)}
      for(let z=Z(0)%step;z<h;z+=step){ctx.moveTo(0,z);ctx.lineTo(w,z)}
      ctx.strokeStyle='#0e3a34';ctx.globalAlpha=Math.min(.24,step*.02);ctx.lineWidth=.8;ctx.stroke();ctx.restore();
    }
    // Use whole metric intervals even when zoomed into a piece of furniture.
    const limit=Math.min(w*.39,450)/scale;
    let unit=1;
    while(unit>limit)unit/=10;
    const ticks=[0,1,2,5].filter(n=>n*unit<=limit);
    const length=ticks.at(-1)*unit*scale;
    ctx.translate(Math.round(w*.03)+10,h-(w<=1060?183:99));
    ctx.fillStyle='#fffffff2';ctx.beginPath();ctx.roundRect(-10,-24,length+38,36,7);ctx.fill();
    ctx.font='600 11px system-ui';ctx.fillStyle='#193f37';
    ctx.fillRect(0,0,length,2);
    for(const n of ticks){
      const v=n*unit,u=v*scale;
      ctx.fillRect(u-1,-4,2,10);
      if(n===0||n===ticks.at(-1)||unit*scale>32)
        ctx.fillText(n===0?'0':v>=1?v+' m':+(v*100).toPrecision(3)+' cm',u,-13);
    }
    ctx.restore();
    if(mode===2||hide||document.body.classList.contains('editing'))return;
    dimension(X((l+r)/2),Z(t)-24,(r-l)*scale,r-l);
    const west=Math.min(l,...model.rooms.filter(room=>room.level==='upper').flatMap(room=>room.vertices.map(([x])=>x)));
    dimension(X(west)-24,Z((t+b)/2),(b-t)*scale,b-t,true);
    const used=[];
    if(model.root.name==='upper'&&(data.meta.entryVoid||data.meta.stepped)&&scale>25){
      const [[l,t],,[r,b]]=data.meta.void;
      const names=[[data.rooms.some(r=>r.id==='dining'&&r.openToAbove)?'living & dining':'living room',[l,t,r,b]]];
      if(data.meta.entryVoid)names.push(['entrance',data.meta.entryVoid]);
      for(const [name,[left,top,right,bottom]] of names){
        const x=X((left+right)/2),y=Z((top+bottom)/2);
        ctx.fillStyle='#36564d';
        ctx.font='600 '+Math.min(12,scale*.28)+'px system-ui';
        ctx.fillText('Open to',x,y-7);
        ctx.fillText(name,x,y+7);
        used.push([x,y,scale,16]);
      }
    }
    if(model.root.name==='basement'&&data.meta.daylightPanels&&mode===0){
      ctx.save();ctx.setLineDash([4,3]);ctx.strokeStyle='#277382';ctx.fillStyle='#276d79';
      ctx.font='600 10px system-ui';
      for(const [l,t,r,b] of Object.values(data.meta.daylightPanels)){
        ctx.strokeRect(X(l),Z(t),(r-l)*scale,(b-t)*scale);
        if((r-l)*scale>85)ctx.fillText('Rooflight above',X((l+r)/2),Z((t+b)/2));
      }
      ctx.restore();
    }
    if(mode===1){
      const labels=[];
      const details=detailSpans(data,model,document.querySelector('#open-backyard')?.checked);
      for(const {axis,from,to,lo,hi,detail,label} of [...details,...spans.get(model.root.name)]){
        const len=(to-from)*scale;
        const half=label?34:20;
        if(len<half*2+9)continue;
        const mid=(from+to)/2;
        for(const f of detail?[0]:data.meta.stepped?[.35,.65,.18,.82,.1,.9]:[.35,.65,.18,.82]){
          const v=lo+(hi-lo)*f,x=X(axis?v:mid),y=Z(axis?mid:v);
          const dx=axis?9:half+4,dy=axis?half+4:9;
          if(used.some(([u,v,p,q])=>Math.abs(x-u)<dx+p+2&&Math.abs(y-v)<dy+q+2))continue;
          used.push([x,y,dx,dy]);
          ctx.save();ctx.translate(x,y);
          if(axis)ctx.rotate(-Math.PI/2);
          ctx.beginPath();
          for(const s of [-1,1]){
            const e=s*len/2;
            ctx.moveTo(0,0);ctx.lineTo(e,0);ctx.lineTo(e-s*6,-3);
            ctx.moveTo(e,0);ctx.lineTo(e-s*6,3);
          }
          ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();
          ctx.strokeStyle='#143d36';ctx.lineWidth=1.4;ctx.stroke();
          labels.push([x,y,axis,to-from,detail,label,half]);
          ctx.restore();break;
        }
      }
      for(const [x,y,axis,value,detail,label,half] of labels){
          ctx.save();ctx.translate(x,y);
          if(axis)ctx.rotate(-Math.PI/2);
          ctx.fillStyle=detail?'#90441f':'#153f38';ctx.fillRect(-half,-8,half*2,16);
          ctx.fillStyle='white';ctx.font='600 10px system-ui';ctx.fillText(value.toFixed(2)+' m'+(label?' '+label:''),0,0);
          ctx.restore();
      }
      return;
    }
    for(const room of model.rooms){
      if(model.root.getObjectByName(room.id)?.visible===false)continue;
      const {anchor:[a,c],width,depth,area,irregular}=sizes.get(room.id);
      const x=X(a),center=Z(c);
      const large=scale>=38&&width*scale>103;
      const lines=[(irregular?'max ':'')+width.toFixed(2)+(large?' × ':'×')+depth.toFixed(2)+' m'];
      if(room.clearWidth)lines[0]=room.clearWidth.toFixed(2)+' m clear';
      if(large)lines.unshift(room.name);
      if(large||scale>25)lines.push(area.toFixed(1)+' m²');
      ctx.font='600 '+(large?12:10)+'px system-ui';
      const dx=Math.max(...lines.map(s=>ctx.measureText(s).width))/2+(large?5:3),dy=lines.length*7+3;
      if(x+dx<0||x-dx>w||center+dy<0||center-dy>h)continue;
      const offset=depth*scale/2-dy;
      const options=[center];
      if(!irregular&&offset>0)options.push(center-offset,center+offset);
      const y=options.find(y=>!used.some(([u,v,p,q])=>Math.abs(x-u)<dx+p+2&&Math.abs(y-v)<dy+q+2));
      if(y===undefined)continue;

      used.push([x,y,dx,dy]);
      ctx.fillStyle='rgba(255,255,251,.94)';ctx.beginPath();ctx.roundRect(x-dx,y-dy,2*dx,2*dy,5);ctx.fill();
      lines.forEach((s,i)=>{
        ctx.fillStyle=s.endsWith('m²')?'#506861':'#153a34';
        ctx.fillText(s,x,y+(i-(lines.length-1)/2)*14);
      });
    }
  };
}
