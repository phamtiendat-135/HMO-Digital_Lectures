# 02. Dựng animation và kiểm tra

Chuẩn đầy đủ: `docs/STANDARDS.md`. Đọc trước khi viết dòng mã đầu tiên.

## File của một bài

| File | Nội dung |
|---|---|
| `src/<slug>/main.js` (hoặc `main.jsx` nếu dùng Preact) | Mã sân khấu, gọi `HMO.dangKy({...})` đúng một lần; tách thêm module dữ liệu trong cùng thư mục (ví dụ `duong-bo.js`, `era5.js`, `bando-du-lieu.js`) |
| `noidung/<slug>.json` | Tên, mô tả, `hocPhan`, `bai`, `tags`, `tomTat`, các cảnh (tên + Giải thích, có thể kèm `bang`), 4 câu hỏi, dòng `nguon`, `canhThumb`, `giayThumb` |
| `animations/<slug>/index.html` | Bản phát hành một file tự chứa, sinh bằng build. Không sửa tay |
| `specs/<slug>.md` | Kịch bản đã duyệt |

Mẫu chạy được: `src/_mau/main.js` + `noidung/_mau.json`. Bài mẫu theo kiểu: canvas 2D có bản đồ dữ liệu thật → `src/van-chuyen-ekman/`; canvas 2D thuần vật lý → `src/hieu-ung-coriolis/`; SVG có cảnh thử nghiệm và thanh trượt → `src/khuc-xa-song/`; Preact + JSX → `src/chu-ky-trieu-18-6-nam/`; 3D → `src/luc-tao-trieu/`.

## Hợp đồng bộ khung (tóm tắt)

```js
HMO.dangKy({
  canh: [ { id: 'cau-hoi', batDau: 0, ketThuc: 14 }, { id: 'thu-nghiem', lap: 8, dieuKhien: [...] } ],
  thoiLuong: 14,
  khoiTao(sanKhau, mt) { /* tạo canvas 1440 × 1080 × mt.dpr, gắn vào sanKhau */ },
  ve(t, idCanh) { /* HÀM THUẦN: cùng t, cùng điều khiển, cùng mức nhãn → cùng hình */ },
  datNhan(muc) { /* 'day-du' | 'toi-gian' (điện thoại) | 'tat' */ },
  khiDoi(id, giaTri) { /* người xem đổi thanh trượt, nút */ },
});
```

- Không tự gọi `requestAnimationFrame`, `setInterval`; không bắt phím; không vẽ nút phát, thanh tua, nút toàn màn hình. Bộ khung lo.
- Sân khấu 4:3, 1440 × 1080. Chữ: tiêu đề ≥ 44 px, chú thích ≥ 36 px, nhãn ≥ 30 px, dòng nguồn ≥ 22 px. Dải đáy y 950–1080 chỉ đặt nội dung hiện suốt cảnh.
- Màu HMO: Navy `#0A2E5C`, Ocean `#1B4E8F`, Sky `#60C0F0`, Orange `#F07800` (điểm nhấn), Ink `#0F1E3A`, Slate `#546E8F`. Font Be Vietnam Pro đã nhúng sẵn, chỉ dùng độ đậm 400/600/700.
- Mức `toi-gian` (mọi điện thoại): chỉ giữ hình và vài nhãn then chốt vẽ to ≥ 60 px. Vì vậy mọi ý quan trọng phải có trong đoạn Giải thích.
- Nhãn trên hình động: vị trí là hàm liên tục của hình học, không dò chỗ trống ở từng khung; chữ chồng lên nét phụ phải có viền sáng ≥ 4 px.
- Một mã cho hai thứ tiếng: `const LA_EN = (window.HMO_NOIDUNG || {}).ngonNgu === 'en'; const ng = (vi, en) => (LA_EN ? en : vi);` và hàm định dạng số đổi dấu phẩy/chấm theo `LA_EN` (xem dòng 24–27 của `src/van-chuyen-ekman/main.js`).

## Kiểm tra trước khi báo xong

Chạy từ gốc repo:

```bash
npm ci
node tools/build.mjs <slug>            # in dung lượng so với ngưỡng 500 KB; lỗi cấu trúc noidung thì dừng
node tools/tu-cam.mjs                  # quét tên gọi bị cấm trong bản phát hành
node tools/tu-cam.mjs --toan-bo        # quét toàn bộ repo
node tools/trang-chu.mjs               # sinh lại trang chủ index.html
```

**Xem hình.** Có trình duyệt thì chạy Playwright (kiểm ở 3 khung 1024 × 768, 390 × 844, 844 × 390):

```bash
npx playwright install chromium
npx playwright test -g "<slug>"
```

Không cài được trình duyệt (phiên Claude trên đám mây) thì chụp cảnh bằng canvas giả:

```bash
npm i --no-save @napi-rs/canvas
node tools/xem-canh.mjs <slug>                     # mỗi cảnh một ảnh + xem-canh/<slug>/tong-hop.png
node tools/xem-canh.mjs <slug> --nhan toi-gian     # cách bài hiện trên điện thoại
node tools/xem-canh.mjs <slug> --canh xoan-oc --giay 40
```

Công cụ này chụp được bài vẽ bằng canvas 2D và bản dự phòng 2D của bài 3D; bài SVG hay Preact thì mở `animations/<slug>/index.html` trong trình duyệt. Tự xem `tong-hop.png` trước, đối chiếu từng mục checklist của spec: chữ có bị cắt, chồng lên nhau, lệch khỏi khung không; số trên hình có khớp spec không; chiều quay, chiều lệch có đúng Bắc bán cầu không.

**Gửi ảnh duyệt cho giảng viên.** Mỗi vòng sửa, gửi ảnh các cảnh đã đổi (đặt tên `canh5.png`, `so-sanh-cu-moi.png`), không chỉ mô tả bằng lời. Giảng viên có thể mở thẳng file `animations/<slug>/index.html` tải từ PR, chạy được cả khi không có mạng.

## Nghiệm thu độc lập

Một phiên khác (không phải phiên đã dựng) dùng agent `.claude/agents/anim-reviewer.md` hoặc Lời nhờ 3 trong `docs/PROMPT_TAO_ANIMATION.md`: build lại, tính lại mọi số hiển thị, kiểm `ve(t)` thuần, cỡ chữ, mức nhãn, từ cấm, phạm vi file. Kết luận ĐẠT hoặc KHÔNG ĐẠT kèm bằng chứng.

## Duyệt 2 và các vòng sửa

Giảng viên xem trên **điện thoại dọc** (hình rõ, Giải thích đủ ý) và **máy chiếu** (chữ đọc được từ cuối lớp). Phản hồi thường gặp và cách sửa, lấy từ bài Ekman (4 vòng trong 2 ngày):

| Phản hồi của giảng viên | Đã sửa thế nào |
|---|---|
| "Bản đồ thô, muốn như bài sóng thần" | Vẽ lại bản đồ chi tiết hơn (vẫn chưa đạt) |
| "Đường bờ vẫn thô" | Đường bờ Natural Earth 1:10 triệu, giữ đảo ≥ 10 km², giản lược dung sai 0,01° (242 khối đất, 5.513 đỉnh) |
| "Muốn gió thật" | Trường gió 10 m và nhiệt độ mặt biển ERA5, trung bình tháng 8 các năm 2012–2021 |
| "Cảnh 5 chỉ có số" | Thêm hình (vệt nước trôi, xoắn ốc, cột tốc độ theo độ sâu) bên cạnh bảng số |
| "Thiếu nước chìm" | Tách thành hai cảnh: hút Ekman (nước trồi) và bơm Ekman (nước chìm) |
| "Nước trồi phải thấy chuyển động" | Mặt biển hạ xuống, nước sâu dâng chậm, ký hiệu ⊗/⊙ cho gió thổi vào/ra màn hình |

Bài học: giảng viên chuẩn chất lượng theo bài tốt nhất đã có. Khi dựng bài có bản đồ, lấy ngay mức của bài tốt nhất (dữ liệu thật, nhãn quần đảo trong khung bản đồ) thay vì làm bản đơn giản trước.
