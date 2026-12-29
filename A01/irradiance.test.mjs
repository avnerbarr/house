import {execFileSync} from 'node:child_process';
import {strict as assert} from 'node:assert';
import atlas from '../assets/lighting/closed.json' with {type:'json'};

execFileSync(process.execPath,['render-tools/bake.mjs','--check'],{cwd:new URL('.',import.meta.url)});
execFileSync(process.execPath,['render-tools/bake.mjs','--check','--open'],{cwd:new URL('.',import.meta.url)});
const size=atlas.width*atlas.depth*9;
const pixels=Buffer.from(atlas.bytes,'base64');
assert.equal(pixels.length,size*12);
for(let floor=0;floor<3;floor++){
  const maps=atlas.hours.map((_,i)=>pixels.subarray((floor*4+i)*size,(floor*4+i+1)*size));
  assert.notDeepEqual(maps[0],maps[2]);
  assert.notDeepEqual(maps[1],maps[3]);
}
const indices=Buffer.from(atlas.indices,'base64');
const count=Buffer.from(atlas.probes,'base64').length/(atlas.size*atlas.size*2);
assert.equal(indices.length,atlas.width*atlas.depth*3);
assert.equal(Math.max(...indices),count);
assert(count>0&&count<=255);
