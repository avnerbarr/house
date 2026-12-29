"""Import Cadmapper terrain/roads, registered against a design's municipal polygons."""
import argparse
from collections import Counter
import hashlib
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read_dxf(path):
    lines = path.read_text(errors='replace').splitlines()
    if len(lines) % 2:
        raise ValueError('DXF must contain complete group-code/value pairs')
    pairs = [(int(lines[i].strip()), lines[i+1].strip()) for i in range(0, len(lines), 2)]
    section = None
    records = []
    record = None
    for code, value in pairs:
        if code == 2 and value in ['HEADER', 'TABLES', 'ENTITIES', 'OBJECTS', 'BLOCKS', 'CLASSES']:
            section = value
        if code == 0 and value == 'ENDSEC':
            if section == 'ENTITIES' and record:
                records.append(record)
                record = None
            section = None
        if section == 'ENTITIES':
            if code == 0:
                if record:
                    records.append(record)
                record = {'type': value, 'pairs': []}
            elif record:
                record['pairs'].append((code, value))
    return records


def vertices(record):
    points = []
    for code, value in record['pairs']:
        if code == 10:
            points.append([float(value), 0, 0])
        elif code in [20, 30]:
            points[-1][code//10-1] = float(value)
    if not all(math.isfinite(v) for point in points for v in point):
        raise ValueError('Non-finite DXF coordinates')
    return points


def centroid(ring):
    if ring[0][:2] == ring[-1][:2]:
        ring = ring[:-1]
    origin = ring[0][:2]
    ring = [[p[k]-origin[k] for k in [0, 1]] for p in ring]
    area = x = y = 0
    for p, q in zip(ring, ring[1:]+ring[:1]):
        cross = p[0]*q[1]-q[0]*p[1]
        area += cross
        x += (p[0]+q[0])*cross
        y += (p[1]+q[1])*cross
    return [origin[0]+x/(3*area), origin[1]+y/(3*area)] if abs(area) > 1e-7 else None


def building_polygons(records):
    polygons = []
    current = None
    for record in records:
        if record['type'] == 'POLYLINE':
            current = [] if (8, 'buildings') in record['pairs'] else None
        elif record['type'] == 'VERTEX' and current is not None:
            current += vertices(record)
        elif record['type'] == 'SEQEND' and current is not None:
            if len(current) >= 3 and centroid(current):
                polygons.append(current)
            current = None
    return polygons


def inside(point, ring):
    x, y = point
    result = False
    for (a, b), (c, d) in zip(ring, ring[1:]+ring[:1]):
        if (b > y) != (d > y) and x < (c-a)*(y-b)/(d-b)+a:
            result = not result
    return result


def outline_overlap(a, b):
    left, bottom = (min(p[k] for p in a+b) for k in [0, 1])
    right, top = (max(p[k] for p in a+b) for k in [0, 1])
    intersection = union = 0
    for i in range(math.ceil((right-left)/.75)):
        for j in range(math.ceil((top-bottom)/.75)):
            point = [left+(i+.5)*.75, bottom+(j+.5)*.75]
            ca, cb = inside(point, a), inside(point, b)
            intersection += ca and cb
            union += ca or cb
    return intersection/union if union else 0


def align(cad, municipal):
    a = [centroid(ring) for ring in cad]
    b = [centroid(f['geometry']['rings'][0]) for f in municipal]

    def matches(c, s, tx, ty):
        pairs = []
        for i, (x, y) in enumerate(a):
            u, v = c*x-s*y+tx, s*x+c*y+ty
            for j, (bx, by) in enumerate(b):
                distance = math.hypot(u-bx, v-by)
                if distance < 4:
                    pairs.append((distance, i, j))
        used_a, used_b, result = set(), set(), []
        for distance, i, j in sorted(pairs):
            if i not in used_a and j not in used_b:
                used_a.add(i)
                used_b.add(j)
                result.append((i, j, distance))
        return result

    votes = {}
    for x, y in a:
        for u, v in b:
            tx, ty = u-x, v-y
            votes.setdefault((round(tx/3), round(ty/3)), []).append((tx, ty))
    best = None
    for values in sorted(votes.values(), key=len, reverse=True)[:80]:
        tx, ty = (sum(v[k] for v in values)/len(values) for k in [0, 1])
        pairs = matches(1, 0, tx, ty)
        score = (len(pairs), -sum(d*d for _, _, d in pairs))
        if best is None or score > best[0]:
            best = score, tx, ty
    c, s = 1, 0
    tx, ty = best[1:]
    for _ in range(6):
        pairs = matches(c, s, tx, ty)
        pa, pb = [a[i] for i, _, _ in pairs], [b[j] for _, j, _ in pairs]
        if len(pairs) < 8:
            raise ValueError('Fewer than eight matching buildings; refusing uncertain registration')
        ca, cb = ([sum(p[k] for p in points)/len(points) for k in [0, 1]] for points in [pa, pb])
        pa, pb = ([[p[k]-center[k] for k in [0, 1]] for p in points] for points, center in [(pa, ca), (pb, cb)])
        angle = math.atan2(sum(x*v-y*u for (x, y), (u, v) in zip(pa, pb)),
                           sum(x*u+y*v for (x, y), (u, v) in zip(pa, pb)))
        c, s = math.cos(angle), math.sin(angle)
        tx, ty = cb[0]-c*ca[0]+s*ca[1], cb[1]-s*ca[0]-c*ca[1]
    pairs = matches(c, s, tx, ty)
    rms = math.sqrt(sum(d*d for _, _, d in pairs)/len(pairs))
    scale = sum((c*x-s*y)*u+(s*x+c*y)*v for (x, y), (u, v) in zip(pa, pb))/sum(x*x+y*y for x, y in pa)
    span = max(math.dist(b[j], b[k]) for _, j, _ in pairs for _, k, _ in pairs)
    if rms > 2.5 or not .98 < scale < 1.02 or span < 100:
        raise ValueError(f'Unreliable registration: RMS={rms}, implied scale={scale}, span={span}')
    overlaps = []
    for i, j, _ in pairs:
        transformed = [[c*p[0]-s*p[1]+tx, s*p[0]+c*p[1]+ty] for p in cad[i]]
        overlaps.append(outline_overlap(transformed, municipal[j]['geometry']['rings'][0]))
    median_overlap = sorted(overlaps)[len(overlaps)//2]
    if median_overlap < .5 or sum(v > .45 for v in overlaps) < 6:
        raise ValueError('Building centroids match, but their outlines do not; refusing registration')
    return {'cos': c, 'sin': s, 'translation': [tx, ty], 'rmsMetres': rms,
            'medianFootprintOverlap': median_overlap,
            'rotationDegrees': math.degrees(angle), 'impliedScale': scale,
            'matchedSpanMetres': span, 'matches': [
                {'cadPolygon': i, 'municipalObjectId': municipal[j]['attributes']['OBJECTID'], 'errorMetres': d}
                for i, j, d in pairs]}


def model_projection(registration, origin):
    old, modern = registration['surveyPoints'], registration['municipalPointsITM']
    a, b = ([sum(p[k] for p in points)/len(points) for k in [0, 1]] for points in [old, modern])
    angle = registration['rotationDegrees']*math.pi/180
    c, s = math.cos(angle), math.sin(angle)
    dx, dy = old[4][0]-old[0][0], old[4][1]-old[0][1]
    length = math.hypot(dx, dy)

    def project(E, N):
        u, v = E-b[0], N-b[1]
        x, y = a[0]+c*u+s*v-old[1][0], a[1]-s*u+c*v-old[1][1]
        return [origin[0]-(dx*x+dy*y)/length, origin[1]+(dx*y-dy*x)/length]
    return project


def mesh_faces(record):
    points = vertices(record)
    expected = int(next(v for c, v in record['pairs'] if c == 92))
    indices = [int(v) for c, v in record['pairs'] if c == 90]
    if expected != len(points) or int(next(v for c, v in record['pairs'] if c == 93)) != len(indices):
        raise ValueError('DXF mesh vertex/face count mismatch')
    triangles = []
    offset = 0
    while offset < len(indices):
        count = indices[offset]
        face = indices[offset+1:offset+1+count]
        if count < 3 or len(face) != count or any(i < 0 or i >= len(points) for i in face):
            raise ValueError('Invalid DXF face indices')
        triangles += [[points[face[0]], points[face[i]], points[face[i+1]]] for i in range(1, count-1)]
        offset += count+1
    return triangles


def clip(poly, a, b, keep_inside):
    def side(p):
        return (b[0]-a[0])*(p[2]-a[1])-(b[1]-a[1])*(p[0]-a[0])
    result = []
    for p, q in zip(poly[-1:]+poly[:-1], poly):
        sp, sq = side(p), side(q)
        ip, iq = (sp >= 0, sq >= 0) if keep_inside else (sp <= 0, sq <= 0)
        if ip != iq:
            t = sp/(sp-sq)
            result.append([p[k]+t*(q[k]-p[k]) for k in range(3)])
        if iq:
            result.append(q)
    return result


def outside(poly, pad):
    pieces = []
    for a, b in zip(pad, pad[1:]+pad[:1]):
        if not poly:
            break
        piece = clip(poly, a, b, False)
        if len(piece) >= 3:
            pieces.append(piece)
        poly = clip(poly, a, b, True)
    return pieces


def packed(polygons):
    positions, indices, lookup = [], [], {}
    for poly in polygons:
        for i in range(1, len(poly)-1):
            p, q, r = poly[0], poly[i], poly[i+1]
            area = sum(v*v for v in [(q[1]-p[1])*(r[2]-p[2])-(q[2]-p[2])*(r[1]-p[1]),
                                     (q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2]),
                                     (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])])
            if area < 1e-12:
                continue
            for point in [p, q, r]:
                key = tuple(round(v, 4) or 0 for v in point)
                if key not in lookup:
                    lookup[key] = len(positions)//3
                    positions += list(key)
                indices.append(lookup[key])
    return {'positions': positions, 'indices': indices}


def run(path, design):
    records = read_dxf(path)
    source = json.loads((design/'environment-source.json').read_text())
    registration = align(building_polygons(records), source['originalFeatures'])
    structure = json.loads((design/'default/structure.json').read_text())
    project = model_projection(source['registration'], structure['meta']['lot'][0])
    c, s = registration['cos'], registration['sin']
    tx, ty = registration['translation']

    def plan(x, y):
        return project(c*x-s*y+tx, s*x+c*y+ty)

    meshes = [(next(v for c, v in r['pairs'] if c == 8), r) for r in records if r['type'] == 'MESH']
    topo = next(r for layer, r in meshes if layer == 'topography')
    terrain = mesh_faces(topo)
    local_terrain = [[[plan(x, y)[0], z, plan(x, y)[1]] for x, y, z in tri] for tri in terrain]

    def elevation(x, z):
        for (a, h, b), (c, k, d), (e, l, f) in local_terrain:
            det = (d-f)*(a-e)+(e-c)*(b-f)
            if abs(det) < 1e-10:
                continue
            u = ((d-f)*(x-e)+(e-c)*(z-f))/det
            v = ((f-b)*(x-e)+(a-e)*(z-f))/det
            if u >= -1e-7 and v >= -1e-7 and u+v <= 1+1e-7:
                return u*h+v*k+(1-u-v)*l
        raise ValueError(f'Point outside DXF terrain: {x}, {z}')

    meta = structure['meta']
    lot = meta['lot']
    apron = meta['boundary']['apron']
    ref = [meta['site'][2]+apron/2, meta['boundary']['vehicle'][0]+meta['boundary']['vehicle'][1]/2]
    datum = elevation(*ref)
    pad = [[x+(apron+.1 if i < 2 else 0), z] for i, (x, z) in enumerate(lot)]

    def transformed(tri, lift=0):
        return [[x, y-datum+lift, z] for x, y, z in tri]

    polygons = [p for tri in local_terrain for p in outside(transformed(tri), pad)]
    # Close the visual cut/fill boundary without altering the designed house grade.
    skirts = []
    for a, b in zip(pad, pad[1:]+pad[:1]):
        count = math.ceil(math.dist(a, b))
        for i in range(count):
            points = [[a[k]+(b[k]-a[k])*t/count for k in [0, 1]] for t in [i, i+1]]
            p, q = points
            skirts.append([[p[0], -.065, p[1]], [q[0], -.065, q[1]],
                           [q[0], elevation(*q)-datum, q[1]], [p[0], elevation(*p)-datum, p[1]]])
    strip = [[x, -.065, z] for x, z in pad]
    skirts += outside(strip, lot)
    terrain_data = packed(polygons)
    roads = []
    for layer, r in meshes:
        if layer not in ['major_roads', 'minor_roads', 'paths']:
            continue
        tris = [[[plan(x, y)[0], z-datum+.035, plan(x, y)[1]] for x, y, z in tri] for tri in mesh_faces(r)]
        geometry = packed([p for tri in tris for p in outside(tri, pad)])
        if geometry['indices']:
            roads.append({'kind': layer, **geometry})
    road_vertices = sum(len(r['positions'])//3 for r in roads)
    license_text = path.with_name('LICENSE.txt').read_text()
    data = {'source': 'User-provided Cadmapper DXF', 'filename': path.name,
            'sourceSha256': hashlib.sha256(path.read_bytes()).hexdigest(), 'captureDate': None,
            'license': license_text, 'registration': registration,
            'ground': {'referencePoint': ref, 'sourceElevationAtReference': datum, 'modelElevation': 0,
                       'pad': pad, 'note': 'The designed plot stays at its existing grade; boundary skirts show cut/fill.'},
            'terrain': terrain_data, 'retainingEdges': packed(skirts), 'roads': roads,
            'sourceTerrainGridMetres': 30, 'roadWidthNote': 'Widths follow the Cadmapper export settings, not surveyed carriageway edges.'}
    data['bounds'] = {'min': [min(terrain_data['positions'][i::3]) for i in range(3)],
                      'max': [max(terrain_data['positions'][i::3]) for i in range(3)]}
    data['units'] = 'metres; validated against municipal buildings, irrespective of the DXF template unit header'
    pending = {design/'environment.json': data}
    config_path = design/'design.json'
    config = json.loads(config_path.read_text())
    config['environmentFile'] = 'environment.json'
    pending[config_path] = config
    for p in design.glob('*/structure.json'):
        d = json.loads(p.read_text())
        for n in d['meta']['neighbors']:
            points = n['footprint']
            center = centroid(points)
            n['baseElevation'] = round(elevation(*center)-datum, 4)
            n['foundationBase'] = round(min(elevation(*v)-datum for v in points)-.3, 4)
        solar = d['meta']['solar']
        solar['shadowBounds']['min'][1] = min(n['foundationBase'] for n in d['meta']['neighbors'])-1
        solar['shadowBounds']['max'][1] = max(n['baseElevation']+n['height'] for n in d['meta']['neighbors'])+2
        pending[p] = d
    # Validate every document before replacing any existing design data.
    serialized = {p: json.dumps(d, ensure_ascii=False, allow_nan=False, separators=(',', ':'))+'\n' if p.name == 'environment.json' else json.dumps(d, ensure_ascii=False, allow_nan=False, indent=2)+'\n' for p, d in pending.items()}
    for p, text in serialized.items():
        temporary = p.with_suffix('.json.tmp')
        temporary.write_text(text)
        temporary.replace(p)
    print(json.dumps({'matchedBuildings': len(registration['matches']), 'rmsMetres': registration['rmsMetres'],
                      'impliedScale': registration['impliedScale'], 'terrainTriangles': len(terrain_data['indices'])//3,
                      'roadMeshes': len(roads), 'roadVertices': road_vertices, 'sourceDatum': datum}))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('dxf', type=Path)
    parser.add_argument('--design', default='olive-court-s')
    args = parser.parse_args()
    run(args.dxf, ROOT/'designs'/args.design)
