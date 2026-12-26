// F uses E's upper suite, site access and fittings. Dimensions are inside the perimeter.
export function wideUnit(data,items){
  const find=list=>id=>list.find(o=>o.id===id);
  const room=find(data.rooms),wall=find(data.walls),opening=find(data.openings),item=find(items);
  function move(id,x,z,rotationY=item(id).rotationY){
    const i=item(id);
    i.position=[x,i.position[1],z];
    i.rotationY=rotationY;
    return i;
  }
  const pi=Math.PI;
  // Extend the ground floor 1.40 m towards the gate. Keep the upper floor in place.
  wall('W01').end[0]=25.84;
  const front=wall('W10');
  front.start[0]=front.end[0]=25.69;
  front.end[1]=6.8;
  Object.assign(wall('W09'),{start:[16.24,6.96],end:[25.84,6.96],thickness:.32});
  wall('W08').end[1]=6.8;
  const slab=data.meta.roofs.ground;
  slab[1][0]=slab[2][0]=25.84;
  const drive=room('drive').vertices;
  drive[0][0]=drive.at(-1)[0]=25.84;

  // Square off the stepped party wall, retaining a compact guest WC off the hall.
  wall('W17').end[0]=16.54;
  wall('wardrobe-end').start[0]=wall('wardrobe-end').end[0]=16.49;
  Object.assign(wall('W16'),{start:[16.39,2.24],end:[16.39,4.15],thickness:.3});
  const wc=room('guest-wc');
  wc.vertices[1][0]=wc.vertices[2][0]=16.44;
  wc.target=[15.73,.6];
  move('guest-vanity',15.32,.61).dimensions[0]=.66;
  move('guest-toilet',16.04,.66,0);

  // Four metre bedroom over a narrower en suite. The living room wraps the corner.
  Object.assign(wall('W19'),{start:[20.59,.3],end:[20.59,3.8]});
  Object.assign(wall('W20'),{start:[16.54,3.85],end:[20.64,3.85]});
  Object.assign(wall('unit-bath-return'),{start:[18.99,3.9],end:[18.99,6.8]});
  Object.assign(room('unit-bedroom'),{vertices:[[16.54,.3],[20.54,.3],[20.54,3.8],[16.54,3.8]],
    eye:[17.75,3.22],target:[18.99,.7]});
  Object.assign(room('unit-bath'),{vertices:[[16.54,3.9],[18.94,3.9],[18.94,6.8],[16.54,6.8]],
    eye:[18.28,4.89],target:[17.36,6.38]});
  Object.assign(room('unit-living'),{vertices:[[20.64,.3],[25.54,.3],[25.54,6.8],[19.04,6.8],[19.04,3.9],[20.64,3.9]],
    eye:[24.79,4.86],target:[22.86,1.42],lights:[[23,1.7],[21.74,5.37]]});
  opening('unit-bedroom-door').offset=2.42;
  Object.assign(opening('O13'),{offset:1.36,swingDirection:'end+'});
  data.openings.push({id:'unit-transom',type:'window',wallId:'W19',offset:.86,width:1.3,sillHeight:1.86,height:.66});
  Object.assign(opening('suite-window'),{offset:1.49,width:.92,height:.65,sillHeight:1.62});
  opening('closet-window').offset=5.94;
  opening('closet-light').offset=7.44;
  move('unit-bed',18.93,1.36,0);
  for(const side of [-1,1])move('unit-night-'+side,18.93+side*1.08,.57,0);
  move('unit-wardrobe',16.86,1.94).dimensions[0]=2.65;
  move('unit-vanity',16.84,4.39,pi/2);
  move('unit-toilet',16.91,5.21);
  move('unit-shower',17.21,6.27,0);
  for(const id of ['unit-washer','unit-dryer'])move(id,18.54,6.41,pi);

  move('unit-pantry',21.04,.62);
  move('unit-fridge',21.84,.68,0);
  move('unit-kitchen',23.96,.63);
  move('unit-hob',24.53,.63);
  move('unit-return',25.22,1.47);
  move('unit-island',22.97,2.65).dimensions[0]=2.1;
  for(const side of [-1,1])move('unit-stool-'+side,22.97+side*.46,3.33);
  move('unit-tv',19.29,5.35);
  move('unit-rug',21.09,5.35).dimensions[0]=3.16;
  move('unit-coffee',20.92,5.35);
  move('unit-sofa',22.45,5.35).dimensions[0]=2.3;

  const patio=room('unit-patio');
  for(const point of [...patio.vertices,patio.eye,patio.target])point[0]+=1.4;
  for(const i of items)if(i.roomId===patio.id)i.position[0]+=1.4;
  data.meta.cypresses.find(([x])=>x===29.23)[0]=29.67;
  for(const i of items)if(i.builder==='car')i.position[2]+=.17;
  data.meta.trees.find(([x])=>x===28.6)[0]=29.52;
}
