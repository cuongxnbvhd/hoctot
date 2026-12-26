# Học Tốt: bàn giao cho phiên làm việc sau

App ôn Toán cấp 2 (sau này thêm Văn, Tiếng Anh), viết cho học sinh muốn lấy lại gốc. Học theo sách **Kết nối tri thức với cuộc sống**. Chạy **không cần mạng** trên một chiếc iPad cũ, bố mẹ xem tiến độ từ xa bằng điện thoại.

Đang chạy thật tại https://cuongxnbvhd.github.io/hoctot/. Đẩy gì lên thì vài phút sau app trên iPad tự nhận, nên không đẩy bài làm dở.

Ba file cần đọc, theo thứ tự:

1. File này: luật chung và quy trình làm một mạch mới.
2. [LO-TRINH.md](LO-TRINH.md): đã làm gì, tiếp theo làm gì, từng chặng dự kiến.
3. [HUONG-DAN.md](HUONG-DAN.md) mục 6 và 8: giọng đọc, cách viết công thức, các dạng câu, các trường của một nhịp giảng. Đọc trước khi viết dòng nội dung đầu tiên.

## Làm việc với chủ dự án

- Trả lời bằng tiếng Việt, xưng em, gọi anh. Nói kết quả trước, tránh thuật ngữ kỹ thuật; chủ dự án không đọc mã.
- **Mỗi lần đẩy lên mạng phải được anh đồng ý.** Trước đó chỉ ghi vào kho trên máy (`git commit`). Lời đồng ý của lần trước không dùng cho lần sau.
- Giao diện (kiểu truyện tranh, chú sao la), giọng đọc và lối giảng **đã được duyệt**. Thêm bài thì giữ nguyên, không tự thiết kế lại.
- Mỗi mạch làm trong một phiên riêng cho gọn. Làm xong một mạch thì cập nhật LO-TRINH.md.
- Nói rõ điều chưa kiểm được. Máy không nghe được tiếng, nên phát âm phải nhờ anh nghe vài câu.

## Những điều anh đã chốt

Phiên sau cứ theo, không hỏi lại, không tự đổi. Anh chốt thêm điều gì thì ghi tiếp vào đây, kèm ngày.

- **Thứ tự các mạch** như bảng trong LO-TRINH.md. Mỗi mạch một phiên, làm trọn mạch rồi mới dừng cho anh xem (25/12/2026).
- **Kiểu truyện tranh, chú sao la, giọng Hải Đăng cho Toán, lối giảng sáu bước** (25/12/2026).
- **Cột bên phải bản đồ** (26/12/2026): một khung gồm thẻ môn, núi đang leo, việc tiếp theo; dưới là câu cần ôn, chuỗi ngày, độ cao, quà. Bấm nút mũi tên thì mở tấm "Chọn núi để leo". Thêm mạch, thêm môn thì cột vẫn cao như cũ, không xếp nút dọc xuống cột nữa. Mã ở `app/man-hinh/chon-nui.js` và `ban-do.js`.
- **Thẻ môn "Toán" luôn hiện**, dù mới có một môn (26/12/2026). Thêm môn thì khai trong `mon.json`, thẻ tự mọc ra.
- **Trên bản đồ không để thứ gì che nhau** (26/12/2026): nhãn lớp tự đứng sang bên kia khi sao la ở gần, biển đỉnh núi nằm trên sừng sao la.
- **Leo từ thấp lên cao** (26/12/2026): trong một núi, chặng chỉ mở khi mọi chặng bên dưới đã có ít nhất 1 sao; chặng đã có sao thì luôn mở để học lại. Mỗi núi tính riêng, em chọn núi nào trước cũng được. Bố mẹ xem từ xa thấy khoá như con nhưng vẫn xem trước được bài. Luật nằm ở `daMo` trong `app/hoc-lieu.js`; địa chỉ kiểu `#/hoc/y/pt1/a` không bị khoá, để còn thử bài.
- **Tiếng giảng nén nhẹ** (26/12/2026): anh được gửi hai mẫu để nghe so sánh rồi bảo làm, nhẹ hơn trước khoảng 40%. `cong-cu/tao-giong.py` tự làm, đừng đổi kiểu nén. Khung ghi độ dài ở đầu file (hàm `ghi_dai`) là bắt buộc: thiếu nó thì trình duyệt đoán sai độ dài tới ba giây, chữ chạy lệch lời.
- **Đổi bố cục màn hình thì vẽ cho anh xem trước**, anh duyệt mới sửa app (26/12/2026).
- **Chất lượng câu hỏi quan trọng hơn vẻ đẹp** (26/12/2026): câu hỏi chỉ nằm trong phạm vi bài vừa giảng; hai, ba câu cuối mỗi ý khó hơn để em nâng cao.
- **Làm lại thì gặp câu khác** (26/12/2026): cùng độ khó, khác số hoặc khác đề, đáp án đúng dời sang ô khác; trong lượt nào cũng xếp từ dễ đến khó.
- **Được ôn bài cũ, nhưng ít thôi** (26/12/2026): mỗi lượt học một ý xen nhiều nhất hai câu bài trước; câu ghép bài cũ với bài mới để ở nhóm nâng cao. Còn lại vẫn là luyện bài đang học.

## Luật không được phạm

- **Kho trên GitHub là công khai.** Không đưa vào file, tên file, lời ghi commit hay địa chỉ web: tên thật, ảnh, tuổi, trường của người học, email hay mật khẩu của gia đình, file `hoc-tot-*.json`. Trong bài và khi thử, dùng tên chung như Minh, Nam, Hà.
- Commit dùng danh tính noreply đã đặt sẵn trong kho này. Đừng đổi.
- **Không đổi tên kho, không đổi địa chỉ app.** Kết quả học lưu theo địa chỉ, đổi là mất.
- **Không đổi mã `id`** của chặng, ý, câu đã phát hành: kết quả của từng câu gắn với mã đó. Sửa lời, sửa số thì được.
- Không đăng nhập, không xoá, không ghi thử vào kho Firebase thật. Bộ thử có kho giả riêng và chặn sẵn mọi lời gọi tới kho thật.
- Mã phải chạy trên **Safari của iPadOS 15.8**: không dùng `:has`, CSS lồng nhau, container query, `dvh`, `structuredClone`, regex lookbehind. Không thêm thư viện, không thêm bước biên dịch.

## Nền tảng

Web thuần HTML, CSS, JavaScript, cài lên màn hình chính như app. `sw.js` lưu cả app lẫn bài và tiếng vào máy, khoảng 20 MB (mỗi mạch thêm chừng 9 MB tiếng). Không có máy chủ riêng.

| Chỗ | Việc |
|---|---|
| `noi-dung/` | Toàn bộ bài học, dạng JSON. Thêm mạch, thêm chặng, thêm môn chỉ sửa ở đây |
| `noi-dung/toan/muc-luc.json` | Danh sách mạch và chặng của môn Toán, đúng thứ tự hiện trên bản đồ |
| `noi-dung/am-thanh/` | Tiếng giảng và sổ `toan.json`, do công cụ tạo, không sửa tay |
| `app/cong-thuc.js` | Đọc, vẽ và **tính** công thức. Nhờ tính được nên máy soát được đáp án |
| `app/tao-cau.js`, `app/lich-on.js` | Đổi số ngẫu nhiên, lấy câu thay, chọn ô cho đáp án đúng; đếm số lần gặp từng câu, hẹn ngày gặp lại (1, 3, 7, 16, 35 ngày) |
| `app/hinh-ve.js` | Hình vẽ từ dữ liệu. Mới có `thanh` (thanh chia phần) và `truc` (trục số) |
| `app/man-hinh/luot-hoc.js` | Chọn câu cho một lượt: bao nhiêu câu dễ, vừa, nâng cao (`KHUNG`), xen câu bài cũ |
| `app/man-hinh/` | Bản đồ (`ban-do.js`, tấm chọn núi ở `chon-nui.js`), giảng bài, làm bài, phụ huynh, bố mẹ xem |
| `app/dong-bo.js`, `app/cau-hinh.js` | Gửi tiến độ lên Firebase bằng REST. Khoá web để công khai là bình thường, dữ liệu được giữ bằng luật trong `cong-cu/luat-firestore.txt` |
| `cong-cu/kiem-tra.js`, `dong-goi.js` | Soát nội dung, rồi tạo `sw.js` (file này không nằm trong git, GitHub tự tạo lại) |
| `cong-cu/thu/` | Các bộ thử tự động, chạy bằng Chrome ẩn |
| `.github/workflows/phat-hanh.yml` | Đẩy lên nhánh `main` là GitHub soát lại rồi phát hành |

Cây nội dung: môn → **mạch** (một ngọn núi) → **chặng** (một file) → **ý** (một bài giảng và 7 đến 9 câu). Mỗi ý học chừng 10 đến 15 phút. Vào chặng mới có kiểm tra nhanh 5 câu, cuối chặng có thử thách 8 câu lấy sao.

## Làm một mạch mới, từng bước

Làm thẳng trong thư mục này, git giữ được bản cũ.

1. **Chốt danh sách chặng** theo LO-TRINH.md. Tra từng bài trên mạng (vietjack.com hoặc loigiaihay.com, bộ Kết nối tri thức) để biết sách dạy tới đâu, gọi tên thế nào. Chỉ lấy thứ tự và từ ngữ chung, không chép lời văn hay bài tập của họ. Chỉ giữ thứ cần cho đích của mạch, bỏ phần rườm rà.
2. **Viết trọn chặng đầu tiên**, tạo tiếng cho chặng đó, rồi mở app thử trong khung trình duyệt (`#/hoc/y/pt1/a` là vào thẳng ý a), tự xem kỹ rồi viết tiếp cả mạch. Từ mạch 2 anh dặn không dừng hỏi giữa chừng. Mẫu về lời giảng: `noi-dung/toan/lop-6/ps1.json` (bài mở đầu) và `noi-dung/toan/lop-8/ps7.json` ý b (bài lớp 8 nối với lớp 6).
3. Khai báo trong `muc-luc.json`. `id`, `ten`, `lop` phải trùng với file chặng.
4. `node cong-cu/kiem-tra.js pt1` sau mỗi chặng, sửa tới khi hết lỗi.
5. **Tự làm lại bằng tay** từng câu mà lệnh trên liệt kê là máy không soát được, rồi đọc lại mọi gợi ý và lời giải.
6. Tạo tiếng (lệnh ở dưới). Sửa lời thì chạy lại, máy chỉ đọc câu mới. Mỗi câu mất vài giây.
7. `node cong-cu/thu/chay.mjs <các chặng mới>`, rồi `node cong-cu/thu/chup.mjs <chặng>` và **mở ảnh ra xem bằng mắt** cả bảng lẫn câu hỏi. Có sửa mã trong `app/` thì chạy thêm `--app`.
8. `node cong-cu/dong-goi.js`, commit trên máy, cập nhật LO-TRINH.md.
9. Báo anh: đã có gì, thử được gì, chưa kiểm được gì. Hỏi anh có đẩy lên không.
10. Anh đồng ý thì `git push`, đợi GitHub Actions xong, rồi `node cong-cu/thu/web-that.mjs <chặng mới>`.

## Các lệnh

```
node cong-cu/kiem-tra.js [pt1]              soát nội dung; có mã chặng thì kể thêm chỗ máy không soát được
node cong-cu/dong-goi.js                    soát và đóng gói; bài chưa có tiếng thì dừng
node cong-cu/may-chu.js                     mở thử ở http://localhost:8123
node cong-cu/thu/chay.mjs pt1 pt2           thử các chặng này (giảng, câu hỏi, tiếng), khoảng 1 phút cho hai chặng
node cong-cu/thu/chay.mjs --app             thử khung: màn hình, cập nhật, tắt mạng, xem từ xa, khoảng 1 phút
node cong-cu/thu/bai-giang.mjs pt1          chỉ thử phần giảng (cau-hoi.mjs: câu hỏi, tieng.mjs: tiếng)
node cong-cu/thu/luot.mjs [pt1]             học đi học lại sáu lượt: câu có đổi không, có từ dễ đến khó không
node cong-cu/thu/chup.mjs pt1/a [--cau]     ảnh ghép mọi nhịp giảng, hoặc mọi câu hỏi
node cong-cu/thu/web-that.mjs               thử trang thật sau khi đẩy
```

Thêm `--co=768x1024` cho `bai-giang`, `cau-hoi`, `chup` để đổi cỡ màn. Ảnh nằm ở thư mục tạm `hoc-tot-thu`, lệnh nào cũng in ra đường dẫn. Trong ảnh, nút tốc độ không có chữ là do bộ thử chạy nhanh, không phải lỗi. Cần Node 22 trở lên và Chrome, máy này có đủ.

Tạo tiếng: chủ dự án bấm đúp `Tao-giong.cmd`. Trong phiên làm việc thì gọi bằng Bash, bài dài nên chạy nền:

```
HF_HOME=D:/Hoc-Tot-giong-doc/mo-hinh HF_HUB_OFFLINE=1 PYTHONUTF8=1 D:/Hoc-Tot-giong-doc/moi-truong/Scripts/python.exe cong-cu/tao-giong.py pt1 pt2
```

Các file `.cmd` là để bấm đúp, có dòng chờ phím ở cuối. `Day-len.cmd` đẩy lên mạng thật.

## Thế nào là một bài đạt

**Lời giảng.** Bản đầu tiên từng bị chê là như máy đọc. Bản được duyệt theo sáu bước ghi ở HUONG-DAN.md mục 8. Ngoài ra:

- Mỗi ý 10 đến 14 nhịp, mỗi nhịp một ý nhỏ, 2 đến 4 câu ngắn, `noi` không quá 180 ký tự kể cả dấu cách.
- Mở bằng chuyện thật hoặc câu đố, cho đoán rồi mới dạy. Mỗi ý có ít nhất một chỗ để em nghĩ (`cho`) và một câu em tự làm (`chon`).
- Mỗi lựa chọn sai phải đoán trúng chỗ em nghĩ nhầm và hỏi lại một câu. Không đưa đáp án, không nói "sai rồi" trống không.
- Lời khen nói đúng việc em vừa làm được, và mỗi chỗ một khác. Trước khi xong, đọc lướt mọi câu mở đầu và câu khen trong mạch, thấy lặp thì đổi.
- Đáp án đúng của câu `chon` giữa giờ rải đều ba ô, vì app giữ nguyên thứ tự đã viết (câu hỏi cuối ý thì app tự đảo).
- Thầy nói đang làm gì thì bảng phải hiện đúng thứ ấy, có đủ đề. Câu hỏi không hỏi thứ bài giảng chưa dạy.
- Có so sánh gần gũi: chia bánh, trên sao dưới vậy, phân số mặc áo có chữ. Kéo bài cũ sang bài mới: "bài này là bài lớp sáu có thêm chữ".
- Toán xưng thầy, gọi em. Văn sau này xưng cô.

**Lời nói và bảng tách nhau.** Lời nói (`noi`, `dap`, `khen`, `khen_lai`, `sua`) viết hết bằng chữ: "x bình phương trừ bốn", "âm ba phần tư", không có chữ số hay ký hiệu. Công thức để ở `bang` hoặc `cot`. Tránh viết tắt và chữ cái đứng lẻ ngoài x, y; chữ khác thì thêm cách đọc vào `CACH_DOC` trong `cong-cu/tao-giong.py`.

**Bảng.** Không được cuộn trên iPad. Quá khoảng 4 dòng phân số thì thêm `"xoa": true` để sang bảng mới. Trên điện thoại (chỉ bố mẹ xem) thì cuộn được.

**Câu hỏi.** Chỉ hỏi thứ bài giảng của ý đó đã dạy. Mỗi ý 7 đến 9 câu, trộn ba, bốn dạng trong năm dạng, viết theo thứ tự từ dễ đến khó. Câu nào cũng ghi `muc`: 1 dễ, 2 vừa, 3 nâng cao; mỗi ý có **ít nhất 2 câu dễ, 3 câu vừa, 2 câu nâng cao**. Câu nâng cao vẫn dùng đúng kiến thức của ý, chỉ thêm một bước nghĩ (đi ngược, ghép hai bước, đọc lời văn), hoặc ghép với một bài đã học trước đó, mỗi ý không quá một, hai câu ghép.

Câu nào cũng phải đổi được khi em làm lại: bài tính toán thì dùng `tham` để đổi số; bài chữ nhiều, đổi số ra kết quả xấu thì viết sẵn câu thay trong `khac`, cùng kiểu và cùng độ khó, không trùng ví dụ trên bảng. Câu `chon`: mỗi đáp án nhiễu là một lỗi thật hay gặp, có `vi` giải thích; đáp án là số hay biểu thức thì có `bang` để máy soát. Câu nào cũng có `goi_y` từng bước và `giai`.

**Mức độ.** Lớp 6 đến 8 là để lấy lại gốc: phần lớn câu dễ hiểu, dễ làm, em thấy mình làm được; hai, ba câu cuối mỗi ý khó hơn một chút. Không đề thi, không đồng hồ, không câu đúng/sai bốn ý. Những thứ đó để dành cho lớp 9.

## Chỗ hay vấp

- Công cụ soát tính được đẳng thức, so sánh và những đáp số ghi ở HUONG-DAN.md mục 8. Dòng có `~` ở đầu thì nó không coi là đẳng thức, nhưng phương trình bậc nhất một ẩn thì nó giải được và so nghiệm. Bài lời văn phải ghi thêm `pt` (và `hoi`), nó chỉ soát phần giải, không biết phương trình có dịch đúng lời văn không. Phương trình bậc hai, hệ phương trình, bất phương trình thì chưa soát được. Đổi thứ tự hai bước trong `sap-xep`, viết sai lời trong gợi ý thì nó cũng không biết.
- Câu thay trong `khac` cũng phải tự làm lại bằng tay như câu gốc; công cụ soát in riêng từng bản ("bản 2").
- Khai báo mạch vào `muc-luc.json` là mạch hiện ngay trên bản đồ. Bài chưa có tiếng thì `dong-goi.js` không đóng gói, cả ở máy này lẫn trên GitHub, nên không lên iPad được. Cần thử trên máy thì thêm `--chua-du-tieng`.
- Câu `tim-loi`: máy coi các dòng là một chuỗi biểu thức bằng nhau, hoặc một chuỗi phương trình cùng nghiệm. Dòng nào không phải hai kiểu đó thì đặt `"khong_kiem": true` và tự soát.
- `soat-tieng` in ra vài dòng "mốc 1/2 câu" là bình thường: chữ sáng lên lệch lời một chút ở câu đó. Đáng lo là "vỡ tiếng", "dài khác sổ", "nhịp".
- Bộ thử hỏng thì xem lỗi ở bài hay ở phép đo trước khi sửa. Chạy riêng bộ đó một lần nữa để chắc. Mở quá hai lệnh `chay.mjs` cùng lúc thì phần giảng hay báo "không tới nhịp" oan, vì máy đo không kịp.
- Câu có `tham` mà điều kiện trong `voi` quá chặt thì app phải bốc số rất nhiều lần, quá 2000 lần là báo lỗi giữa bài. Chọn khoảng số sao cho cứ vài lần bốc là trúng, và có ít nhất chục đề khác nhau.
- Bộ thử chỉ nói bài chạy đúng, không nói bài hay. Phần đó phải tự đọc và cho anh xem.
