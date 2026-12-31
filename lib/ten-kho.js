// Tên kho, người phát triển, chủ bản quyền, tên đơn vị và logo: khai ở MỘT nơi, dùng cho dòng trên cùng của trang chủ
// và mọi bài, tên thẻ trình duyệt, dòng bản quyền và trang quản lý bình luận. Sửa ở đây rồi chạy
//   node tools/build.mjs && node tools/trang-chu.mjs
// Kho đang là dự án cá nhân của TS. Phạm Tiến Đạt nên donVi và logo để rỗng: không hiện tên Khoa, tên Trường, logo HMO.
// Muốn hiện lại ở đầu trang chủ: điền donVi (hai dòng thì ngăn bằng <br>) và đặt logo thành 'assets/logo-hmo.webp' (tệp vẫn giữ trong kho).
export const TEN_KHO = {
  vi: { ten: 'Kho học liệu số Hải dương học', phatTrien: 'Phát triển bởi TS. Phạm Tiến Đạt', chuBanQuyen: 'Phạm Tiến Đạt', donVi: '' },
  en: { ten: 'Oceanography Digital Learning Library', phatTrien: 'Developed by Dr. Pham Tien Dat', chuBanQuyen: 'Pham Tien Dat', donVi: '' },
};
export const NAM_BAN_QUYEN = 2026;
export const LOGO = { tep: '', rong: 480, cao: 299, moTa: 'Logo HMO' };
