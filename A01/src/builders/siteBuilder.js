import {planting} from './planting.js';
import {boundary} from './boundary.js?v=garden1';
import * as T from 'three';
import {group,box,mesh} from './materials.js';

export function siteBuilder(models,meta,M){
  const {ground,upper,basement}=models;
  const height=meta.defaultCeilingHeight+meta.slab;
  const landscape=group(ground.root,'landscape');
  const [left,back,right,front]=meta.site;
  const enclosure=boundary(ground,meta,M);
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
  for(let i=0;i<6;i++)box(landscape,M.stone,13.49+i*.64,-.033,8.27,.55,.06,1.04);
  for(let i=0;i<7;i++)box(landscape,M.stone,-.43-i*.76,-.033,3.52,.66,.06,1);
  const beds=[[.42,2.91],[6.7,10.91]];
  for(const [a,b] of beds){
    box(landscape,M.stone,(a+b)/2,.14,9.96,b-a,.39,.78);
    ground.blocks.push([a,9.57,b,10.35]);
    for(let i=0;i<13;i++){
      const shrub=mesh(landscape,foliage,greens[i%4],a+.24+i*(b-a-.48)/12,.4,9.95+.08*Math.sin(i));
      shrub.scale.set(.34,.25+.38*Math.cos(i*.46)**2,.31);
    }
  }
  const neighbors=group(ground.root,'neighbors');
  const glazing=new T.MeshStandardMaterial({color:0x52696d,roughness:.22,metalness:.38});
  for(const [x,z,w,h,finish] of [[14,-4,20,5.75,M.sand],[-6,-7,12,4.9,M.wall],[-22,5,10,5.6,M.stone]]){
    box(neighbors,M.lawn,x,-.2,z,w+1,.23,12);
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
  const roofs=[];
  for(const [level,outline] of Object.entries(meta.roofs)){
    const roof=group(models[level].root,level+'-roof');
    const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
    if(level==='ground'){
      const [l,t,r,f]=meta.stairs.opening;
      shape.holes.push(new T.Path([[l,t],[r,t],[r,f],[l,f]].map(([u,v])=>new T.Vector2(u,-v))));
      const [[x,z],,[a,b]]=meta.void;
      shape.holes.push(new T.Path([
        new T.Vector2(x,-z),new T.Vector2(x,-b),new T.Vector2(a,-b),new T.Vector2(a,-z)
      ]));
    }
    if(level==='upper')for(const room of upper.rooms.filter(r=>r.rooflight)){
      const [x,z,a,b]=room.rooflight;
      shape.holes.push(new T.Path([[x,z],[a,z],[a,b],[x,b]].map(([u,v])=>new T.Vector2(u,-v))));
    }
    const slab=new T.ExtrudeGeometry(shape,{depth:meta.slab-.006,bevelEnabled:false});
    mesh(roof,slab,M.wall,0,meta.defaultCeilingHeight+.003,0).rotation.x=-Math.PI/2;
    if(level==='upper')for(const room of upper.rooms.filter(r=>r.rooflight)){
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
    roofs.push(roof);
  }
  const accents=group(upper.root,'sunshades');
  const [[leftEdge,backEdge],[rightEdge], [,lip]]=upper.rooms.find(r=>r.id==='loggia').vertices;
  const center=(leftEdge+rightEdge)/2, span=rightEdge-leftEdge;
  const H=meta.defaultCeilingHeight;
  // Slatted canopy spans the entrance. Its outer posts sit on the rail line.
  for(const x of [leftEdge+.07,rightEdge-.07])
    box(accents,M.metal,x,H/2,lip-.085,.115,H,.115);
  box(accents,M.metal,center,H-.09,lip-.085,span,.18,.17);
  for(let i=0;i<20;i++)
    box(accents,M.walnut,leftEdge+(i+.5)*span/20,H-.078,(backEdge+lip-.17)/2,.082,.156,lip-backEdge-.17);
  box(accents,M.walnut,center,-meta.slab-.016,(backEdge+lip)/2,span,.032,lip-backEdge);
  // A projecting cap and a recessed dark band give the garden wing a separate roofline.
  const [,,[east,south]]=meta.roofs.upper;
  const wing=(rightEdge+east)/2;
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
  const stairWall=upper.root.getObjectByName('W28').position;
  for(let i=0;i<17;i++)
    box(accents,M.walnut,stairWall.x+.08+i*.177,H/2,stairWall.z+.28,.082,H,.21);
  for(const y of [.038,H-.038])
    box(accents,M.metal,stairWall.x+1.5,y,stairWall.z+.167,3,.076,.034);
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
    neighbors.visible=assembled&&!spread;
    ground.root.getObjectByName('basement-skylight').visible=site&&!spread;
    accents.visible=assembled&&!spread;
    privacy.visible=landscape.visible=site&&!spread;
    for(const id of ['garden','coping','pool','sun','drive','bbq'])
      ground.root.getObjectByName(id).visible=site&&!spread;
    for(const g of ground.furniture.children)if(['sun','drive','bbq'].includes(g.userData.roomId))g.visible=site&&!spread&&!g.userData.off;
  };
}
