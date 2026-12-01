import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export function canvasMap(w:number,h:number,paint:(ctx:CanvasRenderingContext2D)=>void){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d')!;paint(ctx);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
export function resources(){let seed=71;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const marble=canvasMap(512,512,c=>{const im=c.createImageData(512,512);for(let y=0;y<512;y++)for(let x=0;x<512;x++){const v=x*.027+y*.016+.9*Math.sin(y*.039+x*.015)+.38*Math.sin(x*.072-y*.051)+.09*Math.sin(y*.19);const line=Math.pow(1-Math.abs(Math.sin(v)),18);const base=32+7*Math.cos(v)+line*48+random()*5;const i=(y*512+x)*4;im.data.set([base,base+2,base+3,255],i)}c.putImageData(im,0,0)});
 const wood=canvasMap(256,128,c=>{c.fillStyle='#aa8061';c.fillRect(0,0,256,128);for(let i=0;i<360;i++){c.strokeStyle=`rgba(57,31,18,${random()*.23})`;const y=random()*128;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(54,y+random()*5,150,y-2,256,y+1);c.stroke()}});
 const std=(roughness:number,metalness=0)=>new T.MeshStandardMaterial({roughness,metalness});
 const mats={stone:new T.MeshStandardMaterial({map:marble,roughness:.24,metalness:.13}),wood:new T.MeshStandardMaterial({map:wood,roughness:.43}),matte:std(.76),metal:std(.33,.56),leather:std(.53,.04),glass:new T.MeshPhysicalMaterial({color:'#a4ced3',transparent:true,opacity:.19,depthWrite:false,roughness:.1,metalness:.18,side:T.DoubleSide}),light:new T.MeshBasicMaterial({toneMapped:false}),plant:std(.62)};
 const geos={box:new T.BoxGeometry(),soft:new RoundedBoxGeometry(1,1,1,2,.12),tube:new T.CylinderGeometry(.5,.5,1,24),orb:new T.SphereGeometry(.5,14,10),leaf:new T.SphereGeometry(.5,8,5)};
 return {mats,geos,dispose(){Object.values(mats).forEach(m=>m.dispose());Object.values(geos).forEach(g=>g.dispose());wood.dispose();marble.dispose()}};
}
export type Library=ReturnType<typeof resources>;