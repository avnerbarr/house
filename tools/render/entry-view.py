"""Eye-level companion view using the already assembled render scene."""
import bpy
from pathlib import Path
from mathutils import Vector
out=Path(__file__).resolve().parents[2]/'renders/olive-court-s'
bpy.ops.wm.open_mainfile(filepath=str(out/'olive-court-s.blend'))
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'olive-court-s.blend'))
s=bpy.context.scene;camera=s.camera
prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
for device in prefs.devices:device.use=device.type=='METAL'
s.cycles.device='GPU' if any(d.use for d in prefs.devices) else 'CPU'
camera.location=(16.2,-10.8,2.5)
camera.rotation_euler=(Vector((11.5,-4.5,2.3))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.lens=28;s.cycles.samples=192;s.render.filepath=str(out/'entrance.png')
bpy.ops.render.render(write_still=True)
