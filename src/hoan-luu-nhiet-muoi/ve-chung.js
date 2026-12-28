// Hàm vẽ chung của bài Hoàn lưu nhiệt muối: chữ, chú thích, mũi tên, nước, trời, đáy biển, nhãn hai quần đảo.
// Kiểu vẽ theo bài Dòng triều và Hải lưu mặt để cả bộ bài cùng một dáng. Mọi hàm nhận c (ngữ cảnh canvas) và không giữ trạng thái.
export const W = 1440, H = 1080, TOP = 86, SRC_Y = 952;
export const C = {
  navy: '#0A2E5C', ocean: '#1B4E8F', sky: '#60C0F0', orange: '#F07800', orangeDark: '#9A4A00', ink: '#0F1E3A', slate: '#546E8F', line: '#B9C8DB', pale: '#F4F8FC',
  sea: '#D9ECF8', land: '#EFE5CF', landLine: '#A8987A', cold: '#1E63B5', red: '#C62828', tim: '#4B2E83', luc: '#0E7C74',
};
export const FONT = '"Be Vietnam Pro","Segoe UI",Arial,sans-serif';
export const F = (sz, w = 400, it = false) => `${it ? 'italic ' : ''}${w >= 700 ? 700 : w >= 600 ? 600 : 400} ${sz}px ${FONT}`;
export const TAU = Math.PI * 2;

export const LA_EN = (window.HMO_NOIDUNG || {}).ngonNgu === 'en';
export const ng = (vi, en) => (LA_EN ? en : vi);
/** Số kiểu Việt Nam 1.483,5 (bản tiếng Anh 1,483.5); số âm dùng dấu trừ thật. */
export const vn = (x, d = 0) => {
  const am = x < 0 && Math.abs(x) >= 0.5 * 10 ** -d, s = Math.abs(x).toFixed(d).split('.');
  s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, LA_EN ? ',' : '.');
  return (am ? '−' : '') + s.join(LA_EN ? '.' : ',');
};
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, u) => a + (b - a) * u;
export const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
export const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const ep = (t, a, b) => ease(prog(t, a, b));
export const fade = (t, a, b, d = 0.5) => (t < a || t > b ? 0 : Math.min(1, (t - a) / d, (b - t) / d));
/** Số giả ngẫu nhiên cố định theo chỉ số, để hình không đổi giữa các lần vẽ. */
export const rn = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453; return s - Math.floor(s); };

const hex = (m) => [1, 3, 5].map((i) => parseInt(m.slice(i, i + 2), 16));
/** Trộn hai màu #rrggbb; a: độ đục. */
export const tron = (m1, m2, u, a = 1) => { const p = hex(m1), q = hex(m2), v = clamp(u, 0, 1); return `rgba(${p.map((x, i) => Math.round(x + (q[i] - x) * v)).join(',')},${a})`; };
/** Màu theo mốc [[giá trị, '#rrggbb'], …] xếp tăng dần. */
export const mauMoc = (moc, v, a = 1) => { let i = 1; while (i < moc.length - 1 && v > moc[i][0]) i++; return tron(moc[i - 1][1], moc[i][1], (v - moc[i - 1][0]) / (moc[i][0] - moc[i - 1][0]), a); };
/** Màu nước theo σ₀: nhạt là nhẹ, sẫm là nặng. */
export const mauSigma = (s, a = 1) => mauMoc([[20, '#A9E4EE'], [23, '#74C6E2'], [25.5, '#3F98CC'], [27, '#2668AE'], [27.9, '#123F80'], [29.5, '#0A2450']], s, a);

/* ---------- mức nhãn ---------- */
export const ST = { muc: 'day-du', giam: false };
export const coChu = () => ST.muc !== 'tat';
export const dayDu = () => ST.muc === 'day-du';
export const toiGian = () => ST.muc === 'toi-gian';
/** Cỡ chữ: đầy đủ ≥ 30 px; tối giản chỉ nhãn then chốt (chinh) ≥ 60 px; o.nho: nhãn quần đảo và tên đại dương, dùng đúng cỡ ghi. */
function coNhan(o, macDinh = 30) {
  if (!coChu()) return null;
  if (toiGian()) return o.chinh ? (o.nho ? o.szTG : Math.max(60, o.szTG || 60)) : null;
  return o.nho ? o.sz : Math.max(30, o.sz || macDinh);
}

export function rrect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function oval(c, x, y, rx, ry, mau, goc = 0) {
  c.fillStyle = mau; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), goc, 0, TAU); c.fill();
}
/** Dải màu dọc từ y0 xuống y1; mau: chuỗi màu cách đều, hoặc [vị trí 0…1, màu]. */
export function sac(c, y0, y1, ...mau) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  mau.forEach((m, i) => (Array.isArray(m) ? g.addColorStop(m[0], m[1]) : g.addColorStop(i / (mau.length - 1), m)));
  return g;
}

/* ---------- chữ ---------- */
/** Bề rộng chuỗi có thể chứa chỉ số dưới ₀; cỡ và kiểu lấy từ F(sz, w, it). */
export function rongChu(c, s, sz, w, it) { let x = 0; s.split('₀').forEach((d, i) => { if (i) { c.font = F(sz * 0.62, w, it); x += c.measureText('0').width + sz * 0.04; } c.font = F(sz, w, it); x += c.measureText(d).width; }); return x; }
/** Viết chuỗi từ mép trái x; "₀" vẽ thành số 0 nhỏ hạ thấp, vì phông bài không có ký tự này. */
function viet(c, s, x, y, sz, w, it, vien) {
  s.split('₀').forEach((d, i) => {
    if (i) { c.font = F(sz * 0.62, w, it); if (vien) c.strokeText('0', x, y + sz * 0.16); else c.fillText('0', x, y + sz * 0.16); x += c.measureText('0').width + sz * 0.04; }
    c.font = F(sz, w, it); if (d) { if (vien) c.strokeText(d, x, y); else c.fillText(d, x, y); } x += c.measureText(d).width;
  });
}
/** Dòng chữ một cỡ, tự co ngang khi dài hơn maxW. */
export function dongChu(c, s, x, y, sz, o = {}) {
  const w = o.w || 400, r = rongChu(c, s, sz, w, o.it), k = o.maxW && r > o.maxW ? o.maxW / r : 1;
  c.save(); c.translate(x - (o.align === 'center' ? r * k / 2 : o.align === 'right' ? r * k : 0), y); c.scale(k, 1); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  if (o.vien) { c.lineJoin = 'round'; c.strokeStyle = o.vien; c.lineWidth = o.day || 8; viet(c, s, 0, 0, sz, w, o.it, true); }
  c.fillStyle = o.color || C.ink; viet(c, s, 0, 0, sz, w, o.it); c.restore();
}
export function chu(c, s, x, y, o = {}) {
  const sz = coNhan(o); if (sz == null) return;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  dongChu(c, s, x, y, sz, { ...o, vien: o.halo === false ? null : o.haloColor || '#fff' });
  c.restore();
}
/** Hộp nhãn nền trắng. */
export function nhanHop(c, s, x, y, o = {}) {
  const sz = coNhan(o); if (sz == null || o.a === 0) return;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  const tw = rongChu(c, s, sz, o.w || 600), pad = 10;
  const bx = o.align === 'right' ? x - tw - pad * 2 : o.align === 'center' ? x - tw / 2 - pad : x;
  rrect(c, bx, y - sz - pad * 0.4, tw + pad * 2, sz + pad * 1.6, 10); c.fillStyle = o.nen || 'rgba(255,255,255,.94)'; c.fill();
  if (o.vien) { c.strokeStyle = o.vien; c.lineWidth = 2.5; c.stroke(); }
  dongChu(c, s, bx + pad, y, sz, { w: o.w || 600, color: o.color });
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
/** Chú thích trong hộp trắng, chỉ hiện ở mức đầy đủ; tối đa hai dòng (kiểm khi chụp cảnh). */
export function chuThich(c, text, x, y, w, a, o = {}) {
  if (a <= 0.001 || !dayDu()) return;
  const sz = Math.max(36, o.sz || 36), lh = Math.round(sz * 1.25), pad = 18, dong = boChu(c, text, w - pad * 2, sz, o.w || 400);
  let bw = 0; c.font = F(sz, o.w || 400); for (const d of dong) bw = Math.max(bw, c.measureText(d).width); bw += pad * 2;
  const bh = dong.length * lh + pad * 2 - (lh - sz) + 6, bx = o.center ? x - bw / 2 : o.right ? x - bw : x;
  c.save(); c.globalAlpha *= a;
  c.shadowColor = 'rgba(10,30,60,.18)'; c.shadowBlur = 16; c.shadowOffsetY = 4;
  rrect(c, bx, y, bw, bh, 14); c.fillStyle = '#fff'; c.fill();
  c.shadowColor = 'transparent'; c.lineWidth = o.vien ? 3 : 1.5; c.strokeStyle = o.vien || C.line; c.stroke();
  c.fillStyle = o.color || C.ink; c.font = F(sz, o.w || 400); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  dong.forEach((d, i) => c.fillText(d, bx + pad, y + pad + sz * 0.88 + i * lh));
  c.restore();
}
/** Nhãn nhỏ nhiều dòng, phần giữa hai dấu * tô cam đậm (nhãn hai quần đảo). */
export function nhanDao(c, s, x, y, o = {}) {
  const sz = coNhan({ chinh: true, nho: true, sz: 22, szTG: 32, ...o }); if (sz == null) return;
  const dong = s.split('\n').map((d) => d.split('*').map((t, i) => [t, i % 2 === 1]).filter(([t]) => t));
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  const rong = dong.map((d) => d.reduce((w, [t, b]) => { c.font = F(sz, b ? 700 : 400); return w + c.measureText(t).width; }, 0)), bw = Math.max(...rong) + 14, lh = sz * 1.22;
  const bx = o.align === 'right' ? x - bw : o.align === 'center' ? x - bw / 2 : x;
  rrect(c, bx, y, bw, dong.length * lh + 8, 6); c.fillStyle = 'rgba(255,255,255,.82)'; c.fill();
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  dong.forEach((d, i) => { let cx = bx + 7; for (const [t, b] of d) { c.font = F(sz, b ? 700 : 400); c.fillStyle = b ? C.orangeDark : C.ink; c.fillText(t, cx, y + 2 + sz * 0.95 + i * lh); cx += c.measureText(t).width; } });
  c.restore();
}

/* ---------- mũi tên ---------- */
export function muiTen(c, x1, y1, x2, y2, o = {}) {
  const w = o.w || 5, col = o.color || C.ink, a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return;
  const hd = Math.min(o.head || 22, len * 0.9);
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * hd * 0.8, y2 - Math.sin(a) * hd * 0.8); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.42) * hd, y2 - Math.sin(a - 0.42) * hd); c.lineTo(x2 - Math.cos(a + 0.42) * hd, y2 - Math.sin(a + 0.42) * hd); c.closePath(); c.fill();
  c.restore();
}
/** Mũi tên khối, viền trắng, đổ màu từ mau[0] sang mau[1]. */
export function muiTenKhoi(c, x1, y1, x2, y2, mau, o = {}) {
  const l = Math.hypot(x2 - x1, y2 - y1); if (l < 4) return;
  const h = Math.min(o.head || 40, l * 0.65), r = Math.min((o.w || 14) * 0.62, h * 0.23);
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1));
  const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, mau[0]); g.addColorStop(0.78, mau[1]); g.addColorStop(1, mau[1]);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -r, r, -r); c.lineTo(l - h * 0.8, -r); c.lineTo(l - h, -h * 0.48); c.quadraticCurveTo(l - h, -h * 0.58, l - h * 0.84, -h * 0.49);
  c.lineTo(l, 0); c.lineTo(l - h * 0.84, h * 0.49); c.quadraticCurveTo(l - h, h * 0.58, l - h, h * 0.48); c.lineTo(l - h * 0.8, r); c.lineTo(r, r); c.quadraticCurveTo(0, r, 0, 0); c.closePath();
  c.lineJoin = 'round'; c.strokeStyle = '#FFFFFFED'; c.lineWidth = Math.min(5, r); c.stroke(); c.fillStyle = g; c.fill(); c.restore();
}

/* ---------- nước, trời, đáy ---------- */
export function duongCong(c, x0, x1, f, buoc = 30, noi = false) {
  if (noi) c.lineTo(x0, f(x0)); else { c.beginPath(); c.moveTo(x0, f(x0)); }
  for (let x = x0; x < x1; x += buoc) { const b = Math.min(x + buoc, x1), m = (x + b) / 2; c.quadraticCurveTo(m, 2 * f(m) - (f(x) + f(b)) / 2, b, f(b)); }
}
/** Mặt biển lượn mềm: hai sóng dài chạy cùng chiều gió (sang phải); bien: biên độ px. */
export const matBien = (y0, t, bien = 7) => (x) => y0 + (ST.giam ? 0 : 1) * bien * (0.62 * Math.sin(TAU * (x / 380 - t / 5.2)) + 0.38 * Math.sin(TAU * (x / 170 - t / 3.1) + 1));
/** Nét sáng mặt nước: vẽ sau khi đã tô thân nước. */
export function vienNuoc(c, x0, x1, yMat, nho = false) {
  c.save(); c.beginPath(); c.moveTo(x0, yMat(x0) + 200); duongCong(c, x0, x1, yMat, 30, true); c.lineTo(x1, yMat(x1) + 200); c.closePath(); c.clip();
  duongCong(c, x0, x1, yMat);
  for (const [d, m] of [[70, '#80F7FF26'], [34, '#98F8FF4D'], [12, '#CDFCFF99'], [5, '#fff']]) { c.lineWidth = nho ? d * 0.65 : d; c.strokeStyle = m; c.stroke(); }
  c.restore();
  duongCong(c, x0, x1, yMat); c.strokeStyle = '#278EB4'; c.lineWidth = 2; c.stroke();
}
export function troi(c, x0, y0, x1, y1, mau = ['#C8EAFB', '#EDF9FF', '#FFFAE9']) { c.fillStyle = sac(c, y0, y1, ...mau); c.fillRect(x0, y0, x1 - x0, y1 - y0); }
export function may(c, x, y, s, mau = '#FFFFFFD0') { for (const [u, v, r] of [[0, 0, 112], [-32, -9, 55], [17, -16, 52], [65, -5, 42]]) oval(c, x + u * s, y + v * s, r * s, r * 0.27 * s, mau); }
/** Đáy biển: các lớp cát từ đường đáy xuống tới duoi. */
export function dayCat(c, x0, x1, day, duoi, day2 = 1) {
  c.save();
  for (const [i, mau] of ['#FFE7A9', '#EDC486', '#CA9562', '#DEB17A', '#BC855A'].entries()) {
    duongCong(c, x0, x1, (x) => day(x) + day2 * i * (7 + 3 * i + 2.5 * Math.sin(x / 92 + i)), 12); c.lineTo(x1, duoi); c.lineTo(x0, duoi); c.closePath(); c.fillStyle = mau; c.fill();
  }
  c.restore();
}
/** Hạt nước có vệt, vẽ theo hướng (dx, dy). */
export function vetHat(c, x, y, dx, dy, mau, r = 3) {
  const l = Math.hypot(dx, dy);
  if (l > 1) { c.strokeStyle = mau; c.lineWidth = r * 0.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - dx, y - dy); c.lineTo(x, y); c.stroke(); }
  oval(c, x, y, r, r, mau);
}
