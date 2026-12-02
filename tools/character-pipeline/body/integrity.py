"""Python standard library: verify the delivered runtime skin and inverse binds."""
import json, struct, math
from pathlib import Path
root=Path(__file__).resolve().parents[3];p=root/'assets/characters/pte002/body-01/PTE002-body.glb';raw=p.read_bytes();end=20+struct.unpack_from('<I',raw,12)[0];j=json.loads(raw[20:end]);buf=raw[end+8:]
def values(idx):
 a=j['accessors'][idx];v=j['bufferViews'][a['bufferView']];fmt={5121:'B',5123:'H',5125:'I',5126:'f'}[a['componentType']];width={'SCALAR':1,'VEC4':4,'MAT4':16}[a['type']];form='<'+fmt*width;stride=v.get('byteStride',struct.calcsize(form));off=v.get('byteOffset',0)+a.get('byteOffset',0)
 for i in range(a['count']):yield struct.unpack_from(form,buf,off+i*stride)
assert len(j['skins'])==1;skin=j['skins'][0];assert len(set(skin['joints']))==53;assert all(math.isfinite(x) for m in values(skin['inverseBindMatrices']) for x in m)
vertices=tris=0
for m in j['meshes']:
 for prim in m['primitives']:
  a=prim['attributes'];tris+=j['accessors'][prim['indices']]['count']//3
  for w,ids in zip(values(a['WEIGHTS_0']),values(a['JOINTS_0'])):
   assert abs(sum(w)-1)<.001 and min(w)>=0 and max(ids)<53;vertices+=1
assert tris==43506 and len(j['materials'])==8 and len(j['images'])==9 and len(j['animations'])==24
report=dict(verticesChecked=vertices,triangles=tris,bytes=len(raw),skins=1,joints=53,clips=24);print(report);(root/'docs/evidence/phase-3b/body-01/integrity.json').write_text(json.dumps(report,indent=2))