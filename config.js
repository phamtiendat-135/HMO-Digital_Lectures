// Cấu hình dùng chung, được nhúng vào mọi animation lúc build.
export default {
  // URL Web App của Apps Script (xem docs/HUONG_DAN_SO_DIEM.md). Để rỗng: không gửi điểm.
  soDiemUrl: '',
  // Đường dẫn từ animations/<slug>/ về trang chủ kho.
  khoUrl: '../../',
  // Đánh giá và bình luận dưới mỗi bài (xem docs/HUONG_DAN_BINH_LUAN.md). Để rỗng: không hiện khối bình luận.
  // supabaseKey là khóa CÔNG KHAI (publishable / anon). Không bao giờ dán khóa bí mật (secret / service_role) vào đây.
  phanHoi: {
    supabaseUrl: 'https://trgmshigthahtcdqamte.supabase.co',
    supabaseKey: 'sb_publishable_2TO-srQxGYGp9Nu9btRSYg_vQKvNrbO',
    dangNhapGoogle: true, // đăng nhập bằng tài khoản Google (Supabase → Authentication → Providers → Google)
    dangNhapEmail: false, // link đăng nhập qua email: chỉ bật khi Supabase đã có hộp thư gửi đi riêng (SMTP)
  },
};
