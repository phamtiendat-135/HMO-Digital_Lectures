# 05. GitHub, duyệt và xuất bản

## Kho và trang web

- Kho: `github.com/phamtiendat-135/HMO-Digital_Lectures` (công khai, giấy phép nội dung CC BY-NC-SA 4.0, xem `LICENSE`).
- Trang web: `https://phamtiendat-135.github.io/HMO-Digital_Lectures/`.
- **Nhánh xuất bản: `claude/relaxed-meitner-q01202`.** GitHub Pages lấy trang từ nhánh này; nhánh `main` hiện là bản cũ. Mọi PR bài giảng mở vào nhánh xuất bản, không vào `main` (cho tới khi Khoa chuyển nhánh xuất bản; khi đó sửa dòng này).

## Ai được làm gì

| Người | Cách đóng góp |
|---|---|
| Thầy cô chỉ muốn có bài | Gửi phiếu (Issue "Yêu cầu animation bài giảng" trên kho, hoặc Google Sheet phiếu yêu cầu của Khoa). Người quản lý kho dựng và gửi lại để duyệt. |
| Thầy cô tự làm, có quyền ghi | Chủ kho mời làm cộng tác viên (Settings → Collaborators). Làm trên nhánh riêng, mở PR. |
| Thầy cô tự làm, chưa có quyền ghi | Fork kho về tài khoản mình, làm trên fork, mở PR từ fork vào nhánh xuất bản. |
| Thầy cô muốn dùng riêng | Không cần GitHub: dùng chế độ một file HTML (`06-che-do-khong-repo.md`). |

## Quy trình một PR

1. **Nhánh mới cho mỗi việc**, tên có chủ đề và mốc thời gian, ví dụ `claude/ekman-sua-hinh-1797267015` hoặc `<tên>/van-chuyen-ekman`. Không sửa thẳng trên nhánh xuất bản.
2. **Commit** từng phần có nghĩa (dựng bài, bản tiếng Anh, ảnh bìa). Thông điệp commit tiếng Việt, nói việc đã làm.
3. **Mở PR nháp (draft)** vào `claude/relaxed-meitner-q01202`. Mô tả PR gồm: Trước / Sau (người xem thấy gì khác), danh sách cảnh, các số cần nguồn còn mở, ảnh chụp cảnh (từ `xem-canh/<slug>/tong-hop.png`), file `animations/<slug>/index.html` để tải về xem.
4. **Máy kiểm tra trên PR**: GitHub Action "Quét từ cấm" phải đạt. Lỗi thì sửa nội dung rồi đẩy lại.
5. **Giảng viên phụ trách xem và trả lời**: góp ý thì sửa trên cùng nhánh; đồng ý thì viết "Duyệt".
6. **Trước khi gộp**: sửa dòng của bài trong `audit/STATUS.md` thành `approved`, ghi ngày và người duyệt. Nhãn "Bản thử" trên trang chủ chỉ mất khi dòng này là `approved` hoặc `published`. Chạy lại `node tools/trang-chu.mjs`.
7. **Gộp kiểu squash** (một commit cho cả PR). Không ép đẩy (force-push) nhánh đã gộp; cần sửa tiếp thì mở nhánh mới.
8. **Kiểm trang thật**: đợi GitHub Pages chạy xong (thường 1–2 phút, xem tab Actions → "pages build and deployment"), mở trang chủ, kiểm thẻ bài mới đúng chủ đề, đúng ảnh bìa, không còn "Bản thử"; mở bài, chạy hết các cảnh, thử nút VI/EN và nút Video.

## Lỗi hay gặp

| Hiện tượng | Nguyên nhân và cách xử lý |
|---|---|
| Đã gộp mà trang không đổi | PR gộp nhầm vào `main`; mở PR mới vào nhánh xuất bản. Hoặc Pages chưa chạy xong, đợi thêm. |
| Bài hiện "Bản thử" | `audit/STATUS.md` chưa ghi `approved`, hoặc chưa chạy `tools/trang-chu.mjs`. |
| Bài xếp vào chủ đề "Khác" | Tên, thẻ (`tags`) không khớp quy tắc chủ đề trong `tools/trang-chu.mjs` (mảng `QUY_TAC`). Thêm thẻ đúng, hoặc thêm chủ đề mới vào `QUY_TAC`. |
| Ảnh bìa là hình giữ chỗ | Chưa có `assets/thumb-ai/<slug>.webp`, hoặc tên file sai slug. |
| Đẩy nhánh bị từ chối | Nhánh đã gộp hoặc có commit mới trên máy chủ. Lấy về và gộp (`git pull`), hoặc mở nhánh mới; không ép đẩy. |

## Thông tin không đưa lên kho công khai

Không đưa lên kho: mã số, họ tên, điểm của sinh viên; khóa bí mật, mật khẩu; tài liệu chưa công bố của Khoa. Khóa `publishable` của Supabase trong `config.js` là khóa công khai, được phép.
