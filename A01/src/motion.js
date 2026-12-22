// Each control owns one reversible transition. Idle scenes render on demand.
const transitions=new Map();
export function animate(key,from,to,seconds,apply,shadows=true){
  transitions.delete(key);
  if(seconds<=0||from===to||matchMedia('(prefers-reduced-motion: reduce)').matches){
    apply(to);
    return;
  }
  const start=performance.now();
  transitions.set(key,{shadows,step(now){
    const t=Math.min(1,Math.max(0,(now-start)/(seconds*1000)));
    apply(from+(to-from)*t*t*(3-2*t));
    if(t===1)transitions.delete(key);
  }});
}
export function advance(now,renderer){
  if(!transitions.size)return false;
  for(const {step,shadows} of transitions.values()){
    step(now);
    if(shadows)renderer.shadowMap.needsUpdate=true;
  }
  return true;
}
