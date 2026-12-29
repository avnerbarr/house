import assert from 'node:assert/strict';
import {telAvivSun} from './src/solar.js';

// July in Tel Aviv, local summer time. Morning NE, transit south, sunset NW.
const dawn=telAvivSun(6),noon=telAvivSun(12+47/60),late=telAvivSun(19.5);
assert.ok(dawn.x>0&&dawn.z<0&&dawn.altitude>1&&dawn.altitude<4);
assert.ok(Math.abs(noon.azimuth-180)<1&&Math.abs(noon.altitude-79.6)<.5);
assert.ok(late.x<0&&late.z<0&&late.altitude>1&&late.altitude<4);
for(let hour=6;hour<=19.5;hour+=.25){
  const {x,y,z}=telAvivSun(hour);
  assert.ok(Math.abs(Math.hypot(x,y,z)-1)<1e-10&&y>0);
}

import {solarPosition} from './src/solar.js';
const winter=solarPosition('2026-12-21',12),summer=solarPosition('2026-06-21',13);
assert.equal(winter.offset,2);assert.equal(summer.offset,3);
assert.ok(winter.altitude>33&&winter.altitude<35.5);
assert.ok(summer.altitude>80&&summer.altitude<82);
assert.ok(solarPosition('2026-12-21',20).y<0);
const turned=solarPosition('2025-07-15',12+47/60,{utcOffset:3,northAngle:90});
assert.ok(turned.x<-.17&&Math.abs(turned.z)<.003,'A quarter-turn of plan north must rotate the noon sun toward -X');
const leap=solarPosition('2024-02-29',12);
assert.ok(Number.isFinite(leap.altitude)&&Math.abs(Math.hypot(leap.x,leap.y,leap.z)-1)<1e-10);
assert.throws(()=>solarPosition('invalid',12));
