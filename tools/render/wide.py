"""Wide rectilinear perspectives and same-scale orthographic Plan S sections."""
import bpy,json,os
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parents[2]
out=root/'renders/olive-court-s'
views=json.loads((root/'designs/olive-court-s/wide-views.json').read_text())
bpy.ops.wm.open_mainfile(filepath=str(out/'interiors.blend'))
s=bpy.context.scene
prefs=bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type='METAL'
prefs.get_devices()
for device in prefs.devices: device.use=device.type=='METAL'
s.cycles.device='GPU' if any(d.use for d in prefs.devices) else 'CPU'
s.cycles.samples=int(os.getenv('SAMPLES','72'))
dest=out/os.getenv('DEST','wide')
dest.mkdir(exist_ok=True)
assert s.unit_settings.scale_length==1
s.render.pixel_aspect_x=s.render.pixel_aspect_y=1
for name in os.getenv('VIEWS',','.join(views)).split(','):
 v=views[name]
 d=bpy.data.cameras.new(name)
 cam=bpy.data.objects.new(name,d)
 s.collection.objects.link(cam)
 s.camera=cam
 d.sensor_fit='HORIZONTAL'
 d.sensor_width=36
 d.clip_end=1500
 s.render.resolution_x=int(os.getenv('WIDTH','2560'))
 s.render.resolution_y=s.render.resolution_x*9//16
 s.view_settings.exposure=.05 if name in ('pool','deck') else 1
 if 'span' in v:
  d.type='ORTHO'
  d.ortho_scale=v['span']
  x,z,h=v['eye']
  tx,tz,th=v['target']
  cam.location=(x,-z,h)
  cam.rotation_euler=Vector((tx-x,z-tz,th-h)).to_track_quat('-Z','Y').to_euler()
  s.view_settings.exposure=0
 elif 'cut' in v:
  d.type='ORTHO'
  cam.location=(12.22,-4.35,30)
  d.ortho_scale=26.4
  d.clip_start=30-v['cut']
  s.render.resolution_y=s.render.resolution_x*7//16
  assert abs(cam.location.z-d.clip_start-v['cut'])<1e-5
 else:
  x,z,h=v['eye']
  tx,tz,th=v['target']
  assert h==th and v['lens']>=24
  cam.location=(x,-z,h)
  cam.rotation_euler=Vector((tx-x,z-tz,0)).to_track_quat('-Z','Y').to_euler()
  d.lens=v['lens']
  d.shift_y=v['shift']
  assert abs((cam.rotation_euler.to_matrix()@Vector((0,0,-1))).z)<1e-5
 s.render.filepath=str(dest/(name+'.png'))
 bpy.ops.render.render(write_still=True)
 print('DONE',name,flush=True)
