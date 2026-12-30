"""World-scale PBR surfaces shared by the offline house renders."""
import bpy,json,math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
LIB=ROOT/'assets/render-materials'
MANIFEST=json.loads((LIB/'manifest.json').read_text())['materials']
BINDINGS=json.loads((LIB/'bindings.json').read_text())
anchor=bpy.data.objects.new('Texture coordinates · metres',None);bpy.context.scene.collection.objects.link(anchor)

def pbr(m,role,height=.001,preserve=False,color_mix=1):
 spec=MANIFEST[role];nodes=m.node_tree.nodes;links=m.node_tree.links;p=nodes.get('Principled BSDF')
 tc=nodes.new('ShaderNodeTexCoord');tc.object=anchor
 scale=nodes.new('ShaderNodeVectorMath');scale.operation='MULTIPLY';w,h=spec['tileMeters'];scale.inputs[1].default_value=(1/w,1/w,1/h);links.new(tc.outputs['Object'],scale.inputs[0])
 for channel,target in [('color','Base Color'),('roughness','Roughness'),('height',None)]:
  if channel not in spec['maps'] or (channel=='color' and preserve):continue
  im=nodes.new('ShaderNodeTexImage');im.label=spec['name']+' · '+channel;im.image=bpy.data.images.load(str(LIB/spec['maps'][channel]['file']),check_existing=True);im.extension='REPEAT';im.projection='BOX';im.projection_blend=.15
  if channel!='color':im.image.colorspace_settings.name='Non-Color'
  links.new(scale.outputs[0],im.inputs['Vector'])
  if target=='Base Color' and color_mix<1:
   paint=nodes.new('ShaderNodeMixRGB');paint.inputs[0].default_value=color_mix;paint.inputs[1].default_value=p.inputs['Base Color'].default_value;links.new(im.outputs['Color'],paint.inputs[2]);links.new(paint.outputs[0],p.inputs[target])
  elif target:links.new(im.outputs['Color'],p.inputs[target])
  else:
   bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=height;bump.inputs['Strength'].default_value=.35;links.new(im.outputs['Color'],bump.inputs['Height']);links.new(bump.outputs['Normal'],p.inputs['Normal'])
 if role=='linen':p.inputs['Sheen Weight'].default_value=.28;p.inputs['Coat Weight'].default_value=0
 m['texture_role']=role;m['source']=spec['source'];m['license']='CC0-1.0';m['physical_tile_meters']=spec['tileMeters']
 return m

def apply(m,name):
 key=next((k for k in BINDINGS if name==k or name.startswith(k+'.')),None)
 if key:
  s=BINDINGS[key];pbr(m,s['role'],s['height'],s.get('preserveColor',False),s.get('colorMix',1))
 p=m.node_tree.nodes.get('Principled BSDF')
 if name in ['metal','black']:
  p.inputs['Metallic'].default_value=.25;p.inputs['Roughness'].default_value=.32
 if name=='chrome':p.inputs['Metallic'].default_value=1;p.inputs['Roughness'].default_value=.18;p.inputs['Anisotropic'].default_value=.35
 if name=='ceramic':p.inputs['Coat Weight'].default_value=.3;p.inputs['Coat Roughness'].default_value=.12
 return m

def micro_surface(m,kind):
 nodes=m.node_tree.nodes;links=m.node_tree.links;p=nodes.get('Principled BSDF')
 noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=180 if kind=='water' else 45 if kind=='glass' else 80
 bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.002 if kind=='water' else .000015 if kind=='glass' else .00006;bump.inputs['Strength'].default_value=.1;links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],p.inputs['Normal'])

def solar_cells(m):
 n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');tc=n.new('ShaderNodeTexCoord');sep=n.new('ShaderNodeSeparateXYZ');comb=n.new('ShaderNodeCombineXYZ');l.new(tc.outputs['Generated'],sep.inputs[0]);l.new(sep.outputs['X'],comb.inputs['X']);l.new(sep.outputs['Y'],comb.inputs['Y']);brick=n.new('ShaderNodeTexBrick');l.new(comb.outputs[0],brick.inputs['Vector']);brick.offset=0;brick.inputs['Scale'].default_value=1;brick.inputs['Brick Width'].default_value=1/6;brick.inputs['Row Height'].default_value=.1;brick.inputs['Mortar Size'].default_value=.0015;brick.inputs['Color1'].default_value=(.008,.02,.045,1);brick.inputs['Color2'].default_value=(.012,.027,.055,1);brick.inputs['Mortar'].default_value=(.12,.15,.18,1);l.new(brick.outputs['Color'],p.inputs['Base Color'])
