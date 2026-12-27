import {test} from 'node:test';
import assert from 'node:assert/strict';
import {proposeMemory,changeMemory,retrieveMemory,resolveMemory,memoryStatus,type MemoryRecord} from './memory-preview.ts';
import {createDemoTask,advanceDemoTask,type Action,type DemoTask} from './task-preview.ts';
const at='2026-12-27T00:00:00Z', later='2026-12-28T00:00:00Z';
const agent='PTE002' as const;
const make=(id:string,text:string,kind:MemoryRecord['kind']='fact',rows:MemoryRecord[]=[])=>proposeMemory(rows,{id,agent,text,kind,at});
const approve=(rows:MemoryRecord[],m:MemoryRecord)=>changeMemory(rows,m.agent,m,'approve',at);
test('unapproved memory invisible; retrieval isolated by employee',()=>{
 const m=make('a','Sổ tay màu xanh');
 assert.deepEqual(retrieveMemory([m],agent,'sổ tay',at),[]);
 const active=approve([m],m);
 assert.equal(retrieveMemory(active,agent,'sổ tay',at)[0].text,m.text);
 assert.deepEqual(retrieveMemory(active,'PTE003','sổ tay',at),[]);
 assert.throws(()=>changeMemory(active,'PTE003',{id:'a',version:2},'revoke',at),/MEMORY_NOT_FOUND/);
});
test('memory selection ranks instructions first, matches Vietnamese, bounded and independent of ordering',()=>{
 const rows=[make('b','Sổ tay màu xanh'),make('a','Sổ tay màu đỏ'),make('c','Báo cáo gồm ba phần','instruction'),make('d','Sổ tay màu vàng'),make('e','Không liên quan')].map(m=>approve([m],m)[0]);
 const result=retrieveMemory(rows,agent,'so tay',at);
 assert.deepEqual(result.map(m=>m.id),['c','a','b']);
 assert.deepEqual(retrieveMemory([...rows].reverse(),agent,'so tay',at),result);
});
test('expiry, archival, revocation and stale approvals deny retrieval',()=>{
 const m=proposeMemory([],{id:'a',agent,kind:'fact',text:'Sổ tay màu xanh',at,expiresAt:later});
 const active=approve([m],m);
 assert.equal(memoryStatus(active[0],later),'EXPIRED');
 assert.deepEqual(retrieveMemory(active,agent,'sổ tay',later),[]);
 assert.throws(()=>changeMemory(active,agent,m,'approve',at),/STALE_MEMORY/);
 for(const action of ['archive','revoke'] as const)assert.deepEqual(retrieveMemory(changeMemory(active,agent,active[0],action,at),agent,'sổ tay',at),[]);
 assert.throws(()=>changeMemory([m],agent,m,'approve',later),/INVALID_MEMORY_TRANSITION/);
});
test('replacement becomes active only on approval; concurrent replacement cannot supersede stale version',()=>{
 const original=make('a','Sổ tay màu xanh'), active=approve([original],original), old=active[0];
 const replacement=(id:string)=>proposeMemory(active,{id,agent,kind:'fact',text:'Sổ tay màu đỏ',at,replaces:{id:old.id,version:old.version}});
 const b=replacement('b'),c=replacement('c'), pending=[...active,b,c];
 assert.equal(retrieveMemory(pending,agent,'sổ tay',at)[0].id,'a');
 const result=approve(pending,b);
 assert.equal(result[0].state,'SUPERSEDED');assert.equal(retrieveMemory(result,agent,'sổ tay',at)[0].id,'b');
 assert.throws(()=>approve(result,c),/STALE_REPLACEMENT/);
 assert.throws(()=>resolveMemory(result,agent,[old],at),/MEMORY_SCOPE_CHANGED/);
});
const makeTask=()=>createDemoTask([],{id:'task',title:'Sổ tay mẫu',description:'Sổ tay có màu gì?',agent,at});
function step(task:DemoTask,action:Action,rows:MemoryRecord[]=[]){return advanceDemoTask([task],task.id,task.version,action,at,rows)[0]}
test('task references exact approved memory versions and includes actual retrieved text',()=>{
 const m=make('a','Sổ tay màu xanh'), rows=approve([m],m);
 let task=step(step(makeTask(),'assign',rows),'plan',rows);
 assert.deepEqual(task.memoryRefs,[{id:'a',version:2}]);
 task=step(step(task,'approve',rows),'start',rows);
 const result=step(task,'submit',rows);
 assert.match(result.deliverable??'',/\[a v2\] Sổ tay màu xanh/);
 const revoked=changeMemory(rows,agent,rows[0],'revoke',at);
 assert.throws(()=>step(task,'submit',revoked),/MEMORY_SCOPE_CHANGED/);
 assert.equal(step(result,'complete',revoked).deliverable,result.deliverable);
});
test('task-derived proposal requires a completed same-employee task and independent approval',()=>{
 const task=makeTask();
 const input={id:'a',agent,text:'Sổ tay mẫu đã được nghiệm thu',at,kind:'fact' as const};
 assert.throws(()=>proposeMemory([],input,task),/INVALID_TASK_SOURCE/);
 const done=(['assign','plan','approve','start','submit','complete'] as Action[]).reduce((t,a)=>step(t,a),task);
 const m=proposeMemory([],input,done);
 assert.deepEqual(m.source,{kind:'task',taskId:'task',taskVersion:7});
 assert.deepEqual(retrieveMemory([m],agent,'sổ tay',at),[]);
 assert.throws(()=>proposeMemory([],{...input,agent:'PTE003'},done),/INVALID_TASK_SOURCE/);
});
