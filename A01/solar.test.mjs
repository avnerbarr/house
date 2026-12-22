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
