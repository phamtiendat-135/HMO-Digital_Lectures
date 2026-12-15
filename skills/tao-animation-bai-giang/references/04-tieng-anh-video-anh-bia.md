# 04. Bản tiếng Anh, video thực tế, ảnh bìa Codex

Ba việc này làm sau khi bản tiếng Việt đã qua Duyệt 2.

## 1. Bản tiếng Anh

Một mã cho hai thứ tiếng. Bản tiếng Anh chỉ có hai file:

```js
// src/<slug>-en/main.js
// Bản tiếng Anh: dùng chung mã với bản tiếng Việt.
import '../<slug>/main.js';
```

và `noidung/<slug>-en.json`: dịch toàn bộ `noidung/<slug>.json`, thêm `"ngonNgu": "en"`, giữ nguyên `canh` (cùng `id`, cùng số cảnh), `canhThumb`, `giayThumb`.

Chữ trên hình: trong `src/<slug>/main.js` mọi chuỗi hiển thị viết `ng('tiếng Việt', 'English')`; số viết qua hàm định dạng đổi dấu thập phân (0,37 ↔ 0.37) và dấu nhóm nghìn theo `LA_EN`. Nhãn quần đảo, tên biển dùng đúng tên ở `03-du-lieu-that-ban-do.md`.

Dịch theo văn sách giáo khoa tiếng Anh ngành hải dương (Stewart, Talley, Segar), không dịch từng chữ. Thuật ngữ: "Ekman transport", "upwelling", "Ekman pumping/suction", "tidal constituent"… Giữ đơn vị SI, ký hiệu như bản Việt.

Kiểm tra: `node tools/build.mjs <slug>-en`, `node tools/xem-canh.mjs <slug>-en`, `node tools/tu-cam.mjs`. Trang chủ tự ghép hai bản (nút VI/EN). Bản tiếng Anh dùng chung ảnh bìa và danh sách video với bản tiếng Việt.

## 2. Video hiện tượng thực tế

Mỗi bài 1–2 video YouTube quay hiện tượng ngoài thực tế (sóng vỡ, sóng thần tràn bờ, nước trồi nhìn từ vệ tinh), không phải video bài giảng khác. Video ghi trong `video-lien-quan.json` ở gốc kho, theo slug bản tiếng Việt:

```json
"van-chuyen-ekman": [
  { "url": "https://www.youtube.com/watch?v=XXXXXXXXXXX", "tieuDe": "Tên video đúng như trên YouTube", "ngonNgu": "en", "ghiChu": "(tuỳ chọn) xem đoạn nào" }
]
```

- Video do giảng viên chọn hoặc tự quay: dán link vào, lấy đúng tiêu đề trên trang YouTube.
- Nhờ Claude tìm: Claude đưa danh sách ứng viên (tiêu đề, kênh, lý do chọn); giảng viên xem và chọn trước khi thêm. Claude không xem được nội dung video, chỉ đọc tiêu đề và mô tả.
- Sửa file này không cần build lại. Chi tiết: `docs/HUONG_DAN_VIDEO.md`.

## 3. Ảnh bìa bằng Codex (ImageGen)

Ảnh bìa là ảnh minh họa 4:3 trên thẻ bài ở trang chủ: `assets/thumb-ai/<slug>.webp`, 800 × 600. Claude không tự chạy được Codex; Claude soạn prompt, giảng viên tạo ảnh rồi gửi lại.

**Bước 1. Soạn prompt.** Mở `assets/thumb-ai/PROMPTS.md`, chép nguyên đoạn phong cách chung (từ "Create one finished 4:3 landscape thumbnail…" đến "…The image depicts a qualitative physical teaching model."), rồi viết phần mô tả riêng của bài:

- Một cảnh, một hiện tượng, đọc được ở cỡ ảnh thu nhỏ.
- Không chữ, không số, không bản đồ, không đường bờ thật (đoạn chung đã cấm; đừng viết thêm yêu cầu trái lại).
- Nói rõ chiều vật lý dễ bị vẽ sai, viết hoa và nhắc lại một lần: "bends to the RIGHT (clockwise), never to the left", "spiral turns CLOCKWISE with depth".
- Ví dụ đầy đủ: mục `van-chuyen-ekman.webp` và `hieu-ung-coriolis.webp` trong `PROMPTS.md`.

**Bước 2. Tạo ảnh.** Giảng viên mở Codex (hoặc ChatGPT có tạo ảnh), dán prompt, chọn khung ngang 4:3, tạo 2–4 ảnh, chọn một ảnh và gửi file gốc (PNG) cho Claude.

**Bước 3. Đối chiếu vật lý.** Xem kỹ ảnh trước khi dùng. Ảnh AI hay sai chiều quay, chiều lệch, tỉ lệ. Ví dụ: ảnh "Hạt nước quay vòng" vẽ quỹ đạo ở mặt lớn hơn nhiều so với độ cao sóng, nên đã bỏ và vẽ lại bằng mã (`tools/anh-bia/hat-nuoc-quay-vong.py`). Ảnh sai thì sửa prompt, tạo lại; sai mãi thì vẽ bằng mã như ví dụ trên.

**Bước 4. Thu nhỏ và nén.**

```bash
pip install pillow
python3 - <<'EOF'
from PIL import Image, ImageOps
im = Image.open('anh-goc.png').convert('RGB')
im = ImageOps.fit(im, (800, 600), Image.LANCZOS)   # cắt giữa về đúng 4:3 rồi thu nhỏ
im.save('assets/thumb-ai/<slug>.webp', 'WEBP', quality=86, method=6)
EOF
```

**Bước 5. Ghi lại.** Thêm mục `## <slug>.webp` vào `PROMPTS.md`: công cụ tạo, người tạo và ngày, kích thước ảnh gốc, đoạn **Đối chiếu vật lý** (ảnh thể hiện gì, đã kiểm tra chiều nào), và prompt đầy đủ. Sau đó `node tools/trang-chu.mjs` để trang chủ dùng ảnh mới.
