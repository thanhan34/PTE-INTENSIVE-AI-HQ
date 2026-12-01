import * as T from 'three';
import {employees} from '@hq/domain';
import {canvasMap,type Library} from './materials';
import {seatX,type Room} from '../../lib/office-layout';

// Batch furniture by geometry/material; retain picking metadata per instance.
export function interior(lib:Library,r:Room){
 const root=new T.Group(),own:T.Material[]=[],maps:T.Texture[]=[],plane=new T.PlaneGeometry();
 const batches=new Map<string,{g:T.BufferGeometry;m:T.Material;items:{matrix:T.Matrix4;color:T.Color;seat:string}[]}>();let seat='';
 function part(x:number,y:number,z:number,w:number,h:number,d:number,color:string,mat:keyof Library['mats']='matte',geo:keyof Library['geos']='box',ry=0,rz=0,rx=0){const key=geo+mat;if(!batches.has(key))batches.set(key,{g:lib.geos[geo],m:lib.mats[mat],items:[]});batches.get(key)!.items.push({matrix:new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d)),color:new T.Color(color),seat});}
 const metal='#647079',dark='#2b343c',warm='#ff9754',cream='#dbd1ba';
 function sign(text:string,x:number,y:number,z:number,w:number,h:number,style='label',sub=''){
  const map=canvasMap(768,Math.max(64,Math.round(768*h/w)),c=>{const H=c.canvas.height;c.fillStyle=style==='poster'?'#d2b89e':'#192329';c.fillRect(0,0,768,H);c.fillStyle=style==='poster'?'#543d37':'#e6dfd1';c.font=`600 ${Math.min(99,H*(sub ? .34 : .56))}px Segoe UI, sans-serif`;c.textBaseline='middle';c.fillText(text,34,H*(sub ? .41 : .5),700);if(sub){c.fillStyle=style==='poster'?'#714d41':'#e79a66';c.font=`${Math.min(48,H*.16)}px Consolas, monospace`;c.fillText(sub,36,H*.73,690)}if(style==='screen'){for(let i=0;i<18;i++){c.fillStyle=i%3?'#729897':'#cb8c64';const v=H*(.08+(1+Math.sin(i*2))*.13);c.fillRect(430+i*16,H-v-12,9,v)}}});
  const m=new T.MeshBasicMaterial({map,toneMapped:false});own.push(m);maps.push(map);const mesh=new T.Mesh(plane,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,1);mesh.userData.seat=seat;root.add(mesh);
 }
 function plant(x:number,z:number,k=1){part(x,.32*k,z,.64*k,.64*k,.64*k,'#aca899','matte','tube');part(x,.88*k,z,.07*k,1.1*k,.07*k,'#5d5740','wood','tube');for(let i=0;i<13;i++){const a=i*2.4,rad=.22*k;part(x+Math.sin(a)*rad,(1.04+i%3*.18)*k,z+Math.cos(a)*rad,.25*k,.84*k,.13*k,i%2?'#52775a':'#829261','plant','leaf',a,0,.63)}}
 function chair(x:number,z:number,dir=1,executive=false){const c=executive?'#815744':'#58626a';part(x,.16,z,.65,.10,.65,metal,'metal','tube');part(x,.36,z,.12,.45,.12,metal,'metal','tube');part(x,.56,z,.74,.18,.72,c,'leather','soft');part(x,1,z-.33*dir,.74,executive?.94:.67,.15,c,'leather','soft',0,0,-.12*dir);for(const d of [-1,1])part(x+d*.38,.78,z,.07,.08,.47,metal,'metal','soft')}
 function desk(x:number,z:number,id:string){seat=id;const ceo=id==='CEO',w=ceo?3.85:2.75;
  part(x,.97,z,w,.18,1.33,ceo?'#f1cfac':'#e7cead','wood','soft');for(const dx of [-1,1])part(x+dx*(w/2-.32),.49,z,.27,.89,1.07,dark,'metal','soft');if(ceo)part(x,.61,z+.44,w-.64,.53,.10,'#81644f','wood');chair(x,z-.92,1,ceo);
  part(x,1.22,z-.12,.13,.4,.12,metal,'metal');part(x,1.56,z-.18,1.23,.68,.075,dark,'metal','soft');sign(ceo?'EXECUTIVE':'STUDIO',x,1.56,z-.136,1.13,.56,'screen',ceo?'FOUNDER':'SANDBOX');part(x,1.08,z+.22,.71,.035,.24,'#465058','metal','soft');part(x+.51,1.09,z+.22,.12,.07,.18,cream,'matte','orb');part(x,.997,z+.682,ceo?2.54:2.12,.27,.05,metal,'metal');sign(ceo?'AN ĐOÀN — FOUNDER & CEO':employees.find(e=>e.id===id)!.name,x,1.01,z+.715,ceo?2.5:2.06,.24,'label');
  const socket=new T.Object3D();socket.name=ceo?'founder-seat':`character-socket:${id}`;socket.position.set(x,.65,z-.9);root.add(socket);seat='';}
 function sofa(x:number,z:number,w:number,c:string){part(x,.32,z,w,.49,.88,c,'leather','soft');part(x,.69,z-.42,w,.62,.23,c,'leather','soft');for(const dx of [-1,1])part(x+dx*(w/2-.1),.57,z,.2,.45,.9,c,'leather','soft');for(let i=-1;i<=1;i++)part(x+i*w*.28,.58,z,w*.26,.15,.72,c,'leather','soft')}
 // Open portals at the gallery edge. South-row backdrops are split around a door.
 part(0,-.14,0,8.24,.30,6.34,'#444b50','metal','soft');part(0,.035,0,8.13,.09,6.23,'#ffffff','stone');
 for(let i=-3;i<4;i++)part(i*1.13,.085,0,.014,.006,6.1,'#656963','metal');for(const z of [-1.62,0,1.62])part(0,.085,z,8,.006,.014,'#666962','metal');
 part(-.85,1.43,-2.99,6.36,2.75,.15,r.wall);part(-.85,2.84,-2.99,6.44,.11,.23,metal,'metal');part(-.85,2.67,-2.88,6.1,.035,.06,warm,'light');
 for(let i=0;i<13;i++)part(-3.9+i*.105,1.4,-2.84,.045,2.57,.10,'#b08a69','wood');
 // Panoramic side glazing with mullions and a low graphite sill.
 part(-4,1.43,0,.055,2.6,6.04,'#ffffff','glass');part(-4,.18,0,.13,.24,6.14,metal,'metal');part(-4,2.77,0,.10,.08,6.1,metal,'metal');for(const z of [-3,-1,1,3])part(-4,1.42,z,.09,2.76,.075,metal,'metal');
 sign(r.english.toUpperCase(),-.35,2.23,-2.88,4.65,.67,'label',`PTE INTENSIVE   /   SUITE ${r.code}`);
 part(-2.85,.32,2.98,2.32,.52,.10,'#343f43','metal');sign(`${r.code}  /  ${r.label}`,-2.85,.34,3.04,2.28,.38);
 if(r.id==='ceo'){desk(-.12,-.13,'CEO');plant(3.12,-1.89,1.35);sofa(-2.48,1.55,2.05,'#ac927b');sign('PTE INTENSIVE',-.35,2.24,-2.855,4.72,.72,'label','OFFICE OF THE FOUNDER');}
 for(const [i,id] of r.seats.entries())desk(seatX(r,i),.33,id);
 if(r.id==='marketing'){for(let i=0;i<3;i++)sign(['FORM','STORY','COLOUR'][i],-1.68+i*1.24,1.12,-2.87,1.1,1.22,'poster',`EDITION / 0${i+1}`);
  // A small portrait set: seamless paper on a metal carrier and two diffusers.
  part(2.89,1.37,-2.04,1.57,2.48,.05,'#ba9279');part(2.89,.11,-1.65,1.57,.045,.84,'#ba9279');part(2.89,2.62,-2.04,1.88,.09,.09,metal,'metal','soft');
  for(const x of [1.83,3.78]){part(x,.83,-1.24,.045,1.54,.045,metal,'metal','tube');part(x,.14,-1.24,.43,.06,.43,dark,'metal','tube');part(x,1.86,-1.24,.56,.46,.22,dark,'leather','soft');part(x,1.86,-1.115,.53,.43,.03,'#efd6b9','light','soft')}
 }
 if(r.id==='executive'){sofa(.6,-1.65,3.2,'#939486');plant(3.2,-1.9);}
 if(r.id==='academic'){for(let s=0;s<3;s++){part(-2.35,.48+s*.55,-1.87,2.36,.09,.59,'#d3ba95','wood');for(let i=0;i<10;i++)part(-3.36+i*.2,.72+s*.55,-1.87,.13,.39+(i%3)*.04,.36,['#78968c','#bdac8d','#646e76'][i%3],'matte','box',0,.035*(i%3))}plant(2.91,-1.76,1.22);}
 if(r.id==='technology'){sign('SYSTEM MAP',-.4,1.21,-2.87,3.8,1.13,'screen','LAB   /   OFFLINE');part(2.88,.7,-1.53,1.12,1.28,.81,metal,'metal','soft');for(let i=0;i<6;i++)part(2.88,.3+i*.16,-1.11,.92,.05,.035,dark);}
 if(r.id==='conference'){part(0,1.02,.1,4.95,.22,1.88,'#d7b08b','wood','soft');for(const x of [-1.56,1.56])part(x,.53,.1,.5,.94,1.23,metal,'metal','soft');part(0,1.138,.1,3.5,.012,.11,metal,'metal');for(const x of [-1.74,-.58,.58,1.74]){chair(x,-1.23);chair(x,1.43,-1)}sign('PTE INTENSIVE',-.4,1.18,-2.88,3.8,1.25,'screen','BOARDROOM   /   PRESENTATION');plant(3.2,-1.95);}
 if(r.id==='lounge'){sofa(-1.72,.16,3.2,'#c1ab8d');sofa(2.02,.16,2.6,'#aea283');part(-.2,.49,1.48,1.41,.16,1.41,cream,'matte','tube');part(-.2,.24,1.48,.47,.43,.47,metal,'metal','tube');part(.26,.62,-1.93,4.65,1.15,.77,'#d0b191','wood','soft');part(.26,1.24,-1.93,4.75,.10,.9,'#ffffff','stone');part(.85,1.6,-1.98,.78,.64,.49,metal,'metal','soft');for(const x of [-1,-.65,-.3])part(x,1.4,-1.86,.19,.23,.19,cream,'matte','tube');plant(3.08,1.8,1.18);}
 if(r.id==='data'){for(const z of [-1.28,1])for(let k=0;k<4;k++){const x=-2.28+k*1.49;part(x,1.12,z,1.03,2.05,.82,'#343f49','metal','soft');for(let i=0;i<10;i++){part(x,.27+i*.181,z+.418,.86,.134,.03,'#151c22');part(x-.29,.27+i*.181,z+.439,.052,.037,.016,i%4?'#82bcad':warm,'light');part(x+.09,.27+i*.181,z+.442,.39,.022,.014,'#727e86','metal')}}}
 for(const {g,m,items} of batches.values()){const mesh=new T.InstancedMesh(g,m,items.length);items.forEach((a,i)=>{mesh.setMatrixAt(i,a.matrix);mesh.setColorAt(i,a.color)});mesh.userData.seats=items.map(a=>a.seat);mesh.castShadow=m!==lib.mats.glass&&m!==lib.mats.light;mesh.receiveShadow=mesh.castShadow;root.add(mesh)}
 return {root,dispose(){root.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()});own.forEach(m=>m.dispose());maps.forEach(t=>t.dispose());plane.dispose()}};
}