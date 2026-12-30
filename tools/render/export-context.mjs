import './headless-canvas.mjs';
// Reuse the viewer's geometry; canvas-only artwork is replaced by render materials.
import fs from 'node:fs';
import * as T from 'three';
import {materials} from '../../A01/src/builders/materials.js';
import {structureBuilder} from '../../A01/src/builders/structureBuilder.js';
import {furnitureBuilder} from '../../A01/src/builders/furnitureBuilder.js';
import {siteBuilder} from '../../A01/src/builders/siteBuilder.js';
const load=p=>JSON.parse(fs.readFileSync(p));
const data=load('designs/olive-court-s/default/structure.json'),items=load('designs/olive-court-s/default/furniture.json');
const config=load('designs/olive-court-s/design.json');
const photos=Object.fromEntries(['wood','deck','veneer','plaster','stone','lawn','marble','fabric','water','tile','metal'].map(k=>[k,{}]));
const M=materials(data.materials,photos,false);
for(const [name,m] of Object.entries(M))if(m?.isMaterial)m.name=name;
const scene=new T.Scene(),models={};
for(const level of data.meta.levels){const m=models[level]=structureBuilder(scene,data,level,M);m.furniture=furnitureBuilder(m.root,items.filter(i=>m.rooms.some(r=>r.id===i.roomId)),M);}
siteBuilder(models,data.meta,M,config.viewer,load('designs/olive-court-s/environment.json'))('walk',models.ground,true,false);
scene.updateMatrixWorld(true);
const geometries=[],geometryIds=new Map(),materialsOut=[],materialIds=new Map(),meshes=[];
const wallIds=new Set(data.walls.map(w=>w.id));
scene.traverseVisible(o=>{
 if(!o.isMesh)return;
 let p=o,wall=false,roof=false,path=[],builder=null;
 while(p){if(p.userData.builder)builder=p.userData.builder;path.unshift(p.name);if(wallIds.has(p.name))wall=true;if(p.name==='ground-roof'||p.name==='upper-roof')roof=true;p=p.parent;}
 const ms=Array.isArray(o.material)?o.material:[o.material];
 if(ms.some(m=>m.name==='edge'||(m.isMeshBasicMaterial&&m.transparent&&!m.depthWrite)))return;
 if((wall||roof)&&ms.every(m=>m.name==='wall'||m.name==='cut'))return;
 const geo=o.geometry;
 if(!geometryIds.has(geo)){
  geometryIds.set(geo,geometries.length);
  geometries.push({position:Array.from(geo.attributes.position.array),normal:geo.attributes.normal?Array.from(geo.attributes.normal.array):null,index:geo.index?Array.from(geo.index.array):null,groups:geo.groups,color:geo.attributes.color?Array.from(geo.attributes.color.array):null});
 }
 const mids=ms.map(m=>{
  if(!materialIds.has(m)){materialIds.set(m,materialsOut.length);materialsOut.push({name:m.name||'finish',color:m.color?.toArray()??[.5,.5,.5],roughness:m.roughness??.5,metallic:m.metalness??0,opacity:m.opacity,transparent:m.transparent});}
  return materialIds.get(m);
 });
 const instances=o.isInstancedMesh?Array.from({length:o.count},(_,i)=>{const m=new T.Matrix4();o.getMatrixAt(i,m);return m.toArray();}):null;
 meshes.push({name:path.join('/'),builder,geometry:geometryIds.get(geo),materials:mids,matrix:o.matrixWorld.toArray(),instances,instanceColors:o.instanceColor?Array.from(o.instanceColor.array):null});
});
for(const g of geometries){
 if(g.color&&g.color.length!==g.position.length)throw new Error('Vertex color count does not match geometry');
}
for(const m of meshes)if(m.instances&&m.instanceColors&&m.instances.length*3!==m.instanceColors.length)throw new Error('Instance color count mismatch');
fs.writeFileSync('renders/olive-court-s/context.json',JSON.stringify({geometries,materials:materialsOut,meshes}));
console.log('Exported viewer context:',meshes.length,'meshes,',geometries.length,'shared geometries');
