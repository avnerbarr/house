import {gardenServices,roofPlant} from './services.js';
import {environmentBuilder} from './environment.js';
import {summerGarden,photovoltaics} from './garden.js';
import {tropical,entranceCourt} from './tropical.js';
import {olive} from './olive.js';
import {planting} from './planting.js';
import {boundary} from './boundary.js?v=garden1';
import * as T from 'three';
import {group,box,mesh,timber} from './materials.js';

// Local u runs along the facade, depth points outwards. All pieces share the sunshade batch.
function dressExterior(accents,M,H,height,faces){
  function face(street,plane,base){
    const panelHeight=H-.18;
    const part=(mat,u,y,d,w,h,t)=>street
      ?box(accents,mat,plane+d,base+y,u,t,h,w)
      :box(accents,mat,u,base+y,plane+d,w,h,t);
    function battens(left,right){
      const span=right-left,n=Math.ceil(span/.115);
      part(M.metal,(left+right)/2,panelHeight/2,.012,span,panelHeight,.024);
      for(let i=0;i<n;i++)
        part(M.walnut,left+(i+.5)*span/n,panelHeight/2,.061,.078,panelHeight,.08);
    }
    function shade(left,right,top,depth){
      const mid=(left+right)/2,w=right-left;
      part(M.metal,mid,top,depth/2,w,.085,depth);
      part(M.oak,mid,top-.054,depth/2,w-.06,.024,depth-.04);
    }
    function pier(u,w){
      part(M.stone,u,panelHeight/2,.035,w,panelHeight,.07);
      part(M.metal,u,1.62,.12,.135,.62,.1);
      part(M.white,u,1.62,.172,.072,.51,.012);
    }
    return {battens,shade,pier};
  }
  for(const spec of faces){
    const target=face(spec.axis==='street',spec.plane,spec.level==='ground'?-height:0);
    for(const [key,method] of [['battens','battens'],['shades','shade'],['piers','pier']])
      for(const args of spec[key]??[])target[method](...args);
  }
}

function awning(parent,M,{id,mount,rotationY,width:w,projection:d,drop,outlet}){
  const frame=group(parent,id+'-awning');
  frame.position.set(...mount);
  frame.rotation.y=rotationY;
  const g=group(frame,'sunshades');
  // The roof pitches back into a recessed wall gutter behind a level fascia.
  box(g,M.metal,0,-drop/2,d/2+.05,w-.05,.035,d-.1).rotation.x=-Math.atan2(drop,d-.1);
  box(g,M.metal,0,-.112,d/2,w-.04,.035,d-.04);
  box(g,M.metal,0,-.078,.054,w-.04,.046,.11);
  for(const sign of [-1,1]){
    box(g,M.metal,sign*(w/2-.012),-.061,d/2,.024,.174,d);
    box(g,M.strip,sign*(w/2-.1),-.152,d/2,.019,.01,d-.32);
  }
  box(g,M.metal,0,-.061,d,w+.01,.174,.036);
  const n=Math.ceil((w-.28)/.095);
  for(let i=0;i<n;i++)
    timber(g,M.walnut,((i+.5)/n-.5)*(w-.28),-.14,d/2,(w-.28)/n-.009,.022,d-.1,i);
  const h=mount[1];
  box(g,M.metal,outlet,-h/2-.05,.064,.075,h-.1,.075);
  box(g,M.metal,0,-h+.003,.166,w-.21,.009,.069);
  for(const sign of [-1,1])box(g,M.chrome,0,-h+.009,.166+sign*.029,w-.21,.004,.009);
}

function glassPyramid(roof,[x,z,right,front],height,M){
  const frame=group(roof,'court-pyramid');
  frame.position.y=height+.055;
  frame.visible=false;
  const corners=[[x,z],[right,z],[right,front],[x,front]].map(([u,v])=>new T.Vector3(u,0,v));
  const peak=new T.Vector3((x+right)/2,1.55,(z+front)/2);
  const axis=new T.Vector3(0,1,0),points=[];
  function bar(a,b,size){
    const center=a.clone().lerp(b,.5);
    const member=box(frame,M.metal,center.x,center.y,center.z,size,a.distanceTo(b),size);
    member.quaternion.setFromUnitVectors(axis,b.clone().sub(a).normalize());
  }
  for(const [i,a] of corners.entries()){
    const b=corners[(i+1)%4];
    points.push(a,peak,b);
    bar(a,b,.11);
    bar(a,peak,.055);
    // Two families of ribs parallel to the hips form a diamond lattice.
    const n=Math.ceil(a.distanceTo(b)/.78);
    for(let j=1;j<n;j++){
      const f=j/n,p=a.clone().lerp(b,f);
      bar(p,a.clone().lerp(peak,f),.023);
      bar(p,b.clone().lerp(peak,1-f),.023);
    }
  }
  const glass=M.glass.clone();
  glass.side=T.DoubleSide;
  glass.opacity=.29;
  const geo=new T.BufferGeometry().setFromPoints(points);
  geo.computeVertexNormals();
  mesh(frame,geo,glass,0,0,0);
  return frame;
}

export function siteBuilder(models,meta,M,features={},environment){
  const {ground,upper,basement}=models;
  const height=meta.defaultCeilingHeight+meta.slab;
  const landscape=group(ground.root,'landscape');
  const [left,back,right,front]=meta.site;
  const enclosure=boundary(ground,meta,M);
  const patio=ground.rooms.find(r=>r.id==='unit-patio');
  let pergola;
  if(patio&&!meta.stepped){
    const [[x,z],,[right,end]]=patio.vertices;
    const span=right-x,depth=end-z;
    pergola=group(ground.root,'unit-pergola');
    for(const v of [z+.12,end-.12]){
      const u=right-.14;
      box(pergola,M.metal,u,1.22,v,.1,2.44,.1);
      ground.blocks.push([u-.05,v-.05,u+.05,v+.05]);
      box(pergola,M.metal,x+span/2,2.51,v,span,.14,.1);
    }
    const slats=group(pergola,'unit-shade');
    for(let i=0;i<17;i++)
      box(slats,M.oak,x+(i+.5)*span/17,2.64,z+depth/2,.1,.12,depth);
  }
  const privacy=planting(ground,meta);
  const greens=[0x739651,0x66894d,0x456b43,0x8faa59].map(color=>new T.MeshStandardMaterial({color,flatShading:true}));
  const foliage=new T.IcosahedronGeometry(1,1);
  for(const [x,z,h] of meta.trees){
    const tree=group(landscape,'tree-'+landscape.children.length);
    tree.position.set(x,-.055,z);
    mesh(tree,new T.CylinderGeometry(.065,.14,h*.7,9),M.walnut,0,h*.35,0);
    for(let i=0;i<9;i++){
      const a=i*2.4,r=i*h*.031;
      const crown=mesh(tree,foliage,greens[(i+Math.floor(h*10))%4],r*Math.cos(a),h*(.82-i*.035),r*Math.sin(a));
      crown.scale.setScalar(h*(.205-i*.009));
      crown.rotation.y=a;
    }
  }
  if(!meta.entryBenchShift)for(let i=0;i<6;i++)box(landscape,M.stone,13.49+i*.64,-.033,8.27,.55,.06,1.04);
  for(let i=0;i<7;i++)box(landscape,M.stone,-.43-i*.76,-.033,3.52,.66,.06,1);
  const beds=meta.flowerBeds??[[.42,2.91],[6.7,10.91]];
  for(const [a,b] of beds){
    box(landscape,M.stone,(a+b)/2,.14,9.96,b-a,.39,.78);
    ground.blocks.push([a,9.57,b,10.35]);
    for(let i=0;i<13;i++){
      const shrub=mesh(landscape,foliage,greens[i%4],a+.24+i*(b-a-.48)/12,.4,9.95+.08*Math.sin(i));
      shrub.scale.set(.34,.25+.38*Math.cos(i*.46)**2,.31);
    }
  }
  const neighbors=group(ground.root,'neighbors');
  if(environment)environmentBuilder(neighbors,environment);
  const glazing=new T.MeshStandardMaterial({color:0x52696d,roughness:.22,metalness:.38});
  if(meta.neighbors){
    const houses=group(neighbors,'neighbor-houses');
    for(const spec of meta.neighbors){
      const [left,back,right,front]=spec.bounds;
      const finish=new T.MeshStandardMaterial({color:spec.color,roughness:.95});
      const house=group(houses,spec.id);
      if(spec.footprint){
        const outline=new T.Shape(spec.footprint.map(([x,z])=>new T.Vector2(x,-z)));
        const base=spec.foundationBase??spec.baseElevation??0;
        const geometry=new T.ExtrudeGeometry(outline,{depth:(spec.baseElevation??0)+spec.height-base,bevelEnabled:false});
        geometry.rotateX(-Math.PI/2);
        mesh(house,geometry,finish,0,base,0);
      }else box(house,finish,(left+right)/2,spec.height/2,(back+front)/2,right-left,spec.height,front-back);
    }
  }else for(const [x,z,w,h,finish] of [[14,-4,20,5.75,M.sand],[-6,-7,12,4.9,M.wall],[-22,5,10,5.6,M.stone]]){
    // Keep the rear lawns outside the plot. Their undersides sit below
    // the basement ceiling and would otherwise show through above the piano.
    const nearEdge=z<back?Math.min(back,z+6):z+6;
    const farEdge=z-6;
    box(neighbors,M.lawn,x,-.2,(farEdge+nearEdge)/2,w+1,.23,nearEdge-farEdge);
    box(neighbors,finish,x,h*.28,z,w,h*.56,8);
    box(neighbors,M.wall,x,h*.78,z-.6,w-1,h*.44,6.8);
    box(neighbors,M.metal,x,h,z-.6,w-.66,.11,7.1);
    for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        const u=x+side*(w/2-.484),v=z-2.6+2.2*i;
        box(neighbors,glazing,u,h*.77,v,.04,1.45,1.65);
        box(neighbors,M.walnut,u+side*.045,h*.77,v,.12,1.49,.065);
      }
      for(let i=-1;i<=1;i++){
        const u=x+i*w*.26,v=z-.6+side*3.42;
        box(neighbors,glazing,u,h*.77,v,w*.19,1.46,.05);
        box(neighbors,M.walnut,u,h*.77,v+side*.044,.06,1.5,.12);
        box(neighbors,finish,u,h*.77+.79,v,w*.2,.085,.41);
      }
    }
  }
  // The gate side faces +X. Looking back from the road, +Z is left.
  const {apron,vehicle,pedestrian}=meta.boundary;
  const curb=right+apron,roadWidth=6.4;
  const street=group(neighbors,'street');
  const lotZ=front+6.5,driveZ=lotZ-1.8;
  if(!environment){
  street.position.x=curb;
  const asphalt=new T.MeshStandardMaterial({color:0x52575a,roughness:.96});
  const concrete=new T.MeshStandardMaterial({color:0xc8c5ba,roughness:.94});
  const start=back-11,end=front+16,mid=(start+end)/2;
  box(street,asphalt,roadWidth/2,-.12,mid,roadWidth,.16,end-start);
  for(let z=start+1;z<end-2;z+=5)
    box(street,M.white,roadWidth/2,-.037,z+1,.105,.006,2);

  // Leave flush crossings at the existing aprons and the neighbor's drive.
  function sidewalk(x,a,b){
    const count=Math.ceil((b-a)/1.6),length=(b-a)/count;
    for(let i=0;i<count;i++)
      box(street,concrete,x,-.07,a+(i+.5)*length,apron,.14,length-.014);
  }
  sidewalk(roadWidth+apron/2,start,end);
  let cursor=start;
  for(const [z,width] of [pedestrian,vehicle,[driveZ,3.6]]){
    sidewalk(-apron/2,cursor,z);
    cursor=z+width;
  }
  sidewalk(-apron/2,cursor,end);
  }

  if(!meta.neighbors){
  const villa=group(neighbors,'left-neighbor');
  villa.position.set(right-9,0,lotZ);
  villa.rotation.y=Math.PI/2;
  box(villa,M.lawn,0,-.16,0,13,.2,18);
  box(villa,M.paver,0,-.056,6+apron/2,3.6,.10,6+apron);
  box(villa,M.sand,0,1.46,-2,10,3.04,10);
  box(villa,M.stone,0,3,-2,10.6,.2,10.6);
  box(villa,M.wall,-.8,4.36,-3,7.8,2.6,7.6);
  box(villa,M.metal,-.8,5.7,-3,8.2,.15,8);
  box(villa,M.walnut,0,1.21,3.04,1.32,2.45,.12);
  box(villa,M.metal,.49,1.15,3.13,.04,.58,.05);
  for(const x of [-3.1,3.1]){
    box(villa,glazing,x,1.44,3.02,2.65,1.94,.06);
    box(villa,M.metal,x,1.44,3.07,.065,2,.08);
  }
  for(const x of [-2.6,1]){
    box(villa,glazing,x,4.36,.82,2.9,1.83,.06);
    for(let i=0;i<5;i++)box(villa,M.walnut,x-1.35+i*.19,4.36,.95,.08,2.12,.23);
  }
  for(const side of [-1,1]){
    box(villa,M.stone,side*4.15,.32,8.8,4.7,.76,.33);
    for(let i=0;i<7;i++)
      mesh(villa,foliage,greens[i%4],side*(2.4+.59*i),.7,8.55).scale.set(.49,.53,.43);
    for(const z of [-5,-2,1])
      box(villa,glazing,side*5.01,1.48,z,.06,1.7,1.85);
  }
  }
  // A stone portal frames the existing door and its sidelight.
  const portico=group(ground.root,'portico');
  for(const z of [7.23,9.13]){
    box(portico,M.stone,11.96,1.36,z,.26,2.72,.29);
    box(portico,M.strip,12.095,1.37,z,.012,2.43,.027);
  }
  box(portico,M.stone,11.96,2.49,8.18,.26,.43,1.62);
  if(!meta.openTerraces){
    for(const x of [12.47,15.92]){
      box(portico,M.stone,x,1.36,9.31,.34,2.72,.33);
      box(portico,M.metal,x,.12,9.31,.38,.24,.37);
      for(let i=-2;i<=2;i++)box(portico,M.walnut,x+i*.062,1.47,9.49,.043,2.46,.046);
      ground.blocks.push([x-.19,9.12,x+.19,9.5]);
    }
    box(portico,M.metal,14.04,2.69,9.49,4.56,.19,.31);
    for(let i=0;i<26;i++)
      box(portico,M.oak,11.94+i*.165,2.726,7.68,.115,.075,3.35);
    for(const z of [6.44,9.01])box(portico,M.strip,14.04,2.681,z,3.8,.022,.035);
  }
  const flowers=[0x9974ba,0xe4c7ff,0xf8edd7].map(color=>new T.MeshStandardMaterial({color}));
  for(const [a,b] of beds){
    for(let i=0;i<48;i++){
      const x=a+.14+(b-a-.28)*i/47,z=10.21+.08*Math.sin(4*i);
      const h=.47+.12*Math.sin(i*2.2);
      mesh(landscape,foliage,greens[i%4],x,.34,z).scale.set(.095,h*.48,.1);
      mesh(landscape,foliage,flowers[i%3],x,h+.075,z).scale.set(.058,.13,.058);
    }
  }
  const entryGarden=meta.tropical&&entranceCourt(ground,M,meta);
  const tree=meta.court&&(meta.tropical?tropical:olive)(ground,M);
  const upperTree=tree?.clone();
  if(upperTree){
    upperTree.position.y=-height;
    upper.root.add(upperTree);
  }
  const roofs=[];
  const skylights=[...upper.rooms,...ground.rooms.filter(r=>r.openToAbove)].filter(r=>r.rooflight);
  for(const [level,outline] of Object.entries(meta.roofs)){
    const roof=group(models[level].root,level+'-roof');
    const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
    if(meta.court){
      const [x,z,a,b]=meta.court;
      shape.holes.push(new T.Path([[x,z],[a,z],[a,b],[x,b]].map(([u,v])=>new T.Vector2(u,-v))));
    }
    if(level==='ground'){
      const [l,t,r,f]=meta.stairs.opening;
      // Merge adjoining openings to avoid coincident triangulation edges.
      const hole=[[l,t],[r,t]];
      if(meta.entryVoid){
        const [left,top,right,bottom]=meta.entryVoid;
        if(left===r&&bottom===f)hole.push([left,top],[right,top],[right,bottom]);
        else{
          hole.push([r,f]);
          shape.holes.push(new T.Path([[left,top],[right,top],[right,bottom],[left,bottom]]
            .map(([u,v])=>new T.Vector2(u,-v))));
        }
      }else hole.push([r,f]);
      hole.push([l,f]);
      const [[x,z],,[a,b]]=meta.void;
      const joined=meta.stairs.patio;
      if(joined)hole.push([l,b],[x,b],[x,z]);
      shape.holes.push(new T.Path(hole.map(([u,v])=>new T.Vector2(u,-v))));
      if(!joined)shape.holes.push(new T.Path([
        new T.Vector2(x,-z),new T.Vector2(x,-b),new T.Vector2(a,-b),new T.Vector2(a,-z)
      ]));
    }
    if(level==='upper')for(const room of skylights){
      const [x,z,a,b]=room.rooflight;
      shape.holes.push(new T.Path([[x,z],[a,z],[a,b],[x,b]].map(([u,v])=>new T.Vector2(u,-v))));
    }
    // Trim the exposed slab edge where the two exterior wall faces step
    // back by 60 mm. Keep the return out of the adjoining stair opening.
    if(level==='ground'&&meta.entryVoid){
      const [left,top,right,rear]=meta.entryVoid;
      const y=height-meta.slab/2;
      box(roof,M.oak,(left+right)/2,y,rear+.035,right-left,meta.slab+.006,.11);
      box(roof,M.oak,right+.01,y,(top+rear)/2,.06,meta.slab+.006,rear-top);
    }
    const slab=new T.ExtrudeGeometry(shape,{depth:meta.slab-.006,bevelEnabled:false});
    mesh(roof,slab,M.wall,0,meta.defaultCeilingHeight+.003,0).rotation.x=-Math.PI/2;
    if(level==='upper')for(const room of skylights){
      const [x,z,a,b]=room.rooflight;
      const skylight=group(roof,room.id+'-skylight');
      box(skylight,M.glass,(x+a)/2,height+.04,(z+b)/2,a-x,.025,b-z);
      for(const v of [z,b])box(skylight,M.metal,(x+a)/2,height+.05,v,a-x+.09,.11,.045);
      for(const u of [x,(x+a)/2,a])box(skylight,M.metal,u,height+.05,(z+b)/2,.045,.11,b-z);
    }
    // Projecting metal drip edge casts a fine shadow across the facade.
    for(let i=0;i<outline.length;i++){
      const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length];
      if(level==='ground'&&Math.max(x,u)<11.84)continue;
      const dx=u-x,dz=v-z;
      box(roof,M.metal,(x+u)/2+Math.sign(dz)*.012,height-.032,(z+v)/2-Math.sign(dx)*.012,
        Math.abs(dx)+.035,.056,Math.abs(dz)+.035);
    }
    if(level==='upper'&&features.glassPyramid)upper.pyramid=glassPyramid(roof,meta.court,height,M);
    if(level==='upper'&&meta.solarRows)photovoltaics(roof,meta,M,height);
    if(level==='upper'&&meta.services)roofPlant(roof,M,height,meta.services.heatPump);
    roofs.push(roof);
  }
  const accents=group(upper.root,'sunshades');
  const H=meta.defaultCeilingHeight;
  const awnings=group(ground.root,'awnings');
  for(const spec of meta.awnings??[])awning(awnings,M,spec);
  let shedCap;
  if(meta.services){
    shedCap=gardenServices(landscape,ground.blocks,M,meta.services);
    const [x,z]=meta.services.rainLeader;
    box(accents,M.metal,x,-.065,z,.09,2*height-.13,.09);
    box(accents,M.metal,x,height-.12,z-.038,.26,.19,.2);
    box(accents,M.metal,x,-height+.012,z+.05,.24,.022,.21);
  }
  if(features.exteriorDetails)dressExterior(accents,M,H,height,meta.exteriorFaces??[]);
  const loggia=upper.rooms.find(r=>r.id==='loggia');
  const rightEdge=loggia?.vertices[1][0]??meta.roofs.upper[3][0];
  if(loggia){
    const [[leftEdge,backEdge],,[,lip]]=loggia.vertices;
    const center=(leftEdge+rightEdge)/2, span=rightEdge-leftEdge;
    // Slatted canopy spans the entrance. Its outer posts sit on the rail line.
    for(const x of [leftEdge+.07,rightEdge-.07])
      box(accents,M.metal,x,H/2,lip-.085,.115,H,.115);
    box(accents,M.metal,center,H-.09,lip-.085,span,.18,.17);
    for(let i=0;i<20;i++)
      box(accents,M.walnut,leftEdge+(i+.5)*span/20,H-.078,(backEdge+lip-.17)/2,.082,.156,lip-backEdge-.17);
    box(accents,M.walnut,center,-meta.slab-.016,(backEdge+lip)/2,span,.032,lip-backEdge);
  }
  // A projecting cap and a recessed dark band give the garden wing a separate roofline.
  const [,,[east,south]]=meta.roofs.upper;
  const wing=(rightEdge+east)/2;
  if(!meta.stepped){
  // Keep the floating roof edge clear of the lounge skylight and party line.
  for(const [x,z,width,depth] of [[wing+.22,south+.31,east-rightEdge+1.08,.95],
    [east+.29,(south-.165)/2,.94,south-.165]]){
    box(accents,M.metal,x,height+.065,z,width,.135,depth);
    box(accents,M.white,x,height+.163,z,width+.01,.061,depth);
  }
  // Timber fins turn the corner of the lounge, shading the edges of its glazing.
  for(let i=0;i<13;i++){
    const fin=box(accents,M.walnut,east-.13-i*.212,H/2+.13,south+.23,.082,H+.52,.38);
    fin.rotation.y=-.29;
    box(accents,M.walnut,east+.22,H/2+.13,south-.14-i*.19,.36,H+.52,.074);
  }
  box(accents,M.metal,east-1.42,-.175,south+.24,2.85,.09,.49);
  box(accents,M.metal,east+.21,-.175,south-1.29,.42,.09,2.59);
  }
  const grove=meta.cypresses&&summerGarden(ground,landscape,portico,accents,meta,M);
  if(!meta.stepped){
  const stairWall=upper.root.getObjectByName('W28').position;
  for(let i=0;i<17;i++)
    box(accents,M.walnut,stairWall.x+.08+i*.177,H/2,stairWall.z+.28,.082,H,.21);
  for(const y of [.038,H-.038])
    box(accents,M.metal,stairWall.x+1.5,y,stairWall.z+.167,3,.076,.034);
  }
  // Complete each end storey when its neighbouring floor is hidden.
  const previews=[];
  for(const [level,side,y] of [[upper,'up',-height],[basement,'down',height]]){
    const copy=ground.root.getObjectByName('ground-'+side+'-flight').clone();
    copy.name=copy.userData.id=level.root.name+'-return-flight';
    copy.position.y=y;
    copy.traverse(o=>{if(o.isMesh)o.name=o.userData.id=copy.name+'-'+o.id});
    level.root.getObjectByName('steps').add(copy);
    previews.push(copy);
  }
  return function arrange(mode,selected,site,exploded){
    const house=mode==='house', person=mode==='person', assembled=house||person||mode==='walk';
    const spread=house&&exploded;
    for(const m of Object.values(models)){
      m.root.visible=house?m!==basement||spread:m===selected||assembled;
      m.root.position.y=0;
      if(m.root.visible)m.view(spread?'orbit':mode);
      for(const item of m.furniture.children){
        if(item.userData.builder==='art')item.visible=mode!=='plan'&&!item.userData.off;
        if(item.userData.builder==='hob'){
          for(const part of item.children)part.visible=mode!=='plan'||part.position.y<.1;
        }
      }
    }
    if(assembled)upper.root.position.y=height;
    if(person||mode==='walk')basement.root.position.y=-height;

    enclosure.visible=site&&!spread;
    for(const paving of ground.sitePaving)paving.visible=enclosure.visible;
    enclosure.scale.y=mode==='plan'?.2:1;
    if(spread){
      ground.root.position.y=height+2;
      upper.root.position.y=2*(height+2);
    }
    for(const preview of previews)preview.visible=!assembled||spread;
    for(const roof of roofs)roof.visible=assembled&&!spread;
    if(tree){
      tree.scale.y=mode==='plan'?.085:1;
      upperTree.visible=!assembled&&mode==='orbit';
    }
    if(grove)grove.visible=site&&mode!=='plan'&&!spread;
    if(entryGarden)entryGarden.scale.y=mode==='plan'?.12:1;
    portico.visible=assembled&&!spread&&!meta.stepped;
    if(pergola)pergola.visible=portico.visible;
    neighbors.visible=assembled&&!spread;
    if(!meta.stepped)ground.root.getObjectByName('basement-skylight').visible=site&&!spread;
    accents.visible=awnings.visible=assembled&&!spread;
    if(shedCap)shedCap.visible=assembled;
    privacy.visible=landscape.visible=site&&!spread;
    for(const id of ['garden','coping','pool','sun','drive','bbq'])
      ground.root.getObjectByName(id).visible=site&&!spread;
    for(const g of ground.furniture.children)if(['sun','drive','bbq'].includes(g.userData.roomId))g.visible=site&&!spread&&!g.userData.off;
  };
}
