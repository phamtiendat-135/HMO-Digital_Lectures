# dong-trieu — Dòng triều: lúc nước lớn, nước có chảy mạnh nhất không?

Trạng thái: **Duyệt 2 xong 24/12 (thầy Đạt duyệt sau vòng sửa thứ 3: cảnh 1 bỏ khối mờ, mặt nước gợn sóng); Duyệt 1 xong 22/12; Duyệt 2 vòng 1 (22/12 03:51): cảnh 1 mực nước lên xuống mạnh hơn, thêm cảnh so sánh sóng tiến – sóng đứng và điều kiện xảy ra, đồ họa giao Codex (đã đẩy 24/12); Duyệt 2 vòng 2 (24/12 14:57): cảnh 1 bỏ chữ bờ sông, bờ biển và đáy thoải; cảnh 4 hai điểm nút và bụng cùng lúc, ghi khoảng cách 1/4 và 1/2 bước sóng** (21/12/2026; chủ bài sửa: 21/12 khái niệm dòng triều trước, nước đứng sau; 22/12 thêm cảnh riêng về elip vận tốc dòng triều). Thiết kế và các lựa chọn: `docs/superpowers/specs/2026-12-21-dong-trieu-design.md`. Số liệu: `specs/dong-trieu-so-lieu.py`.

## 1. Định danh

| Mục | Giá trị |
|---|---|
| Phiếu yêu cầu | lời nhờ của chủ bài trong kênh dự án, 21/12/2026; chủ bài: TS. Phạm Tiến Đạt, Khoa Khí tượng Thủy văn và Hải dương học |
| Học phần · Bài | Hải dương học đại cương · Bài 6 (đề xuất, cùng bài với Lực tạo triều; chờ chủ bài) |
| Đối tượng | sinh viên năm 1; đã học sóng nước nông và lực tạo triều |
| Tầng | T2 (2D, ≤ 500 KB) |
| Ý tưởng xuyên suốt | "Mực nước và dòng chảy là hai chuyện khác nhau: lúc nào nước đứng tùy sóng triều là sóng tiến hay sóng đứng." |
| Ảnh bìa | cảnh 3 (chỉ số 3, `song-dung`), giây 3: vịnh nhìn ngang, đầu vịnh nước lên cao, quanh điểm nút mũi tên dòng chảy dài |

Mục tiêu học tập:
1. **Nêu** khái niệm dòng triều, dòng triều lên, dòng triều xuống, rồi nước đứng; **phân biệt** chúng với các khái niệm về mực nước (nước lớn, nước ròng, độ lớn triều, nước lên, nước xuống).
2. **Giải thích** vì sao trong sóng tiến dòng triều mạnh nhất lúc nước lớn và nước ròng, còn trong sóng đứng nước đứng xảy ra đúng lúc nước lớn và nước ròng.
3. **Tính** tốc độ dòng triều cực đại của sóng tiến u = A·√(g/h) và giờ nước đứng từ giờ nước lớn.
4. **Phân biệt** dòng thuận nghịch (trong kênh, cửa sông) với dòng xoay (ngoài khơi).
5. **Đọc** một elip vận tốc dòng triều: tốc độ lớn nhất và hướng của nó (trục lớn), tốc độ nhỏ nhất (trục nhỏ), chiều quay, giờ dòng mạnh nhất, và suy ra quãng đường hạt nước đi.

## 2. Đối chiếu phiếu

| Mục phiếu | Có / Thiếu | Ghi chú |
|---|---|---|
| 1 Học phần, bài, sinh viên năm mấy | Thiếu | đề xuất HDHDC Bài 6, năm 1 (theo bài Lực tạo triều) |
| 2 Khái niệm một câu | Có một phần | chủ bài nêu: sóng tiến, sóng đứng, flood, ebb, slack water, các định nghĩa liên quan |
| 3 Các cảnh mong muốn | Có một phần | dòng triều, flood, ebb → cảnh 1 (chủ bài: đặt đầu tiên); slack water, định nghĩa mực nước → cảnh 2; sóng tiến → cảnh 3; sóng đứng → cảnh 4; pha → cảnh 5; dòng xoay → cảnh 6; elip vận tốc dòng triều → cảnh 7 (chủ bài thêm 22/12: "sinh viên gần như không hiểu elip và dùng nó như thế nào") |
| 4 Tài liệu gốc | Thiếu | chưa có bài giảng thủy triều; soạn theo Segar (giáo trình gốc của HDHDC), Bowditch, Bosboom và Stive. Đối chiếu lại khi chủ bài gửi |
| 5 Hiểu sai thường gặp | đề xuất | "lúc nước lớn nước đứng yên" và "lúc nước lớn nước chảy mạnh nhất" đều chỉ đúng một nửa; nhầm "triều cường" với nước lớn |
| Cảnh thật Việt Nam | chủ bài bỏ (21/12) | "Chỉ làm khái niệm" |
| Thuật ngữ Việt – Anh | đề xuất, chờ duyệt | cuối mục 7 |

## 3. Số liệu và kiểm tra khoa học

Mô hình: sóng dài tuyến tính, đáy phẳng, không ma sát, kênh một chiều. η là mực nước, u là vận tốc (dương = vào bờ, ngược sông).

| Đại lượng | Tính lại | Nguồn |
|---|---|---|
| Chu kỳ M2 | 360/28,9841042 °/h = 12,4206 h = 12 h 25 ph | tốc độ góc thành phần M2 (NOAA, danh sách hằng số điều hòa) |
| Tốc độ sóng triều c = √(gh) | h 5 / 10 / 20 / 50 m → 7,00 / 9,90 / 14,01 / 22,15 m/s | công thức sóng nước nông |
| Bước sóng λ = c·T | h 10 m → 443 km; λ/4 = 111 km | tính |
| Sóng tiến: u = η·√(g/h) | A 1 m, h 10 m → 0,99 m/s; h 5 m → 1,40; h 50 m → 0,44 | tính; Segar 10.6: "tidal current would be at its fastest at high or low water" |
| Quãng triều (đi tới, đi lui) 2u/ω | 14,1 km (A 1 m, h 10 m) | tính |
| Sóng đứng: lệch pha | dòng chảy đi trước mực nước 90°; nước đứng trùng nước lớn và nước ròng | Segar 10.6; Bosboom và Stive 5.7.1 ("velocity generally leads the surface elevation") |
| Lệch giờ nước lớn → nước đứng | sóng tiến T/4 = 3 h 06 ph; sóng đứng 0 | tính |
| Phản xạ một phần R, điểm cách bờ λ/8 | lệch pha 2·arctan R; nước đứng sau nước lớn: R 0,25 → 2 h 08; 0,5 → 1 h 16; 0,75 → 0 h 34 | tính |
| Dòng xoay quay chiều kim đồng hồ ở Bắc bán cầu | sơ đồ, không số | Bowditch 2019, mục 3515; Segar 10.6 |
| Tham số elip: trục lớn = tốc độ lớn nhất, trục nhỏ = tốc độ nhỏ nhất, góc nghiêng tính từ hướng Đông, pha = giờ dòng mạnh nhất; trục nhỏ âm = quay chiều kim đồng hồ; trục nhỏ 0 = dòng thẳng | định nghĩa | Xu (2000), On conversion between amplitude and phase lag parameters and ellipse parameters for tidal currents, Bedford Institute of Oceanography |
| Elip cảnh 7 (minh họa): trục lớn 0,8 m/s, trục nhỏ 0,2 m/s, hướng 30° từ Đông, quay chiều kim đồng hồ | elip quãng đường = elip vận tốc × T/2π: dài 11,4 km, rộng 2,8 km | tính |

- Elip cảnh 6 và 7 ghi "minh họa", không phải số đo.
- Giới hạn mô hình (ghi ở dòng nguồn): bỏ qua ma sát đáy, dòng sông, độ sâu đổi dần; cửa sông thật lệch pha trong khoảng giữa hai trường hợp.
- Không có số `[CẦN NGUỒN]` hiển thị trên màn.

## 4. Danh sách việc

| ID | Loại | Vị trí | Mô tả | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| S-01 | Dựng cảnh | Cảnh 1 | bờ biển thoải nhìn ngang, hạt nước và mũi tên trên phao đi vào rồi ra; nhãn dòng triều lên, dòng triều xuống; câu hỏi mở ở cuối cảnh | nhãn đúng chiều; câu hỏi hiện từ giây 15 |
| S-02 | Dựng cảnh | Cảnh 2 | đồ thị u(t) hiện trước, đánh dấu hai lần nước đứng; sau đó thêm đồ thị η(t) với nước lớn, nước ròng, độ lớn triều; R = 0,5 | nước đứng sau nước lớn 1 h 16 ph |
| S-03 | Dựng cảnh + điều khiển | Cảnh 3 | sóng tiến trong kênh; hạt đánh dấu đi tới lui; mũi tên dòng chảy; đồ thị nhỏ tại điểm đo; thanh trượt h 5–50 m, mặc định 10 | h 10 → c 9,9 m/s, u 0,99 m/s, λ 443 km |
| S-04 | Dựng cảnh + điều khiển | Cảnh 4 | vịnh kín dài hơn λ/2; hai điểm theo dõi cùng lúc: bụng ở đầu vịnh, nút cách đó λ/4 (≈ 111 km khi sâu 10 m), bụng thứ hai cách đầu vịnh λ/2 (≈ 221 km); mỗi điểm một đồ thị mực nước và dòng chảy; thước đo ghi λ/4, λ/2; nút "hiện sóng tới và sóng phản xạ" | ở bụng u = 0; ở nút η = 0; hai bụng ngược pha; khoảng cách tính từ λ = √(gh)·T |
| S-05 | Dựng cảnh + điều khiển | Cảnh 5 | thanh trượt R 0–1, bước 0,05; hai đường η và u; dòng chữ giờ nước đứng sau nước lớn | R 0 → 3 h 06; 0,5 → 1 h 16; 1 → 0 h 00 |
| S-06 | Dựng cảnh + điều khiển | Cảnh 6 | trái: kênh, mũi tên thuận nghịch; phải: biển khơi, mũi tên xoay; nút Bắc/Nam bán cầu | Bắc: chiều kim đồng hồ; Nam: ngược |
| S-06b | Dựng cảnh + điều khiển | Cảnh 7 | trái: hệ trục Đông–Bắc, vectơ dòng chảy quay, chấm mỗi giờ (0–12), đầu mũi tên vạch elip; ghi trục lớn, trục nhỏ, chiều quay. Phải: hai đồ thị thành phần Đông và Bắc theo giờ. Thanh trượt tỉ số trục nhỏ/trục lớn −1 đến 1 (mặc định −0,25), thanh trượt hướng trục lớn 0–180° (mặc định 30°), nút "elip quãng đường" (km) | tỉ số 0 → đoạn thẳng, có chữ "nước đứng"; ±1 → tròn; mặc định dài 11,4 km, rộng 2,8 km |
| S-07 | Dựng cảnh | Cảnh 8 | bảng tóm tắt sóng tiến – sóng đứng – dòng xoay | đủ 3 cột |
| S-08 | Mức nhãn | Mọi cảnh | `toi-gian`: giữ tên mốc ngắn và số chính; `tat`: không chữ | ảnh 390×844 |
| S-09 | Nội dung tự học | `noidung/dong-trieu.json` | Giải thích, 4 câu hỏi, nguồn theo mục 7 | ≤ 67 tiếng mỗi đoạn |
| S-10 | Trang chủ | `noidung/dong-trieu.json` | hocPhan, bai, tags, canhThumb 3, giayThumb 3 (cảnh Sóng đứng) | bài hiện trong Bài 6 |

## 5. Phân tầng: **T2** · khối lượng **M**

2D đủ: mọi ý nằm trên mặt cắt dọc kênh và một mặt bằng (cảnh 6). Nghiệm giải tích, tính ngay trong `ve(t)`, không cần bảng tính sẵn.

## 6. Kịch bản cảnh

| # | id | Loại | Giây | Hình và chuyển động | Chữ (đầy đủ) | Tối giản | Điều khiển |
|---|---|---|---|---|---|---|---|
| 1 | `dong-trieu-la-gi` | có giờ | 0–20 | bờ biển thoải nhìn ngang, mép nước tiến lùi trên bãi, hạt nước và mũi tên trên phao đi vào (dòng triều lên) rồi ra (dòng triều xuống) | "Dòng triều lên → vào bờ · Dòng triều xuống: ra biển"; nhãn "BIỂN", "BỜ BIỂN"; cuối cảnh: "Lúc nước lớn, nước có chảy mạnh nhất không?" | hai tên dòng | — |
| 2 | `nuoc-dung` | có giờ | 20–48 | đồ thị u (cam) hiện trước, hai chấm nước đứng; rồi thêm đồ thị η (xanh) chung trục giờ | nước đứng; nước lớn, nước ròng, độ lớn triều, nước lên, nước xuống | tên mốc | — |
| 3 | `song-tien` | tự do, `lap: 12` | | kênh dài, sóng đi vào bờ, hạt đi tới lui 14,1 km | "Dưới đỉnh sóng: chảy vào bờ" | c, u_max | thanh trượt h |
| 4 | `song-dung` | tự do, `lap: 12` | | vịnh kín, nước bập bênh quanh nút; hai điểm theo dõi nút và bụng cùng lúc | "Nút: mực nước gần như yên, dòng chảy mạnh nhất · Bụng: mực nước lên xuống nhiều, không có dòng chảy"; "1/4 bước sóng ≈ 111 km", "1/2 bước sóng ≈ 221 km" | bụng, nút, 1/4 bước sóng | bật sóng tới/phản xạ |
| 4b | `tien-hay-dung` | tự do, `lap: 12` | | hai mặt cắt chồng nhau: trên kênh dài (sóng tiến), dưới vịnh kín (sóng đứng), cùng điểm đo ở giữa | tên hai sóng; ô: hình sóng, lúc chảy mạnh/nước đứng, ví dụ | hai tên | — |
| 5 | `so-sanh-pha` | tự do, `lap: 12` | | hai đường η và u tại một điểm | "Nước đứng sau nước lớn: 1 giờ 16 phút" | số giờ | thanh trượt R |
| 6 | `thuan-nghich-va-xoay` | tự do, `lap: 12` | | trái kênh, phải biển khơi | "Dòng thuận nghịch · Dòng xoay" | hai tên | Bắc/Nam bán cầu |
| 7 | `elip-dong-trieu` | tự do, `lap: 12` | | vectơ quay trên hệ trục Đông–Bắc, chấm giờ, elip; hai đồ thị thành phần | "Trục lớn: tốc độ lớn nhất 0,8 m/s, hướng Đông Đông Bắc · Trục nhỏ: yếu nhất 0,2 m/s · Quay chiều kim đồng hồ" | trục lớn, trục nhỏ | tỉ số trục; hướng trục lớn; elip quãng đường |
| 8 | `tom-tat` | có giờ | 48–68 | bảng 3 cột hiện dần | bảng | bảng rút gọn | — |

Tổng thời lượng các cảnh có giờ: 68 s. Một vòng lặp 12 s = một chu kỳ 12 h 25 ph; đồng hồ giờ triều hiện góc trên.

## 7. Nội dung tự học

`ten`: Dòng triều: sóng tiến, sóng đứng và giờ nước đứng  
`moTa`: Dòng triều đổi chiều theo nhịp triều; lúc nước đứng đến trùng nước lớn hay chậm hơn một phần tư chu kỳ tùy sóng triều là sóng đứng hay sóng tiến.  
`nguon`: "Nguồn: Segar, Introduction to Ocean Sciences, mục 10.6; Bowditch, American Practical Navigator (2019), chương 35; Bosboom và Stive, Coastal Dynamics, mục 5.7. Mô hình sóng dài tuyến tính, đáy phẳng, không ma sát."

### Mục tiêu bài học (`tomTat`)

- **Kiến thức:** Nước lớn, nước ròng nói về mực nước; dòng triều lên, dòng triều xuống, nước đứng nói về dòng chảy. Trong sóng tiến dòng chảy cùng pha với mực nước; trong sóng đứng dòng chảy đi trước một phần tư chu kỳ. Ngoài khơi dòng triều xoay và vẽ thành elip.
- **Kỹ năng:** Tính tốc độ dòng triều cực đại của sóng tiến. Tính giờ nước đứng từ giờ nước lớn trong hai trường hợp sóng tiến và sóng đứng.
- **Ứng dụng:** Hiểu vì sao tàu thuyền ra vào cửa sông cần bảng dự báo dòng chảy chứ không chỉ bảng giờ nước lớn.

### Giải thích từng cảnh

**Cảnh 1 — Dòng triều là gì.** Dòng triều là dòng chảy do thủy triều sinh ra, đổi chiều theo nhịp lên xuống của nước. Dòng triều lên chảy vào bờ, dòng triều xuống chảy ra biển. Trên bãi thoải, mép nước tiến lên rồi lùi ra; mũi tên trên phao chỉ vào bờ rồi chỉ ra biển. Câu hỏi đặt ra: lúc nước lớn, nước có chảy mạnh nhất không?

**Cảnh 2 — Nước đứng.** Mỗi lần dòng triều đổi chiều có một lúc dòng chảy gần bằng không, gọi là nước đứng. Nước đứng nói về dòng chảy, còn nước lớn và nước ròng nói về mực nước cao nhất và thấp nhất; hiệu của chúng là độ lớn triều. Hai việc không nhất thiết trùng nhau: ở điểm đo này nước đứng đến sau nước lớn 1 giờ 16 phút.

**Cảnh 3 — Sóng tiến.** Trong kênh dài, sóng triều đi vào bờ với tốc độ √(gh), khoảng 9,9 m/s khi sâu 10 m. Dưới đỉnh sóng nước chảy vào bờ, dưới chân sóng nước chảy ra. Vì vậy dòng triều lên mạnh nhất lúc nước lớn, nước đứng rơi vào lúc mực nước ở giữa. Biên độ 1 m cho dòng chảy 0,99 m/s.

**Cảnh 4 — Sóng đứng.** Sóng triều gặp bờ đầu vịnh thì phản xạ; sóng tới cộng sóng phản xạ thành sóng đứng. Ở điểm bụng, như đầu vịnh, mực nước lên xuống nhiều nhất mà không chảy. Cách đó 1/4 bước sóng là điểm nút: mực nước gần như yên, dòng chảy mạnh nhất. Hai bụng cách nhau 1/2 bước sóng. Nước đứng xảy ra lúc nước lớn và nước ròng.

**Cảnh 5 — Sóng tiến hay sóng đứng?** Sóng tiến chạy vào bờ, dòng chảy mạnh nhất lúc nước lớn và nước ròng. Sóng đứng bập bênh tại chỗ, nước đứng đúng lúc nước lớn và nước ròng. Sóng tiến gặp ở kênh dài, nơi sóng tắt dần trước khi kịp phản xạ quay lại, như vịnh Chesapeake. Sóng đứng gặp ở vịnh kín, nơi sóng phản xạ từ đầu vịnh, như Long Island Sound.

**Cảnh 6 — So sánh pha.** Thanh trượt cho biết phần sóng bị phản xạ quay lại. Không phản xạ là sóng tiến: nước đứng đến sau nước lớn 3 giờ 6 phút, tức một phần tư chu kỳ. Phản xạ hoàn toàn là sóng đứng: nước đứng trùng nước lớn. Cửa sông thật nằm ở giữa, nên không suy được giờ nước đứng từ giờ nước lớn.

**Cảnh 7 — Dòng thuận nghịch và dòng xoay.** Trong kênh và cửa sông, bờ buộc dòng triều chảy tới lui trên một đường; đó là dòng thuận nghịch, có nước đứng mỗi lần đổi chiều. Ngoài khơi không có bờ cản, Trái Đất quay làm hướng dòng chảy xoay dần, ở Bắc bán cầu thường theo chiều kim đồng hồ. Dòng xoay không có lúc đứng yên, chỉ có lúc yếu nhất.

**Cảnh 8 — Elip vận tốc dòng triều.** Vẽ vectơ dòng chảy từ một gốc, mỗi giờ một mũi tên: sau một chu kỳ, đầu mũi tên vạch thành elip. Trục lớn cho tốc độ mạnh nhất và hướng, trục nhỏ cho tốc độ yếu nhất, mũi tên đi theo chiều quay. Trục nhỏ bằng không thì elip dẹt thành đoạn thẳng: dòng thuận nghịch. Nhân vận tốc với T/2π được quãng đường hạt nước.

**Cảnh 9 — Tóm tắt.** Mực nước và dòng chảy phải xét riêng. Sóng tiến: dòng chảy mạnh nhất lúc nước lớn và nước ròng. Sóng đứng: nước đứng đúng lúc nước lớn và nước ròng. Biển thật có cả hai, và ngoài khơi dòng triều xoay. Vì vậy người đi biển tra giờ nước đứng trong bảng dự báo dòng chảy.

### Câu hỏi tự kiểm tra

**dong-trieu-q1** (nhớ – hiểu). Dòng triều lên là gì?  
A. Mực nước đang dâng lên. B. Dòng chảy hướng vào bờ. C. Mực nước cao nhất trong chu kỳ. D. Lúc dòng chảy đổi chiều.  
Đáp án: **B**. Dòng triều lên nói về hướng chảy, không nói về mực nước.

**dong-trieu-q2** (nhớ – hiểu). Trong một vịnh có sóng triều dạng sóng đứng, nước đứng xảy ra khi nào?  
A. Lúc nước lớn và lúc nước ròng. B. Giữa nước lớn và nước ròng. C. Chỉ lúc nước ròng. D. Không bao giờ.  
Đáp án: **A**. Trong sóng đứng dòng chảy đi trước mực nước một phần tư chu kỳ, nên bằng không khi mực nước cao nhất và thấp nhất.

**dong-trieu-q3** (vận dụng). Sóng triều tiến có biên độ 0,5 m trong kênh sâu 5 m. Dòng triều mạnh nhất khoảng bao nhiêu (g = 9,81 m/s²)?  
A. 0,35 m/s. B. 0,70 m/s. C. 1,40 m/s. D. 3,50 m/s.  
Đáp án: **B**. u = 0,5 × √(9,81/5) ≈ 0,70 m/s.

**dong-trieu-q4** (vận dụng). Elip vận tốc dòng triều ở một trạm có trục lớn 0,8 m/s theo hướng đông bắc – tây nam và trục nhỏ 0,2 m/s. Phát biểu nào đúng?  
A. Dòng mạnh nhất 0,8 m/s về phía đông bắc hoặc tây nam, yếu nhất 0,2 m/s, không có lúc nước đứng. B. Dòng luôn chảy về phía đông bắc. C. Có hai lần nước đứng mỗi chu kỳ. D. Tốc độ luôn bằng 0,8 m/s.  
Đáp án: **A**. Trục lớn là tốc độ lớn nhất và hướng của nó, trục nhỏ là tốc độ nhỏ nhất; trục nhỏ khác không nên dòng không bao giờ dừng.

### Thuật ngữ Việt – Anh (đề xuất, chờ duyệt)

| Tiếng Việt | Tiếng Anh |
|---|---|
| dòng triều | tidal current (tidal stream) |
| nước lớn / nước ròng | high water / low water |
| độ lớn triều | tidal range |
| nước lên / nước xuống | rising tide / falling tide |
| dòng triều lên / dòng triều xuống | flood current / ebb current |
| nước đứng | slack water |
| sóng tiến / sóng đứng | progressive wave / standing wave |
| bụng sóng / nút sóng | antinode / node |
| dòng thuận nghịch | reversing (rectilinear) current |
| dòng xoay | rotary current |
| elip vận tốc dòng triều | tidal current ellipse |
| trục lớn / trục nhỏ | semi-major axis / semi-minor axis |
| góc nghiêng trục lớn | inclination |
| pha (giờ dòng mạnh nhất) | phase |
| quãng triều | tidal excursion |

## 7b. Nguồn và bản quyền

| Nội dung | Nguồn | Xử lý |
|---|---|---|
| Sóng tiến, sóng đứng, nước đứng, dòng xoay | Segar, Introduction to Ocean Sciences, 6e, mục 10.6 (LibreTexts) | trích ý, không chép hình |
| Định nghĩa flood, ebb, slack; dòng xoay chiều kim đồng hồ ở Bắc bán cầu | Bowditch, American Practical Navigator 2019, chương 35, mục 3510, 3515, 3519 | trích ý |
| Tham số elip vận tốc dòng triều | Xu (2000), Bedford Institute of Oceanography (bản PDF trên CSDMS) | trích định nghĩa |
| HW slack, LW slack; dòng chảy đi trước mực nước | Bosboom và Stive, Coastal Dynamics, mục 5.7.1 (TU Delft Open, CC BY-NC-SA 4.0) | trích ý |
| Mọi hình | vẽ bằng mã | không nhúng hình ngoài |

## 8. Checklist nghiệm thu

1. `animations/dong-trieu/index.html` ≤ 500 KB; 0 request ra ngoài; 0 lỗi console ở 3 khung.
2. Cảnh 3, h = 10 m: c 9,9 m/s, u 0,99 m/s, λ 443 km; h = 5: u 1,40; h = 50: u 0,44. Mũi tên dưới đỉnh sóng chỉ vào bờ.
3. Cảnh 4: tại bụng (đầu vịnh) mũi tên dòng chảy dài 0; tại nút, cách đầu vịnh λ/4, mực nước không đổi; hai bụng cách nhau λ/2 và ngược pha; nước đứng trùng nước lớn ở mọi điểm.
4. Cảnh 5: R 0 → "3 giờ 6 phút"; 0,5 → "1 giờ 16 phút"; 1 → "trùng nước lớn".
5. Cảnh 6: Bắc bán cầu quay theo chiều kim đồng hồ; Nam bán cầu ngược lại.
5b. Cảnh 7: tỉ số 0 → đoạn thẳng và chữ "nước đứng"; tỉ số âm → mũi tên quay chiều kim đồng hồ; trục lớn luôn bằng tốc độ lớn nhất của hai đồ thị thành phần ghép lại; elip quãng đường mặc định dài 11,4 km; ghi "minh họa".
6. Không dùng "triều cường" để chỉ nước lớn.
7. Khung 390×844: Tự học, sân khấu không trống; nút, thanh trượt cao ≥ 44 px.
8. Tua tới giây X, đi nơi khác, quay lại: hai ảnh giống nhau (`ve(t)` thuần).
9. Quét bản phát hành: không tên gọi bị cấm; chú thích ≥ 36 px, nhãn ≥ 30 px; Giải thích ≤ 67 tiếng.

## 9. Ngoài phạm vi

- Cảnh số liệu thật ở Việt Nam (chủ bài bỏ, 21/12/2026).
- Ma sát đáy, bất đối xứng thời gian triều lên và triều xuống, dòng dư, sóng triều dồn (tidal bore), điểm vô triều, cộng hưởng, ảnh hưởng dòng sông.
- Lực tạo triều, triều cường, triều kém: đã có ở bài Lực tạo triều; chỉ dẫn sang.

## Câu hỏi cho chủ bài

1. Tên gọi slack water. — *Đề xuất:* "nước đứng", định nghĩa là lúc dòng chảy gần bằng không khi đổi chiều.
2. Tên gọi rising/falling tide, để không trùng với "dòng triều lên/xuống". — *Đề xuất:* "nước lên / nước xuống".
3. Bài giảng thủy triều để đối chiếu định nghĩa, số bài. — *Đề xuất:* dựng theo Segar, Bài 6; đối chiếu khi anh gửi.
4. Cảnh 3 cố định biên độ 1 m, chỉ cho đổi độ sâu. — *Đề xuất:* giữ như vậy.
5. Thêm "quãng triều" (14,1 km) vào cảnh 3. — *Đề xuất:* có, một nhãn nhỏ.
