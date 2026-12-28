// Municipal file 1527, 20080460-T, survey points 1G, 2G, 3G, 10G, 7G.
// The division through 2G is inferred parallel to 1G–7G. It is not a cadastral edge.
const survey=[[136494.81,170771.56],[136503.30,170764.07],[136512.60,170755.41],[136479.59,170721.02],[136464.52,170735.73]];
const sub=([x,y],[u,v])=>[x-u,y-v];
const dist=(a,b)=>Math.hypot(...sub(a,b));
const [dx,dy]=sub(survey[4],survey[0]),len=Math.hypot(dx,dy);
const [right,origin,front,rear,far]=survey.map(p=>{
  const [x,y]=sub(p,survey[1]);
  return [30.45-(dx*x+dy*y)/len,(dx*y-dy*x)/len];
});
const end=[rear[0]-rear[1]*(far[0]-rear[0])/(far[1]-rear[1]),0];
export const lot=[origin,front,rear,end];
function limit(a,b,min,name){
  const [x,y]=sub(b,a),d=dist(a,b),u=-y/d,v=x/d;
  return {name,u,v,k:u*a[0]+v*a[1]+min,min};
}
const [street,side,back]=[limit(origin,front,5,'Street'),limit(front,rear,3,'Outer side'),limit(rear,end,5,'Rear')];
function intersection(a,b){
  const det=a.u*b.v-a.v*b.u;
  return [(a.k*b.v-a.v*b.k)/det,(a.u*b.k-a.k*b.u)/det];
}
const envelope=[[street.k/street.u,0],intersection(street,side),intersection(side,back),[back.k/back.u,0]];
function corners({start:[x,z],end:[a,b],thickness:t}){
  const w=x===a?t/2:0,h=z===b?t/2:0;
  return [[x-w,z-h],[a+w,z-h],[a+w,b+h],[x-w,b+h]];
}
export function setbacks({walls,meta}){
  const points=[...walls.flatMap(corners),...Object.values(meta.roofs).flat()];
  return [street,side,back].map(({name,u,v,k,min})=>{
    const gap=([x,z])=>u*x+v*z-k+min;
    const point=points.reduce((a,b)=>gap(a)<gap(b)?a:b);
    const actual=gap(point);
    return {name,min,actual,point,foot:[point[0]-u*actual,point[1]-v*actual]};
  });
}
const area=points=>Math.abs(points.reduce((s,[x,y],i)=>{
  const [u,v]=points[(i+1)%points.length];return s+x*v-y*u;
},0))/2;

export function plotView(data){
  const dialog=document.createElement('dialog'),button=document.createElement('button');
  button.id='plot';button.textContent='Plot';button.className='panel';
  document.querySelector('header').append(button);
  document.body.append(dialog);
  dialog.id='parcel';
  button.onclick=()=>dialog.showModal();
  const checks=setbacks(data),parcel=[right,origin,front,rear,far];
  const poly=(points,fill,stroke='none',width=.06)=>`<polygon points="${points.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const label=(x,z,s,size=.64)=>`<text x="${x}" y="${z}" font-size="${size}" text-anchor="middle" fill="#193d36">${s}</text>`;
  const line=([x,y],[u,v],color,style='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width=".085" ${style}/>`;
  const ground=data.rooms.filter(r=>r.level==='ground');
  const tone={court:'#8db683',pool:'#8bbfc9',drive:'#dedbd1',porch:'#debd96',deck:'#debd96','unit-patio':'#debd96'};
  dialog.innerHTML=`<button class="panel" autofocus>Close ×</button><small>DESIGN ${document.body.dataset.option}　 /　 BLOCK 6547 · PARCEL 49</small>
  <h2>30 HaNeviim · Ramat HaSharon</h2>
  <p><b>Concept · shared wall unconfirmed.</b> The orange division is estimated. Green dashes show the assumed building limits. The balcony controls the side and rear distances.</p>
  <div class="drawing"><svg viewBox="-20 -13 55 28" role="img" aria-label="Parcel, ground plan, dashed green setback envelope and estimated division in orange">
  <defs><marker id="tip" markerWidth="5" markerHeight="6" refX="5" refY="3" orient="auto-start-reverse"><path d="M0 0L5 3L0 6Z" fill="#17483a"/></marker></defs>
  ${poly(parcel,'#e5e2d9','#435c52',.12)}${poly(lot,'#d6e4cb','#435c52')}
  ${label(6,-6.1,'No. 28  ·  same parcel',.8)}${label(6,-4.9,'Surveyed parcel  '+area(parcel).toFixed(2)+' m²')}
  ${label(6,-1.15,'Estimated division  ·  '+dist(origin,end).toFixed(2)+' m     /     No. 30 ≈ '+area(lot).toFixed(0)+' m²')}
  ${ground.map(r=>poly(r.vertices,tone[r.id]??(r.outside?'#e7d8c3':r.id.startsWith('unit-')?'#ffe4bb':'#fffdf4'))).join('')}
  ${poly(data.rooms.find(r=>r.id==='balcony').vertices,'#fad597','#70552e',.09)}
  ${data.rooms.filter(r=>r.id==='hall-terrace'||r.id==='primary-terrace').map(r=>poly(r.vertices,'#fad597','#70552e',.09)).join('')}
  ${data.walls.filter(w=>w.level==='ground').map(w=>poly(corners(w),'#3b514b')).join('')}
  <g stroke-dasharray=".32 .18">${poly(envelope,'none','#267347',.13)}</g>
  ${line(origin,end,'#c85b25','stroke-dasharray=".35 .15"')}
  ${checks.map(({point,foot})=>line(point,foot,'#17483a','marker-start="url(#tip)" marker-end="url(#tip)"')).join('')}
  ${label(22.39,2.3,data.meta.frontSuite?'Suite':'Unit')}${label((data.meta.void[0][0]+data.meta.void[2][0])/2,1.6,'Living')}${label(3.2,5.5,'Kitchen')}${label((data.meta.court[0]+data.meta.court[2])/2,data.meta.court[1]+1.3,'Court',.49)}
  ${label(data.meta.diningCenter?.[0]??7.16,6,'Dining',.46)}${(data.meta.stairs.patio||data.meta.stairs.courtSide)?label((data.meta.stairs.opening[0]+data.meta.stairs.opening[2])/2,1.6,'Stairs',.45):label(16.14,6.5,'Stairs',.46)}${label(12.1,data.meta.stairs.alongX?8.8:6.8,'Entry',.47)}${label(-7,3.2,'Garden')}
  ${label(6,13.27,'Outer side  ·  '+dist(front,rear).toFixed(2)+' m',.7)}
  <g transform="translate(31.8 6) rotate(90)">${label(0,0,'HaNeviim  ·  '+dist(origin,front).toFixed(2)+' m',.68)}</g>
  <g transform="translate(-18.6 4.8) rotate(-90)">${label(0,0,'Rear ≈ '+dist(end,rear).toFixed(2)+' m')}</g>
  ${line([-13,-6],[-13-3*dy/len,-6+3*dx/len],'#17483a','marker-end="url(#tip)"')}${label(-10.5,-8.4,'N',.8)}
  ${line([18,-6],[23,-6],'#17483a')}${label(20.5,-6.5,'5 m')}
  </svg></div>

  <table><thead><tr><th>Edge</th><th>Limit used</th><th>Closest</th><th>Margin</th></tr></thead><tbody>
  ${checks.map(({name,min,actual})=>`<tr><td>${name}</td><td>${min.toFixed(2)} m</td><td>${actual.toFixed(2)} m</td><td>${(actual-min).toFixed(2)} m</td></tr>`).join('')}
  <tr><td>No. 28</td><td>Attached only</td><td>0.00 m</td><td>Unverified</td></tr></tbody></table>
  <p>Measured perpendicular to the 2008 survey edges for all wall faces and slab outlines, including the balcony. The plan assumes one attached building. Separate buildings normally require 5 m between walls under §4.1.2. The rear division point is inferred from 2G parallel to 1G–7G.</p>
  <p>Confirm the current survey, allocation agreement, shared wall and unit rights before relying on these margins. Pool, paving, fences, parking and planting require separate review. The plot drawing takes precedence over the illustrative 3D surroundings.</p>
  <a href="https://archive.gis-net.co.il/ramathasharon/files/srika-rishuy/1000-1999/1527/20080460/20080460-T.PDF" target="_blank" rel="noopener">2008 survey</a> · <a href="https://archive.gis-net.co.il/ramathasharon/files/srika-rishuy/1000-1999/1527/20090548/20090548-G.PDF" target="_blank" rel="noopener">Signed site drawing</a> · <a href="https://archive.gis-net.co.il/RamatHasharon/Pirsumim/50/293fa235-763f-4197-a8aa-6029ee0ebd8f.pdf#page=11" target="_blank" rel="noopener">Plan 553-0466508 §4.1.2</a> · <a href="https://forms-ramathasharon.binaa.co.il/73487/" target="_blank" rel="noopener">Request municipal information</a>`;
  dialog.querySelector('button').onclick=()=>dialog.close();
}
