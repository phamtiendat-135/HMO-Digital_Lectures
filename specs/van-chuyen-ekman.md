# van-chuyen-ekman — Vận chuyển Ekman: gió đẩy nước biển đi về đâu?

## 1. Định danh

| Mục | Giá trị |
|---|---|
| Phiếu yêu cầu | phiếu 5 mục trao đổi trong kênh dự án ngày 14/12/2026 (thầy duyệt phiếu và 8 cảnh), kèm bài giảng "Vận chuyển Ekman" (OD_Week3, 30 trang) của chủ bài; chủ bài: Phạm Tiến Đạt, Khoa KTTV&HDH |
| Học phần · Bài | Hải dương học đại cương · (chờ chủ bài xác nhận; bài giảng gốc ghi OD Week 3) |
| Đối tượng | sinh viên năm 1–2; đã học bài Hiệu ứng Coriolis |
| Tầng | T2 (2D, ≤ 500 KB) |
| Ý tưởng xuyên suốt | "Gió đẩy nước, Coriolis bẻ dòng chảy sang phải (Bắc bán cầu); cộng cả lớp nước lại thì nước bị đẩy đi vuông góc với gió, và chính điều đó làm nước lạnh trồi lên ở Nam Trung Bộ." |
| Ảnh bìa | assets/thumb-ai/van-chuyen-ekman.webp, ảnh ImageGen (Codex) do chủ bài tạo theo prompt trong assets/thumb-ai/PROMPTS.md |

Mục tiêu học tập:
1. **Giải thích** vì sao dòng mặt do gió lệch 45° và tổng vận chuyển trong lớp Ekman lệch 90° so với gió.
2. **Mô tả** xoắn ốc Ekman: tốc độ giảm theo e^(−πz/D_E), hướng xoay 180° khi xuống tới D_E.
3. **Tính** τ, M, Q và D_E từ tốc độ gió và vĩ độ.
4. **Dự đoán** nước trồi hoặc nước chìm ven bờ và do bơm Ekman, áp dụng cho Nam Trung Bộ mùa hè.

## 2. Đối chiếu phiếu

| Mục phiếu | Có / Thiếu | Ghi chú |
|---|---|---|
| 1 Học phần, bài, sinh viên năm mấy | Có (thiếu số bài) | HDHDC; bài giảng gốc thuộc học phần có mã OD, chờ thầy xác nhận |
| 2 Khái niệm một câu; điều sinh viên phải hiểu | Có | mục tiêu 1–4 |
| 3 Các cảnh mong muốn | Có | 9 cảnh, thứ tự theo bài giảng: câu hỏi mở đầu (bản đồ SST) → Nansen → xoắn ốc → vận chuyển tổng → tính toán → nước trồi ven bờ → hút Ekman → bơm Ekman → trả lời |
| 4 Tài liệu gốc | Có | Stewart (2008) mục 9.2; Segar; bài giảng của chủ bài |
| 5 Hiểu sai thường gặp | Có | (a) nước chảy theo hướng gió; (b) dòng mặt lệch 90°; (c) gió song song bờ thì không ảnh hưởng tới bờ; (d) lớp Ekman sâu tới đáy biển |
| Thuật ngữ Việt – Anh | đề xuất, chờ duyệt | bảng ở cuối mục 7 |

## 3. Số liệu và kiểm tra khoa học

Tính lại bằng Python với Ω = 7,2921 × 10⁻⁵ rad/s, ρ = 1025 kg/m³, ρa = 1 kg/m³, C_D = 2 × 10⁻³.

| Đại lượng | Giá trị dùng trong bài | Cách tính / kiểm tra | Nguồn |
|---|---|---|---|
| Góc lệch dòng mặt | 45° | nghiệm Ekman | Stewart 2008, mục 9.2; bài giảng |
| Tốc độ ở z = D_E | e^−π ≈ 4,3 % (ghi "khoảng 4 %"), ngược chiều | e^(−π) = 0,0432 | bài giảng ("0.04") |
| Góc vận chuyển tổng | 90° | tổng rời rạc 15 lớp Δz = 0,1·D_E cho 90,99° (dùng để vẽ cảnh 4) | Stewart 2008 |
| D_E | 7,6·U₁₀/√sin|φ| | bảng Stewart: 5 m/s → 75/45 m; 10 → 150/90; 20 → 300/180 (15°/45°); tính lại khớp | Stewart 2008, bảng 9.x |
| V₀ | 0,0127·U₁₀/√sin|φ| | chỉ dùng khi |φ| ≥ 10° | Stewart 2008 |
| τ (cảnh 5, U 10 m/s) | 0,2 N/m² | 1 × 2 × 10⁻³ × 10² | hằng số bài tập trong bài giảng |
| f (21°N) | 5,23 × 10⁻⁵ s⁻¹ | 2Ω sin 21° | |
| M, Q (cảnh 5, 21°N) | 3.827 kg/(m·s); 3,73 m²/s; 0,37 Sv/100 km | τ/f; τ/(ρf) | |
| D_E, V₀ (10 m/s, 21°N) | 127 m; 0,21 m/s | công thức Stewart | |
| τ Nam Trung Bộ tháng 6–9 | ≈ 0,09 N/m² | giá trị trung bình JJAS ở hộp ven bờ khoảng 10,3–12,2°N | To Duy và nnk. (2022), Ocean Science 18 |
| f (11°N); Q | 2,78 × 10⁻⁵ s⁻¹; 3,16 → "≈ 3,2 m²/s"; 0,32 Sv/100 km | τ/(ρf) | tính lại |
| Ngưỡng nước trồi; SST ngoài khơi | < 27,6 °C; ≈ 29,2 °C | ngưỡng và giá trị tham chiếu trong bài báo | To Duy và nnk. (2022) |
| Dải gió mạnh ngoài khơi, xoáy gió dương | định tính | | Xie và nnk. (2003), J. Geophys. Res. 108; To Duy và nnk. (2022) |
| Độ sâu nước trồi lên | 100–300 m | Stewart (2008), hình 9.7 (mục 9.4) | sơ đồ nước trồi ven bờ California, trùng với slide bài giảng |
| Bơm Ekman | w ≈ 3,2 × 10⁻⁵ m/s ≈ 2,8 m/ngày | Δτ = 0,1 N/m² trên 100 km ở 12°N | **giá trị minh họa**, ghi rõ trên hình |
| Nansen: băng lệch 20–40° | hình vẽ dùng 30° | | bài giảng; Stewart 2008 |

Không trích tên bài báo của To Duy và nnk. (2022) vì tên chứa địa danh không dùng trong kho.

## 4. Danh sách việc

| Mã | Việc | Trạng thái |
|---|---|---|
| S-01 | Mã sân khấu 8 cảnh, src/van-chuyen-ekman/main.js; bản đồ chép từ song-than-hut-chim | xong |
| S-02 | noidung VI + EN, tomTat, 4 câu hỏi, 2 bảng | xong |
| S-03 | Trang chủ: tags "hoàn lưu do gió" / "wind-driven circulation" xếp vào chủ đề Hoàn lưu, không sửa tools/ | xong |
| S-04 | Ảnh bìa Codex của chủ bài + prompt ImageGen | xong |
| S-05 | audit/STATUS.md: approved, có hiệu lực khi thầy gộp PR | xong |

## 5. Phân tầng

T2, canvas 2D 1440 × 1080, 3 mức nhãn (đầy đủ / tối giản / tắt), cảnh 4–7 là cảnh tự do có điều khiển.

## 6. Kịch bản cảnh

| # | id | Kiểu | Nội dung | Điều khiển |
|---|---|---|---|---|
| 1 | cau-hoi | 0–14 s | Bản đồ sơ đồ Biển Đông tháng 8: nước ấm, vùng lạnh ngoài khơi Nam Trung Bộ, gió mùa Tây Nam; câu hỏi mở đầu theo bài giảng; quần đảo Hoàng Sa, Trường Sa (Việt Nam) | |
| 2 | nansen | 14–34 s | Băng trôi lệch 30° phải gió; ba lực W, F, C rồi xếp thành tam giác khép kín | |
| 3 | xoan-oc | 34–56 s | Cột nước hình chiếu xiên, 11 mũi tên theo độ sâu, đường xoắn ốc; hình nhìn từ trên | |
| 4 | van-chuyen-tong | tự do 8 s | Cộng nối đuôi 15 lớp → tổng 90° | Bắc / Nam bán cầu |
| 5 | tinh-toan | tự do 6 s | τ, f, M, Q, Sv/100 km, D_E, V₀; cảnh báo khi φ < 10° | U₁₀ 2–20 m/s; φ 5–60° |
| 6 | ven-bo | tự do 8 s | Mặt cắt vuông góc bờ: gió về Bắc → nước trồi; về Nam → nước chìm | chiều gió |
| 7 | hut-ekman | tự do 8 s | Hút Ekman: xoáy thuận (phân kỳ, nước trồi), gió mậu dịch ở xích đạo | kiểu gió |
| 8 | bom-ekman | tự do 8 s | Bơm Ekman: xoáy nghịch (hội tụ, mặt biển dâng, nước chìm) | |
| 9 | tra-loi | 56–78 s | Bản đồ lại: vận chuyển Ekman ra khơi dọc bờ, vùng lạnh lớn dần, bơm Ekman ngoài khơi; bảng số | |

## 7. Nội dung tự học và thuật ngữ

Xem noidung/van-chuyen-ekman.json (giải thích từng cảnh, 2 bảng, 4 câu hỏi). Cảnh Nansen nhắc tới bài Hiệu ứng Coriolis.

| Tiếng Việt | Tiếng Anh |
|---|---|
| vận chuyển Ekman | Ekman transport |
| xoắn ốc Ekman | Ekman spiral |
| lớp Ekman | Ekman layer |
| ứng suất gió | wind stress |
| nước trồi | upwelling |
| nước chìm | downwelling |
| hút Ekman (w > 0) | Ekman suction |
| bơm Ekman (w < 0) | Ekman pumping |

## 7b. Nguồn

- Stewart, R. H. (2008). Introduction to Physical Oceanography, mục 9.2; hình 9.7 (độ sâu nước trồi 100–300 m).
- Segar, D. A. Introduction to Ocean Sciences (hình xoắn ốc, nước trồi).
- Bài giảng "Vận chuyển Ekman", Khoa KTTV&HDH (hằng số bài tập ρa, C_D).
- Xie, S.-P. và nnk. (2003). J. Geophys. Res. 108.
- To Duy, T. và nnk. (2022). Ocean Science 18, 1131–1161.

## 8. Checklist

- [x] Không dùng tên gọi khác cho Biển Đông; dùng "độ muối" (công cụ quét từ cấm)
- [x] Bản đồ có quần đảo Hoàng Sa và Trường Sa ghi "(Việt Nam)"
- [x] Số thập phân dấu phẩy (VI), dấu chấm (EN)
- [x] Dung lượng ≤ 500 KB (160 KB)
- [x] Soát hình 8 cảnh ở cả 3 mức nhãn, VI và EN (render ngoài trình duyệt)

## 9. Ngoài phạm vi

Ekman đáy, lớp Ekman trong khí quyển, dòng địa chuyển và hoàn lưu Sverdrup (để dành cho bài sau).

## Câu hỏi cho chủ bài

1. Bài thuộc học phần nào và bài số mấy (bài giảng gốc ghi OD Week 3)?
2. (Đã xong 31/12/2026: "100–300 m" lấy theo Stewart 2008, hình 9.7.)
