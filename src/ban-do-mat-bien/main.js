// Bản đồ nhiệt độ, độ muối, mật độ mặt biển, HDHDC · Bài 3: nhiệt độ theo vĩ độ → theo mùa → hai bờ đại dương → chấm Argo thành bản đồ độ muối
// → mưa và bốc hơi → các cặp biển cùng vĩ độ → Biển Đông theo tháng → ghép thành mật độ.
// Một canvas 1440 × 1080; ve(t) là hàm thuần của t, điều khiển và mức nhãn. Kịch bản: specs/ban-do-mat-bien.md.
// Bản tiếng Anh dùng chung mã: noidung có ngonNgu = 'en' thì ng(vi, en) chọn chuỗi tiếng Anh.
import { W, H, TOP, SRC_Y, C, F, ST, ng, coChu, dayDu, toiGian, rrect, dongChu } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { datDpr } from './ban-do.js';
import { canh1, canh2, canh3, canh4 } from './canh-1-4.js';
import { canh5, canh6, canh7, canh8 } from './canh-5-8.js';

const truotThang = (id) => ({ id, loai: 'truot', nhan: ng('Tháng', 'Month'), min: 1, max: 12, buoc: 1, giaTri: 8 });
const CANH = [
  { id: 'nhiet-do', batDau: 0, ketThuc: 22, ten: ng('Mặt biển ấm nhất ở đâu?', 'Where is the sea surface warmest?'), ve: canh1 },
  { id: 'theo-mua', lap: 12, ten: ng('Mùa nào ấm, mùa nào lạnh?', 'Warm months and cold months'), ve: canh2,
    dieuKhien: [truotThang('thang-2'), { id: 'bien-do', loai: 'bat-tat', nhan: ng('Bản đồ biên độ năm', 'Map of annual range'), giaTri: false }] },
  { id: 'hai-bo', lap: 10, ten: ng('Cùng vĩ độ, hai bờ khác nhau', 'Same latitude, two different shores'), ve: canh3,
    dieuKhien: [{ id: 'bo', loai: 'chon', nhan: ng('Vĩ độ', 'Latitude'), giaTri: '20S', luaChon: [{ giaTri: '25N', nhan: '25°N' }, { giaTri: 'xd', nhan: ng('Xích đạo', 'Equator') }, { giaTri: '20S', nhan: '20°S' }] }] },
  { id: 'do-muoi', batDau: 22, ketThuc: 46, ten: ng('Mặt biển mặn nhất ở đâu?', 'Where is the sea surface saltiest?'), ve: canh4 },
  { id: 'mua-boc-hoi', lap: 8, ten: ng('Mưa và bốc hơi quyết định độ muối', 'Rain and evaporation set the salinity'), ve: canh5,
    dieuKhien: [{ id: 'vi-5', loai: 'truot', nhan: ng('Vĩ độ (số âm: bán cầu Nam)', 'Latitude (negative: southern)'), min: -60, max: 60, buoc: 2.5, giaTri: 7.5, thapPhan: 1, donVi: '°' }] },
  { id: 'hai-cap-bien', lap: 8, ten: ng('Cùng vĩ độ mà mặn nhạt khác nhau', 'Same latitude, different salinity'), ve: canh6,
    dieuKhien: [{ id: 'cap', loai: 'chon', nhan: ng('Cặp biển', 'Pair of seas'), giaTri: 'ap', luaChon: [{ giaTri: 'ap', nhan: ng('Ả Rập và Bengal', 'Arabian Sea, Bengal') }, { giaTri: 'bac', nhan: ng('Bắc Đại Tây Dương và Bắc Thái Bình Dương', 'North Atlantic, North Pacific') }, { giaTri: 'kin', nhan: ng('Địa Trung Hải và Biển Đen', 'Mediterranean, Black Sea') }] }] },
  { id: 'bien-dong', lap: 12, ten: ng('Biển Đông trong bản đồ chung', 'The East Vietnam Sea on the map'), ve: canh7,
    dieuKhien: [truotThang('thang-7'), { id: 'lop', loai: 'chon', nhan: ng('Lớp bản đồ', 'Map layer'), giaTri: 'nhiet', luaChon: [{ giaTri: 'nhiet', nhan: ng('Nhiệt độ', 'Temperature') }, { giaTri: 'muoi', nhan: ng('Độ muối', 'Salinity') }] }] },
  { id: 'mat-do', lap: 10, ten: ng('Nước mặt nặng nhất ở đâu?', 'Where is surface water heaviest?'), ve: canh8,
    dieuKhien: [{ id: 'doi-8', loai: 'chon', nhan: ng('Cho thay đổi', 'Let change'), giaTri: 'ca-hai', luaChon: [{ giaTri: 'ca-hai', nhan: ng('Cả hai', 'Both') }, { giaTri: 'nhiet', nhan: ng('Chỉ nhiệt độ', 'Temperature only') }, { giaTri: 'muoi', nhan: ng('Chỉ độ muối', 'Salinity only') }] }] },
];
const THOI_LUONG = 46;
const DK = { thang2: 8, bien: false, bo: '20S', vi5: 7.5, cap: 'ap', thang7: 8, lop: 'nhiet', doi8: 'ca-hai' };
const TEN_DK = { 'thang-2': 'thang2', 'bien-do': 'bien', bo: 'bo', 'vi-5': 'vi5', cap: 'cap', 'thang-7': 'thang7', lop: 'lop', 'doi-8': 'doi8' };

const NGUON = ng('Nguồn: bài giảng HDHDC Bài 3 (Phạm Tiến Đạt); OISST v2.1; Argo, doi:10.17882/42182; World Ocean Database; ERA5; TEOS-10; Natural Earth',
  'Sources: lecture 3 by Pham Tien Dat; OISST v2.1; Argo, doi:10.17882/42182; World Ocean Database; ERA5; TEOS-10; Natural Earth');
const GHI_CHU = {
  'nhiet-do': ng('Nhiệt độ: OISST v2.1, trung bình 1991–2020. Nắng biển nhận (0–262 W/m²): bức xạ Mặt Trời trừ phần phản xạ, ERA5, 1991–2020.', 'Temperature: OISST v2.1, 1991–2020 mean. Sunlight absorbed (0–262 W/m²): solar radiation minus reflection, ERA5, 1991–2020.'),
  'theo-mua': ng('OISST v2.1, trung bình từng tháng 1991–2020. Biên độ: tháng ấm nhất trừ tháng lạnh nhất. Bấm Phát để chạy qua 12 tháng.', 'OISST v2.1, monthly means 1991–2020. Range: warmest month minus coldest month. Press Play to run through the 12 months.'),
  'hai-bo': ng('OISST v2.1, trung bình 1991–2020. Nhiệt độ là trung bình trong mỗi khung. Mũi tên hải lưu và gió dồn nước vẽ tượng trưng.', 'OISST v2.1, 1991–2020 mean. Temperatures are averages inside each box. Current arrows are schematic.'),
  'do-muoi': ng('Argo 2005–2022; vẽ 4.496 chấm trong 276.005 lần đo, mỗi ô khoảng 2,5° một chấm. Bản đồ dùng đủ số đo, thêm WOD ở vùng ít phao.', 'Argo 2005–2022; 4,496 of 276,005 readings shown, one per 2.5° cell. The map uses all readings, plus WOD where floats are few.'),
  'mua-boc-hoi': ng('Mưa, bốc hơi: ERA5, 1991–2020, trung bình trên đại dương mở. Độ muối: Argo và WOD. Gió đẩy nước: Gordon và nnk. (2015), doi:10.5670/oceanog.2015.02.', 'Rain, evaporation: ERA5, 1991–2020, open-ocean means. Salinity: Argo and WOD. Wind effect: Gordon et al. (2015), doi:10.5670/oceanog.2015.02.'),
  'hai-cap-bien': ng('Số là trung bình trong khung nét đứt. Mũi tên mưa, bốc hơi vẽ theo tỉ lệ, mũi tên sông thì không. Nước sông: Sengupta và nnk. (2006); Ünlüata và nnk. (1990).', 'Values are means inside the dashed boxes. Rain and evaporation arrows are to scale; river arrows are not. Rivers: Sengupta et al. (2006); Ünlüata et al. (1990).'),
  'bien-dong': ng('Nhiệt độ: OISST v2.1; gió 10 m: ERA5, trung bình tháng 1991–2020. Độ muối: Argo và WOD, 1960–2022, lưới 0,5°, gộp ba tháng.', 'Temperature: OISST v2.1; 10 m wind: ERA5, monthly means 1991–2020. Salinity: Argo and WOD, 1960–2022, 0.5° grid, three-month windows.'),
  'mat-do': ng('σ₀: mật độ ở áp suất mặt biển trừ 1.000 kg/m³, tính theo TEOS-10 từ hai bản đồ trước. “Chỉ” một yếu tố: yếu tố kia giữ như ở 7,5°N.', 'σ₀: density at surface pressure minus 1,000 kg/m³, from TEOS-10 and the two earlier maps. “Only”: the other factor is fixed at its 7.5°N value.'),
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
    dpr = mt.dpr; datDpr(dpr); ST.giam = !!mt.giamChuyenDong;
    cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx = cv.getContext('2d');
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', ((window.HMO_NOIDUNG || {}).ten || '') + ng('. Hoạt hình: bản đồ thế giới của nhiệt độ, độ muối, mật độ mặt biển hiện dần từ số đo thật; thay đổi theo tháng; so hai bờ đại dương, các cặp biển; Biển Đông theo mùa với quần đảo Hoàng Sa, quần đảo Trường Sa (Việt Nam)',
      '. Animation: world maps of sea surface temperature, salinity and density built from real measurements; changes through the year; two shores of an ocean and pairs of seas compared; the East Vietnam Sea by season with the Hoang Sa and Truong Sa archipelagos (Vietnam)'));
    sanKhau.append(cv);
    if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Lực ạ'))).then(() => HMO.yeuCauVe(), () => {});
  },
  ve,
  datNhan(muc) { ST.muc = muc; },
  // Đổi tháng ở cảnh chạy qua 12 tháng: quay đồng hồ về 0 để bản đồ hiện đúng tháng vừa chọn.
  khiDoi(id, v) { const k = TEN_DK[id]; if (!k) return; DK[k] = typeof DK[k] === 'number' ? +v : v; if (id === 'thang-2') HMO.tua(0); },
  huy() { cv.remove(); },
});
