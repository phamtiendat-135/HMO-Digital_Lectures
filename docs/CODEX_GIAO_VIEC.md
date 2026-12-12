# Giao việc cho Codex (rà soát ngày 12/12/2026)

Tài liệu của trưởng nhóm. Codex không cần đọc file này: mỗi task dưới đây có sẵn prompt để dán.
Codex tự đọc `AGENTS.md` (chuẩn bị môi trường, ràng buộc cứng) rồi `docs/STANDARDS.md` và `specs/<slug>.md` trên nhánh `claude/relaxed-meitner-q01202`.

## 1. Hiện trạng (kiểm trên origin ngày 12/12/2026)

| Slug | Trạng thái | Ghi chú kiểm được |
|---|---|---|
| `hat-nuoc-quay-vong`, `kenh-sofar`, `luc-tao-trieu`, `song-than-hut-chim` | approved | đã merge vào `claude/relaxed-meitner-q01202` |
| `bien-dang-song-vo` | in-progress, **chưa nghiệm thu** | `anim/bien-dang-song-vo` @ 5522d95. Gộp nhánh làm việc vào rồi build: 137 KB (ngưỡng 500 KB), smoke 15 đạt, 3 bỏ qua (WebGL2). Lệnh grep theo tiêu chí spec: "ma sát", "4%", `__seek`, `mouseenter`, bắt phím riêng đều 0 lần trong bản phát hành. Còn thiếu: reviewer độc lập, STATUS/REVIEW_LOG, merge |
| `khuc-xa-song`, `su-hinh-thanh-bao` | spec-approved, **giao Codex, chưa ai làm** | không có nhánh `anim/` nào |
| `chu-ky-trieu-18-6-nam` | spec-approved | thuộc Claude, xếp sau `bien-dang-song-vo` |
| Codex task 3 (ảnh bìa), task 5 (nguồn) | **chưa chạy** | không có nhánh `codex/*` nào trên origin |
| PR #2 `claude/quirky-shannon-67dtdz` → nhánh làm việc | đang mở | điền `hocPhan`, `bai` cho 3 animation; chờ Thầy merge |

## 2. Đề xuất phân việc: chạy Codex song song ngay, không chờ Claude xong từng bài

Nguyên tắc "từng bài một" (30/11) sinh ra vì nghiệm thu của trưởng nhóm là điểm nghẽn, và mỗi bài từng mất 3–5 vòng. Codex có hạn mức riêng nên **dựng** không cản **nghiệm thu**. Đề xuất:

| Thứ tự | Task | Chạy khi nào | Lý do |
|---|---|---|---|
| 1 | Task 5: tìm nguồn hồ Hòa Bình và thống kê NOAA | **ngay** | chỉ đọc và báo cáo; xem kết quả sơ bộ ở mục 2b |
| 2 | Task 3: ảnh bìa 8 bài | **ngay** | chỉ ghi vào `assets/thumb-ai/`, không đụng slug nào |
| 3 | Task 2: `khuc-xa-song` | **ngay** | TS. Đạt cho chạy các task khác khi dừng task 1, nên bỏ điều kiện chờ task 1 push |
| — | Task 1: `su-hinh-thanh-bao` | **TẠM DỪNG (TS. Đạt, 12/12/2026)** | không gửi prompt 4.2 cho tới khi Thầy cho chạy lại |

Hàng đợi nghiệm thu: `bien-dang-song-vo` trước (đã gần xong), rồi `khuc-xa-song`.
Khi task 1 chạy lại, nhớ `manifest.json` có thể xung đột giữa hai nhánh `anim/*`: xử lý bằng `git checkout --theirs manifest.json && node tools/build.mjs`.
Mỗi bài Codex nộp phải qua reviewer độc lập như mọi slug (đã chốt 30/11); Codex không tự nghiệm thu.

## 2b. Kết quả tra sơ bộ cho task 5 (Claude tra ngày 12/12/2026, chưa phải nguồn gốc, Codex vẫn phải đối chiếu)

- **Hồ Hòa Bình: các nguồn không thống nhất, chưa được dùng.** Nghiên cứu VAWR (Le Van Nghi, 2019 và 2025) ghi dung tích toàn bộ 9.450 triệu m³, phòng lũ 5.600 triệu m³; Quyết định 740/QĐ-TTg (2019) ghi 9.862 triệu m³ toàn bộ, 6.062 triệu m³ hữu ích. Cả hai nằm trong khoảng 9,45–9,86 tỉ m³ mà spec cần cho vế "≈ 2 lần", nhưng bản tra chưa mở được văn bản gốc và bảng VAWR không ghi tên hồ ở dòng tiêu đề. Codex phải mở Quyết định 740/QĐ-TTg và trích nguyên văn; nên chọn văn bản pháp quy làm nguồn.
- **NOAA NCEI: chưa xác nhận được 83/6/6/3 trên trang NCEI.** Chỉ thấy bài Pure Appl. Geophys. 2022 (doi 10.1007/s00024-022-03057-1) phân tích cơ sở dữ liệu NCEI 1900–2020: ~80 % do động đất, và phân nhóm theo mã nguyên nhân. Chưa có số "2 %" hay "2–3 %" cho trượt lở. Số 83/6/6/3 vẫn cần nguồn; nếu không tìm ra thì giữ ẩn.

## 3. Điều Thầy cần làm để Codex chạy được

1. Prompt dưới đây dặn Codex tự lấy mã từ `claude/relaxed-meitner-q01202`; đảm bảo môi trường Codex có quyền push `anim/*` và `codex/*`.
2. Task 5 cần Codex có truy cập web. Nếu môi trường Codex chặn mạng, task này nên để Thầy hoặc Claude làm.
3. (Khi chạy lại task 1) hai chỗ `[CẦN NGUỒN]` của `su-hinh-thanh-bao` (Q-3: nguồn "lớp nước ấm ~50 m" và "đứt gió < 10 m/s", đề xuất Gray 1968) không chặn việc dựng; Codex để ẩn hoặc ghi Gray (1968) theo spec, rồi báo.

## 4. Prompt dán cho Codex

Mọi prompt bắt đầu bằng khối mở đầu chung, sau đó mới đến phần riêng.

### 4.0 Khối mở đầu chung

```
Đọc AGENTS.md ở gốc repo và làm đúng mục 1 (chuẩn bị) trước mọi việc. Sau đó đọc docs/STANDARDS.md.
Không đọc docs/HANDOFF.md. Chỉ sửa đúng phạm vi được giao dưới đây.
Thuật ngữ: "độ muối", "Biển Đông" / "East Vietnam Sea". Bản đồ có Biển Đông phải có quần đảo Hoàng Sa và quần đảo Trường Sa (Việt Nam).
Số thập phân dùng dấu phẩy, nhóm nghìn dùng dấu chấm. Mọi số có nguồn; số chưa có nguồn thì không hiển thị và ghi vào báo cáo.
Commit: một việc một commit, message tiếng Việt, có mã S-xx, không ghi tên model. Push sau mỗi nhóm S-xx (WIP) để không mất việc.
Báo cáo cuối theo STANDARDS mục 8, kèm nguyên văn output hai lệnh kiểm tra của AGENTS.md mục 4.
```

### 4.1 Task 5: tìm nguồn (chỉ báo cáo, không sửa mã, không push)

```
[Khối mở đầu chung, chỉ cần đọc AGENTS.md mục 3 và specs/song-than-hut-chim.md mục "Quyết định của TS. Đạt (30/11/2026)"]

Việc: tìm nguồn chính thức cho hai số còn [CẦN NGUỒN] của song-than-hut-chim. Không sửa file nào, không push.
(1) Dung tích hồ Hòa Bình. Cần nguồn chính thức (Bộ Nông nghiệp và Môi trường, EVN, Tổng cục Thủy lợi, hoặc văn bản pháp quy). Phân biệt rõ: dung tích toàn bộ, dung tích hữu ích, dung tích phòng lũ; ghi đơn vị tỉ m³. Phép so sánh "20 km³ ≈ 2 lần dung tích hồ" chỉ đúng nếu dung tích dùng được nằm trong 9,45–9,86 tỉ m³.
(2) Thống kê nguyên nhân sóng thần của NOAA NCEI (bộ 83 % động đất / 6 % núi lửa / 6 % động đất gây trượt lở / 3 % không rõ): đối chiếu với trang NCEI hiện hành. Phần trượt lở là 2 % hay "2–3 %"? Ghi năm truy cập và phiên bản/ngày cập nhật của bộ dữ liệu.
Với mỗi số: URL, trích nguyên văn câu chứa số (đặt trong ngoặc kép, kèm trang/mục), ngày bạn truy cập, và mức chắc chắn (nguồn gốc / thứ cấp). Không tìm được nguồn gốc thì nói rõ là không tìm được; tuyệt đối không suy ra hay làm tròn thay nguồn.
```

### 4.2 Task 1: `su-hinh-thanh-bao` (TẠM DỪNG, chưa gửi)

```
[Khối mở đầu chung]

Slug được giao: su-hinh-thanh-bao (T2, dựng lại gần như từ đầu). Đọc specs/su-hinh-thanh-bao.md toàn bộ, cùng _nguon/su-hinh-thanh-bao-preview.html (chỉ làm kịch bản phân cảnh; nội dung thật nằm trong thuộc tính data-srcdoc từ dòng 12). Không tái dùng vỏ widget, CSS hay script hạ tầng của bản gốc.
Nhánh: anim/su-hinh-thanh-bao, tạo từ claude/relaxed-meitner-q01202.
Bắt buộc: S-01…S-xx trong spec, sân khấu 4:3, ve(t) thuần (không Date.now/performance.now/requestAnimationFrame trong mã slug), datNhan('toi-gian'), quy tắc đặt nhãn STANDARDS mục 4 (1–6) áp dụng từ bản đầu, tự kiểm chồng chữ ở mọi trạng thái đặt sẵn.
Lỗi khoa học phải sửa: L-01 (thành mắt bão quay thuận → phải ngược chiều kim đồng hồ ở Bắc bán cầu), L-02 (mũi tên Coriolis cong sai phía), L-03 (trộn mặt cắt đứng với hình nhìn từ trên).
Thuật ngữ theo TRIAGE: "ẩn nhiệt ngưng kết", "ngưng kết".
Cảnh 6 "Bão mạnh cỡ nào?": tự đối chiếu ngưỡng km/h với văn bản Quyết định 18/2021/QĐ-TTg; chỗ nào không khớp thì sửa theo văn bản và ghi vào báo cáo.
Được tạo ảnh nền trang trí tĩnh (WebP ≤ 60 KB/ảnh, tổng ≤ 150 KB, không chữ, không số, không bản đồ). Mọi hình mang nội dung vẽ vector theo ve(t).
Nộp: node tools/build.mjs su-hinh-thanh-bao và npx playwright test -g "su-hinh-thanh-bao" cùng đạt; chuỗi "unpkg", "openai", "codex" xuất hiện 0 lần trong bản phát hành. Không merge vào nhánh nào.
```

### 4.3 Task 3: ảnh bìa AI cho 8 bài

```
[Khối mở đầu chung]

Nhánh: codex/thumbnails, tạo từ claude/relaxed-meitner-q01202. Phạm vi duy nhất được sửa: assets/thumb-ai/ (ngoại lệ so với AGENTS.md mục 3, vì task này không thuộc slug nào).
Tạo 8 ảnh: assets/thumb-ai/<slug>.webp, đúng 800×600, ≤ 40 KB mỗi ảnh, cho các slug: luc-tao-trieu, kenh-sofar, hat-nuoc-quay-vong, song-than-hut-chim, bien-dang-song-vo, khuc-xa-song, chu-ky-trieu-18-6-nam, su-hinh-thanh-bao.
Mỗi ảnh minh hoạ đúng hiện tượng của bài (xem specs/<slug>.md mục 1), phong cách thống nhất cho cả 8, màu hợp với thương hiệu HMO. KHÔNG có chữ, số, ký hiệu, logo, bản đồ hay đường bờ có thật (tránh sai chủ quyền Biển Đông). Hiện tượng vật lý phải đúng chiều (ví dụ bão Bắc bán cầu xoáy ngược chiều kim đồng hồ, sóng tới bờ có đỉnh gần song song bờ).
Ghi assets/thumb-ai/PROMPTS.md: với mỗi ảnh, prompt đã dùng, công cụ tạo, và một dòng mô tả vật lý của ảnh để Thầy đối chiếu bằng mắt.
Không sửa gì ngoài assets/thumb-ai/. Báo cáo kèm kích thước thực của từng file. Thầy tự duyệt từng ảnh; không tự merge.
```

### 4.4 Task 2: `khuc-xa-song` (gửi ngay)

```
[Khối mở đầu chung]

Slug được giao: khuc-xa-song (T2). Đọc specs/khuc-xa-song.md toàn bộ và _nguon/ tương ứng. Nhánh: anim/khuc-xa-song, tạo từ claude/relaxed-meitner-q01202 (nếu nhánh làm việc đã có thêm commit sau khi task 1 bắt đầu thì lấy bản mới nhất).
Điểm chú ý theo spec/TRIAGE: cột "1,59 / 0,52" là Kr² = b₀/b, đổi nhãn nhưng giữ số; bỏ logo SVG 317 KB nhúng trùng (hai bản, kể cả màn hình chờ); làm lại tương tác chạm theo khung chung; cảnh 3 (88 s) và cảnh 4 (85 s) giữ nguyên độ dài. "Munk & Arthur (1952)" đang [CẦN NGUỒN] tên công trình đầy đủ: tìm bản gốc, chỉ ghi khi đã thấy nguyên văn; không tìm được thì ẩn và ghi vào báo cáo.
Prompt gốc của bài này có chỗ sai trong khi animation đúng: theo spec, không sửa ngược.
Nộp như task 1: build và test cùng đạt, ve(t) thuần, nhãn không chồng, không merge.
```

## 5. Mốc kiểm tra để so khi Codex báo cáo

- `AGENTS.md` ghi mốc `npm test` = 123 đạt, 14 bỏ qua (23/11/2026). Nhánh làm việc hiện đã thêm `song-than-hut-chim`, nên số này sẽ cao hơn; Codex chỉ cần không làm giảm số test đang đạt và báo số thực nhận được.
- Codex không có WebGL2: test cảnh 3D bị bỏ qua. Cả 3 bài giao Codex đều là 2D nên không ảnh hưởng.
