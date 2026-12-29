// NOAA fractional-year approximation. Azimuth is clockwise from geographic north.
export function solarPosition(date,hour,settings={}){
  const {latitude=32.085,longitude=34.782,timeZone='Asia/Jerusalem',northAngle=0}=settings;
  const day=new Date(date+'T12:00:00Z'),year=day.getUTCFullYear();
  if(!Number.isFinite(day.getTime())||!Number.isFinite(hour))throw Error('Invalid solar date or time');
  const ordinal=Math.floor((day-Date.UTC(year,0,1))/86400000);
  const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
  const zone=new Intl.DateTimeFormat('en',{timeZone,timeZoneName:'longOffset'}).formatToParts(day).find(p=>p.type==='timeZoneName').value;
  const match=zone.match(/GMT([+-])(\d{2}):(\d{2})/);
  const offset=settings.utcOffset??(match?(match[1]==='-'?-1:1)*(+match[2]+match[3]/60):0);
  const rad=Math.PI/180,lat=latitude*rad;
  const g=2*Math.PI/days*(ordinal+(hour-12)/24);
  const {sin,cos}=Math;
  const minutes=229.18*(.000075+.001868*cos(g)-.032077*sin(g)
    -.014615*cos(2*g)-.040849*sin(2*g));
  const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)
    +.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g);
  const angle=(15*(hour-12-offset)+longitude+minutes/4)*rad;
  const east=-cos(dec)*sin(angle);
  const y=sin(lat)*sin(dec)+cos(lat)*cos(dec)*cos(angle);
  const south=sin(lat)*cos(dec)*cos(angle)-cos(lat)*sin(dec);
  const bearing=northAngle*rad;
  return {hour,date,offset,x:east*cos(bearing)-south*sin(bearing),y,z:east*sin(bearing)+south*cos(bearing),
    altitude:Math.asin(y)/rad,azimuth:(Math.atan2(east,-south)/rad+360)%360};
}

// Keep the existing C/D lighting bakes on their original July reference sun.
export function telAvivSun(hour){
  return solarPosition('2025-07-15',hour,{utcOffset:3});
}

export function solarControls(setTime,settings={},neighbors=[],setNeighbors=()=>{}){
  const panel=document.createElement('div');
  panel.id='solar';
  panel.innerHTML=`<button class="panel" aria-label="Compass and sun" aria-expanded="false" title="Date, time and site shadows">
    <svg viewBox="-24 -24 48 48" aria-hidden="true">
      <circle r="23" stroke-width="1" opacity=".23"/>
      <g><text y="-12" text-anchor="middle" stroke="none" fill="#a53d24" font-size="10" font-weight="bold">N</text>
      <path d="M0 -9 L5 4 L0 2 L-5 4Z" stroke="none" fill="#b34627"/>
      <path d="M0 17 L5 4 L0 2 L-5 4Z" stroke="none" fill="currentColor"/></g>
    </svg><span></span></button>
    <section class="panel" hidden>
      <label class="solar-location"></label>
      <label>Date<input id="solar-date" type="date" aria-label="Shadow date"></label>
      <label>Local time <b></b></label>
      <input type="range" aria-label="Local time" min="300" max="1260" step="15" value="960">
      <div>05:00 <span>21:00</span></div>
      <p></p>
      <button id="shadow-view">Site shadow view</button>
      <label id="neighbor-toggle" hidden>Neighbor houses<input type="checkbox" checked></label>
      <details id="neighbor-sizes" hidden><summary>Neighbor sizes & sources</summary><ul></ul></details>
      <small class="solar-note"></small>
    </section>`;
  document.body.append(panel);
  const button=panel.querySelector('button'),section=panel.querySelector('section');
  const needle=button.querySelector('g'),slider=panel.querySelector('input[type=range]'),date=panel.querySelector('input[type=date]');
  date.value=settings.date??'2025-07-15';
  slider.value=(settings.hour??16)*60;
  panel.querySelector('.solar-location').textContent=settings.location??'Tel Aviv';
  panel.querySelector('.solar-note').textContent=settings.note??'Calculated sun direction; buildings and materials are a model.';
  if(neighbors.length){
    panel.querySelector('#neighbor-toggle').hidden=panel.querySelector('#neighbor-sizes').hidden=false;
    panel.querySelector('input[type=checkbox]').onchange=e=>setNeighbors(e.target.checked);
    for(const spec of neighbors){
      const [left,back,right,front]=spec.bounds,li=document.createElement('li');
      li.textContent=spec.name+': '+(right-left).toFixed(1)+' × '+(front-back).toFixed(1)+' m outline, '+spec.height.toFixed(1)+' m estimated height'+(spec.floors?' ('+spec.floors+' '+(spec.floors===1?'floor':'floors')+' recorded)':'');
      panel.querySelector('ul').append(li);
    }
  }
  if(settings.neighborSource){
    const link=document.createElement('a');link.href=settings.neighborSource;link.target='_blank';link.rel='noopener';
    link.textContent=settings.neighborSourceName;panel.querySelector('#neighbor-sizes').append(link);
  }
  panel.querySelector('#shadow-view').onclick=()=>{
    setTime(read());
    window.dispatchEvent(new CustomEvent('shadowview',{detail:settings.viewBounds??settings.shadowBounds}));
  };
  function expand(show){
    section.hidden=!show;
    button.setAttribute('aria-expanded',show);
  }
  button.onclick=()=>expand(section.hidden);
  document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target))expand(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)});
  function read(){
    if(!date.value)date.value=settings.date??'2025-07-15';
    const minutes=Number(slider.value);
    const time=new Date(minutes*60000).toISOString().slice(11,16);
    const sun=solarPosition(date.value,minutes/60,settings);
    section.querySelector('b').textContent=time+' UTC+'+sun.offset;
    slider.setAttribute('aria-valuetext',time);
    section.querySelector('p').textContent=sun.y>0?'Altitude '+Math.round(sun.altitude)+'° · Azimuth '+Math.round(sun.azimuth)+'°':'Sun below horizon · no direct sun shadows';
    return sun;
  }
  slider.oninput=()=>setTime(read());
  date.onchange=()=>{if(date.value)setTime(read())};
  return {initial:read(),update(camera,evening){
    const m=camera.matrixWorld.elements;
    needle.setAttribute('transform','rotate('+(Math.atan2(-m[2],m[0])*180/Math.PI+(settings.northAngle??0))+')');
    const label=button.querySelector('span');
    const value=evening?'Dusk':slider.getAttribute('aria-valuetext');
    if(label.textContent!==value)label.textContent=value;
  }};
}
