import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {group,mesh,box} from '../builders/materials.js';
import {batchDetails} from '../rendering.js';

// Attach belongings to the supporting furniture so they travel with layout edits.
export function household(models,items,M,services){
  const panel=document.createElement('section');
  panel.innerHTML='<h3>Belongings &amp; storage</h3>';
  document.querySelector('#library').after(panel);
  if(services){
    for(const [title,notes] of [['Storage & building services',services.notes],['Sun & design review',services.review]]){
      const guide=document.createElement('details'),heading=document.createElement('summary');
      heading.textContent=title;
      guide.append(heading);
      if(notes===services.review){
        const table=document.createElement('table');
        table.style.width='100%';
        for(const [i,values] of services.sunHours.entries()){
          const row=table.insertRow();
          for(const [j,value] of values.entries()){
            const cell=document.createElement(i&&j?'td':'th');
            cell.textContent=value;
            cell.style.textAlign=j?'right':'left';
            row.append(cell);
          }
        }
        guide.append(table);
      }
      for(const note of notes){
        const p=document.createElement('p');
        p.textContent=note;
        guide.append(p);
      }
      panel.append(guide);
    }
  }
  const objects=new Map();
  for(const model of Object.values(models))for(const obj of model.furniture.children)
    objects.set(obj.name,obj);
  const rooms=Object.values(models).flatMap(m=>m.rooms).filter(r=>!r.outside);
  const indoor=items.filter(i=>objects.has(i.id)&&rooms.some(r=>r.id===i.roomId));
  function option(id,title,select,draw){
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';input.id=id;
    label.append(title,input);panel.append(label);
    const groups=[];
    input.onchange=()=>{
      if(!groups.length)for(const item of indoor.filter(select)){
        const g=group(objects.get(item.id),id);
        g.userData.household=true;
        draw(g,item);
        batchDetails(g);
        groups.push(g);
      }
      for(const g of groups)g.visible=input.checked;
    };
    return input;
  }

  function fill(g,{builder,id,dimensions:[w,h,d]}){
    const block=(m,x,y,z,a,b,c,r=.006)=>mesh(g,new RoundedBoxGeometry(a,b,c,1,r),M[m],x,y+b/2,z);
    const can=(m,x,y,z,r,b)=>mesh(g,new T.CylinderGeometry(r,r,b,18),M[m],x,y+b/2,z);
    const colors=['green','clay','linen','blue'];
    function books(x,y,z){
      for(let i=0;i<4;i++){
        block(colors[i],x,y+i*.032,z,.23,.032,.16).rotation.y=i*.09;
        block('white',x,y+i*.032+.004,z,.217,.023,.161).rotation.y=i*.09;
      }
    }
    function bottles(x,y,z){
      for(let i=0;i<3;i++){
        const a=x+i*.083,b=.12+i*.037;
        can(colors[i],a,y,z,.034,b);
        can('metal',a,y+b,z,.018,.028);
        can('white',a,y+.035,z,.035,.056);
      }
    }
    function mug(x,y,z){
      can('ceramic',x,y,z,.045,.093);
      can('walnut',x,y+.093,z,.039,.002);
      mesh(g,new T.TorusGeometry(.032,.007,6,16),M.ceramic,x+.044,y+.046,z);
    }
    if(g.name==='daily-bulky'){
      if(builder==='bed'){
        // A large packed case, laid flat beside the folded clothes.
        const x=.39,y=.674,z=d*.28;
        block('blue',x,y,z,.47,.27,.71,.052);
        block('black',x,y+.126,z,.476,.015,.716);
        for(let i=-2;i<=2;i++)block('metal',x+i*.074,y+.263,z,.018,.018,.57);
        for(const side of [-1,1])can('black',x+side*.175,y+.045,z+.372,.036,.055);
        block('black',x,y+.114,z-.37,.16,.042,.035);
      }else if(builder==='desk'){
        for(let i=0;i<2;i++){
          block(colors[i],-.436,i*.238,0,.31,.212,.42,.02);
          block('linen',-.436,i*.238+.212,0,.33,.026,.44);
          block('white',-.436,i*.238+.09,.212,.127,.052,.004);
        }
      }else{
        block('linen',0,h,0,.51,.32,.41,.035);
        block('oak',0,h+.31,0,.53,.04,.43);
        block('metal',0,h+.221,.206,.16,.04,.01);
        for(let i=0;i<3;i++)block(colors[i],0,h+.35+i*.045,0,.36,.045,.265,.02);
      }
    }else if(id==='window-cabinet-left'||id==='unit-island'){
      const x=-w/2+.33;
      block('black',x,h,-.06,.32,.39,.34,.026);
      block('chrome',x,h+.23,.13,.32,.12,.09);
      block('metal',x,h,.18,.32,.035,.16);
      can('chrome',x,h+.193,.14,.038,.04);
      mug(x,h+.035,.17);
      for(let i=0;i<3;i++){
        const u=x+.32+i*.16,b=.24-i*.035;
        can('linen',u,h,-.16,.069,b);
        can('walnut',u,h+b,-.16,.073,.022);
      }
      block('green',w/2-.34,h,-.07,.34,.205,.21,.035);
      for(const z of [-.11,-.04])block('black',w/2-.34,h+.205,z,.26,.006,.028);
    }else if(id==='kitchen-island-11'){
      bottles(-1.14,h,-.22);
      for(let i=0;i<6;i++)can('ceramic',.99,h+i*.014,.04,.133,.013);
      mug(.13,h,.17);
    }else if(builder==='table'){
      for(const side of [-1,1])for(const x of [-.6,0,.6]){
        const z=side*.29;
        block('linen',x,h,z,.47,.006,.34);
        can('ceramic',x,h+.006,z,.13,.014);
        can('stone',x,h+.02,z,.103,.003);
        for(const sign of [-1,1])block('chrome',x+sign*.166,h+.007,z,.016,.009,.19);
        can('blue',x+.19,h,side*.12,.033,.115);
      }
    }else if(builder==='coatRack'){
      for(const [i,x] of [-.36,-.12,.12,.36].entries()){
        block(colors[i],x,.67,0,.215,.95,.15,.065);
        block(colors[i],x,1.49,-.02,.19,.2,.16,.064);
        block('metal',x,.72,.077,.009,.83,.008);
        for(const side of [-1,1]){
          block(colors[i],x+side*.09,.93,.074,.068,.51,.09,.032);
          block(colors[i],x+side*.056,.143,.01,.102,.106,.255,.04);
          block('white',x+side*.056,.143,.01,.105,.021,.26);
        }
      }
    }else if(builder==='bed'||id==='laundry-shelf'){
      const y=builder==='bed'?.674:h,z=builder==='bed'?d*.32:0;
      for(let i=0;i<4;i++)block(colors[i],-.12,y+i*.067,z,.41,.067,.29,.029).rotation.y=i*.045;
      if(id==='laundry-shelf')bottles(.3,h,-.08);
    }else if(builder==='basin'){
      if(w>.74)bottles(-w/2+.045,h,-.125);
      else can('green',-w/2+.034,h,.08,.027,.125);
    }else if(builder==='round'){
      books(-.1,h,0);mug(.15,h,.07);
      block('black',.09,h,-.115,.06,.018,.16);
    }else{
      const y=builder==='desk'?.752:.79;
      books(-w/2+.22,y,.09);mug(-.25,y,.14);
    }
  }
  option('daily-kitchen','Kitchen & dining',i=>i.style.sink!==false&&['window-cabinet-left','unit-island','kitchen-island-11','kitchen-table-187'].includes(i.id),fill);
  option('daily-family','Books, study & coffee tables',i=>['desk','workstation','round'].includes(i.builder),fill);
  option('daily-clothes','Coats, shoes, laundry & toiletries',i=>['coatRack','bed','basin'].includes(i.builder)||i.id==='laundry-shelf',fill);

  option('daily-bulky','Luggage, bins & laundry basket',i=>i.builder==='desk'||i.id==='master-bed-374'||i.id==='laundry-0'||i.id==='family-washer',fill);

  const storage=i=>['cabinet','island','coatRack','shoeBench','cleaningStore','bookcase'].includes(i.builder);
  const tint=new T.MeshBasicMaterial({color:0x00dfbb,transparent:true,opacity:.43,depthWrite:false});
  const highlight=option('storage-map','Highlight storage',storage,(g,{dimensions:[w,h,d]})=>{
    box(g,tint,0,h/2,0,w+.025,h+.025,d+.025).raycast=()=>{};
  });
  const list=document.createElement('div');
  list.id='storage-list';
  list.hidden=true;panel.append(list);
  highlight.addEventListener('change',()=>list.hidden=!highlight.checked);
  function inventory(){
    list.innerHTML='<p>Outside dimensions in metres · width × depth × height. Allow for appliances, sinks and cabinet sides.</p>';
    for(const room of rooms){
      const pieces=indoor.filter(i=>i.roomId===room.id&&storage(i));
      if(!pieces.length)continue;
      const title=document.createElement('strong');
      title.textContent=room.name;list.append(title);
      for(const i of pieces){
        const [w,h,d]=i.dimensions;
        const name={shoeBench:'Shoe drawers',cleaningStore:'Vacuum & supplies',bookcase:'Bookshelves'}[i.builder]??(i.style.linen?'Linen & cleaning supplies':i.style.wardrobe?'Wardrobe':i.style.pantry||i.style.tall?'Pantry':i.builder==='coatRack'?'4 hooks + shoe shelf':i.style.sink===false?'Prep island':i.style.dishwasherBay!=null?'Sink & integrated dishwasher':i.builder==='island'?'Sink run':i.style.upper?'Base units':'Cabinet');
        const row=document.createElement('p');
        row.textContent=name+' · '+[w,d,h*objects.get(i.id).scale.y].map(n=>n.toFixed(2)).join(' × ');
        list.append(row);
        if(i.style.upper){
          const above=document.createElement('p');
          above.textContent='Wall units · '+w.toFixed(2)+' × 0.35 × 0.88 m, plus a 0.34 m top row';
          list.append(above);
        }
      }
    }
    const note=document.createElement('p');
    note.textContent='Check the 0.71 × 0.47 × 0.27 m suitcase against the closet shelves. The 0.48 m deep children’s wardrobes leave little room for a case that wide. Reserve space for a vacuum, cleaning supplies and spare linens.';
    list.append(note);
  }
  highlight.addEventListener('change',inventory);
  document.querySelector('#height').addEventListener('change',inventory);
}
