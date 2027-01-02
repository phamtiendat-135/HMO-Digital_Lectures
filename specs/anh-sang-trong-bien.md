# anh-sang-trong-bien — Ánh sáng trong biển

> **Trạng thái: chủ bài duyệt kịch bản ngày 2/1/2027 (Duyệt 1); đã dựng bản tiếng Việt và bản tiếng Anh; chủ bài xem ảnh từng cảnh và duyệt gộp ngày 2/1/2027 (Duyệt 2).** Những chỗ dựng khác kịch bản ghi ở cuối mục 4.

## 1. Định danh

| Mục | Giá trị |
|---|---|
| Phiếu yêu cầu | yêu cầu của chủ bài trong kênh dự án ngày 2/1/2027: bài về ánh sáng, tách thành chủ đề riêng, không đánh số; chủ bài: Phạm Tiến Đạt |
| Học phần · Bài | Hải dương học đại cương · không đánh số bài |
| Chủ đề trên trang chủ | Ánh sáng trong biển (chủ đề mới, riêng với Âm học biển) |
| Đối tượng | sinh viên năm 1; chưa cần học bài nào trước |
| Tầng | T2 (2D, ≤ 500 KB) |
| Ý tưởng xuyên suốt | "Nước giữ lại ánh sáng đỏ trước và để ánh sáng lam đi sâu nhất; vì thế càng xuống sâu càng tối, và biển trong thì xanh." |
| Ảnh bìa | đề xuất: ảnh do chủ bài tạo theo prompt ở mục 10; dự phòng: cảnh 5 (ba vùng sáng) |

Mục tiêu học tập:
1. **Mô tả** ánh sáng thay đổi thế nào khi đi qua mặt biển và khi xuống sâu.
2. **Tính** phần ánh sáng còn lại và độ sâu còn 1% khi biết hệ số suy giảm K.
3. **Phân biệt** ba vùng sáng của đại dương và nêu ý nghĩa của từng vùng đối với sinh vật.
4. **Giải thích** vì sao biển xanh, và vì sao có nơi nước xanh lục hoặc vàng nâu.

### Câu ôn thi nằm ở cảnh nào

| Câu hỏi | Nằm ở đâu |
|---|---|
| "Giải thích tại sao biển thường có màu xanh." | Cảnh 4, 7, 8 |
| "Ánh sáng thay đổi như thế nào theo độ sâu? Trình bày các vùng sáng trong đại dương và ý nghĩa đối với sinh vật biển." | Cảnh 1, 2, 3, 4 (thay đổi theo độ sâu); 5, 6 (vùng sáng, sinh vật) |

## 2. Đối chiếu phiếu

| Mục phiếu | Có / Thiếu | Ghi chú |
|---|---|---|
| 1 Học phần, sinh viên năm mấy | Có | HDHDC, năm 1 |
| 2 Khái niệm một câu; điều sinh viên phải hiểu | đề xuất, chờ duyệt | mục 1 |
| 3 Các cảnh mong muốn | đề xuất, chờ duyệt | 8 cảnh ở mục 6: qua mặt biển (1) → năng lượng, hàm mũ, màu theo độ sâu (2, 3, 4) → vùng sáng và sinh vật (5, 6) → màu nước biển (7, 8) |
| 4 Tài liệu gốc | Có | bài giảng "Âm thanh và ánh sáng trong đại dương", slide 17–27, và đề cương ôn thi HDHDC 2026 của chủ bài |
| 5 Hiểu sai thường gặp | đề xuất, chờ duyệt | mỗi cảnh sửa một hiểu sai, ghi ở mục 6 |
| Thuật ngữ Việt – Anh | đề xuất, chờ duyệt | bảng cuối mục 7 |

## 3. Số liệu và kiểm tra khoa học

Mọi số dưới đây in ra từ `specs/anh-sang-trong-bien-so-lieu.py` (chạy ngày 2/1/2027). Số liệu vệ tinh do `specs/anh-sang-trong-bien-du-lieu.py` tải từ kho công khai và rút gọn.

| Cảnh | Số dùng trong bài | Nguồn và cách tính |
|---|---|---|
| 1 | Chiết suất 1,34; ánh sáng đi trong nước 2,24 × 10⁸ m/s. Mặt Trời cao 60°, 30°, 10°: phản xạ 2,2%, 6,1%, 35%; góc trong nước 21,9°, 40,3°, 47,3°. Góc tới hạn 48,3°, hình nón rộng 96,5°. Đáy sâu 2 m trông như 1,49 m. | Slide 18, 26; định luật Snell, công thức Fresnel cho ánh sáng tự nhiên, mặt biển phẳng lặng. Sóng làm phần phản xạ thay đổi; ghi ở dòng chú thích. |
| 2 | Nắng gồm 4,6% tử ngoại, 43,0% nhìn thấy, 52,3% hồng ngoại. Còn lại ở 1 cm, 10 cm, 1 m, 10 m, 100 m: 81%, 65%, 44%, 23%, 2,5%. | Phổ nắng ASTM G173; hệ số suy giảm của nước biển trong nhất: Smith và Baker (1981) tới 800 nm, Segelstein (1981) ở hồng ngoại. Công thức của Paulson và Simpson (1977) cho 43,5% ở 1 m. Slide 18 ghi khoảng 55% bị giữ trong 1 m: khớp. |
| 3 | K = 0,2: mỗi mét giữ lại 18%, sau 10 m còn 14%, còn 1% ở 23 m. Phao 6902701 (29/1/2020, 20,5°S, 150,6°W): K = 0,036, còn 1% ở 129 m. Phao 6901516 (15/5/2013, 62,3°N, 21,6°W): K = 0,103, còn 1% ở 45 m. Hệ số tương quan bình phương 0,9995 và 0,9998. | Slide 19 (Jerlov 1976), tính lại khớp. Phao Argo có cảm biến ánh sáng ở bước sóng 490 nm, doi:10.17882/42182; số liệu đã hiệu chỉnh. |
| 4 | Còn 1% ở: đỏ (680 nm) 10 m; cam (600) 19 m; vàng (580) 42 m; lục (550) 71 m; lam (450) 274 m; tím (400) 220 m. Đỏ suy giảm nhanh gấp 27 lần lam. | Smith và Baker (1981), nước biển trong nhất; slide 20 khớp. Màu của vật tính từ phổ nắng còn lại và phổ phản xạ đã đơn giản hóa, đổi sang màu màn hình theo chuẩn CIE 1931. |
| 5 | Ranh giới 200 m và 1.000 m theo NOAA. Giữa Biển Đông ánh sáng còn 1% ở khoảng 90 m; độ rọi bằng đêm trăng tròn ở khoảng 300 m. Thể tích: 5% trên 200 m, 20% từ 200 tới 1.000 m, 75% dưới 1.000 m. Biển góp 46% sức sản xuất sơ cấp của Trái Đất. Khoảng một nửa sinh vật bơi nhỏ ở vùng chạng vạng có thể tham gia di chuyển ngày đêm. 76% con vật quan sát được từ mặt tới 3.900 m có khả năng phát sáng. | NOAA Ocean Service. Ánh sáng ở Biển Đông: tính từ màu nước Sentinel-3 ở 12°N, 114°E; coi cả cột nước trong như lớp mặt. Trăng tròn lấy 0,25 lux, nắng trưa 100.000 lux. Thể tích: đường đẳng sâu Natural Earth. Field và nnk. (1998); Klevjer và nnk. (2016); Martini và Haddock (2017), đo ngoài khơi California. |
| 6 | Độ dày vùng sáng và độ sâu đĩa Secchi: giữa Biển Đông (ô 2° quanh 12°N, 114°E) 89 và 26 m; giữa vịnh Bắc Bộ (ô 1° quanh 19°N, 107,5°E) 70 và 21 m; ngoài cửa Ba Lạt (ô 0,2° quanh 20,2°N, 106,7°E) 15 và 4,0 m; ngoài cửa Định An (ô 0,2° quanh 9,45°N, 106,6°E) 7 và 1,5 m. | Sentinel-3 OLCI, 406 lượt quét từ 2/2023 tới 1/2024, trung vị sau khi bỏ mây. Cách tính: QAA phiên bản 6; Lee và nnk. (2007), sai số khoảng 14% với nước từ 4 tới 82 m; Lee và nnk. (2016) cho đĩa Secchi. Mùa đông là tháng 12, 1, 2; mùa hè là tháng 6, 7, 8. Kiểm chéo bằng công thức của Morel và nnk. (2007): 82, 65, 17 m ở ba nơi đầu. |
| 7 | Hấp thụ của nước ở 680 nm và 450 nm: 0,465 và 0,0092 mỗi mét, gấp 50 lần. Tán xạ giảm theo bước sóng mũ 4,32: 450 nm gấp 6,0 lần 680 nm. Nhìn thẳng xuống, mặt biển phản chiếu 2,1%. Giữa Biển Đông nước trả lại 2,5% ánh sáng ở 443 nm, 0,5% ở 560 nm, 0,04% ở 665 nm. | Pope và Fry (1997); Morel (1974). Màu lớp nước tính từ phổ truyền qua, chuẩn CIE 1931. Slide 23. |
| 8 | Ánh sáng nước trả lại nhiều nhất ở: A 400 nm (3,4%), B 560 nm (2,5%), C 560 nm (6,2%). Diệp lục ở mặt nước: giữa Biển Đông 0,11 mg/m³, giữa vịnh Bắc Bộ 0,20 mg/m³. | Sentinel-3 OLCI, 11 kênh từ 400 tới 709 nm, 2/2023–1/2024; màu tính theo chuẩn CIE 1931 như van der Woerd và Wernand (2015), độ sáng đã tăng lên cho dễ nhìn. Ảnh cửa Ba Lạt: Sentinel-2, 6/10/2024. Ảnh cửa Định An: Sentinel-2, 25/8/2023. Ở nước đục, diệp lục từ vệ tinh kém chính xác nên không ghi số của B và C. |

### Đối chiếu

- Năng lượng bị giữ trong 1 m đầu: 56% khi cộng theo từng bước sóng, 56,5% theo công thức của Paulson và Simpson (1977), 55% trong slide 18.
- Độ dày vùng sáng giữa Biển Đông tính bằng ba cách: 89 m (Lee và nnk. 2007), 82 m (Morel và nnk. 2007, từ diệp lục), 92 m (cộng theo từng bước sóng với hệ số suy giảm ở năm kênh).
- Phao Argo ở vùng nước trong của Nam Thái Bình Dương (phao 6902701, 310 profile): ánh sáng 490 nm còn 1% ở 102–198 m, trung vị 148 m.
- Thể tích dưới 1.000 m: 74,7% theo đường đẳng sâu Natural Earth, slide 21 ghi khoảng 3/4.

### So với bài giảng

| Slide | Bài giảng ghi | Tính lại | Cách dùng trong bài |
|---|---|---|---|
| Slide 20, 23 | Nước hấp thụ đỏ mạnh hơn lam khoảng 27 lần | 27 lần là tỉ số của hệ số suy giảm K (Smith và Baker 1981). Riêng hấp thụ của nước, số đo mới hơn của Pope và Fry (1997) cho 50 lần | Cảnh 4 dùng K (27 lần), cảnh 7 dùng hấp thụ (50 lần), ghi rõ từng số là gì |
| Slide 22 | K ≈ 1,7/Z_SD, vùng sáng ≈ 2,7 × Z_SD | Hai công thức khớp nhau vì 4,6/1,7 = 2,7. Nhưng các nghiên cứu khác cho hệ số từ 1,27 tới 1,86, tức 2,5 tới 3,6 lần; số vệ tinh ở Biển Đông cho khoảng 3,4 lần | Ghi "khoảng 3 lần" |
| Slide 21, 22 | Vùng sáng ngoài khơi khoảng 100 m; ví dụ ngoài khơi có Z_SD = 20 m, vùng sáng 54 m | Hai số này không cùng một loại nước: vùng sáng 100 m cần đĩa Secchi khuất ở khoảng 30–37 m. Giữa Biển Đông là 26 m và 89 m | Dùng số của Biển Đông |
| Slide 19 | K = 0,02 thì còn 1% ở 230 m | Khớp, nhưng K = 0,02 chỉ đúng cho ánh sáng lam ở nước trong nhất. Tính cả dải 400–700 nm thì còn 1% ở 178 m | Cảnh 3 ghi K là của một màu, để sinh viên không hiểu là vùng sáng dày 230 m |
| Slide 21 | Vùng sáng khoảng 100 m, chạng vạng bắt đầu từ 200 m | Khoảng giữa 100 và 200 m không thuộc vùng nào. Theo NOAA, 200 m là ranh giới quy ước; mức 1% thay đổi theo nước | Cảnh 5 vẽ cả hai: ranh giới 200 m và vạch 1% |
| Slide 18, 19, 20, 21, 26 | 55% trong 1 m đầu; bảng theo K; 10, 70, 270 m; vùng tối chiếm 3/4; 97°; 2 m trông như 1,5 m | 56% bị giữ trong 1 m đầu; bảng theo K đúng; 1% ở 10, 71, 274 m; vùng tối 74,7% thể tích; hình nón 96,5°; đáy 2 m trông như 1,49 m | Khớp, giữ |

### Phần của slide không đưa vào

- Slide 25, lịch sử các vệ tinh màu nước và bản đồ diệp lục toàn cầu: hai câu ôn thi không hỏi; cảnh 8 chỉ giữ ý vệ tinh đọc màu để biết lượng diệp lục, với bản đồ riêng của Biển Đông.
- Slide 27, so ánh sáng với âm thanh: thầy đã tách ánh sáng thành chủ đề riêng.
- Slide 24, thủy triều đỏ ở New Zealand: chưa có ảnh hay số liệu thật có giấy phép phù hợp cho biển Việt Nam.

Không có số nào ở trạng thái `[CẦN NGUỒN]`.

Giới hạn cần ghi trên hình hoặc ở dòng ghi chú:
- Cảnh 1: mặt biển phẳng lặng; có sóng thì phần phản xạ thay đổi.
- Cảnh 2, 4: nước biển trong nhất; ở vùng khác ánh sáng tắt nhanh hơn.
- Cảnh 4: cá và phổ phản xạ của cá là hình minh họa; màu đổi theo phép tính.
- Cảnh 5: kích thước sinh vật không theo tỉ lệ; mốc 300 m coi cả cột nước trong như lớp mặt.
- Cảnh 6, 8: ngay sát bờ và trong cửa sông, số từ vệ tinh kém chính xác hơn ngoài khơi.
- Cảnh 8: màu đã tăng sáng đều cho cả bản đồ; màu giữa các nơi vẫn đúng tỉ lệ với nhau.

## 4. Danh sách việc

| ID | Loại | Vị trí | Mô tả | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| S-01 | Khoa học | `src/anh-sang-trong-bien/du-lieu.js` | sinh dữ liệu: hai profile phao Argo; bản đồ độ dày vùng sáng (8 bit) cho cả năm, đông, hè; bản đồ màu nước (WebP) cho cả năm, đông, hè; ba đường phổ; hai ảnh Sentinel-2; bảng K theo bước sóng | đọc lại đúng các số ở mục 3; tổng dữ liệu ≤ 260 KB |
| S-02 | Khoa học | `quang-hoc.js` | Snell, Fresnel, I = I₀·e^(−Kz) theo từng bước sóng, đổi phổ sang màu màn hình (CIE 1931) | 30° → 6,1% và 40,3°; 1 m → 44%; lam 450 nm còn 1% ở 274 m |
| S-03 | Dựng cảnh, điều khiển | Cảnh 1 | Ánh sáng đi qua mặt biển | số và chữ như mục 6; Thanh trượt độ cao Mặt Trời từ 5° tới 90°, bước 5°, mặc định 30°. |
| S-04 | Dựng cảnh | Cảnh 2 | Hơn nửa năng lượng dừng lại ở mét nước đầu tiên | số và chữ như mục 6; chạy theo giây 0–24 |
| S-05 | Dựng cảnh, điều khiển | Cảnh 3 | Mỗi mét nước giữ lại một tỉ lệ như nhau | số và chữ như mục 6; Chọn nước: rất trong (K = 0,02), ven bờ (K = 0,2, mặc định), cửa sông đục (K = 2). |
| S-06 | Dựng cảnh, điều khiển | Cảnh 4 | Màu đỏ tắt trước, màu lam xuống sâu nhất | số và chữ như mục 6; Thanh trượt độ sâu từ 0 tới 100 m, bước 5 m, mặc định 20 m; nút bật, tắt đèn lặn. |
| S-07 | Dựng cảnh, điều khiển | Cảnh 5 | Ba vùng sáng của đại dương | số và chữ như mục 6; Chọn ngày (mặc định) hoặc đêm. |
| S-08 | Dựng cảnh, điều khiển | Cảnh 6 | Nước càng đục, vùng sáng càng mỏng | số và chữ như mục 6; Chọn nơi: giữa Biển Đông (mặc định), giữa vịnh Bắc Bộ, ngoài cửa Ba Lạt, ngoài cửa Định An. |
| S-09 | Dựng cảnh, điều khiển | Cảnh 7 | Vì sao biển xanh? | số và chữ như mục 6; Chọn lớp nước: cốc 10 cm, 1 m, 5 m, 20 m, cả biển sâu (mặc định). |
| S-10 | Dựng cảnh, điều khiển | Cảnh 8 | Phù du và phù sa đổi màu nước biển | số và chữ như mục 6; Chọn mùa: cả năm (mặc định), mùa đông, mùa hè; chọn nơi: A giữa Biển Đông, B cửa Ba Lạt, C cửa Định An. |
| S-11 | Mức nhãn | Mọi cảnh | tối giản và tắt chữ theo cột "Giữ ở mức tối giản" ở mục 6 | ảnh 390×844 |
| S-12 | Nội dung tự học | `noidung/anh-sang-trong-bien.json` và bản tiếng Anh | mục 7 | ≤ 67 tiếng mỗi đoạn; đúng 4 câu |
| S-13 | Trang chủ | `noidung/anh-sang-trong-bien.json`, `tools/trang-chu.mjs` | `hocPhan` "Hải dương học đại cương", `bai` để trống, `tags`: ánh sáng trong biển, màu nước biển, vùng sáng, đĩa Secchi, diệp lục. Thêm chủ đề mới, xem bảng dưới | trang chủ có nút lọc "Ánh sáng trong biển", bản Anh "Light in the sea"; không bài nào khác đổi chủ đề |

**Chủ đề mới trong `tools/trang-chu.mjs`** (sửa trong cùng PR của bài này):

| Chỗ sửa | Thêm gì |
|---|---|
| `QUY_TAC` | `['Ánh sáng trong biển', /ánh sáng trong biển\|light in the sea/]`, đặt ngay trước dòng Âm học biển |
| `THU_TU_CHU_DE` | `'Ánh sáng trong biển'`, ngay sau `'Âm học biển'` |
| `cdMoTa` tiếng Việt | "Ánh sáng theo độ sâu, các vùng sáng và màu của nước biển." |
| `cdMoTa` tiếng Anh | "How light fades with depth, the light zones and the colour of the sea." |
| `cd` tiếng Anh | `'Ánh sáng trong biển':'Light in the sea'` |
| `VE` (hình giữ chỗ) | tia nắng đi xuống nước, nhạt dần |

**Chỗ dựng khác kịch bản**

- S-01: cảnh 6 chỉ có bản đồ độ dày vùng sáng cho cả năm; số theo mùa của bốn nơi nằm trong bảng ở trang Tự học. Cảnh 8 vẫn đủ ba bản đồ: cả năm, mùa đông, mùa hè.
- S-10: thêm ảnh Sentinel-2 thứ ba cho nơi A (cụm Song Tử, quần đảo Trường Sa, 22/4/2024), vì kịch bản ghi chọn A, B hay C thì ảnh vệ tinh tương ứng hiện ra mà mới có ảnh cho B và C.
- Dòng nguồn và chú thích dưới sân khấu rút gọn cho vừa khung; nguồn đầy đủ ở mục 7b và ở cuối trang.
- Dữ liệu và ảnh 214 KB, trang 399 KB; không phải bỏ ảnh cửa Định An. Số liệu đóng gói bằng `specs/anh-sang-trong-bien-dong-goi.py`.
- `animations/anh-sang-trong-bien/thumb.webp` là ảnh bìa tạm, vẽ từ hình của bài, dùng tới khi có ảnh bìa theo prompt ở mục 10.

## 5. Phân tầng: **T2** · khối lượng **L**

- 2D đủ: mặt cắt nước, đồ thị, hai bản đồ và ảnh vệ tinh.
- 8 cảnh. Ước tính: khung 96 KB, đường bờ dùng lại 20 KB, dữ liệu và ảnh 260 KB, mã cảnh 70 KB; tổng khoảng 450 KB. Sát ngưỡng 500 KB: nếu vượt thì bỏ ảnh cửa Định An trước.

## 6. Kịch bản cảnh

Cảnh có giờ: 2, tổng `thoiLuong` 24 s. Cảnh tự do: 1, 3, 4, 5, 6, 7, 8.

| # | id | Loại | Giây | Hình và chuyển động | Chữ trên sân khấu (mức đầy đủ) | Giữ ở mức tối giản | Điều khiển |
|---|---|---|---|---|---|---|---|
| 1 | `qua-mat-bien` | tự do, lap 8 | tự do | Mặt cắt không khí và nước. Tia nắng chạm mặt biển thì tách làm hai: tia phản xạ mảnh, tia đi vào nước đậm và bị bẻ về phía thẳng đứng. Độ đậm của tia đúng theo phần năng lượng. Bên phải, mắt đặt dưới nước nhìn lên: cả bầu trời nằm trong hình nón 97°. Đồ thị nhỏ cho thấy phần phản xạ tăng nhanh khi Mặt Trời xuống thấp. | Vào nước, tia sáng bị bẻ về phía thẳng đứng<br>Phản xạ 6%, đi vào 94%<br>Nhìn thẳng xuống, đáy sâu 2 m trông như chỉ sâu 1,5 m | tia nắng, hai góc 60° và 40°, phần phản xạ | Thanh trượt độ cao Mặt Trời từ 5° tới 90°, bước 5°, mặc định 30°. |
| 2 | `met-dau-tien` | có giờ | 0–24 | Phổ nắng ở mặt biển hiện ra, phần mắt nhìn thấy tô đúng màu, phần hồng ngoại màu nâu. Máy đo hạ dần: 1 cm, 10 cm, 1 m, 10 m, 100 m. Mỗi lần dừng, đường phổ hạ xuống, phần hồng ngoại mất gần hết sau 1 m, rồi tới đỏ, cam, vàng. Các thanh bên phải cho biết năng lượng còn lại. | Nước giữ gần hết tia hồng ngoại ngay trong mét đầu<br>Năng lượng còn lại: 44% ở 1 m, 23% ở 10 m, 2,5% ở 100 m<br>Càng xuống sâu càng chỉ còn ánh sáng lam, và ít dần | đường phổ, độ sâu, phần trăm còn lại | Không. Cảnh chạy theo giây. |
| 3 | `ham-mu` | tự do, lap 12 | tự do | Bên trái là cột nước chia từng lớp; tia sáng đi qua mỗi lớp mất cùng một tỉ lệ nên mảnh dần. Bên phải là số đo ánh sáng của hai phao Argo, vẽ trên thang thường thì cong, vẽ trên thang lôgarit thì thẳng. Các chấm số đo hiện dần từ mặt xuống. | Ánh sáng giảm theo cấp số nhân, không giảm đều<br>Còn 1%: 129 m ở Nam Thái Bình Dương, 45 m ở Bắc Đại Tây Dương tháng 5<br>Trên thang lôgarit, số đo thật nằm trên đường thẳng | các lớp nước và phần trăm, hai đường trên thang lôgarit, vạch 1% | Chọn nước: rất trong (K = 0,02), ven bờ (K = 0,2, mặc định), cửa sông đục (K = 2). |
| 4 | `mau-tat-dan` | tự do, lap 10 | tự do | Sáu dải màu đi xuống từ mặt biển, mỗi dải nhạt dần theo hệ số của riêng nó, vạch trắng đánh dấu chỗ còn 1%. Bên phải là cảnh dưới nước ở độ sâu đang chọn: cá đỏ, cá vàng, cá lam và đĩa trắng đổi màu theo ánh sáng còn lại. Bật đèn thì con cá đỏ hiện lại màu thật. | Ở 20 m, con cá đỏ trông gần như đen<br>Vạch trắng: độ sâu chỉ còn 1%<br>Ở 20 m: đỏ còn 0,01%, lam còn 71% | sáu dải màu, độ sâu 1% của đỏ và lam, con cá đỏ | Thanh trượt độ sâu từ 0 tới 100 m, bước 5 m, mặc định 20 m; nút bật, tắt đèn lặn. |
| 5 | `ba-vung` | tự do, lap 12 | tự do | Cột nước từ mặt tới 4.000 m, màu tối dần theo ánh sáng tính được. Trên cùng là tảo và cá; ở giữa là cá đèn lồng, sứa, cá đỏ; dưới cùng chỉ có ánh sáng do sinh vật phát ra và vụn hữu cơ rơi xuống. Chọn ban đêm thì đàn cá đèn lồng bơi lên gần mặt nước, ban ngày lại lặn xuống. | Chỉ vùng trên cùng đủ sáng cho quang hợp<br>Khoảng 300 m: giữa trưa chỉ sáng bằng đêm trăng tròn<br>Vùng tối chiếm 75% thể tích đại dương | tên ba vùng, 200 m, 1.000 m, ba phần trăm thể tích | Chọn ngày (mặc định) hoặc đêm. |
| 6 | `trong-duc` | tự do, lap 10 | tự do | Bản đồ độ dày vùng sáng tính từ một năm ảnh vệ tinh: xanh đậm là dày, nâu là mỏng. Chọn một nơi, chiếc đĩa Secchi trắng được thả xuống cột nước có đúng màu nước ở đó cho tới khi vừa khuất; vạch cam cho biết chỗ ánh sáng còn 1%. | Giữa Biển Đông: khoảng 90 m. Ngoài cửa Định An: 7 m<br>Đĩa Secchi khuất ở 20 m thì vùng sáng dày khoảng 60 m<br>Quần đảo Hoàng Sa (Việt Nam), Quần đảo Trường Sa (Việt Nam) | bản đồ, nơi đang chọn, hai số mét, nhãn hai quần đảo | Chọn nơi: giữa Biển Đông (mặc định), giữa vịnh Bắc Bộ, ngoài cửa Ba Lạt, ngoài cửa Định An. |
| 7 | `vi-sao-xanh` | tự do, lap 10 | tự do | Các tia màu đi xuống biển: tia đỏ dừng lại sau vài mét, tia lục xuống sâu hơn, tia lam gặp phân tử nước thì đổi hướng, một phần quay lên tới mắt. Bên phải là hai đường số liệu: hấp thụ tăng về phía đỏ, tán xạ tăng về phía lam. Dãy ô dưới cùng là màu của lớp nước dày 10 cm, 1 m, 5 m, 20 m, và màu nước giữa Biển Đông đo từ vệ tinh. | Nước giữ ánh sáng đỏ và trả lại ánh sáng lam<br>Hấp thụ: đỏ gấp 50 lần lam. Tán xạ: lam gấp 6 lần đỏ<br>Cốc nước 10 cm: không màu. Lớp nước 20 m: xanh lam | các tia màu, hai tỉ số 50 và 6, ô màu đang chọn | Chọn lớp nước: cốc 10 cm, 1 m, 5 m, 20 m, cả biển sâu (mặc định). |
| 8 | `mau-nuoc` | tự do, lap 12 | tự do | Bản đồ màu của nước Biển Đông, tính từ ánh sáng mà nước trả lại, đã bỏ mây và ánh trời phản chiếu: ngoài khơi lam thẫm, gần bờ lục, cửa sông vàng nhạt. Chọn A, B hay C thì đường phổ của nơi đó sáng lên và ảnh vệ tinh tương ứng hiện ra. Đổi mùa, dải nước đục ngoài cửa sông Mê Công và trong vịnh Bắc Bộ co lại hoặc lan ra. | Màu thật của nước, đã bỏ mây và ánh trời phản chiếu<br>Cửa Ba Lạt: phù sa vàng, phù du và phù sa loãng lục, nước ngoài khơi lam thẫm<br>Quần đảo Hoàng Sa (Việt Nam), Quần đảo Trường Sa (Việt Nam) | bản đồ màu, ba điểm A, B, C, nhãn hai quần đảo | Chọn mùa: cả năm (mặc định), mùa đông, mùa hè; chọn nơi: A giữa Biển Đông, B cửa Ba Lạt, C cửa Định An. |

Hiểu sai mà mỗi cảnh sửa:

1. Nước trong thì đáy ở đúng độ sâu mắt nhìn thấy. Thật ra đáy sâu hơn khoảng một phần ba so với mắt ước lượng.
2. Nắng làm ấm đều cả lớp nước bên dưới.
3. Ánh sáng giảm đều: xuống 10 m mất một nửa thì xuống 20 m là hết.
4. Cá sống sâu có màu đỏ là để nổi bật. Thật ra ở đó không có ánh sáng đỏ nên màu đỏ giúp chúng khó bị nhìn thấy.
5. Dưới 200 m là tối đen, không có gì sống.
6. Vùng sáng dày như nhau ở mọi vùng biển.
7. Biển xanh chỉ vì phản chiếu màu trời.
8. Nước biển ở đâu cũng một màu xanh, chỗ nào khác màu là bị ô nhiễm.

## 7. Nội dung tự học

`ten`: Ánh sáng trong biển  
`moTa`: Ánh sáng tắt dần ra sao khi xuống sâu, vì sao biển xanh, và vì sao nước cửa sông lại vàng nâu.  
`nguon`: "Nguồn: bài giảng Âm thanh và ánh sáng trong đại dương (Phạm Tiến Đạt); Smith và Baker (1981), doi:10.1364/AO.20.000177; Pope và Fry (1997), doi:10.1364/AO.36.008710; Argo, doi:10.17882/42182; dữ liệu Copernicus Sentinel-2 và Sentinel-3 đã chỉnh sửa (2023–2024); Lee và nnk. (2007, 2016); NOAA Ocean Service; Natural Earth."

### Mục tiêu bài học (`tomTat`)

- **Kiến thức**: Nước giữ tia hồng ngoại và ánh sáng đỏ trước, ánh sáng lam đi sâu nhất. · Với mỗi màu, ánh sáng giảm theo hàm mũ với độ sâu. · Đại dương chia thành vùng sáng, vùng chạng vạng và vùng tối. · Màu nước biển do nước, phù du và phù sa cùng quyết định.
- **Kỹ năng**: Tính phần ánh sáng còn lại theo độ sâu và độ sâu còn 1%. · Ước lượng độ dày vùng sáng từ đĩa Secchi. · Đọc đồ thị thang lôgarit và bản đồ màu nước.
- **Ứng dụng**: Giải thích vì sao ngoài khơi Biển Đông lam thẫm còn cửa sông vàng nâu. · Giải thích vì sao quay phim dưới nước phải có đèn.

### Giải thích từng cảnh

**Cảnh 1 — Ánh sáng đi qua mặt biển.** Ánh sáng đi trong nước chậm hơn trong không khí 1,34 lần nên bị bẻ cong khi qua mặt biển. Mặt Trời càng thấp thì phần phản xạ càng lớn: ở độ cao 30° là 6%, ở 10° đã là 35%. Từ dưới nước nhìn lên, cả bầu trời thu vào một hình nón rộng 97°. Từ trên nhìn xuống, đáy trông nông hơn thật.

**Cảnh 2 — Hơn nửa năng lượng dừng lại ở mét nước đầu tiên.** Khoảng một nửa năng lượng Mặt Trời là tia hồng ngoại, mắt không thấy. Nước hấp thụ tia này rất mạnh: qua 1 m chỉ còn 44% năng lượng, qua 10 m còn 23%. Vì vậy nắng chủ yếu làm ấm lớp nước trên cùng. Xuống sâu hơn chỉ còn ánh sáng nhìn thấy, và chỉ nước rất trong mới để ánh sáng xuống tới trăm mét.

**Cảnh 3 — Mỗi mét nước giữ lại một tỉ lệ như nhau.** Với mỗi màu, mét nước nào cũng giữ lại cùng một tỉ lệ: I = I₀·e^(−Kz). Nước có K = 0,2 thì sau 10 m còn 14%, sau 23 m còn 1%. Số đo của phao Argo cho thấy đúng như vậy: trên thang lôgarit, các điểm nằm trên đường thẳng. Nước càng đục thì K càng lớn, ánh sáng tắt càng nhanh.

| Độ sâu | K = 0,02 | K = 0,2 | K = 2 |
|---|---|---|---|
| 1 m | 98% | 82% | 14% |
| 10 m | 82% | 14% | gần 0 |
| 50 m | 37% | 0,005% | gần 0 |
| 100 m | 14% | gần 0 | gần 0 |
| Còn 1% ở | 230 m | 23 m | 2,3 m |

**Cảnh 4 — Màu đỏ tắt trước, màu lam xuống sâu nhất.** Nước không giữ mọi màu như nhau. Ở biển trong nhất, ánh sáng đỏ chỉ còn 1% ở khoảng 10 m, lục ở 71 m, lam ở 274 m. Ở 20 m, con cá đỏ trông gần như đen vì không còn ánh sáng đỏ để nó phản xạ. Đưa đèn lại gần thì màu đỏ hiện ra, nên người quay phim dưới nước phải mang đèn.

**Cảnh 5 — Ba vùng sáng của đại dương.** Ở vùng sáng, tảo quang hợp và nuôi gần như cả chuỗi thức ăn; giữa Biển Đông, mức 1% ánh sáng nằm ở khoảng 90 m. Từ 200 tới 1.000 m là vùng chạng vạng: nhiều con vật ngày lặn xuống trốn, đêm bơi lên kiếm ăn. Dưới 1.000 m là vùng tối, chiếm ba phần tư đại dương; chỉ còn ánh sáng sinh vật phát ra.

| Vùng | Độ sâu | Ánh sáng | Sinh vật |
|---|---|---|---|
| Vùng sáng | 0–200 m | đủ cho quang hợp ở phần trên | tảo, động vật phù du, nhiều loài cá |
| Vùng chạng vạng | 200–1.000 m | rất yếu, chỉ còn màu lam | mắt to, thân bạc hoặc đỏ; ngày lặn, đêm lên |
| Vùng tối | dưới 1.000 m | không còn ánh sáng Mặt Trời | ăn vụn hữu cơ rơi xuống; nhiều loài tự phát sáng |

**Cảnh 6 — Nước càng đục, vùng sáng càng mỏng.** Vùng đủ sáng cho quang hợp dày khoảng 90 m ở giữa Biển Đông, 70 m ở giữa vịnh Bắc Bộ, 15 m ngoài cửa Ba Lạt và 7 m ngoài cửa Định An. Để đo nhanh, người ta thả đĩa Secchi tới khi vừa khuất; vùng sáng dày khoảng 3 lần độ sâu đó. Nhiều phù sa, phù du thì ánh sáng tắt nhanh.

| Nơi | Cả năm | Mùa đông | Mùa hè |
|---|---|---|---|
| Giữa Biển Đông | 89 m | 84 m | 101 m |
| Giữa vịnh Bắc Bộ | 70 m | 39 m | 72 m |
| Ngoài cửa Ba Lạt | 15 m | 13 m | 16 m |
| Ngoài cửa Định An | 7 m | 6 m | 8 m |

**Cảnh 7 — Vì sao biển xanh?** Nước hấp thụ ánh sáng đỏ mạnh gấp 50 lần ánh sáng lam, còn phân tử nước tán xạ lam nhiều gấp 6 lần đỏ. Vì thế ánh sáng quay lên tới mắt chủ yếu là lam. Cốc nước quá mỏng nên trông không màu. Nhìn chếch từ bờ, ta thấy thêm màu trời phản chiếu; nhìn thẳng xuống, phần này chỉ khoảng 2%.

**Cảnh 8 — Phù du và phù sa đổi màu nước biển.** Ngoài khơi nước trong nên lam thẫm. Gần bờ có thực vật phù du: diệp lục hấp thụ ánh sáng lam và đỏ, để lại màu lục. Cửa sông nhiều phù sa; hạt phù sa tán xạ cả ánh sáng vàng và đỏ nên nước vàng nâu. Vệ tinh so ánh sáng lam với lục để tính lượng diệp lục, nhờ đó biết nơi nhiều phù du.

### Câu hỏi tự kiểm tra

**anh-sang-trong-bien-q1** (nhớ – hiểu). Vì sao nước biển ngoài khơi có màu xanh lam?  
A. Vì biển phản chiếu màu trời. B. Vì nước hấp thụ mạnh ánh sáng đỏ và tán xạ ngược ánh sáng lam. C. Vì muối hòa tan có màu xanh. D. Vì đáy biển màu xanh.  
Đáp án: **B**. Hấp thụ ở 680 nm gấp 50 lần ở 450 nm. Nhìn thẳng xuống, ánh trời phản chiếu chỉ khoảng 2%.

**anh-sang-trong-bien-q2** (nhớ – hiểu). Nhiều loài sống ở 200–1.000 m có thân màu đỏ. Màu này giúp gì cho chúng?  
A. Hút ánh sáng để sưởi ấm. B. Gọi bạn cùng loài từ xa. C. Khó bị nhìn thấy, vì ánh sáng đỏ không xuống tới đó. D. Quang hợp tốt hơn.  
Đáp án: **C**. Ánh sáng đỏ còn 1% ở khoảng 10 m. Ở sâu hơn, vật màu đỏ không có ánh sáng đỏ để phản xạ nên trông như đen.

**anh-sang-trong-bien-q3** (vận dụng). Nước biển có K = 0,1 m⁻¹. Ở độ sâu 30 m còn bao nhiêu phần trăm ánh sáng, và ánh sáng còn 1% ở độ sâu nào?  
A. 5% và 46 m. B. 30% và 46 m. C. 5% và 10 m. D. 74% và 460 m.  
Đáp án: **A**. e^(−0,1 × 30) = e^(−3) = 0,05. Còn 1% khi Kz = 4,6, tức z = 4,6/0,1 = 46 m.

**anh-sang-trong-bien-q4** (vận dụng). Đĩa Secchi khuất ở 2 m ngoài cửa sông và ở 25 m ngoài khơi. Vùng đủ sáng cho quang hợp ở hai nơi dày khoảng bao nhiêu?  
A. 2 m và 25 m. B. 6 m và 75 m. C. 20 m và 250 m. D. bằng nhau, khoảng 100 m.  
Đáp án: **B**. Vùng sáng dày khoảng 3 lần độ sâu đĩa Secchi vừa khuất: 3 × 2 = 6 m và 3 × 25 = 75 m.

### Thuật ngữ

| Tiếng Việt | Tiếng Anh |
|---|---|
| hệ số suy giảm (K) | diffuse attenuation coefficient |
| hấp thụ, tán xạ | absorption, scattering |
| tán xạ ngược | backscattering |
| khúc xạ, phản xạ | refraction, reflection |
| góc tới hạn | critical angle |
| vùng sáng | euphotic (sunlight) zone |
| vùng chạng vạng | twilight (dysphotic) zone |
| vùng tối | aphotic zone |
| đĩa Secchi | Secchi disk |
| thực vật phù du | phytoplankton |
| phù sa, trầm tích lơ lửng | suspended sediment |
| diệp lục | chlorophyll |
| màu nước biển | ocean colour |
| di chuyển thẳng đứng ngày đêm | diel vertical migration |
| phát quang sinh học | bioluminescence |

## 7b. Nguồn và bản quyền

- Bài giảng "Âm thanh và ánh sáng trong đại dương", phần Ánh sáng (Phạm Tiến Đạt), slide 17–27.
- Smith, R. C. và Baker, K. S. (1981). Optical properties of the clearest natural waters (200–800 nm). Applied Optics 20, 177–184. doi:10.1364/AO.20.000177
- Pope, R. M. và Fry, E. S. (1997). Absorption spectrum (380–700 nm) of pure water. II. Applied Optics 36, 8710–8723. doi:10.1364/AO.36.008710
- Segelstein, D. J. (1981). The complex refractive index of water. Luận văn thạc sĩ, University of Missouri; bảng số của Oregon Medical Laser Center.
- Morel, A. (1974). Optical properties of pure water and pure sea water. Trong: Optical Aspects of Oceanography.
- ASTM G173-03, phổ nắng chuẩn AM1.5.
- Paulson, C. A. và Simpson, J. J. (1977). Irradiance measurements in the upper ocean. J. Phys. Oceanogr. 7, 952–956.
- Jerlov, N. G. (1976). Marine Optics. Elsevier.
- Argo (phao có cảm biến ánh sáng 6902701, 6901516). doi:10.17882/42182
- Copernicus Sentinel-3 OLCI mức 2 (EUMETSAT) và Sentinel-2 mức 2A, 2023–2024; kho mở trên AWS. Ghi công: "Chứa dữ liệu Copernicus Sentinel đã chỉnh sửa, 2023–2024".
- Lee, Z. P. và nnk.: QAA phiên bản 6 (IOCCG, 2020); (2005) doi:10.1029/2004JC002780; (2007) Euphotic zone depth, J. Geophys. Res. 112, C03009; (2016) doi:10.1016/j.rse.2016.02.033
- Morel, A. và nnk. (2007). Examining the consistency of products derived from various ocean color sensors. Remote Sens. Environ. 111, 69–88.
- van der Woerd, H. J. và Wernand, M. R. (2015). Sensors 15, 25663–25680. doi:10.3390/s151025663
- Poole, H. H. và Atkins, W. R. G. (1929). J. Mar. Biol. Assoc. UK 16, 297–324; các hệ số khác: bài giảng Secchi của Z. P. Lee, trường hè IOCCG 2018.
- NOAA Ocean Service, How far does light travel in the ocean?
- Field, C. B. và nnk. (1998). Science 281, 237–240. doi:10.1126/science.281.5374.237
- Klevjer, T. A. và nnk. (2016). Scientific Reports 6, 19873. doi:10.1038/srep19873
- Martini, S. và Haddock, S. H. D. (2017). Scientific Reports 7, 45750. doi:10.1038/srep45750
- Kyba, C. C. M. và nnk. (2017). How bright is moonlight? Astronomy & Geophysics 58.
- Natural Earth 1:10 triệu (đường bờ, đẳng sâu). Tọa độ hai quần đảo: specs/toa-do-dao.md.

Dữ liệu Copernicus, Argo và Natural Earth cho dùng lại khi ghi nguồn. Không nhúng và không vẽ lại hình của Segar hay sách khác; chỉ dùng kiến thức và ghi nguồn.

### Video hiện tượng thực tế (trong `video-lien-quan.json`)

Đã mở trang YouTube của cả hai video ngày 2/1/2027: đúng tên, đúng kênh, đang công khai. Chưa phát thử được và chưa biết chủ kênh có cho nhúng hay không; nếu không, sinh viên dùng link "Mở trên YouTube".

- "Underwater Color Loss With GoPro 0 to 155 Feet Depth - Fishing Lure Deep Test", kênh Kendall Roberg, 1:46, https://www.youtube.com/watch?v=AAJjdA6b4Ts. Bảng màu thật quay từ mặt nước xuống 155 feet (47 m). Hợp cảnh 4.
- "What is the Ocean Twilight Zone?", Woods Hole Oceanographic Institution, 1:46, https://www.youtube.com/watch?v=KGF4ajM0I1k. Hợp cảnh 5.

## 8. Checklist nghiệm thu

1. `animations/anh-sang-trong-bien/index.html` ≤ 500 KB; 0 request ra ngoài; 0 lỗi console ở 3 khung.
2. Cảnh 1: Mặt Trời 30° → phản xạ 6%, góc 40°; 10° → 35%. Cảnh 2 giây 22: hiện 2,5% ở 100 m. Cảnh 3: K = 0,2 → 14% ở 10 m, 1% ở 23 m; 129 m và 45 m.
3. Cảnh 4: 20 m → đỏ 0,01%, lam 71%; 0 m → mọi vật đúng màu; bật đèn → cá đỏ hiện lại màu đỏ. Cảnh 5: 200 m, 1.000 m, 5%, 20%, 75%; ban đêm đàn cá ở trên 200 m.
4. Cảnh 6: bốn nơi ra 89, 70, 15, 7 m và 26, 21, 4,0, 1,5 m. Cảnh 7: 50 lần và 6 lần; cốc 10 cm không màu. Cảnh 8: đổi mùa thì bản đồ đổi.
5. Bản đồ cảnh 6 và cảnh 8 có nhãn Quần đảo Hoàng Sa (Việt Nam), Quần đảo Trường Sa (Việt Nam), kể cả ở mức tối giản; chấm đảo theo `specs/toa-do-dao.md`.
6. Trang chủ: chủ đề "Ánh sáng trong biển" có đúng bài này; số bài của các chủ đề khác không đổi.
7. Khung 390×844: vào chế độ Tự học; sân khấu không trống; mọi nút, thanh trượt cao ≥ 44 px.
8. Tua tới giây X, tua đi nơi khác, quay lại giây X: hai ảnh giống nhau.
9. Quét từ cấm đạt; chú thích ≥ 36 px, nhãn ≥ 30 px; đoạn Giải thích ≤ 67 tiếng.
10. fps trên điện thoại thật, chữ trên máy chiếu: kiểm tay.

## 9. Ngoài phạm vi

- Âm thanh trong biển và so sánh ánh sáng với âm thanh: thuộc chủ đề Âm học biển.
- Lịch sử vệ tinh màu nước, bản đồ diệp lục toàn cầu.
- Chi tiết quang hợp và sức sản xuất theo mùa.

## Việc tự chọn, chủ bài đổi được

- Dùng số của Biển Đông thay cho số chung ở các cảnh 5, 6, 8.
- Thêm cảnh 1 về khúc xạ dù câu ôn thi không hỏi, vì có ở slide 26 và liên quan tới an toàn khi bơi.
- Số liệu vệ tinh lấy từ 2/2023 tới 1/2024: đây là 12 tháng liền duy nhất có đủ trong kho công khai mình tải được.
- Không dùng hình nào của Segar hay sách khác; mọi hình tự vẽ hoặc dựng từ số liệu mở.

## Câu hỏi cho chủ bài

1. Duyệt 8 cảnh của bài Ánh sáng trong biển để dựng? Chủ bài trả lời ngày 2/1/2027: dựng theo kịch bản này.

## 10. Prompt ảnh bìa đề xuất (ImageGen)

```text
4:3 landscape, cover keyframe for a university oceanography lesson about light in the sea. Realistic split-level underwater photograph look, true colours, no neon, no glow.
The waterline crosses the frame at 15% from the top, calm sea and bright midday sky above. Below it, clear tropical offshore water: soft sun rays slant down, bright blue-green near the surface, deepening smoothly to dark blue and nearly black at the bottom of the frame.
On the left near the surface, one small red reef fish with its true red colour. Lower down on the right, the same kind of fish looks dull and almost black because no red light reaches it.
A white Secchi disk hangs on a thin line in the middle of the frame, clearly visible but slightly faded by the water.
No coastlines, no borders, no text, numbers, letters, logos, flags or people. Clear and readable at 400 px wide.
```
