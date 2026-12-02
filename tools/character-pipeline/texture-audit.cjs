const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),sharp=require('sharp');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'docs/evidence/phase-3b/khanh-linh/revision-03');
(async()=>{let report={};for(const [key,rev] of [['before','02'],['after','03']]){
 const b=fs.readFileSync(path.join(root,`assets/characters/pte002/revision-${rev}/PTE002-r${rev}-B.glb`));const end=20+b.readUInt32LE(12),j=JSON.parse(b.subarray(20,end)),images=[];
 for(const im of j.images){const v=j.bufferViews[im.bufferView],start=end+8+(v.byteOffset||0),p=b.subarray(start,start+v.byteLength),m=await sharp(p).metadata(),z=await sharp(p).png({compressionLevel:9,adaptiveFiltering:true}).toBuffer();
 const pixels=await sharp(p).raw().toBuffer();images.push({name:im.name,width:m.width,height:m.height,bytes:p.length,sha256:crypto.createHash('sha256').update(p).digest('hex'),trialBytes:z.length,identicalPixels:pixels.equals(await sharp(z).raw().toBuffer())});}
 report[key]={bytes:b.length,meshes:j.meshes.length,materials:j.materials.length,images};}
 fs.writeFileSync(path.join(out,'textures.json'),JSON.stringify(report,null,2));for(const [k,v] of Object.entries(report))console.log(k,v.bytes,v.images.length,'unique',new Set(v.images.map(i=>i.sha256)).size,'lossless savings',v.images.reduce((t,i)=>t+(i.identicalPixels?Math.max(0,i.bytes-i.trialBytes):0),0));
})().catch(e=>{console.error(e);process.exitCode=1});