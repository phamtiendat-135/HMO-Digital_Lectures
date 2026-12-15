# Quy trình tạo một animation bài giảng mới (Kho học liệu số HMO)

Tài liệu này dành cho thầy cô trong Khoa muốn có thêm animation bài giảng, dù gửi yêu cầu cho kho hay tự làm với Claude. Quy trình đúc kết từ 9 bài hiện có (18 bản Việt và Anh, tính đến 15/12/2026): phiếu ngắn 5 mục → bản kịch bản (spec) do Claude viết → thầy cô duyệt → dựng trên bộ khung chung → kiểm tra tự động và xem ảnh từng cảnh → nghiệm thu độc lập → thầy cô duyệt bản thử → bản tiếng Anh, video thực tế, ảnh bìa → xuất bản lên trang web.

**Phần việc của thầy cô** chỉ có ba lần: điền phiếu 5 mục (khoảng 15 phút), duyệt bản kịch bản, xem bản thử. Tính số liệu, tìm nguồn, lấy dữ liệu bản đồ, viết kịch bản chi tiết, viết mã, câu hỏi kiểm tra và thuật ngữ là việc của người dựng (Claude).

## 0. Bắt đầu nhanh

**Cần có gì**

| Công cụ | Để làm gì | Bắt buộc? |
|---|---|---|
| Tài khoản Claude (claude.ai) | Soạn kịch bản, dựng animation, kiểm tra | Có |
| Claude Code (trên web claude.ai/code, ứng dụng máy tính hoặc dòng lệnh) có kết nối GitHub | Làm trong kho: build, chụp cảnh, mở PR | Chỉ khi tự làm trong kho |
| Tài khoản GitHub | Gửi phiếu bằng Issue, xem và duyệt PR, tự làm trong kho | Nên có |
| Codex hoặc ChatGPT có tạo ảnh | Tạo ảnh bìa minh họa 4:3 | Không (có thể nhờ người phụ trách) |
| Trình duyệt Chrome hoặc Edge, một điện thoại | Xem bản thử | Có |

Không cần biết lập trình. Thầy cô làm việc với Claude bằng tiếng Việt; các lệnh trong tài liệu này là để Claude chạy.

**Ba cách tham gia**

| Cách | Phù hợp khi | Làm gì |
|---|---|---|
| **A. Gửi phiếu** | Muốn có bài, không muốn tự làm | Điền phiếu (Issue "Yêu cầu animation bài giảng" trên GitHub, hoặc bảng Google Sheet phiếu yêu cầu do người phụ trách kho gửi link), rồi duyệt hai lần khi được gửi lại |
| **B. Tự làm trong kho** | Muốn chủ động, bài đưa lên trang web chung của Khoa | Cài skill `tao-animation-bai-giang` (mục 6), mở kho trong Claude Code, làm theo các bước dưới đây; người phụ trách kho gộp PR |
| **C. Tự làm một file HTML** | Chỉ dùng riêng cho lớp mình, không dùng GitHub | Cài skill, nhờ Claude ở "chế độ một file HTML" (`skills/tao-animation-bai-giang/references/06-che-do-khong-repo.md`) |

**Tài liệu đi kèm**

| Tài liệu | Dùng khi nào |
|---|---|
| [`PHIEU_YEU_CAU_ANIMATION.md`](PHIEU_YEU_CAU_ANIMATION.md) | Bước 1: thầy cô điền 5 mục, có ví dụ điền sẵn từ bài thật |
| [`MAU_SPEC_ANIMATION_MOI.md`](MAU_SPEC_ANIMATION_MOI.md) | Bước 3: khung 9 mục của bản kịch bản `specs/<slug>.md` (Claude viết, thầy cô không điền) |
| [`PROMPT_TAO_ANIMATION.md`](PROMPT_TAO_ANIMATION.md) | Lời nhờ dán sẵn cho Claude ở từng bước (dùng khi không cài skill) |
| [`../skills/tao-animation-bai-giang/`](../skills/tao-animation-bai-giang/SKILL.md) | Skill cho Claude: các bước đã dùng, gồm cả dữ liệu bản đồ, bản tiếng Anh và ảnh bìa Codex |
| [`HUONG_DAN_VIDEO.md`](HUONG_DAN_VIDEO.md) | Thêm video YouTube hiện tượng thực tế vào bài |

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
| 5 | Lấy dữ liệu thật (bản đồ, trường gió, tọa độ đảo) nếu có cảnh bản đồ; dựng animation trên bộ khung, build, quét từ cấm, chụp ảnh từng cảnh | Người dựng | `src/<slug>/`, `noidung/<slug>.json`, `animations/<slug>/index.html`, ảnh cảnh | |
| 6 | Nghiệm thu độc lập | Người nghiệm thu | Biên bản ĐẠT / KHÔNG ĐẠT | |
| 7 | **Duyệt 2: chủ bài xem bản thử** trên điện thoại và máy chiếu | Chủ bài | Danh sách sửa hoặc "duyệt" | **Có** |
| 8 | Gắn trang chủ: học phần, bài, chủ đề | Người dựng | `manifest.json`, `index.html` | |
| 9 | Gộp PR, cập nhật trạng thái, xuất bản, xem trang thật | Người phụ trách | Bài có trên trang chủ | |
| 10 | Bản tiếng Anh | Người dựng + chủ bài | `<slug>-en` | Duyệt như bước 7 |
| 11 | Video hiện tượng thực tế (1–2 video YouTube) | Chủ bài chọn, người dựng thêm | `video-lien-quan.json` | Chủ bài chọn video |
| 12 | Ảnh bìa minh họa bằng Codex | Người dựng soạn prompt, chủ bài (hoặc người phụ trách) tạo ảnh | `assets/thumb-ai/<slug>.webp` | Kiểm đúng vật lý |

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

**Cảnh có bản đồ hay số liệu không gian dùng dữ liệu thật**, không vẽ tay: đường bờ Natural Earth 1:10 triệu (dùng lại `src/van-chuyen-ekman/duong-bo.js`), trường gió và nhiệt độ mặt biển ERA5 (script mẫu `specs/van-chuyen-ekman-era5.py`), chấm đảo của quần đảo Hoàng Sa và Trường Sa đặt theo tọa độ thật đã đối chiếu hai nguồn (`specs/toa-do-dao.md`). Cách làm từng bước: `skills/tao-animation-bai-giang/references/03-du-lieu-that-ban-do.md`.

Kiểm tra bắt buộc trước khi báo xong:

```bash
npm ci
node tools/build.mjs <slug>          # ra animations/<slug>/index.html, báo dung lượng so với ngưỡng
node tools/tu-cam.mjs                # quét tên gọi bị cấm trong bản phát hành
node tools/tu-cam.mjs --toan-bo      # quét toàn bộ repo
npx playwright test -g "<slug>"      # kiểm ở 3 khung: 1024×768, 390×844, 844×390 (cần trình duyệt)
```

Phiên Claude trên đám mây thường không cài được trình duyệt cho Playwright. Khi đó chụp ảnh từng cảnh bằng công cụ không cần trình duyệt:

```bash
npm i --no-save @napi-rs/canvas
node tools/xem-canh.mjs <slug>                  # mỗi cảnh một ảnh, và ảnh ghép xem-canh/<slug>/tong-hop.png
node tools/xem-canh.mjs <slug> --nhan toi-gian  # cách bài hiện trên điện thoại dọc
```

(Công cụ này chụp được bài vẽ bằng canvas 2D và bản dự phòng 2D của bài 3D; bài vẽ bằng SVG thì mở file HTML trong trình duyệt.)

Người dựng tự xem ảnh chụp từng cảnh, đối chiếu từng mục checklist của spec, **gửi ảnh các cảnh cho chủ bài** cùng báo cáo, rồi báo cáo theo STANDARDS mục 8 (`DONE` / `DONE_WITH_CONCERNS` / `NEEDS_ESCALATION`).

### Bước 6. Nghiệm thu độc lập

Một phiên khác, không phải phiên đã dựng, nghiệm thu bằng agent `anim-reviewer` (`.claude/agents/anim-reviewer.md`): build lại, test lại, tính lại mọi số hiển thị, kiểm `ve(t)` thuần (tua đi tua lại ra cùng hình), kiểm cỡ chữ, mức nhãn trên điện thoại, từ cấm, phạm vi file. Kết luận ĐẠT hoặc KHÔNG ĐẠT kèm bằng chứng. Không đạt thì quay lại bước 5. Các bài hiện có thường đạt ở lần nghiệm thu thứ 2–5.

### Bước 7. Duyệt 2: chủ bài xem bản thử

Bản phát hành là **một file HTML tự chứa**: tải `animations/<slug>/index.html` từ PR về là mở được bằng trình duyệt, kể cả khi không có mạng. Chủ bài xem:

- Trên **điện thoại** (màn dọc): hình có nhận ra được không, đoạn Giải thích dưới hình có đủ ý không. Ở màn dọc chữ trên hình được ẩn bớt; đó là chủ ý, không phải lỗi.
- Trên **máy chiếu hoặc laptop** (chế độ Trình chiếu): chữ trên hình có đọc được từ cuối lớp không.
- Đúng khoa học, đúng thuật ngữ, đúng nguồn.

Chủ bài trả lời "duyệt" hoặc gửi danh sách sửa. Thường có vài vòng sửa; ví dụ bài Vận chuyển Ekman ở mục 5 bên dưới.

### Bước 8. Gắn vào trang chủ

Trang chủ (`index.html`) **không gõ tay**; nó được sinh bằng `node tools/trang-chu.mjs` từ `manifest.json`. Người dựng điền trong `noidung/<slug>.json`:

- `hocPhan` (tên học phần đầy đủ, ví dụ "Hải dương học đại cương") và `bai` (ví dụ "Bài 5"). Bộ lọc học phần tự hiện khi kho có từ 2 học phần trở lên.
- `tags`: trang chủ suy **chủ đề** từ tags và tên bài theo thứ tự: Sóng thần, Âm học biển, Hoàn lưu, Bão, Thủy triều, Sóng biển; không khớp thì vào "Khác". Bài khí tượng hay thủy văn sẽ rơi vào "Khác" cho tới khi người phụ trách thêm chủ đề mới vào `QUY_TAC` trong `tools/trang-chu.mjs`.
- `tomTat`: kiến thức, kỹ năng và ứng dụng (mỗi mục 1–4 câu). Trang chủ hiện ở mục gập "Tóm tắt bài" trên thẻ; trong bài là khối "Mục tiêu bài học" ở đầu khung giải thích.
- Video YouTube mở rộng: thêm vào `video-lien-quan.json` theo `docs/HUONG_DAN_VIDEO.md`, không cần build lại.
- `canhThumb` (chỉ số cảnh, đếm từ 0) và `giayThumb` (giây trong cảnh đó) để chụp ảnh bìa dự phòng; ảnh bìa chính là `assets/thumb-ai/<slug>.webp` (bước 12).

Rồi chạy `node tools/build.mjs <slug>` (cập nhật `manifest.json`) và `node tools/trang-chu.mjs`.

Bài đã build nhưng chưa có trạng thái `approved` trong `audit/STATUS.md` hiện nhãn **"Bản thử"** trên trang chủ. Khi chủ bài đã duyệt (bước 7), người dựng sửa dòng của bài thành `approved` ngay trong PR để bài lên trang không còn nhãn này.

### Bước 9. Gộp và xuất bản

Người phụ trách gộp PR (kiểu squash) vào nhánh xuất bản `claude/relaxed-meitner-q01202` (GitHub Pages đang lấy từ nhánh này, không phải `main`). Trạng thái trong `STATUS.md`: `spec-approved` → `in-progress` → `in-review` → `approved` → `published`.

Sau khi gộp, đợi GitHub Pages chạy xong (1–2 phút), rồi **mở trang thật** `https://phamtiendat-135.github.io/HMO-Digital_Lectures/`: thẻ bài đúng chủ đề, đúng ảnh bìa, không còn "Bản thử"; mở bài chạy hết các cảnh, thử nút VI/EN và nút Video. Chi tiết và các lỗi hay gặp: `skills/tao-animation-bai-giang/references/05-github-xuat-ban.md`.

### Bước 10. Bản tiếng Anh

Làm sau khi bản tiếng Việt đã duyệt. Bản tiếng Anh là slug riêng `<slug>-en` nhưng **dùng chung mã** với bản tiếng Việt: `src/<slug>-en/main.js` chỉ có một dòng `import '../<slug>/main.js';`, chữ trên hình viết sẵn hai thứ tiếng dạng `ng('tiếng Việt', 'English')`, số tự đổi dấu thập phân. Phần chữ tự học dịch trong `noidung/<slug>-en.json` (có `"ngonNgu": "en"`). Bộ khung tự đổi giao diện sang tiếng Anh; trang chủ tự xếp bài vào nút English. Bản tiếng Anh dùng chung ảnh bìa và video. Mẫu: `hieu-ung-coriolis-en`, `van-chuyen-ekman-en`.

### Bước 11. Video hiện tượng thực tế

Mỗi bài 1–2 video YouTube quay hiện tượng ngoài thực tế, hiện ngay trong bài (khối "Video hiện tượng thực tế" và nút "Video" trên thanh công cụ). Chủ bài gửi link video mình chọn (kể cả video tự quay), hoặc nhờ Claude đề xuất danh sách để chọn. Người dựng thêm vào `video-lien-quan.json` theo [`HUONG_DAN_VIDEO.md`](HUONG_DAN_VIDEO.md); không cần build lại.

### Bước 12. Ảnh bìa minh họa bằng Codex

Ảnh bìa trên thẻ bài ở trang chủ là ảnh minh họa 4:3 theo bảng màu HMO, không chữ, không bản đồ.

1. Claude soạn prompt: chép đoạn phong cách chung trong `assets/thumb-ai/PROMPTS.md`, thêm mô tả riêng của bài, ghi rõ chiều vật lý dễ vẽ sai (ví dụ "xoắn ốc Ekman quay theo chiều kim đồng hồ khi xuống sâu, ở Bắc bán cầu").
2. Chủ bài (hoặc người phụ trách) dán prompt vào Codex hoặc ChatGPT, tạo vài ảnh, chọn một ảnh, gửi file gốc cho Claude.
3. Claude **kiểm đúng vật lý** trước khi dùng. Ảnh AI hay sai: ảnh bìa đầu tiên của bài Hạt nước quay vòng vẽ quỹ đạo ở mặt lớn hơn nhiều so với độ cao sóng, nên đã bỏ và vẽ lại bằng mã (`tools/anh-bia/hat-nuoc-quay-vong.py`).
4. Claude thu ảnh về 800 × 600, lưu `assets/thumb-ai/<slug>.webp`, ghi prompt và kết quả kiểm vật lý vào `PROMPTS.md`, chạy `node tools/trang-chu.mjs`.

Chi tiết lệnh: `skills/tao-animation-bai-giang/references/04-tieng-anh-video-anh-bia.md`.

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

## 5. Ví dụ thật: bài Vận chuyển Ekman (14–15/12/2026)

| Bước | Việc đã làm |
|---|---|
| Phiếu | Chủ bài gửi bài giảng "Vận chuyển Ekman" (OD_Week3, 30 trang). Claude soạn phiếu đề xuất, chủ bài duyệt. Ý tưởng xuyên suốt: "Gió đẩy nước, Coriolis bẻ dòng chảy sang phải (Bắc bán cầu); cộng cả lớp nước lại thì nước bị đẩy đi vuông góc với gió, và chính điều đó làm nước lạnh trồi lên ở Nam Trung Bộ." |
| Kịch bản | 8 cảnh theo thứ tự bài giảng (câu hỏi mở đầu bằng bản đồ nhiệt độ mặt biển → băng trôi của Nansen → xoắn ốc Ekman → vận chuyển tổng → tính toán → nước trồi ven bờ → bơm Ekman → trả lời). Số tính lại bằng mã, ví dụ f ở 21°N = 5,23 × 10⁻⁵ s⁻¹; với ứng suất gió 0,2 N/m², vận chuyển Q = 3,73 m²/s (0,37 Sv trên 100 km bờ). Một số ("độ dày lớp Ekman 100–300 m") chưa có nguồn, đánh dấu `[CẦN NGUỒN]` để chủ bài xác nhận. |
| Dựng | 2D; file phát hành hiện khoảng 270 KB (dưới ngưỡng 500 KB). |
| Duyệt 2, vòng 1 | "Bản đồ thô, muốn như bài Sóng thần; cảnh 5 chỉ có số" → vẽ lại bản đồ chi tiết hơn, thêm hình cho cảnh 5. |
| Vòng 2 | "Đường bờ vẫn thô" → đường bờ Natural Earth tỉ lệ 1:10 triệu, giữ đảo từ khoảng 10 km². Chủ bài nhờ nâng luôn bản đồ bài Sóng thần lên cùng mức. |
| Vòng 3 | "Muốn gió thật, nhãn Hoàng Sa, Trường Sa trong bản đồ, nước trồi phải thấy chuyển động" → gió và nhiệt độ mặt biển ERA5 trung bình tháng 8 2012–2021, nhãn quần đảo đặt đúng vị trí, mặt biển hạ và nước sâu dâng chậm. |
| Vòng 4 | "Thiếu nước chìm" → tách thành hai cảnh hút Ekman và bơm Ekman, bài thành 9 cảnh. |
| Kiểm tọa độ đảo | Chấm đảo thay bằng 13 điểm Hoàng Sa và 20 điểm Trường Sa theo tọa độ thật, đối chiếu hai nguồn (`specs/toa-do-dao.md`); dùng chung cho bài Sóng thần. |
| Hoàn tất | Bản tiếng Anh, 2 video của chủ bài, ảnh bìa Codex (xoắn ốc đã kiểm đúng chiều kim đồng hồ). |

Bài học rút ra: chủ bài so bài mới với bài tốt nhất đã có trong kho. Cảnh bản đồ làm ngay bằng dữ liệu thật từ đầu sẽ đỡ hai vòng sửa.

## 6. Cài skill Claude

Skill là một thư mục hướng dẫn mà Claude tự đọc khi thầy cô nhờ làm animation, để làm đúng các bước trong tài liệu này. Thư mục skill: [`skills/tao-animation-bai-giang/`](../skills/tao-animation-bai-giang/SKILL.md) (file chính `SKILL.md` và 6 file trong `references/`).

**Trên claude.ai (web hoặc ứng dụng)**

1. Tải file nén sẵn: `https://phamtiendat-135.github.io/HMO-Digital_Lectures/skills/tao-animation-bai-giang.zip` (trong file có thư mục `tao-animation-bai-giang` chứa `SKILL.md`).
2. Trên claude.ai vào **Settings → Capabilities → Skills**, bấm tải skill lên, chọn file ZIP vừa tải, bật skill. (Tên mục trong Settings có thể khác đôi chút theo phiên bản ứng dụng.)
3. Mở cuộc trò chuyện mới, viết: "Dùng skill tao-animation-bai-giang. Tôi muốn làm animation về …".

**Trong Claude Code**

- Khi mở chính kho này, chép thư mục vào `.claude/skills/` của kho hoặc vào thư mục skill cá nhân `~/.claude/skills/`:

```bash
mkdir -p ~/.claude/skills && cp -r skills/tao-animation-bai-giang ~/.claude/skills/
```

- Khởi động lại Claude Code; skill tự được dùng khi thầy cô nhờ tạo, sửa, dịch hay xuất bản animation bài giảng.

Người sửa skill: sau khi sửa các file trong `skills/tao-animation-bai-giang/`, nén lại file ZIP để bản tải về luôn khớp:

```bash
cd skills && rm -f tao-animation-bai-giang.zip && zip -r -X tao-animation-bai-giang.zip tao-animation-bai-giang && cd ..
```

Không cài skill vẫn làm được: dán các lời nhờ trong [`PROMPT_TAO_ANIMATION.md`](PROMPT_TAO_ANIMATION.md).

## 7. Quy ước git

- Nhánh `anim/<slug>` tạo từ `claude/relaxed-meitner-q01202`; PR nháp vào `claude/relaxed-meitner-q01202`.
- Mỗi commit một việc, message tiếng Việt có mã thay đổi của spec, ví dụ `khuc-xa-song: đổi nhãn năng lượng thành Kr² (S-01)`.
- Chỉ sửa `specs/<slug>.md`, `src/<slug>/`, `noidung/<slug>.json`, `animations/<slug>/`, dòng của slug trong `manifest.json`. Không sửa `lib/`, `tools/`, `tests/`, `config.js`, hay file của bài khác; bộ khung thiếu gì thì báo `NEEDS_ESCALATION` để người phụ trách sửa riêng.
- Không ghi tên model AI trong commit, PR hay mã.
- Người dựng không tự gộp; người phụ trách gộp sau Duyệt 2.
- Không ép đẩy (force-push) nhánh đã gộp; cần sửa tiếp thì mở nhánh mới.
