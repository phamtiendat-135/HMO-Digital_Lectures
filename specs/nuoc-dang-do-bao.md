# nuoc-dang-do-bao — Nước dâng do bão: vì sao bão làm nước biển dâng?

> Kịch bản soạn ngày 20/12/2026; cảnh 1–8 chủ bài duyệt ngày 20/12/2026 (Duyệt 2). Ngày 2/1/2027 chủ bài quyết định dựng cảnh 9 theo slide 25 của bài giảng "Nước dâng do bão" (nước dâng đã ghi nhận dọc bờ biển Việt Nam) thay cho kế hoạch dùng bài báo SCHISM/SWOT; đối chiếu bài với bài giảng ở mục 3b. Cảnh 3–6 dùng mô hình một chiều tính sẵn, cảnh 7 dùng mô hình nước nông hai chiều tính sẵn. Tài liệu thiết kế: `docs/superpowers/specs/2026-12-20-nuoc-dang-do-bao-design.md`.

## 1. Định danh

| Mục | Giá trị |
|---|---|
| Phiếu yêu cầu | Lời nhờ của chủ bài trong kênh dự án (20/12/2026): "giải thích các khái niệm storm surge, storm tide, tại sao lại có nước dâng do bão, và nhấn mạnh vào các yếu tố ảnh hưởng… trước hết là gió, thứ hai là áp suất". Chủ bài: TS. Phạm Tiến Đạt |
| Học phần · Bài | Hải dương học đại cương · không đánh số bài |
| Đối tượng | Sinh viên năm 1; đã học Hiệu ứng Coriolis, Vận chuyển Ekman, Thủy triều |
| Tầng | T2 (2D canvas, ≤ 500 KB) |
| Ý tưởng xuyên suốt | "Bão làm nước biển dâng vì gió dồn nước vào bờ và áp suất thấp hút mặt biển lên; thềm càng nông gió càng dồn được nhiều, và nếu bão vào đúng lúc triều cường thì mực nước tổng cộng (storm tide) tràn đê." |
| Ảnh bìa | cảnh 3 (`gio-don-nuoc`, chỉ số 2), giây 8: gió 40 m/s, mặt biển nghiêng dồn lên bờ, dòng quẩn ngược ở đáy |

Mục tiêu học tập:
1. **Phân biệt** nước dâng do bão (storm surge), triều thiên văn và mực nước tổng cộng khi bão (storm tide).
2. **Giải thích** hai nguyên nhân chính của nước dâng: gió dồn nước vào bờ và áp suất thấp ở tâm bão.
3. **Tính** phần nước dâng do áp suất (≈ 1 cm cho mỗi hPa) và so sánh với phần do gió trên thềm nông và ở biển sâu.
4. **Dự đoán** đoạn bờ nguy hiểm nhất (bên phải đường đi bão ở Bắc bán cầu) và thời điểm nguy hiểm nhất (bão vào lúc triều cường).
5. **Giải thích** vì sao nước dâng do bão khác nhau giữa các đoạn bờ biển Việt Nam.

## 2. Đối chiếu phiếu (phiếu đề xuất từ lời nhờ của chủ bài)

| Mục phiếu | Có / Thiếu | Ghi chú |
|---|---|---|
| 1 Học phần, bài, sinh viên năm mấy | Có | HDHDC, năm 1; không đánh số bài |
| 2 Khái niệm một câu; điều sinh viên phải hiểu | Có | từ lời nhờ 20/12; mục tiêu 1–4 |
| 3 Các cảnh mong muốn | Có (ý), đề xuất cảnh | khái niệm surge, storm tide, vì sao có nước dâng (cảnh 1–2); gió (cảnh 3–4); áp suất (cảnh 5); so sánh (cảnh 6); yếu tố khác (cảnh 7–8); nước dâng dọc bờ biển Việt Nam (cảnh 9, chủ bài chọn 2/1/2027) |
| 4 Tài liệu gốc | Có | bài giảng "Nước dâng do bão" của chủ bài (tuần 7, 27 trang); đối chiếu ở mục 3b |
| 5 Hiểu sai thường gặp | Đề xuất, chờ duyệt | (a) nước dâng là sóng to; (b) nước dâng chủ yếu do áp suất thấp; (c) nước dâng chỉ phụ thuộc sức gió, không phụ thuộc độ sâu; (d) nước dâng như nhau hai bên đường đi bão; (e) storm surge và storm tide là một |
| Phần không bắt buộc | Đề xuất, chờ duyệt | thanh trượt cảnh 3, 5, 6, 8; 4 câu hỏi |
| Thuật ngữ Việt – Anh | Đề xuất, chờ duyệt | bảng cuối mục 7 |

## 3. Số liệu và kiểm tra khoa học

Tính lại bằng Python (`specs/nuoc-dang-do-bao-so-lieu.py`). Hằng số: ρ nước = 1.025 kg/m³, ρ không khí = 1,2 kg/m³, g = 9,81 m/s², khí áp môi trường p∞ = 1.013 hPa (giả định, theo slide 11, 12 và 27 của bài giảng; chủ bài chọn 2/1/2027), hệ số cản C_D = 2,5 × 10⁻³ (giữ không đổi để thấy rõ quan hệ U²; bằng giá trị giả thiết ở slide 18 và 20 của bài giảng).

### Áp suất (hiệu ứng nghịch áp)

Δη = Δp / (ρ g). Mặt biển ở trạng thái cân bằng tĩnh.

| Đại lượng | Bài giảng ghi | Tính lại | Nguồn |
|---|---|---|---|
| Dâng trên 1 hPa | khoảng 1 cm | 100 / (1.025 × 9,81) = **0,99 cm** | công thức cân bằng tĩnh; Pugh & Woodworth (2014), *Sea-Level Science*, Cambridge University Press (chưa xác minh trang) |
| Tâm bão 980 hPa | | 33 hPa → **0,33 m** | tính |
| Tâm bão 950 hPa | | 63 hPa → **0,63 m** | tính |
| Tâm bão 920 hPa | | 93 hPa → **0,92 m** | tính |

### Gió (gió dồn nước)

Ứng suất gió τ = ρ_kk C_D U². Trạng thái dừng, một chiều, gió thổi thẳng vào bờ: dη/dx = τ / (ρ g (h + η)), tích phân từ khơi vào bờ trên 200 km. Hai thềm minh họa (không phải địa hình thật): thềm rộng nông (200 km, sâu 60 m ở mép thềm, 5 m sát bờ); thềm hẹp dốc (40 km, 150 m ở mép thềm, rồi sườn dốc xuống 1.000 m).

| Gió U (m/s) | τ (N/m²) | Thềm rộng, nông | Thềm hẹp, dốc | Biển sâu 1.000 m |
|---|---|---|---|---|
| 10 | 0,30 | 0,27 m | 0,03 m | 0,006 m |
| 20 | 1,20 | 1,03 m | 0,13 m | 0,02 m |
| 30 | 2,70 | **2,20 m** | **0,30 m** | 0,05 m |
| 40 | 4,80 | 3,69 m | 0,53 m | 0,10 m |
| 50 | 7,50 | 5,44 m | 0,81 m | 0,15 m |

- Gió gấp đôi (20 → 40 m/s): τ gấp đúng 4 lần; nước dâng thềm rộng gấp 3,6 lần (không đúng 4 vì mặt nước dâng làm cột nước sâu thêm). Trên hình ghi "ứng suất gió gấp 4, nước dâng tăng gần 4 lần".
- So sánh gió và áp suất, bão mạnh (U = 40 m/s, tâm 950 hPa): thềm rộng nông, gió 3,69 m so với áp 0,63 m (gió ≈ 85%); thềm hẹp dốc, 0,53 m so với 0,63 m (gần ngang nhau); biển sâu, 0,10 m so với 0,63 m (áp suất là chính).

### Giới hạn của mô hình (ghi vào dòng nguồn và đoạn Giải thích)

Mô hình tuyến tính hóa, trạng thái dừng, gió đều trên 200 km, bỏ qua ma sát đáy, lực Coriolis, tốc độ di chuyển của bão và hình dạng bờ. Gió thật chỉ mạnh nhất trong vài chục km quanh mắt bão nên số trên là cận trên, dùng để so sánh, không dùng để dự báo. C_D thật thay đổi theo tốc độ gió (Garratt, 1977, *Mon. Wea. Rev.* 105: 915–929) và gần như không tăng nữa khi gió rất mạnh (Powell và nnk., 2003, *Nature* 422: 279–283); cả hai chưa xác minh.

### Trường gió và áp của bão (cảnh 1, 7)

Phân bố khí áp theo Holland (1980), *Mon. Wea. Rev.* 108: 1212–1218 (chưa xác minh): p(r) = p_c + Δp·exp(−(R_max/r)^B), R_max = 40 km, B = 1,5 (đề xuất). Gió quay ngược chiều kim đồng hồ (Bắc bán cầu), góc thổi vào tâm 20°, cộng tốc độ di chuyển của bão 5 m/s. ### Mô hình nước nông hai chiều (cảnh 7)

Phương trình nước nông tuyến tính tích phân theo độ sâu, lưới C, Δx = 10 km, miền 600 km (vuông góc bờ) × 800 km (dọc bờ), bờ thẳng bắc–nam ở phía tây, thềm rộng nông như cảnh 4 rồi dốc xuống 1.000 m. Có lực Coriolis (f ở 18°B), ma sát đáy bậc hai (hệ số 2,5 × 10⁻³), ứng suất gió và gradient khí áp theo Holland ở trên; bão đi thẳng về phía tây với 5 m/s, tâm 950 hPa; biên mở giữ mực nước bằng phần áp suất. Bước thời gian 50 s, chạy 48 giờ (`specs/nuoc-dang-do-bao-mo-hinh-2d.py`, chạy lại 2/1/2027 với khí áp môi trường 1.013 hPa).

Kết quả lúc bão vào bờ (giờ 30): mực nước sát bờ cao nhất **3,8 m ở 35 km phía bắc** điểm đổ bộ (bên phải đường đi); **hạ 1,5 m ở khoảng 75–95 km phía nam** (bên trái); hạ nhiều nhất 1,6 m trước đó một giờ. Với 1.010 hPa (bản trước 2/1/2027) là 3,6 m và 1,4–1,5 m.

Tốc độ di chuyển của bão: mô hình cộng một nửa tốc độ 5 m/s vào trường gió, giảm dần theo khoảng cách tới tâm. Lúc đổ bộ, gió mạnh nhất bên phải là 44 m/s, bên trái 42–43 m/s. Chạy thử không cộng phần này thì đỉnh là 3,55 m, cộng cả 5 m/s thì 4,0 m; vậy phần này góp khoảng 0,2 m vào đỉnh 3,8 m. Ví dụ 225 và 125 km/h ở slide 17 (gió 175 km/h, bão đi 50 km/h) là của một cơn bão nhanh hơn nên không ghi vào cảnh. Lưu trường mực nước mỗi 2 giờ trên lưới thưa 20 km (khoảng 30 KB), `ve(t)` nội suy giữa hai khung. Nam bán cầu vẽ bằng ảnh đối xứng (f đổi dấu, gió quay thuận chiều kim đồng hồ), không cần chạy thêm. Đây là mô hình minh họa, không phải bão thật.

### Thủy triều (cảnh 1, 2, 8)

Đường triều minh họa, không phải trạm thật: nhật triều biên độ 1,5 m (số minh họa, không phải trạm thật). Đường nước dâng dạng chuông, đỉnh 2,0 m, kéo dài khoảng 18 giờ. Đỉnh đê minh họa +3,0 m so với mực nước trung bình. Ở cảnh 8: đỉnh nước dâng trùng triều cường → mực nước tổng 3,5 m, tràn đê; trùng triều thấp → 0,5 m.

### Nước dâng dọc bờ biển Việt Nam (cảnh 9)

Chủ bài chọn (2/1/2027): dựng theo slide 25 của bài giảng. Dữ liệu sinh bằng `specs/nuoc-dang-do-bao-du-lieu.py`, ghi `src/nuoc-dang-do-bao/bien-viet-nam.js`.

| Đoạn bờ (tên tỉnh theo bảng năm 2016) | Đã ghi nhận (m) | Có thể xảy ra (m) | Từ bờ tới sâu 50 m (km, trung vị) | Số bão ảnh hưởng 1961–2014 |
|---|---|---|---|---|
| Quảng Ninh – Thanh Hóa | 3,5 | 4,9 | 127 | 116 |
| Nghệ An – Hà Tĩnh | 4,4 | 5,0 | 106 | 93 (cả Nghệ An – Thừa Thiên Huế) |
| Quảng Bình – Thừa Thiên Huế | 3,9 | 4,2 | 40 | |
| Đà Nẵng – Bình Định | 1,8 | 2,3 | 13 | 66 |
| Phú Yên – Ninh Thuận | 1,7 | 2,2 | 12 | 48 |
| Bình Thuận – Bà Rịa-Vũng Tàu | 1,2 | 2,0 | 92 | 23 (cả Bình Thuận – Kiên Giang) |
| TP. Hồ Chí Minh – Cà Mau | 2,0 | 2,7 | 181 | |
| Cà Mau – Kiên Giang | 1,2 | 2,1 | 197 | |

- **Nước dâng đã ghi nhận và có thể xảy ra:** slide 25, dẫn Bảng 6.8 của Kịch bản biến đổi khí hậu và nước biển dâng cho Việt Nam (Bộ Tài nguyên và Môi trường, 2016). Bản cập nhật 2020 (Bảng 5.7, trang 96) giữ nguyên cả tám dòng; phần lời mục 5.2.2 ghi "trên 440 cm". Bản 2016 gốc chưa mở trực tiếp được, chỉ đọc qua slide và trang của Viện Khoa học Khí tượng Thủy văn và Biến đổi khí hậu.
- **Khoảng cách từ bờ tới đường sâu 50 m:** tính từ ETOPO1 (lưới 1 phút) và đường bờ Natural Earth 1:10 triệu, trung vị của 200 điểm trên mỗi đoạn; trên hình làm tròn tới 10 km (riêng hai đoạn hẹp ghi 13 và 12 km).
- **Số bão:** slide 26, theo vùng ảnh hưởng của bão, rộng hơn đoạn bờ của bảng nước dâng nên trên hình gộp bằng ngoặc.
- **Đồ Sơn 2013:** bão số 2 năm 2013 chỉ cấp 8, nước dâng 70 cm nhưng vào đúng lúc triều cường nên gây ngập Đồ Sơn (bản 2020, mục 5.2.3).
- **Nguyên nhân nêu trên hình** chỉ gồm điều có nguồn: thềm hẹp ở miền Trung làm giảm nước dâng, thềm rộng và thoải làm tăng ở phía bắc và phía nam, bão mạnh gặp nhiều hơn ở phía bắc (Wood và nnk., 2023, doi:10.5194/nhess-23-2475-2023, mục 4.1–4.3); đường sâu 50 m sát bờ ở miền Trung, xa bờ ở vịnh Bắc Bộ (Trinh và nnk., 2020, doi:10.3390/jmse8070508, mục 2.1).

## 3b. Đối chiếu với bài giảng "Nước dâng do bão"

| Nội dung | Bài giảng | Cảnh 1–8 đã duyệt | Xử lý |
|---|---|---|---|
| Khí áp môi trường | 1.013 hPa (slide 11, 12, 27); 950 hPa → 0,63 m | 1.010 hPa; 950 hPa → 0,60 m | chủ bài chọn 1.013 hPa ngày 2/1/2027; đã đổi và tính lại cảnh 5, 6, 7 |
| C_D | 2,5 × 10⁻³, ghi "giả thiết" | 2,5 × 10⁻³ | khớp |
| Phần của áp suất trong nước dâng | khoảng 5% | 14% (15% với 1.013 hPa) trên thềm rộng nông với gió 40 m/s, 950 hPa | giữ nguyên, báo chủ bài |
| Gió gấp đôi | nước dâng gấp 4 (độ sâu không đổi) | gấp 3,6, ghi "gần gấp 4" (cột nước sâu thêm khi nước dâng) | không mâu thuẫn |
| Bên phải đường đi bão | gió quay cộng tốc độ di chuyển của bão | chỉ nói gió thổi vào bờ và ra khơi; tốc độ di chuyển có trong mô hình | chủ bài chọn nói rõ ngày 2/1/2027; đã thêm vào chú thích và lời giải thích cảnh 7 |
| Tên gọi | hiệu ứng phong vũ biểu ngược, khí áp thấp | hiệu ứng nghịch áp, áp suất thấp | chủ bài chọn "hiệu ứng nghịch áp" ngày 2/1/2027 |
| Storm tide | không dùng từ này | cảnh 2, 8, câu hỏi 1 | báo chủ bài |
| Ba câu ôn thi về nước dâng do bão | khái niệm và cơ chế; các yếu tố; so với sóng thần, triều cường, ven biển Việt Nam | còn thiếu so sánh với sóng thần | đề xuất, chờ chủ bài |

## 4. Danh sách việc

| ID | Loại | Vị trí | Mô tả | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| S-01 | Dựng cảnh | Cảnh 1 `mo-dau` | Mặt cắt bờ có đê và cọc đo mực nước; nước lên xuống theo triều rồi dâng cao khi bão tới; biểu đồ nhỏ: triều dự báo (đứt) và mực nước đo (liền); cuối cảnh hiện hai nguyên nhân ① Gió ② Áp suất (mặt biển nghiêng về bờ, vòm nước dưới tâm) | phần chênh được tô màu, ghi "nước dâng"; ① xuất hiện trước ② |
| S-02 | Dựng cảnh | Cảnh 2 `hai-khai-niem` | Biểu đồ theo thời gian: đường triều, đường nước dâng, rồi cộng thành storm tide; sóng vẽ chồng ở cuối cảnh để phân biệt | ba đường đúng màu; tổng = triều + nước dâng tại mọi điểm |
| S-03 | Điều khiển | Cảnh 3 `gio-don-nuoc` | Thanh trượt gió 0–50 m/s (mặc định 30); lớp mặt chạy vào bờ, dòng ngược ở đáy, mặt biển nghiêng | 30 m/s → "τ = 2,70 N/m²", "2,20 m"; 40 m/s → "3,69 m" |
| S-04 | Điều khiển | Cảnh 4 `do-sau-them` | Chọn Thềm rộng, nông / Thềm hẹp, dốc / Biển sâu; cùng gió 30 m/s | 2,20 m / 0,30 m / 0,05 m |
| S-05 | Điều khiển | Cảnh 5 `ap-suat` | Thanh trượt khí áp tâm 900–1.013 hPa (mặc định 950); vòm nước dưới tâm, khí áp kế | 950 → "0,63 m"; 1.013 → mặt phẳng |
| S-06 | Điều khiển | Cảnh 6 `gio-va-ap` | Thanh trượt gió, khí áp, chọn thềm; cột chồng phần gió (cam), phần áp (xanh) | U 40, 950 hPa, thềm rộng → 3,69 + 0,63 m |
| S-07 | Dựng cảnh, Điều khiển | Cảnh 7 `ben-phai-bao` | Nhìn từ trên: trường mực nước từ mô hình hai chiều tính sẵn (đỏ dâng, xanh rút) chạy theo giờ; bão đi về phía bờ, gió quay ngược chiều kim đồng hồ; cột nước dâng dọc bờ; nút Bắc bán cầu / Nam bán cầu (đề xuất, chờ duyệt) | lúc đổ bộ: +3,8 m ở 35 km bên phải, −1,5 m ở khoảng 75–95 km bên trái; Nam bán cầu cực đại đổi sang bên trái |
| S-08 | Điều khiển | Cảnh 8 `thoi-diem-trieu` | Thanh trượt giờ bão vào bờ (0–24 h); đường triều, nước dâng, tổng; vạch đỉnh đê | trùng triều cường → 3,5 m, tràn đê; trùng triều thấp → 0,5 m |
| S-09 | Dựng cảnh | Cảnh 9 `ven-bien-viet-nam` | Bản đồ độ sâu Biển Đông (đường bờ thật, Hoàng Sa, Trường Sa nhãn nhỏ cạnh đảo); tám đoạn bờ tô theo nước dâng đã ghi nhận; cột đã ghi nhận và có thể xảy ra; đường sâu 50 m; số bão; Đồ Sơn 2013 | mọi số khớp bảng ở mục 3; dòng nguồn có Bảng 6.8 (2016) và Bảng 5.7 (2020) |
| S-10 | Dữ liệu | `specs/nuoc-dang-do-bao-so-lieu.py`, `specs/nuoc-dang-do-bao-du-lieu.py` | Script tính số cảnh 3–8; script xử lý độ sâu, đường bờ và tám đoạn bờ của cảnh 9, ghi `src/nuoc-dang-do-bao/bien-viet-nam.js` | chạy lại cho cùng kết quả; dữ liệu ≤ 120 KB |
| S-11 | Mức nhãn | Mọi cảnh | `toi-gian`: giữ số chính, tên ba đường (triều, nước dâng, tổng), nhãn ① ②; ẩn chú thích phụ; `tat`: không chữ | ảnh 390×844 |
| S-12 | Nội dung tự học | `noidung/nuoc-dang-do-bao.json` | Giải thích, 4 câu hỏi, dòng nguồn theo mục 7 | ≤ 67 tiếng mỗi đoạn; đúng 4 câu |
| S-13 | Trang chủ | `noidung/nuoc-dang-do-bao.json` | `hocPhan` "Hải dương học đại cương", `bai` để trống, tags "nước dâng do bão", "bão", "mực nước"; `canhThumb` 2, `giayThumb` 8 | bài hiện ở chủ đề Bão |

## 5. Phân tầng: **T2** · khối lượng **L**

- 2D đủ: ý chính nằm ở mặt cắt (mặt biển nghiêng, vòm nước), biểu đồ theo thời gian và một hình nhìn từ trên; 3D không thêm ý mới.
- Khối lượng L: 9 cảnh, 6 cảnh có điều khiển, mô hình một chiều và một mô hình hai chiều tính sẵn, một bản đồ từ dữ liệu thật.

## 6. Kịch bản cảnh

Thời gian theo tốc độ 1×. Mỗi cảnh ≤ 2 chú thích (cảnh 9 có 4, lần lượt), mỗi chú thích ≤ 20 từ. Cảnh 1–8 dùng bờ minh họa, không có bản đồ. Cảnh 9 có bản đồ Biển Đông nên có quần đảo Hoàng Sa và Trường Sa, nhãn nhỏ cạnh đảo; khi vĩ độ quan trọng thì vẽ vạch vĩ độ.

| # | id | Loại | Giây | Hình và chuyển động | Chữ trên sân khấu (đầy đủ) | Giữ ở tối giản | Điều khiển |
|---|---|---|---|---|---|---|---|
| 1 | `mo-dau` | có giờ | 0–22 | Mặt cắt bờ có đê, cọc đo; nước lên xuống theo triều (tua nhanh 2 ngày); mây bão kéo tới, nước dâng vượt đường triều dự báo; biểu đồ nhỏ góc phải vẽ dần. Từ giây 14: mũi tên gió thổi vào bờ, mặt biển nghiêng (①), rồi vòm nước dưới tâm áp thấp (②) | "Bão tới: nước cao hơn triều dự báo"; "Vì sao? ① Gió dồn nước ② Áp suất thấp hút nước lên" | ① ② | |
| 2 | `hai-khai-niem` | có giờ | 22–46 | Biểu đồ lớn: đường triều (xanh) vẽ trước; đường nước dâng (cam) mọc lên; hai đường cộng thành đường tổng (đỏ); cuối cảnh sóng nhỏ nhấp nhô trên đường tổng, nhãn "sóng: không tính vào nước dâng" | "Nước dâng = mực nước đo − triều dự báo"; "Storm tide = triều + nước dâng" | ba nhãn đường | |
| 3 | `gio-don-nuoc` | tự do, `lap: 12` | | Mặt cắt thềm rộng: mũi tên gió theo U; hạt nước lớp mặt chạy vào bờ, hạt lớp đáy chạy ra (dòng quẩn); mặt biển nghiêng tới độ dâng tính sẵn; thước đo ở bờ | "Gió đẩy lớp mặt vào bờ, nước dồn lên"; "Gió gấp đôi: ứng suất gấp 4, nước dâng gần gấp 4" | U, τ, độ dâng | thanh trượt U 0–50 m/s |
| 4 | `do-sau-them` | tự do, `lap: 12` | | Cùng gió 30 m/s, ba địa hình đáy; mặt nước nghiêng theo kết quả mục 3 | "Cùng gió 30 m/s: thềm nông dâng 2,2 m, thềm dốc 0,3 m"; "Nước càng nông, gió càng dồn được nhiều" | độ dâng | chọn 3 địa hình |
| 5 | `ap-suat` | tự do, `lap: 10` | | Mặt cắt qua tâm bão: vòm nước theo phân bố Holland; khí áp kế ở tâm; thước đo vòm | "Áp suất giảm 1 hPa, mặt biển dâng khoảng 1 cm"; "Tâm bão 950 hPa: dâng khoảng 0,63 m" | p_c, độ dâng | thanh trượt p_c 900–1.013 hPa |
| 6 | `gio-va-ap` | tự do, `lap: 8` | | Cột chồng: phần gió (cam), phần áp (xanh), tổng; ba ô chọn thềm | "Thềm nông: gió chiếm phần lớn"; "Biển sâu: áp suất là chính" | hai số, tổng | U, p_c, chọn thềm |
| 7 | `ben-phai-bao` | tự do, `lap: 20` (48 giờ mô hình) | | Nhìn từ trên: bờ thẳng hướng bắc–nam, bão đi về phía tây vào bờ, gió xoáy ngược chiều kim đồng hồ; mặt biển tô màu theo mô hình hai chiều (đỏ dâng, xanh rút); cột dọc bờ; đồng hồ giờ | "Bên phải: gió xoáy cộng thêm tốc độ di chuyển của bão, thổi vào bờ, nước dâng cao nhất"; "Bên trái: gió xoáy ngược hướng bão đi nên yếu hơn, lại thổi ra khơi, nước rút" | nhãn "phải", "trái", số đỉnh | Bắc bán cầu / Nam bán cầu |
| 8 | `thoi-diem-trieu` | tự do, `lap: 12` | | Biểu đồ 48 giờ: triều, nước dâng dịch theo thanh trượt, đường tổng; vạch đỉnh đê; nước tràn khi vượt | "Cùng nước dâng 2 m: vào lúc triều cường thì tràn đê"; "Vào lúc triều thấp thì mực nước chỉ 0,5 m" | tổng, đỉnh đê | thanh trượt giờ bão vào 0–24 h |
| 9 | `ven-bien-viet-nam` | có giờ | 46–81 | Bản đồ độ sâu; tám đoạn bờ tô dần từ bắc vào nam theo nước dâng đã ghi nhận, cột bên phải mọc theo; phần có thể xảy ra (nét đứt); đường sâu 50 m và cột khoảng cách; cột số bão; vòng tròn Đồ Sơn | "Đã ghi nhận 3,5–4,4 m từ Quảng Ninh đến Huế, nhưng chỉ 1,2–2,0 m từ Đà Nẵng đến Kiên Giang."; "Từ Đà Nẵng đến Ninh Thuận, thềm hẹp, biển sâu ngay sát bờ nên gió dồn được ít nước."; "Nam Bộ biển cũng nông nhưng ít bão. Phía bắc vừa nông vừa nhiều bão nên nước dâng cao nhất."; "Nước dâng nhỏ vẫn nguy hiểm: năm 2013, chỉ 0,7 m vào đúng lúc triều cường đã gây ngập Đồ Sơn." | số thứ tự tám đoạn, tám số đã ghi nhận, sâu 50 m, Đồ Sơn | |

Tổng thời lượng các cảnh có giờ (`thoiLuong`): 81 s (cảnh 1, 2, 9; các cảnh tự do xem theo ý người dạy).

## 7. Nội dung tự học

`ten`: Nước dâng do bão: vì sao bão làm nước biển dâng?  
`moTa` (một câu): Gió dồn nước vào bờ và áp suất thấp ở tâm bão làm mực nước dâng cao; thềm nông và triều cường làm nước dâng nguy hiểm hơn.  
`nguon`: xem `noidung/nuoc-dang-do-bao.json`; dòng nguồn trên sân khấu không ghi tên khoa, trường.

### Mục tiêu bài học (`tomTat`)

- **Kiến thức**: Nước dâng do bão là phần mực nước cao hơn triều dự báo khi có bão. Mực nước tổng cộng khi bão (storm tide) bằng triều thiên văn cộng nước dâng. Gió dồn nước vào bờ và áp suất thấp ở tâm bão là hai nguyên nhân chính. Ở Việt Nam, nước dâng do bão lớn nhất từ Quảng Ninh đến Huế, nơi biển nông và nhiều bão.
- **Kỹ năng**: Tính phần nước dâng do áp suất từ khí áp tâm bão. Tính ứng suất gió và so sánh phần do gió với phần do áp suất. Xác định đoạn bờ có nước dâng lớn nhất từ đường đi của bão. Giải thích vì sao nước dâng khác nhau giữa các đoạn bờ biển Việt Nam.
- **Ứng dụng**: Đánh giá nguy cơ ngập khi bão đổ bộ vào vùng bờ có thềm nông. Theo dõi giờ bão vào bờ cùng với lịch thủy triều để cảnh báo tràn đê.

### Giải thích từng cảnh

**Cảnh 1 — Mở đầu.** Bình thường mực nước ven bờ lên xuống theo thủy triều và ta dự báo được trước. Khi bão tới gần bờ, mực nước đo được cao hơn hẳn triều dự báo; phần cao hơn đó là nước dâng do bão. Có hai nguyên nhân chính: gió bão đẩy nước dồn vào bờ, và áp suất thấp ở tâm bão làm mặt biển nhô lên.

**Cảnh 2 — Storm surge và storm tide.** Triều dự báo (xanh) và mực nước đo (đỏ) gần như trùng nhau cho tới khi bão vào. Phần mực nước đo vượt lên là nước dâng do bão (storm surge), ở đây khoảng 2 m. Storm tide là mực nước đo tính từ mực nước trung bình, bằng triều cộng nước dâng, khoảng 3,3 m. Sóng vài giây không tính vào nước dâng. (Sửa theo góp ý Duyệt 2 ngày 20/12: hai đường triều dự báo và mực nước đo khác màu, trùng nhau cho tới khi bão vào.)

**Cảnh 3 — Gió dồn nước.** Gió kéo mặt biển bằng ứng suất gió τ = ρ_kk·C_D·U². Nước dồn vào bờ cho tới khi mặt biển nghiêng đủ để cân bằng lực kéo; lớp nước đáy chảy ngược ra khơi. Ứng suất tỉ lệ với bình phương tốc độ gió: gió 20 lên 40 m/s thì τ gấp 4, nước dâng trên thềm nông tăng từ 1,0 m lên 3,7 m.

**Cảnh 4 — Độ sâu của thềm.** Độ nghiêng mặt biển tỉ lệ nghịch với độ sâu: cùng một lực kéo, cột nước mỏng phải nghiêng nhiều hơn mới cân bằng. Với gió 30 m/s, thềm rộng và nông dâng khoảng 2,2 m, thềm hẹp và dốc chỉ 0,3 m, giữa đại dương sâu gần như không dâng.

**Cảnh 5 — Áp suất thấp.** Khí áp giảm 1 hPa thì mặt biển dâng khoảng 1 cm, vì 100 Pa cân bằng với cột nước 0,99 cm. Đây là hiệu ứng nghịch áp. Tâm bão 950 hPa thấp hơn xung quanh 63 hPa nên mặt biển dưới tâm dâng khoảng 0,63 m. Phần này hầu như không phụ thuộc độ sâu nước.

**Cảnh 6 — Gió hay áp suất quan trọng hơn.** Với bão gió 40 m/s, tâm 950 hPa: trên thềm rộng nông, gió dồn 3,7 m còn áp suất chỉ 0,6 m. Ở biển sâu, gió chỉ dồn khoảng 0,1 m nên áp suất là chính. Vì vậy nước dâng lớn nhất ở vùng bờ có thềm rộng, nông.

**Cảnh 7 — Bên phải đường đi bão.** Ở Bắc bán cầu gió bão xoáy ngược chiều kim đồng hồ. Bên phải đường đi, gió xoáy cộng thêm tốc độ di chuyển của bão, thổi vào bờ nên nước dâng cao nhất: trong mô hình là 3,8 m, cách điểm đổ bộ 35 km. Bên trái, gió yếu hơn, thổi ra khơi nên nước hạ khoảng 1,5 m. Ở Nam bán cầu thì ngược lại.

**Cảnh 8 — Thời điểm triều.** Cùng một đợt nước dâng 2 m, nếu bão vào lúc triều cường thì mực nước tổng cộng lên 3,5 m và tràn qua đê cao 3 m. Nếu bão vào lúc triều thấp thì mực nước chỉ khoảng 0,5 m. Vì vậy cảnh báo nước dâng luôn đi kèm lịch thủy triều.

**Cảnh 9 — Nước dâng do bão dọc bờ biển Việt Nam.** Nước dâng ghi nhận cao nhất là 4,4 m, ở Nghệ An – Hà Tĩnh. Phía bắc biển nông, nhiều bão. Từ Đà Nẵng đến Ninh Thuận thềm hẹp nên nước dâng thấp; Nam Bộ biển nông nhưng ít bão. Bão đi về phía tây, bờ phía bắc nơi đổ bộ nguy hiểm hơn. Năm 2013, nước dâng 0,7 m gặp triều cường gây ngập Đồ Sơn.

### Câu hỏi tự kiểm tra

**nuoc-dang-do-bao-q1** (nhớ – hiểu). Mực nước tổng cộng khi bão (storm tide) là gì?  
A. Độ cao sóng lớn nhất khi bão vào bờ. B. Triều thiên văn cộng nước dâng do bão. C. Mực nước đo trừ triều dự báo. D. Phần dâng do áp suất thấp ở tâm bão.  
Đáp án: **B**. C là định nghĩa của nước dâng do bão (storm surge), không phải storm tide.

**nuoc-dang-do-bao-q2** (vận dụng, sửa 2/1/2027 để dùng bờ biển Việt Nam). Nước dâng lớn nhất đã ghi nhận ở Nghệ An – Hà Tĩnh là 4,4 m, ở Phú Yên – Ninh Thuận chỉ 1,7 m. Độ sâu biển ven bờ góp phần vào khác biệt này như thế nào?  
A. Biển nông thì áp suất không khí thấp hơn. B. Biển nông ấm hơn nên nước nở ra. C. Biển nông thì cột nước mỏng phải nghiêng nhiều hơn mới cân bằng được lực kéo của gió. D. Biển nông thì sóng cao hơn.  
Đáp án: **C**. Độ nghiêng mặt biển do gió tỉ lệ nghịch với độ sâu. Ngoài ra, phía bắc còn có nhiều bão hơn.

**nuoc-dang-do-bao-q3** (vận dụng). Khí áp môi trường 1.013 hPa, tâm bão 960 hPa. Phần nước dâng do áp suất khoảng bao nhiêu?  
A. 0,05 m. B. 0,5 m. C. 1,0 m. D. 5,0 m.  
Đáp án: **B**. Δp = 53 hPa, mỗi hPa khoảng 1 cm, nên khoảng 0,5 m.

**nuoc-dang-do-bao-q4** (vận dụng). Gió bão tăng từ 20 m/s lên 40 m/s. Ứng suất gió tăng bao nhiêu lần?  
A. 2 lần. B. 4 lần. C. 8 lần. D. 16 lần.  
Đáp án: **B**. τ tỉ lệ với U², (40/20)² = 4.

### Thuật ngữ Việt – Anh (đề xuất, chờ duyệt)

| Tiếng Việt | English |
|---|---|
| nước dâng do bão | storm surge |
| mực nước tổng cộng khi bão (bài giảng không dùng từ này) | storm tide |
| triều thiên văn | astronomical tide |
| ứng suất gió | wind stress |
| gió dồn nước | wind setup |
| hiệu ứng nghịch áp (chủ bài chọn 2/1/2027; bài giảng: hiệu ứng phong vũ biểu ngược) | inverse barometer effect |
| thềm lục địa | continental shelf |
| nước rút (nước dâng âm) | negative surge, set-down |
| nước dâng do sóng (ngoài phạm vi) | wave setup |
| đỉnh đê | dike crest |

## 7b. Nguồn và bản quyền

| Nội dung | Nguồn đầy đủ | Xử lý |
|---|---|---|
| Định nghĩa, tên gọi | bài giảng "Nước dâng do bão" (Phạm Tiến Đạt) | đã đối chiếu 2/1/2027, mục 3b |
| Số liệu cảnh 9 | Bộ Tài nguyên và Môi trường (2016, Bảng 6.8; 2020, Bảng 5.7); ETOPO1 (NOAA); Natural Earth 1:10 triệu (phạm vi công cộng); Wood và nnk. (2023); Trinh và nnk. (2020) | vẽ lại bằng mã từ số liệu, không dùng hình của tài liệu |
| 0,99 cm/hPa | công thức cân bằng tĩnh; Pugh, D. & Woodworth, P. (2014), *Sea-Level Science*, Cambridge University Press | tính lại; chưa xác minh trang |
| C_D = 2,5 × 10⁻³ | Garratt (1977), *Mon. Wea. Rev.* 105: 915–929; Powell và nnk. (2003), *Nature* 422: 279–283 | giá trị giả thiết của bài giảng (slide 18, 20); hai bài báo chưa xác minh |
| Phân bố khí áp bão | Holland (1980), *Mon. Wea. Rev.* 108: 1212–1218 | chưa xác minh |
| Hình | vẽ bằng mã | không dùng hình từ sách |

## 8. Checklist nghiệm thu

1. `animations/nuoc-dang-do-bao/index.html` ≤ 500 KB; 0 request ra ngoài; 0 lỗi console ở 3 khung.
2. Cảnh 3: U = 30 → "2,70 N/m²" và "2,20 m"; U = 40 → "4,80 N/m²" và "3,69 m".
3. Cảnh 4: 2,20 m / 0,30 m / 0,05 m. Cảnh 5: p_c = 950 → "0,63 m"; 920 → "0,92 m".
4. Cảnh 6: U 40, 950 hPa, thềm rộng → cột 3,69 + 0,63 m; biển sâu → 0,10 + 0,63 m.
5. Cảnh 7: gió quay ngược chiều kim đồng hồ; lúc đổ bộ cực đại ≈ 3,8 m bên phải, nước rút ≈ 1,5 m bên trái; nút Nam bán cầu đổi bên; trường mực nước lấy từ kết quả mô hình, không vẽ tay.
6. Cảnh 8: trùng triều cường → 3,5 m, vượt vạch đê 3,0 m; trùng triều thấp → 0,5 m. Đường tổng = triều + nước dâng tại mọi giờ.
7. Khung 390×844: chế độ Tự học; sân khấu không trống; nút, thanh trượt cao ≥ 44 px.
8. Tua tới giây X, tua đi nơi khác, quay lại X: hai ảnh giống nhau (`ve(t)` thuần).
9. Quét bản phát hành: không có tên gọi bị cấm; chú thích ≥ 36 px, nhãn ≥ 30 px; Giải thích ≤ 67 tiếng; chú thích ≤ 2 dòng.
10. Cảnh 9: Hoàng Sa, Trường Sa có chấm đúng tọa độ và nhãn nhỏ; tám dòng số khớp slide 25 (`tests/nuoc-dang-do-bao-mo-hinh.spec.js`); dòng nguồn có Bảng 6.8 (2016) và Bảng 5.7 (2020).

## 9. Ngoài phạm vi

- Nước dâng do sóng (wave setup), sóng tràn đê, mô hình số dự báo (SCHISM, ROMS), ngập lụt trên đất liền.
- Cộng hưởng khi bão di chuyển nhanh, sóng tự do sau bão, dòng ven bờ do bão, hình dạng vịnh hình phễu.
- Mô phỏng một cơn bão thật bằng SCHISM hoặc so với vệ tinh SWOT.

## Câu hỏi cho chủ bài (2/1/2027)

1. Thêm một cảnh ngắn so sánh nước dâng do bão với sóng thần (nguyên nhân, thời gian kéo dài, thời gian cảnh báo) giữa cảnh 8 và cảnh 9? *Đề xuất:* có, vì câu ôn thi thứ ba hỏi ý này.
2. Thêm một câu ở cảnh 7: bên phải, gió xoáy cộng với tốc độ di chuyển của bão? *Chủ bài chọn 2/1/2027:* có, đã thêm.
3. Khí áp môi trường đổi sang 1.013 hPa cho khớp bài giảng (950 hPa → 0,63 m)? *Chủ bài chọn 2/1/2027:* có, đã đổi và tính lại.
