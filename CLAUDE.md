# Học Tốt: bàn giao cho phiên làm việc sau

App ôn Toán, Văn, Tiếng Anh cấp 2, viết cho học sinh muốn lấy lại gốc. Học theo sách **Kết nối tri thức với cuộc sống**. Chạy **không cần mạng** trên một chiếc iPad cũ, bố mẹ xem tiến độ từ xa bằng điện thoại.

Đang chạy thật tại https://cuongxnbvhd.github.io/hoctot/. Đẩy gì lên thì vài phút sau app trên iPad tự nhận, nên không đẩy bài làm dở.

| File | Có gì | Khi nào đọc |
|---|---|---|
| CLAUDE.md | Luật, điều anh đã chốt, quy trình, lệnh, chỗ hay vấp | Đầu mỗi phiên |
| [LO-TRINH.md](LO-TRINH.md) | Đã có bài nào, làm gì tiếp, việc còn treo | Trước khi chọn việc |
| [SOAN-BAI.md](SOAN-BAI.md) | Chuẩn bài giảng, câu hỏi, cách viết file bài | Trước dòng nội dung đầu tiên |
| [NUI-TIENG-ANH.md](NUI-TIENG-ANH.md) | Làm một núi Tiếng Anh từng bước, chỗ đã vấp | Khi sửa bài Tiếng Anh, khi làm Tiếng Anh 9 |
| [NHIEU-NUI.md](NHIEU-NUI.md) | Làm ba núi cùng lúc: việc của phiên điều hành, lời dặn phiên soạn, kết quả các đợt | Khi anh bảo làm nhiều núi cùng lúc |
| [HUONG-DAN.md](HUONG-DAN.md) | Cho gia đình: cài iPad, đẩy bài, xem từ xa | Khi thay đổi cách dùng app |

Mỗi điều chỉ ghi ở một file. Sửa hay thêm điều gì thì tìm chỗ cũ mà sửa, đừng chép sang file khác.

## 1. Làm việc với chủ dự án

- Trả lời bằng tiếng Việt, xưng em, gọi anh. Nói kết quả trước, tránh thuật ngữ kỹ thuật; chủ dự án không đọc mã.
- **Mỗi lần đẩy lên mạng phải được anh đồng ý.** Trước đó chỉ ghi vào kho trên máy (`git commit`). Lời đồng ý của lần trước không dùng cho lần sau.
- Mỗi mạch làm trong một phiên riêng, làm trọn mạch rồi mới dừng cho anh xem, không dừng hỏi giữa chừng.
- Nói rõ điều chưa kiểm được. Máy không nghe được tiếng, nên phát âm phải nhờ anh nghe vài câu.

## 2. Luật không được phạm

- **Kho trên GitHub là công khai.** Không đưa vào file, tên file, lời ghi commit hay địa chỉ web: tên thật, ảnh, tuổi, trường của người học, email hay mật khẩu của gia đình, file `hoc-tot-*.json`. Khi thử cũng dùng tên chung như Minh, Nam, Hà.
- Commit dùng danh tính noreply đã đặt sẵn trong kho này. Đừng đổi.
- **Không đổi tên kho, không đổi địa chỉ app.** Kết quả học lưu theo địa chỉ, đổi là mất.
- **Không đổi mã `id`** của mạch, chặng, bài thi, ý, câu đã phát hành: kết quả của từng câu gắn với mã đó. Sửa lời, sửa số thì được.
- Không đăng nhập, không xoá, không ghi thử vào kho Firebase thật. Bộ thử có kho giả riêng và chặn sẵn mọi lời gọi tới kho thật.
- Mã phải chạy trên **Safari của iPadOS 15.8**: không dùng `:has`, CSS lồng nhau, container query, `dvh`, `structuredClone`, regex lookbehind. Không thêm thư viện, không thêm bước biên dịch.

## 3. Những điều anh đã chốt

Phiên sau cứ theo, không hỏi lại, không tự đổi. Anh chốt thêm điều gì thì ghi tiếp vào đây, kèm ngày.

**Cách làm**
- Xong Toán lớp 6 đến 8 thì sang Văn, cũng ôn trọng tâm lớp 6 đến 8. Toán 9 và Văn 9 đi chi tiết hơn, chỉ làm khi anh yêu cầu (26/12/2026). Anh đã bảo làm Toán 9 (29/12/2026), Văn 9 (30/12/2026), Tiếng Anh 9 (01/01/2027).
- Thứ tự các mạch như bảng trong LO-TRINH.md (25/12/2026). Chèn "Chu vi, diện tích và hình khối" thành mạch 5, trước Thống kê (26/12/2026).
- Đổi bố cục màn hình thì vẽ cho anh xem trước, anh duyệt mới sửa app (26/12/2026).
- Xong việc thì dọn mã thừa, lưu thành một commit riêng, không làm đổi giao diện hay cách chạy (26/12/2026).

**Bài học**
- Kiểu truyện tranh, chú sao la, giọng Hải Đăng cho Toán, lối giảng sáu bước (25/12/2026). Thêm bài thì giữ nguyên.
- Đầu bài giảng nào thầy cô cũng chào và nói tên bài, bảng hiện tên bài thật to (31/12/2026). Nhiều cách mở đầu, mỗi bài một câu riêng, nghe không bị lặp, không nhàm. Cách viết ở SOAN-BAI.md mục 2.
- Chất lượng câu hỏi quan trọng hơn vẻ đẹp: chỉ hỏi trong phạm vi bài vừa giảng, hai, ba câu cuối mỗi ý khó hơn (26/12/2026).
- Làm lại thì gặp câu khác cùng độ khó, đáp án đúng dời sang ô khác, lượt nào cũng từ dễ đến khó (26/12/2026).
- Không bắt cháu làm đúng mới cho qua (30/12/2026): đã xem gợi ý mà vẫn sai thì hiện lời giải, sang câu tiếp ngay, câu ấy hôm sau app hỏi lại. Áp dụng cho cả ba môn.
- Được ôn bài cũ nhưng ít thôi: mỗi lượt xen nhiều nhất hai câu bài trước, câu ghép bài cũ với bài mới để ở nhóm nâng cao (26/12/2026).
- Cuối mỗi núi có một bài thi (26/12/2026): tổng hợp mọi chặng, bài trọng tâm nhiều câu hơn, dùng lại được câu trong bài, có câu khó để lấy điểm 10, có chấm điểm. Thi lại thì đổi thứ tự hoặc đổi sang câu tương đương. Mạch mới nào cũng phải có.

**Toán lớp 9**
- Anh duyệt phương án (29/12/2026): chín núi, 65 chặng, ba bài kiểm tra, ghi ở LO-TRINH.md mục "Toán 9". Phiên sau bám vào đó.
- Làm ba núi cùng lúc, mỗi đợt anh mở một phiên mới để điều hành ba phiên soạn (29/12/2026). Đợt 1 (núi 2, 3, 7), đợt 2 (núi 4, 5, 6) và đợt 3 (núi 8, núi 9, kiểm tra học kì 1) đã xong: phiên điều hành Opus mức Xhigh, ba phiên soạn Opus mức High. Đợt 4 (kiểm tra học kì 2, cuối năm) một phiên làm cả hai (30/12/2026). Cách làm ở NHIEU-NUI.md.
- Phần tự luận: cháu viết vở, bố mẹ chấm theo đáp án và thang điểm soạn sẵn, cả năm 29 bài (29/12/2026).
- Bố mẹ có nút Mở sớm bài kiểm tra; tấm chọn núi chia "Lớp 6 đến 8" và "Lớp 9"; cháu dùng máy tính cầm tay thật (29/12/2026).
- Màn bài kiểm tra (duyệt mẫu 30/12/2026), cả ba bài dùng chung:
  - Chia hai buổi: phần trên máy 60 phút, tự luận 30 phút (cuối năm 40 và 80 phút, chốt 30/12/2026), hết giờ chỉ nhắc, em vẫn làm nốt được. Làm một mạch: 90 phút (cuối năm 120), hết giờ tự nộp, thêm 5 phút chụp trang vở.
  - Bài kiểm tra là một ô trong tấm Chọn núi, đứng ngay sau các núi của nó. Bản đồ giữ nguyên.
  - Thi lại chỉ làm phần máy chấm, đề khác. Điểm cả bài là điểm máy chấm cao nhất cộng điểm tự luận bố mẹ đã chấm. Có nút chọn làm lại cả tự luận.
  - Đồng hồ hiện số phút, 5 phút cuối đếm từng giây.
  - Khung "Bài kiểm tra Toán 9" ở trang Phụ huynh chỉ hiện khi chọn thẻ Toán.
- Soạn xong một núi thì giao cho một Opus khác rà độc lập. Làm nhiều núi cùng lúc thì núi nào cũng vẫn phải rà độc lập thật kỹ: làm nhiều hơn, nhanh hơn nhưng chất lượng phải đảm bảo (29/12/2026).

**Môn Văn**
- App chỉ cho cháu trong nhà học, không chia sẻ. Dùng cả bài của tác giả còn bản quyền, ghi rõ tên bài, tên tác giả, để cháu gặp được nhiều tác giả (26/12/2026).
- Bài viết tay do bố mẹ xem, máy không chấm. Bài nào cũng phải có đáp án và cách chấm soạn sẵn cho bố mẹ (26/12/2026).
- Cách học (anh chạy chặng thử rồi chốt, 26/12/2026): nghe cô giảng, làm vài câu, viết tay vào vở theo khung Ý, Lí, Ví, Kết, tự soát, chụp trang vở, bố mẹ chấm trên điện thoại. Soạn tiếp núi nào thì đợi anh ra lệnh.
- Bố mẹ có quyền bảo cháu viết lại cả bài (27/12/2026). Viết lại thì giữ đúng đề cũ, làm từ đầu, bài cũ không xoá.
- Lộ trình bốn núi lớp 6 đến 8 cho học sinh mất gốc ghi ở LO-TRINH.md, phiên sau bám vào đó mà làm (27/12/2026).
- Màn đọc bài (duyệt 27/12/2026): em đọc trọn bài trước, lúc trả lời thì bài nằm bên trái, cuộn riêng (cầm dọc thì ở trên), làm xong thì đoạn chứa câu trả lời sáng lên.
- Chụp trang vở trên iPad và giọng cô Đoan Trang: anh đã dùng thật, ổn (27/12/2026).
- Kho bài đọc riêng (27/12/2026): bài còn bản quyền học ở núi Đọc cùng sách. Trang sách chỉ nằm trong kho gia đình và trong iPad, không bao giờ vào kho GitHub. Mục Bài học trên máy bố mẹ có khung chọn file PDF.
- Lời mời đọc (duyệt 27/12/2026): qua chặng nào thì màn kết quả mời đọc bài trong sách hợp với chặng ấy, có nút Đọc luôn và Để sau, mỗi bài mời một lần. Để sau thì ở tấm chọn núi có nhãn "1 bài đợi em". Không đọc vẫn leo tiếp bình thường; máy chưa có trang sách thì không mời.
- Núi Viết bài là trọng tâm của Văn 6 đến 8: đặc biệt chăm chất lượng bài giảng và bài tập, soạn xong phải cho một Opus mức suy nghĩ cao khác rà độc lập (27/12/2026).
- Màn viết bài nhiều đoạn, màn chấm thang 4, cháu thấy điểm của mình dưới lời khen: anh xem app trên máy, bảo được rồi đẩy lên (27/12/2026).
- Không bắt anh mua hay chụp sách. Sách xem bản miễn phí trên mạng (LO-TRINH.md).

**Môn Văn lớp 9**
- Anh duyệt phương án và ba màn mẫu (30/12/2026): bảy núi, ba bài kiểm tra, ghi ở LO-TRINH.md mục "Văn 9"; thang điểm và chuẩn soạn riêng ở SOAN-BAI.md mục 14. Phiên sau bám vào đó: anh chỉ nhắn "Làm Núi 2 Văn 9" (hay "đợt 2") là làm được, không hỏi giữa chừng.
- Kịch và trinh thám chưa soạn, đợi bản chính thức của chương trình (30/12/2026).
- Bài kiểm tra học kì máy chấm 3 điểm, bố mẹ chấm 7; cuối năm làm đúng như đề thật, máy chấm 1, bố mẹ chấm 9 (30/12/2026).
- Bài còn bản quyền trong sách: làm trước 8 bài đọc chính, 17 bài đọc thêm để sau (30/12/2026).

**Môn Tiếng Anh**
- Lớp 6 đến 8 tóm tắt kiến thức cơ bản, lớp 9 đi chi tiết hơn (28/12/2026).
- Anh đã duyệt bản thiết kế (28/12/2026): năm núi, danh sách chặng ở LO-TRINH.md; cách giảng, dạng bài, các màn mới ở SOAN-BAI.md mục 12. Phiên sau bám vào đó mà làm.
- Anh chỉ nhắn "Làm tiếp Núi 2 Tiếng Anh" (hay núi sau) là phiên ấy làm trọn núi theo NUI-TIENG-ANH.md, không hỏi giữa chừng (28/12/2026).
- Các núi Tiếng Anh do Opus soạn, soạn xong giao cho Opus khác rà độc lập (28/12/2026).
- Bài tập phải có dạng luyện được từ mới (28/12/2026).
- Giọng cô giảng: Ngọc Huyền (28/12/2026). Giọng đọc mẫu tiếng Anh: Heart, vai nam Fenrir, đọc theo phiên âm kiểu Anh của sách (28/12/2026). Đừng tìm giọng khác: anh không muốn gắn thẻ ngân hàng hay đăng ký dịch vụ.

**Môn Tiếng Anh lớp 9**
- Anh duyệt phương án và ba màn mẫu (01/01/2027): sáu núi, 54 chặng, ba bài kiểm tra, bốn đợt, ghi ở LO-TRINH.md mục "Tiếng Anh 9"; chuẩn soạn riêng ở SOAN-BAI.md mục 15. Phiên sau bám vào đó: anh chỉ nhắn "Làm đợt 2 Tiếng Anh 9" là làm được, không hỏi giữa chừng.
- Mục tiêu là điểm trên lớp và nền để lên lớp 10. Kì thi vào lớp 10 hè 2028 chỉ có Toán và Văn, nên chưa soạn phần luyện đề vào 10 (01/01/2027).
- Bài kiểm tra học kì 1, học kì 2: máy chấm 9 điểm, bố mẹ chấm 1 điểm (đoạn văn). Cuối năm: 40 câu trắc nghiệm, máy chấm hết (01/01/2027).
- Chưa biết cháu học ở tỉnh, thành nào, nên bài kiểm tra theo khuôn nhiều nơi dùng nhất. Anh cho biết thì tìm khung đề của sở mà chỉnh, không ghi tên nơi ấy vào kho.
- Mỗi núi rà độc lập ít nhất hai vòng, người rà tự giải trước khi xem đáp án, rồi một Opus chưa đụng tới làm thử như học sinh (01/01/2027).

**Màn hình**
- Leo từ thấp lên cao (26/12/2026): trong một núi, chặng chỉ mở khi mọi chặng bên dưới đã có ít nhất 1 sao; chặng đã có sao thì luôn mở. Mỗi núi tính riêng, em chọn núi nào trước cũng được. Bố mẹ xem từ xa thấy khoá như con nhưng vẫn xem trước được bài.
- Cột bên phải bản đồ (26/12/2026): một khung gồm thẻ môn, núi đang leo, việc tiếp theo; dưới là câu cần ôn, chuỗi ngày, độ cao, quà. Nút mũi tên mở tấm "Chọn núi để leo". Thêm mạch, thêm môn thì cột vẫn cao như cũ, không xếp nút dọc xuống cột nữa.
- Thẻ môn "Toán" luôn hiện, dù mới có một môn (26/12/2026).
- Logo "Học Tốt" có chữ H làm từ hai chiếc sừng sao la, kèm dòng "Người dẫn đường" ghi tên và số điện thoại của anh (02/01/2027, anh biết kho là công khai). Đặt ở ba chỗ: chân cột phải màn chính, màn chào, mục Cài đặt của trang Phụ huynh. Hôm có câu cần ôn thì thu lại một dòng, không có số. Màn chính trên điện thoại hết chỗ nên không hiện.
- Trên bản đồ không để thứ gì che nhau: nhãn lớp, biển đỉnh núi, sao la (26/12/2026).
- Trang Phụ huynh (26/12/2026): chia mục Tổng quan, Bài viết, Bài học, Quà, Cài đặt, mỗi lần mở một mục. Hàng mục luôn nằm trên, cả trên điện thoại. Màu nhẹ, viền mảnh cho bố mẹ; phần của cháu vẫn kiểu truyện tranh. Danh sách dài thì gom lại (bài theo tháng, chặng theo núi), nút cùng hàng thì bằng nhau. Nút của bố mẹ dáng viên thuốc, viền một nét, chữ vừa đậm; mỗi khung chỉ việc chính mới dùng nút xanh đặc, nút lặp lại ở nhiều dòng dùng xanh nhạt (`.nut.diu`).
- Danh sách "câu con chưa vững" ở mục Tổng quan (28/12/2026): ghi ngắn gọn tên bài và số câu cho bố mẹ biết ở đâu, không chép câu hỏi ra. Chạm vào câu nào thì mới hiện câu ấy như trang của cháu, kèm đáp án và cách giải.
- Bố mẹ giao con làm lại câu sai (duyệt ảnh mẫu 02/01/2027): nút nằm dưới danh sách câu chưa vững, hoặc giao riêng câu đang xem; bấm trên điện thoại hay iPad đều được. Mỗi lần nhiều nhất 8 câu, hơn thì chọn 8 câu yếu nhất. iPad của con hiện "Bố mẹ giao" ở ô việc tiếp theo, làm xong mới vào bài khác được; bài đang làm dở vẫn vào tiếp được. Bắt làm lại chứ không bắt phải đúng. Có "Bỏ giao" để rút lại.
- Loa của thẻ từ nằm sát đáy thẻ, thẳng hàng nhau (28/12/2026).
- Không ghi lúc cháu rời app, không theo dõi cháu dùng app khác (26/12/2026). Muốn chặn thì khoá iPad theo HUONG-DAN.md mục 5.

**Tiếng**
- Nén nhẹ khoảng 34 kbps, anh đã nghe so sánh (26/12/2026). `cong-cu/tao-giong.py` tự làm, đừng đổi kiểu nén, đừng bỏ khung ghi độ dài ở đầu file (hàm `ghi_dai`): thiếu nó thì chữ chạy lệch lời tới ba giây.

## 4. Làm một mạch mới, từng bước

Làm thẳng trong thư mục này, git giữ được bản cũ. Riêng khi làm ba núi cùng lúc thì mỗi phiên một bản sao, theo NHIEU-NUI.md.

1. Đọc SOAN-BAI.md và phần của mạch đó trong LO-TRINH.md. Tra sách, **chốt danh sách chặng**.
2. Làm hết **việc nền** ghi ở mạch đó trước (loại hình, ký hiệu mới: xem mục 7), thử cho chạy, rồi mới soạn bài.
3. **Viết trọn chặng đầu tiên**, khai trong `muc-luc.json`, soát, tạo tiếng, mở app ở `#/hoc/y/<chặng>/a` xem như một em học sinh. Ưng rồi mới viết tiếp cả mạch.
4. Sau mỗi chặng: `node cong-cu/kiem-tra.js <chặng>`, sửa tới khi hết lỗi và hết chỗ chưa theo chuẩn, rồi tự làm lại bằng tay những câu máy không soát được.
5. Xong cả mạch: soạn bài thi cuối núi theo SOAN-BAI.md mục 8, rồi rà theo danh sách ở mục 10. Bước rà tìm ra nhiều lỗi nhất, đừng bỏ.
6. Tạo tiếng. Sửa lời thì chạy lại, máy chỉ đọc câu mới. Bài thi không cần tiếng, trừ môn Tiếng Anh.
7. `node cong-cu/thu/chay.mjs <các chặng mới> <bài thi>` và `node cong-cu/thu/thi.mjs`, rồi `chup.mjs <chặng>` và `chup.mjs <chặng> --cau`, **mở ảnh ra xem bằng mắt**. Có sửa mã trong `app/` thì chạy thêm `chay.mjs --app`.
8. Dọn mã thừa nếu có sửa mã. Cập nhật LO-TRINH.md (bảng chặng, chuyện đã dùng) và số MB ở HUONG-DAN.md mục 2. `node cong-cu/dong-goi.js`, commit trên máy.
9. Báo anh: đã có gì, thử được gì, chưa kiểm được gì. Hỏi anh có đẩy lên không.
10. Anh đồng ý thì `git push`, đợi GitHub phát hành (`gh run watch`), rồi `node cong-cu/thu/web-that.mjs <chặng mới>`. Dòng đầu của nó phải báo trang thật đúng là bản trên máy này; chưa đúng thì iPad chưa nhận được bài.

Việc nhỏ (sửa một câu, sửa một màn hình) thì làm từ bước 4 hoặc 7 trở đi.

## 5. Các lệnh

```
node cong-cu/kiem-tra.js [pt1]              soát nội dung; có mã chặng thì kể thêm chỗ chưa theo chuẩn, chỗ máy không soát được
node cong-cu/dong-goi.js                    soát và đóng gói; bài chưa có tiếng thì dừng (thử trên máy thì thêm --chua-du-tieng)
node cong-cu/may-chu.js                     mở thử ở http://localhost:8123
node cong-cu/thu/chay.mjs pt1 pt2           thử các chặng này (giảng, câu hỏi, tiếng): hai chặng khoảng 1 phút, sáu chặng khoảng 3 phút
node cong-cu/thu/chay.mjs --app             thử khung: lượt học, bài thi, viết vở, màn hình, cập nhật, tắt mạng, xem từ xa, trang sách, hơn 10 phút nên chạy nền, đừng đặt hạn giờ
node cong-cu/thu/bai-giang.mjs pt1          chỉ thử phần giảng (cau-hoi.mjs: câu hỏi, tieng.mjs: tiếng, luot.mjs: học đi học lại sáu lượt)
node cong-cu/thu/bi.mjs pt1                 cháu bí: xem gợi ý vẫn sai, để trống, sai mãi, thì có sang được câu sau và hẹn đúng hôm sau không
node cong-cu/thu/thi.mjs                    chỉ thử bài thi: ra đề, làm, nộp, chấm, thi lại, biển trên bản đồ; đủ 37 núi thì lâu, chia đôi số mã mà chạy song song thì mất chừng bốn phút; thêm mã như thi-pt thì chỉ thử bài ấy
node cong-cu/thu/kiem-tra-hk.mjs             chỉ thử bài kiểm tra học kì: hai buổi, một mạch, hết giờ, tắt giữa chừng, thi lại, mở sớm, bố mẹ chấm, cộng điểm; một phút
node cong-cu/thu/kiem-tra-van.mjs [tinh|lam|nha|tran] [kt-van-hk1]   chỉ thử bài kiểm tra môn Văn: đề theo bộ, bài đọc bên trái, bố mẹ chấm, thi lại, chữ có tràn không; bốn phần chừng năm phút, chạy song song được
node cong-cu/thu/kiem-tra-anh.mjs [tinh|lam|nha|tran|ngoai] [kt-anh-hk1]   chỉ thử bài kiểm tra môn Tiếng Anh: đề theo bộ, hai lượt nghe, gõ cả câu, bố mẹ chấm, hết giờ tự nộp, chữ có tràn không; ngoai là tấm mở đầu, tấm thi lại, màn điểm, trang Phụ huynh ở ba cỡ màn; chạy song song được
node cong-cu/thu/viet.mjs [chinh|dai|toan|van9|tho|tran]  chỉ thử phần viết vở: viết, chụp ảnh giả, nộp, chấm, viết lại; dai là bài nhiều đoạn, toan là bài giải Toán, van9 là bài chấm điểm của Văn 9, tho là bài thơ em tự làm, tran là chữ có tràn không; hai phút
node cong-cu/thu/giao-lai.mjs               chỉ thử bố mẹ giao làm lại: giao từ điện thoại, iPad nhận, chặn bài khác, báo kết quả; nửa phút
node cong-cu/thu/sach.mjs                   chỉ thử trang sách của nhà mình và lời mời đọc, bằng kho giả và PDF giả; nửa phút
node cong-cu/thu/nhieu-phan.mjs             chỉ thử bài đọc dài chia nhiều phần, ba cỡ màn (đã nằm trong chay.mjs --app)
node cong-cu/thu/chup.mjs pt1/a [--cau]     ảnh ghép mọi nhịp giảng, hoặc mọi câu hỏi kể cả câu thay
node cong-cu/thu/web-that.mjs [pt1]         thử trang thật sau khi đẩy, tải trọn app như iPad mới nên mất chừng 25 phút, chạy nền
```

Riêng môn Tiếng Anh có thêm `soan-anh.mjs`, `trang-nghe.mjs`, `thu/ban-doc.mjs`, `thu/ra-de.mjs`, `thu/soat-phien-am.py`: cách gọi ở NUI-TIENG-ANH.md. `ban-doc` và `ra-de` dùng được cho cả Toán, Văn; `ra-de.mjs thi-bp 1 --giau` in đề không đáp án để tự làm trước, đáp án để cuối; thay số 1 bằng `that` thì ra đúng đề em gặp ở lần thi đầu.

Mã bài thi như `thi-pt`, mã bài kiểm tra như `kt-hk1`, `kt-van-hk1`, `kt-anh-hk1` dùng được ở `kiem-tra`, `chay`, `cau-hoi`, `chup` như một chặng. Thêm `--co=768x1024` cho `bai-giang`, `cau-hoi`, `chup` để đổi cỡ màn. Ảnh nằm ở thư mục tạm `hoc-tot-thu`, lệnh nào cũng in ra đường dẫn. Cần Node 22 trở lên và Chrome, máy này có đủ.

Tạo tiếng: chủ dự án bấm đúp `Tao-giong.cmd`. Trong phiên làm việc thì gọi bằng Bash, mỗi câu mất vài giây nên chạy nền; dòng nào in "CẦN NGHE LẠI" thì báo anh:

```
HF_HOME=D:/Hoc-Tot-giong-doc/mo-hinh HF_HUB_OFFLINE=1 PYTHONUTF8=1 D:/Hoc-Tot-giong-doc/moi-truong/Scripts/python.exe cong-cu/tao-giong.py pt1 pt2
```

Sửa mã soát thì thử thêm `node cong-cu/nhieu-nui/lam-sai.mjs <chặng>`: máy cố ý làm sai đáp án ở bản nháp rồi xem có bắt được không (môn Toán).

Các file `.cmd` là để anh bấm đúp, có dòng chờ phím ở cuối. `Day-len.cmd` đẩy lên mạng thật.

## 6. Nền tảng

Web thuần HTML, CSS, JavaScript, cài lên màn hình chính như app. `sw.js` lưu cả app lẫn bài và tiếng vào máy, mỗi mạch chừng 10 MB. Không có máy chủ riêng.

Cây nội dung: môn → **mạch** (một ngọn núi) → **chặng** (một file) → **ý** (một bài giảng và các câu hỏi).

| Chỗ | Việc |
|---|---|
| `noi-dung/` | Toàn bộ bài học, dạng JSON. Thêm mạch, thêm chặng, thêm môn chỉ sửa ở đây |
| `noi-dung/toan/muc-luc.json` | Danh sách mạch và chặng của môn Toán, đúng thứ tự trên bản đồ |
| `noi-dung/toan/thi/` | Bài thi cuối mỗi mạch: khung đề và các câu tổng hợp |
| `noi-dung/toan/kiem-tra/` | Bài kiểm tra học kì Toán 9, khai ở `kiem_tra` đầu `muc-luc.json` |
| `noi-dung/van/`, `noi-dung/anh/` | Môn Văn, môn Tiếng Anh, cùng cách xếp như `toan/`. Bài kiểm tra Văn 9 ở `van/kiem-tra/`, Tiếng Anh 9 ở `anh/kiem-tra/`, ra đề theo bộ |
| `noi-dung/am-thanh/` | Tiếng giảng và sổ `toan.json`, `van.json`, `anh.json`, do công cụ tạo, không sửa tay |
| `app/khoi-dong.js`, `hoc-lieu.js`, `kho.js` | Mở app, chuyển màn; nạp bài, luật khoá chặng (`daMo`), khoá bài thi (`moThi`), việc tiếp theo; lưu kết quả vào máy. Bài thi đang làm dở để riêng, không gửi cho bố mẹ. Nộp bài nào cũng ghi qua `gomLuu`: lưu một lần, máy hết chỗ thì mọi thứ như chưa nộp |
| `app/cong-thuc.js` | Đọc, vẽ và **tính** công thức, kể cả giá trị có căn. Nhờ tính được nên máy soát được đáp án |
| `app/tao-cau.js`, `lich-on.js` | Đổi số, lấy câu thay, chọn ô cho đáp án đúng; hẹn ngày gặp lại câu cũ |
| `app/hinh-ve.js` | Hình vẽ từ dữ liệu. Đã có `thanh` (thanh chia phần), `truc` (trục số), `bang` (bảng giá trị), `toado` (mặt phẳng toạ độ), `phang` (hình phẳng, hình tròn, hình khối vẽ chếch; mã nằm ở `app/hinh-phang.js`), biểu đồ `cot`, `doan`, `quat`, `tranh`, đồ vật `vat`, chữ chỉ chỗ `cho` (mã nằm ở `app/bieu-do.js`), câu tách phần `cau`, trang vở `vo`, hình của phần tần số, xác suất lớp 9 `solieu`, `nhom`, `haichieu`, `cay` (mã nằm ở `app/hinh-tan-so.js`), hình trụ, nón, cầu `khoi` (mã nằm ở `app/hinh-khoi-tron.js`). Parabol trong `toado` vẽ ở `app/hinh-parabol.js`. Tô miền nghiệm trên trục số ở `app/truc-so.js`, đọc miền ấy ở `app/khoang.js` |
| `app/de-kiem-tra.js` | Bài kiểm tra học kì: ra đề từ nhiều núi, cộng điểm, đồng hồ theo giờ kết thúc. Bài đang làm dở nằm ở chỗ riêng (`hoctot.kt`), không dùng chung với bài thi cuối núi |
| `app/bai-viet.js` | Bài viết tay môn Văn và bài giải Toán 9: ảnh trang vở cất trong máy (IndexedDB), gửi lên kho gia đình, lấy nhận xét về, chữ sai thành câu ôn |
| `app/giao-lai.js` | Bố mẹ giao con làm lại câu chưa vững: gửi từ điện thoại, iPad nhận, ghi kết quả. Luật chặn bài khác là `phaiDoi` trong `khoi-dong.js`, khung nút ở `xem-cau.js` |
| `app/cham-do.js` | Phần bố mẹ đang chấm dở, dùng chung cho bài viết vở và bài kiểm tra, chỉ nhớ trên máy đang chấm |
| `app/trang-sach.js`, `doc-pdf.js` | Trang sách của nhà mình: lấy ảnh trang từ file PDF, gửi lên kho gia đình, iPad tải về, đủ trang thì chặng mới hiện (`locNui` trong `hoc-lieu.js`) |
| `app/dang-cau/` | Mười dạng câu hỏi. `dung-sai` (bốn ý) chỉ Toán 9 dùng; `go-chu`, `xep-chu`, `dien-khung` chỉ môn Tiếng Anh dùng |
| `app/luyen-tu.js`, `nghe.js`, `cau-chu.js`, `ban-phim.js` | Môn Tiếng Anh: máy tự ra câu luyện từ theo năm nấc; loa đọc mẫu; so chữ em gõ, em ghép với đáp án, mở cách viết gọn `[ ]`, `{ / }`; bàn phím chữ, có hàng số khi gõ cả câu |
| `app/man-hinh/` | Bản đồ `ban-do.js`, tấm chọn núi `chon-nui.js`, giảng bài `giang-bai.js`, chọn câu và làm bài `luot-hoc.js`, bài thi `bai-thi.js`, bài nghe nhiều câu cùng màn `bai-nghe.js` (lượt học, bài thi, bài kiểm tra dùng chung), bài kiểm tra học kì `kiem-tra.js` (ô chọn cách làm `tam-kt.js`, bố mẹ chấm `cham-kt.js`), màn kết quả `ket-qua.js`, bài đọc môn Văn `bai-doc.js` (bài dài chia phần: `app/phan-bai.js`), viết vở `viet-vo.js`, bố mẹ chấm `cham-bai.js`, con xem nhận xét `nhan-xet.js`, trang phụ huynh chia mục `phu-huynh.js` (mục Bài viết ở `cham-bai.js`, mục Cài đặt ở `cai-dat.js`, khung trang sách ở `nap-sach.js`), bố mẹ xem `bo-me.js`, danh sách câu con chưa vững và màn xem lại từng câu `xem-cau.js` |
| `app/thuong-hieu.js` | Logo, tên và số điện thoại người làm app. Đổi tên, đổi số chỉ sửa dòng `AI` ở đây |
| `app/giao-dien.css`, `nhan-vat.js`, `canh-nui.js` | Màu sắc và nút, chú sao la, cảnh núi (đã có màu cho lớp 6 đến 9). Màu dịu của trang phụ huynh đặt lại ngay ở `.phu-huynh`, sửa ở đó thì không đụng màn của cháu |
| `app/dong-bo.js`, `cau-hinh.js` | Gửi tiến độ lên Firebase bằng REST. Khoá web để công khai là bình thường, dữ liệu được giữ bằng luật trong `cong-cu/luat-firestore.txt` |
| `cong-cu/` | Soát (Toán 9 có phần soát riêng: `kiem-tra-he.mjs` hệ phương trình, `kiem-tra-bpt.mjs` phương trình tích, ẩn ở mẫu, bất phương trình, `kiem-tra-can.mjs` căn, `kiem-tra-luong-giac.mjs` tỉ số lượng giác, `kiem-tra-duong-tron.mjs` đường tròn, `kiem-tra-bac-hai.mjs` parabol và phương trình bậc hai, `kiem-tra-tan-so.mjs` tần số, xác suất, `kiem-tra-noi-tiep.mjs` góc nội tiếp, tứ giác nội tiếp, `kiem-tra-khoi.mjs` hình trụ, nón, cầu; bài kiểm tra môn Văn soát ở `kiem-tra-bo-de.mjs`, môn Tiếng Anh ở `kiem-tra-bo-de-anh.mjs`), đóng gói (tạo `sw.js`, file này không nằm trong git), máy chủ thử, tạo tiếng; sổ từ tiếng Anh `tu-anh.json` cùng `phien-am.mjs`, `cau-mau.mjs`, `nghe-tu.ps1`, `kiem-tra-anh.mjs`, `soan-anh.mjs`, `trang-nghe.mjs`, từ chờ soạn `tu-nui-anh.txt` là phần riêng của môn Tiếng Anh; `thu/` là các bộ thử chạy bằng Chrome ẩn; `nhieu-nui/` là công cụ khi làm nhiều núi cùng lúc: xếp hàng dùng máy, hợp sổ tiếng, gộp sổ từ và danh sách chặng của môn Tiếng Anh (`gop-anh.mjs`), tìm câu đổi mà chưa ai giải lại (`chua-giai.mjs`), thử máy soát bằng đáp án cố ý sai |
| `.github/workflows/phat-hanh.yml` | Đẩy lên nhánh `main` là GitHub soát lại rồi phát hành |

## 7. Thêm loại hình hoặc ký hiệu mới

**Loại hình mới** phải sửa đủ ba chỗ, thiếu một là hỏng:

1. `app/hinh-ve.js`: thêm vào `LOAI`, vẽ từ dữ liệu, bọc trong một thẻ có lớp `hv-<tên>`; nhờ tên lớp ấy mà cả hình hiện một lượt lúc thầy giảng.
2. `app/giao-dien.css`: kiểu dáng, cạnh các dòng `.hv-`. Hình nằm trên bảng tối khi giảng và trên nền sáng khi hỏi, nên dùng màu nét theo chữ (`currentColor`).
3. `cong-cu/kiem-tra.js`: thêm tên vào `HINH` và soát đủ trường trong hàm `hinh`.

**Ký hiệu mới**: sửa `tachTu`, `doc`, `ve`, `tinh` trong `app/cong-thuc.js`. Máy phải tính được thì mới soát được đáp án. Kiểu câu mới mà máy chưa soát được (bất phương trình, phương trình bậc hai) thì dạy nó trong `soatNghiem` hoặc `motCau` của `kiem-tra.js` trước khi soạn hàng loạt câu.

Xong thì ghi cách viết vào SOAN-BAI.md mục 4 hoặc mục 6, chạy `kiem-tra.js` và `chay.mjs --app` để chắc bài cũ không đổi.

## 8. Chỗ hay vấp

- **Bộ thử báo hỏng**: xem lỗi ở bài hay ở phép đo trước khi sửa, chạy riêng bộ đó một lần nữa để chắc. Mở quá hai lệnh `chay.mjs` cùng lúc thì phần giảng hay báo "không tới nhịp" oan, vì máy đo không kịp.
- **Bộ thử báo đạt** chỉ nói bài chạy đúng, không nói bài hay. Phần đó phải tự đọc và cho anh xem.
- **GitHub phát hành hỏng** ở bước cuối với câu "No artifacts named github-pages" hoặc "Deployment failed, try again later" là trục trặc phía GitHub, không phải lỗi bài. Chạy lại bằng `gh workflow run phat-hanh.yml`, đừng đẩy thêm commit.
- **Thử tắt mạng, thử cập nhật** thì mở iPad giả với tham số cuối của `may` là `true`, để app cất trên ổ đĩa như iPad thật. Mở kiểu thường thì Chrome cất trong bộ nhớ tạm, máy thiếu bộ nhớ là lặng lẽ rơi vài nghìn file rồi báo "tắt mạng không mở được" oan (đo 02/01/2027: bộ nhớ tạm đạt 3 trên 9 lần, ổ đĩa đạt 9 trên 9).
- **Trình duyệt chỉ cho mỗi lượt tải ngầm chừng 5 phút** (đo trên Chrome 27/12/2026), quá giờ thì cắt. Bài nhiều mà mạng chậm thì máy mới cài vướng ngay. App tự tải tiếp phần thiếu sau 20 giây (`theo`, `bat`, `hoi` trong `app/khoi-dong.js`), đừng bỏ đoạn ấy.
- `soat-tieng` in vài dòng "mốc 1/2 câu" là bình thường: chữ sáng lên lệch lời một chút ở câu đó. Đáng lo là "vỡ tiếng", "dài khác sổ", "nhịp".
- **Cất thêm thứ gì vào `localStorage`** thì tìm chữ `hoctot.` trong cả `app/` trước để khỏi trùng tên. Đợt 4 Toán 9 lấy trùng tên với sổ nhận xét đã gửi, suýt gửi sai điểm cho cháu, mà bộ thử vẫn báo đạt.
- Trong ảnh chụp, nút tốc độ không có chữ là do bộ thử chạy nhanh, không phải lỗi.
- Địa chỉ kiểu `#/hoc/y/pt1/a` không bị khoá chặng, để còn thử bài.
- Máy này không có `python` trong đường dẫn lệnh. Sửa nhiều file một lượt thì viết đoạn mã Node trong thư mục tạm, đừng để lại trong dự án. `cong-cu/tao-bieu-tuong.js` đọc thẳng chữ trong `app/nhan-vat.js`, sửa file đó thì thử lại công cụ này.
