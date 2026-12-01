export interface Room {id:string;label:string;english:string;code:string;x:number;z:number;wall:string;seats:string[];asset?:`/office-assets/${string}.glb`}
export const rooms:Room[]=[
 {id:'ceo',label:'Văn phòng CEO',english:'Founder’s suite',code:'01',x:-12.6,z:-4.6,wall:'#52453e',seats:[]},
 {id:'executive',label:'Văn phòng điều hành',english:'Executive office',code:'02',x:-4.2,z:-4.6,wall:'#425056',seats:['PTE001','PTE002']},
 {id:'marketing',label:'Studio Marketing',english:'Marketing studio',code:'03',x:4.2,z:-4.6,wall:'#664c4b',seats:['PTE003','PTE004']},
 {id:'academic',label:'Phòng nghiên cứu',english:'Academic & research',code:'04',x:12.6,z:-4.6,wall:'#4b5950',seats:['PTE005']},
 {id:'lounge',label:'Lounge & Coffee Bar',english:'The coffee gallery',code:'07',x:-12.6,z:4.6,wall:'#635549',seats:[]},
 {id:'conference',label:'Phòng hội nghị',english:'Conference room',code:'06',x:-4.2,z:4.6,wall:'#414e56',seats:[]},
 {id:'technology',label:'Phòng công nghệ',english:'Technology lab',code:'05',x:4.2,z:4.6,wall:'#394d58',seats:['PTE006']},
 {id:'data',label:'Trung tâm dữ liệu',english:'AI data center',code:'08',x:12.6,z:4.6,wall:'#394951',seats:[]}
];
export const seatX=(r:Room,index:number)=>r.seats.length===2?(index?1.85:-1.85):0;