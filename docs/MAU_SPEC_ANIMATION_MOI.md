# Mẫu spec cho animation mới

Chép phần dưới đường kẻ thành `specs/<slug>.md` rồi điền. Giữ đúng số thứ tự các mục, vì agent dựng và agent nghiệm thu tham chiếu theo số mục (mục 4 danh sách việc S-xx, mục 8 checklist).

**Không đặt file mẫu này trong `specs/`**: `tools/trang-chu.mjs` biến mọi file trong `specs/` chưa có bản phát hành thành một thẻ "Sắp có" trên trang chủ.

Khác với spec của 8 bài đầu (viết để sửa một file HTML có sẵn, nay nằm trong lịch sử git), spec bài mới viết từ phiếu yêu cầu 5 mục, nên mục 2 là "Đối chiếu phiếu" thay cho "Chấm điểm hiện trạng", và mục 6 là kịch bản cảnh đầy đủ cho cả 2D lẫn 3D.

Spec là việc của **người dựng**, không phải của chủ bài. Phiếu chỉ có 5 mục; mọi thứ còn lại trong spec (số liệu, nguồn từng số, kịch bản theo giây, câu hỏi, thuật ngữ Việt – Anh, tương tác) người dựng tự soạn rồi ghi "đề xuất, chờ duyệt" để chủ bài duyệt ở Duyệt 1.

---

```markdown
# <slug> — <Tên hiển thị của animation>

## 1. Định danh

| Mục | Giá trị |
|---|---|
| Phiếu yêu cầu | <đường dẫn hoặc số issue>; chủ bài: <họ tên, bộ môn> |
| Học phần · Bài | <tên học phần đầy đủ> · <Bài N hoặc chương> |
| Đối tượng | <năm, ngành; kiến thức đã có> |
| Tầng | T2 (2D, ≤ 500 KB) hoặc T3 (3D, ≤ 1,5 MB, có bản 2D dự phòng) |
| Ý tưởng xuyên suốt | "<một câu, từ phiếu mục 2>" |
| Ảnh bìa | cảnh <chỉ số từ 0>, giây <giây trong cảnh>: <mô tả khoảnh khắc> |

Mục tiêu học tập:
1. **<Động từ>** …
2. **<Động từ>** …

## 2. Đối chiếu phiếu

| Mục phiếu | Có / Thiếu | Ghi chú |
|---|---|---|
| 1 Học phần, bài, sinh viên năm mấy | | |
| 2 Khái niệm một câu; điều sinh viên phải hiểu | | mục tiêu học tập ở mục 1 viết từ đây |
| 3 Các cảnh mong muốn | | mỗi ý ứng với cảnh nào ở mục 6 |
| 4 Tài liệu gốc | | đã đọc phần nào; số nào lấy hoặc đối chiếu từ đây |
| 5 Hiểu sai thường gặp, điều không được vẽ sai | | đưa vào checklist mục 8 |
| Phần không bắt buộc | | mục nào người dựng tự đề xuất thì ghi "đề xuất, chờ duyệt" |
| Thuật ngữ Việt – Anh | đề xuất, chờ duyệt | bảng thuật ngữ đặt ở cuối mục 7 |

## 3. Số liệu và kiểm tra khoa học

Tính độc lập bằng mã (Python hoặc JS), ghi công thức và tham số. Không chép số từ phiếu. Mỗi số đối chiếu với tài liệu gốc của phiếu (mục 4) hoặc một công bố tìm được.

| Đại lượng | Phiếu ghi | Tính lại | Lệch | Nguồn (trang, bảng, hình) |
|---|---|---|---|---|
| | | | | |

- Chỗ phiếu sai: ghi rõ số đúng và cách tính, để không ai "sửa" animation theo phiếu.
- Số không tìm được nguồn: `[CẦN NGUỒN]`, kèm đề xuất nguồn nếu có, và chép vào "Câu hỏi cho chủ bài" để xác nhận; số này **không hiển thị** cho tới khi chủ bài xác nhận.
- Giới hạn của mô hình (ví dụ: lý thuyết tuyến tính, địa hình giả định): ghi thành câu để đưa vào đoạn Giải thích hoặc dòng nguồn.

## 4. Danh sách việc

| ID | Loại | Vị trí | Mô tả | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| S-01 | Dựng cảnh | Cảnh 1 | | đo được: số hiển thị, vị trí, chuỗi chữ |
| S-0n | Điều khiển | Cảnh thử nghiệm | thanh trượt/bật-tắt/chọn/nút, khoảng giá trị, mặc định | bộ giá trị kiểm tra → kết quả mong đợi |
| S-0n | Mức nhãn | Mọi cảnh | `toi-gian`: giữ <…>, ẩn <…>; `tat`: không chữ | ảnh 390×844 |
| S-0n | Nội dung tự học | `noidung/<slug>.json` | đoạn Giải thích, bảng, 4 câu hỏi, dòng nguồn theo mục 7 | ≤ 67 tiếng mỗi đoạn; đúng 4 câu |
| S-0n | Trang chủ | `noidung/<slug>.json` | `hocPhan`, `bai`, `tags`, `canhThumb`, `giayThumb` | bài hiện đúng chủ đề trên trang chủ |

Loại: Dựng cảnh · Khoa học · Nhãn-số-chữ · Điều khiển · Mức nhãn · Nội dung tự học · Truy cập · Hiệu năng · Trang chủ.

## 5. Phân tầng: **T2** hoặc **T3** · khối lượng **S / M / L**

- Vì sao 2D đủ (hoặc vì sao cần 3D: ý chính nằm ở cấu trúc không gian nào mà hình chiếu 2D làm mất).
- Khối lượng: S (≤ 4 cảnh, không tính số), M, L (> 6 cảnh hoặc có mô phỏng số, dò tia, nghiệm số).

## 6. Kịch bản cảnh

Thời gian tính theo giây xem ở tốc độ 1× của bộ khung. Cảnh có giờ: `batDau`–`ketThuc`; cảnh tự do: `lap` (chu kỳ lặp, giây).

| # | id | Loại | Giây | Hình và chuyển động | Chữ trên sân khấu (mức đầy đủ) | Giữ ở mức tối giản | Điều khiển |
|---|---|---|---|---|---|---|---|
| 1 | `cau-hoi` | có giờ | 0–15 | | tiêu đề ≥ 44 px; ≤ 2 chú thích ≤ 20 từ | | |
| n | `thu-nghiem` | tự do, `lap: 8` | | | | | |

Tổng thời lượng các cảnh có giờ (`thoiLuong`): <…> s.

Nếu T3: thêm kịch bản camera (góc đặt sẵn, mức phóng), số tam giác dự kiến, và cảnh 2D dự phòng tương ứng (`duPhong`).

## 7. Nội dung tự học

`ten`: …  
`moTa` (một câu): …  
`nguon`: "Nguồn: …"

### Mục tiêu bài học (`tomTat`)

- **Kiến thức** (1–4 ý): …
- **Kỹ năng** (1–4 ý, bắt đầu bằng động từ: tính, xác định, giải thích…): …
- **Ứng dụng** (1–4 ý, dùng ở đâu, gắn với biển Việt Nam nếu được): …

(Văn giáo trình giản dị, không câu hỏi tu từ. Không đưa số mới; số nào xuất hiện ở đây phải có trong cảnh và dòng nguồn.)

### Giải thích từng cảnh

**Cảnh 1 — <tên>.** <tối đa 67 tiếng; giọng nói với sinh viên; có số cụ thể>

(Nếu cảnh cần bảng nhiều dòng: ghi bảng `bang` với `cot` và `dong` ngay dưới đoạn.)

### Câu hỏi tự kiểm tra

**<slug>-q1** (nhớ – hiểu). <câu hỏi>  
A. … B. … C. … D. …  
Đáp án: **?**. <một câu giải thích>

(q2 nhớ – hiểu; q3, q4 vận dụng có tính toán.)

## 7b. Nguồn và bản quyền

| Nội dung | Nguồn đầy đủ (DOI/URL, trang, bảng, hình) | Xử lý |
|---|---|---|
| Số liệu … | | |
| Hình nhúng (nếu có) | của chủ bài / giấy phép … | |

## 8. Checklist nghiệm thu

1. `animations/<slug>/index.html` ≤ <ngưỡng> KB; 0 request ra ngoài; 0 lỗi console ở 3 khung.
2. <mỗi con số quan trọng: ở cảnh nào, giá trị nào phải hiện>
3. <bộ giá trị kiểm tra của điều khiển>
4. Khung 390×844: vào chế độ Tự học; sân khấu không trống; mọi nút, thanh trượt cao ≥ 44 px.
5. Tua tới giây X, tua đi nơi khác, quay lại giây X: hai ảnh giống nhau (`ve(t)` thuần).
6. Quét bản phát hành: không có tên gọi bị cấm; chú thích ≥ 36 px, nhãn ≥ 30 px; đoạn Giải thích ≤ 67 tiếng.
7. fps trên điện thoại thật, chữ trên máy chiếu: kiểm tay.

## 9. Ngoài phạm vi

- <từ phần không bắt buộc của phiếu (Ngoài phạm vi), và những gì người dựng không được tự thêm>

## Câu hỏi cho chủ bài

1. <câu hỏi> — *Đề xuất:* <phương án người dựng sẽ dùng nếu chủ bài đồng ý>.
```
