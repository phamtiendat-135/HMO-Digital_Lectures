# tinh-chat-nuoc-bien — Tính chất của nước biển và vai trò với khí hậu

> **Trạng thái: đã dựng, chủ bài duyệt gộp (Duyệt 2) ngày 1/1/2027.** Duyệt 1: chủ bài duyệt kịch bản ngày 1/1/2027 ("Duyệt cả hai"). Những chỗ khác kịch bản ghi ở mục 10.

## 1. Định danh

| Mục | Giá trị |
|---|---|
| Phiếu yêu cầu | yêu cầu của chủ bài trong kênh dự án ngày 1/1/2027 ("Làm tiếp tập 3 đi", "Bài 3 hải dương"); chủ bài: Phạm Tiến Đạt |
| Học phần · Bài | Hải dương học đại cương · Bài 3 (bài C trong ba bài A, B, C) |
| Đối tượng | sinh viên năm 1; chưa cần học bài nào trước |
| Tầng | T2 (2D, ≤ 500 KB) |
| Ý tưởng xuyên suốt | "Các phân tử nước níu lấy nhau, nên nước khó nóng, khó nguội, băng nổi được và muối tan được; nhờ vậy biển giữ cho khí hậu ôn hòa." |
| Ảnh bìa | đề xuất: ảnh do chủ bài tạo theo prompt, như các bài trước; dự phòng: cảnh 2 (tảng băng, phần chìm và phần nổi) |

Mục tiêu học tập:
1. **Giải thích** các tính chất khác thường của nước bằng liên kết hydro.
2. **So sánh** cách hồ nước ngọt và biển đóng băng.
3. **Giải thích** vì sao khí hậu gần biển ôn hòa hơn trong lục địa, dùng số liệu thật ở cùng vĩ độ.
4. **Nêu** thành phần muối, quy luật tỉ lệ không đổi, và vì sao độ muối đại dương không tăng mãi.

### Câu ôn thi nằm ở cảnh nào

Bài 3 tách thành ba bài: A (theo độ sâu, đã lên trang ngày 31/12/2026), B (bản đồ mặt biển), C (tính chất của nước, khí hậu, thành phần muối).

| Câu | Chủ đề | Nằm ở đâu |
|---|---|---|
| 1 | Tính chất khác thường của nước, băng nổi | Cảnh 1, 2, 3, 4 |
| 2 | Biển điều hòa khí hậu | Cảnh 4, 5, 6 |
| 3 | Thành phần muối, độ muối, nguồn gốc muối (phần theo độ sâu đã có ở bài A) | Cảnh 7, 8 |

## 2. Đối chiếu phiếu

| Mục phiếu | Có / Thiếu | Ghi chú |
|---|---|---|
| 1 Học phần, bài, sinh viên năm mấy | Có | HDHDC, Bài 3, năm 1 |
| 2 Khái niệm một câu; điều sinh viên phải hiểu | đề xuất, chờ duyệt | mục 1 |
| 3 Các cảnh mong muốn | đề xuất, chờ duyệt | 8 cảnh ở mục 6: phân tử nước (1) → đóng băng (2, 3) → nhiệt (4) → khí hậu (5, 6) → muối (7, 8) |
| 4 Tài liệu gốc | Có | bài giảng HDHDC Bài 3 (72 trang) và đề cương ôn thi HDHDC 2026 của chủ bài |
| 5 Hiểu sai thường gặp | đề xuất, chờ duyệt | mỗi cảnh sửa một hiểu sai, ghi ở mục 6 |
| Thuật ngữ Việt – Anh | đề xuất, chờ duyệt | bảng cuối mục 7, dùng chữ theo giáo trình |

## 3. Số liệu và kiểm tra khoa học

Mọi số dưới đây in ra từ `specs/tinh-chat-nuoc-bien-so-lieu.py` (chạy lại ngày 1/1/2027, 10 giây). Tính chất của nước, băng, nước biển lấy từ TEOS-10. Cảnh 5, 6, 7 dùng dữ liệu ERA5 và độ muối do `specs/ban-do-mat-bien-du-lieu.py` rút gọn.

| Cảnh | Số dùng trong bài | Nguồn và cách tính |
|---|---|---|
| 1 | Góc H–O–H 104,5°. Liên kết hydro mạnh hơn lực Van der Waals khoảng 10 lần, yếu hơn liên kết ion khoảng 10 lần. Nhiệt độ sôi: H₂S −60 °C, H₂Se −41 °C, H₂Te −2 °C, H₂O 100 °C. Nếu không có liên kết hydro: đóng băng ở khoảng −90 °C, sôi ở khoảng −70 °C. | Slide 8, 9 và Segar, chương 5. Nhiệt độ sôi của ba chất cùng họ: AUS-e-TUTE. Kích thước phân tử vẽ tượng trưng. |
| 2 | Nước ngọt: 999,97 kg/m³ ở 3,98 °C; 999,84 ở 0 °C; 998,2 ở 20 °C. Băng 0 °C: 916,7 kg/m³, nhẹ hơn nước 83 kg/m³, nở ra 9,1%. Phần băng chìm: 89% trong nước biển độ muối 35, 92% trong nước ngọt. | TEOS-10 (IOC, SCOR và IAPSO, 2010), áp suất mặt biển. Hình tảng băng vẽ đúng tỉ lệ diện tích, không phải một tảng băng thật. |
| 3 | Đóng băng và nặng nhất theo độ muối: 0: 0,00 và 3,98 °C; 10: −0,54 và 1,79; 20: −1,08 và −0,44; 30: −1,64 và −2,70; 35: −1,92 và −3,80. Hai đường gặp nhau ở độ muối 23,7. Cột 50 m, mất 150 W/m²: có băng sau 98 ngày (độ muối 0), 166 ngày (20), 188 ngày (35). | TEOS-10. Cột nước là mô hình: nước nặng hơn thì chìm và trộn đều, bỏ qua gió, dòng chảy và lớp nước nhạt ở trên. Biển cực thật có lớp nước nhạt dày vài chục mét nên đóng băng sớm hơn; ghi ở dòng chú thích. |
| 4 | Nhiệt dung riêng (J/kg/K): nước ngọt 4.184; nước biển 3.996; băng 2.097; không khí 1.015; granit 840. Từ 1 g băng −20 °C tới hơi 100 °C: 42 + 334 + 419 + 2.257 = 3.052 J, bay hơi chiếm 74%. Lớp nước biển 3,5 m trữ nhiệt bằng cả khí quyển; cả đại dương gấp khoảng 1.050 lần. | OpenStax University Physics 2, bảng 1.3 và 1.4; TEOS-10. Khí quyển nặng 5,15 × 10¹⁸ kg. Tỉ lệ 91% nhiệt dư 1971–2018: IPCC AR6 WG1 (2021), như slide 13. |
| 5 | Biên độ năm trên biển và trên đất: 0–10°N 1,4 và 3,2 °C; 10–20°N 2,7 và 10,2; 20–30°N 5,7 và 17,8; 30–40°N 10,1 và 24,1; 40–50°N 11,3 và 30,4; 50–60°N 12,0 và 33,4; 60–70°N 14,8 và 37,8. Giữa Đại Tây Dương 8,3 → 14,7 °C; Kazakhstan −14,4 → 19,4; Biển Đông 22,1 → 28,3; miền trung Ấn Độ 21,1 → 35,4; Yakutsk −38,5 → 19,2. | ERA5, nhiệt độ không khí ở 2 m, trung bình tháng 1991–2020, lưới 1°. Ô biển: dưới 10% là đất; ô đất: trên 90% là đất. |
| 6 | Xích đạo: biển nhận 69 W/m²; 35–40°N: biển trả 32 W/m² (trung bình theo vĩ độ). Nhiệt mang về bắc lớn nhất 1,9 PW ở 19°N, về nam 1,0 PW ở 15°S. Không khí tháng 1 ở 51,5°N: −10,6 °C ở 56,5°W và 7,8 °C ở 9,5°W. | ERA5, 1991–2020. Nhiệt mang đi tính bằng cách cộng dồn nhiệt qua mặt biển từ nam lên bắc, sau khi trừ phần dư trung bình 6,7 W/m²; sai số cỡ vài phần mười PW. Vì sao Tây Âu ấm: Seager và nnk. (2002), doi:10.1256/qj.01.128. |
| 7 | Trong 1 kg nước biển độ muối 35: clorua 19,35 g; natri 10,78; sunfat 2,71; magie 1,28; canxi 0,41; kali 0,40. Sáu ion chiếm 99,4%; clorua và natri 86%. Độ muối mặt biển: Baltic 6,9; Biển Đen 18,2; Biển Đông 33,4; trung bình đại dương 34,6; Địa Trung Hải phía đông 39,1; bắc Biển Đỏ 39,9. | Millero và nnk. (2008), doi:10.1016/j.dsr.2007.10.001. Độ muối các biển: Argo và WOD. Ở Baltic và Biển Đen nước sông góp nhiều nên tỉ lệ lệch chút ít, nhất là canxi; ghi ở dòng chú thích. |
| 8 | Nước sông: canxi 14,5 mg/L, natri 5,3 mg/L. Nước biển: canxi 0,41 g/kg, natri 10,78 g/kg. Thời gian lưu theo Segar: natri 55 triệu năm, canxi 1,1 triệu năm; tính từ bốn nồng độ trên: 73 và 1,0. Tổng muối trong biển 4,7 × 10¹⁶ tấn; sông đưa ra 2,5–5,4 tỉ tấn mỗi năm, tức cần 9–19 triệu năm để đưa đủ. | Nồng độ trong sông: White, Geochemistry, bảng 15.1. Thời gian lưu: slide 19 và Segar (2018), như giáo trình chương 4; phần tính lại lấy lượng có trong biển chia cho lượng sông đưa ra (37.400 km³ nước mỗi năm). Lượng muối sông đưa ra: LibreTexts Oceanography (2,5) và Phạm Văn Huấn (1991) dẫn trong giáo trình (5,4). |

### Đối chiếu

- Nhiệt qua mặt biển từ ERA5, trung bình cả đại dương: 6,7 W/m²; giáo trình chương 4 ghi 6,8 W/m².
- Lớp nước biển trữ nhiệt bằng khí quyển: 3,5 m, khớp slide 13. Điểm đóng băng ở độ muối 35: −1,92 °C, khớp slide 23.
- Thời gian lưu tính từ nồng độ sông và biển cùng bậc với bảng của Segar trong slide 19 (canxi 1,0 và 1,1; natri 73 và 55 triệu năm).
- Mô hình cột nước: thử lại bằng cách chia tay, 50 m nước ngọt từ 10 xuống 4 °C mất 150 W/m² cần 97 ngày; mô hình cho 98 ngày mới có băng.

### So với bài giảng

| Slide | Bài giảng ghi | Tính lại | Cách dùng trong bài |
|---|---|---|---|
| Slide 10 | Ẩn nhiệt hóa hơi của nước lớn nhất trong mọi chất | Nhiều kim loại lớn hơn: nhôm 11.400 J/g, đồng 5.069 J/g (OpenStax, bảng 1.4) | Bài không ghi "mọi chất" |
| Slide 11, 24 | Sức căng bề mặt của nước lớn nhất trong các chất lỏng | Thủy ngân lớn hơn | Bài ghi "lớn nhất, chỉ sau thủy ngân" |
| Slide 11, 23 | Hai đường đóng băng và nặng nhất gặp nhau ở độ muối 24,7 | 23,7 theo TEOS-10; 24,7 là giá trị kinh điển | Bài ghi "khoảng 24", như thầy đã chọn cho giáo trình |
| Slide 13 | Biên độ năm của nhiệt độ mặt biển nhiệt đới 1–2 °C | Trung bình 2,3 °C trong khoảng 10°S–10°N | Bài C dùng nhiệt độ không khí; số này nằm ở bài B |
| Slide 19 | Thời gian lưu của natri 55 triệu năm, canxi 1,1 triệu năm | Tính từ nồng độ nước sông của White: natri 73, canxi 1,0 triệu năm, cùng bậc | Bài giữ số của slide và giáo trình; dòng chú thích ghi số này thay đổi tùy bảng nước sông |
| Slide 13, 12, 9 | 3,5 m nước biển; 93 W/m² do bay hơi; bay hơi 540 cal/g; H₂S sôi ở −60 °C | Tính lại khớp | Giữ |

Không có số nào ở trạng thái `[CẦN NGUỒN]`.

Giới hạn cần ghi trên hình hoặc ở dòng ghi chú:
- Cảnh 1, 2: kích thước phân tử vẽ tượng trưng.
- Cảnh 3: mô hình một cột nước, không có gió, dòng chảy và lớp nước nhạt trên mặt; số ngày để so sánh, không dùng để dự báo.
- Cảnh 6: mũi tên hải lưu vẽ tượng trưng. Nhiệt mang đi suy ra từ ERA5, sai số cỡ vài phần mười PW.
- Cảnh 7: ở biển nhận nhiều nước sông, tỉ lệ các ion lệch chút ít.
- Cảnh 8: coi lượng muối sông đưa ra không đổi theo thời gian; thời gian lưu thay đổi tùy bảng số liệu nước sông.

## 4. Danh sách việc

| ID | Loại | Vị trí | Mô tả | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| S-01 | Khoa học | `src/tinh-chat-nuoc-bien/du-lieu.js` | sinh dữ liệu từ script số liệu: mật độ nước và băng, cột nước nguội ở 8 độ muối, biên độ năm 2 m, nhiệt qua mặt biển, nhiệt độ tháng 1 (lưới 2°, 8 bit), các cặp điểm | đọc lại đúng các số ở mục 3; tổng dữ liệu ≤ 140 KB |
| S-02 | Khoa học | `mo-hinh.js` | nội suy cột nước theo ngày và độ muối; lượng muối khi tắt đường ra | 98 và 188 ngày; tắt đường ra: natri tăng gấp đôi sau khoảng 55 triệu năm |
| S-03 | Dựng cảnh | Cảnh 1 | Các phân tử nước níu lấy nhau | số và chữ như mục 6; chạy theo giây 0–24 |
| S-04 | Dựng cảnh, điều khiển | Cảnh 2 | Vì sao băng nổi? | số và chữ như mục 6; Thanh trượt nhiệt độ từ −10 tới 20 °C, mặc định 4 °C. |
| S-05 | Dựng cảnh, điều khiển | Cảnh 3 | Hồ đóng băng trước, biển đóng băng sau | số và chữ như mục 6; Thanh trượt độ muối của cột bên phải: 0–35, bước 5, mặc định 35. |
| S-06 | Dựng cảnh, điều khiển | Cảnh 4 | Nước khó nóng, khó nguội | số và chữ như mục 6; Chọn hình: nhiệt dung riêng (mặc định), ẩn nhiệt. |
| S-07 | Dựng cảnh, điều khiển | Cảnh 5 | Biển đổi ít, đất đổi nhiều | số và chữ như mục 6; Chọn cặp điểm: 50°N giữa Đại Tây Dương và Kazakhstan (mặc định); 20°N Biển Đông và miền trung Ấn Độ; 62,5°N biển Na Uy và Yakutsk. |
| S-08 | Dựng cảnh, điều khiển | Cảnh 6 | Biển mang nhiệt từ xích đạo về phía cực | số và chữ như mục 6; Chọn lớp bản đồ: nhiệt qua mặt biển (mặc định), không khí tháng 1. |
| S-09 | Dựng cảnh | Cảnh 7 | Trong 1 kg nước biển có gì? | số và chữ như mục 6; chạy theo giây 24–48 |
| S-10 | Dựng cảnh, điều khiển | Cảnh 8 | Muối từ đâu ra, vì sao biển không mặn thêm? | số và chữ như mục 6; Nút bật, tắt đường ra của muối. |
| S-11 | Mức nhãn | Mọi cảnh | tối giản và tắt chữ theo cột "Giữ ở mức tối giản" ở mục 6 | ảnh 390×844 |
| S-12 | Nội dung tự học | `noidung/tinh-chat-nuoc-bien.json` và bản tiếng Anh | mục 7 | ≤ 67 tiếng mỗi đoạn; đúng 4 câu |
| S-13 | Trang chủ | `noidung/tinh-chat-nuoc-bien.json` | `hocPhan`, `bai` "Bài 3", `tags`: tính chất của nước biển, liên kết hydro, băng nổi, nhiệt dung, khí hậu, độ muối, thành phần muối | bài hiện ở chủ đề Tính chất nước biển |
| S-14 | Liên kết | trong lời giải thích | cảnh 3, 5, 6, 7: dẫn sang Nhiệt độ, độ muối, mật độ theo độ sâu (bài A), Bản đồ mặt biển (bài B), Hải lưu mặt, Dòng chảy biển sâu | liên kết mở đúng bài |

## 5. Phân tầng: **T2** · khối lượng **L**

- 2D đủ: phân tử, cột nước, đồ thị và hai bản đồ.
- 8 cảnh. Ước tính: khung 96 KB, đường bờ thế giới 1:110 triệu dùng lại 20 KB, dữ liệu 140 KB, mã cảnh 70 KB; tổng khoảng 330 KB.

## 6. Kịch bản cảnh

Cảnh có giờ: 1, 7, tổng `thoiLuong` 48 s. Cảnh tự do: 2, 3, 4, 5, 6, 8.

| # | id | Loại | Giây | Hình và chuyển động | Chữ trên sân khấu (mức đầy đủ) | Giữ ở mức tối giản | Điều khiển |
|---|---|---|---|---|---|---|---|
| 1 | `phan-tu` | có giờ | 0–24 | Một phân tử nước hiện ra, góc giữa hai nguyên tử hydro là 104,5°; phía oxy tô dấu âm, phía hydro tô dấu dương. Các phân tử khác trôi tới, đầu dương quay về đầu âm, nét chấm nối lại. Bên phải, ba chất cùng họ lần lượt lên đồ thị nhiệt độ sôi; đường nét đứt chỉ chỗ nước "đáng lẽ" nằm, rồi mũi tên cam kéo nước lên 100 °C. | Liên kết hydro giữ các phân tử nước lại với nhau<br>Liên kết hydro đẩy nhiệt độ sôi lên 170 °C<br>Không có liên kết hydro, Trái Đất chỉ có hơi nước, không có đại dương | góc 104,5°, dấu âm dương, hai số 100 °C và −70 °C | Không. Cảnh chạy theo giây. |
| 2 | `bang-noi` | tự do, lap 8 | tự do | Bên trái là tảng băng nổi trên biển, phần chìm và phần nổi đúng tỉ lệ. Bên phải là đồ thị khối lượng của 1 m³ nước theo nhiệt độ; chấm chạy theo nhiệt độ đang chọn. Kéo xuống dưới 0 °C, chấm nhảy từ 999,8 xuống 917 kg. Ô nhỏ cho thấy phân tử: trong nước chen chúc, trong băng xếp thành khung sáu cạnh có chỗ trống. | Nước nặng nhất ở 4 °C; đóng băng thì nở ra 9%<br>11% nổi, 89% chìm<br>Băng nhẹ hơn nước 83 kg trong mỗi mét khối | chấm nhiệt độ, hai số 999,97 và 917, phần nổi và phần chìm | Thanh trượt nhiệt độ từ −10 tới 20 °C, mặc định 4 °C. |
| 3 | `ho-va-bien` | tự do, lap 16 | tự do | Hai cột nước sâu 50 m cùng bắt đầu ở 10 °C và mất nhiệt như nhau. Màu đổi theo nhiệt độ, hạt nước lạnh trên mặt chìm xuống. Cột hồ dừng chìm khi tới 4 °C, mặt nước lạnh nhanh rồi đóng băng. Cột biển chìm mãi tới khi cả cột lạnh −1,9 °C. Đồng hồ đếm ngày chạy chung. | Biển phải lạnh cả cột nước tới −1,9 °C rồi mới đóng băng<br>Hồ: ngày 98; biển: ngày 188<br>Độ muối trên 24: nước càng lạnh càng nặng, chìm cho tới khi đóng băng | số ngày, nhiệt độ mặt và đáy của hai cột, mốc có băng | Thanh trượt độ muối của cột bên phải: 0–35, bước 5, mặc định 35. |
| 4 | `nhiet-dung` | tự do, lap 10 | tự do | Năm khối cùng nặng 1 kg nhận nhiệt như nhau; nhiệt kế của đá và không khí lên nhanh, của nước lên chậm. Chọn "ẩn nhiệt": 1 g băng −20 °C được đun dần, chấm chạy trên đường bậc thang, đứng yên lúc tan và lúc bay hơi. Bên dưới, cột khí quyển thu lại thành lớp nước biển dày 3,5 m. | Nhận cùng lượng nhiệt, 1 kg đá nóng lên gấp 5 lần 1 kg nước<br>Tan: 334 J; bay hơi: 2.257 J<br>3,5 m nước biển trên mặt trữ nhiệt bằng cả khí quyển | năm thanh nhiệt dung, hai số 334 và 2.257 J, số 3,5 m | Chọn hình: nhiệt dung riêng (mặc định), ẩn nhiệt. |
| 5 | `mot-nam` | tự do, lap 12 | tự do | Bản đồ biên độ năm của nhiệt độ không khí: lục địa đậm, đại dương nhạt. Chọn một cặp điểm cùng vĩ độ, hai đường 12 tháng vẽ cạnh nhau, chấm tháng chạy. Các thanh bên phải so biển với đất theo từng dải vĩ độ. | Cùng vĩ độ, không khí trên đất thay đổi trong năm gấp 2 đến 4 lần trên biển<br>Hai điểm đang chọn: thấp nhất → cao nhất<br>Các thanh: biên độ trên biển và trên đất, từ 0° tới 70°N | hai điểm đang chọn, hai khoảng nhiệt độ, nhãn hai quần đảo | Chọn cặp điểm: 50°N giữa Đại Tây Dương và Kazakhstan (mặc định); 20°N Biển Đông và miền trung Ấn Độ; 62,5°N biển Na Uy và Yakutsk. |
| 6 | `mang-nhiet` | tự do, lap 12 | tự do | Bản đồ nhiệt qua mặt biển: cam là biển nhận nhiệt, xanh là biển trả nhiệt cho không khí. Hạt cam đi theo hải lưu từ xích đạo ra, nhạt dần khi trả nhiệt. Đường bên phải cho biết biển mang đi bao nhiêu nhiệt ở từng vĩ độ. Chọn "không khí tháng 1" thì bản đồ đổi sang nhiệt độ không khí, hai bờ Bắc Đại Tây Dương hiện số. | Biển nhận nhiệt ở xích đạo, trả nhiệt cho không khí ở vĩ độ trung bình và cao<br>Nhiều nhất 1,9 PW về phía bắc (1 PW là một triệu tỉ W)<br>Tháng 1, 51,5°N: bờ tây Đại Tây Dương −10,6 °C, bờ đông 7,8 °C | chữ "nhận nhiệt", "trả nhiệt", số 1,9 PW, nhãn hai quần đảo | Chọn lớp bản đồ: nhiệt qua mặt biển (mặc định), không khí tháng 1. |
| 7 | `trong-1-kg` | có giờ | 24–48 | Một hạt muối ăn rơi vào nước: phân tử nước quay đầu âm về natri, đầu dương về clorua, kéo từng ion ra. Cốc 1 kg nước biển hiện ra, phần muối 35 g phóng to thành cột màu theo từng ion. Sau đó cột này được thu, phóng cho sáu biển: cao thấp khác nhau nhưng các dải màu giữ nguyên tỉ lệ. | 35 g muối, trong đó clorua và natri chiếm 86%<br>Mặn nhạt khác nhau, tỉ lệ vẫn thế<br>Đo clo là biết độ muối: S = 1,80655 × Cl | số 965 g và 35 g, tên sáu ion, sáu độ muối | Không. Cảnh chạy theo giây. |
| 8 | `muoi-tu-dau` | tự do, lap 12 | tự do | Hai bể nước, mỗi bể một con sông chảy vào. Sông mang nhiều chấm canxi hơn chấm natri, nhưng trong bể natri dày đặc, canxi thưa thớt: chấm canxi bị sinh vật giữ lại rồi rơi xuống đáy. Bấm "tắt đường ra", chấm không rơi nữa, bể đầy dần và đồng hồ chạy theo triệu năm. | Sông mang nhiều canxi hơn natri, nhưng biển lại nhiều natri hơn<br>Thời gian lưu: natri khoảng 55 triệu năm, canxi khoảng 1 triệu năm<br>Biển không mặn thêm vì muối vào bao nhiêu thì ra bấy nhiêu | hai nồng độ trong sông, hai nồng độ trong biển, hai thời gian lưu | Nút bật, tắt đường ra của muối. |

Hiểu sai mà mỗi cảnh sửa:

1. Liên kết hydro là liên kết giữa oxy và hydro bên trong một phân tử nước.
2. Chất nào càng lạnh cũng càng nặng, nên băng phải chìm.
3. Biển lâu đóng băng chỉ vì nước mặn đóng băng ở nhiệt độ thấp hơn 2 °C.
4. Nước nóng lên chậm vì nước nặng. Thật ra so cùng 1 kg, nước vẫn cần nhiều nhiệt hơn.
5. Nóng lạnh trong năm chỉ do vĩ độ.
6. Tây Âu ấm chỉ nhờ dòng chảy Gulf Stream.
7. Muối trong nước biển chỉ là muối ăn, và biển càng mặn thì càng nhiều muối ăn so với muối khác.
8. Sông mang muối ra mãi nên biển càng ngày càng mặn.

## 7. Nội dung tự học

`ten`: Tính chất của nước biển và vai trò với khí hậu  
`moTa`: Vì sao băng nổi, biển nóng chậm và nguội chậm, và muối trong nước biển từ đâu mà có.  
`nguon`: "Nguồn: bài giảng HDHDC Bài 3 (Phạm Tiến Đạt); TEOS-10; ERA5; Argo, doi:10.17882/42182; Millero và nnk. (2008), doi:10.1016/j.dsr.2007.10.001; Seager và nnk. (2002), doi:10.1256/qj.01.128; OpenStax University Physics 2; Segar, Introduction to Ocean Sciences; Natural Earth."

### Mục tiêu bài học (`tomTat`)

- **Kiến thức**: Liên kết hydro làm nước khó nóng, khó bay hơi và làm băng nhẹ hơn nước. · Hồ đóng băng từ mặt xuống; biển phải lạnh cả cột nước. · Biển làm khí hậu ven bờ ôn hòa và mang nhiệt về phía cực. · Tỉ lệ giữa các ion chính trong nước biển gần như không đổi.
- **Kỹ năng**: Tính mức lạnh đi của một lớp nước khi biết nhiệt mất. · Tính độ muối từ nồng độ clo. · Đọc bản đồ biên độ năm và bản đồ nhiệt qua mặt biển.
- **Ứng dụng**: Giải thích vì sao ven biển mùa hè mát, mùa đông ấm hơn trong lục địa. · Giải thích vì sao đại dương giữ phần lớn nhiệt dư khi khí hậu ấm lên.

### Giải thích từng cảnh

**Cảnh 1 — Các phân tử nước níu lấy nhau.** Trong phân tử nước, phía oxy mang điện âm, phía hydro mang điện dương. Đầu dương của phân tử này hút đầu âm của phân tử kia: đó là liên kết hydro. Muốn nước nóng lên hay bay hơi phải tốn thêm năng lượng để bứt liên kết này. Nhờ vậy nước sôi ở 100 °C; không có liên kết hydro thì sôi ở khoảng −70 °C.

| Tính chất | Với nước | Ý nghĩa với biển |
|---|---|---|
| Nhiệt dung riêng | 4.184 J cho 1 kg, 1 °C | nóng chậm, nguội chậm |
| Ẩn nhiệt bay hơi | 2.257 J cho 1 g | đưa nhiệt từ biển vào khí quyển |
| Nước ngọt nặng nhất ở 4 °C | 999,97 kg/m³ | hồ đóng băng từ mặt xuống |
| Đóng băng thì nở ra | 9% | băng nổi |
| Hòa tan | nhiều chất hơn mọi chất lỏng thường gặp | biển có muối và chất dinh dưỡng |
| Sức căng bề mặt | lớn nhất, chỉ sau thủy ngân | giọt nước, bọt sóng |

**Cảnh 2 — Vì sao băng nổi?** Nước ngọt nặng nhất ở 4 °C. Lạnh hơn nữa, các phân tử bắt đầu xếp thành khung thưa; đóng băng xong thì nở ra 9%, mỗi mét khối nhẹ hơn nước 83 kg. Vì thế băng nổi, với 89% nằm dưới mặt nước biển. Lớp băng nổi che nước bên dưới khỏi khí lạnh, nên sinh vật sống qua được mùa đông.

**Cảnh 3 — Hồ đóng băng trước, biển đóng băng sau.** Nước hồ lạnh tới 4 °C thì nặng nhất và nằm dưới đáy; nước mặt lạnh hơn lại nhẹ, ở yên phía trên và đóng băng sớm. Nước biển có độ muối trên 24 thì càng lạnh càng nặng: nước mặt cứ chìm, cả cột phải lạnh tới −1,9 °C. Trong mô hình 50 m, hồ có băng sau 98 ngày, biển sau 188 ngày.

**Cảnh 4 — Nước khó nóng, khó nguội.** Nhận cùng lượng nhiệt, 1 kg đá granit nóng lên gấp 5 lần 1 kg nước. Bay hơi còn tốn nhiệt hơn: để biến 1 g băng thành hơi, ba phần tư số nhiệt dùng cho bay hơi. Chỉ 3,5 m nước biển trên mặt đã trữ nhiệt bằng cả khí quyển. Từ 1971 tới 2018, biển nhận khoảng 91% nhiệt dư của Trái Đất.

**Cảnh 5 — Biển đổi ít, đất đổi nhiều.** Ở vĩ độ 50°N, không khí giữa Đại Tây Dương trong năm chỉ thay đổi từ 8,3 tới 14,7 °C, còn ở Kazakhstan từ −14,4 tới 19,4 °C. Nắng như nhau, nhưng nước khó nóng, khó nguội và trộn nhiệt xuống sâu; đất chỉ nóng lạnh ở lớp mặt mỏng. Gió từ biển thổi vào làm vùng ven bờ ôn hòa hơn.

**Cảnh 6 — Biển mang nhiệt từ xích đạo về phía cực.** Ở xích đạo, biển nhận nhiều nhiệt hơn trả. Hải lưu mang nhiệt đó về phía cực, nhiều nhất khoảng 1,9 PW ở 19°N, rồi trả cho không khí, mạnh nhất ở ngoài khơi Nhật Bản và Bắc Mỹ. Mùa đông Tây Âu ấm chủ yếu nhờ nhiệt biển tích từ mùa hè và gió đưa khí ấm vào; hải lưu góp thêm khoảng 3 °C.

**Cảnh 7 — Trong 1 kg nước biển có gì?** Trong 1 kg nước biển có khoảng 35 g muối. Clorua và natri chiếm 86%; thêm sunfat, magie, canxi, kali là hơn 99%. Độ muối ở Baltic chỉ 7, ở Biển Đỏ gần 40, nhưng tỉ lệ giữa các ion gần như không đổi, vì biển trộn đều nhanh hơn nhiều so với lúc muối mới thêm vào. Nhờ vậy đo clo là tính được độ muối.

**Cảnh 8 — Muối từ đâu ra, vì sao biển không mặn thêm?** Nước sông hòa tan chất khoáng từ đá rồi mang ra biển. Sông có canxi nhiều gần gấp 3 natri, nhưng sinh vật lấy canxi làm vỏ, xương rồi lắng xuống đáy; natri ở lại khoảng 55 triệu năm nên tích được nhiều. Muối vào và muối ra gần bằng nhau, vì thế độ muối của đại dương hầu như không tăng nữa.

### Câu hỏi tự kiểm tra

**tinh-chat-nuoc-bien-q1** (nhớ – hiểu). Vì sao băng nổi trên nước?  
A. Băng lạnh hơn nước nên nhẹ hơn. B. Trong băng có nhiều bọt khí. C. Trong băng, phân tử xếp thành khung thưa nên 1 m³ băng nhẹ hơn 1 m³ nước. D. Muối bị đẩy ra khỏi băng.  
Đáp án: **C**. Băng 0 °C nặng 917 kg/m³, nước 0 °C nặng 1.000 kg/m³. Băng không có bọt khí vẫn nổi.

**tinh-chat-nuoc-bien-q2** (nhớ – hiểu). Vì sao tỉ lệ giữa các ion chính gần như giống nhau ở mọi đại dương?  
A. Vì mọi con sông có thành phần như nhau. B. Vì các ion ở lại biển hàng triệu năm, còn nước biển trộn đều trong khoảng một nghìn năm. C. Vì mưa phân bố đều. D. Vì sinh vật giữ cho các ion bằng nhau.  
Đáp án: **B**. Mưa, bốc hơi, nước sông chỉ thêm hay bớt nước, làm mặn nhạt khác đi mà gần như không đổi tỉ lệ giữa các ion.

**tinh-chat-nuoc-bien-q3** (vận dụng). Lớp nước biển dày 50 m mất 150 W/m² trong 30 ngày. Lấy ρ = 1.025 kg/m³, nhiệt dung riêng 3.990 J/kg/K. Nhiệt độ lớp nước giảm bao nhiêu?  
A. 0,08 °C. B. 1,9 °C. C. 19 °C. D. 95 °C.  
Đáp án: **B**. Nhiệt mất: 150 × 30 × 86.400 = 3,9 × 10⁸ J/m². Chia cho 1.025 × 3.990 × 50 = 2,0 × 10⁸ J/m²/K, được 1,9 °C. Ra 95 °C là quên nhân bề dày 50 m.

**tinh-chat-nuoc-bien-q4** (vận dụng). Một mẫu nước Biển Đông có nồng độ clo 18,5 g/kg. Độ muối của mẫu là bao nhiêu, và 1 kg nước đó có khoảng bao nhiêu gam natri?  
A. 33,4 và 10,3 g. B. 33,4 và 18,5 g. C. 35,0 và 10,8 g. D. 10,2 và 3,2 g.  
Đáp án: **A**. S = 1,80655 × 18,5 = 33,4. Tỉ lệ các ion không đổi nên natri = 10,78 × 33,4/35 = 10,3 g.

### Thuật ngữ

| Tiếng Việt | Tiếng Anh |
|---|---|
| liên kết hydro | hydrogen bond |
| phân tử phân cực | polar molecule |
| nhiệt dung riêng | specific heat capacity |
| ẩn nhiệt nóng chảy, ẩn nhiệt hóa hơi | latent heat of fusion, of vaporization |
| nhiệt độ có mật độ lớn nhất | temperature of maximum density |
| điểm đóng băng | freezing point |
| sức căng bề mặt | surface tension |
| hydrat hóa | hydration |
| biên độ năm | annual range |
| nhiệt qua mặt biển | surface heat flux |
| vận chuyển nhiệt về phía cực | poleward heat transport |
| quy luật tỉ lệ không đổi | principle of constant proportions |
| độ muối thực tế (PSS-78) | practical salinity |
| thời gian lưu | residence time |

## 7b. Nguồn và bản quyền

- IOC, SCOR và IAPSO (2010). The international thermodynamic equation of seawater – 2010 (TEOS-10). Manuals and Guides 56, UNESCO.
- Segar, D. A. Introduction to Ocean Sciences, chương 5; bài giảng HDHDC Bài 3 (Phạm Tiến Đạt).
- OpenStax, University Physics Volume 2, bảng 1.3 (nhiệt dung riêng) và 1.4 (ẩn nhiệt).
- AUS-e-TUTE, Trends in the group 16 hydrides (nhiệt độ sôi của H₂S, H₂Se, H₂Te).
- ERA5 (Copernicus, ECMWF), bản sao công khai ARCO-ERA5.
- Seager, R. và nnk. (2002). Is the Gulf Stream responsible for Europe’s mild winters? Q. J. R. Meteorol. Soc. 128, 2563–2586, doi:10.1256/qj.01.128.
- Millero, F. J. và nnk. (2008). The composition of Standard Seawater and the definition of the Reference-Composition Salinity Scale. Deep-Sea Res. I 55, 50–72, doi:10.1016/j.dsr.2007.10.001.
- White, W. M. Geochemistry, chương 15, bảng 15.1 (nồng độ trong nước sông).
- IPCC (2021). AR6 WG1 (phần nhiệt dư do đại dương nhận).
- Argo, doi:10.17882/42182; World Ocean Database, NOAA (độ muối các biển). Đường bờ: Natural Earth. Vị trí đảo: specs/toa-do-dao.md.

ERA5, Argo, WOD và Natural Earth cho dùng lại khi ghi nguồn; OpenStax theo CC BY. Không nhúng và không vẽ lại hình của Segar (CC BY-NC-ND); chỉ dùng kiến thức và ghi nguồn.

## 8. Checklist nghiệm thu

1. `animations/tinh-chat-nuoc-bien/index.html` ≤ 500 KB; 0 request ra ngoài; 0 lỗi console ở 3 khung.
2. Cảnh 1 giây 22: hiện 100 °C, −70 °C và 104,5°. Cảnh 7 giây 46: hiện 86% và sáu độ muối 6,9; 18,2; 33,4; 34,6; 39,1; 39,9.
3. Cảnh 2: 4 °C → 999,97; −1 °C → băng, 917. Cảnh 3: độ muối 0 → 98 ngày; 35 → 188 ngày. Cảnh 4: 74% cho bay hơi. Cảnh 5: 50°N → 8,3–14,7 và −14,4–19,4 °C. Cảnh 6: 1,9 PW; −10,6 và 7,8 °C. Cảnh 8: 55 và 1 triệu năm.
4. Bản đồ cảnh 5 và cảnh 6 có nhãn Quần đảo Hoàng Sa (Việt Nam), Quần đảo Trường Sa (Việt Nam), kể cả ở mức tối giản.
5. Khung 390×844: vào chế độ Tự học; sân khấu không trống; mọi nút, thanh trượt cao ≥ 44 px.
6. Tua tới giây X, tua đi nơi khác, quay lại giây X: hai ảnh giống nhau.
7. Quét từ cấm đạt; chú thích ≥ 36 px, nhãn ≥ 30 px; đoạn Giải thích ≤ 67 tiếng.
8. fps trên điện thoại thật, chữ trên máy chiếu: kiểm tay.

## 9. Ngoài phạm vi

- Khí hòa tan, pH và axit hóa đại dương (slide 15, 22): không nằm trong ba câu ôn thi này, để dành cho một bài riêng.
- Độ nhớt và sức căng bề mặt: chỉ có trong bảng ở cảnh 1.
- Độ muối theo độ sâu: bài A. Độ muối mặt biển: bài B.
- Hoàn lưu khí quyển và gió mùa: thuộc môn Khí tượng.

## Việc tự chọn, chủ bài đổi được

- Bỏ khí hòa tan và pH (slide 15, 22) để bài không quá dài. Nếu thầy muốn có, mình thay cho cảnh 4.
- Cảnh 3 dùng mô hình cột nước do mình tính, vì slide 23 mới có hai đường chưa có quá trình.
- Cảnh 6 thêm chỗ sửa hiểu sai về dòng Gulf Stream và mùa đông Tây Âu, không có trong slide.
- Cảnh 8 chỉ so natri với canxi; bảng bảy chất của slide 19 không đưa vào.

## Câu hỏi cho chủ bài

1. Duyệt 8 cảnh của bài tính chất nước biển để mình dựng? — *Đề xuất:* duyệt cả 8 cảnh. **Đã duyệt ngày 1/1/2027.**

## 10. Thay đổi khi dựng (sau Duyệt 1)

1. **Cảnh 1**: cuối cảnh, câu "Không có liên kết hydro, Trái Đất chỉ có hơi nước" có thêm hình các phân tử rời nhau ra. Câu về nhiệt độ sôi ghi "lên thêm 170 °C" (từ −70 tới 100 °C) để không đọc nhầm thành sôi ở 170 °C.
2. **Cảnh 2**: ô phân tử chia thành hai khung cạnh nhau, nước chen chúc và băng xếp thưa; khung ứng với nhiệt độ đang chọn được tô sáng.
3. **Cảnh 3**: thêm đồ thị nhiệt độ mặt nước theo ngày. Ngày có băng ghi 98 và 188 như kịch bản. Khi kéo độ muối, câu chính đổi theo, ví dụ độ muối 15: thôi chìm ở 0,7 °C, đóng băng ở −0,8 °C, ngày 149.
4. **Cảnh 4**: nhiệt dung vẽ bằng năm khối đun trên lửa, mỗi khối có nhiệt kế, thay cho năm thanh. Hình so khí quyển với 3,5 m nước biển dùng các chấm cam chuyển từ bên này sang bên kia.
5. **Cảnh 5**: thêm số của biển Na Uy ở 62,5°N, 2,5°Đ: 4,9 → 12,9 °C (ERA5, 1991–2020), vì bảng ở mục 3 mới có số của Yakutsk.
6. **Cảnh 6**: đường nhiệt mang đi ghi cả hai chiều, 1,9 PW về bắc và 1,0 PW về nam.
7. **Cảnh 7**: cột ion thứ bảy ghi "khác 0,2 g" cho đủ 35 g. Tên sáu nơi viết dọc trong cột.
8. **Cảnh 8**: khi tắt đường ra, đồng hồ chạy 55 triệu năm trong một vòng; natri tăng gấp đôi, canxi gấp 51 lần. 30 hạt trong bể ứng với 1 g/kg. Phép tính này coi muối chỉ tích lại, bỏ qua việc canxi quá đậm đặc thì tự kết tủa; câu dưới cùng nhắc rằng thực tế muối vẫn rời biển.
9. **Bản đồ** dùng lưới 1° (kịch bản ghi 2°), vì nén lại nhẹ hơn dự tính: mỗi bản 248 KB.
10. **Tên bài liên quan trong phần Giải thích là chữ thường**, không bấm được.
11. **Ảnh bìa** `assets/thumb-ai/tinh-chat-nuoc-bien.webp` (ImageGen, 1/1/2027): núi băng phần lớn chìm dưới nước, sáu phân tử nước xếp vòng sáu cạnh. Prompt đã dùng ở `assets/thumb-ai/PROMPTS.md`. Ảnh vẽ bằng hình của cảnh 2, `animations/tinh-chat-nuoc-bien/thumb.webp`, giữ làm dự phòng.

Đã kiểm: 19 test thuần (`tests/tinh-chat-nuoc-bien-mo-hinh.spec.js`); chụp 8 cảnh ở mức nhãn đầy đủ và tối giản, hai ngôn ngữ; vẽ lại cùng một giây cho hình giống hệt; chạy file đã build trong môi trường trang giả lập ở khổ 1024 và 390, không lỗi. **Chưa kiểm:** trình duyệt thật, điện thoại thật.

Video thực tế (`video-lien-quan.json`, chọn ngày 1/1/2027):

- "Two months breaking ice (in under five minutes)", Cassandra Brooks, 4:45, https://www.youtube.com/watch?v=BNZu1uxNvlo. Khớp cảnh 2, 3: quay từ mũi tàu phá băng Nathaniel B. Palmer ở biển Ross, Nam Cực; băng biển mỏng, băng thành mảng, lớp băng dày nổi trên mặt nước. Kênh của chính người quay, không phải kênh cơ quan. Mới xem bốn khung hình và lời mô tả.
- "Oceans of Climate Change", NASA Jet Propulsion Laboratory, 3:49, https://www.youtube.com/watch?v=WNpzc3SLkxs. Khớp cảnh 4: hơ lửa bóng bay chứa không khí và bóng bay chứa nước để thấy nước khó nóng. Đã đọc toàn bộ lời thoại trên trang của JPL: không nhắc tới Biển Đông. Mới xem bốn khung hình.

**Sửa sau khi lên trang (bản 1.0.1, 1/1/2027)**

- Cảnh 5, cặp 20°N: chấm Biển Đông che kín quần đảo Hoàng Sa. Nay hai chấm của cặp này nhỏ lại, thấy rõ quần đảo. Tên biển cạnh nhiệt kế dùng tên ngắn.
- Cảnh 1: nhãn H₂Te không tràn khung; số −70 ở kiểu nhãn điện thoại không chạm trục.
- Cảnh 2: ở 10–20 °C, hộp số không che câu "băng nhẹ hơn nước 83 kg" và không tràn khung.
- Cảnh 6: chữ 1,9 PW không đè lên đường cong.
- Cảnh 7, kiểu nhãn điện thoại: tên dài hơn cột (Black Sea, Biển Đen) dùng chữ sẫm viền trắng, phần nhô khỏi cột vẫn đọc được.

### Prompt ảnh bìa đề xuất (ImageGen)

```text
4:3 landscape, cover keyframe for a university oceanography lesson about the properties of seawater. Realistic split-level photograph look, natural overcast daylight, true colours, no neon, no glow, no glass blocks, no black background.
The waterline crosses the frame at 30% from the top. One iceberg stands left of centre: a small bright white peak above the water, and a much larger pale blue body below it, about nine tenths of the whole, fading into deep blue.
On the right, under water, one clean circular inset with a thin white rim shows a few water molecules linked in an open six-sided ring: matte red oxygen spheres, smaller white hydrogen spheres.
Clear cold water, soft light rays from above, a few small air bubbles. Calm sea and pale sky above.
No coastlines that can be recognised, no borders, no text, numbers, letters, logos, flags or people. Clear and readable at 400 px wide.
```
