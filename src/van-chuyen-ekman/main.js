// Vận chuyển Ekman (HDHDC · Hoàn lưu): xoắn ốc Ekman, vận chuyển tổng vuông góc gió, nước trồi, bơm Ekman.
// Một canvas 1440 × 1080, ve(t) là hàm thuần của t và trạng thái điều khiển.
// Bản tiếng Anh dùng chung mã: noidung có ngonNgu = 'en' thì ng(vi, en) chọn chuỗi tiếng Anh.
import { PARACEL, SPRATLY } from './bando-du-lieu.js';
import { LAND } from './duong-bo.js';

const W = 1440, H = 1080, TOP = 86, SRC_Y = 952;
const C = { navy: '#0A2E5C', ocean: '#1B4E8F', sky: '#60C0F0', orange: '#F07800', orangeDark: '#9A4A00', ink: '#0F1E3A', slate: '#546E8F', line: '#B9C8DB', pale: '#EAF4FB', green: '#1E7B4A', red: '#B3261E', cold: '#2F7FD0', warm: '#F6C68E', land: '#EFE5CF', landLine: '#A8987A' };
const FONT = '"Be Vietnam Pro","Segoe UI",Arial,sans-serif';
const F = (sz, w = 400, it = false) => `${it ? 'italic ' : ''}${w >= 700 ? 700 : w >= 600 ? 600 : 400} ${sz}px ${FONT}`;
const TAU = Math.PI * 2;

// Hằng số (nguồn ở dòng nguồn). ρa và C_D lấy theo bài tập trong bài giảng của Khoa.
const OMEGA = 7.2921e-5; // rad/s
const RHO = 1025;        // kg/m³, nước biển
const RHO_A = 1;         // kg/m³, không khí (giá trị làm tròn trong bài tập)
const CD = 2e-3;         // hệ số cản
const fCor = (phiDeg) => 2 * OMEGA * Math.sin((phiDeg * Math.PI) / 180);
// Stewart (2008) mục 9.2: D_E = 7,6·U10/√sin|φ|, V0 = 0,0127·U10/√sin|φ| (dùng khi |φ| ≥ 10°)
const doSauEkman = (U, phi) => (7.6 * U) / Math.sqrt(Math.sin((phi * Math.PI) / 180));
const dongMat = (U, phi) => (0.0127 * U) / Math.sqrt(Math.sin((phi * Math.PI) / 180));

const LA_EN = (window.HMO_NOIDUNG || {}).ngonNgu === 'en';
const ng = (vi, en) => (LA_EN ? en : vi);
/** Số kiểu Việt Nam 1.483,5; bản tiếng Anh 1,483.5 */
const vn = (x, d = 0) => { const s = x.toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, LA_EN ? ',' : '.'); return s.join(LA_EN ? '.' : ','); };
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function khoaHoc(x, d = 2) {
  if (x === 0) return '0';
  let e = Math.floor(Math.log10(Math.abs(x))); let m = x / 10 ** e;
  if (Number(m.toFixed(d)) >= 10) { m /= 10; e += 1; }
  return vn(m, d) + ' × 10' + String(e).split('').map((ch) => SUP[ch]).join('');
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, u) => a + (b - a) * u;
const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const ep = (t, a, b) => ease(prog(t, a, b));
const fade = (t, a, b, d = 0.5) => (t < a || t > b ? 0 : Math.min(1, (t - a) / d, (b - t) / d));

/* ---------- trạng thái hiển thị ---------- */
const ST = { muc: 'day-du', giam: false };
const coChu = () => ST.muc !== 'tat';
const dayDu = () => ST.muc === 'day-du';
const toiGian = () => ST.muc === 'toi-gian';

/* ---------- cảnh ---------- */
const CANH = [
  { id: 'cau-hoi', batDau: 0, ketThuc: 14, ten: ng('Vì sao mùa hè nước Nam Trung Bộ lạnh?', 'Why is the sea off south-central Vietnam cold in summer?') },
  { id: 'nansen', batDau: 14, ketThuc: 34, ten: ng('Nansen: băng trôi lệch sang phải gió', 'Nansen: sea ice drifts to the right of the wind') },
  { id: 'xoan-oc', batDau: 34, ketThuc: 56, ten: ng('Xoắn ốc Ekman', 'The Ekman spiral') },
  { id: 'van-chuyen-tong', lap: 8, ten: ng('Vận chuyển Ekman vuông góc với gió', 'Ekman transport is at right angles to the wind'),
    dieuKhien: [{ id: 'ban-cau', loai: 'chon', nhan: ng('Bán cầu', 'Hemisphere'), giaTri: 'bac', luaChon: [{ giaTri: 'bac', nhan: ng('Bắc bán cầu', 'Northern') }, { giaTri: 'nam', nhan: ng('Nam bán cầu', 'Southern') }] }] },
  { id: 'tinh-toan', lap: 6, ten: ng('Tính vận chuyển Ekman và độ sâu lớp Ekman', 'Computing Ekman transport and Ekman depth'),
    dieuKhien: [
      { id: 'gio', loai: 'truot', nhan: ng('Tốc độ gió U₁₀', 'Wind speed U₁₀'), min: 2, max: 20, buoc: 1, giaTri: 10, donVi: ' m/s' },
      { id: 'vi-do', loai: 'truot', nhan: ng('Vĩ độ', 'Latitude'), min: 5, max: 60, buoc: 1, giaTri: 21, donVi: '°N' },
    ] },
  { id: 'ven-bo', lap: 8, ten: ng('Nước trồi và nước chìm ven bờ', 'Coastal upwelling and downwelling'),
    dieuKhien: [{ id: 'chieu-gio', loai: 'chon', nhan: ng('Gió dọc bờ', 'Alongshore wind'), giaTri: 'bac', luaChon: [{ giaTri: 'bac', nhan: ng('Thổi về phía Bắc', 'Blowing north') }, { giaTri: 'nam', nhan: ng('Thổi về phía Nam', 'Blowing south') }] }] },
  { id: 'bom-ekman', lap: 8, ten: ng('Bơm Ekman giữa đại dương', 'Ekman pumping in the open ocean'),
    dieuKhien: [{ id: 'kieu-gio', loai: 'chon', nhan: ng('Kiểu gió', 'Wind pattern'), giaTri: 'thuan', luaChon: [
      { giaTri: 'thuan', nhan: ng('Xoáy thuận', 'Cyclonic') }, { giaTri: 'nghich', nhan: ng('Xoáy nghịch', 'Anticyclonic') }, { giaTri: 'xich-dao', nhan: ng('Gió mậu dịch ở xích đạo', 'Trade winds at the equator') }] }] },
  { id: 'tra-loi', batDau: 56, ketThuc: 78, ten: ng('Trả lời: gió Tây Nam và nước trồi Nam Trung Bộ', 'Answer: the southwest monsoon and the upwelling off Vietnam') },
];
const THOI_LUONG = 78;
const DK = { banCau: 'bac', gio: 10, viDo: 21, chieuGio: 'bac', kieuGio: 'thuan' };

const NGUON_1 = ng('Nguồn: D_E, V₀ theo Stewart (2008), Introduction to Physical Oceanography, mục 9.2; τ = ρa·C_D·U₁₀², ρa = 1 kg/m³, C_D = 2 × 10⁻³ (bài giảng Vận chuyển Ekman, Khoa KTTV&HDH)',
  'Sources: D_E, V₀ after Stewart (2008), Introduction to Physical Oceanography, section 9.2; τ = ρa·C_D·U₁₀², ρa = 1 kg/m³, C_D = 2 × 10⁻³ (HMO lecture on Ekman transport)');
const NGUON_2 = ng('Nước trồi Nam Trung Bộ: Xie và nnk. (2003), J. Geophys. Res.; To Duy và nnk. (2022), Ocean Science 18. Ví dụ bơm Ekman là giá trị minh họa.',
  'Upwelling off Vietnam: Xie et al. (2003), J. Geophys. Res.; To Duy et al. (2022), Ocean Science 18. The Ekman pumping example is illustrative.');
const GHI_CHU = {
  'cau-hoi': ng('Sơ đồ, không theo tỉ lệ: nhiệt độ mặt biển và gió tháng 8 vẽ phỏng theo Xie và nnk. (2003); đường bờ: Natural Earth', 'Schematic, not to scale: August sea surface temperature and winds sketched after Xie et al. (2003); coastline: Natural Earth'),
  nansen: ng('Sơ đồ: độ dài các mũi tên lực chỉ để so sánh', 'Schematic: force arrow lengths are for comparison only'),
  'xoan-oc': ng('Lý thuyết Ekman: biển sâu, gió thổi đều, hệ số nhớt rối không đổi theo độ sâu', 'Ekman theory: deep water, steady wind, eddy viscosity constant with depth'),
  'van-chuyen-tong': ng('Mỗi mũi tên là vận tốc của một lớp nước nhân với bề dày lớp', 'Each arrow is the velocity of one layer times its thickness'),
  'ven-bo': ng('Sơ đồ, không theo tỉ lệ: mặt cắt vuông góc với bờ, nhìn về phía Bắc', 'Schematic, not to scale: section at right angles to the coast, looking north'),
  'bom-ekman': ng('Sơ đồ, không theo tỉ lệ: độ dâng, hạ của mặt biển và nêm nhiệt được phóng đại', 'Schematic, not to scale: sea-surface bulge and thermocline shift exaggerated'),
  'tra-loi': ng('Sơ đồ, không theo tỉ lệ: vùng nước lạnh vẽ phỏng theo Xie và nnk. (2003) và To Duy và nnk. (2022); đường bờ: Natural Earth', 'Schematic, not to scale: cold water sketched after Xie et al. (2003) and To Duy et al. (2022); coastline: Natural Earth'),
};

let cv, ctx, dpr = 1;

/* ---------- hàm vẽ chung ---------- */
function rrect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function chu(c, s, x, y, o = {}) {
  const sz = o.sz || 30;
  c.font = F(sz, o.w || 400, o.it); c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic';
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  if (o.halo !== false) { c.lineJoin = 'round'; c.strokeStyle = o.haloColor || '#fff'; c.lineWidth = 7; c.strokeText(s, x, y); }
  c.fillStyle = o.color || C.ink; c.fillText(s, x, y);
  c.restore();
}
function boChu(c, text, maxW, sz, w) {
  c.font = F(sz, w); const out = []; let line = '';
  for (const word of text.split(' ')) {
    const thu = line ? line + ' ' + word : word;
    if (c.measureText(thu).width > maxW && line) { out.push(line); line = word; } else line = thu;
  }
  if (line) out.push(line);
  return out;
}
/** Chú thích trong hộp trắng, chỉ hiện ở mức đầy đủ. */
function chuThich(c, text, x, y, w, a, o = {}) {
  if (a <= 0.001 || !dayDu()) return;
  const sz = o.sz || 30, lh = Math.round(sz * 1.25), pad = 18;
  const dong = boChu(c, text, w - pad * 2, sz, o.w || 400);
  let bw = 0; c.font = F(sz, o.w || 400); for (const d of dong) bw = Math.max(bw, c.measureText(d).width); bw += pad * 2;
  const bh = dong.length * lh + pad * 2 - (lh - sz) + 6;
  const bx = o.center ? x - bw / 2 : o.right ? x - bw : x;
  c.save(); c.globalAlpha *= a;
  c.shadowColor = 'rgba(10,30,60,.18)'; c.shadowBlur = 16; c.shadowOffsetY = 4;
  rrect(c, bx, y, bw, bh, 14); c.fillStyle = o.nen || '#fff'; c.fill();
  c.shadowColor = 'transparent'; c.lineWidth = o.vien ? 3 : 1.5; c.strokeStyle = o.vien || C.line; c.stroke();
  c.fillStyle = o.color || C.ink; c.font = F(sz, o.w || 400); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  dong.forEach((d, i) => c.fillText(d, bx + pad, y + pad + sz * 0.88 + i * lh));
  c.restore();
}
function muiTen(c, x1, y1, x2, y2, o = {}) {
  const w = o.w || 5, hd = o.head || 22, col = o.color || C.ink;
  const a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return;
  const hdx = Math.min(hd, len * 0.9);
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round';
  if (o.dash) c.setLineDash(o.dash);
  const hx = x2 - Math.cos(a) * hdx * 0.8, hy = y2 - Math.sin(a) * hdx * 0.8;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(hx, hy); c.stroke(); c.setLineDash([]);
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.42) * hdx, y2 - Math.sin(a - 0.42) * hdx); c.lineTo(x2 - Math.cos(a + 0.42) * hdx, y2 - Math.sin(a + 0.42) * hdx); c.closePath(); c.fill();
  c.restore();
}
function duongCong(c, pts, o = {}) {
  if (pts.length < 2) return;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.strokeStyle = o.color || C.ink; c.lineWidth = o.w || 5; c.lineCap = 'round'; c.lineJoin = 'round';
  if (o.dash) c.setLineDash(o.dash);
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts) c.lineTo(p[0], p[1]); c.stroke(); c.setLineDash([]);
  c.restore();
}
function cham(c, x, y, r, fill, stroke) {
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); if (stroke) { c.lineWidth = 3; c.strokeStyle = stroke; c.stroke(); }
}
/** Cung chỉ góc giữa hai hướng (góc màn hình, rad), kèm nhãn. */
function cungGoc(c, x, y, r, a1, a2, nhan, o = {}) {
  c.save(); c.strokeStyle = o.color || C.orangeDark; c.lineWidth = 3; c.beginPath(); for (let k = 0; k <= 40; k++) { const g = lerp(a1, a2, k / 40); if (k) c.lineTo(x + r * Math.cos(g), y + r * Math.sin(g)); else c.moveTo(x + r * Math.cos(g), y + r * Math.sin(g)); } c.stroke(); c.restore();
  if (nhan && coChu()) { const am = (a1 + a2) / 2; chu(c, nhan, x + Math.cos(am) * (r + 30), y + Math.sin(am) * (r + 30) + 10, { sz: o.sz || 30, w: 700, align: 'center', color: o.color || C.orangeDark }); }
}
/** Mũi tên gió: nét mảnh màu xám xanh, kèm vệt gió chạy theo thời gian. */
function gio(c, x1, y1, x2, y2, t, o = {}) {
  muiTen(c, x1, y1, x2, y2, { color: o.color || C.slate, w: o.w || 6, head: o.head || 24, a: o.a });
}
/** Hộp nhãn có nền trắng, tuỳ chọn đường dẫn tới điểm neo. */
function nhanHop(c, s, x, y, o = {}) {
  if (!coChu()) return;
  const sz = o.sz || 26; c.font = F(sz, o.w || 600); const tw = c.measureText(s).width; const pad = 8;
  const bx = o.align === 'right' ? x - tw - pad * 2 : o.align === 'center' ? x - tw / 2 - pad : x;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  if (o.neo) { c.strokeStyle = o.lc || C.slate; c.lineWidth = 2; c.beginPath(); c.moveTo(o.neo[0], o.neo[1]); c.lineTo(bx + (o.align === 'right' ? tw + pad * 2 : o.align === 'center' ? tw / 2 + pad : 0), y - sz * 0.35); c.stroke(); }
  rrect(c, bx, y - sz - pad * 0.4, tw + pad * 2, sz + pad * 1.6, 8); c.fillStyle = o.nen || 'rgba(255,255,255,.9)'; c.fill();
  if (o.vien) { c.strokeStyle = o.vien; c.lineWidth = 1.5; c.stroke(); }
  c.fillStyle = o.color || C.ink; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, bx + pad, y);
  c.restore();
}

/* ---------- bản đồ Biển Đông (cảnh 1 và 8), cùng cách vẽ với bài Sóng thần ---------- */
// Lưới 0,1° và phép chiếu giống bản đồ bài Sóng thần (tỉ lệ ngang/dọc theo cos 13°), khung hẹp hơn để chừa cột phải.
const GR = { lon0: 101, lat0: 2, d: 0.1, nx: 221, ny: 231 };
const MAP = { x0: 40, y0: 96, w: 820, h: 848, lon0: 102.5, lat1: 23.3, sx: 43.636, sy: 44.9 };
const MX = (lon) => MAP.x0 + (lon - MAP.lon0) * MAP.sx, MY = (lat) => MAP.y0 + (MAP.lat1 - lat) * MAP.sy;
const gs = (x, c0, s) => Math.exp(-(((x - c0) / s) ** 2));
const KHUNG_DAT = LAND.map((p) => p.reduce((b, [x, y]) => [Math.min(b[0], x), Math.max(b[1], x), Math.min(b[2], y), Math.max(b[3], y)], [999, -999, 999, -999]));
function trongDa(lon, lat) {
  for (let k = 0; k < LAND.length; k++) {
    const p = LAND[k], b = KHUNG_DAT[k];
    if (lon < b[0] || lon > b[1] || lat < b[2] || lat > b[3]) continue;
    let trong = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) trong = !trong;
    }
    if (trong) return true;
  }
  return false;
}
// Nhiệt độ mặt biển tháng 8 (sơ đồ, phỏng theo Xie và nnk. 2003): ngoài khơi ≈ 29,2°C, vịnh Bắc Bộ và vịnh Thái Lan ấm hơn.
function nenSST(lon, lat) {
  return 29.2 + 0.25 * gs(lat, 19.5, 2.2) * gs(lon, 107.5, 2.2) + 0.3 * gs(lat, 9.5, 2.5) * gs(lon, 102.5, 2.2) - 0.3 * gs(lat, 22.6, 1.2)
    + 0.06 * Math.sin(0.7 * lon + 0.45 * lat) * Math.cos(0.55 * lat - 0.3 * lon);
}
// Phần lạnh đi khi có nước trồi: lõi sát bờ 10,5–12,5°N và lưỡi lạnh kéo ra khơi theo dải gió mạnh ~12°N.
function lanhSST(lon, lat) {
  const loi = 3.0 * gs(lon, 109.4, 0.6) * gs(lat, 11.7, 0.95);
  const a = [109.7, 11.7], b = [113.6, 12.3], dx = b[0] - a[0], dy = b[1] - a[1];
  const u = ((lon - a[0]) * dx + (lat - a[1]) * dy) / (dx * dx + dy * dy), uc = clamp(u, 0, 1);
  const d = Math.hypot(lon - (a[0] + uc * dx), lat - (a[1] + uc * dy));
  const luoi = lerp(2.0, 0.5, uc) * Math.exp(-((d / 0.75) ** 2)) * (u > 1 ? gs(u, 1, 0.25) : 1);
  return Math.sqrt(loi * loi + luoi * luoi);
}
// Thang màu nhiệt độ (°C → RGB): lạnh xanh đậm, 27,6°C xanh nhạt, ấm cam nhạt.
const THANG = [[25.6, [33, 86, 160]], [26.6, [60, 132, 200]], [27.6, [138, 197, 234]], [28.4, [226, 236, 226]], [29.0, [249, 221, 175]], [29.6, [243, 186, 128]], [30.0, [234, 160, 104]]];
function mauSST(T) {
  if (T <= THANG[0][0]) return THANG[0][1];
  for (let k = 1; k < THANG.length; k++) if (T <= THANG[k][0]) { const [t0, c0] = THANG[k - 1], [t1, c1] = THANG[k], u = (T - t0) / (t1 - t0); return [0, 1, 2].map((i) => lerp(c0[i], c1[i], u)); }
  return THANG[THANG.length - 1][1];
}
let BD = null; // dữ liệu lưới tính một lần: mặt nạ đất, nền, phần lạnh
const ANH = { cv: null, khoa: -1, duong: [] };
function chuanBiBanDo() {
  if (BD) return;
  const N = GR.nx * GR.ny, nen = new Float32Array(N), lanh = new Float32Array(N);
  for (let j = 0; j < GR.ny; j++) for (let i = 0; i < GR.nx; i++) {
    const lon = GR.lon0 + i * GR.d, lat = GR.lat0 + j * GR.d, n = j * GR.nx + i;
    nen[n] = nenSST(lon, lat); lanh[n] = lanhSST(lon, lat);
  }
  BD = { nen, lanh };
  ANH.cv = document.createElement('canvas'); ANH.cv.width = GR.nx; ANH.cv.height = GR.ny;
}
// Đường đẳng nhiệt (marching squares) trên trường T, toạ độ sân khấu.
const BANG_MS = [[], [[3, 0]], [[0, 1]], [[3, 1]], [[1, 2]], [[3, 0], [1, 2]], [[0, 2]], [[3, 2]], [[2, 3]], [[0, 2]], [[0, 1], [2, 3]], [[1, 2]], [[1, 3]], [[0, 1]], [[3, 0]], []];
function dangTri(T, L) {
  const seg = [], NX = GR.nx, PX = (i) => MX(GR.lon0 + i * GR.d), PY = (j) => MY(GR.lat0 + j * GR.d);
  const i0 = Math.floor((106 - GR.lon0) / GR.d), i1 = Math.ceil((117 - GR.lon0) / GR.d), j0 = Math.floor((8 - GR.lat0) / GR.d), j1 = Math.ceil((15 - GR.lat0) / GR.d);
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    const v = [T[j * NX + i], T[j * NX + i + 1], T[(j + 1) * NX + i + 1], T[(j + 1) * NX + i]];
    const code = (v[0] < L ? 1 : 0) | (v[1] < L ? 2 : 0) | (v[2] < L ? 4 : 0) | (v[3] < L ? 8 : 0); if (code === 0 || code === 15) continue;
    const goc = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
    const P = (e) => { const a = goc[e], b = goc[(e + 1) % 4], va = v[e], vb = v[(e + 1) % 4], u = (L - va) / (vb - va); return [PX(a[0] + (b[0] - a[0]) * u), PY(a[1] + (b[1] - a[1]) * u)]; };
    for (const [e1, e2] of BANG_MS[code]) { const p = P(e1), q = P(e2); seg.push(p[0], p[1], q[0], q[1]); }
  }
  return seg;
}
function capNhatAnh(oLanh) {
  const khoa = Math.round(oLanh * 50);
  if (khoa === ANH.khoa) return;
  const k = khoa / 50, NX = GR.nx, NY = GR.ny, g = ANH.cv.getContext('2d'), id = g.createImageData(NX, NY), T = new Float32Array(NX * NY);
  for (let n = 0; n < NX * NY; n++) T[n] = BD.nen[n] - k * BD.lanh[n];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const n = j * NX + i, o = ((NY - 1 - j) * NX + i) * 4, m = mauSST(T[n]);
    id.data[o] = Math.round(m[0]); id.data[o + 1] = Math.round(m[1]); id.data[o + 2] = Math.round(m[2]); id.data[o + 3] = 255;
  }
  g.putImageData(id, 0, 0);
  ANH.duong = k > 0.02 ? [{ L: 28.4, seg: dangTri(T, 28.4) }, { L: 27.6, seg: dangTri(T, 27.6) }] : [];
  ANH.khoa = khoa;
}
// Gió mùa Tây Nam tháng 8: hướng thổi tới khoảng 40° (Đông Bắc); mạnh hơn ở dải gió ngoài khơi ~11–12°N.
const HUONG_GIO = (40 * Math.PI) / 180;
const DIEM_GIO = [];
for (let r = 0, lat = 5.6; lat <= 21; r++, lat += 1.9) for (let lon = 104.6 + (r % 2) * 1.1; lon <= 120.6; lon += 2.2) {
  const ok = [[0, 0], [0.7, 0.6], [-0.7, -0.6]].every(([a, b]) => !trongDa(lon + a, lat + b));
  if (ok) DIEM_GIO.push([lon, lat]);
}
// chỗ đặt chữ trên bản đồ: không vẽ mũi tên gió đè lên
const VUNG_CHU = [LA_EN ? [515, 325, 770, 490] : [550, 430, 850, 485], [433, 232, 737, 312], [412, 828, 724, 910], [327, 108, 548, 155], [67, 415, 231, 462]];
for (let k = DIEM_GIO.length - 1; k >= 0; k--) { const x = MX(DIEM_GIO[k][0]), y = MY(DIEM_GIO[k][1]); if (VUNG_CHU.some(([a, b, c2, d]) => x > a - 34 && x < c2 + 34 && y > b - 28 && y < d + 28)) DIEM_GIO.splice(k, 1); }
// không để mũi tên đè lên các đảo của quần đảo Hoàng Sa, Trường Sa
for (let k = DIEM_GIO.length - 1; k >= 0; k--) { const x = MX(DIEM_GIO[k][0]), y = MY(DIEM_GIO[k][1]); if (PARACEL.concat(SPRATLY).some(([lo, la]) => Math.hypot(MX(lo) - x, MY(la) - y) < 42)) DIEM_GIO.splice(k, 1); }
const manhGio = (lo, la) => 1 + 0.55 * gs(la, 11.8, 1.5) * (lo > 108.5 && lo < 116 ? 1 : 0.3);
/** Vẽ mũi tên có viền trắng mảnh cho dễ đọc trên nền màu. */
function muiTenVien(c, x1, y1, x2, y2, o) {
  muiTen(c, x1, y1, x2, y2, { ...o, color: 'rgba(255,255,255,.85)', w: o.w + 4, head: o.head + 5 });
  muiTen(c, x1, y1, x2, y2, o);
}
/* chữ có đoạn *nhấn* (như bài Sóng thần) */
function dongNhan(c, text, maxW, sz, wt) {
  const tk = []; let dam = false;
  for (const part of text.split('*')) { for (const w of part.split(/(\s+)/)) if (w) tk.push({ w, b: dam, sp: /^\s+$/.test(w) }); dam = !dam; }
  const lines = []; let line = [], lw = 0;
  for (const t of tk) {
    c.font = F(sz, t.b ? 700 : wt); t.wd = c.measureText(t.w).width;
    if (!t.sp && lw + t.wd > maxW && line.length) { while (line.length && line[line.length - 1].sp) lw -= line.pop().wd; lines.push({ toks: line, w: lw }); line = []; lw = 0; }
    if (t.sp && !line.length) continue;
    line.push(t); lw += t.wd;
  }
  while (line.length && line[line.length - 1].sp) lw -= line.pop().wd;
  if (line.length) lines.push({ toks: line, w: lw });
  return { lines, w: Math.max(0, ...lines.map((l) => l.w)) };
}
/** Nhãn trên bản đồ: nền trắng bo góc, có thể có đường dẫn tới điểm neo. */
function nhanBD(c, text, x, y, o = {}) {
  if (!coChu()) return;
  const tg = toiGian(), sz = o.sz || (tg ? 40 : 28), wt = o.wt || 600, lh = Math.round(sz * 1.2), px = tg ? 16 : 12, py = tg ? 8 : 6;
  const L = dongNhan(c, text, o.w || 600, sz, wt), bw = L.w + px * 2, bh = L.lines.length * lh - (lh - sz) + py * 2 + 8;
  const bx = o.align === 'right' ? x - bw : o.align === 'left' ? x : x - bw / 2, by = y;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  if (o.neo) {
    const [ax, ay] = o.neo;
    c.strokeStyle = 'rgba(15,30,58,.85)'; c.lineWidth = tg ? 3 : 2; c.beginPath();
    if (o.khuyu) { const my = by + bh / 2; c.moveTo(bx, my); c.lineTo(ax, my); c.lineTo(ax, ay); } // đường gấp khúc: ngang rồi dọc
    else { const sx = clamp(ax, bx + 10, bx + bw - 10), sy = ay > by + bh ? by + bh : ay < by ? by : by + bh / 2; c.moveTo(sx, sy); c.lineTo(ax, ay); }
    c.stroke();
    c.fillStyle = C.ink; c.beginPath(); c.arc(ax, ay, tg ? 7 : 4.5, 0, TAU); c.fill();
  }
  rrect(c, bx, by, bw, bh, 10); c.fillStyle = o.nen || 'rgba(255,255,255,.94)'; c.fill();
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  L.lines.forEach((ln, i) => {
    let xx = bx + px; const yy = by + py + 2 + sz * 0.9 + i * lh;
    for (const t of ln.toks) { if (!t.sp) { c.font = F(sz, t.b ? 700 : wt); c.fillStyle = t.b ? '#B45500' : C.ink; c.fillText(t.w, xx, yy); } xx += t.wd; }
  });
  c.restore();
}
function veBanDo(c, oLanh, oGio, t) {
  chuanBiBanDo(); capNhatAnh(oLanh);
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  c.save(); rrect(c, MAP.x0, MAP.y0, MAP.w, MAP.h, 14); c.clip();
  const gx = MX(GR.lon0 - GR.d / 2), gy = MY(GR.lat0 + (GR.ny - 0.5) * GR.d);
  c.imageSmoothingEnabled = true; c.drawImage(ANH.cv, gx, gy, GR.nx * GR.d * MAP.sx, GR.ny * GR.d * MAP.sy);
  // đẳng nhiệt 28,4°C (mảnh) và 27,6°C (đậm, nét đứt)
  for (const { L, seg } of ANH.duong) {
    c.strokeStyle = L < 28 ? 'rgba(10,46,92,.85)' : 'rgba(10,46,92,.4)'; c.lineWidth = L < 28 ? 2.4 : 1.6; c.setLineDash(L < 28 ? [9, 6] : []);
    c.beginPath(); for (let k = 0; k < seg.length; k += 4) { c.moveTo(seg[k], seg[k + 1]); c.lineTo(seg[k + 2], seg[k + 3]); } c.stroke(); c.setLineDash([]);
  }
  c.beginPath();
  for (const p of LAND) { p.forEach(([lo, la], i) => (i ? c.lineTo(MX(lo), MY(la)) : c.moveTo(MX(lo), MY(la)))); c.closePath(); }
  c.fillStyle = C.land; c.fill('nonzero'); c.strokeStyle = C.landLine; c.lineWidth = 1.1; c.lineJoin = 'round'; c.stroke();
  c.fillStyle = '#7A6A4E'; for (const [lo, la] of PARACEL.concat(SPRATLY)) { c.beginPath(); c.arc(MX(lo), MY(la), 3.2, 0, TAU); c.fill(); }
  // gió: mũi tên viền trắng; một vệt sáng chạy dọc thân cho thấy gió đang thổi
  if (oGio > 0.001) {
    const dx0 = Math.cos(HUONG_GIO), dy0 = -Math.sin(HUONG_GIO);
    for (const [lo, la] of DIEM_GIO) {
      const L = 30 * manhGio(lo, la) * oGio, x = MX(lo), y = MY(la), dx = dx0 * L, dy = dy0 * L;
      muiTenVien(c, x - dx, y - dy, x + dx, y + dy, { color: 'rgba(15,30,58,.78)', w: 3.2, head: 15 });
      if (!ST.giam && oGio > 0.99) { const u = ((t * 0.9 + lo * 0.13 + la * 0.07) % 1); cham(c, x - dx + 2 * dx * u * 0.8, y - dy + 2 * dy * u * 0.8, 3.2, 'rgba(255,255,255,.9)'); }
    }
  }
  c.restore();
  c.strokeStyle = C.line; c.lineWidth = 1.5; rrect(c, MAP.x0, MAP.y0, MAP.w, MAP.h, 14); c.stroke();
  if (coChu()) {
    const tg = toiGian();
    c.save(); c.font = F(tg ? 56 : 50, 700, true); c.fillStyle = 'rgba(27,78,143,.85)'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineJoin = 'round';
    const dongBD = ng(['BIỂN ĐÔNG'], ['EAST', 'VIETNAM', 'SEA']), lh = tg ? 60 : 54, bx = MX(LA_EN ? 116.2 : tg ? 115.3 : 115.6), by = MY(LA_EN ? 16.0 : 14.8);
    dongBD.forEach((s, k) => { const y = by + (k - (dongBD.length - 1) / 2) * lh; c.strokeText(s, bx, y); c.fillText(s, bx, y); });
    c.restore();
    nhanBD(c, ng('VIỆT NAM', 'VIETNAM'), MX(105.0), MY(16.2), { wt: 700, nen: 'rgba(255,255,255,.78)' });
    nhanBD(c, ng('TRUNG QUỐC', 'CHINA'), MX(111.6), MY(23.05), { wt: 700, nen: 'rgba(255,255,255,.78)' });
    if (tg) {
      // mức tối giản: hai nhãn quần đảo ở cột phải, chữ lớn, có đường dẫn
      nhanBD(c, ng('Quần đảo *Hoàng Sa* (Việt Nam)', '*Hoang Sa* Archipelago (Vietnam)'), 900, 180, { align: 'left', w: 470, khuyu: true, neo: [MX(112.1), MY(16.5)] });
      nhanBD(c, ng('Quần đảo *Trường Sa* (Việt Nam)', '*Truong Sa* Archipelago (Vietnam)'), 900, 680, { align: 'left', w: 470, khuyu: true, neo: [MX(114.2), MY(9.4)] });
    } else {
      nhanBD(c, ng('Quần đảo *Hoàng Sa* (Việt Nam)', '*Hoang Sa* Archipelago (Vietnam)'), MX(115.0), MY(20.3), { w: 330, neo: [MX(112.1), MY(16.7)] });
      nhanBD(c, ng('Quần đảo *Trường Sa* (Việt Nam)', '*Truong Sa* Archipelago (Vietnam)'), MX(114.6), MY(7.0), { w: 330, neo: [MX(114.2), MY(9.3)] });
    }
  }
}
/** Chú giải bản đồ ở cột phải (mức đầy đủ): thang màu nhiệt độ, đường 27,6°C, gió. */
function chuGiaiBanDo(c, y0) {
  if (!dayDu()) return;
  const x = 900, w = 500, h = 250;
  rrect(c, x, y0, w, h, 14); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
  chu(c, ng('Nhiệt độ mặt biển tháng 8 (°C)', 'August sea temperature (°C)'), x + 22, y0 + 42, { sz: 28, w: 700, color: C.navy, halo: false });
  const bx = x + 22, bw = w - 44, by = y0 + 62, T0 = 26, T1 = 30, px = (T) => bx + ((T - T0) / (T1 - T0)) * bw;
  const g = c.createLinearGradient(bx, 0, bx + bw, 0);
  for (let T = T0; T <= T1 + 1e-6; T += 0.25) { const m = mauSST(T); g.addColorStop((T - T0) / (T1 - T0), `rgb(${m.map(Math.round).join(',')})`); }
  rrect(c, bx, by, bw, 28, 6); c.fillStyle = g; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1; c.stroke();
  for (let T = 26; T <= 30; T++) { c.fillStyle = C.slate; c.fillRect(px(T) - 1, by + 28, 2, 8); chu(c, String(T), px(T), by + 62, { sz: 24, align: 'center', color: C.slate, halo: false }); }
  const y2 = y0 + 168;
  c.strokeStyle = 'rgba(10,46,92,.85)'; c.lineWidth = 2.4; c.setLineDash([9, 6]); c.beginPath(); c.moveTo(bx, y2 - 9); c.lineTo(bx + 46, y2 - 9); c.stroke(); c.setLineDash([]);
  chu(c, ng('Ranh giới nước lạnh 27,6°C', 'Cold-water edge, 27.6°C'), bx + 60, y2, { sz: 24, halo: false });
  muiTen(c, bx, y2 + 52, bx + 46, y2 + 30, { color: 'rgba(15,30,58,.78)', w: 3.2, head: 15 });
  chu(c, ng('Gió mùa Tây Nam', 'Southwest monsoon'), bx + 60, y2 + 50, { sz: 24, halo: false });
}

/* ---------- Cảnh 1: câu hỏi mở đầu ---------- */
function canh1(c, t) {
  veBanDo(c, ep(t, 0.5, 3), ep(t, 3, 6), t);
  chuGiaiBanDo(c, 130);
  const aQ = ep(t, 6, 7.5);
  if (coChu() && aQ > 0) {
    c.save(); c.globalAlpha = aQ;
    c.strokeStyle = C.orange; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.ellipse(MX(110.4), MY(11.7), 2.4 * MAP.sx, 1.6 * MAP.sy, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    chu(c, '?', MX(112.9) + 26, MY(11.7) - 40, { sz: toiGian() ? 110 : 84, w: 700, color: C.orangeDark });
    c.restore();
  }
  chuThich(c, ng('Mùa hè, khắp Biển Đông nước ấm khoảng 29°C, nhưng ngoài khơi Nam Trung Bộ lại có một vùng nước lạnh hơn. Gió mùa Tây Nam thổi gần như song song với bờ, không thổi nước lạnh vào. Vậy nước lạnh từ đâu ra?',
    'In summer the East Vietnam Sea is about 29°C almost everywhere, yet a patch of cooler water appears off south-central Vietnam. The southwest monsoon blows almost parallel to the coast, not towards it. So where does the cold water come from?'), 900, 400, 500, fade(t, 7, 99), { vien: C.orange });
}

/* ---------- Cảnh 2: Nansen ---------- */
const S2 = { alpha: (30 * Math.PI) / 180, t0: 16, v: 34 }; // băng trôi lệch 30° sang phải gió (Nansen quan sát 20–40°)
function canh2(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  // biển, nhìn từ trên
  rrect(c, 40, 110, 760, 820, 16); c.fillStyle = '#D9ECF8'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
  // vệt gió thổi lên phía Bắc (lên trên)
  c.save(); rrect(c, 40, 110, 760, 820, 16); c.clip();
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
    const x = 100 + i * 128, y = 900 - (((t * 60 + j * 190 + i * 70) % 950));
    muiTen(c, x, y + 50, x, y - 10, { color: 'rgba(84,110,143,.45)', w: 3, head: 13 });
  }
  c.restore();
  // tảng băng trôi
  const x0 = 300, y0 = 820; const s = clamp(t - S2.t0, 0, 16) * S2.v;
  const dx = Math.sin(S2.alpha), dy = -Math.cos(S2.alpha);
  duongCong(c, [[x0, y0], [x0, y0 - 640]], { color: C.slate, w: 3, dash: [12, 10] });
  if (s > 1) duongCong(c, [[x0, y0], [x0 + dx * s, y0 + dy * s]], { color: C.orange, w: 5 });
  const bx = x0 + dx * s, by = y0 + dy * s;
  c.save(); c.translate(bx, by); c.rotate(0.3);
  c.beginPath(); [[-46, -20], [-18, -42], [30, -36], [50, -6], [36, 30], [-10, 40], [-44, 18]].forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath();
  c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.ocean; c.lineWidth = 3; c.stroke(); c.restore();
  if (s > 120) cungGoc(c, x0, y0, 120, -Math.PI / 2, -Math.PI / 2 + S2.alpha, '30°');
  if (coChu()) {
    if (dayDu()) {
      chu(c, ng('Gió', 'Wind'), x0 - 18, 190, { sz: 32, w: 700, align: 'right', color: C.slate });
      chu(c, ng('Đường băng trôi', 'Ice drift track'), x0 + dx * 300 + 28, y0 + dy * 300 + 10, { sz: 30, w: 600, color: C.orangeDark, a: prog(s, 300, 340) });
    } else chu(c, ng('Lệch phải', 'To the right'), 760, 190, { sz: 60, w: 700, align: 'right', color: C.orangeDark, a: prog(s, 200, 260) });
  }
  // sơ đồ lực
  const aL = ep(t, 22, 23.5);
  if (aL > 0) {
    c.save(); c.globalAlpha = aL;
    const ox = 1110, oy = 430, d = 190, cc = d * Math.tan(S2.alpha), Wm = Math.hypot(d, cc);
    const vx = dx, vy = dy, rx = -dy, ry = dx; // r: bên phải hướng trôi (toạ độ màn hình)
    if (dayDu()) { rrect(c, 840, 120, 580, 500, 16); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke(); chu(c, ng('Ba lực trên tảng băng', 'Three forces on the ice'), 1130, 168, { sz: 32, w: 700, align: 'center', color: C.navy, halo: false }); }
    const u2 = ep(t, 27, 29.5); // đưa ba lực về nối đuôi thành tam giác
    const Wv = [0, -Wm], Fv = [-vx * d, -vy * d], Cv = [rx * cc, ry * cc];
    // gốc mỗi lực: lúc đầu cùng ở O; sau đó W từ O, F nối đuôi W, C nối đuôi F (tổng = 0)
    const goc = [[ox, oy], [lerp(ox, ox + Wv[0], u2), lerp(oy, oy + Wv[1], u2)], [lerp(ox, ox + Wv[0] + Fv[0], u2), lerp(oy, oy + Wv[1] + Fv[1], u2)]];
    const vec = [Wv, Fv, Cv], mau = [C.slate, C.red, C.ocean];
    const tam = [goc.reduce((p, g, i) => p + g[0] + vec[i][0] / 2, 0) / 3, goc.reduce((p, g, i) => p + g[1] + vec[i][1] / 2, 0) / 3];
    const tamX = lerp(ox, tam[0], u2), tamY = lerp(oy, tam[1], u2);
    if (u2 < 1) muiTen(c, ox, oy, ox + vx * 170, oy + vy * 170, { color: C.orange, w: 3, dash: [8, 7], head: 16, a: 1 - u2 });
    for (let i = 0; i < 3; i++) muiTen(c, goc[i][0], goc[i][1], goc[i][0] + vec[i][0], goc[i][1] + vec[i][1], { color: mau[i], w: 8, head: 28 });
    if (u2 < 0.05) cham(c, ox, oy, 10, C.navy, '#fff');
    if (coChu()) {
      const sz = dayDu() ? 28 : 40, ten = [ng('W: gió', 'W: wind'), ng('F: ma sát', 'F: drag'), 'C: Coriolis'];
      if (u2 <= 0.5) {
        // ba lực cùng đặt tại tảng băng: nhãn đặt bên cạnh từng mũi tên
        chu(c, ten[0], ox - 18, oy + Wv[1] * 0.6, { sz, w: 700, align: 'right', color: mau[0] });
        chu(c, ten[1], ox + Fv[0] * 0.6 - 24, oy + Fv[1] * 0.6 + 10, { sz, w: 700, align: 'right', color: mau[1] });
        chu(c, ten[2], ox + Cv[0] + 10, oy + Cv[1] + 52, { sz, w: 700, align: 'center', color: mau[2] });
      } else for (let i = 0; i < 3; i++) {
        const mx = goc[i][0] + vec[i][0] * 0.5, my = goc[i][1] + vec[i][1] * 0.5;
        let nx = mx - tamX, ny = my - tamY; const n = Math.hypot(nx, ny) || 1; nx /= n; ny /= n;
        chu(c, ten[i], mx + nx * 62, my + ny * 40 + 10, { sz, w: 700, align: nx > 0.3 ? 'left' : nx < -0.3 ? 'right' : 'center', color: mau[i] });
      }
      if (dayDu() && u2 < 0.5) chu(c, ng('hướng trôi', 'drift'), ox + vx * 170 + 14, oy + vy * 170 - 8, { sz: 26, color: C.orangeDark, a: 1 - u2 * 2 });
      if (dayDu() && u2 > 0.6) chu(c, 'W + F + C = 0', 1130, 595, { sz: 34, w: 700, align: 'center', color: C.navy, a: prog(u2, 0.6, 1) });
    }
    c.restore();
  }
  chuThich(c, ng('Ma sát ngược hướng trôi, Coriolis vuông góc về bên phải. Muốn ba lực cân bằng thì băng phải trôi lệch sang phải gió.', 'Drag opposes the drift and Coriolis acts at right angles to its right. For the three forces to balance, the ice must drift to the right of the wind.'), 860, 650, 540, fade(t, 30, 99), { sz: 28, vien: C.orange });
}

/* ---------- Xoắn ốc Ekman: vận tốc theo độ sâu ---------- */
// z: độ sâu chia cho D_E. Góc lệch phải so với gió θ = 45° + 180°·z; độ lớn e^(−π·z).
const lechPhai = (z) => Math.PI / 4 + Math.PI * z;
const doLon = (z) => Math.exp(-Math.PI * z);
const SO_LOP = 10;

/* ---------- Cảnh 3: xoắn ốc ---------- */
// Hình chiếu xiên: Đông sang phải, Bắc chéo lên phải, độ sâu xuống dưới.
const P3 = { ox: 420, oy: 330, kz: 500, Lmax: 220 };
const chieu = (E, N, z) => [P3.ox + E + 0.62 * N, P3.oy - 0.36 * N + P3.kz * z];
function canh3(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const A = 190;
  // khối nước
  const mat = (z) => [chieu(-A, -A, z), chieu(A, -A, z), chieu(A, A, z), chieu(-A, A, z)];
  const day = mat(1.05), tren = mat(0);
  c.save(); c.beginPath(); [tren[0], tren[1], day[1], day[0]].forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
  const g = c.createLinearGradient(0, P3.oy, 0, P3.oy + P3.kz); g.addColorStop(0, 'rgba(96,192,240,.30)'); g.addColorStop(1, 'rgba(27,78,143,.30)'); c.fillStyle = g; c.fill(); c.restore();
  c.save(); c.beginPath(); tren.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = 'rgba(96,192,240,.35)'; c.fill(); c.strokeStyle = C.ocean; c.lineWidth = 2; c.stroke(); c.restore();
  c.save(); c.strokeStyle = 'rgba(27,78,143,.5)'; c.lineWidth = 1.5; c.setLineDash([8, 8]);
  c.beginPath(); day.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.stroke();
  for (const k of [0, 1, 3]) { c.beginPath(); c.moveTo(tren[k][0], tren[k][1]); c.lineTo(day[k][0], day[k][1]); c.stroke(); }
  c.restore();
  // trục giữa
  const [ax, ay] = chieu(0, 0, 0), [bx, by] = chieu(0, 0, 1);
  duongCong(c, [[ax, ay], [bx, by]], { color: C.navy, w: 3 });
  // gió trên mặt (thổi về phía Bắc)
  const [g1x, g1y] = chieu(-90, -60, -0.2), [g2x, g2y] = chieu(-90, 230, -0.2);
  gio(c, g1x, g1y, g2x, g2y, t, { w: 7, head: 28 });
  if (coChu()) chu(c, ng('Gió', 'Wind'), g2x + 18, g2y + 8, { sz: dayDu() ? 30 : 48, w: 700, color: C.slate });
  // mũi tên từng lớp
  const nHien = (t - 36) / 1.1;
  const dinh = [];
  for (let k = 0; k <= SO_LOP; k++) {
    const z = k / SO_LOP; const a = clamp(nHien - k + 1, 0, 1); if (a <= 0) continue;
    const th = lechPhai(z), L = P3.Lmax * doLon(z);
    const [x1, y1] = chieu(0, 0, z), [x2, y2] = chieu(L * Math.sin(th), L * Math.cos(th), z);
    dinh.push([x2, y2]);
    muiTen(c, x1, y1, lerp(x1, x2, a), lerp(y1, y2, a), { color: k === 0 ? C.orange : C.ocean, w: k === 0 ? 7 : 5, head: k === 0 ? 24 : 18 });
  }
  // đường xoắn ốc qua các đầu mũi tên
  const uX = ep(t, 48.5, 51);
  if (uX > 0) {
    const pts = []; for (let i = 0; i <= 120 * uX; i++) { const z = i / 120; const th = lechPhai(z), L = P3.Lmax * doLon(z); pts.push(chieu(L * Math.sin(th), L * Math.cos(th), z)); }
    duongCong(c, pts, { color: C.orangeDark, w: 3, dash: [6, 6] });
  }
  if (coChu()) {
    const sz = dayDu() ? 28 : 44;
    if (nHien > 1) chu(c, dayDu() ? ng('Dòng mặt V₀: lệch 45°', 'Surface current: 45° right') : ng('Lệch 45°', '45° right'), chieu(0, 0, 0)[0] - 30, P3.oy - 30, { sz, w: 700, align: 'right', color: C.orangeDark });
    if (nHien > SO_LOP + 1 && dayDu()) {
      const [dx, dy] = chieu(0, 0, 1);
      chu(c, ng('Đáy lớp Ekman, z = D_E', 'Ekman layer bottom, z = D_E'), dx - 24, dy + 8, { sz: 26, w: 600, align: 'right', color: C.navy });
    }
  }
  // biểu đồ nhìn từ trên (hodograph)
  const hx = 1130, hy = dayDu() ? 450 : 560, hs = dayDu() ? 180 : 230;
  if (dayDu()) { rrect(c, 900, 120, 500, 470, 16); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke(); chu(c, ng('Nhìn từ trên xuống', 'Seen from above'), 1150, 165, { sz: 30, w: 700, align: 'center', color: C.navy, halo: false }); }
  {
    gio(c, hx, hy, hx, hy - hs * 1.25, t, { w: 6, head: 24 });
    if (dayDu()) chu(c, ng('Gió', 'Wind'), hx - 16, hy - hs * 1.25 + 22, { sz: 26, w: 700, align: 'right', color: C.slate });
    for (let k = 0; k <= SO_LOP; k++) {
      const z = k / SO_LOP; const a = clamp(nHien - k + 1, 0, 1); if (a <= 0) continue;
      const th = lechPhai(z), L = hs * doLon(z);
      muiTen(c, hx, hy, hx + L * Math.sin(th) * a, hy - L * Math.cos(th) * a, { color: k === 0 ? C.orange : C.ocean, w: k === 0 ? 6 : 4, head: k === 0 ? 20 : 14 });
    }
    if (uX > 0) { const pts = []; for (let i = 0; i <= 120 * uX; i++) { const z = i / 120; const th = lechPhai(z), L = hs * doLon(z); pts.push([hx + L * Math.sin(th), hy - L * Math.cos(th)]); } duongCong(c, pts, { color: C.orangeDark, w: 3, dash: [6, 6] }); }
    if (nHien > 1.5) cungGoc(c, hx, hy, 70, -Math.PI / 2, -Math.PI / 4, '45°', { sz: dayDu() ? 26 : 40 });
    cham(c, hx, hy, 7, C.navy, '#fff');
  }
  chuThich(c, ng('Mỗi lớp nước kéo lớp bên dưới, nên càng xuống sâu dòng chảy càng yếu và càng xoay sang phải. Ở đáy lớp Ekman, tốc độ chỉ còn khoảng 4 % (e^−π) và nước chảy ngược chiều dòng mặt.',
    'Each layer drags the one below it, so with depth the current weakens and turns further to the right. At the bottom of the Ekman layer the speed is only about 4% (e^−π) of the surface value and flows opposite to the surface current.'), 900, 610, 500, fade(t, 51.5, 99), { sz: 26, vien: C.orange });
}

/* ---------- Cảnh 4: vận chuyển tổng ---------- */
const DZ = 0.1, N4 = 15; // lớp dày 0,1·D_E, cộng tới 1,5·D_E
function canh4(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const bac = DK.banCau === 'bac', s = bac ? 1 : -1;
  const G = 560 / 0.225; // px cho mỗi (đơn vị V₀·D_E)
  const x0 = 720 - s * 300, y0 = 600;
  // gió
  gio(c, 110, 760, 110, 360, t, { w: 7, head: 28 });
  if (coChu()) chu(c, ng('Gió', 'Wind'), 134, 380, { sz: dayDu() ? 30 : 48, w: 700, color: C.slate });
  // xích các mũi tên
  const n = clamp((t - 0.3) / 0.32, 0, N4);
  let x = x0, y = y0;
  for (let k = 0; k < Math.ceil(n); k++) {
    const z = (k + 0.5) * DZ, th = lechPhai(z), L = G * doLon(z) * DZ * clamp(n - k, 0, 1);
    const x2 = x + s * L * Math.sin(th), y2 = y - L * Math.cos(th);
    muiTen(c, x, y, x2, y2, { color: k === 0 ? C.orange : C.ocean, w: 5, head: Math.min(18, L * 0.5) });
    x = x2; y = y2;
  }
  cham(c, x0, y0, 9, C.navy, '#fff');
  const aR = ep(t, 5.2, 6);
  if (aR > 0) {
    // tổng chính xác: |∫| = 1/(π√2), hướng 90°
    muiTen(c, x0, y0, x0 + s * 560 * aR, y0, { color: C.orangeDark, w: 10, head: 34 });
    cungGoc(c, x0, y0, 120, -Math.PI / 2, bac ? 0 : -Math.PI, '90°', { sz: dayDu() ? 30 : 44 });
    if (coChu()) {
      const tx = bac ? ng('Vận chuyển Ekman: 90° bên PHẢI gió', 'Ekman transport: 90° to the RIGHT of the wind') : ng('Vận chuyển Ekman: 90° bên TRÁI gió', 'Ekman transport: 90° to the LEFT of the wind');
      if (dayDu()) chu(c, tx, 720, 700, { sz: 34, w: 700, align: 'center', color: C.orangeDark, a: aR });
      else chu(c, bac ? ng('90° bên phải', '90° right') : ng('90° bên trái', '90° left'), 720, 720, { sz: 60, w: 700, align: 'center', color: C.orangeDark, a: aR });
    }
  }
  chuThich(c, ng('Cộng vận chuyển của mọi lớp nước, nối đuôi nhau: tổng lượng nước bị đẩy đi vuông góc với gió, dù dòng mặt chỉ lệch 45°.', 'Add the transport of every layer, tail to head: the total water pushed by the wind moves at right angles to it, even though the surface current is only 45° off.'), 720, 770, 900, fade(t, 6, 99, 0.4), { sz: 28, center: true });
}

/* ---------- Cảnh 5: tính toán ---------- */
function canh5(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const U = DK.gio, phi = DK.viDo, f = fCor(phi);
  const tau = RHO_A * CD * U * U, M = tau / f, Q = tau / (RHO * f), Q100 = Q * 1e5, DE = doSauEkman(U, phi), V0 = dongMat(U, phi);
  const gan = phi < 10;
  // ---- nhìn từ trên: nước bị đẩy đi, xoắn ốc các lớp, gió và vận chuyển tổng ----
  const px0 = 40, py0 = 130, pw = 470, ph = 790, ox = 210, oy = 640;
  rrect(c, px0, py0, pw, ph, 16); c.fillStyle = '#D9ECF8'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
  c.save(); rrect(c, px0, py0, pw, ph, 16); c.clip();
  // hạt nước trôi theo hướng vận chuyển (sang phải): Q càng lớn trôi càng nhanh (số vòng trong 6 s là số nguyên để lặp liền)
  const kQ = Q < 1.5 ? 1 : Q < 5 ? 2 : Q < 15 ? 3 : 4, kG = U < 6 ? 1 : U < 12 ? 2 : 3;
  const ngau = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  // các hàng vệt nước trôi sang phải (hướng vận chuyển)
  c.strokeStyle = 'rgba(27,78,143,.22)'; c.lineWidth = 5; c.lineCap = 'round';
  for (let r = 0; r < 8; r++) for (let i = 0; i < 5; i++) {
    const x = px0 + ((i * pw) / 5 + (r % 2) * 47 + (ST.giam ? 0 : kQ * pw * (t / 6))) % pw, y = py0 + 110 + r * 92;
    c.beginPath(); c.moveTo(x - 22, y); c.lineTo(x + 22, y); c.stroke();
  }
  // vệt gió chạy lên (gió thổi về phía Bắc)
  c.strokeStyle = 'rgba(84,110,143,.35)'; c.lineWidth = 2.5;
  for (let i = 0; i < 10; i++) {
    const x = px0 + 28 + ngau(i, 3) * (pw - 56), y = py0 + ph - ((ngau(i, 4) * ph + (ST.giam ? 0 : kG * ph * (t / 6))) % ph);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 30); c.stroke();
  }
  c.restore();
  // xoắn ốc Ekman: dòng chảy các lớp từ mặt xuống D_E, lệch dần sang phải và yếu dần
  const Ls = 150, dinh = []; let mat = null;
  for (let k = 0; k <= 10; k++) {
    const z = k / 10, a = ((-90 + 45 + 180 * z) * Math.PI) / 180, L = Ls * Math.exp(-Math.PI * z);
    dinh.push([ox + Math.cos(a) * L, oy + Math.sin(a) * L]); if (!k) mat = dinh[0];
    if (k % 2 === 0) muiTen(c, ox, oy, ox + Math.cos(a) * L, oy + Math.sin(a) * L, { color: `rgba(27,78,143,${(0.95 - 0.07 * k).toFixed(2)})`, w: 3.5, head: Math.max(8, 16 - k) });
  }
  duongCong(c, dinh, { color: 'rgba(27,78,143,.6)', w: 2, dash: [5, 5] });
  const Lg = 18 * U, Lq = Math.min(36 * Q, 260);
  gio(c, ox, oy, ox, oy - Lg, t, { w: 7, head: 26 });
  if (36 * Q > 260) duongCong(c, [[ox + 260, oy], [ox + 284, oy]], { color: C.orangeDark, w: 4, dash: [6, 6] });
  muiTenVien(c, ox, oy, ox + Lq, oy, { color: C.orangeDark, w: 10, head: 32 });
  cham(c, ox, oy, 8, C.navy, '#fff');
  if (coChu()) {
    if (dayDu()) {
      chu(c, ng('Gió', 'Wind'), ox - 16, oy - Lg + 10, { sz: 28, w: 700, align: 'right', color: C.slate });
      chu(c, ng('Vận chuyển Q', 'Transport Q'), ox + 10, oy + 60, { sz: 28, w: 700, color: C.orangeDark });
      chu(c, ng('Dòng mặt', 'Surface current'), Math.min(mat[0], px0 + pw - 100), mat[1] - 16, { sz: 24, w: 600, align: 'center', color: C.ocean });
      chu(c, ng('Càng sâu, dòng càng yếu', 'Deeper layers are weaker'), px0 + pw / 2, py0 + ph - 62, { sz: 22, align: 'center', color: C.ocean });
      chu(c, ng('và lệch thêm sang phải', 'and turn further right'), px0 + pw / 2, py0 + ph - 32, { sz: 22, align: 'center', color: C.ocean });
      chu(c, ng('Nhìn từ trên xuống', 'Seen from above'), px0 + pw / 2, py0 + 50, { sz: 28, w: 700, align: 'center', color: C.navy });
    }
  }
  // ---- cột độ sâu: tốc độ dòng giảm dần theo độ sâu, lớp Ekman dày D_E ----
  const gx = 600, gw = 230, gy0 = 200, gy1 = 860, maxD = 400, py = (d) => gy0 + ((gy1 - gy0) * clamp(d, 0, maxD)) / maxD;
  const gnc = c.createLinearGradient(0, gy0, 0, gy1); gnc.addColorStop(0, '#CFE6F6'); gnc.addColorStop(1, '#5F93C8');
  c.fillStyle = gnc; c.fillRect(gx, gy0, gw, gy1 - gy0);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(gx, gy0, gw, py(DE) - gy0);
  for (let z = 0; z <= maxD; z += 25) {
    const L = (gw - 30) * Math.exp((-Math.PI * z) / DE); if (L < 5) continue;
    const y = py(z) + (z === 0 ? 8 : z === maxD ? -8 : 0);
    muiTen(c, gx + 10, y, gx + 10 + L, y, { color: C.navy, w: 3, head: Math.min(14, L * 0.6) });
    if (!ST.giam) { const u = (t / 3 + z * 0.0137) % 1; cham(c, gx + 10 + u * L * 0.85, y, 4, '#fff'); }
  }
  c.strokeStyle = C.line; c.lineWidth = 1.5; c.strokeRect(gx, gy0, gw, gy1 - gy0);
  if (DE <= maxD) { c.save(); c.strokeStyle = C.orangeDark; c.lineWidth = 3; c.setLineDash([10, 7]); c.beginPath(); c.moveTo(gx - 6, py(DE)); c.lineTo(gx + gw + 6, py(DE)); c.stroke(); c.restore(); }
  if (dayDu()) {
    for (let d = 0; d <= maxD; d += 100) { c.fillStyle = C.slate; c.fillRect(gx - 12, py(d) - 1, 12, 2); chu(c, vn(d) + ' m', gx - 18, py(d) + 9, { sz: 24, align: 'right', color: C.slate }); }
    chu(c, ng('Tốc độ dòng theo độ sâu', 'Speed with depth'), gx + gw / 2, gy0 - 22, { sz: 24, w: 700, align: 'center', color: C.navy });
  }
  if (coChu()) {
    const nhanDE = 'D_E = ' + (DE > maxD ? '> ' + vn(maxD) : vn(DE)) + ' m';
    if (dayDu()) chu(c, nhanDE, gx + gw - 8, DE > maxD ? gy1 - 14 : py(DE) - 12, { sz: 28, w: 700, align: 'right', color: C.orangeDark });
    else chu(c, nhanDE, gx + gw / 2, DE > maxD ? gy1 - 14 : py(DE) + 52, { sz: 40, w: 700, align: 'center', color: C.orangeDark });
  }
  // bảng số
  const bx = 900;
  if (dayDu()) {
    rrect(c, bx, 120, 500, 676, 16); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
    const dong = [
      [ng('Gió U₁₀', 'Wind U₁₀'), vn(U) + ' m/s'],
      [ng('Vĩ độ φ', 'Latitude φ'), vn(phi) + '°N'],
      ['f = 2Ω·sin φ', khoaHoc(f, 2) + ' s⁻¹'],
      ['τ = ρa·C_D·U₁₀²', vn(tau, tau < 0.1 ? 3 : 2) + ' N/m²'],
      ['M = τ / f', vn(M) + ' kg/(m·s)'],
    ];
    dong.forEach(([k, v], i) => { chu(c, k, bx + 24, 176 + i * 54, { sz: 28, color: C.slate, halo: false }); chu(c, v, bx + 476, 176 + i * 54, { sz: 28, w: 600, align: 'right', halo: false }); });
    chu(c, ng('Q = τ / (ρf), trên 1 m chiều ngang', 'Q = τ / (ρf), per metre across'), bx + 24, 470, { sz: 28, color: C.slate, halo: false });
    chu(c, vn(Q, Q < 10 ? 2 : 1) + ' m²/s', bx + 24, 522, { sz: 46, w: 700, color: C.orangeDark, halo: false });
    chu(c, ng('100 km bờ: ', '100 km of coast: ') + vn(Q100 / 1e6, 2) + ' Sv', bx + 24, 574, { sz: 30, w: 600, color: C.orangeDark, halo: false });
    chu(c, ng('Độ sâu lớp Ekman D_E', 'Ekman depth D_E'), bx + 24, 640, { sz: 28, color: C.slate, halo: false });
    chu(c, vn(DE) + ' m', bx + 24, 690, { sz: 42, w: 700, color: C.navy, halo: false });
    chu(c, ng('Dòng mặt V₀ ≈ ', 'Surface current V₀ ≈ ') + vn(V0, 2) + ' m/s', bx + 24, 760, { sz: 30, w: 600, color: C.ocean, halo: false });
  } else if (toiGian()) {
    chu(c, 'Q = ' + vn(Q, Q < 10 ? 1 : 0) + ' m²/s', 1390, 300, { sz: 60, w: 700, align: 'right', color: C.orangeDark });
  }
  if (gan) chuThich(c, ng('Gần xích đạo f tiến tới 0 nên Q quá lớn: lý thuyết Ekman không còn đúng (công thức V₀ chỉ dùng khi |φ| ≥ 10°).', 'Near the equator f approaches 0 and Q becomes huge: Ekman theory breaks down (the V₀ formula holds only for |φ| ≥ 10°).'), 900, 808, 500, 1, { sz: 22, vien: C.red });
  else chuThich(c, ng('Gió mạnh gấp đôi thì τ và Q gấp bốn. Cùng một gió, càng gần xích đạo Q càng lớn vì f nhỏ.', 'Double the wind and τ and Q grow fourfold. The same wind gives a larger Q nearer the equator, where f is smaller.'), 900, 808, 500, 1, { sz: 22 });
}

/* ---------- Cảnh 6: nước trồi ven bờ ---------- */
// Đáy biển là một đường cong trơn: bãi biển thoải, sườn bờ dốc rồi thềm lục địa xa bờ thoải dần.
const X_BO = 560, Y_MAT6 = 262;
const dayAt = (x) => (x <= X_BO ? Y_MAT6 : Y_MAT6 + 600 * (1 - Math.exp(-(x - X_BO) / 190)) * (0.82 + 0.18 * ease((x - X_BO) / 500)));
// Mặt đất liền: lượn nhẹ, nối trơn xuống bãi biển ở X_BO.
const datAt = (x) => (x >= X_BO ? Y_MAT6 : Y_MAT6 - 62 * ease((X_BO - x) / 300) + 9 * Math.sin(x / 70) * ease((X_BO - 40 - x) / 200));
/** Làm trơn đa giác khép kín (Chaikin). */
function chaikin(pts, lan) {
  let p = pts;
  for (let k = 0; k < lan; k++) { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; q.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); } p = q; }
  return p;
}
const VONG6 = chaikin([[680, 292], [1320, 292], [1320, 600], [780, 600]], 4);
const DAI6 = (() => { const d = [0]; for (let i = 1; i <= VONG6.length; i++) { const a = VONG6[i - 1], b = VONG6[i % VONG6.length]; d.push(d[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } return d; })();
function diemTrenVong(u) {
  const s = (((u % 1) + 1) % 1) * DAI6[DAI6.length - 1];
  for (let i = 1; i < DAI6.length; i++) if (s <= DAI6[i]) { const a = VONG6[i - 1], b = VONG6[i % VONG6.length]; const k = (s - DAI6[i - 1]) / (DAI6[i] - DAI6[i - 1]); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
  return VONG6[0];
}
function canh6(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const troi = DK.chieuGio === 'bac';
  const yMat = Y_MAT6;
  // nước: lớp ấm phía trên, lớp lạnh dưới nêm nhiệt
  c.save(); c.beginPath(); c.moveTo(X_BO, yMat); c.lineTo(W, yMat); for (let x = W; x >= X_BO; x -= 6) c.lineTo(x, dayAt(x)); c.closePath(); c.clip();
  c.fillStyle = '#F9D7A8'; c.fillRect(0, yMat, W, SRC_Y - yMat);
  const tc = (x) => { const u = ease((x - 600) / 650); return troi ? lerp(300, 560, u) : lerp(800, 560, u); };
  c.beginPath(); c.moveTo(0, tc(0)); for (let x = 0; x <= W; x += 10) c.lineTo(x, tc(x)); c.lineTo(W, SRC_Y); c.lineTo(0, SRC_Y); c.closePath();
  const g = c.createLinearGradient(0, 300, 0, 900); g.addColorStop(0, '#7FC3EE'); g.addColorStop(1, '#2F6FB5'); c.fillStyle = g; c.fill();
  c.strokeStyle = C.navy; c.lineWidth = 2.5; c.setLineDash([10, 8]); c.beginPath(); for (let x = X_BO; x <= W; x += 10) (x === X_BO ? c.moveTo(x, tc(x)) : c.lineTo(x, tc(x))); c.stroke(); c.setLineDash([]);
  // hạt nước chạy theo vòng
  for (let i = 0; i < 26; i++) { const p = diemTrenVong(i / 26 + (troi ? 1 : -1) * t / 8); cham(c, p[0], p[1], 6, 'rgba(15,30,58,.55)'); }
  c.restore();
  // đất liền
  c.beginPath(); c.moveTo(0, datAt(0)); for (let x = 6; x <= X_BO; x += 6) c.lineTo(x, datAt(x)); for (let x = X_BO; x <= W; x += 6) c.lineTo(x, dayAt(x)); c.lineTo(W, dayAt(W)); c.lineTo(W, SRC_Y); c.lineTo(0, SRC_Y); c.closePath();
  const gd = c.createLinearGradient(0, 200, 0, SRC_Y); gd.addColorStop(0, '#EADBB8'); gd.addColorStop(1, '#D9C59A'); c.fillStyle = gd; c.fill();
  c.strokeStyle = C.landLine; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, datAt(0)); for (let x = 6; x <= X_BO; x += 6) c.lineTo(x, datAt(x)); for (let x = X_BO; x <= W; x += 6) c.lineTo(x, dayAt(x)); c.lineTo(W, dayAt(W)); c.stroke();
  c.strokeStyle = C.ocean; c.lineWidth = 3; c.beginPath(); c.moveTo(560, yMat); c.lineTo(W, yMat); c.stroke();
  // vận chuyển Ekman trên mặt
  const s = troi ? 1 : -1;
  muiTen(c, troi ? 760 : 1180, 238, troi ? 1180 : 760, 238, { color: C.orangeDark, w: 9, head: 30 });
  // chiều dòng ở vòng
  muiTen(c, 735, troi ? 530 : 370, 712, troi ? 390 : 510, { color: C.navy, w: 6, head: 22 });
  // ký hiệu gió vào/ra trang
  const wx = 1300, wy = 160;
  c.beginPath(); c.arc(wx, wy, 30, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.slate; c.lineWidth = 4; c.stroke();
  if (troi) { c.beginPath(); c.moveTo(wx - 18, wy - 18); c.lineTo(wx + 18, wy + 18); c.moveTo(wx + 18, wy - 18); c.lineTo(wx - 18, wy + 18); c.stroke(); } else cham(c, wx, wy, 9, C.slate);
  if (coChu()) {
    if (dayDu()) {
      chu(c, troi ? ng('Gió thổi vào trong hình (về Bắc)', 'Wind blows into the page (north)') : ng('Gió thổi ra ngoài hình (về Nam)', 'Wind blows out of the page (south)'), wx - 44, wy + 10, { sz: 26, w: 600, align: 'right', color: C.slate });
      chu(c, troi ? ng('Vận chuyển Ekman ra khơi', 'Ekman transport offshore') : ng('Vận chuyển Ekman vào bờ', 'Ekman transport onshore'), 970, 222, { sz: 28, w: 700, align: 'center', color: C.orangeDark });
      chu(c, ng('Đất liền', 'Land'), 60, 300, { sz: 30, w: 700, color: C.landLine });
      chu(c, ng('Nêm nhiệt', 'Thermocline'), 1390, tc(1390) - 14, { sz: 26, w: 600, align: 'right', color: C.navy });
      chu(c, troi ? ng('Nước sâu lạnh, giàu dinh dưỡng trồi lên', 'Cold, nutrient-rich deep water rises') : ng('Nước mặt ấm dồn vào bờ và chìm xuống', 'Warm surface water piles up and sinks'), 1130, 720, { sz: 28, w: 600, align: 'center', color: troi ? C.navy : C.orangeDark });
    } else chu(c, troi ? ng('Nước trồi', 'Upwelling') : ng('Nước chìm', 'Downwelling'), 1390, 760, { sz: 60, w: 700, align: 'right', color: troi ? C.navy : C.orangeDark });
  }
  // bản đồ nhỏ nhìn từ trên
  if (dayDu()) {
    const mx = 50, my = 330, mw = 420, mh = 320;
    rrect(c, mx, my, mw, mh, 14); c.fillStyle = '#D9ECF8'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#E3D3B0'; c.fillRect(mx, my, 130, mh); c.strokeStyle = C.landLine; c.beginPath(); c.moveTo(mx + 130, my); c.lineTo(mx + 130, my + mh); c.stroke();
    chu(c, ng('Nhìn từ trên', 'From above'), mx + mw - 16, my + 40, { sz: 24, w: 700, align: 'right', color: C.navy, halo: false });
    chu(c, ng('Bờ', 'Coast'), mx + 65, my + mh / 2 + 10, { sz: 24, w: 600, align: 'center', color: C.landLine, halo: false });
    const cx = mx + 220, cy = my + mh / 2 + 20;
    gio(c, cx, cy + s * 100, cx, cy - s * 100, t, { w: 6, head: 22 });
    muiTen(c, cx + 40, cy, cx + 40 + s * 110, cy, { color: C.orangeDark, w: 7, head: 24 });
    chu(c, ng('Gió', 'Wind'), cx - 12, cy + (troi ? -76 : 90), { sz: 24, w: 700, align: 'right', color: C.slate, halo: false });
    chu(c, 'Q', cx + 40 + s * 60, cy - 18, { sz: 26, w: 700, align: 'center', color: C.orangeDark, halo: false });
  }
  chuThich(c, troi ? ng('Biển ở bên phải hướng gió, nên ở Bắc bán cầu nước mặt bị đẩy ra khơi. Nước từ độ sâu khoảng 100–300 m trồi lên thay chỗ.', 'The sea lies to the right of the wind, so in the Northern Hemisphere surface water is pushed offshore. Water from about 100–300 m deep rises to replace it.')
    : ng('Gió đổi chiều thì vận chuyển Ekman hướng vào bờ: nước mặt ấm dồn lại và chìm xuống, nêm nhiệt bị ép sâu.', 'Reverse the wind and the Ekman transport turns onshore: warm surface water piles up and sinks, pushing the thermocline down.'), 40, 680, 640, 1, { sz: 28 });
}

/* ---------- Cảnh 7: bơm Ekman ---------- */
function canh7(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const kieu = DK.kieuGio, xd = kieu === 'xich-dao';
  const len = kieu !== 'nghich'; // phân kỳ: nước trồi
  // nhìn từ trên
  rrect(c, 40, 120, 640, 760, 16); c.fillStyle = '#D9ECF8'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
  const cx = 360, cy = 520;
  if (!xd) {
    const R = 140, nuoc = kieu === 'thuan' ? 1 : -1; // thuận: ngược chiều kim đồng hồ
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8, cs = Math.cos(a), sn = -Math.sin(a);
      const px = cx + R * cs, py = cy + R * sn;
      const tx = -Math.sin(a) * nuoc, ty = -Math.cos(a) * nuoc; // tiếp tuyến (màn hình)
      gio(c, px - tx * 50, py - ty * 50, px + tx * 50, py + ty * 50, t, { w: 5, head: 20 });
      const r1 = len ? 195 : 275, r2 = len ? 275 : 195; // vận chuyển Ekman 90° bên phải gió: ra ngoài (thuận) hoặc vào trong (nghịch)
      muiTen(c, cx + r1 * cs, cy + r1 * sn, cx + r2 * cs, cy + r2 * sn, { color: C.orangeDark, w: 6, head: 20 });
    }
    cham(c, cx, cy, 30, len ? C.cold : C.orange, '#fff');
    if (coChu()) chu(c, len ? '↑' : '↓', cx, cy + 14, { sz: 40, w: 700, align: 'center', color: '#fff', halo: false });
    if (dayDu()) chu(c, kieu === 'thuan' ? ng('Gió xoáy thuận', 'Cyclonic wind') : ng('Gió xoáy nghịch', 'Anticyclonic wind'), cx, 172, { sz: 30, w: 700, align: 'center', color: C.navy });
    if (dayDu()) {
      muiTen(c, 90, 850, 150, 850, { color: C.slate, w: 5, head: 18 }); chu(c, ng('Gió', 'Wind'), 162, 859, { sz: 24, w: 600, color: C.slate });
      muiTen(c, 290, 850, 350, 850, { color: C.orangeDark, w: 6, head: 18 }); chu(c, ng('Vận chuyển Ekman', 'Ekman transport'), 362, 859, { sz: 24, w: 600, color: C.orangeDark });
    }
  } else {
    c.save(); c.strokeStyle = C.navy; c.lineWidth = 3; c.setLineDash([12, 8]); c.beginPath(); c.moveTo(60, cy); c.lineTo(660, cy); c.stroke(); c.restore();
    for (const yy of [cy - 150, cy, cy + 150]) for (const xx of [200, 420, 600]) gio(c, xx + 50, yy, xx - 50, yy, t, { w: 5, head: 20 });
    for (const xx of [150, 320, 490]) {
      const ph = (t / 2.5 + xx / 700) % 1;
      muiTen(c, xx, cy - 70, xx, cy - 190, { color: C.orangeDark, w: 6, head: 20 });
      muiTen(c, xx, cy + 70, xx, cy + 190, { color: C.orangeDark, w: 6, head: 20 });
      cham(c, xx, cy - lerp(70, 190, ph), 5, 'rgba(240,120,0,.6)'); cham(c, xx, cy + lerp(70, 190, ph), 5, 'rgba(240,120,0,.6)');
    }
    if (dayDu()) {
      chu(c, ng('Xích đạo', 'Equator'), 650, cy - 12, { sz: 26, w: 700, align: 'right', color: C.navy });
      chu(c, ng('Bắc bán cầu: lệch phải → về Bắc', 'North: to the right → northward'), cx, 172, { sz: 26, w: 600, align: 'center', color: C.orangeDark });
      chu(c, ng('Nam bán cầu: lệch trái → về Nam', 'South: to the left → southward'), cx, 860, { sz: 26, w: 600, align: 'center', color: C.orangeDark });
      chu(c, ng('Gió mậu dịch thổi về phía Tây', 'Trade winds blow westward'), cx, 212, { sz: 24, align: 'center', color: C.slate });
    }
  }
  // mặt cắt đứng
  const sx0 = 740, sx1 = 1400, xm = (sx0 + sx1) / 2, yMat = 330, yTc = 610;
  const bum = (x) => Math.exp(-(((x - xm) / 150) ** 2));
  const ss = (x) => yMat + (len ? 26 : -26) * bum(x);
  const tcY = (x) => yTc + (len ? -170 : 150) * bum(x);
  c.save(); c.beginPath(); c.rect(sx0, 120, sx1 - sx0, 760); c.clip();
  c.fillStyle = '#F7FBFE'; c.fillRect(sx0, 120, sx1 - sx0, 760);
  c.beginPath(); c.moveTo(sx0, ss(sx0)); for (let x = sx0; x <= sx1; x += 8) c.lineTo(x, ss(x)); c.lineTo(sx1, 880); c.lineTo(sx0, 880); c.closePath(); c.fillStyle = '#F9D7A8'; c.fill();
  c.beginPath(); c.moveTo(sx0, tcY(sx0)); for (let x = sx0; x <= sx1; x += 8) c.lineTo(x, tcY(x)); c.lineTo(sx1, 880); c.lineTo(sx0, 880); c.closePath();
  const g = c.createLinearGradient(0, 400, 0, 880); g.addColorStop(0, '#7FC3EE'); g.addColorStop(1, '#2F6FB5'); c.fillStyle = g; c.fill();
  c.strokeStyle = C.ocean; c.lineWidth = 3; c.beginPath(); for (let x = sx0; x <= sx1; x += 8) (x === sx0 ? c.moveTo(x, ss(x)) : c.lineTo(x, ss(x))); c.stroke();
  c.strokeStyle = C.navy; c.lineWidth = 2.5; c.setLineDash([10, 8]); c.beginPath(); for (let x = sx0; x <= sx1; x += 8) (x === sx0 ? c.moveTo(x, tcY(x)) : c.lineTo(x, tcY(x))); c.stroke(); c.setLineDash([]);
  // dòng mặt ra/vào và dòng thẳng đứng
  const [r1, r2] = len ? [70, 240] : [240, 70];
  muiTen(c, xm - r1, yMat - 50, xm - r2, yMat - 50, { color: C.orangeDark, w: 6, head: 22 });
  muiTen(c, xm + r1, yMat - 50, xm + r2, yMat - 50, { color: C.orangeDark, w: 6, head: 22 });
  for (let i = 0; i < 3; i++) {
    const x = xm + (i - 1) * 50;
    muiTen(c, x, len ? 560 : 400, x, len ? 420 : 540, { color: C.navy, w: 5, head: 18 });
    const ph = (t / 3 + i / 3) % 1; cham(c, x, len ? lerp(580, 400, ph) : lerp(380, 560, ph), 5, 'rgba(15,30,58,.5)');
  }
  c.restore();
  c.strokeStyle = C.line; c.lineWidth = 1.5; c.strokeRect(sx0, 120, sx1 - sx0, 760);
  if (coChu()) {
    if (dayDu()) {
      chu(c, xd ? ng('Mặt cắt Nam – Bắc', 'South–north section') : ng('Mặt cắt qua tâm xoáy', 'Section through the centre'), xm, 160, { sz: 28, w: 700, align: 'center', color: C.navy });
      if (xd) { chu(c, ng('Nam', 'S'), sx0 + 16, 860, { sz: 26, w: 700, color: C.slate }); chu(c, ng('Bắc', 'N'), sx1 - 16, 860, { sz: 26, w: 700, align: 'right', color: C.slate }); }
      chu(c, ng('Nêm nhiệt', 'Thermocline'), sx1 - 12, tcY(sx1) - 12, { sz: 24, w: 600, align: 'right', color: C.navy });
      chu(c, len ? ng('Phân kỳ: mặt biển hạ, nước dưới bị hút lên', 'Divergence: surface drops, deep water rises') : ng('Hội tụ: mặt biển dâng, nước bị nén xuống', 'Convergence: surface rises, water sinks'), xm, 820, { sz: 24, w: 700, align: 'center', color: len ? C.navy : C.orangeDark });
    } else chu(c, len ? ng('Nước trồi', 'Upwelling') : ng('Nước chìm', 'Downwelling'), 1380, 250, { sz: 60, w: 700, align: 'right', color: len ? C.navy : C.orangeDark });
  }
  if (dayDu() && !xd) chu(c, ng('w = curl(τ/ρf): 0,1 N/m² trên 100 km ở 12°N → w ≈ 2,8 m/ngày (minh họa)', 'w = curl(τ/ρf): 0.1 N/m² over 100 km at 12°N → w ≈ 2.8 m/day (illustrative)'), 720, 924, { sz: 26, w: 600, align: 'center', color: C.navy });
  if (dayDu() && xd) chu(c, ng('Ngay tại xích đạo f = 0, nhưng chỉ lệch vài độ là vận chuyển đã tách về hai phía', 'f = 0 right on the equator, yet a few degrees away the transport already splits both ways'), 720, 924, { sz: 26, w: 600, align: 'center', color: C.navy });
}

/* ---------- Cảnh 8: trả lời ---------- */
// Vận chuyển Ekman ra khơi dọc bờ Nam Trung Bộ: 90° bên phải gió Tây Nam (thổi tới 40°) → hướng Đông Nam.
const DIEM_BO = [[109.25, 12.6], [109.2, 11.95], [109.0, 11.4], [108.55, 11.0]];
function canh8(c, t) {
  const oLanh = 0.25 + 0.75 * ep(t, 62, 66);
  veBanDo(c, oLanh, ep(t, 56.3, 57.5), t);
  const aQ = ep(t, 58.5, 61);
  if (aQ > 0) {
    const h = HUONG_GIO - Math.PI / 2; // lệch phải 90°
    for (const [lo, la] of DIEM_BO) {
      const x = MX(lo) + 16, y = MY(la), L = 84 * aQ, ex = Math.cos(h), ey = -Math.sin(h);
      muiTenVien(c, x, y, x + ex * L, y + ey * L, { color: C.orangeDark, w: 7, head: 22 });
      if (aQ > 0.99 && !ST.giam) { const u = (t * 0.6 + la * 0.37) % 1; cham(c, x + ex * L * u * 0.75, y + ey * L * u * 0.75, 4.5, 'rgba(255,255,255,.95)'); }
    }
  }
  const aP = ep(t, 66, 68);
  if (aP > 0 && !toiGian()) {
    // vùng phản lực gió ngoài khơi: xoáy dương → bơm Ekman
    c.save(); c.globalAlpha = aP; c.strokeStyle = C.navy; c.lineWidth = 3; c.setLineDash([8, 7]);
    c.beginPath(); c.ellipse(MX(112.2), MY(13.1), 1.6 * MAP.sx, 0.7 * MAP.sy, 0, 0, TAU); c.stroke(); c.restore();
    if (dayDu()) nhanHop(c, ng('Bơm Ekman', 'Ekman pumping'), MX(114.0), MY(13.1) + 8, { sz: 22, a: aP });
  }
  if (dayDu()) {
    const bx = 900, y0 = 120;
    rrect(c, bx, y0, 500, 460, 16); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
    const f11 = fCor(11), tau = 0.09, Q = tau / (RHO * f11);
    const dong = [
      [ng('Tháng 6–9, khoảng 11°N', 'June–September, about 11°N'), '', C.navy, 700],
      [ng('Ứng suất gió τ', 'Wind stress τ'), '≈ ' + vn(tau, 2) + ' N/m²', C.ink, 600],
      ['f (11°N)', khoaHoc(f11, 2) + ' s⁻¹', C.ink, 600],
      ['Q = τ / (ρf)', '≈ ' + vn(Q, 1) + ' m²/s', C.orangeDark, 700],
      [ng('100 km bờ', '100 km of coast'), '≈ ' + vn((Q * 1e5) / 1e6, 2) + ' Sv', C.orangeDark, 700],
      [ng('Nước trồi ven bờ', 'Coastal upwelling'), '< 27,6°C', C.cold, 700],
      [ng('Ngoài khơi', 'Offshore'), '≈ 29,2°C', C.orangeDark, 600],
    ];
    dong.forEach(([k, v, col, w], i) => {
      const a = ep(t, 58 + i * 1.2, 59 + i * 1.2); if (a <= 0) return;
      chu(c, k, bx + 24, y0 + 52 + i * 58, { sz: 28, w: i ? 400 : 700, color: i ? C.slate : C.navy, halo: false, a });
      if (v) chu(c, LA_EN ? v.replace('27,6', '27.6').replace('29,2', '29.2') : v, bx + 476, y0 + 52 + i * 58, { sz: 30, w, align: 'right', color: col, halo: false, a });
    });
  } else if (toiGian()) {
    chu(c, ng('Q ≈ 3,2 m²/s', 'Q ≈ 3.2 m²/s'), 1390, 560, { sz: 60, w: 700, align: 'right', color: C.orangeDark, a: aQ });
  }
  chuThich(c, ng('Gió Tây Nam thổi dọc bờ, biển ở bên phải nên nước mặt bị đẩy ra khơi và nước lạnh trồi lên ven bờ. Dải gió mạnh ngoài khơi còn tạo bơm Ekman, kéo lưỡi nước lạnh ra xa.',
    'The southwest monsoon blows along the coast with the sea on its right, so surface water is pushed offshore and cold water upwells near the coast. The strong offshore wind jet adds Ekman pumping, stretching the cold tongue seaward.'), 900, 600, 500, fade(t, 68, 99), { sz: 26, vien: C.orange });
}

/* ---------- khung: tiêu đề, dải đáy ---------- */
function veKhung(c, i) {
  c.fillStyle = C.navy; c.fillRect(0, 0, W, 80); c.fillStyle = C.orange; c.fillRect(0, 80, W, 6);
  if (coChu()) {
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#fff';
    if (toiGian()) { c.font = F(60, 700); c.fillText(CANH[i].ten, 28, 64, W - 56); }
    else {
      const chip = ng('Cảnh ', 'Scene ') + (i + 1) + ' / ' + CANH.length; c.font = F(30, 600); const cw = c.measureText(chip).width + 30;
      c.font = F(44, 700); c.fillText(CANH[i].ten, 32, 56, W - cw - 90);
      rrect(c, W - 28 - cw, 17, cw, 46, 23); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.stroke();
      c.font = F(30, 600); c.fillStyle = '#fff'; c.fillText(chip, W - 28 - cw + 15, 50);
    }
  }
  c.fillStyle = '#fff'; c.fillRect(0, SRC_Y, W, H - SRC_Y); c.fillStyle = '#DCE5EF'; c.fillRect(0, SRC_Y, W, 1);
  if (dayDu()) {
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const note = GHI_CHU[CANH[i].id];
    if (note) { c.font = F(22); c.fillStyle = C.slate; c.fillText(note, W / 2, SRC_Y + 34, W - 40); }
    c.font = F(22, 400, true); c.fillStyle = C.slate; c.fillText(NGUON_1, W / 2, SRC_Y + 78, W - 40); c.fillText(NGUON_2, W / 2, SRC_Y + 106, W - 40);
    c.textAlign = 'left';
  }
}

const VE_CANH = [canh1, canh2, canh3, canh4, canh5, canh6, canh7, canh8];
function ve(t, idCanh) {
  let i = CANH.findIndex((k) => k.id === idCanh); if (i < 0) i = 0;
  const c = ctx;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H);
  c.setLineDash([]); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.save(); c.beginPath(); c.rect(0, TOP, W, SRC_Y - TOP); c.clip();
  VE_CANH[i](c, t);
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
    cv.setAttribute('aria-label', ng('Hoạt hình vận chuyển Ekman: băng trôi lệch phải gió, xoắn ốc Ekman, vận chuyển vuông góc với gió, nước trồi ven bờ, bơm Ekman và nước trồi Nam Trung Bộ',
      'Animation of Ekman transport: ice drifting to the right of the wind, the Ekman spiral, transport at right angles to the wind, coastal upwelling, Ekman pumping and the upwelling off south-central Vietnam'));
    sanKhau.append(cv);
    if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Lực ạ'))).then(() => HMO.yeuCauVe(), () => {});
  },
  ve,
  datNhan(muc) { ST.muc = muc; },
  khiDoi(id, v) {
    if (id === 'ban-cau') DK.banCau = v;
    else if (id === 'gio') DK.gio = Number(v);
    else if (id === 'vi-do') DK.viDo = Number(v);
    else if (id === 'chieu-gio') DK.chieuGio = v;
    else if (id === 'kieu-gio') DK.kieuGio = v;
  },
  huy() { cv.remove(); },
});
