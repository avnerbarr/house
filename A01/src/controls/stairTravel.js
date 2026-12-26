// Crossing the centre of a half landing changes the active collision map.
// Both halves have the same world height at that point.
export function stairLevel(s,x,z,previousX,previousZ){
  if(s.alongX)[x,z,previousX]=[z,x,previousZ];
  if(s.reverse)z=s.start+s.end-z;
  if(z<s.turn||z>s.end||x<s.left||x>s.right)return 0;
  return Number(previousX>=s.middle)-Number(x>=s.middle);
}

export function stairHeight(s,x,z,smooth=false){
  if(s.alongX)[x,z]=[z,x];
  if(s.reverse)z=s.start+s.end-z;
  if(s.wallReturn){
    const {toe,rear}=s.wallReturn;
    if(z<s.turn||z>rear||x<s.middle||x>=toe)return 0;
    const t=Math.min(1,(toe-x)/(toe-s.middle));
    return s.rise*(smooth?t:(Math.floor(t*s.count)+1)/(s.count+1));
  }
  if(x<s.left||x>s.right||z<=s.start||z>s.end)return 0;
  const t=Math.min(1,(z-s.start)/(s.turn-s.start));
  const fraction=smooth?t:(Math.floor(t*s.count)+1)/(s.count+1);
  return (x>=s.middle?1:-1)*fraction*s.rise;
}
