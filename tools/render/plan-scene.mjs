import './headless-canvas.mjs';
// Reuse the viewer's geometry; canvas-only artwork is replaced by render materials.
import fs from 'node:fs';
import * as T from 'three';
import {materials} from '../../A01/src/builders/materials.js';
import {structureBuilder} from '../../A01/src/builders/structureBuilder.js';
import {furnitureBuilder} from '../../A01/src/builders/furnitureBuilder.js';
import {siteBuilder} from '../../A01/src/builders/siteBuilder.js';
const load=p=>JSON.parse(fs.readFileSync(p));
export function planScene(variant){
  const data=load(`designs/olive-court-s/${variant}/structure.json`),items=load(`designs/olive-court-s/${variant}/furniture.json`);
  const config=load('designs/olive-court-s/design.json');
  const photos=Object.fromEntries(['wood','deck','veneer','plaster','stone','lawn','marble','fabric','water','tile','metal'].map(k=>[k,{}]));
  const M=materials(data.materials,photos,false);
  for(const [name,m] of Object.entries(M))if(m?.isMaterial)m.name=name;
  const scene=new T.Scene(),models={};
  for(const level of data.meta.levels){const m=models[level]=structureBuilder(scene,data,level,M);m.furniture=furnitureBuilder(m.root,items.filter(i=>m.rooms.some(r=>r.id===i.roomId)),M);}
  siteBuilder(models,data.meta,M,config.viewer,load('designs/olive-court-s/environment.json'))('walk',models.ground,true,false);
  scene.updateMatrixWorld(true);
  return {scene,models,data,M};
}
