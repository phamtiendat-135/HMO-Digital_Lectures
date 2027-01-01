# phan-tang-nuoc-bien — Nhiệt độ, độ muối, mật độ nước biển theo độ sâu

> **Trạng thái: đã dựng, chủ bài duyệt gộp (Duyệt 2) ngày 31/12/2026.** Duyệt 1: chủ bài duyệt cả 8 cảnh ngày 31/12/2026. Những chỗ khác kịch bản ghi ở mục 10.

## 1. Định danh

| Mục | Giá trị |
|---|---|
| Phiếu yêu cầu | yêu cầu của chủ bài trong kênh dự án ngày 31/12/2026 ("Soạn kịch bản Bài 3"); chủ bài: Phạm Tiến Đạt |
| Học phần · Bài | Hải dương học đại cương · Bài 3 (phần theo độ sâu) |
| Đối tượng | sinh viên năm 1; chưa cần học bài nào trước |
| Tầng | T2 (2D, ≤ 500 KB) |
| Ý tưởng xuyên suốt | "Nước nhẹ nằm trên, nước nặng nằm dưới; nhiệt độ và độ muối quyết định nước nặng hay nhẹ, và nhảy mật độ ngay dưới lớp trộn ngăn nước mặt với nước sâu." |
| Ảnh bìa | đề xuất: ảnh ImageGen do chủ bài tạo theo prompt, như các bài trước; dự phòng: cảnh 0, giây 16 (máy đo ở khoảng 700 m, ba đường đang vẽ) |

Mục tiêu học tập:
1. **Mô tả** ba lớp nước theo nhiệt độ và chỉ ra nhảy nhiệt, nhảy mật độ trên một profile thật ở Biển Đông.
2. **Giải thích** vì sao lớp trộn dày, mỏng theo mùa và vì sao độ muối ở Biển Đông không tăng đều theo độ sâu.
3. **So sánh** phần góp của nhiệt độ và độ muối vào mật độ ở nhiệt đới và ở vĩ độ cao.
4. **Tính** độ ổn định E và chu kỳ dao động của hạt nước từ hai mực đo.

### Vì sao tách Bài 3 thành ba bài

Bài 3 có 10 câu trong đề cương ôn thi HDHDC 2026, trải từ tính chất của phân tử nước tới độ ổn định. Một bài 8 cảnh không chứa hết, nên đề xuất:

| Bài | Nội dung | Câu ôn thi |
|---|---|---|
| A (kịch bản này) | nhiệt độ, độ muối, mật độ theo độ sâu; độ ổn định | 4, 7, 9, 10, phần theo độ sâu của câu 3 |
| B | bản đồ nhiệt độ, độ muối, mật độ mặt biển | 5, 6, 8 |
| C | tính chất khác thường của nước, vai trò điều hòa khí hậu, thành phần muối | 1, 2, phần còn lại của câu 3 |

Làm A trước vì đây là phần khó hình dung nhất trên slide tĩnh, và là nền cho các bài Kênh SOFAR, Vận chuyển Ekman, Dòng chảy biển sâu.

| Câu | Chủ đề | Nằm ở đâu |
|---|---|---|
| 1 | Tính chất khác thường của nước, băng nổi | Bài C |
| 2 | Biển điều hòa khí hậu | Bài C |
| 3 | Thành phần, độ muối; độ muối theo độ sâu | Phần theo độ sâu: cảnh 1, 5; phần còn lại: Bài C |
| 4 | Nhiệt độ theo độ sâu | Cảnh 1–4 |
| 5 | Phân bố nhiệt độ mặt biển | Cảnh 4 chạm một phần; Bài B |
| 6 | Phân bố độ muối mặt biển | Bài B |
| 7 | Phương trình trạng thái | Cảnh 6 |
| 8 | Phân bố mật độ mặt biển | Cảnh 4 chạm một phần; Bài B |
| 9 | Mật độ theo độ sâu | Cảnh 1, 6, 7, 8 |
| 10 | Độ ổn định của nước biển | Cảnh 7, 8 |

## 2. Đối chiếu phiếu

| Mục phiếu | Có / Thiếu | Ghi chú |
|---|---|---|
| 1 Học phần, bài, sinh viên năm mấy | Có | HDHDC, Bài 3, năm 1 |
| 2 Khái niệm một câu; điều sinh viên phải hiểu | đề xuất, chờ duyệt | mục 1 |
| 3 Các cảnh mong muốn | đề xuất, chờ duyệt | 8 cảnh ở mục 6, theo thứ tự của bài giảng: nhiệt độ → độ muối → mật độ → độ ổn định → vận dụng |
| 4 Tài liệu gốc | Có | bài giảng HDHDC Bài 3 (72 trang) và đề cương ôn thi HDHDC 2026 của chủ bài |
| 5 Hiểu sai thường gặp | đề xuất, chờ duyệt | mỗi cảnh sửa một hiểu sai, ghi ở mục 6 |
| Thuật ngữ Việt – Anh | đề xuất, chờ duyệt | bảng cuối mục 7; dùng chữ theo giáo trình (lớp trộn, nhảy nhiệt, nhảy mật độ), nhắc chữ trong slide một lần ở cảnh 2 và cảnh 7 |

## 3. Số liệu và kiểm tra khoa học

Mọi số dưới đây in ra từ `specs/phan-tang-nuoc-bien-so-lieu.py` (chạy lại ngày 31/12/2026, khoảng 1 phút). Mật độ tính bằng TEOS-10; so với EOS-80 dùng trong bài Dòng chảy biển sâu, σ₀ lệch không quá 0,02 kg/m³ nên hai bài không mâu thuẫn.

| Cảnh | Số dùng trong bài | Nguồn và cách tính |
|---|---|---|
| 1 | 28,9 °C (10 m), 15,3 °C (200 m), 2,5 °C (1.984 m); độ muối 33,43 → 34,61 (146 m) → 34,42 (497 m); σ₀ 20,91 → 25,57 → 27,64. | Phao Argo 2902745, chu kỳ 41, ngày 18/6/2018, 12,9°N, 115,1°E. Phao đo khi tự nổi lên; hình vẽ máy đo thả từ tàu cho dễ theo dõi, và dòng ghi chú nói rõ điều này. |
| 2 | Từ 40 xuống 50 m giảm 2,9 °C; từ 40 xuống 100 m giảm 9,4 °C. | Phao Argo 2902745. Tỉ lệ ba phần tư nước đại dương ở 0–5 °C: slide 35 (Segar). Đáy lớp trộn: lạnh hơn mức 10 m 0,2 °C, theo de Boyer Montégut và nnk. (2004). |
| 3 | Lớp trộn tháng 1 đến 12: 65, 35, 30, 20, 20, 20, 25, 30, 30, 45, 58, 65 m. Gió: 9,7; 7,9; 6,7; 5,6; 4,8; 6,2; 6,2; 6,4; 4,9; 8,1; 9,2; 10,3 m/s. Nước ở 10 m: 24,0 °C (tháng 1), 28,8 °C (tháng 5). | Trung vị 2.816 profile Argo, 2006–2022, vùng 17–21°N, 112–118°E. Gió 10 m: ERA5, 2012–2021. |
| 4 | 5°N: 29,3 °C (10 m), 13,3 °C (200 m), 4,7 °C (1.000 m). 51°N: 6,9; 4,0; 2,8 °C; độ muối 32,61 → 33,78 ở 200 m. | 914 profile Argo, 170°E–170°W, từ năm 2010, trung bình theo dải 2° vĩ độ. |
| 5 | Phía tây eo: mặt 33,7; 34,58 (140 m); 34,42 (450 m). Phía đông: mặt 34,6; 34,88 (155 m); 34,18 (600 m). | Argo, 18,5–21,5°N, trung vị theo từng độ kinh. Nguồn gốc nước muối cao: Qu và nnk. (2000), doi:10.1029/1999JC900323. |
| 6 | Biển Đông 10 → 200 m: σ₀ tăng 4,66, riêng nhiệt độ 3,79, riêng độ muối 0,84. Ở 51°N: tăng 1,27; 0,34; 0,92. Áp suất làm mật độ ở 1.984 m tăng thêm 9,2 kg/m³ (1.036,8 so với 1.027,6). | TEOS-10 (IOC, SCOR và IAPSO, 2010); phao 2902745 và 914 profile của cảnh 4. Hai phần góp cộng lại lệch 100% khoảng 1% vì mật độ không thay đổi theo đường thẳng. |
| 7 | 10 → 40 m: Δσ₀ 0,017, E 5,6 × 10⁻⁷ m⁻¹, 45 phút. 50 → 100 m: 2,59; 5,1 × 10⁻⁵; 4,7 phút. 1.000 → 1.500 m: 0,20; 3,9 × 10⁻⁷; 54 phút. | Tính từ phao 2902745, bỏ qua ma sát. Tính theo σ₀ cho sinh viên làm được bằng tay; tính ở áp suất tại chỗ thì lớp sâu là 48 phút, hai lớp trên không đổi. Ghi ở dòng ghi chú. |
| 8 | Phao phía nam (2901144): 10 m 29,1 → 26,4 °C; 60 m 20,1 → 24,1 °C; lớp trộn 20 → 30 m; trung bình 0–75 m 24,75 → 25,03 °C. | Đường đi bão: JMA, qua Digital Typhoon. Phao Argo 2900822, 2901145, 2901146, 2900834, 2901144. Hai lần đo cách nhau 4–8 ngày nên có lẫn ảnh hưởng của dòng chảy và sóng nội; ghi ở dòng ghi chú. Vai trò của khuấy trộn: Price (1981), 85% dòng nhiệt vào lớp trộn là do nước bị cuốn từ dưới lên. |

Chọn phao 2902745 thay cho phao 2902696 (đã dùng ở Kênh SOFAR và Dòng chảy biển sâu) vì lớp trộn của phao 2902696 ngày đo chỉ dày 15 m, khó thấy ba lớp; phao 2902745 có 112 mức đo, cờ chất lượng đều là 1, lớp trộn 45 m.

### So với bài giảng

| Slide | Bài giảng ghi | Tính lại | Cách dùng trong bài |
|---|---|---|---|
| Slide 35 | Nhiệt độ giảm vài chục độ trong vài trăm mét | Số đo cao nhất là 16 °C trong 200 m đầu (5°N, 180°); ở Biển Đông 13,6 °C | Bài dùng số đo |
| Slide 46 | Độ muối cực tiểu ở khoảng 600–1.000 m | Đúng với Thái Bình Dương (600 m ở phía đông eo Luzon); ở Biển Đông là 450–500 m | Bài ghi cả hai |
| Slide 56 | β ≈ 7,6 × 10⁻⁴ đi cùng α ở 20 °C | 7,6 là giá trị ở 10 °C; ở 20 °C là 7,4 × 10⁻⁴, lệch 2% | Câu hỏi 4 dùng 7,4 |
| Slide 51, 57, 65 | bảng Δρ theo nhiệt độ nền; ví dụ 20,85 → 23,54, nhiệt độ góp 85%; chu kỳ 7,6 phút và 105 phút | tính lại khớp | giữ |

Không có số nào ở trạng thái `[CẦN NGUỒN]`.

Giới hạn cần ghi trên hình hoặc trong lời giải thích:
- Cảnh 1: phao đo khi nổi lên; hình vẽ máy đo thả từ tàu.
- Cảnh 3: số trung vị của nhiều năm; từng ngày lớp trộn có thể dày, mỏng khác nhiều.
- Cảnh 7: bỏ qua ma sát và pha trộn của hạt nước với xung quanh.
- Cảnh 8: hai lần đo cách nhau 4–8 ngày; bốn phao phía bắc lạnh đi cả ở trung bình 0–75 m, tức là ngoài khuấy trộn còn có nước trồi và dòng chảy. Vì vậy phần giải thích dùng phao phía nam.

Dữ liệu không tải được từ máy dựng: WOA23 của NOAA. Bài A không cần. Bài B cần bản đồ độ muối mặt biển, nên khi làm bài B phải lấy WOA23 từ máy của chủ bài hoặc dựng bản đồ từ Argo.

## 4. Danh sách việc

| ID | Loại | Vị trí | Mô tả | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| S-01 | Khoa học | `src/phan-tang-nuoc-bien/du-lieu.js` | sinh dữ liệu từ script số liệu: profile chính, 12 tháng, mặt cắt 180°, mặt cắt eo Luzon, 5 phao bão, đường đi bão | đọc lại đúng các số ở mục 3 |
| S-02 | Khoa học | `mo-hinh.js` | σ₀, phần góp nhiệt độ và độ muối, E, chu kỳ | test số: 4,66 và 81%; 1,27 và 73%; 4,7 phút; 54 phút |
| S-03 | Dựng cảnh | Cảnh 1 | Thả máy đo xuống Biển Đông | số và chữ như mục 6; chạy theo giây 0–20 |
| S-04 | Dựng cảnh | Cảnh 2 | Ba lớp nước theo nhiệt độ | số và chữ như mục 6; chạy theo giây 20–42 |
| S-05 | Dựng cảnh, điều khiển | Cảnh 3 | Lớp trộn dày, mỏng theo mùa | số và chữ như mục 6; Thanh trượt tháng 1–12, mặc định tháng 5. |
| S-06 | Dựng cảnh, điều khiển | Cảnh 4 | Đi từ xích đạo lên vĩ độ cao | số và chữ như mục 6; Thanh trượt vĩ độ 1–53°N, bước 2°, mặc định 51°N. |
| S-07 | Dựng cảnh | Cảnh 5 | Độ muối không tăng đều theo độ sâu | số và chữ như mục 6; chạy theo giây 42–68 |
| S-08 | Dựng cảnh, điều khiển | Cảnh 6 | Nhiệt độ hay độ muối làm nước nặng thêm? | số và chữ như mục 6; Chọn cho thay đổi: cả hai, chỉ nhiệt độ, chỉ độ muối, kể cả áp suất. |
| S-09 | Dựng cảnh, điều khiển | Cảnh 7 | Đẩy hạt nước xuống thêm 10 m rồi thả ra | số và chữ như mục 6; Chọn cách xếp lớp: số đo thật; nước trên dưới nặng bằng nhau (phiếm định, hạt đứng yên chỗ mới); nước nặng nằm trên (bất ổn định, hạt chìm tiếp). |
| S-10 | Dựng cảnh, điều khiển | Cảnh 8 | Khi bão khuấy qua nhảy mật độ | số và chữ như mục 6; Chọn phao: 5 phao, mặc định phao phía nam đường đi. |
| S-11 | Mức nhãn | Mọi cảnh | tối giản và tắt chữ theo cột "Giữ ở mức tối giản" ở mục 6 | ảnh 390×844 |
| S-12 | Nội dung tự học | `noidung/phan-tang-nuoc-bien.json` và bản tiếng Anh | mục 7 | ≤ 67 tiếng mỗi đoạn; đúng 4 câu |
| S-13 | Trang chủ | `noidung/phan-tang-nuoc-bien.json` | `hocPhan`, `bai` "Bài 3", `tags`: nhiệt độ, độ muối, mật độ, nhảy nhiệt, nhảy mật độ, độ ổn định, Argo, Biển Đông | bài hiện đúng chủ đề |
| S-14 | Liên kết | cảnh 1, 6, 8 | dẫn sang Kênh SOFAR (nhiệt độ và vận tốc âm), Dòng chảy biển sâu (nước nặng chìm), Vận chuyển Ekman (nước trồi) | ba liên kết mở đúng bài |

## 5. Phân tầng: **T2** · khối lượng **L**

- 2D đủ vì ý chính nằm trên trục độ sâu; bản đồ chỉ để định vị.
- 8 cảnh, có dữ liệu thật và tính mật độ trong trình duyệt. Dữ liệu ước tính dưới 60 KB.

## 6. Kịch bản cảnh

Cảnh có giờ: 1, 2, 5, tổng `thoiLuong` 68 s. Cảnh tự do: 3, 4, 6, 7, 8. Thước độ sâu giãn ở lớp trên (theo căn bậc hai) ở các cảnh 1, 2, 4, 6 và ghi rõ trên hình.

| # | id | Loại | Giây | Hình và chuyển động | Chữ trên sân khấu (mức đầy đủ) | Giữ ở mức tối giản | Điều khiển |
|---|---|---|---|---|---|---|---|
| 1 | `tha-may` | có giờ | 0–20 | Máy đo treo dây cáp chìm từ mặt biển xuống 2.000 m. Máy tới đâu, ba đường nhiệt độ, độ muối, mật độ vẽ ra tới đó; màu nước đổi từ cam sang xanh theo nhiệt độ đo được. Máy dừng 2 giây ở 200 m để thầy hỏi lớp trước khi đi tiếp. | 200 m đầu lạnh đi 13,6 °C, 1.800 m tiếp theo chỉ thêm 12,8 °C<br>Tên ba trục; số ở 10 m, 200 m và chỗ đổi chiều | tên trục, vạch độ sâu, chấm chạy trên ba đường | Không. Cảnh chạy theo giây. |
| 2 | `ba-lop` | có giờ | 20–42 | Đường nhiệt độ của cảnh 1 phóng to. Ba dải màu lần lượt hiện ra: lớp trộn, nhảy nhiệt, lớp sâu. Bên phải, mỗi 10 m độ sâu mọc một thanh ngang cho biết nhiệt độ giảm bao nhiêu; thanh dài nhất nằm ngay dưới lớp trộn. | Lớp trộn: 0–45 m, 28,9 °C<br>Nhảy nhiệt (nêm nhiệt), mạnh nhất ở 40–100 m<br>Lớp sâu: 10 m chỉ lạnh thêm 0,01–0,05 °C | tên ba lớp, mốc 45 m và 1.000 m | Không. |
| 3 | `lop-tron-theo-mua` | tự do, lap 8 | tự do | Hai cột nước đứng cạnh nhau. Cột trái giữ tháng 1, cột phải theo tháng đang chọn. Mũi tên gió dài theo tốc độ gió, xoáy trong lớp trộn to theo độ dày lớp trộn. Bên phải là đường nhiệt độ của hai tháng, phía dưới là độ dày lớp trộn của 12 tháng. | Tháng, tốc độ gió, độ sâu đáy lớp trộn<br>Độ dày lớp trộn của 12 tháng | tên tháng và độ sâu đáy lớp trộn | Thanh trượt tháng 1–12, mặc định tháng 5. |
| 4 | `vi-do` | tự do, lap 8 | tự do | Mặt cắt nhiệt độ dọc kinh tuyến 180° từ xích đạo tới 53°N, sâu 1.000 m. Vạch xanh chạy theo vĩ độ đang chọn; hai đường nhiệt độ, độ muối bên phải đổi theo, còn đường của 5°N đứng yên để so sánh. Bản đồ nhỏ chỉ tuyến đi, cắt trong khoảng 150°E–150°W. | Nhảy nhiệt yếu dần khi đi lên phía bắc<br>5°N: nhiệt độ tạo ra phân tầng<br>51°N: độ muối tạo ra phân tầng | vĩ độ đang chọn, vạch độ sâu, đường 5 °C và 20 °C | Thanh trượt vĩ độ 1–53°N, bước 2°, mặc định 51°N. |
| 5 | `do-muoi` | có giờ | 42–68 | Mặt cắt độ muối 20°N từ Biển Đông qua eo Luzon sang biển Philippines, màu hiện dần từ đông sang tây. Mũi tên chỉ nước muối cao ở khoảng 150 m đi qua eo. Đường độ muối của hai bên eo vẽ cạnh nhau. Bản đồ có tuyến cắt và nhãn Quần đảo Hoàng Sa (Việt Nam), Quần đảo Trường Sa (Việt Nam). | Mặn nhất ở 140 m, nhạt nhất tầng giữa ở 450 m<br>Biển Đông; eo Luzon; biển Philippines | tên hai biển, eo Luzon, hai số 34,58 và 34,42 | Không. |
| 6 | `mat-do` | tự do, lap 8 | tự do | Hai trạm đứng cạnh nhau: Biển Đông và Bắc Thái Bình Dương 51°N. Ở mỗi trạm, đường mật độ vẽ ba lần: cả hai cùng thay đổi, chỉ nhiệt độ thay đổi, chỉ độ muối thay đổi. Thanh ngang bên dưới chia phần góp của từng yếu tố. | ρ = ρ(S, T, p); ρ ≈ ρ₀[1 − α(T − T₀) + β(S − S₀)]<br>Phần góp vào mức tăng σ₀ từ 10 đến 200 m: 81% và 18%; 27% và 73% | tên hai trạm, hai thanh phần góp | Chọn cho thay đổi: cả hai, chỉ nhiệt độ, chỉ độ muối, kể cả áp suất. |
| 7 | `do-on-dinh` | tự do, lap 15 | tự do | Ba cột nước chạy cùng lúc: lớp trộn, nhảy mật độ, lớp sâu. Ở mỗi cột, hạt nước bị đẩy xuống 10 m rồi thả; đường bên cạnh ghi vị trí của hạt theo thời gian. 15 giây trên màn hình bằng 30 phút thật. | E = (1/ρ)·Δσ₀/Δz; N² = g·E<br>Chu kỳ của từng cột: 45 phút; 4,7 phút; 54 phút<br>Nhảy mật độ ổn định hơn lớp trộn và lớp sâu khoảng 100 lần | tên ba lớp và ba chu kỳ | Chọn cách xếp lớp: số đo thật; nước trên dưới nặng bằng nhau (phiếm định, hạt đứng yên chỗ mới); nước nặng nằm trên (bất ổn định, hạt chìm tiếp). |
| 8 | `bao-ketsana` | tự do, lap 14 | tự do | Bão Ketsana (bão số 9 năm 2009) chạy trên bản đồ Biển Đông từ 26 đến 29/9, đi qua giữa năm phao Argo. Bên phải là đường nhiệt độ của phao đang chọn, trước bão nét đứt, sau bão nét liền; phần lạnh đi tô xanh, phần ấm lên tô cam. Bản đồ có nhãn Quần đảo Hoàng Sa (Việt Nam), Quần đảo Trường Sa (Việt Nam). | Mức lạnh đi ở từng phao: −5,0; −4,1; −2,3; −2,1; −2,6 °C<br>Phao phía nam: lạnh đi 2,6 °C ở mặt, ấm lên 4,0 °C ở 60 m<br>Trung bình 0–75 m: 24,7 → 25,0 °C, gần như cũ; ở bốn phao phía bắc cả lớp này lạnh đi | đường đi bão, ngày, nhãn hai quần đảo, mức lạnh đi của phao đang chọn | Chọn phao: 5 phao, mặc định phao phía nam đường đi. |

Hiểu sai mà mỗi cảnh sửa:

1. Càng xuống sâu nhiệt độ càng giảm đều.
2. Nhảy nhiệt là một mặt ngăn mỏng. Thật ra nó dày hàng trăm mét, từ 45 m tới khoảng 1.000 m.
3. Mùa hè nóng nên lớp nước ấm trên mặt dày nhất.
4. Đại dương ở đâu cũng có nhảy nhiệt mạnh như nhiệt đới.
5. Càng xuống sâu nước càng mặn.
6. Nước mặn hơn thì luôn nặng hơn, bất kể nhiệt độ.
7. Nước dưới sâu nặng nhất nên lớp sâu ổn định nhất. Độ ổn định phụ thuộc mật độ tăng nhanh hay chậm, không phụ thuộc mật độ lớn hay nhỏ.
8. Mặt biển lạnh sau bão chủ yếu vì mưa lạnh và vì bốc hơi.

Tổng thời lượng các cảnh có giờ (`thoiLuong`): 68 s.

## 7. Nội dung tự học

`ten`: Nhiệt độ, độ muối, mật độ theo độ sâu  
`moTa`: Thả máy đo xuống Biển Đông để thấy nước xếp lớp ra sao, vì sao nước nặng nằm dưới và khi nào các lớp bị khuấy trộn.  
`nguon`: "Nguồn: bài giảng HDHDC Bài 3 (Phạm Tiến Đạt); Argo, doi:10.17882/42182; TEOS-10; ERA5; JMA; Price (1981); Qu và nnk. (2000), doi:10.1029/1999JC900323; Natural Earth."

### Mục tiêu bài học (`tomTat`)

- **Kiến thức**: Theo nhiệt độ, nước biển có ba lớp: lớp trộn, nhảy nhiệt, lớp sâu. · Lớp trộn ở bắc Biển Đông dày nhất vào mùa đông. · Nhiệt độ quyết định phân tầng ở nhiệt đới, độ muối quyết định ở Bắc Thái Bình Dương. · Nhảy mật độ là nơi nước ổn định nhất.
- **Kỹ năng**: Đọc profile nhiệt độ, độ muối, mật độ. · Tách phần góp của nhiệt độ và độ muối vào mật độ. · Tính độ ổn định và chu kỳ dao động từ hai mực đo.
- **Ứng dụng**: Giải thích vì sao mặt Biển Đông lạnh đi sau bão. · Làm cơ sở để hiểu kênh âm, nước trồi và dòng chảy biển sâu.

### Giải thích từng cảnh

**Cảnh 1 — Thả máy đo xuống Biển Đông.** Phao Argo 2902745 đo nước ở giữa quần đảo Hoàng Sa và quần đảo Trường Sa ngày 18/6/2018. Gần mặt nước ấm 28,9 °C, ở 200 m còn 15,3 °C, gần 2.000 m còn 2,5 °C. Hơn một nửa mức giảm nằm trong 200 m đầu. Mật độ thì ngược lại: tăng nhanh ở trên, gần như không đổi ở dưới.

**Cảnh 2 — Ba lớp nước theo nhiệt độ.** Từ mặt tới 45 m nhiệt độ gần như không đổi: đó là lớp trộn, được gió và sóng khuấy đều. Ngay dưới là nhảy nhiệt, nơi nhiệt độ giảm nhanh; từ 40 tới 100 m giảm 9,4 °C. Dưới khoảng 1.000 m là lớp sâu, rất lạnh và rất đều. Khoảng ba phần tư nước đại dương có nhiệt độ từ 0 tới 5 °C.

**Cảnh 3 — Lớp trộn dày, mỏng theo mùa.** Tháng 5 gió yếu, 4,8 m/s, nắng làm nước mặt ấm và nhẹ nên lớp trộn chỉ dày 20 m. Từ tháng 10 gió mùa Đông Bắc mạnh dần, nước mặt lạnh đi, nặng thêm rồi chìm. Gió khuấy và nước chìm cùng làm lớp trộn dày tới 65 m trong tháng 12 và tháng 1. Mùa đông nước mặt lạnh hơn nhưng lớp trộn dày hơn.

**Cảnh 4 — Đi từ xích đạo lên vĩ độ cao.** Ở 5°N nước mặt 29,3 °C, xuống 200 m còn 13,3 °C: nhảy nhiệt rất mạnh. Ở 51°N nước mặt chỉ 6,9 °C, xuống 200 m còn 4,0 °C: nhảy nhiệt gần như biến mất. Nước ở đó vẫn xếp lớp vì độ muối tăng từ 32,6 lên 33,8. Còn ở độ sâu 1.000 m, từ xích đạo tới 53°N nước đều lạnh dưới 5 °C.

**Cảnh 5 — Độ muối không tăng đều theo độ sâu.** Mặt Biển Đông ít muối, khoảng 33,7, vì có mưa và nước sông. Ở 140 m độ muối lên cao nhất, 34,58, rồi giảm còn 34,42 ở 450 m, xuống nữa thì tăng rất chậm. Nước muối cao này từ Thái Bình Dương vào qua eo Luzon: phía đông eo là 34,88, vào Biển Đông thì trộn với nước xung quanh nên nhạt bớt.

**Cảnh 6 — Nhiệt độ hay độ muối làm nước nặng thêm?.** Nước lạnh đi hoặc mặn lên đều nặng thêm. Ở Biển Đông, từ 10 xuống 200 m mật độ tăng 4,66 kg/m³, nhiệt độ góp 81%. Ở 51°N nước đã lạnh sẵn, lạnh thêm 1 °C chỉ nặng thêm chút ít, nên độ muối góp 73%. Áp suất cũng làm nước nặng thêm, khoảng 9 kg/m³ ở 2.000 m, nhưng không tạo ra phân tầng.

| Nhiệt độ (°C) | Lạnh đi 1 °C (kg/m³) | Thêm 1 độ muối (kg/m³) |
|---|---|---|
| 0 | +0,05 | +0,81 |
| 10 | +0,17 | +0,78 |
| 20 | +0,26 | +0,76 |
| 30 | +0,34 | +0,75 |

**Cảnh 7 — Đẩy hạt nước xuống thêm 10 m rồi thả ra.** Đẩy một hạt nước xuống 10 m rồi thả. Ở nhảy mật độ, nước bên dưới nặng hơn hẳn nên hạt bị đẩy trở lên, vượt quá chỗ cũ rồi rơi lại, cứ 4,7 phút một vòng. Ở lớp trộn và lớp sâu, nước trên dưới nặng gần như nhau, lực kéo về rất yếu, một vòng mất 45 đến 54 phút.

| Lớp nước | Δσ₀ (kg/m³) | E (m⁻¹) | Chu kỳ |
|---|---|---|---|
| 10–40 m | 0,02 | 5,6 × 10⁻⁷ | 45 phút |
| 50–100 m | 2,59 | 5,1 × 10⁻⁵ | 4,7 phút |
| 1.000–1.500 m | 0,20 | 3,9 × 10⁻⁷ | 54 phút |

**Cảnh 8 — Khi bão khuấy qua nhảy mật độ.** Tháng 9/2009 bão Ketsana đi qua giữa năm phao Argo. Ở phao phía nam, mặt biển lạnh đi 2,6 °C, ở 60 m ấm lên 4,0 °C, trung bình 0–75 m gần như cũ: gió bão khuấy nước ấm xuống, nước lạnh lên. Ở bốn phao phía bắc, cả lớp này lạnh đi, có thể còn do nước trồi. Bình thường nhảy mật độ như chiếc nắp.

### Câu hỏi tự kiểm tra

**phan-tang-nuoc-bien-q1** (nhớ – hiểu). Trong profile Biển Đông ngày 18/6/2018, nhiệt độ giảm nhanh nhất ở khoảng độ sâu nào?  
A. 0–40 m. B. 40–100 m. C. 500–1.000 m. D. Dưới 1.000 m.  
Đáp án: **B**. Từ 40 xuống 100 m nhiệt độ giảm 9,4 °C; trong 0–40 m chỉ giảm chưa tới 0,1 °C.

**phan-tang-nuoc-bien-q2** (nhớ – hiểu). Vì sao ở bắc Biển Đông lớp trộn tháng 1 dày hơn tháng 5?  
A. Nước mặt tháng 1 ấm hơn. B. Gió tháng 1 mạnh hơn và nước mặt lạnh đi, nặng thêm nên chìm. C. Tháng 1 mưa nhiều hơn nên nước mặt nhạt đi. D. Nước sâu ấm lên vào mùa đông.  
Đáp án: **B**. Gió 9,7 m/s so với 4,8 m/s; lớp trộn 65 m so với 20 m.

**phan-tang-nuoc-bien-q3** (vận dụng). Tại một trạm, σ₀ ở 50 m là 22,0 và ở 100 m là 24,6 kg/m³. Lấy ρ = 1.025 kg/m³, g = 9,8 m/s². Hạt nước bị đẩy lệch dao động với chu kỳ khoảng bao nhiêu?  
A. 0,7 phút. B. 4,7 phút. C. 54 phút. D. 211 phút.  
Đáp án: **B**. E = 2,6/(1.025 × 50) = 5,1 × 10⁻⁵ m⁻¹; N = √(gE) = 0,022 s⁻¹; chu kỳ 2π/N ≈ 282 s. Quên 2π ra 0,7 phút, quên khai căn ra 211 phút.

**phan-tang-nuoc-bien-q4** (vận dụng). Gần 20 °C, α = 2,6 × 10⁻⁴ (cho 1 °C) và β = 7,4 × 10⁻⁴ (cho 1 độ muối), ρ₀ = 1.025 kg/m³. Từ mặt xuống 200 m, nhiệt độ giảm 10 °C và độ muối tăng 1. Mật độ tăng bao nhiêu, chủ yếu do đâu?  
A. 3,4 kg/m³, chủ yếu do nhiệt độ. B. 3,4 kg/m³, chủ yếu do độ muối. C. 1,9 kg/m³, chủ yếu do nhiệt độ. D. 1,9 kg/m³, chủ yếu do độ muối.  
Đáp án: **A**. 1.025 × (2,6 × 10⁻⁴ × 10 + 7,4 × 10⁻⁴ × 1) = 2,7 + 0,8 ≈ 3,4 kg/m³.

### Thuật ngữ

| Tiếng Việt | Tiếng Anh |
|---|---|
| lớp trộn (slide: lớp xáo trộn) | mixed layer |
| nhảy nhiệt (slide: nêm nhiệt) | thermocline |
| nhảy muối | halocline |
| nhảy mật độ (slide: nêm mật độ) | pycnocline |
| lớp sâu | deep layer |
| phương trình trạng thái | equation of state |
| độ ổn định | static stability |
| tần số Brunt–Väisälä | Brunt–Väisälä (buoyancy) frequency |
| phân tầng | stratification |
| ổn định, phiếm định, bất ổn định | stable, neutral, unstable |

## 7b. Nguồn và bản quyền

- Argo (2000). Argo float data and metadata from Global Data Assembly Centre (Argo GDAC). SEANOE, doi:10.17882/42182.
- IOC, SCOR và IAPSO (2010). The international thermodynamic equation of seawater – 2010 (TEOS-10). Manuals and Guides 56, UNESCO.
- de Boyer Montégut, C. và nnk. (2004). J. Geophys. Res. 109, C12003, doi:10.1029/2004JC002378 (cách xác định đáy lớp trộn).
- Qu, T., Mitsudera, H. và Yamagata, T. (2000). J. Geophys. Res. 105(C3), 6415–6424, doi:10.1029/1999JC900323 (nước muối cao qua eo Luzon).
- Price, J. F. (1981). Upper ocean response to a hurricane. J. Phys. Oceanogr. 11, 153–175.
- JMA, đường đi bão Ketsana (0916), qua Digital Typhoon, National Institute of Informatics.
- ERA5 (Copernicus, ECMWF), gió 10 m, bản sao công khai ARCO-ERA5.
- Segar, D. A. Introduction to Ocean Sciences; bài giảng HDHDC Bài 3 (Phạm Tiến Đạt).
- Đường bờ: Natural Earth. Vị trí đảo: specs/toa-do-dao.md.

Argo, ERA5 và Natural Earth cho dùng lại khi ghi nguồn. Không nhúng hình của Segar hay của giáo trình; mọi hình vẽ lại từ số liệu. Bài báo của Qu và nnk. (2000) ghi không kèm tên vì tên có địa danh không dùng trong kho.

## 8. Checklist nghiệm thu

1. `animations/phan-tang-nuoc-bien/index.html` ≤ 500 KB; 0 request ra ngoài; 0 lỗi console ở 3 khung.
2. Cảnh 1 giây 18: hiện 28,9; 15,3; 2,5 °C. Cảnh 2 giây 40: hiện 45 m, 2,9 °C. Cảnh 5 giây 66: hiện 34,58 và 34,42.
3. Cảnh 3: tháng 1 → 65 m, 9,7 m/s; tháng 5 → 20 m, 4,8 m/s. Cảnh 4: 5°N → 29,3 °C; 51°N → 6,9 °C. Cảnh 6: 81% và 73%. Cảnh 7: 45; 4,7; 54 phút. Cảnh 8: phao 2901144 → −2,6 °C, +4,0 °C.
4. Bản đồ cảnh 5 và cảnh 8 có nhãn Quần đảo Hoàng Sa (Việt Nam) và Quần đảo Trường Sa (Việt Nam), kể cả ở mức tối giản.
5. Khung 390×844: vào chế độ Tự học; sân khấu không trống; mọi nút, thanh trượt cao ≥ 44 px.
6. Tua tới giây X, tua đi nơi khác, quay lại giây X: hai ảnh giống nhau.
7. Quét từ cấm đạt; chú thích ≥ 36 px, nhãn ≥ 30 px; đoạn Giải thích ≤ 67 tiếng.
8. fps trên điện thoại thật, chữ trên máy chiếu: kiểm tay.

## 9. Ngoài phạm vi

- Bản đồ nhiệt độ, độ muối, mật độ mặt biển (bài B); tính chất của nước, khí hậu, thành phần muối (bài C).
- Nhiệt độ thế vị, σ₂, σ₄ và biểu đồ T–S: đã có một phần ở bài Dòng chảy biển sâu.
- Kênh âm và vận tốc âm: bài Kênh SOFAR. Nước trồi do gió: bài Vận chuyển Ekman.
- Nêm muối cửa sông (slide 66): để dành.

## Câu hỏi cho chủ bài

1. Tách Bài 3 thành ba bài và làm bài A trước? — *Đề xuất:* đồng ý tách.
2. Giữ cảnh 8 (bão Ketsana)? Slide 66 chỉ có câu gợi ý, chưa có số. — *Đề xuất:* giữ, vì đây là cảnh duy nhất cho sinh viên thấy nhảy mật độ bị khuấy qua bằng số đo ở Biển Đông.

*Trả lời ngày 31/12/2026: duyệt cả 8 cảnh.*

## 10. Thay đổi khi dựng (sau Duyệt 1)

1. **Cảnh 8, mức lạnh đi ở phao phía nam: 2,6 °C thay cho 2,7 °C.** Kịch bản lấy hiệu của hai số đã làm tròn (29,1 − 26,4). Tính từ số chưa làm tròn: 29,080 − 26,442 = 2,638 °C. Cũng vì vậy trung bình 0–75 m trước bão ghi 24,7 (24,749) thay cho 24,8.
2. **Cảnh 8 nói rõ bốn phao phía bắc.** Trung bình 0–75 m ở bốn phao này cũng giảm: 26,5 → 24,0; 26,7 → 23,8; 26,4 → 25,7; 26,4 → 25,4 °C. Khuấy trộn thẳng đứng không làm đổi trung bình, nên chỉ phao phía nam (24,7 → 25,0) minh họa được khuấy trộn; ở phía bắc có thể còn có nước trồi và dòng chảy. Câu này có trên hình, trong Giải thích và trong bảng năm phao.
3. **Cảnh 7, điều khiển có hai lựa chọn** thay cho ba: "Số đo thật" và "Ba kiểu xếp lớp". Ở lựa chọn sau, ổn định, phiếm định, bất ổn định đứng cạnh nhau để so sánh ngay; cột phiếm định và bất ổn định là ví dụ giả định, ghi rõ trên hình.
4. **Mật độ tính sẵn theo TEOS-10** trong `specs/phan-tang-nuoc-bien-du-lieu.py` rồi ghi vào `src/phan-tang-nuoc-bien/du-lieu.js`; bài không chứa phương trình trạng thái. Cảnh 6 dùng bốn đường tính sẵn (cả hai, chỉ nhiệt độ, chỉ độ muối, kể cả áp suất).
5. **Cảnh 1 có thêm câu hỏi ở 200 m**: "Ở 200 m còn 15,3 °C. Xuống 2.000 m còn bao nhiêu?", hiện trong lúc máy dừng.
6. **Ảnh bìa** `assets/thumb-ai/phan-tang-nuoc-bien.webp` (ImageGen, 1/1/2027). Prompt đã dùng ở `assets/thumb-ai/PROMPTS.md`. Ảnh vẽ bằng mã của cảnh 1, `animations/phan-tang-nuoc-bien/thumb.webp` (800 × 600, WebP 86), giữ làm dự phòng; trang chủ tự ưu tiên ảnh trong `assets/thumb-ai/`.

Đã kiểm: 14 test thuần (`tests/phan-tang-nuoc-bien-mo-hinh.spec.js`); chụp 8 cảnh ở ba mức nhãn, hai ngôn ngữ, mọi giá trị điều khiển; chạy thử file đã build trong môi trường trang giả lập.

**Sau khi lên trang (31/12/2026)**, mở trang thật trong trình duyệt: đủ 8 cảnh, bản Việt và bản Anh, khổ 1366 px và 500 px, đều chạy. Chưa xem trên điện thoại thật. Các chỗ sửa sau lần xem này:

- Cảnh 8: trước khi bão tới gần phao chỉ hiện đường đo trước bão (nét đứt) và trung bình trước bão; bản đầu vẽ đường này bằng nét liền trong khi nhãn ghi nét liền là sau bão. Đường sau bão và phần kết quả hiện cùng lúc.
- Bảng cảnh 8: nước mặt ghi hai số lẻ (29,08 → 26,44) để hiệu khớp với 2,6 °C trên hình.
- Cảnh 2 và cảnh 5: lúc mở cảnh đã thấy đường và mặt cắt ở dạng mờ, không còn khung trống.
- Cảnh 6: chấm xanh không che số 0 trên trục.
- Lời chú ý dưới thanh điều khiển: nhiều cảnh chạy liên tục thì gộp một câu theo số cảnh (`lib/khung.js`; bài khác nhận câu mới ở lần build sau).
- Trang chủ: thêm chủ đề "Tính chất nước biển" thay cho "Khác".
- Hai video thực tế (`video-lien-quan.json`), chờ chủ bài xem và chọn.

### Prompt ảnh bìa đề xuất (ImageGen)

```text
4:3 landscape, cover keyframe for a university oceanography lesson about temperature, salinity and density with depth. Realistic split-level photograph look, half above and half below the water line, natural daylight, true colours, no neon, no glow, no glass blocks, no black background.
Top 28%: calm tropical sea, a small blue and white research ship at left of centre, its stern A-frame holding a thin steel cable that goes straight down into the water.
Below the water line: a deep water column seen from the side. The top band is thin, warm and well lit, gently stirred by small wave eddies. Directly under it, a narrow zone where the colour changes quickly from warm turquoise to cold blue: this rapid change is the hero of the picture. Below that, uniform deep navy water down to the bottom of the frame, very still.
On the cable hangs one orange-framed water sampler with a ring of grey bottles, just below the rapid-change zone, sharply focused.
On the right half, exactly one smooth orange line overlaid on the water: it runs straight down through the thin top band, bends sharply to the left inside the rapid-change zone, then falls almost vertically through the deep water. No other lines, no arrows.
No text, numbers, letters, logos, flags, people, fish or maps. Clear and readable at 400 px wide.
```
