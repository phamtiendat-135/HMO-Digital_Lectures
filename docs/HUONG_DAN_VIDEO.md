# Thêm video hiện tượng thực tế vào từng bài

Mỗi bài có khối **"Video hiện tượng thực tế"** (bản tiếng Anh: "Real-world videos"), nằm ngay dưới phần **Tóm tắt bài**, trên phần giải thích từng cảnh. Mỗi bài nên có 1–2 video quay hiện tượng ngoài thực tế, ví dụ sóng vỡ ở bãi biển, sóng thần tràn vào bờ, triều cường.

Sinh viên bấm vào ảnh bìa thì video phát ngay trong bài (animation tự dừng). Dưới mỗi video có link "Mở trên YouTube". Bài chưa có video thì khối ghi "Chưa có video thực tế cho bài này."

Video lấy từ file `video-lien-quan.json` ở gốc kho; bài đọc file này lúc mở, nên sửa file là xong, không cần build lại. Khi mở bài bằng file:// (không qua web) thì khối video không hiện.

## Sửa ở đâu

Mục `video`: mỗi bài là một danh sách, gọi theo slug **bản tiếng Việt**; bản tiếng Anh (`<slug>-en`) dùng chung danh sách đó.

```json
{
  "video": {
    "bien-dang-song-vo": [
      {
        "url": "https://www.youtube.com/watch?v=XXXXXXXXXXX&t=95",
        "tieuDe": "Tên video, như trên YouTube",
        "ngonNgu": "en",
        "ghiChu": "Từ phút 1:35: sóng cuộn vỡ ở bãi dốc"
      }
    ]
  }
}
```

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `url` | có | Link YouTube bất kỳ dạng nào: `youtube.com/watch?v=`, `youtu.be/`, `/shorts/`, `/embed/`. Có `t=` thì video phát từ đúng giây đó. Link không phải YouTube bị bỏ qua. |
| `tieuDe` | có | Tên hiện dưới video. |
| `ngonNgu` | nên có | `"vi"` hoặc `"en"`; dưới video ghi "Tiếng Việt" / "Tiếng Anh". |
| `ghiChu` | không | Một câu ngắn: xem đoạn nào, thấy hiện tượng gì. |

## Cách sửa nhanh trên GitHub

1. Mở `video-lien-quan.json` trên nhánh xuất bản, bấm biểu tượng bút chì.
2. Dán mục video vào trong `[ ]` của bài. Hai mục cách nhau bằng dấu phẩy; mục cuối không có dấu phẩy.
3. Commit. GitHub Pages cập nhật sau khoảng một phút.

Nếu file sai cú pháp JSON, các bài vẫn chạy bình thường nhưng không hiện video nào; lần build sau (`node tools/build.mjs`) sẽ báo dòng sai.

## Chọn video

- Video quay hiện tượng thật, đúng với nội dung bài, không phải bài giảng hay hoạt hình khác.
- Ưu tiên nguồn có uy tín: trường đại học, cơ quan khoa học (NOAA, NASA, UNESCO-IOC, Met Office...), đài truyền hình lớn.
- Video phải cho phép nhúng; nếu chủ kênh tắt nhúng, trình phát báo lỗi và sinh viên dùng link "Mở trên YouTube".
- Kiểm tra video còn công khai trước khi thêm.
