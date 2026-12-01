import {deny,type Agent} from './contracts.ts';
type Row={limit:number;spent:number;held:number};export interface BudgetPort{reserve(id:string,a:Agent,amount:number,cap:number):void;settle(id:string,actual:number):void}
export const limits={company:180000,department:60000,agent:24000,execution:6000};
export class Ledger implements BudgetPort{
 private rows=new Map<string,Row>();private holds=new Map<string,{keys:string[];amount:number}>();
 constructor(private ceilings=limits,private month=()=>new Date().toISOString().slice(0,7)){}
 reserve(id:string,a:Agent,amount:number,cap:number){if(!Number.isSafeInteger(amount)||amount<0||!Number.isSafeInteger(cap)||amount>Math.min(cap,this.ceilings.execution)||this.holds.has(id))deny('BUDGET_EXCEEDED');const prefix=this.month();const tiers=[['company',this.ceilings.company],[a.departmentId,this.ceilings.department],[a.id,this.ceilings.agent]] as const;const keys=tiers.map(([key,limit])=>{const k=prefix+':'+key;if(!this.rows.has(k))this.rows.set(k,{limit,spent:0,held:0});return k});if(keys.some(k=>{const r=this.rows.get(k)!;return r.limit-r.spent-r.held<amount}))deny('BUDGET_EXCEEDED');for(const k of keys)this.rows.get(k)!.held+=amount;this.holds.set(id,{keys,amount})}
 settle(id:string,actual:number){const h=this.holds.get(id);if(!h||!Number.isSafeInteger(actual)||actual<0||actual>h.amount)deny('INVALID_SETTLEMENT');for(const k of h.keys){const r=this.rows.get(k)!;r.held-=h.amount;r.spent+=actual}this.holds.delete(id)}
 snapshot(){return structuredClone(Object.fromEntries(this.rows))}
}