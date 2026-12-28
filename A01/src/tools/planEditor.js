import * as T from 'three';
import {footprint,placement,readLayout} from './layout.js';

export function planEditor(canvas,cameras,models,data,items,design){
  const $=id=>document.getElementById(id);
  const bar=$('layout'),move=$('move'),hint=$('hint'),outline=$('selection');
  const records=new Map(),valid=placement(data);
  const ray=new T.Raycaster(),mouse=new T.Vector2();
  const history=[];
  let editing=false,drag=null,selected=null,changes=new Map(),generation=0;
  const prompt='Drag furniture · Arrow keys move 5 cm · Esc to finish';
  const defaultHint='Zoom for detail · Max = widest spans · E for IDs';
  for(const model of Object.values(models)){
    for(const object of model.furniture.children){
      const item=items.find(i=>i.id===object.name);
      if(item.position[1]!==0)continue;
      const [x,,z]=item.position;
      const record={item,object,model,x,z};
      records.set(item.id,record);
      object.userData.moveId=item.id;
      // The counter carries its hob, hood and backsplash.
      if(item.style.oven!==undefined){
        const hob=model.furniture.children.find(o=>o.userData.builder==='hob'&&o.userData.roomId===item.roomId);
        if(hob){
          record.hob=hob;
          record.dx=hob.position.x-x;record.dz=hob.position.z-z;
          hob.userData.moveId=item.id;
        }
      }
    }
  }
  function redraw(preview=false){
    window.dispatchEvent(new CustomEvent('layoutchange',{detail:{preview}}));
  }
  function position(record,x,z){
    record.object.position.set(x,0,z);
    if(record.hob)record.hob.position.set(x+record.dx,record.hob.position.y,z+record.dz);
  }
  function update(){
    outline.hidden=!selected||!selected.object.visible;
    if(outline.hidden)return;
    const cam=cameras.camera,p=selected.object.position;
    const [l,t,r,b]=footprint(selected.item,p.x,p.z);
    const scale=innerHeight*cam.zoom/(cam.top-cam.bottom);
    Object.assign(outline.style,{left:innerWidth/2+(l-cam.position.x)*scale+'px',
      top:innerHeight/2+(t-cam.position.z)*scale+'px',width:(r-l)*scale+'px',height:(b-t)*scale+'px'});
  }
  function controls(){
    $('undo').disabled=!history.length;
    $('reset-layout').disabled=!changes.size;
    move.setAttribute('aria-pressed',editing);
    move.textContent=editing?'Done':'Move';
    canvas.classList.toggle('editing',editing);
    document.body.classList.toggle('editing',editing);
    update();
  }
  function cancel(){
    if(!drag)return;
    position(selected,drag.x,drag.z);
    drag=null;
    outline.classList.remove('invalid');
    redraw();
  }
  function setEditing(on){
    cancel();selected=null;
    editing=on;
    if(on&&$('measure').getAttribute('aria-pressed')==='true')$('measure').click();
    hint.textContent=on?prompt:defaultHint;
    controls();redraw();
  }
  function show(mode){
    generation++;
    cancel();selected=null;
    bar.hidden=mode!=='plan';
    if(bar.hidden)editing=false;
    controls();
  }
  function remember(){
    history.push(changes);
    if(history.length>100)history.shift();
  }
  function apply(next,message){
    cancel();selected=null;
    for(const [id,r] of records)position(r,...(next.get(id)??[r.x,r.z]));
    changes=next;
    hint.textContent=message;
    controls();redraw();
  }
  function commit(x,z){
    const r=selected,id=r.item.id;
    const [a,b]=changes.get(id)??[r.x,r.z];
    if(x===a&&z===b)return;
    remember();
    changes=new Map(changes);
    if(x===r.x&&z===r.z)changes.delete(id);
    else changes.set(id,[x,z]);
    position(r,x,z);
    controls();redraw();
  }
  function locationText(x,z){
    return selected.item.builder+' · '+x.toFixed(2)+' m × '+z.toFixed(2)+' m';
  }
  move.onclick=()=>setEditing(!editing);
  $('measure').addEventListener('click',()=>{if(editing)setEditing(false)},true);
  $('undo').onclick=()=>{if(history.length)apply(history.pop(),'Undone')};
  $('reset-layout').onclick=()=>{remember();apply(new Map(),'Original positions restored · Undo to reverse')};
  $('export-layout').onclick=()=>{
    const moves=Array.from(changes,([id,[x,z]])=>({id,x,z}));
    const json=JSON.stringify({format:'house-layout',version:1,design,moves},null,2);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
    link.download='house-'+design+'-layout.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    hint.textContent='Exported all floors · '+moves.length+' moved';
  };
  const input=$('layout-file');
  $('load-layout').onclick=()=>input.click();
  input.onchange=async()=>{
    const file=input.files[0];
    input.value='';
    if(!file)return;
    const token=++generation;
    try{
      if(file.size>256000)throw Error('Layout file too large');
      const text=await file.text();
      if(token!==generation)return;
      const next=readLayout(JSON.parse(text),design,records,valid);
      remember();apply(next,'Loaded all floors · '+next.size+' moved');
    }catch(error){
      hint.textContent=error instanceof SyntaxError?'Invalid JSON · layout unchanged':error.message;
    }
  };

  // Capture only hits on furniture. Empty space still pans with OrbitControls.
  canvas.addEventListener('pointerdown',e=>{
    if(!editing||e.button!==0)return;
    if(drag){e.stopImmediatePropagation();return}
    mouse.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
    ray.setFromCamera(mouse,cameras.camera);
    const parts=[],model=models[$('level').value];
    for(const object of model.furniture.children){
      if(object.userData.moveId)object.traverseVisible(o=>{
        if(o.isMesh&&!o.material.isMeshBasicMaterial)parts.push(o);
      });
    }
    let obj=ray.intersectObjects(parts,false)[0]?.object;
    while(obj&&!obj.userData.moveId)obj=obj.parent;
    selected=records.get(obj?.userData.moveId);
    update();
    if(!selected){hint.textContent=prompt;return}
    e.stopImmediatePropagation();
    canvas.setPointerCapture(e.pointerId);
    const {x,z}=selected.object.position;
    drag={id:e.pointerId,x,z,left:e.clientX,top:e.clientY};
    hint.textContent=locationText(x,z);
  },true);
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    e.stopImmediatePropagation();
    const cam=cameras.camera,unit=(cam.top-cam.bottom)/cam.zoom/innerHeight;
    const x=drag.x+Math.round((e.clientX-drag.left)*unit*100)/100;
    const z=drag.z+Math.round((e.clientY-drag.top)*unit*100)/100;
    position(selected,x,z);
    drag.invalid=!valid(selected.item,x,z);
    outline.classList.toggle('invalid',drag.invalid);
    hint.textContent=drag.invalid?'Choose clear floor away from walls':locationText(x,z);
    update();redraw(true);
  },true);
  canvas.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    e.stopImmediatePropagation();
    if(drag.invalid){cancel();hint.textContent='Blocked · position restored';return}
    drag=null;
    const {x,z}=selected.object.position;
    commit(x,z);
  },true);
  canvas.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)cancel()});
  canvas.addEventListener('click',e=>{if(editing)e.stopImmediatePropagation()},true);
  window.addEventListener('blur',cancel);
  window.addEventListener('keydown',e=>{
    if(bar.hidden||e.target.matches('input,select'))return;
    if(e.key==='Escape'&&editing){setEditing(false);return}
    if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();$('undo').click();return}
    if(!selected||drag||!e.code.startsWith('Arrow'))return;
    e.preventDefault();
    const p=selected.object.position;
    const x=p.x+.05*((e.code==='ArrowRight')-(e.code==='ArrowLeft'));
    const z=p.z+.05*((e.code==='ArrowDown')-(e.code==='ArrowUp'));
    if(!valid(selected.item,x,z)){hint.textContent='Blocked · choose clear floor';return}
    commit(x,z);hint.textContent=locationText(x,z);
  });
  return {show,update,get selectedId(){return selected?.item.id},get editing(){return editing}};
}
