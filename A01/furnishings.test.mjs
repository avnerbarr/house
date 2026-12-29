import assert from 'node:assert/strict';
import assets from '../assets/furnishings.json' with {type:'json'};
const {maps,models}=assets;

for(const parts of [models.dining,models.potted]){
  for(const [key,vertices,indices] of parts){
    assert.ok(maps[key].startsWith('data:image/webp;base64,'));
    const count=Buffer.from(vertices,'base64').length/16;
    const faces=Buffer.from(indices,'base64');
    assert.ok(Number.isInteger(count)&&count>0);
    assert.equal(faces.length%6,0);
    for(let i=0;i<faces.length;i+=2)assert.ok(faces.readUInt16LE(i)<count);
  }
}
