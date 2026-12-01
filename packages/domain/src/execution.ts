import {z} from 'zod';
export const EmployeeId=z.enum(['PTE001','PTE002','PTE003','PTE004','PTE005','PTE006']);
export const ExecutionState=z.enum(['IDLE','QUEUED','RUNNING','RESEARCHING','WAITING_APPROVAL','COMPLETED','FAILED','CANCELLED','BUDGET_EXCEEDED']);
export const ExecutionEvent=z.strictObject({type:z.literal('sandbox.execution.state'),mode:z.literal('sandbox'),runId:z.uuid(),agentId:EmployeeId,state:ExecutionState,sequence:z.number().int().positive(),at:z.iso.datetime()});
export const visualLabels:Record<z.infer<typeof ExecutionState>,string>={IDLE:'Chờ',QUEUED:'Trong hàng đợi',RUNNING:'Đang xử lý mẫu',RESEARCHING:'Đang tra cứu dữ liệu mẫu',WAITING_APPROVAL:'Chờ sếp duyệt',COMPLETED:'Hoàn tất bản mẫu',FAILED:'Lỗi',CANCELLED:'Đã hủy',BUDGET_EXCEEDED:'Vượt hạn mức'};