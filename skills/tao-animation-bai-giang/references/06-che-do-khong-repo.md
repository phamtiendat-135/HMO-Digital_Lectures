# 06. Chế độ một file HTML (không dùng kho)

Dùng khi giảng viên chỉ có Claude (ứng dụng claude.ai, không kết nối GitHub) và muốn một animation cho lớp mình. Kết quả là **một file `.html` tự chứa**: mở bằng trình duyệt, chạy được khi không có mạng, chiếu trên lớp hoặc gửi sinh viên qua Zalo, email, Google Drive.

## Khác chế độ kho ở chỗ nào

| | Chế độ kho | Chế độ một file |
|---|---|---|
| Bộ khung (nút phát, tua, toàn màn hình, Giải thích) | `lib/khung.js` có sẵn | Claude viết gọn trong file |
| Build, kiểm tra tự động | `tools/build.mjs`, `tu-cam.mjs`, `xem-canh.mjs` | Không có; Claude tự kiểm bằng mắt và theo checklist |
| Trang chủ, bình luận, video | Có | Không |
| Phù hợp | Bài dùng lâu dài, chia sẻ cả Khoa | Thử ý tưởng, dùng riêng một lớp |

## Các bước

1. **Phiếu và spec** giống hệt chế độ kho (`01-phieu-va-kich-ban.md`): 5 mục phiếu, spec 9 mục, Duyệt 1 trước khi viết mã.
2. **Viết file** `ten-bai.html` gồm một thẻ `<canvas>` 1440 × 1080 co giãn theo màn hình (giữ tỉ lệ 4:3), các nút Phát/Dừng, Cảnh trước/Cảnh sau, Toàn màn hình, và khung Giải thích dưới hình. Giữ các nguyên tắc của bộ khung: hàm `ve(t)` thuần, chữ đủ to (tiêu đề ≥ 44 px, chú thích ≥ 36 px trên khung 1440), màu HMO, nhãn không chồng nhau.
3. **Không tải gì từ mạng**: không thư viện CDN, không phông từ Google Fonts (dùng phông hệ thống `system-ui, "Segoe UI", Roboto, Arial`), không ảnh ngoài. Dữ liệu (đường bờ, trường gió) nhúng thẳng vào file. Giữ file dưới khoảng 500 KB.
4. **Quy tắc bản đồ và từ cấm** giữ nguyên (`03-du-lieu-that-ban-do.md`). Không có máy quét, nên trước khi gửi, Claude tự tìm trong file mọi tên gọi vùng biển và thuật ngữ bị cấm.
5. **Giao file**: trong claude.ai, Claude trả file dưới dạng artifact HTML hoặc file tải về. Giảng viên mở bằng Chrome hoặc Edge trên máy tính và trên điện thoại để duyệt.
6. **Đưa vào kho sau này**: nếu bài tốt, gửi file kèm spec cho người quản lý kho; bài sẽ được dựng lại theo bộ khung chung (Claude chuyển mã vẽ vào `src/<slug>/main.js`).

## Lời nhờ mẫu

```text
Tôi là giảng viên Khoa Khí tượng Thủy văn và Hải dương học. Hãy dùng skill tao-animation-bai-giang ở chế độ một file HTML.
Phiếu yêu cầu của tôi:
[dán 5 mục phiếu]
Trước tiên soạn kịch bản (spec) để tôi duyệt; chưa viết mã.
```
