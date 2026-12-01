import {EventEmitter} from 'node:events';
import {TaskEvent} from '@hq/domain';
const bus=new EventEmitter();
bus.on('task.state.changed', raw=>{const event=TaskEvent.parse(raw);console.info(JSON.stringify(event));});
console.info('HQ worker: standby • memory bus only • no queue, provider or external actions');
const heartbeat=setInterval(()=>console.info('HQ worker: standby'),60_000);
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{clearInterval(heartbeat);bus.removeAllListeners();});