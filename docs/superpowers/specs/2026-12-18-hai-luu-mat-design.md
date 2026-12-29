# Thiết kế: animation "Hải lưu mặt" (`hai-luu-mat`)

Ngày 18/12/2026. Chủ bài: TS. Phạm Tiến Đạt. Trạng thái: **chờ chủ bài duyệt** (cùng lúc với Duyệt 1 của kịch bản `specs/hai-luu-mat.md`).

Tài liệu này ghi lại vòng brainstorming (quy trình brainstorming của Superpowers) và các quyết định đã chốt. Chi tiết từng cảnh, số liệu, nguồn, câu hỏi và checklist nằm trong kịch bản `specs/hai-luu-mat.md`, theo khung `docs/MAU_SPEC_ANIMATION_MOI.md` của kho.

## 1. Mục đích và lý do

- **Cái gì:** một animation học liệu số cho Phần 1 (Hoàn lưu mặt, slide 6–20) của Bài 7 "Hải lưu", học phần Hải dương học đại cương.
- **Cho ai:** sinh viên năm 1 tự học trên điện thoại (màn dọc 360–430 px, 4G), và giảng viên trình chiếu trên lớp (4:3).
- **Vì sao:** vòng hoàn lưu, dòng biên tây và sự đổi chiều theo mùa ở Biển Đông là những thứ **thay đổi theo không gian và thời gian**; slide tĩnh chỉ cho thấy mũi tên, sinh viên không thấy nước chạy, không thấy vì sao dòng dồn về bờ tây. Bài nối tiếp hai bài đã có trong kho (Hiệu ứng Coriolis, Vận chuyển Ekman).

## 2. Mục tiêu, không làm, và điều coi là thất bại

**Mục tiêu**
1. Sinh viên trả lời được câu hỏi khởi động của bài giảng: chai nhựa ngoài khơi Nam Trung Bộ trôi về đâu vào tháng 1 và tháng 7.
2. Sinh viên thấy được chuỗi nhân quả: gió → dải dòng → lục địa chắn → vòng hoàn lưu → dồn về bờ tây.
3. Sinh viên tự bật/tắt "Coriolis đổi theo vĩ độ" và tự chọn tháng để thấy sự khác biệt.

**Không làm** (đã có bài khác hoặc thuộc phần khác): xoắn ốc và vận chuyển Ekman, nâng trồi, cơ chế lệch Coriolis, xoáy Gulf Stream, hoàn lưu sâu.

**Coi là thất bại dù chạy được**
- Có mũi tên dòng chảy hay đường trôi vẽ tay ở cảnh Biển Đông (quy định của kho: trường vật lý lấy từ dữ liệu thật).
- Vẽ dòng mặt chạy đúng theo hướng gió như một sự thật (mâu thuẫn với bài Ekman).
- Bản đồ có Biển Đông mà thiếu quần đảo Hoàng Sa, Trường Sa (Việt Nam).
- Giải thích dòng biên tây sai cơ chế (ví dụ "gió dồn nước về tây").
- File quá 500 KB hoặc giật trên điện thoại Android tầm trung.

## 3. Ràng buộc

- Chuẩn của kho: `docs/STANDARDS.md`, bộ khung `lib/khung.js` (hợp đồng `HMO.dangKy`, `ve(t)` thuần), build bằng `tools/build.mjs`, quét từ cấm `tools/tu-cam.mjs`.
- Tầng T2: canvas 2D, ≤ 500 KB, không request ra ngoài.
- Thuật ngữ "Biển Đông" / "East Vietnam Sea", "độ muối"; số kiểu Việt Nam; mọi số có nguồn, số chưa có nguồn không hiển thị.
- Không dùng hình Segar (repo công khai); mọi hình tự vẽ.
- Máy dựng không truy cập được trang dữ liệu NOAA; gió ERA5 tải được từ bộ ARCO-ERA5 công khai.

## 4. Các hướng đã cân nhắc và lựa chọn

### 4.1 Phạm vi (chủ bài chọn hướng 3)

| Hướng | Nội dung | Được | Mất |
|---|---|---|---|
| 1 | Chỉ toàn cầu: đai gió → vòng → dòng biên tây (~6 cảnh) | gọn | không trả lời câu hỏi chai nhựa |
| 2 | Chỉ Biển Đông theo mùa (~5 cảnh) | gần sinh viên | thiếu cơ chế tạo vòng |
| **3** | **Cả hai, nối bằng câu hỏi chai nhựa (8 cảnh)** | đủ mạch Phần 1, mở bằng câu hỏi và kết bằng câu trả lời như bài Ekman | dài hơn, dựng lâu hơn |

### 4.2 Giải thích dòng biên tây (chủ bài chọn cách 2)

| Cách | Nội dung |
|---|---|
| 1 | Giữ mức bài giảng: chỉ cho thấy dòng hẹp và nhanh ở bờ tây |
| **2** | **Thêm một câu và một hình: Coriolis mạnh dần theo vĩ độ (Stommel, 1948), ghi rõ "bổ sung ngoài bài giảng"** |

Lý do: cách 1 không trả lời được câu "sao lại là bờ tây".

### 4.3 Cách dựng hình (chủ bài chọn cách 2)

| Cách | Nội dung | Vì sao không chọn / chọn |
|---|---|---|
| 1 | Sơ đồ toàn bài trên bản đồ thật | đường trôi chai nhựa phải vẽ tay, trái quy định của kho |
| **2** | **Mô hình giải tích Stommel cho cảnh 3–5; sơ đồ 5 vòng trên bản đồ thật cho cảnh 6; gió ERA5 và dòng chảy thật cho cảnh 7–8** | công tắc β cho thấy dòng biên tây tự xuất hiện từ vật lý; cảnh Biển Đông trung thực với dữ liệu |
| 3 | Quả cầu 3D (T3) | nặng gấp ba, cần bản 2D dự phòng, chậm trên điện thoại; ý chính không cần 3D |

### 4.4 Nguồn dòng chảy Biển Đông (chủ bài chọn cách 1)

| Cách | Nội dung |
|---|---|
| **1** | **Chủ bài gửi file GLORYS12V1 (Copernicus Marine): uo, vo tầng trên cùng, trung bình tháng 1 và tháng 7, 2012–2021, 99–125°Đ, 0–26°B** |
| 2 | Khí hậu dòng chảy từ phao trôi NOAA (Laurindo và nnk., 2017): cần mở mạng cho máy dựng |
| 3 | Chỉ ước lượng từ gió (2–3% tốc độ gió): bỏ qua dòng địa chuyển dọc bờ |

## 5. Phần "làm thế nào" đã chốt

- Slug `hai-luu-mat`; T2; 8 cảnh (6 cảnh có giờ, tổng 118 s; 2 cảnh tự do có điều khiển: công tắc β ở cảnh 5, chọn tháng ở cảnh 7).
- Cảnh 4–5 dùng nghiệm giải tích Stommel (1948) cho bồn chữ nhật: hạt trôi theo hàm dòng ψ(x, y) tính bằng công thức đóng, nên `ve(t)` là hàm thuần. Chuyển từ β = 0 sang β ≠ 0 bằng nội suy tham số trong 3 s.
- Cảnh 7–8: dữ liệu ERA5 và GLORYS được cắt, hạ phân giải (khoảng 1/4°), lượng tử hóa và ghi vào `src/hai-luu-mat/du-lieu.js` lúc chuẩn bị, bằng script `specs/hai-luu-mat-du-lieu.py`. Đường trôi chai (RK4, bước 3 giờ, 30 ngày, điểm thả 11,0°B, 110,0°Đ, chờ duyệt) tính sẵn trong script; animation chỉ vẽ lại.
- Dùng lại từ kho: đường bờ `src/van-chuyen-ekman/duong-bo.js`, tọa độ đảo `src/van-chuyen-ekman/bando-du-lieu.js`, script ERA5 `specs/van-chuyen-ekman-era5.py`, cách tô đất liền trong `src/song-than-hut-chim/main.js`.
- Màu: dòng ấm cam, dòng lạnh xanh (như slide 11), nền theo bộ khung.
- Nút dẫn sang bài Ekman (cảnh 2) và bài Coriolis (cảnh 4).

## 6. Để người dựng tự quyết

- Tham số cuối cùng của bồn Stommel (giữ δ ≈ 1/30 bề rộng bồn để thấy rõ trên màn 390 px) và số hạt.
- Mật độ mũi tên gió, cách lọc mũi tên không đè lên chấm đảo (theo `src/van-chuyen-ekman/main.js`).
- Cách giản lược đường bờ thế giới cho cảnh 6 (≤ 40 KB).
- Bố cục từng khung (1024×768, 390×844, 844×390) theo bộ khung.

## 7. Kế hoạch dựng (phác thảo; kế hoạch chi tiết viết sau khi chủ bài duyệt tài liệu này)

| Bước | Việc | Đầu ra | Phụ thuộc |
|---|---|---|---|
| 0 | Chủ bài duyệt tài liệu thiết kế và kịch bản (Duyệt 1); trả lời mục "Câu hỏi cho chủ bài" | spec đã duyệt | |
| 1 | Tạo nhánh `anim/hai-luu-mat` từ nhánh xuất bản `claude/relaxed-meitner-q01202`, chép spec sang | PR nháp | Duyệt 1 |
| 2 | Script dữ liệu: ERA5 tháng 1, 7; đọc file GLORYS của chủ bài; kiểm định tính (xoáy thuận mùa đông, dòng tách bờ mùa hè); tính đường trôi | `specs/hai-luu-mat-du-lieu.py`, `src/hai-luu-mat/du-lieu.js` | file GLORYS |
| 3 | Mô hình Stommel và cảnh 3–5 | `src/hai-luu-mat/stommel.js` + cảnh | |
| 4 | Cảnh 1, 2, 6 (bản đồ thế giới mới), 7, 8 | `src/hai-luu-mat/main.js` | bước 2 |
| 5 | Nội dung tự học | `noidung/hai-luu-mat.json` | |
| 6 | Build, quét từ cấm, chụp ảnh từng cảnh ở 3 khung, tự xem, test Playwright | `animations/hai-luu-mat/index.html`, ảnh | |
| 7 | Nghiệm thu độc lập (agent `anim-reviewer`) | biên bản | |
| 8 | Duyệt 2: chủ bài xem bản thử trên điện thoại và máy chiếu | "duyệt" | |
| 9 | Bản tiếng Anh, video thực tế, ảnh bìa, gộp PR | bài trên trang chủ | Duyệt 2 |

## 8. Việc đang chờ

- File GLORYS12V1 của chủ bài (bước 2 phụ thuộc).
- Nguồn cho các số `[CẦN NGUỒN]` và trả lời 5 câu hỏi cuối `specs/hai-luu-mat.md`.
