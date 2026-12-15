# 01. Phiếu yêu cầu và kịch bản (spec)

## Khi nào nên làm animation

Làm khi khái niệm **thay đổi theo thời gian hoặc theo một tham số** và sinh viên hiểu sai vì không thấy được sự thay đổi đó (hạt nước quay vòng khi sóng đi qua; đỉnh sóng xoay khi vào nước nông; dòng mặt lệch 45° và xoắn ốc Ekman). Không làm cho hình tĩnh, bảng số, định nghĩa: slide nhanh hơn.

Phép thử: viết được khái niệm trong **một câu**. Không viết được thì tách thành hai bài.

## Phiếu 5 mục (giảng viên điền, khoảng 15 phút)

1. Học phần, bài, sinh viên năm mấy.
2. Khái niệm một câu và điều sinh viên phải hiểu sau khi xem.
3. 3–6 cảnh mong muốn (mỗi ý là điều sinh viên phải **nhìn thấy**).
4. **Một** tài liệu gốc đang dùng để dạy (PDF bài giảng, chương sách). Không cần nguồn cho từng số.
5. Điều sinh viên hay hiểu sai, điều không được vẽ sai.

Mẫu đầy đủ có ví dụ: `docs/PHIEU_YEU_CAU_ANIMATION.md`. Giảng viên gửi bộ slide hay PDF thay cho phiếu cũng được: Claude tự rút 5 mục, gửi lại phiếu đề xuất để giảng viên sửa.

Ví dụ thật (bài Vận chuyển Ekman, 14/12/2026): giảng viên gửi PDF bài giảng 30 trang; Claude soạn phiếu đề xuất 8 cảnh theo đúng thứ tự bài giảng (câu hỏi mở đầu bằng bản đồ nhiệt độ mặt biển → Nansen → xoắn ốc → vận chuyển tổng → tính toán → nước trồi ven bờ → bơm Ekman → trả lời); giảng viên duyệt phiếu, sau đó yêu cầu tách cảnh bơm Ekman thành hai cảnh hút và bơm, thành 9 cảnh.

## Đặt slug và chọn tầng

- **Slug**: chữ thường, không dấu, gạch ngang, theo chủ đề (`van-chuyen-ekman`, không phải `hdhdc-bai3`). Slug nằm trong đường link và mã QR in lên slide: **không đổi sau khi phát hành**. Học phần, số bài là trường riêng, đổi được.
- **Tầng**: T2 = 2D canvas/SVG, ≤ 500 KB (mặc định). T3 = 3D three.js, ≤ 1,5 MB, bắt buộc có bản 2D dự phòng; chỉ chọn khi ý chính là cấu trúc không gian (bài Lực tạo triều).

## Kịch bản `specs/<slug>.md`

Theo khung 9 mục của `docs/MAU_SPEC_ANIMATION_MOI.md`; mẫu đã làm tốt: `specs/van-chuyen-ekman.md`, `specs/hieu-ung-coriolis.md`, `specs/khuc-xa-song.md`.

1. **Định danh**: phiếu, học phần, đối tượng, tầng, ý tưởng xuyên suốt một câu, 3–4 mục tiêu học tập dạng động từ (Giải thích, Mô tả, Tính, Dự đoán).
2. **Đối chiếu phiếu**: bảng 5 mục có/thiếu.
3. **Số liệu**: tính lại **mọi** số bằng Python hoặc Node, ghi hằng số dùng. Ví dụ Ekman: Ω = 7,2921 × 10⁻⁵ rad/s, ρ = 1025 kg/m³ → f(21°N) = 2Ω sin 21° = 5,23 × 10⁻⁵ s⁻¹; τ = ρa·C_D·U² = 1 × 2 × 10⁻³ × 10² = 0,2 N/m²; Q = τ/(ρf) = 3,73 m²/s, tức 0,37 Sv cho 100 km bờ. Số trong phiếu hay slide chỉ dùng để so, ghi độ lệch.
4. **Danh sách việc** S-01, S-02… (mã dùng trong commit).
5. **Phân tầng** và khối lượng S/M/L.
6. **Kịch bản cảnh theo giây** ở tốc độ 1×: cảnh có giờ (`batDau`, `ketThuc`) hoặc cảnh tự do lặp (`lap`, có thanh trượt). Mỗi cảnh ≤ 2 chú thích, mỗi chú thích ≤ 20 từ.
7. **Nội dung tự học**: `tomTat` (Kiến thức, Kỹ năng, Ứng dụng, mỗi mục 1–4 câu văn giáo trình, không giọng quảng cáo); đoạn Giải thích mỗi cảnh **tối đa 67 tiếng** (đếm theo khoảng trắng), có số cụ thể; **đúng 4 câu hỏi** `<slug>-q1…q4` (2 nhớ – hiểu, 2 vận dụng có tính), mỗi câu 4 phương án, tính lại đáp án; thuật ngữ Việt – Anh.
   7b. **Nguồn**: mỗi số một dòng (tác giả, năm, DOI, trang/bảng/hình). Chưa mở được DOI thì ghi "chưa xác minh".
8. **Checklist nghiệm thu** có số đo được (ví dụ "cảnh 5: Q hiển thị 3,73 m²/s").
9. **Ngoài phạm vi**. Cuối file: **Câu hỏi cho chủ bài** (gom mọi `[CẦN NGUỒN]`).

Ví dụ `[CẦN NGUỒN]` thật: "nước trồi từ độ sâu 100–300 m" lấy từ slide, chưa tìm được công bố, nên ghi vào Câu hỏi cho chủ bài. Một bài báo về nước trồi Nam Trung Bộ có tên chứa tên gọi không dùng trong kho: trích tác giả, năm, tạp chí, số tập, **không chép tên bài**.

## Duyệt 1

Gửi giảng viên: tóm tắt kịch bản 5 dòng, bảng số và nguồn, danh sách `[CẦN NGUỒN]`. Giảng viên đọc 4 chỗ: số liệu và nguồn, thứ tự cảnh, đoạn Giải thích và câu hỏi, câu hỏi cho chủ bài. Chỉ dựng khi giảng viên nói "duyệt". Sửa trên kịch bản rẻ hơn nhiều so với sửa trên animation.

Lời nhờ dán sẵn: `docs/PROMPT_TAO_ANIMATION.md`, Lời nhờ 1.
