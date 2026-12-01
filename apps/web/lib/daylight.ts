type V=[number,number,number];
export const shots:{label:string;eye:V;aim:V;fov:number}[]=[
 {label:'Cổng chính',eye:[5,1.68,24],aim:[-1,2.75,10],fov:55},
 {label:'Quầy tiếp đón',eye:[-1.5,1.65,11.2],aim:[-6.5,1.7,3.1],fov:55},
 {label:'Đại sảnh ánh sáng',eye:[1.2,1.64,11],aim:[2.6,2.6,-11],fov:62},
 {label:'Lối vào phòng CEO',eye:[.5,1.67,1.2],aim:[-6.7,1.68,-3.4],fov:57},
 {label:'Bàn làm việc CEO',eye:[-4.4,1.58,-6.9],aim:[-8.4,1.38,-11.9],fov:57},
 {label:'Không gian làm việc',eye:[3.8,1.65,1.3],aim:[8.4,1.48,-7.7],fov:58},
 {label:'Tổng quan kiến trúc',eye:[28,26,34],aim:[0,0,.6],fov:48},
 {label:'Đi bộ tự do',eye:[1.5,1.65,4.6],aim:[-1,1.65,-6],fov:62}];
export const benches=[-4,-9], seats=[-1.3,1.3];
export function canWalk(x:number,z:number){if(!Number.isFinite(x+z)||Math.abs(x)>13.5||z>26||z< -13.55)return false;
 const hit=(cx:number,cz:number,w:number,d:number)=>Math.abs(x-cx)<w/2+.28&&Math.abs(z-cz)<d/2+.28;
 if(Math.abs(z-14)<.34&&Math.abs(x)>1.65)return false;
 if(hit(-7,6,5.2,1.25)||hit(-7,3,8,.45)||hit(-7.8,-10.4,3,1.45)||hit(-7.8,-12.05,1,1))return false;
 if(hit(-2,-8.5,.16,11)||hit(-10.5,-3,7,.15)||hit(-3.5,-3,3,.15))return false;
 if(benches.some(v=>hit(8,v,5.8,3.8))||hit(-11,-7,3.2,2.8)||hit(8,7,4.2,2.6))return false;return true}