// Line of sight is tested at intervals shorter than the avatar's clearance.
function clear(a,b,blocked){
  const steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.045);
  for(let i=1;i<=steps;i++){
    const f=i/steps;
    if(blocked(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f))return false;
  }
  return true;
}

export function route(start,end,blocked,bounds){
  if(blocked(end.x,end.z))return [];
  if(clear(start,end,blocked))return [end];
  const [left,top,right,bottom]=bounds,step=.1;
  const width=Math.ceil((right-left)/step)+1,height=Math.ceil((bottom-top)/step)+1;
  const index=p=>Math.round((p.z-top)/step)*width+Math.round((p.x-left)/step);
  const point=i=>({x:left+i%width*step,z:top+Math.floor(i/width)*step});
  const queue=[index(start)],prev=new Int32Array(width*height).fill(-1);
  prev[queue[0]]=queue[0];
  for(let i=0;i<queue.length;i++){
    const current=queue[i],p=point(current);
    if(Math.hypot(p.x-end.x,p.z-end.z)<.16&&clear(p,end,blocked)){
      const path=[end];
      for(let n=current;n!==queue[0];n=prev[n])path.push(point(n));
      path.reverse();
      const smooth=[];
      let anchor=start;
      for(let j=1;j<path.length;j++){
        if(!clear(anchor,path[j],blocked)){
          anchor=path[j-1];
          smooth.push(anchor);
        }
      }
      return [...smooth,end];
    }
    for(const n of [current-1,current+1,current-width,current+width]){
      if(prev[n]!==-1)continue;
      const q=point(n);
      if(Math.abs(p.x-q.x)>.11||blocked(q.x,q.z))continue;
      prev[n]=current;
      queue.push(n);
    }
  }
  return [];
}
