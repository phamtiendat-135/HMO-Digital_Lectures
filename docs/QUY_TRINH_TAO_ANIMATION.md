# Quy trình tạo một animation bài giảng mới (Kho học liệu số HMO)

Tài liệu này dành cho thầy cô muốn có thêm animation trong kho, và cho người dựng (Claude, Codex hoặc lập trình viên). Quy trình đúc kết từ cách 8 animation hiện có được làm ra: phiếu ngắn 5 mục → bản kịch bản (spec) do Claude viết → thầy cô duyệt → dựng trên bộ khung chung → kiểm thử tự động → nghiệm thu độc lập → gắn vào trang chủ.

**Phần việc của thầy cô** chỉ có ba lần: điền phiếu 5 mục (khoảng 15 phút), duyệt bản kịch bản, xem bản thử. Tính số liệu, tìm nguồn, viết kịch bản chi tiết, câu hỏi kiểm tra và thuật ngữ là việc của người dựng.

Ba tài liệu đi kèm:

| Tài liệu | Dùng khi nào |
|---|---|
| [`PHIEU_YEU_CAU_ANIMATION.md`](PHIEU_YEU_CAU_ANIMATION.md) | Bước 1: thầy cô điền 5 mục, có ví dụ điền sẵn từ bài thật |
| [`MAU_SPEC_ANIMATION_MOI.md`](MAU_SPEC_ANIMATION_MOI.md) | Bước 3: khung 9 mục của bản kịch bản `specs/<slug>.md` (Claude viết, thầy cô không điền) |
| [`PROMPT_TAO_ANIMATION.md`](PROMPT_TAO_ANIMATION.md) | Bước 3 và 5: lời nhờ dán sẵn cho Claude hoặc Codex |

Chuẩn kỹ thuật bắt buộc nằm ở [`STANDARDS.md`](STANDARDS.md); tài liệu này không chép lại mà chỉ nêu những điểm thầy cô cần biết khi chuẩn bị nội dung.

---

## 1. Ai làm gì

| Vai | Ai | Việc |
|---|---|---|
| **Chủ bài** | Thầy cô đề xuất | Điền phiếu 5 mục kèm một tài liệu gốc, duyệt bản kịch bản và xác nhận các số chưa có nguồn (Duyệt 1), xem bản thử và duyệt khoa học (Duyệt 2) |
| **Người dựng** | Claude hoặc Codex (hoặc lập trình viên) | Tính số liệu, đối chiếu với tài liệu gốc và tìm nguồn đã công bố, soạn bản kịch bản, dựng animation, viết nội dung tự học, chạy build và test, viết báo cáo |
| **Người nghiệm thu** | Một phiên Claude khác (agent `anim-reviewer`), không phải phiên đã dựng | Kiểm độc lập theo checklist của spec và STANDARDS, kết luận ĐẠT hoặc KHÔNG ĐẠT |
| **Người phụ trách kho** | TS. Phạm Tiến Đạt | Nhận phiếu, đặt slug, xếp hàng đợi, gộp PR, cập nhật `audit/STATUS.md`, xuất bản lên GitHub Pages |

Người dựng **không** tự quyết điều khoa học. Số nào không tìm được nguồn thì ghi `[CẦN NGUỒN]`, đưa vào danh sách để chủ bài xác nhận ở Duyệt 1, và không hiển thị cho tới khi được xác nhận.

## 2. Tổng quan các bước

| Bước | Việc | Ai làm | Đầu ra | Dừng chờ duyệt? |
|---|---|---|---|---|
| 0 | Chọn chủ đề phù hợp với animation | Chủ bài | Một ý tưởng xuyên suốt | |
| 1 | Điền phiếu 5 mục | Chủ bài | Phiếu + một tài liệu gốc | |
| 2 | Tiếp nhận: đặt slug, chọn 2D/3D, kiểm phiếu đủ mục bắt buộc | Người phụ trách | Slug, tầng T2/T3 | |
| 3 | Soạn bản kịch bản: tính số, tìm nguồn, kịch bản theo giây, nội dung tự học, 4 câu hỏi, thuật ngữ, checklist | Người dựng | `specs/<slug>.md` (PR nháp) | |
| 4 | **Duyệt 1: duyệt bản kịch bản** | Chủ bài | Kịch bản đã duyệt, các số `[CẦN NGUỒN]` đã được xác nhận hoặc bỏ | **Có** |
| 5 | Dựng animation trên bộ khung, build, test | Người dựng | `src/<slug>/`, `noidung/<slug>.json`, `animations/<slug>/index.html` | |
| 6 | Nghiệm thu độc lập | Người nghiệm thu | Biên bản ĐẠT / KHÔNG ĐẠT | |
| 7 | **Duyệt 2: chủ bài xem bản thử** trên điện thoại và máy chiếu | Chủ bài | Danh sách sửa hoặc "duyệt" | **Có** |
| 8 | Gắn trang chủ: học phần, bài, chủ đề, ảnh bìa | Người dựng | `manifest.json`, `index.html` | |
| 9 | Gộp PR, cập nhật trạng thái, xuất bản | Người phụ trách | Bài có trên trang chủ | |
| 10 | Bản tiếng Anh (nếu cần) | Người dựng + chủ bài | `<slug>-en` | Duyệt như bước 7 |

Ngoài hai điểm duyệt, người dựng làm tiếp, không hỏi lặt vặt.

---

## 3. Chi tiết từng bước

### Bước 0. Chủ đề nào nên làm animation

Nên làm khi khái niệm **thay đổi theo thời gian hoặc theo một tham số**, và sinh viên hiểu sai vì không thấy được sự thay đổi đó. Ví dụ trong kho: hạt nước quay vòng khi sóng đi qua; đỉnh sóng xoay khi vào nước nông; triều cao biến đổi theo chu kỳ 18,61 năm.

Không nên làm khi nội dung là hình tĩnh, bảng số hay định nghĩa: dùng slide sẽ nhanh và rõ hơn.

Phép thử: viết được **khái niệm trong một câu** (phiếu, mục 2). Viết không được thì chủ đề quá rộng; tách thành hai bài.

### Bước 1. Điền phiếu

Điền [`PHIEU_YEU_CAU_ANIMATION.md`](PHIEU_YEU_CAU_ANIMATION.md): 5 mục (học phần và đối tượng; khái niệm một câu và điều sinh viên phải hiểu; 3–6 cảnh mong muốn; một tài liệu gốc; điều hay hiểu sai). Phiếu cố ý ngắn. Theo kinh nghiệm 8 bài đầu, hai thứ giúp nhiều nhất là:

1. **Tài liệu gốc** (mục 4). Bài Chu kỳ triều đối chiếu được 6 con số với bản PDF Haigh và nnk. (2011) vì có PDF gửi kèm. Bài Khúc xạ sóng chỉ có tên "Munk & Arthur (1952)" nên tên đầy đủ công trình vẫn đang chờ xác nhận. Thầy cô không cần ghi nguồn cho từng số; một tài liệu gốc là đủ để người dựng đối chiếu và tìm tiếp.
2. **Điều hay hiểu sai, điều không được vẽ sai** (mục 5). Người dựng dựa vào mục này để tự kiểm.

Số liệu nào thầy cô có sẵn thì gửi kèm (phần không bắt buộc), nhưng người dựng vẫn **tính lại độc lập**: ở bài Khúc xạ sóng, bảng mũi đất – vịnh trong prompt cũ có 4 giá trị lệch so với tính lại.

### Bước 2. Tiếp nhận

Người phụ trách:

- **Đặt slug**: chữ thường, không dấu, nối gạch ngang, theo chủ đề chứ không theo học phần (ví dụ `khuc-xa-song`, không phải `hdhdc-bai5`). Slug là một phần của đường link và mã QR đã in lên slide, nên **không đổi sau khi phát hành**. Học phần và số bài là trường riêng, đổi được bất cứ lúc nào.
- **Chọn tầng**: T2 = 2D (Canvas/SVG), ngưỡng 500 KB; T3 = 3D (three.js), ngưỡng 1,5 MB, **bắt buộc có bản 2D dự phòng** cho máy không có WebGL2. Chỉ chọn 3D khi ý chính nằm ở cấu trúc không gian mà 2D làm mất (ví dụ bài Lực tạo triều, cảnh mô hình Trái Đất – Mặt Trăng). Mặc định là 2D.
- Kiểm phiếu đủ mục **[BẮT BUỘC]**; thiếu thì gửi lại chủ bài.

### Bước 3. Soạn bản kịch bản (spec)

Người dựng dán lời nhờ số 1 trong [`PROMPT_TAO_ANIMATION.md`](PROMPT_TAO_ANIMATION.md), kèm phiếu và tài liệu gốc. Kết quả là `specs/<slug>.md` theo khung [`MAU_SPEC_ANIMATION_MOI.md`](MAU_SPEC_ANIMATION_MOI.md), gồm:

- Mục tiêu học tập (viết từ mục 2 của phiếu); **số liệu tính bằng mã** (ghi rõ công thức; nếu phiếu có số thì so với phiếu, lệch bao nhiêu);
- **Bảng nguồn**: mỗi số đối chiếu với tài liệu gốc của phiếu hoặc một công bố tìm được (tác giả, năm, DOI, trang/bảng/hình); số chưa tìm được nguồn gom thành danh sách `[CẦN NGUỒN]` cho chủ bài xác nhận;
- Kịch bản cảnh **theo giây** (cảnh có giờ: `batDau`, `ketThuc`; cảnh thử nghiệm: cảnh tự do lặp);
- Đoạn Giải thích cho từng cảnh (tối đa 67 tiếng) và **4 câu hỏi** tự kiểm tra;
- Thuật ngữ Việt – Anh; bản quyền hình; danh sách câu hỏi cho chủ bài; checklist nghiệm thu có số cụ thể; phần ngoài phạm vi.

Người dựng mở **PR nháp** chỉ chứa spec, trên nhánh `anim/<slug>`.

Lưu ý: khi spec được gộp vào nhánh xuất bản, trang chủ tự hiện thẻ **"Sắp có"** cho bài đó (lấy tên từ dòng tiêu đề spec). Muốn chưa hiện thì giữ spec trong PR nháp tới khi dựng xong.

### Bước 4. Duyệt 1: chủ bài duyệt bản kịch bản

Đây là điểm duyệt quan trọng nhất: sửa trên kịch bản rẻ hơn nhiều so với sửa trên animation. Mọi thứ phiếu không hỏi (thuật ngữ, câu hỏi kiểm tra, tương tác) được đề xuất ở đây. Chủ bài đọc bốn chỗ:

1. Mục **số liệu và nguồn**: mọi con số đúng; xác nhận hoặc bỏ từng số trong danh sách `[CẦN NGUỒN]`.
2. Mục **kịch bản**: thứ tự cảnh, câu chốt, thời lượng.
3. Mục **nội dung tự học**: đoạn Giải thích và 4 câu hỏi, đáp án.
4. Mục **câu hỏi cho chủ bài**: trả lời từng câu (thường là các `[CẦN NGUỒN]`).

Chủ bài trả lời "duyệt" hoặc gửi danh sách sửa (bình luận trên PR, hoặc gửi người phụ trách).

### Bước 5. Dựng

Người dựng dán lời nhờ số 2 trong [`PROMPT_TAO_ANIMATION.md`](PROMPT_TAO_ANIMATION.md). Animation được viết theo hợp đồng của bộ khung (`HMO.dangKy`, xem STANDARDS mục 2), nên mọi bài có chung: nút phát/dừng, tua, tốc độ, đổi cảnh, toàn màn hình, khung Giải thích, 4 câu hỏi, chế độ Trình chiếu và Tự học, sổ điểm theo lớp. Bài mới **không** tự vẽ những thứ này.

Kiểm tra bắt buộc trước khi báo xong:

```bash
npm ci
node tools/build.mjs <slug>          # ra animations/<slug>/index.html, báo dung lượng so với ngưỡng
npx playwright test -g "<slug>"      # kiểm ở 3 khung: 1024×768, 390×844, 844×390
```

Người dựng tự xem ảnh chụp từng cảnh ở ba khung, đối chiếu từng mục checklist của spec, rồi báo cáo theo STANDARDS mục 8 (`DONE` / `DONE_WITH_CONCERNS` / `NEEDS_ESCALATION`).

### Bước 6. Nghiệm thu độc lập

Một phiên khác, không phải phiên đã dựng, nghiệm thu bằng agent `anim-reviewer` (`.claude/agents/anim-reviewer.md`): build lại, test lại, tính lại mọi số hiển thị, kiểm `ve(t)` thuần (tua đi tua lại ra cùng hình), kiểm cỡ chữ, mức nhãn trên điện thoại, từ cấm, phạm vi file. Kết luận ĐẠT hoặc KHÔNG ĐẠT kèm bằng chứng. Không đạt thì quay lại bước 5. Các bài hiện có thường đạt ở lần nghiệm thu thứ 2–5.

### Bước 7. Duyệt 2: chủ bài xem bản thử

Bản phát hành là **một file HTML tự chứa**: tải `animations/<slug>/index.html` từ PR về là mở được bằng trình duyệt, kể cả khi không có mạng. Chủ bài xem:

- Trên **điện thoại** (màn dọc): hình có nhận ra được không, đoạn Giải thích dưới hình có đủ ý không. Ở màn dọc chữ trên hình được ẩn bớt; đó là chủ ý, không phải lỗi.
- Trên **máy chiếu hoặc laptop** (chế độ Trình chiếu): chữ trên hình có đọc được từ cuối lớp không.
- Đúng khoa học, đúng thuật ngữ, đúng nguồn.

Chủ bài trả lời "duyệt" hoặc gửi danh sách sửa.

### Bước 8. Gắn vào trang chủ

Trang chủ (`index.html`) **không gõ tay**; nó được sinh bằng `node tools/trang-chu.mjs` từ `manifest.json`. Người dựng điền trong `noidung/<slug>.json`:

- `hocPhan` (tên học phần đầy đủ, ví dụ "Hải dương học đại cương") và `bai` (ví dụ "Bài 5"). Bộ lọc học phần tự hiện khi kho có từ 2 học phần trở lên.
- `tags`: trang chủ suy **chủ đề** từ tags và tên bài theo thứ tự: Sóng thần, Âm học biển, Bão, Thủy triều, Sóng biển; không khớp thì vào "Khác". Bài khí tượng hay thủy văn sẽ rơi vào "Khác" cho tới khi người phụ trách thêm chủ đề mới vào `QUY_TAC` trong `tools/trang-chu.mjs`.
- `tomTat`: kiến thức, kỹ năng và ứng dụng (mỗi mục 1–4 câu). Trang chủ hiện ở mục gập "Tóm tắt bài" trên thẻ; trong bài là khối "Mục tiêu bài học" ở đầu khung giải thích.
- Video YouTube mở rộng: thêm vào `video-lien-quan.json` theo `docs/HUONG_DAN_VIDEO.md`, không cần build lại.
- `canhThumb` (chỉ số cảnh, đếm từ 0) và `giayThumb` (giây trong cảnh đó) để chụp ảnh bìa; hoặc đặt ảnh `assets/thumb-ai/<slug>.webp`.

Rồi chạy `node tools/build.mjs <slug>` (cập nhật `manifest.json`) và `node tools/trang-chu.mjs`.

Bài đã build nhưng chưa có trạng thái `approved` trong `audit/STATUS.md` hiện nhãn **"Bản thử"** trên trang chủ.

### Bước 9. Gộp và xuất bản

Người phụ trách gộp PR vào nhánh xuất bản `claude/relaxed-meitner-q01202` (GitHub Pages đang lấy từ nhánh này), cập nhật dòng của slug trong `audit/STATUS.md` thành `approved`. Trạng thái trong `STATUS.md`: `spec-approved` → `in-progress` → `in-review` → `approved` → `published`.

### Bước 10. Bản tiếng Anh (nếu cần)

Làm sau khi bản tiếng Việt đã duyệt, như bài `chu-ky-trieu-18-6-nam-en`: một slug riêng `<slug>-en`, `noidung/<slug>-en.json` có `"ngonNgu": "en"`, chuỗi chữ trên hình tách ra file riêng để dịch, hình dùng chung. Bộ khung tự đổi giao diện sang tiếng Anh; trang chủ tự xếp bài vào nút English.

---

## 4. Những ràng buộc thầy cô cần biết khi chuẩn bị nội dung

Các ràng buộc này ảnh hưởng tới cách viết kịch bản (chi tiết kỹ thuật ở STANDARDS):

| Ràng buộc | Hệ quả cho kịch bản |
|---|---|
| Sân khấu 4:3, 1440 × 1080 điểm ảnh | Bố cục như một slide 4:3; không làm bố cục dọc riêng |
| Người dùng chính là sinh viên xem trên điện thoại Android tầm trung, mạng 4G | Trên điện thoại dọc chữ trên hình bị ẩn; **mọi ý quan trọng phải có trong đoạn Giải thích** của cảnh, không chỉ nằm trên hình |
| Chữ trên hình: tiêu đề ≥ 44 px, chú thích ≥ 36 px, nhãn ≥ 30 px; mỗi chú thích ≤ 20 từ, ≤ 2 dòng | Câu chốt mỗi cảnh ngắn; đoạn văn dài chuyển vào phần Giải thích |
| Đoạn Giải thích mỗi cảnh tối đa 67 tiếng (đếm theo khoảng trắng) | Bảng nhiều dòng đưa vào trường `bang` riêng, không nhồi vào lời giải thích |
| Đúng 4 câu hỏi, mỗi câu 4 phương án | Nên 2 câu nhớ – hiểu, 2 câu vận dụng có tính toán |
| Một file tự chứa, chạy không cần mạng; 2D ≤ 500 KB | Không tải ảnh, font hay video từ ngoài; ảnh nhúng tính vào ngưỡng dung lượng |
| Không có thông tin chỉ hiện khi rê chuột | Điện thoại không rê chuột được |
| Mọi số liệu có dòng nguồn; số chưa có nguồn không hiển thị | Phiếu chỉ cần một tài liệu gốc; người dựng tìm nguồn cho từng số, số nào không tìm được thì chủ bài xác nhận ở Duyệt 1 |
| Không đưa hình chụp từ sách vào bản phát hành | Hình vẽ bằng mã, hoặc hình của chính thầy cô |
| Thuật ngữ: "độ muối"; tên vùng biển chỉ dùng **"Biển Đông"** (tiếng Việt) và **"East Vietnam Sea"** (tiếng Anh); bản đồ có Biển Đông phải có quần đảo Hoàng Sa và quần đảo Trường Sa (Việt Nam) | Tên gọi bị cấm được quét tự động khi chạy test và khi xuất bản |
| Số viết kiểu Việt Nam: 1.483,5 m/s | |
| Repo công khai | Không đưa MSSV, tên sinh viên, điểm vào repo |

## 5. Quy ước git

- Nhánh `anim/<slug>` tạo từ `claude/relaxed-meitner-q01202`; PR nháp vào `claude/relaxed-meitner-q01202`.
- Mỗi commit một việc, message tiếng Việt có mã thay đổi của spec, ví dụ `khuc-xa-song: đổi nhãn năng lượng thành Kr² (S-01)`.
- Chỉ sửa `specs/<slug>.md`, `src/<slug>/`, `noidung/<slug>.json`, `animations/<slug>/`, dòng của slug trong `manifest.json`. Không sửa `_nguon/`, `lib/`, `tools/`, `tests/`, `config.js`, hay file của bài khác; bộ khung thiếu gì thì báo `NEEDS_ESCALATION` để người phụ trách sửa riêng.
- Không ghi tên model AI trong commit, PR hay mã.
- Người dựng không tự gộp; người phụ trách gộp sau Duyệt 2.
