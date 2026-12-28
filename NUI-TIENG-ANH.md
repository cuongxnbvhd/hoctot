# Làm một núi Tiếng Anh

Dành cho phiên nhận câu **"Làm tiếp Núi 2 Tiếng Anh"** (hay núi 3, 4, 5). Anh nhắn đúng một câu ấy là đủ, không hỏi lại anh: thiết kế, giọng đọc, danh sách chặng, từ mới đều đã chốt. Làm trọn núi theo sổ này, xong mới báo anh và hỏi một điều duy nhất: có đẩy lên mạng không.

Anh đã chốt: **Opus soạn, Opus khác rà**. Nếu phiên này không chạy bằng Opus thì báo anh một câu để anh đổi, trước khi soạn.

Núi 1 (ca1 đến ca9, `thi-ca`) đã xong, đang chạy trên iPad. App, dạng bài, máy soát, giọng đọc đều có đủ, **phiên sau chỉ soạn nội dung**, gần như không phải sửa mã. Thấy mình đang sửa mã trong `app/` thì dừng lại nghĩ: núi 1 làm được thứ ấy bằng cách nào?

## 1. Đọc gì trước

Theo thứ tự này. Lấy đúng phần cần, đừng mở cả file:

1. Sổ này, trừ phần ghi sẵn của núi khác ở mục 6.
2. Chuẩn soạn bài: `sed -n '/^## 1\./,/^## 4\./p;/^## 8\./,/^## 9\./p;/^## 10\./,/^## 11\./p;/^## 12\./,$p' SOAN-BAI.md`. Mục 6, 7 tra khi cần, các mục khác là của Toán, Văn.
3. Bảng chặng, các ý, chuyện mở bài: `sed -n '/^## Môn Tiếng Anh/,/^### Núi 3/p' LO-TRINH.md` (làm núi 3 thì đổi số cuối thành 4).
4. Chặng mẫu ở dạng viết gọn, ghi ra file rồi mở đọc trọn ý a và ý b. Đây là thứ phải bắt chước, cả giọng nói lẫn cách ra câu: `node cong-cu/soan-anh.mjs ca3 2>/dev/null > T/ca3.mjs`
5. Mười lăm dòng đầu của `cong-cu/soan-anh.mjs`: cách gọi `T`, `C`, `G`, `M`, `L`, `D`, `P` trong bản viết gọn.

Phiên trước có thể đứt giữa chừng. Xem `git log --oneline -8`, `git status --short` và mạch của núi trong `noi-dung/anh/muc-luc.json`: chặng nào có rồi thì làm tiếp từ chặng sau, đừng soạn lại.

## 2. Từng bước

`T` trong các lệnh là đường dẫn thư mục tạm của phiên. Lệnh chạy bằng Bash, đứng ở thư mục dự án. Dòng `ExperimentalWarning: localStorage` là vô hại.

### Bước 1. Soạn một chặng

```
node cong-cu/soan-anh.mjs --khung nv1 2>/dev/null > T/nv1.mjs
```

Khung có sẵn: danh sách chữ được dùng, tên chặng, số bài trong sách, mười thẻ từ kèm phiên âm và nghĩa, chỗ cho từng nhịp, từng câu. Điền vào, rồi chạy `node T/nv1.mjs`, máy ghi thẳng ra file JSON. Đừng viết JSON bằng tay. Bản gọn mất thì lấy lại từ bài đã ghi: `node cong-cu/soan-anh.mjs nv1`.

**Ghi ra file rồi mới khai.** Thêm mạch vào `noi-dung/anh/muc-luc.json`, sau mạch trước nó, mới có chặng nào thì khai chặng ấy: khai một chặng chưa có file là mọi công cụ đều dừng. `thi` thêm sau cùng, ngay sau `dich`.

```json
{ "id": "nguoi-vat", "ten": "Người và vật", "dich": "Đỉnh So sánh lớp 8",
  "chang": [ { "id": "nv1", "lop": 6, "ten": "Đếm được hay không?", "file": "lop-6/nv1.json" } ] }
```

| Núi | `id` | `dich` | Bài thi |
|---|---|---|---|
| 2 | `nguoi-vat` | Đỉnh So sánh lớp 8 | `thi-nv` |
| 3 | `thoi-gian` | Đỉnh Các thì lớp 8 | `thi-tg` |
| 4 | `noi-cau` | Đỉnh Viết lại câu lớp 8 | `thi-nc` |
| 5 | `ki-nang-anh` | Đỉnh Đề kiểm tra lớp 8 | `thi-kn` |

### Bước 2. Soát từng chặng

Xong hẳn một chặng mới sang chặng sau:

1. `node cong-cu/kiem-tra.js nv1 2>/dev/null`, sửa tới khi hết lỗi, hết chỗ chưa theo chuẩn (trừ dòng "chưa có bài thi cuối mạch"). Mục 3 dưới đây nói máy báo gì thì sửa gì. Danh sách "máy không soát được" chỉ kể tên các câu phải tự làm lại ở việc 3, không phải lỗi.
2. Có thêm phiên âm vào `tu-anh.json` thì chạy `soat-phien-am.py` (mục 3).
3. `node cong-cu/thu/ban-doc.mjs nv1 2>/dev/null` xuất bài ra chữ. **Mở ra tự làm lại từng câu, từng bản**, theo danh sách ở mục 4. Câu luyện từ do máy tự ra không có trong bản này; chúng lấy đúng chữ, nghĩa, hình, câu ví dụ của mười thẻ, nên rà kĩ mười thẻ là đủ.
4. Lưu trên máy: `git add noi-dung/anh cong-cu/tu-anh.json` rồi `git commit`. Chưa có tiếng cũng lưu được, để phiên đứt thì còn bài. Lưu giữa chừng thì **tuyệt đối đừng đẩy**: bài thiếu tiếng là GitHub không phát hành được, kẹt luôn cả các môn khác.

Riêng chặng đầu của núi làm trọn tới cả tiếng và ảnh (bước 4, bước 5) rồi mới viết tiếp, để vấp chỗ nào thì vấp một lần. Các chặng sau thì để dành phần tiếng tới bước 4.

### Bước 3. Bài thi, rồi nhờ rà độc lập

Đủ chín chặng thì soạn bài thi theo SOAN-BAI.md mục 8. Mẫu: `node cong-cu/soan-anh.mjs thi-ca`. Rút thử vài đề rồi tự làm như em học sinh, xem có câu nào đọc lên không biết phải làm gì:

```
node cong-cu/thu/ra-de.mjs thi-nv 1 2>/dev/null
```

Sau đó xuất cả núi ra chữ và nhờ **ba người rà, đều là Opus** (công cụ Agent, loại general-purpose, `model: "opus"`, gọi cùng lúc, mỗi người ba chặng, người cuối thêm bài thi). Lời giao ở mục 5, chép nguyên. Ở núi 1, ba người tìm ra chừng một trăm chỗ mà máy và người soạn đều không thấy, trong đó có câu hai đáp án đúng. **Không được bỏ bước này.** Người rà cũng có lúc sai: chỗ nào họ báo thì tự kiểm lại rồi mới sửa. Sửa xong chạy lại `kiem-tra.js`.

### Bước 4. Tạo tiếng

Đợi **sửa hết nội dung** rồi mới tạo, vì sửa một chữ là phải đọc lại cả câu.

```
HF_HOME=D:/Hoc-Tot-giong-doc/mo-hinh HF_HUB_OFFLINE=1 PYTHONUTF8=1 D:/Hoc-Tot-giong-doc/moi-truong/Scripts/python.exe cong-cu/tao-giong.py nv1 nv2 nv3 thi-nv > T/tieng.txt 2>&1
```

Chạy nền. Mỗi chặng chừng 5 đến 10 phút, cả núi chừng một giờ. Máy ghi sổ sau mỗi 40 câu, lỡ dừng thì gọi lại đúng lệnh cũ là đọc tiếp. Mỗi lần chỉ chạy một lệnh tạo tiếng. Trong lúc đợi thì xem ảnh, rà lại bài, đừng ngồi chờ.

Xong thì gom những từ, những câu máy nghe không chắc thành một trang cho anh bấm nghe. Tạo tiếng nhiều lần thì mỗi lần ghi ra một file `T/tieng1.txt`, `T/tieng2.txt`, rồi đưa hết vào lệnh này. Trang để ngoài kho:

```
node cong-cu/trang-nghe.mjs "../Sách Tiếng Anh 6-9/Nghe thử núi 2.html" "Người và vật" T/tieng.txt
```

### Bước 5. Xem bằng mắt và thử

```
node cong-cu/thu/chup.mjs nv1 --co=1024x748           ảnh bài giảng
node cong-cu/thu/chup.mjs nv1 --cau --co=1024x748     ảnh câu hỏi
node cong-cu/thu/chay.mjs nv1 nv2 nv3                 nhiều nhất hai lệnh chay.mjs cùng lúc
node cong-cu/thu/chay.mjs nv4 nv5 nv6
node cong-cu/thu/chay.mjs nv7 nv8 nv9 thi-nv
node cong-cu/thu/thi.mjs
```

Mở từng ảnh ra xem: chữ có tràn, thẻ từ có bị cắt, bảng có khớp lời cô không. Chụp thêm `--co=768x1024` cho chặng nào có bảng nhiều chữ. iPad thật cầm ngang chỉ cao 748, nên đừng chụp ở 768 rồi yên tâm.

### Bước 6. Ghi sổ, lưu, báo anh

1. `node cong-cu/dong-goi.js` phải xong, không báo thiếu tiếng.
2. `LO-TRINH.md`: tình trạng của núi (hai bảng), số nhịp, số câu, số phút, mẹo có tên của núi, danh sách nhờ anh nghe.
3. Sổ này: xoá phần ghi sẵn của núi vừa xong ở mục 6, thêm chỗ vấp mới vào mục 3, 4. Xoá các dòng của núi ấy trong `cong-cu/tu-nui-anh.txt`.
4. Số MB ở `HUONG-DAN.md` mục 2. Commit trên máy.
5. Báo anh bằng lời thường: có gì mới, đã thử gì, chưa kiểm được gì (em không nghe được tiếng), trang nghe thử ở đâu. Rồi hỏi có đẩy lên mạng không. **Chưa có lời đồng ý của lần này thì không `git push`.** Đẩy xong làm tiếp CLAUDE.md mục 4 bước 10.

## 3. Máy báo gì thì sửa gì

| Máy báo | Làm gì |
|---|---|
| `"x" chưa có trong cong-cu/tu-anh.json` | Hay gặp nhất. Trước hết thử **thay bằng chữ có trong danh sách**. Cần giữ thì ghi nghĩa ngay cạnh, `the field (cánh đồng)`, và thêm phiên âm vào `khac`. Chữ được dạy trong phần ngữ pháp thì vào `bai.<chặng>` |
| `từ lạ "x" chưa có nghĩa ngay cạnh` | Từ mới của núi trước cũng là từ lạ, em có thể đã quên. Trong câu hỏi: ghi nghĩa trong ngoặc ở **mỗi bản** có chữ ấy, ở câu, ở bảng hay ở đề: `sand (cát)`, `(market: chợ)`. Trong lời giảng: cô nói luôn nghĩa, "vứt rác là [drop litter]", hoặc ghi trên bảng `**drop** (vứt)`, cả ý chỉ cần một lần. Đừng ghi ngoặc tròn trong lời cô, cô sẽ đọc cả ngoặc. Đừng thêm từ thường vào `bai` cho hết báo |
| `chữ tiếng Anh trong lời cô phải kẹp ngoặc vuông` | Mọi chữ tiếng Anh trong `noi`, `khen`, `sua`, `dap` đều kẹp, kể cả một chữ `[s]`. Tên Nam, Hà thì không cần |
| `số phải viết bằng chữ` | Trong câu tiếng Anh viết `seven o'clock`, không viết 7. Giọng mẫu bỏ qua chữ số mà không báo |
| `"trong_cau" phải có 3 đến 5 chỗ` | Câu dài thì gộp chữ vào một ngoặc, hoặc để chữ không hỏi tới ở ngoài ngoặc |
| Phiên âm viết sai | Ghi như sách, có dấu nhấn khi từ hai tiếng trở lên: `ˈruːlə`. Dấu hai chấm dài là `ː`, không phải `:` |
| `chỗ in đậm không phải từ ấy` | Câu ví dụ in đậm đúng một chỗ, đúng từ của thẻ, được thêm s, ing, ed |
| Công thức hay `**` không khớp | `**` mở và đóng trên cùng một dòng |
| Lời dài quá 180 ký tự | Bớt lời hoặc tách hai nhịp. Đếm cả dấu cách và ngoặc vuông |
| Hai câu khen giống nhau, số nhịp ngoài 10 đến 14 | Viết lại. Mỗi lời khen nói đúng việc em vừa làm được |

Thêm phiên âm nào vào sổ thì đối chiếu ngay, vì **ghi sai là cháu học sai**. Lệnh này in ra từ nào khác với bộ đổi chữ có sẵn trên máy; nó đọc kiểu Mỹ nên khác chưa chắc là sai, tra lại từ điển Anh rồi quyết:

```
PYTHONUTF8=1 D:/Hoc-Tot-giong-doc/moi-truong/Scripts/python.exe cong-cu/thu/soat-phien-am.py nv1
```

## 4. Chỗ đã vấp ở núi 1

Máy không bắt được những lỗi này, chỉ có đọc lại mới thấy. Xếp theo mức hay gặp.

**Câu có hai đáp án đúng**

- Đáp án nhiễu vô tình cũng đúng. Với từng đáp án sai, hỏi: người Anh có nói câu này trong cảnh này không? Nếu có thì đổi. Chữ chỉ giờ, chỉ người phải có trong đề để chỉ còn một cách.
- Đề ghi "Điền một từ" mà is hay isn't đều được. Ghi rõ trong đề: Điền **is** hoặc **are**.
- `ghep-cau`: giờ, chỗ, always, now đứng được ở mấy nơi. Đưa hết các cách vào `cach`, hoặc cho sẵn đầu câu bằng `san`. Thử xếp cả với mảnh thừa xem có ra câu đúng khác không.
- `go-chu`: ghi đủ mọi cách đúng vào `dap`. Viết tắt và viết đủ thì máy tự hiểu là một.
- `dien-khung`: thử cả năm từ vào từng chỗ trống. Một từ hợp hai chỗ là hỏng.
- `tim-loi`: sửa được ở hai chỗ là hỏng. `[Nam] [play] chess` sửa Nam thành They cũng đúng, nên câu trước phải giữ chắc chủ ngữ.

**Luật nói quá**

- "Một câu chỉ có một cái thẻ s", "chữ này chỉ có một chỗ đứng", "mở đầu bằng u thì dùng an" đều sai (a uniform). Lời cô, `vi`, gợi ý chỉ nói đúng cho câu đang làm. Có ngoại lệ hay gặp thì nói luôn một câu, hoặc đừng nói thành luật.
- Hai bài đá nhau: ca3 bảo có việc làm thì bỏ nhà Be, tới ca6 lại am, is, are với V-ing. Luật mới động vào luật cũ thì phải có câu nối: "hôm trước cô bảo thế, hôm nay có thêm đuôi ing nên khác".

**Hỏi thứ chưa dạy**: câu âm khác hỏi chữ câm mà bài giảng chưa nhắc tới chữ câm; đổi my thành your, `'s`, what time, too nghĩa là quá, một từ dùng nghĩa thứ hai. Mỗi câu tự hỏi: em biết điều này ở nhịp nào?

**Tiếng Anh dịch từ tiếng Việt**: a tall mountain (phải là high), win the first prize, read with a lamp. Chữ kiểu Mỹ: store, fall, soccer. Nghi thì đổi câu khác, đừng cố giữ.

**Lời không khớp**

- `vi` nói về lỗi khác với đáp án nhiễu của nó, gợi ý đầu tiên nói luôn đáp án.
- `de` riêng của một bản thiếu lệnh. Trong bài thi em chỉ thấy một dòng `**Mai loves reading.**`, không biết phải làm gì. Bản nào có `de` riêng thì `de` ấy phải nói đủ việc.
- Cô gọi học sinh là "em", nên nhân vật trong chuyện xưng "mình". "Anh em", "chị em" đọc ra nghĩa khác, viết "anh trai em", "chị gái em".
- Nghĩa thẻ từ trùng nghĩa một từ nền (store, shop đều là cửa hàng) làm câu chọn nghĩa có hai đáp án.
- Câu mở nhịp, câu khen, chuyện mở bài lặp giữa các chặng.
- Tả âm bằng chữ Việt nhại lại ("đọc là cắp") thì sai. Chỉ tả **miệng làm gì**: há to, chu môi, cắn lưỡi, cổ họng rung.
- "Cô đọc hai chữ này" là sai vai: từ và câu tiếng Anh do giọng mẫu đọc. Cô nói "em nghe hai chữ này".
- Hình ép không ra nghĩa thì bỏ hình.

**Tạo tiếng, bộ thử, màn hình**

- Từ nào máy nghe chưa chắc thì đừng cho vào câu có `loa`.
- `chay.mjs` báo hỏng: chạy riêng bộ ấy một lần nữa rồi hãy sửa. Quá hai lệnh cùng lúc thì báo hỏng oan. `cap-nhat.mjs` cần hơn 3 phút, bị cắt giờ thì cũng in như hỏng; cho hẳn 10 phút hoặc chạy nền.
- Nhịp có hai cột chữ dài, thẻ từ có nghĩa dài là hay tràn. Rút chữ, dùng ✓ ✗ thay cho "đúng", "sai".
- Thư mục tạm mất khi khởi động lại máy. Bài đã ghi ra JSON và đã commit thì không mất.
- Đường dẫn trên máy này có tên riêng. Đừng để đường dẫn đầy đủ lọt vào file nào trong kho.

## 5. Lời giao cho người rà

Đổi mã chặng và chỗ để file cho đúng. Người thứ hai, thứ ba thêm: "Đọc lướt phần giảng của các chặng trước trong núi để biết học sinh đã học gì".

> Bạn là người rà độc lập nội dung môn Tiếng Anh cho app ôn tập của học sinh Việt Nam cấp 2 bị mất gốc (lớp 6 đến 8, sách Global Success, tiếng Anh kiểu Anh). Người học rất yếu, bố mẹ có thể không biết tiếng Anh, nên một câu sai là học sai luôn, không ai phát hiện. Việc của bạn là tìm lỗi THẬT, chỉ đọc và báo lại, KHÔNG sửa file nào.
>
> ĐỌC: (1) `SOAN-BAI.md` mục 1, 2, 3, 7, 8, 10, 12 và `NUI-TIENG-ANH.md` mục 4 trong thư mục dự án. (2) Bài cần rà đã xuất ra chữ: `<đường dẫn>/nv1.txt`, `nv2.txt`, `nv3.txt`. Đọc TRỌN từng dòng, kể cả mọi "bản 2, bản 3" của mỗi câu. Núi 1 học sinh đã học: am, is, are; there is, there are; hiện tại đơn, hiện tại tiếp diễn; câu hỏi; always, never; enjoy V-ing, want to, can.
>
> KÝ HIỆU: `[play]` trong lời cô là tiếng Anh; `__ea__` gạch chân; `___` chỗ trống; `(nghĩa)` cạnh từ lạ là chú nghĩa; `~~x~~` là viết sai có chủ ý. `ghep-cau` xếp các mảnh thành câu, `thua` là mảnh thừa, `cach` là cách xếp khác cũng được nhận. `tim-loi`: các chỗ trong [ ] đánh số từ 0, `sai` là số chỗ sai, `sua` là chữ sửa lại. `go-chu`: ĐÁP ÁN ngăn bằng `|` là mọi cách được nhận, máy coi viết tắt và viết đủ là một, không phân biệt hoa thường. `dien-khung`: khung có 2 từ thừa. `doan: true` là câu đoán thử, không chấm.
>
> VỚI TỪNG CÂU, TỪNG BẢN, tự làm lại từ đầu như học sinh rồi mới so với đáp án, và tìm: đáp án sai, hoặc câu có HAI đáp án đúng (đáp án nhiễu, mảnh thừa, từ thừa trong khung cũng đúng; cách xếp, cách gõ khác cũng đúng mà chưa ghi); tiếng Anh sai hoặc người Anh không nói thế, hoặc kiểu Mỹ; phiên âm sai so với từ điển Anh, câu âm khác mà âm thật ra không như thế, tả miệng sai; lời giảng sai hoặc nói quá thành luật; `vi`, gợi ý, lời giải không khớp, gợi ý đầu lộ luôn đáp án; hỏi thứ chưa dạy; nghĩa tiếng Việt sai, tình huống vô lý, câu lủng củng; bảng không khớp lời cô; câu khen, câu mở đầu lặp nhau.
>
> ĐỪNG báo chuyện gu văn. Điều nghi thì ghi rõ là nghi. Câu đúng thì khỏi nhắc.
>
> TRẢ VỀ mỗi lỗi một dòng: `mã (ví dụ nv2/b/b4 bản 3) | mức: SAI / HAI ĐÁP ÁN / KHÔNG TỰ NHIÊN / CHƯA DẠY / LỜI KHÔNG KHỚP / NHỎ | trích chỗ sai | vì sao | đề nghị sửa cụ thể`. Xếp nặng trước. Cuối cùng ghi đã đọc hết bao nhiêu câu, chỗ nào chưa đọc kịp.

## 6. Ghi sẵn cho từng núi

Các ý và chuyện mở bài đã có ở LO-TRINH.md. Dưới đây là mẹo nên dùng, chữ để làm câu âm khác, và **chỗ dễ ra hai đáp án** của từng chặng. Từ mới lấy ở `cong-cu/tu-nui-anh.txt`, khung tự điền.

Câu âm khác (a1) cần ba bản, mỗi bản một bộ bốn từ, ghi sẵn ở dưới; chữ sau "với" là đáp án. Từ trong ấy đều là từ nền hoặc từ của chính núi. **Nhịp 9, 10 phải dạy đúng những chỗ mà a1 hỏi.** Chặng đầu của núi thì khỏi cần câu dùng từ của chặng trước.

### Núi 2. Người và vật

**nv1 Đếm được hay không?** Mẹo: *thử đếm bằng ngón tay*. Đếm được từng cái thì có a, an, đuôi s; không đếm nổi thì không a, không s.
- Âm /t/, /d/: người Việt hay nuốt âm cuối, nên nghe `write` và `ride`. Chữ t, chữ d viết sao đọc vậy, nên câu âm khác hỏi **chữ câm**, và nhịp 10 dạy ba chữ câm ấy: wa__t__er, compu__t__er, li__tt__le với lis__t__en; Mon__d__ay, frien__d__, __d__esert với We__d__nesday; __s__uncream, compa__ss__, __s__ummer với i__s__land.
- Không đếm được: water, litter, suncream, rice, bread, milk, money, homework. **Tránh** hair, fish, cake, chicken, ice cream, paper, coffee: lúc đếm được, lúc không. "Two waters" người Anh vẫn nói khi gọi ở quán, nên đừng bảo "không bao giờ". `a litter` nghĩa là một ổ chó con, đừng dùng.
- Some, any: câu kể có thì some, câu nói không và câu hỏi thì thường any. Mời và xin vẫn dùng some (Would you like some water?, Can I have some rice?), nói một câu rồi thôi, **đừng ra đề** kiểu ấy. Đề kiểm tra chấm `Do you have ___ milk?` là any, app cũng chấm thế, nhưng lời `vi` phải nói thật: "Câu hỏi bình thường dùng any. Some để dành lúc mời, lúc xin."

**nv2 Của ai?** Mẹo: *chữ của ai nhìn người chủ, đừng nhìn đồ vật*. Lỗi thật của người Việt là chọn his, her theo người đứng sau: chị gái của Nam là **his** sister.
- Âm /əʊ/, /aʊ/: cùng chữ ow mà hai kiểu đọc. t__ow__er, cr__ow__ded, br__ow__n với yell__ow__; kn__ow__, wind__ow__, sh__ow__ với d__ow__n; h__ou__se, ab__ou__t, m__ou__se với y__ou__.
- Mine, yours, hers: *đồ vật về nhà rồi thì chữ của ai thay áo*. Không còn đồ vật phía sau thì mới dùng.
- Hai đáp án: `This map is ___` thì mine, his, hers, Nam's đều đúng, nên câu trước phải nói rõ của ai. `his` đứng trước hay đứng một mình đều viết như nhau. Bỏ qua its đứng một mình và tên số nhiều có dấu phẩy trên (my parents').
- Nam's là "của Nam" nhưng cũng là "Nam is". Đừng đặt hai kiểu trong một câu.

**nv3 To hơn, đẹp hơn** (trọng tâm). Mẹo đã đặt: *ngắn mọc đuôi, dài mượn more*.
- Âm /ɪ/, /iː/: nghe `live` và `leave`. Câu âm khác: r__ea__d, __ea__t, p__ea__ceful với br__ea__d; b__i__g, s__i__x, f__i__sh với n__i__ce; sh__e__, w__e__, cath__e__dral với p__e__n.
- **Tránh** ra đề với narrow, clever, quiet, friendly, simple, polite: -er hay more đều có người dùng. An toàn: tall, small, big, hot, nice, wide, old, noisy, busy, happy, easy; dài thì modern, famous, peaceful, beautiful, interesting, difficult, expensive. Nhân đôi chữ cuối chỉ khi có đúng một nguyên âm rồi tới một phụ âm: big, hot.
- `than I` hay `than me` đều gặp, nên sau than luôn là danh từ hoặc tên người. So đồ vật thì hai vế cùng loại: `My bike is newer than Nam's`, ôn luôn nv2.
- Lỗi: more taller, more big, quên than, viết then.

**nv4 Nhất lớp** Mẹo: *đã nhất thì phải có the đứng cạnh*. Ngắn thêm est, dài mượn the most.
- Bài sách dạy hạ giọng cuối câu kể. Giọng mẫu chỉ lên xuống theo dấu chấm, dấu hỏi, nên cho nghe và nói theo thôi, **đừng ra câu hỏi về lên giọng, xuống giọng**. Câu âm khác lấy cặp khác: __a__ge, n__a__me, t__a__ble với pl__a__net; f__i__ve, h__i__gh, __i__ron với m__i__lk; r__o__bot, ph__o__ne, br__o__ken với b__o__x.
- Hơn hay nhất: đếm xem đang so mấy người. Hai thì hơn, từ ba trở lên thì nhất. Đề phải có dấu rõ: than, hoặc in the class, of the four, in the world. Đừng nhắc "the taller of the two".
- In đi với chỗ (in my class), of đi với số người (of the three).
- Có my, his thì không có the: my best friend.

**nv5 Nhiều hay ít?** Mẹo: *many đếm được, much không đếm nổi*, nối thẳng với nv1.
- Âm /ɒ/, /ɔː/: h__o__t, sh__o__p, __o__melette với __o__nion; p__or__k, sh__or__t, h__or__se với w__or__k; b__a__ll, t__a__ll, w__a__ter với b__a__g. **Đừng** đưa salt vào câu âm khác, người Anh đọc hai cách.
- Câu kể có thì a lot of; many cũng đúng, nên đừng để many và a lot of trong cùng bốn đáp án với đồ đếm được. Much trong câu kể nghe gượng, đừng viết mẫu.
- How much còn dùng để hỏi giá (em đã gặp ở ca8), nói một câu cho khỏi lẫn.
- A few đi với đếm được, a little đi với không đếm được. Đừng dạy few, little không có a. Onion, omelette, dish phải viết số nhiều khi hỏi many. Noodles luôn có s.

**nv6 Ở đâu, lúc nào?** Mẹo cho chỗ: *at một điểm, on một mặt, in trong lòng*. Mẹo cho giờ: *in to, on ngày, at nhỏ nhất*.
- Âm /tʃ/, /dʒ/: đặt tay lên cổ họng, chicken không rung, juice thì rung. Câu âm khác: tea__ch__er, __ch__ildren, __ch__icken với s__ch__ool; __g__ym, oran__g__e, __j__uice với __g__ate; __sh__are, __sh__op, fi__sh__ với __ch__ild.
- Hai đáp án: at school và in school, at the library và in the library, in hay on the street, at hay in the gym đều đúng. Chỉ hỏi chỗ chắc: on the wall, on the table, in the box, in Ha Noi, at the bus stop, at the gate, at home, on the second floor.
- Giờ: at seven, at noon, at night; on Monday, on Monday morning, on my birthday; in May, in summer, in the morning. Cuối tuần theo người Anh là at the weekend, tránh hỏi. Trước this, next, last, every thì không có giới từ nào.
- `by seven` là muộn nhất bảy giờ. at, before cũng lọt, nên đề phải ghi nghĩa tiếng Việt. Năm viết bằng chữ thì dài, bỏ qua.
- Equipment không đếm được, không thêm s.

**nv7 Giống và khác** Mẹo: *cái cân thăng bằng*, hai bên hai chữ as, ở giữa là tính từ để nguyên.
- Âm /ʃ/, /ʒ/: chữ có /ʒ/ em biết chỉ có usually, thêm television có ghi nghĩa. Câu âm khác: mu__s__ic, vi__s__it, compo__s__er với u__s__ually; por__t__rait, concer__t__, boa__t__ với exhibi__t__ion; __c__omposer, __c__ook, __c__at với con__c__ert.
- Not as tall as nghĩa là thấp hơn. Đây là nền cho nc4, làm kĩ. Lỗi: as taller as, as tall than.
- Like có hai nghĩa: `She is like her sister` (giống) và `She likes her sister` (thích). Nhà Be đi với giống.
- Different from. Người Anh cũng nói different to, nên đừng lấy to làm đáp án nhiễu; lấy with, of, as.

**nv8 A, an, the hay để trống?** (trọng tâm). Mẹo: *a gặp lần đầu, the gặp lại*.
- Âm /n/, /ŋ/: mo__n__k, dri__n__k, pi__n__k với mo__n__th; lo__ng__, you__ng__, eveni__ng__ với ora__ng__e; __c__arp, __c__ustom, __c__ake với __c__eremony. An hay a nghe tiếng đầu chứ không nhìn chữ: a uniform, an hour.
- Bài này dễ ra hai đáp án nhất. `I like ___ cats` để trống hay the đều đúng ngữ pháp, nên đề phải kể rõ: nói chung mọi con mèo, hay mấy con vừa nhắc. Câu nào cũng cần câu đứng trước.
- The khi chỉ có một: the sun, the moon, the door của phòng này. Nhạc cụ có the: play the piano, trong khi môn chơi thì để trống: play football.
- Để trống: have lunch, at home, by bus, go to school, môn học, tên nước (trừ the UK, the USA), tiếng nước ngoài. Đáp án ghi bằng chữ **để trống** trong câu `chon`; câu `go-chu` không gõ được để trống.

**nv9 Chạy nhanh hơn** (trọng tâm). Mẹo: *tả người thì để nguyên, tả việc thì mọc đuôi ly*.
- Âm /ə/, /ɪ/ là âm lướt, khó nghe. Dùng: mus__i__c, Engl__i__sh, harv__e__st với orch__ar__d; teach__er__, farm__er__, broth__er__ với h__er__; v__a__st, f__a__st, cl__a__ss với c__a__tch.
- Fast, hard, late, early giữ nguyên; good thành well. Hardly là hầu như không, nhắc một câu, đừng ra đề. Friendly là tính từ dù có đuôi ly.
- Sau nhà Be, look, feel là tính từ: She looks happy.
- So sánh: faster, harder, earlier; dài mượn more slowly, more carefully; better, worse. Người Anh nói miệng vẫn dùng slower, quicker, nên **đừng lấy slower, quicker làm đáp án sai**; lấy slowlier, more slow, more fast.
- Cattle luôn là nhiều con: The cattle are. Câu ghép với nv7: She sings as well as her teacher.

**Bài thi `thi-nv`**: 20 câu như khung của `thi-ca`, 4 câu về từ. Chặng nào cũng có câu, nv3, nv8, nv9 nhiều hơn. Câu tổng hợp nên ghép: so sánh với mine, yours; the với so sánh nhất; much, many với some, any; tính từ hay trạng từ trong câu so sánh; viết lại `not as ... as` thành so sánh hơn.

### Núi 3 và núi 4: bẫy lớn nhất

Từ mới đã chọn sẵn, còn chữ ngữ pháp (was, went, should, although...) thì thêm vào `bai.<chặng>` của `tu-anh.json` lúc soạn. Đuôi ed, er, est, ly máy tự suy ra; động từ đổi hẳn (went, saw, bought) phải ghi phiên âm.

- **tg1, tg5** Quá khứ: phải có chữ chỉ giờ thì mới chỉ còn một đáp án. Did rồi thì động từ về nguyên dạng. Read viết y như cũ mà đọc khác, `cut`, `put` không đổi: tránh trong câu nghe.
- **tg2, tg6** Should và must nhiều khi đều đúng. Đề phải có cảnh: lời khuyên của bạn thì should, luật, biển cấm thì must. Must quá khứ, have to chưa dạy.
- **tg3, tg7** Will và hiện tại tiếp diễn, be going to đều nói được tương lai. Be going to không có trong bảng ngữ pháp của sách lớp 6 đến 8, đừng đưa làm đáp án sai. Might và will khác ở mức chắc chắn, đề phải có maybe, I'm sure.
- **tg4, tg9** Sau if không có will. Đảo hai vế thì bỏ dấu phẩy. Vế chính dùng can, should cũng đúng, để lớp 9.
- **tg8** When, while nhiều câu đổi cho nhau được. Chỉ hỏi chỗ chắc: while đi với việc dài, việc ngắn cắt ngang.
- **nc1, nc5** So, but, and, or trong một câu có khi hai chữ đều xuôi. Ghi nghĩa hoặc chọn hai vế chỉ hợp một chữ. Therefore, however đi với dấu chấm hay chấm phẩy trước, dấu phẩy sau.
- **nc3** Although, though, even though thay nhau được, đừng để chung bốn đáp án. Có although thì không có but.
- **nc4, nc7** Viết lại câu: liệt kê mọi cách đúng, cho sẵn mấy chữ đầu bằng `san` để chỉ còn một.
- **nc6** Until, before, when có câu dùng chữ nào cũng được. Sau các chữ ấy nói chuyện mai sau vẫn ở hiện tại.
- **nc8, nc9** Sự thật luôn đúng thì lùi thì hay không đều được (The sun rises), nên tránh. Said với told: told phải có người nghe. Kể lại câu hỏi thì hết đảo, hết do, did, hết dấu hỏi.

Núi 5 không có từ mới, có bài đọc, bài nghe, bài viết vào vở. Xem lại SOAN-BAI.md mục 11 phần `doc`, `viet` và một chặng của núi Viết bài môn Văn trước khi soạn.
