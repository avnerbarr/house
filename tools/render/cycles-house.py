"""Sculta shell + existing viewer context, with Cycles materials and lighting."""
import bpy,json,math,random,os
from pathlib import Path
from mathutils import Matrix,Vector
root=Path(__file__).resolve().parents[2];out=root/'renders/olive-court-s'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=int(os.environ.get('SAMPLES','96'));scene.cycles.use_denoising=True
scene.cycles.max_bounces=10;scene.cycles.transmission_bounces=8
try:
 prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
 for d in prefs.devices:d.use=d.type=='METAL'
 if any(d.use for d in prefs.devices):scene.cycles.device='GPU'
except Exception as e:print('CPU renderer:',e)
scene.render.resolution_x=int(os.environ.get('WIDTH','1600'));scene.render.resolution_y=int(scene.render.resolution_x*.625);scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=-.4

def material(name,color,rough=.6,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 return m

import importlib.util
spec=importlib.util.spec_from_file_location('house_pbr',root/'tools/render/pbr-materials.py');pbr=importlib.util.module_from_spec(spec);spec.loader.exec_module(pbr)

bpy.ops.import_scene.gltf(filepath=str(out/'shell.glb'))
for o in list(scene.objects):
 if o.type=='MESH':
  bevel=o.modifiers.new('Millimetre edge highlights','BEVEL');bevel.width=.004;bevel.segments=2
for m in bpy.data.materials:
 if m.name.startswith('lime_plaster'):pbr.apply(m,'lime_plaster')
roof_material=material('Roof · fine concrete',(.7,.7,.65));pbr.pbr(roof_material,'roof',.001,color_mix=.2)
for obj in scene.objects:
 if obj.type=='MESH' and obj.name.startswith('roof_'):obj.data.materials.clear();obj.data.materials.append(roof_material)

context=json.loads((out/'context.json').read_text());mats=[]
for i,s in enumerate(context['materials']):
 name=s['name'];m=material(name,s['color'],s['roughness'],s['metallic']);p=m.node_tree.nodes.get('Principled BSDF')
 if name in ['glass','water'] or (s['transparent'] and s['opacity']<.5):
  p.inputs['Base Color'].default_value=(.93,.98,.97,1);p.inputs['Transmission Weight'].default_value=1;p.inputs['Roughness'].default_value=.025;p.inputs['IOR'].default_value=1.333 if name=='water' else 1.45
 elif name in ['leaf','sprout','lawn']:
  p.inputs['Roughness'].default_value=.75;p.inputs['Subsurface Weight'].default_value=.06
  n=m.node_tree.nodes;l=m.node_tree.links;noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=25;bump=n.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.025;bump.inputs['Strength'].default_value=.35;l.new(noise.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
 pbr.apply(m,name)
 if name in ['glass','ceramic','water']:pbr.micro_surface(m,name)
 mats.append(m)
geometry={}
C=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
for item in context['meshes']:
 key=(item['geometry'],tuple(item['materials']),item['name'] if item.get('instances') else '')
 if key not in geometry:
  g=context['geometries'][item['geometry']];xyz=g['position'];v=[xyz[i:i+3] for i in range(0,len(xyz),3)];idx=g['index'] or list(range(len(v)));faces=[idx[i:i+3] for i in range(0,len(idx),3)]
  if item.get('instances'):
   basev=v;basef=faces;v=[];faces=[];colors=[]
   for instance_index,a in enumerate(item['instances']):
    mat=Matrix([a[i::4] for i in range(4)]);offset=len(v);v.extend(tuple(mat@Vector(p)) for p in basev);faces.extend([index+offset for index in f] for f in basef)
    rgb=(item.get('instanceColors') or [])[instance_index*3:instance_index*3+3] or [.04,.12,.025];colors.extend([*rgb,1]*len(basev))
  mesh=bpy.data.meshes.new('viewer-geometry');mesh.from_pydata(v,[],faces);mesh.update()
  for j in item['materials']:mesh.materials.append(mats[j])
  if len(item['materials'])>1:
   for group in g['groups']:
    for p in mesh.polygons[group['start']//3:(group['start']+group['count'])//3]:p.material_index=group['materialIndex']
  if g['normal'] and not item.get('instances'):
   for p in mesh.polygons:p.use_smooth=True
   ns=g['normal'];mesh.normals_split_custom_set_from_vertices([ns[i:i+3] for i in range(0,len(ns),3)])
  if g.get('color') and not item.get('instances'):
   rgb=g['color'];colors=[component for i in range(0,len(rgb),3) for component in [*rgb[i:i+3],1]]
  if item.get('instances') or g.get('color'):
   attribute=mesh.color_attributes.new(name='foliage_color',type='FLOAT_COLOR',domain='POINT');attribute.data.foreach_set('color',colors)
   for slot in range(len(mesh.materials)):
    colored=mesh.materials[slot].copy();colored.name='vegetation';mesh.materials[slot]=colored;nodes=colored.node_tree.nodes;links=colored.node_tree.links;attr=nodes.new('ShaderNodeAttribute');attr.attribute_name='foliage_color';links.new(attr.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
   for face in mesh.polygons:face.use_smooth=True
  geometry[key]=mesh
 o=bpy.data.objects.new(item['name'],geometry[key]);scene.collection.objects.link(o)
 a=item['matrix'];o.matrix_world=C@Matrix([a[i::4] for i in range(4)])
 if '/solar-array/' in item['name'] and any(context['materials'][m]['name']=='finish' for m in item['materials']):
  solar=bpy.data.materials.get('Photovoltaic cells') or material('Photovoltaic cells',(.008,.022,.045),.24,.25)
  if not solar.get('cell_grid'):pbr.solar_cells(solar);solar['cell_grid']=True
  o.data=o.data.copy();o.data.materials.clear();o.data.materials.append(solar)
 if 'cypress-crowns' in item['name']:
  sub=o.modifiers.new('Soft foliage silhouette','SUBSURF');sub.levels=1;sub.render_levels=1
 if '/context-roads/' in item['name']:
  role='asphalt' if max(context['materials'][item['materials'][0]]['color'])<.3 else 'paving'
  road=bpy.data.materials.get('Context '+role)
  if not road:road=material('Context '+role,(.3,.3,.3));pbr.pbr(road,role,.003)
  o.data=o.data.copy();o.data.materials.clear();o.data.materials.append(road)
 if '/context-environment/context-environment-0' in item['name']:
  soil=bpy.data.materials.get('Terrain · natural ground') or material('Terrain · natural ground',(.2,.25,.1));pbr.pbr(soil,'soil',.008);o.data=o.data.copy();o.data.materials.clear();o.data.materials.append(soil)
 if '/floors/' not in item['name'] and any(context['materials'][idx]['name']=='oak' for idx in item['materials']):
  joinery=bpy.data.materials.get('Oak · solid joinery')
  if not joinery:joinery=material('Oak · solid joinery',(.6,.4,.2));pbr.pbr(joinery,'oak-joinery',.0005)
  o.data=o.data.copy()
  for slot,idx in enumerate(item['materials']):
   if context['materials'][idx]['name']=='oak':o.data.materials[slot]=joinery
 if item.get('builder') in ['sofa','chair','bed','stool','lounger','rug','play-tent']:
  for slot,idx in enumerate(item['materials']):
   name=context['materials'][idx]['name']
   if name not in ['blue','green','clay']:continue
   role='leather' if name=='clay' and item['builder']=='sofa' else 'linen';key='Upholstery '+name+' '+role
   cloth=bpy.data.materials.get(key)
   if not cloth:cloth=mats[idx].copy();cloth.name=key;pbr.pbr(cloth,role,.0005,preserve=True)
   o.data=o.data.copy();o.data.materials[slot]=cloth
 if item.get('builder')=='car':
  for m in o.data.materials:
   if m.name=='blue':m.node_tree.nodes.get('Principled BSDF').inputs['Coat Weight'].default_value=.5
 # Alpha-shadow contact cards are replaced by real path-traced contact shadows.
 if any(token in item['name'] for token in ['/contact','/shadow']):o.hide_render=True

# Stain the original albedo maps in linear space, preserving plank and veneer grain.
stains=json.loads((root/'designs/olive-court-s/design.json').read_text()).get('woodStain',{})
for mat in bpy.data.materials:
 key='joinery' if mat.name.startswith('Oak · solid joinery') else mat.name.split('.')[0]
 if key not in stains:continue
 tree=mat.node_tree
 base=tree.nodes.get('Principled BSDF').inputs['Base Color']
 src=base.links[0].from_socket
 mix=tree.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
 mix.inputs[2].default_value=tuple(((c/255+.055)/1.055)**2.4 for c in bytes.fromhex(stains[key][1:]))+(1,)
 tree.links.new(src,mix.inputs[1]);tree.links.new(mix.outputs[0],base)
 print('Stained',mat.name)
# The model context has finite terrain; a matching distant ground avoids a horizon edge.
ground=material('distant-earth',(.18,.21,.14),.95);pbr.pbr(ground,'grass',.01)
bpy.ops.mesh.primitive_plane_add(size=2000,location=(0,0,-20));bpy.context.object.data.materials.append(ground)
world=bpy.data.worlds.new('Mediterranean sky');scene.world=world;world.use_nodes=True;n=world.node_tree.nodes;l=world.node_tree.links;sky=n.new('ShaderNodeTexSky');sky.sky_type='NISHITA';sky.sun_elevation=math.radians(24);sky.sun_rotation=math.radians(145);sky.air_density=1.1;sky.dust_density=.8;l.new(sky.outputs['Color'],n.get('Background').inputs['Color']);n.get('Background').inputs['Strength'].default_value=.08
sun_data=bpy.data.lights.new('Late afternoon sunlight','SUN');sun_data.energy=1.8;sun_data.angle=math.radians(1.3);sun=bpy.data.objects.new('Late afternoon sunlight',sun_data);scene.collection.objects.link(sun);sun.rotation_euler=(math.radians(35),math.radians(-25),math.radians(-40))
# Soft interior warmth remains secondary to the daylight.
for loc in [(3,-4,2.55),(12,-4,2.55),(19,-5,5.5)]:
 d=bpy.data.lights.new('interior-bounce','AREA');d.energy=80;d.color=(1,.78,.55);d.shape='DISK';d.size=3;o=bpy.data.objects.new('interior-bounce',d);scene.collection.objects.link(o);o.location=loc
cam_data=bpy.data.cameras.new('Architectural camera');cam=bpy.data.objects.new('Architectural camera',cam_data);scene.collection.objects.link(cam);scene.camera=cam
cam.location=(33,-33,14);target=Vector((11,-4,2.5));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam_data.lens=42;cam_data.clip_end=2000
scene.render.filepath=str(out/'exterior.png')
scene['texture_credit']='Powered by Poly Haven · CC0 assets';bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'olive-court-s.blend'))
if os.environ.get('BUILD_ONLY')!='1':
 bpy.ops.render.render(write_still=True)
 print('RENDER_COMPLETE',scene.render.filepath)
