# Kế hoạch dựng: Nước dâng do bão (`nuoc-dang-do-bao`)

Ngày 20/12/2026, sau Duyệt 1 (chủ bài trả lời "Duyệt"). Kịch bản: `specs/nuoc-dang-do-bao.md`; thiết kế: `docs/superpowers/specs/2026-12-20-nuoc-dang-do-bao-design.md`. Nhánh `anim/nuoc-dang-do-bao` tạo từ `claude/relaxed-meitner-q01202`. Không gộp; chủ bài gộp sau Duyệt 2.

Năm việc mở giữ theo đề xuất trong kịch bản cho tới khi chủ bài gửi bài giảng và số liệu bài báo. Số `[CẦN NGUỒN]` (p∞ = 1.010 hPa, C_D = 2,5 × 10⁻³) dùng trong tính toán nhưng không hiện thành số trên màn; dòng nguồn ghi "giả định".

| Việc | Nội dung | Đầu ra | Kiểm |
|---|---|---|---|
| 0 | Nhánh, thư mục `src/nuoc-dang-do-bao/` | | |
| 1 | Dữ liệu mô hình hai chiều cho cảnh 7 (`specs/nuoc-dang-do-bao-mo-hinh-2d.py --ghi`) | `src/nuoc-dang-do-bao/mo-hinh-2d.js` (≈ 35 KB) | đỉnh sát bờ 3,6 m bên phải, đáy −1,5 m bên trái |
| 2 | Vật lý một chiều bằng JS (`vat-ly.js`): τ, độ dâng theo thềm (tích phân như script Python), phần áp suất, triều và nước dâng minh họa | `vat-ly.js` | U 30 → 2,20 / 0,30 / 0,05 m; U 40 → 3,69 m; 950 hPa → 0,60 m (so với Python) |
| 3 | Khung bài: `main.js`, 9 cảnh, tiêu đề, dải nguồn, mức nhãn, hàm vẽ chung (lấy theo bài Hải lưu mặt) | `main.js` | |
| 4 | Cảnh 1–2 (mặt cắt bờ có đê; biểu đồ triều, nước dâng, tổng) | | tổng = triều + nước dâng |
| 5 | Cảnh 3–6 (gió dồn nước, độ sâu thềm, áp suất, gió hay áp) với điều khiển | | số trên màn khớp mục 3 spec |
| 6 | Cảnh 7 (nhìn từ trên, trường mực nước mô hình hai chiều, nút bán cầu) | | cực đại bên phải; Nam bán cầu đổi bên |
| 7 | Cảnh 8 (thời điểm triều, thanh trượt giờ) | | 3,5 m / 0,5 m |
| 8 | Cảnh 9: bản đồ Biển Đông có Hoàng Sa, Trường Sa (nhãn nhỏ), dòng "chờ số liệu bài báo" | | chấm đảo đúng tọa độ |
| 9 | `noidung/nuoc-dang-do-bao.json` theo mục 7 spec | | ≤ 67 tiếng; 4 câu |
| 10 | Build, quét từ cấm, chạy thử `ve(t)` mọi cảnh × 3 mức nhãn, chụp cảnh, tự xem, sửa | `animations/nuoc-dang-do-bao/index.html` | ≤ 500 KB |
| 11 | Trang xem thử trên điện thoại cho Duyệt 2 | trang claude.ai | |
| 12 | Sau khi có số liệu bài báo: `specs/nuoc-dang-do-bao-du-lieu.py`, dựng cảnh 9 thật | | |

Cài đặt cần chủ bài cho phép: `npm ci` (gói kho đã ghi), `npm i --no-save @napi-rs/canvas` (chụp cảnh).
