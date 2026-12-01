# AGENTS.md: chỉ dẫn cho Codex (Kho học liệu số HMO)

File này chỉ nằm trên `main` để Codex đọc được khi khởi động. Chuẩn chi tiết **không** chép ở đây; chúng nằm trong `docs/STANDARDS.md` của nhánh làm việc. Khi hai nơi khác nhau, theo `docs/STANDARDS.md` và `specs/<slug>.md`.

## 1. Chuẩn bị ở đầu MỌI task (bắt buộc, chạy trước mọi việc khác)

Mỗi task khởi động sạch từ `main`, không có mã nguồn, không có trình duyệt. Chạy đúng chuỗi lệnh này:

```bash
cd /workspace/HMO-Digital_Lectures
git fetch origin claude/relaxed-meitner-q01202
git checkout -B claude/relaxed-meitner-q01202 FETCH_HEAD
npm ci --cache /tmp/.npm
export PLAYWRIGHT_BROWSERS_PATH=/tmp/pw-browsers
npx playwright install chromium
```

- Thư mục home chỉ đọc: luôn dùng `--cache /tmp/.npm` và `PLAYWRIGHT_BROWSERS_PATH=/tmp/pw-browsers` (đặt lại biến này trong mọi shell chạy test).
- Nếu một lệnh ở trên lỗi: dừng, báo nguyên văn lỗi, không làm tiếp.
- Mốc kiểm tra môi trường (23/11/2026): `npm test` = 123 test, 0 trượt, 14 bỏ qua. Máy không có WebGL2 nên test cảnh 3D bị bỏ qua: không nhận việc 3D (tầng T3).

## 2. Đọc trước khi làm (sau khi đã chuyển nhánh)

1. `docs/STANDARDS.md`: hợp đồng với bộ khung, nội dung, sân khấu, kiểm tra, git, báo cáo.
2. `specs/<slug>.md` của slug được giao.
3. Không đọc và không làm theo `docs/HANDOFF.md`: đó là tài liệu của trưởng nhóm.

## 3. Ràng buộc cứng (vi phạm là trượt nghiệm thu)

- Không sửa `_nguon/`, `lib/`, `tools/`, `tests/`, `config.js`, hay file của slug khác. Bộ khung thiếu gì thì báo `NEEDS_ESCALATION`, không tự vá.
- Một slug một chủ: chỉ sửa slug được giao.
- Dùng "độ muối"; chỉ dùng "Biển Đông" / "East Vietnam Sea"; bản đồ có Biển Đông phải có quần đảo Hoàng Sa và quần đảo Trường Sa (Việt Nam).
- Số thập phân dùng dấu phẩy, phân nhóm nghìn dùng dấu chấm (1.483,5 m/s). Mọi số liệu có nguồn; số ghi `[CẦN NGUỒN]` thì không hiển thị. Không bịa số.
- Không đưa MSSV, tên sinh viên hay điểm vào repo (repo public).
- Không để móc gỡ lỗi `window.__*` trong bản phát hành.
- Không ghi tên model AI trong commit, PR hay mã.

## 4. Git và nộp bài

- Tạo nhánh `anim/<slug>` từ `claude/relaxed-meitner-q01202`. Mỗi commit một việc, message tiếng Việt, có mã S-xx.
- Không merge vào nhánh nào. Trưởng nhóm sẽ nghiệm thu rồi merge.
- Trước khi nộp, cả hai lệnh phải đạt (với `PLAYWRIGHT_BROWSERS_PATH` đã đặt):

```bash
node tools/build.mjs <slug>
npx playwright test -g "<slug>"
```

## 5. Báo cáo cuối task

Theo `docs/STANDARDS.md` mục 8: trạng thái `DONE` / `DONE_WITH_CONCERNS` / `NEEDS_ESCALATION`; bảng S-xx → đã làm / chưa làm + lý do; dung lượng sau build; **nguyên văn output của hai lệnh kiểm tra ở mục 4**; các số bị ẩn vì thiếu nguồn; điều cần người kiểm tay (fps, font trên máy thật).
