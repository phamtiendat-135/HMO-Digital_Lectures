# Thiết kế: animation "Dòng triều" (`dong-trieu`)

Ngày 21/12/2026. Chủ bài: TS. Phạm Tiến Đạt. Trạng thái: **chờ chủ bài duyệt** (cùng Duyệt 1 của kịch bản `specs/dong-trieu.md`).

Tài liệu ghi vòng brainstorming (quy trình brainstorming của Superpowers) và các quyết định đã chốt. Chi tiết cảnh, số liệu, nguồn, câu hỏi, checklist nằm trong `specs/dong-trieu.md`.

## 1. Mục đích và lý do

- **Cái gì:** animation học liệu số về dòng triều cho Hải dương học đại cương (đề xuất Bài 6, cùng bài Lực tạo triều).
- **Cho ai:** sinh viên năm 1 tự học trên điện thoại và giảng viên trình chiếu.
- **Vì sao:** quan hệ giữa mực nước và dòng chảy là chuyện **lệch pha theo thời gian**. Slide tĩnh không cho thấy nước đứng trượt từ giữa kỳ triều về đúng nước lớn khi sóng chuyển từ sóng tiến sang sóng đứng.

## 2. Mục tiêu, không làm, điều coi là thất bại

**Mục tiêu** (lời nhờ của chủ bài, 21/12/2026): sóng tiến, sóng đứng, dòng triều lên (flood), dòng triều xuống (ebb), nước đứng (slack water) và các định nghĩa liên quan.

**Không làm:** cảnh số liệu thật ở Việt Nam (chủ bài chọn "Chỉ làm khái niệm"), ma sát, bất đối xứng triều, dòng dư, sóng triều dồn, điểm vô triều, cộng hưởng, lực tạo triều.

**Coi là thất bại dù chạy được**
- Nước đứng vẽ trùng nước lớn trong sóng tiến, hoặc dòng chảy mạnh nhất lúc nước lớn trong sóng đứng.
- Có dòng chảy ở bụng sóng đầu vịnh, hoặc mực nước dao động ở nút.
- Dòng xoay quay ngược chiều (Bắc bán cầu phải theo chiều kim đồng hồ).
- Dùng "triều cường" thay cho nước lớn; lẫn "dòng triều lên" (hướng chảy) với nước lên (mực nước).
- Số trên màn không tính lại được bằng `specs/dong-trieu-so-lieu.py`.

## 3. Ràng buộc

Chuẩn của kho (`docs/STANDARDS.md`, `lib/khung.js`, `ve(t)` thuần, build, tu-cam), T2 ≤ 500 KB. Chưa có bài giảng thủy triều; soạn theo Segar (giáo trình gốc của HDHDC), Bowditch, Bosboom và Stive.

## 4. Các hướng đã cân nhắc

### 4.1 Phạm vi (chủ bài chọn, 21/12)

| Phương án | Nội dung |
|---|---|
| Có cảnh thật | thêm một cảnh số liệu trạm hoặc mô hình của chủ bài (8 cảnh) |
| **Chỉ khái niệm** | **7 cảnh trên kênh và vịnh minh họa (thành 8 cảnh khi thêm cảnh elip)** |

### 4.1b Thứ tự (chủ bài sửa, 21/12 12:12)

Khái niệm dòng triều (dòng triều lên, dòng triều xuống) đặt đầu tiên, sau đó mới đến nước đứng. Câu hỏi mở chuyển xuống cuối cảnh 1.

### 4.1c Cảnh elip riêng (chủ bài thêm, 22/12)

Sinh viên gần như không hiểu elip vận tốc dòng triều là gì và dùng thế nào, nên tách thành cảnh 7: vectơ quay, chấm giờ, trục lớn, trục nhỏ, chiều quay, hai thành phần Đông và Bắc, trường hợp dẹt thành dòng thuận nghịch, elip quãng đường.

### 4.2 Cách dựng (người dựng đề xuất, chờ duyệt)

| Cách | Nội dung | Được / mất |
|---|---|---|
| 1 | Sơ đồ vẽ tay | nhanh; dễ vẽ sai pha |
| **2** | **Nghiệm giải tích sóng dài tuyến tính tính trong `ve(t)`: sóng tiến, sóng đứng, phản xạ một phần R** | **pha đúng tuyệt đối, thanh trượt đổi ngay, file nhẹ; bỏ qua ma sát** |
| 3 | Mô hình số có ma sát tính sẵn | thấy biên độ tắt dần; nặng, khó giải thích cho năm 1 |

Chọn cách 2 vì phần dễ sai nhất (độ lệch pha) được tính, không vẽ. Thanh trượt R ở cảnh 5 thay cho ma sát để cho thấy cửa sông thật nằm giữa hai trường hợp.

## 5. Thiết kế

| # | id | Ý chính | Kiểu |
|---|---|---|---|
| 1 | `dong-trieu-la-gi` | Dòng triều, dòng triều lên, dòng triều xuống; câu hỏi mở | có giờ |
| 2 | `nuoc-dung` | Nước đứng; khác nước lớn, nước ròng | có giờ |
| 3 | `song-tien` | Dòng chảy cùng pha mực nước | tự do, thanh trượt h |
| 4 | `song-dung` | Nước đứng trùng nước lớn; hai điểm nút và bụng cách nhau λ/4, theo dõi cùng lúc | tự do, bật sóng tới/phản xạ |
| 5 | `so-sanh-pha` | Phản xạ R từ 0 tới 1, giờ nước đứng | tự do, thanh trượt R |
| 6 | `thuan-nghich-va-xoay` | Dòng thuận nghịch và dòng xoay | tự do, Bắc/Nam bán cầu |
| 7 | `elip-dong-trieu` | Elip vận tốc dòng triều: đọc và dùng | tự do, tỉ số trục, hướng, elip quãng đường |
| 8 | `tom-tat` | Bảng tóm tắt | có giờ |

Công thức (x tính từ bờ phản xạ, vận tốc dương vào bờ): η = A[cos(ωt + kx) + R cos(ωt − kx)], u = A√(g/h)[cos(ωt + kx) − R cos(ωt − kx)]. Sóng tiến R = 0, sóng đứng R = 1. Tại x = λ/8 dòng chảy đi trước mực nước 2·arctan R.

Dùng lại: bộ khung, màu và cách vẽ nước của bài Sóng vào bờ, liên kết chữ sang bài Lực tạo triều.

## 6. Việc còn mở

1. Tên gọi slack water và rising/falling tide.
2. Bài giảng thủy triều (đối chiếu định nghĩa, số bài).
3. Cảnh 3 cố định biên độ 1 m; thêm nhãn quãng triều 14,1 km.

## 7. Bước tiếp theo

Chủ bài duyệt (Duyệt 1) → kế hoạch dựng `docs/superpowers/plans/2026-12-21-dong-trieu.md` → dựng trên nhánh `anim/dong-trieu` tạo từ `claude/relaxed-meitner-q01202`.
