# Thêm video YouTube mở rộng cho một bài

Mỗi bài có khối **"Video mở rộng"** (bản tiếng Anh: "Related videos") nằm cuối khung giải thích, dưới câu hỏi tự kiểm tra. Khối này chỉ hiện khi bài có ít nhất một video. Video mở trên YouTube trong tab mới, không nhúng vào bài, nên bài vẫn nhẹ và chạy được khi không có mạng.

## Sửa ở đâu

Một file duy nhất ở gốc kho: `video-lien-quan.json`. Mỗi bài là một danh sách, gọi theo slug **bản tiếng Việt**; bản tiếng Anh (`<slug>-en`) dùng chung danh sách đó.

```json
{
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
2. Dán mục video vào trong `[ ]` của bài. Hai mục cách nhau bằng dấu phẩy; mục cuối không có dấu phẩy.
3. Commit. GitHub Pages cập nhật sau khoảng một phút; bài tự đọc danh sách mới, **không cần build lại**.

Nếu file sai cú pháp JSON, các bài vẫn chạy bình thường nhưng không hiện video nào; lần build sau (`node tools/build.mjs`) sẽ báo dòng sai. Có thể dán nội dung file vào một trang kiểm tra JSON trước khi commit.

## Chọn video

- Ưu tiên video của trường đại học, cơ quan khoa học (NOAA, NASA, UNESCO-IOC, Met Office...) hoặc giảng viên có tên tuổi.
- Ghi rõ đoạn cần xem trong `ghiChu` nếu video dài.
- Kiểm tra video còn công khai trước khi thêm; video bị gỡ sẽ hiện ảnh xám trên YouTube.
