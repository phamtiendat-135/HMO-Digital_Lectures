# 03. Dữ liệu thật và bản đồ Biển Đông

Giảng viên đánh giá bài có bản đồ theo bài tốt nhất trong kho (Sóng thần, Vận chuyển Ekman). Trường vẽ tay và đường bờ ước lượng đều bị trả lại. Cảnh nào trình bày số liệu hay bản đồ thì dùng dữ liệu thật, ghi nguồn ở dòng nguồn của cảnh.

## 1. Đường bờ: Natural Earth

Đã có sẵn hai file đường bờ phủ gần hết Biển Đông, dùng lại trước khi làm mới:

| File | Khung | Dung lượng |
|---|---|---|
| `src/van-chuyen-ekman/duong-bo.js` | 100,5–123,5°E, 2–26°N | 63 KB |
| `src/song-than-hut-chim/duong-bo.js` | 100,5–126,5°E, 1,5–26,5°N | 77 KB |

Mã hoá: các khối đất cách nhau bằng `;`, mỗi đỉnh `kinh,vi` với kinh = kinh độ·1000 − 100000, vi = vĩ độ·1000. Nhập bằng `import { LAND } from '../van-chuyen-ekman/duong-bo.js'` (esbuild gói vào bài mới, không cần chép file).

Cần khung khác (ví dụ vịnh Bắc Bộ phóng to) thì làm lại theo các bước đã dùng:

1. Tải `ne_10m_land` (tỉ lệ 1:10 triệu, phạm vi công cộng) từ naturalearthdata.com.
2. Cắt theo khung cần vẽ (Python: shapely hoặc geopandas).
3. Bỏ đảo nhỏ hơn khoảng 10 km², và các đảo nhỏ trong vùng hai quần đảo (hai quần đảo vẽ riêng bằng chấm, mục 3).
4. Giản lược Douglas–Peucker dung sai 0,01°. Bài Ekman sau bước này còn 242 khối đất, 5.513 đỉnh.
5. Ghi ra đúng mã hoá trên, kèm 3 dòng chú thích đầu file: nguồn, khung, dung sai.

Đất liền tô bằng quét dòng (scanline) trên canvas, xem hàm vẽ đất trong `src/song-than-hut-chim/main.js`.

## 2. Trường khí tượng, hải dương: ERA5

Dữ liệu tái phân tích ERA5 (ECMWF) đọc trực tiếp từ bộ ARCO-ERA5 công khai trên Google Cloud Storage, không cần tài khoản hay khóa:

```bash
pip install numpy numcodecs
python3 specs/van-chuyen-ekman-era5.py      # ghi src/van-chuyen-ekman/era5.js
```

Script đọc gió 10 m (lưới 1°, theo giờ) và nhiệt độ mặt biển (lưới 0,25°, 6 giờ), lấy trung bình tháng 8 các năm 2012–2021, rồi ghi một file JS nhỏ. Muốn biến khác, tháng khác, khung khác: chép script, đổi tên biến, `YRS`, khung cắt. Ghi trong spec: tên bộ dữ liệu, biến, kỳ trung bình, độ phân giải; dòng nguồn trên hình ghi ngắn, ví dụ "Gió 10 m: ERA5, trung bình tháng 8 giai đoạn 2012–2021".

Nguồn khác đã dùng hoặc phù hợp: số liệu mực nước trạm (ví dụ Hòn Dấu) phải có tài liệu đã công bố; độ sâu đáy biển dùng GEBCO; thời điểm sóng thần đến trạm lấy từ mô phỏng đã công bố, không ước lượng tay.

## 3. Hai quần đảo Hoàng Sa và Trường Sa

Mọi bản đồ có Biển Đông phải vẽ **cả hai** quần đảo và ghi nhãn:

- Tiếng Việt: "Quần đảo Hoàng Sa (Việt Nam)", "Quần đảo Trường Sa (Việt Nam)".
- Tiếng Anh: "Hoang Sa Archipelago (Vietnam)", "Truong Sa Archipelago (Vietnam)".
- Nhãn đặt trong khung bản đồ, cạnh nhóm đảo, cỡ chữ vừa phải; không cắt mép, không bị ẩn ở mức nhãn `toi-gian`.

Mỗi chấm là một đảo, đá có tên ở **tọa độ thật**, lấy từ `src/van-chuyen-ekman/bando-du-lieu.js` (mảng `PARACEL` 13 điểm, `SPRATLY` 20 điểm, thứ tự [kinh độ, vĩ độ]). Bảng tọa độ và đối chiếu hai nguồn ở `specs/toa-do-dao.md`:

- Nguồn A: bảng tọa độ từng thực thể trên Wikipedia tiếng Anh (dẫn hải đồ và danh bạ địa danh NGA).
- Nguồn B: Wikidata (thuộc tính P625) kèm mã GeoNames để tra lại.
- Ghi điểm có độ lệch lớn nhất giữa hai nguồn; lệch quá 0,05° thì tìm nguồn thứ ba.

Khi thêm đảo hoặc vẽ khung mới, làm đúng cách trên và cập nhật `specs/toa-do-dao.md`. Trước khi công bố rộng rãi, Khoa đối chiếu lần cuối với tọa độ chính thức của Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam.

Mũi tên, ký hiệu vẽ trên biển không được đè lên các chấm đảo (xem cách lọc điểm gió ở dòng 269–270 của `src/van-chuyen-ekman/main.js`).

## 4. Tên gọi và từ cấm

- Tên biển: tiếng Việt "Biển Đông", tiếng Anh "East Vietnam Sea". Không dùng bất kỳ tên gọi nước ngoài nào khác cho vùng biển này, ở mọi nơi: hình, Giải thích, câu hỏi, spec, chú thích mã, tên file, commit, PR, thư mục tài liệu tham khảo.
- Một tài liệu gốc có tên gọi khác trong tiêu đề: trích tài liệu bằng tác giả, năm, tạp chí, DOI, không chép tiêu đề.
- Thuật ngữ Khoa thống nhất có trong danh sách `TU_CAM` của `tools/tu-cam.mjs` (ví dụ dùng "độ muối" cho salinity).

Máy kiểm tra: `node tools/tu-cam.mjs` (bản phát hành) và `node tools/tu-cam.mjs --toan-bo` (toàn repo). GitHub Action "Quét từ cấm" chạy cùng lệnh trên mọi PR. Lệnh báo lỗi thì sửa nội dung, không sửa danh sách từ cấm.
