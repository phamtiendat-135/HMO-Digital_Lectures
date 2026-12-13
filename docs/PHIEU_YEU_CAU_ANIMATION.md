# Phiếu yêu cầu animation bài giảng (Kho học liệu số HMO)

Thầy cô điền phiếu này cho **một** animation. Phiếu là đầu vào duy nhất để Claude soạn bản đặc tả (`specs/<slug>.md`) và dựng animation, nên phiếu càng cụ thể (số liệu thật, nguồn thật) thì càng ít vòng sửa.

Cách gửi (chọn một):
- Chép phần **"Phiếu trống"** ở cuối file này, điền, gửi cho người phụ trách kho (TS. Phạm Tiến Đạt) kèm tài liệu nguồn (PDF bài báo, trang giáo trình, hình phác tay).
- Hoặc mở GitHub Issue mới, chọn mẫu **"Yêu cầu animation bài giảng"** (cùng các mục như dưới; mẫu có hiệu lực khi file `.github/ISSUE_TEMPLATE/yeu-cau-animation.yml` đã nằm trên nhánh `main`). Repo công khai, nên qua Issue không ghi email, số điện thoại, và gửi riêng bản PDF có bản quyền.

Ký hiệu: **[BẮT BUỘC]** thiếu thì chưa soạn spec được; **[TÙY CHỌN]** không điền thì Claude đề xuất, thầy cô duyệt ở bước duyệt spec.

Mỗi mục dưới đây có phần *Ví dụ đã điền*, lấy từ bài thật đã có trong kho: **Khúc xạ sóng** (`khuc-xa-song`), và với mục nguồn còn có bài **Chu kỳ triều 18,61 năm** (`chu-ky-trieu-18-6-nam`).

---

## Phần A. Thông tin chung

### A1. Người đề xuất [BẮT BUỘC]
Họ tên, bộ môn, email công vụ, người được hỏi về khoa học (nếu khác người đề xuất).

> *Ví dụ:* TS. Phạm Tiến Đạt, Bộ môn Hải dương học; người trả lời câu hỏi khoa học: TS. Phạm Tiến Đạt.

### A2. Học phần, bài, đối tượng sinh viên [BẮT BUỘC]
Tên học phần (đầy đủ), số bài hoặc chương, năm học và ngành của sinh viên, sinh viên đã biết gì trước khi xem.

> *Ví dụ:* Hải dương học đại cương, chương Sóng biển. Sinh viên năm 1 ngành Hải dương học. Đã học sóng nước sâu, chu kỳ, bước sóng; chưa học định luật Snell cho sóng. Đây là phần các em thấy khó nhất của chương.

### A3. Tên animation [BẮT BUỘC]
Một tên ngắn, nên ở dạng câu hỏi hoặc hiện tượng (≤ 12 từ), và một câu mô tả.

> *Ví dụ:* "Khúc xạ sóng: vì sao mũi đất hứng sóng, vịnh lại êm?" Mô tả: Theo dõi đỉnh và tia sóng để giải thích sự hội tụ ở mũi đất và sự phân kỳ trong vịnh.

### A4. Ý tưởng xuyên suốt [BẮT BUỘC]
**Một câu** mà mọi cảnh đều quay về. Nếu không viết được câu này, chủ đề có thể quá rộng: tách thành hai animation.

> *Ví dụ:* "Phần đỉnh sóng ở nước nông chạy chậm, phần ở nước sâu vẫn chạy nhanh, nên đỉnh sóng xoay dần về phía nước nông."

### A5. Mục tiêu học tập [BẮT BUỘC]
2–4 mục, mỗi mục bắt đầu bằng động từ đo được: *Giải thích, Tính, So sánh, Nhận biết, Dự đoán*. Câu hỏi tự kiểm tra sẽ bám theo các mục này.

> *Ví dụ:*
> 1. **Giải thích** vì sao đỉnh sóng xoay dần về song song với đường đẳng sâu khi vào nước nông.
> 2. **Tính** góc tia sóng ở một độ sâu bằng định luật Snell sin θ / c = hằng số, và hệ số khúc xạ Kr = √(b₀/b).
> 3. **So sánh** độ cao sóng ở mũi đất (tia hội tụ) và đáy vịnh (tia phân kỳ), và nêu hệ quả xói – bồi.

### A6. Hình dung chung và dạng 2D/3D [BẮT BUỘC]
Hình chính nhìn theo hướng nào (mặt bằng, mặt cắt đứng, bản đồ, đồ thị), vẽ gì, tỉ lệ có phóng đại không. Cần 3D không, và vì sao 2D không đủ.

> *Ví dụ:* Hình chính nhìn từ trên xuống: biển ở trên, đất liền ở dưới, sóng chạy từ trên xuống. Tô màu độ sâu 50 m (xanh đậm) → 0 m (gần trắng), đường đẳng sâu nét chấm có nhãn 50 · 20 · 10 · 5 · 3 m. Cảnh 2 thêm một mặt cắt đứng. **2D là đủ**: góc θ và khoảng cách giữa hai tia đều đo trên mặt bằng; phối cảnh 3D làm méo góc.

---

## Phần B. Nội dung khoa học

### B1. Kịch bản cảnh [BẮT BUỘC]
4–8 cảnh. Mỗi cảnh ghi: **tên cảnh**, **người xem thấy gì** (vật, chuyển động, số hiện lên), **một câu chốt ≤ 20 từ**, và thời lượng ước tính. Đánh dấu cảnh nào là *cảnh thử nghiệm* (người xem tự kéo thanh trượt, không có giờ).

> *Ví dụ (rút gọn 3 trong 8 cảnh):*
>
> | # | Tên cảnh | Người xem thấy gì | Câu chốt | Thời lượng |
> |---|---|---|---|---|
> | 1 | Câu hỏi | Đoàn sóng ngoài khơi chạy xiên 45°, vào gần bờ đỉnh sóng xoay gần song song bờ; hai thước đo góc "45°" và "14°" | Ngoài khơi sóng chạy xiên 45°. Vì sao vào tới bờ gần như song song bờ? | 15 s |
> | 3 | Một đỉnh sóng, hai tốc độ | Một đỉnh sóng màu cam, chấm A ở chỗ sâu 20 m, chấm B ở chỗ sâu 5 m; sau 8 s A đi 88,8 m, B đi 53,1 m; đỉnh xoay một góc | Phần ở nước nông đi chậm, phần ở nước sâu đi nhanh, nên đỉnh sóng bẻ về phía nước nông | 88 s |
> | 8 | Thử nghiệm (cảnh tự do) | Bờ thẳng hoặc mũi đất – vịnh; người xem đổi góc tới và chu kỳ, bảng θ và H đổi theo | Sóng chu kỳ dài "cảm nhận" đáy từ xa hơn nên bị bẻ mạnh hơn | tự do |

### B2. Công thức và phương trình [BẮT BUỘC nếu animation có tính toán]
Ghi đủ công thức, ký hiệu, đơn vị, điều kiện áp dụng, và phương pháp số nếu có (bước thời gian, bước không gian).

> *Ví dụ:* Phương trình phân tán ω² = g·k·tanh(k·h), giải k bằng Newton (5–8 vòng). L = 2π/k; c = ω/k; n = ½·(1 + 2kh/sinh 2kh); cg = n·c. Biến dạng Ks = √(cg₅₀/cg); khúc xạ Kr = √(b₀/b); H = H₀·Ks·Kr; sóng vỡ khi H/h = 0,78. Dò tia RK4 theo quãng đường, bước 4 m: dθ/ds = (1/c)·(sinθ·∂c/∂x − cosθ·∂c/∂y).

### B3. Tham số và số liệu [BẮT BUỘC]
Mọi con số sẽ hiện trên hình hoặc trong lời giải thích, với đơn vị. **Nên kèm một bảng kiểm tra** (giá trị tính sẵn ở vài điểm) để người dựng và người nghiệm thu đối chiếu. Viết số theo kiểu Việt Nam: dấu phẩy thập phân, dấu chấm phân nhóm nghìn (1.483,5 m/s).

> *Ví dụ:* Sóng mẫu H₀ = 1,5 m; T = 8 s; g = 9,81 m/s²; sóng tới xiên θ₀ = 45° tại độ sâu 50 m; bờ thẳng dốc 1:40.
>
> | h (m) | L (m) | c (m/s) | θ (°) | H (m) |
> |---|---|---|---|---|
> | 50 | 99,6 | 12,45 | 45,0 | 1,50 |
> | 10 | 70,9 | 8,86 | 30,2 | 1,28 |
> | 2 | 34,7 | 4,34 | 14,3 | 1,59 |

### B4. Nguồn đã công bố cho từng số và công thức [BẮT BUỘC]
Với mỗi số liệu thực đo, mỗi kết luận, mỗi công thức không phải kiến thức giáo trình: tác giả, năm, tên công trình, tạp chí hoặc nhà xuất bản, **DOI hoặc URL**, và **trang, bảng hoặc hình** chứa con số. Gửi kèm bản PDF nếu có. Số liệu minh họa tự đặt (sóng mẫu, địa hình giả định) thì ghi rõ "giá trị minh họa".

Số nào không có nguồn sẽ bị ghi `[CẦN NGUỒN]` và **không được hiển thị** trong animation cho tới khi có nguồn.

> *Ví dụ 1 (Khúc xạ sóng):* Lý thuyết sóng tuyến tính (giáo trình); dò tia theo Munk, W. H. & Arthur, R. S. (1952), *Wave intensity along a refracted ray*, Gravity Waves, NBS Circular 521, tr. 95–108 (phiếu gốc chỉ ghi "Munk & Arthur (1952)", nên spec phải để `[CẦN NGUỒN]` chờ xác nhận tên đầy đủ; ghi đủ ngay trong phiếu sẽ tránh được vòng hỏi lại này). Sóng mẫu H₀ = 1,5 m, T = 8 s và địa hình mũi đất – vịnh là **giá trị minh họa** tự đặt.
>
> *Ví dụ 2 (Chu kỳ triều 18,61 năm, nguồn đầy đủ nhất trong kho):* Haigh, I. D., Eliot, M. & Pattiaratchi, C. (2011), *Global influences of the 18.61 year nodal cycle and 8.85 year cycle of lunar perigee on high tidal levels*, J. Geophys. Res. 116, C06025, doi:10.1029/2010JC006645. Trạm Bắc Hải: F = 11,59 và độ lớn triều 3,29 m ở Hình 3a, tr. 6. Thầy cô gửi kèm bản PDF.

### B5. Thuật ngữ chính [BẮT BUỘC]
Thuật ngữ tiếng Việt chuẩn dùng trong bài; thêm cột tiếng Anh nếu cần bản tiếng Anh (mục C4).

> *Ví dụ:*
>
> | Tiếng Việt | English |
> |---|---|
> | khúc xạ sóng | wave refraction |
> | đỉnh sóng | wave crest |
> | tia sóng | wave ray |
> | đường đẳng sâu | depth contour (isobath) |
> | mũi đất / vịnh | headland / bay |
> | hội tụ / phân kỳ | convergence / divergence |

### B6. Hiểu sai thường gặp và điều không được vẽ sai [BẮT BUỘC]
Sinh viên hay hiểu sai điều gì; điều gì người dựng dễ vẽ sai.

> *Ví dụ:* Chu kỳ không đổi, chỉ L và c đổi. Tia sóng luôn vuông góc với đỉnh sóng và luôn bẻ về phía nước nông. Không nhầm khúc xạ với nhiễu xạ hay phản xạ. Đỉnh sóng không được đứt đoạn. Khúc xạ không tạo thêm năng lượng, chỉ phân bố lại.

---

## Phần C. Tương tác, hình ảnh, kiểm tra

### C1. Tương tác mong muốn [TÙY CHỌN]
Bộ khung có sẵn 4 loại điều khiển: **thanh trượt** (min, max, bước, đơn vị), **bật/tắt**, **chọn một trong vài giá trị**, **nút bấm một lần**. Ghi tên, khoảng giá trị, giá trị mặc định, và nó làm thay đổi gì. Kèm vài bộ giá trị kiểm tra nếu có.

Không cần ghi các nút phát/dừng, tua, tốc độ, toàn màn hình, đổi cảnh, ẩn nhãn: bộ khung đã có cho mọi bài.

> *Ví dụ:* Ở cảnh Thử nghiệm: chọn **Dạng bờ** (bờ thẳng / mũi đất – vịnh); thanh trượt **Góc tới θ₀** 0–60°, bước 1°, mặc định 45°; thanh trượt **Chu kỳ T** 6–14 s, bước 0,5 s, mặc định 8 s; bật/tắt **Đỉnh sóng, Tia sóng, Đường đẳng sâu, Tô màu độ sâu**. Kiểm tra: T = 12 s, θ₀ = 45° → θ tại 2 m = 10,5°, H = 2,03 m.

### C2. Hình tham khảo [TÙY CHỌN]
Hình phác tay, ảnh slide của chính thầy cô, hình trong bài báo để tham khảo cách bố trí. Ghi rõ hình nào **chỉ để tham khảo** và hình nào **muốn đưa vào animation** (khi đó phải là hình của thầy cô hoặc có giấy phép dùng lại; hình chụp từ sách không được đưa vào bản phát hành).

> *Ví dụ:* Không có hình nhúng; mọi hình vẽ bằng mã. Địa hình mũi đất – vịnh là hàm giải tích tự đặt, không phải địa danh thật.

### C3. Ví dụ đời thường và liên hệ Việt Nam [TÙY CHỌN]
> *Ví dụ:* Hàng 5 sinh viên khoác tay nhau đi chéo từ sân bê tông vào bãi cát: người chạm cát trước bước chậm lại nên cả hàng tự xoay. Dọc bờ Biển Đông ở Trung Bộ, kiểu mũi đá xen bãi cát rất phổ biến.

### C4. Bản tiếng Anh [TÙY CHỌN]
Có cần bản tiếng Anh cho sinh viên quốc tế không. Nếu có, bảng thuật ngữ B5 phải có cột tiếng Anh. Bản tiếng Anh là một bài riêng (`<slug>-en`), làm sau khi bản tiếng Việt đã duyệt.

> *Ví dụ (bài Chu kỳ triều):* Có. Bản `chu-ky-trieu-18-6-nam-en` dùng chung hình, chỉ dịch chữ.

### C5. Câu hỏi tự kiểm tra [TÙY CHỌN]
Mỗi bài có **đúng 4 câu trắc nghiệm, mỗi câu 4 phương án**: nên 2 câu nhớ – hiểu, 2 câu vận dụng có tính toán. Ghi câu hỏi, 4 phương án, đáp án, một câu giải thích. Nếu thầy cô không soạn, Claude soạn từ mục tiêu A5 và thầy cô duyệt.

> *Ví dụ (câu vận dụng):* Sóng chu kỳ 8 s tới xiên 45° ở nơi c = 12,45 m/s. Tại độ sâu 10 m, c = 8,86 m/s. Góc tia sóng ở đó xấp xỉ bao nhiêu? A. 14° · **B. 30°** · C. 39° · D. 45°. Giải thích: sin θ = sin 45° × 8,86/12,45 = 0,503 → θ ≈ 30,2°.

### C6. Ảnh bìa và thời lượng [TÙY CHỌN]
Khoảnh khắc nào đẹp nhất để làm ảnh bìa trên trang chủ; tổng thời lượng mong muốn.

> *Ví dụ:* Ảnh bìa ở cảnh 6, lúc hai ống năng lượng và dải màu dọc bờ cùng hiện. Tổng khoảng 6 phút ở tốc độ mặc định.

### C7. Ngoài phạm vi [TÙY CHỌN]
Những gì **không** đưa vào bài này, để người dựng không tự mở rộng.

> *Ví dụ:* Không vẽ nhiễu xạ, phản xạ, dòng dọc bờ hay vận chuyển bùn cát định lượng; cảnh hệ quả xói – bồi chỉ là minh họa định tính.

---

## Phiếu trống (chép phần này để điền)

```markdown
# Phiếu yêu cầu animation: <tên animation>

## A. Thông tin chung
A1. Người đề xuất (họ tên, bộ môn, email công vụ; người trả lời câu hỏi khoa học):
A2. Học phần · bài/chương · đối tượng sinh viên (năm, ngành) · kiến thức đã có:
A3. Tên animation (≤ 12 từ) và một câu mô tả:
A4. Ý tưởng xuyên suốt (một câu):
A5. Mục tiêu học tập (2–4 mục, mỗi mục bắt đầu bằng động từ đo được):
    1.
    2.
A6. Hình dung chung (hướng nhìn, vẽ gì, phóng đại) và 2D hay 3D (nếu 3D: vì sao 2D không đủ):

## B. Nội dung khoa học
B1. Kịch bản cảnh (4–8 cảnh):
| # | Tên cảnh | Người xem thấy gì | Câu chốt (≤ 20 từ) | Thời lượng hoặc "tự do" |
|---|---|---|---|---|
| 1 | | | | |

B2. Công thức, phương trình, phương pháp số (ký hiệu, đơn vị, điều kiện áp dụng):
B3. Tham số và số liệu (kèm bảng kiểm tra nếu có; dấu phẩy thập phân):
B4. Nguồn cho từng số/công thức (tác giả, năm, tên, tạp chí, DOI/URL, trang/bảng/hình; ghi "giá trị minh họa" cho số tự đặt; đính kèm PDF):
B5. Thuật ngữ chính (Tiếng Việt | English):
B6. Hiểu sai thường gặp và điều không được vẽ sai:

## C. Tương tác, hình ảnh, kiểm tra (tùy chọn)
C1. Tương tác (loại: thanh trượt / bật-tắt / chọn / nút; khoảng giá trị; mặc định; bộ giá trị kiểm tra):
C2. Hình tham khảo (chỉ tham khảo hay đưa vào bài; quyền sử dụng):
C3. Ví dụ đời thường, liên hệ Việt Nam:
C4. Cần bản tiếng Anh không:
C5. 4 câu hỏi tự kiểm tra (câu hỏi, 4 phương án, đáp án, một câu giải thích):
C6. Khoảnh khắc làm ảnh bìa; thời lượng mong muốn:
C7. Ngoài phạm vi:
```
