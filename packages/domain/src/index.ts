import {z} from 'zod';
export * from './execution.ts';

const id=z.string().min(1), money=z.number().int().nonnegative().safe();
export const Department=z.object({id,name:id});
export const Permission=z.enum(['registry.read','task.read','approval.decide','budget.reserve']);
export const Agent=z.object({id:z.string().regex(/^PTE\d{3}$/),name:id,role:id,departmentId:id,appearance:id,color:z.string().regex(/^#[0-9a-f]{6}$/i),permissions:z.array(Permission.extract(['registry.read','task.read']))});
export const Task=z.object({id,agentId:Agent.shape.id,title:id,state:z.enum(['draft','awaiting_approval','approved','running','done','failed']),estimateVnd:money});
export const Budget=z.object({id,limitVnd:money,reservedVnd:money,spentVnd:money}).refine(b=>b.limitVnd-b.spentVnd>=b.reservedVnd);
export const AuditLog=z.object({id,actor:id,action:id,target:id,at:z.iso.datetime(),outcome:z.enum(['allowed','denied'])});
export const TaskEvent=z.object({type:z.literal('task.state.changed'),taskId:id,agentId:Agent.shape.id,state:Task.shape.state,sequence:z.number().int().positive()});
export type ModelProvider={provider:'openai'|'gemini'|'claude'; generate(input:{prompt:string;maxOutputTokens:number;signal:AbortSignal}):Promise<{text:string;inputTokens:number;outputTokens:number}>};
export const departments=['Điều hành','Marketing','Nghiên cứu','Công nghệ'].map((name,i)=>Department.parse({id:`D${i+1}`,name}));
export const employees=[
 ['Nguyễn Minh Anh','AI COO','D1','30 tuổi · Vest đen, tóc đen dài','#ec9166'],['Trần Khánh Linh','Executive Assistant','D1','25 tuổi · Áo blouse trắng, tóc nâu ngang vai','#bc9bd9'],['Lê Bảo Ngọc','Marketing Manager','D2','27 tuổi · Blazer cam, tóc nâu gợn sóng','#75bca8'],['Phạm Ngọc Hân','Content Creator','D2','24 tuổi · Smart-casual, tóc sẫm dài','#da94a8'],['Võ Thùy Dương','PTE & Visa Researcher','D3','28 tuổi · Blazer trắng, tóc búi, đeo kính','#87acd1'],['Đặng Yến Nhi','Developer','D4','26 tuổi · Áo khoác đen viền cam, tóc bob, đeo kính','#cfb17c']
].map(([name,role,departmentId,appearance,color],i)=>Agent.parse({id:`PTE00${i+1}`,name,role,departmentId,appearance,color,permissions:['registry.read','task.read']}));

export type Principal={kind:'human'|'agent';id:string};
// Principal must come from a trusted server adapter, never request JSON.
export function isCEO(actor:Principal|null,ceoId:string|undefined){return !!ceoId && actor?.kind==='human' && actor.id===ceoId;}
export function approve(actor:Principal|null,ceoId:string|undefined,input:unknown,ledger:unknown,at=new Date().toISOString()){
 const task=Task.parse(input),budget=Budget.parse(ledger);
 const allowed=isCEO(actor,ceoId)&&task.state==='awaiting_approval'&&task.estimateVnd<=budget.limitVnd-budget.spentVnd-budget.reservedVnd;
 const audit=AuditLog.parse({id:crypto.randomUUID(),actor:actor?.id||'anonymous',action:'approval.decide',target:task.id,at,outcome:allowed?'allowed':'denied'});
 return {task:allowed?Task.parse({...task,state:'approved'}):task,budget:allowed?Budget.parse({...budget,reservedVnd:budget.reservedVnd+task.estimateVnd}):budget,audit};
}