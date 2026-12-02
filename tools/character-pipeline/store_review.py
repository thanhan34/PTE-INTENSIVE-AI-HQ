"""Run in a factory-startup background Blender session; see the PTE002 handoff."""
import os, sys, json, traceback
from pathlib import Path
from math import radians, sin, cos
import bpy, addon_utils
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'assets/characters/pte002'
OUT = ROOT / 'docs/evidence/phase-3b/khanh-linh'
CACHE = Path(os.environ['TEMP']) / 'pte002-tools'
CORE = CACHE / 'core'
GATE = '--portrait' not in sys.argv
OUT.mkdir(parents=True, exist_ok=True)
LOG = OUT / ('environment.json' if GATE else 'authoring.json')
report = {'blender': bpy.app.version_string, 'python': sys.version.split()[0], 'background': bpy.app.background, 'completed': []}

def mark(name):
    report['completed'].append(name)
    LOG.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf8')

def clear():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)

def render(name, angle, z, size, face=True):
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'; scene.cycles.samples = 8; scene.cycles.use_denoising = True
    scene.world.color = (.35, .35, .35)
    scene.render.resolution_x = 640 if face else 480
    scene.render.resolution_y = 640; scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    focal = Vector((0, -.025, z)); camera_pos = focal + Vector((3*sin(radians(angle)), -3*cos(radians(angle)), .015))
    bpy.ops.object.camera_add(location=camera_pos); cam = bpy.context.object; scene.camera = cam
    cam.rotation_euler = (focal-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.type = 'ORTHO'; cam.data.ortho_scale = size
    lamps=[]
    for xyz, power, radius in [((-2,-3,3),225,2.5),((2,-2,2),140,2),((0,2,3),180,2)]:
        bpy.ops.object.light_add(type='AREA', location=xyz); light=bpy.context.object; lamps.append(light)
        light.data.energy=power; light.data.shape='DISK'; light.data.size=radius
        light.rotation_euler=(focal-light.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(OUT/(name+'.png')); bpy.ops.render.render(write_still=True)
    for ob in [cam,*lamps]: bpy.data.objects.remove(ob,do_unlink=True)

def run():
    assert bpy.app.background
    mod=addon_utils.enable('bl_ext.user_default.mpfb',default_set=True)
    assert mod and mod.VERSION==(2,0,18)
    from bl_ext.user_default.mpfb.services import HumanService as H, TargetService as T, LocationService as L
    report['mpfb']=list(mod.VERSION); mark('MPFB registered')
    clear(); cfg=T.get_default_macro_info_dict()
    cfg.update(gender=0,age=.36,weight=.45,height=.46,muscle=.38,proportions=.55,race={'asian':.82,'caucasian':.14,'african':.04})
    body=H.create_human(macro_detail_dict=cfg); assert len(body.data.vertices)>1000
    mark('human mesh generated')
    if not GATE:
        for filename,weight in [('head-oval',.32),('chin-width-decr',.19),('nose-width2-incr',.09),('l-eye-height2-incr',.10),('r-eye-height2-incr',.08)]:
            f=next(Path(L.get_mpfb_data('targets')).rglob(filename+'.target.gz')); T.load_target(body,str(f),weight=weight)
    skin=next(CORE.rglob('young_asian_female.mhmat')); H.set_character_skin(str(skin), body, skin_type='GAMEENGINE')
    mark('CC0 skin loaded')
    parts=[('high-poly','Eyes'),('eyebrow006','Eyebrows'),('eyelashes01','Eyelashes'),('bob01','Hair'),('female_elegantsuit01','Clothes'),('shoes02','Clothes')]
    if not GATE:
        for part,kind in parts:
            f=next(CORE.rglob(part+'.mhclo')); ob=H.add_mhclo_asset(str(f),body,asset_type=kind,material_type='GAMEENGINE',subdiv_levels=0)
            assert ob and ob.type=='MESH',part
            if part=='female_elegantsuit01':
                # The shirt and skirt are separate connected islands in this fitted asset.
                mesh=ob.data; parent=list(range(len(mesh.vertices)))
                def root(i):
                    while parent[i]!=i: parent[i]=parent[parent[i]]; i=parent[i]
                    return i
                for edge in mesh.edges:
                    a,b=edge.vertices; parent[root(a)]=root(b)
                tops={}; zs=[v.co.z for v in mesh.vertices]; split=min(zs)+.60*(max(zs)-min(zs))
                for i,z in enumerate(zs): tops[root(i)]=max(tops.get(root(i),z),z)
                blouse=ob.active_material.copy(); blouse.name='Ivory cotton blouse'; mesh.materials.append(blouse)
                sock=next(n for n in blouse.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color']
                for link in list(sock.links): blouse.node_tree.links.remove(link)
                sock.default_value=(.84,.85,.82,1)
                for p in mesh.polygons:
                    if tops[root(p.vertices[0])]>split:p.material_index=len(mesh.materials)-1
        mark('wardrobe, eyes, brows, lashes and hair fitted'); ART.mkdir(parents=True,exist_ok=True)
    bpy.context.view_layer.update(); deps=bpy.context.evaluated_depsgraph_get()
    # Freeze evaluated fittings, masks and identity into export meshes, not the editable source.
    for ob in bpy.context.scene.objects:
        if ob.type=='MESH':
            for p in ob.data.polygons: p.use_smooth=True
    if not GATE:
        bpy.ops.file.pack_all(); bpy.context.preferences.filepaths.save_version=0
        bpy.ops.wm.save_as_mainfile(filepath=str(ART/'Khanh-Linh.blend'),compress=True)
    originals=[ob for ob in bpy.context.scene.objects if ob.type=='MESH']; exports=[]
    for ob in originals:
        ev=ob.evaluated_get(deps); mesh=bpy.data.meshes.new_from_object(ev,depsgraph=deps); obj=bpy.data.objects.new('Studio_'+ob.name,mesh)
        bpy.context.collection.objects.link(obj); obj.matrix_world=ob.matrix_world.copy(); exports.append(obj)
    for ob in originals: bpy.data.objects.remove(ob,do_unlink=True)
    bpy.context.view_layer.update()
    h=max((ob.matrix_world@Vector(v)).z for ob in exports for v in ob.bound_box); report['height_m']=h
    dest=(CACHE/'acceptance.glb') if GATE else ART/'Khanh-Linh.glb'
    bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
    report['glb_bytes']=dest.stat().st_size;mark('GLB exported')
    if not GATE: render('source-front',0,h-.134,.39)
    clear(); bpy.ops.import_scene.gltf(filepath=str(dest)); meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']; assert meshes and all(len(o.data.polygons)>0 for o in meshes)
    report['meshes']=len(meshes);report['triangles']=sum(len(p.vertices)-2 for o in meshes for p in o.data.polygons);mark('GLB re-imported')
    if GATE: render('environment-smoke',0,h-.14,.45)
    else:
        for name,a in [('front',0),('three-quarter',40),('profile',90)]:render(name,a,h-.134,.39)
        render('wardrobe-front',0,h*.5,h*1.17,False)
    mark('studio render complete')

try: run()
except BaseException:
    report['error']=traceback.format_exc();mark('failed');raise