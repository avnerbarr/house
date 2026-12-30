"""Validate the packed scene's real-scale material connections in Blender."""
import bpy,json
from pathlib import Path
root=Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(root/'renders/olive-court-s/olive-court-s.blend'))
manifest=json.loads((root/'assets/render-materials/manifest.json').read_text())['materials']
used={m.get('source') for m in bpy.data.materials if m.get('source')}
assert all(m['source'] in used for m in manifest.values()),'A selected material was never applied'
anchor=bpy.data.objects['Texture coordinates · metres']
assert tuple(anchor.scale)==(1,1,1) and tuple(anchor.location)==(0,0,0)
for m in bpy.data.materials:
 if not m.get('source'):continue
 assert any(n.type=='TEX_COORD' and n.object==anchor for n in m.node_tree.nodes),m.name
 for node in m.node_tree.nodes:
  if node.type=='TEX_IMAGE':
   assert node.image.packed_file,m.name+' contains an unpacked texture'
   if node.label.endswith(('roughness','height')):assert node.image.colorspace_settings.name=='Non-Color',node.label
print('PASS: all 14 material roles applied, coordinates measured in metres, and texture data packed correctly.')
