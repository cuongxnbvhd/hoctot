// Danh sách dạng câu hỏi. Muốn thêm dạng mới: viết một file cùng kiểu rồi khai báo ở đây.
// Mỗi dạng trả về: san() đủ để chấm chưa | cham() -> {dung, nhac, vi} | thuLai() | hien() hiện đáp án
import chon from './chon.js';
import dien from './dien.js';
import sapXep from './sap-xep.js';
import ghep from './ghep.js';
import timLoi from './tim-loi.js';
export default { chon, dien, 'sap-xep': sapXep, ghep, 'tim-loi': timLoi };
