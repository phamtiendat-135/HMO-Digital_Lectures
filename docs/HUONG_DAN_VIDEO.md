# Thêm video YouTube mở rộng: theo chủ đề và theo bài

Có hai chỗ hiện video, cùng lấy từ một file `video-lien-quan.json` ở gốc kho:

- **Theo chủ đề, trên trang chủ**: khối **"Video liên quan theo chủ đề"** (bản tiếng Anh: "Related videos by topic") ở cuối trang chủ, dưới danh sách bài; đầu trang có link nhảy xuống khối này. Mỗi chủ đề (Sóng biển, Thủy triều, Sóng thần, Âm học biển, Bão) có một ô riêng; chủ đề chưa có video thì ô ghi "Chưa có video cho chủ đề này."
- **Theo bài, trong từng bài**: khối **"Video mở rộng"** (bản tiếng Anh: "Related videos") cuối khung giải thích, dưới câu hỏi tự kiểm tra. Bài chưa có video thì khối ghi "Chưa có video mở rộng cho bài này."

Video mở trên YouTube trong tab mới, không nhúng vào bài, nên bài vẫn nhẹ và chạy được khi không có mạng.

## Sửa ở đâu

Mục `chuDe`: mỗi chủ đề là một danh sách, gọi đúng tên chủ đề tiếng Việt như trên. Mục `video`: mỗi bài là một danh sách, gọi theo slug **bản tiếng Việt**; bản tiếng Anh (`<slug>-en`) dùng chung danh sách đó.

```json
{
  "chuDe": {
    "Thủy triều": [
      {
        "url": "https://www.youtube.com/watch?v=XXXXXXXXXXX",
        "tieuDe": "Tên video, như trên YouTube",
        "ngonNgu": "en",
        "ghiChu": "Giới thiệu chung về thủy triều"
      }
    ]
  },
  "video": {
    "kenh-sofar": [
      {
        "url": "https://www.youtube.com/watch?v=XXXXXXXXXXX&t=95",
        "tieuDe": "Tên video, như trên YouTube",
        "ngonNgu": "en",
        "ghiChu": "Xem từ phút 1:35, đoạn về tia âm"
      }
    ]
  }
}
```

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `url` | có | Link YouTube bất kỳ dạng nào: `youtube.com/watch?v=`, `youtu.be/`, `/shorts/`, `/embed/`. Có `t=` thì video mở đúng giây đó. Link không phải YouTube bị bỏ qua. |
| `tieuDe` | có | Tên hiện trên thẻ video. |
| `ngonNgu` | nên có | `"vi"` hoặc `"en"`; thẻ ghi "Tiếng Việt" / "Tiếng Anh". |
| `ghiChu` | không | Một câu ngắn: xem đoạn nào, vì sao nên xem. |

## Cách sửa nhanh trên GitHub

1. Mở `video-lien-quan.json` trên nhánh xuất bản, bấm biểu tượng bút chì.
2. Dán mục video vào trong `[ ]` của chủ đề (mục `chuDe`) hoặc của bài (mục `video`). Hai mục cách nhau bằng dấu phẩy; mục cuối không có dấu phẩy.
3. Commit. GitHub Pages cập nhật sau khoảng một phút; bài tự đọc danh sách mới, **không cần build lại**.

Nếu file sai cú pháp JSON, các bài vẫn chạy bình thường nhưng không hiện video nào; lần build sau (`node tools/build.mjs`) sẽ báo dòng sai. Có thể dán nội dung file vào một trang kiểm tra JSON trước khi commit.

## Chọn video

- Ưu tiên video của trường đại học, cơ quan khoa học (NOAA, NASA, UNESCO-IOC, Met Office...) hoặc giảng viên có tên tuổi.
- Ghi rõ đoạn cần xem trong `ghiChu` nếu video dài.
- Kiểm tra video còn công khai trước khi thêm; video bị gỡ sẽ hiện ảnh xám trên YouTube.
