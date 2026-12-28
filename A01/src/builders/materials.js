import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Periodic value noise keeps veins continuous across slab boundaries.
function stoneField(rand){
  const field=Float32Array.from({length:256*256},()=>rand()-.5);
  return (u,v,n)=>{
    const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y);
    const a=x-i,b=y-j,s=a*a*(3-2*a),t=b*b*(3-2*b),mask=n-1;
    const p=(j&mask)*256,q=((j+1)&mask)*256,l=i&mask,r=(i+1)&mask;
    return (1-t)*((1-s)*field[p+l]+s*field[p+r])+t*((1-s)*field[q+l]+s*field[q+r]);
  };
}

function textureSet(kind){
  const wood=kind==='wood'||kind==='deck', tile=kind==='tile';
  const size=wood?1024:512;
  const maps=Array.from({length:3},()=>{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    return canvas.getContext('2d');
  });
  const images=maps.map(c=>c.createImageData(size,size));
  let seed=47;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const field=kind==='marble'||kind==='plaster'||kind==='stone'?stoneField(rand):null;
  const boards=Array.from({length:32},()=>rand()*21);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const noise=rand()-.5;
    let tone=249+noise*10,relief=150+noise*42,rough=242+noise*24;
    if(wood){
      const row=y>>6,v=y%64,u=(x+row*307)%512;
      // Bend the fibres around a small, tapered knot on selected boards.
      const dx=(u-115-boards[row]*12)/45,dy=(v-30)/10;
      const knot=row%3===1?Math.exp(-dx*dx-dy*dy):0;
      const grain=v+3*Math.sin(u*.012+row)+Math.sin(u*.023+v*.17)-dy*knot*14;
      tone=244-boards[row*2+((x+row*307)%1024>>9)]+noise*13+
        5*Math.sin(grain*2)+4*Math.sin(grain*5)-16*Math.pow(Math.cos(grain*.42),14);
      const pores=Math.pow(Math.cos(grain*.42),14);
      tone-=knot*49+pores*7;
      relief=tone*.72-pores*24;rough=211+noise*29+pores*43+knot*24;
      if(v===0||u===0){tone=151;relief=22;rough=255}
      if(v===1||u===1)tone=252;
    }else if(kind==='veneer'){
      const u=x*Math.PI*2/size,v=y*Math.PI*2/size;
      const grain=u+.03*Math.sin(v+u*3)+.012*Math.cos(v*2-u*7);
      const line=Math.pow(Math.abs(Math.sin(grain*21)),12);
      tone=235+noise*14+7*Math.sin(grain*4)+6*Math.sin(grain*83)-line*22;
      rough=218+line*27+noise*27;
      relief=tone*.66-line*16;
    }else if(kind==='marble'){
      const u=x/size,v=y/size;
      const cloud=field(u,v,4),fine=field(u,v,32),dust=field(u,v,128);
      const warp=cloud*.34+field(u,v,8)*.16+field(u,v,16)*.064+
        fine*.036+field(u,v,64)*.018+dust*.009;
      const phase=u+2*v+warp;
      const fault=Math.abs(phase-Math.round(phase));
      const branch=Math.abs(Math.sin(Math.PI*(3*u-v+warp*1.42)));
      const vein=52*Math.exp(-fault*110)+24*Math.exp(-fault*18)
        +26*Math.exp(-branch*33)*(1+cloud);
      tone=239+cloud*23+fine*10+dust*9+noise*5-vein;
      rough=214+fine*20+noise*12+vein*.44;
      relief=148+noise*6-vein*.12;
      if(x%256===0||y%256===0){tone=184;rough=252;relief=85}
    }else if(tile){
      const vein=Math.sin(x*.047+Math.sin(y*.022)*2)+Math.sin(y*.062+x*.019);
      const seam=Math.pow(Math.max(0,1-Math.abs(vein+noise*.065)),12);
      tone=243+noise*6+vein*3-seam*21;relief=185+noise*8-seam*9;
      rough=219+noise*18+seam*31;
      if(x%256<2||y%256<2){tone=181;relief=42;rough=255}
    }else if(kind==='stone'){
      const u=(x+128*Math.floor(y/128))%256,v=y%128;
      const band=Math.sin(y*.21+Math.sin(x*.049)*.7)+.55*Math.sin(y*.73+x*.012);
      const pore=noise<-.47?32:0;
      rough=221+band*13+noise*17+pore;
      tone=235+field(x/size,y/size,8)*28+band*6+noise*16-pore;relief=151+band*9+noise*29-pore*3;
      if(u<2||v<2){tone=172;relief=30}
    }else if(kind==='lawn'){
      const patch=Math.sin(x*.061+y*.037)*Math.cos(y*.049);
      tone=223+patch*16+noise*63;relief=132+noise*188;
    }else if(kind==='plaster'){
      const mottling=field(x/size,y/size,4)*4+field(x/size,y/size,16)*2;
      tone=246+mottling*2.8+noise*14;relief=150+noise*84+mottling*12;
    }else if(kind==='fabric'){
      const weave=((x>>1)+(y>>1))%2?x%4:y%4;
      relief=118+noise*35+42*Math.sin(weave*Math.PI/3);
      tone=209+relief*.19+noise*16;rough=249+noise*10;
    }else if(kind==='metal'){
      tone=235+noise*17+10*Math.sin(y*112);relief=tone-50;
    }else if(kind==='water'){
      relief=140+50*Math.sin(y*.36+Math.sin(x*.08)*2)+noise*18;
      tone=217+relief*.17;
    }
    const offset=(y*size+x)*4;
    for(let i=0;i<3;i++){
      const dest=images[i].data;
      dest[offset]=dest[offset+1]=dest[offset+2]=i===0?tone:i===1?rough:relief;
      dest[offset+3]=255;
    }
  }
  const [map,roughnessMap,bumpMap]=maps.map((c,i)=>{
    c.putImageData(images[i],0,0);
    const t=new T.CanvasTexture(c.canvas);
    t.wrapS=t.wrapT=T.RepeatWrapping;
    t.repeat.setScalar(wood?1/3.84:tile?1/1.6:kind==='stone'?.5:kind==='plaster'?.8:1);
    if(kind==='marble')t.repeat.setScalar(1/2.8);
    if(kind==='veneer')t.repeat.set(.95,.39);
    if(kind==='deck')t.rotation=Math.PI/2;
    t.anisotropy=4;
    return t;
  });
  map.colorSpace=T.SRGBColorSpace;
  return {map,roughnessMap,bumpMap,bumpScale:kind==='marble'?.0016:kind==='stone'?.004:kind==='lawn'?.009:kind==='plaster'?.0012:tile?.0018:wood?.0012:kind==='water'?.025:.00045};
}

// Short-range occlusion along a junction. The long edges tile without end seams.
function edgeShade(){
  const canvas=document.createElement('canvas');
  canvas.width=8;canvas.height=128;
  const c=canvas.getContext('2d');
  const gradient=c.createLinearGradient(0,0,0,128);
  gradient.addColorStop(0,'#25170e00');
  gradient.addColorStop(.65,'#25170e0b');
  gradient.addColorStop(1,'#25170e3c');
  c.fillStyle=gradient;c.fillRect(0,0,8,128);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
}
export async function loadFinishes(asset){
  const loader=new T.TextureLoader();
  const maps={};
  await Promise.all(['wood','veneer','plaster','stone'].map(async kind=>{
    const [map,roughnessMap,bumpMap]=await Promise.all(['diff','rough','disp'].map(async channel=>{
      const t=await loader.loadAsync(asset(kind+'-'+channel+'.webp'));
      t.wrapS=t.wrapT=T.RepeatWrapping;
      t.repeat.setScalar({wood:1/2.4,veneer:1/1.83,plaster:1,stone:.5}[kind]);
      t.anisotropy=4;
      return t;
    }));
    map.colorSpace=T.SRGBColorSpace;
    maps[kind]={map,roughnessMap,bumpMap,bumpScale:{wood:.003,veneer:.001,plaster:.001,stone:.008}[kind]};
  }));
  // Deck boards share image data with the interior floor, rotated across the joists.
  maps.deck={...maps.wood};
  for(const key of ['map','roughnessMap','bumpMap']){
    maps.deck[key]=maps.wood[key].clone();
    maps.deck[key].rotation=Math.PI/2;
  }
  return maps;
}

export function materials(presets,photos,details){
  const maps=photos??{},result={};
  for(const [key,{texture,...opts}] of Object.entries(presets)){
    const kind=['wall','sand','sage'].includes(key)?'plaster':['stone','lawn'].includes(key)?key:texture;
    if(kind)Object.assign(opts,maps[kind]??=textureSet(kind));
    if(kind==='plaster')opts.roughness=.85;
    if(kind==='wood')opts.roughness=.55;
    if(photos&&(kind==='wood'||kind==='deck'||kind==='stone'))opts.roughness=1;
    if(key==='tile')Object.assign(opts,{roughness:.35,color:0xe4ded4});
    if(key==='oak')opts.color=0xe1bd93;
    if(key==='metal')Object.assign(opts,{roughness:.32,metalness:.86,color:0x566063});
    if(presets.marble&&kind==='fabric'){
      result[key]=new T.MeshPhysicalMaterial({...opts,sheen:.38,sheenColor:opts.color,sheenRoughness:.84});
    }else if(presets.marble&&(kind==='wood'||kind==='marble')){
      const stone=kind==='marble';
      result[key]=new T.MeshPhysicalMaterial({...opts,clearcoat:stone?.29:.16,
        clearcoatRoughness:stone?.24:.38,clearcoatRoughnessMap:opts.roughnessMap});
    }else result[key]=new T.MeshStandardMaterial(opts);
  }
  if(result.marble){
    result.veneer=new T.MeshStandardMaterial({color:0xc8986d,roughness:photos?.88:.46,...(maps.veneer??textureSet('veneer'))});
    result.joinery=result.veneer.clone();
    result.joinery.color.setHex(0xe1b489);
    result.battens=result.veneer.clone();
    result.battens.color.setHex(0x945939);
    result.polished=result.marble.clone();
    result.polished.roughness=.25;
    result.polished.envMapIntensity=1.18;
  }
  result.edge=edgeShade();
  result.leaf.side=T.DoubleSide;
  result.leaf.color.setHex(0x264d2b);
  result.sprout=result.leaf.clone();
  result.sprout.color.setHex(0x779046);
  result.chrome=new T.MeshStandardMaterial({...maps.metal,color:0xe1ded6,roughness:.23,metalness:.91});
  result.ceramic=new T.MeshPhysicalMaterial({color:0xf8f6ed,roughness:.19,clearcoat:.38});
  // A transmissive pane forces a second opaque scene pass, even at rest.
  result.glass=new T.MeshStandardMaterial({color:0xd5eeef,roughness:.1,metalness:.08,envMapIntensity:1.55,
    transparent:true,opacity:.18,depthWrite:false});
  if(details)result.hardware=result.metal;
  if(photos){
    result.glass.metalness=0;
    result.glass.roughness=.055;
    // Use the existing environment reflection, keeping paired panes clear head-on.
    result.glass.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float grazing = pow(1.0 - saturate(dot(normal,geometryViewDir)), 5.0);
        diffuseColor.a = mix(0.085, 0.68, grazing);
        outgoingLight = totalDiffuse * (0.65 - 0.58 * grazing) + totalSpecular / diffuseColor.a;
        #include <opaque_fragment>`);
    };
  }
  return result;
}
export function group(parent,id){
  const g=new T.Group();
  g.name=g.userData.id=id;
  parent.add(g);
  return g;
}
export function mesh(parent,geo,material,x,y,z){
  const m=new T.Mesh(geo,material);
  m.position.set(x,y,z);
  m.castShadow=!material.transparent;
  m.receiveShadow=true;
  m.userData.id=m.name=parent.name+'-'+parent.children.length;
  parent.add(m);
  return m;
}
export function box(parent,mat,x,y,z,w,h,d){
  return mesh(parent,new T.BoxGeometry(w,h,d),mat,x,y,z);
}

// Orient continuous grain along each board and sample a different cut for each slat.
export function timber(parent,mat,x,y,z,w,h,d,cut){
  const geo=new RoundedBoxGeometry(w,h,d,1,Math.min(.005,w*.18,d*.18));
  const {position,uv}=geo.attributes;
  for(let i=0;i<uv.count;i++){
    const a=position.getX(i),b=position.getY(i),c=position.getZ(i);
    const along=h>d?b:c,across=a+(h>d?c:b);
    uv.setXY(i,across*1.36+cut*.38197,along+cut*.237);
  }
  return mesh(parent,geo,mat,x,y,z);
}
