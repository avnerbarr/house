import * as T from 'three';
import {mesh} from './materials.js';

export function grove(trees,M,config){
const mat=color=>new T.MeshStandardMaterial({color,roughness:.82});
let seed=37
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const foliage=new T.IcosahedronGeometry(1,1)
const leaves=[]
function leaf(x,y,d,w,h,l,color){
 const obj=new T.Object3D();obj.position.set(x,y,-d);obj.scale.set(w,h,l);obj.rotation.y=rand()*6;obj.updateMatrix()
 leaves.push([obj.matrix,color])
}
function tree(x,d,h,pine=false){
 const top=pine?h*.74:h*.55
 mesh(trees,new T.CylinderGeometry(.08,.19,top,9),M.walnut,x,top/2,-d)
 for(let i=0;i<41;i++){
 const t=i/41,a=i*2.4,r=pine?rand()*1.69:(1-t)*.32
 const w=pine?.72+rand()*.6:(.48+rand()*.26)*(1-t**3*.84)
 const cx=x+r*Math.cos(a),cy=pine?top+.89-r*.32+rand()*.6:h*(.2+.78*t),cd=d+r*Math.sin(a)
 const greens=[0x1b3928,0x415b2b,0x2d5032,0x53683c]
 leaf(cx,cy,cd,w,pine?.75:h*(.13-t*.073),w,greens[i%4])
 for(let j=0;j<10;j++){
  const angle=j*2.4,sz=.07+w*.14
  leaf(cx+w*Math.cos(angle),cy+rand()*.52-.26,cd+w*Math.sin(angle),sz,sz*(pine?1:2.1),sz,greens[j%4])
 }
 }
}
for(const spec of config.trees){
 seed=spec.seed;tree(spec.x,spec.d,spec.h,spec.pine);
}
seed=config.hedgesSeed;
for(let i=0;i<360;i++){
 const d=rand()*43-3,x=i%2?-.5-rand()*.79:-11.64+.064*d+rand()*.65
 if(x>-3&&d>=0&&d<19.6)continue
 leaf(x,.24,d,.41,.32+rand()*.54,.46,[0x658343,0x7c9456,0x486638][i%3])
 for(let k=0;k<6;k++)leaf(x+rand()*.7-.35,.6+rand()*.29,d+rand()*.56-.28,.071,.113,.071,[0xac84bc,0xe4b8ce,0xfff1cc][i%3])
}
const plants=new T.InstancedMesh(foliage,mat(0xffffff),leaves.length)
leaves.forEach(([matrix,color],i)=>{plants.setMatrixAt(i,matrix);plants.setColorAt(i,new T.Color(color))})
plants.castShadow=plants.receiveShadow=true;trees.add(plants)

}
