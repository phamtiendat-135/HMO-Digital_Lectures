// Dòng chảy biển sâu (Hoàn lưu nhiệt – muối), HDHDC · Bài 7: dòng chảy biển sâu là gì → mật độ → ba cách làm nước mặt nặng thêm
// → vì sao gọi là hoàn lưu nhiệt – muối → xếp tầng ở Đại Tây Dương → băng chuyền đại dương → chậm hơn nghìn lần → vào Biển Đông.
// Một canvas 1440 × 1080; ve(t) là hàm thuần của t, điều khiển và mức nhãn. Kịch bản: specs/hoan-luu-nhiet-muoi.md.
// Bản tiếng Anh dùng chung mã: noidung có ngonNgu = 'en' thì ng(vi, en) chọn chuỗi tiếng Anh.
import { W, H, TOP, SRC_Y, C, F, ST, ng, coChu, dayDu, toiGian, rrect, dongChu } from './ve-chung.js';
import { canh1, canh2, canh3, canh4 } from './canh-1-4.js';
import { canh5, canh6, canh7, canh8 } from './canh-5-8.js';

const CANH = [
  { id: 'bien-sau', batDau: 0, ketThuc: 22, ten: ng('Dòng chảy biển sâu là gì?', 'What is a deep current?'), ve: canh1 },
  { id: 'mat-do', lap: 12, ten: ng('Mật độ: nhiệt độ và độ muối', 'Density: temperature and salinity'), ve: canh2,
    dieuKhien: [
      { id: 'nhiet-do', loai: 'truot', nhan: ng('Nhiệt độ', 'Temperature'), min: -1.8, max: 30, buoc: 0.1, giaTri: 2.5, donVi: '°C', thapPhan: 1 },
      { id: 'do-muoi', loai: 'truot', nhan: ng('Độ muối', 'Salinity'), min: 32, max: 37, buoc: 0.1, giaTri: 33.2, thapPhan: 1 }] },
  { id: 'ba-cach', batDau: 22, ketThuc: 44, ten: ng('Ba cách làm nước mặt nặng thêm', 'Three ways to make surface water heavier'), ve: canh3 },
  { id: 'ten-goi', batDau: 44, ketThuc: 70, ten: ng('Vì sao gọi là hoàn lưu nhiệt – muối?', 'Why “thermohaline”?'), ve: canh4 },
  { id: 'xep-tang', batDau: 70, ketThuc: 96, ten: ng('Nước chìm xếp tầng theo mật độ', 'Sinking water layers by density'), ve: canh5 },
  { id: 'bang-chuyen', batDau: 96, ketThuc: 122, ten: ng('Băng chuyền đại dương', 'The ocean conveyor'), ve: canh6 },
  { id: 'cham-nghin-lan', batDau: 122, ketThuc: 138, ten: ng('Chậm hơn một nghìn lần', 'A thousand times slower'), ve: canh7 },
  { id: 'bien-dong', batDau: 138, ketThuc: 162, ten: ng('Nước sâu vào Biển Đông', 'Deep water enters the East Vietnam Sea'), ve: canh8 },
];
const THOI_LUONG = 162;
const DK = { T: 2.5, S: 33.2 };

const NGUON = ng('Nguồn: bài giảng HDHDC Bài 7 (Phạm Tiến Đạt); Argo; Millero và Poisson (1981); McCarthy và nnk. (2015); Zhou và nnk. (2023); Natural Earth',
  'Sources: General Oceanography lecture 7 (Pham Tien Dat); Argo; Millero and Poisson (1981); McCarthy et al. (2015); Zhou et al. (2023); Natural Earth');
const GHI_CHU = {
  'bien-sau': ng('Nhiệt độ: phao Argo 2902696, Biển Đông, 22/9/2016. Tốc độ hạt nước vẽ minh họa, không theo tỉ lệ.', 'Temperature: Argo float 2902696, East Vietnam Sea, 22 Sept 2016. Particle speeds are illustrative, not to scale.'),
  'mat-do': ng('σ₀: mật độ ở áp suất mặt biển trừ 1.000 (kg/m³). Hai hình chung một thang màu. Bể nước: số đo Argo ở Biển Đông, giãn ở lớp trên.', 'σ₀ = density at surface pressure minus 1,000 (kg/m³); one colour scale for both. Tank: Argo data, East Vietnam Sea, stretched near the top.'),
  'ba-cach': ng('Cách 1: độ muối 34, từ 29,5 xuống 19,5 °C. Cách 2: ở −1,8 °C, độ muối từ 35 lên 36. Cách 3: ở 29,5 °C, thêm 1 độ muối.', '1: salinity 34, from 29.5 to 19.5 °C. 2: at −1.8 °C, salinity from 35 to 36. 3: at 29.5 °C, salinity up by 1.'),
  'ten-goi': ng('Bổ sung ngoài bài giảng: Warren (1983); Emile-Geay và nnk. (2003). Vị trí khối nước vẽ theo σ₀, không theo độ sâu.', 'Added to the lecture: Warren (1983); Emile-Geay et al. (2003). Parcels are placed by σ₀, not by depth.'),
  'xep-tang': ng('Đáy biển: Natural Earth. Các khối nước là sơ đồ theo bài giảng; chiều thẳng đứng phóng đại khoảng 1.400 lần.', 'Sea floor: Natural Earth. Water masses are schematic, after the lecture; vertical scale exaggerated about 1,400 times.'),
  'bang-chuyen': ng('Đường đi là sơ đồ. Nước sâu trồi lên nhờ gió quanh Nam Cực và xáo trộn: bổ sung ngoài bài giảng, Talley (2013).', 'Paths are schematic. Deep water rises thanks to winds around Antarctica and mixing: added to the lecture, Talley (2013).'),
  'cham-nghin-lan': ng('Gulf Stream 1,8 m/s; nước sâu 1,27 mm/s = 40.000 km trong 1.000 năm, số trung bình để hình dung.', 'Gulf Stream 1.8 m/s; deep water 1.27 mm/s = 40,000 km in 1,000 years, an average for illustration.'),
  'bien-dong': ng('Đáy biển: Natural Earth; ngưỡng eo Luzon và lưu lượng: Zhou và nnk. (2023). Chiều thẳng đứng phóng đại.', 'Sea floor: Natural Earth; Luzon sill and transport: Zhou et al. (2023). Vertical scale exaggerated.'),
};

let cv = null, ctx = null, dpr = 1;
function veKhung(c, i) {
  c.fillStyle = C.navy; c.fillRect(0, 0, W, 80); c.fillStyle = C.orange; c.fillRect(0, 80, W, 6);
  if (coChu()) {
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#fff';
    if (toiGian()) { c.font = F(60, 700); c.fillText(CANH[i].ten, 28, 62, W - 56); }
    else {
      const chip = ng('Cảnh ', 'Scene ') + (i + 1) + ' / ' + CANH.length; c.font = F(30, 600); const cw = c.measureText(chip).width + 30;
      c.font = F(44, 700); c.fillText(CANH[i].ten, 32, 56, W - cw - 90);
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
    cv.setAttribute('aria-label', ((window.HMO_NOIDUNG || {}).ten || '') + ng('. Hoạt hình: nước mặt lạnh đi và mặn lên thì chìm, xếp tầng ở Đại Tây Dương, lan theo băng chuyền đại dương và tràn qua eo Luzon vào Biển Đông',
      '. Animation: surface water cools and gets saltier, sinks, forms layers in the Atlantic, spreads along the ocean conveyor and spills through the Luzon Strait into the East Vietnam Sea'));
    sanKhau.append(cv);
    if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Lực ạ'))).then(() => HMO.yeuCauVe(), () => {});
  },
  ve,
  datNhan(muc) { ST.muc = muc; },
  khiDoi(id, v) { if (id === 'nhiet-do') DK.T = +v; else if (id === 'do-muoi') DK.S = +v; },
  huy() { cv.remove(); },
});
