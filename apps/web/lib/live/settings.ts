import {z} from 'zod';import {EmployeeId} from '@hq/domain';import {createHash} from 'node:crypto';
export const project='demo-pte-hq-4b';export const key=z.uuid();export const day=86400000;export const cents=z.number().int().min(0).max(100000000);
export const budgets=z.strictObject({company:cents,departments:z.strictObject({D1:cents,D2:cents,D3:cents,D4:cents}),agents:z.record(EmployeeId,cents),execution:cents});
export const proposed={company:500000,departments:{D1:150000,D2:150000,D3:100000,D4:100000},agents:{PTE001:100000,PTE002:50000,PTE003:75000,PTE004:75000,PTE005:100000,PTE006:100000},execution:1000};
export const limits=()=>budgets.parse(process.env.HQ_TRIAL_BUDGETS_JSON?JSON.parse(process.env.HQ_TRIAL_BUDGETS_JSON):proposed);
export const charge=(input:number,cached:number,output:number,fx:number)=>{for(const n of [input,cached,output,fx])if(!Number.isSafeInteger(n)||n<0)throw Error('INVALID_MONEY');if(cached>input||fx<1||fx>100000)throw Error('INVALID_QUOTE');const sum=(BigInt(input-cached)*750000n+BigInt(cached)*75000n+BigInt(output)*4500000n)*BigInt(fx);const v=Number((sum+999999999999n)/1000000000000n);if(!Number.isSafeInteger(v))throw Error('INVALID_MONEY');return v};
// Standard text, pinned non-regional price card, micro-USD per million tokens.
export const reviewedModel='gpt-5.4-mini-2026-03-17';export const priceDate='2026-12-01';
export function liveCard(){const fx=z.coerce.number().int().min(1).max(100000).parse(process.env.HQ_VND_PER_USD);if(process.env.HQ_OPENAI_MODEL!==reviewedModel||Date.now()<Date.parse(priceDate)||Date.now()-Date.parse(priceDate)>7*day||process.env.HQ_PRICE_REVIEW!==priceDate)throw Error('PRICE_NOT_VERIFIED');return {model:reviewedModel,fx,priceDate,inputMax:8192,outputMax:256}}
export const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
export function ceo(id:string|null|undefined){if(!id||!process.env.HQ_CEO_CLERK_USER_ID||id!==process.env.HQ_CEO_CLERK_USER_ID)throw Error('CEO_REQUIRED');return id}
export function clerkDev(){return process.env.HQ_DEV_AUTH==='1'&&process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith('pk_test_')&&process.env.CLERK_SECRET_KEY?.startsWith('sk_test_')}