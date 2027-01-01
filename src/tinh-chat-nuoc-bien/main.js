// Tính chất của nước biển và vai trò với khí hậu, HDHDC · Bài 3: liên kết hydro → băng nổi → hồ và biển đóng băng → nhiệt dung, ẩn nhiệt
// → biên độ năm trên biển và đất → biển mang nhiệt về phía cực → thành phần muối → muối vào, muối ra.
// Một canvas 1440 × 1080; ve(t) là hàm thuần của t, điều khiển và mức nhãn. Kịch bản: specs/tinh-chat-nuoc-bien.md.
// Bản tiếng Anh dùng chung mã: noidung có ngonNgu = 'en' thì ng(vi, en) chọn chuỗi tiếng Anh.
import { W, H, TOP, SRC_Y, C, F, ST, ng, coChu, dayDu, toiGian, rrect, dongChu } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { datDpr } from './ban-do.js';
import { canh1, canh2, canh3, canh4 } from './canh-1-4.js';
import { canh5, canh6, canh7, canh8 } from './canh-5-8.js';

const CANH = [
  { id: 'phan-tu', batDau: 0, ketThuc: 24, ten: ng('Các phân tử nước níu lấy nhau', 'Water molecules cling together'), ve: canh1 },
  { id: 'bang-noi', lap: 8, ten: ng('Vì sao băng nổi?', 'Why does ice float?'), ve: canh2,
    dieuKhien: [{ id: 'nhiet-2', loai: 'truot', nhan: ng('Nhiệt độ', 'Temperature'), min: -10, max: 20, buoc: 1, giaTri: 4, donVi: ' °C' }] },
  { id: 'ho-va-bien', lap: 16, ten: ng('Hồ đóng băng trước, biển đóng băng sau', 'Lakes freeze first, the sea later'), ve: canh3,
    dieuKhien: [{ id: 'muoi-3', loai: 'truot', nhan: ng('Độ muối của cột bên phải', 'Salinity of the right column'), min: 0, max: 35, buoc: 5, giaTri: 35 }] },
  { id: 'nhiet-dung', lap: 10, ten: ng('Nước khó nóng, khó nguội', 'Water warms and cools slowly'), ve: canh4,
    dieuKhien: [{ id: 'hinh-4', loai: 'chon', nhan: ng('Xem', 'Show'), giaTri: 'rieng', luaChon: [{ giaTri: 'rieng', nhan: ng('Nhiệt dung riêng', 'Specific heat') }, { giaTri: 'an', nhan: ng('Ẩn nhiệt', 'Latent heat') }] }] },
  { id: 'mot-nam', lap: 12, ten: ng('Biển đổi ít, đất đổi nhiều', 'The sea changes little, land changes a lot'), ve: canh5,
    dieuKhien: [{ id: 'cap-5', loai: 'chon', nhan: ng('Cặp điểm', 'Pair of points'), giaTri: '50N', luaChon: [{ giaTri: '50N', nhan: ng('50°N: Đại Tây Dương, Kazakhstan', '50°N: Atlantic, Kazakhstan') }, { giaTri: '20N', nhan: ng('20°N: Biển Đông, Ấn Độ', '20°N: East Vietnam Sea, India') }, { giaTri: '62N', nhan: ng('62,5°N: biển Na Uy, Yakutsk', '62.5°N: Norwegian Sea, Yakutsk') }] }] },
  { id: 'mang-nhiet', lap: 12, ten: ng('Biển mang nhiệt từ xích đạo về phía cực', 'The sea carries heat toward the poles'), ve: canh6,
    dieuKhien: [{ id: 'lop-6', loai: 'chon', nhan: ng('Lớp bản đồ', 'Map layer'), giaTri: 'vao', luaChon: [{ giaTri: 'vao', nhan: ng('Nhiệt qua mặt biển', 'Heat through the surface') }, { giaTri: 'khi', nhan: ng('Không khí tháng 1', 'January air') }] }] },
  { id: 'trong-1-kg', batDau: 24, ketThuc: 48, ten: ng('Trong 1 kg nước biển có gì?', 'What is in 1 kg of seawater?'), ve: canh7 },
  { id: 'muoi-tu-dau', lap: 12, ten: ng('Muối từ đâu ra, vì sao biển không mặn thêm?', 'Where does the salt come from, and where does it go?'), ve: canh8,
    dieuKhien: [{ id: 'ra-8', loai: 'bat-tat', nhan: ng('Đường ra của muối', 'Salt can leave the sea'), giaTri: true }] },
];
const THOI_LUONG = 48;
const DK = { nhiet2: 4, muoi3: 35, hinh4: 'rieng', cap5: '50N', lop6: 'vao', ra8: true };
const TEN_DK = { 'nhiet-2': 'nhiet2', 'muoi-3': 'muoi3', 'hinh-4': 'hinh4', 'cap-5': 'cap5', 'lop-6': 'lop6', 'ra-8': 'ra8' }, CHAY_LAI = ['hinh-4', 'ra-8'];

const NGUON = ng('Nguồn: bài giảng HDHDC Bài 3 (Phạm Tiến Đạt); TEOS-10; ERA5; Argo, doi:10.17882/42182; Millero và nnk. (2008); OpenStax University Physics 2; Segar; Natural Earth',
  'Sources: lecture 3 by Pham Tien Dat; TEOS-10; ERA5; Argo, doi:10.17882/42182; Millero et al. (2008); OpenStax University Physics 2; Segar; Natural Earth');
const GHI_CHU = {
  'phan-tu': ng('Nhiệt độ sôi của ba chất cùng họ: AUS-e-TUTE; của nước nếu không có liên kết hydro: Segar. Kích thước phân tử vẽ tượng trưng.', 'Boiling points of the three related compounds: AUS-e-TUTE; of water without hydrogen bonds: Segar. Molecules are not to scale.'),
  'bang-noi': ng('Nước ngọt và băng ở áp suất mặt biển: TEOS-10. Phần băng chìm tính với nước biển độ muối 35. Phân tử vẽ tượng trưng.', 'Fresh water and ice at surface pressure: TEOS-10. Submerged share is for seawater of salinity 35. Molecules are schematic.'),
  'ho-va-bien': ng('Mô hình cột nước 50 m, ban đầu 10 °C, mất 150 W/m² ở mặt (TEOS-10), không có gió và dòng chảy. Biển thật có lớp nước nhạt ở trên nên đóng băng sớm hơn.', 'Model of a 50 m column starting at 10 °C and losing 150 W/m² (TEOS-10), no wind or currents. Real seas have a fresher top layer and freeze sooner.'),
  'nhiet-dung': ng('Nhiệt dung riêng, ẩn nhiệt: OpenStax University Physics 2, bảng 1.3 và 1.4; TEOS-10. Khí quyển nặng 5,15 triệu tỉ tấn.', 'Specific and latent heat: OpenStax University Physics 2, tables 1.3 and 1.4; TEOS-10. Mass of the atmosphere: 5.15 million billion tonnes.'),
  'mot-nam': ng('Nhiệt độ không khí ở 2 m: ERA5, trung bình tháng 1991–2020. Biên độ năm: tháng nóng nhất trừ tháng lạnh nhất.', 'Air temperature at 2 m: ERA5, monthly means 1991–2020. Annual range: warmest month minus coldest month.'),
  'mang-nhiet': ng('Nhiệt qua mặt biển, không khí ở 2 m: ERA5, 1991–2020. Nhiệt mang đi suy ra từ đó, sai số vài phần mười PW. Hải lưu, gió vẽ tượng trưng. Tây Âu: Seager và nnk. (2002).', 'Surface heat flux and 2 m air: ERA5, 1991–2020. Heat transport is derived from it, to within a few tenths of a PW. Currents and wind are schematic. Europe: Seager et al. (2002).'),
  'trong-1-kg': ng('Thành phần muối: Millero và nnk. (2008). Độ muối các biển: Argo, WOD. Ở Baltic và Biển Đen nước sông góp nhiều nên tỉ lệ lệch chút ít, nhất là canxi.', 'Salt composition: Millero et al. (2008). Salinity of the seas: Argo, WOD. In the Baltic and Black Seas river water shifts the proportions slightly, mainly calcium.'),
  'muoi-tu-dau': ng('Nước sông: White, Geochemistry, bảng 15.1. Nước biển: Millero và nnk. (2008). Thời gian lưu: Segar (2018), đổi theo bảng nước sông. 30 hạt ứng với 1 g/kg.', 'River water: White, Geochemistry, table 15.1. Seawater: Millero et al. (2008). Residence times: Segar (2018), depending on the river data. 30 dots stand for 1 g/kg.'),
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
    cv.setAttribute('aria-label', ((window.HMO_NOIDUNG || {}).ten || '') + ng('. Hoạt hình: các phân tử nước nối nhau; núi băng nổi; hồ và biển nguội dần rồi đóng băng; nước, đá, không khí nhận cùng lượng nhiệt; bản đồ thế giới có quần đảo Hoàng Sa, quần đảo Trường Sa (Việt Nam); hạt muối tan; muối theo sông vào biển rồi lắng xuống đáy',
      '. Animation: water molecules joining; a floating iceberg; a lake and the sea cooling until they freeze; water, rock and air given the same heat; world maps with the Hoang Sa and Truong Sa archipelagos (Vietnam); a salt crystal dissolving; salt entering the sea by rivers and settling to the floor'));
    sanKhau.append(cv);
    if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Lực ạ'))).then(() => HMO.yeuCauVe(), () => {});
  },
  ve,
  datNhan(muc) { ST.muc = muc; },
  // Các cảnh có quá trình (cột nước nguội, đun nước, tắt đường ra) chạy lại từ đầu khi đổi lựa chọn.
  khiDoi(id, v) { const k = TEN_DK[id]; if (!k) return; DK[k] = typeof DK[k] === 'number' ? +v : v; if (CHAY_LAI.includes(id)) HMO.tua(0); },
  huy() { cv.remove(); },
});
