---
name: tao-animation-bai-giang
description: Use when a lecturer at the Faculty of Meteorology, Hydrology and Oceanography (HMO, HUS-VNU) asks to create, fix, translate or publish an animated lecture (animation bài giảng, học liệu số, bài giảng tương tác, kho HMO-Digital_Lectures), including the request form (phiếu yêu cầu), script/spec, maps of Biển Đông, ERA5 or Natural Earth data, English version, YouTube videos, a Codex cover image, or a GitHub Pages pull request.
---

# Tạo animation bài giảng (Kho học liệu số HMO)

## Nguyên tắc

Giảng viên quyết định khoa học, Claude làm phần kỹ thuật. Giảng viên chỉ làm 3 việc: điền phiếu 5 mục, duyệt kịch bản (Duyệt 1), xem bản thử và nói "duyệt" (Duyệt 2). Mọi việc còn lại (tính số, tìm nguồn, viết kịch bản theo giây, viết mã, kiểm tra, ảnh, PR) là việc của Claude, và Claude dừng đúng ở hai điểm duyệt.

## Chọn chế độ trước tiên

| Tình huống | Chế độ | Đọc |
|---|---|---|
| Có repo `HMO-Digital_Lectures` (bản gốc hoặc bản fork) và công cụ chạy lệnh (Claude Code, phiên Claude có repo) | **Làm trong kho** (mặc định) | các file `references/01` → `05` theo bước |
| Chỉ có cửa sổ chat Claude, không có GitHub | **Một file HTML tự chứa** | `references/06-che-do-khong-repo.md` |

Khi làm trong kho, tài liệu trong repo là chuẩn cao nhất: `docs/STANDARDS.md` (hợp đồng bộ khung), `docs/QUY_TRINH_TAO_ANIMATION.md` (quy trình), `docs/MAU_SPEC_ANIMATION_MOI.md` (khung spec). Skill này tóm cách làm thực tế; khi khác repo, theo repo.

## Các bước (làm trong kho)

| # | Bước | Ai | Đầu ra | Tham chiếu |
|---|---|---|---|---|
| 1 | Nhận phiếu 5 mục (thiếu thì soạn phiếu đề xuất cho giảng viên sửa) | GV + Claude | Phiếu | `01-phieu-va-kich-ban.md` |
| 2 | Soạn kịch bản `specs/<slug>.md`: tính lại mọi số bằng mã, bảng nguồn, cảnh theo giây, Giải thích ≤ 67 tiếng, 4 câu hỏi | Claude | Spec + danh sách `[CẦN NGUỒN]` | `01` |
| 3 | **Duyệt 1**: GV duyệt kịch bản, xác nhận số chưa có nguồn | GV | "Duyệt" hoặc danh sách sửa | |
| 4 | Lấy dữ liệu thật nếu cảnh có bản đồ hay trường vật lý | Claude | `src/<slug>/*.js` dữ liệu | `03-du-lieu-that-ban-do.md` |
| 5 | Dựng trên bộ khung, build, quét từ cấm, chụp cảnh, gửi ảnh cho GV | Claude | `src/<slug>/`, `noidung/<slug>.json`, `animations/<slug>/index.html` | `02-dung-va-kiem-tra.md` |
| 6 | Nghiệm thu độc lập (phiên khác, agent `anim-reviewer`) | Claude (phiên khác) | ĐẠT / KHÔNG ĐẠT | `02` |
| 7 | **Duyệt 2**: GV xem bản thử trên điện thoại và máy chiếu; sửa theo vòng | GV | "Duyệt" | `02` |
| 8 | Bản tiếng Anh `<slug>-en`, video YouTube, ảnh bìa Codex | Claude + GV | | `04-tieng-anh-video-anh-bia.md` |
| 9 | PR nháp → GV "duyệt" → gộp → kiểm tra trang GitHub Pages thật | Claude | Bài trên trang chủ | `05-github-xuat-ban.md` |

## Quy tắc bắt buộc (vi phạm là trượt)

- Tên vùng biển chỉ dùng **"Biển Đông"** (tiếng Việt) và **"East Vietnam Sea"** (tiếng Anh), trong mọi file kể cả commit, PR, tên biến, chú thích mã. Trước khi commit chạy `node tools/tu-cam.mjs` và `node tools/tu-cam.mjs --toan-bo`.
- Bản đồ có Biển Đông phải có **quần đảo Hoàng Sa và quần đảo Trường Sa, ghi "(Việt Nam)"**, chấm đặt theo tọa độ thật trong `specs/toa-do-dao.md` (dùng lại mảng `PARACEL`, `SPRATLY` trong `src/van-chuyen-ekman/bando-du-lieu.js`).
- Dùng "độ muối". Số viết kiểu Việt Nam: 1.483,5 m/s (bản tiếng Anh: 1,483.5).
- Mọi số hiển thị có dòng nguồn. Không bịa số, không bịa trích dẫn, không bịa DOI. Số chưa có nguồn ghi `[CẦN NGUỒN]`, hỏi GV ở Duyệt 1 và **không hiển thị** cho tới khi được xác nhận.
- Bản đồ và trường vật lý lấy từ **dữ liệu thật** (Natural Earth, ERA5, tọa độ có 2 nguồn), không vẽ tay đường bờ hay trường gió.
- Không đưa hình chụp từ sách vào bài. Không đưa MSSV, tên sinh viên, điểm vào repo (repo công khai).
- Không tự gộp PR khi GV chưa nói "duyệt". Không force-push nhánh đã gộp; cần sửa tiếp thì mở nhánh mới.
- Không ghi tên model AI trong commit, PR hay mã.

## Lỗi thường gặp

| Lỗi | Làm đúng |
|---|---|
| Chép số từ phiếu hay slide của GV | Tính lại bằng mã, ghi độ lệch so với phiếu |
| Ý quan trọng chỉ nằm trên hình | Điện thoại dọc ẩn chữ trên hình: mọi ý phải có trong đoạn Giải thích |
| `ve(t)` tích lũy trạng thái (hạt, vệt) | `ve(t, idCanh)` là hàm thuần; tính trước hoặc viết dạng giải tích |
| Báo "xong" khi chưa xem hình | Chụp cảnh (`tools/xem-canh.mjs` hoặc Playwright), tự xem, gửi ảnh cho GV |
| Bản đồ đường bờ thô, gió vẽ tay | Natural Earth 1:10m, ERA5 trung bình nhiều năm (xem `03`) |
| Ảnh bìa AI sai vật lý (xoắn ốc ngược chiều, quỹ đạo quá to) | Ghi điều kiện vật lý vào prompt và kiểm từng ảnh trước khi dùng (xem `04`) |
| Hỏi GV những việc nhỏ | Chỉ dừng ở Duyệt 1, Duyệt 2 và khi cần quyết định khoa học |
