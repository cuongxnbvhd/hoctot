// Danh sách dạng câu hỏi. Muốn thêm dạng mới: viết một file cùng kiểu rồi khai báo ở đây.
// Mỗi dạng trả về: san() đủ để chấm chưa | cham() -> {dung, nhac, vi} | thuLai() | hien() hiện đáp án
// lay(): bài em đang làm dở và chỗ của từng ô, đưa lại cho ve(khung, cau, doi, nho) thì dựng đúng như cũ (bài thi cần để quay lại câu trước)
import chon from './chon.js';
import dien from './dien.js';
import sapXep from './sap-xep.js';
import ghep from './ghep.js';
import timLoi from './tim-loi.js';
import ghepCau from './ghep-cau.js';
import goChu from './go-chu.js';
import xepChu from './xep-chu.js';
import dienKhung from './dien-khung.js';
import dungSai from './dung-sai.js';
export default { chon, dien, 'sap-xep': sapXep, ghep, 'tim-loi': timLoi, 'ghep-cau': ghepCau, 'go-chu': goChu, 'xep-chu': xepChu, 'dien-khung': dienKhung, 'dung-sai': dungSai };
