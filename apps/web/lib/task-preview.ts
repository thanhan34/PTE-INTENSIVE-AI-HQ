// Synthetic, browser-only workflow. Intentionally not an operational task store.
import {EmployeeId, employees} from '@hq/domain';
import type {z} from 'zod';
import {retrieveMemory,resolveMemory,type MemoryRecord,type MemoryRef} from './memory-preview';

export type AgentId = z.infer<typeof EmployeeId>;
export type Stage = 'DRAFT'|'ASSIGNED'|'PLANNED'|'APPROVED'|'RUNNING'|'REVIEW'|'COMPLETED'|'CANCELLED';
export type Action = 'assign'|'plan'|'approve'|'start'|'submit'|'complete'|'cancel';
export type DemoTask = {
  id: string; title: string; description: string; agent: AgentId; dependency: string|null;
  state: Stage; version: number; plan: string[]; deliverable: string|null;
  memoryRefs: MemoryRef[];
  history: {state: Stage; at: string; version: number}[];
};

const actions: Record<Stage, Action[]> = {
  DRAFT:['assign','cancel'], ASSIGNED:['plan','cancel'], PLANNED:['approve','cancel'],
  APPROVED:['start','cancel'], RUNNING:['submit','cancel'], REVIEW:['complete','cancel'],
  COMPLETED:[], CANCELLED:[]
};
const next: Record<Action, Stage> = {assign:'ASSIGNED',plan:'PLANNED',approve:'APPROVED',start:'RUNNING',submit:'REVIEW',complete:'COMPLETED',cancel:'CANCELLED'};
export function availableActions(task: DemoTask): readonly Action[] { return [...actions[task.state]]; }

export function createDemoTask(tasks: readonly DemoTask[], input: {
  id: string; title: string; description: string; agent: AgentId; dependency?: string|null; at: string;
}): DemoTask {
  const title=input.title.trim(), description=input.description.trim();
  if (!title || title.length>100 || !description || description.length>500 || !input.id || !Number.isFinite(Date.parse(input.at))) throw Error('INVALID_TASK');
  if (!EmployeeId.safeParse(input.agent).success) throw Error('INVALID_AGENT');
  if (tasks.some(t=>t.id===input.id)) throw Error('DUPLICATE_TASK');
  const dependency=input.dependency??null;
  if (dependency && !tasks.some(t=>t.id===dependency && t.state!=='CANCELLED')) throw Error('INVALID_DEPENDENCY');
  return {id:input.id,title,description,agent:input.agent,dependency,state:'DRAFT',version:1,plan:[],deliverable:null,memoryRefs:[],history:[{state:'DRAFT',at:input.at,version:1}]};
}

export function advanceDemoTask(tasks: readonly DemoTask[], id:string, version:number, action:Action, at:string, memories:readonly MemoryRecord[]=[]): DemoTask[] {
  const task=tasks.find(t=>t.id===id);
  if (!task) throw Error('TASK_NOT_FOUND');
  if (task.version!==version) throw Error('STALE_VERSION');
  if (!actions[task.state].includes(action)) throw Error('INVALID_TRANSITION');
  if (!Number.isFinite(Date.parse(at))) throw Error('INVALID_TIME');
  if (action==='start' && task.dependency && !tasks.some(t=>t.id===task.dependency && t.state==='COMPLETED')) throw Error('DEPENDENCY_PENDING');
  const memory=action==='plan'?retrieveMemory(memories,task.agent,task.title+' '+task.description,at):
    ['approve','start','submit'].includes(action)?resolveMemory(memories,task.agent,task.memoryRefs,at):[];
  const memoryRefs=action==='plan'?memory.map(({id,version})=>({id,version})):task.memoryRefs;
  const state=next[action], revision=task.version+1;
  const agent=employees.find(e=>e.id===task.agent);
  if (!agent) throw Error('INVALID_AGENT');
  const plan=action==='plan'?['Xác định yêu cầu: '+task.description,'Soạn bản nháp mô phỏng phù hợp vai trò '+agent.role,'Kiểm tra nội dung và gửi người duyệt.',...memory.map(m=>'Ghi nhớ '+m.id+' (v'+m.version+'): '+m.text)]:task.plan;
  const deliverable=action==='submit'?'[MÔ PHỎNG] '+agent.name+' đã chuẩn bị bản nháp cho “'+task.title+'”. Phạm vi: '+task.description+'. Đây là nội dung thử nghiệm, không phải kết quả làm việc thật.'+(memory.length?'\nGhi nhớ đã truy xuất: '+memory.map(m=>'['+m.id+' v'+m.version+'] '+m.text).join(' · '):''):task.deliverable;
  return tasks.map(t=>t.id===id?{...t,state,version:revision,plan,deliverable,memoryRefs,history:[...t.history,{state,at,version:revision}]}:t);
}
