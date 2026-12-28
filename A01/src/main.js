import {household} from './ui/household.js';
import {plotView} from './plot.js';
import {indirect} from './indirect.js';
import {planEditor} from './tools/planEditor.js';
import {areaPanel} from './ui/areas.js';
import {courtOptions} from './courtOptions.js';
import {rearCourt} from './rearCourt.js';
import {patioStair} from './patioStair.js';
import {stepped,frontSuite} from './stepped.js';
import {wideUnit} from './wideUnit.js';
import {drivewayUnit} from './drivewayUnit.js';
import {openTerraces} from './openTerraces.js';
import {compact} from './compact.js';
import {courtyard} from './courtyard.js';
import {batchDetails,renderLoop} from './rendering.js?v=suite2';
import * as T from 'three';
import {lighting} from './lighting.js?v=suite2';
import {siteBuilder} from './builders/siteBuilder.js?v=suite2';
import {materials,loadFinishes} from './builders/materials.js';
import {structureBuilder} from './builders/structureBuilder.js?v=suite2';
import {furnitureBuilder} from './builders/furnitureBuilder.js?v=suite2';
import {cameraManager} from './controls/cameraManager.js?v=dims1';
import {measureAndDebug} from './tools/measureAndDebug.js?v=dims2';
import {library} from './ui/library.js';
import {overlay} from './ui/overlay.js?v=dims1';

async function start(){
  const startup={script:performance.now()};
  let last=startup.script;
  function phase(name){
    const t=performance.now();
    startup[name]=Math.round((t-last)*10)/10;
    last=t;
  }
  const [data,items]=await Promise.all(['structure','furniture'].map(async name=>{
    const response=await fetch('./data/'+name+'.json?v=guest1');
    if(!response.ok)throw Error(response.status+' '+name);
    return response.json();
  }));
  const option=document.body.dataset.option??new URLSearchParams(location.search).get('option');
  const unit=['E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S'].includes(option);
  const modern=option==='C'||option==='D'||unit;
  if(option==='B'||modern){
    courtyard(data,items);
    if(modern){
      compact(data,items);
      if(['D','E','F','H','I','J','K','L','M','N','O','P','Q','R','S'].includes(option))openTerraces(data,items);
      if(unit)drivewayUnit(data,items);
      if(['F','G','H','I','J','K','L','M','N','O','P','Q','R','S'].includes(option))wideUnit(data,items,option==='G');
      if(['H','I','J','K','L','M','N','O','P','Q','R','S'].includes(option)){
        stepped(data,items,new URLSearchParams(location.search).get('basement')==='mamad');
        if(new URLSearchParams(location.search).get('suite')==='1')frontSuite(data,items);
        if(option!=='H')patioStair(data,items);
        if(['J','K','L','M','N','O','P','Q','R','S'].includes(option))rearCourt(data,items,option);
        if(['L','M','N','O','P','Q','R','S'].includes(option))courtOptions(data,items,option);
        plotView(data);
      }
      areaPanel(data);
    }
    document.title='Olive Court · Two Blocks '+option+'.01';
    document.querySelector('header div').innerHTML='Olive Court<small>TWO BLOCKS &nbsp; / &nbsp; '+option+'.01</small>';
  }
  phase('model');
  const textured=modern&&!new URLSearchParams(location.search).has('basic');
  const enhanced=textured&&!unit;
  const asset=name=>'./data/finishes/'+name;
  const bake=enhanced?(option==='D'?import('./irradianceD.js'):import('./irradiance.js')):null;
  const details=enhanced&&option==='C';
  const props=details?import('./builders/furnishings.js').then(m=>m.furnishings()):null;
  const photos=textured?loadFinishes(asset).catch(()=>null):null;
  const canvas=document.querySelector('canvas');
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.localClippingEnabled=true;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=modern?T.PCFShadowMap:T.PCFSoftShadowMap;
  const scene=new T.Scene();
  renderer.toneMapping=enhanced?T.AgXToneMapping:T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  const ground=new T.Mesh(new T.PlaneGeometry(150,150),new T.ShadowMaterial({opacity:.17}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.08;ground.receiveShadow=true;scene.add(ground);
  phase('webgl');
  const models={},M=materials(data.materials,await photos,details);
  M.props=await props;
  phase('materials');
  for(const level of data.meta.levels){
    const model=models[level]=structureBuilder(scene,data,level,M);
    model.furniture=furnitureBuilder(model.root,items.filter(i=>model.rooms.some(r=>r.id===i.roomId)),M);
  }
  phase('structureAndFurniture');
  const arrange=siteBuilder(models,data.meta,M,option);
  phase('site');
  const sky=lighting(renderer,scene,models,data.meta,M,enhanced);
  phase('lighting');
  batchDetails(scene);
  phase('batch');
  const cameras=cameraManager(canvas,scene,models,modern);
  const tools=measureAndDebug(scene,canvas,cameras,()=>Object.values(models).filter(m=>m.root.visible),data);
  const layout=data.meta.frontSuite?option+'-suite':['B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S'].includes(option)?option:'A';
  const layoutKey=layout+(data.meta.smallBasement?'-mamad':'');
  tools.editor=planEditor(canvas,cameras,models,data,items,layoutKey);
  library(models,items,M,layoutKey,cameras,tools);
  overlay(models,cameras,tools,arrange,items,data.meta.defaultCeilingHeight);
  if(option==='S')household(models,items,M);
  phase('controls');
  if(enhanced)
    sky.indirect=indirect(scene,models,M,data.meta.defaultCeilingHeight,(await bake).atlas);
  function resize(){renderer.setSize(innerWidth,innerHeight);cameras.resize()}
  window.addEventListener('resize',resize);resize();
  phase('probesAndResize');
  renderLoop(renderer,scene,cameras,tools,sky,modern&&!unit,startup);
}
start().catch(error=>{
  document.querySelector('#hint').textContent='Could not load model · '+error.message;
  console.error(error);
});
