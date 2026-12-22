import * as T from 'three';
import {box,group,mesh} from './materials.js';

// A raised planter keeps the root zone above the basement slab.
export function olive(ground,M){
  const tree=group(ground.root,'olive');
  tree.position.set(13.23,0,1.47);
  ground.blocks.push([12.49,.76,13.97,2.18]);
  box(tree,M.stone,0,.19,0,1.48,.38,1.42);
  box(tree,M.walnut,0,.389,0,1.33,.02,1.28);
  const leaves=[0x50663b,0x728451,0x91a66a,0xa1b47c].map(color=>new T.MeshStandardMaterial({color,flatShading:true}));
  const crown=new T.IcosahedronGeometry(1,1);
  function branch(a,b,r,s){
    const delta=b.clone().sub(a);
    const mid=a.clone().lerp(b,.5);
    const stem=mesh(tree,new T.CylinderGeometry(s,r,delta.length(),9),M.walnut,...mid.toArray());
    stem.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
  }
  const base=new T.Vector3(0,.38,0),fork=new T.Vector3(-.12,1.36,.06);
  branch(base,fork,.18,.125);
  for(let i=0;i<8;i++){
    const a=i*2.4,x=Math.cos(a),z=Math.sin(a);
    const elbow=new T.Vector3(.42*x,1.73+i*.12,.39*z);
    const tip=new T.Vector3(.7*x,2.27+i*.245,.56*z);
    branch(fork,elbow,.081,.059);
    branch(elbow,tip,.065,.026);
    for(let j=0;j<6;j++){
      const t=j*2.4+i;
      const bunch=mesh(tree,crown,leaves[(i+j)%4],tip.x+.275*Math.cos(t),tip.y+j*.084,tip.z+.244*Math.sin(t));
      bunch.scale.set(.357,.28,.33);
      bunch.rotation.y=t;
    }
    mesh(tree,crown,leaves[i%4],.44*x,.46,.42*z).scale.set(.24,.15,.21);
  }
  return tree;
}
