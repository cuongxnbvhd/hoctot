# Làm nhiều núi cùng lúc

Cho phiên điều hành và ba phiên soạn. Đợt nào làm núi nào: LO-TRINH.md mục "Toán 9", phần "Ba núi cùng lúc". Rút từ đợt 1 (núi 2, 3, 7, ngày 29/12/2026).

## 1. Đợt 1 thực tế ra sao

| Núi | Giờ làm | Rà | Tìm ra |
|---|---|---|---|
| 2, bảy chặng | 20:15 đến 22:13 | hai vòng, 170 câu và 100 bản thay | không đáp án sai, 1 câu hai đáp án, chừng 55 chỗ nhẹ hơn |
| 3, tám chặng | 20:15 đến 22:22 | hai vòng, 181 câu và 120 bản thay, thêm vòng ba cho câu đổi đề | không đáp án sai, 1 câu thiếu điều kiện, chừng 40 chỗ nhẹ hơn |
| 7, bảy chặng | 20:15 đến 22:04 | hai vòng, 138 câu và 76 bản thay | không đáp án sai, 1 câu hai đáp án ở cả hai bản, chừng 58 chỗ nhẹ hơn |

Làm lần lượt thì một núi mất 2 đến 3,5 giờ. Ba núi cùng lúc dùng thêm chừng 30% khung hạn mức 5 giờ và 4% hạn mức tuần, không lần nào hết. Chậm nhất là khâu tạo tiếng: cả máy chỉ có một máy đọc, ba núi phải xếp hàng.

Gộp xong, một Opus khác làm thử như học sinh: ba đề thi khớp đáp án 60/60, sáu chặng 129 câu và 78 bản thay không đáp án sai. Vẫn ra thêm bốn chỗ mà hai vòng rà bỏ qua (đề "ít hơn 30 phút" hiểu được hai cách, lựa chọn nhắc tới hình không có trong đề, vạch trục số đâm vào chữ số, dòng "Sửa lại" khuất dưới thanh xanh). Phiên điều hành gộp, thử, sửa thêm chừng một giờ.

## 2. Việc của phiên điều hành

**Trước khi mở.** `git status` sạch, đợt trước đã nằm trong `main`. Tra giờ, tra hạn mức. Ghi sổ điều hành ra thư mục nháp ngay từ đầu (nhánh, mã phiên, mã commit gốc, giờ), vì phiên dài sẽ bị tóm tắt giữa chừng.

- **Mở ba phiên ngay trong lượt anh nhắn.** Kiểm cho nhanh, đừng chạy lệnh nền rồi mới mở: lượt do việc nền gọi dậy thì app không cho mở phiên, phải đợi anh nhắn lần nữa.
- Mỗi phiên một núi, một worktree riêng tạo từ `main` trên máy này (không lấy từ GitHub). Mở xong thì xem bản sao có đúng commit mới nhất của `main` không.
- Lời giao mỗi phiên: tên núi, mục 3 của file này, chuyện mở bài đã chia sẵn để ba núi khỏi kể trùng, file soát riêng tên gì, cổng thử riêng, file chung nào được sửa.
- Đừng `cd` vào worktree của phiên con: thư mục làm việc của phiên điều hành sẽ nhảy theo. Xem ở đó thì dùng `git -C <đường dẫn>`.

**Trong lúc làm.** Không soạn bài, không sửa mã. Đọc thẳng file rà, đừng chỉ tin báo cáo: mỗi vòng mấy câu, mấy lỗi, sửa gì, bỏ gì và vì sao. Thiếu thì trả lại. Câu nào phiên soạn đổi đề, đổi đáp án sau vòng rà cuối thì phải có người khác giải lại.

**Gộp**, từng núi một theo số núi: `git merge --no-ff --no-commit <nhánh>`, gỡ chỗ vướng, `kiem-tra.js` hết lỗi, commit, rồi mới tới núi kế.

- `noi-dung/toan/muc-luc.json`: giữ cả hai bên, xếp đúng thứ tự núi.
- `noi-dung/am-thanh/toan.json`: `python cong-cu/nhieu-nui/hop-tieng.py <mã commit gốc> HEAD MERGE_HEAD noi-dung/am-thanh/toan.json`, phải báo thiếu file 0. Đừng chọn một bên: `tao-giong.py` xoá mọi file tiếng không có tên trong sổ rồi đọc lại từ đầu. Chỉ chạy `tao-giong.py` khi đã gộp đủ.
- `cong-cu/kiem-tra.js`: giữ đủ của mọi bên. Phần soát riêng của mỗi núi trả về `null` nghĩa là "không phải câu của tôi", nên xếp cho phần hẹp hỏi trước, phần rộng hỏi sau (đang là: hệ, tần số, bất phương trình, căn).
- Gộp xong thì so danh sách soát của từng chặng trước và sau khi gộp (`kiem-tra.js <chặng>` ở worktree của núi và ở đây), khác chỗ nào phải hiểu vì sao.

**Thử chung**, máy rảnh mới chạy:

1. `tao-giong.py` mọi chặng mới phải báo cần đọc 0 câu.
2. `kiem-tra.js` cả kho **hai lượt**: máy thử bằng số ngẫu nhiên, lỗi lúc có lúc không thì phải tìm tới gốc.
3. `node cong-cu/nhieu-nui/lam-sai.mjs <chặng mới, bài thi mới>`: cố ý làm sai mọi đáp án ở bản nháp, chỗ nào máy im lặng thì mở ra xem.
4. `chay.mjs` mọi chặng Toán (cả núi cũ, nếu có sửa mã trong `app/`), `chay.mjs --app`, `viet.mjs toan`, `viet.mjs tran`.
5. Một Opus chưa đụng tới núi nào làm thử như học sinh: mỗi núi một đề thi trọn vẹn (`ra-de.mjs thi-bp 1 --giau`, tự làm xong mới xem đáp án ở cuối) và hai chặng (`ban-doc.mjs`).

Người làm thử tìm ra gì thì sửa xong, chạy lại bộ thử của đúng chặng ấy. Có sửa mã trong `app/` thì chạy lại cả `chay.mjs --app`.

Rồi ghi sổ, `dong-goi.js`, commit, báo anh, anh đồng ý mới đẩy lên, một lần cho cả đợt.

## 3. Lời dặn cho mỗi phiên soạn

**Đọc trước**: CLAUDE.md, LO-TRINH.md mục "Toán 9" và các bảng chuyện mở bài của Toán, SOAN-BAI.md mục 1 đến 10 và 13, NUI-TIENG-ANH.md mục 5 (mẫu lời giao cho người rà, đổi phần Tiếng Anh thành Toán). Làm bước 1 đến 8 ở CLAUDE.md mục 4 cho đúng núi của mình.

**Chỗ làm**: chỉ trong worktree của mình, commit trên nhánh của mình sau mỗi chặng và trước mỗi việc dài. Không gộp, không `git push`, không sửa gì ở thư mục chính, không sửa file `.md` nào. Phiên đứt rồi được gọi lại thì xem `git log`, làm tiếp từ chỗ dở. Chủ dự án đã duyệt phương án, đừng hỏi giữa chừng; lưỡng lự thì chọn cách hợp sổ nhất rồi ghi vào báo cáo.

**Đỡ vướng lúc gộp**: mã soát riêng, hình vẽ mới để ở file riêng, file chung (`kiem-tra.js`, `hinh-ve.js`, `cong-thuc.js`, `giao-dien.css`) chỉ thêm dòng gọi vào, không viết lại hay dời dòng cũ. `muc-luc.json` chỉ thêm đúng một mạch của mình. File chung nào giao cho núi nào thì chỉ núi ấy sửa.

**Dùng chung máy** (15 GB bộ nhớ): mọi lệnh thử bằng Chrome và mọi lệnh tạo tiếng phải gọi qua hàng đợi, đứng ở gốc worktree, chạy nền:

```
node cong-cu/nhieu-nui/xep-hang.mjs chay  -- node cong-cu/thu/chay.mjs <chặng...>
node cong-cu/nhieu-nui/xep-hang.mjs le    -- node cong-cu/thu/chup.mjs <chặng>
HF_HOME=D:/Hoc-Tot-giong-doc/mo-hinh HF_HUB_OFFLINE=1 PYTHONUTF8=1 node cong-cu/nhieu-nui/xep-hang.mjs tieng -- D:/Hoc-Tot-giong-doc/moi-truong/Scripts/python.exe cong-cu/tao-giong.py <hai, ba chặng>
```

Công cụ tự để ảnh của mỗi worktree ra thư mục riêng và ghi giờ vào `.git/xep-hang/nhat-ky.txt`. `kiem-tra.js`, `ban-doc.mjs`, `ra-de.mjs`, `dong-goi.js` nhẹ, gọi thẳng. Chỉ tắt chương trình do chính mình mở, đừng tắt Chrome, node, python hàng loạt.

**Thứ tự trong một núi**: việc nền, chặng đầu trọn cả tiếng, các chặng còn lại, bài vở, bài thi, **thử tràn màn ở cả ba cỡ** (`bai-giang`, `cau-hoi` với `--co=1024x768`, `768x1024`, `390x844`), rà hai vòng, rồi mới tạo tiếng. Đợt 1 nhiều bảng chỉ tràn ở iPad cầm dọc và điện thoại, sửa sau khi có tiếng thì phải xếp hàng đọc lại.

**Rà độc lập hai vòng, không bỏ, không rút ngắn cho kịp phiên khác.** Người rà gọi bằng Agent loại `general-purpose`, Opus, mức suy nghĩ cao, chưa tham gia soạn, chỉ đọc và báo, tự ghi báo cáo ra file riêng. Không dùng loại `fork`.

- Vòng 1: ba người cùng lúc, chia đều các chặng, người cuối thêm bài thi. Tự giải từng câu, từng bản thay **trước khi** nhìn đáp án. Câu đổi số (`tham`) thì thử số nhỏ nhất, lớn nhất và vài bộ ở giữa. Tìm: đáp án sai, hai đáp án đúng, thiếu điều kiện, thiếu nghiệm, lời giải nhảy bước, hỏi thứ chưa dạy, số không hợp đời thật, lời giảng nói sai hay khác bảng. Bài vở thì giải lại cả đề, soát bài mẫu và thang điểm.
- Phiên soạn tự kiểm từng chỗ được báo rồi mới sửa, vì người rà cũng có lúc sai. Mỗi chỗ ghi một dòng: đã sửa thế nào, hoặc không sửa và vì sao.
- Vòng 2: một Opus mới, chỉ cho biết mã những câu đã sửa, không kể lỗi gì. Rà mọi chỗ đã sửa, các chặng trọng tâm và bài thi. Còn đáp án sai hay hai đáp án thì sửa rồi giao người mới rà lại trọn chặng ấy.
- Sau vòng 2 mà còn đổi đề hay đáp án thì nhờ thêm một người giải lại đúng các câu ấy.

**Báo cáo cuối**, ghi ra file ở chỗ phiên điều hành chỉ: (1) nhánh, commit cuối, file đã sửa ngoài `noi-dung/`; (2) giờ của từng khâu, lần hết hạn mức; (3) kết quả rà từng vòng; (4) bảng chặng để chép vào LO-TRINH.md; (5) ký hiệu, loại hình, trường mới để chép vào SOAN-BAI.md; (6) câu nhờ anh nghe; (7) chỗ đã vấp, phím máy tính cầm tay chưa bấm thử; (8) lệnh thử và kết quả thật, điều chưa kiểm được.

## 4. Đợt 2: núi 4, 5, 6

Anh đã chốt làm (29/12/2026), một phiên Opus mức Xhigh điều hành ba phiên Opus mức High.

| Núi | File soát riêng | File chung được sửa |
|---|---|---|
| 4. Tỉ số lượng giác | `kiem-tra-luong-giac.mjs` | `tinh`, `ve` trong `cong-thuc.js` (sin, cos, tan, cot, góc α); ô điền nhận đáp số làm tròn |
| 5. Đường tròn | `kiem-tra-duong-tron.mjs` | `hinh-phang.js` (giao điểm, tiếp điểm, cung). Cần số π, dấu cung thì thêm dòng riêng trong `cong-thuc.js`, đừng đụng `tinh` của núi 4 |
| 6. Parabol, phương trình bậc hai | `kiem-tra-bac-hai.mjs` | parabol để file riêng `app/hinh-parabol.js`, `hinh-ve.js` chỉ thêm dòng gọi; Δ, x₁, x₂ là dòng riêng trong `cong-thuc.js` |

- Núi 3 đã làm sẵn phần tính có căn: giá trị trong `cong-thuc.js` nay có thể mang căn (trường `can`), so sánh dùng `soSanh`, `bang`, `gan`, đừng lấy `t`, `m` ra tự so. Xem `kiem-tra-can.mjs`.
- Phương trình bậc hai: `kiem-tra-bpt.mjs` giải được nghiệm hữu tỉ, nghiệm có căn thì nó không kết luận được. `kiem-tra-can.mjs` nhận câu có căn và `pt` có `^2`. Núi 6 nên đặt phần soát của mình trước hai phần ấy.

## 5. Hay vấp

- Máy đang nặng (chạy `chay.mjs` cùng lúc nhiều lượt `kiem-tra.js`) thì phần giảng báo "không tới nhịp" oan, bộ "Cập nhật và không cần mạng" quá giờ oan. Chạy riêng lại bộ ấy lúc máy rảnh rồi hẵng kết luận.
- `viet.mjs toan` luôn lấy bài vở đầu tiên (he4). Bài vở của núi mới thì `viet.mjs tran` mới đụng tới.
- Bộ thử chọn câu ngẫu nhiên nên đạt một lượt chưa chắc đã hết lỗi. Từ Tiếng Anh gặp lại y hệt lúc hỏng lúc đạt: đo hết mọi từ mới ra 64 chỗ, cùng một gốc. Gặp lỗi lúc có lúc không thì viết phép đo đi hết mọi trường hợp, đừng chạy lại tới khi đạt.
- Chữ thay trong mã Node có dấu `$` thì dùng `replace(a, () => b)`, không thì mất dấu.
