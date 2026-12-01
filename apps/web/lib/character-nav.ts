import {rooms,seatX} from './office-layout';
export type Point={x:number;z:number};type Block=Point&{w:number;d:number;seat?:string};
export type Destination=Point&{id:string;room:string;dock?:Point;approach?:Point;yaw:number};
export const blocks:Block[]=[],destinations=new Map<string,Destination>();
const radius=.18,step=.2;
for(const r of rooms){const p=(x:number,z:number)=>({x:r.x+x,z:r.z+z});const box=(x:number,z:number,w:number,d:number,seat?:string)=>blocks.push({...p(x,z),w,d,seat});const dest=(id:string,x:number,z:number,yaw=0,side=0)=>{destinations.set(id,{id,room:r.id,...p(x,z),yaw,dock:side?p(x+side,z):undefined});if(side)box(x,z,.75,.80,id)};
 box(-.85,-2.99,6.36,.19);box(-4,0,.13,6.15);box(-2.85,2.98,2.32,.12);dest('door:'+r.id,3.1,r.z<0?2.72:-2.73);
 r.seats.forEach((id,i)=>{const x=seatX(r,i);box(x,.33,2.75,1.33);dest(id,x,-.59,0,i===0?.67:-.67)});
 if(r.id==='ceo'){box(-.12,-.13,3.85,1.33);box(-.12,-1.05,.75,.8);box(3.12,-1.89,.90,.9);box(-2.48,1.55,2.05,1.05);dest('CEO',1.4,-1.22);dest('visitor',2.56,.62)}
 if(r.id==='executive'){box(.6,-1.65,3.2,1.05);box(3.2,-1.9,.68,.68)}
 if(r.id==='marketing'){box(2.89,-1.87,1.89,.85);box(1.83,-1.24,.43,.43);box(3.78,-1.24,.43,.43)}
 if(r.id==='academic'){box(-2.35,-1.87,2.36,.62);box(2.91,-1.76,.82,.82)}
 if(r.id==='technology'){box(2.88,-1.53,1.14,.87)}
 if(r.id==='lounge'){box(-1.72,.16,3.2,1.1);box(2.02,.16,2.6,1.1);box(-.2,1.48,1.44,1.44);box(.26,-1.93,4.75,.91);box(3.08,1.8,.81,.81);dest('coffee',.26,-1.1,Math.PI)}
 if(r.id==='conference'){box(0,.1,4.95,1.88);box(3.2,-1.95,.7,.7);[-1.74,-.58,.58,1.74].forEach((x,i)=>{dest('meeting'+i,x,-1.23,0,-.58);dest('meeting'+(i+4),x,1.43,Math.PI,-.58);destinations.get('meeting'+i)!.approach=p(x-.58,-2.18);destinations.get('meeting'+(i+4))!.approach=p(x-.58,2.37)})}
 if(r.id==='data')for(const z of [-1.28,1])for(let i=0;i<4;i++)box(-2.28+i*1.49,z,1.04,.86);
}
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export function walkable(p:Point,ignore='',people:Point[]=[]){if(!Number.isFinite(p.x+p.z)||Math.abs(p.x)>16.65||Math.abs(p.z)>7.54)return false;
 // No shortcuts across module edges; only the gallery-facing boundary is open.
 if(Math.abs(p.z)>1.5&&!rooms.some(r=>Math.abs(p.x-r.x)<3.86&&Math.abs(p.z-r.z)<3.15))return false;
 return !blocks.some(b=>b.seat!==ignore&&Math.abs(b.x-p.x)<b.w/2+radius&&Math.abs(b.z-p.z)<b.d/2+radius)&&people.every(other=>distance(other,p)>.39)}
export function clear(a:Point,b:Point,people:Point[]=[],ignore=''){const n=Math.max(1,Math.ceil(distance(a,b)/.06));for(let i=0;i<=n;i++)if(!walkable({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n},ignore,people))return false;return true}
// Four-connected grid; every edge, including exact-position connectors, is swept.
const coords=(p:Point)=>Math.round(p.x/step)+86+(Math.round(p.z/step)+40)*174;
const point=(k:number)=>({x:(k%174-86)*step,z:(Math.floor(k/174)-40)*step});
const walkGrid=new Set<number>();for(let k=0;k<174*81;k++)if(walkable(point(k)))walkGrid.add(k);
export function findPath(start:Point,end:Point,people:Point[]=[]):Point[]|null{if(!walkable(start,'',people)||!walkable(end,'',people))return null;if(clear(start,end,people))return [end];
 const links=(p:Point)=>{const k=coords(p);return [k,k-1,k+1,k-174,k+174,k-175,k+175,k-173,k+173].filter(n=>walkGrid.has(n)&&clear(p,point(n),people))};const q=links(start),ends=new Set(links(end)),parents=new Map(q.map(n=>[n,-1]));let at=-1;
 for(let i=0;i<q.length;i++){const k=q[i];if(ends.has(k)){at=k;break}for(const n of [k-1,k+1,k-174,k+174])if(walkGrid.has(n)&&!parents.has(n)&&clear(point(k),point(n),people)){parents.set(n,k);q.push(n)}}if(at===-1)return null;
 const path=[end];while(at!==-1){path.push(point(at));at=parents.get(at)!}path.reverse();const result:Point[]=[];let prev=start;for(let i=0;i<path.length;){let j=i;while(j+1<path.length&&clear(prev,path[j+1],people))j++;result.push(path[j]);prev=path[j];i=j+1}return result}