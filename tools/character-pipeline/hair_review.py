"""Store Blender --background --factory-startup --python hair_review.py -- A (or B/C)."""
import ast
import hashlib
import json
import math
import os
import struct
import sys
import traceback
from pathlib import Path

import addon_utils
import bpy

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'assets/characters/pte002'
BASE = ART / 'Khanh-Linh.blend'
ART = ART / 'revision-02'
OUT = ROOT / 'docs/evidence/phase-3b/khanh-linh/revision-02'
variant = sys.argv[-1]
assert variant in ('A', 'B', 'C')
OUT = OUT / variant
for folder in (ART, OUT): folder.mkdir(parents=True, exist_ok=True)
stem = f'PTE002-r02-{variant}'


def render_views():
    # Use the checkpoint's studio function without executing its authoring entry point.
    src = Path(__file__).with_name('store_review.py').read_text()
    node = next(n for n in ast.parse(src).body if isinstance(n, ast.FunctionDef) and n.name == 'render')
    from mathutils import Vector
    studio = dict(bpy=bpy, OUT=OUT, Vector=Vector, radians=math.radians, sin=math.sin, cos=math.cos)
    exec(compile(ast.Module(body=[node], type_ignores=[]), 'checkpoint_studio', 'exec'), studio)
    for label, angle, portrait in [('front',0,True),('three-quarter',40,True),('profile',90,True),
                                   ('body-front',0,False),('body-three-quarter',40,False),('back',180,False)]:
        studio['render'](label, angle, 1.252 if portrait else .695, .395 if portrait else 1.62, portrait)


def geometry_digest(ob):
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    h = hashlib.sha256()
    for v in ev.data.vertices: h.update(struct.pack('<3f', *(ev.matrix_world @ v.co)))
    for p in ev.data.polygons: h.update(struct.pack('<'+'I'*len(p.vertices), *p.vertices))
    return h.hexdigest()


def run():
    bpy.ops.wm.open_mainfile(filepath=str(BASE))
    assert addon_utils.enable('bl_ext.user_default.mpfb',default_set=True).VERSION == (2,0,18)
    from bl_ext.user_default.mpfb.services import HumanService as H
    old = bpy.data.objects['Human.bob01']; body = bpy.data.objects['Human']
    fixed = {o.name:geometry_digest(o) for o in bpy.context.scene.objects if o != old}
    bpy.data.objects.remove(old,do_unlink=True)
    f = Path(os.environ['TEMP'])/'pte002-tools/core/hair/long01/long01.mhclo'
    assert 'released as CC0' in f.read_text(encoding='utf8')
    fitted = H.add_mhclo_asset(str(f),body,asset_type='Hair',material_type='GAMEENGINE',subdiv_levels=0)
    deps = bpy.context.evaluated_depsgraph_get(); ev = fitted.evaluated_get(deps)
    mesh = bpy.data.meshes.new_from_object(ev,depsgraph=deps); mesh.transform(ev.matrix_world)
    hair = bpy.data.objects.new('Hair_'+variant,mesh); bpy.context.collection.objects.link(hair)
    bpy.data.objects.remove(fitted,do_unlink=True)
    for v in mesh.vertices:
        x,y,z = v.co; side = 1 if x>=0 else -1
        t = max(0,min(1,(1.295-z)/.53)); crown=max(0,min(1,(z-1.295)/.085))
        # Keep the fitted temple envelope; shorten lengths while preserving UV strand flow.
        z += t*.367
        # Move the lower back curtain clear of the upright collar.
        y += t*.006 - .038*math.sin(t*math.pi*.86)
        if variant=='B':
            # Rotate around the cranial centre rather than translating the cap off the scalp.
            a=.20*crown; dz=z-1.285
            x,z=x*math.cos(a)+dz*math.sin(a),1.285+dz*math.cos(a)-x*math.sin(a)+.003*crown
            z += t*(.028*max(0,min(1,(-y+.04)/.13)) + .008*math.sin(x*68))
            x += side*.009*math.sin(t*math.pi*1.4)
        if variant=='C':
            phase=t*math.pi*3.1 + y*13
            x += side*.015*math.sin(phase)*min(1,t*4)
            y += .012*math.cos(phase)*min(1,t*4)
            z += .009*t*math.cos(x*50)
        v.co=(x,y,z)
    for poly in mesh.polygons: poly.use_smooth=True
    sub=hair.modifiers.new('Soft strand contours','SUBSURF'); sub.levels=1; sub.render_levels=1
    # Bake the color tint into a packed copy; retain strand detail and unmodified alpha.
    import numpy as np
    mat=mesh.materials[0]; node=next(n for n in mat.node_tree.nodes if n.type=='TEX_IMAGE' and n.image)
    image=node.image; data=np.empty(len(image.pixels),dtype=np.float32); image.pixels.foreach_get(data)
    rgba=data.reshape(-1,4); lum=rgba[:,:3] @ np.array([.2126,.7152,.0722]); rgba[:,:3]=lum[:,None]*[.57,.53,.51]
    image.pixels.foreach_set(data); image.update(); image.pack()
    bsdf=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); bsdf.inputs['Roughness'].default_value=.53
    bsdf.inputs['Specular IOR Level'].default_value=.23
    bpy.context.view_layer.update()
    assert all(geometry_digest(bpy.data.objects[n])==h for n,h in fixed.items()), 'Non-hair geometry changed'
    bpy.context.preferences.filepaths.save_version=0; bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(ART/(stem+'.blend')),compress=True)
    originals=list(bpy.context.scene.objects); deps=bpy.context.evaluated_depsgraph_get()
    for ob in originals:
        ev=ob.evaluated_get(deps); new=bpy.data.objects.new('Review_'+ob.name,bpy.data.meshes.new_from_object(ev,depsgraph=deps))
        bpy.context.collection.objects.link(new); new.matrix_world=ob.matrix_world.copy()
    for ob in originals: bpy.data.objects.remove(ob,do_unlink=True)
    glb=ART/(stem+'.glb'); bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',export_animations=False)
    raw=glb.read_bytes(); length=struct.unpack_from('<I',raw,12)[0]; doc=json.loads(raw[20:20+length]); assert all('bufferView' in img for img in doc['images'])
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(glb)); bpy.context.scene.world=bpy.data.worlds.new('Neutral studio')
    obs=[o for o in bpy.context.scene.objects if o.type=='MESH']; assert len(obs)==7
    for o in obs:
        assert o.data.polygons and not o.data.validate() and all(o.data.materials[p.material_index] for p in o.data.polygons)
    for o in obs:
        for m in o.data.materials:
            for n in m.node_tree.nodes:
                if n.type=='TEX_IMAGE': assert n.image and len(n.image.pixels)>0, m.name
    tri=sum(len(p.vertices)-2 for o in obs for p in o.data.polygons)
    render_views()
    (OUT/'verification.json').write_text(json.dumps(dict(variant=variant,meshes=len(obs),triangles=tri,delta=tri-35548,bytes=len(raw),
        embedded_images=len(doc['images']),materials=[m['name'] for m in doc['materials']],unchanged_evaluated_geometry=fixed,
        glb_sha256=hashlib.sha256(raw).hexdigest()),indent=2))


try: run()
except BaseException:
    (OUT/'error.txt').write_text(traceback.format_exc()); raise