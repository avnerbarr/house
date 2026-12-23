// NOAA fractional-year approximation, July 15 (day 196), Israel daylight
// time UTC+3. The plan uses east +X, up +Y and north -Z.
export function telAvivSun(hour){
  const rad=Math.PI/180,lat=32.085*rad;
  const g=2*Math.PI/365*(195+(hour-12)/24);
  const {sin,cos}=Math;
  const minutes=229.18*(.000075+.001868*cos(g)-.032077*sin(g)
    -.014615*cos(2*g)-.040849*sin(2*g));
  const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)
    +.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g);
  const angle=(15*(hour-12-3)+34.782+minutes/4)*rad;
  const x=-cos(dec)*sin(angle);
  const y=sin(lat)*sin(dec)+cos(lat)*cos(dec)*cos(angle);
  const z=sin(lat)*cos(dec)*cos(angle)-cos(lat)*sin(dec);
  return {hour,x,y,z,altitude:Math.asin(y)/rad,azimuth:(Math.atan2(x,-z)/rad+360)%360};
}

export function solarControls(setTime){
  const panel=document.createElement('div');
  panel.id='solar';
  panel.innerHTML=`<button class="panel" aria-label="Compass and Tel Aviv sun" aria-expanded="false" title="Adjust July sunlight">
    <svg viewBox="-24 -24 48 48" aria-hidden="true">
      <circle r="23" stroke-width="1" opacity=".23"/>
      <g><text y="-12" text-anchor="middle" stroke="none" fill="#a53d24" font-size="10" font-weight="bold">N</text>
      <path d="M0 -9 L5 4 L0 2 L-5 4Z" stroke="none" fill="#b34627"/>
      <path d="M0 17 L5 4 L0 2 L-5 4Z" stroke="none" fill="currentColor"/></g>
    </svg><span></span></button>
    <section class="panel" hidden>
      <label>Tel Aviv · 15 July <b></b></label>
      <input type="range" aria-label="Tel Aviv time" min="360" max="1170" step="15" value="960">
      <div>06:00 <span>19:30</span></div>
      <p></p>
    </section>`;
  document.body.append(panel);
  const button=panel.querySelector('button'),section=panel.querySelector('section');
  const needle=button.querySelector('g'),slider=panel.querySelector('input');
  function expand(show){
    section.hidden=!show;
    button.setAttribute('aria-expanded',show);
  }
  button.onclick=()=>expand(section.hidden);
  document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target))expand(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)});
  function read(){
    const minutes=Number(slider.value);
    const time=new Date(minutes*60000).toISOString().slice(11,16);
    section.querySelector('b').textContent=time+' IDT';
    slider.setAttribute('aria-valuetext',time);
    const sun=telAvivSun(minutes/60);
    section.querySelector('p').textContent='Altitude '+Math.round(sun.altitude)+'° · Azimuth '+Math.round(sun.azimuth)+'°';
    return sun;
  }
  slider.oninput=()=>setTime(read());
  return {initial:read(),update(camera,evening){
    const m=camera.matrixWorld.elements;
    needle.setAttribute('transform','rotate('+Math.atan2(-m[2],m[0])*180/Math.PI+')');
    const label=button.querySelector('span');
    const value=evening?'Dusk':slider.getAttribute('aria-valuetext');
    if(label.textContent!==value)label.textContent=value;
  }};
}
