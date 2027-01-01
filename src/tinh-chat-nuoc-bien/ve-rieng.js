// Hàm vẽ riêng của bài Tính chất của nước biển: nguyên tử, phân tử nước, ký hiệu hóa học, nhiệt kế, tia nhiệt, sinh vật có vỏ.
import { W, TOP, SRC_Y, C, F, TAU, rn, lerp, clamp, rrect, oval, chu, dongChu, rongChu, coChu, dayDu, toiGian, sac, tron, mauMoc } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { doan } from '../phan-tang-nuoc-bien/ve-rieng.js';

export const MAU = { O: '#D9442E', H: '#DCEFFA', Cl: '#1B4E8F', Na: '#F07800', SO4: '#1E8A5A', Mg: '#7C5BA6', Ca: '#C2460A', K: '#B38A00', khac: '#9FB0C4' };
export const mauLanh = (T, a) => mauMoc([[-2, '#0B2A5B'], [0, '#1B4E8F'], [2, '#3C8FCB'], [4, '#7CC4E4'], [7, '#CDE7C6'], [10, '#F8CF86']], T, a);
export const nen = (c) => { c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP); };
/** Dòng chính của cảnh và dòng kết ở dưới; chỉ ở mức đầy đủ. */
export const dongChinh = (c, s, a = 1, y = 142, o = {}) => { if (dayDu() && a > 0) chu(c, s, W / 2, y, { sz: 38, w: 700, align: 'center', color: C.navy, halo: false, a, maxW: 1390, ...o }); };
export const dongDuoi = (c, s, a = 1, y = 934, o = {}) => { if (dayDu() && a > 0) chu(c, s, W / 2, y, { sz: 36, w: 600, align: 'center', color: C.navy, halo: false, a, maxW: 1390, ...o }); };
/** Chữ phóng to, chỉ ở mức tối giản. */
export const lon = (c, s, x, y, sz, color, o = {}) => { if (toiGian()) chu(c, s, x, y, { chinh: true, szTG: sz, w: 700, color, halo: false, ...o }); };

/* ---------- nguyên tử và phân tử ---------- */
const BI = {};
/** Quả cầu có bóng; mỗi màu tô sẵn một ảnh rồi dán lại. */
export function bi(c, x, y, r, mau) {
  let k = BI[mau];
  if (!k) {
    k = BI[mau] = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'), q = g.createRadialGradient(46, 42, 6, 64, 64, 62);
    q.addColorStop(0, tron(mau, '#FFFFFF', 0.72)); q.addColorStop(0.38, tron(mau, '#FFFFFF', 0.14)); q.addColorStop(0.78, mau); q.addColorStop(1, tron(mau, '#0A1E3C', 0.42));
    g.fillStyle = q; g.beginPath(); g.arc(64, 64, 61, 0, TAU); g.fill();
  }
  c.drawImage(k, x - r, y - r, r * 2, r * 2);
}
const NUA = 52.25 * Math.PI / 180;                          // nửa góc H–O–H
/** Tâm hai nguyên tử hydro của phân tử ở (x, y), cỡ s, trục chia đôi góc quay về hướng g (radian, y xuống dưới). */
export const haiH = (x, y, g, s) => [-1, 1].map((k) => [x + 52 * s * Math.cos(g + k * NUA), y + 52 * s * Math.sin(g + k * NUA)]);
export function phanTu(c, x, y, g, s, a = 1) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; for (const [u, v] of haiH(x, y, g, s)) bi(c, u, v, 27 * s, MAU.H); bi(c, x, y, 44 * s, MAU.O); c.restore();
}
/** Hướng trục để nguyên tử hydro thứ k (−1 hoặc 1) chỉ về góc h. */
export const huongH = (h, k) => h - k * NUA;
/** Liên kết hydro: hàng chấm xanh giữa hai điểm. */
export function lienKet(c, x1, y1, x2, y2, s, a = 1) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.setLineDash([0.1, 13 * s]); c.strokeStyle = '#fff'; c.lineWidth = 11 * s; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = C.ocean; c.lineWidth = 7.5 * s; c.stroke(); c.restore();
}
/** Dấu điện tích trong vòng tròn nhỏ. */
export function dauDien(c, x, y, duong, r, a = 1) {
  c.save(); c.globalAlpha *= a; oval(c, x, y, r + 2.5, r + 2.5, '#fff'); oval(c, x, y, r, r, duong ? C.ocean : '#A32512'); c.fillStyle = '#fff'; c.fillRect(x - r * 0.58, y - r * 0.12, r * 1.16, r * 0.24); if (duong) c.fillRect(x - r * 0.12, y - r * 0.58, r * 0.24, r * 1.16); c.restore();
}

/* ---------- ký hiệu hóa học: "_" trước chỉ số dưới (một ký tự), "^" trước chỉ số trên (tới hết từ) ---------- */
export function hoa(c, s, x, y, o = {}) {
  const tg = toiGian(); if (!coChu() || (tg && !o.chinh)) return; const sz = tg ? Math.max(60, o.szTG || 60) : Math.max(30, o.sz || 30), w = o.w || 700, p = []; let kieu = 0, d = '';
  for (const k of s + '|') { if (k === '_' || k === '^' || k === ' ' || k === '|' || kieu === 1 && d) { if (d) p.push([d, kieu]); d = '_^|'.includes(k) ? '' : k; kieu = k === '_' ? 1 : k === '^' ? 2 : 0; } else d += k; }
  const co = (k) => (k ? sz * 0.64 : sz), r = p.map(([t, k]) => rongChu(c, t, co(k), w) + (k ? 1.5 : 0)), R = r.reduce((a, b) => a + b, 0);
  let X = x - (o.align === 'center' ? R / 2 : o.align === 'right' ? R : 0); c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  p.forEach(([t, k], i) => { dongChu(c, t, X, y + (k === 1 ? sz * 0.2 : k === 2 ? -sz * 0.38 : 0), co(k), { w, color: o.color, vien: o.halo === false ? null : o.haloColor || '#fff' }); X += r[i]; }); c.restore();
}

/* ---------- dụng cụ ---------- */
/** Nhiệt kế đứng: thang v0…v1 từ y1 lên y0. */
export function nhietKe(c, x, y0, y1, v, v0, v1, r = 13, mau = '#D9341E') {
  const Y = (q) => lerp(y1, y0, clamp((q - v0) / (v1 - v0), 0, 1)); c.save();
  rrect(c, x - r, y0 - r, r * 2, y1 - y0 + r * 2.6, r); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#8FA3BA'; c.lineWidth = 2; c.stroke(); oval(c, x, y1 + r * 1.7, r * 1.75, r * 1.75, '#8FA3BA'); oval(c, x, y1 + r * 1.7, r * 1.62, r * 1.62, '#fff');
  oval(c, x, y1 + r * 1.7, r * 1.25, r * 1.25, mau); c.fillStyle = mau; c.fillRect(x - r * 0.45, Y(v), r * 0.9, y1 + r * 1.2 - Y(v)); oval(c, x, Y(v), r * 0.45, r * 0.45, mau);
  c.strokeStyle = '#8FA3BA'; c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k <= 5; k++) { const y = lerp(y1, y0, k / 5); c.moveTo(x + r, y); c.lineTo(x + r + 7, y); } c.stroke(); c.restore();
}
/** Tia nhiệt lượn sóng đi từ (x, y) lên trên (dai > 0) hoặc xuống dưới (dai < 0). */
export function tiaNhiet(c, x, y, dai, t, mau, w = 5, a = 1) {
  const d = Math.sign(dai), L = Math.abs(dai), X = (u) => x + 7 * Math.sin(u / 13 - t * 5); c.save(); c.globalAlpha *= a; c.strokeStyle = mau; c.fillStyle = mau; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let u = 0; u <= L - 16; u += 5) u ? c.lineTo(X(u), y - d * u) : c.moveTo(X(u), y); c.stroke();
  const e = y - d * L; c.beginPath(); c.moveTo(x, e); c.lineTo(x - w * 2.1, e + d * w * 3.6); c.lineTo(x + w * 2.1, e + d * w * 3.6); c.closePath(); c.fill(); c.restore();
}
/** Vỏ sinh vật nhỏ: bốn khoang tròn chồng nhau. */
export function vo(c, x, y, r, a = 1, mau = '#FBEBDD') {
  c.save(); c.globalAlpha *= a; for (const [u, v, q] of [[-0.5, 0.25, 0.55], [0.45, 0.35, 0.62], [0.1, -0.45, 0.72], [0, 0.1, 0.34]]) { oval(c, x + u * r, y + v * r, q * r, q * r, '#B9683E'); oval(c, x + u * r, y + v * r, q * r - 1.8, q * r - 1.8, mau); } c.restore();
}
/** Núi băng: viền trên khung 560 × 640, mực nước tính sao cho phần diện tích chìm bằng ti. */
export const VIEN_BANG = [[168, 236], [182, 168], [206, 128], [236, 52], [262, 76], [280, 104], [304, 66], [330, 88], [362, 140], [392, 168], [414, 236], [466, 282], [486, 356], [456, 430], [402, 498], [352, 566], [298, 618], [246, 566], [196, 500], [132, 446], [98, 366], [108, 290]];
const dienTich = (p) => { let s = 0; p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length]; s += x * v - u * y; }); return Math.abs(s) / 2; };
export function catDuoi(p, y) { const o = []; p.forEach((b, i) => { const a = p[(i + p.length - 1) % p.length], ta = a[1] >= y, tb = b[1] >= y; if (ta !== tb) o.push([a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y]); if (tb) o.push(b); }); return o; }
export function mucNuoc(ti) { let a = 60, b = 600; const S = dienTich(VIEN_BANG); for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (dienTich(catDuoi(VIEN_BANG, m)) / S > ti) a = m; else b = m; } return (a + b) / 2; }
export { doan, F, sac, rn };
