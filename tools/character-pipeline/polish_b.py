"""Run with the isolated MPFB profile and Store Blender -b --factory-startup --python."""
from pathlib import Path
import ast, hashlib, json, math, os, traceback
import bpy, addon_utils
import numpy as np
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[2]
ASSET=ROOT/'assets/characters/pte002'; OUT=ROOT/'docs/evidence/phase-3b/khanh-linh/revision-03'
ART=ASSET/'revision-03'; ART.mkdir(exist_ok=True); OUT.mkdir(exist_ok=True)
CORE=Path(os.environ['TEMP'])/'pte002-tools/core'

def socket(mat,name,value):
    bs=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); s=bs.inputs[name]
    for link in list(s.links): mat.node_tree.links.remove(link)
    s.default_value=value; return s

def atlas(path, name, transform):
    im=bpy.data.images.load(str(path),check_existing=False); im.name=name
    w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(h,w,4)
    transform(a,w,h); im.pixels.foreach_set(a.ravel()); im.update(); im.pack(); return im

def hair_color(a,w,h):
    y,x=np.ogrid[:h,:w]; y=y/h; x=x/w
    # Remove the baked horizontal shine while retaining the source atlas' fine detail and coverage.
    lum=np.log(.001+a[:,:,:3].mean(axis=2)); coarse=bpy_blank_blur(lum)
    phase=x*420 + 1.35*np.sin(9*y+19*x) + .5*np.sin(22*y+13*x)
    fibre=.50*np.sin(2*np.pi*phase)+.28*np.sin(2*np.pi*(phase*.53+2*x))+.22*np.sin(2*np.pi*phase*.237)
    tone=.135*np.exp(.48*np.clip(lum-coarse,-1,1)+.42*fibre+.16*np.sin(95*x+3*y))
    a[:,:,:3]=tone[:,:,None]*[1.08,.91,.85]

def bpy_blank_blur(lum):
    # Horizontal neighbourhood estimates local illumination along the strand atlas.
    p=np.pad(lum,((0,0),(20,20)),mode='edge'); sums=np.pad(np.cumsum(p,axis=1,dtype=np.float64),((0,0),(1,0)))
    return ((sums[:,41:]-sums[:,:-41])/41).astype(np.float32)

def cotton(a,w,h):
    y,x=np.ogrid[:h,:w]; shade=np.clip(a[:,:,0],0,1)**.22
    weave=(.012*np.cos(x*2.1)+.009*np.sin(y*1.7)); a[:,:,:3]=(.39+.40*shade+weave)[:,:,None]*[1,.985,.945]; a[:,:,3]=1

def connect(mat,im,alpha=False):
    tree=mat.node_tree; bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    n=tree.nodes.new('ShaderNodeTexImage'); n.image=im; tree.links.new(n.outputs['Color'],bs.inputs['Base Color'])
    if alpha: tree.links.new(n.outputs['Alpha'],bs.inputs['Alpha'])

def run():
    bpy.ops.wm.open_mainfile(filepath=str(ASSET/'revision-02/PTE002-r02-B.blend'))
    assert addon_utils.enable('bl_ext.user_default.mpfb',default_set=True).VERSION==(2,0,18)
    mats={s:bpy.data.objects[o].data.materials[i] for s,o,i in [('hair','Hair_B',0),('skin','Human',0),('eye','Human.high-poly',0),('brow','Human.eyebrow006',0),('blouse','Human.female_elegantsuit01',1),('skirt','Human.female_elegantsuit01',0)]}
    for v in bpy.data.objects['Hair_B'].data.vertices:
        crown=max(0,min(1,(v.co.z-1.30)/.05)); v.co.z+=.004*crown; v.co.x*=1+.035*crown
    connect(mats['hair'],atlas(CORE/'hair/long01/long01_diffuse.png','Espresso strand atlas',hair_color),True)
    connect(mats['blouse'],atlas(CORE/'clothes/female_elegantsuit01/female_elegantsuit01_ao.png','Ivory woven cotton',cotton))
    for key,rough,spec in [('hair',.76,.12),('skin',.58,.27),('eye',.24,.49),('brow',.78,.12),('blouse',.86,.19),('skirt',.82,.21)]:
        socket(mats[key],'Roughness',rough);socket(mats[key],'Specular IOR Level',spec)
        if key not in ('hair','brow','eye'):socket(mats[key],'Alpha',1)
    bpy.context.preferences.filepaths.save_version=0; bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=str(ART/'PTE002-r03-B.blend'),compress=True)
    obs=list(bpy.context.scene.objects); deps=bpy.context.evaluated_depsgraph_get()
    for o in obs:
        ev=o.evaluated_get(deps); dup=bpy.data.objects.new('Review_'+o.name,bpy.data.meshes.new_from_object(ev,depsgraph=deps));bpy.context.collection.objects.link(dup);dup.matrix_world=o.matrix_world.copy()
    for o in obs:bpy.data.objects.remove(o,do_unlink=True)
    dest=ART/'PTE002-r03-B.glb';bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_animations=False)
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(dest));bpy.context.scene.world=bpy.data.worlds.new('Studio')
    meshes=[o for o in bpy.context.scene.objects if o.type=='MESH'];assert len(meshes)==7
    for o in meshes:
        assert not o.data.validate() and all(o.data.materials[p.material_index] for p in o.data.polygons)
        for m in o.data.materials:
            for n in m.node_tree.nodes:
                if n.type=='TEX_IMAGE':assert n.image and len(n.image.pixels)>0
    tri=sum(len(p.vertices)-2 for o in meshes for p in o.data.polygons);assert tri==43506
    source=Path(__file__).with_name('store_review.py').read_text();node=next(n for n in ast.parse(source).body if isinstance(n,ast.FunctionDef) and n.name=='render')
    env=dict(bpy=bpy,OUT=OUT,Vector=Vector,radians=math.radians,sin=math.sin,cos=math.cos);exec(compile(ast.Module(body=[node],type_ignores=[]),'studio','exec'),env)
    for label,ang,body in [('front',0,False),('three-quarter',40,False),('profile',90,False),('rear',180,False),('body-front',0,True),('body-three-quarter',40,True)]:env['render'](label,ang,.695 if body else 1.252,1.62 if body else .395,not body)
    (OUT/'blender.json').write_text(json.dumps(dict(version=bpy.app.version_string,triangles=tri,meshes=len(meshes),sha256=hashlib.sha256(dest.read_bytes()).hexdigest()),indent=2))

try:run()
except BaseException:
    (OUT/'blender-error.txt').write_text(traceback.format_exc());raise