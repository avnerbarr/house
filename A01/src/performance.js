// Local, bounded history. Never block the render loop waiting for WebGL.
export function performancePanel(renderer,cameras,startup){
  const gl=renderer.getContext(),info=renderer.info;
  const debug=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  const nav=performance.getEntriesByType('navigation')[0];
  startup.responseEnd=nav?.responseEnd;
  window.addEventListener('load',()=>{
    startup.domInteractive=nav?.domInteractive;
    startup.load=ms(now());
  },{once:true});
  const history=[],switches=[];
  const now=()=>performance.now();
  const ms=n=>Math.round(n*10)/10;
  const panel=document.createElement('section');
  panel.id='performance';
  panel.className='panel';
  panel.hidden=true;
  panel.innerHTML='<div class="row"><strong>Performance · ms</strong><button aria-label="Close performance">×</button></div><pre></pre><div class="row"><button>Save trace</button><button>Clear</button></div>';
  document.body.append(panel);
  const open=document.createElement('button');
  open.textContent='Performance (P)';
  document.querySelector('aside').prepend(open);
  const [close,save,clear]=panel.querySelectorAll('button');
  const status=panel.querySelector('pre');
  let pending,lastDraw=0,lastUpdate=0;
  function refresh(force=false){
    if(panel.hidden||(!force&&now()-lastUpdate<250))return;
    lastUpdate=now();
    const s=switches.at(-1),f=history.findLast(frame=>frame.kind!=='refine');
    status.textContent=[
      gpu,
      'Response '+(startup.responseEnd?.toFixed(1)??'n/a')+' · materials '+startup.materials,
      'Start to GPU ready '+(startup.gpuReady??'…'),
      s&&[s.from,'→',s.to,s.superseded?'(superseded)':''].join(' '),
      s&&'Input queue '+s.queue+' · setup '+(s.setup??'…'),
      s&&'Next frame '+(s.nextFrame??'…')+' · GPU ready '+(s.gpuReady??'…'),
      s&&'First render '+(s.render??'…')+' · new programs '+(s.newPrograms??'…'),
      f&&f.mode+' · '+f.quality+' · '+f.width+'×'+f.height,
      f&&'CPU '+f.cpu+' · scene '+f.scene+' · effects '+f.effects,
      f&&f.calls+' draws · '+f.triangles.toLocaleString()+' triangles',
      f&&f.programs+' programs · '+f.textures+' textures'
    ].filter(Boolean).join('\n');
  }
  function toggle(){
    panel.hidden=!panel.hidden;
    refresh(true);
  }
  open.onclick=()=>{document.querySelector('#settings').click();toggle()};
  close.onclick=toggle;
  clear.onclick=()=>{history.length=switches.length=0;pending=null;refresh(true)};
  save.onclick=()=>{
    const data={version:1,units:'ms',gpu,devicePixelRatio,startup,switches,frames:history};
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    a.download='house-performance.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  document.addEventListener('keydown',e=>{
    if(e.code==='KeyP'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.matches('input,select'))toggle();
  });
  if(new URLSearchParams(location.search).has('perf'))toggle();
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-mode]');
    if(!button)return;
    if(pending)pending.superseded=true;
    const start=now();
    pending={from:cameras.mode,to:button.dataset.mode,at:event.timeStamp,queue:ms(start-event.timeStamp)};
    if(switches.push(pending)>40)switches.shift();
  },true);
  window.addEventListener('click',event=>{
    if(pending&&event.target.closest('[data-mode]'))pending.setup=ms(now()-pending.at-pending.queue);
  });
  function completed(s){
    const name=s===startup?'house:startup':'house:'+s.from+'→'+s.to;
    performance.clearMeasures(name);
    performance.measure(name,{start:s.at,end:now()});
    const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    function poll(){
      const elapsed=ms(now()-s.at);
      s.nextFrame??=elapsed;
      const result=sync?gl.clientWaitSync(sync,0,0):gl.WAIT_FAILED;
      if(result===gl.TIMEOUT_EXPIRED&&elapsed<30000)requestAnimationFrame(poll);
      else{
        if(sync)gl.deleteSync(sync);
        s.gpuReady=result===gl.WAIT_FAILED||result===gl.TIMEOUT_EXPIRED?'unavailable':elapsed;
      }
      refresh(true);
    }
    requestAnimationFrame(poll);
  }
  info.autoReset=false;
  let programs=info.programs.length;
  return {
    begin(){info.reset()},
    end(start,sceneStart,sceneEnd,effectEnd,kind,shadow){
      const end=now(),{width,height}=renderer.domElement;
      const f={at:ms(start),mode:cameras.mode,kind,shadow,width,height,
        quality:document.querySelector('#trace').textContent.split(' ')[0],
        interval:lastDraw?ms(start-lastDraw):null,cpu:ms(end-start),update:ms(sceneStart-start),
        scene:ms(sceneEnd-sceneStart),effects:ms(effectEnd-sceneEnd),ui:ms(end-effectEnd),
        calls:info.render.calls,triangles:info.render.triangles,textures:info.memory.textures,
        programs:info.programs.length,newPrograms:info.programs.length-programs};
      programs=f.programs;
      lastDraw=start;
      if(history.push(f)>240)history.shift();
      if(!startup.first){
        Object.assign(startup,{at:0,submitted:ms(end),first:f});
        completed(startup);
      }
      if(pending){
        const s=pending;pending=null;
        Object.assign(s,{render:f.scene,newPrograms:f.newPrograms,submitted:ms(end-s.at),first:f});
        completed(s);
      }
      refresh();
    }
  };
}
