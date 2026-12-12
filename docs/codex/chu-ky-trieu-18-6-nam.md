# Việc giao Codex: chu-ky-trieu-18-6-nam

Ba lời nhờ dưới đây độc lập với nhau, mỗi lời dán nguyên vào một phiên Codex. Cả ba làm trên nhánh `claude/project-thread-k1mc2z` của kho `phamtiendat-135/HMO-Digital_Lectures` (nhánh này xếp chồng lên nhánh trang chủ `claude/project-thread-s7fcq4`). Đọc `AGENTS.md`, `docs/STANDARDS.md` và `specs/chu-ky-trieu-18-6-nam.md` trước khi làm.

Quy ước chung cho cả ba: không sửa `_nguon/`, `lib/`, `tools/`, `tests/`, `config.js` và file của slug khác; không merge; chỉ dùng "Biển Đông" hoặc "East Vietnam Sea"; viết "độ muối", không viết "độ mặn"; không ghi tên model AI trong commit, PR hay mã.

---

## 1. Chạy kiểm thử Playwright (máy Codex có trình duyệt)

```
Kho phamtiendat-135/HMO-Digital_Lectures, nhánh claude/project-thread-k1mc2z.
Việc: chạy kiểm thử trình duyệt cho bài chu-ky-trieu-18-6-nam và báo kết quả. Không sửa mã nguồn.

Các bước:
1. npm ci; npx playwright install chromium
2. node tools/build.mjs chu-ky-trieu-18-6-nam  (phải in "2D ... KB (ngưỡng 500 KB)" và không báo lỗi)
3. npx playwright test -g "chu-ky-trieu-18-6-nam"  (chạy cả 3 khung laptop 1024×768, dọc 390×844, ngang 844×390 theo playwright.config)
4. Mở animations/chu-ky-trieu-18-6-nam/index.html ở 1024×768, chụp ảnh sân khấu ở 10 cảnh (giây 3, 22, 40, 50, 62, 70, 82, 95, 105, 115) và ở 390×844 cho cảnh 3 và cảnh 7.
5. Kiểm thêm bằng tay theo specs/chu-ky-trieu-18-6-nam.md mục 8:
   - mục 4: tua tới cảnh "Điểm nút lên", lúc N = 0° ô "δ cực đại" hiện 28°36′, lúc N = 180° hiện 18°18′
   - mục 6: ←/→ và PageUp/PageDown đổi cảnh; chế độ Tự học tự dừng cuối mỗi cảnh
   - mục 7: dừng, chụp 2 ảnh cách nhau 1 s ở cảnh bìa và cảnh "Mặt Trăng càng gần, triều càng mạnh": giống nhau từng điểm ảnh
   - mục 8: ba điều khiển (Mặt Trăng: 1 vòng / … s, Phóng đại độ nghiêng, độ dẹt, Góc nhìn) chạm được ở 390×844, mỗi cái cao ≥ 44 px
   - S-03: cảnh "Tác động tổng hợp", chọn "Vùng bán nhật triều": đường xanh nhạt lên đỉnh ở khoảng 2015,8
   - S-11: kéo "Góc nhìn" từ −180° tới 180°: hình quay, không chữ nào đè lên hình quỹ đạo hay đè lên cột chữ bên phải
   - S-16: bật prefers-reduced-motion: hình trang trí ở bìa đứng yên, Mặt Trăng trên quỹ đạo vẫn quay

Kết quả mong muốn: một bình luận trên PR của nhánh này (hoặc file audit/screens/chu-ky-trieu-18-6-nam/ket-qua-playwright.md nếu không bình luận được) gồm: bảng đạt/không đạt cho từng kiểm thử và từng mục ở bước 5, nguyên văn thông báo lỗi nếu có, và ảnh chụp ở bước 4 lưu vào audit/screens/chu-ky-trieu-18-6-nam/ (tên file ban-moi-<khung>-t<giây>.png). Không tự sửa lỗi; chỉ báo.
```

## 2. Review mã (đọc, không sửa)

```
Kho phamtiendat-135/HMO-Digital_Lectures, nhánh claude/project-thread-k1mc2z, so với nhánh claude/project-thread-s7fcq4.
Việc: review mã của bài chu-ky-trieu-18-6-nam. Không sửa, không push.

Phạm vi: src/chu-ky-trieu-18-6-nam/main.jsx, src/chu-ky-trieu-18-6-nam/thien-van.js, noidung/chu-ky-trieu-18-6-nam.json.
Đối chiếu với: specs/chu-ky-trieu-18-6-nam.md (mục 3 số liệu tính lại, mục 4 các mã S-01 tới S-18, mục 8 checklist), docs/STANDARDS.md (cỡ chữ, quy tắc đặt nhãn, chế độ toi-gian/tat, dải dưới 950–1080), AGENTS.md.

Cần trả lời cụ thể, có số dòng:
1. Mỗi mã S-01 … S-18: đã làm, làm thiếu, hay chưa làm (S-05 và S-19 đang chờ TS. Đạt, ghi nhận là chờ).
2. Số liệu: tự tính lại bằng node từ thien-van.js các giá trị 28°36′, 18°18′, f của K1/O1/M2 tại N = 0° và 180°, 1,185 và 0,852, các năm N = 0° và N = 180°. Báo số nào lệch.
3. Chữ trên sân khấu: có khối nào > 20 từ, chữ nào < 30 px ngoài dòng nguồn và ghi chú tỉ lệ (22 px), chữ nào nằm trong dải y ≥ 900 ở cảnh có điều khiển mà không phải nội dung cố định.
4. Hàm ve(t) có thuần không (cùng t, cùng trạng thái điều khiển cho cùng hình), có dùng Date, Math.random, localStorage, window.__* không.
5. Lỗi có thể gây lỗi console hoặc NaN trong thuộc tính SVG.

Kết quả mong muốn: một bình luận review trên PR của nhánh này, chia ba mục "Phải sửa", "Nên sửa", "Đã kiểm, ổn", mỗi ý một dòng có đường dẫn file:dòng.
```

## 3. Ảnh bìa cho trang chủ (tùy chọn)

Bài này tự vẽ toàn bộ bằng SVG nên không cần ảnh ngoài. Trên trang chủ, thẻ của bài hiện chưa có ảnh bìa; chỉ giao việc này nếu muốn có ảnh.

```
Kho phamtiendat-135/HMO-Digital_Lectures, nhánh claude/project-thread-k1mc2z.
Việc: tạo ảnh bìa 1440×1080 cho bài "Hai chu kỳ nhiều năm của Mặt Trăng chi phối triều cao (18,61 năm và 8,85 năm)".

Yêu cầu:
- Nội dung: Trái Đất ở giữa, quỹ đạo Mặt Trăng nghiêng so với mặt phẳng hoàng đạo, hai điểm nút; một vệt cung cho thấy đường nút lùi dần. Phong cách phẳng, nét sạch, giống hình trong animations/chu-ky-trieu-18-6-nam/index.html.
- Màu brand HMO: xanh đậm #0A2E5C, cam #F07800, xanh biển #1B4E8F, xanh trời #60C0F0, nền trắng hoặc xanh rất nhạt.
- Không chữ trong ảnh (trang chủ đã có tên bài), không logo, không hình chụp hay hình lấy từ bài báo, sách, trang web (bản quyền: chỉ tự vẽ).
- Không có bản đồ. Nếu buộc phải có biển quanh Việt Nam thì chỉ ghi "Biển Đông".
- Xuất WebP ≤ 60 KB, lưu thành assets/thumb-ai/chu-ky-trieu-18-6-nam.webp (tools/trang-chu.mjs, hàm anhBia, đọc ảnh ở đây), chạy npm run trang-chu, commit một commit tiếng Việt có mã S-07, push lên nhánh này.

Kết quả mong muốn: ảnh trong commit mới trên nhánh, và một dòng trên PR nói ảnh nằm ở đâu và nặng bao nhiêu KB.
```
