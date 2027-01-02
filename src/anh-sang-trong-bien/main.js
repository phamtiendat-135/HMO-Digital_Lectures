// Ánh sáng trong biển: qua mặt biển → năng lượng theo độ sâu → giảm theo hàm mũ → màu tắt dần → ba vùng sáng
// → nước đục và vùng sáng → vì sao biển xanh → màu nước Biển Đông.
// Một canvas 1440 × 1080; ve(t) là hàm thuần của t, điều khiển và mức nhãn. Kịch bản: specs/anh-sang-trong-bien.md.
// Bản tiếng Anh dùng chung mã: noidung có ngonNgu = 'en' thì ng(vi, en) chọn chuỗi tiếng Anh.
import { W, H, TOP, SRC_Y, C, F, ST, ng, coChu, dayDu, toiGian, rrect, dongChu } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { datDpr, taiAnh } from './ban-do.js';
import { canh1, canh2, canh3, canh4 } from './canh-1-4.js';
import { canh5, canh6, canh7, canh8 } from './canh-5-8.js';

const chon = (id, nhan, giaTri, ds) => ({ id, loai: 'chon', nhan, giaTri, luaChon: ds.map(([g, n]) => ({ giaTri: g, nhan: n })) });
const CANH = [
  { id: 'qua-mat-bien', lap: 8, ten: ng('Ánh sáng đi qua mặt biển', 'Light passes through the sea surface'), ve: canh1,
    dieuKhien: [{ id: 'cao-1', loai: 'truot', nhan: ng('Độ cao của Mặt Trời', 'Height of the Sun'), min: 5, max: 90, buoc: 5, giaTri: 30, donVi: '°' }] },
  { id: 'met-dau-tien', batDau: 0, ketThuc: 24, ten: ng('Hơn nửa năng lượng dừng lại ở mét nước đầu tiên', 'Over half the energy stops in the first metre'), ve: canh2 },
  { id: 'ham-mu', lap: 12, ten: ng('Mỗi mét nước giữ lại một tỉ lệ như nhau', 'Every metre takes the same share of the light'), ve: canh3,
    dieuKhien: [chon('k-3', ng('Nước', 'Water'), '0.2', [['0.02', ng('Rất trong, K = 0,02', 'Very clear, K = 0.02')], ['0.2', ng('Ven bờ, K = 0,2', 'Coastal, K = 0.2')], ['2', ng('Cửa sông đục, K = 2', 'Muddy river mouth, K = 2')]])] },
  { id: 'mau-tat-dan', lap: 10, ten: ng('Màu đỏ tắt trước, màu lam xuống sâu nhất', 'Red fades first, blue goes deepest'), ve: canh4,
    dieuKhien: [{ id: 'sau-4', loai: 'truot', nhan: ng('Độ sâu', 'Depth'), min: 0, max: 100, buoc: 5, giaTri: 20, donVi: ' m' }, { id: 'den-4', loai: 'bat-tat', nhan: ng('Đèn lặn', 'Dive torch'), giaTri: false }] },
  { id: 'ba-vung', lap: 12, ten: ng('Ba vùng sáng của đại dương', 'The three light zones of the ocean'), ve: canh5,
    dieuKhien: [chon('gio-5', ng('Thời điểm', 'Time'), 'ngay', [['ngay', ng('Ngày', 'Day')], ['dem', ng('Đêm trăng tròn', 'Full-moon night')]])] },
  { id: 'trong-duc', lap: 10, ten: ng('Nước càng đục, vùng sáng càng mỏng', 'The cloudier the water, the thinner the sunlit layer'), ve: canh6,
    dieuKhien: [chon('noi-6', ng('Nơi', 'Place'), 'giua', [['giua', ng('Giữa Biển Đông', 'Mid East Vietnam Sea')], ['bacbo', ng('Giữa vịnh Bắc Bộ', 'Mid Gulf of Tonkin')], ['balat', ng('Ngoài cửa Ba Lạt', 'Off Ba Lat mouth')], ['dinhan', ng('Ngoài cửa Định An', 'Off Dinh An mouth')]])] },
  { id: 'vi-sao-xanh', lap: 10, ten: ng('Vì sao biển xanh?', 'Why is the sea blue?'), ve: canh7,
    dieuKhien: [chon('lop-7', ng('Lớp nước', 'Water layer'), 'sau', [['c10', ng('Cốc 10 cm', '10 cm glass')], ['m1', '1 m'], ['m5', '5 m'], ['m20', '20 m'], ['sau', ng('Cả biển sâu', 'Deep sea')]])] },
  { id: 'mau-nuoc', lap: 12, ten: ng('Phù du và phù sa đổi màu nước biển', 'Plankton and silt change the colour of the sea'), ve: canh8,
    dieuKhien: [chon('mua-8', ng('Mùa', 'Season'), 'nam', [['nam', ng('Cả năm', 'Whole year')], ['dong', ng('Mùa đông', 'Winter')], ['he', ng('Mùa hè', 'Summer')]]),
      chon('noi-8', ng('Nơi', 'Place'), 'A', [['A', ng('A: giữa Biển Đông', 'A: mid East Vietnam Sea')], ['B', ng('B: cửa Ba Lạt', 'B: Ba Lat mouth')], ['C', ng('C: cửa Định An', 'C: Dinh An mouth')]])] },
];
const THOI_LUONG = 24;
const DK = { cao1: 30, k3: 0.2, sau4: 20, den4: false, gio5: 'ngay', noi6: 'giua', lop7: 'sau', mua8: 'nam', noi8: 'A' };
const TEN_DK = { 'cao-1': 'cao1', 'k-3': 'k3', 'sau-4': 'sau4', 'den-4': 'den4', 'gio-5': 'gio5', 'noi-6': 'noi6', 'lop-7': 'lop7', 'mua-8': 'mua8', 'noi-8': 'noi8' };

const NGUON = ng('Nguồn: bài giảng Âm thanh và ánh sáng trong đại dương (Phạm Tiến Đạt); Argo, doi:10.17882/42182; Copernicus Sentinel; NOAA; Natural Earth',
  'Sources: lecture Sound and light in the ocean by Pham Tien Dat; Argo, doi:10.17882/42182; Copernicus Sentinel; NOAA; Natural Earth');
const GHI_CHU = {
  'qua-mat-bien': ng('Chiết suất của nước biển 1,34; phần phản xạ theo công thức Fresnel, mặt biển phẳng lặng. Có sóng thì phần phản xạ thay đổi.', 'Refractive index of seawater 1.34; reflected share from the Fresnel equations for a flat, calm sea. Waves change it.'),
  'met-dau-tien': ng('Phổ nắng: ASTM G173. Hệ số suy giảm: Smith và Baker (1981), Segelstein (1981). Tính cho nước biển trong nhất.', 'Solar spectrum: ASTM G173. Attenuation: Smith and Baker (1981), Segelstein (1981). For the clearest sea water.'),
  'ham-mu': ng('Ánh sáng 490 nm, phao Argo 6902701 (29/1/2020, 20,5°S, 150,6°W) và 6901516 (15/5/2013, 62,3°N, 21,6°W). K tính theo 1/m.', 'Light at 490 nm, Argo floats 6902701 (29 Jan 2020, 20.5°S, 150.6°W) and 6901516 (15 May 2013, 62.3°N, 21.6°W). K in 1/m.'),
  'mau-tat-dan': ng('Nước biển trong nhất: Smith và Baker (1981). Cá là hình minh họa; màu của vật tính từ phổ nắng còn lại. Đèn cách cá 1 m.', 'Clearest sea water: Smith and Baker (1981). Fish are illustrations; colours computed from the sunlight left. Torch 1 m away.'),
  'ba-vung': ng('Không theo tỉ lệ. Mức sáng tính cho giữa Biển Đông, coi cả cột nước trong như lớp mặt. Phát sáng: Martini và Haddock (2017).', 'Not to scale. Light for the mid East Vietnam Sea, whole column as clear as its surface. Bioluminescence: Martini and Haddock (2017).'),
  'trong-duc': ng('Từ màu nước Sentinel-3, 2/2023–1/2024, theo Lee và nnk. (2007, 2016). Sát bờ và trong cửa sông kém chính xác hơn.', 'From Sentinel-3 ocean colour, Feb 2023–Jan 2024, after Lee et al. (2007, 2016). Less accurate near shore and in river mouths.'),
  'vi-sao-xanh': ng('Hấp thụ: Pope và Fry (1997). Tán xạ: Morel (1974). Màu giữa Biển Đông từ Sentinel-3, đã tăng sáng.', 'Absorption: Pope and Fry (1997). Scattering: Morel (1974). Mid-sea colour from Sentinel-3, brightened.'),
  'mau-nuoc': ng('Bản đồ: Sentinel-3. Ảnh: Sentinel-2 ngày 22/4/2024 (A), 6/10/2024 (B), 25/8/2023 (C). Tất cả đã tăng sáng.', 'Map: Sentinel-3. Photos: Sentinel-2, 22 Apr 2024 (A), 6 Oct 2024 (B), 25 Aug 2023 (C). All brightened.'),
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
    cv.setAttribute('aria-label', ((window.HMO_NOIDUNG || {}).ten || '') + ng('. Hoạt hình: tia nắng đổi hướng khi vào nước; phổ nắng mất dần theo độ sâu; số đo ánh sáng của phao Argo; cá đỏ thành màu đen dưới sâu; ba vùng sáng với sinh vật; bản đồ độ dày vùng sáng và màu nước Biển Đông có quần đảo Hoàng Sa, quần đảo Trường Sa (Việt Nam); ảnh vệ tinh cửa Ba Lạt, cửa Định An',
      '. Animation: a sun ray bending as it enters water; the solar spectrum fading with depth; light measured by Argo floats; a red fish turning black at depth; three light zones with their animals; maps of the sunlit layer and water colour of the East Vietnam Sea with the Hoang Sa and Truong Sa archipelagos (Vietnam); satellite photos of the Ba Lat and Dinh An river mouths'));
    sanKhau.append(cv);
    taiAnh(() => HMO.yeuCauVe());
    if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Lực ạ'))).then(() => HMO.yeuCauVe(), () => {});
  },
  ve,
  datNhan(muc) { ST.muc = muc; },
  khiDoi(id, v) { const k = TEN_DK[id]; if (k) DK[k] = typeof DK[k] === 'number' ? +v : typeof DK[k] === 'boolean' ? !!v && v !== 'false' : v; },
  huy() { cv.remove(); },
});
