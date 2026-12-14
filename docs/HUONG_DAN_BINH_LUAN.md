# Đánh giá và bình luận dưới mỗi bài

Mỗi bài (cả bản tiếng Việt và tiếng Anh) có khối **Đánh giá và bình luận** ở cuối phần Tự học:

- Nút **Thích / Không thích**: mỗi tài khoản một lần mỗi bài, bấm lại để bỏ, bấm nút kia để đổi. Ai cũng thấy tổng số.
- **Bình luận**: phải đăng nhập bằng tài khoản Google.
  - Email đuôi `hus.edu.vn` (bảng `mien_trong_truong`): bình luận hiện ngay, có nhãn **HUS**.
  - Tài khoản khác (sinh viên quốc tế, đồng nghiệp): bình luận chờ giảng viên duyệt rồi mới hiện.
  - Mỗi tài khoản gửi tối đa 5 bình luận trong 10 phút; tự xóa được bình luận của mình.
- Bản tiếng Việt và tiếng Anh của cùng một bài dùng chung bình luận và đánh giá (mã bài bỏ đuôi `-en`); giao diện theo ngôn ngữ của bài.
- Trang quản lý: `https://phamtiendat-135.github.io/HMO-Digital_Lectures/quan-ly/` (duyệt, ẩn, hiện lại, xóa bình luận; thống kê thích / không thích tách **trong trường** và **ngoài trường**; tải CSV mở bằng Excel).

## Cách chạy

| Thành phần | Tệp |
|---|---|
| Bảng dữ liệu, phân quyền, hàm quản trị | `supabase/phan-hoi.sql` (dán vào Supabase → SQL Editor) |
| Khối bình luận trong bài | `lib/phan-hoi/phan-hoi.js` → build ra `assets/phan-hoi.js` |
| Trang quản lý | `quan-ly/index.html` + `lib/phan-hoi/quan-ly.js` → `assets/quan-ly.js` |
| Cấu hình | `config.js` → `phanHoi` |

- Bộ khung (`lib/khung.js`) chỉ tải `assets/phan-hoi.js` khi khối bình luận sắp hiện trên màn hình. Bài vẫn nhẹ như cũ (thêm khoảng 2 KB), chạy offline (mở tệp trực tiếp) và chế độ Trình chiếu không bị ảnh hưởng.
- `config.js` để trống `supabaseUrl` hoặc `supabaseKey` thì khối bình luận không hiện.
- Sửa `config.js` hay `lib/phan-hoi/` thì chạy lại `node tools/build.mjs`.

## Thiết lập (một lần)

Thứ tự: tạo dự án Supabase → tạo mã đăng nhập Google → khai báo trong Supabase → chạy SQL → điền `config.js`.

### 1. Dự án Supabase

1. Đăng nhập https://supabase.com, **New project**: tên `hmo-binh-luan`, vùng **Southeast Asia (Singapore)**, gói **Free**. Mật khẩu cơ sở dữ liệu: thầy tự giữ, không gửi cho ai.
2. Ghi lại **Project URL**, dạng `https://abcdefgh.supabase.co`. Phần `abcdefgh` là mã dự án.

### 2. Mã đăng nhập Google (Google Cloud Console)

1. https://console.cloud.google.com → tạo dự án mới, tên `HMO Kho hoc lieu`.
2. **Google Auth Platform** → **Get started**:
   - App name: `Kho học liệu số HMO`; User support email: email của thầy.
   - Audience: **External**; Contact email: email của thầy → **Create**.
3. **Audience** → **Publish app** (chuyển sang *In production*) để mọi tài khoản Google đăng nhập được. Ứng dụng chỉ xin tên và email nên không phải gửi Google xét duyệt.
4. **Clients** → **Create client** → loại **Web application**:
   - Authorized JavaScript origins: `https://phamtiendat-135.github.io`
   - Authorized redirect URIs: `https://<mã dự án>.supabase.co/auth/v1/callback`
   - **Create** → chép **Client ID** và **Client secret**.

### 3. Khai báo trong Supabase

1. **Authentication → Sign In / Providers → Google** → bật, dán Client ID và Client secret → **Save**. Client secret chỉ dán ở đây, không gửi cho ai và không đưa vào repo.
2. **Authentication → URL Configuration**:
   - Site URL: `https://phamtiendat-135.github.io/HMO-Digital_Lectures/`
   - Redirect URLs → **Add URL**: `https://phamtiendat-135.github.io/HMO-Digital_Lectures/**`

### 4. Chạy SQL và thêm quản trị viên

1. **SQL Editor → New query** → dán toàn bộ `supabase/phan-hoi.sql` → **Run**.
2. Chạy thêm (thay bằng email Google thầy dùng để quản lý, chữ thường):

   ```sql
   insert into public.quan_tri (email) values ('email-cua-thay@hus.edu.vn') on conflict do nothing;
   ```

3. Thêm đuôi email khác được coi là "trong trường" (nếu cần), ví dụ:

   ```sql
   insert into public.mien_trong_truong (mien) values ('vnu.edu.vn') on conflict do nothing;
   ```

### 5. Điền khóa công khai

**Project Settings → API Keys** → chép **Publishable key** (`sb_publishable_…`; dự án cũ: khóa `anon`). Điền vào `config.js`:

```js
phanHoi: {
  supabaseUrl: 'https://<mã dự án>.supabase.co',
  supabaseKey: 'sb_publishable_…',
  dangNhapGoogle: true,
  dangNhapEmail: false,
},
```

rồi `node tools/build.mjs`, commit, đẩy lên nhánh trang web.

Khóa publishable được phép nằm trong trang web; mọi giới hạn quyền nằm ở máy chủ (RLS trong `phan-hoi.sql`). **Không bao giờ** đưa khóa **secret / service_role** hay mật khẩu cơ sở dữ liệu vào repo.

## Cần biết khi vận hành

- **Dữ liệu cá nhân:** hệ thống lưu email, tên hiển thị và nội dung bình luận của người dùng trên Supabase (máy chủ Singapore). Trang công khai chỉ hiện tên hiển thị và nội dung; email chỉ quản trị viên thấy. Đối chiếu với quy định dữ liệu của Trường trước khi mở cho sinh viên.
- **Dự án miễn phí tự tạm dừng sau 7 ngày không có truy cập** (ví dụ kỳ nghỉ Tết). Khi đó khối bình luận báo không kết nối được; vào Supabase bấm **Restore project**, dữ liệu vẫn còn.
- Màn hình chọn tài khoản Google ghi "tiếp tục tới `<mã dự án>.supabase.co`": đây là địa chỉ máy chủ đăng nhập, không phải lỗi.
- Nếu tài khoản `@hus.edu.vn` là Google Workspace do Trường quản lý, quản trị viên Workspace có thể chặn ứng dụng bên ngoài. Thử đăng nhập bằng một tài khoản sinh viên trước khi giới thiệu cho cả lớp.
- **Link đăng nhập qua email** (`dangNhapEmail: true`) chỉ dùng được khi Supabase có hộp thư gửi đi riêng (Authentication → SMTP Settings). Hộp thư mặc định của Supabase chỉ gửi tới thành viên dự án, tối đa 2 email mỗi giờ.

## Kiểm tra quyền

`supabase/phan-hoi.sql` đã được thử trên PostgreSQL (PGlite) với 38 tình huống: khách chưa đăng nhập không ghi được; không tự đặt trạng thái "hiện", không mạo danh người khác, không đọc bảng đánh giá và email trực tiếp; email chưa xác nhận bị coi là ngoài trường; chỉ quản trị viên gọi được các hàm `qt_*`; chạy lại tệp SQL nhiều lần không mất dữ liệu.
