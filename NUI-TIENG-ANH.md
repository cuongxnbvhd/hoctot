# Làm một núi Tiếng Anh

Cả năm núi lớp 6 đến 8 đã xong (29/12/2026), lớp 9 đủ sáu núi: Núi 1 (ns1 đến ns9), Núi 2 (xn1 đến xn10), Núi 3 (dk1 đến dk10), Núi 4 (mn1 đến mn9), Núi 5 (dc1 đến dc8), Núi 6 (td1 đến td8), mỗi núi một bài thi, và ba bài kiểm tra `kt-anh-hk1`, `kt-anh-hk2`, `kt-anh-nam` (02/01/2027). Vậy là đủ. Sổ này từ nay chủ yếu để **sửa bài đã có** (bước 2, bước 4, bước 5 và mục 4). Anh đã duyệt danh sách chặng của cả sáu núi lớp 9 (LO-TRINH.md mục "Tiếng Anh 9"), nên cứ làm trọn núi theo sổ này, xong mới báo anh và hỏi một điều duy nhất: có đẩy lên mạng không. Chuẩn soạn riêng của lớp 9 ở SOAN-BAI.md mục 15. **Lớp 9 rà hai vòng rồi làm thử**, cách làm ở bước 3.

Anh đã chốt: **Opus soạn, Opus khác rà**. Nếu phiên này không chạy bằng Opus thì báo anh một câu để anh đổi, trước khi soạn.

Núi 1 (ca1 đến ca9, `thi-ca`), núi 2 (nv1 đến nv9, `thi-nv`), núi 3 (tg1 đến tg9, `thi-tg`), núi 4 (nc1 đến nc9, `thi-nc`), núi 5 (kn1 đến kn9, `thi-kn`) đã xong. Các lệnh dưới đây lấy mã núi 4 làm ví dụ, làm núi khác thì đổi `nc` thành mã của núi ấy. App, dạng bài, máy soát, giọng đọc đều có đủ, **phiên sau chỉ soạn nội dung**, gần như không phải sửa mã. Thấy mình đang sửa mã trong `app/` thì dừng lại nghĩ: núi 1 làm được thứ ấy bằng cách nào?

## 1. Đọc gì trước

Theo thứ tự này. Lấy đúng phần cần, đừng mở cả file:

1. Sổ này.
2. Chuẩn soạn bài: `sed -n '/^## 1\./,/^## 4\./p;/^## 8\./,/^## 9\./p;/^## 10\./,/^## 11\./p;/^## 12\./,$p' SOAN-BAI.md`. Mục 6, 7 tra khi cần, các mục khác là của Toán, Văn.
3. Bảng chặng, các ý, chuyện mở bài: `sed -n '/^## Môn Tiếng Anh/,/^### Khung đề/p' LO-TRINH.md`.
4. Chặng mẫu ở dạng viết gọn, ghi ra file rồi mở đọc trọn ý a và ý b. Đây là thứ phải bắt chước, cả giọng nói lẫn cách ra câu: `node cong-cu/soan-anh.mjs ca3 2>/dev/null > T/ca3.mjs`. Chặng có bài đọc thì xem `kn7`, có viết vở thì xem `kn8`.
5. Mười lăm dòng đầu của `cong-cu/soan-anh.mjs`: cách gọi `T`, `C`, `G`, `M`, `L`, `D`, `P` trong bản viết gọn.

Phiên trước có thể đứt giữa chừng. Xem `git log --oneline -8`, `git status --short` và mạch của núi trong `noi-dung/anh/muc-luc.json`: chặng nào có rồi thì làm tiếp từ chặng sau, đừng soạn lại.

## 2. Từng bước

`T` trong các lệnh là đường dẫn thư mục tạm của phiên. Lệnh chạy bằng Bash, đứng ở thư mục dự án. Dòng `ExperimentalWarning: localStorage` là vô hại.

### Bước 1. Soạn một chặng

```
node cong-cu/soan-anh.mjs --khung nc1 2>/dev/null > T/nc1.mjs
```

Khung có sẵn: danh sách chữ được dùng, tên chặng, số bài trong sách, mười thẻ từ kèm phiên âm và nghĩa, chỗ cho từng nhịp, từng câu. Điền vào, rồi chạy `node T/nc1.mjs`, máy ghi thẳng ra file JSON. Đừng viết JSON bằng tay. Bản gọn mất thì lấy lại từ bài đã ghi: `node cong-cu/soan-anh.mjs nc1`.

**Ghi ra file rồi mới khai.** Thêm mạch vào `noi-dung/anh/muc-luc.json`, sau mạch trước nó, mới có chặng nào thì khai chặng ấy: khai một chặng chưa có file là mọi công cụ đều dừng. `thi` thêm sau cùng, ngay sau `dich`. Chặng không có từ mới thì `--khung` không dùng được, lấy bản gọn của một chặng cũ làm khung.

```json
{ "id": "noi-cau", "ten": "Nối câu, đổi câu", "dich": "Đỉnh Viết lại câu lớp 8",
  "chang": [ { "id": "nc1", "lop": 6, "ten": "Và, nhưng, nên, vì", "file": "lop-6/nc1.json" } ] }
```

| Núi | `id` | `dich` | Bài thi |
|---|---|---|---|
| 2 | `nguoi-vat` | Đỉnh So sánh lớp 8 | `thi-nv` |
| 3 | `thoi-gian` | Đỉnh Các thì lớp 8 | `thi-tg` |
| 4 | `noi-cau` | Đỉnh Viết lại câu lớp 8 | `thi-nc` |
| 5 | `ki-nang-anh` | Đỉnh Đề kiểm tra lớp 8 | `thi-kn` |

### Bước 2. Soát từng chặng

Xong hẳn một chặng mới sang chặng sau:

1. `node cong-cu/kiem-tra.js nc1 2>/dev/null`, sửa tới khi hết lỗi, hết chỗ chưa theo chuẩn (trừ dòng "chưa có bài thi cuối mạch"). Mục 3 dưới đây nói máy báo gì thì sửa gì. Danh sách "máy không soát được" chỉ kể tên các câu phải tự làm lại ở việc 3, không phải lỗi.
2. Có thêm phiên âm vào `tu-anh.json` thì chạy `soat-phien-am.py` (mục 3).
3. `node cong-cu/thu/ban-doc.mjs nc1 2>/dev/null` xuất bài ra chữ. **Mở ra tự làm lại từng câu, từng bản**, theo danh sách ở mục 4. Câu luyện từ do máy tự ra không có trong bản này; chúng lấy đúng chữ, nghĩa, hình, câu ví dụ của mười thẻ, nên rà kĩ mười thẻ là đủ.
4. Lưu trên máy: `git add noi-dung/anh cong-cu/tu-anh.json` rồi `git commit`. Chưa có tiếng cũng lưu được, để phiên đứt thì còn bài. Lưu giữa chừng thì **tuyệt đối đừng đẩy**: bài thiếu tiếng là GitHub không phát hành được, kẹt luôn cả các môn khác.

Riêng chặng đầu của núi làm trọn tới cả tiếng và ảnh (bước 4, bước 5) rồi mới viết tiếp, để vấp chỗ nào thì vấp một lần. Các chặng sau thì để dành phần tiếng tới bước 4.

### Bước 3. Bài thi, rồi nhờ rà độc lập

Đủ chín chặng thì soạn bài thi theo SOAN-BAI.md mục 8. Mẫu: `node cong-cu/soan-anh.mjs thi-ca`, lớp 9 thì `thi-ns`. Rút thử vài đề rồi tự làm như em học sinh, xem có câu nào đọc lên không biết phải làm gì:

```
node cong-cu/thu/ra-de.mjs thi-nc 1 2>/dev/null
```

Sau đó xuất cả núi ra chữ và nhờ **ba người rà, đều là Opus** (công cụ Agent, loại general-purpose, `model: "opus"`, gọi cùng lúc, mỗi người ba chặng, người cuối thêm bài thi). Lời giao ở mục 5, chép nguyên. Ở núi 1, ba người tìm ra chừng một trăm chỗ mà máy và người soạn đều không thấy, núi 2 chừng bảy mươi, núi 3 chừng chín mươi, núi 4 chừng tám mươi, trong đó có câu hai đáp án đúng. **Không được bỏ bước này.** Người rà cũng có lúc sai: chỗ nào họ báo thì tự kiểm lại rồi mới sửa. Sửa xong chạy lại `kiem-tra.js`.

**Lớp 9 rà thêm** (anh chốt 01/01/2027):

1. Người rà phải **tự giải trước**. In đề giấu đáp án: `node cong-cu/thu/ban-doc.mjs ns1 ns2 ns3 --giau`, mỗi chặng ra hai file, `ns1-de.txt` chỉ có câu hỏi, `ns1.txt` có đủ. Dặn người rà giải hết file `-de`, ghi đáp án ra nháp, rồi mới mở file kia. Nhờ thế mới thấy câu có hai đáp án đúng.
2. Sửa xong vòng một thì xuất lại, gọi **ba Opus mới** rà vòng hai, chia chặng kiểu khác (1, 6, 8 và 2, 5, 9 và 3, 4, 7 cùng bài thi). Dặn thêm: vòng sửa dễ đẻ ra lỗi mới, như lời giải còn sót của câu cũ, chú nghĩa làm lộ đáp án, hai bản của một câu giống nhau.
3. Sửa xong vòng hai thì một Opus chưa đụng tới **làm thử như học sinh**: đưa phần giảng của chín chặng, đề giấu đáp án và hai đề thi (`ra-de.mjs thi-ns 1 --giau`), làm xong mới mở đáp án. Dặn bạn ấy đóng vai em mất gốc, chỉ dùng điều cô đã giảng, rồi kể: câu nào phải đoán, chữ nào chưa được dạy, chỗ nào cô giảng thiếu, chỗ nào nhàm. Tách phần giảng với đáp án thì tìm thử chữ "ĐÚNG" trong file trước khi đưa.

Ở núi Nơi em sống, vòng một ra chừng ba mươi bản có thêm đáp án đúng, vòng hai chừng mười bản, học thử ra 11 chỗ phải đoán. Cả ba bước đều đáng làm.

### Bước 4. Tạo tiếng

Đợi **sửa hết nội dung** rồi mới tạo, vì sửa một chữ là phải đọc lại cả câu.

```
HF_HOME=D:/Hoc-Tot-giong-doc/mo-hinh HF_HUB_OFFLINE=1 PYTHONUTF8=1 D:/Hoc-Tot-giong-doc/moi-truong/Scripts/python.exe cong-cu/tao-giong.py nc1 nc2 nc3 thi-nc > T/tieng.txt 2>&1
```

Chạy nền. Mỗi chặng chừng 5 đến 10 phút, cả núi chừng một giờ. Máy ghi sổ sau mỗi 40 câu, lỡ dừng thì gọi lại đúng lệnh cũ là đọc tiếp. Mỗi lần chỉ chạy một lệnh tạo tiếng. Trong lúc đợi thì xem ảnh, rà lại bài, đừng ngồi chờ.

Xong thì gom những từ, những câu máy nghe không chắc thành một trang cho anh bấm nghe. Tạo tiếng nhiều lần thì mỗi lần ghi ra một file `T/tieng1.txt`, `T/tieng2.txt`, rồi đưa hết vào lệnh này. Trang để ngoài kho:

```
node cong-cu/trang-nghe.mjs "../Sách Tiếng Anh 6-9/Nghe thử núi 4.html" "núi Nối câu, đổi câu" T/tieng.txt
```

Thêm `--bai=td2,td3` để gom cả bài nghe dài của các chặng ấy, `--loi="khúc chữ|khúc chữ"` để thêm mấy lời cô cần nghe.

### Bước 5. Xem bằng mắt và thử

```
node cong-cu/thu/chup.mjs nc1 --co=1024x748           ảnh bài giảng
node cong-cu/thu/chup.mjs nc1 --cau --co=1024x748     ảnh câu hỏi
node cong-cu/thu/chay.mjs nc1 nc2 nc3                 nhiều nhất hai lệnh chay.mjs cùng lúc
node cong-cu/thu/chay.mjs nc4 nc5 nc6
node cong-cu/thu/chay.mjs nc7 nc8 nc9 thi-nc
node cong-cu/thu/thi.mjs
```

Mở từng ảnh ra xem: chữ có tràn, thẻ từ có bị cắt, bảng có khớp lời cô không. Chụp thêm `--co=768x1024` cho chặng nào có bảng nhiều chữ. iPad thật cầm ngang chỉ cao 748, nên đừng chụp ở 768 rồi yên tâm.

### Bước 6. Ghi sổ, lưu, báo anh

1. `node cong-cu/dong-goi.js` phải xong, không báo thiếu tiếng.
2. `LO-TRINH.md`: tình trạng của núi (hai bảng), số nhịp, số câu, số phút, mẹo có tên của núi, danh sách nhờ anh nghe.
3. Sổ này: thêm chỗ vấp mới vào mục 3, 4. Xoá các dòng của núi ấy trong `cong-cu/tu-nui-anh.txt`.
4. Số MB ở `HUONG-DAN.md` mục 2. Commit trên máy.
5. Báo anh bằng lời thường: có gì mới, đã thử gì, chưa kiểm được gì (em không nghe được tiếng), trang nghe thử ở đâu. Rồi hỏi có đẩy lên mạng không. **Chưa có lời đồng ý của lần này thì không `git push`.** Đẩy xong làm tiếp CLAUDE.md mục 4 bước 10.

## 3. Máy báo gì thì sửa gì

| Máy báo | Làm gì |
|---|---|
| `"x" chưa có trong cong-cu/tu-anh.json` | Hay gặp nhất. Trước hết thử **thay bằng chữ có trong danh sách**. Cần giữ thì ghi nghĩa ngay cạnh, `the field (cánh đồng)`, và thêm phiên âm vào `khac`. Chữ được dạy trong phần ngữ pháp thì vào `bai.<chặng>` |
| `từ lạ "x" chưa có nghĩa ngay cạnh` | Ở `dap` máy chỉ hỏi cách viết đầu tiên; cách viết nhận thêm thì em không nhìn thấy, nên xếp từ cách thứ hai trở đi. Từ mới của núi trước cũng là từ lạ, em có thể đã quên. Trong câu hỏi: ghi nghĩa trong ngoặc ở **mỗi bản** có chữ ấy, ở câu, ở bảng hay ở đề: `sand (cát)`, `(market: chợ)`. Trong lời giảng: cô nói luôn nghĩa, "vứt rác là [drop litter]", hoặc ghi trên bảng `**drop** (vứt)`, cả ý chỉ cần một lần. Đừng ghi ngoặc tròn trong lời cô, cô sẽ đọc cả ngoặc. Đừng thêm từ thường vào `bai` cho hết báo |
| `chữ tiếng Anh trong lời cô phải kẹp ngoặc vuông` | Mọi chữ tiếng Anh trong `noi`, `khen`, `sua`, `dap` đều kẹp, kể cả một chữ `[s]`. Tên Nam, Hà thì không cần |
| `số phải viết bằng chữ` | Trong câu tiếng Anh viết `seven o'clock`, không viết 7. Giọng mẫu bỏ qua chữ số mà không báo |
| `"trong_cau" phải có 3 đến 5 chỗ` | Câu dài thì gộp chữ vào một ngoặc, hoặc để chữ không hỏi tới ở ngoài ngoặc |
| Thẻ từ ghép (space station) bị báo từng chữ | Thêm phiên âm của từng chữ vào `khac` |
| Phiên âm viết sai | Ghi như sách, có dấu nhấn khi từ hai tiếng trở lên: `ˈruːlə`. Dấu hai chấm dài là `ː`, không phải `:` |
| `chỗ in đậm "x" phải viết y như trên thẻ` | Câu ví dụ in đậm đúng một chỗ, không thêm s, ing, ed: nấc năm đục chỗ ấy ra cho em gõ |
| `câu kể mà kết thúc bằng dấu hỏi` | Câu thay mượn dấu `?` của câu gốc. Để câu kể làm bản đầu, câu hỏi ghi `cuoi: '?'` ở bản sau |
| Công thức hay `**` không khớp | `**` mở và đóng trên cùng một dòng |
| Lời dài quá 180 ký tự | Bớt lời hoặc tách hai nhịp. Đếm cả dấu cách và ngoặc vuông |
| Hai câu khen giống nhau, số nhịp ngoài 10 đến 14 | Viết lại. Mỗi lời khen nói đúng việc em vừa làm được |

Thêm phiên âm nào vào sổ thì đối chiếu ngay, vì **ghi sai là cháu học sai**. Lệnh này in ra từ nào khác với bộ đổi chữ có sẵn trên máy; nó đọc kiểu Mỹ nên khác chưa chắc là sai, tra lại từ điển Anh rồi quyết:

```
PYTHONUTF8=1 D:/Hoc-Tot-giong-doc/moi-truong/Scripts/python.exe cong-cu/thu/soat-phien-am.py nc1
```

## 4. Chỗ đã vấp ở núi 1 đến núi 5

Máy không bắt được những lỗi này, chỉ có đọc lại mới thấy. Xếp theo mức hay gặp.

**Thêm từ Núi 1 lớp 9**

- **Mảnh thừa vẫn ghép ra câu đúng** là lỗi nặng nhất của `ghep-cau`, `cach` không cứu được. Mảnh thừa phải sai dù đặt ở chỗ nào: `to cut down on` sau should, `does` cho I.
- Hai mảnh giống hệt nhau (hai chữ the) là máy chấm oan. Gộp với chữ bên cạnh. Dấu phẩy giữa câu nằm luôn trong mảnh: `come,`.
- `tim-loi`: If, Unless **để ngoài ngoặc**, vì đổi If thành Unless cũng thành câu đúng. Ba bản của một câu đừng dồn lỗi về cùng một vị trí.
- can't với mustn't, can với may hay cùng đúng. Đề phải nói rõ: biển cấm, hay là không làm nổi.
- Bản 2, 3 không ghi `de`, `cuoi` thì mượn của bản 1. `soan-anh.mjs` nay tự bỏ chú nghĩa `(từ: nghĩa)` mà bản ấy không có chữ đó; còn câu tiếng Việt, dấu hỏi thì vẫn phải tự xem.
- Chú nghĩa ở đề làm lộ đáp án: hỏi nghĩa chữ nào thì đừng ghi nghĩa chữ ấy, kể cả ở câu bên cạnh.
- Câu hỏi chép y câu trên bảng, hoặc trùng câu của chặng khác trong núi. Đổi người, đổi việc.
- Tên người mới thì thêm vào ngăn `ten` của `tu-anh.json`, không phải `khac`. Từ mới trên thẻ của núi lớp dưới vẫn tính là từ lạ: ghi lại nghĩa.
- Đổi nhiều chỗ một lúc thì sửa ở bản viết gọn rồi ghi lại JSON. Sửa thẳng JSON là lần sau ghi đè mất.

**Thêm từ Núi 2, 3, 4 lớp 9**

- **Ba bản của một câu, và các câu cùng lượt, đừng chung một đáp án.** App lấy bản một của mọi câu cho lượt một. Cả lượt toàn who, hay toàn whose, thì từng câu đúng mà em vẫn đoán được. Hai vòng rà đọc theo câu không thấy, phải đọc theo lượt.
- Kể lại câu hỏi: dạy "you thành I" bằng chuyện của chính em là chưa đủ, phải có một mẫu hai người khác nói với nhau, và cả chiều ngược lại.
- whose: "nhìn chữ ngay sau" chưa đủ, vì sau where, which cũng có thể là người nhà (where my uncle works). Dạy thêm: chữ ấy có phải **của** người đứng trước không.
- that đúng ở hầu hết chỗ who, which không có phẩy: đề phải chặn, hoặc đáp án nhận cả hai. Câu nối hai câu thì thử lấy câu sau làm câu chính, đề nói rõ câu đầu giữ nguyên.
- suggest, recommend, advise: "recommend someone to do" có trong từ điển, đừng lấy làm đáp án nhiễu. Viết lại với such thì nhận cả "so big a cake". Câu vì, tuy thì cho sẵn Since, Although ở đầu câu xếp chữ.
- so ... that ở câu tìm lỗi: "very tired, so" cũng đúng, để chữ sai ở chỗ chỉ sửa được một cách.
- **Giọng mẫu không lên giọng ở câu kể có dấu hỏi.** Dạy bằng mũi tên ↗️ ↘️ trên bảng, đừng hỏi "em nghe thấy lên hay xuống".
- read ở quá khứ viết như hiện tại, máy đọc theo hiện tại: đừng cho vào câu có tiếng. Thẻ từ và câu mẫu không có chữ số (3D printer đổi thành printer).
- Máy hay nghe nhầm khi đọc rời: half, should, would, one, away, help, letter, people, us, up. Chữ l câm thì dùng walk, talk, could, chalk, calm.
- Nút trả lời giữa bài (`chon`) không được có ngoặc vuông, app hiện nguyên cả ngoặc; máy soát nay báo lỗi.
- `dap` chỉ ghi bản viết đủ: máy tự hiểu I've, she'd, it's been. Ghi cả hai thì máy soát báo trùng.
- Nhãn dàn ý của bài viết: chữ đầu từ 5 chữ cái trở xuống, dài hơn thì chạm vạch hồng của trang vở trên điện thoại; bộ thử tràn chữ không thấy, chỉ ảnh mới thấy.
- Dặn độ dài bài viết bằng số câu, số dòng vở: mười câu ngắn của em yếu mới được chừng 75 chữ. Thang chấm phủ kín từ Đạt tới Chưa, kể cả khoảng 70 đến 79 chữ, quên viết hoa, thiếu tên.
- **Câu kể lại lời hứa có rất nhiều cách viết đúng**: to, not to, never to, to never, he won't, he'd never, he'll never, that he'd, me he'd. Liệt kê đủ ngay lúc soạn, hay ghi sẵn một phần câu cho hẹp lại.
- Câu đổi dạng chữ phải ghi "điền **một từ**", không thì "a permit", "is dependent" cũng đúng. Khung điền chữ có chữ viết hoa thì phải có hai chữ viết hoa trở lên.
- **Bài mẫu phần viết: đọc nhãn cạnh từng ô** ở màn bố mẹ chấm. Máy chỉ đếm đủ số ô; ở dk10 ô "Vì sao" lại đứng cạnh câu Firstly, qua hết các vòng rà mới thấy trên ảnh.
- **Bảng hai cột, khung viết vở phải xem ở cỡ điện thoại** bằng mắt: bộ thử đo phần giảng báo đạt mà chữ vẫn đè qua vạch.
- Mẹo có hình ảnh (một đầu một mũ, chìa vạn năng) mà dùng ở lời chữa thì nói thêm nghĩa thẳng, vì em có thể gặp câu ôn lẻ.

**Thêm từ Núi 5 lớp 9**

- **Câu viết lại hay lộ nhau theo cặp**: câu gốc của câu này là đáp án của câu kia. Dò cả chặng khác và bài thi. Lần thi đầu, câu riêng của bài thi ra bản 1, câu của chặng ra bản 2: in đúng đề em gặp bằng `ra-de.mjs thi-dc that`.
- Khung đề thi chỉ ghi "chặng, số câu" thì hai chặng ôn cùng một điều hay ra trùng. Ghi tới từng ý, rồi bốc vài chục đề mà đếm câu cùng nhóm.
- Đổi câu gốc là phải viết lại cả lời nhắc của ba đáp án sai: chép y lời cũ sang rất dễ sót.
- Câu gõ "chữa chữ sai" thì để chữ sai trong ngoặc, vì câu gõ cần đúng một chỗ trống. Câu dẫn tiếng Việt phải khớp cách viết được nhận: "chán ăn mì lắm" mời em viết very, so.
- such ... that giữ it ở cuối, chỉ too, enough mới bỏ it. Viết `[ it]` cho gọn là nhận nhầm.
- Dạy treo biển trái nghĩa (un, im, dis) thì phải có câu để nguyên chữ, không thì cứ treo là trúng.
- Người học thử báo chỗ nhồi: mỗi nhịp một khuôn, khuôn nào không hỏi thì đừng dạy, cứ hai khuôn là cho em thử một lần.
- Lời cô không đọc chữ cái rời (h, q, k): chuyển lên bảng.

**Thêm từ Núi 6 lớp 9**

- **Liệt kê các khuôn câu CHƯA dạy trước khi soạn, rồi dò bằng lệnh** cả lời nghe, bài đọc, đáp án sai. used to, it takes ... to, câu kể lại với said lọt qua ba vòng rà vì nghe rất tự nhiên; người làm thử mới thấy.
- Bốn câu cùng một bài nghe, hai câu trong một đề hay cho biết đáp án của nhau: đọc liền cả nhóm, chưa nghe mà đoán được thì đổi.
- Bảng nghe điền chép y lời loa thì em chỉ cần rình chữ. Từ mức vừa trở lên đổi cách nói mà giữ nghĩa, và đừng ghi sẵn "một giờ", "một ngày": cô vừa dạy em tự đoán loại chữ.
- Khung viết phải ghi số câu cho từng ô: điền đúng khung năm ô mới ra chừng 50 chữ.
- Vai B của bài nghe là giọng nam: đặt tên nam cho vai ấy.
- Câu hỏi về cách làm bài (nên làm gì trước) dễ có hai đáp án cãi được. Hỏi số phút, hỏi thứ tự thì chắc hơn.
- Biển có until: dạy là kéo dài tới lúc ấy thì thôi, đừng dịch là "tới lúc ấy thì mở".
- Đáp án sai chỉ sai dạng động từ mà câu không có chữ chỉ lúc thì thành hai đáp án đúng.
- Trên bảng chỉ `**đậm**` và `~~gạch~~` được vẽ, một dấu sao đơn hiện nguyên ra màn hình. Nhịp hỏi có `xoa` mà không có gì khác thì bảng trống: lời cô phải nói trọn câu hỏi.
- **Gộp `main` lúc công cụ tiếng vừa đổi** mà tiếng chưa đọc lại thì công cụ bỏ tiếng của bài khác khỏi sổ. Gộp xong so sổ tiếng với `main`: `main` có mà mình thiếu phải là 0. Hai núi cùng vấp.

**Thêm từ bài kiểm tra học kì 1 lớp 9**

- **App đổi riêng từng câu sang câu thay**, nên câu này lộ đáp án câu kia phải soát cả khi trộn câu gốc với câu thay, không chỉ soát trọn bản gốc rồi trọn bản thay.
- Dòng ghi nhớ hay nêu đúng chữ là đáp án: ví dụ trong ghi nhớ lấy chữ không hỏi.
- Màn bài kiểm tra hẹp hơn màn lượt học vì có dải câu và đồng hồ. Câu gõ có dòng chú nghĩa thứ ba là hàng phím cuối bị che. `cau-hoi.mjs` không thấy, `kiem-tra-anh.mjs tran` mới thấy.
- Câu nghe đúng sai hỏi về việc làm thì dễ đoán, hỏi chi tiết (số tuổi, ngày nghỉ) mới phải nghe.
- Phải có tiếng rồi mới chạy `kiem-tra-anh.mjs lam`, `tran`, không thì dừng với lỗi khó hiểu "reading 'bo'". `thu/tieng.mjs` không nhận mã bài kiểm tra, `chay.mjs` thì nhận.
- Viết lại câu thì dò trùng với bài đã học: ba lần người rà mới thấy câu y hệt ở ns1, xn6, ns6.
- "have không đi với chữ để nguyên" sai với come, run, put: nói "chữ này mặc áo thường".
- Thang ô "Câu đúng" phải ghi cách đếm: mỗi động từ sai, thiếu hay thừa là một chỗ, cùng một chữ sai y như cũ thì không đếm thêm.

**Câu có hai đáp án đúng**

- Đáp án nhiễu vô tình cũng đúng. Với từng đáp án sai, hỏi: người Anh có nói câu này trong cảnh này không? Nếu có thì đổi. Chữ chỉ giờ, chỉ người phải có trong đề để chỉ còn một cách.
- Đề ghi "Điền một từ" mà is hay isn't đều được. Ghi rõ trong đề: Điền **is** hoặc **are**.
- `ghep-cau`: giờ, chỗ, always, now đứng được ở mấy nơi. Đưa hết các cách vào `cach`, hoặc cho sẵn đầu câu bằng `san`. Thử xếp cả với mảnh thừa xem có ra câu đúng khác không.
- `ghep-cau` hay thiếu nhất là cách đưa cụm chỉ chỗ, chỉ lúc lên đầu câu (In my country football is..., On Monday we...). Câu nào có cụm ấy thì ghi luôn vào `cach`.
- Vế có if, when, while đảo lên đầu câu cũng đúng, now đứng ngay sau am, is, are cũng đúng (He is now driving...): mười mấy câu ở núi 3 thiếu `cach` vì hai chuyện này. Hai mảnh gộp được theo hai kiểu (`did` `you` với `did you`) cũng ra câu đúng mà máy chấm sai.
- `ghep-cau` có **mảnh thừa** là chữ nối: "A vì B" mà thừa so, "dù A, B" mà thừa but thì xếp lại vẫn ra câu đúng, và `cach` không nhận mảnh thừa nên không cứu được. Đổi mảnh thừa sang chữ trái nghĩa (thừa but cho câu vì, thừa because cho câu dù), hoặc cho sẵn `san: 'Although'`. Núi 4 vấp mười câu kiểu này.
- Câu nối hai ý: thử cả although, because, so, but vào chỗ trống. "Bơi kém ___ ngày nào cũng tập" chữ nào cũng xuôi. Hai ý phải ngược nhau thật: phim ngắn mà vẫn thích thì chẳng có gì ngược.
- `go-chu`: ghi đủ mọi cách đúng vào `dap`. Viết tắt và viết đủ thì máy tự hiểu là một.
- `dien-khung`: thử cả năm từ vào từng chỗ trống. Một từ hợp hai chỗ là hỏng.
- `tim-loi`: sửa được ở hai chỗ là hỏng. `[Nam] [play] chess` sửa Nam thành They cũng đúng, nên câu trước phải giữ chắc chủ ngữ. `Lan [dances] [more beautiful]` sửa dances thành is cũng đúng, nên để động từ ngoài ngoặc. Chữ chỉ giờ cũng để ngoài ngoặc: `[every]` sửa thành this là câu lại đúng. Lỗi đuôi s của động từ thì chủ ngữ phải ở ngoài ngoặc: `his [students] [loves him]` bớt s ở students cũng đúng.
- `go-chu` điền chữ nối: because, so, and, but hay cùng xuôi. Đề nói luôn quan hệ hai vế: "Vế sau nói **vì sao**".
- Chú nghĩa trong ngoặc chỉ nằm ở đáp án đúng là lộ đáp án. Đưa chú nghĩa lên đề.
- True, False, Doesn't say giữ nguyên thứ tự trong bản gọn thì ba bản cùng ra một đáp án. Trộn cho ba bản khác đáp án nhau.
- Câu hỏi trùng y ví dụ cô vừa viết trên bảng là em chép lại, không phải làm. Đổi người, đổi số.

**Luật nói quá**

- "Một câu chỉ có một cái thẻ s", "chữ này chỉ có một chỗ đứng", "mở đầu bằng u thì dùng an" đều sai (a uniform). Lời cô, `vi`, gợi ý chỉ nói đúng cho câu đang làm. Có ngoại lệ hay gặp thì nói luôn một câu, hoặc đừng nói thành luật.
- Hai chặng hỏi cùng một cảnh mà ra hai đáp án: đội mũ, mặc áo ở nv1 là put on, ở nv2 là wear. Phải có câu nối nói rõ khác nhau chỗ nào.
- Hai bài đá nhau: ca3 bảo có việc làm thì bỏ nhà Be, tới ca6 lại am, is, are với V-ing. Luật mới động vào luật cũ thì phải có câu nối: "hôm trước cô bảo thế, hôm nay có thêm đuôi ing nên khác".

- Kể lại lời người khác thì để ý **em đang kể cho ai**: kể cho chính Nam nghe thì phải là you, không phải Nam.
- "Chữ này tự nói không được" nghe thành "không thể tự nói". Viết "tự thêm not".
- Chú nghĩa trong đề chung hiện ở cả ba bản, kể cả bản không có chữ ấy. Bản ấy thì ghi `de` riêng.

**Hỏi thứ chưa dạy**: câu âm khác hỏi chữ câm mà bài giảng chưa nhắc tới chữ câm; đổi my thành your, `'s`, what time, too nghĩa là quá, một từ dùng nghĩa thứ hai. Mỗi câu tự hỏi: em biết điều này ở nhịp nào?

**Tiếng Anh dịch từ tiếng Việt**: a tall mountain (phải là high), win the first prize, read with a lamp, in this month, a good new year, my family has four people. Tầng hai của mình là first floor bên Anh, nên tránh second floor, dùng top floor. Chữ kiểu Mỹ: store, fall, soccer. Nghi thì đổi câu khác, đừng cố giữ.

**Lời không khớp**

- `vi` nói về lỗi khác với đáp án nhiễu của nó, gợi ý đầu tiên nói luôn đáp án.
- `de` riêng của một bản thiếu lệnh. Trong bài thi em chỉ thấy một dòng `**Mai loves reading.**`, không biết phải làm gì. Bản nào có `de` riêng thì `de` ấy phải nói đủ việc.
- Cô gọi học sinh là "em", nên nhân vật trong chuyện xưng "mình". "Anh em", "chị em" đọc ra nghĩa khác, viết "anh trai em", "chị gái em".
- Nghĩa thẻ từ trùng nghĩa một từ nền (store, shop đều là cửa hàng) làm câu chọn nghĩa có hai đáp án.
- Câu mở nhịp, câu khen, chuyện mở bài lặp giữa các chặng.
- Tả âm bằng chữ Việt nhại lại ("đọc là cắp") thì sai. Chỉ tả **miệng làm gì**: há to, chu môi, cắn lưỡi, cổ họng rung.
- "Cô đọc hai chữ này" là sai vai: từ và câu tiếng Anh do giọng mẫu đọc. Cô nói "em nghe hai chữ này".
- Hình ép không ra nghĩa thì bỏ hình. Thịt bò với thịt lợn, vườn cây với quả táo: câu nghe rồi chạm hình sẽ thành đánh đố.
- "Đọc như tên chữ cái" là tên chữ cái tiếng Anh, em lại nghĩ theo tiếng Việt nên hiểu ngược. Tả miệng: mở rồi khép dần, hay bật gọn.
- Lời đọc lên dễ nghe nhầm: "là quần áo" (ủi), "chú em".

**Bài đọc, bài viết** (núi 5)

- Câu hỏi theo bài đọc thì phải có một chỗ trong bài trả lời được, và chỉ một chỗ. Ghi đủ số đoạn vào `doc`, làm xong đoạn ấy mới sáng lên.
- Bài mẫu của thư phải đủ lời chào, lời kết rồi mới tới tên; xuống dòng bằng `\n`. Hai đề khác loại chung một phần viết thì mỗi đề ghi `phan` riêng.
- Bài mẫu chỉ dùng thì và từ nối em đã học, đếm đủ số chữ đề đòi.

**Tạo tiếng, bộ thử, màn hình**

- Câu ví dụ của thẻ từ được đọc trọn thành tiếng, nên đừng ghi nghĩa tiếng Việt trong ngoặc ở đó.
- Từ nào máy nghe chưa chắc thì đừng cho vào câu có `loa`. Núi 2 phải thay từ ở 14 câu, núi 3 ở 7 câu, núi 4 ở 5 câu, sau khi đã có tiếng. Muốn khỏi phải thay thì cho máy đọc thử từ trước khi soạn câu âm. Các từ nền máy nghe rõ, dùng được ngay: read, clean, speak, teach, great, these, we, pen, pink, six, milk, live, nice, name, table, famous, five, high, box, phone, hot, shop, mother, work, sport, morning, horse, story, cat, ball, tall, water, school, teacher, children, much, girl, orange, juice, child, share, dish, boat, cup, car, cold, song, long, young, strong, drink, doctor, farmer, class, fast, music, English, racket, family, today, enjoy, again, temple, cottage, price, bridge, plane, train, light, drive, played, cleaned, rained, cooked, washed, watched, planted, needed, birthday, month, mouth, path, fourth, then, brother, very, virus, vitamin, vegetable, flower, year, deer, engineer, careful, wear, airport, toy, boy, tourist, block, blind, clock, club, clothes, Japanese, Vietnamese, Chinese, trainee, holiday, hospital, elephant. Máy nghe không chắc: hat, happy, before, outside, called, loved, helped, opened, black, many, man, men, bread, breakfast, eat, big, fish, she, he, me, her, age, cake, chicken, evening, short, bag, gate, thin, thing, easy, bring, sing, teeth, tooth, three, thirty, thank, maths, health, north, south, both, they, together, clear, near, here, hear, ear, hair, where, blue, blow, blood, blanket, blog, animal, referee, avoid.
- `chay.mjs` báo hỏng: chạy riêng bộ ấy một lần nữa rồi hãy sửa. Quá hai lệnh cùng lúc thì báo hỏng oan. `cap-nhat.mjs` cần hơn 3 phút, bị cắt giờ thì cũng in như hỏng; cho hẳn 10 phút hoặc chạy nền.
- Chữ dài (neighbourhood, entertainment) thì app tự thu nhỏ cho vừa thẻ, cả khi cầm dọc; `bai-giang.mjs` báo nếu còn chữ bị gãy đôi. Từ ghép dài (public amenities, construction site) thì xuống dòng, nên xếp một thẻ dài với hai thẻ ngắn.
- Nhịp không có `xoa` thì bảng của nhịp trước còn nguyên, hai bảng dồn lại là phải cuộn. Nhịp trước quá hai dòng thì nhịp sau ghi `xoa: true`.
- Nhịp có hai cột chữ dài, thẻ từ có nghĩa dài là hay tràn. Ba thẻ có hình mà một thẻ hai chữ (railway station, musical instrument) lại có `noi_theo` thì lời cô chỉ được một dòng, dưới 70 chữ. Đo ngay khi chưa có tiếng: `node cong-cu/thu/bai-giang.mjs nc1`. Rút chữ, dùng ✓ ✗ thay cho "đúng", "sai".
- `go-chu` nhiều chữ thì phím dấu cách tụt sát đáy màn: chỉ hai dòng, dòng đầu chừng 65 chữ. Câu có bài đọc thì đề chỉ rộng nửa màn, mỗi dòng chừng 30 chữ, cả đề bốn dòng là hết chỗ: "Correct this **false** sentence.", "(Câu sai. Em thay chữ gạch bỏ.)".
- Bảng hai cột: hai bên cùng số dòng thì app giữ cho từng dòng ngang nhau, dòng dài có xuống hàng cũng không lệch. Khác số dòng, hay chữ đậm vắt qua hai dòng thì vẫn lệch, nên đếm cho bằng. Bảng hai cột ba dòng kèm ba câu `nghe` là cao quá màn: bớt một dòng.
- Đo câu hỏi có vừa màn iPad không, chưa cần tiếng: `node cong-cu/thu/cau-hoi.mjs --co=1024x748 ns1 ns2 ...`, rồi `--co=768x1004`. Bài giảng thì `bai-giang.mjs --co=1024x748`. Câu có bài đọc bên trái là hay tràn nhất: đề hỏi tiếng Anh kèm nghĩa tiếng Việt chỉ nên bốn dòng.
- Đoạn của bài đọc đã có số trên màn, đừng ghi thêm "(1)" ở đầu đoạn.
- Năm câu xếp chữ cùng một ý: nhiều nhất hai câu dài quá 46 chữ cái. Ba bản của một câu tìm lỗi thì chỗ sai nằm ở ba vị trí khác nhau.
- Xem ảnh `--cau` đừng lướt: núi 2 có bốn lỗi chỉ ảnh mới lộ (dấu hỏi thừa, mất vạch gạch chân, bàn phím tụt, bảng không khớp lời).
- Thư mục tạm mất khi khởi động lại máy. Bài đã ghi ra JSON và đã commit thì không mất.
- Đường dẫn trên máy này có tên riêng. Đừng để đường dẫn đầy đủ lọt vào file nào trong kho.
- Lời hỏi cũng chỉ dùng chữ đã dạy: bài học gọi chỗ trống là **gap**, đề học kì 1 lại hỏi "blank". Nay cả ba bài kiểm tra hỏi một lời: "Choose the best answer for gap (1)."
- Em gõ sai thì app hiện dòng **đầu** của `dap` làm câu mẫu, mở cả chữ trong `[ ]`. Nên dòng đầu là câu gọn, tự nhiên nhất, cách viết dài hơn để dòng sau.
- Câu xếp đoạn, chọn câu kết trong bài kiểm tra: cả đoạn nằm trong đề, app tự thu chữ khi dài hơn màn. Giữ bốn câu xếp dưới 60 chữ thì cầm ngang thấy đủ bốn ô.
- Câu gõ viết lại trên điện thoại: lời đề ba dòng, chừng 27 chữ cái một dòng, dài hơn là mất phím dấu cách. "Join the two sentences." chứ không thêm "into one".
- Lời đề tiếng Việt của đoạn văn chỉ bố mẹ thấy. Điều cháu cần biết thì phải có trong lời đề tiếng Anh.
- Thang chấm nói cả chuyện con chép bài đọc, và câu có because mà nói chuyện khác: hai người chấm thử nào cũng phân vân ở đó.
- Ba ô đúng mà câu thứ tư là câu duy nhất có chữ chỉ thời gian, hay một chữ làm ô sai ở năm đề liền (urgent): em đoán ra mà không cần đọc. Soạn đủ ba bộ thì đếm lại cả ba.

## 5. Lời giao cho người rà

Đổi mã chặng và chỗ để file cho đúng. Người thứ hai, thứ ba thêm: "Đọc lướt phần giảng của các chặng trước trong núi để biết học sinh đã học gì".

> Bạn là người rà độc lập nội dung môn Tiếng Anh cho app ôn tập của học sinh Việt Nam cấp 2 bị mất gốc (lớp 6 đến 8, sách Global Success, tiếng Anh kiểu Anh). Người học rất yếu, bố mẹ có thể không biết tiếng Anh, nên một câu sai là học sai luôn, không ai phát hiện. Việc của bạn là tìm lỗi THẬT, chỉ đọc và báo lại, KHÔNG sửa file nào.
>
> ĐỌC: (1) `SOAN-BAI.md` mục 1, 2, 3, 7, 8, 10, 12 và `NUI-TIENG-ANH.md` mục 4 trong thư mục dự án. (2) Bài cần rà đã xuất ra chữ: `<đường dẫn>/nc1.txt`, `nc2.txt`, `nc3.txt`. Đọc TRỌN từng dòng, kể cả mọi "bản 2, bản 3" của mỗi câu. Núi 1 học sinh đã học: am, is, are; there is, there are; hiện tại đơn, hiện tại tiếp diễn; câu hỏi; always, never; enjoy V-ing, want to, can. Núi 2 đã học: đếm được hay không, some, any; my, mine, Nam's; so sánh hơn, nhất, as ... as; much, many, a few, a little; at, on, in; a, an, the; tính từ và trạng từ. Núi 3 đã học: quá khứ đơn, động từ bất quy tắc; should, must; will, might; if loại 1; câu ra lệnh; How far is it; was, were với V-ing; when, while. Núi 4 đã học: and, but, or, so, because; although, however, therefore, otherwise; before, after, until, as soon as; viết lại câu; kể lại lời nói, kể lại câu hỏi. Núi 5 đã học: nghe, đọc biển báo và tin nhắn, True, False, Doesn't say, đuôi chữ (danh từ, tính từ, trạng từ), câu nói hằng ngày, ý chính, đoán nghĩa từ, viết thư, viết đoạn.
>
> KÝ HIỆU: `[play]` trong lời cô là tiếng Anh; `__ea__` gạch chân; `___` chỗ trống; `(nghĩa)` cạnh từ lạ là chú nghĩa; `~~x~~` là viết sai có chủ ý. `ghep-cau` xếp các mảnh thành câu, `thua` là mảnh thừa, `cach` là cách xếp khác cũng được nhận. `tim-loi`: các chỗ trong [ ] đánh số từ 0, `sai` là số chỗ sai, `sua` là chữ sửa lại. `go-chu`: ĐÁP ÁN ngăn bằng `|` là mọi cách được nhận, máy coi viết tắt và viết đủ là một, không phân biệt hoa thường. `dien-khung`: khung có 2 từ thừa. `doan: true` là câu đoán thử, không chấm.
>
> VỚI TỪNG CÂU, TỪNG BẢN, tự làm lại từ đầu như học sinh rồi mới so với đáp án, và tìm: đáp án sai, hoặc câu có HAI đáp án đúng (đáp án nhiễu, mảnh thừa, từ thừa trong khung cũng đúng; cách xếp, cách gõ khác cũng đúng mà chưa ghi); tiếng Anh sai hoặc người Anh không nói thế, hoặc kiểu Mỹ; phiên âm sai so với từ điển Anh, câu âm khác mà âm thật ra không như thế, tả miệng sai; lời giảng sai hoặc nói quá thành luật; `vi`, gợi ý, lời giải không khớp, gợi ý đầu lộ luôn đáp án; hỏi thứ chưa dạy; nghĩa tiếng Việt sai, tình huống vô lý, câu lủng củng; bảng không khớp lời cô; câu khen, câu mở đầu lặp nhau.
>
> ĐỪNG báo chuyện gu văn. Điều nghi thì ghi rõ là nghi. Câu đúng thì khỏi nhắc.
>
> TRẢ VỀ mỗi lỗi một dòng: `mã (ví dụ nc2/b/b4 bản 3) | mức: SAI / HAI ĐÁP ÁN / KHÔNG TỰ NHIÊN / CHƯA DẠY / LỜI KHÔNG KHỚP / NHỎ | trích chỗ sai | vì sao | đề nghị sửa cụ thể`. Xếp nặng trước. Cuối cùng ghi đã đọc hết bao nhiêu câu, chỗ nào chưa đọc kịp.
