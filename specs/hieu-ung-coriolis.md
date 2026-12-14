# hieu-ung-coriolis — Hiệu ứng Coriolis: vì sao Trái Đất quay làm gió và dòng chảy đi lệch?

## 1. Định danh

| Mục | Giá trị |
|---|---|
| Phiếu yêu cầu | phiếu 5 mục trao đổi trong kênh dự án ngày 14/12/2026, kèm bộ slide "Lực Coriolis" (9 slide) của chủ bài; chủ bài: Phạm Tiến Đạt, Khoa KTTV&HDH |
| Học phần · Bài | Hải dương học đại cương · (chờ chủ bài ghi số bài) |
| Đối tượng | sinh viên năm 1; đã học chuyển động tròn, vận tốc góc |
| Tầng | T2 (2D, ≤ 500 KB) |
| Ý tưởng xuyên suốt | "Trái Đất quay bên dưới vật đang chuyển động, nên người đứng trên mặt đất thấy vật đi lệch: sang phải ở Bắc bán cầu, sang trái ở Nam bán cầu." |
| Ảnh bìa | cảnh 0, giây 12: hai đĩa nhìn từ Bắc Cực, quỹ đạo bóng thẳng (vũ trụ) và cong phải (mặt đất) |

Mục tiêu học tập:
1. **Giải thích** vì sao vật chuyển động trên Trái Đất quay bị lệch phải ở Bắc bán cầu, lệch trái ở Nam bán cầu.
2. **Tính** tham số Coriolis f = 2Ω·sin φ, bán kính r = U/f và chu kỳ T = 2π/f của dao động quán tính.
3. **Đánh giá** bằng số Rossby khi nào phải tính đến lực Coriolis.
4. **Liên hệ** lực Coriolis với hướng các đai gió toàn cầu và chiều xoáy của bão.

## 2. Đối chiếu phiếu

| Mục phiếu | Có / Thiếu | Ghi chú |
|---|---|---|
| 1 Học phần, bài, sinh viên năm mấy | Có (thiếu số bài) | HDHDC, năm 1 |
| 2 Khái niệm một câu; điều sinh viên phải hiểu | Có | mục tiêu 1–4 |
| 3 Các cảnh mong muốn | Có | phiếu 5 cảnh (f theo vĩ độ, mọi hướng đều lệch, dao động quán tính, số Rossby, ví dụ thực tế) + bộ slide thêm ném bóng, vận tốc quay, đi theo kinh tuyến, đai gió → 8 cảnh ở mục 6 |
| 4 Tài liệu gốc | Có | bộ slide "Lực Coriolis" của chủ bài; đối chiếu Stewart (2008) |
| 5 Hiểu sai thường gặp | Có | (a) Coriolis quyết định chiều xoáy bồn rửa; (b) chỉ chuyển động Bắc–Nam mới bị lệch; (c) Coriolis làm vật nhanh lên hoặc chậm đi; (d) ở xích đạo lệch mạnh nhất |
| Thuật ngữ Việt – Anh | đề xuất, chờ duyệt | bảng ở cuối mục 7 |

## 3. Số liệu và kiểm tra khoa học

Tính lại bằng Python với Ω = 7,2921 × 10⁻⁵ rad/s, R = 6.371 km.

| Đại lượng | Slide ghi | Tính lại | Lệch | Nguồn |
|---|---|---|---|---|
| v xích đạo = ΩR | 1670 km/h | 1.672 km/h | 0,1 % | Stewart 2008, mục 7.1 |
| v 30° | 1446 km/h | 1.448 km/h | 0,1 % | như trên |
| v 60° | 835 km/h | 836 km/h | 0,1 % | như trên |
| f TP.HCM | 2,53 × 10⁻⁵ (10°N) | 2,73 × 10⁻⁵ ở 10,8°N | vĩ độ | TP.HCM ở khoảng 10,8°N |
| f Hà Nội 21°N | 5,23 × 10⁻⁵ | 5,23 × 10⁻⁵ | 0 | |
| f 45°N | 1,03 × 10⁻⁴ | 1,03 × 10⁻⁴ | 0 | |
| f cực | 1,458 × 10⁻⁴ | 1,458 × 10⁻⁴ | 0 | |
| r, T quán tính (21°N, 0,2 m/s) | — | 3,83 km; 33,4 h | | r = U/f, T = 2π/f |
| Ro bồn rửa (0,1 m/s; 0,5 m) | — | 3.827 | | minh họa |
| Ro bão (30 m/s; 500 km) | — | 1,15 | | minh họa |
| Ro xoáy đại dương (0,5 m/s; 100 km) | — | 0,096 | | minh họa |

- Slide 1 ném bóng từ Hà Nội về Bắc Cực. Animation ném từ Bắc Cực về Hà Nội: ở cực vận tốc quay bằng 0 nên quỹ đạo quán tính là đường thẳng đúng tuyệt đối, kết luận (lệch phải) giữ nguyên.
- Lập luận "giữ vận tốc hướng Đông cũ" (slide 3) chỉ cho một nửa độ lệch thật (bảo toàn mô men động lượng cho hệ số 2), nên cảnh 3 chỉ vẽ định tính, ghi "sơ đồ, độ lệch phóng đại".
- Cảnh 1 phóng đại tốc độ quay, ghi trên dải đáy.

## 4. Danh sách việc

| ID | Loại | Vị trí | Mô tả | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| S-01 | Dựng cảnh | Cảnh 1 | hai đĩa nhìn từ Bắc Cực; bóng bay thẳng (vũ trụ) và cong phải (mặt đất) | quỹ đạo (b) lệch sang phải hướng ném, rơi phía Tây Hà Nội |
| S-02 | Dựng cảnh | Cảnh 2 | mũi tên vận tốc hướng Đông tỉ lệ cos φ | 1.672 / 1.448 / 836 / 0 km/h |
| S-03 | Dựng cảnh | Cảnh 3 | hai bản đồ: lên Bắc lệch Đông, xuống Nam lệch Tây | đường nét đứt + dấu ✕ đích dự định |
| S-04 | Điều khiển | Cảnh 4 | thanh trượt vĩ độ 0–90°, mặc định 21 | 21 → 5,23 × 10⁻⁵; 0 → 0; 90 → 1,46 × 10⁻⁴ |
| S-05 | Điều khiển | Cảnh 5 | chọn bán cầu | Bắc: cả 4 hướng lệch phải; Nam: lệch trái |
| S-06 | Điều khiển | Cảnh 6 | vĩ độ 5–60°, tốc độ 0,1–0,5 m/s | 21°, 0,2 → r 3,8 km, T 33,4 giờ; 45° → T 16,9 giờ |
| S-07 | Dựng cảnh | Cảnh 7 | trục log Ro, ba ví dụ | Ro ≈ 3.800 / 1,1 / 0,1 |
| S-08 | Dựng cảnh | Cảnh 8 | mũi tên gió xoay từ hướng kinh tuyến sang hướng lệch; vùng H/L | mậu dịch ĐB, Tây ôn đới, Đông cực; đối xứng Nam |
| S-09 | Mức nhãn | Mọi cảnh | `toi-gian`: tên cảnh 60 px + số chính; `tat`: không chữ | ảnh 390×844 |
| S-10 | Nội dung tự học | `noidung/hieu-ung-coriolis*.json` | 8 đoạn, 2 bảng, 4 câu hỏi | ≤ 67 tiếng; đúng 4 câu |
| S-11 | Trang chủ | `tools/trang-chu.mjs` | chủ đề mới "Hoàn lưu" (EN "Circulation") | bài hiện trong chủ đề Hoàn lưu |

## 5. Phân tầng: **T2** · khối lượng **L**

2D đủ: mọi ý nhìn được từ trên cực hoặc hình chiếu bên. Khối lượng L vì 8 cảnh và quỹ đạo quán tính giải tích.

## 6. Kịch bản cảnh

| # | id | Loại | Giây | Hình và chuyển động | Giữ ở mức tối giản | Điều khiển |
|---|---|---|---|---|---|---|
| 1 | `nem-bong` | có giờ | 0–18 | đĩa quay; bóng bay 4–10 s | "Lệch phải" | |
| 2 | `van-toc-quay` | có giờ | 18–34 | mũi tên lần lượt 0°, 30°, 60°, 90° | v = Ω·R·cos φ | |
| 3 | `theo-kinh-tuyen` | có giờ | 34–52 | hai đường cong mọc dần 37–45 s | "→ Đông", "Tây ←" | |
| 4 | `tham-so-f` | tự do, `lap: 6` | | địa cầu + đồ thị f(φ) | số f | vĩ độ |
| 5 | `moi-huong` | tự do, `lap: 8` | | 4 khối nước, θ tới 1,1 rad trong 6 s | "Lệch phải/trái" | bán cầu |
| 6 | `dao-dong-quan-tinh` | tự do, `lap: 8` | | vòng tròn chiều kim đồng hồ, 8 s = 1 chu kỳ | T | vĩ độ, tốc độ |
| 7 | `so-rossby` | có giờ | 52–68 | ba ví dụ hiện lần lượt | tên ví dụ | |
| 8 | `dai-gio` | có giờ | 68–86 | mũi tên xoay 71–78 s | H/L | |

Tổng thời lượng các cảnh có giờ (`thoiLuong`): 86 s.

## 7. Nội dung tự học

Xem `noidung/hieu-ung-coriolis.json` và `noidung/hieu-ung-coriolis-en.json`.

Thuật ngữ (đề xuất, chờ duyệt): hiệu ứng Coriolis – Coriolis effect; tham số Coriolis – Coriolis parameter; dao động quán tính – inertial oscillation; số Rossby – Rossby number; gió mậu dịch – trade winds; gió Tây ôn đới – westerlies; gió Đông cực – polar easterlies; dải hội tụ nhiệt đới – ITCZ.

## 7b. Nguồn và bản quyền

| Nội dung | Nguồn | Xử lý |
|---|---|---|
| Ω, R, f, T | Stewart R.H. (2008), Introduction to Physical Oceanography, ch. 7 | dòng nguồn |
| Kịch bản cảnh 1, 2, 3, 8 | bộ slide "Lực Coriolis" của chủ bài | vẽ lại, không nhúng ảnh |
| Ví dụ số Rossby | giá trị minh họa | ghi trên dòng nguồn |

## 8. Checklist nghiệm thu

1. `animations/hieu-ung-coriolis/index.html` ≤ 500 KB; 0 request ra ngoài; 0 lỗi console ở 3 khung.
2. Số hiển thị đúng bảng mục 3.
3. Bộ giá trị ở S-04, S-05, S-06.
4. Khung 390×844: chế độ Tự học có sân khấu; điều khiển cao ≥ 44 px.
5. Tua tới giây X rồi quay lại: hai ảnh giống nhau.
6. Không có tên gọi bị cấm; chữ đúng cỡ tối thiểu.

## 9. Ngoài phạm vi

- Thành phần thẳng đứng của lực Coriolis, hiệu ứng Eötvös.
- Mô hình hoàn lưu ba vòng (slide 6) chỉ nhắc qua ở cảnh 8.

## Câu hỏi cho chủ bài

1. Bài này thuộc Bài mấy của HDHDC? — *Đề xuất:* để trống cho tới khi thầy cho biết.
