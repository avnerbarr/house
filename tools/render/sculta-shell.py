"""Generate the render shell from the same pure-data plan as the viewer."""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[2]
s=json.loads((root/'designs/olive-court-s/default/structure.json').read_text())
H=s['meta']['defaultCeilingHeight'];slab=s['meta']['slab'];lines=['units("m")']
def num(x):return f'{x:.8g}'
def poly(v):return '['+','.join(f'({num(x)},{num(-z)})' for x,z in v)+']'
for w in s['walls']:
 if w['level']=='basement':continue
 x,z=w['start'];a,b=w['end'];base=0 if w['level']=='ground' else H+slab
 vertical=x==a;length=abs(b-z) if vertical else abs(a-x);cx=(x+a)/2;cy=-(z+b)/2;t=w['thickness']
 name='wall_'+w['id'].replace('-','_')
 expr=f'{name} = box({num(t if vertical else length)},{num(length if vertical else t)},{num(H)},at=({num(cx)},{num(cy)},{num(base+H/2)}))'
 for o in s['openings']:
  if o['wallId']!=w['id']:continue
  u=o['offset']+o['width']/2
  ox=x if vertical else x+u;oy=-(z+u) if vertical else -z
  expr+=f' | cut(box({num(t+.04 if vertical else o["width"])},{num(o["width"] if vertical else t+.04)},{num(o["height"]+.001)},at=({num(ox)},{num(oy)},{num(base+o["sillHeight"]+o["height"]/2)})))'
 expr+=' | mat("lime_plaster",color=(0.88,0.865,0.82),roughness=0.78) | group("architecture/walls")'
 lines.append(expr)
for level,p in s['meta']['roofs'].items():
 base=H+(H+slab if level=='upper' else 0)
 holes=[];l,t,r,b=s['meta']['court'];holes.append([[l,t],[r,t],[r,b],[l,b]])
 if level=='ground':
  l,t,r,b=s['meta']['stairs']['opening'];holes.append([[l,t],[r,t],[r,b],[l,b]])
  (l,t),_,(r,b)=s['meta']['void'];holes.append([[l,t],[r,t],[r,b],[l,b]])
 else:
  for room in s['rooms']:
   if room.get('rooflight') and (room['level']=='upper' or room.get('openToAbove')):
    l,t,r,b=room['rooflight'];holes.append([[l,t],[r,t],[r,b],[l,b]])
 lines.append(f'roof_{level} = extrude2d({poly(p)},{num(base+.003)},{num(base+slab-.003)},holes=['+','.join(poly(h) for h in holes)+']) | mat("lime_plaster",color=(0.88,0.865,0.82),roughness=0.78) | group("architecture/slabs")')
 # Fit check also catches an accidental coordinate/level conversion.
 lines.append(f'assert size_z(roof_{level}) < {num(slab+.001)}')
(root/'renders/olive-court-s/house.sculta').write_text('\n'.join(lines)+'\n')
print('Sculta shell:',len(lines),'statements')
