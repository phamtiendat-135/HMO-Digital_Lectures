# Thiết kế: animation "Dòng chảy biển sâu (Hoàn lưu nhiệt – muối)" (`hoan-luu-nhiet-muoi`)

Ngày 28/12/2026. Chủ bài: TS. Phạm Tiến Đạt. Trạng thái: **chờ chủ bài duyệt** (cùng lúc với Duyệt 1 của kịch bản `specs/hoan-luu-nhiet-muoi.md`). Từng cảnh, số liệu, nguồn, câu hỏi và checklist nằm trong kịch bản.

## 1. Mục đích và lý do

- **Cái gì:** animation cho Phần 2 (Hoàn lưu sâu, slide 21–32) của Bài 7 "Hải lưu", học phần Hải dương học đại cương.
- **Cho ai:** sinh viên năm 1 tự học trên điện thoại (màn dọc) và giảng viên trình chiếu (4:3).
- **Vì sao:** chủ bài muốn sinh viên hiểu cơ chế tạo ra dòng chảy biển sâu và vì sao nó có tên "hoàn lưu nhiệt – muối". Nước chìm, xếp tầng và lan đi là chuyển động theo thời gian, slide chỉ có mũi tên đứng yên.
- **Vị trí trong bộ bài:** nối tiếp Hải lưu mặt. Bài đó mở bằng Câu 1 ở slide 3 (chai nhựa); bài này mở bằng Câu 2 ở slide 3 (nước 2,5 °C dưới Biển Đông) và trả lời ở cảnh cuối.

## 2. Mục tiêu, không làm, và điều coi là thất bại

**Mục tiêu:** sinh viên trả lời được Câu 2 của slide 3; tự thử nhiệt độ và độ muối để thấy khối nước nổi hay chìm; nói được vì sao tên gọi phải có cả "nhiệt" lẫn "muối".

**Không làm:** phần khí hậu và carbon (slide 33–36), chất đánh dấu, dòng biên tây dưới sâu, mô phỏng số ba chiều.

**Coi là thất bại dù chạy được**
- Dòng băng chuyền đi xuyên đất liền, hoặc đường bờ, đáy biển vẽ tay.
- Nước đáy Nam Cực nằm trên nước sâu Bắc Đại Tây Dương ở bất kỳ vĩ độ nào.
- Sinh viên rút ra "cứ lạnh là chìm", hoặc "mật độ một mình kéo cả vòng băng chuyền".
- Bản đồ có Biển Đông mà thiếu quần đảo Hoàng Sa, Trường Sa (Việt Nam).
- File quá 500 KB hoặc giật trên điện thoại Android tầm trung.

## 3. Ràng buộc

- `docs/STANDARDS.md`, bộ khung `lib/khung.js` (`HMO.dangKy`, `ve(t)` thuần), `tools/build.mjs`, `tools/tu-cam.mjs`; T2, không request ra ngoài.
- Số lấy từ bài giảng, tính lại bằng mã; phần thêm ngoài bài giảng phải ghi rõ trên hình.
- Hình Segar (slide 26, 28) không đưa vào repo công khai.
- Góp ý của chủ bài ở ba bài trước: khái niệm trước, câu hỏi sau; mặt nước mềm; địa hình thoải; không khối mờ đè lên cảnh; trường hợp trái nhau chạy cùng lúc; bản đồ lấy Thái Bình Dương làm giữa, có tên đại dương, xích đạo, vĩ tuyến; chú thích tối đa hai dòng.

## 4. Các hướng đã cân nhắc

| Hướng | Nội dung | Được | Mất |
|---|---|---|---|
| 1 | Chuyển nguyên bản nháp 20/12 sang bộ khung | nhanh nhất | bản đồ vẽ tay, dòng đi xuyên đất liền, thiếu bốc hơi, thiếu Biển Đông; cảnh tên gọi chỉ có chữ |
| **2 (đề xuất)** | **8 cảnh trên bộ khung, dùng lại hàm mật độ, mạch cảnh và 2 câu hỏi của bản nháp; cột nước, đáy biển, đường bờ lấy từ dữ liệu thật** | đúng bài giảng, mở và kết bằng Biển Đông, tên gọi được giải thích bằng thí nghiệm | vẽ lại phần lớn hình |
| 3 | Mô hình số hai chiều cho hoàn lưu đảo lộn | dòng tự sinh ra từ mật độ | kết quả phụ thuộc hệ số xáo trộn giả định, khó kiểm và khó giải thích cho năm 1; nặng trên điện thoại |

Chủ bài chưa chọn; người dựng đề xuất hướng 2 và gửi cùng kịch bản để duyệt một lần.

## 5. Phần "làm thế nào" đề xuất

- 8 cảnh: 7 cảnh có giờ (162 s) và 1 cảnh tự do có hai thanh trượt (cảnh 2).
- `src/hoan-luu-nhiet-muoi/`: `main.js` (cảnh), `vat-ly.js` (EOS-80, tầng cân bằng), `du-lieu.js` (Argo, đáy biển hai tuyến, đường bờ; sinh bằng `specs/hoan-luu-nhiet-muoi-du-lieu.py`).
- Hạt nước trong mặt cắt chạy theo đường dòng tính sẵn trong `khoiTao`, giới hạn trên và dưới bằng đáy thật, nên `ve(t)` là hàm thuần và hạt không đi xuyên đáy.
- Băng chuyền: đường trơn qua các điểm mốc trên biển, kiểm bằng mã rằng không điểm nào nằm trong đất liền. Bản đồ cắt ở 20°Đ như Hải lưu mặt, nhánh sâu đi từ mép phải (nam châu Phi) sang mép trái.
- Màu: ấm cam, lạnh xanh; Nước đáy Nam Cực tím than; điểm nhấn cam theo bảng màu HMO.

## 6. Để người dựng tự quyết

- Tuyến cắt chính xác giữa Đại Tây Dương, số hạt, độ phóng đại đứng (ghi trên hình).
- Bố cục ba cột ở cảnh 3 và 4 trên màn dọc 390 px.
- Nét vẽ băng, hơi nước, máy đo.

## 7. Kế hoạch dựng (phác thảo)

| Bước | Việc | Phụ thuộc |
|---|---|---|
| 0 | Duyệt 1 | chủ bài |
| 1 | Nhánh `anim/hoan-luu-nhiet-muoi` từ `claude/relaxed-meitner-q01202`; kế hoạch chi tiết | Duyệt 1 |
| 2 | Script dữ liệu; `vat-ly.js` kèm kiểm tra số | |
| 3 | Cảnh 2, 3, 4 (mật độ), rồi cảnh 5, 8 (mặt cắt), cảnh 6 (bản đồ), cảnh 1, 7 | bước 2 |
| 4 | `noidung/hoan-luu-nhiet-muoi.json`, build, quét từ cấm, chụp và soát từng cảnh ở ba mức nhãn | bước 3 |
| 5 | Duyệt 2 trên điện thoại | chủ bài |
| 6 | Bản tiếng Anh, video, prompt ảnh bìa, PR khi chủ bài đồng ý | Duyệt 2 |
