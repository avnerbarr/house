import * as T from 'three';
import {furnitureBuilder} from '../builders/furnitureBuilder.js';
import {batchDetails} from '../rendering.js?v=suite2';

const styles={
  sofa:['Tailored','Cloud','Timber frame'],bed:['Upholstered','Channel tufted','Oak slats'],
  chair:['Dining','Spindle','Wraparound'],table:['Four legs','Trestle','Pedestal'],
  round:['Tapered','Drum','Tripod'],stool:['Tapered','Drum','Tripod'],
  rug:['Stripes','Border','Plain'],cabinet:['Panel'],desk:['Writing'],tv:['Media unit'],
  nightstand:['Bedside'],island:['Island']
};
const names={round:'Coffee table',tv:'TV console'};
const tones={linen:'Linen',green:'Eucalyptus',blue:'Denim',clay:'Clay',oak:'Honey oak',ash:'Ash',walnut:'Walnut',black:'Charcoal',stone:'Stone'};
const schemes={
  Original:['wall','oak','original','original'],
  Coastal:['wall','ash','#677773','#c6a67e'],
  Earth:['sand','walnut','#6d5543','#a87148'],
  Grove:['sage','oak','#354d47','#987353'],
  Gallery:['wall','stone','#303332','#94654c']
};
export function library(models,items,M,design,cameras,tools){
  const $=id=>document.getElementById(id);
  const panel=$('library'),room=$('lib-room'),piece=$('lib-piece'),shape=$('lib-shape');
  const key='olive-appearance-v1-'+design;
  const entries=new Map(),materials=['metal','deck'],base=materials.map(k=>M[k].color.clone());
  const controls=['walls','floors','metal','deck'].map($);
  const supported=items.filter(i=>Object.hasOwn(styles,i.builder));
  for(const model of Object.values(models))for(const obj of model.furniture.children){
    const item=supported.find(i=>i.id===obj.name);
    if(item)entries.set(item.id,{item,obj,model});
  }
  const choices=new Map();
  function applyHouse(){
    for(const model of Object.values(models))model.finish($('walls').value,$('floors').value);
    materials.forEach((k,i)=>{
      const value=$(k).value;
      if(value==='original')M[k].color.copy(base[i]);else M[k].color.set(value);
    });
    $('scheme').value=Object.keys(schemes).find(k=>schemes[k].every((v,i)=>v===controls[i].value))??'';
  }
  function save(){
    try{
      localStorage.setItem(key,JSON.stringify({house:controls.map(c=>c.value),pieces:Object.fromEntries(choices)}));
      $('lib-status').textContent='Saved on this device for this layout';
    }catch{$('lib-status').textContent='Storage unavailable · changes last until reload'}
    window.dispatchEvent(new CustomEvent('layoutchange',{detail:{preview:false}}));
  }
  function swap(id,variant,finish){
    const entry=entries.get(id);
    if(!entry)return;
    const {item,obj}=entry;
    if(!Number.isInteger(variant)||!styles[item.builder][variant]||
      (finish!==''&&!Object.hasOwn(tones,finish)))return;
    const style={...item.style,variant,custom:!!finish,material:finish||item.style.material};
    // Keep the editor's object, placement, visibility and collision footprint.
    const next=furnitureBuilder(new T.Group(),[{...item,style}],M).children[0];
    batchDetails(next);
    const extras=obj.children.filter(child=>child.userData.household);
    for(const child of extras)obj.remove(child);
    obj.traverse(o=>{if(o.geometry&&!o.userData.sharedGeometry)o.geometry.dispose()});
    obj.clear();obj.add(...next.children.slice(),...extras);
    if(variant||finish)choices.set(id,{variant,finish});else choices.delete(id);
  }
  function updatePiece(){
    const {item}=entries.get(piece.value);
    const current=choices.get(item.id);
    shape.replaceChildren(...styles[item.builder].map((s,i)=>new Option(s,i)));
    shape.value=current?.variant??0;
    shape.parentElement.hidden=shape.length===1;
    const [w,h,d]=item.dimensions;
    $('lib-size').textContent=[w,d,h].map(v=>v.toFixed(2)).join(' × ')+' m · W × D × H';
    for(const b of $('swatches').children)b.setAttribute('aria-pressed',b.value===(current?.finish??''));
  }
  function updateRoom(id){
    const options=supported.filter(i=>i.roomId===room.value).map(i=>{
      const label=names[i.builder]??i.builder[0].toUpperCase()+i.builder.slice(1);
      return new Option(label+' · '+i.dimensions[0].toFixed(2)+' m',i.id);
    });
    options.forEach((o,i)=>{o.text=(i+1)+'. '+o.text});
    piece.replaceChildren(...options);
    if(id)piece.value=id;
    updatePiece();
  }
  function list(id){
    const model=entries.get(id)?.model??models[$('level').value];
    const rooms=model.rooms.filter(r=>supported.some(i=>i.roomId===r.id));
    room.replaceChildren(...rooms.map(r=>new Option(r.name,r.id)));
    $('lib-choices').hidden=!rooms.length;
    if(!rooms.length)return;
    if(id)room.value=entries.get(id).item.roomId;
    updateRoom(id);
  }
  function change(variant,finish){
    swap(piece.value,variant,finish);
    updatePiece();save();
  }
  for(const [value,label] of Object.entries({'':'Original',...tones,oak:$('floors').querySelector('[value="oak"]').textContent})){
    const button=document.createElement('button');
    button.value=value;button.title=label;button.setAttribute('aria-label',label);
    if(value)button.style.backgroundColor='#'+M[value].color.getHexString();
    else button.textContent='↺';
    button.onclick=()=>change(+shape.value,value);
    $('swatches').append(button);
  }
  shape.onchange=()=>change(+shape.value,choices.get(piece.value)?.finish??'');
  room.onchange=()=>updateRoom();
  piece.onchange=updatePiece;
  $('lib-restore').onclick=()=>change(0,'');
  $('lib-reset').onclick=()=>{
    if(!confirm('Restore the original furniture and finishes for this layout? Positions stay unchanged.'))return;
    for(const id of choices.keys())swap(id,0,'');
    if(piece.value)updatePiece();
    $('scheme').value='Original';$('scheme').onchange();
  };
  for(const k of Object.keys(schemes))$('scheme').add(new Option(k,k));
  $('scheme').onchange=()=>{
    const values=schemes[$('scheme').value];
    controls.forEach((c,i)=>c.value=values[i]);
    applyHouse();save();
  };
  controls.forEach(c=>c.onchange=()=>{applyHouse();save()});
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    controls.forEach((c,i)=>{
      const value=saved?.house?.[i];
      if([...c.options].some(o=>o.value===value))c.value=value;
    });
    for(const [id,v] of Object.entries(saved?.pieces??{}))swap(id,v?.variant,v?.finish);
  }catch{$('lib-status').textContent='Using original finishes'}
  applyHouse();
  panel.ontoggle=()=>{if(panel.open&&!room.value)list()};
  $('level').addEventListener('change',()=>{if(panel.open)list()});
  $('open-library').onclick=()=>{
    const id=tools.editor.selectedId;
    if(tools.editor.editing)$('move').click();
    if(tools.active)$('measure').click();
    if(panel.closest('aside').hidden)$('settings').click();
    panel.open=true;
    list(entries.has(id)?id:undefined);
    panel.scrollIntoView({block:'start'});
  };
  tools.selectPiece=obj=>{
    if(tools.editor.editing||!panel.open||panel.closest('aside').hidden||!['plan','orbit'].includes(cameras.mode))return false;
    while(obj&&!entries.has(obj.name))obj=obj.parent;
    if(!obj)return false;
    list(obj.name);
    return true;
  };
}
