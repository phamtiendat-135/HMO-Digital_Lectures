# Tóm tắt bài và video mở rộng — thiết kế (PR 1)

## Mục đích

Thầy Đạt muốn (13/12/2026): (1) phần giới thiệu chung về kho học liệu cho sinh viên, cả tiếng Việt và tiếng Anh; (2) trong từng bài, tóm tắt kiến thức cốt lõi, kỹ năng cốt lõi và ứng dụng, "để ngoài bìa nếu có chỗ"; (3) chỗ để thầy đặt "related videos" YouTube cho sinh viên xem mở rộng.

## Cách làm đã chọn

- **Giới thiệu kho**: mục "Giới thiệu kho học liệu" / "About the library" ở cuối trang chủ (sau lưới bài), có link nhảy tới ngay dưới tiêu đề. Lưới bài vẫn ở trên cùng để sinh viên quay lại tìm bài nhanh. Ba khối: Mục tiêu, Cấu trúc bài, Cách sử dụng; thêm danh sách chủ đề, bấm vào thì lọc lưới theo chủ đề.
- **Tóm tắt**: trường `tomTat` trong `noidung/<slug>.json`. Bài không có màn bìa, nên "ngoài bìa" hiểu là thẻ bài trên trang chủ: mục gập "Tóm tắt bài" / "Overview". Trong bài: khối "Mục tiêu bài học" / "Learning goals" mở sẵn ở đầu khung giải thích, tự gập khi sang cảnh 2 (trừ khi người xem đã tự bấm mở/gập).
- **Video**: một file `video-lien-quan.json` ở gốc kho, theo slug tiếng Việt, bản `-en` dùng chung. Bài `fetch` file lúc chạy nên thầy sửa trên GitHub không cần build lại. Thẻ video là link ra YouTube (ảnh thu nhỏ từ i.ytimg.com), không nhúng trình phát. Khối luôn hiện khi trang chạy qua mạng: chưa có video hoặc tải lỗi thì ghi rõ một dòng (cập nhật 14/12: trước đây khối ẩn đi nên khó biết có lỗi). Thanh điều khiển có nút "Video (n)" chuyển sang chế độ tự học và cuộn tới khối video; điện thoại dựng đứng gập sẵn mục tiêu bài học. Mở bằng `file://` thì bỏ qua.

## Ràng buộc

- Nhãn và câu chữ viết theo văn giáo trình giản dị, không câu hỏi tu từ, không xưng "bạn" kiểu quảng cáo (góp ý của thầy Đạt 13/12/2026: "Học được gì?" nghe giống AI).

- Không thêm số khoa học mới trong tóm tắt; số nào có thì đã có trong bài và dòng nguồn.
- Chữ đưa vào DOM bằng `textContent`; link video chỉ nhận YouTube (kiểm bằng `lib/khung-video.js`, dùng chung cho bài và cho `build.mjs`).
- Không chọn video thay thầy: file video để trống.

## Cách đã cân nhắc và bỏ

- Nhúng trình phát YouTube trong bài: nặng, cần mạng, đặt cookie bên thứ ba.
- Danh sách video trong từng `noidung/<slug>.json`: mỗi lần thêm video phải build lại cả bài.
- Màn bìa riêng trước cảnh 1: thêm một bước bấm cho người đã học bài, và đổi hành vi trình chiếu.
