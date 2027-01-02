// Nước dâng do bão (HDHDC): mực nước đo vượt triều dự báo → storm surge và storm tide → gió dồn nước → độ sâu thềm
// → áp suất thấp → gió hay áp → bên phải đường đi bão (mô hình hai chiều) → thời điểm triều → nước dâng dọc bờ biển Việt Nam.
// Một canvas 1440 × 1080, ve(t) là hàm thuần của t và trạng thái điều khiển. Mô hình một chiều tính trong vat-ly.js;
// trường mực nước hai chiều của cảnh 7 tính sẵn bằng specs/nuoc-dang-do-bao-mo-hinh-2d.py.
// Bản tiếng Anh dùng chung mã: noidung có ngonNgu = 'en' thì ng(vi, en) chọn chuỗi tiếng Anh.
import { PARACEL, SPRATLY } from '../van-chuyen-ekman/bando-du-lieu.js';
import { LAND } from '../van-chuyen-ekman/duong-bo.js';
import { tau, ib, matBien, doSau, khiAp, P_INF, trieu, nuocDang, DINH_DE } from './vat-ly.js';
import { MH } from './mo-hinh-2d.js';
import { TANG, SAU50, DOAN } from './bien-viet-nam.js';

const W = 1440, H = 1080, TOP = 86, SRC_Y = 952;
const C = { navy: '#0A2E5C', ocean: '#1B4E8F', sky: '#60C0F0', orange: '#F07800', orangeDark: '#9A4A00', ink: '#0F1E3A', slate: '#546E8F', line: '#B9C8DB', pale: '#EAF4FB', sea: '#D9ECF8', water: '#8CC7EA', waterDeep: '#3F86C4', red: '#C62828', blue: '#1E63B5', land: '#EFE5CF', landLine: '#A8987A', sand: '#E4D3A8', grass: '#9CBF7A', cloud: '#DDE3EA' };
const FONT = '"Be Vietnam Pro","Segoe UI",Arial,sans-serif';
const F = (sz, w = 400, it = false) => `${it ? 'italic ' : ''}${w >= 700 ? 700 : w >= 600 ? 600 : 400} ${sz}px ${FONT}`;
const TAU = Math.PI * 2;

const LA_EN = (window.HMO_NOIDUNG || {}).ngonNgu === 'en';
const ng = (vi, en) => (LA_EN ? en : vi);
/** Số kiểu Việt Nam 1.483,5; bản tiếng Anh 1,483.5 */
const vn = (x, d = 0) => { const s = (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, LA_EN ? ',' : '.'); return s.join(LA_EN ? '.' : ','); };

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
const THEM = [
  { id: 'rong', ten: ng('Thềm rộng, nông', 'Wide, shallow shelf'), ngan: ng('Nông', 'Shallow') },
  { id: 'hep', ten: ng('Thềm hẹp, dốc', 'Narrow, steep shelf'), ngan: ng('Dốc', 'Steep') },
  { id: 'sau', ten: ng('Biển sâu', 'Deep ocean'), ngan: ng('Sâu', 'Deep') },
];
const CANH = [
  { id: 'mo-dau', batDau: 0, ketThuc: 22, ten: ng('Bão tới, nước biển dâng', 'A storm arrives and the sea rises') },
  { id: 'hai-khai-niem', batDau: 22, ketThuc: 46, ten: ng('Storm surge và storm tide', 'Storm surge and storm tide') },
  { id: 'gio-don-nuoc', lap: 12, ten: ng('① Gió dồn nước vào bờ', '① Wind piles water against the coast'),
    dieuKhien: [{ id: 'gio-3', loai: 'truot', nhan: ng('Tốc độ gió', 'Wind speed'), min: 0, max: 50, buoc: 5, giaTri: 30, donVi: 'm/s' }] },
  { id: 'do-sau-them', lap: 12, ten: ng('Thềm càng nông, nước dâng càng cao', 'The shallower the shelf, the higher the surge'),
    dieuKhien: [{ id: 'gio-4', loai: 'truot', nhan: ng('Tốc độ gió', 'Wind speed'), min: 0, max: 50, buoc: 5, giaTri: 30, donVi: 'm/s' }] },
  { id: 'ap-suat', lap: 10, ten: ng('② Áp suất thấp hút mặt biển lên', '② Low pressure lifts the sea surface'),
    dieuKhien: [{ id: 'ap-5', loai: 'truot', nhan: ng('Khí áp tâm bão', 'Central pressure'), min: 900, max: P_INF, buoc: 1, giaTri: 950, donVi: 'hPa' }] },
  { id: 'gio-va-ap', lap: 8, ten: ng('Gió hay áp suất quan trọng hơn?', 'Which matters more: wind or pressure?'),
    dieuKhien: [
      { id: 'gio-6', loai: 'truot', nhan: ng('Tốc độ gió', 'Wind speed'), min: 0, max: 50, buoc: 5, giaTri: 40, donVi: 'm/s' },
      { id: 'ap-6', loai: 'truot', nhan: ng('Khí áp tâm bão', 'Central pressure'), min: 900, max: P_INF, buoc: 1, giaTri: 950, donVi: 'hPa' }] },
  { id: 'ben-phai-bao', lap: 20, ten: ng('Nước dâng cao nhất bên phải đường đi bão', 'The surge peaks to the right of the track'),
    dieuKhien: [{ id: 'ban-cau', loai: 'chon', nhan: ng('Bán cầu', 'Hemisphere'), giaTri: 'bac', luaChon: [{ giaTri: 'bac', nhan: ng('Bắc', 'Northern') }, { giaTri: 'nam', nhan: ng('Nam', 'Southern') }] }] },
  { id: 'thoi-diem-trieu', lap: 12, ten: ng('Bão vào lúc nước lớn hay nước ròng?', 'Landfall at high water or low water?'),
    dieuKhien: [{ id: 'gio-vao', loai: 'truot', nhan: ng('Bão vào sau đỉnh triều', 'Landfall after high water'), min: 0, max: 12, buoc: 1, giaTri: 0, donVi: ng('giờ', 'h') }] },
  { id: 'ven-bien-viet-nam', batDau: 46, ketThuc: 81, ten: ng('Nước dâng do bão dọc bờ biển Việt Nam', 'Storm surge along the coast of Vietnam') },
];
const THOI_LUONG = 81;
const DK = { gio3: 30, gio4: 30, ap5: 950, gio6: 40, ap6: 950, banCau: 'bac', gioVao: 0 };
/* Đỉnh nước dâng ở cảnh 1, 2: giờ 34 (gần nước lớn giờ 36) */
const H_DINH_12 = 34;

const NGUON = ng('Nguồn: bài giảng Nước dâng do bão (Phạm Tiến Đạt); Pugh & Woodworth (2014), Sea-Level Science; Holland (1980), Mon. Wea. Rev. 108',
  'Sources: lecture Storm surge by Pham Tien Dat; Pugh & Woodworth (2014), Sea-Level Science; Holland (1980), Mon. Wea. Rev. 108');
/* Cảnh 9 có dòng nguồn riêng */
const NGUON_9 = ng('Nguồn: bài giảng Nước dâng do bão (Phạm Tiến Đạt); Bộ Tài nguyên và Môi trường (2016, Bảng 6.8; 2020, Bảng 5.7); ETOPO1 (NOAA); Natural Earth',
  'Sources: lecture Storm surge by Pham Tien Dat; Ministry of Natural Resources and Environment (2016, Table 6.8; 2020, Table 5.7); ETOPO1 (NOAA); Natural Earth');
const GHI_CHU = {
  'mo-dau': ng('Sơ đồ minh họa: triều và nước dâng giả định, không phải trạm thật; độ cao phóng đại', 'Schematic: illustrative tide and surge, not a real station; heights exaggerated'),
  'hai-khai-niem': ng('Đường cong minh họa: nhật triều biên độ 1,5 m, nước dâng đỉnh 2 m, không phải trạm thật', 'Illustrative curves: diurnal tide of 1.5 m amplitude, surge peaking at 2 m, not a real station'),
  'gio-don-nuoc': ng('Mô hình một chiều, trạng thái dừng, gió đều 200 km thổi thẳng vào bờ; C_D = 2,5 × 10⁻³ (giả định); không theo tỉ lệ', 'One-dimensional steady model, uniform onshore wind over 200 km; C_D = 2.5 × 10⁻³ (assumed); not to scale'),
  'do-sau-them': ng('Ba địa hình minh họa, không phải địa hình thật; độ sâu vẽ co lại, không theo tỉ lệ', 'Three illustrative profiles, not real bathymetry; depths compressed, not to scale'),
  'ap-suat': ng('Cân bằng tĩnh: 1 hPa ↔ 0,99 cm; khí áp môi trường 1.013 hPa (giả định); phân bố khí áp Holland (1980), Rmax = 40 km', 'Hydrostatic balance: 1 hPa ↔ 0.99 cm; ambient pressure 1,013 hPa (assumed); Holland (1980) pressure profile, Rmax = 40 km'),
  'gio-va-ap': ng('Cùng mô hình một chiều của cảnh 3–5; số dùng để so sánh, không dùng để dự báo', 'Same one-dimensional model as scenes 3–5; numbers for comparison, not for forecasting'),
  'ben-phai-bao': ng('Mô hình nước nông tuyến tính hai chiều (minh họa): bờ thẳng, bão 950 hPa đi về phía tây 5 m/s, Coriolis ở 18°', 'Linear two-dimensional shallow-water model (illustration): straight coast, 950 hPa storm moving west at 5 m/s, Coriolis at 18°'),
  'thoi-diem-trieu': ng('Đường cong minh họa: nhật triều biên độ 1,5 m, nước dâng đỉnh 2 m, đỉnh đê 3 m', 'Illustrative curves: diurnal tide of 1.5 m amplitude, surge peaking at 2 m, dike crest 3 m'),
  'ven-bien-viet-nam': ng('Tên tỉnh theo bảng năm 2016; từ bờ tới đường sâu 50 m: trung vị mỗi đoạn, tính từ ETOPO1; số bão tính theo vùng ảnh hưởng của bão', 'Province names as in the 2016 table; distance to the 50 m contour: median of each stretch, from ETOPO1; storms counted by storm-impact zone'),
};

let cv, ctx, dpr = 1, cvO, ctxO;

/* ---------- hàm vẽ chung (cùng kiểu với bài Hải lưu mặt) ---------- */
function rrect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
/** Cỡ chữ theo mức nhãn: đầy đủ ≥ 30 px; tối giản chỉ nhãn then chốt (chinh), ≥ 60 px (o.nho: nhãn quần đảo, dùng đúng cỡ ghi). */
function coNhan(o, macDinh = 30) {
  if (!coChu()) return null;
  if (toiGian()) return o.chinh ? (o.nho ? o.szTG : Math.max(60, o.szTG || 60)) : null;
  return o.nho ? o.sz : Math.max(30, o.sz || macDinh);
}
function chu(c, s, x, y, o = {}) {
  const sz = coNhan(o); if (sz == null) return;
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
  const sz = Math.max(36, o.sz || 36), lh = Math.round(sz * 1.25), pad = 18;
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
  const hx = x2 - Math.cos(a) * hdx * 0.8, hy = y2 - Math.sin(a) * hdx * 0.8;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(hx, hy); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.42) * hdx, y2 - Math.sin(a - 0.42) * hdx); c.lineTo(x2 - Math.cos(a + 0.42) * hdx, y2 - Math.sin(a + 0.42) * hdx); c.closePath(); c.fill();
  c.restore();
}
function muiTenVien(c, x1, y1, x2, y2, o) {
  muiTen(c, x1, y1, x2, y2, { ...o, color: 'rgba(255,255,255,.85)', w: o.w + 4, head: o.head + 5 });
  muiTen(c, x1, y1, x2, y2, o);
}
/** Hộp nhãn có nền trắng. */
function nhanHop(c, s, x, y, o = {}) {
  const sz = coNhan(o); if (sz == null) return;
  c.font = F(sz, o.w || 600); const tw = c.measureText(s).width; const pad = 8;
  const bx = o.align === 'right' ? x - tw - pad * 2 : o.align === 'center' ? x - tw / 2 - pad : x;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  rrect(c, bx, y - sz - pad * 0.4, tw + pad * 2, sz + pad * 1.6, 8); c.fillStyle = o.nen || 'rgba(255,255,255,.92)'; c.fill();
  if (o.vien) { c.strokeStyle = o.vien; c.lineWidth = 2; c.stroke(); }
  c.fillStyle = o.color || C.ink; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, bx + pad, y);
  c.restore();
}
/* chữ có đoạn *nhấn* (nhãn bản đồ) */
function dongNhan(c, text, maxW, sz, wt) {
  const tk = []; let dam = false;
  for (const part of text.split('*')) { for (const w of part.split(/(\s+)/)) if (w) tk.push({ w, b: dam, sp: /^\s+$/.test(w) }); dam = !dam; }
  const lines = []; let line = [], lw = 0;
  for (const t of tk) {
    c.font = F(sz, t.b ? 700 : wt); t.wd = c.measureText(t.w).width;
    if (!t.sp && lw + t.wd > maxW && line.length) { while (line.length && line[line.length - 1].sp) lw -= line.pop().wd; lines.push({ toks: line, w: lw }); line = []; lw = 0; }
    if (t.sp && t.w.includes('\n')) { if (line.length) { while (line.length && line[line.length - 1].sp) lw -= line.pop().wd; lines.push({ toks: line, w: lw }); line = []; lw = 0; } continue; }
    if (t.sp && !line.length) continue;
    line.push(t); lw += t.wd;
  }
  while (line.length && line[line.length - 1].sp) lw -= line.pop().wd;
  if (line.length) lines.push({ toks: line, w: lw });
  return { lines, w: Math.max(0, ...lines.map((l) => l.w)) };
}
function nhanBD(c, text, x, y, o = {}) {
  const tg = toiGian(), sz = coNhan(o); if (sz == null) return;
  const wt = o.wt || 600, lh = Math.round(sz * 1.2), px = tg ? 16 : 12, py = tg ? 8 : 6;
  const L = dongNhan(c, text, o.w || 600, sz, wt), bw = L.w + px * 2, bh = L.lines.length * lh - (lh - sz) + py * 2 + 8;
  const bx = o.align === 'right' ? x - bw : o.align === 'left' ? x : x - bw / 2, by = y;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  rrect(c, bx, by, bw, bh, 10); c.fillStyle = o.nen || 'rgba(255,255,255,.94)'; c.fill();
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  L.lines.forEach((ln, i) => {
    let xx = bx + px; const yy = by + py + 2 + sz * 0.9 + i * lh;
    for (const t of ln.toks) { if (!t.sp) { c.font = F(sz, t.b ? 700 : wt); c.fillStyle = t.b ? '#B45500' : C.ink; c.fillText(t.w, xx, yy); } xx += t.wd; }
  });
  c.restore();
}
/** Dòng chữ lớn, giữ ở mọi mức trừ tắt chữ (số chính). */
function chuLon(c, s, x, y, o = {}) {
  chu(c, s, x, y, { sz: o.sz || 40, szTG: o.szTG, chinh: true, w: 700, color: o.color || C.navy, align: o.align, a: o.a });
}
/** Hai chú thích lần lượt ở cùng một chỗ (cảnh tự do lặp): chú thích 1 nửa đầu vòng, chú thích 2 nửa sau. */
function haiChuThich(c, t, lap, s1, s2, x, y, w, o = {}) {
  const h = lap / 2;
  chuThich(c, s1, x, y, w, fade(t, 0.3, h - 0.1, 0.4), o);
  chuThich(c, s2, x, y, w, fade(t, h + 0.1, lap - 0.1, 0.4), o);
}

/* ---------- mây bão, khí áp kế, đê ---------- */
function veDe(c, x, yNen, cao, rong = 70) {
  const a = rong / 2 - 10;
  c.save(); c.translate(x, yNen - cao);
  c.beginPath(); c.moveTo(-a - 45, cao); c.quadraticCurveTo(-a - 33, cao - 12, -a, 0);
  c.lineTo(a, 0); c.quadraticCurveTo(a + 24, cao - 16, a + 42, cao); c.closePath();
  c.fillStyle = sac(c, 0, cao, '#bfc9cc', '#788898', '#4d5e70'); c.fill();
  c.strokeStyle = '#435668'; c.lineWidth = 3; c.stroke();
  c.save(); c.clip();
  for (let i = 0; i < cao; i += 17) {
    c.fillStyle = c.strokeStyle = '#394b5fb0'; c.lineWidth = 2; c.strokeRect(-80, i, 160, 17);
    for (let j = -75 + i % 2 * 16; j < 75; j += 32) c.fillRect(j, i, 2, 17);
  }
  c.restore();
  c.fillStyle = '#e4ebee'; rrect(c, -a - 6, 0, 2 * a + 12, 10, 3); c.fill(); c.stroke();
  c.restore();
}
function lang(c, x, y) {
  c.save(); c.translate(x, y);
  for (const [xx, h] of [[14, 63], [62, 87], [96, 72]]) {
    c.fillStyle = '#674933'; c.fillRect(xx - 2, -h, 4, h);
    for (const d of [-1, 1, 0]) {
      c.beginPath(); c.ellipse(xx + d * 8, -h + Math.abs(d) * 9, 11, 21, d * .32, 0, TAU);
      c.fillStyle = sac(c, -h - 20, -h + 16, '#92ba73', '#216558'); c.fill();
    }
  }
  for (const [xx, yy, k] of [[29, -13, .72], [84, -9, .8], [52, 0, 1]]) {
    c.save(); c.translate(xx, yy); c.scale(k, k);
    c.fillStyle = '#fff2ce'; c.fillRect(-20, -31, 44, 31);
    c.fillStyle = '#c09771'; c.fillRect(9, -31, 15, 31);
    c.beginPath(); c.moveTo(-25, -30); c.lineTo(-6, -48); c.lineTo(14, -30); c.fillStyle = '#a24431'; c.fill();
    c.beginPath(); c.moveTo(-6, -48); c.lineTo(13, -48); c.lineTo(30, -30); c.lineTo(13, -30); c.fillStyle = '#e67945'; c.fill();
    c.fillStyle = C.navy; c.fillRect(-14, -18, 9, 18); c.fillRect(-1, -21, 7, 9); c.fillRect(14, -20, 6, 9);
    c.restore();
  }
  c.restore();
}

// Cụm mây nhìn ngang, các lớp xa sáng hơn chân mây.
function mayNgang(c, x, y, w, h, t) {
  c.save(); c.translate(x, y); c.scale(w, h);
  for (let k = 0; k < 3; k++) {
    const g = c.createLinearGradient(0, -.6 + k * .17, 0, .23 + k * .1);
    g.addColorStop(0, ['#f2fbff', '#adc6db', '#7592ad'][k]); g.addColorStop(1, ['#91acc6', '#557692', '#263f60'][k]);
    c.fillStyle = g; c.beginPath();
    for (let i = -6; i <= 6; i++) {
      const f = 1 - Math.abs(i) / 8, d = .05 * Math.sin(i * 19 + k * 6 + t);
      const xx = i * .071 + d * .3, yy = .1 + k * .09 - f * (.35 - .15 * k) + d + .08 * Math.sin(i * 4 + k);
      c.moveTo(xx + .088, yy); c.ellipse(xx, yy, .088, (.48 + .085 * Math.cos(3 * i) + d * 2 - k * .08) * f, 0, 0, TAU);
    }
    c.fill();
  }
  c.restore();
}

function sac(c, y, den, ...mau) {
  const g = c.createLinearGradient(0, y, 0, den);
  mau.forEach((m, i) => g.addColorStop(i / (mau.length - 1), m));
  return g;
}

// Nội suy Bézier theo tiếp tuyến hai bên mỗi mẫu, giữ nguyên các điểm đo.
function cong(c, x, w, n, fn) {
  const dx = w / n, a = Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const doc = i => (a[Math.min(n, i + 1)] - a[Math.max(0, i - 1)]) / (i && i < n ? 6 : 3);
  c.beginPath(); c.moveTo(x, a[0]);
  for (let i = 0; i < n; i++) {
    const xx = x + i * dx;
    c.bezierCurveTo(xx + dx / 3, a[i] + doc(i), xx + 2 * dx / 3, a[i + 1] - doc(i + 1), xx + dx, a[i + 1]);
  }
}

function bien(c, x, w, mat, day, t, bienDo = 3, bai = 0) {
  const pha = ST.giam ? 0 : t * TAU;
  const gon = (u, k) => bienDo * (Math.sin(u * w / 32 - pha / 3 + k)
    + .42 * Math.sin(u * w / 14 - pha / 2 + 2 * k)) * Math.sin(Math.PI * u);
  const y = u => mat(u) + gon(u, 0);
  c.save();
  const matNuoc = () => {
    cong(c, x, w, 100, y);
    if (bai) c.lineTo(x + w + bai, y(1));
  };
  matNuoc();
  c.lineTo(x + w + bai, day); c.lineTo(x, day); c.closePath();
  c.fillStyle = sac(c, Math.min(mat(0), mat(.5), mat(1)), day, '#67d8ed', '#258fc5', C.ocean, C.navy);
  c.fill(); c.clip();
  // Tán sáng sát mặt biển, ôm theo cả vòm áp thấp và mặt nghiêng.
  for (const [d, mau] of [[70, '#81efff36'], [32, '#9cfaff42'], [13, '#e0ffff66'], [4, '#ffffff']]) {
    matNuoc(); c.strokeStyle = mau; c.lineWidth = d; c.stroke();
  }
  for (let k = 1; k <= 3; k++) {
    cong(c, x, w, 100, u => mat(u) + k * 8 + gon(u, k));
    c.strokeStyle = 'rgba(255,255,255,' + .58 / k + ')'; c.lineWidth = 2;
    c.setLineDash([42, 13, 8, 32, 70, 17]); c.lineDashOffset = -pha * 182 / TAU / 6; c.stroke();
  }
  c.restore();
}

// Đường bao địa tầng đã dựng từ đáy đo được và phần bãi trang trí.
function diaTang(c, tren, day) {
  c.save(); c.fillStyle = sac(c, tren, day, '#fee5ab', '#c59968', '#966646'); c.fill(); c.clip();
  c.lineJoin = 'round';
  for (const [d, mau] of [[126, '#f0c98c55'], [62, '#b58355'], [51, '#e7b979'], [22, '#ffdfa1'], [6, '#fff0ca']]) {
    c.lineWidth = d; c.strokeStyle = mau; c.stroke();
  }
  c.restore();
}

function co(c, x, y, w) {
  c.save(); c.translate(x, y);
  c.fillStyle = sac(c, -4, 10, '#559366', '#bcd67e'); c.fillRect(0, -4, w, 12);
  c.beginPath();
  for (let i = 3; i < w - 4; i += 4) {
    c.moveTo(i - 3, 0); c.quadraticCurveTo(i, -5, i + 5, -9 - 6 * Math.sin(i)); c.lineTo(i + 2, 0);
  }
  c.fill(); c.restore();
}

/* ---------- Cảnh 1: mở đầu ---------- */
const S1 = { y0: 600, k: 64, xDe: 760, xBo: 700, gioHet: 12 };
function gio1(tt) { return 2 + (H_DINH_12 - 2) * ep(tt, 0, S1.gioHet); }
function veDoThiNho(c, x, y, w, h, gio, o = {}) {
  // trục: 0–48 giờ, −2…4 m
  const X = (hh) => x + (hh / 48) * w, Y = (m) => y + h - ((m + 2) / 6) * h;
  c.save();
  rrect(c, x - 14, y - 50, w + 28, h + 136, 14); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
  c.strokeStyle = '#E3EAF2'; c.lineWidth = 1; c.beginPath(); for (let m = -2; m <= 4; m += 1) { c.moveTo(x, Y(m)); c.lineTo(x + w, Y(m)); } c.stroke();
  c.strokeStyle = C.slate; c.lineWidth = 2; c.beginPath(); c.moveTo(x, Y(0)); c.lineTo(x + w, Y(0)); c.stroke();
  // vùng chênh lệch (nước dâng) đến giờ hiện tại
  c.beginPath();
  for (let hh = 0; hh <= gio; hh += 0.25) c.lineTo(X(hh), Y(trieu(hh) + nuocDang(hh, H_DINH_12)));
  for (let hh = gio; hh >= 0; hh -= 0.25) c.lineTo(X(hh), Y(trieu(hh)));
  c.closePath(); c.fillStyle = 'rgba(240,120,0,.28)'; c.fill();
  // triều dự báo: đứt, vẽ đủ 48 giờ
  c.setLineDash([10, 8]); c.strokeStyle = C.ocean; c.lineWidth = 3.5; c.beginPath();
  for (let hh = 0; hh <= 48; hh += 0.25) { const p = [X(hh), Y(trieu(hh))]; hh ? c.lineTo(...p) : c.moveTo(...p); } c.stroke(); c.setLineDash([]);
  // mực nước đo: liền, đến giờ hiện tại
  c.strokeStyle = C.red; c.lineWidth = 4.5; c.beginPath();
  for (let hh = 0; hh <= gio; hh += 0.25) { const p = [X(hh), Y(trieu(hh) + nuocDang(hh, H_DINH_12))]; hh ? c.lineTo(...p) : c.moveTo(...p); } c.stroke();
  c.fillStyle = C.red; c.beginPath(); c.arc(X(gio), Y(trieu(gio) + nuocDang(gio, H_DINH_12)), 7, 0, TAU); c.fill();
  c.restore();
  if (dayDu()) {
    chu(c, ng('Mực nước tại cọc đo (m)', 'Water level at the gauge (m)'), x, y - 14, { sz: 30, w: 600, color: C.navy });
    chu(c, ng('- - triều dự báo', '- - predicted tide'), x, y + h + 36, { sz: 30, color: C.ocean });
    chu(c, ng('— mực nước đo', '— measured level'), x, y + h + 74, { sz: 30, color: C.red });
  }
  if (o.nhanDang && coChu()) {
    const hh = H_DINH_12; nhanHop(c, ng('nước dâng', 'surge'), X(hh) - 10, Y(trieu(hh) + nuocDang(hh, H_DINH_12) * 0.45) + 10, { sz: 30, szTG: 60, chinh: true, color: C.orangeDark, vien: C.orange, align: 'right', a: o.nhanDang });
  }
}
function canh1(c, t) {
  const tt = t, gio = gio1(tt);
  const muc = trieu(gio) + nuocDang(gio, H_DINH_12);
  const aGio = ep(tt, 13.5, 15), aAp = ep(tt, 16.5, 18);
  const nghieng = 0.9 * aGio; // mặt biển nghiêng thêm về phía bờ khi giải thích ①
  // trời
  const bao = ep(tt, 3, 9), tg = ST.giam ? 0 : t;
  c.fillStyle = sac(c, TOP, 550, '#87caf2', '#fff4da'); c.fillRect(0, TOP, 900, SRC_Y - TOP);
  c.save(); c.globalAlpha = bao;
  c.fillStyle = sac(c, TOP, 540, '#30496c', '#7898b2', '#e6eae2'); c.fillRect(0, TOP, 900, 520);
  const tam = ST.giam ? 330 : lerp(-120, 330, ep(tt, 2, 11));
  c.save(); c.translate(tam, 0);
  c.strokeStyle = sac(c, 212, 478, '#d2edf200', '#e7f8ff99', '#d2edf200'); c.lineWidth = 2; c.beginPath();
  for (let i = 0; i < 85; i++) {
    const yy = (tg * 340 + i * 73) % 332, xx = i * 7.4 - 330 + yy * .34;
    c.moveTo(xx, yy + 176); c.lineTo(xx + 12, yy + 211);
  }
  c.stroke(); c.restore();
  mayNgang(c, tam, 180, 820, 165, tg * .5);
  c.restore();
  // nước biển: mặt nước tại cọc đo = muc; nghiêng lên phía bờ khi giải thích ①
  const yNuoc = x => S1.y0 - (muc + nghieng * ((x - 40) / (S1.xDe - 40) - .5)) * S1.k
    - 18 * aAp * Math.exp(-(((x - 330) / 84) ** 2));
  bien(c, 0, S1.xDe, u => yNuoc(u * S1.xDe), SRC_Y, t);
  const yNen = S1.y0 - .6 * S1.k;
  c.beginPath(); c.moveTo(-60, 895);
  c.bezierCurveTo(150, 934, 250, 845, 420, 856);
  c.bezierCurveTo(630, 869, 611, yNen, S1.xBo, yNen);
  c.lineTo(960, yNen); c.lineTo(960, SRC_Y + 70); c.lineTo(-60, SRC_Y + 70); c.closePath();
  diaTang(c, yNen, SRC_Y);
  co(c, 785, yNen, 115);
  lang(c, 790, yNen - 4);
  veDe(c, S1.xDe, yNen + 4, DINH_DE * S1.k - .6 * S1.k + 4);
  // tràn đê: lớp nước mỏng phía sau đê khi mực nước vượt đỉnh đê
  const vuot = muc + nghieng * 0.5 - DINH_DE;
  if (vuot > 0) {
    const lop = Math.min(26, vuot * 60);
    c.save(); c.globalAlpha = Math.min(1, vuot * 5);
    c.beginPath(); c.moveTo(S1.xDe, yNuoc(S1.xDe));
    c.bezierCurveTo(833, yNuoc(S1.xDe), 781, yNen - lop, 854, yNen - lop);
    c.lineTo(900, yNen - lop); c.lineTo(900, yNen); c.lineTo(813, yNen);
    c.quadraticCurveTo(801, yNen - 40, 785, 408); c.lineTo(S1.xDe, 408); c.closePath();
    c.fillStyle = sac(c, yNuoc(S1.xDe), yNen, '#64d8ed', '#338ccbba'); c.fill();
    c.strokeStyle = '#ffffffb0'; c.lineWidth = 2; c.stroke(); c.restore();
  }
  // cọc đo
  const xc = 560;
  c.fillStyle = C.navy; rrect(c, xc - 12, 301, 30, 548, 5); c.fill();
  c.fillStyle = '#fff'; c.fillRect(xc - 8, 308, 22, 502);
  for (let i = -24; i <= 36; i++) {
    c.fillStyle = i % 8 === 0 ? C.red : C.navy;
    c.fillRect(xc - 8, S1.y0 - i * S1.k / 8 - 1, i % 8 === 0 ? 22 : i % 4 === 0 ? 16 : 9, i % 8 === 0 ? 4 : 2);
  }
  if (dayDu()) for (let m = 0; m <= 4; m += 2) chu(c, vn(m) + ' m', xc + 36, S1.y0 - m * S1.k + 10, { sz: 30, color: C.ink });
  // mực triều dự báo trên cọc
  const yTd = S1.y0 - trieu(gio) * S1.k;
  c.setLineDash([10, 8]); c.strokeStyle = C.ocean; c.lineWidth = 3; c.beginPath(); c.moveTo(xc - 120, yTd); c.lineTo(xc + 30, yTd); c.stroke(); c.setLineDash([]);
  if (dayDu()) chu(c, ng('triều dự báo', 'predicted tide'), xc - 126, yTd + 34, { sz: 30, color: C.ocean, align: 'right', a: ep(tt, 1, 2) });
  // ① gió, ② áp suất
  if (aGio > 0) {
    c.save(); c.globalAlpha = aGio; luongGio(c, t, 40, 12, 507, 292, 47); c.restore();
  }
  if (aAp > 0) {
    const xa = 330, ya = 154;
    if (coChu()) { c.save(); c.globalAlpha = aAp; c.font = F(64, 700); c.fillStyle = C.red; c.textAlign = 'center'; c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeText(ng('T', 'L'), xa, ya + 22); c.fillText(ng('T', 'L'), xa, ya + 22); c.restore(); }
    const yv = yNuoc(xa);
    muiTen(c, xa, yv + 60, xa, yv - 12, { w: 5, head: 20, color: C.blue, a: aAp });
  }
  if (coChu()) {
    if (aGio > 0) chu(c, ng('① Gió dồn nước', '① Wind piles water'), 12, 282, { sz: 36, szTG: 60, chinh: true, w: 700, color: C.orangeDark, a: aGio });
    if (aAp > 0) chu(c, ng('② Áp suất thấp', '② Low pressure'), 410, 159, { sz: 36, szTG: 60, chinh: true, w: 700, color: C.red, a: aAp });
  }
  // đồ thị nhỏ và đồng hồ giờ
  c.fillStyle = '#F4F8FC'; c.fillRect(900, TOP, W - 900, SRC_Y - TOP);
  veDoThiNho(c, 960, 210, 420, 280, gio, { nhanDang: ep(tt, 9, 10) });
  if (dayDu()) chu(c, ng('Giờ ', 'Hour ') + Math.floor(gio), 1380, 142, { sz: 30, w: 600, align: 'right', color: C.slate });
  chuThich(c, ng('Bão tới: nước cao hơn hẳn triều dự báo. Phần cao hơn là nước dâng do bão.', 'The storm arrives: the water rises well above the predicted tide. The extra height is the storm surge.'), 50, 758, 1340, fade(tt, 7, 13.3, 0.6), { vien: C.orange });
  chuThich(c, ng('Vì sao? ① Gió dồn nước vào bờ. ② Áp suất thấp hút mặt biển lên.', 'Why? ① Wind piles water against the coast. ② Low pressure lifts the sea surface.'), 50, 758, 1340, ep(tt, 13.6, 14.6), { vien: C.orange });
}

/* ---------- Cảnh 2: storm surge và storm tide ---------- */
function canh2(c, t) {
  // Góp ý Duyệt 2 (20/12): vẽ hai đường khác màu, triều dự báo và mực nước đo, trùng nhau cho tới khi bão vào;
  // nước dâng là phần mực nước đo cao hơn triều; storm tide là mực nước đo tính từ mực nước trung bình.
  const tt = t - 22;
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const x = 150, y = 173, w = 1150, h = 470;
  const X = (hh) => x + (hh / 48) * w, Y = (m) => y + h - ((m + 2) / 6) * h;
  c.save(); rrect(c, x - 30, y - 20, w + 60, h + 90, 16); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke(); c.restore();
  c.strokeStyle = '#E3EAF2'; c.lineWidth = 1; c.beginPath(); for (let m = -2; m <= 4; m++) { c.moveTo(x, Y(m)); c.lineTo(x + w, Y(m)); } c.stroke();
  c.strokeStyle = C.slate; c.lineWidth = 2; c.beginPath(); c.moveTo(x, Y(0)); c.lineTo(x + w, Y(0)); c.stroke();
  if (dayDu()) {
    for (let m = -2; m <= 4; m += 2) chu(c, vn(m), x - 14, Y(m) + 10, { sz: 30, align: 'right', color: C.slate });
    for (let hh = 0; hh <= 48; hh += 12) chu(c, hh === 48 ? vn(hh) + ng(' giờ', ' h') : vn(hh), hh === 48 ? X(hh) + 20 : X(hh), y + h + 40, { sz: 30, align: hh === 48 ? 'right' : 'center', color: C.slate });
    chu(c, ng('m (0 = mực nước trung bình)', 'm (0 = mean sea level)'), x - 40, y - 26, { sz: 30, color: C.slate });
  }
  // mực nước đo: bám sát triều (lệch vài cm) cho tới khi bão vào, rồi vượt lên
  const doDo = (hh) => trieu(hh) + nuocDang(hh, H_DINH_12) + (1 - nuocDang(hh, H_DINH_12) / 2) * (0.04 * Math.sin(hh * 1.7) + 0.03 * Math.sin(hh * 4.3 + 1));
  const duong = (fn, den, col, bd, dash) => {
    if (den <= 0) return;
    c.setLineDash(dash || []); c.strokeStyle = col; c.lineWidth = bd; c.lineJoin = 'round'; c.beginPath();
    for (let hh = 0; hh <= 48 * den; hh += 0.2) { const p = [X(hh), Y(fn(hh))]; hh ? c.lineTo(...p) : c.moveTo(...p); }
    c.stroke(); c.setLineDash([]);
  };
  const dT = ep(tt, 0.5, 5), dO = ep(tt, 6, 12), aN = ep(tt, 13, 14), aS = ep(tt, 18, 19);
  // vùng nước dâng: giữa triều và mực nước đo
  if (aN > 0) {
    c.save(); c.globalAlpha = aN; c.beginPath();
    for (let hh = 20; hh <= 48; hh += 0.2) c.lineTo(X(hh), Y(Math.max(doDo(hh), trieu(hh))));
    for (let hh = 48; hh >= 20; hh -= 0.2) c.lineTo(X(hh), Y(trieu(hh)));
    c.closePath(); c.fillStyle = 'rgba(240,120,0,.35)'; c.fill(); c.restore();
  }
  duong(trieu, dT, C.ocean, 8);
  duong(doDo, dO, C.red, 4);
  const hp = H_DINH_12, yT = Y(trieu(hp)), yO = Y(doDo(hp)), y0 = Y(0);
  // mũi tên nước dâng (từ triều lên mực nước đo) và storm tide (từ mực nước trung bình lên mực nước đo)
  const muiDoi = (xx, ya, yb, col, a) => { muiTen(c, xx, ya, xx, yb + 2, { w: 5, head: 18, color: col, a }); muiTen(c, xx, yb, xx, ya - 2, { w: 5, head: 18, color: col, a }); };
  if (aN > 0) muiDoi(X(hp) - 9, yT, yO, C.orangeDark, aN);
  if (aS > 0) muiDoi(X(hp) + 9, y0, yO, C.red, aS);
  if (coChu()) {
    const nh = (s, xx, yy, col, a, al) => nhanHop(c, s, xx, yy, { sz: 30, szTG: 56, chinh: true, color: col, vien: col, a, align: al });
    const tg = toiGian();
    nh(tg ? ng('triều', 'tide') : ng('triều dự báo', 'predicted tide'), X(12), tg ? Y(trieu(12)) + 110 : Y(trieu(12)) - 22, C.ocean, dT >= 1 ? 1 : 0, 'center');
    if (dO > 0 && !tg) nh(ng('mực nước đo', 'measured level'), X(5), Y(doDo(5)) + 70, C.red, ep(tt, 8, 9), 'center');
    nh(tg ? ng('nước dâng', 'surge') : ng('nước dâng ≈ ', 'surge ≈ ') + vn(nuocDang(hp, hp), 1) + ' m', X(hp) - 26, (yT + yO) / 2 + 14, C.orangeDark, aN, 'right');
    nh(tg ? 'storm tide' : 'storm tide ≈ ' + vn(doDo(hp), 1) + ' m', X(hp) + 26, (y0 + yO) / 2 + 40, C.red, aS, 'left');
  }
  chuThich(c, ng('Nước dâng = mực nước đo − triều dự báo.', 'Storm surge = measured level − predicted tide.'), 45, 746, 635, ep(tt, 13, 14), { vien: C.orange });
  chuThich(c, ng('Storm tide = triều + nước dâng, tính từ mực nước trung bình.', 'Storm tide = tide + surge, measured from mean sea level.'), 709, 746, 706, ep(tt, 18, 19), { vien: C.red });
}

/* ---------- mặt cắt thềm (cảnh 3, 4) ---------- */
/** Vẽ một mặt cắt 200 km tới bờ. box: {x, y (mặt nước 0), w, kEta (px/m), sau(h)→px}. Trả về độ dâng ở bờ. */
function veMatCat(c, box, U, loai, ramp, t, o = {}) {
  const { x, y, w, kEta } = box, xBo = x + w;
  const kq = matBien(U, loai);
  const etaAt = (u) => { const f = u * 100, i = Math.min(99, Math.floor(f)); return lerp(kq.mat[i], kq.mat[i + 1], f - i) * ramp; }; // u: 0 khơi → 1 bờ
  const yDay = u => y + box.sau(doSau(loai, 200 * (1 - u)));
  // Gợn cát chỉ trên lớp phủ địa hình. Độ sâu dùng tính toán không đổi.
  const cat = u => yDay(u) + (o.song ? 5 : 1.8) * Math.sin(Math.PI * u)
    * (Math.sin(15 * u) + .5 * Math.sin(31 * u));
  const yMat = u => y - etaAt(u) * kEta;
  const day = y + box.dayMax + 40, dat = xBo + box.dat, cao = y - box.datCao;
  c.save(); c.beginPath(); c.rect(x, TOP, dat - x, day - TOP); c.clip();
  const rong = box.dat - 65;
  bien(c, x, w, yMat, day, t, o.song ? 2.5 : .6, rong);
  cong(c, x - 70, w + 70, 100, u => cat(Math.max(0, (u * (w + 70) - 70) / w)));
  c.quadraticCurveTo(xBo + 9, y + 14, xBo + 5, y);
  c.bezierCurveTo(xBo + rong / 3, y - box.datCao * .26, dat - 65 - rong / 3, cao + box.datCao * .41, dat - 65, cao);
  c.lineTo(dat + 70, cao); c.lineTo(dat + 70, day + 70); c.lineTo(x - 70, day + 70); c.closePath();
  diaTang(c, cao, day);
  co(c, dat - 65, cao, 65);
  c.restore();
  // mực nước lúc lặng gió (0)
  c.setLineDash([10, 8]); c.strokeStyle = 'rgba(15,30,58,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(xBo, y); c.stroke(); c.setLineDash([]);
  return { bo: kq.bo * ramp, yMat, yDay };
}
/** Thước đo độ dâng ở bờ */
function thuocBo(c, x, y0, eta, k, o = {}) {
  const y1 = y0 - eta * k;
  c.save(); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1);
  for (const yy of [y0, y1]) { c.moveTo(x - 10, yy); c.lineTo(x + 10, yy); }
  c.strokeStyle = '#fff'; c.lineWidth = 8; c.stroke();
  c.strokeStyle = C.red; c.lineWidth = 4; c.stroke(); c.restore();
  if (o.nhan === 'tren') {
    // Góp ý Duyệt 2 (20/12): nhãn không che phần nước dồn ở bờ; đặt trên trời, lệch sang trái, có đường dẫn
    const lx = x - 40, ly = Math.min(y1, y0 - 10) - 70;
    c.save(); c.strokeStyle = C.red; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(x, y1 - 6); c.lineTo(lx, ly + 8); c.stroke(); c.restore();
    nhanHop(c, '+' + vn(eta, 2) + ' m', lx, ly, { sz: o.sz || 36, szTG: 60, chinh: true, w: 700, color: C.red, vien: C.red, align: 'right' });
  } else if (o.nhan !== false) nhanHop(c, '+' + vn(eta, 2) + ' m', x + 20, Math.min(y1, y0 - 10) + 6, { sz: o.sz || 36, szTG: 60, chinh: true, w: 700, color: C.red, vien: C.red });
}

// Một vệt chạy dọc đường dòng. Đầu mũi tên tiếp tuyến cho cả khung hình tĩnh.
function vet(c, diem, mau, day, dau, alpha) {
  const [x, y] = diem(0), [x1, y1] = diem(1);
  const g = c.createLinearGradient(x, y, x1, y1);
  g.addColorStop(0, mau + '00'); g.addColorStop(.65, mau); g.addColorStop(1, mau + '70');
  c.save(); c.globalAlpha *= alpha; c.strokeStyle = g; c.lineWidth = day; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x, y);
  for (let i = 1; i <= 16; i++) c.lineTo(...diem(i / 16));
  c.stroke();
  if (dau) {
    const [a, b] = diem(.97);
    c.translate(x1, y1); c.rotate(Math.atan2(y1 - b, x1 - a)); c.strokeStyle = mau;
    c.beginPath(); c.moveTo(-dau, -dau / 2); c.lineTo(0, 0); c.lineTo(-dau, dau / 2); c.stroke();
  }
  c.restore();
}

function luongGio(c, t, U, x, w, y, h) {
  if (!U) return;
  const n = 4 + Math.floor(U / 5);
  for (let i = 0; i < n; i++) {
    const q = (i * .618 + (ST.giam ? 0 : t * (1 + U / 36) / 12)) % 1;
    const dai = w * (.15 + .08 * Math.sin(13 * i) + U / 500);
    vet(c, u => {
      const xx = q * (w - dai) + u * dai;
      return [x + xx, y + h * (i / n) + 9 * Math.sin(i + xx / 58)];
    }, C.orange, 2.4 + U / 32, i % 3 ? 0 : 13, Math.sin(Math.PI * q) ** 2);
  }
}

/* ---------- Cảnh 3: gió dồn nước ---------- */
function canh3(c, t) {
  const U = DK.gio3, ramp = ep(t, 0.2, 3.2);
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const box = { x: 60, y: 420, w: 1080, kEta: 40, sau: (h) => 24 + h * 5.4, dayMax: 360, dat: 240, datCao: 236 };
  const kq = veMatCat(c, box, U, 'rong', ramp, t, { song: true });
  // gió
  luongGio(c, t, U, 70, 936, 231, 105);
  // Trao đổi theo vòng kín, lớp mặt hướng vào bờ và lớp đáy hướng ra khơi.
  if (U) for (let i = 0; i < 16; i++) {
    const a = TAU * (i / 16 + (ST.giam ? 0 : t * U / 840));
    vet(c, u => {
      const g = a + u * .31, f = .5 - .46 * Math.cos(g);
      const v = .5 - (i % 2 ? .32 : .41) * Math.tanh(4 * Math.sin(g));
      return [box.x + box.w * f, lerp(kq.yMat(f), kq.yDay(f), v)];
    }, '#ffffff', i % 2 ? 2 : 4, i % 4 === 2 ? 11 : 0, i % 2 ? .52 : .92);
  }
  if (dayDu()) {
    muiTen(c, 110, box.y + 70, 290, box.y + 70, { w: 4, head: 18, color: '#fff' });
    chu(c, ng('lớp mặt chạy vào bờ', 'surface layer moves shoreward'), 314, box.y + 82, { sz: 30, color: C.ink });
    muiTen(c, LA_EN ? 690 : 600, box.y + 128, LA_EN ? 528 : 420, box.y + 128, { w: 4, head: 18, color: C.navy });
    chu(c, ng('lớp đáy chảy ra khơi', 'bottom layer returns offshore'), 88, box.y + 140, { sz: 30, color: '#fff', haloColor: 'rgba(15,40,80,.7)' });
    chu(c, ng('mực nước khi lặng gió', 'calm-weather level'), box.x + 10, box.y - 14, { sz: 30, color: C.slate });
    chu(c, ng('BỜ', 'COAST'), box.x + box.w + 25, 145, { sz: 30, w: 700, color: C.orangeDark });
  }
  thuocBo(c, box.x + box.w - 30, box.y, kq.bo, box.kEta, { nhan: 'tren' });
  // số
  chuLon(c, ng('Gió ', 'Wind ') + vn(U) + ' m/s', 80, 150);
  if (coChu()) chu(c, 'τ = ' + vn(tau(U), 2) + ' N/m²', 80, toiGian() ? 222 : 198, { sz: 36, szTG: 60, chinh: true, w: 600, color: C.orangeDark });
  if (dayDu()) chu(c, ng('Nước dâng ở bờ: ', 'Surge at the coast: ') + vn(matBien(U, 'rong').bo, 2) + ' m', 560, 150, { sz: 36, w: 700, color: C.red });
  haiChuThich(c, t, 12, ng('Gió đẩy lớp mặt vào bờ, nước dồn lên và mặt biển nghiêng.', 'Wind pushes the surface layer to the coast; water piles up and the sea surface tilts.'),
    ng('Gió gấp đôi: ứng suất gió gấp 4, nước dâng gần gấp 4.', 'Double the wind: four times the stress, nearly four times the surge.'), 60, 707, 1310, { vien: C.orange });
}

/* ---------- Cảnh 4: độ sâu của thềm ---------- */
function canh4(c, t) {
  const U = DK.gio4, ramp = ep(t, 0.2, 3.2);
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  // Góp ý Duyệt 2 (20/12): ba mặt cắt to hơn. Mép đất liền dừng trước cột số để số không đè lên bờ.
  const xMC = LA_EN ? 312 : 290, rongMC = (toiGian() ? 935 : 1010) - xMC;
  const sau = (h) => 16 + 112 * Math.sqrt(h / 1000);
  THEM.forEach((th, k) => {
    const y0 = 215 + k * 210;
    const box = { x: xMC, y: y0, w: rongMC, kEta: 28, sau, dayMax: 128, dat: 150, datCao: 82 };
    c.save(); c.beginPath(); c.rect(0, y0 - 86, W, 206); c.clip();
    const kq = veMatCat(c, box, U, th.id, ramp, t);
    c.restore();
    thuocBo(c, box.x + box.w - 24, y0, kq.bo, box.kEta, { nhan: false });
    if (toiGian()) chu(c, th.ngan, LA_EN ? 40 : 60, y0 + 20, { szTG: LA_EN ? 52 : 60, chinh: true, w: 700, color: C.navy });
    else { const [d1, d2] = th.ten.split(', '); chu(c, d1 + (d2 ? ',' : ''), 60, y0 - 6, { sz: 34, w: 700, color: C.navy }); if (d2) chu(c, d2, 60, y0 + 36, { sz: 34, w: 700, color: C.navy }); }
    chuLon(c, '+' + vn(matBien(U, th.id).bo, 2) + ' m', 1360, y0 + 8, { align: 'right', color: C.red, sz: 44 });
  });
  if (dayDu()) chu(c, ng('Gió ', 'Wind ') + vn(U) + ng(' m/s thổi vào bờ', ' m/s blowing onshore'), 60, 128, { sz: 30, w: 600, color: C.orangeDark });
  haiChuThich(c, t, 12, ng('Cùng gió 30 m/s: thềm nông dâng 2,2 m, thềm dốc chỉ 0,3 m.', 'Same 30 m/s wind: 2.2 m on the shallow shelf, only 0.3 m on the steep one.'),
    ng('Nước càng nông, gió càng dồn được nhiều.', 'The shallower the water, the more the wind can pile it up.'), 60, 812, 1310, { vien: C.orange });
}

/* ---------- Cảnh 5: áp suất thấp ---------- */
function canh5(c, t) {
  const pc = DK.ap5, ramp = ep(t, 0.2, 3);
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const x0 = 60, x1 = 1380, xm = (x0 + x1) / 2, yN = 660, kEta = 150;

  // đường khí áp
  const yP = (p) => 250 + ((P_INF - p) / 110) * 180;
  c.strokeStyle = '#E3EAF2'; c.lineWidth = 1; c.beginPath(); for (const p of [900, 950, P_INF]) { c.moveTo(x0, yP(p)); c.lineTo(x1, yP(p)); } c.stroke();
  mayNgang(c, xm, 205, 475, 64, ST.giam ? 0 : t * TAU / 10);
  c.strokeStyle = C.navy; c.lineWidth = 5; c.beginPath();
  cong(c, x0, x1 - x0, 150, u => yP(khiAp(600 * u - 300, lerp(P_INF, pc, ramp))));
  c.stroke();
  if (dayDu()) {
    chu(c, ng('khí áp', 'air pressure'), x0 + 6, yP(P_INF) - 14, { sz: 30, w: 600, color: C.navy });
    chu(c, vn(P_INF) + ' hPa ' + ng('(giả định)', '(assumed)'), x1, yP(P_INF) - 14, { sz: 30, align: 'right', color: C.slate });
  }
  if (coChu()) nhanHop(c, vn(lerp(P_INF, pc, ramp)) + ' hPa', xm - 150, yP(lerp(P_INF, pc, ramp)) + 76, { align: 'right', sz: 36, szTG: 60, chinh: true, w: 700, color: C.navy, vien: C.navy });
  // mặt biển: vòm nước dưới tâm
  const eta = (r) => ib(P_INF - khiAp(r, lerp(P_INF, pc, ramp)));
  bien(c, x0, x1 - x0, u => yN - eta(600 * u - 300) * kEta, SRC_Y, t, 1.3);
  c.setLineDash([10, 8]); c.strokeStyle = 'rgba(15,30,58,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, yN); c.lineTo(x1, yN); c.stroke(); c.setLineDash([]);
  if (dayDu()) chu(c, ng('mực nước khi khí áp ', 'level at ') + vn(P_INF) + ' hPa', x0 + 8, yN + 35, { sz: 30, color: '#fff', haloColor: 'rgba(15,40,80,.6)' });
  thuocBo(c, xm, yN, eta(0), kEta);
  chuLon(c, (toiGian() ? '' : ng('Thấp hơn ', 'Lower by ')) + vn(P_INF - pc) + ' hPa → +' + vn(ib(P_INF - pc), 2) + ' m', 70, toiGian() ? 160 : 145, { sz: 40 });
  haiChuThich(c, t, 10, ng('Áp suất giảm 1 hPa, mặt biển dâng khoảng 1 cm.', 'A 1 hPa drop raises the sea surface by about 1 cm.'),
    ng('Tâm bão 950 hPa: mặt biển dưới tâm dâng khoảng 0,63 m.', 'A 950 hPa centre: the sea under it rises by about 0.63 m.'), 60, 707, 1310, { vien: C.blue });
}

/* ---------- Cảnh 6: gió hay áp suất ---------- */
function canh6(c, t) {
  const U = DK.gio6, pc = DK.ap6, ramp = ep(t, 0.2, 2);
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const yB = toiGian() ? 756 : 676, k = 70, bw = 210;
  c.strokeStyle = C.slate; c.lineWidth = 2; c.beginPath(); c.moveTo(120, yB); c.lineTo(1340, yB); c.stroke();
  const aP = ib(P_INF - pc);
  THEM.forEach((th, i) => {
    const xc = 300 + i * 420, aG = matBien(U, th.id).bo;
    const hG = aG * k * ramp, hP = aP * k * ramp;
    const cao = hG + hP, top = yB - cao;
    if (cao > 0) {
      c.save();
      rrect(c, xc - bw / 2, top, bw, cao, Math.min(16, cao / 2));
      c.shadowColor = '#0a2e5c35'; c.shadowBlur = 14; c.shadowOffsetY = 5;
      c.fillStyle = '#fff'; c.fill(); c.shadowColor = 'transparent'; c.clip();
      c.fillStyle = sac(c, yB - hG, yB, '#ffad44', C.orange); c.fillRect(xc - bw / 2, yB - hG, bw, hG);
      c.fillStyle = sac(c, top, yB - hG, '#a8eaff', C.sky); c.fillRect(xc - bw / 2, top, bw, hP);
      c.strokeStyle = '#0a2e5c55'; c.lineWidth = 3; c.stroke(); c.restore();
    }
    chu(c, toiGian() ? th.ngan : th.ten, xc, yB + (toiGian() ? 66 : 46), { sz: 34, szTG: 60, chinh: true, w: 700, align: 'center', color: C.navy });
    if (dayDu()) {
      if (aG * 88 * ramp > 34) chu(c, vn(aG, 2), xc, yB - hG / 2 + 12, { sz: 32, w: 700, align: 'center', color: C.ink, halo: false });
      if (aP * 88 * ramp > 34) chu(c, vn(aP, 2), xc, yB - hG - hP / 2 + 12, { sz: 32, w: 700, align: 'center', color: C.navy, halo: false });
    }
    const tong = aG + aP, pct = tong > 0 ? Math.round((aG / tong) * 100) : 0;
    chuLon(c, vn(tong, 2) + ' m', xc, yB - (aG + aP) * k * ramp - 18, { align: 'center', sz: 40 });
    if (dayDu() && tong > 0) chu(c, ng('gió ', 'wind ') + pct + '%', xc, yB + 90, { sz: 30, align: 'center', color: C.orangeDark });
  });
  if (coChu()) {
    nhanHop(c, ng('■ do gió', '■ wind'), 60, toiGian() ? 155 : 140, { sz: 34, szTG: 56, chinh: true, color: C.orangeDark });
    nhanHop(c, ng('■ do áp suất', '■ pressure'), toiGian() ? 510 : 400, toiGian() ? 155 : 140, { sz: 34, szTG: 56, chinh: true, color: C.blue });
  }
  haiChuThich(c, t, 8, ng('Thềm nông: gió chiếm phần lớn nước dâng.', 'Shallow shelf: the wind makes most of the surge.'),
    ng('Biển sâu: áp suất là chính.', 'Deep ocean: pressure dominates.'), 760, 104, 600, { vien: C.orange, right: false });
}

/* ---------- Cảnh 7: bên phải đường đi bão (mô hình hai chiều) ---------- */
const D2 = (() => {
  const giai = (s) => { const b = atob(s), a = new Int8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = (b.charCodeAt(i) << 24) >> 24; return a; };
  return { khung: giai(MH.khung), bo: giai(MH.bo) };
})();
const B7 = { x: 250, y: 101, s: 1 }; // ô bản đồ: 600 km × 600 km, 1 px/km; bờ ở x = B7.x, giữa đường đi bão ở y = B7.y + 300
const BX = (km) => B7.x + km * B7.s, BY = (kmBac) => B7.y + 300 - kmBac * B7.s;
/** Mực nước (m) ở ô (hàng j nam → bắc, cột i bờ → khơi) tại giờ h, nội suy giữa hai khung */
function eta2(h, j, i) {
  const f = clamp(h / MH.gioKhung, 0, MH.nKhung - 1), k = Math.min(MH.nKhung - 2, Math.floor(f)), u = f - k;
  const n = 900, a = D2.khung[k * n + j * 30 + i], b = D2.khung[(k + 1) * n + j * 30 + i];
  return lerp(a, b, u) * MH.buocM;
}
function etaBo(h, j) {
  const f = clamp(h, 0, MH.nBo - 1), k = Math.min(MH.nBo - 2, Math.floor(f)), u = f - k;
  return lerp(D2.bo[k * 60 + j], D2.bo[(k + 1) * 60 + j], u) * MH.buocM;
}
function mauEta(e) {
  // xanh (rút) → trắng xanh nhạt (0) → cam → đỏ (dâng)
  if (e >= 0) { const u = clamp(e / 3.5, 0, 1); return [lerp(217, 198, u) | 0, lerp(236, 40, u) | 0, lerp(248, 40, u) | 0]; }
  const u = clamp(-e / 1.5, 0, 1); return [lerp(217, 30, u) | 0, lerp(236, 99, u) | 0, lerp(248, 181, u) | 0];
}
// Giữ mẫu tại tâm ô. Nội suy cao độ trước khi tra màu.
const N7 = 180;
const bangMau = Array.from({ length: 5001 }, (_, i) => mauEta(i / 1000 - 1.5));
let anh7, may7;
function truongNuoc(c, h, nam) {
  const a = new Float32Array(900), z = new Float32Array(N7 * N7);
  for (let j = 0; j < 30; j++) for (let i = 0; i < 30; i++)
    a[j * 30 + i] = eta2(h, nam ? j : 29 - j, i);
  for (let j = 0; j < N7; j++) {
    const y = clamp((j + .5) / 6 - .5, 0, 29), b = Math.min(28, Math.floor(y));
    for (let i = 0; i < N7; i++) {
      const x = clamp((i + .5) / 6 - .5, 0, 29), l = Math.min(28, Math.floor(x));
      const k = b * 30 + l, p = j * N7 + i;
      z[p] = lerp(lerp(a[k], a[k + 1], x - l), lerp(a[k + 30], a[k + 31], x - l), y - b);
      const [r, g, blue] = bangMau[Math.round(clamp(z[p], -1.5, 3.5) * 1000) + 1500];
      anh7.data[4 * p] = r; anh7.data[4 * p + 1] = g; anh7.data[4 * p + 2] = blue; anh7.data[4 * p + 3] = 255;
    }
  }
  ctxO.putImageData(anh7, 0, 0);
  const w = 600 * B7.s, d = w / N7;
  c.drawImage(cvO, B7.x, B7.y, w, w);
  // Giao điểm đẳng trị mỗi 0,5 m với bốn cạnh ô mịn.
  c.beginPath();
  for (let j = 0; j < N7 - 1; j++) for (let i = 0; i < N7 - 1; i++) {
    const p = j * N7 + i, a = z[p], b = z[p + 1], f = z[p + N7], g = z[p + N7 + 1];
    const max = Math.max(a, b, f, g);
    for (let e = (Math.floor(2 * Math.min(a, b, f, g)) + 1) / 2; e <= max; e += .5) {
      if (!e) continue;
      const x = B7.x + d * (i + .5), y = B7.y + d * (j + .5);
      let noi = false;
      const cat = (xx, yy) => { if (noi) c.lineTo(xx, yy); else c.moveTo(xx, yy); noi = !noi; };
      if ((a < e) !== (b < e)) cat(x + d * (e - a) / (b - a), y);
      if ((b < e) !== (g < e)) cat(x + d, y + d * (e - b) / (g - b));
      if ((f < e) !== (g < e)) cat(x + d * (e - f) / (g - f), y + d);
      if ((a < e) !== (f < e)) cat(x, y + d * (e - a) / (f - a));
    }
  }
  c.strokeStyle = '#18385477'; c.lineWidth = 1.6; c.stroke();
}

// Dựng một lần các dải mây xoắn và thành mắt bão trên nền trong.
function taoMay() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 720;
  const c = cv.getContext('2d'); c.translate(360, 360); c.scale(2, 2);
  for (let k = 0; k < 7; k++) for (let i = 96; i >= 0; i--) {
    const u = i / 96, a = k * TAU / 7 + u * 3.8 + .13 * Math.sin(k * 23 + u * 8), r = 19 + u * u * (118 + 23 * Math.sin(k * 13)) + Math.sin(i * 37 + k) * 5;
    const x = r * Math.cos(a), y = r * Math.sin(a), d = 15 + 7 * Math.sin(i * 17 + k) + u * 6;
    const g = c.createRadialGradient(x - 2, y - 3, 0, x, y, d);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.47, '#f2f8ffae'); g.addColorStop(1, '#7d98bb00');
    c.globalAlpha = .48 * (1 - u * u); c.fillStyle = g; c.fillRect(x - d, y - d, d * 2, d * 2);
  }
  c.globalAlpha = 1;
  const mat = c.createRadialGradient(0, 0, 2, 0, 0, 23);
  mat.addColorStop(0, '#123764'); mat.addColorStop(.4, '#487494'); mat.addColorStop(.7, '#ffffffe0'); mat.addColorStop(1, '#ffffff00');
  c.fillStyle = mat; c.fillRect(-23, -23, 46, 46);
  return cv;
}

function xoayBao(c, t, nam, xc) {
  c.save(); c.translate(BX(xc), BY(0)); if (nam) c.scale(1, -1);
  const tg = ST.giam ? 0 : t;
  c.save(); c.rotate(-tg * .54); c.drawImage(may7, -180, -180, 360, 360); c.restore();
  // Trục y canvas hướng xuống. Xoắn logarit cho góc thổi vào không đổi 20°.
  for (let k = 0; k < 12; k++) {
    const q = (k * .618 + tg / 5) % 1;
    vet(c, u => {
      const a = q * 3.6 + u * .89, r = 205 * Math.exp(-a * Math.tan(Math.PI / 9));
      const g = k * TAU / 12 - a;
      return [r * Math.cos(g), r * Math.sin(g)];
    }, C.navy, 3.3, 12, Math.sin(q * Math.PI) ** 2);
  }
  c.restore();
}

function datLien(c, h, nam) {
  c.save(); c.beginPath(); c.rect(40, B7.y, BX(600) - 40, 600 * B7.s); c.clip();
  c.fillStyle = '#f5e3bf'; c.fillRect(40, B7.y, B7.x - 40, 600);
  for (let k = 0; k < 4; k++) {
    c.beginPath(); c.moveTo(32, B7.y);
    for (let i = 0; i <= 100; i++) {
      const x = B7.x - k * k * 14 + (3 + 4 * k) * Math.sin(i / 6 + k) + 2 * Math.sin(i / 2);
      c.lineTo(x, B7.y + i * 6);
    }
    c.lineTo(30, BY(-300)); c.closePath();
    c.fillStyle = ['#ffe3ac', '#dae3b6', '#c2d8af', '#b2cfa8'][k]; c.fill();
    c.strokeStyle = k ? '#fff9df77' : '#bd935e'; c.lineWidth = 1.6; c.stroke();
  }
  // Hai phía mốc 0 dùng chung đường bao từ 60 giá trị sát bờ.
  c.beginPath(); c.moveTo(B7.x, B7.y);
  for (let j = 0; j < 60; j++) {
    const e = etaBo(h, nam ? j : 59 - j);
    c.lineTo(B7.x - e * 46, BY(295 - j * 10));
  }
  c.lineTo(B7.x, BY(-300)); c.closePath();
  const g = c.createLinearGradient(B7.x - 180, 0, B7.x + 90, 0);
  g.addColorStop(0, '#a01b25'); g.addColorStop(2 / 3, '#ef4732dd');
  g.addColorStop(2 / 3 + 1e-4, '#2387dddc'); g.addColorStop(1, C.navy);
  c.fillStyle = g; c.fill(); c.restore();
}

function canh7(c, t) {
  const nam = DK.banCau === 'nam', h = 4 + t * 2; // giờ mô hình 4 → 44
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  truongNuoc(c, h, nam);
  datLien(c, h, nam);
  c.save(); c.beginPath(); c.rect(40, B7.y, BX(600) - 40, 600 * B7.s); c.clip();
  c.setLineDash([12, 10]); c.strokeStyle = '#0a2e5c90'; c.lineWidth = 3; c.beginPath();
  c.moveTo(BX(600), BY(0)); c.lineTo(BX(0), BY(0)); c.stroke(); c.setLineDash([]);
  xoayBao(c, t, nam, MH.x0Km - MH.vKmH * h);
  c.restore();
  muiTenVien(c, BX(594), BY(0), BX(530), BY(0), { w: 5, head: 20, color: C.navy });
  // nhãn phải / trái so với hướng đi (về phía tây)
  if (coChu()) {
    const yPhai = BY(190), yTrai = BY(-190); // bão đi về phía tây: bên phải luôn là phía bắc
    nhanBD(c, ng('bên *phải* đường đi', '*right* of track'), BX(12), yPhai - 34, { sz: 30, szTG: 52, chinh: true, align: 'left' });
    nhanBD(c, ng('bên trái', 'left of track'), BX(12), yTrai - 20, { sz: 30, szTG: 52, chinh: true, align: 'left' });
    if (dayDu()) {
      chu(c, ng('đất liền', 'land'), 60, B7.y + 40, { sz: 30, color: C.slate });
      chu(c, ng('Bắc ↑', 'North ↑'), BX(600) - 8, B7.y + 40, { sz: 30, w: 600, align: 'right', color: C.slate });
    }
  }
  // cột phải: giờ, số đỉnh, chú giải màu
  const xR = 933;
  const gioDb = MH.x0Km / MH.vKmH;
  if (dayDu()) chuLon(c, h < gioDb ? ng('Bão vào bờ sau ', 'Landfall in ') + Math.ceil(gioDb - h) + ng(' giờ', ' h') : ng('Bão đã vào bờ', 'The storm has made landfall'), xR, 170, { sz: 38 });
  let maxE = -9, minE = 9, jMax = 0, jMin = 0;
  for (let j = 0; j < 60; j++) { const e = etaBo(h, j); if (e > maxE) { maxE = e; jMax = j; } if (e < minE) { minE = e; jMin = j; } }
  if (coChu()) {
    chu(c, (toiGian() ? ng('Dâng +', 'Up +') : ng('Dâng cao nhất: +', 'Highest: +')) + vn(maxE, 1) + ' m', xR, toiGian() ? 240 : 240, { sz: 36, szTG: 56, chinh: true, w: 700, color: C.red });
    if (dayDu()) chu(c, ng('cách đường đi ', 'at ') + Math.round(Math.abs(jMax * 10 + 5 - 300)) + ' km' + ng('', ' from the track'), xR, 286, { sz: 30, color: C.red });
    chu(c, (toiGian() ? ng('Rút ', 'Down ') : ng('Rút thấp nhất: ', 'Lowest: ')) + vn(minE, 1) + ' m', xR, 340, { sz: 36, szTG: 56, chinh: true, w: 700, color: C.blue });
    if (dayDu()) chu(c, ng('cách đường đi ', 'at ') + Math.round(Math.abs(jMin * 10 + 5 - 300)) + ' km' + ng('', ' from the track'), xR, 386, { sz: 30, color: C.blue });
  }
  // thang màu
  if (dayDu()) {
    const x = xR, y = 460, w = 360;
    for (let i = 0; i < w; i++) { const e = lerp(-1.5, 3.5, i / w); const [r, g, b] = mauEta(e); c.fillStyle = `rgb(${r},${g},${b})`; c.fillRect(x + i, y, 1, 24); }
    c.strokeStyle = C.line; c.strokeRect(x, y, w, 24);
    for (const e of [-1, 0, 1, 2, 3]) chu(c, vn(e), x + ((e + 1.5) / 5) * w, y + 58, { sz: 30, align: 'center', color: C.slate });
    chu(c, ng('mực nước (m)', 'water level (m)'), x, y - 10, { sz: 30, color: C.slate });
  }
  chuThich(c, nam ? ng('Nam bán cầu: gió quay thuận chiều kim đồng hồ, nước dâng cao nhất bên trái.', 'Southern Hemisphere: winds turn clockwise, the surge peaks to the left.')
    : ng('Bên phải: gió xoáy cộng thêm tốc độ di chuyển của bão, thổi vào bờ, nước dâng cao nhất.', 'Right of the track: the rotating wind adds to the storm’s forward speed and blows onshore, so the surge peaks.'), 40, 710, 1360, fade(t, 0.3, 10, 0.4), { vien: C.red });
  chuThich(c, nam ? ng('Bên phải: gió thổi ra khơi, nước rút.', 'Right side: offshore wind, the water drops.')
    : ng('Bên trái: gió xoáy ngược hướng bão đi nên yếu hơn, lại thổi ra khơi, nước rút.', 'Left of the track: the wind runs against the storm’s motion, so it is weaker; it blows offshore and the water drops.'), 40, 710, 1360, fade(t, 10.1, 19.9, 0.4), { vien: C.blue });
}

/* ---------- Cảnh 8: thời điểm triều ---------- */
function canh8(c, t) {
  const hDinh = 12 + DK.gioVao;
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const x = 150, y = 200, w = 1150, h = 425;
  const X = (hh) => x + (hh / 48) * w, Y = (m) => y + h - ((m + 2) / 6.5) * h;
  c.save(); rrect(c, x - 30, y - 30, w + 60, h + 100, 16); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke(); c.restore();
  c.strokeStyle = '#E3EAF2'; c.lineWidth = 1; c.beginPath(); for (let m = -2; m <= 4; m++) { c.moveTo(x, Y(m)); c.lineTo(x + w, Y(m)); } c.stroke();
  if (dayDu()) {
    for (let m = -2; m <= 4; m += 2) chu(c, vn(m), x - 14, Y(m) + 10, { sz: 30, align: 'right', color: C.slate });
    for (let hh = 0; hh <= 48; hh += 12) chu(c, hh === 48 ? vn(hh) + ng(' giờ', ' h') : vn(hh), hh === 48 ? X(hh) + 20 : X(hh), y + h + 44, { sz: 30, align: hh === 48 ? 'right' : 'center', color: C.slate });
  }
  // đỉnh đê
  c.fillStyle = sac(c, Y(4.5), Y(DINH_DE), '#fffaf2', '#efe3d0'); c.fillRect(x, Y(4.5), w, Y(DINH_DE) - Y(4.5));
  c.strokeStyle = '#7D7461'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, Y(DINH_DE)); c.lineTo(x + w, Y(DINH_DE)); c.stroke();
  if (coChu()) chu(c, ng('đỉnh đê 3 m', 'dike crest 3 m'), x + w - 20, Y(DINH_DE) - 14, { sz: 30, szTG: 52, chinh: true, w: 700, align: 'right', color: '#5E5646' });
  const tong = (hh) => trieu(hh) + nuocDang(hh, hDinh);
  const duong = (fn, col, bd) => {
    c.strokeStyle = col; c.lineWidth = bd; c.lineCap = 'round';
    cong(c, x, w, 240, u => Y(fn(48 * u))); c.stroke();
  };
  // Cắt chính đường tổng theo cao trình đỉnh đê.
  c.save(); c.beginPath(); c.rect(x, Y(4.5), w, Y(DINH_DE) - Y(4.5)); c.clip();
  cong(c, x, w, 240, u => Y(tong(48 * u)));
  c.lineTo(x + w, Y(DINH_DE)); c.lineTo(x, Y(DINH_DE)); c.closePath();
  c.fillStyle = sac(c, Y(3.5), Y(DINH_DE), '#d93533ec', '#ffac66aa'); c.fill();
  c.restore();
  // Góp ý Duyệt 2 (20/12): vẽ như cảnh 2, hai đường triều dự báo và mực nước tổng, phần nước dâng tô ở giữa
  c.beginPath(); for (let hh = 0; hh <= 48; hh += 0.2) c.lineTo(X(hh), Y(tong(hh))); for (let hh = 48; hh >= 0; hh -= 0.2) c.lineTo(X(hh), Y(trieu(hh)));
  c.closePath(); c.fillStyle = 'rgba(240,120,0,.35)'; c.fill();
  c.strokeStyle = C.slate; c.lineWidth = 2; c.beginPath(); c.moveTo(x, Y(0)); c.lineTo(x + w, Y(0)); c.stroke();
  duong(trieu, C.ocean, 8);
  duong(tong, C.red, 4);
  const yT8 = Y(trieu(hDinh)), yO8 = Y(tong(hDinh)), y08 = Y(0), lucDinh8 = () => tong(hDinh);
  const muiDoi = (xx, ya, yb, col) => { if (Math.abs(ya - yb) < 8) return; muiTen(c, xx, ya, xx, yb + 2, { w: 5, head: 18, color: col }); muiTen(c, xx, yb, xx, ya - 2, { w: 5, head: 18, color: col }); };
  muiDoi(X(hDinh) - 9, yT8, yO8, C.orangeDark);
  muiDoi(X(hDinh) + 9, y08, yO8, C.red);
  // con trỏ giờ chạy
  const hc = (t / 12) * 48; c.strokeStyle = 'rgba(15,30,58,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X(hc), y); c.lineTo(X(hc), y + h); c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 4; c.fillStyle = C.red; c.beginPath(); c.arc(X(hc), Y(tong(hc)), 10, 0, TAU); c.fill(); c.stroke();
  let maxT = -9; for (let hh = 0; hh <= 48; hh += 0.1) maxT = Math.max(maxT, tong(hh));
  const tran = maxT > DINH_DE, lucDinh = tong(hDinh);
  if (coChu()) {
    const tg = toiGian();
    if (!tg) nhanHop(c, ng('triều dự báo', 'predicted tide'), X(36), Y(trieu(36)) + 56, { sz: 30, color: C.ocean, vien: C.ocean, align: 'center' });
    const trai = X(hDinh) - (tg ? 330 : 340) > x; // còn chỗ bên trái mũi tên thì đặt nhãn nước dâng bên trái
    nhanHop(c, tg ? ng('nước dâng', 'surge') : ng('nước dâng ≈ 2,0 m', 'surge ≈ 2.0 m'), trai ? X(hDinh) - 26 : X(hDinh) + 26, trai ? (yT8 + yO8) / 2 + 14 : yO8 + 40, { sz: 30, szTG: 52, chinh: true, color: C.orangeDark, vien: C.orange, align: trai ? 'right' : 'left' });
    nhanHop(c, tg ? 'storm tide' : 'storm tide ≈ ' + vn(lucDinh8(), 1) + ' m', X(hDinh) + 26, Math.max(Math.min(y08, yO8) + Math.abs(y08 - yO8) / 2 + 30, trai ? 0 : yO8 + (tg ? 120 : 100)), { sz: 30, szTG: 52, chinh: true, color: C.red, vien: C.red, align: 'left' });
  }
  chuLon(c, (toiGian() ? '' : ng('Lúc đỉnh nước dâng: ', 'At the surge peak: ')) + vn(lucDinh, 1) + ' m' + (tran ? ng(' – tràn đê', ' – over the dike') : ''), 120, 150, { sz: 38, color: tran ? C.red : C.navy });
  haiChuThich(c, t, 12, ng('Cùng nước dâng 2 m: vào đúng lúc nước lớn thì mực nước 3,5 m, tràn đê.', 'The same 2 m surge at high water: 3.5 m, over the dike.'),
    ng('Vào lúc nước ròng thì lúc đỉnh nước dâng, mực nước chỉ khoảng 0,5 m.', 'At low water, the level at the surge peak is only about 0.5 m.'), 26, 710, 1388, { vien: C.red });
}

/* ---------- Cảnh 9: nước dâng dọc bờ biển Việt Nam (slide 25 của bài giảng; số liệu trong bien-viet-nam.js) ---------- */
const TEN9 = ng(['Quảng Ninh – Thanh Hóa', 'Nghệ An – Hà Tĩnh', 'Quảng Bình – Thừa Thiên Huế', 'Đà Nẵng – Bình Định', 'Phú Yên – Ninh Thuận', 'Bình Thuận – Bà Rịa-Vũng Tàu', 'TP. Hồ Chí Minh – Cà Mau', 'Cà Mau – Kiên Giang'],
  ['Quang Ninh – Thanh Hoa', 'Nghe An – Ha Tinh', 'Quang Binh – Thua Thien Hue', 'Da Nang – Binh Dinh', 'Phu Yen – Ninh Thuan', 'Binh Thuan – Ba Ria-Vung Tau', 'Ho Chi Minh City – Ca Mau', 'Ca Mau – Kien Giang']);
/* Số bão ảnh hưởng 1961–2014 theo vùng (slide 26): [dòng đầu, dòng cuối, số bão]; vùng bão rộng hơn đoạn bờ của bảng nước dâng */
const VUNG_BAO = [[0, 0, 116], [1, 2, 93], [3, 3, 66], [4, 4, 48], [5, 7, 23]];
/* Chỗ đặt số thứ tự của tám đoạn bờ: [kinh độ, vĩ độ] */
const CHO_SO = [[105.45, 20.75], [104.75, 18.85], [106.15, 16.75], [107.75, 14.75], [108.05, 12.75], [107.15, 11.35], [106.75, 9.25], [104.05, 9.35]];
const DO_SON = [106.79, 20.7];
const MAU_SAU = ['#E6F5FB', '#CFEAF6', '#A5D5EE', '#7FBFE5', '#5AA5D8', '#3E8BC6', '#2F76B3', '#25619E', '#1C5190'];
const T9 = 46; // giây đầu cảnh
function khung9() {
  const tg = toiGian(), M = tg ? { x: 22, y: 98, h: 846 } : { x: 40, y: 100, h: 694 };
  M.ky = M.h / 18.3; M.kx = M.ky * 0.966; M.w = 15.6 * M.kx; M.X = (lo) => M.x + (lo - 102) * M.kx; M.Y = (la) => M.y + (23.6 - la) * M.ky; return M;
}
const duong9 = (c, M, p) => p.forEach(([lo, la], i) => (i ? c.lineTo(M.X(lo), M.Y(la)) : c.moveTo(M.X(lo), M.Y(la))));
/** Màu theo nước dâng (m): 1,2 vàng cam → 4,4 đỏ sẫm; dùng chung cho đoạn bờ và cột. */
const mauDang = (m) => { const u = clamp((m - 1.2) / 3.2, 0, 1), a = [247, 178, 74], b = [226, 84, 30], d = [150, 22, 34]; const [p, q, v] = u < .5 ? [a, b, u * 2] : [b, d, u * 2 - 1]; return `rgb(${p.map((k, i) => Math.round(lerp(k, q[i], v))).join()})`; };
/* Nền bản đồ (độ sâu, đất liền, đảo) tô một lần cho mỗi khổ nhãn. */
const NEN9 = {};
function nen9(M) {
  const khoa = [M.x, M.h].join(); if (NEN9[khoa]) return NEN9[khoa];
  const k = Math.max(1, dpr), cv = document.createElement('canvas'); cv.width = Math.ceil(M.w * k); cv.height = Math.ceil(M.h * k);
  const g = cv.getContext('2d'); g.scale(k, k); g.translate(-M.x, -M.y); g.lineJoin = 'round';
  g.fillStyle = MAU_SAU[0]; g.fillRect(M.x, M.y, M.w, M.h);
  TANG.forEach((T, i) => { g.beginPath(); for (const v of T.v) { duong9(g, M, v); g.closePath(); } g.fillStyle = MAU_SAU[i + 1]; g.fill('evenodd'); });
  g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1; g.beginPath();
  for (let lo = 105; lo <= 115; lo += 5) { g.moveTo(M.X(lo), M.y); g.lineTo(M.X(lo), M.y + M.h); }
  for (let la = 10; la <= 20; la += 5) { g.moveTo(M.x, M.Y(la)); g.lineTo(M.x + M.w, M.Y(la)); } g.stroke();
  g.beginPath(); for (const p of LAND) { duong9(g, M, p); g.closePath(); }
  g.save(); g.shadowColor = 'rgba(10,46,92,.45)'; g.shadowBlur = 9 * k; g.fillStyle = '#F1E7D0'; g.fill(); g.restore();
  g.fillStyle = sac(g, M.y, M.y + M.h, '#EFE8D2', '#F4EAD3', '#E6E3C6'); g.fill(); g.strokeStyle = '#8F8062'; g.lineWidth = 1.1; g.stroke();
  for (const [lo, la] of PARACEL.concat(SPRATLY)) { g.beginPath(); g.arc(M.X(lo), M.Y(la), 4.2, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(M.X(lo), M.Y(la), 3, 0, TAU); g.fillStyle = '#5B3508'; g.fill(); }
  return (NEN9[khoa] = cv);
}
function soTron(c, k, x, y, r, sz, a) {
  c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = C.navy; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = '#fff'; c.font = F(sz, 700); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(String(k + 1), x, y + sz * .36); c.restore();
}
function banDo9(c, s, A) {
  const M = khung9(), tg = toiGian();
  c.save(); rrect(c, M.x, M.y, M.w, M.h, 12); c.clip();
  c.drawImage(nen9(M), M.x, M.y, M.w, M.h);
  // tám đoạn bờ, tô dần từ bắc vào nam theo mức nước dâng đã ghi nhận
  DOAN.forEach((d, k) => {
    const u = A.cot(k); if (u <= 0) return;
    let dai = 0; for (let i = 1; i < d.bo.length; i++) dai += Math.hypot((d.bo[i][0] - d.bo[i - 1][0]) * M.kx, (d.bo[i][1] - d.bo[i - 1][1]) * M.ky);
    c.save(); c.lineJoin = 'round'; c.lineCap = 'butt'; c.setLineDash([dai * u, dai * 2]); c.beginPath(); duong9(c, M, d.bo);
    c.strokeStyle = '#fff'; c.lineWidth = tg ? 15 : 12; c.stroke(); c.strokeStyle = mauDang(d.da / 100); c.lineWidth = tg ? 10 : 8; c.stroke(); c.restore();
  });
  // đường sâu 50 m gần bờ Việt Nam
  if (A.sau > 0) {
    c.save(); c.globalAlpha = A.sau; c.beginPath(); c.rect(M.x, M.y, M.w, M.Y(7.3) - M.y); c.clip();
    c.beginPath(); for (const v of SAU50) { duong9(c, M, v); c.closePath(); } c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = tg ? 7.5 : 6; c.stroke(); c.strokeStyle = C.navy; c.lineWidth = tg ? 4 : 3; c.stroke(); c.restore();
  }
  c.restore(); c.strokeStyle = '#9FB2C8'; c.lineWidth = 1.5; rrect(c, M.x, M.y, M.w, M.h, 12); c.stroke();
  if (!coChu()) return;
  if (dayDu()) for (const la of [10, 15, 20]) chu(c, la + '°N', M.x + M.w - 8, M.Y(la) - 6, { sz: 30, color: C.navy, align: 'right', haloColor: 'rgba(255,255,255,.75)' });
  c.save(); c.font = F(tg ? 60 : 40, 700, true); c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = 'rgba(16,52,100,.75)'; c.lineWidth = 6; c.lineJoin = 'round';
  const bd = ng(['BIỂN', 'ĐÔNG'], ['EAST', 'VIETNAM', 'SEA']), lh = tg ? 62 : 44; bd.forEach((v, i) => { const y = M.Y(13.35) + (i - (bd.length - 1) / 2) * lh + 14; c.strokeText(v, M.X(tg ? 113.6 : 113.3), y); c.fillText(v, M.X(tg ? 113.6 : 113.3), y); }); c.restore();
  if (dayDu()) { nhanBD(c, ng('VIỆT NAM', 'VIETNAM'), M.X(104.75), M.Y(22.55), { sz: 30, wt: 700, nen: 'rgba(255,255,255,.72)' }); nhanBD(c, ng('TRUNG QUỐC', 'CHINA'), M.X(114.05), M.Y(23.45), { sz: 30, wt: 700, nen: 'rgba(255,255,255,.72)' }); }
  const oQD = { nho: true, sz: 22, szTG: 30, chinh: true, w: 400, nen: 'rgba(255,255,255,.86)' };
  nhanBD(c, ng('Quần đảo *Hoàng Sa*\n(Việt Nam)', '*Hoang Sa* Archipelago\n(Vietnam)'), M.X(tg && LA_EN ? 113.35 : 113.75), M.Y(17.4) - (tg ? 86 : 64), oQD);
  nhanBD(c, ng('Quần đảo *Trường Sa*\n(Việt Nam)', '*Truong Sa* Archipelago\n(Vietnam)'), M.X(tg && LA_EN ? 113.4 : 113.7), M.Y(7.2), oQD);
  CHO_SO.forEach(([lo, la], k) => soTron(c, k, M.X(lo), M.Y(la), tg ? 29 : 19, tg ? 42 : 30, A.cot(k)));
  if (A.sau > 0) nhanHop(c, ng('sâu 50 m', '50 m deep'), M.X(tg ? 105.5 : 107.2), M.Y(tg ? 6.6 : 7.1), { sz: 30, szTG: 50, nho: true, chinh: true, color: C.navy, vien: C.navy, a: A.sau, align: 'center' });
  if (A.trieu > 0) {
    const x = M.X(DO_SON[0]), y = M.Y(DO_SON[1]); c.save(); c.globalAlpha = A.trieu; c.beginPath(); c.arc(x, y, tg ? 17 : 13, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.blue; c.lineWidth = tg ? 8 : 6; c.stroke(); c.restore();
    nhanHop(c, ng('Đồ Sơn: 0,7 m', 'Do Son: 0.7 m'), x + (tg ? 8 : 24), y + (tg ? -34 : -22), { sz: 30, szTG: 50, nho: true, chinh: true, w: 700, color: C.blue, vien: C.blue, a: A.trieu });
  }
}
function bang9(c, s, A) {
  const tg = toiGian(), x0 = tg ? 808 : 700, y0 = tg ? 102 : 178, rh = tg ? 105 : 77, bh = tg ? 62 : 36, k = tg ? 84 : 66;
  if (dayDu()) {
    chu(c, ng('Nước dâng lớn nhất (m)', 'Highest surge (m)'), 648, 124, { sz: 32, w: 700, color: C.navy, halo: false });
    c.fillStyle = sac(c, 140, 162, '#E2541E', '#961622'); rrect(c, 650, 140, 30, 22, 4); c.fill(); chu(c, ng('đã ghi nhận', 'recorded'), 690, 161, { sz: 30, color: C.ink, halo: false });
    if (A.co > 0) { c.save(); c.globalAlpha = A.co; c.setLineDash([7, 5]); c.strokeStyle = C.slate; c.lineWidth = 2.5; rrect(c, 876, 140, 30, 22, 4); c.stroke(); c.restore(); chu(c, ng('có thể xảy ra', 'possible'), 914, 161, { sz: 30, color: C.slate, halo: false, a: A.co }); }
  }
  DOAN.forEach((d, i) => {
    const u = A.cot(i), y = y0 + i * rh, yb = tg ? y + (rh - bh) / 2 : y + 36, da = d.da / 100, co = d.co / 100; if (u <= 0) return;
    if (coChu()) soTron(c, i, tg ? 762 : 667, tg ? y + rh / 2 : yb + bh / 2, tg ? 29 : 19, tg ? 42 : 30, u);
    if (dayDu()) chu(c, TEN9[i], x0, y + 27, { sz: 30, w: 600, color: C.navy, halo: false, a: u });
    if (A.co > 0 && !tg) { c.save(); c.globalAlpha = A.co; c.setLineDash([8, 6]); c.strokeStyle = C.slate; c.lineWidth = 2.5; c.strokeRect(x0 + da * k, yb + 1.5, (co - da) * k * A.co, bh - 3); c.restore(); }
    c.fillStyle = mauDang(da); rrect(c, x0, yb, Math.max(8, da * k * u), bh, 5); c.fill();
    if (dayDu()) {
      chu(c, vn(da * u, 1), x0 + Math.max(60, da * k * u) - 10, yb + 29, { sz: 30, w: 700, align: 'right', color: da > 3 ? '#fff' : C.ink, halo: false });
      if (A.co > 0) chu(c, vn(co, 1), x0 + co * k + 10, yb + 29, { sz: 30, color: C.slate, halo: false, a: A.co });
    } else if (tg) chu(c, vn(da * u, 1) + ' m', x0 + da * k * u + 16, yb + 52, { szTG: 60, chinh: true, w: 700, color: C.ink, halo: false });
  });
  if (!dayDu()) return;
  const cot = (x, d1, d2, a) => { chu(c, d1, x, 124, { sz: 30, align: 'center', color: C.navy, halo: false, a }); chu(c, d2, x, 161, { sz: 30, align: 'center', color: C.navy, halo: false, a }); };
  if (A.sau > 0) {
    cot(1192, ng('Từ bờ tới', 'To 50 m'), ng('sâu 50 m', 'depth'), A.sau);
    DOAN.forEach((d, i) => { const hep = d.km50 < 20, y = y0 + i * rh + 65, v = d.km50 < 20 ? d.km50 : Math.round(d.km50 / 10) * 10; if (hep) { c.save(); c.globalAlpha = A.sau * A.nhanSau; rrect(c, 1130, y - 31, 124, 42, 9); c.fillStyle = '#CFE6F8'; c.fill(); c.restore(); } chu(c, v + ' km', 1192, y, { sz: 30, w: hep ? 700 : 400, align: 'center', color: C.ink, halo: false, a: A.sau }); });
  }
  if (A.bao > 0) {
    cot(1354, ng('Số bão', 'Storms'), '1961–2014', A.bao);
    for (const [i, j, n] of VUNG_BAO) { const a = y0 + i * rh + 14, b = y0 + j * rh + rh - 8, m = (a + b) / 2; c.save(); c.globalAlpha = A.bao; c.strokeStyle = C.slate; c.lineWidth = 2.5; c.beginPath(); c.moveTo(1296, a); c.lineTo(1306, a); c.lineTo(1306, b); c.lineTo(1296, b); c.stroke(); c.restore(); chu(c, String(n), 1322, m + 13, { sz: 36, w: 700, color: n > 90 ? C.red : C.ink, halo: false, a: A.bao }); }
  }
}
function canh9(c, t) {
  const s = t - T9; c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const A = { cot: (k) => ep(s, 0.8 + k * 0.8, 1.7 + k * 0.8), co: ep(s, 8.4, 9.6), sau: ep(s, 11.4, 12.4), nhanSau: 1, bao: ep(s, 19.6, 20.6), trieu: ep(s, 27.4, 28.2) };
  banDo9(c, s, A); bang9(c, s, A);
  const ct = (text, a, b, vien) => chuThich(c, text, 40, 810, 1368, b ? fade(s, a, b, 0.4) : ep(s, a, a + 0.5), { vien });
  ct(ng('Đã ghi nhận 3,5–4,4 m từ Quảng Ninh đến Huế, nhưng chỉ 1,2–2,0 m từ Đà Nẵng đến Kiên Giang.', 'Recorded: 3.5–4.4 m from Quang Ninh to Hue, but only 1.2–2.0 m from Da Nang to Kien Giang.'), 0.6, 11.1, C.orange);
  ct(ng('Từ Đà Nẵng đến Ninh Thuận, thềm hẹp, biển sâu ngay sát bờ nên gió dồn được ít nước.', 'From Da Nang to Ninh Thuan the shelf is narrow and deep water lies close to shore, so wind piles up less water.'), 11.4, 19.3, C.navy);
  ct(ng('Nam Bộ biển cũng nông nhưng ít bão. Phía bắc vừa nông vừa nhiều bão nên nước dâng cao nhất.', 'The south is shallow too but sees few storms. The north is shallow and stormy, so its surges are the highest.'), 19.6, 27.1, C.red);
  ct(ng('Nước dâng nhỏ vẫn nguy hiểm: năm 2013, chỉ 0,7 m vào đúng lúc triều cường đã gây ngập Đồ Sơn.', 'A small surge can still flood: in 2013 just 0.7 m arriving at a high spring tide flooded Do Son.'), 27.4, 0, C.blue);
}

/* ---------- khung: tiêu đề, dải đáy ---------- */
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
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const note = GHI_CHU[CANH[i].id];
    if (note) { c.font = F(22); c.fillStyle = C.slate; c.fillText(note, W / 2, SRC_Y + 40, W - 40); }
    c.font = F(22, 400, true); c.fillStyle = C.slate; c.fillText(i === 8 ? NGUON_9 : NGUON, W / 2, SRC_Y + 88, W - 40);
    c.textAlign = 'left';
  }
}

const VE_CANH = [canh1, canh2, canh3, canh4, canh5, canh6, canh7, canh8, canh9];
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
    cv.setAttribute('aria-label', ng('Hoạt hình nước dâng do bão: triều và nước dâng, gió dồn nước vào bờ, vai trò độ sâu thềm, áp suất thấp, so sánh gió và áp suất, nước dâng bên phải đường đi bão, thời điểm triều và nước dâng dọc bờ biển Việt Nam',
      'Animation of storm surge: tide and surge, wind setup, the role of shelf depth, low pressure, wind versus pressure, the surge to the right of the storm track, tide timing and surge heights along the coast of Vietnam'));
    sanKhau.append(cv);
    cvO = document.createElement('canvas'); cvO.width = cvO.height = N7; ctxO = cvO.getContext('2d');
    anh7 = ctxO.createImageData(N7, N7); may7 = taoMay();
    for (const th of THEM) for (let U = 0; U <= 50; U += 5) matBien(U, th.id);
    if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Lực ạ'))).then(() => HMO.yeuCauVe(), () => {});
  },
  ve,
  datNhan(muc) { ST.muc = muc; },
  khiDoi(id, v) {
    if (id === 'gio-3') DK.gio3 = +v;
    else if (id === 'gio-4') DK.gio4 = +v;
    else if (id === 'ap-5') DK.ap5 = +v;
    else if (id === 'gio-6') DK.gio6 = +v;
    else if (id === 'ap-6') DK.ap6 = +v;
    else if (id === 'ban-cau') DK.banCau = v;
    else if (id === 'gio-vao') DK.gioVao = +v;
  },
  huy() { cv.remove(); },
});
