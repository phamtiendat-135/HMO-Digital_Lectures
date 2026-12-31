# hoan-luu-nhiet-muoi — Dòng chảy biển sâu (Hoàn lưu nhiệt – muối): vì sao nước chìm và chảy dưới đáy đại dương

> Bản kịch bản soạn ngày 28/12/2026; **Duyệt 1** đã có ngày 28/12/2026 ("Duyệt, dựng đi"), giữ mọi đề xuất. Mục ghi "đề xuất, chờ duyệt" là người dựng tự đề xuất. Mọi số tính lại bằng `specs/hoan-luu-nhiet-muoi-so-lieu.py`. Tài liệu thiết kế đi kèm: `docs/superpowers/specs/2026-12-28-hoan-luu-nhiet-muoi-design.md`.

## 1. Định danh

| Mục | Giá trị |
|---|---|
| Phiếu yêu cầu | Lời nhờ của chủ bài ngày 20/12/2026: animation về deep ocean currents, "tập trung vào giải thích cơ chế hình thành" và "tại sao nó lại có tên khác, đó là Thermohaline Circulation". Chủ bài: TS. Phạm Tiến Đạt, Khoa KTTV&HDH |
| Học phần · Bài | Hải dương học đại cương · Bài 7 (Hải lưu), Phần 2: Hoàn lưu sâu (slide 21–32) |
| Đối tượng | Sinh viên năm 1; đã học nhiệt độ, độ muối, mật độ (Bài 4) và Hải lưu mặt (Bài 7, Phần 1) |
| Tầng | T2 (2D canvas, ≤ 500 KB) |
| Ý tưởng xuyên suốt | "Nước mặt lạnh đi và mặn lên thì nặng, nặng thì chìm; nước chìm gần hai cực lan rất chậm khắp đáy đại dương, tới tận Biển Đông." |
| Ảnh bìa | cảnh 5 (chỉ số 4, `xep-tang`), giây 20: ba khối nước đã xếp tầng trên mặt cắt Đại Tây Dương |

Mục tiêu học tập:
1. **Giải thích** vì sao mật độ, chứ không phải gió, làm nước sâu chuyển động.
2. **Nêu** ba cách làm nước mặt nặng thêm và nơi điều đó xảy ra mạnh nhất.
3. **Giải thích** tên gọi "hoàn lưu nhiệt – muối" bằng một ví dụ cho thấy phải đủ cả lạnh và mặn.
4. **Mô tả** đường đi của nước sâu từ gần hai cực tới Biển Đông và **ước tính** thời gian đi.

## 2. Đối chiếu phiếu và bản nháp 20/12

| Mục phiếu | Có / Thiếu | Ghi chú |
|---|---|---|
| 1 Học phần, bài, sinh viên năm mấy | Có | HDHDC, Bài 7, năm 1 |
| 2 Khái niệm một câu; điều sinh viên phải hiểu | Có (đề xuất) | ý tưởng xuyên suốt và mục tiêu 1–4 |
| 3 Các cảnh mong muốn | Có | cơ chế: cảnh 2, 3, 5; tên gọi: cảnh 4; phần còn lại theo mạch slide 21–32 |
| 4 Tài liệu gốc | Có | bài giảng HDHDC Bài 7, đọc slide 1–5 và 21–39 |
| 5 Hiểu sai thường gặp | Đề xuất, chờ duyệt | (a) nước sâu đứng yên; (b) cứ lạnh là chìm xuống đáy; (c) nước chìm ở khắp vùng cực; (d) băng chuyền là một ống liền chạy đều; (e) nước ở đáy Biển Đông lạnh vì tại chỗ không có nắng |
| Thuật ngữ Việt – Anh | Đề xuất, chờ duyệt | cuối mục 7 |

Bản nháp 7 cảnh của phiên 20/12 (chưa được duyệt) so với bài giảng:

| Cảnh bản nháp | Kết luận | Lý do |
|---|---|---|
| 1 Hai tầng đại dương | Giữ ý, vẽ lại | thêm cột nước Biển Đông bằng số đo phao Argo của bài giảng; bỏ "50–100 cm/s" và "1–10 cm/s" vì bài giảng dùng ≈ 1,8 m/s và ≈ 1,27 mm/s |
| 2 Mật độ: nhiệt độ và độ muối | Giữ, đổi số | dùng bảng slide 23 (29,5 / 2,5 °C; 33,2 / 34,6) thay cho 25 °C, 35; thêm hai thanh trượt |
| 3 Hai cách làm nước mặt nặng lên | Sửa | bài giảng có **ba** cách, thiếu bốc hơi; ba khung chạy cùng lúc |
| 4 Chìm đến đúng tầng | Gộp vào cảnh 5 | trong bản nháp, đường mật độ là số tự đặt và nước đáy "dừng ở 5.500 m" do mô hình hết đáy |
| 5 Lan trong lòng đại dương | Giữ ý, vẽ lại | thiếu Nước trung gian Nam Cực; các tầng là khối chữ nhật; đáy phẳng; hướng bắc nam ngược slide 27 |
| 6 Băng chuyền toàn cầu | Vẽ lại | đường bờ vẽ tay, nhiều chỗ dòng chảy đi xuyên đất liền, Thái Bình Dương bị cắt ở mép phải, 17 Sv thay cho 17,2 Sv |
| 7 Vì sao gọi là nhiệt muối | Làm mới | chỉ có chữ; thay bằng thí nghiệm ba khối nước (cảnh 4) |
| Hàm mật độ EOS-80 | Giữ nguyên | khớp bảng bài giảng trong 0,01 |
| Bốn câu hỏi | Giữ 2, thay 2 | xem mục 7 |

## 3. Số liệu và kiểm tra khoa học

σ₀ = mật độ ở áp suất mặt biển trừ 1.000 kg/m³, tính bằng EOS-80 (Millero và Poisson, 1981). Bài giảng tính bằng gsw (TEOS-10); sáu giá trị ở slide 23 và 25 tính lại lệch không quá 0,005.

| Đại lượng | Bài giảng ghi | Tính lại | Lệch | Nguồn |
|---|---|---|---|---|
| Biển Đông ở mặt → 2.000 m | 29,5 → 2,5 °C; 33,2 → 34,6; σ₀ 20,6 → 27,6 | phao 2902696, 22/9/2016: 29,45 °C, 33,24 ở 2 m; 2,49 °C, 34,61 ở 2.003 dbar | 0 | slide 4, 22, 31; số đo Argo tải lại từ kho GDAC, ngày 28/12 |
| Lạnh đi 27 °C / thêm muối 1,4 | +5,94 / +1,05 | +5,94 / +1,05 | 0 | slide 23 |
| Lạnh đi 29,5 → 19,5 °C | +2,98 | +2,98 (S = 34) | 0 | slide 24 |
| Thêm 1 độ muối do bốc hơi | +0,75 | +0,75 (29,5 °C) | 0 | slide 24 |
| Băng loại muối, −1,8 °C, S 35 → 36 | 28,18 → 29,00, +0,81 | 28,18 → 29,00, +0,81 | 0 | slide 24, 25 |
| Nước sâu Bắc Thái Bình Dương | 1,79 °C, S 34,64 | σ₀ = 27,70 | | slide 31 |
| Bắc Thái Bình Dương, nước mặt | | S = 32,8; ở −1,8 °C (điểm đóng băng) σ₀ = 26,39 | | Warren (1983), dẫn lại trong Emile-Geay và nnk. (2003) |
| Bắc Đại Tây Dương, nước mặt | | S = 34,9; σ₀ vượt 27,70 khi lạnh xuống dưới 4,1 °C; ở 2 °C là 27,89 | | Emile-Geay và nnk. (2003): 34,94 ở lớp mặt |
| Nước mặn mà ấm | 29,5 °C, S 34,6: σ₀ = 21,60 | 21,60 | 0 | slide 23 |
| Ba khối nước Đại Tây Dương | trung gian ≈ 1 km về bắc; sâu 2–4 km về nam; đáy sát đáy về bắc | | | slide 27 |
| AMOC ở 26,5°N | 17,2 Sv ≈ 1.143 × Mê Công | 1.143 | 0 | slide 28; McCarthy và nnk. (2015): 17,2 Sv, 4/2004–10/2012 |
| Một vòng băng chuyền | ≈ 1.000 năm (500–1.600) | | | slide 28 |
| Nước sâu | ≈ 1,27 mm/s; 40 km/năm | 1,27 mm/s = 110 m/ngày = 40 km/năm | 0 | slide 29 |
| Gulf Stream mỗi ngày | ≈ 154 km | 1,8 × 86,4 = **155,5 km** | +1,5 | slide 29; bài Hải lưu mặt đã dùng ≈ 155 km |
| Gulf Stream / nước sâu | ≈ 1.403 lần | 1,8 m/s ÷ 1,27 mm/s = **1.419** | +16 | slide 29 (1.403 ứng với 1,78 m/s); trên hình chỉ ghi "hơn một nghìn lần" |
| Eo Luzon | ngưỡng ≈ 2.400 m; 0,84 Sv ≈ 56 × Mê Công; lưu 30–70 năm | 56 | 0 | slide 31; Zhou và nnk. (2023): 0,84 ± 0,39 Sv, ngưỡng ~2.400 m, lưu trung bình ~50 năm |

Không còn số `[CẦN NGUỒN]`. Giới hạn ghi vào dòng nguồn hoặc lời giải thích:

- σ₀ là mật độ ở áp suất mặt biển, đủ để so sánh nước mặt với nước sâu trong bài này; so hai khối nước ở đáy phải tính thêm áp suất, nên cảnh 5 không ghi σ₀ của từng khối.
- 1,27 mm/s là số trung bình minh họa từ 40.000 km và 1.000 năm; dòng chảy biển sâu sát bờ tây nhanh hơn nhiều.
- Cảnh 5 và cảnh 6 là sơ đồ: đường đi của khối nước vẽ theo slide 26–28, không phải số đo.
- Đường đẳng sâu Natural Earth cách nhau 1.000 m nên không thấy được đáy kênh Bashi; ở cảnh 8, ngưỡng đặt đúng 2.400 m theo Zhou và nnk. (2023), phần đáy còn lại lấy từ đẳng sâu.

### Dữ liệu thật dùng trong hình

| Dữ liệu | Bộ | Dùng ở | Trạng thái |
|---|---|---|---|
| Nhiệt độ, độ muối theo độ sâu ở Biển Đông | phao Argo 2902696, chu kỳ 1 (22/9/2016), kho GDAC | cảnh 1, 2 | đã tải, đã đọc |
| Đường đẳng sâu 200, 1.000, …, 6.000 m | Natural Earth 1:10 triệu | đáy biển cảnh 5 (tuyến 76,5°S–69°N theo các bồn sâu phía tây Đại Tây Dương, tránh cung Scotia và mũi Flemish) và cảnh 8 (tuyến 115,5–127°E qua eo Luzon) | đã tải, đã dùng |
| Đường bờ thế giới | Natural Earth 1:110 triệu | cảnh 6 | cùng cách với `src/hai-luu-mat/the-gioi.js`, mở rộng tới 78°S để có biển Weddell và biển Ross |
| Đường bờ Biển Đông, chấm đảo Hoàng Sa, Trường Sa | `src/van-chuyen-ekman/duong-bo.js`, `bando-du-lieu.js` | cảnh 6, 8 | có sẵn |

## 4. Danh sách việc

| ID | Loại | Vị trí | Mô tả | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| S-01 | Dựng cảnh | Cảnh 1 `bien-sau` | Mặt cắt Biển Đông: lớp mặt chạy theo gió, nước sâu nhích rất chậm; máy đo hạ xuống 2.000 m, đường nhiệt độ vẽ dần | đường nhiệt độ đúng số đo Argo; hiện 29,5 °C và 2,5 °C |
| S-02 | Điều khiển | Cảnh 2 `mat-do` | Thanh trượt nhiệt độ (−1,8 đến 30 °C) và độ muối (32 đến 37); biểu đồ T–S có đường σ₀; bể nước với khối nước nổi, lơ lửng hoặc chìm | 29,5 / 33,2 → 20,55 (nổi); 2,5 / 34,6 → 27,61 (chìm); 2,5 / 33,2 → 26,49 |
| S-03 | Dựng cảnh | Cảnh 3 `ba-cach` | Ba khung cạnh nhau, chạy cùng lúc: lạnh đi, băng loại muối, bốc hơi | hiện +2,98; +0,81; +0,75 |
| S-04 | Dựng cảnh | Cảnh 4 `ten-goi` | Ba khối nước cùng thử chìm: mặn mà ấm; lạnh mà ít muối; vừa lạnh vừa mặn; chữ THERMO + HALINE ghép lại | chỉ khối thứ ba xuống sâu; có dòng "Bổ sung ngoài bài giảng: Warren (1983)" |
| S-05 | Dựng cảnh | Cảnh 5 `xep-tang` | Mặt cắt Đại Tây Dương nam → bắc, đáy thật; ba khối nước lan thành lưỡi mềm | trung gian ≈ 1 km về bắc; sâu 2–4 km về nam; đáy về bắc; trục có xích đạo |
| S-06 | Dựng cảnh | Cảnh 6 `bang-chuyen` | Bản đồ thế giới lấy Thái Bình Dương làm giữa; nơi chìm, nhánh sâu, nơi trồi, nhánh mặt | dòng không đi xuyên đất liền; có tên đại dương, xích đạo, vĩ tuyến, Hoàng Sa, Trường Sa |
| S-07 | Dựng cảnh | Cảnh 7 `cham-nghin-lan` | Hai làn chạy cùng lúc trong một ngày: 155 km và 110 m; sau đó vòng 1.000 năm | hai số đúng; "hơn một nghìn lần" |
| S-08 | Dựng cảnh | Cảnh 8 `bien-dong` | Mặt cắt qua eo Luzon, nước Thái Bình Dương tràn qua ngưỡng 2.400 m; bản đồ nhỏ | ngưỡng ở 2.400 m; Thái Bình Dương bên phải; có Hoàng Sa, Trường Sa |
| S-09 | Dữ liệu | `specs/hoan-luu-nhiet-muoi-du-lieu.py` | Tải và rút gọn Argo, đẳng sâu, đường bờ thành `src/hoan-luu-nhiet-muoi/du-lieu.js` | chạy lại cho cùng kết quả; ≤ 80 KB |
| S-10 | Mức nhãn | Mọi cảnh | `toi-gian`: giữ số chính, tên khối nước, tên đại dương, hai quần đảo; `tat`: không chữ | ảnh 390×844 |
| S-11 | Nội dung tự học | `noidung/hoan-luu-nhiet-muoi.json` | theo mục 7 | ≤ 67 tiếng mỗi đoạn; đúng 4 câu |
| S-12 | Trang chủ | `noidung/hoan-luu-nhiet-muoi.json` | `hocPhan` "Hải dương học đại cương", `bai` "Bài 7", tags có "hoàn lưu nhiệt – muối" để trang chủ xếp vào nhóm Hoàn lưu, `canhThumb` 4, `giayThumb` 20 | bài nằm cạnh Hải lưu mặt |

Quy tắc hình cho mọi cảnh (rút từ góp ý của chủ bài ở ba bài trước): mặt nước lượn mềm; đáy và bờ thoải, lấy từ số đo; không có khối mờ đè lên cảnh; các trường hợp trái nhau chạy cùng lúc; chú thích tối đa hai dòng; nhãn hai quần đảo nhỏ, đặt sát chấm đảo.

## 5. Phân tầng: **T2** · khối lượng **L**

- 2D đủ: ý chính là mặt cắt thẳng đứng (chìm, xếp tầng, tràn qua ngưỡng) và một bản đồ.
- Khối lượng L: 8 cảnh, hai mặt cắt đáy thật, một bản đồ thế giới, một cảnh có điều khiển.

## 6. Kịch bản cảnh

Thời gian theo tốc độ 1×. Mỗi cảnh ≤ 2 chú thích, mỗi chú thích ≤ 20 từ và ≤ 2 dòng.

| # | id | Loại | Giây | Hình và chuyển động | Chữ trên sân khấu (đầy đủ) | Giữ ở tối giản |
|---|---|---|---|---|---|---|
| 1 | `bien-sau` | có giờ | 0–22 | Mặt cắt Biển Đông, mặt nước lượn theo gió. Lớp 100–200 m trên cùng chạy nhanh, bên dưới hạt nước chỉ nhích. Máy đo hạ từ mặt xuống 2.000 m, bên phải vẽ dần đường nhiệt độ Argo | "Dòng chảy biển sâu: dưới nhảy mật độ, gió không với tới"; "Nước lạnh 2,5 °C này từ đâu đến?" | 29,5 °C; 2,5 °C |
| 2 | `mat-do` | tự do, `lap: 12` | | Trái: biểu đồ T–S với đường σ₀ cong, chấm cam là khối nước đang chọn. Phải: bể nước phân tầng (mặt 20,55, sâu 27,61), khối nước trôi tới tầng có mật độ bằng nó | "Nặng hơn xung quanh thì chìm"; giá trị σ₀ lớn | σ₀; chữ "nổi", "lơ lửng", "chìm" |
| 3 | `ba-cach` | có giờ | 22–44 | Ba khung chạy cùng lúc: gió lạnh lấy nhiệt; băng dày dần, hạt muối rơi xuống; nắng làm nước bay hơi, muối ở lại. Dưới mỗi khung dòng nước nặng chìm, số σ₀ tăng dần. Cuối cảnh khung 1 và 2 sáng lên | "Ba cách làm nước mặt nặng thêm"; "Gần cực: vừa lạnh vừa có băng" | +2,98; +0,81; +0,75 |
| 4 | `ten-goi` | có giờ | 44–70 | Ba cột nước cạnh nhau, có vạch ngang "nước sâu 27,70". Cả ba cùng thử chìm: A dừng ngay sát mặt, B lạnh dần tới lúc đóng băng nhưng dừng ở tầng nông, C lạnh dần rồi xuống sâu. Sau đó "THERMO nhiệt" và "HALINE muối" ghép thành tên | "Mặn mà ấm: nổi"; "Lạnh mà ít muối: chìm nông"; "Lạnh và mặn: chìm sâu" | tên ba khối; "nhiệt + muối" |
| 5 | `xep-tang` | có giờ | 70–96 | Mặt cắt Đại Tây Dương, Nam Cực bên trái, Greenland bên phải. Nước sâu chìm ở bắc rồi chảy về nam; nước đáy từ Nam Cực luồn xuống dưới, đi về bắc; nước trung gian đi về bắc ở 1 km | "Nặng nhất nằm sát đáy, nhẹ hơn nằm trên" | tên ba khối nước |
| 6 | `bang-chuyen` | có giờ | 96–122 | Bản đồ thế giới. Chấm tím ở nơi chìm (Greenland – Labrador, Weddell, Ross) nhấp nháy; nhánh sâu xanh lan dần sang Ấn Độ Dương, Thái Bình Dương; mũi tên trồi; nhánh mặt cam trở về | "17,2 Sv, bằng 1.143 sông Mê Công"; "Một vòng khoảng 1.000 năm" | tên đại dương; 1.000 năm |
| 7 | `cham-nghin-lan` | có giờ | 122–138 | Hai làn song song, đồng hồ chạy một ngày: vật trên Gulf Stream đi hết chiều ngang (155 km), vật trên nước sâu gần như đứng yên; kính lúp cho thấy 110 m, cỡ một sân bóng đá. Sau đó một vòng tròn 40.000 km với kim 1.000 năm | "Một ngày: 155 km và 110 m"; "Chậm hơn hơn một nghìn lần" | 155 km; 110 m |
| 8 | `bien-dong` | có giờ | 138–162 | Mặt cắt qua eo Luzon, Thái Bình Dương bên phải. Nước lạnh tràn qua ngưỡng 2.400 m, đổ dốc vào Biển Đông rồi trải đều dưới 2.000 m. Bản đồ nhỏ chỉ tuyến cắt. Máy đo của cảnh 1 hiện lại, mũi tên nối nước lạnh với eo Luzon | "Nước Thái Bình Dương tràn qua ngưỡng 2.400 m"; "Lạnh và mặn → nặng → chìm → lan tới Biển Đông" | 2.400 m; 0,84 Sv |

Tổng thời lượng cảnh có giờ (`thoiLuong`): 162 s.

## 7. Nội dung tự học

`ten`: Dòng chảy biển sâu (Hoàn lưu nhiệt – muối)  
`moTa`: Nước mặt lạnh đi và mặn lên thì nặng, chìm gần hai cực, rồi lan rất chậm khắp đáy đại dương tới tận Biển Đông.  
`nguon`: "Nguồn: bài giảng HDHDC Bài 7 (Phạm Tiến Đạt); phao Argo 2902696; mật độ tính bằng EOS-80 (Millero và Poisson, 1981); Warren (1983); Emile-Geay và nnk. (2003); Talley (2013); McCarthy và nnk. (2015); Zhou và nnk. (2023); đường bờ và độ sâu Natural Earth."

### Mục tiêu bài học (`tomTat`)

- **Kiến thức:** Dòng chảy biển sâu do chênh lệch mật độ, mà mật độ do nhiệt độ và độ muối quyết định. Nước mặt nặng thêm khi lạnh đi, khi băng loại muối hoặc khi bốc hơi. Nước chìm ở vài vùng gần hai cực rồi lan khắp đại dương trong khoảng 1.000 năm.
- **Kỹ năng:** Đọc biểu đồ nhiệt độ – độ muối để biết khối nước nào nặng hơn. Đổi tốc độ mm/s sang km/năm. Ước tính thời gian nước sâu đi một quãng đường.
- **Ứng dụng:** Giải thích nguồn gốc nước lạnh dưới đáy Biển Đông. Làm cơ sở để hiểu vai trò của AMOC với khí hậu.

### Giải thích từng cảnh (đề xuất, chờ duyệt)

**Cảnh 1 — Dòng chảy biển sâu là gì.** Gió chỉ kéo được lớp nước 100–200 m trên cùng. Dưới nhảy mật độ, nước vẫn chảy nhưng rất chậm: đó là dòng chảy biển sâu. Thả máy đo xuống Biển Đông, nhiệt độ giảm từ 29,5 °C ở mặt còn 2,5 °C ở 2.000 m. Dưới đó không có gió. Vậy cái gì làm nước sâu chuyển động, và nước lạnh này từ đâu đến?

**Cảnh 2 — Mật độ: nhiệt độ và độ muối.** Nước nặng hơn xung quanh thì chìm. Độ nặng đó là mật độ, do nhiệt độ và độ muối quyết định; σ₀ là mật độ trừ đi 1.000. Kéo hai thanh trượt và xem khối nước nổi, lơ lửng hay chìm. Từ nước mặt Biển Đông, làm lạnh 27 °C thì σ₀ tăng 5,94, còn thêm 1,4 độ muối chỉ tăng 1,05.

Bảng `bang`: cột Nhiệt độ (°C) | Độ muối | σ₀; dòng: 29,5 | 33,2 | 20,55; 2,5 | 33,2 | 26,49; 29,5 | 34,6 | 21,60; 2,5 | 34,6 | 27,61.

**Cảnh 3 — Ba cách làm nước mặt nặng thêm.** Một, lạnh đi: từ 29,5 xuống 19,5 °C, σ₀ tăng 2,98. Hai, đóng băng: băng gần như không giữ muối, nước còn lại mặn hơn; độ muối từ 35 lên 36 thì σ₀ tăng 0,81. Ba, bốc hơi: nước bay đi, muối ở lại; thêm 1 độ muối, σ₀ tăng 0,75. Gần cực vừa lạnh vừa có băng nên nước chìm sâu nhất.

**Cảnh 4 — Vì sao gọi là hoàn lưu nhiệt – muối.** Nước nhiệt đới mặn mà ấm thì vẫn nổi. Bắc Thái Bình Dương lạnh nhưng ít muối: lạnh tới lúc đóng băng, σ₀ chỉ đạt 26,39, chưa bằng nước sâu 27,70. Bắc Đại Tây Dương vừa lạnh vừa mặn nên chìm sâu. Phải đủ cả nhiệt và muối, vì vậy có tên hoàn lưu nhiệt – muối (thermohaline): thermo là nhiệt, haline là muối.

**Cảnh 5 — Nước chìm xếp tầng theo mật độ.** Cắt dọc Đại Tây Dương từ Nam Cực tới Greenland. Nước sâu Bắc Đại Tây Dương chìm gần Greenland, chảy về nam ở độ sâu 2–4 km. Nước đáy Nam Cực nặng nhất, luồn xuống dưới cùng và tỏa lên phía bắc. Nước trung gian Nam Cực nhẹ hơn, đi về bắc ở khoảng 1 km. Mỗi khối nước nằm đúng tầng của nó.

**Cảnh 6 — Băng chuyền đại dương.** Nước chìm ở vài vùng nhỏ gần Greenland và quanh Nam Cực, lan dưới sâu sang Ấn Độ Dương, Thái Bình Dương, rồi trồi dần lên và theo lớp mặt trở về. Nhánh Đại Tây Dương (AMOC) chở 17,2 Sv, bằng 1.143 sông Mê Công. Một vòng mất khoảng 1.000 năm. Nước trồi lên được là nhờ gió quanh Nam Cực và sự xáo trộn dưới sâu.

**Cảnh 7 — Chậm hơn một nghìn lần.** Trong một ngày, Gulf Stream đi khoảng 155 km, còn nước sâu chỉ nhích 110 m, cỡ một sân bóng đá. Cách tính: vòng 40.000 km đi trong 1.000 năm là 40 km mỗi năm, tức 1,27 mm/s. Đây là số trung bình để hình dung; tốc độ thật khác nhau tùy nơi, dòng chảy biển sâu sát bờ tây đại dương nhanh hơn.

**Cảnh 8 — Nước sâu vào Biển Đông.** Eo Luzon là lối duy nhất cho nước sâu, ngưỡng khoảng 2.400 m. Nước Thái Bình Dương lạnh và nặng tràn qua ngưỡng, khoảng 0,84 Sv, bằng 56 sông Mê Công, rồi lấp đầy đáy Biển Đông và ở lại 30–70 năm. Vậy nước 2,5 °C ở 2.000 m từng chìm gần cực, đi qua Thái Bình Dương, rồi mới tới đây.

### Câu hỏi tự kiểm tra (đề xuất, chờ duyệt)

**hoan-luu-nhiet-muoi-q1** (nhớ – hiểu). Vì sao dòng chảy biển sâu còn được gọi là hoàn lưu nhiệt – muối?  
A. Vì nó chỉ có ở vùng biển ấm và mặn B. Vì nhiệt độ và độ muối quyết định mật độ, và mật độ làm nước chìm C. Vì gió mang nhiệt và muối xuống đáy D. Vì nhiệt độ và độ muối của nước sâu không đổi  
Đáp án: **B**. Thermo là nhiệt, haline là muối; hai đại lượng này làm nước nặng hay nhẹ.

**hoan-luu-nhiet-muoi-q2** (nhớ – hiểu). Quanh Nam Cực, nước mặt đã lạnh tới điểm đóng băng. Điều gì còn làm nước nặng thêm?  
A. Nước lạnh thêm nữa B. Mưa và tuyết rơi nhiều C. Băng hình thành, muối bị đẩy xuống nước bên dưới D. Gió thổi mạnh hơn  
Đáp án: **C**. Nước không lạnh hơn điểm đóng băng, nên chỉ còn độ muối tăng khi băng loại muối.

**hoan-luu-nhiet-muoi-q3** (vận dụng). Khối A: 2 °C, độ muối 34,9 (σ₀ = 27,89). Khối B: −1,8 °C, độ muối 32,8 (σ₀ = 26,39). Khối nào chìm sâu hơn?  
A. B, vì lạnh hơn B. A, vì độ muối cao bù được phần ấm hơn C. Hai khối như nhau D. Không so sánh được  
Đáp án: **B**. σ₀ của A lớn hơn 1,50 kg/m³; lạnh hơn chưa chắc đã nặng hơn.

**hoan-luu-nhiet-muoi-q4** (vận dụng). Nước sâu đi khoảng 40 km mỗi năm. Đi 12.000 km mất khoảng bao lâu?  
A. 3 năm B. 30 năm C. 300 năm D. 3.000 năm  
Đáp án: **C**. 12.000 ÷ 40 = 300 năm.

### Thuật ngữ Việt – Anh (đề xuất, chờ duyệt)

| Tiếng Việt | Tiếng Anh |
|---|---|
| dòng chảy biển sâu | deep ocean current |
| hoàn lưu nhiệt – muối | thermohaline circulation |
| hoàn lưu đảo lộn kinh hướng Đại Tây Dương | Atlantic meridional overturning circulation (AMOC) |
| băng chuyền đại dương | ocean conveyor belt |
| nhảy mật độ | pycnocline |
| sự loại muối khi đóng băng | brine rejection |
| khối nước | water mass |
| Nước sâu Bắc Đại Tây Dương | North Atlantic Deep Water (NADW) |
| Nước đáy Nam Cực | Antarctic Bottom Water (AABW) |
| Nước trung gian Nam Cực | Antarctic Intermediate Water (AAIW) |
| nước trồi | upwelling |
| ngưỡng (eo biển) | sill |

## 7b. Nguồn và bản quyền

| Nội dung | Nguồn | Xử lý |
|---|---|---|
| Mạch bài, số trên slide | Bài giảng HDHDC Bài 7, Phạm Tiến Đạt (2026), slide 3–5, 21–32 | theo lệ của bài Hải lưu mặt: số trong bài giảng là số của chủ bài |
| Mật độ | Millero và Poisson (1981), Deep-Sea Res. 28A, doi:10.1016/0198-0149(81)90122-9 | ghi ở dòng nguồn |
| Vì sao Bắc Thái Bình Dương không tạo nước sâu | Warren (1983), J. Mar. Res. 41, 327–347; Emile-Geay và nnk. (2003), J. Geophys. Res. 108, doi:10.1029/2001JC001058 | cảnh 4, ghi "Bổ sung ngoài bài giảng" |
| Nước trồi nhờ gió quanh Nam Cực và xáo trộn | Talley (2013), Oceanography 26(1), 80–97, doi:10.5670/oceanog.2013.07; Kuhlbrodt và nnk. (2007), Rev. Geophys. 45, RG2001, doi:10.1029/2004RG000166 | một câu ở cảnh 6, ghi "Bổ sung ngoài bài giảng" |
| AMOC 17,2 Sv | McCarthy và nnk. (2015), Prog. Oceanogr. 130, 91–111, doi:10.1016/j.pocean.2014.10.006 | |
| Eo Luzon | Zhou và nnk. (2023), Nat. Commun. 14, doi:10.1038/s41467-023-37767-4 | trích bằng tác giả, năm, tạp chí, không chép tên bài |
| Số đo Biển Đông | Argo GDAC, phao 2902696 | |
| Đường bờ, đẳng sâu | Natural Earth (phạm vi công cộng) | |
| Hình Segar ở slide 26, 28 và hình slide 27 | Segar; bài giảng HMO Week 7 | **không dùng**; mọi hình tự vẽ |

## 8. Checklist nghiệm thu

1. `animations/hoan-luu-nhiet-muoi/index.html` ≤ 500 KB; 0 request ra ngoài; 0 lỗi console ở 3 khung (1024×768, 390×844, 844×390).
2. Cảnh 1: đường nhiệt độ đi qua 29,5 °C ở mặt và 2,5 °C ở 2.000 m; hạt nước sâu chuyển động, không đứng yên.
3. Cảnh 2: bốn cặp giá trị ở bảng cho đúng σ₀ trong 0,01.
4. Cảnh 3 hiện đủ +2,98; +0,81; +0,75; ba khung chạy cùng lúc.
5. Cảnh 4: khối B dừng trên vạch 27,70 ở mọi thời điểm; khối C chỉ vượt vạch sau khi lạnh xuống dưới 4,1 °C; có dòng "Bổ sung ngoài bài giảng".
6. Cảnh 5: chiều chảy của ba khối nước đúng slide 27; nước đáy nằm dưới nước sâu ở mọi vĩ độ có cả hai; không hạt nào đi xuyên đáy.
7. Cảnh 6: không điểm nào của nhánh sâu và nhánh mặt nằm trong đa giác đất liền (kiểm bằng mã); có xích đạo, vĩ tuyến, tên ba đại dương.
8. Cảnh 6 và 8: có chấm và nhãn "Quần đảo Hoàng Sa (Việt Nam)", "Quần đảo Trường Sa (Việt Nam)" ở cả mức `toi-gian`.
9. Cảnh 8: dòng tràn chỉ đi từ phải (Thái Bình Dương) sang trái, qua ngưỡng 2.400 m.
10. Tua tới giây X, tua đi nơi khác, quay lại giây X: hai ảnh giống nhau (`ve(t)` thuần).
11. `node tools/tu-cam.mjs` và `--toan-bo` sạch; chú thích ≥ 36 px, nhãn ≥ 30 px (trừ nhãn hai quần đảo); Giải thích ≤ 67 tiếng.
12. fps trên điện thoại thật và chữ trên máy chiếu: kiểm tay.

## 9. Ngoài phạm vi

- Phần 3 của bài giảng: vận chuyển nhiệt, carbon, AMOC yếu đi (slide 33–36).
- Hải lưu mặt, Coriolis, Ekman (đã có bài `hai-luu-mat`, `hieu-ung-coriolis`, `van-chuyen-ekman`).
- Chất đánh dấu CFC, tritium (slide 29); dòng biên tây dưới sâu (chỉ nhắc một câu ở cảnh 7).
- Mô phỏng số hoàn lưu ba chiều.

## Câu hỏi cho chủ bài

1. Cảnh 4 so sánh Bắc Đại Tây Dương với Bắc Thái Bình Dương để giải thích tên gọi. Phần này ngoài bài giảng (Warren, 1983). — *Đề xuất:* giữ, ghi rõ "Bổ sung ngoài bài giảng".
2. Cảnh 6 thêm một câu: nước sâu trồi lên nhờ gió quanh Nam Cực và xáo trộn (Talley, 2013), để sinh viên không nghĩ mật độ một mình kéo được cả vòng. — *Đề xuất:* giữ một câu.
3. Slide 29 ghi 154 km/ngày và 1.403 lần; với 1,8 m/s thì ra 155 km/ngày và khoảng 1.419 lần. — *Đề xuất:* animation ghi 155 km và "hơn một nghìn lần"; anh sửa slide khi tiện.
4. Đoạn Giải thích, 4 câu hỏi và bảng thuật ngữ ở mục 7 có cần sửa gì không?

## Thay đổi khi dựng (sau Duyệt 1)

- Cảnh 2 mở với khối nước 2,5 °C, độ muối 33,2 (dòng thứ hai của bảng) để người xem thấy ngay khối nước chìm tới tầng của nó; giá trị nước mặt vẫn chọn được bằng thanh trượt.
- Cảnh 2: bể nước dùng cột nước Argo thật, thước độ sâu theo căn bậc hai để nhìn rõ lớp trên.
- Cảnh 4: ba cột đặt theo thước σ₀ (nhẹ ở trên, nặng ở dưới), không theo độ sâu; ghi rõ ở dòng ghi chú.
- Cảnh 7: chú thích thứ hai đổi thành "Gulf Stream nhanh gấp hơn 1.000 lần nước sâu" cho dễ đọc.
- Cảnh 7: 1,8 m/s ứng với 155,5 km một ngày; hình ghi 155 km cho khớp bài Hải lưu mặt.
- Góp ý Duyệt 2 (28/12): cảnh 2 thêm thang σ₀ giữa hai hình, cùng mốc và cùng màu với thước σ₀ của bể nước; đường cam nối giá trị của khối nước ở cả hai hình. Ở mức tối giản cả hai thang vẫn có số. Cảnh 4 ở mức tối giản thêm số trên thước và σ₀ của từng khối.
- Tên bài theo lời chủ bài ngày 28/12: "Dòng chảy biển sâu (Hoàn lưu nhiệt – muối)"; trong lời bài dùng "dòng chảy biển sâu" và "hoàn lưu nhiệt – muối" (gạch ngang ngắn, có dấu cách hai bên). Pycnocline là "nhảy mật độ" (Duyệt 2, 28/12). Giữ "nước sâu" khi nói về khối nước, và giữ tên phần của bài giảng gốc ở mục 1.
