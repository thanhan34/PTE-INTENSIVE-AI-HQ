import 'server-only';
import {auth} from '@clerk/nextjs/server';
import {z} from 'zod';
import {EmployeeId} from '@hq/domain';
import {Store} from '../../../lib/live/store';
import {execute,prepare,ready} from '../../../lib/live/engine';
import {ceo,clerkDev,hash,key} from '../../../lib/live/settings';

export const runtime='nodejs',dynamic='force-dynamic';
const headers={'cache-control':'private, no-store','x-content-type-options':'nosniff'};
const json=(v:unknown,status=200)=>Response.json(v,{status,headers});
const command=z.discriminatedUnion('op',[
 z.strictObject({op:z.literal('new'),agent:EmployeeId}),
 z.strictObject({op:z.literal('list'),agent:EmployeeId}),
 z.strictObject({op:z.literal('history'),agent:EmployeeId,conversation:key}),
 z.strictObject({op:z.literal('remember'),agent:EmployeeId,text:z.string().trim().min(1).max(300)}),
 z.strictObject({op:z.literal('propose'),id:key,agent:EmployeeId,conversation:key,memory:z.boolean(),mode:z.enum(['mock','live']),prompt:z.string().trim().min(1).max(600)}),
 z.strictObject({op:z.literal('decide'),id:key,digest:z.string().regex(/^[a-f0-9]{64}$/),decision:z.enum(['approved','rejected','cancelled'])}),
 z.strictObject({op:z.literal('run'),id:key}),z.strictObject({op:z.literal('activate'),confirmation:z.literal('ARM TEN MINUTES')}),z.strictObject({op:z.literal('stop')})]);
async function denied(status:number){console.warn(JSON.stringify({event:'CEO_ACCESS_DENIED',status}));try{if(process.env.HQ_FIREBASE_PROJECT_ID)await new Store().audit('unverified','ACCESS_DENIED',String(status))}catch{/* stderr remains available when DB is offline */}return json({error:status===401?'SESSION_REQUIRED':'FORBIDDEN'},status)}
export async function POST(req:Request){
 if(!clerkDev())return denied(403);
 let actor:string;try{const s=await auth();if(!s.isAuthenticated||!s.sessionId)return denied(401);actor=ceo(s.userId)}catch{return denied(403)}
 if(!['http://localhost:3000','http://127.0.0.1:3000'].includes(req.headers.get('origin')??'')||req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('content-type')!=='application/json')return denied(403);
 try{const reader=req.body?.getReader();if(!reader)return json({error:'EMPTY'},400);let size=0;const parts:Uint8Array[]=[];for(;;){const v=await reader.read();if(v.done)break;size+=v.value.length;if(size>8192){await reader.cancel();return json({error:'TOO_LARGE'},413)}parts.push(v.value)}
 const c=command.parse(JSON.parse(Buffer.concat(parts).toString())),db=new Store();
 if(c.op==='stop'){await db.activate(actor,false);return json({armed:false})}
 if(c.op==='activate'){ready();await db.activate(actor,true);return json({armed:true})}
 if(c.op==='new')return json({id:await db.conversation(actor,c.agent)});
 if(c.op==='list'){await db.recover(actor);const docs=async(collection:string)=>(await db.col(collection).where('agent','==',c.agent).get()).docs.filter(d=>d.get('owner')===actor).sort((a,b)=>b.get('at')-a.get('at'));return json({conversations:(await docs('conversations')).slice(0,30).map(d=>d.id),latest:(await docs('executions'))[0]?.data()??null})}
 if(c.op==='history')return json({messages:await db.history(actor,c.conversation,c.agent)});
 if(c.op==='remember'){await db.remember(actor,c.agent,c.text);return json({saved:true})}
 if(c.op==='propose'){const a=await prepare(db,actor,c.agent,c.conversation,c.prompt,c.memory,c.mode);await db.propose(actor,c.id,a);return json({id:c.id,digest:hash(JSON.stringify(a)),model:a.model,estimate:a.estimate,mode:a.mode,prompt:a.prompt,context:a.context})}
 if(c.op==='decide')return json({status:await db.decide(actor,c.id,c.decision,c.digest)});
 const ctrl=new AbortController(),signal=AbortSignal.any([req.signal,ctrl.signal]),encoder=new TextEncoder();return new Response(new ReadableStream({async start(out){const send=(v:unknown)=>{if(!signal.aborted)out.enqueue(encoder.encode(JSON.stringify(v)+'\n'))};try{await execute(db,actor,c.id,signal,send)}catch(e){send({error:e instanceof Error&&e.message==='BUDGET_EXCEEDED'?'BUDGET_EXCEEDED':'EXECUTION_REFUSED'})}finally{if(!ctrl.signal.aborted)out.close()}},cancel(){ctrl.abort()}}),{headers:{...headers,'content-type':'application/x-ndjson'}})
 }catch(e){const reason=e instanceof Error&&['LIVE_LOCKED','PRICE_NOT_VERIFIED','RATE_LIMIT','STOPPED','CONTEXT_LIMIT','NO_APPROVAL','APPROVAL_DENIED','DUPLICATE'].includes(e.message)?e.message:'REQUEST_REFUSED';return json({error:reason},409)}
}