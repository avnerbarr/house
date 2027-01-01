import assert from 'node:assert/strict';
import fs from 'node:fs';
import {setbacks,lot} from './src/plot.js';
import {footprint,placement,readLayout} from './src/tools/layout.js';

for(const design of ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S']){
  const load=(variant,name)=>JSON.parse(fs.readFileSync(new URL('../designs/olive-court-'+design.toLowerCase()+'/'+variant+'/'+name+'.json',import.meta.url)));
  const data=load('default','structure'),items=load('default','furniture');
  if(['H','I','J','K','L','M','N','O','P','Q','R','S'].includes(design)){
    const reduced=load('mamad','structure'),contents=load('mamad','furniture');
    if(['J','K','L','M','N','O','P','Q','R','S'].includes(design)){
      const room=id=>data.rooms.find(r=>r.id===id);
      assert.ok(!items.some(i=>i.id==='kitchen-cabinet-8'));
      assert.ok(items.some(i=>i.id==='window-cabinet-left'));
      assert.equal(room('court').floorMaterial,'deck');
      const glass=data.openings.filter(o=>o.foldAway && !o.backyard);
      assert.equal(glass.length,4);
      assert.equal(glass.filter(o=>o.type==='sliding').length,data.meta.stairs.courtSide?2:1);
      const [west,,east]=data.meta.court;
      for(const o of glass.filter(o=>o.id.endsWith('court-glass')))
        assert.ok(Math.abs(o.width-(design==='S'&&o.id==='ground-court-glass'?east-west-.06:east-west-.12))<1e-6);
      assert.equal(roomSize(room('living')).area.toFixed(2),{J:'17.57',K:'27.66',L:'28.26',M:'17.90',N:'36.76',O:'26.73',P:'28.26',Q:'17.90',R:'17.90',S:'19.37'}[design]);
      assert.equal(roomSize(room('court')).area.toFixed(2),design==='S'?'17.38':['J','M','O','Q','R','S'].includes(design)?'22.24':'13.50');
    }
    if(['P','Q','R','S'].includes(design)){
      const area=id=>roomSize(data.rooms.find(r=>r.id===id)).area.toFixed(2);
      assert.equal(area('landing'),design==='S'?'1.99':design==='P'?'5.39':'2.83');
      assert.equal(area('bed1'),design==='S'?'17.03':design==='R'?'13.72':'16.53');
      assert.equal(area('bed2'),design==='S'?'14.90':design==='P'?'15.89':design==='R'?'12.53':'13.04');
      for(const [id,wall] of [['O19','study-return'],['O20',design==='P'?'W29':'bed-return']]){
        const door=data.openings.find(o=>o.id===id);
        assert.deepEqual([door.wallId,door.width,door.swingDirection],[wall,.86,'start+']);
      }
      if(design!=='S'){
        const terrace=data.rooms.find(r=>r.id==='hall-terrace');
        assert.ok(terrace.outside && terrace.level==='upper');
        assert.equal(roomSize(terrace).area.toFixed(2),'4.80');
        const slider=data.openings.find(o=>o.id==='landing-light');
        assert.equal(slider.type,'sliding');
        assert.equal(slider.sillHeight,0);
        assert.deepEqual(areas(data).report,areas({...data,rooms:data.rooms.filter(r=>r!==terrace)}).report);
      }
    }
    if(design==='S'){
      for(const list of [items,contents]){
        assert.ok(!list.some(i=>i.roomId==='court' && i.builder==='sofa'));
        assert.ok(list.some(i=>i.id==='inner-court-coffee'));
      }
      const garden=data.openings.find(o=>o.id==='O01');
      assert.equal(garden.width.toFixed(2),'3.87');
      assert.ok(garden.foldAway && garden.backyard);
      assert.equal(data.rooms.find(r=>r.id==='kitchen').floorMaterial,'oak');
      const start=data.walls.find(w=>w.id===garden.wallId).start[1]+garden.offset;
      const sofa=items.find(i=>i.id==='living-sofa-2');
      const aisle=sofa.position[2]+sofa.dimensions[2]/2;
      assert.equal(garden.stackAt,'start');
      const count=Math.ceil(garden.width/.72);
      for(const seat of items.filter(i=>i.roomId==='deck')){
        const [,top,right,bottom]=footprint(seat,seat.position[0],seat.position[2]);
        assert.ok(right<=-garden.width/count || bottom<start-.02 || top>start+count*.046);
      }
      assert.ok(start+garden.width>=aisle+1.2);
      assert.ok(data.rooms.find(r=>r.id==='deck').vertices[2][1]>=start+garden.width);
      const kitchen=data.walls.find(w=>w.id==='W04');
      assert.ok(!data.openings.some(o=>o.wallId===kitchen.id));
      const run=items.find(i=>i.id==='window-cabinet-left');
      assert.ok(run.style.upper && kitchen.overhead.bottom<kitchen.height);
      assert.ok(!items.some(i=>i.id==='window-cabinet-right'));
      assert.equal(run.dimensions[0].toFixed(2),'3.62');
      assert.equal(items.find(i=>i.id==='kitchen-island-11').style.material,run.style.material);
      assert.equal(run.position[2],(kitchen.start[1]+kitchen.end[1])/2);
      assert.ok(!data.rooms.some(r=>r.id==='hall-terrace'));
      assert.ok(data.rooms.find(r=>r.id==='primary-terrace').outside);
      assert.equal(data.openings.find(o=>o.id==='guest-light').type,'sliding');
      assert.equal(Math.max(...data.meta.roofs.upper.map(p=>p[0])),21.82);
      assert.ok(data.rooms.find(r=>r.id==='living').openToAbove);
      const points=id=>data.rooms.find(r=>r.id===id).vertices;
      const side=data.walls.find(w=>w.id==='court-west'),glass=data.walls.find(w=>w.id==='ground-glass');
      const left=data.openings.find(o=>o.wallId===side.id),right=data.openings.find(o=>o.wallId===glass.id);
      assert.equal(side.start[0],glass.start[0]+right.trackStart);
      assert.ok(Math.abs(side.end[1]+left.trackEnd-glass.start[1])<1e-6);
      assert.ok(Math.abs(side.start[1]+left.offset+left.width-side.end[1])<1e-6);
      assert.equal(right.offset,0);
      assert.equal(left.height,right.height);
      const coral=points('bed1'),blue=points('bed2');
      assert.equal(coral[4][0]-coral[5][0],3.2);
      assert.equal(blue[1][0]-blue[0][0],4.25);
      assert.equal((blue[2][1]-blue[1][1]).toFixed(3),'3.569');
      assert.equal((blue[0][1]-.1-(data.meta.court[3]+.1)).toFixed(2),'1.20');
      assert.deepEqual(areas(data).report.slice(0,3).map(([,n])=>n.toFixed(2)),['248.28','142.11','106.17']);
      assert.equal(data.openings.find(o=>o.id==='linen-door').wallId,'shower-front');
      for(const variant of ['default','suite','mamad','suite-mamad']){
        const plan=load(variant,'structure');
        assert.ok(areas(plan).report[0][1]<250);
        const fixtures=load(variant,'furniture');
        const upper=plan.rooms.filter(r=>r.level==='upper');
        const beds=fixtures.filter(i=>i.builder==='bed'&&upper.some(r=>r.id===i.roomId));
        assert.deepEqual(beds.map(i=>i.roomId).sort(),['bed1','bed2','bed4','master']);
        assert.equal(roomSize(upper.find(r=>r.id==='bed4')).area.toFixed(2),'12.34');
        assert.ok(roomSize(upper.find(r=>r.id==='family-bath')).area>7);
        assert.deepEqual(fixtures.filter(i=>i.roomId==='family-bath').map(i=>i.builder).sort(),
          ['basin','cabinet','shower','toilet','washer']);
        const item=id=>fixtures.find(i=>i.id===id);
        assert.ok(item('family-washer').style.stackedDryer);
        assert.ok(item('linen-shelves').style.linen);
        assert.deepEqual(fixtures.filter(i=>upper.some(r=>r.id===i.roomId)&&i.builder==='shower').map(i=>i.roomId),['family-bath']);
        const edge=id=>{const i=item(id);return footprint(i,i.position[0],i.position[2])};
        for(const [bed,wardrobe] of [['master-bed-374','closet-return'],['bed4-bed','closet-rail']])
          assert.ok(edge(bed)[0]-edge(wardrobe)[2]>.70);
        assert.ok(!fixtures.some(i=>i.roomId==='laundry'&&['washer','dryer'].includes(i.builder)));
        const objects=new Map(fixtures.map(i=>[i.id,{position:{x:i.position[0],z:i.position[2]},rotation:{y:i.rotationY},userData:i}]));
        const model={furniture:{getObjectByName:id=>objects.get(id)},root:{name:'ground',getObjectByName:()=>({userData:{stackWidth:.276}})}};
        const measures=()=>detailSpans(plan,model,true).map(s=>(s.to-s.from).toFixed(2));
        assert.deepEqual(measures().slice(0,8),['1.16','1.45','1.28','1.60','3.87','3.59','2.42','0.81']);
        objects.get('kitchen-island-11').position.x+=.1;
        assert.equal(measures()[0],'1.26');
        assert.equal(plan.openings.find(o=>o.id==='ensuite-front-light').sillHeight,.9);
      }
    }
    if(design==='R'){
      const [above,ground,upper]=areas(data).report;
      assert.deepEqual([above,ground,upper].map(([,v])=>v.toFixed(2)),['223.93','130.53','93.40']);
      assert.equal(data.openings.find(o=>o.id==='shower-door').wallId,'bed-return');
    }
    const full=areas(data),small=areas(reduced);
    assert.deepEqual(full.comparison,small.comparison);
    for(const [result,index] of [[full,0],[small,2]]){
      assert.ok(Math.abs(result.report.at(-2)[1]-result.comparison[index][1])<1e-6);
      assert.ok(Math.abs(result.report.at(-1)[1]-result.comparison[index+1][1])<1e-6);
    }
    if(design==='I'||design==='H')assert.deepEqual(full.comparison.map(([,n])=>n.toFixed(2)),design==='I'?['171.22','410.45','27.24','266.47','143.98']:['172.17','422.12','25.53','275.48','146.64']);
    const above=d=>d.rooms.filter(r=>r.level!=='basement');
    assert.deepEqual(above(data),above(reduced));
  }
  if(['H','I','J','K','L','M','N','O','P','Q','R','S'].includes(design)){
    for(const level of data.meta.levels){
      const depths=planSpans(data,level).filter(s=>s.axis===1).map(s=>[s.from.toFixed(2),s.to.toFixed(2)].join('-'));
      if(data.meta.stairs.alongX){
        assert.ok(depths.includes('0.30-2.50'),depths.join(','));
        continue;
      }
      assert.ok(depths.includes(design!=='H'?'0.30-3.60':'4.80-8.20'));
      if(level==='ground'&&design==='S')assert.ok(depths.includes('5.49-9.70'));
      if(level==='ground'&&design!=='S')assert.ok(depths.includes('5.50-9.70')&&depths.includes(['K','L','P'].includes(design)?'3.40-5.20':'3.60-5.20'));
    }
    assert.deepEqual(setbacks(data).map(x=>x.actual.toFixed(2)),['5.59',design==='S'?'2.50':'3.20','15.68']);
    for(const r of data.rooms)for(const [x,z] of r.vertices){
      for(let i=0;i<lot.length;i++){
        const [a,b]=lot[i],[u,v]=lot[(i+1)%lot.length];
        assert.ok((u-a)*(z-b)-(v-b)*(x-a)>=-.0001,r.id);
      }
    }
    const {report,groups}=areas(data);
    if(design==='I'||design==='H')assert.deepEqual(report.slice(0,3).map(([,n])=>n.toFixed(2)),design==='I'?['239.23','132.21','107.02']:['249.95','139.29','110.66']);
    assert.equal(groups[1][1].reduce((n,[,v])=>n+v,0).toFixed(2),'51.60');
  }
  if(design==='G'){
    assert.ok(setbacks(data)[1].actual<3);
    const {report,groups}=areas(data);
    assert.equal(report[0][1].toFixed(2),"269.56");
    assert.equal(groups.find(([name])=>name.startsWith("Upper openings"))[1][1][1].toFixed(2),"7.56");
  }
  const valid=placement(data);
  const records=new Map(items.filter(i=>i.position[1]===0).map(i=>[i.id,{item:i}]));
  const moves=Array.from(records,([id,{item:{position:[x,,z]}}])=>({id,x,z}));
  const doc={format:'house-layout',version:1,design,moves};
  const parse=file=>readLayout(file,design,records,valid);
  assert.equal(parse(JSON.parse(JSON.stringify(doc))).size,records.size);
  assert.equal(parse({...doc,moves:[]}).size,0);
  const island={id:'kitchen-island-11',x:3.25,z:data.meta.stepped?5.17:6.9};
  assert.deepEqual(parse({...doc,moves:[island]}).get(island.id),[island.x,island.z]);
  assert.throws(()=>parse({...doc,design:design==='A'?'B':'A'}));
  assert.throws(()=>parse({...doc,version:2}));
  assert.throws(()=>parse({...doc,moves:[island,island]}));
  for(const bad of [{id:'unknown'},{x:NaN},{x:'3'},{z:100},{x:.15},{x:-9,z:5}]){
    assert.throws(()=>parse({...doc,moves:[{...island,...bad}]}));
  }
}

import {areas} from './src/ui/areas.js';
import {roomSize,wallSpans,planSpans,detailSpans} from './src/tools/dimensions.js';
const span=wallSpans([0,3].map(x=>({start:[x,0],end:[x,4],thickness:.2})));
assert.deepEqual(span,[{axis:0,from:.1,to:2.9,lo:0,hi:4}]);
