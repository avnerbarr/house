import closedAtlas from '../../assets/lighting/closed.json' with {type:'json'};
import openAtlas from '../../assets/lighting/open.json' with {type:'json'};
import {loadDesign} from './design.js';
import {household} from './ui/household.js';
import {plotView} from './plot.js';
import {indirect} from './indirect.js';
import {planEditor} from './tools/planEditor.js';
import {areaPanel} from './ui/areas.js';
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
  const loaded=await loadDesign();
  if(loaded.redirect){location.replace('../'+loaded.redirect+location.search);return}
  const {data,items,config,assets,environment}=loaded;
  if(config.viewer.engine==='walkthrough'){
    const {startWalkthrough}=await import('./walkthrough.js');
    startWalkthrough(data,items,config);return;
  }
  const {modern,unit}=config.viewer;
  if(config.viewer.plot)plotView(data);
  if(config.viewer.areas)areaPanel(data);
  phase('model');
  const textured=config.viewer.textures&&!new URLSearchParams(location.search).has('basic');
  const enhanced=textured&&!unit;
  const asset=name=>assets?assets[name]:'../assets/textures/'+name;
  const atlas=config.viewer.irradiance==='open'?openAtlas:closedAtlas;
  const details=enhanced&&config.viewer.details;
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
  ground.visible=!environment;
  ground.rotation.x=-Math.PI/2;ground.position.y=-.08;ground.receiveShadow=true;scene.add(ground);
  phase('webgl');
  const models={},M=materials(data.materials,await photos,details);
  for(const [key,tint] of Object.entries(config.woodStain??{}))M[key].color.multiply(new T.Color(tint));
  if(config.woodStain?.oak)document.querySelector('#floors option[value="oak"]').textContent='Smoked oak';
  M.props=await props;
  phase('materials');
  for(const level of data.meta.levels){
    const model=models[level]=structureBuilder(scene,data,level,M);
    model.furniture=furnitureBuilder(model.root,items.filter(i=>model.rooms.some(r=>r.id===i.roomId)),M);
  }
  phase('structureAndFurniture');
  const arrange=siteBuilder(models,data.meta,M,config.viewer,environment);
  phase('site');
  const sky=lighting(renderer,scene,models,data.meta,M,enhanced);
  phase('lighting');
  batchDetails(scene);
  phase('batch');
  const cameras=cameraManager(canvas,scene,models,modern);
  const tools=measureAndDebug(scene,canvas,cameras,()=>Object.values(models).filter(m=>m.root.visible),data);
  const layoutKey=config.id+(data.meta.frontSuite?'-suite':'')+(data.meta.smallBasement?'-mamad':'');
  tools.editor=planEditor(canvas,cameras,models,data,items,layoutKey);
  library(models,items,M,layoutKey,cameras,tools);
  overlay(models,cameras,tools,arrange,items,data.meta.defaultCeilingHeight);
  if(config.viewer.household)household(models,items,M,data.meta.services);
  if(new URLSearchParams(location.search).get('view')==='shadows')document.querySelector('#shadow-view')?.click();
  phase('controls');
  if(enhanced)
    sky.indirect=indirect(scene,models,M,data.meta.defaultCeilingHeight,atlas);
  function resize(){renderer.setSize(innerWidth,innerHeight);cameras.resize()}
  window.addEventListener('resize',resize);resize();
  phase('probesAndResize');
  renderLoop(renderer,scene,cameras,tools,sky,modern&&!unit,startup);
}
start().catch(error=>{
  document.querySelector('#hint').textContent='Could not load model · '+error.message;
  console.error(error);
});
