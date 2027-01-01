# Các đới gió trên bề mặt Trái Đất: kịch bản ba hướng làm

Đề xuất của một giảng viên qua phiếu đề xuất animation, học phần Khí tượng và Khí hậu, chương Hoàn lưu khí quyển: "Các đới gió trên bề mặt trái đất, mô tả hướng gió thịnh hành theo các đới vĩ độ ở Bắc bán cầu và Nam bán cầu".

Chủ kho (31/12/2026) đồng ý đi tiếp tới gió mùa và làm cả ba hướng để giảng viên đề xuất chọn. Tệp này chưa đặt trong `specs/`, vì mọi tệp ở đó thành thẻ "Sắp có" trên trang chủ. Khi đã chọn một hướng: chuyển thành `specs/<slug>.md`, đổi `src/_doi-gio-N` thành `src/<slug>`, làm bản tiếng Anh, ảnh bìa, rồi mới đưa lên trang.

## Tình trạng

| Hướng | Mã nguồn | Lời | Số cảnh | Dung lượng khi dựng |
|---|---|---|---|---|
| 1. Từ hình trong sách tới từng mùa | `src/_doi-gio-1` | `noidung/_doi-gio-1.json` | 8 | 439 KB |
| 2. Đi theo một dòng khí tới Việt Nam | `src/_doi-gio-2` | `noidung/_doi-gio-2.json` | 6 | 410 KB |
| 3. Cắt dọc khí quyển | `src/_doi-gio-3` | `noidung/_doi-gio-3.json` | 7 | 457 KB |

Phần dùng chung: `src/_doi-gio`. Tên bắt đầu bằng gạch dưới nên lệnh dựng cả kho bỏ qua, không có thẻ nào trên trang chủ. Dựng riêng một bản: `node tools/build.mjs _doi-gio-1`, sau đó khôi phục `manifest.json`.

## Người học và ý chính

- Người học: sinh viên đại cương; đã biết khí áp, chưa cần động lực học khí quyển. Hướng 3 cần nhiều hơn.
- Câu hỏi mở đầu (cả ba hướng): tháng 7, Nam Bộ có gió Tây Nam, trong khi hình trong sách ghi vùng này là tín phong Đông Bắc. Gió Tây Nam từ đâu tới?
- Quy ước màu của cả bài: xanh là gió đông (thổi từ phía đông tới), cam là gió tây.
- Dùng chữ "tín phong", lần đầu ghi "còn gọi là gió mậu dịch".

## Hướng 1: từ hình trong sách tới từng mùa

| Cảnh | Kiểu | Nội dung |
|---|---|---|
| 1 Cùng tháng 7, gió mỗi miền một khác | 18 giây | Gió thật tháng 7 ở Việt Nam: Nam Bộ Tây Nam (67% số ngày), đồng bằng Bắc Bộ Nam và Đông Nam. Câu hỏi mở đầu. |
| 2 Từ một vòng hoàn lưu tới ba vòng | 32 giây | Trái Đất không quay: một vòng. Trái Đất quay: gió lệch, thành ba vòng, ba đới gió. |
| 3 Vì sao gió thổi chéo qua đường đẳng áp | tự do, chọn bán cầu | Lực gradient khí áp, lực Coriolis, ma sát; trên biển khoảng 20°, trên đất liền khoảng 35°. |
| 4 Hình trong sách và gió đo được | 28 giây | Mốc 30° và 60° đặt lên gió ERA5; ranh giới thật 31,1°N và 32,2°S; hai bán cầu mạnh yếu khác nhau. |
| 5 Các đới gió dịch theo mùa | tự do, kéo tháng | Bản đồ gió, dải hội tụ nhiệt đới, cột gió trung bình theo vĩ tuyến. |
| 6 Lục địa châu Á và hai mùa gió | 26 giây | Khí áp và gió tháng 1, tháng 7; thế nào là gió mùa. |
| 7 Gió Tây Nam tới từ Nam bán cầu | 30 giây | Đường đi từ tín phong Đông Nam gần Úc, qua xích đạo, tới Việt Nam. |
| 8 Gió ba miền theo tháng | tự do, kéo tháng | Hoa gió đồng bằng Bắc Bộ, Biển Trung Bộ, Nam Bộ; gió mùa Đông Bắc khác tín phong. |

## Hướng 2: đi theo một dòng khí tới Việt Nam

| Cảnh | Kiểu | Nội dung |
|---|---|---|
| 1 Gió Tây Nam ở Nam Bộ từ đâu tới? | 20 giây | Lần ngược từ TP. Hồ Chí Minh ra Ấn Độ Dương, qua xích đạo, về Úc. |
| 2 Nơi xuất phát: tín phong Nam bán cầu | 24 giây | Áp cao Úc, ba lực ở Nam bán cầu, tín phong Đông Nam. |
| 3 Vượt xích đạo, gió đổi hướng | 26 giây | f = 2Ω sin φ đổi dấu; lực Coriolis chuyển từ bên trái sang bên phải; gió thành Tây Nam. |
| 4 Ba nơi đến ở Việt Nam | tự do, chọn nơi | TP. Hồ Chí Minh, Đà Nẵng (gió Lào), Hà Nội. |
| 5 Mùa đông, dòng khí đi ngược lại | 30 giây | Áp cao Siberia; so với tín phong từ Thái Bình Dương; gió mùa Tây Bắc ở Indonesia. |
| 6 Dòng khí ấy trong các đới gió Trái Đất | tự do, kéo tháng | Như cảnh 5 của hướng 1. |

## Hướng 3: cắt dọc khí quyển

| Cảnh | Kiểu | Nội dung |
|---|---|---|
| 1 Cùng tháng 7, gió mỗi miền một khác | 18 giây | Như cảnh 1 của hướng 1. |
| 2 Cắt dọc khí quyển từ cực tới cực | 20 giây | Lát cắt trên quả cầu được trải phẳng; nơi khí đi lên và đi xuống. |
| 3 Ba vòng hoàn lưu và gió sát mặt đất | 30 giây | Hàm dòng trung bình năm: Hadley 80 và 120, Ferrel 30 và 40 triệu tấn/giây; gió mặt đất ở dưới. |
| 4 Vòng Hadley đổi theo tháng | tự do, kéo tháng | Tháng 1 khoảng 230, tháng 7 khoảng 260 triệu tấn/giây; dải mưa. |
| 5 Vì sao vòng Hadley dừng ở khoảng 30° | 28 giây | Bảo toàn động lượng góc: 134 m/s ở 30°, thực tế khoảng 44 m/s. |
| 6 Tháng 7, gió vượt xích đạo ở đâu? | 26 giây | Đông Phi 8,3 m/s; dòng khí tới Việt Nam qua khoảng 85–95°E. |
| 7 Gió ba miền theo tháng | tự do, kéo tháng | Như cảnh 8 của hướng 1. |

## Số liệu

ERA5 1991–2020, trung bình ngày, lấy từ kho công khai WeatherBench 2 (lưới 1,5° cho 12 tháng, 0,25° cho tháng 1, tháng 7 và cho hoa gió). Mã tính: `src/_doi-gio/so-lieu`.

| Đại lượng | Giá trị |
|---|---|
| Gió đông đổi sang gió tây (gió 10 m trung bình vĩ hướng bằng 0) | năm 31,1°N, 32,2°S; tháng 1 27,6°N, 35,5°S; tháng 7 34,3°N, 28,9°S |
| Mép phía cực của gió tây, trung bình năm | 67,9°N, 65,8°S |
| Gió tây lớn nhất theo vĩ tuyến, trung bình năm | 1,6 m/s (48°N), 6,9 m/s (52,5°S) |
| Góc gió 10 m với đẳng áp | biển, vĩ độ 10–25°: khoảng 20°; đất thấp hơn 500 m: 30–40° |
| Hàm dòng khối lượng, 10¹⁰ kg/s | năm: Hadley 8,0 và 11,6, Ferrel 2,8 và 4,4, cực (bắc) 0,6; tháng 1: 23,4; tháng 7: 25,7 |
| Hướng gió tháng 7, số ngày | Nam Bộ: Tây Nam 67%, Tây 23%; đồng bằng Bắc Bộ: Nam 42%, Đông Nam 23%, Tây Nam 11% |
| Nơi đường dòng tháng 7 vượt xích đạo | tới TP. Hồ Chí Minh 93°E, Đà Nẵng 90°E, Hà Nội 85°E |
| Gió lên phía bắc ở xích đạo, tháng 7 | lớn nhất 8,3 m/s ở 45°E; trung bình 2,2 m/s |
| Gió tây 200 hPa trung bình vĩ hướng, tháng 1, 30°N | 44 m/s |

## Giới hạn đã ghi trong bài

- Hình ba vòng và khung lực là sơ đồ. Ma sát lấy tỉ lệ với tốc độ gió.
- Đường đi của dòng khí là đường dòng trên gió trung bình tháng, không phải quỹ đạo của một khối khí có thật.
- Dải hội tụ nhiệt đới vẽ theo vệt mưa nhiều nhất, không phải đường hội tụ tính từ gió.
- Số ở vùng Nam Cực không dùng, vì cao nguyên băng cao hơn các mực khí áp thấp.

## Nguồn

- Trần Công Minh (2007), Khí hậu và khí tượng đại cương, NXB Đại học Quốc gia Hà Nội, chương 7 Hoàn lưu khí quyển.
- Bài giảng Khí tượng nhiệt đới, chương 4 và 6.
- Segar, Introduction to Ocean Sciences, chương 7 (CC BY-NC-ND: chỉ tham khảo nội dung, không dùng và không vẽ lại hình).
- NOAA JetStream, Global Atmospheric Circulations; Met Office, Global circulation patterns.
- Geen và nnk. (2020), Rev. Geophys. 58, doi:10.1029/2020RG000700. Dima và Wallace (2003), J. Atmos. Sci. (chưa kiểm được DOI).
- Tọa độ hai quần đảo Hoàng Sa, Trường Sa: `specs/toa-do-dao.md`.

## Cần giảng viên đề xuất cho biết

1. Chọn hướng nào, hoặc ghép cảnh nào của hướng này vào hướng kia.
2. Tên đúng của học phần, và bài này nằm ở buổi thứ mấy.
3. Chỗ sinh viên hay hiểu sai. Đang tạm tính: coi gió mùa Đông Bắc và tín phong là một; nghĩ ba vòng mạnh như nhau và đứng yên quanh năm; nghĩ cả nước có gió Tây Nam vào mùa hè.
