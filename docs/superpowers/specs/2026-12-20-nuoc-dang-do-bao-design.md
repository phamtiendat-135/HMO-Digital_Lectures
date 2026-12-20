# Thiết kế: animation "Nước dâng do bão" (`nuoc-dang-do-bao`)

Ngày 20/12/2026. Chủ bài: TS. Phạm Tiến Đạt. Trạng thái: **chờ chủ bài duyệt** (cùng lúc với Duyệt 1 của kịch bản `specs/nuoc-dang-do-bao.md`).

Tài liệu này ghi lại vòng brainstorming (quy trình brainstorming của Superpowers) và các quyết định đã chốt. Chi tiết từng cảnh, số liệu, nguồn, câu hỏi và checklist nằm trong kịch bản `specs/nuoc-dang-do-bao.md`, theo khung `docs/MAU_SPEC_ANIMATION_MOI.md` của kho.

## 1. Mục đích và lý do

- **Cái gì:** một animation học liệu số về nước dâng do bão cho học phần Hải dương học đại cương (số bài chờ chủ bài).
- **Cho ai:** sinh viên năm 1 tự học trên điện thoại (màn dọc, 4G) và giảng viên trình chiếu trên lớp (4:3).
- **Vì sao:** nước dâng là thứ **thay đổi theo thời gian và theo tham số** (sức gió, khí áp, độ sâu, giờ triều). Slide tĩnh không cho sinh viên thấy mặt biển nghiêng dần khi gió mạnh lên, hay cùng một đợt nước dâng mà lúc tràn đê lúc không tùy giờ triều.

## 2. Mục tiêu, không làm, và điều coi là thất bại

**Mục tiêu** (theo lời nhờ của chủ bài, 20/12/2026)
1. Phân biệt storm surge (nước dâng do bão) và storm tide (mực nước tổng cộng khi bão).
2. Hiểu vì sao bão gây nước dâng: hai nguyên nhân chính.
3. Nhấn mạnh các yếu tố ảnh hưởng: **trước hết là gió, thứ hai là áp suất**; sau đó độ sâu thềm, phía của đường đi bão, giờ triều.
4. Thấy các yếu tố đó trong một cơn bão thật ở Biển Đông.

**Không làm:** nước dâng do sóng, sóng tràn, mô hình dự báo nghiệp vụ, ngập trên đất liền, cộng hưởng do tốc độ bão, vịnh hình phễu.

**Coi là thất bại dù chạy được**
- Áp suất được trình bày như nguyên nhân chính trên thềm nông (mâu thuẫn với trọng tâm "gió trước, áp sau").
- Gió xoáy sai chiều (Bắc bán cầu phải ngược chiều kim đồng hồ) hoặc nước dâng lớn nhất ở bên trái đường đi bão.
- Số trên màn không tính được từ công thức hay số liệu ghi trong spec.
- Bản đồ cảnh 9 thiếu quần đảo Hoàng Sa, Trường Sa; nhúng hình của bài báo.
- File quá 500 KB hoặc giật trên điện thoại Android tầm trung.

## 3. Ràng buộc

- Chuẩn của kho: `docs/STANDARDS.md`, bộ khung `lib/khung.js` (`HMO.dangKy`, `ve(t)` thuần), `tools/build.mjs`, `tools/tu-cam.mjs`.
- T2: canvas 2D, ≤ 500 KB, không request ra ngoài.
- Thuật ngữ "Biển Đông" / "East Vietnam Sea"; số kiểu Việt Nam; mọi số có nguồn, số chưa có nguồn không hiển thị; chú thích ≤ 2 dòng; Hoàng Sa, Trường Sa nhãn nhỏ cạnh đảo; vạch vĩ độ khi vĩ độ quan trọng.
- Bài giảng chưa có khi soạn; số tính từ công thức và đối chiếu khi chủ bài gửi.
- Bộ ERA5 công khai đã dùng (ARCO-ERA5) chỉ tới 2022; cảnh 9 dựa vào số liệu bài báo chủ bài gửi.

## 4. Các hướng đã cân nhắc và lựa chọn

### 4.1 Phạm vi (chủ bài, 20/12)

Trọng tâm: khái niệm storm surge, storm tide, vì sao có nước dâng, các yếu tố (gió trước, áp suất sau). Người dựng đề xuất 8 cảnh; chủ bài **thêm cảnh 9 bão thật ở Biển Đông**. Ý "vì sao" gộp vào cuối cảnh 1 (① gió, ② áp suất) nên tổng là 9 cảnh.

### 4.2 Số liệu cảnh 9 (chủ bài chọn)

| Phương án | Nội dung |
|---|---|
| Trạm đo | chuỗi mực nước một trạm, tách triều |
| **Bài báo của chủ bài** | **kết quả bài báo mới nhất dùng SCHISM hoặc SWOT; chủ bài gửi** |
| Cả hai | bản đồ mô hình + trạm |

Cảnh 9 vẽ lại bằng mã từ số liệu, ghi DOI; không nhúng hình bài báo.

### 4.3 Cách dựng cảnh 3–7 (chủ bài chọn cách 2)

| Cách | Nội dung | Được / mất |
|---|---|---|
| 1 | Sơ đồ minh họa | nhanh; không có số thật |
| **2** | **Mô hình một chiều tính sẵn: cân bằng ứng suất gió với độ nghiêng mặt biển trên thềm minh họa, cộng 0,99 cm/hPa** | **số trên màn có thật, thanh trượt đổi ngay, file nhẹ; bỏ qua Coriolis, ma sát đáy, chuyển động bão** |
| 3 | Mô hình nước nông hai chiều tính sẵn | thấy nước dâng lan dọc bờ; dựng lâu, file nặng, ít giá trị thanh trượt |

**Kết hợp cách 2 và cách 3 (chủ bài, 20/12):** cách 2 cho cảnh 3–6 (thanh trượt, số đổi ngay); cách 3 chỉ cho cảnh 7 về nước dâng bên phải bão, nhìn từ trên xuống. Chạy thử mô hình nước nông tuyến tính hai chiều (Δx 10 km, f ở 18°B, ma sát đáy, gió và áp Holland, bão 950 hPa đi về phía tây 5 m/s): lúc đổ bộ +3,6 m ở 35 km bên phải, −1,5 m ở 55 km bên trái. Lưu mỗi 2 giờ trên lưới 20 km (khoảng 30 KB), Nam bán cầu vẽ bằng ảnh đối xứng. Không vướng dung lượng.

## 5. Thiết kế

### 5.1 Chín cảnh

| # | id | Ý chính | Kiểu |
|---|---|---|---|
| 1 | `mo-dau` | Mực nước đo vượt triều dự báo; hai nguyên nhân ① gió ② áp suất | có giờ |
| 2 | `hai-khai-niem` | Nước dâng = đo − triều; storm tide = triều + nước dâng | có giờ |
| 3 | `gio-don-nuoc` | Gió dồn nước, τ ∝ U² | tự do, thanh trượt U |
| 4 | `do-sau-them` | Thềm càng nông dâng càng cao | tự do, chọn thềm |
| 5 | `ap-suat` | 1 hPa ≈ 1 cm | tự do, thanh trượt p_c |
| 6 | `gio-va-ap` | Thềm nông: gió là chính; biển sâu: áp suất là chính | tự do |
| 7 | `ben-phai-bao` | Dâng cao nhất bên phải đường đi bão (mô hình hai chiều) | tự do, nút Bắc/Nam bán cầu |
| 8 | `thoi-diem-trieu` | Cùng nước dâng, triều cường thì tràn đê | tự do, thanh trượt giờ |
| 9 | `bao-that` | Bão thật ở Biển Đông theo bài báo của chủ bài | có giờ |

### 5.2 Mô hình và số liệu

`specs/nuoc-dang-do-bao-so-lieu.py` tính mọi số của cảnh 3–8 và ghi bảng tra cho `src/nuoc-dang-do-bao/so-lieu.js`; `ve(t)` chỉ nội suy trong bảng, không tích lũy trạng thái. Kết quả chính: gió 30 m/s → 2,20 m (thềm rộng, nông), 0,30 m (thềm hẹp, dốc), 0,05 m (biển sâu); tâm 950 hPa → 0,60 m. Cảnh 7: `specs/nuoc-dang-do-bao-mo-hinh-2d.py`. Script cảnh 9 (`specs/nuoc-dang-do-bao-du-lieu.py`) viết khi có số liệu bài báo.

### 5.3 Dùng lại

Bộ khung `lib/khung.js`; đường bờ và chấm đảo của bài Vận chuyển Ekman và Hải lưu mặt cho cảnh 9; quy ước nhãn đảo nhỏ của bài Hải lưu mặt.

## 6. Việc còn mở

1. Bài giảng (số bài, định nghĩa, tên gọi, số liệu) để đối chiếu.
2. Số liệu bài báo cho cảnh 9: file hay chỉ hình.
3. Tên tiếng Việt cho storm tide và inverse barometer effect.
4. p∞ = 1.010 hPa, C_D = 2,5 × 10⁻³.
5. Sóng có tính vào storm surge hay không.

## 7. Bước tiếp theo

Chủ bài duyệt tài liệu này và kịch bản (Duyệt 1) → viết kế hoạch dựng chi tiết (`docs/superpowers/plans/`) → dựng trên nhánh `anim/nuoc-dang-do-bao` tạo từ `claude/relaxed-meitner-q01202`. Cảnh 1–8 dựng được ngay; cảnh 9 chờ số liệu.
