import {roomSize} from '../tools/dimensions.js';

export function areas({rooms,meta}){
  const sum=rs=>rs.reduce((n,r)=>n+roomSize(r).area,0);
  const inside=rooms.filter(r=>!r.outside);
  const floor=id=>inside.filter(r=>r.level===id);
  const ground=floor('ground'),upper=floor('upper'),basement=floor('basement');
  const unit=ground.filter(r=>r.id.startsWith('unit-'));
  const separate=unit.length&&!meta.frontSuite;
  const stairs=inside.filter(r=>r.id.endsWith('-stairs')&&r.level!=='basement');
  const outdoors=rooms.filter(r=>r.outside);
  const terraces=outdoors.filter(r=>['loft','loggia','balcony','hall-terrace','primary-terrace','porch','deck','unit-patio'].includes(r.id));
  const [[x,z],,[a,b]]=meta.void;
  const rows=rs=>rs.map(r=>[r.name,roomSize(r).area]);
  const above=sum(ground)+sum(upper);
  const report=[
    ['Above ground',above],[separate?'Ground incl. unit':'Ground floor',sum(ground)],['Upper floor',sum(upper)],...(separate?[['Main house · both floors',above-sum(unit)],['Front unit',sum(unit)]]:[]),
    ['Stairs included',sum(stairs)],['Without stairs',above-sum(stairs)],
    ['Basement',sum(basement)],['All indoor levels',above+sum(basement)]
  ];
  const voids=[['Living'+(ground.some(r=>r.id==='dining'&&r.openToAbove)?' & dining':''),(a-x)*(b-z)]];
  if(meta.entryVoid){
    const [l,t,r,d]=meta.entryVoid;
    voids.push(['Entrance',(r-l)*(d-t)]);
  }
  let comparison;
  if(meta.basementOptions){
    const {full,reduced,laundry}=meta.basementOptions;
    const shared=sum(basement.filter(r=>r.id==='mamad'||r.id==='basement-stairs'));
    const fullArea=shared+roomSize({vertices:full}).area+roomSize({vertices:laundry}).area;
    const smallArea=shared+roomSize({vertices:reduced}).area;
    comparison=[['Full basement',fullArea],['House with full basement',above+fullArea],
      ['Mamad + stairs + landing',smallArea],['House with Mamad only',above+smallArea],['Area saved',fullArea-smallArea]];
  }
  return {report,comparison,groups:[
    [meta.frontSuite?'Ground · other rooms':'Ground · main house',rows(ground.filter(r=>!unit.includes(r)))],
    [meta.frontSuite?'Ground · master suite':'Ground · front unit',rows(unit)],['Upper floor',rows(upper)],['Basement',rows(basement)],
    ['Upper openings · excluded',voids],
    ['Patios & balconies · excluded',rows(terraces)],
    ['Other exterior · excluded',rows(outdoors.filter(r=>!terraces.includes(r)))]
  ].filter(([,list])=>list.length)};
}

export function areaPanel(data){
  const panel=document.createElement('details');
  panel.className='areas';
  function add(parent,tag,text){
    const node=document.createElement(tag);
    node.textContent=text;parent.append(node);return node;
  }
  function row(parent,[name,value]){
    add(add(parent,'div',name),'strong',value.toFixed(2));
  }
  add(panel,'summary','Floor areas · m²');
  const {report,comparison,groups}=areas(data);
  add(panel,'p','Net interior measured to inside wall faces. Ground and upper totals include stair footprints on each level. The basement is separate.');
  if(comparison){
    add(panel,'h3','Basement options');
    for(const pair of comparison)row(panel,pair);
    add(panel,'h3',data.meta.smallBasement?'Selected · Mamad only':'Selected · Full basement');
  }
  for(const pair of report)row(panel,pair);
  add(panel,'p','Double-height rooms count once downstairs. Openings upstairs, outdoor spaces (even covered ones) and wall thickness add nothing to indoor totals.');
  for(const [name,list] of groups){
    const group=add(panel,'details','');
    add(add(group,'summary',name),'strong',list.reduce((s,[,v])=>s+v,0).toFixed(2));
    for(const pair of list)row(group,pair);
  }
  add(panel,'p','Model estimates only. Permit and Arnona calculations use separate rules. The proposed Mamad requires approval.');
  document.querySelector('aside').prepend(panel);
}
