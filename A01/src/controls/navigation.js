// Match shoulder width while leaving clearance through standard doorways.
export const clearance=.28;

// Line of sight is tested at intervals shorter than the avatar's clearance.
function clear(a,b,blocked){
  // Leave a small margin around shortcuts so different walking speeds
  // cannot put a footstep on a corner between path samples.
  const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
  if(!length)return !blocked(a.x,a.z);
  const steps=Math.ceil(length/.04);
  const ox=.025*dz/length,oz=-.025*dx/length;
  for(let i=1;i<=steps;i++){
    const f=i/steps;
    const x=a.x+dx*f,z=a.z+dz*f;
    if(blocked(x,z)||blocked(x+ox,z+oz)||blocked(x-ox,z-oz))return false;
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

// Build a fresh metre grid for each path request. Doors can swing and
// furniture can be hidden between requests. Walking still checks live bounds.
export function routeObstacles(bounds,blocks,furniture){
  const [left,top,right,bottom]=bounds;
  const width=Math.floor(right-left)+1,height=Math.floor(bottom-top)+1;
  const cells=new Array(width*height);
  function add(a,b,c,d){
    const rect=[a,b,c,d];
    for(let z=Math.max(0,Math.floor(b-top));z<=Math.min(height-1,d-top);z++)
      for(let x=Math.max(0,Math.floor(a-left));x<=Math.min(width-1,c-left);x++)
        (cells[z*width+x]??=[]).push(rect);
  }
  for(const [a,b,c,d] of blocks)add(a-clearance,b-clearance,c+clearance,d+clearance);
  for(const [a,b,c,d,obj] of furniture)if(obj.visible)add(a,b,c,d);
  return (x,z)=>{
    if(x<left||x>right||z<top||z>bottom)return true;
    const cell=cells[Math.floor(z-top)*width+Math.floor(x-left)];
    if(cell)for(const r of cell)if(x>r[0]&&x<r[2]&&z>r[1]&&z<r[3])return true;
    return false;
  };
}
