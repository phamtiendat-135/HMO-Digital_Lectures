// Nhiệt độ, độ muối, mật độ theo độ sâu, HDHDC · Bài 3: thả máy đo → ba lớp nước → lớp trộn theo mùa → từ xích đạo lên vĩ độ cao
// → độ muối theo độ sâu → nhiệt độ hay độ muối làm nước nặng thêm → độ ổn định → bão Ketsana khuấy qua nhảy mật độ.
// Một canvas 1440 × 1080; ve(t) là hàm thuần của t, điều khiển và mức nhãn. Kịch bản: specs/phan-tang-nuoc-bien.md.
// Bản tiếng Anh dùng chung mã: noidung có ngonNgu = 'en' thì ng(vi, en) chọn chuỗi tiếng Anh.
import { W, H, TOP, SRC_Y, C, F, ST, ng, coChu, dayDu, toiGian, rrect, dongChu } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { canh1, canh2, canh3, canh4 } from './canh-1-4.js';
import { canh5, canh6, canh7, canh8 } from './canh-5-8.js';

const CANH = [
  { id: 'tha-may', batDau: 0, ketThuc: 20, ten: ng('Thả máy đo xuống Biển Đông', 'Lowering a probe into the East Vietnam Sea'), ve: canh1 },
  { id: 'ba-lop', batDau: 20, ketThuc: 42, ten: ng('Ba lớp nước theo nhiệt độ', 'Three layers by temperature'), ve: canh2 },
  { id: 'lop-tron-theo-mua', lap: 8, ten: ng('Lớp trộn dày, mỏng theo mùa', 'The mixed layer through the seasons'), ve: canh3,
    dieuKhien: [{ id: 'thang', loai: 'truot', nhan: ng('Tháng', 'Month'), min: 1, max: 12, buoc: 1, giaTri: 5 }] },
  { id: 'vi-do', lap: 8, ten: ng('Đi từ xích đạo lên vĩ độ cao', 'From the equator to high latitudes'), ve: canh4,
    dieuKhien: [{ id: 'vi-do', loai: 'truot', nhan: ng('Vĩ độ', 'Latitude'), min: 1, max: 53, buoc: 2, giaTri: 51, donVi: '°N' }] },
  { id: 'do-muoi', batDau: 42, ketThuc: 68, ten: ng('Độ muối không tăng đều theo độ sâu', 'Salinity does not rise steadily with depth'), ve: canh5 },
  { id: 'mat-do', lap: 8, ten: ng('Nhiệt độ hay độ muối làm nước nặng thêm?', 'Temperature or salinity: which adds weight?'), ve: canh6,
    dieuKhien: [{ id: 'doi', loai: 'chon', nhan: ng('Cho thay đổi', 'Let change'), giaTri: 'ca-hai', luaChon: [
      { giaTri: 'ca-hai', nhan: ng('Cả hai', 'Both') }, { giaTri: 'nhiet', nhan: ng('Chỉ nhiệt độ', 'Temperature only') }, { giaTri: 'muoi', nhan: ng('Chỉ độ muối', 'Salinity only') }, { giaTri: 'ap-suat', nhan: ng('Kể cả áp suất', 'With pressure') }] }] },
  { id: 'do-on-dinh', lap: 15, ten: ng('Đẩy hạt nước xuống thêm 10 m rồi thả ra', 'Push a water parcel 10 m down and let go'), ve: canh7,
    dieuKhien: [{ id: 'kieu', loai: 'chon', nhan: ng('Cách xếp lớp', 'Layering'), giaTri: 'that', luaChon: [{ giaTri: 'that', nhan: ng('Số đo thật', 'Real data') }, { giaTri: 'ba-kieu', nhan: ng('Ba kiểu xếp lớp', 'Three kinds') }] }] },
  { id: 'bao-ketsana', lap: 14, ten: ng('Khi bão khuấy qua nhảy mật độ', 'When a typhoon stirs the pycnocline'), ve: canh8,
    dieuKhien: [{ id: 'phao', loai: 'chon', nhan: ng('Phao Argo', 'Argo float'), giaTri: 4, luaChon: [{ giaTri: 4, nhan: ng('Phía nam', 'South') }, ...[0, 1, 2, 3].map((i) => ({ giaTri: i, nhan: ng(`Bắc ${i + 1}`, `North ${i + 1}`) }))] }] },
];
const THOI_LUONG = 68;
const DK = { thang: 5, viDo: 51, doi: 'ca-hai', kieu: 'that', phao: 4 };
const TEN_DK = { thang: 'thang', 'vi-do': 'viDo', doi: 'doi', kieu: 'kieu', phao: 'phao' };

const NGUON = ng('Nguồn: bài giảng HDHDC Bài 3 (Phạm Tiến Đạt); Argo, doi:10.17882/42182; TEOS-10; ERA5; JMA; Price (1981); Qu và nnk. (2000); Natural Earth',
  'Sources: lecture 3 by Pham Tien Dat; Argo, doi:10.17882/42182; TEOS-10; ERA5; JMA; Price (1981); Qu et al. (2000); Natural Earth');
const GHI_CHU = {
  'tha-may': ng('Phao Argo 2902745, 18/6/2018, 12,9°N, 115,1°E. Phao đo khi tự nổi lên; tàu và máy đo vẽ minh họa. Thước độ sâu giãn ở lớp trên.', 'Argo float 2902745, 18 June 2018, 12.9°N 115.1°E. The float measured on its way up; ship and probe are illustrative. Depth scale stretched near the top.'),
  'ba-lop': ng('Phao Argo 2902745, 18/6/2018. Đáy lớp trộn: lạnh hơn mức 10 m 0,2 °C. Thước độ sâu giãn ở lớp trên.', 'Argo float 2902745, 18 June 2018. Mixed layer base: 0.2 °C colder than at 10 m. Depth scale stretched near the top.'),
  'lop-tron-theo-mua': ng('Trung vị 2.816 profile Argo, 2006–2022, vùng 17–21°N, 112–118°E. Gió 10 m: ERA5, 2012–2021. Từng ngày có thể khác nhiều.', 'Medians of 2,816 Argo profiles, 2006–2022, 17–21°N, 112–118°E. Wind at 10 m: ERA5, 2012–2021. Single days can differ a lot.'),
  'vi-do': ng('914 profile Argo, 170°E–170°W, từ năm 2010, trung bình theo dải 2° vĩ độ. Thước độ sâu giãn ở lớp trên.', '914 Argo profiles, 170°E–170°W, since 2010, averaged in 2° latitude bands. Depth scale stretched near the top.'),
  'do-muoi': ng('Argo, 18,5–21,5°N, trung vị theo từng độ kinh. Nước muối cao qua eo Luzon: Qu và nnk. (2000), doi:10.1029/1999JC900323.', 'Argo, 18.5–21.5°N, median for each degree of longitude. Salty water through the strait: Qu et al. (2000), doi:10.1029/1999JC900323.'),
  'mat-do': ng('σ₀: mật độ ở áp suất mặt biển trừ 1.000. Phao Argo 2902745 và trung bình 50–52°N. Hai phần góp cộng lại có thể lệch 100% khoảng 1%.', 'σ₀: density at surface pressure minus 1,000. Argo float 2902745 and the 50–52°N mean. The two shares can miss 100% by about 1%.'),
  'do-on-dinh': ng('Tính theo σ₀ từ phao Argo 2902745, bỏ qua ma sát, Δσ₀ tính bằng kg/m³. Tính ở áp suất tại chỗ thì lớp sâu là 48 phút.', 'From σ₀ of Argo float 2902745, no friction, Δσ₀ in kg/m³. At local pressure the deep-layer period is 48 minutes.'),
  'bao-ketsana': ng('Đường đi bão: JMA, qua Digital Typhoon, giờ UTC. Phao Argo; hai lần đo cách nhau 4–8 ngày nên có lẫn ảnh hưởng của dòng chảy và sóng nội.', 'Track: JMA via Digital Typhoon, UTC. Argo floats; the two profiles are 4–8 days apart, so currents and internal waves also play a part.'),
};

let cv = null, ctx = null, dpr = 1;
function veKhung(c, i) {
  c.fillStyle = C.navy; c.fillRect(0, 0, W, 80); c.fillStyle = C.orange; c.fillRect(0, 80, W, 6);
  if (coChu()) {
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#fff';
    if (toiGian()) dongChu(c, CANH[i].ten, 28, 62, 60, { w: 700, color: '#fff', maxW: W - 56 });
    else {
      const chip = ng('Cảnh ', 'Scene ') + (i + 1) + ' / ' + CANH.length; c.font = F(30, 600); const cw = c.measureText(chip).width + 30;
      dongChu(c, CANH[i].ten, 32, 56, 44, { w: 700, color: '#fff', maxW: W - cw - 90 });
      rrect(c, W - 28 - cw, 17, cw, 46, 23); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.stroke();
      c.font = F(30, 600); c.fillStyle = '#fff'; c.fillText(chip, W - 28 - cw + 15, 50);
    }
  }
  c.fillStyle = '#fff'; c.fillRect(0, SRC_Y, W, H - SRC_Y); c.fillStyle = '#DCE5EF'; c.fillRect(0, SRC_Y, W, 1);
  if (dayDu()) {
    dongChu(c, GHI_CHU[CANH[i].id], W / 2, SRC_Y + 42, 24, { align: 'center', color: C.slate, maxW: W - 40 });
    dongChu(c, NGUON, W / 2, SRC_Y + 88, 22, { align: 'center', it: true, color: C.slate, maxW: W - 40 });
  }
}
function ve(t, idCanh) {
  let i = CANH.findIndex((k) => k.id === idCanh); if (i < 0) i = 0;
  const c = ctx;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H);
  c.setLineDash([]); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.save(); c.beginPath(); c.rect(0, TOP, W, SRC_Y - TOP); c.clip();
  CANH[i].ve(c, t, DK);
  c.restore();
  veKhung(c, i);
}

HMO.dangKy({
  canh: CANH.map(({ id, batDau, ketThuc, lap, dieuKhien }) => (lap != null ? { id, lap, dieuKhien } : { id, batDau, ketThuc })),
  thoiLuong: THOI_LUONG,
  khoiTao(sanKhau, mt) {
    dpr = mt.dpr; ST.giam = !!mt.giamChuyenDong;
    cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx = cv.getContext('2d');
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', ((window.HMO_NOIDUNG || {}).ten || '') + ng('. Hoạt hình: máy đo thả xuống Biển Đông vẽ ra nhiệt độ, độ muối, mật độ theo độ sâu; lớp trộn theo mùa; độ ổn định; bão Ketsana khuấy qua nhảy mật độ',
      '. Animation: a probe lowered into the East Vietnam Sea traces temperature, salinity and density with depth; the mixed layer through the seasons; stability; typhoon Ketsana stirring the pycnocline'));
    sanKhau.append(cv);
    if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Lực ạ'))).then(() => HMO.yeuCauVe(), () => {});
  },
  ve,
  datNhan(muc) { ST.muc = muc; },
  khiDoi(id, v) { const k = TEN_DK[id]; if (k) DK[k] = typeof DK[k] === 'number' ? +v : v; },
  huy() { cv.remove(); },
});
