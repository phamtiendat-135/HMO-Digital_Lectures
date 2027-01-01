// Bản xem thử, hướng 3: cắt dọc khí quyển. Kịch bản: docs/kich-ban/cac-doi-gio.md. Chưa đưa lên trang.
import { ng } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { dung, truotThang } from '../_doi-gio/khung-bai.js';
import { canhCat, canhCaNam, canhThang, canhDongLuong, canhXichDao } from '../_doi-gio/matcat.js';
import { canhHoi } from '../_doi-gio/vung.js';
import { canhHoa } from '../_doi-gio/hoa.js';
const MC = ng('Hàm dòng khối lượng tính từ gió kinh hướng ERA5 1991–2020, 13 mực. Trục ngang chia theo sin vĩ độ. Nam Cực: không dùng số.', 'Mass streamfunction from ERA5 meridional wind, 1991–2020, 13 levels. Horizontal axis: sine of latitude. Antarctica not used.');
dung([
  { id: 'cau-hoi', giay: 18, ten: ng('Cùng tháng 7, gió mỗi miền một khác', 'Same month, different winds'), ve: canhHoi, ghiChu: ng('Gió 10 m trung bình tháng 7, ERA5, lưới 0,5°. Tần suất hướng gió tính từ trung bình ngày, 1991–2020.', 'Mean 10 m wind in July, ERA5, 0.5° grid. Frequencies from daily means, 1991–2020.') },
  { id: 'lat-cat', giay: 20, ten: ng('Cắt dọc khí quyển từ cực tới cực', 'Slicing the atmosphere from pole to pole'), ve: canhCat, ghiChu: MC },
  { id: 'ca-nam', giay: 30, ten: ng('Ba vòng hoàn lưu và gió sát mặt đất', 'Three cells and the surface wind'), ve: canhCaNam, ghiChu: MC },
  { id: 'theo-thang', lap: 10, ten: ng('Vòng Hadley đổi theo tháng', 'The Hadley cell through the year'), ve: canhThang, dieuKhien: [truotThang(7)], ghiChu: ng('Hàm dòng, gió 10 m và mưa trung bình theo vĩ tuyến, ERA5 1991–2020. Hạt chạy nhanh chậm theo độ mạnh thật.', 'Streamfunction, 10 m wind and rain averaged along latitude circles, ERA5 1991–2020. Dot speed follows cell strength.') },
  { id: 'dong-luong-goc', giay: 28, ten: ng('Vì sao vòng Hadley dừng ở khoảng 30°', 'Why the Hadley cell ends near 30°'), ve: canhDongLuong, ghiChu: ng('Đường cam: u = Ωa sin²φ / cos φ. Đường xanh đen: gió vĩ hướng ở 200 hPa, tháng 1, ERA5 1991–2020.', 'Orange: u = Ωa sin²φ / cos φ. Navy: zonal wind at 200 hPa, January, ERA5 1991–2020.') },
  { id: 'vuot-xich-dao', giay: 26, ten: ng('Tháng 7, gió vượt xích đạo ở đâu?', 'Where does the July wind cross the equator?'), ve: canhXichDao, ghiChu: ng('Gió 10 m trung bình tháng 7, ERA5 1991–2020. Cột: thành phần thổi về phía bắc, lấy trung bình 0,5°S–0,5°N.', 'Mean 10 m wind in July, ERA5 1991–2020. Bars: northward component averaged over 0.5°S–0.5°N.') },
  { id: 'ba-mien', lap: 10, ten: ng('Gió ba miền theo tháng', 'Three regions, month by month'), ve: canhHoa, dieuKhien: [truotThang(7)], ghiChu: ng('Cánh hoa gió chỉ về phía gió thổi tới, vòng ngoài là 75% số ngày. ERA5, trung bình ngày, 1991–2020.', 'Petals point to where the wind comes from; outer ring is 75% of days. ERA5 daily means, 1991–2020.') },
], ng('Hoạt hình: mặt cắt khí quyển từ cực tới cực, vòng Hadley và Ferrel theo tháng, động lượng góc, dòng vượt xích đạo và gió mùa', 'Animation: a pole-to-pole section of the atmosphere, the Hadley and Ferrel cells by month, angular momentum, cross-equatorial flow and the monsoon'));
