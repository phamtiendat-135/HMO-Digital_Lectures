# Kế hoạch dựng: animation "Dòng chảy biển sâu (Hoàn lưu nhiệt – muối)" (`hoan-luu-nhiet-muoi`)

Duyệt 1: chủ bài duyệt ngày 28/12/2026 ("Duyệt, dựng đi"), giữ cả ba đề xuất mở. Kịch bản: `specs/hoan-luu-nhiet-muoi.md`. Thiết kế: `docs/superpowers/specs/2026-12-28-hoan-luu-nhiet-muoi-design.md`. Người dựng làm trực tiếp trong một phiên, từng việc một.

**Ràng buộc chung:** `docs/STANDARDS.md`; `ve(t)` thuần; ≤ 500 KB; Giải thích ≤ 67 tiếng; chú thích ≤ 2 dòng; "Biển Đông", "độ muối"; hai quần đảo trên mọi bản đồ; không tên model AI trong commit; không sửa `lib/`, `tools/`, file của bài khác.

| Việc | Tệp | Nội dung, giao diện | Kiểm |
|---|---|---|---|
| 0 | nhánh `anim/hoan-luu-nhiet-muoi` | từ `claude/relaxed-meitner-q01202` và commit kịch bản | |
| 1 | `specs/hoan-luu-nhiet-muoi-du-lieu.py` → `src/hoan-luu-nhiet-muoi/du-lieu.js` | xuất `ARGO` `[[z, T, S], …]` (phao 2902696, chu kỳ 1), `DAY_DTD` `[[vĩ độ, sâu m], …]`, `DAY_LUZON` `[[km, sâu m], …]`, `THE_GIOI` (đa giác, −78…80°) | ≤ 80 KB; 29,45 °C ở mặt, 2,49 °C ở 2.003 dbar; ngưỡng Luzon đúng 2.400 m |
| 2 | `src/…/vat-ly.js` | `sigma(S, T)`, `dongBang(S)`, `tangCanBang(sig)` → độ sâu (m) trong cột nước Argo, `khoiNuocDTD(phi)` → các mặt phân tầng, `NUOC_SAU = 27,70` | bốn cặp của slide 23 trong 0,01; B không vượt 27,70; nước đáy luôn dưới nước sâu |
| 3 | `src/…/bang-chuyen.js` | đường nhánh sâu, nhánh mặt (kinh độ 20…380), làm trơn, đo chiều dài | không điểm nào nằm trong `THE_GIOI` |
| 4 | `src/…/ve-chung.js` | chữ, chú thích, mũi tên, nước, đáy, trời: chép từ bài Dòng triều (bản đã duyệt) | |
| 5 | `src/…/main.js` | 8 cảnh, hai thanh trượt ở cảnh 2 | checklist mục 8 của kịch bản |
| 6 | `noidung/hoan-luu-nhiet-muoi.json` | Giải thích, bảng cảnh 2, 4 câu hỏi, tóm tắt | build kiểm cấu trúc; đếm tiếng |
| 7 | `tests/hoan-luu-nhiet-muoi-mo-hinh.spec.js` | test thuần cho việc 1–3 | chạy bằng `npx playwright test -g`, không cần trình duyệt |
| 8 | build, `tu-cam`, chụp 3 mức nhãn, soát từng ảnh, `ve(t)` thuần | | ≤ 500 KB; hai lần vẽ cùng giây giống nhau |
| 9 | trang bản thử cho Duyệt 2 | | |

**Chỗ dễ sai, phải thử riêng:** kéo thanh trượt tới hai đầu mút (nước nhẹ hơn mọi tầng, nặng hơn mọi tầng); nước ấm nhất, mặn nhất; tua lùi giữa cảnh; mức `toi-gian` trên màn dọc; bật giảm chuyển động.

Kiểm bằng trình duyệt (3 khung, fps, chạm) không chạy được trên máy đám mây; kiểm tay ở Duyệt 2.
