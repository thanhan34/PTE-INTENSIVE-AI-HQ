import {Runtime} from '@hq/runtime';
// Explicit one-shot sandbox command; normal worker startup remains in standby.
const result=await new Runtime().execute({agentId:'PTE001',prompt:'Lập đề cương báo cáo mẫu.'});console.log(JSON.stringify(result,null,2));if(result.state!=='COMPLETED')process.exitCode=1;