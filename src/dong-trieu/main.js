// Dòng triều (HDHDC · Bài 6): dòng triều lên, dòng triều xuống → nước đứng → sóng tiến → sóng đứng
// → từ sóng tiến đến sóng đứng (phản xạ R) → dòng thuận nghịch và dòng xoay → elip vận tốc dòng triều → tóm tắt.
// Một canvas 1440 × 1080; ve(t) là hàm thuần của t, điều khiển và mức nhãn. Vật lý giải tích trong vat-ly.js.
// Quy ước màn hình: bên trái là biển, bên phải là bờ (đầu vịnh, thượng nguồn); vận tốc dương = vào bờ.
// Bản tiếng Anh dùng chung mã: noidung có ngonNgu = 'en' thì ng(vi, en) chọn chuỗi tiếng Anh.
import { songTien, phanXa, treNuocDung, gioPhut, elip, dichChuyen, GIO_CHU_KY, W_M2 } from './vat-ly.js';

const W = 1440, H = 1080, TOP = 86, SRC_Y = 952;
const C = { red: '#C62828', navy: '#0A2E5C', ocean: '#1B4E8F', sky: '#60C0F0', orange: '#F07800', orangeDark: '#9A4A00', ink: '#0F1E3A', slate: '#546E8F', line: '#B9C8DB', pale: '#EAF4FB', water: '#8CC7EA', waterDeep: '#3F86C4', blue: '#1E63B5', land: '#EFE5CF', landLine: '#A8987A', sand: '#E4D3A8', grass: '#9CBF7A', skyTop: '#DCEFFB' };
const FONT = '"Be Vietnam Pro","Segoe UI",Arial,sans-serif';
const F = (sz, w = 400, it = false) => `${it ? 'italic ' : ''}${w >= 700 ? 700 : w >= 600 ? 600 : 400} ${sz}px ${FONT}`;
const TAU = Math.PI * 2;

const LA_EN = (window.HMO_NOIDUNG || {}).ngonNgu === 'en';
const ng = (vi, en) => (LA_EN ? en : vi);
/** Số kiểu Việt Nam 1.483,5; bản tiếng Anh 1,483.5 */
const vn = (x, d = 0) => { const s = (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, LA_EN ? ',' : '.'); return s.join(LA_EN ? '.' : ','); };
const gp = (h) => { const { g, p } = gioPhut(h); return ng(`${g} giờ ${p} phút`, `${g} h ${p} min`); };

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
const LAP = 12;   // mỗi vòng lặp 12 s = một chu kỳ triều 12 giờ 25 phút
const CANH = [
  { id: 'dong-trieu-la-gi', batDau: 0, ketThuc: 20, ten: ng('Dòng triều là gì?', 'What is a tidal current?') },
  { id: 'nuoc-dung', batDau: 20, ketThuc: 48, ten: ng('Nước đứng: lúc dòng triều đổi chiều', 'Slack water: when the current turns') },
  { id: 'song-tien', lap: LAP, ten: ng('Sóng tiến: chảy mạnh nhất lúc nước lớn', 'Progressive wave: fastest flow at high water'),
    dieuKhien: [{ id: 'do-sau', loai: 'truot', nhan: ng('Độ sâu kênh', 'Channel depth'), min: 5, max: 50, buoc: 5, giaTri: 10, donVi: 'm' }] },
  { id: 'song-dung', lap: LAP, ten: ng('Sóng đứng: nước đứng lúc nước lớn', 'Standing wave: slack at high water'),
    dieuKhien: [
      { id: 'thanh-phan', loai: 'bat-tat', nhan: ng('Hiện sóng tới và sóng phản xạ', 'Show incident and reflected waves'), giaTri: false }] },
  { id: 'tien-hay-dung', lap: LAP, ten: ng('Sóng tiến hay sóng đứng?', 'Progressive or standing wave?') },
  { id: 'so-sanh-pha', lap: LAP, ten: ng('Từ sóng tiến đến sóng đứng', 'From progressive to standing wave'),
    dieuKhien: [{ id: 'phan-xa', loai: 'truot', nhan: ng('Phần sóng phản xạ R', 'Reflected fraction R'), min: 0, max: 1, buoc: 0.05, giaTri: 0.5, thapPhan: 2 }] },
  { id: 'thuan-nghich-va-xoay', lap: LAP, ten: ng('Dòng thuận nghịch và dòng xoay', 'Reversing and rotary currents'),
    dieuKhien: [{ id: 'ban-cau', loai: 'chon', nhan: ng('Bán cầu', 'Hemisphere'), giaTri: 'bac', luaChon: [{ giaTri: 'bac', nhan: ng('Bắc', 'Northern') }, { giaTri: 'nam', nhan: ng('Nam', 'Southern') }] }] },
  { id: 'elip-dong-trieu', lap: LAP, ten: ng('Elip vận tốc dòng triều', 'The tidal current ellipse'),
    dieuKhien: [
      { id: 'ti-so', loai: 'truot', nhan: ng('Trục nhỏ / trục lớn (âm: chiều kim đồng hồ)', 'Minor / major axis (negative: clockwise)'), min: -1, max: 1, buoc: 0.05, giaTri: -0.25, thapPhan: 2 },
      { id: 'huong', loai: 'truot', nhan: ng('Góc trục lớn tính từ hướng Đông', 'Major axis angle from east'), min: 0, max: 180, buoc: 5, giaTri: 30, donVi: '°' },
      { id: 'quang-duong', loai: 'bat-tat', nhan: ng('Elip quãng đường hạt nước', 'Water parcel path ellipse'), giaTri: false }] },
  { id: 'tom-tat', batDau: 48, ketThuc: 68, ten: ng('Tóm tắt', 'Summary') },
];
const THOI_LUONG = 68;
const DK = { doSau: 10, thanhPhan: false, R: 0.5, banCau: 'bac', tiSo: -0.25, huong: 30, quangDuong: false };

const NGUON = ng('Nguồn: Segar, Introduction to Ocean Sciences, mục 10.6; Bowditch, American Practical Navigator (2019), chương 35; Bosboom và Stive, Coastal Dynamics, mục 5.7; Xu (2000)',
  'Sources: Segar, Introduction to Ocean Sciences, section 10.6; Bowditch, American Practical Navigator (2019), chapter 35; Bosboom and Stive, Coastal Dynamics, section 5.7; Xu (2000)');
const GHI_CHU = {
  'dong-trieu-la-gi': ng('Sơ đồ minh họa, không theo tỉ lệ; một chu kỳ triều 12 giờ 25 phút chiếu trong 16 giây', 'Schematic, not to scale; one 12 h 25 min tidal cycle shown in 16 seconds'),
  'nuoc-dung': ng('Đường cong minh họa: sóng tới cộng nửa sóng phản xạ (R = 0,5), điểm đo cách bờ phản xạ 1/8 bước sóng', 'Illustrative curves: incident wave plus half reflection (R = 0.5), gauge 1/8 wavelength from the reflecting coast'),
  'song-tien': ng('Sóng dài tuyến tính, đáy phẳng, không ma sát; biên độ 1 m; độ cao sóng phóng đại, không theo tỉ lệ', 'Linear long wave, flat bed, no friction; amplitude 1 m; wave height exaggerated, not to scale'),
  'song-dung': ng('Vịnh kín, phản xạ hoàn toàn, không ma sát; bước sóng tính cho độ sâu 10 m; không theo tỉ lệ', 'Closed bay, full reflection, no friction; wavelength for 10 m depth; not to scale'),
  'tien-hay-dung': ng('Cùng một sóng tới biên độ 1 m ở cửa; không ma sát, không theo tỉ lệ. Ví dụ theo Segar, mục 10.6', 'Same incoming wave of 1 m at the mouth; no friction, not to scale. Examples from Segar, section 10.6'),
  'so-sanh-pha': ng('Điểm đo cách bờ phản xạ 1/8 bước sóng; hai đường vẽ cùng biên độ để dễ so pha', 'Gauge 1/8 wavelength from the reflecting coast; both curves drawn at the same amplitude to compare phase'),
  'thuan-nghich-va-xoay': ng('Sơ đồ minh họa, nhìn từ trên xuống; tốc độ và hình dạng elip không phải số đo', 'Schematic, seen from above; speeds and ellipse shape are not measurements'),
  'elip-dong-trieu': ng('Elip minh họa, trục lớn 0,8 m/s, một thành phần triều bán nhật (chu kỳ 12 giờ 25 phút); tham số theo Xu (2000)', 'Illustrative ellipse, semi-major axis 0.8 m/s, one semidiurnal constituent (period 12 h 25 min); parameters as in Xu (2000)'),
  'tom-tat': ng('Mô hình sóng dài tuyến tính, đáy phẳng, không ma sát; bỏ qua dòng sông', 'Linear long-wave model, flat bed, no friction; river flow ignored'),
};

let cv, ctx, dpr = 1;

/* ---------- hàm vẽ chung (cùng kiểu với bài Nước dâng do bão) ---------- */
function rrect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
/** Cỡ chữ theo mức nhãn: đầy đủ ≥ 30 px; tối giản chỉ nhãn then chốt (chinh), ≥ 60 px. */
function coNhan(o, macDinh = 30) {
  if (!coChu()) return null;
  if (toiGian()) return o.chinh ? Math.max(60, o.szTG || 60) : null;
  return Math.max(30, o.sz || macDinh);
}
function chu(c, s, x, y, o = {}) {
  const sz = coNhan(o); if (sz == null) return;
  c.font = F(sz, o.w || 400, o.it); c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic';
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  if (o.halo !== false) { c.lineJoin = 'round'; c.strokeStyle = o.haloColor || '#fff'; c.lineWidth = 8; c.strokeText(s, x, y, o.maxW); }
  c.fillStyle = o.color || C.ink; c.fillText(s, x, y, o.maxW);
  c.restore();
}
/** Một dòng chữ nhiều màu (đầy đủ, 30 px), co lại nếu dài hơn maxW. */
function chuMau(c, phan, x, y, maxW = 680) {
  if (!dayDu()) return;
  c.save(); c.font = F(30, 600); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const tong = phan.reduce((s, [t]) => s + c.measureText(t).width, 0), k = Math.min(1, maxW / tong);
  c.translate(x, y); c.scale(k, 1);
  let cx = 0;
  for (const [t, mau] of phan) {
    c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeText(t, cx, 0);
    c.fillStyle = mau; c.fillText(t, cx, 0); cx += c.measureText(t).width;
  }
  c.restore();
  return tong;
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
  const l = Math.hypot(x2 - x1, y2 - y1);
  if (l < 1) return;
  const h = Math.min(o.head, l * .65), r = Math.min(o.w * .62, h * .23);
  c.save(); c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1));
  const g = c.createLinearGradient(0, 0, l, 0);
  g.addColorStop(0, o.color === C.orange ? '#FFB736' : o.color === C.blue ? '#38A9ED' : '#348FCA');
  g.addColorStop(.78, o.color); g.addColorStop(1, o.color);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -r, r, -r);
  c.lineTo(l - h * .8, -r); c.lineTo(l - h, -h * .48);
  c.quadraticCurveTo(l - h, -h * .58, l - h * .84, -h * .49);
  c.lineTo(l, 0); c.lineTo(l - h * .84, h * .49);
  c.quadraticCurveTo(l - h, h * .58, l - h, h * .48);
  c.lineTo(l - h * .8, r); c.lineTo(r, r); c.quadraticCurveTo(0, r, 0, 0);
  c.closePath(); c.lineJoin = 'round'; c.strokeStyle = '#FFFFFFED'; c.lineWidth = Math.min(5, r);
  c.stroke(); c.fillStyle = g; c.fill(); c.restore();
}
/** Hộp nhãn nền trắng. */
function nhanHop(c, s, x, y, o = {}) {
  const sz = coNhan(o); if (sz == null) return;
  c.font = F(sz, o.w || 600); const tw = c.measureText(s).width; const pad = 10;
  const bx = o.align === 'right' ? x - tw - pad * 2 : o.align === 'center' ? x - tw / 2 - pad : x;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  rrect(c, bx, y - sz - pad * 0.4, tw + pad * 2, sz + pad * 1.6, 10); c.fillStyle = o.nen || 'rgba(255,255,255,.94)'; c.fill();
  if (o.vien) { c.strokeStyle = o.vien; c.lineWidth = 2.5; c.stroke(); }
  c.fillStyle = o.color || C.ink; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, bx + pad, y);
  c.restore();
}
function sac(c, y0, y1, ...mau) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  mau.forEach((m, i) => g.addColorStop(i / (mau.length - 1), m));
  return g;
}
const MAU_LEN = C.orange, MAU_XUONG = C.blue;   // dòng triều lên: cam; dòng triều xuống: xanh
const mauDong = (u) => (u >= 0 ? MAU_LEN : MAU_XUONG);

/** Mũi tên dòng chảy nằm ngang, dài theo u (−1…1), gốc ở giữa. */
function muiDong(c, x, y, u, dai, o = {}) {
  if (Math.abs(u * dai) < 1) {
    oval(c, x, y, 8, 8, '#fff'); oval(c, x, y, 5, 5, C.slate); return;
  }
  const L = u * dai;
  muiTenVien(c, x - L / 2, y, x + L / 2, y, { color: mauDong(u), w: o.w || 6, head: o.head || 20 });
}

/* ---------- đồ thị nhỏ: mực nước và dòng chảy theo giờ ---------- */
function luoi(c, x, y, w, h, nx, ny) {
  c.save(); c.strokeStyle = '#DAE8F2'; c.lineWidth = 1.4;
  c.beginPath();
  for (let i = 0; i <= nx; i++) {
    const u = x + i * w / nx; c.moveTo(u, y); c.lineTo(u, y + h);
  }
  for (let i = 0; i <= ny; i++) {
    const v = y + i * h / ny; c.moveTo(x, v); c.lineTo(x + w, v);
  }
  c.stroke(); c.restore();
}
function moc(c, x, y, mau, r = 10, rong = false) {
  oval(c, x, y, r + 6, r + 6, mau + '23');
  oval(c, x, y, r + 2, r + 2, '#fff');
  oval(c, x, y, r, r, mau);
  if (rong) oval(c, x, y, r * .62, r * .62, '#fff');
}
/**
 * Hai đường trên cùng trục giờ 0 → 12 giờ 25 phút. fEta, fU: θ → giá trị (−1…1).
 * o.theta: vị trí con trỏ; o.chiU / o.chiEta: chỉ vẽ một đường; o.denTheta: vẽ tới đó.
 */
function doThi(c, x, y, w, h, fEta, fU, o = {}) {
  const X = (th) => x + (th / TAU) * w, Ym = (v) => y + h / 2 - v * h * 0.42;
  c.save();
  rrect(c, x - 16, y - 14, w + 32, h + 28, 14); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
  c.lineJoin = c.lineCap = 'round';
  luoi(c, x, Ym(1), w, h * .84, w > 800 ? 16 : 8, 4);
  c.strokeStyle = '#89A5BD'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, Ym(0)); c.lineTo(x + w, Ym(0)); c.stroke();
  const den = o.denTheta == null ? TAU : o.denTheta;
  const duong = (f, mau, lw, dash) => {
    c.setLineDash(dash || []); c.strokeStyle = mau; c.lineWidth = lw; c.beginPath();
    for (let i = 0; i <= 200; i++) { const th = (i / 200) * den; const p = [X(th), Ym(f(th))]; i ? c.lineTo(...p) : c.moveTo(...p); }
    c.stroke(); c.setLineDash([]);
  };
  if (fEta && !o.chiU) duong(fEta, C.navy, 4.5);
  if (fU && !o.chiEta) duong(fU, C.orange, 4.5, [12, 7]);
  if (o.theta != null) {
    const th = ((o.theta % TAU) + TAU) % TAU;
    c.strokeStyle = 'rgba(15,30,58,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X(th), y - 4); c.lineTo(X(th), y + h + 4); c.stroke();
    if (fEta && !o.chiU) moc(c, X(th), Ym(fEta(th)), C.navy, 11);
    if (fU && !o.chiEta) moc(c, X(th), Ym(fU(th)), C.orange, 8);
  }
  c.restore();
  if (dayDu() && o.chuGiai !== false) {
    const hep = w < 800;
    if (fEta && !o.chiU) chu(c, ng('— mực nước', '— water level'), x, y + h + 52, { sz: 30, color: C.navy, w: 600 });
    if (fU && !o.chiEta) chu(c, ng('- - dòng chảy (+ vào bờ)', '- - current (+ landward)'), hep ? x : x + w, y + h + (hep ? 90 : 52), { sz: 30, color: C.orangeDark, w: 600, align: hep ? 'left' : 'right' });
  }
  return { X, Ym };
}

/* ---------- nước nhìn ngang ---------- */
// Nội suy qua mẫu thật ở hai đầu và giữa mỗi đoạn, kể cả tại vách vịnh.
function duongCong(c, x0, x1, f, buoc = 30) {
  c.beginPath(); c.moveTo(x0, f(x0));
  for (let x = x0; x < x1; x += buoc) {
    const b = Math.min(x + buoc, x1), m = (x + b) / 2;
    c.quadraticCurveTo(m, 2 * f(m) - (f(x) + f(b)) / 2, b, f(b));
  }
}
function oval(c, x, y, rx, ry, mau, goc = 0) {
  c.fillStyle = mau; c.beginPath(); c.ellipse(x, y, rx, ry, goc, 0, TAU); c.fill();
}
function khoiNuoc(c, x0, x1, yMat, day, th, nho = false) {
  let tren = day;
  for (let x = x0; x <= x1; x += 40) tren = Math.min(tren, yMat(x));
  c.save();
  duongCong(c, x0, x1, yMat);
  c.lineTo(x1, day); c.lineTo(x0, day); c.closePath();
  c.fillStyle = sac(c, tren, day, '#6BE0ED', '#269ACA', '#1B67A6', '#103F79'); c.fill(); c.clip();
  // Tia sáng xuyên xuống nông, tắt dần trước vùng mũi tên.
  c.fillStyle = sac(c, tren, day, '#DEFFFF42', '#BAFCFF00', '#BAFCFF00');
  for (let x = x0; x < x1 + 150; x += 187) {
    const w = 30 + 24 * Math.cos(x);
    c.beginPath(); c.moveTo(x, tren); c.lineTo(x + w, tren);
    c.lineTo(x + w * 2 - 174, day); c.lineTo(x - 200, day); c.fill();
  }
  duongCong(c, x0, x1, yMat);
  for (const [d, mau] of [[94, '#80F7FF30'], [42, '#98F8FF57'], [14, '#CDFCFF99'], [5, '#fff']]) {
    c.lineWidth = nho ? d * .65 : d; c.strokeStyle = mau; c.stroke();
  }
  if (!ST.giam) for (const i of [1, 2]) {
    duongCong(c, x0, x1, x => yMat(x) + i * (nho ? 8 : 13)
      + 2 * Math.sin(x / 28 + i - 3 * th) + Math.sin(x / 12 + 2 * th), 14);
    c.setLineDash([36, 17, 8, 23, 49, 34]); c.lineDashOffset = -167 * th / TAU;
    c.lineWidth = 2.5; c.strokeStyle = i === 1 ? '#FFFFFFAD' : '#DAFFFF66'; c.stroke();
  }
  c.restore();
  duongCong(c, x0, x1, yMat); c.strokeStyle = '#278EB4'; c.lineWidth = 2; c.stroke();
}
function nenTroi(c) {
  c.fillStyle = sac(c, TOP, 530, '#C8EAFB', '#EDF9FF', '#FFFAE9'); c.fillRect(0, TOP, W, SRC_Y - TOP);
  for (const [x, y, s] of [[90, 318, 1], [420, 354, .6], [1120, 321, .85]]) {
    for (const [u, v, r] of [[0, 0, 112], [-32, -9, 55], [17, -16, 52], [65, -5, 42]])
      oval(c, x + u * s, y + v * s, r * s, r * .27 * s, '#FFFFFFB0');
  }
}
// Cỏ ven bờ và rong dưới nước.
function buiCo(c, x, y, h, rong = false) {
  c.save(); c.translate(x, y); c.scale(h, h);
  for (let i = -3; i <= 3; i++) {
    c.fillStyle = rong ? (i % 2 ? '#197E86' : '#46B3A2') : (i % 2 ? '#408568' : '#81AE59');
    const a = i * .22, b = .8 + .21 * Math.cos(i * 4);
    c.beginPath(); c.moveTo(-.08, .04); c.quadraticCurveTo(-.16, -.5, a, -b);
    c.quadraticCurveTo(.06, -.48, .12, .04); c.fill();
  }
  c.restore();
}
function dayBien(c, x0, x1, day, duoi = SRC_Y) {
  // Địa hình trang trí chỉ dao động vài px quanh đáy phẳng của mô hình.
  const cat = x => day(x) + 4 * Math.sin(x / 68) + 2 * Math.cos(x / 25);
  const nho = duoi - day(x0) < 100;
  c.save();
  for (const [i, mau] of ['#FFE7A9', '#EDC486', '#CA9562', '#DEB17A', '#BC855A'].entries()) {
    duongCong(c, x0, x1, x => cat(x) + (nho ? .56 : 1) * i * (9 + 4 * i + 4 * Math.sin(x / 92 + i)));
    c.lineTo(x1, duoi); c.lineTo(x0, duoi); c.closePath(); c.fillStyle = mau; c.fill();
  }
  for (let x = x0 + 9; x < x1; x += 19) {
    oval(c, x, cat(x) + 18 + 12 * Math.sin(x), 3 + 2 * Math.sin(x), 1.6, '#97623577');
  }
  for (let x = x0 + 44; x < x1 - 25; x += 173 + 38 * Math.sin(x)) {
    const y = cat(x), r = (nho ? 8 : 13) + 4 * Math.sin(x);
    if (Math.cos(x) > -.4) buiCo(c, x + 11, y, (nho ? 19 : 31) + 6 * Math.cos(x), true);
    oval(c, x, y + 4, r * 1.85, 4, '#92563766');
    oval(c, x, y - 3, r, r * .6, '#586975', -.2);
    oval(c, x - 2, y - r * .5, r * .76, r * .28, '#91A5A6', -.2);
    oval(c, x + r, y, r * .68, r * .4, '#8E8174', .2);
  }
  c.restore();
}
function vachVinh(c, x, tren, phai, duoi) {
  c.save(); c.beginPath(); c.rect(x, tren - 18, phai - x, duoi - tren + 18); c.clip();
  c.fillStyle = sac(c, tren, duoi, '#E6C18A', '#99684F'); c.fillRect(x, tren, phai - x, duoi - tren);
  for (let y = tren + 24; y < duoi + 40; y += 54) {
    duongCong(c, x, phai, u => y + 9 * Math.sin(u / 50 + y) - (u - x) * .08);
    c.strokeStyle = '#81524155'; c.lineWidth = 13; c.stroke();
    c.strokeStyle = '#FFE1A37A'; c.lineWidth = 4; c.stroke();
  }
  for (let y = tren + 12; y < duoi; y += 39) {
    const w = 46 + 14 * Math.sin(y);
    rrect(c, x - 6, y, w, 41, 10); c.fillStyle = sac(c, y, y + 40, '#AFACA0', '#627381'); c.fill();
    c.strokeStyle = '#495B68'; c.lineWidth = 2; c.stroke();
  }
  duongCong(c, x, phai, u => tren + 3 * Math.sin(u / 23));
  c.lineTo(phai, tren + 15); c.lineTo(x, tren + 17); c.fillStyle = '#649755'; c.fill();
  for (let u = x + 23; u < phai; u += 49) buiCo(c, u, tren + 5, 18);
  c.restore();
}
function phao(c, x, y, u, day) {
  c.save();
  oval(c, x, day, 28, 9, '#485363');
  c.beginPath(); c.moveTo(x, day); c.quadraticCurveTo(x + u * 113, (day + y) / 2, x, y + 10);
  c.lineWidth = 6; c.strokeStyle = '#16344C'; c.stroke();
  c.lineWidth = 3; c.setLineDash([5, 5]); c.strokeStyle = '#B7D8DF'; c.stroke(); c.setLineDash([]);
  oval(c, x, y + 5, 74, 8, '#DAFFFFAD');
  c.translate(x, y); c.rotate(.14 * u);
  c.fillStyle = C.ink; c.fillRect(-4, -118, 8, 108);
  const s = Math.sign(u), len = 28 + 46 * Math.abs(u);
  if (Math.abs(u) >= .04) {
    c.beginPath(); c.moveTo(0, -117); c.lineTo(s * len, -99); c.lineTo(0, -82); c.closePath();
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); c.fillStyle = mauDong(u); c.fill();
  }
  oval(c, 0, -120, 6, 6, C.navy);
  c.fillStyle = '#CC3028'; rrect(c, -12, -72, 24, 46, 6); c.fill();
  c.fillStyle = '#FFF3C1'; c.fillRect(-9, -67, 18, 14);
  oval(c, 0, -12, 48, 35, sac(c, -49, 21, '#FF7750', '#E93323', '#94192D'));
  c.save(); c.clip(); c.fillStyle = '#FFF9E8'; c.fillRect(-48, -24, 96, 12);
  oval(c, -19, -32, 11, 5, '#FFFFFF9C', -.4);
  c.fillStyle = '#31193433'; c.fillRect(22, -48, 26, 72); c.restore();
  oval(c, 0, -3, 52, 6, '#8A2232');
  c.restore();
}
function thuocNuoc(c, x, yMat, Y0, A, day) {
  // Biên độ sóng tới 1 m, biên độ tại trạm bằng CHUAN12 lần giá trị này.
  const met = A / CHUAN12, y0 = Y0 - met * 1.4, y1 = Y0 + met * 1.4;
  c.fillStyle = '#425868'; c.fillRect(x - 12, y0, 24, day - y0);
  c.fillStyle = '#FFFDF4'; c.strokeStyle = C.navy; c.lineWidth = 3;
  rrect(c, x - 23, y0, 46, y1 - y0, 6); c.fill(); c.stroke();
  for (let i = -13; i <= 13; i++) {
    const y = Y0 - i * met / 10;
    c.fillStyle = i % 5 ? C.navy : C.red;
    c.fillRect(x - 22, y - 2, i % 5 ? 14 : 33, 4);
    if (i % 10 === 0) chu(c, ng(vn(i / 10) + ' m', vn(i / 10) + ' m'), x - 36, y + 10, { align: 'right', w: 700, color: C.navy });
  }
  c.fillStyle = C.navy; c.strokeStyle = '#fff'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x + 19, yMat); c.lineTo(x + 52, yMat - 15); c.lineTo(x + 52, yMat + 15); c.closePath(); c.stroke(); c.fill();
  chu(c, ng('cọc đo', 'tide staff'), x, y0 - 13, { w: 600, align: 'center' });
}

// Đoạn sáng mờ hai đầu, co dần về không khi nước đứng.
function vetChay(c, x, y, u) {
  const r = 35 * Math.abs(u);
  if (r < 1) return;
  const g = c.createLinearGradient(x - r, y, x + r, y);
  g.addColorStop(0, '#FFFFFF00'); g.addColorStop(.5 + .22 * u, '#EAFFFFCA'); g.addColorStop(1, '#FFFFFF00');
  c.fillStyle = g; c.fillRect(x - r, y, 2 * r, 5);
}
/* ========== cảnh 1–2: một điểm đo, R = 0,5, cách bờ phản xạ 1/8 bước sóng ========== */
const KS = Math.PI / 4, R12 = 0.5;
const CHUAN12 = Math.hypot(1, R12);
const TH_NL = (() => { let best = 0, bv = -9; for (let i = 0; i < 3600; i++) { const th = (i / 3600) * TAU; const v = phanXa(th, KS, R12).eta; if (v > bv) { bv = v; best = th; } } return best; })();
/* θ trên trục đồ thị: nước lớn ở 1/6 chu kỳ */
const LECH12 = TH_NL - TAU / 6;
const eta12 = (th) => phanXa(th + LECH12, KS, R12).eta / CHUAN12;
const u12 = (th) => phanXa(th + LECH12, KS, R12).u / CHUAN12;
const timKhong = (f, a, b) => { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (Math.sign(f(a)) === Math.sign(f(m))) a = m; else b = m; } return (a + b) / 2; };
const DIEM12 = (() => {
  const nl = TAU / 6, nr = nl + Math.PI;
  const du = []; let tr = u12(0);
  for (let i = 1; i <= 720; i++) { const th = (i / 720) * TAU, v = u12(th); if (Math.sign(v) !== Math.sign(tr)) du.push(timKhong(u12, ((i - 1) / 720) * TAU, th)); tr = v; }
  return { nl, nr, du };
})();

// Mặt cắt bờ biển thoải: đáy gần phẳng ngoài khơi rồi dốc nhẹ lên bãi cát.
// Đường bờ chạy tới chạy lui trên bãi theo mực triều (không theo tỉ lệ).
const XBAI = 420, DOC_BAI = 0.35;
function matCatBo(x) {
  const t = (x - XBAI) / 70;
  const doc = 70 * (t > 30 ? t : Math.log1p(Math.exp(t)));   // nối mềm đáy phẳng với sườn bãi
  return 690 - 10 * ease(Math.min(1, x / XBAI)) - DOC_BAI * doc + 4 * Math.sin(x / 170);
}
function canBo(c) {
  // Cỏ và vài cây dừa trên phần bãi luôn khô, cao hơn mực nước lớn.
  for (const [x, h] of [[1365, 92], [1405, 70], [1436, 104]]) {
    const y = matCatBo(x);
    c.save(); c.strokeStyle = '#7A5A3C'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x + 10, y - h * .5, x - 6, y - h); c.stroke();
    for (const g of [-2.6, -2, -1.3, -.6, 0]) {
      c.beginPath(); c.moveTo(x - 6, y - h);
      c.quadraticCurveTo(x - 6 + 40 * Math.cos(g - .3), y - h - 26 + 30 * Math.sin(g - .3), x - 6 + 62 * Math.cos(g), y - h + 18 + 40 * Math.sin(g) * .5);
      c.strokeStyle = '#2F7D57'; c.lineWidth = 6; c.stroke();
    }
    c.restore();
    buiCo(c, x + 18, y + 6, 22);
  }
}

function canhCuaSong(c, th) {
  const e = eta12(th), u = u12(th);
  const Y0 = 470, A = 105;
  const yMat = () => Y0 - A * e;                   // mực triều (cọc đo chỉ vào đây)
  const yDay = matCatBo;
  // Gợn sóng lừng chỉ để trang trí: cao vài px, chạy vào bờ, nhỏ dần khi nước nông,
  // nên mép nước trên bãi vẫn nằm đúng mực triều.
  const gon = (x) => {
    if (ST.giam) return 0;                        // giảm chuyển động: mặt nước phẳng theo mực triều
    const nhoDan = Math.max(0, Math.min(1, (yDay(x) - yMat() - 15) / 90));
    return nhoDan * (7 * Math.sin(TAU * x / 380 - 6 * th) + 3 * Math.sin(TAU * x / 170 - 11 * th + 1));
  };
  const yMatX = (x) => yMat() + gon(x);
  nenTroi(c);
  khoiNuoc(c, 0, W, yMatX, 840, th);
  dayBien(c, 0, W, yDay);
  canBo(c);
  // Nguyên hàm của u12, đồng pha chuyển động với các mũi tên.
  const dx = -110 * u12(th + Math.PI / 2);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) {
    const x = 65 + i * 151 + 53 * (j % 2) + dx, sau = yDay(x) - yMat();
    if (sau < 45) continue;                       // chỉ vẽ hạt nước nơi còn nước
    vetChay(c, x, lerp(yMatX(x), yDay(x), .16 + j * .2) + 9 * Math.sin(i + j), u);
  }
  for (const x of [110, 430]) muiDong(c, x, (yMat() + 690) / 2, u, 200, { w: 11, head: 34 });
  phao(c, 300, yMatX(300), u, yDay(300));
  thuocNuoc(c, 620, yMat(), Y0, A, yDay(620));
  if (coChu()) {
    chu(c, ng('BIỂN', 'SEA'), 70, 231, { sz: 40, szTG: 60, chinh: true, w: 700, color: C.ocean });
    chu(c, ng('BỜ BIỂN', 'COAST'), W - 160, 231, { sz: 40, szTG: 60, chinh: true, w: 700, color: C.orangeDark, align: 'right' });
  }
  return { u, e, yMat };
}

function canh1(c, t) {
  const chuKy = 16, th = TAU * (t / chuKy) - TAU / 12;
  const { u } = canhCuaSong(c, th);
  const len = u > 0.04, xuong = u < -0.04;
  if (coChu()) {
    if (len) nhanHop(c, ng('Dòng triều lên → vào bờ', 'Flood current → toward the shore'), W / 2, 157, { sz: 40, szTG: 60, chinh: true, color: C.orangeDark, vien: C.orange, align: 'center', a: Math.min(1, Math.abs(u) * 4) });
    else if (xuong) nhanHop(c, ng('← Dòng triều xuống: ra biển', '← Ebb current: out to sea'), W / 2, 157, { sz: 40, szTG: 60, chinh: true, color: C.blue, vien: C.blue, align: 'center', a: Math.min(1, Math.abs(u) * 4) });
  }
  chuThich(c, ng('Dòng triều là dòng chảy do thủy triều, đổi chiều theo nhịp triều.', 'A tidal current is flow driven by the tide; it turns with the tidal rhythm.'), 60, 799, 860, fade(t, 1, 14.5));
  chuThich(c, ng('Lúc nước lớn, nước có chảy mạnh nhất không?', 'At high water, is the current at its fastest?'), W / 2, 790, 1100, ep(t, 15, 16), { center: true, sz: 44, w: 700, vien: C.orange });
}

function canh2(c, t) {
  const tt = t - 20;
  const box = { x: 130, y: 150, w: 1180 };
  const hU = 230, hE = 230, yU = box.y + 10, yE = 470;
  const denU = TAU * ep(tt, 0.5, 7), denE = TAU * ep(tt, 9, 14);
  const X = (th) => box.x + (th / TAU) * box.w;
  // đồ thị dòng chảy (trên)
  const gU = doThi(c, box.x, yU, box.w, hU, null, u12, { denTheta: denU, chuGiai: false });
  if (dayDu()) chu(c, ng('Dòng chảy', 'Current'), box.x, yU - 22, { sz: 34, w: 700, color: C.orangeDark });
  if (coChu() && tt > 2) {
    chu(c, ng('+ dòng triều lên', '+ flood'), box.x + box.w / 2, yU + 40, { sz: 30, w: 600, color: C.orangeDark, a: ep(tt, 2, 3), align: 'center' });
    chu(c, ng('− dòng triều xuống', '− ebb'), box.x + 10, yU + hU - 14, { sz: 30, w: 600, color: C.blue, a: ep(tt, 2, 3) });
  }
  // nước đứng
  const aDung = ep(tt, 4, 5.5);
  DIEM12.du.forEach((th, i) => {
    if (th > denU) return;
    c.save(); c.globalAlpha = aDung;
    moc(c, gU.X(th), gU.Ym(0), C.orangeDark, 14, true); c.restore();
    if (i === 0) nhanHop(c, ng('nước đứng', 'slack'), gU.X(th), gU.Ym(0) - 30, { sz: 32, szTG: 60, chinh: true, align: 'center', a: aDung });
    else nhanHop(c, ng('nước đứng', 'slack'), gU.X(th), gU.Ym(0) + 60, { sz: 32, szTG: 60, chinh: false, align: 'center', a: aDung });
  });
  // đồ thị mực nước (dưới)
  if (tt > 8.5) {
    const gE = doThi(c, box.x, yE, box.w, hE, eta12, null, { denTheta: denE, chuGiai: false });
    if (dayDu()) chu(c, ng('Mực nước', 'Water level'), box.x + box.w, yE - 22, { sz: 34, w: 700, color: C.navy, a: ep(tt, 8.5, 9.5), align: 'right' });
    const aMoc = ep(tt, 12, 13.5);
    if (aMoc > 0) {
      nhanHop(c, ng('nước lớn', 'high water'), gE.X(DIEM12.nl), gE.Ym(1) - 22, { sz: 32, szTG: 60, chinh: true, align: 'center', a: aMoc, color: C.navy });
      nhanHop(c, ng('nước ròng', 'low water'), gE.X(DIEM12.nr), gE.Ym(-1) + 59, { sz: 32, szTG: 60, chinh: false, align: 'center', a: aMoc, color: C.navy });
      // độ lớn triều
      const xr = box.x + box.w + 50; c.save(); c.globalAlpha = aMoc;
      c.strokeStyle = C.navy; c.lineWidth = 2; c.setLineDash([6, 6]);
      c.beginPath(); c.moveTo(gE.X(DIEM12.nl), gE.Ym(1)); c.lineTo(xr + 20, gE.Ym(1)); c.moveTo(gE.X(DIEM12.nr), gE.Ym(-1)); c.lineTo(xr + 20, gE.Ym(-1)); c.stroke(); c.setLineDash([]);
      moc(c, gE.X(DIEM12.nl), gE.Ym(1), C.navy, 12);
      moc(c, gE.X(DIEM12.nr), gE.Ym(-1), C.navy, 12);
      c.restore();
      muiTen(c, xr, gE.Ym(0), xr, gE.Ym(1) + 3, { color: C.navy, w: 3, head: 14, a: aMoc });
      muiTen(c, xr, gE.Ym(0), xr, gE.Ym(-1) - 3, { color: C.navy, w: 3, head: 14, a: aMoc });
      if (dayDu()) { c.save(); c.translate(xr + 34, gE.Ym(0)); c.rotate(-Math.PI / 2); chu(c, ng('độ lớn triều', 'tidal range'), 0, 0, { sz: 30, w: 600, color: C.navy, align: 'center', a: aMoc }); c.restore(); }
    }
    const aLen = ep(tt, 15, 16.5);
    if (aLen > 0 && dayDu()) {
      chu(c, ng('nước lên', 'rising'), gE.X(5.0), gE.Ym(-0.15), { sz: 30, it: true, color: C.navy, a: aLen, align: 'center' });
      chu(c, ng('nước lên', 'rising'), gE.X(DIEM12.nl * 0.45), gE.Ym(-0.25), { sz: 30, it: true, color: C.navy, a: aLen, align: 'center' });
      chu(c, ng('nước xuống', 'falling'), gE.X((DIEM12.nl + DIEM12.nr) / 2) + 20, gE.Ym(0.25), { sz: 30, it: true, color: C.navy, a: aLen });
    }
    // nước lớn → nước đứng kế tiếp
    const aTre = ep(tt, 18.5, 20);
    if (aTre > 0) {
      const thD = DIEM12.du.find((x) => x > DIEM12.nl);
      c.save(); c.globalAlpha = aTre; c.strokeStyle = C.ink; c.lineWidth = 2.5; c.setLineDash([8, 7]);
      c.beginPath(); c.moveTo(X(DIEM12.nl), gE.Ym(1)); c.lineTo(X(DIEM12.nl), yU + hU / 2); c.moveTo(X(thD), yU + hU / 2); c.lineTo(X(thD), gE.Ym(-0.9)); c.stroke(); c.setLineDash([]);
      c.restore();
      const yB = yE + hE + 50;
      muiTen(c, X(DIEM12.nl), yB, X(thD), yB, { color: C.ink, w: 4, head: 16, a: aTre });
      muiTen(c, X(thD), yB, X(DIEM12.nl), yB, { color: C.ink, w: 4, head: 16, a: aTre });
      nhanHop(c, gp(treNuocDung(R12)), (X(DIEM12.nl) + X(thD)) / 2, yB + 56, { sz: 34, szTG: 60, chinh: true, align: 'center', a: aTre, color: C.ink, vien: C.ink });
    }
  }
  chuThich(c, ng('Nước đứng là chuyện dòng chảy; nước lớn là chuyện mực nước.', 'Slack is about the current; high water is about the level.'), W / 2, 848, 1300, fade(tt, 21, 28, 0.6), { center: true, sz: 34 });
}

/* ========== cảnh 3: sóng tiến ========== */
function canh3(c, t) {
  const th = TAU * (t / LAP);                 // pha tại điểm đo: t = 0 là nước lớn
  const s = songTien(1, DK.doSau);
  const xp = 720, Y0 = 440, A = 72;
  const k = TAU / 1100;                       // 1100 px trên màn = một bước sóng
  const pha = (x) => th - k * (x - xp);       // sóng đi sang phải (vào bờ)
  const yMat = (x) => Y0 - A * Math.cos(pha(x));
  const yDay = () => 760;
  nenTroi(c);
  khoiNuoc(c, 0, W, yMat, 770, th);
  dayBien(c, 0, W, yDay);
  // hạt nước: dịch chuyển ξ ∝ sin(pha), đều theo độ sâu (sóng dài)
  for (let j = 0; j < 4; j++) for (let x = 48 + (j % 2) * 61; x < W; x += 126) {
    vetChay(c, x + 60 * Math.sin(pha(x)), 540 + j * 39 + 6 * Math.sin(x), Math.cos(pha(x)));
  }
  // mũi tên dòng chảy, cùng pha mực nước
  for (let x = 170; x < W - 60; x += 220) muiDong(c, x, 700, Math.cos(pha(x)), 170, { w: 10, head: 29 });
  // điểm đo
  c.save(); c.strokeStyle = C.ink; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(xp, 310); c.lineTo(xp, 760); c.stroke(); c.setLineDash([]); c.restore();
  c.fillStyle = C.ink; c.beginPath(); c.arc(xp, yMat(xp), 9, 0, TAU); c.fill();
  if (coChu()) {
    chu(c, ng('BIỂN', 'SEA'), 50, 150, { sz: 36, w: 700, color: C.ocean });
    chu(c, ng('sóng triều đi vào bờ →', 'tide wave travels landward →'), 50, 196, { sz: 32, w: 600, color: C.navy });
    chu(c, ng('Xảy ra khi sóng không bị phản xạ quay lại', 'Happens when no wave is reflected back'), 50, 242, { sz: 30, it: true, color: C.slate });
    chu(c, ng('điểm đo', 'gauge'), xp, 296, { sz: 30, w: 600, align: 'center' });
  }
  // nhãn bám đỉnh và chân sóng
  const xDinh = xp + (((th / k) % 1100) + 1100) % 1100;
  if (dayDu()) for (let n = -2; n <= 1; n++) {
    const xd = xDinh + n * 1100, xc = xd + 550;
    if (xd > 230 && xd < W - 230 && Math.abs(xd - xp) > 150) chu(c, ng('đỉnh: chảy vào bờ', 'crest: flows landward'), xd, yMat(xd) + 52, { sz: 30, w: 600, color: C.orangeDark, align: 'center' });
    if (xc > 230 && xc < W - 230 && Math.abs(xc - xp) > 150) chu(c, ng('chân: chảy ra biển', 'trough: flows seaward'), xc, yMat(xc) + 52, { sz: 30, w: 600, color: C.blue, align: 'center' });
  }
  // đồ thị tại điểm đo
  if (!toiGian()) doThi(c, 890, 146, 490, 100, (a) => Math.cos(a), (a) => Math.cos(a), { theta: ((th % TAU) + TAU) % TAU });
  if (dayDu()) chu(c, ng('tại điểm đo: hai đường trùng pha', 'at the gauge: the curves are in phase'), 1380, 126, { sz: 30, w: 600, color: C.ink, align: 'right' });
  // bảng số
  if (coChu()) {
    const tg = toiGian();
    const dong = tg ? [ng(`dòng mạnh nhất ${vn(s.uMax, 2)} m/s`, `peak current ${vn(s.uMax, 2)} m/s`)] : [
      ng(`Sâu ${vn(DK.doSau)} m, biên độ 1 m`, `Depth ${vn(DK.doSau)} m, amplitude 1 m`),
      ng(`Sóng đi c = √(gh) = ${vn(s.c, 1)} m/s`, `Wave speed c = √(gh) = ${vn(s.c, 1)} m/s`),
      ng(`Dòng mạnh nhất u = A√(g/h) = ${vn(s.uMax, 2)} m/s`, `Peak current u = A√(g/h) = ${vn(s.uMax, 2)} m/s`),
      ng(`Bước sóng ${vn(s.lambda / 1000)} km · quãng triều ${vn(s.quangTrieu / 1000, 1)} km`, `Wavelength ${vn(s.lambda / 1000)} km · tidal excursion ${vn(s.quangTrieu / 1000, 1)} km`),
    ];
    const sz = tg ? 60 : 30, lh = sz * 1.3, bx = 30, by = tg ? 800 : 772, bw = tg ? 1000 : 790;
    c.save(); rrect(c, bx, by, bw, dong.length * lh + 18, 14); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke(); c.restore();
    dong.forEach((d, i) => chu(c, d, bx + 16, by + 8 + sz + i * lh - 2, { sz, szTG: 60, chinh: true, w: i === 2 || tg ? 700 : 400, color: i === 2 || tg ? C.orangeDark : C.ink, halo: false }));
  }
  // chú thích theo pha tại điểm đo
  const cp = Math.cos(th);
  chuThich(c, ng('Nước lớn: dòng triều lên mạnh nhất.', 'High water: strongest flood.'), 850, 790, 560, clamp((cp - 0.75) / 0.15, 0, 1));
  chuThich(c, ng('Mực nước ở giữa: nước đứng.', 'Mid-level: slack water.'), 850, 790, 560, clamp((0.3 - Math.abs(cp)) / 0.15, 0, 1));
  chuThich(c, ng('Nước ròng: dòng triều xuống mạnh nhất.', 'Low water: strongest ebb.'), 850, 790, 560, clamp((-cp - 0.75) / 0.15, 0, 1));
}

/* ========== cảnh 4: sóng đứng ========== */
// Bước sóng triều M2 ở độ sâu 10 m (sóng dài: c = √(gh)), dùng để ghi khoảng cách trên hình.
const LAMDA10 = songTien(1, 10).lambda / 1000;          // ≈ 443 km
const kmTron = (v) => vn(Math.round(v));
function kichThuoc(c, x0, x1, y, nhan, o = {}) {
  // Thước đo khoảng cách: vạch hai đầu và nhãn ở giữa.
  const mau = o.color || C.navy, d = o.xuong ? 1 : -1;
  c.save(); c.strokeStyle = mau; c.lineWidth = 3; c.beginPath();
  c.moveTo(x0, y + d * 14); c.lineTo(x0, y); c.lineTo(x1, y); c.lineTo(x1, y + d * 14); c.stroke(); c.restore();
  muiTen(c, (x0 + x1) / 2, y, x0 + 2, y, { w: 3, head: 16, color: mau });
  muiTen(c, (x0 + x1) / 2, y, x1 - 2, y, { w: 3, head: 16, color: mau });
  chu(c, nhan, (x0 + x1) / 2, o.xuong ? y + 44 : y - 12, { sz: 30, szTG: 60, chinh: o.chinh, w: 700, color: mau, align: 'center' });
}
function canh4(c, t) {
  const th = TAU * (t / LAP);
  // Vịnh kín đầu ở xH. Pha ks đo từ đầu vịnh: bụng ở ks = 0 và π, nút ở ks = π/2.
  const xB2 = 150, xN = 725, xH = 1300, Y0 = 470, A = 125;
  const ksOf = (x) => Math.PI * (xH - x) / (xH - xB2);              // xH → 0, xN → π/2, xB2 → π
  const etaX = (x) => Math.cos(th) * Math.cos(ksOf(x));
  const uX = (x) => -Math.sin(th) * Math.sin(ksOf(x));              // dương = vào vịnh
  const yMat = (x) => Y0 - A * etaX(x);
  const yDay = () => 770;
  nenTroi(c);
  khoiNuoc(c, 0, xH, yMat, 780, th);
  dayBien(c, 0, xH, yDay);
  vachVinh(c, xH, 300, W, SRC_Y);
  if (DK.thanhPhan) {
    // Hai sóng thành phần: ở mọi mức nhãn (trên điện thoại nét dày hơn, nhãn ngắn 60 px ở dải cát).
    const tg = toiGian();
    c.save(); c.lineWidth = tg ? 6 : 3; c.setLineDash(tg ? [18, 12] : [10, 8]);
    c.strokeStyle = C.ocean; duongCong(c, 0, xH, x => Y0 - (A / 2) * Math.cos(th + ksOf(x))); c.stroke();
    c.lineDashOffset = tg ? 15 : 9; // so le nét: lúc hai sóng trùng nhau (nước lớn, nước ròng) vẫn thấy cả hai màu
    c.strokeStyle = C.orange; duongCong(c, 0, xH, x => Y0 - (A / 2) * Math.cos(th - ksOf(x))); c.stroke();
    c.restore();
    if (tg) {
      chu(c, ng('- - sóng tới', '- - incident'), 24, 890, { szTG: 60, chinh: true, w: 700, color: C.ocean });
      chu(c, ng('- - sóng phản xạ', '- - reflected'), xH - 12, 890, { szTG: 60, chinh: true, w: 700, color: C.orangeDark, align: 'right' });
    } else {
      chu(c, ng('- - sóng tới (đi vào)', '- - incident (inbound)'), 24, 844, { sz: 30, w: 600, color: C.ocean });
      chu(c, ng('- - sóng phản xạ (đi ra)', '- - reflected (outbound)'), xH - 12, 844, { sz: 30, w: 600, color: C.orangeDark, align: 'right' });
    }
  }
  // hạt nước và mũi tên dòng chảy
  for (let j = 0; j < 3; j++) for (let x = 20 + j * 39; x < xH; x += 124) {
    const xx = x + 56 * Math.cos(th) * Math.sin(ksOf(x));
    vetChay(c, xx, 620 - j * 44 * Math.sin(ksOf(x)), uX(x));
  }
  for (let k = 0; k < 6; k++) { const x = xB2 + k * (xN - xB2) / 3; muiDong(c, x, 670, uX(x), 190, { w: 10, head: 29 }); }
  // hai điểm theo dõi cùng lúc: điểm nút và điểm bụng ở đầu vịnh; bụng thứ hai mờ hơn
  const doc = (x, mau, manh) => {
    c.save(); c.globalAlpha *= manh ? 1 : .45; c.strokeStyle = mau; c.lineWidth = 3; c.setLineDash([10, 8]);
    c.beginPath(); c.moveTo(x, 312); c.lineTo(x, yMat(x) - 14); c.moveTo(x, yMat(x) + 14); c.lineTo(x, 770); c.stroke(); c.restore();
    moc(c, x, yMat(x), mau, manh ? 12 : 8);
  };
  doc(xB2, C.navy, false); doc(xN, C.orangeDark, true); doc(xH - 12, C.navy, true);
  // khoảng cách, tính từ mô hình: nút cách bụng 1/4 bước sóng, hai bụng cách nhau 1/2 bước sóng
  const q = ng('1/4 bước sóng', '1/4 wavelength'), km = (f) => ' ≈ ' + kmTron(LAMDA10 * f) + ' km';
  if (coChu()) {
    kichThuoc(c, xB2, xN, 318, toiGian() ? q : q + km(.25), { chinh: true });
    kichThuoc(c, xN, xH - 12, 318, toiGian() ? q : q + km(.25), { chinh: true });
    if (dayDu()) {
      chu(c, ng('bụng', 'antinode'), xB2, 290, { sz: 30, w: 700, color: C.navy, align: 'center' });
      chu(c, ng('nút', 'node'), xN, 290, { sz: 30, w: 700, color: C.orangeDark, align: 'center' });
      chu(c, ng('bụng', 'antinode'), xH - 12, 290, { sz: 30, w: 700, color: C.navy, align: 'center' });
    }
    if (dayDu()) kichThuoc(c, xB2, xH - 12, 800, ng('1/2 bước sóng', '1/2 wavelength') + km(.5), { xuong: true });
  }
  if (toiGian()) {
    nhanHop(c, ng('NÚT', 'NODE'), xN, 210, { szTG: 60, chinh: true, align: 'center', color: C.orangeDark, vien: C.orange });
    nhanHop(c, ng('BỤNG', 'ANTINODE'), xH - 12, 210, { szTG: 60, chinh: true, align: 'right', color: C.navy, vien: C.navy });
  } else if (dayDu()) {
    // đồ thị tại từng điểm; chữ "mực nước", "dòng chảy" cùng màu với đường liền, đường đứt
    chuMau(c, [[ng('NÚT: ', 'NODE: '), C.ink], [ng('mực nước', 'level'), C.navy], [ng(' gần như yên, ', ' nearly still, '), C.ink], [ng('dòng chảy', 'current'), C.orangeDark], [ng(' mạnh nhất', ' fastest'), C.ink]], 40, 132);
    doThi(c, 56, 166, 628, 62, () => 0, (a) => -Math.sin(a), { theta: th, chuGiai: false });
    chuMau(c, [[ng('BỤNG: ', 'ANTINODE: '), C.ink], [ng('mực nước', 'level'), C.navy], [ng(' lên xuống nhiều, không có ', ' rises and falls most, no '), C.ink], [ng('dòng chảy', 'current'), C.orangeDark]], 740, 132);
    doThi(c, 756, 166, 628, 62, (a) => Math.cos(a), () => 0, { theta: th, chuGiai: false });
    chu(c, ng('đầu vịnh', 'bay head'), xH + 70, 400, { sz: 30, w: 600, color: C.slate, align: 'center' });
  }
  chuThich(c, ng('Khắp vịnh: nước đứng đúng lúc nước lớn và nước ròng.', 'Everywhere in the bay: slack comes at high and low water.'), W / 2, 862, 1360, fade(t, 0.4, 11.6), { center: true });
}

/* ========== cảnh 5: sóng tiến hay sóng đứng (so sánh cạnh nhau) ========== */
function canhTienDung(c, t) {
  const th = TAU * (t / LAP);
  nenTroiNhe(c);
  const tg = toiGian(), xM = 60, xH = dayDu() ? 860 : 1270, A = 52;
  const P = [{ y: 110, tieuDe: ng('Sóng tiến: kênh dài, sóng đi mãi không quay lại', 'Progressive: long channel, the wave never comes back'), dung: false },
    { y: 500, tieuDe: ng('Sóng đứng: vịnh kín, sóng phản xạ ở đầu vịnh', 'Standing: closed bay, the wave reflects at the head'), dung: true }];
  for (const p of P) {
    const Y0 = p.y + 150, yDay = p.y + 300;
    const ks = (x) => (Math.PI / 2) * (xH - x) / (xH - xM);
    // sóng tiến: pha = θ − k·x (đi sang phải), một bước sóng từ xM tới xH; vịnh dài 1/4 bước sóng
    const eta = p.dung ? (x) => Math.cos(th) * Math.cos(ks(x)) : (x) => Math.cos(th - TAU * (x - (xM + xH) / 2) / (xH - xM));
    const uu = p.dung ? (x) => -Math.sin(th) * Math.sin(ks(x)) : eta;
    c.save(); rrect(c, 30, p.y, W - 60, 370, 16); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke(); c.clip();
    khoiNuoc(c, 30, xH, x => Y0 - A * eta(x), yDay + 10, th, true);
    dayBien(c, 30, xH, () => yDay, p.y + 370);
    if (p.dung) vachVinh(c, xH, p.y + 80, W - 30, p.y + 370);
    for (let x = xM + 60; x < xH - 40; x += 170) muiDong(c, x, yDay - 50, uu(x), 120, { w: 8, head: 22 });
    if (!p.dung) { const g = c.createLinearGradient(xH - 120, 0, xH, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fillRect(xH - 120, p.y + 60, 122, 310); }
    // điểm đo ở giữa
    const xp = (xM + xH) / 2;
    c.strokeStyle = C.ink; c.lineWidth = 2.5; c.setLineDash([8, 7]); c.beginPath(); c.moveTo(xp, p.y + (tg ? 75 : 60)); c.lineTo(xp, yDay - 70); c.moveTo(xp, yDay - 30); c.lineTo(xp, yDay); c.stroke(); c.setLineDash([]);
    c.fillStyle = C.ink; c.beginPath(); c.arc(xp, Y0 - A * eta(xp), 8, 0, TAU); c.fill();
    c.restore();
    if (dayDu() && !p.dung) chu(c, ng('kênh còn dài →', 'channel continues →'), xH - 130, p.y + 345, { sz: 30, it: true, color: C.slate, align: 'right' });
    if (coChu()) chu(c, tg ? (p.dung ? ng('Sóng đứng', 'Standing') : ng('Sóng tiến', 'Progressive')) : p.tieuDe, 50, p.y + (tg ? 65 : 46), { sz: 32, szTG: 60, chinh: true, w: 700, color: p.dung ? C.orangeDark : C.navy, maxW: W - 100 });
    // ô ghi chú bên phải (chỉ mức đầy đủ)
    if (dayDu()) {
      const dong = p.dung
        ? [ng('Hình sóng bập bênh tại chỗ', 'The surface seesaws in place'), ng('Nước đứng lúc nước lớn, nước ròng', 'Slack at high and low water'), ng('Ví dụ: Long Island Sound', 'Example: Long Island Sound')]
        : [ng('Hình sóng chạy vào bờ', 'The crest runs landward'), ng('Chảy mạnh nhất lúc nước lớn', 'Fastest flow at high water'), ng('Ví dụ: vịnh Chesapeake', 'Example: Chesapeake Bay')];
      const bx = 900, by = p.y + 80;
      c.save(); rrect(c, bx, by, 500, 3 * 44 + 30, 14); c.fillStyle = 'rgba(255,255,255,.96)'; c.fill(); c.strokeStyle = p.dung ? C.orange : C.ocean; c.lineWidth = 2.5; c.stroke(); c.restore();
      dong.forEach((d, i) => chu(c, d, bx + 18, by + 46 + i * 44, { sz: 30, w: i === 1 ? 700 : 400, color: i === 1 ? (p.dung ? C.orangeDark : C.navy) : C.ink, halo: false, maxW: 464 }));
    }
  }
  chuThich(c, ng('Biển thật thường ở giữa hai kiểu này.', 'Real seas usually fall between the two.'), W / 2, 871, 1300, fade(t, 0.5, 11.5), { center: true });
}

/* ========== cảnh 6: phản xạ R ========== */
function canh5(c, t) {
  const th = TAU * (t / LAP), R = DK.R;
  const n = Math.hypot(1, R);
  // trục giờ: nước lớn ở 1/6 chu kỳ
  let thNL = 0, bv = -9; for (let i = 0; i < 1440; i++) { const a = (i / 1440) * TAU; const v = phanXa(a, KS, R).eta; if (v > bv) { bv = v; thNL = a; } }
  const L = thNL - TAU / 6;
  const fE = (a) => phanXa(a + L, KS, R).eta / n, fU = (a) => phanXa(a + L, KS, R).u / n;
  // sơ đồ kênh và hai sóng
  nenTroiNhe(c);
  const yK = 190;
  c.save(); rrect(c, 80, yK - 60, 1280, 150, 16); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke(); c.restore();
  c.fillStyle = sac(c, yK - 30, yK + 60, '#C7F5F8', '#91CEEE'); rrect(c, 110, yK - 30, 1110, 90, 12); c.fill();
  c.fillStyle = sac(c, yK - 44, yK + 74, '#F6D593', '#B07E51'); rrect(c, 1210, yK - 44, 40, 118, 8); c.fill();
  muiTen(c, 160, yK, 160 + 760, yK, { color: C.ocean, w: 10, head: 30 });
  if (R > 0.02) muiTen(c, 1170, yK + 34, 1170 - 760 * R, yK + 34, { color: C.orange, w: 4 + 6 * R, head: 18 + 12 * R });
  if (dayDu()) {
    chu(c, ng('sóng tới', 'incident wave'), 160, yK - 36, { sz: 30, w: 700, color: C.ocean });
    if (R > 0.15) chu(c, ng('sóng phản xạ', 'reflected wave'), 1160, yK + 22, { sz: 30, w: 700, color: C.orangeDark, align: 'right' });
    chu(c, ng('bờ', 'coast'), 1230, yK - 54, { sz: 30, w: 600, color: '#795232', align: 'center' });
  }
  const g = doThi(c, 140, 360, 1160, 300, fE, fU, { theta: th });
  // nước lớn và nước đứng kế tiếp
  const tre = treNuocDung(R), thD = TAU / 6 + (tre / GIO_CHU_KY) * TAU;
  moc(c, g.X(TAU / 6), g.Ym(fE(TAU / 6)), C.navy, 13);
  moc(c, g.X(thD), g.Ym(0), C.orangeDark, 15, true);
  nhanHop(c, ng('nước lớn', 'high water'), g.X(TAU / 6), g.Ym(1) - 23, { sz: 30, szTG: 60, chinh: false, align: 'center', color: C.navy });
  if (tre > 0.15) nhanHop(c, ng('nước đứng', 'slack'), g.X(thD) - 15, g.Ym(0) + 60, { sz: 30, align: 'right', color: C.orangeDark });
  // kết quả
  const loai = R < 0.025 ? ng('Sóng tiến', 'Progressive wave') : R > 0.975 ? ng('Sóng đứng', 'Standing wave') : ng('Ở giữa, như cửa sông thật', 'In between, like a real estuary');
  const kq = tre < 0.02 ? ng('Nước đứng trùng nước lớn', 'Slack coincides with high water') : ng('Nước đứng sau nước lớn: ', 'Slack after high water: ') + gp(tre);
  if (coChu()) {
    chu(c, loai, W / 2, 790, { sz: 40, szTG: 60, chinh: false, w: 700, color: C.navy, align: 'center' });
    chu(c, kq, W / 2, toiGian() ? 860 : 858, { sz: 44, szTG: 60, chinh: true, w: 700, color: C.orangeDark, align: 'center', maxW: W - 60 });
  }
}
function nenTroiNhe(c) { c.fillStyle = '#F5FAFE'; c.fillRect(0, TOP, W, SRC_Y - TOP); }

function vanSong(c, x, y, w, h) {
  c.save(); c.strokeStyle = '#FFFFFF70'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 78; i++) {
    const u = x + (i * 137 % w), v = y + (i * 83 % h);
    c.beginPath(); c.moveTo(u, v);
    c.bezierCurveTo(u + 10, v - 9, u + 23, v + 6, u + 40 + 16 * Math.cos(i), v - 4); c.stroke();
  }
  c.restore();
}
function kenh(c) {
  c.fillStyle = sac(c, -158, 158, '#99E1D9', '#42ADD0', '#A8EAE1');
  c.fillRect(-520, -520, 1040, 1040); vanSong(c, -490, -150, 980, 300);
  for (const ben of [1, -1]) {
    c.save(); c.scale(1, ben);
    const mep = x => 106 + 19 * Math.sin(x / 98 + ben) + 13 * Math.cos(x / 57) + 7 * Math.sin(x / 35 + ben);
    for (const [d, mau] of [[-18, '#B5EFE094'], [-4, '#E2FFF1'], [0, '#B08E64'], [12, '#D8BB86'], [29, '#F0D69F'], [41, '#A6BD70'], [54, '#C8DA90'], [93, '#DDE8AE']]) {
      duongCong(c, -520, 520, x => mep(x) + d * (1 + .27 * Math.cos(x / 53 + d / 55)));
      c.lineTo(520, 520); c.lineTo(-520, 520); c.fillStyle = mau; c.fill();
    }
    for (let x = -490; x < 510; x += 18) {
      oval(c, x, mep(x) + 16 + 9 * Math.sin(x), 4, 2.5, '#87694480');
    }
    for (let i = 0; i < 46; i++) {
      const x = (i * 119 % 890) - 445, y = mep(x) + 67 + (i * 47 % 164);
      const r = 18 + 9 * Math.cos(i * 5 + ben);
      oval(c, x + 7, y + 6 * ben, r * 1.14, r, '#39725040');
      oval(c, x, y, r, r, '#30785B');
      oval(c, x - r * .47, y - r * .2, r * .68, r * .68, '#499663');
      oval(c, x + r * .28, y - r * .35 * ben, r * .68, r * .68, '#62AB64');
      oval(c, x - r * .22, y - r * .55 * ben, r * .48, r * .48, '#9BC958');
    }
    c.restore();
  }
}

/* ========== cảnh 7: dòng thuận nghịch và dòng xoay ========== */
function canh6(c, t) {
  const th = TAU * (t / LAP);
  nenTroiNhe(c);
  const P = [{ x: 40, w: 660 }, { x: 740, w: 660 }];
  for (const p of P) { c.save(); rrect(c, p.x, 110, p.w, 730, 18); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke(); c.restore(); }
  // trái: kênh nhìn từ trên
  const cx1 = 370, cy = 480, Rv = 210;
  c.save(); c.beginPath(); rrect(c, P[0].x + 1, 111, P[0].w - 2, 728, 18); c.clip();
  c.save(); c.translate(cx1, cy); c.rotate(-Math.PI / 6);
  kenh(c);
  const uK = Math.cos(th);
  c.strokeStyle = 'rgba(15,30,58,.35)'; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(-Rv, 0); c.lineTo(Rv, 0); c.stroke(); c.setLineDash([]);
  if (Math.abs(uK) > 0.04) muiTenVien(c, 0, 0, uK * Rv, 0, { color: mauDong(uK), w: 9, head: 28 });
  moc(c, 0, 0, C.navy, 8);
  c.restore();
  c.restore();
  if (coChu()) {
    chu(c, ng('Kênh, cửa sông', 'Channel, estuary'), cx1, toiGian() ? 181 : 170, { sz: 36, szTG: 60, chinh: true, w: 700, color: C.navy, align: 'center' });
    chu(c, ng('Dòng thuận nghịch', 'Reversing current'), cx1, 800, { sz: 36, szTG: 60, chinh: true, w: 700, color: C.ink, align: 'center' });
    if (Math.abs(uK) < 0.12) nhanHop(c, ng('nước đứng', 'slack'), cx1, cy - 40, { sz: 32, szTG: 60, chinh: false, align: 'center' });
  }
  // phải: biển khơi, vectơ xoay vạch elip
  const cx2 = 1070, nam = DK.banCau === 'nam';
  const sgn = nam ? 1 : -1;                         // Bắc bán cầu: chiều kim đồng hồ
  const a = 230, b = 120, inc = Math.PI / 8;
  const pt = (q) => { const v = elip(q, 1, sgn * b / a, inc); return [cx2 + v.u * a, cy - v.v * a]; };
  c.save(); rrect(c, P[1].x + 1, 111, P[1].w - 2, 728, 18); c.clip();
  c.fillStyle = sac(c, 110, 840, '#C1F1ED', '#83D6E9', '#65BCE1', '#A3D9F0');
  c.fillRect(740, 110, 660, 730); vanSong(c, 714, 110, 680, 730); c.restore();
  c.save(); c.strokeStyle = '#2779A4'; c.lineWidth = 3; c.setLineDash([8, 7]); c.beginPath(); for (let i = 0; i <= 120; i++) { const p = pt((i / 120) * TAU); i ? c.lineTo(...p) : c.moveTo(...p); } c.closePath(); c.stroke();
  c.setLineDash([]); c.lineCap = 'round'; c.strokeStyle = C.ocean; c.lineWidth = 6; c.beginPath(); const n0 = Math.ceil((th / TAU) * 120); for (let i = 0; i <= n0; i++) { const p = pt(Math.min(th, (i / 120) * TAU)); i ? c.lineTo(...p) : c.moveTo(...p); } c.stroke(); c.restore();
  const [ex, ey] = pt(th);
  muiTenVien(c, cx2, cy, ex, ey, { color: C.navy, w: 8, head: 26 });
  moc(c, cx2, cy, C.navy, 8);
  // la bàn
  muiTen(c, 1320, 220, 1320, 160, { color: C.slate, w: 4, head: 16 });
  if (coChu()) {
    chu(c, ng('B', 'N'), 1320, 150, { sz: 30, w: 700, color: C.slate, align: 'center' });
    chu(c, ng('Biển khơi', 'Open sea'), cx2, toiGian() ? 181 : 170, { sz: 36, szTG: 60, chinh: true, w: 700, color: C.navy, align: 'center' });
    chu(c, ng('Dòng xoay', 'Rotary current'), cx2, 800, { sz: 36, szTG: 60, chinh: true, w: 700, color: C.ink, align: 'center' });
    chu(c, nam ? ng('Nam bán cầu: ngược chiều kim đồng hồ', 'Southern Hemisphere: counterclockwise') : ng('Bắc bán cầu: chiều kim đồng hồ', 'Northern Hemisphere: clockwise'), cx2, 752, { sz: 30, w: 600, color: C.ocean, align: 'center' });
  }
  chuThich(c, ng('Dòng xoay không bao giờ đứng yên, chỉ có lúc yếu nhất.', 'A rotary current never stops; it only weakens.'), W / 2, 858, 1360, fade(t, 0.5, 11.5), { center: true, sz: 36 });
}

/* ========== cảnh 8: elip vận tốc dòng triều ========== */
const HUONG16 = ng(['Đông', 'Đông Đông Bắc', 'Đông Bắc', 'Bắc Đông Bắc', 'Bắc', 'Bắc Tây Bắc', 'Tây Bắc', 'Tây Tây Bắc', 'Tây', 'Tây Tây Nam', 'Tây Nam', 'Nam Tây Nam', 'Nam', 'Nam Đông Nam', 'Đông Nam', 'Đông Đông Nam'],
  ['E', 'ENE', 'NE', 'NNE', 'N', 'NNW', 'NW', 'WNW', 'W', 'WSW', 'SW', 'SSW', 'S', 'SSE', 'SE', 'ESE']);
const tenHuong = (deg) => HUONG16[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];
const A7 = 0.8;
function canh7(c, t) {
  const th = TAU * (t / LAP), eps = DK.tiSo, inc = (DK.huong * Math.PI) / 180, qd = DK.quangDuong;
  nenTroiNhe(c);
  // bảng trái: hệ trục Đông – Bắc
  const cx = 400, cy = 500, S = 275 / A7;                     // px trên 1 m/s
  c.save(); rrect(c, 40, 110, 720, 780, 18); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke(); c.restore();
  luoi(c, cx - 275, cy - 275, 550, 550, 8, 8);
  c.strokeStyle = '#93AFC5'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(cx - 340, cy); c.lineTo(cx + 340, cy); c.moveTo(cx, cy - 360); c.lineTo(cx, cy + 360); c.stroke();
  muiTen(c, cx + 300, cy, cx + 345, cy, { color: C.slate, w: 3, head: 14 });
  muiTen(c, cx, cy - 320, cx, cy - 365, { color: C.slate, w: 3, head: 14 });
  if (coChu()) { chu(c, ng('Đông', 'E'), cx + 348, cy + 86, { sz: 30, w: 600, color: C.slate, align: 'right' }); chu(c, ng('Bắc', 'N'), cx + 16, cy - 330, { sz: 30, w: 600, color: C.slate }); }
  const pv = (q) => { const v = elip(q, A7, eps, inc); return [cx + v.u * S, cy - v.v * S]; };
  // elip đầy đủ, nhạt
  c.save(); c.lineJoin = 'round'; c.strokeStyle = '#86BBD9'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 160; i++) { const p = pv((i / 160) * TAU); i ? c.lineTo(...p) : c.moveTo(...p); } c.closePath(); c.stroke(); c.restore();
  // trục lớn, trục nhỏ
  const [ax, ay] = pv(0), [bx, by] = pv(Math.PI / 2);
  c.save(); c.setLineDash([12, 8]); c.lineWidth = 3;
  c.strokeStyle = C.orangeDark; c.beginPath(); c.moveTo(2 * cx - ax, 2 * cy - ay); c.lineTo(ax, ay); c.stroke();
  if (Math.abs(eps) > 0.03) { c.strokeStyle = C.ocean; c.beginPath(); c.moveTo(2 * cx - bx, 2 * cy - by); c.lineTo(bx, by); c.stroke(); }
  c.restore();
  // Đặt vết bên dưới các mốc giờ.
  c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = C.ocean; c.lineWidth = 5; c.beginPath(); const n0 = Math.ceil((th / TAU) * 160); for (let i = 0; i <= n0; i++) { const p = pv(Math.min(th, (i / 160) * TAU)); i ? c.lineTo(...p) : c.moveTo(...p); } c.stroke(); c.restore();
  // chấm mỗi giờ, số giờ
  for (let hgio = 0; hgio <= 12; hgio++) {
    const q = (hgio / GIO_CHU_KY) * TAU, [px, py] = pv(q);
    if (hgio) moc(c, px, py, C.navy, 7);
    if (dayDu() && hgio % 3 === 0 && hgio < 12) {
      // Dịch ra ngoài theo từng trục, kể cả khi trục nhỏ bằng 0.
      const goc = inc + (eps > 0 ? 1 : -1) * hgio * Math.PI / 6;
      chu(c, String(hgio), px + 32 * Math.cos(goc), py - 32 * Math.sin(goc) + 10,
        { sz: 30, w: 700, color: C.navy, align: 'center' });
    }
  }
  moc(c, ax, ay, C.orange, 10);
  const [ex, ey] = pv(th);
  muiTenVien(c, cx, cy, ex, ey, { color: C.navy, w: 8, head: 26 });
  // Dịch mũi tên tiếp tuyến theo pháp tuyến ra ngoài elip.
  if (Math.abs(eps) > 0.03) {
    const q0 = 2.0, q1 = 2.5, [p0x, p0y] = pv(q0), [p1x, p1y] = pv(q1);
    const dx = p1x - p0x, dy = p1y - p0y, l = Math.hypot(dx, dy);
    const [mx, my] = pv((q0 + q1) / 2);
    const x = mx - Math.sign(eps) * dy * 32 / l, y = my + Math.sign(eps) * dx * 32 / l;
    muiTen(c, x - dx * .31, y - dy * .31, x + dx * .31, y + dy * .31, { color: C.ocean, w: 4, head: 18 });
  }
  const v = elip(th, A7, eps, inc), toc = Math.hypot(v.u, v.v);
  if (Math.abs(eps) < 0.03 && toc < 0.06 && coChu()) nhanHop(c, ng('nước đứng', 'slack'), cx, 864, { sz: 32, szTG: 60, chinh: true, align: 'center' });
  // hạt nước theo elip quãng đường
  if (qd) {
    const Sd = S * W_M2;
    const pd = (q) => { const d = dichChuyen(q, A7, eps, inc); return [cx + d.x * Sd, cy - d.y * Sd]; };
    c.save(); c.strokeStyle = 'rgba(240,120,0,.55)'; c.lineWidth = 3; c.setLineDash([4, 8]); c.beginPath(); for (let i = 0; i <= 160; i++) { const p = pd((i / 160) * TAU); i ? c.lineTo(...p) : c.moveTo(...p); } c.closePath(); c.stroke(); c.setLineDash([]);
    const [hx, hy] = pd(th); c.fillStyle = C.orange; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(hx, hy, 13, 0, TAU); c.fill(); c.stroke(); c.restore();
  }
  // bảng phải: thành phần Đông, Bắc
  const gx = 820, gw = 560;
  const fu = (q) => elip(q, A7, eps, inc).u / A7, fv = (q) => elip(q, A7, eps, inc).v / A7;
  const g1 = doThi(c, gx, 140, gw, 150, null, fu, { theta: th, chuGiai: false });
  const g2 = doThi(c, gx, 360, gw, 150, null, fv, { theta: th, chuGiai: false });
  if (dayDu()) {
    chu(c, ng('thành phần Đông', 'east component'), gx, 132, { sz: 30, w: 600, color: C.orangeDark });
    chu(c, ng('thành phần Bắc', 'north component'), gx, 352, { sz: 30, w: 600, color: C.orangeDark });
    chu(c, ng('0 → 12 giờ 25 phút', '0 → 12 h 25 min'), gx + gw, 548, { sz: 30, color: C.slate, align: 'right' });
  }
  void g1; void g2;
  // cách đọc
  const h1 = tenHuong(DK.huong), h2 = tenHuong(DK.huong + 180);
  const chieu = Math.abs(eps) < 0.03 ? ng('không quay: dòng thuận nghịch', 'no rotation: reversing current') : eps < 0 ? ng('quay chiều kim đồng hồ', 'clockwise') : ng('quay ngược chiều kim đồng hồ', 'counterclockwise');
  if (coChu()) {
    const tg = toiGian();
    const dong = tg ? [ng(`trục lớn ${vn(A7, 1)} m/s`, `major axis ${vn(A7, 1)} m/s`), ng(`trục nhỏ ${vn(Math.abs(eps) * A7, 2)} m/s`, `minor axis ${vn(Math.abs(eps) * A7, 2)} m/s`)] : [
      ng(`Trục lớn: mạnh nhất ${vn(A7, 1)} m/s`, `Major axis: fastest ${vn(A7, 1)} m/s`),
      ng(`Hướng: ${h1} – ${h2}`, `Direction: ${h1} – ${h2}`),
      ng(`Trục nhỏ: yếu nhất ${vn(Math.abs(eps) * A7, 2)} m/s`, `Minor axis: slowest ${vn(Math.abs(eps) * A7, 2)} m/s`),
      ng(`Chiều: ${chieu}`, `Rotation: ${chieu}`),
      ng('Chấm cam: giờ 0, lúc dòng mạnh nhất', 'Orange dot: hour 0, the time of fastest flow'),
      qd ? ng(`Hạt nước đi elip dài ${vn((2 * A7) / W_M2 / 1000, 1)} km, rộng ${vn((2 * Math.abs(eps) * A7) / W_M2 / 1000, 1)} km`, `The parcel traces an ellipse ${vn((2 * A7) / W_M2 / 1000, 1)} km long, ${vn((2 * Math.abs(eps) * A7) / W_M2 / 1000, 1)} km wide`) : null,
    ].filter(Boolean);
    const sz = tg ? 60 : 30, lh = sz * 1.32, byy = 590;
    // Hộp nằm hẳn trong khung: mép phải cách mép hình 60 px (trên điện thoại thanh cuộn có thể che mép phải).
    let bww = 600;
    if (tg) { c.font = F(60, 700); bww = Math.min(590, Math.max(...dong.map((d) => c.measureText(d).width)) + 40); }
    const bxx = tg ? W - 60 - bww : 790;
    c.save(); rrect(c, bxx, byy, bww, dong.length * lh + 24, 14); c.fillStyle = 'rgba(255,255,255,.96)'; c.fill(); c.strokeStyle = C.orange; c.lineWidth = 2.5; c.stroke(); c.restore();
    dong.forEach((d, i) => chu(c, d, bxx + 18, byy + 14 + sz + i * lh - 6, { sz, szTG: 60, chinh: true, w: i === 0 || (i === 2 && !tg) || (i === 1 && tg) ? 700 : 400, color: i <= 1 && !tg ? C.orangeDark : (i === 2 && !tg) || (i === 1 && tg) ? C.ocean : C.ink, halo: false, maxW: bww - 36 }));
  }
}

/* ========== cảnh 9: tóm tắt ========== */
function bieuTuong(c, j, x, y) {
  c.save(); c.translate(x, y);
  c.strokeStyle = C.sky; c.lineWidth = 6; c.lineCap = 'round';
  if (j === 0) {
    duongCong(c, -64, 64, u => 9 - 16 * Math.cos(u / 19), 12); c.stroke();
    muiTen(c, -31, -24, 38, -24, { color: '#FFB451', head: 16 });
  } else if (j === 1) {
    c.setLineDash([6, 8]); duongCong(c, -60, 60, u => 23 * Math.sin(u / 38)); c.stroke();
    c.setLineDash([]); duongCong(c, -60, 60, u => -23 * Math.sin(u / 38)); c.stroke();
    oval(c, 0, 0, 7, 7, '#fff');
    muiTen(c, 76, 20, 76, -20, { color: '#FFB451', head: 15 });
    muiTen(c, -76, -20, -76, 20, { color: '#FFB451', head: 15 });
  } else {
    c.rotate(-.28); c.beginPath(); c.ellipse(0, 0, 56, 25, 0, 0, TAU); c.stroke();
    muiTen(c, 0, 0, 46, 14, { color: '#FFB451', head: 17 });
    oval(c, 0, 0, 5, 5, '#fff');
  }
  c.restore();
}

function canh8(c, t) {
  const tt = t - 48;
  nenTroiNhe(c);
  const cot = [ng('Sóng tiến', 'Progressive wave'), ng('Sóng đứng', 'Standing wave'), ng('Dòng xoay ngoài khơi', 'Rotary current offshore')];
  const hang = [
    [ng('Dòng mạnh nhất', 'Fastest flow'), ng('lúc nước lớn và nước ròng', 'at high and low water'), ng('lúc mực nước ở giữa', 'at mid-level'), ng('theo trục lớn của elip', 'along the major axis')],
    [ng('Nước đứng', 'Slack water'), ng('lúc mực nước ở giữa', 'at mid-level'), ng('lúc nước lớn và nước ròng', 'at high and low water'), ng('không có, chỉ có lúc yếu nhất', 'none, only a weakest moment')],
    [ng('Thường gặp ở', 'Typical setting'), ng('kênh dài, sóng đi một chiều', 'long channel, one-way wave'), ng('vịnh kín, sóng phản xạ', 'closed bay, reflected wave'), ng('biển rộng, không bờ cản', 'open sea, no banks')],
  ];
  const x0 = 40, wNhan = 292, wCot = (W - 80 - wNhan) / 3, y0 = 122, hH = 160, hR = 156;
  if (!coChu()) {
    for (let j = 0; j < 3; j++) {
      c.save(); c.translate(260 + j * 460, 510); c.scale(2, 2);
      oval(c, 0, 0, 102, 102, C.navy); bieuTuong(c, j, 0, 0); c.restore();
    }
    return;
  }
  const tg = toiGian();
  if (tg) {
    const dong = [ng('Sóng tiến: nước đứng giữa kỳ', 'Progressive: slack at mid-level'), ng('Sóng đứng: nước đứng lúc nước lớn', 'Standing: slack at high water'), ng('Ngoài khơi: dòng xoay, elip', 'Offshore: rotary, ellipse')];
    dong.forEach((d, i) => {
      const y = 240 + i * 243;
      c.save(); c.globalAlpha = ep(tt, 1 + i * 2, 2 + i * 2);
      rrect(c, 42, y - 86, W - 84, 178, 28); c.fillStyle = '#fff'; c.fill();
      rrect(c, 55, y - 73, 198, 152, 24); c.fillStyle = C.navy; c.fill();
      bieuTuong(c, i, 154, y);
      chu(c, d, 282, y + 22, { szTG: 60, chinh: true, w: 700, color: i === 1 ? C.orangeDark : C.navy, maxW: W - 354 });
      c.restore();
    });
    return;
  }
  const cao = hH + hR * 3;
  c.save(); rrect(c, x0, y0, W - 80, cao, 30);
  c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 3; c.stroke(); c.clip();
  c.fillStyle = C.pale; c.fillRect(x0, y0, wNhan, cao);
  c.fillStyle = '#FFF6E8'; c.fillRect(x0 + wNhan, y0 + hH + hR, wCot * 2, hR);
  c.fillStyle = sac(c, y0, y0 + hH, C.ocean, C.navy); c.fillRect(x0, y0, W - 80, hH);
  cot.forEach((s, j) => {
    const x = x0 + wNhan + wCot * j;
    c.fillStyle = '#C1D3E16B'; c.fillRect(x, y0 + 16, 2, cao - 32);
    bieuTuong(c, j, x + wCot / 2, y0 + 58);
    chu(c, s, x + wCot / 2, y0 + 135, { sz: 34, w: 700, color: '#fff', align: 'center', halo: false, maxW: wCot - 20 });
  });
  c.restore();
  hang.forEach((r, i) => {
    const a = ep(tt, 1 + i * 3, 2 + i * 3), y = y0 + hH + hR * i;
    if (i) { c.strokeStyle = C.line; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0 + 20, y); c.lineTo(W - 60, y); c.stroke(); }
    chu(c, r[0], x0 + 24, y + hR / 2 + 12, { sz: 34, w: 700, color: C.navy, a, halo: false, maxW: wNhan - 40 });
    for (let j = 0; j < 3; j++) {
      const dong = boChu(c, r[j + 1], wCot - 30, 32, i === 1 ? 600 : 400);
      dong.forEach((d, k) => chu(c, d, x0 + wNhan + wCot * j + wCot / 2, y + hR / 2 + 12 + (k - (dong.length - 1) / 2) * 44, { sz: 32, color: i === 1 && j < 2 ? C.orangeDark : C.ink, w: i === 1 ? 600 : 400, align: 'center', a, halo: false }));
    }
  });
  chuThich(c, ng('Giờ nước đứng tra trong bảng dự báo dòng chảy, không suy từ giờ nước lớn.', 'Look up slack times in current tables; do not infer them from high-water times.'), W / 2, 790, 1300, ep(tt, 11, 12), { center: true, sz: 38, w: 600, vien: C.orange });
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
    c.font = F(22, 400, true); c.fillStyle = C.slate; c.fillText(NGUON, W / 2, SRC_Y + 88, W - 40);
    c.textAlign = 'left';
  }
}

const VE_CANH = [canh1, canh2, canh3, canh4, canhTienDung, canh5, canh6, canh7, canh8];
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
    cv.setAttribute('aria-label', ng('Hoạt hình dòng triều: dòng triều lên và xuống, nước đứng, sóng tiến, sóng đứng, phản xạ, dòng thuận nghịch, dòng xoay và elip vận tốc dòng triều',
      'Animation of tidal currents: flood and ebb, slack water, progressive and standing waves, reflection, reversing and rotary currents, and the tidal current ellipse'));
    sanKhau.append(cv);
    if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Lực ạ'))).then(() => HMO.yeuCauVe(), () => {});
  },
  ve,
  datNhan(muc) { ST.muc = muc; },
  khiDoi(id, v) {
    if (id === 'do-sau') DK.doSau = +v;
    else if (id === 'thanh-phan') DK.thanhPhan = !!v;
    else if (id === 'phan-xa') DK.R = +v;
    else if (id === 'ban-cau') DK.banCau = v;
    else if (id === 'ti-so') DK.tiSo = +v;
    else if (id === 'huong') DK.huong = +v;
    else if (id === 'quang-duong') DK.quangDuong = !!v;
  },
  huy() { cv.remove(); },
});
