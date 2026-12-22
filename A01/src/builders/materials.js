import * as T from 'three';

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
      tone=238+band*6+noise*16-pore;relief=151+band*9+noise*29-pore*3;
      if(u<2||v<2){tone=172;relief=30}
    }else if(kind==='lawn'){
      const patch=Math.sin(x*.061+y*.037)*Math.cos(y*.049);
      tone=223+patch*16+noise*63;relief=132+noise*188;
    }else if(kind==='plaster'){
      const mottling=Math.sin(x*.049)*Math.sin(y*.037)+Math.cos((x+y)*.086);
      tone=246+mottling*2.8+noise*14;relief=150+noise*84+mottling*12;
    }else if(kind==='fabric'){
      relief=144+noise*56+35*(x%2-y%2);tone=223+relief*.12+noise*23;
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
    if(kind==='deck')t.rotation=Math.PI/2;
    t.anisotropy=4;
    return t;
  });
  map.colorSpace=T.SRGBColorSpace;
  return {map,roughnessMap,bumpMap,bumpScale:kind==='stone'?.004:kind==='lawn'?.009:kind==='plaster'?.0012:tile?.0018:wood?.0012:kind==='water'?.025:.00045};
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
export function materials(presets){
  const maps={}, result={};
  for(const [key,{texture,...opts}] of Object.entries(presets)){
    const kind=['wall','sand','sage'].includes(key)?'plaster':['stone','lawn'].includes(key)?key:texture;
    if(kind)Object.assign(opts,maps[kind]??=textureSet(kind));
    if(kind==='plaster')opts.roughness=.85;
    if(kind==='wood')opts.roughness=.55;
    if(key==='tile')Object.assign(opts,{roughness:.35,color:0xe4ded4});
    if(key==='oak')opts.color=0xe1bd93;
    if(key==='metal')Object.assign(opts,{roughness:.32,metalness:.86,color:0x566063});
    result[key]=new T.MeshStandardMaterial(opts);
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
