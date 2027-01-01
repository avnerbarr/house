import {interior as roomFittings} from './services.js';
import {buildStairs} from './stairs.js?v=suite2';
import * as T from 'three';
import {panel} from './details.js?v=suite2';
import {hingedDoor} from './doors.js';
import {group,mesh,box} from './materials.js';

export function structureBuilder(parent,data,level,M){
  const root=group(parent,level), H=data.meta.defaultCeilingHeight;
  const floors=group(root,'floors'), ceilings=group(root,'ceilings');
  const walls={exterior:group(root,'exterior'),interior:group(root,'interior')};
  const rooms=data.rooms.filter(r=>r.level===level);
  const labels=[],blocks=[],sections=[],frames=[],doors=[],finishes=[];
  const patioPanels=[],gardenPanels=[];
  const paint=M.wall.clone();
  const wet=rooms.filter(r=>r.floorMaterial==='marble');
  const linings=[],overheads=[];
  function surface(g,id,points,mat,y,...cuts){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    for(const rooflight of cuts){
      if(!rooflight)continue;
      const [x,z,a,b]=rooflight;
      shape.holes.push(new T.Path([[x,z],[a,z],[a,b],[x,b]].map(([u,v])=>new T.Vector2(u,-v))));
    }
    const m=mesh(g,new T.ShapeGeometry(shape),mat,0,y,0);
    m.rotation.x=-Math.PI/2;
    m.name=m.userData.id=id;
    m.castShadow=false;
    return m;
  }
  function coffers(room,{bounds:[l,t,r,b],columns,rows,drop}){
    const grid=group(ceilings,room.id+'-coffers');
    const w=(r-l)/columns,d=(b-t)/rows;
    // Each stepped layer is one continuous grid, including the beam junctions.
    function layer(material,inset,offset,depth){
      const shape=new T.Shape();
      shape.moveTo(l,-t);shape.lineTo(r,-t);shape.lineTo(r,-b);shape.lineTo(l,-b);shape.closePath();
      for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
        const x=l+i*w,z=t+j*d,a=x+w-inset,c=z+d-inset;
        const hole=new T.Path();
        hole.moveTo(x+inset,-z-inset);hole.lineTo(x+inset,-c);
        hole.lineTo(a,-c);hole.lineTo(a,-z-inset);hole.closePath();
        shape.holes.push(hole);
      }
      const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
      mesh(grid,geo,material,0,H-offset-depth,0).rotation.x=-Math.PI/2;
    }
    layer(M.white,.15,0,.035);
    layer(M.strip,.126,.035,.012);
    layer(M.walnut,.117,.047,.026);
    layer(M.white,.096,.073,drop-.073);
  }
  const panels=data.meta.daylightPanels??{};
  const wells=Object.values(panels);
  const stair=buildStairs(root,level,data.meta,M,blocks);
  const fittings=data.meta.fittings?.[level];
  if(fittings)overheads.push(roomFittings(root,ceilings,M,H,fittings));
  stair.smallBasement=level==='basement'&&data.meta.smallBasement;
  for(const r of rooms){
    if(r.id.endsWith('-stairs')){
      const turn=stair.reverse?stair.start+stair.end-stair.turn:stair.turn;
      const point=stair.alongX?[turn,stair.middle]:[stair.middle,turn];
      labels.push([r.id,...point,.2,'room']);
      if(level==='upper'){
        const c=surface(ceilings,r.id+'-ceiling',r.vertices,M.white,H,r.rooflight);
        c.geometry.setIndex([...c.geometry.index.array].reverse());
        c.geometry.computeVertexNormals();
      }
      if(level==='basement'){
        surface(floors,r.id,r.vertices,M.oak,0);
        if(stair.wallReturn&&data.meta.stepped){
          // Close the ceiling over the lower treads beneath the front wing.
          const {toe,rear}=stair.wallReturn;
          const edge=stair.right+.3;
          const c=surface(ceilings,'stair-soffit',[[edge,turn],[toe,turn],[toe,rear],[edge,rear]],M.white,H);
          c.geometry.setIndex([...c.geometry.index.array].reverse());
          c.geometry.computeVertexNormals();
        }
      }
      continue;
    }
    const finish=r.floorMaterial;
    const floor=surface(floors,r.id,r.vertices,M[finish],0,panels[r.id]);
    if(r.path){
      // The parent floor already rotates the plan into world space.
      const path=surface(floor,r.id+'-path',r.path.vertices,M[r.path.material],0);
      path.rotation.x=0;path.position.z=.009;
    }
    if(finish==='oak')finishes.push(floor);
    labels.push([r.id,...r.eye,.08,'room']);
    // The perforated slab supplies the lower ceiling around the double-height opening.
    if(!r.outside&&!r.openToAbove){
      if(r.coffers)coffers(r,r.coffers);
      const c=surface(ceilings,r.id+'-ceiling',r.ceilingVertices??r.vertices,M.white,H,r.rooflight,...(r.id==='open-basement'?wells:[]));
      c.geometry.setIndex([...c.geometry.index.array].reverse());
      c.geometry.computeVertexNormals();
    }
  }
  function barrier(points,id){
    const g=group(root,id);
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[a,b]=points[i];
      const w=Math.abs(a-x)||.04,d=Math.abs(b-z)||.04;
      box(g,M.glass,(a+x)/2,.5,(b+z)/2,w,.99,d);
      box(g,M.metal,(a+x)/2,1.01,(b+z)/2,w,.04,d);
      blocks.push([Math.min(a,x),Math.min(b,z),Math.max(a,x),Math.max(b,z)]);
    }
  }
  if(data.meta.stairs.patio&&level==='ground'){
    const [l,t,,b]=data.meta.stairs.opening;
    barrier([[l,t],[l,b]],'living-guard');
  }
  if(data.meta.stepped&&!data.meta.stairs.patio&&!data.meta.stairs.courtSide&&level==='upper'){
    const [,t,r]=data.meta.stairs.opening;
    barrier([[r,t],[r,data.walls.find(w=>w.id==='W51').start[1]]],'lounge-guard');
  }
  if(data.meta.stairs.courtSide&&!stair.alongX&&level!=='basement'){
    const [left,,,end]=data.meta.stairs.opening;
    const edge=data.meta.court[3]+.1;
    if(end-edge>.3)barrier([[left,edge],[left,end]],'stair-side-guard');
  }
  if(stair.alongX&&level!=='basement'){
    const [left,top,right]=data.meta.stairs.opening;
    barrier([[left,top+.02],[right,top+.02]],'stair-guard');
  }
  if(level==='upper'){
    barrier(data.meta.atriumRail??data.meta.void.slice(1),'atrium');
    if(data.meta.entryVoid){
      const [left,top,right,bottom]=data.meta.entryVoid;
      const guard=[[left,top],[right,top]];
      if(data.meta.stairs.reverse)guard.unshift([left,bottom]);
      barrier(guard,'entry-guard');
      blocks.push([left,top,right,bottom]);
    }
    const terrace=rooms.find(r=>r.id==='hall-terrace');
    if(terrace){
      const [left,,corner,outer]=terrace.vertices;
      barrier([left,outer,corner],'hall-terrace-rail');
    }
    const deck=rooms.find(r=>r.id==='primary-terrace');
    if(deck){
      barrier([...deck.vertices,data.meta.roofs.upper[2]],'primary-terrace-rail');
      // Tilt the street-facing blades up towards the viewer below the terrace.
      const screen=group(root,'primary-privacy'),[, [edge,from],[,to]]=deck.vertices;
      const x=edge-.13,span=to-from,bays=Math.ceil(span/1.5);
      for(let i=0;i<=bays;i++)
        box(screen,M.metal,x-.075,.85,from+.04+(span-.08)*i/bays,.045,1.7,.045);
      for(let i=0;i<12;i++)
        box(screen,M.walnut,x,.38+i*.115,(from+to)/2,.14,.025,span-.04).rotation.z=.68;
      blocks.push([x-.1,from,edge,to]);
    }
    const balcony=rooms.find(r=>r.id==='balcony').vertices;
    if(data.meta.stepped)barrier([balcony[2],balcony[3],balcony[0],balcony[1]],'rail');
    else if(data.meta.openTerraces){
      barrier([...balcony.slice(4),balcony[0],balcony[1]],'rail');
    }else{
      const [,right,front,west]=rooms.find(r=>r.id==='loggia').vertices;
      const corner=data.meta.roofs.upper.find(([x,z])=>x===right[0]&&z>right[1]);
      barrier([corner,front,west],'terrace-rail');
      const terrace=rooms.find(r=>r.id==='loft').vertices;
      barrier([...balcony.slice(4),terrace[0],terrace[1]],'rail');
    }
    const [[x,z],,[a,b]]=data.meta.void;
    blocks.push([x,z,a,b]);
  }
  if(level==='ground'){
    const [a,b,c,d]=data.meta.site;
    const well=data.rooms.find(r=>r.id==='open-basement').rooflight;
    if(well){
    const [l,t,r,bottom]=well, mid=(l+r)/2, z=(t+bottom)/2;
    const skylight=group(root,'basement-skylight');
    box(skylight,M.glass,mid,-.032,z,r-l,.025,bottom-t).castShadow=false;
    for(const x of [l,r,mid-.36,mid+.36])
      box(skylight,M.metal,x,-.111,z,.04,.196,bottom-t);
    for(const v of [t,bottom])box(skylight,M.metal,mid,-.111,v,r-l+.04,.196,.04);
    }
    for(const [id,[l,t,r,b]] of Object.entries(panels)){
      const frame=group(root,id+'-rooflight');
      const x=(l+r)/2,z=(t+b)/2,depth=data.meta.slab;
      box(frame,M.glass,x,-.015,z,r-l,.03,b-t).castShadow=false;
      const spans=Math.ceil((r-l)/.98);
      for(let i=0;i<=spans;i++)box(frame,M.metal,l+(r-l)*i/spans,-depth/2,z,.04,depth,b-t);
      for(const edge of [t,b])box(frame,M.metal,x,-depth/2,edge,r-l+.04,depth,.04);
    }
    surface(floors,'garden',data.meta.lot??[[a,b],[c,b],[c,d],[a,d]],M.lawn,-.055,data.meta.stairs.opening,well,...wells);
    const pool=rooms.find(r=>r.id==='pool');
    const rim=pool.vertices.map(([x,z],i)=>[x+(i===0||i===5?-.28:.28),z+(i>=4?.28:-.28)]);
    surface(floors,'coping',rim,M.white,-.017);
  }
  function interior(x,z){
    return rooms.some(r=>{
      if(r.outside)return false;
      let inside=false;
      r.vertices.forEach(([a,b],i)=>{
        const [c,d]=r.vertices[(i+1)%r.vertices.length];
        if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
      });
      return inside;
    });
  }
  for(const w of data.walls.filter(w=>w.level===level)){
    const g=group(walls[w.type],w.id),[x,z]=w.start,[a,b]=w.end;
    const vertical=x===a,len=Math.hypot(a-x,b-z),t=w.thickness;
    g.position.set(x,0,z);
    g.rotation.y=vertical?-Math.PI/2:0;
    labels.push([w.id,(x+a)/2,(z+b)/2,w.height,'wall']);
    function block(l,r){
      blocks.push(vertical?[x-t/2,z+l,x+t/2,z+r]:[x+l,z-t/2,x+r,z+t/2]);
    }
    function segment(l,r,low=0,high=w.height){
      if(r-l<.00001||high<=low)return;
      const m=box(g,paint,(l+r)/2,0,0,r-l,1,t);
      const cap=box(g,M.cut,(l+r)/2,0,0,r-l,.014,t);
      // Match plaster scale and phase on either side of a window or door.
      if(data.meta.tropical){
        const {uv,position}=m.geometry.attributes;
        for(let i=0;i<uv.count;i++)
          uv.setXY(i,(vertical?z:x)+(l+r)/2+position.getX(i)+position.getZ(i),
            low+(position.getY(i)+.5)*(high-low));
      }
      sections.push({m,cap,low,high});
      // Intersect each solid wall section with the bathroom's inner face.
      // Reuse the opening splits so even the sill and lintel line up.
      for(const room of wet){
        const [[west,north],,[east,south]]=room.vertices;
        const start=vertical?z:x;
        const from=Math.max(l,(vertical?north:west)-start);
        const to=Math.min(r,(vertical?south:east)-start);
        if(to<=from)continue;
        for(const side of [-1,1]){
          const face=vertical?x-side*t/2:z+side*t/2;
          const edge=vertical?(side>0?east:west):(side>0?north:south);
          if(Math.abs(face-edge)>.001)continue;
          const geo=new T.PlaneGeometry(to-from,high-low);
          const uv=geo.attributes.uv;
          for(let i=0;i<uv.count;i++){
            const along=side>0?from+uv.getX(i)*(to-from):to-uv.getX(i)*(to-from);
            uv.setXY(i,start+along,(low+uv.getY(i)*(high-low)));
          }
          const sheet=mesh(g,geo,M.polished,(from+to)/2,(low+high)/2,side*(t/2+.003));
          sheet.rotation.y=side<0?Math.PI:0;
          sheet.castShadow=false;
          linings.push(sheet);
        }
      }
      if(low===0){
        block(l,r);
        // Clip each run to occupied wall faces, excluding junctions and outside edges.
        for(const side of [-1,1]){
          const depth=side*(t/2+.008);
          const count=Math.ceil((r-l)/.02);
          let from=null;
          for(let i=0;i<=count;i++){
            const at=l+(r-l)*i/count,mid=at+(r-l)/count/2;
            const inside=i<count&&interior(vertical?x-depth:x+mid,vertical?z+mid:z+depth);
            if(inside&&from===null)from=at;
            if(!inside&&from!==null){
              box(g,M.white,(from+at)/2,.04,depth,at-from,.08,.016);
              const shade=mesh(g,new T.PlaneGeometry(at-from,.19),M.edge,(from+at)/2,.001,depth+side*.103);
              shade.rotation.order='YXZ';
              shade.rotation.set(-Math.PI/2,side>0?Math.PI:0,0);
              shade.raycast=()=>{};
              from=null;
            }
          }
        }
      }
    }
    if(w.overhead){
      const {bottom,depth,panels}=w.overhead;
      const row=group(g,w.id+'-cabinet-casing'),width=len-.02,h=w.height-bottom-.01;
      row.position.set(.01,bottom,-t/2);
      overheads.push(row);
      box(row,M.walnut,width/2,h/2,-(depth-.024)/2,width,h,depth-.024);
      for(let i=0;i<panels;i++)
        panel(row,M.veneer,(i+.5)*width/panels,h/2,-depth+.012,width/panels-.012,h,.024);
    }
    let cursor=0;
    for(const o of data.openings.filter(o=>o.wallId===w.id).sort((a,b)=>a.offset-b.offset)){
      const l=o.offset,s=o.width,r=l+s,y=o.sillHeight,h=o.height;
      segment(cursor,l);segment(l,r,0,y);segment(l,r,y+h);
      cursor=r;
      const frame=group(g,o.id);
      frame.position.x=l;
      labels.push([o.id,vertical?x:x+l+s/2,vertical?z+l+s/2:z,y+h/2,'opening']);
      if(o.type==='door'){
        doors.push(hingedDoor(frame,o,t,M,blocks));
      }else if(o.foldAway){
        // Sliding glass leaves park perpendicular to the track, on the patio side.
        // Corner doors meet on the track axes while the lintels butt at the wall face.
        const start=o.trackStart??0,length=s+(o.trackEnd??0)-start;
        const n=Math.ceil(length/.72),span=length/n,leaves=[];
        const panes=group(frame,o.id+'-glazing');
        panes.position.x=start;
        frames.push({panes,y,h,symbol:group(frame,o.id+'-plan')});
        box(panes,M.metal,length/2,h-.018,0,length,.036,.06);
        box(panes,M.metal,length/2,.006,0,length,.012,.06);
        for(let i=0;i<n;i++){
          const leaf=group(panes,o.id+'-'+i+'-glazing');
          leaves.push(leaf);
          box(leaf,M.glass,0,h/2,0,span-.01,h-.08,.012);
          for(const side of [-1,1]){
            box(leaf,M.metal,0,h/2+side*(h/2-.042),0,span,.04,.038);
            box(leaf,M.metal,side*(span-.01)/2,h/2,0,.01,h-.08,.03);
          }
        }
        const [west,,east,edge]=data.meta.court;
        const access=o.type==='sliding',bounds=[];
        if(access||vertical&&level==='ground')blocks.push(bounds);
        else if(!vertical)barrier([[x+l,z+.04],[x+r,z+.04]],'landing-glass');
        if(vertical&&data.meta.stairs.courtSide&&level==='upper')
          barrier([[west-.02,z+l],[west-.02,z+r]],'court-side-guard');
        if(vertical&&!access&&level==='ground'){
          barrier([[west-.02,z+l],[west-.02,z+r]],'patio-guard');
        }
        const panels=o.backyard?gardenPanels:patioPanels;
        if(o.backyard)panes.userData.stackWidth=n*.046;
        panels.push(open=>{
          for(const [i,leaf] of leaves.entries()){
            const stack=o.stackAt==='start'?i*.046:length-i*.046;
            leaf.rotation.y=open?Math.PI/2:0;
            leaf.position.set(open?stack:(i+.5)*span,0,open?(o.backyard?1:-1)*(t+span)/2:0);
          }
          if(vertical&&level==='ground'){
            bounds.length=0;
            if(open)bounds.push(o.backyard?x-t/2-span:west,z+l-.02,o.backyard?x-t/2:west+span,z+l+n*.046);
            else bounds.push(x-t/2,z+l,x+t/2,z+r);
          }
          if(access&&!vertical)bounds.splice(0,4,...(open?[east-.06-n*.046,edge-span,east,edge]:[x+l,z-t/2,x+r,z+t/2]));
        });
      }else{
        const slide=o.type==='sliding',n=Math.max(1,Math.round(s/1.05));
        if(slide){
          box(frame,M.stone,s/2,-.015,0,s,.03,t);
          if(o.stackAt==='end')block(l+s/2,r);
          else block(l,l+s/2);
        }
        const panes=group(frame,o.id+'-glazing');
        const symbol=group(frame,o.id+'-plan');
        if(!slide){
          box(symbol,M.white,s/2,.504,0,s,.015,t);
          for(const side of [-1,1])box(symbol,M.metal,s/2,.518,side*t*.27,s,.012,.016);
          for(let i=0;i<=n;i++)box(symbol,M.metal,.01+(s-.02)*i/n,.518,0,.02,.012,t);
        }
        // Seat the frame on the sill so their top faces never compete for depth.
        const sill=slide?0:.04,frameHeight=h-sill;
        if(sill)box(panes,M.white,s/2,sill/2,0,s,sill,t+.08);
        panes.position.y=y;frames.push({panes,y,h,symbol});
        for(let i=0;i<n;i++){
          const span=s/n;
          const u=slide?(o.stackAt==='end'?s/2:0)+(i+.5)*span/2:(i+.5)*span;
          const width=slide?span/2:span;
          for(const side of [-1,1])box(panes,M.glass,u,sill+frameHeight/2,side*.014,width-.04,frameHeight-.08,.006);
          for(const dir of [-1,1]){
            box(panes,M.metal,u+dir*(width-.02)/2,sill+frameHeight/2,0,.02,frameHeight,.055);
            box(panes,M.metal,u,dir<0?sill+.02:h-.02,0,width-.04,.04,.055);
          }
        }
      }
    }
    segment(cursor,len);
  }
  function view(mode){
    const full=mode!=='plan',height=full?Infinity:.48;
    for(const sheet of linings)sheet.visible=full;
    for(const row of overheads)row.visible=full;
    ceilings.visible=mode==='walk'||mode==='house';
    const stairs=root.getObjectByName('steps');
    if(stairs)stairs.scale.y=full?1:.15;
    for(const {m,cap,low,high} of sections){
      const top=Math.min(high,height);
      m.visible=top>low;
      m.scale.y=Math.max(.001,top-low);
      m.position.y=(top+low)/2;
      cap.visible=!full&&m.visible;
      cap.position.y=top+.007;
    }
    for(const {panes,h,y,symbol} of frames){
      symbol.visible=mode==='plan';
      panes.visible=y<height&&(!symbol.visible||y===0);
      panes.scale.y=Math.max(.001,Math.min(1,(height-y)/h));
    }
    for(const update of doors)update(!full);
  }
  return {root,rooms,blocks,labels,patioPanels,gardenPanels,stair,view,interior,site:data.meta.site,finish(wall,floor){
    paint.color.copy(M[wall].color);
    for(const m of finishes)m.material=M[floor];
  }};
}
