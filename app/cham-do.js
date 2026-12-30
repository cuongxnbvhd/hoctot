// PHẦN BỐ MẸ ĐANG CHẤM DỞ: chấm dở rồi thoát, hay điện thoại tự tải lại trang, thì mục đã chấm và lời tự viết còn nguyên.
// Dùng chung cho bài viết vở (man-hinh/cham-bai.js) và bài kiểm tra (man-hinh/cham-kt.js). Chỉ nhớ ngay trên máy đang chấm, vài bài gần nhất.
//   mỗi bài: { id: mã bài, dat: [...], loi: lời tự viết hoặc null, chu, sai, lai: riêng bài viết vở }
export const KHOA_CHAM_DO = 'hoctot.cham-do';
const GIU = 5;
// Bản cũ chỉ cất một bài, không nằm trong danh sách
const doc = () => { try { const d = JSON.parse(localStorage.getItem(KHOA_CHAM_DO)); return Array.isArray(d) ? d : d && d.id ? [d] : []; } catch (e) { return []; } };
const ghi = (ds) => { try { if (ds.length) localStorage.setItem(KHOA_CHAM_DO, JSON.stringify(ds)); else localStorage.removeItem(KHOA_CHAM_DO); } catch (e) { /* máy hết chỗ thì thôi nhớ */ } };
export const layDo = (b, soMuc) => doc().find((d) => d.id === b.id && d.dat.length === soMuc) || null;
export const giuDo = (d) => ghi([d, ...doc().filter((x) => x.id !== d.id)].slice(0, GIU));
export const boDo = (b) => ghi(doc().filter((x) => x.id !== b.id));
