"""Standalone MPFB -> deform-only rig. Run via Store Blender -b --python."""
import bpy, addon_utils, json, math, os, traceback
from pathlib import Path
from mathutils import Vector, Quaternion
from mathutils.kdtree import KDTree
from math import sin,cos,pi
ROOT=Path(__file__).resolve().parents[3]; AS=ROOT/'assets/characters/pte002'; ART=AS/'body-01'; OUT=ROOT/'docs/evidence/phase-3b/body-01'
V=Vector; ident=Quaternion((1,0,0,0)); Z=V((0,0,1)); X=V((1,0,0))
clips={'Idle':4,'Breathing':4.5,'Walk':1.15,'Run':.74,'TurnLeft':1.2,'TurnRight':1.2,'StartWalk':1.15,'StopWalk':1.15,'SitDown':2,'Seated':4,'StandUp':2,'Typing':2,'Mouse':2.8,'Reading':4,'Monitor':4,'Tablet':3,'Greeting':2.4,'Listening':3,'Nod':1.8,'Talking':3.4,'Explaining':4,'Thinking':4,'Meeting':4,'Presenting':4.5}
seats={'Seated','Typing','Mouse','Monitor','Tablet','Meeting'}

def run():
 bpy.ops.wm.open_mainfile(filepath=str(AS/'revision-03/PTE002-r03-B.blend'));assert addon_utils.enable('bl_ext.user_default.mpfb',default_set=True).VERSION==(2,0,18)
 from bl_ext.user_default.mpfb.services import HumanService,ClothesService
 from bl_ext.user_default.mpfb.entities.clothes.mhclo import Mhclo
 source=list(bpy.context.scene.objects); human=bpy.data.objects['Human'];rig=HumanService.add_builtin_rig(human,'game_engine');rig.name='PTE_Humanoid';bpy.context.view_layer.update()
 bones=rig.data.bones; names=set(b.name for b in bones);ev=human.evaluated_get(bpy.context.evaluated_depsgraph_get());bodygroup=human.vertex_groups['body'].index
 pts=[];weights=[]
 for v in ev.data.vertices:
  if not any(g.group==bodygroup for g in v.groups):continue
  w={human.vertex_groups[g.group].name:g.weight for g in v.groups if human.vertex_groups[g.group].name in names and g.weight>0}
  if w:pts.append(ev.matrix_world@v.co);weights.append(w)
 assert len(pts)>500;kd=KDTree(len(pts));[kd.insert(p,i) for i,p in enumerate(pts)];kd.balance()
 fitted={}
 for part,folder in [('female_elegantsuit01','clothes'),('shoes02','clothes')]:
  ob=bpy.data.objects['Human.'+part];proxy=Mhclo();proxy.load(str(Path(os.environ['TEMP'])/f'pte002-tools/core/{folder}/{part}/{part}.mhclo'));ClothesService.interpolate_weights(human,ob,rig,proxy);bpy.context.view_layer.update();fob=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());ws=[];tree=KDTree(len(fob.data.vertices))
  for v in fob.data.vertices:
   w={ob.vertex_groups[g.group].name:g.weight for g in v.groups if ob.vertex_groups[g.group].name in names and g.weight>0};ws.append(w);tree.insert(fob.matrix_world@v.co,v.index)
  tree.balance();fitted[part]=(tree,ws)
 for o in reversed(source):bpy.data.objects.remove(o,do_unlink=True)
 bpy.ops.import_scene.gltf(filepath=str(ART/'baseline-lossless.glb'));meshes=[o for o in bpy.context.scene.objects if o.type=='MESH'];assert len(meshes)==7
 for o in meshes:
  mat=o.matrix_world.copy();o.parent=rig;o.matrix_world=mat;groups={n:o.vertex_groups.new(name=n) for n in names};hair=any(s and 'long01' in s.name for s in o.data.materials);face=any(any(k in s.name for k in ('high-poly','eyebrow','eyelashes')) for s in o.data.materials if s)
  for v in o.data.vertices:
   p=mat@v.co
   if hair or face:w={'head':1}
   elif any(k in o.name for k in fitted):
    tree,ws=next(pair for k,pair in fitted.items() if k in o.name);_,idx,_=tree.find(p);w=ws[idx] or weights[kd.find(p)[1]]
   else:
    near=kd.find_n(p,4);w={}
    for _,idx,dist in near:
     if near[0][2]<.00003 and idx!=near[0][1]:continue
     for n,f in weights[idx].items():w[n]=w.get(n,0)+f/max(.00001,dist)**2
   top=sorted(w.items(),key=lambda t:-t[1])[:4];total=sum(f for _,f in top)
   for n,f in top:groups[n].add([v.index],f/total,'REPLACE')
  mod=o.modifiers.new('PTE deformation','ARMATURE');mod.object=rig
 pb=rig.pose.bones;rest={b.name:b.matrix_local.to_quaternion() for b in bones};heads={b.name:rig.matrix_world@b.head_local for b in bones};vec={b.name:(b.tail_local-b.head_local) for b in bones}
 scene=bpy.context.scene;scene.render.fps=24;rig.animation_data_create();actions=[]
 for clip,sec in clips.items():
  end=round(sec*24);act=bpy.data.actions.new(clip);rig.animation_data.action=act
  for frame in sorted(set(range(0,end+1,2))|{end}):
   t=frame/end;phase=t*2*pi;wave=sin(phase);smooth=t*t*(3-2*t);sit=smooth if clip=='SitDown' else 1-smooth if clip=='StandUp' else int(clip in seats);gait=clip in ('Walk','Run','StartWalk','StopWalk','TurnLeft','TurnRight');amp=(smooth if clip=='StartWalk' else 1-smooth if clip=='StopWalk' else 1) if gait else 0
   turn=clip.startswith('Turn');stride=(.24 if clip=='Run' else .16)*amp*(.28 if turn else 1);q={};pel=pb['pelvis'];leglen=vec['thigh_l'].length;drop=sit*(leglen*.92)+.016*amp*(.5+.5*cos(phase*2));off=V((.012*wave*amp,.09*sit,-drop));pel.location=rest['pelvis'].inverted()@off;pel.keyframe_insert('location',frame=frame)
   def rotate(n,axis,angle):q[n]=Quaternion(axis,angle)
   rotate('spine_01',X,-.13*sit-.13*sin(pi*sit)-(.028 if clip=='Breathing' else .012)*wave);rotate('spine_03',Z,.045*wave*(1 if gait or clip in ('Talking','Explaining','Meeting','Presenting') else .18));rotate('neck_01',X,-.14 if clip in ('Tablet','Reading','Typing') else .015*wave);rotate('head',X,-.12*(1-cos(phase)) if clip=='Nod' else -.035*(1-cos(phase)) if clip in ('Listening','Meeting') else .015*wave)
   for s,sign in [('l',1),('r',-1)]:
    def nm(n):return n+'_'+s
    th,ca,ft=map(nm,['thigh','calf','foot']);hip=heads[th]+off;ank=heads[ft].copy();ank.y-=stride*wave*sign;ank.z+=max(0,cos(phase)*sign)**2*(.115 if clip=='Run' else .076)*amp;target=ank-hip;L=target.length;axis=target.normalized();a,b=vec[th].length,vec[ca].length;L=min(L,a+b-.00001);k=(L*L+a*a-b*b)/(2*L);forward=V((0,-1,0));bend=(forward-axis*forward.dot(axis)).normalized();upper=axis*k+bend*math.sqrt(max(0,a*a-k*k));q[th]=vec[th].rotation_difference(upper);q[ca]=vec[ca].rotation_difference(axis*L-upper);q[ft]=ident
    gesture=clip in ('Greeting','Talking','Explaining','Presenting','Thinking','Reading') or clip=='Meeting';active=gesture and (s=='r' or clip in ('Reading','Explaining','Presenting'));work=sit if clip in seats|{'SitDown','StandUp'} else 0
    lift=(.65 if active else 0)+.13*wave*active;side=.10+.15*active;front=.12+lift*.55+.27*work-stride*wave*sign*2
    u=V((sign*side,-front,-.95));f=V((sign*(.05+.20*active),-(.22+work*1.5+lift),-.95+work*.95+lift*2.0));
    if clip=='Greeting' and active:u=V((sign*.65,-.30,-.12));f=V((sign*(.18+.2*wave),-.14,.80))
    if clip=='Thinking' and active:f=V((-sign*.32,-.42,.70))
    if clip=='Presenting' and active:u.x+=sign*.48*(.65+.35*wave);f.x+=sign*.44
    if clip=='Reading':u.y-=.18;f=V((-sign*.18,-.57,.27))
    if turn:
     yaw=Quaternion(Z,(1 if clip=='TurnLeft' else -1)*.28*sin(pi*t));u=yaw@u;f=yaw@f
    if clip=='Typing':f.z+=.08*sin(phase*3+sign)
    if work>.98 and clip in ('Typing','Mouse','Monitor','Tablet'):
     sh=heads[nm('upperarm')]+off;goal=V((sign*(.14 if clip!='Mouse' else .19),-.34,.815+.015*sin(phase*3+sign)));d=goal-sh;axis=d.normalized();a,b=vec[nm('upperarm')].length,vec[nm('lowerarm')].length;length=min(d.length,a+b-.001);k=(length**2+a*a-b*b)/(2*length);pole=V((sign*.3,.4,-1));u=axis*k+(pole-axis*pole.dot(axis)).normalized()*math.sqrt(max(0,a*a-k*k));f=axis*length-u
    arm,fore,hand=map(nm,['upperarm','lowerarm','hand']);q[arm]=vec[arm].rotation_difference(u);q[fore]=vec[fore].rotation_difference(f);q[hand]=q[fore]
    for finger in ('thumb','index','middle','ring','pinky'):
     for i in (1,2,3):
      n=nm(f'{finger}_{i:02}');q[n]=q[hand]@Quaternion(X,.075*i+(.12*sin(phase*3+i+sign) if clip=='Typing' else 0))
   # Desired orientations are in armature rest space. Cancel parent rotation exactly once.
   actual={}
   for b in sorted(bones,key=lambda b:len(b.parent_recursive)):
    parent=actual.get(b.parent.name,ident) if b.parent else ident
    actual[b.name]=q.get(b.name,parent);rot=rest[b.name].inverted()@parent.inverted()@actual[b.name]@rest[b.name];bone=pb[b.name];bone.rotation_mode='QUATERNION';bone.rotation_quaternion=rot;bone.keyframe_insert('rotation_quaternion',frame=frame)
  actions.append(act);act.use_fake_user=True;rig.animation_data.action=None
 for p in pb:p.matrix_basis.identity();p.location=(0,0,0);p.rotation_quaternion=ident
 for a in actions:
  tr=rig.animation_data.nla_tracks.new();tr.name=a.name;tr.strips.new(a.name,0,a);tr.mute=True
 scene.frame_set(0);bpy.context.preferences.filepaths.save_version=0;bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=str(ART/'PTE002-body.blend'),compress=True)
 bpy.ops.export_scene.gltf(filepath=str(Path(os.environ['TEMP'])/'pte002-tools/body-raw.glb'),export_format='GLB',export_animations=True,export_animation_mode='ACTIONS',export_frame_range=False,export_skins=True,export_all_influences=False)
 (OUT/'skeleton.json').write_text(json.dumps({b.name:{'parent':b.parent.name if b.parent else None,'head':list(heads[b.name]),'tail':list(rig.matrix_world@b.tail_local)} for b in bones},indent=2));(OUT/'clips.json').write_text(json.dumps(clips,indent=2))
try:run()
except BaseException:(OUT/'author-error.txt').write_text(traceback.format_exc());raise