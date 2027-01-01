"""Optional drawing checks. Run with python3 check.py from the project root."""
import json
import math
import sys
from itertools import combinations
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
catalog = json.loads((ROOT / 'designs/index.json').read_text())
requested = sys.argv[sys.argv.index('--design')+1] if '--design' in sys.argv else None
entry = next((d for d in catalog if d['id'] == requested or any(f in sys.argv for f in d['flags'])), None)
if requested and entry is None:
    raise ValueError('Unknown design: '+requested)
entry = entry or next(d for d in catalog if d['id'] == ('H' if '--suite' in sys.argv or '--mamad' in sys.argv else 'A'))
if requested:
    sys.argv += entry['flags']
base = ROOT / 'designs' / entry['directory']
config = json.loads((base / 'design.json').read_text())
variant = '-'.join(k for k,flag in [('suite','--suite'),('mamad','--mamad')] if flag in sys.argv) or 'default'
if variant not in config['variants']:
    raise ValueError('Unsupported variant: '+variant)
data = json.loads((base / variant / 'structure.json').read_text())
items = json.loads((base / variant / 'furniture.json').read_text())
if config['viewer'].get('engine') == 'walkthrough':
    groups = {g['id'] for g in data['groups']}
    assert len({p['id'] for p in data['parts']}) == len(data['parts'])
    assert all(p['group'] in groups for p in data['parts'])
    assert all(b['group'] in groups for b in items)
    assert next(g for g in data['groups'] if g['id'] == 'Upper')['position'][1] == data['meta']['H']
    for name,x,d,level,*_ in data['meta']['stops']:
        assert not any(x > a-.16 and x < c+.16 and d > b-.16 and d < e+.16 for a,b,c,e in data['meta']['obstacles'][level]), name
    print(f"Checked {len(data['parts'])} architectural parts and {len(data['meta']['stops'])} room viewpoints.")
    sys.exit(0)
suite='--suite' in sys.argv
small='--mamad' in sys.argv
rear='J' if '--large-court' in sys.argv else 'K' if '--large-living' in sys.argv else None
alternate=next((k for k in 'LMNOPQRS' if '--'+k in sys.argv),None)
rear=alternate or rear
long_wall=alternate in ('N','O')
patio=bool(rear) or '--patio' in sys.argv
stepped=patio or small or suite or '--stepped' in sys.argv
wide=stepped or '--wide' in sys.argv
gallery='--gallery' in sys.argv
wide_unit=wide or gallery
unit=wide_unit or '--unit' in sys.argv
open_decks=(unit and not gallery) or '--open' in sys.argv
compact=gallery or open_decks or '--compact' in sys.argv
rooms = {r['id']:r for r in data['rooms']}
walls = {w['id']:w for w in data['walls']}
records = data['rooms'] + data['walls'] + data['openings'] + items
assert len({r['id'] for r in records}) == len(records)

def rect(x, z, width, depth):
    return (x-width/2, z-depth/2, x+width/2, z+depth/2)

def overlaps(a, b):
    return all(min(a[i+2], b[i+2])-max(a[i], b[i]) > .0001 for i in (0,1))

def footprint(w):
    x,z = w['start']
    u,v = w['end']
    assert (x == u) != (v == z)
    return rect((x+u)/2, (z+v)/2, (u-x) or w['thickness'], (v-z) or w['thickness'])

for a,b in combinations(walls.values(),2):
    if a['level'] == b['level']:
        assert not overlaps(footprint(a),footprint(b)), (a['id'],b['id'])

clearance = []
ends = {}
for o in sorted(data['openings'], key=lambda o:o['offset']):
    w = walls[o['wallId']]
    start = o['offset']
    end = start+o['width']
    assert ends.get(w['id'],0) <= start and end <= math.dist(w['start'],w['end'])+.0001, o
    ends[w['id']] = end
    assert 0 <= o['sillHeight'] < o['sillHeight']+o['height'] <= w['height']
    if o['type'] != 'door':
        continue
    x,z = w['start']
    vertical = x == w['end'][0]
    direction = o['swingDirection']
    sign = 1 if direction.endswith('+') else -1
    # Sample the open leaf and its entire swept area on a 1 cm grid.
    for i in range(0, int(o['width']*100)-5):
        reach = math.sqrt((o['width']-.05)**2 - (i/100)**2)
        u = start+.024+i/100 if direction.startswith('start') else end-.024-i/100
        v = sign*(w['thickness']+reach)/2
        area = rect(x-v,z+u,reach,.04) if vertical else rect(x+u,z+v,.04,reach)
        clearance.append((w['level'],o['id'],area))

def bounds(item):
    x,_,z = item['position']
    w,_,d = item['dimensions']
    a = item['rotationY']
    c,s = abs(math.cos(a)), abs(math.sin(a))
    return rect(x,z,w*c+d*s,w*s+d*c)

for item in items:
    level = rooms[item['roomId']]['level']
    area = bounds(item)
    assert min(item['dimensions']) > 0
    if item['builder'] == 'art':
        x,y,z = item['position']
        assert any(w['level']==level and y+item['dimensions'][1]<=w['height'] and
                   overlaps((area[0]-.002,area[1]-.002,area[2]+.002,area[3]+.002),footprint(w))
                   for w in walls.values()), item['id']
        continue
    assert item['position'][1] == 0 or any(
        base['roomId']==item['roomId'] and overlaps(area,bounds(base))
        and math.isclose(base['position'][1]+base['dimensions'][1],item['position'][1])
        for base in items), item['id']
    for w in walls.values():
        if w['level'] == level:
            assert not overlaps(area,footprint(w)), (item['id'],w['id'])
    for floor,opening,zone in clearance:
        if floor == level:
            assert not overlaps(area,zone), (item['id'],opening)

for r in rooms.values():
    assert r['floorMaterial'] in data['materials']
    assert len(r['vertices']) >= 3
print(f"Checked {len(rooms)} spaces, {len(walls)} walls, {len(data['openings'])} openings and {len(items)} items.")

height = data['meta']['defaultCeilingHeight']
assert all(w['height'] == height for w in walls.values())
assert set(data['meta']['roofs']) == {'ground','upper'}
for item in items:
    if item['style'].get('wardrobe'):
        assert item['dimensions'][1] <= height, item['id']

# Keep the upstairs opening over the seating area and clear of the landing.
assert rooms['living']['openToAbove']
(x,z),corner,(a,b) = data['meta']['void']
assert corner == [x,b] and x < a and z < b
landing_start = walls['terrace-front']['end'][0] if rear else x
assert [a,b] in rooms['landing']['vertices'] and [landing_start,b] in rooms['landing']['vertices']
if rear in ('P','Q','R','S'):
    assert math.isclose(landing_start,data['meta']['atriumRail'][0][0])
    assert a-landing_start >= 1.2-1e-6
table = next(i for i in items if i['roomId']=='living' and i['builder']=='round')
tx,_,tz = table['position']
assert x < tx < a and z < tz < b

# The upper slab covers both ground-floor wings and the recessed entrance.
def inside(poly,x,z):
    return sum((b>z)!=(d>z) and x<a+(c-a)*(z-b)/(d-b)
               for (a,b),(c,d) in zip(poly,poly[1:]+poly[:1]))%2

slab=data['meta']['roofs']['ground']
for room in rooms.values():
    if room['level']=='ground' and (not room['outside'] or (not open_decks and room['id']=='porch')):
        for x,z in room['vertices']:
            for dx,dz in [(.005,.005),(-.005,.005),(.005,-.005),(-.005,-.005)]:
                if inside(room['vertices'],x+dx,z+dz):
                    assert inside(slab,x+dx,z+dz),room['id']
if open_decks:
    assert not {'loggia','loft'}.intersection(rooms)
    assert all(o['type']=='window' and o['sillHeight']>=.9 for o in data['openings'] if o['id'] in ('O32','terrace-slider'))
    for point in [(2,-1 if rear else 2),(12.5,8.5)]+([] if rear=='S' else [(12.5 if stepped else 14,7.75 if long_wall else 7)]):
        assert not inside(slab,*point)
    for point in [(2,4.2 if stepped else 4),(13,5),(-1,7)]:
        assert inside(slab,*point)
else:
    assert inside(rooms['loggia']['vertices'],12.4,8)
if 'court' in data['meta']:
    assert inside(rooms['lounge']['vertices'],16 if rear in ('R','S') else 18,4)
    assert inside(rooms['master' if unit else 'guest']['vertices'],20 if rear in ('R','S') else 22,4)
    assert sum(i['roomId']=='dining' and i['builder']=='chair' for i in items)==(6 if stepped else 8)
    for room in rooms.values():
        if room['level']=='upper':
            cx,cz,cu,cv=data['meta']['court']
            assert not inside(room['vertices'],(cx+cu)/2,(cz+cv)/2),room['id']
else:
    assert inside(rooms['lounge']['vertices'],22,4)

def area(room_id):
    p = rooms[room_id]['vertices']
    return abs(sum(x*b-z*a for (x,z),(a,b) in zip(p,p[1:]+p[:1])))/2

if patio:
    opening=data['meta']['stairs']['opening']
    assert data['meta']['stairs']['reverse']!=long_wall
    if alternate:
        for r in rooms.values():
            if r['outside']: continue
            v=r['vertices']
            assert all(math.isclose(x,u) or math.isclose(z,w) for (x,z),(u,w) in zip(v,v[1:]+v[:1])),r['id']
        # Sample every distinct rectangular cell, including narrow landing returns.
        for level in data['meta']['levels']:
            spaces=[r for r in rooms.values() if r['level']==level and (not r['outside'] or r['id']=='court')]
            xs,zs=map(lambda a:sorted(set(a)),zip(*(p for r in spaces for p in r['vertices'])))
            for x,u in zip(xs,xs[1:]):
                for z,v in zip(zs,zs[1:]):
                    if u-x<.001 or v-z<.001: continue
                    cover=[r['id'] for r in spaces if inside(r['vertices'],(x+u)/2,(z+v)/2)]
                    assert len(cover)<=1,(level,x,z,cover)
        for level in ('ground','upper'):
            assert any(o['id']==level+'-stair-light' for o in data['openings'])
    if rear in ('R','S'):
        upper=data['meta']['roofs']['upper']
        assert math.isclose(max(x for x,z in slab)-max(x for x,z in upper),2.62)
        for r in rooms.values():
            if r['level']!='upper': continue
            for x,z in r['vertices']:
                for dx,dz in [(.005,.005),(-.005,.005),(.005,-.005),(-.005,-.005)]:
                    if inside(r['vertices'],x+dx,z+dz):
                        assert inside(slab,x+dx,z+dz),r['id']
                        assert (inside(upper,x+dx,z+dz) or r['outside']) if rear=='S' else inside(upper,x+dx,z+dz)!=r['outside'],r['id']
        for x,z,n in data['meta']['solarRows']:
            for i in range(n):
                for dx,dz in [(-.58,-.91),(.58,-.91),(-.58,.91),(.58,.91)]:
                    assert inside(upper,x+1.24*i+dx,z+dz)
    if rear:
        assert math.isclose(area('court'),6.95*2.5 if rear=='S' else 6.95*3.2 if rear in ('J','M','O','Q','R','S') else 4.5*3)
        assert all(inside(p,2,2) for p in data['meta']['roofs'].values())
        assert inside(rooms['living']['vertices'],2,2)
        if long_wall:
            assert math.isclose(opening[3]+.1,data['meta']['court'][1])
        elif alternate:
            assert math.isclose(opening[0]-.1,data['meta']['court'][2])
        else:
            assert math.isclose(opening[2]+.3,data['meta']['court'][0])
    else:
        assert opening==[9.33,.3,11.53,3.6]
    for level in data['meta']['levels']:
        assert math.isclose(area(level+'-stairs'),7.26)
        assert any(r['level']==level and inside(r['vertices'],*( (10.86,1.4) if long_wall else (opening[0]+1.1,4.2))) for r in rooms.values())
        for i in items:
            if rooms[i['roomId']]['level']==level:
                assert not overlaps(bounds(i),opening),i['id']
    assert math.isclose(area('mamad'),12.06)
    if rear=='S':
        awnings = {a['id']:a for a in data['meta']['awnings']}
        for awning in awnings.values():
            assert awning['projection']>0 and awning['width']>0 and awning['drop']>0
            assert awning['mount'][1]-awning['drop']-.145 >= 2.1
            assert abs(awning['outlet'])+.038 < awning['width']/2
        services = data['meta']['services']
        assert set(data['meta']['fittings']) == set(data['meta']['levels'])
        x,z = services['heatPump']
        plant = rect(x,z,2.65,1.15)
        assert not any(overlaps(plant,r['rooflight']) for r in rooms.values() if 'rooflight' in r)
        for u,v,n in data['meta']['solarRows']:
            assert all(not overlaps(plant,rect(u+1.24*i,v,1.16,1.82)) for i in range(n))
        for name,w,d in [('shed',2.2,1.8),('poolStation',1,2.16)]:
            x,z = services[name]
            for a in [x-w/2,x+w/2]:
                for b in [z-d/2,z+d/2]:
                    assert inside(data['meta']['lot'],a,b) and not inside(rooms['pool']['vertices'],a,b)
            assert not overlaps(rect(x,z,w,d),rect(*rooms['sun']['eye'],.56,.56))
        # Screen the shed on the pool side without enclosing the access path.
        x,z = services['shed']
        pool_edge = min(u for u,v in rooms['pool']['vertices'])
        assert any(x+1 < u < pool_edge and v <= z-.75 and v+.67*(n-1) >= z+.75 and h >= 2.4
                   for u,v,n,h in (row for row in services['hedges'] if len(row)==4))
        entry = awnings['entrance']
        door = next(o for o in data['openings'] if o['id']=='O04')
        assert entry['mount'][1]-entry['drop']*door['width']/entry['projection']-.02>door['height']
        path = rooms['drive']['path']
        gate,width = data['meta']['boundary']['pedestrian']
        assert inside(path['vertices'],29.9,gate+width/2)
        assert inside(rooms['porch']['vertices'],17.33,9.36)
        cars = [bounds(i) for i in items if i['builder']=='car']
        assert all(car[1]>max(z for x,z in path['vertices']) for car in cars)
        for x,z in path['lights']:
            assert not inside(path['vertices'],x,z)
            assert not any(overlaps(rect(x,z,.2,.2),car) for car in cars)
        if suite:
            grid = rooms['unit-bedroom']['coffers']
            l,t,r,b = grid['bounds']
            assert .073<grid['drop']<height and min(grid['rows'],grid['columns'])>0
            assert all(inside(rooms['unit-bedroom']['vertices'],x,z)
                       for x in (l+.01,r-.01) for z in (t+.01,b-.01))
            # Exterior trim is visible in walkthroughs but absent from the collision map.
            for key,axis,along in [('W10','street',1),('W09','side',0)]:
                wall = walls[key]
                face = next(f for f in data['meta']['exteriorFaces'] if f['level']=='ground'
                            and f['axis']==axis and math.isclose(f['plane'],wall['start'][1-along]+wall['thickness']/2))
                trim = face.get('battens',[]) + [(c-w/2,c+w/2) for c,w in face.get('piers',[])]
                for o in data['openings']:
                    if o['wallId']!=key: continue
                    start = wall['start'][along]+o['offset']
                    for left,right in trim:
                        assert right<=start or left>=start+o['width'], (o['id'],left,right)
        kitchen = {i['id']: i for i in items if i['roomId']=='kitchen'}
        island, side, back, fridge, pantry, hob = [kitchen[data['meta']['planDetails'][key]]
            for key in ('island','side','back','fridge','pantry','hob')]
        assert island['style']['sink'] is False and .25 <= island['style']['kneeSpace'] <= .30
        assert island['dimensions'][::2] == [2.42,.95]
        l,_,_,b = bounds(island)
        gaps = [l-bounds(side)[2],bounds(back)[1]-b,bounds(fridge)[1]-b]
        assert all(abs(g-target)<=.005001 for g,target in zip(gaps,[1.16,1.38,1.21]))
        for run in (side,back):
            assert math.isclose(sum(run['style']['lowerUnits']),run['dimensions'][0])
        bays = side['style']['lowerUnits']
        dw = side['style']['dishwasherBay']
        assert bays[dw]==.60 and bays[dw-1]>side['style']['sink'][0]
        assert math.isclose(sum(bays[:dw])-bays[dw-1]/2,side['dimensions'][0]/2)
        assert back['style']['oven']==0 and hob['position'][0]==back['position'][0]
        assert 'dishwasher' not in back['style']
        assert .05 <= pantry['style']['filler'] <= .08
        assert abs(bounds(pantry)[0]-bounds(fridge)[2]-pantry['style']['filler'])<.001
        window = next(o for o in data['openings'] if o['id']=='O03')
        wall = next(w for w in data['walls'] if w['id']==window['wallId'])
        assert math.isclose(wall['start'][0]+window['offset']+window['width']/2,
                            next(i for i in items if i['id']=='kitchen-table-187')['position'][0])
        assert 'hall-terrace' not in rooms and rooms['primary-terrace']['outside']
        assert inside(upper,13,5) and not inside(upper,13,6)
        assert inside(rooms['hall']['vertices'],13,5)
    elif rear in ('P','Q','R'):
        tx=13 if rear in ('R','S') else 16
        assert inside(slab,tx,6) and not inside(slab,tx,6.71)
        assert inside(rooms['hall-terrace']['vertices'],tx,6)
        assert not inside(data['meta']['roofs']['upper'],tx,6)
        assert not inside(slab,11 if rear in ('R','S') else 13,6)
    else:
        assert all(not inside(p,16,8 if long_wall else 6) for p in data['meta']['roofs'].values())
    assert inside(rooms['porch']['vertices'],16,9 if rear=='S' else 8 if long_wall else 6)
    sys.exit(0)
if stepped:
    assert 'entryVoid' not in data['meta'] and 'entry' not in rooms
    stairs=data['meta']['stairs']
    left,start,right,end=stairs['opening']
    assert [left,start,right,end]==[14.94,4.8,17.34,8.2]
    assert math.isclose(end-start-stairs['run'],1.2)
    assert math.isclose((right-left)/2,1.2)
    assert 'reading' not in rooms and math.isclose(area('bed2'),5.68*3.26)
    assert math.isclose(right,footprint(walls['W08'])[0])
    assert not any(o['wallId']=='W08' for o in data['openings'])
    for roof in data['meta']['roofs'].values():
        assert not any(inside(roof,x,z) for x in [9.56,10.5,11.82,14.63] for z in [5.51,6,7.49,8.1])
    for level in ('ground','upper'):
        assert level+'-gallery' not in rooms
        for side in ('court','view'):
            assert any(o['id']==level+'-stair-'+side and o['type']=='window' for o in data['openings'])
    assert math.isclose(area('porch'),5.09*4.20)
    assert math.isclose(area('dining'),3.25*2.76)
    assert math.isclose(rooms['porch']['vertices'][2][1]-footprint(walls['stair-end'])[3],1.2)
    for level in data['meta']['levels']:
        assert inside(rooms[level+'-stairs']['vertices'],15.54,6)
        assert not any(inside(r['vertices'],15.54,6) for r in rooms.values() if r['level']==level and not r['id'].endswith('-stairs'))
        for i in items:
            if rooms[i['roomId']]['level']==level:
                assert not overlaps(bounds(i),(left,start-1.2,right,end)),i['id']
    assert math.isclose(footprint(walls['W29'])[1]-footprint(walls['terrace-front'])[3],1.2)
    assert all(rooms[k]['level']=='ground' for k in ('unit-bedroom','unit-living','unit-bath'))
    doors={o['id']:o for o in data['openings']}
    assert doors['O01']['type']=='sliding' and doors['O01']['sillHeight']==0
    assert all(doors[k]['french'] and doors[k]['type']=='door' for k in ('O02','kitchen-french-right'))
    assert doors['O04']['offset']+doors['O04']['width']<doors['O06']['offset']
    assert rooms['porch']['vertices'][2][1]-data['meta']['entryBedZ']-.6>=1.2
    assert math.isclose(footprint(walls['entry-side'])[2],left)
    assert doors['O04']['wallId']=='W07'
    entry_x=walls['W07']['start'][0]+doors['O04']['offset']+doors['O04']['width']/2
    for name,z in [('porch',6),('hall',4)]:
        assert inside(rooms[name]['vertices'],entry_x,z)
    assert doors['unit-link']['wallId']=='W16' and doors['unit-link']['type']=='door'
    if suite:
        assert 'unit-entry' not in doors and 'unit-bedroom-door' not in doors
        assert doors['suite-light']['type']=='window' and doors['unit-slider']['type']=='sliding'
        assert not any(i['builder'] in ('hob','fridge','washer') for i in items if i['roomId'].startswith('unit-'))
        assert math.isclose(area('unit-dressing'),3.35*3.6)
    else:
        assert doors['unit-entry']['wallId']=='W10'
    assert math.isclose(footprint(walls['W07'])[1]-footprint(walls['ground-glass'])[3],1.6)
    rack=bounds(next(i for i in items if i['id']=='entry-coats'))
    assert rack[2]<entry_x-doors['O04']['width']/2 and rack[3]<footprint(walls['W07'])[1]
    assert inside(rooms['hall']['vertices'],entry_x,5.19)
    for name,x,z in [('kitchen',2,3.55),('living',6,1.4),('dining',7.16,6),
                     ('hall',17,4),('unit-foyer' if suite else 'unit-living',18,4),('guest-wc',16,2.95)]:
        assert inside(rooms[name]['vertices'],x,z) and inside(slab,x,z)
        assert not any(inside(r['vertices'],x,z) for r in rooms.values() if r['level']=='ground' and r['id']!=name)
    # The basement extends beneath the deck and both courts, not beyond their outer edges.
    footprint_h=[(0,0),(24.44,0),(24.44,8.7),(17.34,8.7),(17.34,8.5),(14.64,8.5),(14.64,7.5),(0,7.5)]
    assert math.isclose(area('open-basement'),6.75 if small else 147.464)
    assert math.isclose(area('basement-stairs'),6.72) and math.isclose(area('mamad'),12.06)
    toe=stairs['wallReturn']['toe']
    assert math.isclose(toe-(left+right)/2,stairs['run'])
    assert math.isclose(footprint(walls['mamad-entry'])[0]-toe,1.95)
    assert math.isclose(walls['mamad-entry']['start'][1]+doors['mamad-door']['offset']+.5,7.6)
    assert inside(rooms['basement-stairs']['vertices'],18,7.6)
    assert inside(rooms['open-basement']['vertices'],19,7.6)
    assert ('limit-landing' in walls)==small and ('laundry' in rooms)!=small
    if small: assert all(rooms[i['roomId']]['level']!='basement' for i in items)
    assert not {'rear-return','court-left','court-right','court-link','W56','passage','porch-return'}.intersection(walls)
    panels=data['meta'].get('daylightPanels',{})
    assert set(panels)==(set() if small else {'deck','court','porch'})
    for name,(l,t,r,b) in panels.items():
        for x in (l,r):
            for z in (t,b):
                assert inside(rooms[name]['vertices'],x,z) and inside(rooms['open-basement']['vertices'],x,z)
                for roof in data['meta']['roofs'].values():
                    assert not inside(roof,x,z) or inside(rooms['court']['vertices'],x,z)
    for i in items:
        if rooms[i['roomId']]['level']=='ground':
            assert not any(overlaps(bounds(i),panel) for panel in panels.values()),i['id']
    for r in rooms.values():
        if r['level']!='basement': continue
        xs,zs=map(sorted,zip(*r['vertices'],*footprint_h))
        for x,u in zip(xs,xs[1:]):
            for z,v in zip(zs,zs[1:]):
                point=((x+u)/2,(z+v)/2)
                if u>x and v>z and inside(r['vertices'],*point): assert inside(footprint_h,*point),r['id']
    for i in items:
        if rooms[i['roomId']]['level']=='upper':
            assert not overlaps(bounds(i),(2.45,2.64,9.35,3.84)),i['id']
        if rooms[i['roomId']]['level']=='basement':
            assert not overlaps(bounds(i),(9.43,3.6,17.64,4.8)),i['id']
    sys.exit(0)

# Sliding gate pockets and two separate clear approaches.
boundary=data['meta']['boundary']
car,width=boundary['vehicle']
walk,pw=boundary['pedestrian']
assert walk>pw and car-width/4-.03>walk+pw
drive=rooms['drive']['vertices']
for z in (walk,walk+pw,car,car+width):
    assert inside(drive,max(x for x,z in drive)-.02,z)
assert not any(o['wallId'] in boundary['sharedWall'] for o in data['openings'])
basement_rooms={'open-basement','basement-stairs'}
interior_walls=set()
if compact:
    basement_rooms.update(['mamad','laundry'])
    interior_walls={'mamad-south','mamad-entry','laundry-entry','laundry-back'}
assert {w['id'] for w in walls.values() if w['level']=='basement' and w['type']!='exterior'}==interior_walls
assert {r['id'] for r in rooms.values() if r['level']=='basement'}==basement_rooms
if 'court' in data['meta']:
    assert any(i['roomId']=='open-basement' and i['builder']=='piano' for i in items)
else:
    assert not any(rooms[i['roomId']]['level']=='basement' for i in items)
for x,z in [(5,1),(23,6),(12,9),(2,9)]:
    assert inside(rooms['open-basement']['vertices'],x,z)

# Suite, open entry and garden light well
assert 'mother' not in rooms and 'W15' not in walls
front_room=rooms['unit-bedroom' if unit else 'master']
if wide_unit: assert inside(front_room['vertices'],22,2) and inside(rooms['unit-living']['vertices'],22,7)
else: assert inside(front_room['vertices'],18,4) and inside(front_room['vertices'],20,4)
if not open_decks: assert inside(rooms['loft']['vertices'],2,1.8) and rooms['loft']['outside']
left,top,right,bottom=rooms['open-basement']['rooflight']
for x in (left,right):
    for z in (top,bottom):
        assert inside(rooms['open-basement']['vertices'],x,z) and not inside(slab,x,z)
assert {i['builder'] for i in items} >= {'workstation','piano','bookcase','lamp'}

assert rooms['guest-wc']['level']=='ground'
assert {i['builder'] for i in items if i['roomId']=='guest-wc'} >= {'toilet','basin'}
assert inside(rooms['guest-wc']['vertices'],*rooms['guest-wc']['eye'])
assert not inside(rooms['hall']['vertices'],*rooms['guest-wc']['eye'])

if compact:
    # Each panel footprint must sit on the upper roof clear of all openings.
    roof=data['meta']['roofs']['upper']
    holes=[r['rooflight'] for r in rooms.values() if (r['level']=='upper' or r.get('openToAbove')) and 'rooflight' in r]
    holes.append(data['meta']['court'])
    panels=[]
    for x,z,n in data['meta']['solarRows']:
        for i in range(n):
            box=rect(x+i*1.24,z,1.16,1.82)
            assert all(inside(roof,u,v) for u in box[::2] for v in box[1::2])
            assert not any(overlaps(box,h) for h in holes+panels)
            panels.append(box)
    assert len(panels)==26
    for x,z,h in data['meta']['cypresses']:
        assert h>6 and not inside(data['meta']['roofs']['ground'],x,z)
        for name in ('pool','drive','bbq','sun','porch'):
            assert not inside(rooms[name]['vertices'],x,z)
    assert not any(i['roomId']=='entry' and i['builder']=='cabinet' for i in items)
    assert walls['well-0']['level']=='basement'
    assert 'mainbath' not in rooms and rooms['entry']['openToAbove']
    assert not {'W34','W35'} & walls.keys()
    assert all(i['roomId'] in rooms for i in items)
    assert {i['builder'] for i in items if i['roomId']=='shower'} >= {'shower','toilet','basin'}
    left,top,right,rear = data['meta']['entryVoid']
    if wide:
        stair=data['meta']['stairs']
        assert stair['reverse'] and stair['opening']==[8.64,.36,11.53,3.9]
        assert stair['opening'][3]<top and stair['opening'][0]>data['meta']['void'][2][0]
        for level in data['meta']['levels']:
            r=rooms[level+'-stairs']
            assert r['vertices']==[[8.64,.3],[11.53,.3],[11.53,3.9],[8.64,3.9]]
            for i in items:
                if rooms[i['roomId']]['level']==level:
                    assert not overlaps(bounds(i),tuple(stair['opening'])),i['id']
    else:
        assert left == data['meta']['stairs']['opening'][2] and rear == data['meta']['stairs']['opening'][3]
    assert [left,top] in rooms['landing']['vertices']
    assert not any(inside(r['vertices'],(left+right)/2,(top+rear)/2)
                   for r in rooms.values() if r['level']=='upper')
    slider = footprint(walls['W07'])
    glass = footprint(walls['ground-glass'])
    if wide:
        assert math.isclose(slider[1]-stair['opening'][3],rooms['hall']['clearWidth'])
        assert math.isclose(rooms['hall']['clearWidth'],1.3)
        assert math.isclose(area('hall'),14.2636) and math.isclose(area('porch'),19.2316)
        entry_door=next(o for o in data['openings'] if o['id']=='O04')
        assert entry_door['wallId']=='W06' and entry_door['swingDirection']=='end+'
        near=walls['W06']['start'][1]+entry_door['offset']
        far=near+entry_door['width']
        assert near>=slider[3] and far<4.72+data['meta']['entryBenchShift']
        assert inside(rooms['porch']['vertices'],12.6,(near+far)/2)
        assert inside(rooms['entry']['vertices'],10.75,(near+far)/2)
        assert inside(rooms['hall']['vertices'],12.5,4.55)
    else:
        assert math.isclose(slider[1]-glass[3], rooms['hall']['clearWidth'])
        assert math.isclose(rooms['hall']['clearWidth'],1.25)
        assert math.isclose(area('hall')+area('porch'),26.045086 if gallery else 21.007086)
    assert math.isclose(area('court'),7.5)
    assert math.isclose(data['meta']['entryBedZ']-.6-slider[3],1.23)
    assert math.isclose(area('kitchen'),20.0475 if gallery else 25.6635)
    assert math.isclose(area('kitchen')+area('living'),54.004625 if wide else 51.971625)
    assert math.isclose(area('dining'),9.684 if wide else 13.002)
    assert bool(inside(rooms['living']['vertices'],5.9,7.7))==gallery
    assert bool(inside(rooms['kitchen']['vertices'],5.9,7.7))!=gallery
    fittings = {i['id']:i for i in items}
    desk,chair = fittings['master-workstation'],fittings['master-chair']
    assert desk['roomId']==chair['roomId']=='master' and desk['builder']=='workstation'
    if unit: assert bounds(chair)[3] < bounds(desk)[1]
    else: assert bounds(desk)[3] < bounds(chair)[1] and bounds(chair)[3] < 2.24
    assert {k for k,r in rooms.items() if r['floorMaterial']=='marble'}=={'guest-wc','unit-bath' if unit else 'bath','guest-bath','shower'}
    assert not {'reading-window','reading-library','reading-light','reading-rug'}.intersection(fittings)
    island = fittings['kitchen-island-11']
    if gallery:
        assert not {'window-drawers','prep-station','tall-pantry'} & fittings.keys()
        assert all(bounds(i)[2]<=5.18 for i in items if i['roomId']=='kitchen')
    else:
        assert fittings['window-drawers']['dimensions'][1] < next(o['sillHeight'] for o in data['openings'] if o['id']=='O03')
        drawers=fittings['window-drawers']
        assert bounds(drawers)[2]-drawers['style']['blind'] < bounds(fittings['prep-station'])[0]-.04
        for key in ('prep-station','tall-pantry'):
            assert bounds(fittings[key])[0]-bounds(island)[2] > 1.7
            assert not fittings[key]['style']['wardrobe']
    assert island['dimensions'][0] == 2.42
    assert bounds(island)[0]-bounds(fittings['kitchen-cabinet-8'])[2] > 1
    assert bounds(fittings['kitchen-cabinet-10'])[1]-bounds(island)[3] > 1.15
    assert math.isclose(area('mamad'),12.06)
    assert inside(rooms['mamad']['vertices'],1,1)
    assert not inside(rooms['open-basement']['vertices'],1,1)
    assert math.isclose(area('open-basement')+area('basement-stairs')+area('mamad')+area('laundry'),193.923)
    if not gallery: office = rooms['bed3']['vertices']
    assert math.isclose(data['meta']['void'][2][0]-data['meta']['void'][0][0],7.34 if gallery else 4.34)
    if wide:
        assert inside(rooms['open-basement']['vertices'],10,8.6)
        assert inside(rooms['basement-stairs']['vertices'],10,1.6)
        assert 'rooflight' in rooms['upper-stairs'] and 'rooflight' not in rooms['bed3']
        for name in ('bed3','dining'):
            assert inside(rooms[name]['vertices'],8,7)
            assert all(inside(rooms[name]['vertices'],x,z) for i in items if i['roomId']==name
                       for x in bounds(i)[::2] for z in bounds(i)[1::2])
        assert math.dist(fittings['kitchen-table-187']['position'][::2],data['meta']['diningCenter'])<.001
    else:
        assert inside(rooms['basement-stairs']['vertices'],10,8.6)
        assert inside(rooms['open-basement']['vertices'],8.8,6.5)
        if gallery:
            assert 'bed3' not in rooms and rooms['dining']['openToAbove']
            assert 'ceilingVertices' not in rooms['dining'] and 'rooflight' in rooms['dining']
            assert [left,top,right,rear]==[9.43,5.54,11.53,9.14]
            assert data['meta']['void']==[[4.19,.3],[4.19,3.54],[11.53,3.54]]
            assert rooms['landing']['clearWidth']==1.2
            assert math.isclose(footprint(walls['W29'])[1]-footprint(walls['terrace-front'])[3],1.2)
            for x0,z0,x1,z1 in ((left,top,right,rear),(4.19,.3,11.53,3.54)):
                for r in rooms.values():
                    if r['level']!='upper': continue
                    # Test every rectangular cell cut by the room's orthogonal edges.
                    xs,zs=map(sorted,zip(*r['vertices'],(x0,z0),(x1,z1)))
                    for x,u in zip(xs,xs[1:]):
                        for z,v in zip(zs,zs[1:]):
                            if overlaps((x,z,u,v),(x0,z0,x1,z1)):
                                assert not inside(r['vertices'],(x+u)/2,(z+v)/2),r['id']
        else:
            assert math.isclose(footprint(walls['W23'])[1]-office[2][1],2)
            assert not inside(rooms['dining']['ceilingVertices'],8.3,2.5)
            assert inside(rooms['dining']['ceilingVertices'],8.8,2.5)
    assert 'dressing' not in rooms and math.isclose(area('guest-bath'),8.976)
    assert {i['builder'] for i in items if i['roomId']=='guest-bath'}=={'shower','toilet','basin'}
    if gallery: assert area('bed1')>15 and area('bed2')>12
    else: assert area('bed1') > 15.5 and math.isclose(area('bed3'),9.324 if wide else 9.72)
    edge,front = data['meta']['void'][2]
    assert not {'W32','W33'}.intersection(walls)
    assert not any(o['id']=='O21' for o in data['openings'])
    assert rooms['landing']['vertices'][2] == [edge,front]
    if wide:
        assert office[1]==[left,top] and office[2]==[left,rear]
    elif not gallery:
        assert office[3]==[edge,front]
        assert office[2] == [footprint(walls['W49'])[0],front]
    assert walls['W49']['end'] == [11.68,front]
    if gallery: assert data['meta']['atriumRail']==[[4.19,3.52],[11.53,3.52]]
    else: assert data['meta']['atriumRail'] == data['meta']['void'][1:] + [[edge,.3]]
    if unit:
        assert rooms['master']['level']==rooms['closet']['level']=='upper'
        assert math.isclose(area('closet'),6.6)
        unit_rooms={'unit-bedroom','unit-living','unit-bath'}
        net=sum(map(area,unit_rooms))
        if wide_unit:
            assert math.isclose(net,57.45) and math.isclose(area('unit-bedroom'),14)
            assert math.isclose(area('unit-bath'),6.96)
            # From the street, +Z is left. W10 is the frontage, W01 the shared edge.
            front=walls['W10']
            assert front['start'][0]==front['end'][0] and math.isclose(math.dist(front['start'],front['end']),9)
            assert math.isclose(front['start'][0]-front['thickness']/2-17.64,6.5)
            assert rooms['unit-bedroom']['vertices']==[[20.64,.3],[24.14,.3],[24.14,4.3],[20.64,4.3]]
            assert inside(rooms['unit-bath']['vertices'],19,1)
            assert math.isclose(area('unit-living'),36.49)
            assert min(bounds(i)[0] for i in items if i['builder']=='car')-footprint(front)[2]>=.9
            assert any(o['wallId']=='W10' and o['type']=='window' and o['offset']+o['width']<4 for o in data['openings'])
        else: assert 46 < net < 50
        print(f'Front unit net area {net:.2f} m²')
        assert all(rooms[k]['level']=='ground' for k in unit_rooms)
        assert not any(o['wallId'] in {'W16','wardrobe-end'} for o in data['openings'])
        for o in data['openings']:
            if o['wallId']=='W17':
                assert walls['W17']['start'][0]+o['offset']+o['width']<=walls['W16']['start'][0]
        doors={o['id']:o for o in data['openings'] if o['type']=='door'}
        assert doors['unit-entry']['wallId']=='W10' and doors['unit-entry']['width']>=1
        assert doors['closet-door']['wallId']=='guest-store'
        assert doors['O13']['wallId']=='W20'
        assert [o['id'] for o in doors.values() if o['wallId']=='W19']==['unit-bedroom-door']
        assert math.isclose(doors['unit-bedroom-door']['offset'],.73 if wide_unit else 2.87)
        island=bounds(fittings['unit-island'])
        assert island[1]-bounds(fittings['unit-kitchen'])[3]>=1
        fridge=bounds(fittings['unit-fridge'])
        if wide_unit: assert island[0]-fridge[2]>=.9
        else: assert island[1]-fridge[3]>=.85
        assert not overlaps(fridge,bounds(fittings['unit-pantry']))
        if wide_unit: assert island[0]-bounds(fittings['unit-return'])[2]>=1
        else:
            assert fridge[2]+.95 < bounds(fittings['unit-return'])[0]
            assert island[0]-footprint(walls['W19'])[2]>=1
        assert sum(i['builder']=='stool' and i['roomId']=='unit-living' for i in items)==2
        # Direct approach from the pedestrian gate and clear opening to the patio.
        entry=doors['unit-entry']
        slider=next(o for o in data['openings'] if o['id']=='unit-slider')
        assert slider['wallId']=='W10' and slider['type']=='sliding' and slider['stackAt']==('end' if wide_unit else 'start')
        assert slider['sillHeight']==0 and slider['width']/2>=1
        facade=walls['W10']['start'][1]
        z=facade+entry['offset']+entry['width']/2
        assert entry['swingDirection']==('start+' if wide_unit else 'end+') and math.isclose(z,walk+pw/2)
        exit_z=facade+slider['offset']+(.25 if wide_unit else .75)*slider['width']
        patio=rooms['unit-patio']
        x=walls['W10']['start'][0]
        assert inside(drive,x+.7,z) and inside(patio['vertices'],x+.7,exit_z)
        assert patio['outside'] and 9<area('unit-patio')<10
        assert all(not inside(patio['vertices'],x,v) for x,v,h in data['meta']['trees']+data['meta']['cypresses'])
        assert {i['builder'] for i in items if i['roomId']=='unit-patio'} >= {'sofa','round'}
        for v in (z,exit_z):
            assert inside(rooms['unit-living']['vertices'],x-1.29,v)
        path=[(x-1.21,z-.43,30.19,z+.43),(x-1.21,exit_z-.43,x+1.34,exit_z+.43),
              (x-1.21,min(exit_z,z),x-.25,max(exit_z,z))]
        if wide_unit:
            path.extend([(24.46,5.06,25.34,10.6),(16.6,9.64,25.34,10.6),(16.6,7.15,17.32,10.6)])
        for i in items:
            if i['roomId'] in {'drive','unit-living','unit-patio'}:
                assert not any(overlaps(bounds(i),zone) for zone in path),i['id']
        assert {'bed','island','fridge','hob','sofa','shower','toilet','basin','washer'} <= {
            i['builder'] for i in items if i['roomId'] in unit_rooms}
        assert fittings['unit-dryer']['position'][1]==fittings['unit-washer']['dimensions'][1]
    else:
        assert 'walk-in' not in rooms and area('closet') > 9
    assert inside(rooms['unit-bath' if unit else 'master']['vertices'],19.25,1.28)
    assert walls['W17']['end']==[17.64 if wide_unit else 17.55,2.19]
    assert not any(o['id']=='dressing-suite' for o in data['openings'])
    assert {'closet-door','laundry-door'} <= {o['id'] for o in data['openings']}
    assert rooms['laundry']['level']=='basement'
    assert {i['roomId'] for i in items if i['builder']=='washer'}==({'laundry','unit-bath'} if unit else {'laundry'})
    assert not inside(rooms['open-basement']['vertices'],14,8)
    recreation = {i['id']:bounds(i) for i in items
                  if i['roomId']=='open-basement' and i['builder'] not in ('rug','art')}
    # Keep the stair foot, laundry approach, cross-aisle and Mamad approach open.
    for aisle in [(10.535,4.2,12.8,9.2),(4.15,4.2,15.94,5.5),(4.15,1.9,5.55,4.2)]:
        assert not any(overlaps(aisle,b) for b in recreation.values())
    zones = []
    for key,side,end in [('billiards',1.5,1.5),('ping-pong',1,1.5)]:
        l,t,r,b = recreation[key]
        zone = (l-side,t-end,r+side,b+end)
        assert 15.94 <= zone[0] and zone[1] >= .3 and zone[2] <= 24.14 and zone[3] <= 6.82
        assert not any(overlaps(zone,v) for k,v in recreation.items() if k!=key)
        zones.append(zone)
    assert not overlaps(*zones)
    assert rooms['closet']['name']=='Walk-in closet'
    assert not any(o['id']=='service-door' for o in data['openings'])
    # In F the route turns from the landing to the inner courtyard glazing.
    routes=[(11.83,4.45,16.54,5.65)]
    if wide:
        routes=[(11.83,2.9,13.13,5.2),(13.13,2.9,16.54,4.2)]
    for item in items:
        if rooms[item['roomId']]['level']=='upper' and item['builder']!='rug':
            assert not any(overlaps(bounds(item),route) for route in routes),item['id']
    reserved=sum((r-l)*(b-t) for l,t,r,b in routes)
    print('Circulation including the entry and reserved lounge route, excluding stairs:',
          round(sum(area(k) for k in ('entry','landing','hall')) + reserved,1), 'm²')
