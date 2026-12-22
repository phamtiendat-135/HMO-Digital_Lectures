# Kế hoạch dựng: animation "Dòng triều" (`dong-trieu`)

Duyệt 1: chủ bài duyệt ngày 22/12/2026 (8 cảnh, có cảnh elip riêng). Kịch bản: `specs/dong-trieu.md`. Thiết kế: `docs/superpowers/specs/2026-12-21-dong-trieu-design.md`.

| Việc | Nội dung | Kiểm |
|---|---|---|
| 0 | Nhánh `anim/dong-trieu` từ `claude/relaxed-meitner-q01202` + các commit kịch bản | — |
| 1 | `src/dong-trieu/vat-ly.js`: sóng tiến, phản xạ R, trễ nước đứng, elip vận tốc, elip quãng đường | khớp `specs/dong-trieu-so-lieu.py` (9,90 m/s; 0,990 m/s; 443 km; 14,1 km; 3 h 06 / 2 h 08 / 1 h 16 / 0 h 34 / 0; 11,4 × 2,8 km) |
| 2 | `src/dong-trieu/main.js`: khung, 8 cảnh, điều khiển (độ sâu; vị trí điểm đo, sóng tới/phản xạ; R; bán cầu; tỉ số trục, hướng, elip quãng đường) | `ve(t)` thuần, không trạng thái tích lũy |
| 3 | `noidung/dong-trieu.json`: Giải thích ≤ 67 tiếng, bảng cảnh 5, 4 câu hỏi, tóm tắt, Bài 6 | build qua kiểm cấu trúc |
| 4 | Build, quét từ cấm, chụp ảnh 3 mức nhãn bằng `tools/xem-canh.mjs`, sửa bố cục | ≤ 500 KB; không chữ chồng chữ |
| 5 | Bản thử cho Duyệt 2 | — |
| 6 | Sau Duyệt 2: bản tiếng Anh `dong-trieu-en`, STATUS, trang chủ, video, prompt ảnh bìa | — |

Kiểm bằng trình duyệt (Playwright, 3 khung, fps) không chạy được trên máy đám mây; kiểm tay.
