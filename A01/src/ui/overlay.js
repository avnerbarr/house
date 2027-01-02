export function overlay(models,cameras,tools,arrange,items,ceiling){
  const $=s=>document.querySelector(s);
  const level=$('#level'),panel=$('aside'),hint=$('#hint');
  const modes=document.querySelectorAll('[data-mode]');
  let site=false,spread=false,wide=false;
  const wardrobes=items.filter(i=>i.style.wardrobe);
  const height=$('#height');
  height.value=wardrobes[0].dimensions[1];
  height.max=ceiling;
  height.onchange=()=>{
    height.value=Math.max(1,Math.min(ceiling,Number(height.value)));
    for(const i of wardrobes){
      const model=Object.values(models).find(m=>m.rooms.some(r=>r.id===i.roomId));
      model.root.getObjectByName(i.id).scale.y=height.value/i.dimensions[1];
    }
  };
  function toggle(id,title,checked,apply){
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';input.id=id;input.checked=checked;
    input.onchange=()=>apply(input.checked);
    input.onchange();
    label.append(title,input);
    $('#floors').parentElement.after(label);
  }
  const panels=Object.values(models).flatMap(m=>m.patioPanels);
  if(panels.length)toggle('open-patio','Open patio glass',true,open=>panels.forEach(set=>set(open)));
  const garden=models.ground.gardenPanels;
  if(garden.length)toggle('open-backyard','Open backyard glass',true,open=>garden.forEach(set=>set(open)));
  const screen=models.ground.root.getObjectByName('pool-screen');
  if(screen)toggle('pool-service','Show pool equipment',false,on=>screen.visible=!on);
  const pyramid=models.upper.pyramid;
  if(pyramid)toggle('court-roof','Glass pyramid roof',false,on=>pyramid.visible=on);
  const gateControls=models.ground.gates.map(gate=>{
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';
    input.onchange=()=>gate.set(input.checked);
    label.append(gate.name,input);
    $('#gates').append(label);
    return ()=>input.checked=gate.open;
  });
  function drawer(open){
    if(open){
      gateControls.forEach(sync=>sync());
      if(cameras.mode==='walk'){
        panel.prepend($('#walk-settings'));
        panel.scrollTop=0;
        $('#look-down').textContent=cameras.camera.rotation.x< -1?'Look forward':'Look down at body';
      }
    }
    panel.hidden=!open;$('#settings').setAttribute('aria-expanded',open);
  }
  $('#look-down').onclick=()=>{
    const rotation=cameras.camera.rotation;
    if(rotation.x< -1)rotation.x=0;
    else{
      $('#walk-body').checked=true;
      rotation.x=-1.5;
    }
    drawer(false);
  };
  function instructions(){
    hint.textContent=tools.active?'Click two surfaces · Repeat to measure again':
      cameras.mode==='person'?'Tap floor or use WASD · Drag to orbit · Scroll or pinch to zoom':
      cameras.mode==='walk'?'Look down for scale · Double-click to move · WASD · F for Person':
      cameras.mode==='house'?(spread?'Basement · Ground · Upper floor':'House & garden · Drag to orbit · Scroll to zoom'):
      tools.editor.editing?'Drag furniture · Arrow keys move 5 cm · Esc to finish':
      cameras.mode==='plan'?'Zoom for detail · Max = widest spans · E for IDs':
      'Drag to orbit · Scroll to zoom · Right-drag to pan';
  }
  function show(mode,room){
    $('#walk-settings').hidden=mode!=='walk';
    const house=mode==='house';
    if(!house)spread=false;
    const model=house?models.ground:models[level.value];
    wide=false;
    site=house||mode==='person'||mode==='walk'||
      (model===models.ground&&(site||mode==='person'||['pool','sun','drive','bbq'].includes(room?.id)));
    if($('#basement-switch'))$('#basement-switch').hidden=level.value!=='basement'||!['plan','orbit'].includes(mode);
    tools.editor.show(mode);
    cameras.hidePerson();
    arrange(mode,model,site,spread);
    $('#site').hidden=!house&&mode!=='person'&&(level.value!=='ground'||mode==='walk');
    $('#site').textContent=mode==='person'?'Whole house ↗':house?(spread?'House & garden':'Separate floors'):(site?'House only ↙':'Full site ↗');
    cameras.show(model,mode,room,site,spread);
    modes.forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.mode));
    drawer(false);tools.refresh();instructions();
  }
  function roomList(){
    const m=models[level.value];
    $('#rooms').replaceChildren();
    for(const r of m.rooms){
      const row=document.createElement('div'),b=document.createElement('button');
      row.className='row';b.textContent=r.name;
      b.onclick=()=>show(cameras.mode==='house'?'walk':cameras.mode,r);
      row.append(b);
      const items=m.furniture.children.filter(g=>g.userData.roomId===r.id);
      if(items.length){
        const input=document.createElement('input');
        input.type='checkbox';input.checked=!items[0].userData.off;
        input.setAttribute('aria-label',r.name+' furniture');
        input.onchange=()=>items.forEach(g=>{
          g.userData.off=!input.checked;g.visible=input.checked&&(!['sun','drive','bbq'].includes(r.id)||site)&&!(cameras.mode==='plan'&&g.userData.builder==='art');
        });
        row.append(input);
      }
      $('#rooms').append(row);
    }
  }
  cameras.onLevelChange(name=>{
    level.value=name;
    roomList();
    tools.refresh();
  });
  function changeLevel(){
    site=false;
    roomList();
    show(!cameras.mode?(models.ground.rooms.some(r=>r.id==='court')?'orbit':'house'):cameras.mode==='house'?'orbit':cameras.mode);
  }
  level.onchange=changeLevel;
  modes.forEach(b=>b.onclick=()=>{site=false;spread=false;show(b.dataset.mode)});
  window.addEventListener('shadowview',event=>{
    spread=false;show('house');cameras.shadowView(event.detail);drawer(false);
  });
  $('#settings').onclick=()=>drawer(panel.hidden);
  $('#site').onclick=()=>{
    if(cameras.mode==='person'){
      wide=!wide;
      cameras.resident.frame(wide);
      $('#site').textContent=wide?'Follow person ↙':'Whole house ↗';
      return;
    }
    if(cameras.mode==='house')spread=!spread;else site=!site;
    show(cameras.mode);
  };
  $('#fit').onclick=()=>{site=false;show(cameras.mode==='walk'?'orbit':cameras.mode)};
  $('#measure').onclick=e=>{e.currentTarget.setAttribute('aria-pressed',tools.measure());instructions()};
  $('#ids').onclick=e=>e.currentTarget.setAttribute('aria-pressed',tools.toggleIds());
  window.addEventListener('keydown',e=>{
    if(e.code==='KeyF'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.matches('input,select')){
      const next=cameras.mode==='walk'?'person':'walk';
      document.querySelector('[data-mode="'+next+'"]').click();
    }
    if(e.code==='KeyE'&&!e.repeat)$('#ids').click();
    if(e.code==='Escape'){drawer(false);if(tools.active)$('#measure').click()}
  });
  if($('#plot')){
    const url=new URL(location.href);
    const quality=document.createElement('div');
    quality.innerHTML='<label>High resolution<input type="checkbox" id="hd"></label><button id="png">Download 4K PNG ↓</button>';
    panel.prepend(quality);
    $('#hd').checked=url.searchParams.get('hd')==='1';
    const suite=url.searchParams.get('suite')==='1';
    const toggle=document.createElement('button');
    toggle.id='suite';toggle.className='panel';
    toggle.textContent='Master suite';
    toggle.setAttribute('aria-pressed',suite);
    toggle.title=suite?'Restore the second unit':'Replace the second unit with a master suite';
    function switchLayout(key,value,basement=false){
      if($('#reset-layout:enabled')&&!confirm('Switch layouts and discard furniture changes? Cancel to export first.'))return;
      if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
      if($('#hd').checked)url.searchParams.set('hd','1');else url.searchParams.delete('hd');
      url.searchParams.set('view',basement?'plan':cameras.mode);
      url.searchParams.set('level',basement?'basement':level.value);
      location.assign(url);
    }
    toggle.onclick=()=>switchLayout('suite',suite?'':'1');
    $('#plot').after(toggle);
    const small=url.searchParams.get('basement')==='mamad';
    const button=document.createElement('button');
    button.textContent=small?'Show full basement':'Show Mamad only';
    button.className='panel';button.id='basement-switch';
    const settings=document.createElement('button');
    settings.textContent=button.textContent;
    button.onclick=settings.onclick=()=>switchLayout('basement',small?'':'mamad',true);
    document.body.append(button);
    quality.prepend(settings);
    const floor=url.searchParams.get('level');
    if(Object.hasOwn(models,floor))level.value=floor;
    const view=url.searchParams.get('view');
    if([...modes].some(b=>b.dataset.mode===view)){
      roomList();show(view);return;
    }
  }
  changeLevel();
}
