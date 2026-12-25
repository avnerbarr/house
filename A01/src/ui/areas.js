import {roomSize} from '../tools/dimensions.js';

export function areas(rooms){
  const sum=filter=>rooms.filter(filter).reduce((n,r)=>n+roomSize(r).area,0);
  const indoor=level=>sum(r=>!r.outside&&r.level===level);
  const named=(...ids)=>sum(r=>ids.includes(r.id));
  const ground=indoor('ground'),upper=indoor('upper');
  const stairs=named('ground-stairs','upper-stairs');
  const unit=named('unit-living','unit-bedroom','unit-bath');
  return [
    ['Above ground incl. stairs',ground+upper],
    ['Ground floor',ground],
    ...(unit?[['Of which front unit',unit]]:[]),
    ['Upper floor',upper],
    ['Of which stairs',stairs],['Above ground excl. stairs',ground+upper-stairs],
    ['Basement incl. stairs',indoor('basement')],
    ['Open basement',named('open-basement')],['Proposed Mamad',named('mamad')],
    ['Laundry',named('laundry')],['Basement stairs',named('basement-stairs')],
    ['Outdoor terraces & balcony',named('porch','deck','loggia','loft','balcony','unit-patio')],
    ...(unit?[['Front unit patio',named('unit-patio')]]:[]),
    ['Entrance courtyard & deck',named('porch','deck')],
    ['Upper terraces',named('loggia','loft')],['Balcony',named('balcony')],
    ['Open courtyard (separate)',named('court')]
  ];
}
export function areaPanel(rooms){
  const panel=document.createElement('details');
  panel.className='areas';
  const summary=document.createElement('summary');
  summary.textContent='Floor areas · m²';
  panel.append(summary);
  for(const [name,value] of areas(rooms)){
    const row=document.createElement('div'),number=document.createElement('strong');
    number.textContent=value.toFixed(2);
    row.append(name,number);
    panel.append(row);
  }
  const note=document.createElement('p');
  note.textContent='Approximate interior floor polygons exclude walls. Outdoor figures exclude the pool, pool deck, outdoor kitchen and driveway. The Mamad is a concept only, subject to Home Front Command approval.';
  panel.append(note);
  document.querySelector('aside').prepend(panel);
}
