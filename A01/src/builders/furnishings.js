import * as T from 'three';
import assets from '../../../assets/furnishings.json' with {type:'json'};
const {maps,models}=assets;

const bytes=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0)).buffer;

export async function furnishings(){
  const loader=new T.TextureLoader(),materials={};
  await Promise.all(Object.entries(maps).map(async ([name,url])=>{
    const map=await loader.loadAsync(url);
    map.flipY=false;
    map.colorSpace=T.SRGBColorSpace;
    const foliage=name==='leaves'?{side:T.DoubleSide,alphaTest:.45}:{};
    materials[name]=new T.MeshStandardMaterial({map,roughness:.76,...foliage});
  }));
  function part([name,vertices,indices]){
    // Signed fixed-point XYZ, normal and UV, normalized to the item's bounds.
    const values=Float32Array.from(new Int16Array(bytes(vertices)),x=>x/16384);
    const buffer=new T.InterleavedBuffer(values,8);
    const geometry=new T.BufferGeometry();
    for(const [key,size,offset] of [['position',3,0],['normal',3,3],['uv',2,6]])
      geometry.setAttribute(key,new T.InterleavedBufferAttribute(buffer,size,offset));
    geometry.setIndex(new T.BufferAttribute(new Uint16Array(bytes(indices)),1));
    return {geometry,material:materials[name]};
  }
  return {chair:models.dining.map(part),plant:models.potted.map(part)};
}
