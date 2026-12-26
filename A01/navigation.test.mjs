// Optional standalone regression check. The web app has no Node dependency.
import assert from 'node:assert/strict';
import {route} from './src/controls/navigation.js';

const start={x:1,z:1}, end={x:4,z:1}, bounds=[0,0,5,5];
const wall=(x,z)=>x>2&&x<2.6;
const doorway=(x,z)=>wall(x,z)&&(z<2||z>2.5);
assert.deepEqual(route(start,end,()=>false,bounds),[end]);
assert.deepEqual(route(start,end,wall,bounds),[]);
assert.deepEqual(route(start,{x:2.2,z:1},doorway,bounds),[]);
const path=route(start,end,doorway,bounds);
assert.deepEqual(path.at(-1),end);
assert.ok(path.length>1);
let a=start;
for(const b of path){
  for(let i=0;i<=100;i++)assert.ok(!doorway(a.x+(b.x-a.x)*i/100,a.z+(b.z-a.z)*i/100));
  a=b;
}

import {stairHeight,stairLevel} from './src/controls/stairTravel.js';
const across={left:4.8,right:7.2,middle:6,start:9.55,turn:11.95,end:13.15,rise:1.5,count:8,alongX:true};
assert.equal(stairLevel(across,12.5,5.9,12.5,6.1),1);
assert.equal(stairLevel(across,12.5,6.1,12.5,5.9),-1);
assert.equal(stairLevel(across,11,5.9,11,6.1),0);
assert.equal(stairHeight(across,12.5,6.6),1.5);

const stair={left:6.84,right:9.43,middle:8.135,start:5.6,turn:8,end:9.14,rise:1.51,count:8};
for(const sign of [1,-1]){
  const from=stair.middle+sign*.64,to=stair.middle-sign*.64;
  assert.equal(stairHeight(stair,from,5.4),0);
  assert.equal(stairLevel(stair,to,8.55,from),sign);
  assert.equal(stairLevel(stair,to,4.3,from),0);
  for(const smooth of [false,true]){
    const h=stairHeight(stair,from,8.55,smooth);
    assert.equal(h,sign*stair.rise);
    assert.equal(h,2*h+stairHeight(stair,to,8.55,smooth));
  }
}

import {roomSize,outsideFaces} from './src/tools/dimensions.js';
const elbow=roomSize({vertices:[[0,0],[4,0],[4,1],[1,1],[1,3],[0,3]]});
assert.deepEqual([elbow.width,elbow.depth,elbow.area,elbow.irregular],[4,3,6,true]);
assert.ok(elbow.anchor[0]<1||elbow.anchor[1]<1);
assert.deepEqual(outsideFaces([{type:'exterior',start:[0,0],end:[4,0],thickness:.3}]),[0,-.15,4,.15]);

// C: turn east on the half-landing and descend along the rear wall.
const lower={...stair,wallReturn:{toe:10.535,rear:9.2}};
assert.equal(stairLevel(lower,8.1,8.6,8.2),1);
assert.equal(stairLevel(stair,8.2,8.6,8.1),-1);
for(const smooth of [false,true]){
  assert.equal(stairHeight(lower,8.135,8.6,smooth),stair.rise);
  assert.equal(stairHeight(lower,8.8,6.5,smooth),0);
  assert.equal(stairHeight(lower,10.535,8.6,smooth),0);
  let last=stair.rise;
  for(let i=1;i<=240;i++){
    const h=stairHeight(lower,8.135+i/100,8.6,smooth);
    assert.ok(h<=last&&h>=0);
    last=h;
  }
}

// The direct diagonal clips a corner between line-of-sight samples.
const corner=(x,z)=>x>2.01&&z<2.02;
const detour=route(start,{x:4,z:4},corner,bounds);
assert.ok(detour.length>1);
let prev=start;
for(const next of detour){
  for(let i=0;i<=1000;i++){
    assert.ok(!corner(prev.x+(next.x-prev.x)*i/1000,prev.z+(next.z-prev.z)*i/1000));
  }
  prev=next;
}

// Path searches and first-person movement must agree at cell edges,
// including after furniture toggles and changes to a door's collision box.
import {routeObstacles} from './src/controls/navigation.js';
const doorBlock=[1.1,2,1.2,3],chair={visible:true};
const snapshot=()=>routeObstacles(bounds,[doorBlock],[[2,1,3,2,chair]]);
const closed=snapshot();
assert.ok(closed(.99,2.5)&&closed(1.4,2.5)&&closed(2.5,1.2));
assert.ok(!closed(.8,2.5)&&!closed(3,1.5));
chair.visible=false;
doorBlock[3]=2.1;
assert.ok(!snapshot()(1.1,2.5)&&!snapshot()(2.5,1.2));
assert.ok(closed(1.1,2.5)&&closed(2.5,1.2));

// F approaches from +Z. Both floors must agree on height across the half landing.
const reversed={...stair,left:8.64,right:11.53,middle:10.085,start:.36,turn:2.76,end:3.9,reverse:true};
for(const sign of [-1,1]){
  const from=reversed.middle+sign*.65,to=reversed.middle-sign*.65;
  assert.equal(stairHeight(reversed,from,4),0);
  assert.ok(Math.abs(stairHeight(reversed,from,2.7,true)-sign*reversed.rise/2)<1e-8);
  assert.equal(stairLevel(reversed,to,3,from),0);
  assert.equal(stairLevel(reversed,to,.9,from),sign);
  assert.equal(stairHeight(reversed,from,.9),sign*reversed.rise);
  assert.equal(stairHeight(reversed,to,.9),-sign*reversed.rise);
}
