'use client';
import {useState} from 'react';
import {employees} from '@hq/domain';
import {changeMemory,memoryStatus,proposeMemory,type MemoryRecord,type MemoryRef} from '../../lib/memory-preview';
import type {AgentId,DemoTask} from '../../lib/task-preview';
import styles from './task-preview.module.css';

const labels={PROPOSED:'Chờ duyệt',ACTIVE:'Đang sử dụng',ARCHIVED:'Lưu trữ',REVOKED:'Thu hồi',SUPERSEDED:'Đã thay thế',EXPIRED:'Hết hạn'};
const errors:Record<string,string>={INVALID_MEMORY:'Nội dung phải từ 1 đến 300 ký tự.',INVALID_EXPIRY:'Ngày hết hạn phải ở tương lai.',STALE_REPLACEMENT:'Bản ghi gốc đã thay đổi, vui lòng lập đề xuất mới.',INVALID_REPLACEMENT:'Không thể thay thế ghi nhớ này.',STALE_MEMORY:'Phiên bản ghi nhớ đã thay đổi.'};
export default function MemoryPanel({memories,tasks,onChange}:{memories:MemoryRecord[];tasks:DemoTask[];onChange:(rows:MemoryRecord[])=>void}){
 const [agent,setAgent]=useState<AgentId>('PTE002'),[kind,setKind]=useState<MemoryRecord['kind']>('instruction'),[text,setText]=useState(''),[expiry,setExpiry]=useState(''),[source,setSource]=useState(''),[replaces,setReplaces]=useState<MemoryRef|null>(null),[error,setError]=useState('');
 const [now,setNow]=useState(''); // deterministic initial render; status refreshes on interactions
 const at=now||'1970-01-01T00:00:00.000Z';
 const rows=memories.filter(m=>m.agent===agent);
 function reset(){setText('');setSource('');setExpiry('');setReplaces(null);setError('')}
 function create(e:React.FormEvent){e.preventDefault();const date=new Date().toISOString();setNow(date);try{
   const task=source?tasks.find(t=>t.id===source):undefined;
   if(source&&!task)throw Error('INVALID_TASK_SOURCE');
   const m=proposeMemory(memories,{id:crypto.randomUUID(),agent,kind,text,at:date,expiresAt:expiry?new Date(expiry).toISOString():null,replaces},task);
   onChange([...memories,m]);reset();
 }catch(e){setError(errors[e instanceof Error?e.message:'']??'Không thể tạo đề xuất ghi nhớ.')}}
 function change(m:MemoryRecord,action:'approve'|'archive'|'revoke'){const date=new Date().toISOString();setNow(date);try{onChange(changeMemory(memories,agent,{id:m.id,version:m.version},action,date));setError('')}catch(e){setError(errors[e instanceof Error?e.message:'']??'Không thể cập nhật ghi nhớ.')}}
 return <section className={styles.card} aria-label="Bộ nhớ nhân viên">
  <div className={styles.detailHeader}><div><h2>Bộ nhớ nhân viên</h2><p>Chỉ ghi nhớ đã duyệt mới được dùng khi lập kế hoạch.</p></div><span className={styles.tag}>RIÊNG THEO NHÂN VIÊN</span></div>
  <label>Nhân viên<select value={agent} onChange={e=>{setAgent(e.target.value as AgentId);reset();setNow(new Date().toISOString())}}>{employees.map(e=><option key={e.id} value={e.id}>{e.name} · {e.id}</option>)}</select></label>
  <div className={styles.memoryGrid}><form onSubmit={create}>
   <h3>{replaces?'Đề xuất phiên bản thay thế':'Thêm ghi nhớ'}</h3>
   <label>Loại<select disabled={!!replaces} value={kind} onChange={e=>{setKind(e.target.value as MemoryRecord['kind']);setSource('')}}><option value="instruction">Chỉ thị CEO</option><option value="fact">Thông tin tham khảo</option></select></label>
   {kind==='fact'&&!replaces&&<label>Nguồn<select value={source} onChange={e=>setSource(e.target.value)}><option value="">CEO nhập nội dung</option>{tasks.filter(t=>t.agent===agent&&t.state==='COMPLETED').map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>}
   <label>Nội dung<textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Ví dụ mô phỏng: Báo cáo tuần gồm ba mục." maxLength={300} required/></label>
   <label>Hết hạn (không bắt buộc)<input type="datetime-local" value={expiry} onChange={e=>setExpiry(e.target.value)}/></label>
   <div className={styles.actions}><button type="submit" className={styles.primary}>Tạo đề xuất</button>{replaces&&<button type="button" className={styles.secondary} onClick={reset}>Bỏ thay thế</button>}</div>
  </form><div><h3>Ghi nhớ của nhân viên · {rows.length}</h3>
   <button type="button" className={styles.secondary} onClick={()=>setNow(new Date().toISOString())}>Cập nhật trạng thái hết hạn</button>
   {rows.length===0?<p className={styles.muted}>Chưa có ghi nhớ.</p>:rows.map(m=>{const status=memoryStatus(m,at);return <div key={m.id} className={styles.memoryItem}>
    <div className={styles.detailHeader}><b>{m.kind==='instruction'?'Chỉ thị CEO':'Thông tin'}</b><span className={styles.tag}>{labels[status]} · v{m.version}</span></div>
    <p>{m.text}</p><small>{m.source.kind==='task'?'Nguồn nhiệm vụ '+m.source.taskId+' v'+m.source.taskVersion:'Nguồn: CEO (mô phỏng)'}</small><small>ID: {m.id}</small>{m.expiresAt&&<small>Hết hạn: {new Date(m.expiresAt).toLocaleString('vi-VN')}</small>}{m.replaces&&<small>Thay thế: {m.replaces.id} v{m.replaces.version}</small>}
    <div className={styles.actions}>{status==='PROPOSED'&&<button className={styles.primary} onClick={()=>change(m,'approve')}>Duyệt ghi nhớ</button>}{status==='ACTIVE'&&<><button className={styles.secondary} onClick={()=>change(m,'archive')}>Lưu trữ</button><button className={styles.secondary} onClick={()=>{reset();setKind(m.kind);setText(m.text);setReplaces({id:m.id,version:m.version});setNow(new Date().toISOString())}}>Thay thế</button></>}{['ACTIVE','PROPOSED','EXPIRED'].includes(status)&&<button className={styles.secondary} onClick={()=>change(m,'revoke')}>Thu hồi</button>}</div>
   </div>})}
  </div></div>{error&&<p role="alert" className={styles.error}>{error}</p>}
 </section>
}
