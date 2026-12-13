# Lời nhờ mẫu để tạo animation mới (dán cho Claude hoặc Codex)

Ba lời nhờ dưới đây dùng theo thứ tự của [`QUY_TRINH_TAO_ANIMATION.md`](QUY_TRINH_TAO_ANIMATION.md). Mỗi lời nhờ dán vào **một phiên mới**, thay các chỗ `<…>`. Lời nhờ 1 đính kèm phiếu đã điền (5 mục) và tài liệu gốc của thầy cô.

Giữa lời nhờ 1 và 2 là **Duyệt 1** (chủ bài duyệt spec). Lời nhờ 3 chạy trong một phiên khác với phiên đã dựng.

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
  npx playwright install chromium
  (Codex: theo đúng mục 1 của AGENTS.md trên main, kể cả PLAYWRIGHT_BROWSERS_PATH)

Đọc trước: docs/STANDARDS.md (bắt buộc từng điểm), specs/<slug>.md, mẫu chạy được src/_mau/main.js + noidung/_mau.json, và một bài đã đạt cùng kiểu (2D có cảnh thử nghiệm: src/khuc-xa-song/; Preact + JSX: src/chu-ky-trieu-18-6-nam/; 3D: src/luc-tao-trieu/).
Claude Code: dùng agent anim-2d (T2) hoặc anim-3d (T3) trong .claude/agents/.

Yêu cầu:
- Tạo src/<slug>/main.js (hoặc main.jsx) gọi HMO.dangKy(...) đúng một lần; noidung/<slug>.json theo mục 7 của spec; điền hocPhan, bai, tags, canhThumb, giayThumb.
- ve(t, idCanh) là hàm thuần; không tự gọi requestAnimationFrame, setInterval; không bắt phím; không vẽ nút phát/dừng, thanh tua, nút toàn màn hình, màn hình chờ trên sân khấu. Điều khiển riêng khai báo trong dieuKhien.
- Làm đủ datNhan('day-du' | 'toi-gian' | 'tat') theo mục 6 của spec.
- Số nào spec còn ghi [CẦN NGUỒN]: không hiển thị, ghi vào báo cáo.
- Chỉ sửa src/<slug>/, noidung/<slug>.json, animations/<slug>/, dòng của <slug> trong manifest.json. Không sửa _nguon/, lib/, tools/, tests/, config.js hay bài khác. Bộ khung thiếu gì thì dừng, báo NEEDS_ESCALATION.
- Không để móc gỡ lỗi window.__* trong bản phát hành.

Kiểm tra (cả hai phải đạt):
  node tools/build.mjs <slug>
  npx playwright test -g "<slug>"
Rồi tự chụp và xem từng cảnh ở 1024×768, 390×844, 844×390; đối chiếu từng mục checklist (mục 8) và từng S-xx (mục 4) của spec.
Cuối cùng: node tools/trang-chu.mjs để trang chủ có bài mới (nhãn "Bản thử").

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
