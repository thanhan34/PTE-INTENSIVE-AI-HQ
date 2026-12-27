// Synthetic session-only employee memory. No authentication or persistent store.
import {EmployeeId} from '@hq/domain';
import type {AgentId, DemoTask} from './task-preview';

export type MemoryState = 'PROPOSED'|'ACTIVE'|'ARCHIVED'|'REVOKED'|'SUPERSEDED';
export type MemoryRecord = {
  id:string; agent:AgentId; kind:'instruction'|'fact'; text:string;
  state:MemoryState; version:number; createdAt:string; expiresAt:string|null;
  source:{kind:'ceo'}|{kind:'task'; taskId:string; taskVersion:number};
  replaces:{id:string;version:number}|null;
};
export type MemoryRef = {id:string;version:number};
export type MemoryView = MemoryRef & {text:string;kind:MemoryRecord['kind']};
const time=(s:string)=>{const n=Date.parse(s);if(!Number.isFinite(n))throw Error('INVALID_TIME');return n};
export function memoryStatus(m:MemoryRecord,at:string):MemoryState|'EXPIRED'{
  return (m.state==='ACTIVE'||m.state==='PROPOSED')&&m.expiresAt!==null&&time(m.expiresAt)<=time(at)?'EXPIRED':m.state;
}
export function proposeMemory(rows:readonly MemoryRecord[], input:{
  id:string;agent:AgentId;kind:MemoryRecord['kind'];text:string;at:string;expiresAt?:string|null;
  replaces?:MemoryRef|null;
}, task?:DemoTask):MemoryRecord{
  const text=input.text.trim(), at=time(input.at), expiresAt=input.expiresAt??null;
  if(!input.id||!text||text.length>300||!EmployeeId.safeParse(input.agent).success||!['instruction','fact'].includes(input.kind))throw Error('INVALID_MEMORY');
  if(rows.some(r=>r.id===input.id))throw Error('DUPLICATE_MEMORY');
  if(expiresAt!==null&&time(expiresAt)<=at)throw Error('INVALID_EXPIRY');
  const replaces=input.replaces??null;
  if(replaces){const old=rows.find(r=>r.id===replaces.id&&r.agent===input.agent);
    if(!old||old.version!==replaces.version||memoryStatus(old,input.at)!=='ACTIVE'||old.kind!==input.kind)throw Error('INVALID_REPLACEMENT');
  }
  if(task&&(task.agent!==input.agent||task.state!=='COMPLETED'||input.kind!=='fact'||!task.deliverable))throw Error('INVALID_TASK_SOURCE');
  return {id:input.id,agent:input.agent,kind:input.kind,text,state:'PROPOSED',version:1,createdAt:input.at,expiresAt,source:task?{kind:'task',taskId:task.id,taskVersion:task.version}:{kind:'ceo'},replaces};
}
export function changeMemory(rows:readonly MemoryRecord[],agent:AgentId,ref:MemoryRef,action:'approve'|'archive'|'revoke',at:string):MemoryRecord[]{
  const m=rows.find(r=>r.id===ref.id&&r.agent===agent);
  if(!m)throw Error('MEMORY_NOT_FOUND');
  if(m.version!==ref.version)throw Error('STALE_MEMORY');
  const state=memoryStatus(m,at);
  if(action==='approve'&&state!=='PROPOSED'||action==='archive'&&state!=='ACTIVE'||action==='revoke'&&!['ACTIVE','PROPOSED','EXPIRED'].includes(state))throw Error('INVALID_MEMORY_TRANSITION');
  const target:MemoryState=action==='approve'?'ACTIVE':action==='archive'?'ARCHIVED':'REVOKED';
  const replacement=action==='approve'?m.replaces:null;
  if(replacement){const old=rows.find(r=>r.id===replacement.id&&r.agent===agent);
    if(!old||old.version!==replacement.version||memoryStatus(old,at)!=='ACTIVE')throw Error('STALE_REPLACEMENT');
  }
  return rows.map(r=>r.id===m.id?{...r,state:target,version:r.version+1}:replacement&&r.id===replacement.id?{...r,state:'SUPERSEDED',version:r.version+1}:r);
}
const words=(s:string)=>new Set(s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/đ/g,'d').split(/[^a-z0-9]+/).filter(w=>w.length>=2));
/** At most three records: approved instructions first, then relevant facts, stable ID tie-break. */
export function retrieveMemory(rows:readonly MemoryRecord[],agent:AgentId,query:string,at:string):MemoryView[]{
  const terms=words(query);
  return rows.filter(m=>m.agent===agent&&memoryStatus(m,at)==='ACTIVE')
    .map(m=>({m,score:[...words(m.text)].filter(w=>terms.has(w)).length}))
    .filter(x=>x.m.kind==='instruction'||x.score>0)
    .sort((a,b)=>Number(b.m.kind==='instruction')-Number(a.m.kind==='instruction')||b.score-a.score||(a.m.id<b.m.id?-1:a.m.id>b.m.id?1:0))
    .slice(0,3).map(({m})=>({id:m.id,version:m.version,text:m.text,kind:m.kind}));
}
/** Check the exact planned references, not a fresh retrieval that could change the approved scope. */
export function resolveMemory(rows:readonly MemoryRecord[],agent:AgentId,refs:readonly MemoryRef[],at:string):MemoryView[]{
  if(refs.length>3||new Set(refs.map(r=>r.id)).size!==refs.length)throw Error('INVALID_MEMORY_SCOPE');
  return refs.map(ref=>{
    const m=rows.find(r=>r.id===ref.id&&r.agent===agent);
    if(!m||m.version!==ref.version||memoryStatus(m,at)!=='ACTIVE')throw Error('MEMORY_SCOPE_CHANGED');
    return {id:m.id,version:m.version,text:m.text,kind:m.kind};
  });
}
