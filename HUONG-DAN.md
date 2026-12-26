# Học Tốt: hướng dẫn sử dụng

## 1. Xem thử trên máy tính

Bấm đúp **Chay-thu.cmd**. Trình duyệt tự mở app ở `http://localhost:8123`.
Cửa sổ đen hiện thêm một địa chỉ cho iPad cùng Wi-Fi, dùng để xem thử giao diện. Cách này **chưa chạy offline**.
Nếu Windows hỏi quyền mạng, chọn cho phép với mạng riêng (Private).

## 2. Đưa app lên mạng và cài lên iPad

Địa chỉ của app: **https://cuongxnbvhd.github.io/hoctot/** (GitHub Pages, miễn phí). Đừng đổi tên kho sau khi đã cài lên iPad, vì kết quả học lưu theo địa chỉ. Kho trên GitHub phải để công khai (gói miễn phí yêu cầu vậy), nên trong thư mục này **không để tên thật, ảnh hay file sao lưu của cháu**. File `hoc-tot-*.json` đã được chặn sẵn, không bị đẩy lên.

Cài lên iPad, làm một lần:

1. Bật Wi-Fi, mở địa chỉ của app bằng **Safari** (không dùng Chrome).
2. Chạm nút **Chia sẻ**, chọn **Thêm vào MH chính**, rồi **Thêm**.
3. Mở app từ biểu tượng Học Tốt khi còn mạng, để yên tới khi hiện dòng **Đã tải đủ bài. Giờ tắt mạng vẫn học được.** Lần đầu tải khoảng 20 MB, nhanh hay chậm tuỳ Wi-Fi.
4. Tắt Wi-Fi, mở lại app, vào nghe thử một bài. Có tiếng là đã xong. Bật lại Wi-Fi.
5. Gõ tên của cháu ở màn hình đầu. Tên và kết quả học chỉ nằm trong iPad này.

## 3. Đẩy bài mới, iPad tự cập nhật

Sửa bài xong, bấm đúp **Day-len.cmd**. Mọi việc sau đó tự chạy:

1. Soát lỗi trên máy này. Còn lỗi thì dừng, không đẩy gì lên.
2. Đẩy lên GitHub. GitHub soát lại lần nữa rồi phát hành, thường mất vài phút.
3. iPad có Wi-Fi sẽ tự tải bài mới khi mở app, khi quay lại app, và mỗi 30 phút khi app đang mở.
4. Đang ở bản đồ thì app đổi ngay và báo **Vừa cập nhật bài mới**. Đang nghe giảng hay làm bài thì đợi về bản đồ mới đổi. Tiến độ giữ nguyên.

iPad không có mạng thì vẫn học bản đang có. Muốn xem GitHub đã phát hành xong chưa: mở kho trên github.com, vào mục **Actions**.

## 4. Bố mẹ xem app của con từ điện thoại, máy tính

iPad gửi tiến độ lên một kho riêng của gia đình trên Firebase (của Google, gói miễn phí Spark, không cần thẻ). Bố mẹ đăng nhập cùng một tài khoản là mở được app như con đang học.

### Tạo kho, làm một lần trên máy tính

**Đã làm ngày 25/12/2026:** dự án `hoctot-f5261`, đặt ở Singapore, gói miễn phí. Chỉ cần làm lại các bước dưới nếu muốn lập kho khác. Đổi mật khẩu gia đình: vào Firebase, **Authentication**, thẻ **Users**.

Tên nút trên trang Firebase có thể khác đôi chút.

1. Vào https://console.firebase.google.com bằng tài khoản Google, tạo một dự án mới. Google Analytics không cần, tắt đi.
2. Mục **Firestore** (trong Databases & Storage), bấm **Create database**: chọn **Standard**, giữ tên `(default)`, nơi đặt `asia-southeast1` (Singapore), chọn **Production mode**.
3. Trong Firestore, mở thẻ **Rules**, xoá hết, dán nội dung file `cong-cu/luat-firestore.txt`, bấm **Publish**. Bước này giữ cho chỉ tài khoản của gia đình đọc được dữ liệu của cháu.
4. Mục **Authentication** (trong Security), bấm **Get started**, mở thẻ **Sign-in method**, bật **Email/Password**, bấm **Save**.
5. Thẻ **Users**, bấm **Add user**: nhập email và một mật khẩu riêng cho gia đình. Bố và mẹ dùng chung tài khoản này.
6. Thẻ **Settings**, mục **User actions**: nếu có ô cho phép tạo tài khoản mới (create, sign-up) thì bỏ chọn, để người lạ không tạo thêm tài khoản trong kho.
7. Biểu tượng bánh răng, **Project settings**, thẻ **General**, mục **Your apps**: bấm biểu tượng web `</>`, đặt tên, bấm **Register app** (không cần Firebase Hosting). Chép `projectId` và `apiKey` hiện ra vào file `app/cau-hinh.js`. Hai giá trị này không phải mật khẩu. **Không ghi mật khẩu vào bất kỳ file nào.**
8. Bấm đúp **Day-len.cmd**.

### Bật trên iPad, làm một lần

Mở app, chạm **Phụ huynh**, tìm mục **Bố mẹ xem từ xa**, nhập email và mật khẩu gia đình. Hiện "Lần gửi gần nhất: vừa xong" là được.

### Xem trên điện thoại hoặc máy tính

Mở địa chỉ của app, chạm **Bố mẹ đăng nhập để xem app của con**. Lần sau mở lại không phải đăng nhập. Trên điện thoại cũng có thể thêm vào màn hình chính.

- Thấy đúng bản đồ của con, con đang học bài nào, mở được bài giảng và bài tập. Bấm **Số liệu** để xem số phút học, phần đang yếu, từng chặng.
- Bấm làm thử thoải mái, không tính vào tiến độ của con.
- Con phải leo lần lượt: chặng dưới có ít nhất 1 sao thì chặng trên mới mở. Có 1 sao khi đúng ngay lần đầu 5 trên 8 câu Thử thách, hoặc 4 trên 5 câu Kiểm tra nhanh. Chặng còn khoá thì bố mẹ chạm vào, chọn **Xem trước** là mở được.
- Đây không phải chiếu trực tiếp màn hình iPad. Tiến độ thường lên chậm khoảng một đến hai phút, và chỉ lên khi iPad có mạng. Mất mạng thì iPad để dành, có mạng gửi bù.
- Dữ liệu gửi lên: tên cháu đặt trong app, kết quả từng câu, số phút học, phần thưởng. Nên dùng tên gọi ở nhà. Mã phụ huynh không gửi đi.
- iPad hỏng hoặc lỡ xoá app: cài lại, đăng nhập ở mục **Bố mẹ xem từ xa**, chọn học tiếp phần cũ.

## 5. Khoá iPad chỉ dùng app này

1. Cài đặt → Trợ năng → **Truy cập được hướng dẫn** → bật, rồi đặt mật mã.
2. Mở Học Tốt, bấm nhanh nút Home 3 lần, chọn **Bắt đầu**.
3. Muốn thoát: bấm nút Home 3 lần và nhập mật mã.

Cứ để Wi-Fi bật để iPad nhận bài mới và gửi tiến độ. Khoá như trên thì cháu cũng không mở được app khác.

## 6. Giọng giảng bài

Tiếng giảng được tạo sẵn thành file trong `noi-dung/am-thanh/`, nên iPad nghe được khi không có mạng. Giọng của từng môn ghi ở `"giong"` trong `noi-dung/mon.json`: môn Toán là **Hải Đăng** (thầy), môn Văn sau này là **Đoan Trang** (cô).

Viết bài mới hoặc sửa lời giảng xong, bấm đúp **Tao-giong.cmd**. Công cụ chỉ đọc những câu còn thiếu hoặc vừa sửa. Câu nào nghe chưa ưng thì đọc lại riêng câu đó:

```
Tao-giong.cmd --lai "Bằng nhau chằn chặn"
```

- Bộ giọng VieNeu-TTS nằm ở `D:\Hoc-Tot-giong-doc`, chỉ cần trên máy tạo tiếng, iPad không cần. Để chỗ khác thì đặt biến `GIONG_DOC`.
- Đọc sai một chữ cái đứng riêng (ví dụ chữ x): sửa dòng `CACH_DOC` trong `cong-cu/tao-giong.py`.
- Muốn dùng giọng thu âm thật: đặt file vào `noi-dung/am-thanh/`, rồi thêm `"tieng": "am-thanh/ten-file.m4a"` vào nhịp giảng.
- Bài chưa có tiếng tạo sẵn thì app tạm dùng giọng có sẵn trong máy.
- Tiếng tạo bằng VieNeu-TTS v3 Turbo của Phạm Nguyễn Ngọc Bảo, giấy phép Apache-2.0.

## 7. Trang phụ huynh

Chạm **Phụ huynh** ngay dưới lời chào, đặt mã 4 số ở lần đầu. Trong đó có số phút học, phần đang yếu, phần thưởng và sao lưu.

- Chưa bật "Bố mẹ xem từ xa" thì **sao lưu mỗi tuần một lần**, vì xoá biểu tượng app là mất tiến độ.
- Quên mã: ở màn nhập mã, chạm 10 lần vào dòng chữ "Nhập mã phụ huynh" để đặt mã mới.

## 8. Thêm hoặc sửa bài (không sửa mã)

Nội dung nằm trong `noi-dung/`:

| Muốn | Làm |
|---|---|
| Sửa một câu | Mở file chặng, ví dụ `toan/lop-6/ps1.json` |
| Thêm chặng, thêm mạch | Thêm file chặng, khai báo trong `toan/muc-luc.json` |
| Thêm môn | Thêm thư mục môn (có `muc-luc.json`), khai báo trong `mon.json`. Ghi thêm `"mau"` (ví dụ `"#7A45D6"`) thì khung học của môn đó mang màu riêng, không ghi thì là xanh dương |
| Đổi mốc núi | Sửa `moc-nui.json` |

Sau khi sửa, bấm đúp **Dong-goi.cmd**. Công cụ soát công thức và những đáp án tính được, báo rõ câu nào sai, và chỉ đóng gói khi không còn lỗi và bài đã có tiếng. Vừa ý rồi thì bấm **Day-len.cmd** để gửi tới iPad (mục 3).

### Cách viết công thức (giữa hai dấu `$`)

| Viết | Hiện ra |
|---|---|
| `$3/4$`, `$(x+1)/(x-2)$` | phân số, phân thức |
| `$x^2$` | x mũ 2 |
| `$2*3$`, `$6:2$`, `$x != 3$` | dấu nhân, chia, khác |
| `$1/3 = ?/12$` | có ô trống |
| `$~x = 3$` | dấu `~` báo "không phải đẳng thức luôn đúng", công cụ soát lỗi bỏ qua |

### Năm dạng câu hỏi

Cách nhanh nhất để viết câu mới là chép một câu cùng dạng rồi sửa. Câu nào cũng có `id` (chữ của ý và số, như `a1`, không trùng trong chặng), `dang`, `de`, `goi_y` (danh sách gợi ý từng bước), `giai` (danh sách dòng lời giải, bắt buộc), `muc` (1 dễ, 2 vừa, 3 nâng cao); thêm `hinh` nếu cần. Mỗi ý có ít nhất 2 câu dễ, 3 câu vừa, 2 câu nâng cao, viết từ dễ đến khó.

| `dang` | Trường riêng |
|---|---|
| `chon` chọn đáp án | `dung`: chữ của đáp án đúng. `nhieu`: các đáp án sai, viết `{"c": "$2/3$", "vi": "vì sao sai"}`. `bang`: biểu thức gốc, không có dấu `$`, để máy soát đáp án |
| `dien` điền số | `dap`: đáp số. `kieu`: `"phan-so"` thì có ô tử và ô mẫu. `toi_gian`: bắt rút gọn. `truoc`, `don_vi`: chữ đứng trước và sau ô |
| `sap-xep` xếp các bước | `buoc`: viết đúng thứ tự, app tự xáo |
| `ghep` ghép cặp | `cap`: `[["trái", "phải"], ...]` |
| `tim-loi` bắt lỗi | `dong`: các dòng bài giải. `sai`: dòng sai, **đếm từ 0**. `sua`: viết lại cho đúng. `khong_kiem`: tắt soát khi các dòng không phải chuỗi bằng nhau |

Máy tự tính được đáp số của câu `dien` khi đề có dạng `$~... = ?$`, hoặc cả đề là một trong các mẫu `Tính: $...$`, `Rút gọn về tối giản: $...$`, `Tính rồi rút gọn: $...$`, `Rút gọn rồi tính: $...$`. Máy cũng tự giải được **phương trình bậc nhất** và tính được **giá trị biểu thức**:

- Đề có `Tìm $x$ biết $~2x + 3 = 11$` hoặc `Giải phương trình $~...$`: máy giải rồi so với đáp số, và báo nếu một đáp án nhiễu cũng là nghiệm.
- Đề có `Tính giá trị của $...$ khi $~x = -2$`: máy thay số rồi so.
- `sap-xep` và `tim-loi` gồm các dòng phương trình: mọi dòng đúng phải cùng nghiệm, dòng sai phải ra nghiệm khác.
- Bài lời văn thì ghi thêm `"pt"`: phương trình của bài, không có `$` hay `~`, ví dụ `"pt": "2x + 4*(36-x) = 100"`. Đề hỏi thứ khác với x thì thêm `"hoi"`, ví dụ `"hoi": "36-x"`. Máy giải giúp, nhưng phương trình có dịch đúng lời văn hay không thì vẫn phải tự đọc.
- `"nghiem": "3"`: nghiệm mà đáp án đúng phải có, dùng khi đáp án là một phương trình.

Đề kiểu khác thì phải tự làm lại. Gõ `node cong-cu/kiem-tra.js ps7` để xem trong chặng ps7 câu nào máy không soát được.

Câu có `"tham"` tự đổi số mỗi lần làm. `"tham": { "a": "1..5", "b": "3|5|7" }` thì `{a}` là một số từ 1 đến 5, `{b}` là một trong ba số. Trong ngoặc nhọn tính được luôn: `{a*b}`, `{-a}`. `"voi": ["a < b", "ucln(a;b) = 1"]` là điều kiện của số. Số có thể âm thì viết `({a})` khi đứng sau dấu phép tính. Đơn vị ngay sau công thức thì nối bằng dấu cách không ngắt `\u00a0` để khỏi rớt dòng.

Câu không có `tham` thì phải có **câu thay**, để em làm lại không gặp y câu cũ:

```json
{ "id": "a3", "dang": "chon", "muc": 2, "de": "Tính: $15 + (-20)$", "dung": "$-5$", "nhieu": [...], "goi_y": [...], "giai": [...],
  "khac": [ { "de": "Tính: $-8 + 14$", "dung": "$6$", "nhieu": [...], "goi_y": [...], "giai": [...] } ] }
```

Câu thay chỉ được mượn của câu gốc `id`, `dang`, `muc`, `de`, `kieu`, `toi_gian`, `truoc`, `don_vi`, `khong_kiem`. Mọi trường khác (đáp án, `bang`, `pt`, gợi ý, lời giải, hình) phải viết lại đủ. Câu `chon` thì câu thay có cùng số đáp án với câu gốc. App lần lượt dùng câu gốc, câu thay, rồi quay lại câu gốc.

### App chọn câu thế nào

- Học một ý: 2 câu dễ, 3 câu vừa, 2 câu nâng cao. Lần đầu theo đúng thứ tự đã soạn, học lại thì đảo câu trong từng mức và ưu tiên câu em ít gặp.
- Xen thêm nhiều nhất 2 câu bài trước đã đến hẹn ôn. Chưa có câu nào đến hẹn thì hỏi lại 1 câu mức vừa của bài ngay trước, nếu em đã học bài đó.
- Kiểm tra nhanh: 2 dễ, 2 vừa, 1 nâng cao. Thử thách: 3 dễ, 3 vừa, 2 nâng cao, rải đều các ý trong chặng.
- Lượt nào cũng xếp từ dễ đến khó. Mỗi lần gặp lại, đáp án đúng dời sang ô kế tiếp.

### Khung một file chặng

```json
{ "id": "pt1", "ten": "...", "lop": 6, "sgk": "Toán 6, Bài 13", "mo_ta": "một, hai câu",
  "y": [ { "id": "a", "ten": "...", "giang": [các nhịp], "ghi_nho": ["..."], "cau": [các câu] } ] }
```

### Một nhịp giảng bài

```json
{ "noi": "Lời giảng, viết bằng chữ", "bang": "Phần hiện trên bảng: $3/4 = 6/8$" }
```

| Thêm vào nhịp | Tác dụng |
|---|---|
| `"xoa": true` | xoá bảng trước khi viết |
| `"cot": ["$3/5$", "$(x + 1)/(x - 2)$"]` | hai cột cạnh nhau để so sánh; dòng sau viết `$= ...$` thì nối tiếp cột đó |
| `"hinh": {"loai": "thanh", "ds": [{"tu": 3, "mau": 4, "nhan": "$3/4$"}]}` | thanh chia phần, tô màu 3 trong 4 phần |
| `"hinh": {"loai": "truc", "tu": -4, "den": 4, "chia": 1, "diem": [{"x": "-3", "nhan": "$-3$"}]}` | trục số từ −4 đến 4; `chia` là số vạch trong một đơn vị. `nhan` nên ngắn, một hai từ, vì nó nằm trên một dòng |
| `"cho": 4` | nói xong thì im lặng 4 giây cho em nghĩ, có nút "Em nghĩ xong rồi" |
| `"dang": "mung"` | dáng của chú sao la: `chao`, `noi`, `nghi`, `mung`, `dong-vien`, `leo` |
| `"chon"`, `"doan": true`, `"dap"` | đoán thử, không chấm; mỗi lựa chọn một câu đáp lại |
| `"chon"`, `"dung"`, `"khen"`, `"sua"` | câu hỏi giữa giờ. Ở đây `"dung"` là **số thứ tự** của lựa chọn đúng, đếm từ 0 (khác với câu hỏi `chon`). `"sua"` viết thành danh sách, ô của lựa chọn đúng để `null`, thì mỗi lựa chọn sai có gợi ý riêng và em được chọn lại; `"khen_lai"` là câu khen khi em tự sửa được |

### Viết lời giảng cho ra lời thầy cô

Bài mẫu: `toan/lop-6/ps1.json`. Mỗi ý đi theo sáu bước:

1. **Gợi tò mò** bằng một chuyện thật hoặc một câu đố, cho em đoán thử trước khi học.
2. **Cho em nhìn và tự phát hiện**, hỏi rồi chờ em nghĩ, chưa vội nêu quy tắc.
3. **Gọi tên quy tắc** sau khi em đã thấy, kèm một câu ngắn dễ nhớ.
4. **Làm mẫu và nói ra cách nghĩ**: nhìn vào đâu trước, vì sao làm bước đó.
5. **Em thử ngay.** Chọn sai thì đoán xem em nghĩ nhầm ở đâu, gợi ý một câu hỏi, không đưa luôn đáp án.
6. **Dặn lỗi hay gặp, rồi chốt**: học xong dùng vào việc gì.

Viết như đang nói với một em: Toán xưng thầy, Văn xưng cô, câu ngắn, có hỏi, có ngắt. Khen đúng việc em vừa làm được, không khen chung chung. Đọc to lên, thấy ngượng miệng thì sửa.

## 9. Trong thư mục có gì

- `app/`: khung chung. `giao-dien.css` là màu sắc và nút, `nhan-vat.js` là chú sao la, `canh-nui.js` là cảnh núi, `man-hinh/` là các màn hình, `dang-cau/` là các dạng câu hỏi, `phong/` là phông Be Vietnam Pro.
- `noi-dung/`: bài học. `hinh/`: biểu tượng. `cong-cu/`: soát lỗi, đóng gói, chạy thử; `cong-cu/thu/` là các bộ thử tự động.
- `app/dong-bo.js`: gửi và nhận tiến độ. `app/cau-hinh.js`: địa chỉ kho của gia đình, để trống thì app không gửi gì ra ngoài.
- `.github/workflows/phat-hanh.yml`: việc GitHub tự làm mỗi lần đẩy bài lên.
- `sw.js`: do công cụ đóng gói tự tạo, không sửa tay.
- `CLAUDE.md`: bản bàn giao để mỗi phiên làm việc mới với Claude đọc trước. `LO-TRINH.md`: đã có bài nào, sắp làm bài nào.
