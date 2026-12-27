import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDemoTask,advanceDemoTask,availableActions,type DemoTask,type Action} from './task-preview.ts';
const at='2026-12-27T00:00:00.000Z';
const input={id:'a',title:'Chuẩn bị lịch họp',description:'Soạn lịch họp mô phỏng',agent:'PTE002' as const,at};
function step(tasks:DemoTask[],id:string,action:Action){return advanceDemoTask(tasks,id,tasks.find(t=>t.id===id)!.version,action,at)}
function workflow(tasks:DemoTask[],id:string,steps:Action[]){return steps.reduce((rows,action)=>step(rows,id,action),tasks)}
test('complete synthetic task with ordered version history and actual mock output',()=>{
  const rows=workflow([createDemoTask([],input)],'a',['assign','plan','approve','start','submit','complete']);
  assert.equal(rows[0].state,'COMPLETED');assert.equal(rows[0].version,7);
  assert.deepEqual(rows[0].history.map(h=>h.version),[1,2,3,4,5,6,7]);
  assert.match(rows[0].deliverable??'',/MÔ PHỎNG.*Trần Khánh Linh.*Chuẩn bị lịch họp/);
  assert.deepEqual(availableActions(rows[0]),[]);
});
test('cannot approve before plan or replay a stale approval',()=>{
  const draft=[createDemoTask([],input)];
  assert.throws(()=>step(draft,'a','approve'),/INVALID_TRANSITION/);
  const planned=workflow(draft,'a',['assign','plan']);
  const approved=step(planned,'a','approve');
  assert.throws(()=>advanceDemoTask(approved,'a',3,'approve',at),/STALE_VERSION/);
  assert.equal(draft[0].state,'DRAFT');
});
test('dependencies block start until completed; cancellation cannot satisfy dependency',()=>{
  const first=createDemoTask([],input);
  const second=createDemoTask([first],{...input,id:'b',dependency:'a'});
  const rows=workflow([first,second],'b',['assign','plan','approve']);
  assert.throws(()=>step(rows,'b','start'),/DEPENDENCY_PENDING/);
  assert.throws(()=>step(step(rows,'a','cancel'),'b','start'),/DEPENDENCY_PENDING/);
  const done=workflow(rows,'a',['assign','plan','approve','start','submit','complete']);
  assert.equal(step(done,'b','start')[1].state,'RUNNING');
});
test('cancelled task cannot run or complete',()=>{
  const rows=step([createDemoTask([],input)],'a','cancel');
  assert.throws(()=>step(rows,'a','start'),/INVALID_TRANSITION/);
  assert.throws(()=>step(rows,'a','complete'),/INVALID_TRANSITION/);
  assert.deepEqual(availableActions(rows[0]),[]);
});
test('validation rejects duplicate IDs, unknown dependency and blank titles',()=>{
  const task=createDemoTask([],input);
  assert.throws(()=>createDemoTask([task],input),/DUPLICATE_TASK/);
  assert.throws(()=>createDemoTask([],{...input,dependency:'missing'}),/INVALID_DEPENDENCY/);
  assert.throws(()=>createDemoTask([],{...input,title:'   '}),/INVALID_TASK/);
});
