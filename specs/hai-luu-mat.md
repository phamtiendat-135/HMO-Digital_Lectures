# hai-luu-mat — Hải lưu mặt: gió đẩy nước biển thành vòng hoàn lưu

> Bản kịch bản chờ **Duyệt 1**, soạn ngày 18/12/2026. Mọi mục ghi "đề xuất, chờ duyệt" là người dựng tự đề xuất. Số ghi `[CẦN NGUỒN]` không được hiển thị cho tới khi chủ bài xác nhận. Cập nhật 18/12: chủ bài xác nhận các số lấy từ bài giảng (slide 7, 8, 12, 14, 29, 30); S-12 bỏ ở bản này. Tài liệu thiết kế đi kèm: `docs/superpowers/specs/2026-12-18-hai-luu-mat-design.md`.

## 1. Định danh

| Mục | Giá trị |
|---|---|
| Phiếu yêu cầu | Chủ bài gửi bài giảng thay cho phiếu (kênh dự án, 18/12/2026); phiếu đề xuất rút từ bài giảng ở mục 2. Chủ bài: TS. Phạm Tiến Đạt, Khoa KTTV&HDH |
| Học phần · Bài | Hải dương học đại cương · Bài 7 (Hải lưu), Phần 1: Hoàn lưu mặt (slide 6–20) |
| Đối tượng | Sinh viên năm 1; đã học bài Hiệu ứng Coriolis, Vận chuyển Ekman, nhảy mật độ (Bài 7, slide 4–5) |
| Tầng | T2 (2D canvas, ≤ 500 KB) |
| Ý tưởng xuyên suốt | "Gió đẩy lớp nước mặt; lục địa chắn lại và Trái Đất quay làm dòng khép thành vòng và dồn về bờ tây; ở Biển Đông gió mùa đổi chiều nên vòng hoàn lưu đổi chiều theo mùa." |
| Ảnh bìa | cảnh 4 (chỉ số 4, cảnh `dong-bien-tay`), giây 6: bồn lý tưởng sau khi bật "Coriolis đổi theo vĩ độ", vòng hoàn lưu dồn sát bờ tây |

Mục tiêu học tập:
1. **Giải thích** vì sao gió chỉ kéo được lớp nước mặt 100–200 m và chỉ với 2–3% tốc độ gió.
2. **Mô tả** các bước từ đai gió đến vòng hoàn lưu cận nhiệt, và chiều quay ở hai bán cầu.
3. **So sánh** dòng biên tây và dòng biên đông (bề rộng, tốc độ, độ sâu, nhiệt độ) và nêu nguyên nhân dòng dồn về bờ tây.
4. **Dự đoán** hướng trôi của vật nổi ở Biển Đông theo mùa gió.

## 2. Đối chiếu phiếu (phiếu đề xuất rút từ bài giảng)

| Mục phiếu | Có / Thiếu | Ghi chú |
|---|---|---|
| 1 Học phần, bài, sinh viên năm mấy | Có | HDHDC, Bài 7, năm 1 |
| 2 Khái niệm một câu; điều sinh viên phải hiểu | Có (đề xuất) | ý tưởng xuyên suốt ở mục 1; mục tiêu 1–4 |
| 3 Các cảnh mong muốn | Có | chủ bài chọn phạm vi "toàn cầu + Biển Đông, nối bằng câu hỏi chai nhựa" và duyệt 8 cảnh (18/12/2026) |
| 4 Tài liệu gốc | Có | bài giảng HDHDC Bài 7 (39 slide); đọc toàn bộ Phần 1 và slide 3–5 |
| 5 Hiểu sai thường gặp | Đề xuất, chờ duyệt | (a) hải lưu mặt chạy nhanh bằng gió; (b) gió đẩy nước tới tận đáy; (c) dòng mặt chạy đúng theo hướng gió (dẫn sang bài Ekman); (d) dòng biên tây mạnh vì "nước bị gió dồn về tây"; (e) mảng rác là một hòn đảo rác đặc; (f) hải lưu Biển Đông quanh năm một chiều |
| Phần không bắt buộc | Đề xuất, chờ duyệt | tương tác cảnh 5 và cảnh 7; chỗ thả chai; 4 câu hỏi |
| Thuật ngữ Việt – Anh | Đề xuất, chờ duyệt | bảng cuối mục 7 |

Quyết định của chủ bài (18/12/2026): phạm vi hướng 3 (8 cảnh); dòng biên tây giải thích thêm "Coriolis mạnh dần theo vĩ độ", ghi rõ là bổ sung ngoài bài giảng; cách dựng: mô hình lý tưởng cho cảnh 3–5, sơ đồ trên bản đồ thật cho cảnh 6, dữ liệu thật cho cảnh 7–8; dòng chảy dùng GLORYS12V1, chủ bài gửi file.

## 3. Số liệu và kiểm tra khoa học

Tính lại bằng Python (`/tmp`, sẽ đưa vào `specs/hai-luu-mat-so-lieu.py` khi dựng). Hằng số: Ω = 7,2921 × 10⁻⁵ rad/s, R = 6.371 km, ρ = 1.025 kg/m³.

| Đại lượng | Bài giảng ghi | Tính lại | Lệch | Nguồn |
|---|---|---|---|---|
| Dòng mặt do gió 10 m/s | 0,2–0,3 m/s (2–3%) | 2–3% × 10 = 0,2–0,3 | 0 | bài giảng Bài 7, slide 8 (chủ bài xác nhận 18/12) |
| Quãng đường mỗi ngày | 17,3 / 25,9 km | 0,2 × 86.400 = 17,28 km; 0,3 × 86.400 = 25,92 km | 0 | tính |
| ρ nước / ρ không khí | "hơn 800 lần" | 1.025 / 1,2 = 854 | 0 | slide 8 |
| Độ dày lớp do gió | 100–200 m | | | bài giảng Bài 7, slide 7–8 (chủ bài xác nhận 18/12) |
| Gulf Stream | 1,8 m/s ≈ 154 km/ngày | 1,8 × 86.400 = **155,5 km/ngày** | +1,5 km/ngày | bài giảng Bài 7, slide 12, 29, 30 (chủ bài xác nhận 18/12); **đề nghị sửa slide thành ≈ 155 km/ngày** |
| Kuroshio | 21,5 Sv | | | bài giảng Bài 7, slide 14 (chủ bài xác nhận 18/12); không hiện trên màn |
| Sông Mê Công | 15.052 m³/s = 0,015 Sv | 15.052 / 10⁶ = 0,015 Sv | 0 | bài giảng Bài 7, slide 14 (chủ bài xác nhận 18/12); không hiện trên màn |
| Kuroshio / Mê Công | ≈ 1.428 | 21,5 × 10⁶ / 15.052 = 1.428,4 | 0 | tính |
| Dòng vòng cực Nam Cực | 173,3 Sv | | | Donohue và nnk. (2016), GRL 43, 11.760–11.767, doi:10.1002/2016GL070319 (đã xác minh) |
| ACC / Kuroshio | ≈ 8 lần | 173,3 / 21,5 = 8,06 | 0 | tính |
| Mảng rác Bắc Thái Bình Dương | 1,6 triệu km² ≈ 4,8 × Việt Nam | 1.600.000 / 331.212 = 4,83 | 0 | Lebreton và nnk. (2018), Sci. Rep. 8, 4666, doi:10.1038/s41598-018-22939-w; diện tích Việt Nam `[CẦN NGUỒN]`, nên con số ≈ 4,8 × Việt Nam không hiện trên màn |
| f ở 10°, 20°, 30°, 40°N | | 2,53; 4,99; 7,29; 9,37 × 10⁻⁵ s⁻¹ | | f = 2Ω sin φ |
| β ở 30°N | | 1,98 × 10⁻¹¹ m⁻¹ s⁻¹ | | β = 2Ω cos φ / R |

### Mô hình bồn lý tưởng (cảnh 4–5), nghiệm giải tích Stommel (1948)

Bồn chữ nhật 6.000 km (đông–tây) × 3.000 km (bắc–nam), lớp mặt dày D = 200 m, ứng suất gió τ = −τ₀ cos(πy/L_y) với τ₀ = 0,1 N/m², ma sát tuyến tính r = 3 × 10⁻⁶ s⁻¹ (chốt khi dựng để lớp biên tây đủ rộng trên màn dọc 390 px), β = 1,98 × 10⁻¹¹ m⁻¹ s⁻¹ (30°N). Bề rộng lớp biên tây δ = r/β ≈ 152 km, khoảng 1/40 bồn. Kết quả từ nghiệm giải tích ở giữa bồn, kiểm bằng `specs/hai-luu-mat-so-lieu.py`:

| Trường hợp | Tốc độ lớn nhất sát bờ tây | Tốc độ lớn nhất nửa phía đông | Lưu lượng vòng |
|---|---|---|---|
| Coriolis không đổi (β = 0) | 0,162 m/s | 0,162 m/s (đối xứng) | 28,4 Sv |
| Coriolis đổi theo vĩ độ | 0,644 m/s | 0,0252 m/s (bờ tây gấp 25,6 lần) | 17,8 Sv |

Đây là **giá trị của mô hình minh họa**, không phải số đo; trên hình chỉ ghi tỉ lệ "bờ tây nhanh gấp hàng chục lần bờ đông" và dòng chữ "Mô hình lý tưởng (Stommel, 1948)". 

Giới hạn ghi vào dòng nguồn: mô hình tuyến tính, một lớp, ma sát giả định; dòng thật hẹp hơn (Gulf Stream khoảng 100 km) do quán tính, ngoài phạm vi bài.

### Dữ liệu Biển Đông (cảnh 7–8)

| Dữ liệu | Bộ | Kỳ | Trạng thái |
|---|---|---|---|
| Gió 10 m | ERA5 (bộ ARCO-ERA5 công khai trên Google Cloud, lưới 1°) | trung bình tháng 1 và tháng 7, 2012–2021 | tải được; chép từ `specs/van-chuyen-ekman-era5.py` |
| Dòng chảy mặt uo, vo | GLORYS12V1 (Copernicus Marine, GLOBAL_MULTIYEAR_PHY_001_030, doi:10.48670/moi-00021), tầng trên cùng, 99–125°Đ, 0–26°B; chủ bài chọn ngày 18/12/2026 và gửi file NetCDF | trung bình tháng 1 và tháng 7, 2012–2021 | chờ file của chủ bài |
| Đường bờ | Natural Earth 1:10 triệu | | dùng lại `src/van-chuyen-ekman/duong-bo.js` |
| Hoàng Sa, Trường Sa | tọa độ thật | | dùng lại `PARACEL`, `SPRATLY` trong `src/van-chuyen-ekman/bando-du-lieu.js` |
| Đường bờ thế giới (cảnh 6) | Natural Earth 1:110 triệu | | cần tải mới; giản lược để ≤ 40 KB |

Đường trôi của chai: tích phân Runge–Kutta bậc 4, bước 3 giờ, trong trường dòng tháng (không đổi theo thời gian), 30 ngày, thả tại điểm đề xuất **11,0°B, 110,0°Đ** (chờ duyệt). Không cộng hệ số gió tác động lên chai (windage); ghi trong dòng nguồn. Tính sẵn lúc build, lưu thành mảng điểm, để `ve(t)` là hàm thuần.

Kiểm tra định tính bắt buộc trước khi dùng dữ liệu: tháng 1 hoàn lưu toàn bồn xoáy thuận và dòng dọc bờ Việt Nam về tây nam; tháng 7 có dòng tách bờ đi về phía đông quanh 11–12°B (Xie và nnk., 2003, J. Geophys. Res. 108, doi:10.1029/2003JC001867; trích bằng tác giả, năm, tạp chí, không chép tên bài). Dữ liệu không cho kết quả này thì dừng, báo chủ bài.

## 4. Danh sách việc

| ID | Loại | Vị trí | Mô tả | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| S-01 | Dựng cảnh | Cảnh 1 `cau-hoi` | Bản đồ Biển Đông, chai nhựa ở điểm thả, hai nhãn "Tháng 1?" "Tháng 7?" | có Hoàng Sa, Trường Sa "(Việt Nam)"; chai ở đúng 11,0°B, 110,0°Đ |
| S-02 | Dựng cảnh | Cảnh 2 `gio-keo-nuoc` | Mặt cắt thẳng đứng: gió 10 m/s, lớp mặt chạy 0,2–0,3 m/s, tốc độ giảm theo độ sâu, dừng ở nhảy mật độ | hiện "17–26 km/ngày"; không có mũi tên dòng dưới nhảy mật độ |
| S-03 | Dựng cảnh | Cảnh 3 `dai-gio` | Bản đồ phẳng 60°N–60°S toàn nước: đai gió mậu dịch, gió tây; dải dòng mặt theo vĩ độ | chiều dòng cùng chiều gió ở cả 4 dải |
| S-04 | Dựng cảnh | Cảnh 4 `luc-dia-chan` | Thêm hai bờ, dòng khép thành vòng (mô hình β = 0); hai bán cầu | Bắc bán cầu thuận chiều kim đồng hồ, Nam bán cầu ngược |
| S-05 | Điều khiển | Cảnh 5 `dong-bien-tay` | Công tắc "Coriolis đổi theo vĩ độ" (tắt/bật); mũi tên f dài dần lên phía bắc; chữ "Bổ sung ngoài bài giảng: Stommel (1948)" | tắt: vòng đối xứng; bật: dải dòng bờ tây rộng ≈ 1/40 bồn |
| S-06 | Dựng cảnh | Cảnh 6 `nam-vong` | Bản đồ thế giới, 5 vòng cận nhiệt (sơ đồ), dòng ấm cam, lạnh xanh; dòng vòng cực; dòng ngược xích đạo; hạt vật nổi gom về tâm vòng | 5 vòng đúng chiều; có Hoàng Sa, Trường Sa; ghi "sơ đồ minh họa" |
| S-07 | Điều khiển | Cảnh 7 `bien-dong` | Chọn Tự đổi / Tháng 1 / Tháng 7 (mặc định Tự đổi): gió ERA5 và hạt trôi theo dòng thật | tháng 1 dòng dọc bờ về tây nam; tháng 7 có dòng tách bờ về đông |
| S-08 | Dựng cảnh | Cảnh 8 `tra-loi` | Hai đường trôi 30 ngày của chai, ghi quãng đường | hai đường tính từ dữ liệu, không vẽ tay |
| S-09 | Dữ liệu | `specs/hai-luu-mat-du-lieu.py` | Script tải ERA5, đọc file dòng chảy, tính đường trôi, ghi `src/hai-luu-mat/du-lieu.js` | chạy lại cho cùng kết quả; file ≤ 120 KB |
| S-10 | Mức nhãn | Mọi cảnh | `toi-gian`: giữ tên vòng, chiều quay, số chính; ẩn chú thích phụ; `tat`: không chữ | ảnh 390×844 |
| S-11 | Nội dung tự học | `noidung/hai-luu-mat.json` | Giải thích, bảng so sánh, 4 câu hỏi, dòng nguồn theo mục 7 | ≤ 67 tiếng mỗi đoạn; đúng 4 câu |
| S-12 | Liên kết | Cảnh 2, 4 | **Bỏ ở bản này** (khung `lib/khung.js` chưa có loại nút liên kết). Thay bằng dòng chữ "xem bài Vận chuyển Ekman" (cảnh 2) và "xem bài Hiệu ứng Coriolis" (cảnh 4); có thể thêm nút khi khung hỗ trợ | dòng chữ hiện đúng cảnh |
| S-13 | Trang chủ | `noidung/hai-luu-mat.json` | `hocPhan` "Hải dương học đại cương", `bai` "Bài 7", tags "hoàn lưu do gió", `canhThumb` 4, `giayThumb` 6 | bài nằm cạnh bài Ekman trên trang chủ |

## 5. Phân tầng: **T2** · khối lượng **L**

- 2D đủ: ý chính là hình dạng vòng hoàn lưu nhìn từ trên xuống và mặt cắt thẳng đứng; 3D không thêm ý mới mà làm nặng file và chậm trên điện thoại tầm trung.
- Khối lượng L: 8 cảnh, có mô hình giải tích, hai bản đồ, dữ liệu thật và tính đường trôi.

## 6. Kịch bản cảnh

Thời gian theo tốc độ 1×. Mỗi cảnh ≤ 2 chú thích, mỗi chú thích ≤ 20 từ.

| # | id | Loại | Giây | Hình và chuyển động | Chữ trên sân khấu (đầy đủ) | Giữ ở tối giản | Điều khiển |
|---|---|---|---|---|---|---|---|
| 1 | `cau-hoi` | có giờ | 0–14 | Bản đồ Biển Đông (đường bờ thật, Hoàng Sa, Trường Sa); chai nhựa nhấp nhô ở điểm thả; hai la bàn nhỏ "Tháng 1?" "Tháng 7?" hiện lần lượt | "Chai nhựa trôi về đâu?"; "Tháng 1 và tháng 7 có giống nhau không?" | câu hỏi; tên hai quần đảo | |
| 2 | `gio-keo-nuoc` | có giờ | 14–34 | Mặt cắt: mũi tên gió 10 m/s trên mặt; các hạt nước lớp mặt chạy chậm, tốc độ giảm dần xuống 100–200 m; dải nhảy mật độ đứng yên; bộ đếm km theo ngày | "Gió 10 m/s → nước 0,2–0,3 m/s"; "17–26 km mỗi ngày" | hai số | nút "Hướng thật: bài Ekman" |
| 3 | `dai-gio` | có giờ | 34–52 | Bản đồ phẳng toàn nước 60°N–60°S; mũi tên gió hiện trước (xám), rồi dải dòng mặt (cam) chạy theo | "Gió mậu dịch → dòng về tây"; "Gió tây → dòng về đông" | nhãn đai gió | |
| 4 | `luc-dia-chan` | có giờ | 52–72 | Hai khối lục địa trượt vào hai bên; dải dòng rẽ theo bờ, khép thành vòng; hạt chạy vòng tròn; nửa dưới là Nam bán cầu quay ngược | "Lục địa chắn → dòng quay thành vòng"; "Bắc bán cầu: theo chiều kim đồng hồ" | mũi tên chiều quay | nút "Vì sao lệch phải: bài Coriolis" |
| 5 | `dong-bien-tay` | tự do, `lap: 10` | | Bồn Bắc bán cầu; hạt trôi theo nghiệm Stommel; khi bật công tắc, mũi tên f bên lề dài dần từ nam lên bắc, vòng biến dạng dần về bờ tây trong 3 s; bảng nhỏ bờ tây / bờ đông | "Coriolis mạnh dần lên phía bắc"; "Bổ sung ngoài bài giảng: Stommel (1948)" | công tắc, dòng chữ bổ sung | công tắc tắt/bật (mặc định tắt) |
| 6 | `nam-vong` | có giờ | 72–96 | Bản đồ thế giới; 5 vòng hiện lần lượt (cam ấm, xanh lạnh); dòng vòng cực chạy quanh Nam Cực; hạt nổi gom dần về tâm vòng Bắc Thái Bình Dương | "5 vòng hoàn lưu cận nhiệt"; "Rác nổi tụ ở tâm vòng" | tên 5 vòng | |
| 7 | `bien-dong` | tự do, `lap: 24` (mặc định tự đổi: 12 s tháng 1, 12 s tháng 7) | | Bản đồ Biển Đông; mũi tên gió ERA5 thưa; hạt trôi theo dòng thật; nhãn xoáy thuận / xoáy nghịch, Kuroshio qua eo Luzon | "Tháng 1: gió Đông Bắc, xoáy thuận"; "Tháng 7: gió Tây Nam, xoáy nghịch" | tháng đang chọn, chiều xoáy | Tháng 1 / Tháng 7 |
| 8 | `tra-loi` | có giờ | 96–118 | Quay lại bản đồ cảnh 1; chai trôi theo đường tháng 1 (xanh) rồi tháng 7 (cam), vệt đường để lại; số km sau 30 ngày | "Tháng 1: về tây nam dọc bờ"; "Tháng 7: ra khơi về đông bắc" (kiểm lại theo dữ liệu) | hai nhãn hướng | |

Tổng thời lượng cảnh có giờ (`thoiLuong`): 118 s.

## 7. Nội dung tự học

`ten`: Hải lưu mặt  
`moTa`: Gió đẩy lớp nước mặt thành các vòng hoàn lưu, dồn về bờ tây, và ở Biển Đông đổi chiều theo gió mùa.  
`nguon`: "Nguồn: bài giảng HDHDC Bài 7 (Phạm Tiến Đạt); Stommel (1948); Donohue và nnk. (2016); Lebreton và nnk. (2018); gió ERA5 (ECMWF) và dòng chảy GLORYS12V1 (Copernicus Marine) trung bình tháng 1, tháng 7, 2012–2021; đường bờ Natural Earth."

### Mục tiêu bài học (`tomTat`)

- **Kiến thức:** Hải lưu mặt do gió gây ra, nằm trong lớp 100–200 m trên cùng. Lục địa chắn dòng và Trái Đất quay làm dòng khép thành vòng hoàn lưu cận nhiệt. Dòng biên tây hẹp, nhanh, ấm; dòng biên đông rộng, chậm, lạnh.
- **Kỹ năng:** Đổi tốc độ dòng chảy sang km/ngày. Xác định chiều quay của vòng hoàn lưu ở hai bán cầu. So sánh lưu lượng bằng Sverdrup.
- **Ứng dụng:** Dự đoán hướng trôi của vật nổi, dầu tràn, rác thải ở Biển Đông theo mùa gió.

### Giải thích từng cảnh (đề xuất, chờ duyệt; đã đếm ≤ 67 tiếng)

**Cảnh 1 — Chai nhựa trôi về đâu.** Một chai nhựa rơi xuống biển ngoài khơi Nam Trung Bộ. Nó không tự bơi: chai trôi theo lớp nước mặt. Vậy nếu thả vào tháng 1 và tháng 7, chai sẽ đi về đâu? Để trả lời, ta cần biết ai đẩy lớp nước mặt, vì sao dòng chảy quay thành vòng, và vì sao ở Biển Đông vòng ấy đổi chiều theo mùa.

**Cảnh 2 — Gió kéo nước mặt.** Gió 10 m/s thổi trên mặt biển chỉ kéo được nước mặt chạy khoảng 0,2–0,3 m/s, tức 2–3% tốc độ gió, vì nước đặc hơn không khí hơn 800 lần. Mỗi ngày nước đi được 17–26 km. Gió chỉ khuấy được lớp 100–200 m trên cùng; bên dưới là nhảy mật độ. Hướng chảy thật lệch khỏi hướng gió: xem bài Vận chuyển Ekman.

**Cảnh 3 — Trái Đất toàn nước.** Giả sử Trái Đất toàn nước. Gió mậu dịch ở vĩ độ 0–30° thổi về phía tây, gió tây ở 30–60° thổi về phía đông. Không có gì chắn lại, nước mặt chạy thành các dải dọc theo vĩ độ, cùng chiều với gió: dải đi về tây gần xích đạo, dải đi về đông ở vĩ độ trung bình.

**Cảnh 4 — Lục địa chắn dòng.** Khi có lục địa ở hai bên, các dải nước không đi thẳng mãi được. Gặp bờ, dòng bị chặn và rẽ theo bờ, nối hai dải ngược chiều thành một vòng khép kín. Ở Bắc bán cầu, Trái Đất quay làm dòng lệch phải, nên vòng hoàn lưu cận nhiệt quay theo chiều kim đồng hồ; ở Nam bán cầu thì ngược lại.

**Cảnh 5 — Vì sao dòng dồn về bờ tây.** Bật "Coriolis đổi theo vĩ độ": lực Coriolis yếu ở gần xích đạo và mạnh dần lên phía bắc. Vì vậy dòng chảy về phía bắc chỉ tồn tại được trong một dải hẹp sát bờ tây, và phải chảy rất nhanh để mang đủ nước. Bên bờ đông, dòng trả nước về nam trải rộng và chậm.

Bảng `bang`: cột Đặc điểm | Dòng biên tây | Dòng biên đông; dòng: Bề rộng | Hẹp | Rộng; Tốc độ | Nhanh | Chậm; Độ sâu | Sâu | Nông; Nhiệt độ | Ấm | Lạnh; Ví dụ | Gulf Stream, Kuroshio | California, Canary.

**Cảnh 6 — Năm vòng hoàn lưu.** Trên đại dương thật có năm vòng hoàn lưu cận nhiệt: hai ở Thái Bình Dương, hai ở Đại Tây Dương, một ở Ấn Độ Dương. Dòng biên tây mang nước ấm lên vĩ độ cao, dòng biên đông mang nước lạnh về. Quanh Nam Cực không có lục địa chắn nên dòng vòng cực chảy khép kín. Vật nổi bị gom về tâm các vòng.

**Cảnh 7 — Biển Đông theo mùa.** Biển Đông có gió mùa đổi chiều. Tháng 1 gió Đông Bắc thổi, hoàn lưu toàn bồn quay xoáy thuận, dòng dọc bờ Việt Nam đi về phía tây nam; nước Kuroshio lấn vào qua eo Luzon. Tháng 7 gió Tây Nam thổi, hoàn lưu đảo lại thành xoáy nghịch, và ngoài khơi Nam Trung Bộ dòng tách bờ chảy ra phía đông.

**Cảnh 8 — Trả lời.** Thả vào tháng 1, chai trôi về tây nam, song song bờ Nam Bộ, đi khoảng 850 km trong 30 ngày. Thả vào tháng 7, dòng tách bờ kéo chai ra khơi về phía đông, khoảng 620 km. Cùng một chỗ thả, hai mùa cho hai hướng ngược nhau, vì gió mùa đổi chiều làm hoàn lưu Biển Đông đổi chiều. (Số km và hướng lấy từ đường trôi tính bằng GLORYS12V1; bản trước ghi "đông bắc", dữ liệu cho hướng đông.)

### Câu hỏi tự kiểm tra (đề xuất, chờ duyệt)

**hai-luu-mat-q1** (nhớ – hiểu). Ở Bắc bán cầu, vòng hoàn lưu cận nhiệt quay theo chiều nào?  
A. Theo chiều kim đồng hồ B. Ngược chiều kim đồng hồ C. Đổi chiều theo mùa D. Không quay, chảy thẳng về tây  
Đáp án: **A**. Trái Đất quay làm dòng lệch phải ở Bắc bán cầu, nên vòng quay theo chiều kim đồng hồ.

**hai-luu-mat-q2** (nhớ – hiểu). Vì sao dòng biên tây hẹp và nhanh hơn dòng biên đông?  
A. Bờ tây các đại dương sâu hơn B. Lực Coriolis mạnh dần lên phía bắc, dồn dòng về phía tây của bồn C. Gió ở bờ tây mạnh hơn D. Nước ở bờ tây ấm nên nhẹ hơn  
Đáp án: **B**. Coriolis đổi theo vĩ độ khiến dòng về phía bắc chỉ tồn tại trong dải hẹp sát bờ tây.

**hai-luu-mat-q3** (vận dụng). Gió 15 m/s kéo dòng mặt với tốc độ bằng 2% tốc độ gió. Mỗi ngày nước đi được khoảng bao nhiêu?  
A. 2,6 km B. 15 km C. 25,9 km D. 30 km  
Đáp án: **C**. 0,02 × 15 = 0,3 m/s; 0,3 × 86.400 = 25.920 m ≈ 25,9 km.

**hai-luu-mat-q4** (vận dụng). Gulf Stream chảy 1,8 m/s (bài giảng Bài 7, slide 12). Một vật nổi đi 1.000 km theo dòng mất khoảng bao lâu?  
A. 0,6 ngày B. 6,4 ngày C. 64 ngày D. 154 ngày  
Đáp án: **B**. 1.000.000 m ÷ 1,8 m/s = 555.556 s ≈ 6,4 ngày.

### Thuật ngữ Việt – Anh (đề xuất, chờ duyệt)

| Tiếng Việt | Tiếng Anh |
|---|---|
| hải lưu mặt | surface current |
| hoàn lưu do gió | wind-driven circulation |
| vòng hoàn lưu cận nhiệt | subtropical gyre |
| dòng biên tây / dòng biên đông | western / eastern boundary current |
| sự tăng cường phía tây | western intensification |
| gió mậu dịch / gió tây | trade winds / westerlies |
| dòng vòng cực Nam Cực | Antarctic Circumpolar Current |
| dòng ngược xích đạo | Equatorial Countercurrent |
| nhảy mật độ | pycnocline |
| xoáy thuận / xoáy nghịch | cyclonic / anticyclonic |
| mảng rác | garbage patch |

## 7b. Nguồn và bản quyền

| Nội dung | Nguồn | Xử lý |
|---|---|---|
| Mạch bài, số trên slide | Bài giảng HDHDC Bài 7, Phạm Tiến Đạt (2026) | số trên slide 7, 8, 12, 14, 29, 30; chủ bài xác nhận 18/12/2026 |
| Tăng cường phía tây | Stommel, H. (1948), Trans. AGU 29, doi:10.1029/TR029i002p00202 (đã xác minh) | ghi trên cảnh 5 |
| ACC 173,3 Sv | Donohue và nnk. (2016), doi:10.1002/2016GL070319 (đã xác minh) | |
| Mảng rác | Lebreton và nnk. (2018), doi:10.1038/s41598-018-22939-w | |
| Dòng tách bờ mùa hè | Xie và nnk. (2003), doi:10.1029/2003JC001867 | không chép tên bài |
| Gió | ERA5, ECMWF (bộ ARCO-ERA5) | |
| Dòng chảy | GLORYS12V1, Copernicus Marine, doi:10.48670/moi-00021 (file do chủ bài gửi) | ghi kỳ trung bình trên hình |
| Hình Segar ở slide 13, 15 | Segar | **không dùng**; mọi hình tự vẽ |
| Đường bờ | Natural Earth (phạm vi công cộng) | |

## 8. Checklist nghiệm thu

1. `animations/hai-luu-mat/index.html` ≤ 500 KB; 0 request ra ngoài; 0 lỗi console ở 3 khung (1024×768, 390×844, 844×390).
2. Cảnh 2 hiện "0,2–0,3 m/s" và "17–26 km"; không có hạt chuyển động dưới nhảy mật độ.
3. Cảnh 4: vòng Bắc bán cầu quay theo chiều kim đồng hồ, Nam bán cầu ngược (kiểm bằng dấu của tích có hướng vận tốc hạt quanh tâm vòng).
4. Cảnh 5: công tắc tắt → vận tốc lớn nhất bờ tây và bờ đông bằng nhau trong 5%; bật → bờ tây ≥ 20 lần bờ đông; có dòng chữ "Bổ sung ngoài bài giảng".
5. Cảnh 6 và mọi bản đồ có Biển Đông: có chấm và nhãn "Quần đảo Hoàng Sa (Việt Nam)", "Quần đảo Trường Sa (Việt Nam)" ở cả mức `toi-gian`.
6. Cảnh 7–8: đường trôi và hạt lấy từ `du-lieu.js`; tháng 1 điểm cuối nằm phía tây nam điểm thả, tháng 7 phía đông (nếu dữ liệu khác, dừng và báo chủ bài).
7. Tua tới giây X, tua đi nơi khác, quay lại giây X: hai ảnh giống nhau (`ve(t)` thuần, đường trôi tính sẵn).
8. `node tools/tu-cam.mjs` và `--toan-bo` sạch; chú thích ≥ 36 px, nhãn ≥ 30 px; Giải thích ≤ 67 tiếng.
9. Nút ở khung 390×844 cao ≥ 44 px; fps trên điện thoại thật và chữ trên máy chiếu: kiểm tay.

## 9. Ngoài phạm vi

- Xoắn ốc Ekman, vận chuyển Ekman, nâng trồi, bơm và hút Ekman (đã có bài `van-chuyen-ekman`).
- Cơ chế lệch của Coriolis (đã có bài `hieu-ung-coriolis`).
- Xoáy tách ra từ Gulf Stream (slide 13, 15), dòng địa chuyển, hoàn lưu sâu và băng chuyền đại dương (Phần 2 của Bài 7).
- Mô phỏng số nhiều lớp hay lực quán tính trong lớp biên tây.
- Chuyển động theo từng ngày của dòng chảy; cảnh 7–8 chỉ dùng trung bình tháng.

## Câu hỏi cho chủ bài

1. (Đã chốt 18/12/2026: GLORYS12V1, anh gửi file.) File cần có uo, vo tầng trên cùng, trung bình tháng 1 và tháng 7, 2012–2021, vùng 99–125°Đ, 0–26°B.
2. Điểm thả chai 11,0°B, 110,0°Đ có đúng ý anh "ngoài khơi Nam Trung Bộ" không? — *Đề xuất:* giữ.
3. Nguồn cho Gulf Stream 1,8 m/s, Kuroshio 21,5 Sv, Mê Công 15.052 m³/s, tỉ lệ 2–3% và lớp 100–200 m? — *Đề xuất:* anh cho nguồn; số nào chưa có thì không hiển thị (câu q4 đổi sang số khác).
4. Slide 12 và 29 ghi 154 km/ngày; 1,8 × 86.400 = 155,5 km/ngày. — *Đề xuất:* animation dùng ≈ 155 km/ngày và anh sửa slide.
5. Bốn câu hỏi, đoạn Giải thích và bảng thuật ngữ ở mục 7 có cần sửa gì không?

## Góp ý Duyệt 2 (19/12/2026) và cách đã sửa

- Cảnh 3: thêm đường xích đạo đậm có tên, vạch vĩ độ 60°B, 30°B, 0°, 30°N, 60°N ở lề trái (mọi mức có chữ), tô nhẹ từng đới gió; mức đầy đủ ghi vĩ độ đới (0–30°, 30–60°).
- Cảnh 1, 7, 8: nhãn hai quần đảo nhỏ lại (22 px đầy đủ, 32 px tối giản) theo yêu cầu chủ bài, đặt sát cụm đảo. Đây là ngoại lệ có chủ đích so với mức tối thiểu 30/60 px của STANDARDS.
- Cảnh 6: bỏ nhãn kéo dài; chấm hai quần đảo phóng to quanh tâm mỗi cụm (sơ đồ, không theo tỉ lệ), nhãn nhỏ (20 px đầy đủ, 26 px tối giản) ngay bên trái chấm.
- Giữ bản đồ thế giới lấy Thái Bình Dương làm giữa: nếu dời tâm sang Đại Tây Dương, hai vòng Thái Bình Dương bị cắt ở mép bản đồ.
- Cảnh 7: mặc định tự đổi tháng 1 và tháng 7 mỗi 12 giây (trước đây chỉ thấy tháng 7 khi bấm nút), có thanh nhỏ cho biết đang ở tháng nào; vẫn chọn cố định một tháng được.
- Cảnh 6 mức tối giản: ghi tên ba đại dương (Thái Bình Dương, Đại Tây Dương, Ấn Độ Dương), 40 px, ở khoảng trống giữa các vòng.
- Cảnh 5 (30/12/2026, anh Vin xem trên trang thật): mặc định "Tự đổi", lap 24: 9 s Coriolis như nhau (vòng đối xứng), rồi vòng biến dạng dần trong 3 s và 12 s vòng lệch về bờ tây; thanh nhỏ dưới mũi tên f cho biết đang ở trạng thái nào. Vẫn chọn được Tắt / Bật. Lời giải thích hai bản sửa theo.
