# Lời nhờ mẫu để tạo animation mới (dán cho Claude hoặc Codex)

Ba lời nhờ dưới đây dùng theo thứ tự của [`QUY_TRINH_TAO_ANIMATION.md`](QUY_TRINH_TAO_ANIMATION.md). Mỗi lời nhờ dán vào **một phiên mới**, thay các chỗ `<…>`. Lời nhờ 1 đính kèm phiếu đã điền (5 mục) và tài liệu gốc của thầy cô.

Giữa lời nhờ 1 và 2 là **Duyệt 1** (chủ bài duyệt spec). Lời nhờ 3 chạy trong một phiên khác với phiên đã dựng. Lời nhờ 4–7 dùng sau Duyệt 2.

**Đã cài skill `tao-animation-bai-giang`** (xem mục 6 của quy trình) thì không cần dán cả đoạn; chỉ cần viết, ví dụ: "Dùng skill tao-animation-bai-giang. Đây là phiếu của tôi: … Soạn kịch bản để tôi duyệt." Claude tự làm theo các bước dưới đây.

**Làm trên bản fork** của kho thì thay `phamtiendat-135/HMO-Digital_Lectures` bằng tên kho của mình.

---

## Lời nhờ 1. Soạn spec từ phiếu (bước 3)

```
Kho phamtiendat-135/HMO-Digital_Lectures. Tạo nhánh anim/<slug> từ claude/relaxed-meitner-q01202.

Việc: soạn bản kịch bản (đặc tả) specs/<slug>.md cho một animation MỚI từ phiếu yêu cầu 5 mục đính kèm. Chưa viết mã animation.
Phiếu cố ý ngắn: thầy cô chỉ ghi học phần, khái niệm, các cảnh mong muốn, một tài liệu gốc, điều hay hiểu sai. Mọi phần khác của spec là việc của bạn; phần nào bạn tự đề xuất thì ghi "đề xuất, chờ duyệt". Không gửi phiếu lại để hỏi thêm; mọi câu hỏi đưa vào "Câu hỏi cho chủ bài".

Đọc trước, theo thứ tự:
1. docs/QUY_TRINH_TAO_ANIMATION.md (quy trình, vai trò, ràng buộc nội dung)
2. docs/STANDARDS.md (hợp đồng bộ khung, cỡ chữ, mức nhãn, ngôn ngữ)
3. docs/MAU_SPEC_ANIMATION_MOI.md (khung 9 mục; giữ đúng số mục)
4. Một spec mẫu đã làm tốt: specs/khuc-xa-song.md
5. Phiếu đính kèm và tài liệu gốc (mục 4 của phiếu)

Yêu cầu:
- Tính độc lập MỌI con số bằng mã (Python hoặc Node), ghi công thức và tham số vào mục 3. Nếu phiếu có số, so với phiếu và ghi độ lệch; không chép số từ phiếu.
- Nguồn: đối chiếu từng số với tài liệu gốc của phiếu; số nào tài liệu gốc không có thì tìm công bố (sách, bài báo có DOI) và ghi tác giả, năm, DOI, trang/bảng/hình vào mục 7b. Số không tìm được nguồn: ghi [CẦN NGUỒN] và đưa vào "Câu hỏi cho chủ bài" thành một danh sách để chủ bài xác nhận ở Duyệt 1. Không bịa số, không bịa trích dẫn; DOI nào chưa mở được thì ghi rõ là chưa xác minh.
- Tự soạn và ghi "đề xuất, chờ duyệt": mục tiêu học tập (từ mục 2 của phiếu), thuật ngữ Việt – Anh, tương tác cho cảnh thử nghiệm, ví dụ đời thường.
- Kịch bản cảnh (mục 6) theo giây xem ở tốc độ 1×; cảnh thử nghiệm là cảnh tự do (lap). Mỗi cảnh ≤ 2 chú thích, mỗi chú thích ≤ 20 từ; mọi ý quan trọng phải có trong đoạn Giải thích vì điện thoại dọc ẩn chữ trên hình.
- Mục 7: đoạn Giải thích mỗi cảnh tối đa 67 tiếng (đếm theo khoảng trắng), có số cụ thể; đúng 4 câu hỏi id <slug>-q1…q4 (2 nhớ – hiểu, 2 vận dụng có tính), mỗi câu 4 phương án, đáp án và một câu giải thích; tính lại đáp án các câu vận dụng.
- Mục 5: mặc định 2D (T2). Chỉ đề xuất 3D (T3) khi ý chính nằm ở cấu trúc không gian mà hình chiếu 2D làm mất, và khi đó phải có kịch bản 2D dự phòng.
- Mục 8: checklist nghiệm thu có số cụ thể đo được.
- Thuật ngữ: "độ muối"; tên vùng biển chỉ dùng "Biển Đông" (tiếng Việt) và "East Vietnam Sea" (tiếng Anh); bản đồ có Biển Đông phải có quần đảo Hoàng Sa và quần đảo Trường Sa (Việt Nam). Số viết kiểu Việt Nam: 1.483,5 m/s.

Git: chỉ thêm specs/<slug>.md (và lưu phiếu vào docs/phieu/<slug>.md nếu phiếu chưa nằm trong repo; không lưu email cá nhân hay số điện thoại). Commit message tiếng Việt, không ghi tên model AI. Mở PR NHÁP vào claude/relaxed-meitner-q01202. Không gộp.

Báo cáo: link PR; tóm tắt 5 dòng về kịch bản; bảng số đã tính và nguồn của từng số; danh sách [CẦN NGUỒN] và câu hỏi cho chủ bài.
```

---

## Lời nhờ 2. Dựng animation từ spec đã duyệt (bước 5)

```
Kho phamtiendat-135/HMO-Digital_Lectures, nhánh anim/<slug> (đã có specs/<slug>.md được chủ bài duyệt ngày <ngày>).

Việc: dựng animation <slug> theo specs/<slug>.md trên bộ khung chung.

Chuẩn bị:
  npm ci
  npx playwright install chromium     (không cài được thì dùng tools/xem-canh.mjs, xem phần Kiểm tra)
  (Codex: theo đúng mục 1 của AGENTS.md trên main, kể cả PLAYWRIGHT_BROWSERS_PATH)

Đọc trước: docs/STANDARDS.md (bắt buộc từng điểm), specs/<slug>.md, mẫu chạy được src/_mau/main.js + noidung/_mau.json, và một bài đã đạt cùng kiểu (2D có cảnh thử nghiệm: src/khuc-xa-song/; Preact + JSX: src/chu-ky-trieu-18-6-nam/; 3D: src/luc-tao-trieu/).
Claude Code: dùng agent anim-2d (T2) hoặc anim-3d (T3) trong .claude/agents/.

Yêu cầu:
- Tạo src/<slug>/main.js (hoặc main.jsx) gọi HMO.dangKy(...) đúng một lần; noidung/<slug>.json theo mục 7 của spec; điền hocPhan, bai, tags, canhThumb, giayThumb.
- ve(t, idCanh) là hàm thuần; không tự gọi requestAnimationFrame, setInterval; không bắt phím; không vẽ nút phát/dừng, thanh tua, nút toàn màn hình, màn hình chờ trên sân khấu. Điều khiển riêng khai báo trong dieuKhien.
- Làm đủ datNhan('day-du' | 'toi-gian' | 'tat') theo mục 6 của spec.
- Số nào spec còn ghi [CẦN NGUỒN]: không hiển thị, ghi vào báo cáo.
- Chỉ sửa src/<slug>/, noidung/<slug>.json, animations/<slug>/, dòng của <slug> trong manifest.json. Không sửa lib/, tools/, tests/, config.js hay bài khác. Bộ khung thiếu gì thì dừng, báo NEEDS_ESCALATION.
- Không để móc gỡ lỗi window.__* trong bản phát hành.
- Cảnh có bản đồ hay trường vật lý: dùng dữ liệu thật, không vẽ tay. Đường bờ Natural Earth (dùng lại src/van-chuyen-ekman/duong-bo.js), gió và nhiệt độ mặt biển ERA5 (mẫu specs/van-chuyen-ekman-era5.py), chấm đảo Hoàng Sa, Trường Sa theo PARACEL, SPRATLY trong src/van-chuyen-ekman/bando-du-lieu.js, nhãn "Quần đảo Hoàng Sa (Việt Nam)", "Quần đảo Trường Sa (Việt Nam)" đặt trong khung bản đồ.

Kiểm tra (đều phải đạt):
  node tools/build.mjs <slug>
  node tools/tu-cam.mjs && node tools/tu-cam.mjs --toan-bo
  npx playwright test -g "<slug>"
Không có trình duyệt thì chụp cảnh bằng: npm i --no-save @napi-rs/canvas && node tools/xem-canh.mjs <slug> (thêm --nhan toi-gian cho điện thoại dọc).
Rồi tự xem ảnh từng cảnh; đối chiếu từng mục checklist (mục 8) và từng S-xx (mục 4) của spec. Gửi ảnh tổng hợp (xem-canh/<slug>/tong-hop.png) cho chủ bài cùng báo cáo.
Cuối cùng: node tools/trang-chu.mjs để trang chủ có bài mới (nhãn "Bản thử" cho tới khi chủ bài duyệt).

Git: mỗi commit một việc, message tiếng Việt dạng "<slug>: <việc> (S-xx)", không ghi tên model AI. Đẩy lên anim/<slug>, cập nhật PR nháp. Không gộp.

Báo cáo theo STANDARDS mục 8: DONE / DONE_WITH_CONCERNS / NEEDS_ESCALATION; bảng S-xx đã làm / chưa làm + lý do; dung lượng sau build; nguyên văn kết quả hai lệnh kiểm tra; số bị ẩn vì thiếu nguồn; việc cần kiểm tay (fps trên điện thoại, chữ trên máy chiếu).
```

---

## Lời nhờ 3. Nghiệm thu độc lập (bước 6)

```
Kho phamtiendat-135/HMO-Digital_Lectures, nhánh anim/<slug>.

Việc: nghiệm thu độc lập animation <slug>. Bạn chưa thấy quá trình dựng; không tin báo cáo của người dựng. Không sửa mã, không commit.
Claude Code: dùng agent anim-reviewer trong .claude/agents/. Phiên khác: làm đúng các bước trong .claude/agents/anim-reviewer.md.

Đầu vào: docs/STANDARDS.md, specs/<slug>.md, nhánh anim/<slug>.

Kết luận đúng một trong hai: ĐẠT hoặc KHÔNG ĐẠT. Kèm bảng từng mục checklist (mục 8) và từng S-xx (mục 4): đạt / trượt, bằng chứng (số dòng, tên ảnh, số đo); kết quả tính lại độc lập mọi con số hiển thị; các mục cần kiểm tay.
Ghi biên bản vào audit/REVIEW_LOG.md chỉ khi người phụ trách kho yêu cầu; mặc định trả biên bản trong báo cáo.
```

---

## Lời nhờ 4. Sửa theo góp ý của chủ bài (vòng Duyệt 2)

```
Kho phamtiendat-135/HMO-Digital_Lectures, nhánh anim/<slug> (PR nháp #<số>).

Chủ bài góp ý về bản thử:
<dán nguyên văn góp ý, ví dụ: "Bản đồ cảnh 1 thô, muốn như bài Sóng thần; cảnh 5 chỉ có số">

Việc: sửa đúng các điểm trên, không đổi phần chủ bài không nhắc. Với mỗi điểm: nói đã sửa thế nào, chụp lại cảnh đã đổi (tools/xem-canh.mjs hoặc Playwright), so ảnh cũ và mới. Build, tu-cam như lời nhờ 2. Đẩy lên cùng nhánh; nhánh đã gộp thì mở nhánh mới, không ép đẩy.

Báo cáo: bảng góp ý → cách sửa → ảnh; điểm nào chưa sửa được và vì sao.
```

---

## Lời nhờ 5. Bản tiếng Anh (bước 10)

```
Kho phamtiendat-135/HMO-Digital_Lectures. Bài <slug> đã duyệt bản tiếng Việt.

Việc: làm bản tiếng Anh <slug>-en dùng chung mã.
- src/<slug>-en/main.js chỉ có: import '../<slug>/main.js';
- Trong src/<slug>/main.js mọi chuỗi hiển thị viết ng('tiếng Việt', 'English'); số đổi dấu thập phân theo ngôn ngữ (mẫu: src/van-chuyen-ekman/main.js, các dòng khai báo LA_EN, ng, định dạng số).
- noidung/<slug>-en.json: dịch toàn bộ noidung/<slug>.json theo văn sách giáo khoa tiếng Anh ngành hải dương, thêm "ngonNgu": "en", giữ nguyên id cảnh.
- Tên biển chỉ dùng "East Vietnam Sea"; nhãn quần đảo "Hoang Sa Archipelago (Vietnam)", "Truong Sa Archipelago (Vietnam)".
- Kiểm tra: node tools/build.mjs <slug> <slug>-en; node tools/tu-cam.mjs; chụp cảnh bản tiếng Anh; node tools/trang-chu.mjs.
- Thêm dòng <slug>-en vào audit/STATUS.md. Mở PR nháp, không gộp.
```

---

## Lời nhờ 6. Ảnh bìa bằng Codex (bước 12)

Phần 1, nhờ Claude soạn prompt:

```
Bài <slug> cần ảnh bìa 4:3 cho kho học liệu. Đọc assets/thumb-ai/PROMPTS.md, chép nguyên đoạn phong cách chung, rồi viết phần mô tả riêng cho bài: một cảnh, một hiện tượng, đọc được ở cỡ ảnh thu nhỏ, không chữ, không bản đồ. Ghi rõ (viết hoa, nhắc lại) chiều vật lý dễ bị vẽ sai. Đưa tôi prompt hoàn chỉnh bằng tiếng Anh và một dòng "Đối chiếu vật lý" để tôi kiểm ảnh.
```

Phần 2: thầy cô dán prompt vào Codex (hoặc ChatGPT có tạo ảnh), chọn khung ngang 4:3, chọn một ảnh, rồi gửi lại:

```
Đây là ảnh bìa cho <slug> (đính kèm). Kiểm ảnh có đúng vật lý theo dòng "Đối chiếu vật lý" không; đúng thì thu về 800 × 600, lưu assets/thumb-ai/<slug>.webp, thêm mục của bài vào assets/thumb-ai/PROMPTS.md (công cụ, người tạo, ngày, kích thước gốc, đối chiếu vật lý, prompt), chạy node tools/trang-chu.mjs và mở PR nháp. Sai thì nói sai ở đâu và sửa prompt.
```

---

## Lời nhờ 7. Xuất bản sau khi chủ bài duyệt

```
Chủ bài đã duyệt bài <slug> (và <slug>-en) trong PR #<số>.
Việc: sửa dòng của bài trong audit/STATUS.md thành approved (ghi ngày, người duyệt), chạy node tools/trang-chu.mjs, đẩy lên nhánh PR, đánh dấu PR sẵn sàng, gộp kiểu squash vào claude/relaxed-meitner-q01202. Đợi GitHub Pages chạy xong rồi mở trang thật https://phamtiendat-135.github.io/HMO-Digital_Lectures/ kiểm: thẻ bài đúng chủ đề, đúng ảnh bìa, không còn "Bản thử"; bài chạy hết các cảnh; nút VI/EN và Video hoạt động.
```
