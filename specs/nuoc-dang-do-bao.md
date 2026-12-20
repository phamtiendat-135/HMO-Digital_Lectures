# nuoc-dang-do-bao — Nước dâng do bão: vì sao bão làm nước biển dâng?

> Bản kịch bản **nháp, chờ Duyệt 1**, soạn ngày 20/12/2026. Chủ bài chưa gửi bài giảng; mọi số dưới đây tính từ công thức vật lý chuẩn và **phải đối chiếu với bài giảng** khi chủ bài gửi. Mục ghi "đề xuất, chờ duyệt" là người dựng tự đề xuất. Số ghi `[CẦN NGUỒN]` không hiển thị cho tới khi chủ bài xác nhận. Quyết định của chủ bài (20/12): thêm cảnh 9 bão thật theo bài báo SCHISM/SWOT; cảnh 3–6 dựng bằng mô hình một chiều tính sẵn (cách 2); cảnh 7 (nước dâng bên phải bão) dùng mô hình nước nông hai chiều tính sẵn (cách 3), chủ bài muốn kết hợp hai cách. Tài liệu thiết kế: `docs/superpowers/specs/2026-12-20-nuoc-dang-do-bao-design.md`.

## 1. Định danh

| Mục | Giá trị |
|---|---|
| Phiếu yêu cầu | Lời nhờ của chủ bài trong kênh dự án (20/12/2026): "giải thích các khái niệm storm surge, storm tide, tại sao lại có nước dâng do bão, và nhấn mạnh vào các yếu tố ảnh hưởng… trước hết là gió, thứ hai là áp suất". Chủ bài: TS. Phạm Tiến Đạt, Khoa KTTV&HDH |
| Học phần · Bài | Hải dương học đại cương · `[chờ chủ bài: bài số mấy]` |
| Đối tượng | Sinh viên năm 1; đã học Hiệu ứng Coriolis, Vận chuyển Ekman, Thủy triều (Bài 6) |
| Tầng | T2 (2D canvas, ≤ 500 KB) |
| Ý tưởng xuyên suốt | "Bão làm nước biển dâng vì gió dồn nước vào bờ và áp suất thấp hút mặt biển lên; thềm càng nông gió càng dồn được nhiều, và nếu bão vào đúng lúc triều cường thì mực nước tổng cộng (storm tide) tràn đê." |
| Ảnh bìa | cảnh 3 (`gio-don-nuoc`, chỉ số 2), giây 8: gió 40 m/s, mặt biển nghiêng dồn lên bờ, dòng quẩn ngược ở đáy |

Mục tiêu học tập:
1. **Phân biệt** nước dâng do bão (storm surge), triều thiên văn và mực nước tổng cộng khi bão (storm tide).
2. **Giải thích** hai nguyên nhân chính của nước dâng: gió dồn nước vào bờ và áp suất thấp ở tâm bão.
3. **Tính** phần nước dâng do áp suất (≈ 1 cm cho mỗi hPa) và so sánh với phần do gió trên thềm nông và ở biển sâu.
4. **Dự đoán** đoạn bờ nguy hiểm nhất (bên phải đường đi bão ở Bắc bán cầu) và thời điểm nguy hiểm nhất (bão vào lúc triều cường).
5. **Nhận ra** các yếu tố trên trong một cơn bão thật ở Biển Đông.

## 2. Đối chiếu phiếu (phiếu đề xuất từ lời nhờ của chủ bài)

| Mục phiếu | Có / Thiếu | Ghi chú |
|---|---|---|
| 1 Học phần, bài, sinh viên năm mấy | Thiếu số bài | đề xuất HDHDC, năm 1; chờ chủ bài báo số bài |
| 2 Khái niệm một câu; điều sinh viên phải hiểu | Có | từ lời nhờ 20/12; mục tiêu 1–4 |
| 3 Các cảnh mong muốn | Có (ý), đề xuất cảnh | khái niệm surge, storm tide, vì sao có nước dâng (cảnh 1–2); gió (cảnh 3–4); áp suất (cảnh 5); so sánh (cảnh 6); yếu tố khác (cảnh 7–8); bão thật ở Biển Đông (cảnh 9, chủ bài chọn thêm 20/12) |
| 4 Tài liệu gốc | **Thiếu** | bài giảng nước dâng chưa có trong kho hay thư mục chung; chủ bài sẽ gửi. Khi có: đối chiếu định nghĩa, tên gọi, mọi số, ví dụ bão thật |
| 5 Hiểu sai thường gặp | Đề xuất, chờ duyệt | (a) nước dâng là sóng to; (b) nước dâng chủ yếu do áp suất thấp; (c) nước dâng chỉ phụ thuộc sức gió, không phụ thuộc độ sâu; (d) nước dâng như nhau hai bên đường đi bão; (e) storm surge và storm tide là một |
| Phần không bắt buộc | Đề xuất, chờ duyệt | thanh trượt cảnh 3, 5, 6, 8; 4 câu hỏi |
| Thuật ngữ Việt – Anh | Đề xuất, chờ duyệt | bảng cuối mục 7 |

## 3. Số liệu và kiểm tra khoa học

Tính lại bằng Python (`specs/nuoc-dang-do-bao-so-lieu.py`). Hằng số: ρ nước = 1.025 kg/m³, ρ không khí = 1,2 kg/m³, g = 9,81 m/s², khí áp môi trường p∞ = 1.010 hPa `[CẦN NGUỒN: theo bài giảng]`, hệ số cản C_D = 2,5 × 10⁻³ (giữ không đổi để thấy rõ quan hệ U²) `[CẦN NGUỒN]`.

### Áp suất (hiệu ứng khí áp nghịch)

Δη = Δp / (ρ g). Mặt biển ở trạng thái cân bằng tĩnh.

| Đại lượng | Bài giảng ghi | Tính lại | Nguồn |
|---|---|---|---|
| Dâng trên 1 hPa | chờ đối chiếu | 100 / (1.025 × 9,81) = **0,99 cm** | công thức cân bằng tĩnh; Pugh & Woodworth (2014), *Sea-Level Science*, Cambridge University Press (chưa xác minh trang) |
| Tâm bão 980 hPa | | 30 hPa → **0,30 m** | tính |
| Tâm bão 950 hPa | | 60 hPa → **0,60 m** | tính |
| Tâm bão 920 hPa | | 90 hPa → **0,90 m** | tính |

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
- So sánh gió và áp suất, bão mạnh (U = 40 m/s, tâm 950 hPa): thềm rộng nông, gió 3,69 m so với áp 0,60 m (gió ≈ 86%); thềm hẹp dốc, 0,53 m so với 0,60 m (ngang nhau); biển sâu, 0,10 m so với 0,60 m (áp suất là chính).

### Giới hạn của mô hình (ghi vào dòng nguồn và đoạn Giải thích)

Mô hình tuyến tính hóa, trạng thái dừng, gió đều trên 200 km, bỏ qua ma sát đáy, lực Coriolis, tốc độ di chuyển của bão và hình dạng bờ. Gió thật chỉ mạnh nhất trong vài chục km quanh mắt bão nên số trên là cận trên, dùng để so sánh, không dùng để dự báo. C_D thật thay đổi theo tốc độ gió (Garratt, 1977, *Mon. Wea. Rev.* 105: 915–929) và gần như không tăng nữa khi gió rất mạnh (Powell và nnk., 2003, *Nature* 422: 279–283); cả hai chưa xác minh.

### Trường gió và áp của bão (cảnh 1, 7)

Phân bố khí áp theo Holland (1980), *Mon. Wea. Rev.* 108: 1212–1218 (chưa xác minh): p(r) = p_c + Δp·exp(−(R_max/r)^B), R_max = 40 km, B = 1,5 (đề xuất). Gió quay ngược chiều kim đồng hồ (Bắc bán cầu), góc thổi vào tâm 20°, cộng tốc độ di chuyển của bão 5 m/s. ### Mô hình nước nông hai chiều (cảnh 7)

Phương trình nước nông tuyến tính tích phân theo độ sâu, lưới C, Δx = 10 km, miền 600 km (vuông góc bờ) × 800 km (dọc bờ), bờ thẳng bắc–nam ở phía tây, thềm rộng nông như cảnh 4 rồi dốc xuống 1.000 m. Có lực Coriolis (f ở 18°B), ma sát đáy bậc hai (hệ số 2,5 × 10⁻³), ứng suất gió và gradient khí áp theo Holland ở trên; bão đi thẳng về phía tây với 5 m/s, tâm 950 hPa; biên mở giữ mực nước bằng phần áp suất. Bước thời gian 50 s, chạy 48 giờ (`specs/nuoc-dang-do-bao-mo-hinh-2d.py`, chạy thử 20/12).

Kết quả chạy thử lúc bão vào bờ (giờ 30): mực nước sát bờ cao nhất **3,6 m ở 35 km phía bắc** điểm đổ bộ (bên phải đường đi); **hạ 1,5 m ở 55 km phía nam** (bên trái); cách 150 km về phía nam chỉ khoảng 0,3 m. Lưu trường mực nước mỗi 2 giờ trên lưới thưa 20 km (khoảng 30 KB), `ve(t)` nội suy giữa hai khung. Nam bán cầu vẽ bằng ảnh đối xứng (f đổi dấu, gió quay thuận chiều kim đồng hồ), không cần chạy thêm. Đây là mô hình minh họa, không phải bão thật.

### Thủy triều (cảnh 1, 2, 8)

Đường triều minh họa, không phải trạm thật: nhật triều biên độ 1,5 m `[CẦN NGUỒN: thay bằng trạm trong bài giảng nếu có]`. Đường nước dâng dạng chuông, đỉnh 2,0 m, kéo dài khoảng 18 giờ. Đỉnh đê minh họa +3,0 m so với mực nước trung bình. Ở cảnh 8: đỉnh nước dâng trùng triều cường → mực nước tổng 3,5 m, tràn đê; trùng triều thấp → 0,5 m.

### Bão thật ở Biển Đông (cảnh 9)

Chủ bài chọn (20/12/2026): dùng kết quả một bài báo mới nhất dùng mô hình SCHISM hoặc số liệu vệ tinh SWOT; chủ bài sẽ gửi. Cảnh vẽ lại bằng mã từ số liệu (không nhúng hình của bài báo trừ khi giấy phép cho phép), ghi nguồn bài báo (tác giả, năm, tạp chí, DOI) trên dòng nguồn. Nội dung dự kiến: đường đi bão, bản đồ nước dâng lớn nhất dọc bờ (SCHISM) hoặc dải mặt biển dâng dọc vệt quét của vệ tinh (SWOT), và một chuỗi mực nước ở trạm nếu bài báo có. Đường bờ Natural Earth 1:10 triệu (`src/van-chuyen-ekman/duong-bo.js`), Hoàng Sa, Trường Sa theo `specs/toa-do-dao.md`, nhãn nhỏ cạnh đảo. Mọi số trên cảnh này lấy từ số liệu, không vẽ tay.

## 4. Danh sách việc

| ID | Loại | Vị trí | Mô tả | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| S-01 | Dựng cảnh | Cảnh 1 `mo-dau` | Mặt cắt bờ có đê và cọc đo mực nước; nước lên xuống theo triều rồi dâng cao khi bão tới; biểu đồ nhỏ: triều dự báo (đứt) và mực nước đo (liền); cuối cảnh hiện hai nguyên nhân ① Gió ② Áp suất (mặt biển nghiêng về bờ, vòm nước dưới tâm) | phần chênh được tô màu, ghi "nước dâng"; ① xuất hiện trước ② |
| S-02 | Dựng cảnh | Cảnh 2 `hai-khai-niem` | Biểu đồ theo thời gian: đường triều, đường nước dâng, rồi cộng thành storm tide; sóng vẽ chồng ở cuối cảnh để phân biệt | ba đường đúng màu; tổng = triều + nước dâng tại mọi điểm |
| S-03 | Điều khiển | Cảnh 3 `gio-don-nuoc` | Thanh trượt gió 0–50 m/s (mặc định 30); lớp mặt chạy vào bờ, dòng ngược ở đáy, mặt biển nghiêng | 30 m/s → "τ = 2,70 N/m²", "2,20 m"; 40 m/s → "3,69 m" |
| S-04 | Điều khiển | Cảnh 4 `do-sau-them` | Chọn Thềm rộng, nông / Thềm hẹp, dốc / Biển sâu; cùng gió 30 m/s | 2,20 m / 0,30 m / 0,05 m |
| S-05 | Điều khiển | Cảnh 5 `ap-suat` | Thanh trượt khí áp tâm 900–1.010 hPa (mặc định 950); vòm nước dưới tâm, khí áp kế | 950 → "0,60 m"; 1.010 → mặt phẳng |
| S-06 | Điều khiển | Cảnh 6 `gio-va-ap` | Thanh trượt gió, khí áp, chọn thềm; cột chồng phần gió (cam), phần áp (xanh) | U 40, 950 hPa, thềm rộng → 3,69 + 0,60 m |
| S-07 | Dựng cảnh, Điều khiển | Cảnh 7 `ben-phai-bao` | Nhìn từ trên: trường mực nước từ mô hình hai chiều tính sẵn (đỏ dâng, xanh rút) chạy theo giờ; bão đi về phía bờ, gió quay ngược chiều kim đồng hồ; cột nước dâng dọc bờ; nút Bắc bán cầu / Nam bán cầu (đề xuất, chờ duyệt) | lúc đổ bộ: +3,6 m ở 35 km bên phải, −1,5 m ở 55 km bên trái; Nam bán cầu cực đại đổi sang bên trái |
| S-08 | Điều khiển | Cảnh 8 `thoi-diem-trieu` | Thanh trượt giờ bão vào bờ (0–24 h); đường triều, nước dâng, tổng; vạch đỉnh đê | trùng triều cường → 3,5 m, tràn đê; trùng triều thấp → 0,5 m |
| S-09 | Dựng cảnh | Cảnh 9 `bao-that` | Bản đồ Biển Đông (đường bờ thật, Hoàng Sa, Trường Sa nhãn nhỏ cạnh đảo); đường đi bão chạy theo giờ; nước dâng lớn nhất dọc bờ (SCHISM) hoặc dải SWOT, theo bài báo chủ bài gửi | mọi số từ số liệu của bài báo; dòng nguồn có DOI |
| S-10 | Dữ liệu | `specs/nuoc-dang-do-bao-so-lieu.py`, `specs/nuoc-dang-do-bao-du-lieu.py` | Script tính số cảnh 3–8 và xử lý số liệu bão thật, ghi `src/nuoc-dang-do-bao/so-lieu.js`, `du-lieu.js` | chạy lại cho cùng kết quả; dữ liệu ≤ 120 KB |
| S-11 | Mức nhãn | Mọi cảnh | `toi-gian`: giữ số chính, tên ba đường (triều, nước dâng, tổng), nhãn ① ②; ẩn chú thích phụ; `tat`: không chữ | ảnh 390×844 |
| S-12 | Nội dung tự học | `noidung/nuoc-dang-do-bao.json` | Giải thích, 4 câu hỏi, dòng nguồn theo mục 7 | ≤ 67 tiếng mỗi đoạn; đúng 4 câu |
| S-13 | Trang chủ | `noidung/nuoc-dang-do-bao.json` | `hocPhan` "Hải dương học đại cương", `bai` chờ chủ bài, tags "nước dâng do bão", "bão", "mực nước"; `canhThumb` 2, `giayThumb` 8 | bài hiện ở chủ đề Bão |

## 5. Phân tầng: **T2** · khối lượng **L**

- 2D đủ: ý chính nằm ở mặt cắt (mặt biển nghiêng, vòm nước), biểu đồ theo thời gian và một hình nhìn từ trên; 3D không thêm ý mới.
- Khối lượng L: 9 cảnh, 6 cảnh có điều khiển, mô hình một chiều và một mô hình hai chiều tính sẵn, một cảnh dữ liệu thật.

## 6. Kịch bản cảnh

Thời gian theo tốc độ 1×. Mỗi cảnh ≤ 2 chú thích, mỗi chú thích ≤ 20 từ. Cảnh 1–8 dùng bờ minh họa, không có bản đồ. Cảnh 9 có bản đồ Biển Đông nên có quần đảo Hoàng Sa và Trường Sa, nhãn nhỏ cạnh đảo; khi vĩ độ quan trọng thì vẽ vạch vĩ độ.

| # | id | Loại | Giây | Hình và chuyển động | Chữ trên sân khấu (đầy đủ) | Giữ ở tối giản | Điều khiển |
|---|---|---|---|---|---|---|---|
| 1 | `mo-dau` | có giờ | 0–22 | Mặt cắt bờ có đê, cọc đo; nước lên xuống theo triều (tua nhanh 2 ngày); mây bão kéo tới, nước dâng vượt đường triều dự báo; biểu đồ nhỏ góc phải vẽ dần. Từ giây 14: mũi tên gió thổi vào bờ, mặt biển nghiêng (①), rồi vòm nước dưới tâm áp thấp (②) | "Bão tới: nước cao hơn triều dự báo"; "Vì sao? ① Gió dồn nước ② Áp suất thấp hút nước lên" | ① ② | |
| 2 | `hai-khai-niem` | có giờ | 22–46 | Biểu đồ lớn: đường triều (xanh) vẽ trước; đường nước dâng (cam) mọc lên; hai đường cộng thành đường tổng (đỏ); cuối cảnh sóng nhỏ nhấp nhô trên đường tổng, nhãn "sóng: không tính vào nước dâng" `[đối chiếu định nghĩa trong bài giảng]` | "Nước dâng = mực nước đo − triều dự báo"; "Storm tide = triều + nước dâng" | ba nhãn đường | |
| 3 | `gio-don-nuoc` | tự do, `lap: 12` | | Mặt cắt thềm rộng: mũi tên gió theo U; hạt nước lớp mặt chạy vào bờ, hạt lớp đáy chạy ra (dòng quẩn); mặt biển nghiêng tới độ dâng tính sẵn; thước đo ở bờ | "Gió đẩy lớp mặt vào bờ, nước dồn lên"; "Gió gấp đôi: ứng suất gấp 4, nước dâng gần gấp 4" | U, τ, độ dâng | thanh trượt U 0–50 m/s |
| 4 | `do-sau-them` | tự do, `lap: 12` | | Cùng gió 30 m/s, ba địa hình đáy; mặt nước nghiêng theo kết quả mục 3 | "Cùng gió 30 m/s: thềm nông dâng 2,2 m, thềm dốc 0,3 m"; "Nước càng nông, gió càng dồn được nhiều" | độ dâng | chọn 3 địa hình |
| 5 | `ap-suat` | tự do, `lap: 10` | | Mặt cắt qua tâm bão: vòm nước theo phân bố Holland; khí áp kế ở tâm; thước đo vòm | "Áp suất giảm 1 hPa, mặt biển dâng khoảng 1 cm"; "Tâm bão 950 hPa: dâng khoảng 0,6 m" | p_c, độ dâng | thanh trượt p_c 900–1.010 hPa |
| 6 | `gio-va-ap` | tự do, `lap: 8` | | Cột chồng: phần gió (cam), phần áp (xanh), tổng; ba ô chọn thềm | "Thềm nông: gió chiếm phần lớn"; "Biển sâu: áp suất là chính" | hai số, tổng | U, p_c, chọn thềm |
| 7 | `ben-phai-bao` | tự do, `lap: 20` (48 giờ mô hình) | | Nhìn từ trên: bờ thẳng hướng bắc–nam, bão đi về phía tây vào bờ, gió xoáy ngược chiều kim đồng hồ; mặt biển tô màu theo mô hình hai chiều (đỏ dâng, xanh rút); cột dọc bờ; đồng hồ giờ | "Bắc bán cầu: nước dâng cao nhất bên phải đường đi bão"; "Bên trái gió thổi ra khơi, nước rút" | nhãn "phải", "trái", số đỉnh | Bắc bán cầu / Nam bán cầu |
| 8 | `thoi-diem-trieu` | tự do, `lap: 12` | | Biểu đồ 48 giờ: triều, nước dâng dịch theo thanh trượt, đường tổng; vạch đỉnh đê; nước tràn khi vượt | "Cùng nước dâng 2 m: vào lúc triều cường thì tràn đê"; "Vào lúc triều thấp thì mực nước chỉ 0,5 m" | tổng, đỉnh đê | thanh trượt giờ bão vào 0–24 h |
| 9 | `bao-that` | có giờ | 46–74 | Bản đồ Biển Đông; đường đi bão vẽ dần theo giờ; dải màu nước dâng dọc bờ lớn dần theo kết quả SCHISM (hoặc vệt SWOT hiện khi vệ tinh bay qua); nếu bài báo có trạm, biểu đồ nhỏ mực nước | "<Tên bão, năm>: nước dâng lớn nhất <x> m" (chờ số liệu); "Nước dâng cao nhất bên phải đường đi bão" (kiểm theo số liệu) | tên bão, số đỉnh | |

Tổng thời lượng các cảnh có giờ (`thoiLuong`): 74 s (cảnh 1, 2, 9; các cảnh tự do xem theo ý người dạy).

## 7. Nội dung tự học

`ten`: Nước dâng do bão: vì sao bão làm nước biển dâng?  
`moTa` (một câu): Gió dồn nước vào bờ và áp suất thấp ở tâm bão làm mực nước dâng cao; thềm nông và triều cường làm nước dâng nguy hiểm hơn.  
`nguon`: "Nguồn: bài giảng Hải dương học đại cương (TS. Phạm Tiến Đạt, Khoa KTTV&HDH); Pugh & Woodworth (2014); Holland (1980). Mô hình gió dồn nước một chiều, dừng, địa hình minh họa."

### Mục tiêu bài học (`tomTat`)

- **Kiến thức**: Nước dâng do bão là phần mực nước cao hơn triều dự báo khi có bão. Mực nước tổng cộng khi bão (storm tide) bằng triều thiên văn cộng nước dâng. Gió dồn nước vào bờ và áp suất thấp ở tâm bão là hai nguyên nhân chính.
- **Kỹ năng**: Tính phần nước dâng do áp suất từ khí áp tâm bão. Tính ứng suất gió và so sánh phần do gió với phần do áp suất. Xác định đoạn bờ có nước dâng lớn nhất từ đường đi của bão.
- **Ứng dụng**: Đánh giá nguy cơ ngập khi bão đổ bộ vào vùng bờ có thềm nông. Theo dõi giờ bão vào bờ cùng với lịch thủy triều để cảnh báo tràn đê.

### Giải thích từng cảnh

**Cảnh 1 — Mở đầu.** Bình thường mực nước ven bờ lên xuống theo thủy triều và ta dự báo được trước. Khi bão tới gần bờ, mực nước đo được cao hơn hẳn triều dự báo; phần cao hơn đó là nước dâng do bão. Có hai nguyên nhân chính: gió bão đẩy nước dồn vào bờ, và áp suất thấp ở tâm bão làm mặt biển nhô lên.

**Cảnh 2 — Storm surge và storm tide.** Triều dự báo (xanh) và mực nước đo (đỏ) gần như trùng nhau cho tới khi bão vào. Phần mực nước đo vượt lên là nước dâng do bão (storm surge), ở đây khoảng 2 m. Storm tide là mực nước đo tính từ mực nước trung bình, bằng triều cộng nước dâng, khoảng 3,3 m. Sóng vài giây không tính vào nước dâng. (Sửa theo góp ý Duyệt 2 ngày 20/12: hai đường triều dự báo và mực nước đo khác màu, trùng nhau cho tới khi bão vào.)

**Cảnh 3 — Gió dồn nước.** Gió kéo mặt biển bằng ứng suất gió τ = ρ_kk·C_D·U². Nước dồn vào bờ cho tới khi mặt biển nghiêng đủ để cân bằng lực kéo; lớp nước đáy chảy ngược ra khơi. Ứng suất tỉ lệ với bình phương tốc độ gió: gió 20 lên 40 m/s thì τ gấp 4, nước dâng trên thềm nông tăng từ 1,0 m lên 3,7 m.

**Cảnh 4 — Độ sâu của thềm.** Độ nghiêng mặt biển tỉ lệ nghịch với độ sâu: cùng một lực kéo, cột nước mỏng phải nghiêng nhiều hơn mới cân bằng. Với gió 30 m/s, thềm rộng và nông dâng khoảng 2,2 m, thềm hẹp và dốc chỉ 0,3 m, giữa đại dương sâu gần như không dâng.

**Cảnh 5 — Áp suất thấp.** Khí áp giảm 1 hPa thì mặt biển dâng khoảng 1 cm, vì 100 Pa cân bằng với cột nước 0,99 cm. Tâm bão 950 hPa thấp hơn xung quanh 60 hPa nên mặt biển dưới tâm dâng khoảng 0,6 m. Phần này hầu như không phụ thuộc độ sâu nước.

**Cảnh 6 — Gió hay áp suất quan trọng hơn.** Với bão gió 40 m/s, tâm 950 hPa: trên thềm rộng nông, gió dồn 3,7 m còn áp suất chỉ 0,6 m. Ở biển sâu, gió chỉ dồn khoảng 0,1 m nên áp suất là chính. Vì vậy nước dâng lớn nhất ở vùng bờ có thềm rộng, nông.

**Cảnh 7 — Bên phải đường đi bão.** Ở Bắc bán cầu gió bão xoáy ngược chiều kim đồng hồ. Bên phải đường đi, gió thổi vào bờ nên nước dâng cao nhất: trong mô hình là 3,6 m, cách điểm đổ bộ 35 km. Bên trái, gió thổi từ bờ ra khơi nên mực nước hạ khoảng 1,5 m. Ở Nam bán cầu thì ngược lại.

**Cảnh 8 — Thời điểm triều.** Cùng một đợt nước dâng 2 m, nếu bão vào lúc triều cường thì mực nước tổng cộng lên 3,5 m và tràn qua đê cao 3 m. Nếu bão vào lúc triều thấp thì mực nước chỉ khoảng 0,5 m. Vì vậy cảnh báo nước dâng luôn đi kèm lịch thủy triều.

**Cảnh 9 — Một cơn bão thật.** (Viết khi có số liệu.) Nêu tên bão, năm, khí áp tâm, gió mạnh nhất khi vào bờ, trạm đo, đỉnh nước dâng và giờ đỉnh so với giờ triều; chỉ ra trạm nằm bên nào của đường đi bão và thềm ở đó nông hay sâu.

### Câu hỏi tự kiểm tra

**nuoc-dang-do-bao-q1** (nhớ – hiểu). Mực nước tổng cộng khi bão (storm tide) là gì?  
A. Độ cao sóng lớn nhất khi bão vào bờ. B. Triều thiên văn cộng nước dâng do bão. C. Mực nước đo trừ triều dự báo. D. Phần dâng do áp suất thấp ở tâm bão.  
Đáp án: **B**. C là định nghĩa của nước dâng do bão (storm surge), không phải storm tide.

**nuoc-dang-do-bao-q2** (nhớ – hiểu). Cùng một cơn bão, vì sao vùng bờ có thềm rộng và nông bị nước dâng cao hơn vùng thềm hẹp và dốc?  
A. Vì áp suất ở vùng nước nông thấp hơn. B. Vì nước nông ấm hơn nên nở ra. C. Vì cột nước mỏng phải nghiêng nhiều hơn mới cân bằng được lực kéo của gió. D. Vì sóng ở vùng nước nông cao hơn.  
Đáp án: **C**. Độ nghiêng mặt biển do gió tỉ lệ nghịch với độ sâu.

**nuoc-dang-do-bao-q3** (vận dụng). Khí áp môi trường 1.010 hPa, tâm bão 960 hPa. Phần nước dâng do áp suất khoảng bao nhiêu?  
A. 0,05 m. B. 0,5 m. C. 1,0 m. D. 5,0 m.  
Đáp án: **B**. Δp = 50 hPa, mỗi hPa khoảng 1 cm, nên khoảng 0,5 m.

**nuoc-dang-do-bao-q4** (vận dụng). Gió bão tăng từ 20 m/s lên 40 m/s. Ứng suất gió tăng bao nhiêu lần?  
A. 2 lần. B. 4 lần. C. 8 lần. D. 16 lần.  
Đáp án: **B**. τ tỉ lệ với U², (40/20)² = 4.

### Thuật ngữ Việt – Anh (đề xuất, chờ duyệt)

| Tiếng Việt | English |
|---|---|
| nước dâng do bão | storm surge |
| mực nước tổng cộng khi bão `[đối chiếu tên trong bài giảng]` | storm tide |
| triều thiên văn | astronomical tide |
| ứng suất gió | wind stress |
| gió dồn nước | wind setup |
| hiệu ứng khí áp nghịch `[đối chiếu tên trong bài giảng]` | inverse barometer effect |
| thềm lục địa | continental shelf |
| nước rút (nước dâng âm) | negative surge, set-down |
| nước dâng do sóng (ngoài phạm vi) | wave setup |
| đỉnh đê | dike crest |

## 7b. Nguồn và bản quyền

| Nội dung | Nguồn đầy đủ | Xử lý |
|---|---|---|
| Định nghĩa, tên gọi, các số trên màn | bài giảng của chủ bài (chưa có) | đối chiếu khi chủ bài gửi |
| 0,99 cm/hPa | công thức cân bằng tĩnh; Pugh, D. & Woodworth, P. (2014), *Sea-Level Science*, Cambridge University Press | tính lại; chưa xác minh trang |
| C_D = 2,5 × 10⁻³ | Garratt (1977), *Mon. Wea. Rev.* 105: 915–929; Powell và nnk. (2003), *Nature* 422: 279–283 | `[CẦN NGUỒN]`, chưa xác minh |
| Phân bố khí áp bão | Holland (1980), *Mon. Wea. Rev.* 108: 1212–1218 | chưa xác minh |
| Hình | vẽ bằng mã | không dùng hình từ sách |

## 8. Checklist nghiệm thu

1. `animations/nuoc-dang-do-bao/index.html` ≤ 500 KB; 0 request ra ngoài; 0 lỗi console ở 3 khung.
2. Cảnh 3: U = 30 → "2,70 N/m²" và "2,20 m"; U = 40 → "4,80 N/m²" và "3,69 m".
3. Cảnh 4: 2,20 m / 0,30 m / 0,05 m. Cảnh 5: p_c = 950 → "0,60 m"; 920 → "0,90 m".
4. Cảnh 6: U 40, 950 hPa, thềm rộng → cột 3,69 + 0,60 m; biển sâu → 0,10 + 0,60 m.
5. Cảnh 7: gió quay ngược chiều kim đồng hồ; lúc đổ bộ cực đại ≈ 3,6 m bên phải, nước rút ≈ 1,5 m bên trái; nút Nam bán cầu đổi bên; trường mực nước lấy từ kết quả mô hình, không vẽ tay.
6. Cảnh 8: trùng triều cường → 3,5 m, vượt vạch đê 3,0 m; trùng triều thấp → 0,5 m. Đường tổng = triều + nước dâng tại mọi giờ.
7. Khung 390×844: chế độ Tự học; sân khấu không trống; nút, thanh trượt cao ≥ 44 px.
8. Tua tới giây X, tua đi nơi khác, quay lại X: hai ảnh giống nhau (`ve(t)` thuần).
9. Quét bản phát hành: không có tên gọi bị cấm; chú thích ≥ 36 px, nhãn ≥ 30 px; Giải thích ≤ 67 tiếng; chú thích ≤ 2 dòng.
10. Cảnh 9: Hoàng Sa, Trường Sa có chấm đúng tọa độ và nhãn nhỏ; số trên màn khớp số liệu bài báo; dòng nguồn có tác giả, năm, DOI.

## 9. Ngoài phạm vi

- Nước dâng do sóng (wave setup), sóng tràn đê, mô hình số dự báo (SCHISM, ROMS), ngập lụt trên đất liền.
- Cộng hưởng khi bão di chuyển nhanh, sóng tự do sau bão, dòng ven bờ do bão, hình dạng vịnh hình phễu.
- Cảnh 9 không dựng cho tới khi chủ bài chọn cơn bão và gửi số liệu.

## Câu hỏi cho chủ bài

1. Bài giảng nước dâng là bài số mấy, và anh gửi file để em đối chiếu định nghĩa, tên gọi và số liệu? — *Đề xuất:* giữ số tính lại ở mục 3 cho tới khi có bài giảng.
2. Cảnh 9: chủ bài gửi kết quả bài báo mới nhất dùng SCHISM hoặc SWOT (20/12). Anh gửi file số liệu hay chỉ hình của bài báo? — *Đề xuất:* file số liệu để vẽ lại; nếu chỉ có hình thì em đọc số từ hình, vẽ lại bằng mã và ghi nguồn.
3. Tên tiếng Việt cho storm tide và inverse barometer effect anh dùng trong bài giảng? — *Đề xuất:* "mực nước tổng cộng khi bão", "hiệu ứng khí áp nghịch".
4. Khí áp môi trường 1.010 hPa và C_D = 2,5 × 10⁻³ giữ không đổi có được không? — *Đề xuất:* dùng hai giá trị này; ghi trong dòng nguồn.
5. Sóng có tính vào storm surge theo định nghĩa của anh không? — *Đề xuất:* không (cảnh 2 ghi "sóng: không tính vào nước dâng").
