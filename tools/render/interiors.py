"""Render eye-level interior views from the existing Sculta / Cycles scene."""
import bpy,json,os,sys,math,html
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[2];out=root/'renders/olive-court-s';dest=out/'interiors';dest.mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(out/'olive-court-s.blend'))
s=bpy.context.scene
# Keep the distant backdrop below the basement, not through its rooms.
for obj in s.objects:
 if obj.type=='MESH' and any(m and m.name=='distant-earth' for m in obj.data.materials):obj.location.z=-20
prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
for device in prefs.devices:device.use=device.type=='METAL'
s.cycles.device='GPU' if any(d.use for d in prefs.devices) else 'CPU'
s.cycles.samples=int(os.environ.get('SAMPLES','160'));s.cycles.use_denoising=True;s.cycles.max_bounces=12;s.cycles.diffuse_bounces=6
s.render.resolution_x=int(os.environ.get('WIDTH','1800'));s.render.resolution_y=int(s.render.resolution_x*2/3);s.render.resolution_percentage=100
s.view_settings.exposure=1.2
plan=json.loads((root/'designs/olive-court-s/default/structure.json').read_text());rooms={r['id']:r for r in plan['rooms']};views=json.loads((root/'designs/olive-court-s/render-views.json').read_text());height=plan['meta']['defaultCeilingHeight']+plan['meta']['slab']
def inside(poly,x,z):
 return sum((b>z)!=(d>z) and x<a+(c-a)*(z-b)/(d-b) for (a,b),(c,d) in zip(poly,poly[1:]+poly[:1]))%2
light_positions={v['room']:v['lights'] for v in views.values() if 'lights' in v}
# Soft ceiling illumination supplements the existing daylight and modeled fixtures.
for r in rooms.values():
 if r['outside']:continue
 positions=light_positions.get(r['id']) or r.get('lights') or [r['eye']]
 for i,(x,z) in enumerate(positions):
  if not inside(r['vertices'],x,z):continue
  d=bpy.data.lights.new('Interior '+r['id']+str(i),'AREA');d.energy=35;d.color=(1,.87,.73);d.shape='DISK';d.size=1.3
  obj=bpy.data.objects.new(d.name,d);s.collection.objects.link(obj);obj.location=(x,-z,2.55+({'upper':height,'ground':0,'basement':-height}[r['level']]))
# Canvas-only art gets a simple original abstract print inside the existing frames.
art=bpy.data.materials.new('Original abstract print');art.use_nodes=True;n=art.node_tree.nodes;l=art.node_tree.links;p=n.get('Principled BSDF');p.inputs['Roughness'].default_value=.85;tc=n.new('ShaderNodeTexCoord');noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=3;noise.inputs['Detail'].default_value=0;l.new(tc.outputs['Generated'],noise.inputs['Vector']);ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.35;ramp.color_ramp.elements[0].color=(.07,.15,.13,1);ramp.color_ramp.elements[1].position=.65;ramp.color_ramp.elements[1].color=(.78,.69,.48,1);l.new(noise.outputs['Fac'],ramp.inputs['Fac']);l.new(ramp.outputs['Color'],p.inputs['Base Color'])
context=json.loads((out/'context.json').read_text())
for item in context['meshes']:
 obj=bpy.data.objects.get(item['name'])
 if not obj:continue
 if any(context['materials'][i]['name']=='finish' and context['materials'][i]['transparent'] for i in item['materials']):obj.hide_render=True
 if item.get('builder')!='art':continue
 for slot,idx in enumerate(item['materials']):
  if context['materials'][idx]['name']=='finish':obj.data=obj.data.copy();obj.data.materials[slot]=art
selected=os.environ.get('VIEWS','').split(',') if os.environ.get('VIEWS') else list(views)
for id in views:
 v=views[id];room=rooms[v['room']];x,z,h=v['eye'];tx,tz,th=v['target'];base={'upper':height,'ground':0,'basement':-height}[room['level']]
 assert inside(room['vertices'],x,z),(id,'camera outside room')
 assert v['lens']>=32 and abs(h-th)<1e-6,(id,'use a level, natural-lens camera')
 cam=bpy.data.objects.new(v['label'],bpy.data.cameras.new(v['label']));s.collection.objects.link(cam);cam.location=(x,-z,base+h);cam.rotation_euler=(Vector((tx,-tz,base+th))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=v['lens'];cam.data.sensor_width=36;cam.data.sensor_fit='HORIZONTAL';cam.data.shift_y=v.get('shiftY',0);cam.data.clip_start=.04;cam.data.clip_end=1000
 if id not in selected:continue
 s.camera=cam;s.render.filepath=str(dest/(id+'.png'))
 print('INTERIOR_START',id,flush=True);bpy.ops.render.render(write_still=True);print('INTERIOR_DONE',id,flush=True)
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=str(out/'interiors.blend'))

for id in views:
 if not (dest/(id+'.png')).exists():continue
 assert (dest/(id+'.png')).read_bytes()[:8]==b'\x89PNG\r\n\x1a\n',id
cards='\n'.join(f'<figure><a href="{html.escape(id)}.png"><img src="{html.escape(id)}.png" alt="{html.escape(v["label"])}" loading="lazy"></a><figcaption>{html.escape(v["label"])}</figcaption></figure>' for id,v in views.items())
(dest/'index.html').write_text((root/'tools/render/interior-gallery.html').read_text().replace('{{cards}}',cards))
