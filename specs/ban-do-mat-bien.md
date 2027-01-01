# ban-do-mat-bien — Bản đồ nhiệt độ, độ muối, mật độ mặt biển

> **Trạng thái: đã dựng, chủ bài duyệt gộp (Duyệt 2) ngày 1/1/2027.** Duyệt 1: chủ bài duyệt kịch bản ngày 1/1/2027 ("Duyệt cả hai"). Những chỗ khác kịch bản ghi ở mục 10.

## 1. Định danh

| Mục | Giá trị |
|---|---|
| Phiếu yêu cầu | yêu cầu của chủ bài trong kênh dự án ngày 1/1/2027 ("Làm tiếp tập 3 đi", "Bài 3 hải dương"); chủ bài: Phạm Tiến Đạt |
| Học phần · Bài | Hải dương học đại cương · Bài 3 (bài B trong ba bài A, B, C) |
| Đối tượng | sinh viên năm 1; chưa cần học bài nào trước |
| Tầng | T2 (2D, ≤ 500 KB) |
| Ý tưởng xuyên suốt | "Mặt Trời quyết định bản đồ nhiệt độ, mưa và bốc hơi quyết định bản đồ độ muối; ghép hai bản đồ lại thì biết nước mặt ở đâu nặng, ở đâu nhẹ." |
| Ảnh bìa | đề xuất: ảnh do chủ bài tạo theo prompt, như các bài trước; dự phòng: cảnh 4, giây 36 (chấm Argo đang phủ dần) |

Mục tiêu học tập:
1. **Mô tả** nhiệt độ, độ muối, mật độ mặt biển thay đổi ra sao theo vĩ độ và theo mùa.
2. **Giải thích** vì sao hai bờ đại dương ở cùng vĩ độ có nhiệt độ khác nhau, hai biển ở cùng vĩ độ có độ muối khác nhau.
3. **Nhận xét** nhiệt độ và độ muối mặt Biển Đông trong tháng 1 và tháng 8.
4. **Tính** mức tăng độ muối do bốc hơi và so sánh mật độ của hai khối nước mặt.

### Câu ôn thi nằm ở cảnh nào

Bài 3 tách thành ba bài: A (theo độ sâu, đã lên trang ngày 31/12/2026), B (bản đồ mặt biển), C (tính chất của nước, khí hậu, thành phần muối).

| Câu | Chủ đề | Nằm ở đâu |
|---|---|---|
| 5 | Phân bố nhiệt độ mặt biển | Cảnh 1, 2, 3, 7 |
| 6 | Phân bố độ muối mặt biển | Cảnh 4, 5, 6, 7 |
| 8 | Phân bố mật độ mặt biển | Cảnh 8 |

## 2. Đối chiếu phiếu

| Mục phiếu | Có / Thiếu | Ghi chú |
|---|---|---|
| 1 Học phần, bài, sinh viên năm mấy | Có | HDHDC, Bài 3, năm 1 |
| 2 Khái niệm một câu; điều sinh viên phải hiểu | đề xuất, chờ duyệt | mục 1 |
| 3 Các cảnh mong muốn | đề xuất, chờ duyệt | 8 cảnh ở mục 6: nhiệt độ (1–3) → độ muối (4–6) → Biển Đông (7) → mật độ (8) |
| 4 Tài liệu gốc | Có | bài giảng HDHDC Bài 3 (72 trang) và đề cương ôn thi HDHDC 2026 của chủ bài |
| 5 Hiểu sai thường gặp | đề xuất, chờ duyệt | mỗi cảnh sửa một hiểu sai, ghi ở mục 6 |
| Thuật ngữ Việt – Anh | đề xuất, chờ duyệt | bảng cuối mục 7, dùng chữ theo giáo trình |

## 3. Số liệu và kiểm tra khoa học

Mọi số dưới đây in ra từ `specs/ban-do-mat-bien-so-lieu.py` (chạy lại ngày 1/1/2027); dữ liệu do `specs/ban-do-mat-bien-du-lieu.py` tải về và rút gọn từ các kho công khai. Mật độ tính bằng TEOS-10.

| Cảnh | Số dùng trong bài | Nguồn và cách tính |
|---|---|---|
| 1 | Trung bình theo vĩ độ: 28,2 °C ở khoảng 6°N, 27,5 °C ở xích đạo, 27,3 °C ở 15°N, 22,3 °C ở 30°N, 11,0 °C ở 45°N, 5,9 °C ở 60°N, 0,9 °C ở 60°S. Nắng biển nhận: 232 W/m² ở xích đạo, 191 ở 30°N, 90 ở 60°N. Vùng trên 28 °C chiếm 14% mặt đại dương mở. | OISST v2.1, 1991–2020. Nắng biển nhận: bức xạ Mặt Trời còn lại sau phản xạ, ERA5, 1991–2020. |
| 2 | Biên độ năm trung bình: 2,3 °C trong khoảng 10°S–10°N; 3,7 °C ở 15–25°N; 9,2 °C ở 30–45°N; 5,2 °C ở 30–45°S; 2,7 °C ở 50–60°S. Bốn chấm: biển Nhật Bản 10,2 → 25,4 °C; xích đạo 160°E 29,2 → 29,6; Nam đại dương 55°S 4,2 → 6,4; bắc Biển Đông 23,8 → 29,3. | OISST v2.1, trung bình từng tháng 1991–2020, lưới 0,25°. |
| 3 | 20°S: 25,7 °C (155–165°E) và 19,8 °C (80–72°W). Xích đạo: 29,5 °C (150–165°E) và 24,2 °C (110–90°W). 25°N: 25,8 °C (123–130°E) và 20,7 °C (118–113°W). | OISST v2.1, trung bình năm 1991–2020. Hướng hải lưu vẽ tượng trưng, theo bài Hải lưu mặt. |
| 4 | Trung bình theo vĩ độ: 35,72 ở 24,5°S; 34,27 ở 7,5°N; 35,67 ở 24,5°N. Cao nhất ở đại dương mở: 37,5 (24,5°N, 40,5°W). Bắc Thái Bình Dương, 50°N 150°W: 32,5. Chín phần mười mặt đại dương mở có độ muối từ 32,6 tới 36,5; trung bình 34,6. | 276.005 profile Argo, 2005–2022, lớp 0–15 m; thêm World Ocean Database ở ô có ít hơn 12 profile. Đối chiếu WOA23: mục 3. |
| 5 | 6,5°N: mưa 2,85 m, bốc hơi 1,56 m mỗi năm. 22,5°N: 0,75 và 1,76 m. 19,5°S: 0,78 và 1,86 m. Bốc hơi trừ mưa lớn nhất: 1,07 m ở 19,5°S, 1,01 m ở 23,5°N; nhỏ nhất: −1,30 m ở 6,5°N. Hệ số tương quan với độ muối theo vĩ độ: 0,85. | ERA5, 1991–2020, trung bình trên đại dương mở. Nơi mặn nhất lệch về phía cực do vận chuyển Ekman: Gordon và nnk. (2015), doi:10.5670/oceanog.2015.02. |
| 6 | Biển Ả Rập: độ muối 36,38; mưa 0,38 m; bốc hơi 1,70 m. Vịnh Bengal: 32,04; 2,08; 1,62; nước sông 2.950 km³ mỗi năm. Bắc Đại Tây Dương (50–60°N): 35,02; 1,40; 0,96. Bắc Thái Bình Dương: 32,27; 1,13; 0,54. Địa Trung Hải phía đông: 39,14; 0,32; 1,32. Biển Đen: 18,25; 0,49; 0,90; nước sông khoảng 350 km³. | ERA5; Argo và WOD. Nước sông vịnh Bengal: Sengupta và nnk. (2006), doi:10.1029/2006GL027573. Biển Đen: Ünlüata và nnk. (1990). Bắc Đại Tây Dương mặn hơn vì hải lưu mang nước mặn từ phía nam lên: Ferreira và nnk. (2018), doi:10.1146/annurev-earth-082517-010045. |
| 7 | Vịnh Bắc Bộ (20,4°N, 107,6°E): tháng 1 20,8 °C, tháng 8 29,4 °C, biên độ 9,2 °C. Ngoài khơi Cà Mau (8,2°N, 105,6°E): 25,7; 28,8; 4,3 °C. Hoàng Sa: 24,7 và 29,0 °C. Trường Sa: 27,0 và 28,7 °C. Nước trồi 11,4°N tháng 8: 27,6 °C sát bờ, 28,5 °C ngoài khơi. Độ muối từ tháng 1–3 tới tháng 7–9: ngoài cửa Mê Công 33,5 → 32,4; vịnh Bắc Bộ 32,9 → 32,1; giữa Biển Đông 33,4 → 33,6. | OISST v2.1 và gió 10 m ERA5, 1991–2020. Độ muối: 31.854 số đo Argo và WOD, 1960–2022, lưới 0,5°, gộp ba tháng trượt. |
| 8 | σ₀ trung bình theo vĩ độ: 21,8 ở 6,5°N; 23,9 ở 25°N; 25,3 ở 40°N; 26,5 ở 60°N; 27,2 ở 60°S. Từ 5°N tới 60°N tăng 4,6; riêng nhiệt độ +5,2; riêng độ muối −0,5. Nơi mặn nhất Đại Tây Dương: độ muối 37,5, σ₀ 25,3; phía nam Greenland: 34,7 và 27,3. Tháng 2: biển Labrador 27,7; biển Greenland 28,0; tây Địa Trung Hải 28,7 (độ muối 38,0, nhiệt độ 13,4 °C). | Tính bằng TEOS-10 từ bản đồ nhiệt độ và độ muối của các cảnh trước. Hai phần góp cộng lại lệch khoảng 0,1 vì mật độ không thay đổi theo đường thẳng. |

### Đối chiếu

Bản đồ độ muối tự dựng từ Argo và WOD, vì WOA23 không tải được từ máy dựng. So với số trung bình WOA23 theo dải 5° vĩ độ trong giáo trình: từ 57,5°S tới 42,5°N lệch không quá 0,15; từ 47,5°N tới 62,5°N bài cao hơn 0,2–0,45, chủ yếu vì hai bên tính khác nhau ở vùng ven bờ và biển kín. Cỡ lệch này nhỏ so với khoảng 32–37,5 của thang màu, nên bài B **không cần** tệp nào từ máy của chủ bài.

### So với bài giảng

| Slide | Bài giảng ghi | Tính lại | Cách dùng trong bài |
|---|---|---|---|
| Slide 44 | Bốc hơi trừ mưa lớn nhất ở khoảng 25° | Lớn nhất ở 19,5°S và 23,5°N; độ muối lớn nhất ở 24,5°. Mưa nhiều nhất ở 6,5°N, không ở xích đạo | Bài dùng số tính lại và giải thích vì sao lệch nhau vài độ |
| Slide 33 | Nhiệt độ vùng nhiệt đới thay đổi dưới 2 °C trong năm | Trung bình 2,3 °C trong khoảng 10°S–10°N; phía tây Thái Bình Dương chỉ 0,4 °C | Bài ghi 2,3 °C ở bảng số, dùng chấm 0,4 °C để minh họa |
| Slide 34 | Vùng nước trồi lạnh hơn xung quanh 2–4 °C | Trung bình tháng 8, lưới 0,25°: khoảng 1 °C. Từng đợt nước trồi mạnh có thể chênh nhiều hơn | Bài ghi "khoảng 1 °C, trung bình tháng" |
| Slide 34 và 48 | Mùa đông, bắc và nam Biển Đông chênh gần 8 °C | Trung bình vùng trong tháng 1: bắc vịnh Bắc Bộ 20,3 °C, nam Biển Đông (2–7°N) 26,9 °C, chênh 6,6 °C. Hai điểm trong bài: 20,8 và 25,7 °C | Bài ghi số của từng điểm |
| Slide 45 | Độ muối trung bình 34,83 | Trung bình mặt đại dương mở: 34,64 | Bài ghi 34,6 và nói rõ là ở mặt biển |
| Slide 43, 61 | Độ muối cao nhất 37,5; σ₀ từ 22 tới 26–28 | Tính lại khớp | Giữ |

Không có số nào ở trạng thái `[CẦN NGUỒN]`.

Giới hạn cần ghi trên hình hoặc ở dòng ghi chú:
- Cảnh 1, 2, 3: trung bình 30 năm, lấy 3 ngày mỗi tháng. Nhiệt độ của riêng một năm có thể lệch khỏi trung bình, nhiều nhất ở phía đông xích đạo Thái Bình Dương khi có El Niño.
- Cảnh 4: phía bắc 65°N và trong vịnh Hudson ít số đo, tô màu nhạt hơn và không đọc số.
- Cảnh 5: mưa và bốc hơi của ERA5 là số tính từ mô hình có đồng hóa số đo, không phải số đo trực tiếp. Cộng cả đại dương, bốc hơi nhiều hơn mưa 0,1 m mỗi năm, phần chênh do sông bù lại.
- Cảnh 7: lưới 0,5° nên không thấy vùng nước nhạt sát cửa sông; độ muối ở đó còn thấp hơn số trong bài nhiều.
- Cảnh 8: bản đồ là trung bình năm. Nước chìm sâu xảy ra vào cuối mùa đông, nên phần chữ ghi riêng số tháng 2.

## 4. Danh sách việc

| ID | Loại | Vị trí | Mô tả | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| S-01 | Khoa học | `src/ban-do-mat-bien/du-lieu.js` | sinh dữ liệu từ hai script số liệu: nhiệt độ 12 tháng, độ muối, mật độ (lưới 2°, 8 bit), đường theo vĩ độ, ba cặp biển, Biển Đông 0,5° × 12 tháng, gió | đọc lại đúng các số ở mục 3; tổng dữ liệu ≤ 260 KB |
| S-02 | Khoa học | `mo-hinh.js` | σ₀ từ nhiệt độ và độ muối; trường "chỉ nhiệt độ", "chỉ độ muối" | 4,6; 5,2; −0,5 kg/m³ |
| S-03 | Dựng cảnh | Cảnh 1 | Mặt biển ấm nhất ở đâu? | số và chữ như mục 6; chạy theo giây 0–22 |
| S-04 | Dựng cảnh, điều khiển | Cảnh 2 | Mùa nào ấm, mùa nào lạnh? | số và chữ như mục 6; Thanh trượt tháng 1–12, mặc định tháng 8. Nút bật, tắt bản đồ biên độ năm. |
| S-05 | Dựng cảnh, điều khiển | Cảnh 3 | Cùng vĩ độ, hai bờ khác nhau | số và chữ như mục 6; Chọn vĩ độ: 25°N, xích đạo, 20°S; mặc định 20°S. |
| S-06 | Dựng cảnh | Cảnh 4 | Mặt biển mặn nhất ở đâu? | số và chữ như mục 6; chạy theo giây 22–46 |
| S-07 | Dựng cảnh, điều khiển | Cảnh 5 | Mưa và bốc hơi quyết định độ muối | số và chữ như mục 6; Thanh trượt vĩ độ từ 60°S tới 60°N, bước 2,5°, mặc định 7,5°N. |
| S-08 | Dựng cảnh, điều khiển | Cảnh 6 | Cùng vĩ độ mà mặn nhạt khác nhau | số và chữ như mục 6; Chọn cặp biển: biển Ả Rập và vịnh Bengal (mặc định); Bắc Đại Tây Dương và Bắc Thái Bình Dương; Địa Trung Hải và Biển Đen. |
| S-09 | Dựng cảnh, điều khiển | Cảnh 7 | Biển Đông trong bản đồ chung | số và chữ như mục 6; Thanh trượt tháng 1–12, mặc định tháng 8. Chọn lớp bản đồ: nhiệt độ (mặc định), độ muối. |
| S-10 | Dựng cảnh, điều khiển | Cảnh 8 | Nước mặt nặng nhất ở đâu? | số và chữ như mục 6; Chọn cho thay đổi: cả hai (mặc định), chỉ nhiệt độ, chỉ độ muối. |
| S-11 | Mức nhãn | Mọi cảnh | tối giản và tắt chữ theo cột "Giữ ở mức tối giản" ở mục 6 | ảnh 390×844 |
| S-12 | Nội dung tự học | `noidung/ban-do-mat-bien.json` và bản tiếng Anh | mục 7 | ≤ 67 tiếng mỗi đoạn; đúng 4 câu |
| S-13 | Trang chủ | `noidung/ban-do-mat-bien.json` | `hocPhan`, `bai` "Bài 3", `tags`: nhiệt độ mặt biển, độ muối, mật độ, mưa, bốc hơi, nước trồi, Argo, Biển Đông | bài hiện ở chủ đề Tính chất nước biển |
| S-14 | Liên kết | trong lời giải thích | cảnh 3, 5, 8: dẫn sang Hải lưu mặt (bờ tây, bờ đông), Vận chuyển Ekman (nước trồi, nước mặt bị đẩy về phía cực), Dòng chảy biển sâu (nước nặng chìm), Nhiệt độ, độ muối, mật độ theo độ sâu (bài A) | liên kết mở đúng bài |

## 5. Phân tầng: **T2** · khối lượng **L**

- 2D đủ vì nội dung nằm trên bản đồ.
- 8 cảnh, phần lớn dung lượng là dữ liệu bản đồ. Ước tính: khung 96 KB, đường bờ 1:10 triệu Biển Đông dùng lại 40 KB, dữ liệu 260 KB, mã cảnh 60 KB; tổng khoảng 460 KB.

## 6. Kịch bản cảnh

Cảnh có giờ: 1, 4, tổng `thoiLuong` 46 s. Cảnh tự do: 2, 3, 5, 6, 7, 8.

| # | id | Loại | Giây | Hình và chuyển động | Chữ trên sân khấu (mức đầy đủ) | Giữ ở mức tối giản | Điều khiển |
|---|---|---|---|---|---|---|---|
| 1 | `nhiet-do` | có giờ | 0–22 | Bản đồ thế giới để trống. Một vạch sáng quét từ Nam Cực lên Bắc Cực, quét tới đâu màu nhiệt độ hiện ra tới đó. Bên phải, đường nhiệt độ trung bình theo vĩ độ vẽ cùng lúc, cạnh đường nắng mà biển nhận được. Vạch dừng 2 giây ở xích đạo để thầy hỏi lớp: đây có phải nơi ấm nhất không? | Ấm nhất ở khoảng 6°N, không phải đúng xích đạo<br>Đường 28 °C khoanh vùng nước ấm nhất<br>Từ 5°N tới 15°N chỉ lạnh đi 1 °C; từ 30°N tới 45°N lạnh đi 11 °C | bản đồ màu, thang màu, chấm nơi ấm nhất, nhãn hai quần đảo | Không. Cảnh chạy theo giây. |
| 2 | `theo-mua` | tự do, lap 12 | tự do | Bản đồ nhiệt độ chạy qua 12 tháng, đường 28 °C dồn xuống nam trong tháng 2, lên bắc trong tháng 8. Bốn chấm trên bản đồ có bốn đường nhiệt độ năm ở dưới, chấm tháng chạy trên từng đường. Nút "biên độ năm" đổi bản đồ sang màu chênh lệch giữa tháng ấm nhất và tháng lạnh nhất, như hình phác thảo. | Xích đạo gần như không có mùa, vĩ độ trung bình thay đổi nhiều nhất<br>Đường 28 °C tháng 2 và tháng 8<br>Biên độ năm: 30–45°N 9,2 °C; 30–45°S 5,2 °C | tên tháng, đường 28 °C, biên độ của bốn chấm, nhãn hai quần đảo | Thanh trượt tháng 1–12, mặc định tháng 8. Nút bật, tắt bản đồ biên độ năm. |
| 3 | `hai-bo` | tự do, lap 10 | tự do | Bản đồ tô màu chỗ ấm hơn, chỗ lạnh hơn trung bình của cả vĩ độ. Một vạch ngang nằm ở vĩ độ đang chọn; hai khung vuông ở hai bờ Thái Bình Dương hiện nhiệt độ. Mũi tên hải lưu chạy dọc bờ: cam mang nước ấm đi về phía cực, xanh mang nước lạnh về phía xích đạo. | Ở 20°S, bờ tây Nam Mỹ lạnh hơn biển phía đông Úc gần 6 °C<br>Hải lưu ấm; hải lưu lạnh, nước trồi<br>Trên 45°N thì ngược lại: bờ đông Đại Tây Dương ấm hơn | vĩ độ đang chọn, hai khung, hai số nhiệt độ, nhãn hai quần đảo | Chọn vĩ độ: 25°N, xích đạo, 20°S; mặc định 20°S. |
| 4 | `do-muoi` | có giờ | 22–46 | Bản đồ trống, chưa có màu. Từ năm 2005 tới 2022, mỗi lần một phao Argo nổi lên thì thêm một chấm màu theo độ muối. Chấm dày dần; tới giây 38 các chấm hòa thành bản đồ liền. Bên phải là đường độ muối theo vĩ độ với hai đỉnh và một chỗ lõm. | Mặn nhất ở vùng cận nhiệt đới khoảng 25°, không phải ở xích đạo<br>Mỗi chấm là một lần phao Argo nổi lên đo<br>Ba số trên đường vĩ độ: 35,7; 34,3; 35,7 | bản đồ, thang màu, số 37,5 và 34,3, nhãn hai quần đảo | Không. Cảnh chạy theo giây. |
| 5 | `mua-boc-hoi` | tự do, lap 8 | tự do | Một dải biển trải từ 60°S tới 65°N. Mây to nhỏ và hạt mưa dày thưa theo lượng mưa, mũi tên cam bốc lên cao thấp theo lượng bốc hơi; màu nước theo độ muối. Bên dưới là hai đường mưa, bốc hơi và đường độ muối. Vạch dọc đi theo vĩ độ đang chọn. | Mưa nhiều hơn bốc hơi thì biển nhạt; bốc hơi nhiều hơn thì biển mặn<br>Ở vĩ độ đang chọn: mưa và bốc hơi bao nhiêu mét mỗi năm<br>Bốc hơi trội nhất ở 20–23°, mặn nhất ở 25° | vĩ độ đang chọn, hai số mưa và bốc hơi, đường độ muối | Thanh trượt vĩ độ từ 60°S tới 60°N, bước 2,5°, mặc định 7,5°N. |
| 6 | `hai-cap-bien` | tự do, lap 8 | tự do | Bản đồ phóng to cặp biển đang chọn, màu theo độ muối. Bên dưới mỗi biển có ba mũi tên vẽ theo tỉ lệ: mưa đi xuống, bốc hơi đi lên, nước sông chảy vào. Đổi cặp thì bản đồ trượt tới vùng mới, mũi tên dài ngắn lại. | Biển Ả Rập mất nước ngọt, vịnh Bengal nhận thêm nước ngọt<br>Độ muối 36,4 và 32,0<br>Mưa, bốc hơi (mét mỗi năm), nước sông (km³ mỗi năm) | tên hai biển, hai độ muối, ba mũi tên của mỗi biển | Chọn cặp biển: biển Ả Rập và vịnh Bengal (mặc định); Bắc Đại Tây Dương và Bắc Thái Bình Dương; Địa Trung Hải và Biển Đen. |
| 7 | `bien-dong` | tự do, lap 12 | tự do | Hai bản đồ Biển Đông đứng cạnh nhau, đường bờ 1:10 triệu. Bản đồ trái giữ tháng 1, bản đồ phải theo tháng đang chọn. Mũi tên gió chạy theo gió thật của tháng. Chọn "độ muối" thì hai bản đồ đổi sang màu độ muối, vùng nước nhạt trước cửa Mê Công loang ra trong mùa mưa. Cả hai bản đồ có nhãn Quần đảo Hoàng Sa (Việt Nam), Quần đảo Trường Sa (Việt Nam). | Mùa đông bắc lạnh nam ấm, mùa hè gần như ấm đều<br>Vịnh Bắc Bộ, ngoài khơi Cà Mau: nhiệt độ tháng đang chọn<br>Độ muối ngoài cửa Mê Công: 33,5 → 32,4 | tên tháng, hai số nhiệt độ, nhãn hai quần đảo ở cả hai bản đồ | Thanh trượt tháng 1–12, mặc định tháng 8. Chọn lớp bản đồ: nhiệt độ (mặc định), độ muối. |
| 8 | `mat-do` | tự do, lap 10 | tự do | Hai bản đồ nhỏ nhiệt độ và độ muối trượt vào nhau thành bản đồ mật độ. Chọn "chỉ nhiệt độ" hay "chỉ độ muối" thì bản đồ tính lại với yếu tố kia giữ nguyên như ở 7,5°N. Đường bên phải so ba trường hợp theo vĩ độ. | Nặng nhất ở vĩ độ cao, nơi nước lạnh; không phải nơi mặn nhất<br>Nơi mặn nhất Đại Tây Dương: σ₀ 25,3; phía nam Greenland: 27,3<br>Từ 5°N tới 60°N: nhiệt độ làm tăng 5,2, độ muối làm giảm 0,5 kg/m³ | bản đồ, thang màu, ba đường theo vĩ độ, nhãn hai quần đảo | Chọn cho thay đổi: cả hai (mặc định), chỉ nhiệt độ, chỉ độ muối. |

Hiểu sai mà mỗi cảnh sửa:

1. Đúng xích đạo là nơi mặt biển ấm nhất.
2. Vùng nhiệt đới nóng nhất nên nhiệt độ mặt biển ở đó thay đổi nhiều nhất trong năm.
3. Cùng vĩ độ thì nhiệt độ mặt biển như nhau.
4. Xích đạo nóng, nước bốc hơi nhiều nên ở đó mặn nhất.
5. Nơi bốc hơi nhiều nhất luôn là nơi mặn nhất. Phải so bốc hơi với mưa.
6. Độ muối chỉ phụ thuộc vĩ độ.
7. Biển Đông ở vùng nhiệt đới nên quanh năm đâu cũng ấm như nhau.
8. Nước mặn nhất là nước nặng nhất.

## 7. Nội dung tự học

`ten`: Bản đồ nhiệt độ, độ muối, mật độ mặt biển  
`moTa`: Vì sao mặt biển chỗ ấm chỗ lạnh, chỗ mặn chỗ nhạt, và nước mặt nặng nhất nằm ở đâu.  
`nguon`: "Nguồn: bài giảng HDHDC Bài 3 (Phạm Tiến Đạt); OISST v2.1 (NOAA); Argo, doi:10.17882/42182; World Ocean Database (NOAA); ERA5; TEOS-10; Gordon và nnk. (2015), doi:10.5670/oceanog.2015.02; Sengupta và nnk. (2006), doi:10.1029/2006GL027573; Natural Earth."

### Mục tiêu bài học (`tomTat`)

- **Kiến thức**: Mặt biển ấm nhất ở khoảng 6°N và lạnh dần về hai cực. · Mặt biển mặn nhất ở khoảng 25°, nơi bốc hơi nhiều hơn mưa. · Hải lưu, nước trồi và nước sông làm hai nơi cùng vĩ độ khác nhau. · Nước mặt nặng nhất ở vĩ độ cao vì lạnh.
- **Kỹ năng**: Đọc bản đồ nhiệt độ, độ muối, mật độ mặt biển. · So mưa với bốc hơi để đoán mặt biển mặn hay nhạt. · Tách phần của nhiệt độ và phần của độ muối trong mật độ.
- **Ứng dụng**: Nhận xét nhiệt độ và độ muối Biển Đông theo mùa. · Giải thích vì sao nước chìm xuống sâu ở Bắc Đại Tây Dương mà không chìm ở Bắc Thái Bình Dương.

### Giải thích từng cảnh

**Cảnh 1 — Mặt biển ấm nhất ở đâu?** Ở gần xích đạo, Mặt Trời chiếu gần như thẳng đứng nên nước mặt ấm; càng về hai cực nắng càng xiên, nước càng lạnh. Nơi ấm nhất là khoảng 6°N, 28,2 °C, vì dọc xích đạo có nước lạnh từ dưới trồi lên. Từ 5°N tới 15°N nước chỉ lạnh đi 1 °C, từ 30°N tới 45°N lạnh đi 11 °C.

**Cảnh 2 — Mùa nào ấm, mùa nào lạnh?** Ở xích đạo, nắng quanh năm gần như nhau nên nước mặt ít thay đổi, có nơi chỉ 0,4 °C. Ở 30–45°N, biên độ năm trung bình 9,2 °C, lớn nhất ở phía tây đại dương, nơi mùa đông gió thổi khí lạnh từ lục địa ra: biển Nhật Bản từ 10,2 lên 25,4 °C. Bán cầu Nam nhiều biển hơn nên biên độ nhỏ hơn.

**Cảnh 3 — Cùng vĩ độ, hai bờ khác nhau.** Ở 20°S, biển phía đông Úc ấm 25,7 °C, còn ngoài khơi bắc Chile chỉ 19,8 °C. Ở phía tây đại dương, hải lưu mang nước ấm từ xích đạo về; ở phía đông, hải lưu mang nước lạnh từ vĩ độ cao tới, lại có nước trồi. Dọc xích đạo, gió Tín phong dồn nước ấm về phía tây, tạo thành bể nước ấm.

**Cảnh 4 — Mặt biển mặn nhất ở đâu?** Mỗi chấm là độ muối do một phao Argo đo khi nổi lên mặt biển. Hàng trăm nghìn chấm ghép lại thành bản đồ. Mặn nhất là vùng cận nhiệt đới, khoảng 25° ở cả hai bán cầu; giữa Bắc Đại Tây Dương độ muối lên tới 37,5. Gần xích đạo nhạt hơn, trung bình 34,3. Bắc Thái Bình Dương còn nhạt hơn nữa, khoảng 32,5.

**Cảnh 5 — Mưa và bốc hơi quyết định độ muối.** Mưa thêm nước ngọt; bốc hơi lấy nước đi, để muối lại. Ở 6,5°N mỗi năm mưa 2,9 m, bốc hơi 1,6 m nên mặt biển nhạt. Ở 22,5°N mưa chỉ 0,8 m, bốc hơi 1,8 m nên mặt biển mặn. Nơi mặn nhất lệch thêm vài độ về phía cực, vì gió Tín phong đẩy nước mặt theo hướng đó.

**Cảnh 6 — Cùng vĩ độ mà mặn nhạt khác nhau.** Hai biển nằm hai bên Ấn Độ, cùng vĩ độ, nhưng biển Ả Rập có độ muối 36,4 còn vịnh Bengal chỉ 32,0. Mỗi năm biển Ả Rập mưa 0,4 m mà bốc hơi 1,7 m. Vịnh Bengal mưa 2,1 m, lại nhận gần 3.000 km³ nước sông. Mưa, bốc hơi, nước sông và hải lưu cùng quyết định độ muối.

| Biển | Độ muối | Mưa (m) | Bốc hơi (m) | Vì sao mặn, nhạt |
|---|---|---|---|---|
| Biển Ả Rập | 36,4 | 0,4 | 1,7 | ít mưa, ít sông |
| Vịnh Bengal | 32,0 | 2,1 | 1,6 | mưa nhiều, sông lớn |
| Bắc Đại Tây Dương | 35,0 | 1,4 | 1,0 | hải lưu mang nước mặn tới |
| Bắc Thái Bình Dương | 32,3 | 1,1 | 0,5 | mưa nhiều hơn bốc hơi |
| Địa Trung Hải phía đông | 39,1 | 0,3 | 1,3 | bốc hơi mạnh, gần như kín |
| Biển Đen | 18,2 | 0,5 | 0,9 | sông lớn, gần như kín |

**Cảnh 7 — Biển Đông trong bản đồ chung.** Tháng 1, gió mùa Đông Bắc mang khí lạnh xuống, vịnh Bắc Bộ còn 20,8 °C, trong khi ngoài khơi Cà Mau vẫn 25,7 °C. Tháng 8, hầu hết Biển Đông ấm 28–29 °C; riêng sát bờ Nam Trung Bộ mát hơn khoảng 1 °C nhờ nước trồi. Mùa mưa, nước sông Mê Công làm độ muối ngoài cửa sông giảm từ 33,5 xuống 32,4.

**Cảnh 8 — Nước mặt nặng nhất ở đâu?** Nước nhẹ nhất ở khoảng 6°N, nơi vừa ấm vừa nhạt. Càng về phía cực nước càng nặng vì lạnh: từ 5°N tới 60°N mật độ tăng 4,6 kg/m³, dù độ muối giảm. Nơi mặn nhất Đại Tây Dương có σ₀ 25,3; phía nam Greenland nhạt hơn nhưng lạnh, σ₀ tới 27,3. Mùa đông, nước mặt ở vùng đó đủ nặng để chìm sâu.

### Câu hỏi tự kiểm tra

**ban-do-mat-bien-q1** (nhớ – hiểu). Tính trung bình theo vĩ độ, mặt biển ấm nhất ở đâu, vì sao?  
A. Ở xích đạo, vì Mặt Trời luôn chiếu thẳng đứng. B. Ở khoảng 6°N, vì dọc xích đạo có nước lạnh trồi lên. C. Ở 25°N, vì ít mây nhất. D. Ở 20°S, vì bán cầu Nam nhiều biển hơn.  
Đáp án: **B**. Ở khoảng 6°N là 28,2 °C, ở xích đạo là 27,5 °C. Gió Tín phong làm nước lạnh trồi lên dọc xích đạo, rõ nhất ở phía đông Thái Bình Dương.

**ban-do-mat-bien-q2** (nhớ – hiểu). Vì sao mặt biển ở khoảng 25°N mặn hơn ở 7°N?  
A. Nước ở 25°N ấm hơn. B. Ở 25°N có nhiều sông lớn đổ ra. C. Ở 25°N bốc hơi nhiều hơn mưa, ở 7°N mưa nhiều hơn bốc hơi. D. Ở 7°N nước không bốc hơi.  
Đáp án: **C**. Ở 22,5°N mưa 0,8 m, bốc hơi 1,8 m mỗi năm; ở 6,5°N mưa 2,9 m, bốc hơi 1,6 m.

**ban-do-mat-bien-q3** (vận dụng). Biển Ả Rập mỗi năm mưa 0,4 m, bốc hơi 1,7 m, độ muối 36,4. Lớp nước mặt dày 50 m. Nếu không có nước nơi khác chảy tới, sau một năm độ muối tăng thêm khoảng bao nhiêu?  
A. 0,1. B. 1,0. C. 1,3. D. 2,6.  
Đáp án: **B**. Biển mất 1,7 − 0,4 = 1,3 m nước, muối còn nguyên: 36,4 × 50/(50 − 1,3) = 37,4, tăng 1,0. Thật ra độ muối ở đây gần như không đổi qua các năm, vì có nước nhạt hơn từ nơi khác chảy tới.

**ban-do-mat-bien-q4** (vận dụng). Nước mặt A: 25 °C, độ muối 37,5. Nước mặt B: 5 °C, độ muối 34,7. Lấy α = 2,1 × 10⁻⁴ (cho 1 °C), β = 7,6 × 10⁻⁴ (cho 1 độ muối), ρ₀ = 1.025 kg/m³. Nước nào nặng hơn, hơn bao nhiêu?  
A. A nặng hơn 2,1 kg/m³. B. A nặng hơn 6,5 kg/m³. C. B nặng hơn 2,1 kg/m³. D. B nặng hơn 4,3 kg/m³.  
Đáp án: **C**. B lạnh hơn 20 °C nên nặng thêm 1.025 × 2,1 × 10⁻⁴ × 20 = 4,3 kg/m³; B nhạt hơn 2,8 nên nhẹ đi 1.025 × 7,6 × 10⁻⁴ × 2,8 = 2,2 kg/m³. Còn lại 2,1 kg/m³.

### Thuật ngữ

| Tiếng Việt | Tiếng Anh |
|---|---|
| nhiệt độ mặt biển | sea surface temperature (SST) |
| độ muối mặt biển | sea surface salinity (SSS) |
| biên độ năm | annual range |
| bể nước ấm | warm pool |
| lưỡi nước lạnh xích đạo | equatorial cold tongue |
| nước trồi | upwelling |
| bốc hơi trừ mưa | evaporation minus precipitation (E − P) |
| dải hội tụ nhiệt đới | intertropical convergence zone (ITCZ) |
| vùng cận nhiệt đới | subtropics |
| gió Tín phong | trade winds |
| mật độ quy về mặt biển, σ₀ | potential density anomaly, σ₀ |
| vùng nước sông lan ra biển | river plume |

## 7b. Nguồn và bản quyền

- NOAA OISST v2.1: Huang, B. và nnk. (2021). Improvements of the Daily Optimum Interpolation Sea Surface Temperature (DOISST) Version 2.1. J. Climate 34, 2923–2939, doi:10.1175/JCLI-D-20-0166.1.
- Argo (2000). Argo float data and metadata from Global Data Assembly Centre (Argo GDAC). SEANOE, doi:10.17882/42182.
- World Ocean Database, NOAA National Centers for Environmental Information (bản công khai trên AWS).
- ERA5 (Copernicus, ECMWF): mưa, bốc hơi, bức xạ, gió; bản sao công khai ARCO-ERA5.
- Gordon, A. L. và nnk. (2015). Oceanography 28(1), 32–39, doi:10.5670/oceanog.2015.02 (nơi mặn nhất và vận chuyển Ekman).
- Sengupta, D. và nnk. (2006). Geophys. Res. Lett. 33, L22609, doi:10.1029/2006GL027573 (nước sông vào vịnh Bengal).
- Ünlüata, Ü. và nnk. (1990). Trong The Physical Oceanography of Sea Straits, Kluwer (cân bằng nước Biển Đen).
- Ferreira, D. và nnk. (2018). Annu. Rev. Earth Planet. Sci. 46, 327–352, doi:10.1146/annurev-earth-082517-010045 (Đại Tây Dương mặn hơn Thái Bình Dương).
- IOC, SCOR và IAPSO (2010). TEOS-10. Manuals and Guides 56, UNESCO.
- Segar, D. A. Introduction to Ocean Sciences; bài giảng HDHDC Bài 3 (Phạm Tiến Đạt); giáo trình Hải dương học đại cương, chương 4 (số trung bình WOA23 để đối chiếu).
- Đường bờ: Natural Earth. Vị trí đảo: specs/toa-do-dao.md.

OISST, WOD, Argo, ERA5 và Natural Earth cho dùng lại khi ghi nguồn. Không nhúng và không vẽ lại hình của Segar (CC BY-NC-ND); mọi bản đồ vẽ từ số liệu.

## 8. Checklist nghiệm thu

1. `animations/ban-do-mat-bien/index.html` ≤ 500 KB; 0 request ra ngoài; 0 lỗi console ở 3 khung.
2. Cảnh 1 giây 20: hiện 28,2 °C ở 6°N. Cảnh 4 giây 44: hiện 35,7; 34,3; 35,7 và 37,5.
3. Cảnh 2: biển Nhật Bản 10,2 → 25,4 °C; xích đạo 29,2 → 29,6 °C. Cảnh 3: 20°S → 25,7 và 19,8 °C. Cảnh 5: 7,5°N → mưa nhiều hơn bốc hơi; 22,5°N → 0,8 và 1,8 m. Cảnh 6: 36,4 và 32,0. Cảnh 7: tháng 1 → 20,8 và 25,7 °C; tháng 8 → 29,4 và 28,8 °C. Cảnh 8: +5,2 và −0,5 kg/m³.
4. Mọi bản đồ có phần Biển Đông đều có nhãn hai quần đảo (Việt Nam), kể cả ở mức tối giản. Cảnh 7 ghi đủ "Quần đảo Hoàng Sa (Việt Nam)", "Quần đảo Trường Sa (Việt Nam)" ở cả hai bản đồ.
5. Khung 390×844: vào chế độ Tự học; sân khấu không trống; mọi nút, thanh trượt cao ≥ 44 px.
6. Tua tới giây X, tua đi nơi khác, quay lại giây X: hai ảnh giống nhau.
7. Quét từ cấm đạt; chú thích ≥ 36 px, nhãn ≥ 30 px; đoạn Giải thích ≤ 67 tiếng.
8. fps trên điện thoại thật, chữ trên máy chiếu: kiểm tay.

## 9. Ngoài phạm vi

- Nhiệt độ, độ muối, mật độ theo độ sâu: bài A (đã lên trang).
- Tính chất của nước, cân bằng nhiệt, khí hậu, thành phần muối: bài C.
- El Niño: chỉ nhắc ở giới hạn, không có cảnh riêng.
- Cơ chế nước chìm và dòng chảy biển sâu: bài Dòng chảy biển sâu.

## Việc tự chọn, chủ bài đổi được

- Cảnh 7 (Biển Đông) là cảnh thêm so với slide 48: slide chỉ có số nhiệt độ, bài có thêm gió và độ muối theo mùa.
- Cảnh 6 thêm cặp Địa Trung Hải và Biển Đen ngoài hai cặp trong slide.
- Dùng "biển phía đông Úc", "ngoài khơi bắc Chile" thay cho tên hải lưu ở phần chữ trên hình; tên hải lưu có trong bài Hải lưu mặt.

## 10. Thay đổi khi dựng (sau Duyệt 1)

1. **Cảnh 4 vẽ 4.496 chấm trong 276.005 lần đo**, mỗi ô khoảng 2,5° lấy một lần đo, để chấm không đè kín nhau. Bản đồ độ muối và mọi con số vẫn tính từ đủ số đo, thêm World Ocean Database ở vùng ít phao. Dòng chú thích trên hình ghi rõ.
2. **Cảnh 4 có thêm hình phao Argo** lặn xuống 2.000 m rồi nổi lên đo, cùng số năm đang chạy (2005–2022).
3. **Cảnh 6 đổi bản đồ ngay khi bấm**, không trượt từ vùng này sang vùng kia. Mũi tên mưa, bốc hơi vẽ theo tỉ lệ; mũi tên sông, hải lưu không theo tỉ lệ (ghi trên hình).
4. **Cảnh 7 đổi tháng bằng thanh trượt**, máy không tự chạy qua 12 tháng; phần tự chạy là mũi tên gió. Thêm hai đồ thị 12 tháng: nhiệt độ vịnh Bắc Bộ, ngoài khơi Cà Mau; độ muối vịnh Bắc Bộ, ngoài cửa Mê Công, giữa Biển Đông.
5. **Cảnh 2, biểu đồ bên phải** vẽ đường của tháng đang chọn nằm trong dải cả năm, thay cho một đường.
6. **Lưới và độ mịn.** Bản đồ nhiệt độ toàn cầu 1° dựng lại từ trung bình năm và hai dao động (chu kỳ 12 và 6 tháng) của OISST, sai số quân phương 0,13 °C. Số ghi trên hình tính từ số liệu gốc.
7. **Mật độ** tính bằng đa thức khớp với TEOS-10 (lệch không quá 0,004 kg/m³) nên bài không phải chứa phương trình trạng thái.
8. **Tên bài liên quan trong phần Giải thích là chữ thường**, không bấm được.
9. **Ảnh bìa** `assets/thumb-ai/ban-do-mat-bien.webp` (ImageGen, 1/1/2027): từ trái sang phải là nhiệt độ, độ muối, mật độ mặt biển. Prompt đã dùng ở `assets/thumb-ai/PROMPTS.md`. Ảnh vẽ từ số liệu của bài, `animations/ban-do-mat-bien/thumb.webp`, giữ làm dự phòng.

Đã kiểm: 16 test thuần (`tests/ban-do-mat-bien-mo-hinh.spec.js`); chụp 8 cảnh ở mức nhãn đầy đủ và tối giản, hai ngôn ngữ, mọi lựa chọn; vẽ lại cùng một giây cho hình giống hệt; chạy file đã build trong môi trường trang giả lập ở khổ 1024 và 390, không lỗi. **Chưa kiểm:** trình duyệt thật, điện thoại thật.

Video thực tế (`video-lien-quan.json`, chọn ngày 1/1/2027):

- "Earth Day 2020: Sea Surface Temperature (SST) from January 2016 through March 2020", NASA Scientific Visualization Studio, 1:44, https://www.youtube.com/watch?v=BaCH2eFf1ls. Khớp cảnh 1, 2, 3: nhiệt độ mặt biển từng ngày, thang màu 0–32 °C, dải nóng lên xuống theo mùa. Đã xem hình trên trang của NASA, phóng to vùng Biển Đông: không có tên biển, không có đường vẽ trên biển, không có nhãn đảo.
- "Aquarius Sea Surface Salinity Tour 2012", NASA Scientific Visualization Studio, 3:17, https://www.youtube.com/watch?v=-IdDi719TVo. Khớp cảnh 4, 5, 6: vùng mặn Bắc Đại Tây Dương, nước Amazon, dải nhạt ở phía đông Thái Bình Dương, biển Ả Rập so với vịnh Bengal. Đã xem bản không lời 2:49 trên trang của NASA và đọc lời thuyết minh: không nhắc tới Biển Đông, hình không có tên hay đường vẽ ở Biển Đông. Chưa xem được phần mở đầu và kết thúc của bản có lời.
- Không dùng "A year of ocean temperature - 2024" (EUMETSAT) vì không xem được hình để kiểm bản đồ.

**Sửa sau khi lên trang (bản 1.0.1, 1/1/2027)**

- Cảnh 7, **sửa một con số**: độ muối ngoài cửa Mê Công trong tháng 7–9 là **32,4**, bản đầu ghi 32,1. Số liệu từng tháng đã gộp sẵn ba tháng (giá trị tháng 8 là trung bình tháng 7–9), còn `ban-do-mat-bien-so-lieu.py` lại lấy trung bình ba tháng thêm một lần, thành ra tính cả tháng 6 và tháng 10. Trên bản đồ tháng 8 vẫn ghi đúng 32,4 nên hai chỗ trong cùng một cảnh lệch nhau. Giá trị thấp nhất trong năm là 31,1 (tháng 8–10). Hai điểm kia chỉ ghi trong kịch bản: vịnh Bắc Bộ 32,9 → 32,1, giữa Biển Đông 33,4 → 33,6.
- Cảnh 2: số 4 (bắc Biển Đông) che kín quần đảo Hoàng Sa. Nay số 4 đặt trên đất liền, nối tới chấm nhỏ ở đúng vị trí 18,1°N, 115,1°E.
- Cảnh 1: nhãn 28,2 °C nằm ở vạch xích đạo, nay ngang với chấm ở 6°N.
- Cảnh 3 và cảnh 6: nhãn, mũi tên và khung không còn đè lên nhau (hải lưu lạnh ở 25°N, số 19,8 °C, Irrawaddy, Danube, nước mặn từ phía nam).
- Cảnh 8: lúc ghép hai bản đồ, đất liền giữ một màu, không lộ các mảng màu của biển.

### Prompt ảnh bìa đề xuất (ImageGen)

```text
4:3 landscape, cover keyframe for a university oceanography lesson about the sea surface: temperature, salinity and density. Realistic photograph look from low Earth orbit, natural daylight, true colours, no neon, no glow, no glass blocks, no black background.
The curved Earth fills the lower 80% of the frame, tropical ocean in the centre, thin white clouds, a narrow pale blue sky above the horizon.
The open ocean is divided by one soft white curved boundary running from the top centre to the bottom centre. Left of it the water surface is tinted from warm orange near the equator to deep blue towards the poles. Right of it the surface is tinted in greens, darkest in two broad subtropical bands and pale near the equator.
In the right foreground one yellow cylindrical ocean float with a thin black antenna has just broken the surface, with small ripples around it, sharply focused.
No coastlines or islands that can be recognised, no borders, no text, numbers, letters, logos, flags or people. Clear and readable at 400 px wide.
```
