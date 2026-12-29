"""Registration and terrain-cut checks; no CAD or GIS dependencies required."""
import importlib.util
import json
import math
from pathlib import Path
import unittest
import sys
sys.dont_write_bytecode = True

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('cadmapper', ROOT/'tools/import-cadmapper.py')
cadmapper = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cadmapper)


class EnvironmentChecks(unittest.TestCase):
    def test_registration_recovers_known_transform(self):
        angle = math.radians(.37)
        c, s = math.cos(angle), math.sin(angle)
        cad, municipal = [], []
        for i, (x, y) in enumerate([(0, 0), (20, 7), (50, 41), (88, 9), (117, 60),
                                    (146, 23), (19, 112), (109, 130), (158, 94), (63, 178)]):
            polygon = [[x, y], [x+8, y], [x+8, y+9], [x, y+9]]
            cad.append(polygon)
            ring = [[c*u-s*v+186000, s*u+c*v+670000] for u, v in polygon]
            municipal.append({'attributes': {'OBJECTID': i}, 'geometry': {'rings': [ring]}})
        result = cadmapper.align(cad, municipal)
        self.assertEqual(len(result['matches']), len(cad))
        self.assertLess(result['rmsMetres'], .002)
        self.assertGreater(result['medianFootprintOverlap'], .99)
        self.assertAlmostEqual(result['rotationDegrees'], .37, places=3)
        self.assertAlmostEqual(result['impliedScale'], 1, places=4)

    def test_terrain_cut_preserves_area_and_elevations(self):
        pad = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
        triangle = [[x, x+2*z, z] for x, z in [(-5, -5), (10, -5), (-5, 10)]]
        pieces = cadmapper.outside(triangle, pad)
        area = 0
        for polygon in pieces:
            for x, y, z in polygon:
                self.assertAlmostEqual(y, x+2*z)
            for a, b in zip(polygon, polygon[1:]+polygon[:1]):
                area += a[0]*b[2]-a[2]*b[0]
        self.assertAlmostEqual(abs(area)/2, 112.5-4)

    def test_imported_meshes_and_flat_house_pad(self):
        path = ROOT/'designs/olive-court-s/environment.json'
        data = json.loads(path.read_text())
        self.assertGreaterEqual(len(data['registration']['matches']), 8)
        self.assertLess(data['registration']['rmsMetres'], 2.5)
        self.assertIn('OpenStreetMap', data['license'])
        meshes = [data['terrain'], data['retainingEdges']]+data['roads']
        for mesh in meshes:
            points, indices = mesh['positions'], mesh['indices']
            self.assertEqual(len(points) % 3, 0)
            self.assertEqual(len(indices) % 3, 0)
            self.assertTrue(all(math.isfinite(x) for x in points))
            self.assertTrue(all(isinstance(i, int) and 0 <= i < len(points)//3 for i in indices))
        pad = data['ground']['pad']
        terrain = data['terrain']
        for i in range(0, len(terrain['indices']), 3):
            tri = [terrain['positions'][j*3:j*3+3] for j in terrain['indices'][i:i+3]]
            inside = tri
            for a, b in zip(pad, pad[1:]+pad[:1]):
                if inside:
                    inside = cadmapper.clip(inside, a, b, True)
            if inside:
                overlap = sum(a[0]*b[2]-a[2]*b[0] for a, b in zip(inside, inside[1:]+inside[:1]))
                self.assertLess(abs(overlap), .02, 'Terrain intrudes into the designed house pad')


if __name__ == '__main__':
    unittest.main()
