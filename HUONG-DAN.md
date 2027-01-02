# Học Tốt: hướng dẫn sử dụng

Dành cho gia đình: cài app, đẩy bài mới, xem con học từ xa. Muốn soạn bài thì xem [SOAN-BAI.md](SOAN-BAI.md).

## 1. Xem thử trên máy tính

Bấm đúp **Chay-thu.cmd**. Trình duyệt tự mở app ở `http://localhost:8123`.
Cửa sổ đen hiện thêm một địa chỉ cho iPad cùng Wi-Fi, dùng để xem thử giao diện. Cách này **chưa chạy offline**.
Nếu Windows hỏi quyền mạng, chọn cho phép với mạng riêng (Private).

## 2. Đưa app lên mạng và cài lên iPad

Địa chỉ của app: **https://cuongxnbvhd.github.io/hoctot/** (GitHub Pages, miễn phí). Đừng đổi tên kho sau khi đã cài lên iPad, vì kết quả học lưu theo địa chỉ. Kho trên GitHub phải để công khai (gói miễn phí yêu cầu vậy), nên trong thư mục này **không để tên thật, ảnh hay file sao lưu của cháu**. File `hoc-tot-*.json` đã được chặn sẵn, không bị đẩy lên.

Cài lên iPad, làm một lần:

1. Bật Wi-Fi, mở địa chỉ của app bằng **Safari** (không dùng Chrome).
2. Chạm nút **Chia sẻ**, chọn **Thêm vào MH chính**, rồi **Thêm**.
3. Mở app từ biểu tượng Học Tốt khi còn mạng, gõ tên của cháu, rồi để yên tới khi hiện dòng **Đã tải đủ bài. Giờ tắt mạng vẫn học được.** Lần đầu tải khoảng 410 MB, có khi mất gần một giờ, nhớ để màn hình sáng. Lỡ tắt giữa chừng thì lần mở sau tải tiếp.
4. Tắt Wi-Fi, mở lại app, vào nghe thử một bài. Có tiếng là đã xong. Bật lại Wi-Fi.

Tên và kết quả học chỉ nằm trong iPad này, trừ khi bật "Bố mẹ xem từ xa" (mục 4).

## 3. Đẩy bài mới, iPad tự cập nhật

Sửa bài xong, bấm đúp **Day-len.cmd**. Mọi việc sau đó tự chạy:

1. Soát lỗi trên máy này. Còn lỗi thì dừng, không đẩy gì lên.
2. Đẩy lên GitHub. GitHub soát lại lần nữa rồi phát hành, thường mất vài phút.
3. iPad có Wi-Fi sẽ tự tải bài mới khi mở app, khi quay lại app, và mỗi 30 phút khi app đang mở.
4. Đang ở bản đồ thì app đổi ngay và báo **Vừa cập nhật bài mới**. Đang nghe giảng hay làm bài thì đợi về bản đồ mới đổi. Tiến độ giữ nguyên.

iPad không có mạng thì vẫn học bản đang có. Muốn xem GitHub đã phát hành xong chưa: mở kho trên github.com, vào mục **Actions**. Dòng trên cùng có dấu xanh là xong. Dấu đỏ là chưa phát hành được, iPad vẫn chạy bản cũ, không mất gì; mở phiên làm việc mới với Claude nhờ xem.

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

Mở app, chạm **Phụ huynh**, mở mục **Cài đặt**, ở khung **Bố mẹ xem từ xa** nhập email và mật khẩu gia đình. Hiện "Lần gửi gần nhất: vừa xong" là được.

### Xem trên điện thoại hoặc máy tính

Mở địa chỉ của app, chạm **Bố mẹ đăng nhập để xem app của con**. Lần sau mở lại không phải đăng nhập. Trên điện thoại cũng có thể thêm vào màn hình chính.

Đổi iPad mới cho cháu thì trên iPad cũ vào **Phụ huynh**, **Cài đặt**, bấm **Ngừng gửi**. Để cả hai cùng gửi thì điện thoại có lúc hiện bản cũ, tới khi iPad mới gửi lần tiếp.

- Thấy đúng bản đồ của con, con đang học bài nào, mở được bài giảng và bài tập. Bấm **Số liệu** để mở trang Phụ huynh (mục 7).
- Bấm làm thử thoải mái, không tính vào tiến độ của con.
- Con phải leo lần lượt: chặng dưới có ít nhất 1 sao thì chặng trên mới mở. Có 1 sao khi đúng ngay lần đầu 5 trên 8 câu Thử thách, hoặc 4 trên 5 câu Kiểm tra nhanh. Chặng còn khoá thì bố mẹ chạm vào, chọn **Xem trước** là mở được.
- Gặp câu khó, con bấm **Gợi ý**. Xem gợi ý rồi mà vẫn sai thì app hiện lời giải và cho sang câu tiếp, hôm sau câu ấy nằm trong ô **câu cần ôn** trên bản đồ. Bí hẳn thì bấm hết gợi ý, nút ấy thành **Lời giải**.
- Qua hết các chặng thì bài thi trên đỉnh núi mở ra: 20 câu, thang điểm 10, chừng 25 phút, không có gợi ý. Đang làm mà nghỉ thì lần sau làm tiếp. Thi lại bao nhiêu lần cũng được, app giữ điểm cao nhất. Bố mẹ xem điểm ở **Số liệu**, mục **Bài học**.
- **Môn Văn, bài viết tay**: con viết vào vở, chụp trang vở rồi nộp. Thanh trên cùng báo "Có 1 bài viết chờ bố mẹ xem", chạm vào là tới danh sách bài, bấm **Chấm**. Có sẵn đáp án mẫu và cách chấm: bố mẹ chọn Đạt hay Chưa ở từng mục, ghi chữ sai chính tả nếu có, sửa lời nhận xét cho giống lời mình rồi bấm **Gửi cho con**. Bài văn dài thì mỗi mục chọn Đạt, Một nửa hay Chưa, app tự cộng điểm theo thang 4 như phần viết trong đề kiểm tra; con chụp mấy trang thì bố mẹ thấy đủ mấy trang, và có bài mẫu từng đoạn để so. Còn bài chờ thì app mở luôn bài kế tiếp. Lời nhận xét tự hiện trên iPad, chữ sai thì hôm sau app hỏi lại con.
- **Môn Toán lớp 9, bài giải vào vở**: con giải vào vở như làm bài kiểm tra, chụp ảnh rồi nộp, bố mẹ chấm ở cùng chỗ ấy. Có sẵn bài giải mẫu và thang điểm, mỗi mục chọn Đạt, Một nửa hay Chưa, app tự cộng điểm. Con làm cách khác bài mẫu mà đúng thì vẫn cho đạt. Muốn con làm lại thì chọn **Làm lại cả bài**.
- **Bảo con viết lại cả bài**: lúc chấm, ở khung **Con làm gì tiếp?** chọn **Viết lại cả bài**, sửa lời dặn, bấm **Gửi, bảo con viết lại**. Không cần chấm hết các ô. Trên iPad con thấy lời dặn, bấm **Viết lại** là làm lại đúng đề ấy từ đầu, rồi nộp bài mới cho bố mẹ chấm. Bài cũ vẫn giữ để so.
- Đây không phải chiếu trực tiếp màn hình iPad. Tiến độ thường lên chậm khoảng một đến hai phút, và chỉ lên khi iPad có mạng. Mất mạng thì iPad để dành, có mạng gửi bù.
- Dữ liệu gửi lên: tên cháu đặt trong app, kết quả từng câu, số phút học, phần thưởng, ảnh trang vở của bài viết tay và lời nhận xét. Ảnh chỉ nằm trong iPad và kho riêng của gia đình, không lên trang công khai. Nên dùng tên gọi ở nhà. Mã phụ huynh không gửi đi.
- iPad hỏng hoặc lỡ xoá app: cài lại, vào **Phụ huynh**, mục **Cài đặt**, đăng nhập lại, chọn học tiếp phần cũ.

## 5. Khoá iPad chỉ dùng app này

1. Cài đặt → Trợ năng → **Truy cập được hướng dẫn** → bật, rồi đặt mật mã.
2. Mở Học Tốt, bấm nhanh nút Home 3 lần, chọn **Bắt đầu**.
3. Muốn thoát: bấm nút Home 3 lần và nhập mật mã.

Khoá xong, nhờ con chụp thử một trang vở trong bài viết môn Văn hoặc bài giải môn Toán. Máy ảnh không mở thì báo lại để sửa app.

Cứ để Wi-Fi bật để iPad nhận bài mới và gửi tiến độ. Khoá như trên thì cháu cũng không mở được app khác.

## 6. Giọng giảng bài

Tiếng giảng được tạo sẵn thành file, nên iPad nghe được khi không có mạng. Giọng của từng môn ghi ở `"giong"` trong `noi-dung/mon.json`: môn Toán là **Hải Đăng** (thầy), môn Văn là **Đoan Trang** (cô).

Viết bài mới hoặc sửa lời giảng xong, bấm đúp **Tao-giong.cmd**. Công cụ chỉ đọc những câu còn thiếu hoặc vừa sửa. Câu nào nghe chưa ưng thì đọc lại riêng câu đó:

```
Tao-giong.cmd --lai "Bằng nhau chằn chặn"
```

- Bộ giọng VieNeu-TTS nằm ở `D:\Hoc-Tot-giong-doc`, chỉ cần trên máy tạo tiếng, iPad không cần. Để chỗ khác thì đặt biến `GIONG_DOC`.
- Muốn dùng giọng thu âm thật: đặt file vào `noi-dung/am-thanh/`, rồi thêm `"tieng": "am-thanh/ten-file.m4a"` vào nhịp giảng.
- Bài chưa có tiếng tạo sẵn thì app tạm dùng giọng có sẵn trong máy.
- Tiếng tạo bằng VieNeu-TTS v3 Turbo của Phạm Nguyễn Ngọc Bảo, giấy phép Apache-2.0.

## 7. Trang phụ huynh

Chạm **Phụ huynh** ngay dưới lời chào, đặt mã 4 số ở lần đầu. Trang chia thành các mục:

- **Tổng quan**: việc chờ bố mẹ (bài chưa chấm, quà chưa trao), số phút học 7 ngày, con đang học tới đâu, các câu con chưa vững (câu gần đây con chưa làm được, hoặc phải thử lại, xem gợi ý mới làm được), chỉ ghi tên bài và số câu. Chạm vào số câu thì hiện câu hỏi như trang của con, kèm đáp án và cách giải. Hôm sau con làm đúng ngay thì câu ấy tự hết khỏi danh sách. Muốn con làm lại luôn thì bấm **Giao con làm lại** ở cuối danh sách, hoặc mở một câu rồi bấm **Giao làm lại**: iPad của con hiện "Bố mẹ giao", con làm xong mới vào bài khác được, rồi bố mẹ thấy con đúng ngay mấy câu. Bấm từ điện thoại thì iPad phải có mạng và đang mở app mới nhận, chậm chừng hai phút. Giao nhầm thì bấm **Bỏ giao**.
- **Bài viết**: bài chờ chấm ở trên, bài đã chấm gom theo tháng, chạm vào tháng để mở. Có dòng tóm tắt con hay thiếu mục nào, hay sai chữ nào.
- **Bài học**: chọn môn, chạm vào núi để xem từng chặng và điểm thi. Trên máy bố mẹ còn có khung nạp trang sách (mục 8).
- **Quà**: đặt mốc quà, đánh dấu đã trao. Xem từ điện thoại thì chỉ xem được, muốn sửa thì làm trên iPad.
- **Cài đặt**: bật xem từ xa, sao lưu, giọng đọc. Chỉ có trên iPad.
- **Bài kiểm tra Toán 9** (học kì 1, học kì 2, cuối năm): ở mục **Bài học**, chọn môn Toán. Bài tự mở khi con đã qua hết các chặng của những núi trong bài. Muốn cho con làm trước thì bấm **Mở sớm** ngay trên iPad (xem từ xa thì không bấm được). Con chọn chia hai buổi hoặc làm một mạch như thi thật. Bài học kì thì máy chấm 7 điểm, ba bài tự luận 3 điểm; bài cuối năm thì máy chấm 4 điểm, năm bài tự luận 6 điểm. Tự luận con viết vào vở, chụp lại, bố mẹ chấm ở mục **Bài viết**: chạm vào bài, mở từng bài một, mỗi mục chọn Đạt, Một nửa hoặc Chưa theo lời dặn ghi sẵn, app tự cộng điểm rồi báo cho con. Đang chấm dở mà thoát ra thì lần sau mở lại, trên cùng máy ấy, phần đã chấm vẫn còn. Nhìn dòng **Riêng đề này** trước khi chấm. Con thi lại thì chỉ làm phần máy chấm, điểm tự luận bố mẹ đã chấm vẫn giữ.
- **Bài kiểm tra Văn 9** (học kì 1, học kì 2, cuối năm): cũng ở mục **Bài học**, chọn môn Văn, cách mở và cách làm như môn Toán. Mỗi lần ra một bộ đề: một bài đọc con chưa gặp, mấy câu máy chấm, rồi phần viết vào vở. Hai bài học kì máy chấm 3 điểm, bố mẹ chấm 7; bài cuối năm làm như đề thi thật, máy chấm 1, bố mẹ chấm 9. Lúc chấm, bố mẹ có sẵn bài đọc, một bài mẫu đủ điểm, một bài chưa đủ điểm kèm lời giải thích; đọc hai bài ấy trước rồi hãy chấm bài của con. Ghi chữ con viết sai thì app biến thành câu ôn cho con.
- **Bài kiểm tra Tiếng Anh 9** (học kì 1, học kì 2, cuối năm): chọn môn Tiếng Anh, cách mở như hai môn kia. Hai bài học kì: máy chấm 9 điểm trong 45 phút, bố mẹ chấm đoạn văn 1 điểm con viết 15 phút vào vở. Bài cuối năm: 40 câu chọn đáp án, làm một mạch 60 phút, hết giờ app tự nộp, máy chấm hết 10 điểm, bố mẹ không phải chấm gì. Bài nào cũng có hai bài nghe, mỗi bài chỉ nghe được hai lần như thi thật: cho con ngồi chỗ yên tĩnh, bấm **Thử loa** trước khi vào bài. Lúc chấm đoạn văn có sẵn bài mẫu kèm bản dịch tiếng Việt, bố mẹ không cần giỏi tiếng Anh: làm theo lời dặn ghi ở từng mục.

Cần nhớ:

- Chưa bật "Bố mẹ xem từ xa" (mục 4) thì **sao lưu mỗi tuần một lần**, vì xoá biểu tượng app là mất tiến độ.
- Chấm bài viết tay ngay trên iPad cũng được, ở mục **Bài viết**. Con không chụp được ảnh thì vẫn nộp, bố mẹ mở vở ra xem rồi chấm ở đây.
- Quên mã: ở màn nhập mã, chạm 10 lần vào dòng chữ "Nhập mã phụ huynh" để đặt mã mới.

## 8. Sách Ngữ văn trên iPad

### Nạp trang sách vào app, làm một lần trên máy tính

Núi **Đọc cùng sách** của môn Văn gồm những bài còn bản quyền, như Bài học đường đời đầu tiên của Tô Hoài. App không chép sẵn các bài ấy, mà lấy từ file sách của nhà mình rồi cất vào kho riêng, chỉ tài khoản nhà mình mở được. Phải bật xem từ xa trước (mục 4).

1. Trên máy tính, mở app, đăng nhập tài khoản gia đình, chạm **Số liệu**, chọn mục **Bài học**, kéo xuống khung **Trang sách của nhà mình**. Máy tính đã từng gõ tên để học thử thì không thấy chỗ đăng nhập: mở thẳng `https://cuongxnbvhd.github.io/hoctot/#/dang-nhap`.
2. Bấm **Chọn file sách**, vào thư mục `Sách Ngữ văn 6-9`, chọn các cuốn mà khung đang ghi là cần. Chọn nhiều cuốn một lúc được. Giữ nguyên tên file.
3. Đợi hiện chữ **Đã gửi đủ trang**, rồi mở app trên iPad khi có mạng. Chừng hai phút sau núi mới hiện ra, từ đó tắt mạng vẫn đọc được.

Sau này có thêm bài mới cần thêm trang thì khung ấy lại hiện nút, làm như trên. iPad cài lại thì tự tải về, không phải nạp lại.

Con học xong chặng Đọc truyện, Đọc thơ thì app mời đọc bài hợp với chặng ấy. Con chọn **Để sau** cũng được, lúc nào muốn đọc thì mở tấm **Chọn núi để leo**.

### Chép cả cuốn vào iPad

Vài đề viết vở môn Văn bảo con **mở sách Ngữ văn, trang mấy**. Con có sách giấy thì dùng sách giấy. Không có thì chép bản PDF vào iPad một lần, sau đó đọc không cần mạng:

1. Tám cuốn nằm ở thư mục `Sách Ngữ văn 6-9`, cạnh thư mục dự án trên máy tính. Đưa hai cuốn cần trước lên iCloud Drive hoặc Google Drive: lớp 6 tập một và lớp 7 tập một.
2. Trên iPad, mở file ấy, chạm **Chia sẻ**, chọn **Sách** (Books).
3. Tắt Wi-Fi, mở thử trong app Sách.

Mỗi phần viết vở luôn có đề khác dùng bài sẵn trong app, nên chưa chép sách vẫn học được. Đừng để sách trong thư mục dự án này, vì thư mục này được đẩy lên mạng công khai.

## 9. Tự sửa một câu

1. Mở file của chặng, ví dụ `noi-dung/toan/lop-6/ps1.json`, sửa chữ hoặc số. Đừng đổi `id`, vì kết quả của cháu gắn với mã đó.
2. Có sửa lời thầy giảng thì bấm đúp **Tao-giong.cmd**.
3. Bấm đúp **Dong-goi.cmd**. Công cụ báo rõ câu nào sai, và chỉ đóng gói khi hết lỗi, đủ tiếng.
4. Bấm đúp **Chay-thu.cmd** xem lại, vừa ý thì bấm **Day-len.cmd** (mục 3).

Cách viết công thức, các dạng câu và chuẩn của một bài nằm ở [SOAN-BAI.md](SOAN-BAI.md). Mốc núi nằm ở `noi-dung/moc-nui.json`.
