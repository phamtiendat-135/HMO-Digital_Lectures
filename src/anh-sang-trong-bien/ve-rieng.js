// Hàm vẽ riêng của bài Ánh sáng trong biển: sinh vật, tia sáng, đĩa Secchi, đèn lặn, mắt, hộp kết luận, khung đồ thị.
// Màu truyền vào hàm vẽ sinh vật là mảng [r, g, b] trong 0…1 để tính được bóng và vây.
import { C, TAU, clamp, rrect, oval, chu, dayDu, ST } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { css } from './quang-hoc.js';

export const MAU_NANG = '#FFC94A', NAU = '#9A4B00';
/** Hộp kết luận nền cam nhạt, chữ giữa; chỉ ở mức đầy đủ. */
export function hopKet(c, dong, x, y, w, h, o = {}) {
  rrect(c, x, y, w, h, 14); c.fillStyle = '#FFF3E6'; c.fill(); c.strokeStyle = C.orange; c.lineWidth = 2; c.stroke(); if (!dayDu()) return;
  const sz = o.sz || 36, lh = o.lh || sz * 1.25, y0 = y + h / 2 - (dong.length - 1) * lh / 2 + sz * 0.36;
  dong.forEach((s, i) => chu(c, s, x + w / 2, y0 + i * lh, { sz: i && o.sz2 ? o.sz2 : sz, w: 600, align: 'center', color: i && o.sz2 ? C.ink : NAU, halo: false, maxW: w - 30 }));
}
export const the = (c, x, y, w, h, nen = '#F7FAFD') => { rrect(c, x, y, w, h, 14); c.fillStyle = nen; c.fill(); c.strokeStyle = '#D3DEEA'; c.lineWidth = 1.5; c.stroke(); };
export const cung = (c, x, y, r, a0, a1, mau, w = 3) => { c.save(); c.strokeStyle = mau; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a0, a1); c.stroke(); c.restore(); };

/* ---------- Mặt Trời, mắt ---------- */
export function matTroi(c, x, y, r, t) {
  const q = ST.giam ? 0 : Math.sin(t * TAU / 4) * 0.04 * r; c.save(); c.strokeStyle = C.orange; c.lineWidth = Math.max(3, r * 0.1); c.lineCap = 'round'; c.beginPath();
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8; c.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3); c.lineTo(x + Math.cos(a) * (r * 1.62 + q), y + Math.sin(a) * (r * 1.62 + q)); } c.stroke(); c.restore();
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, '#FFE9A6'); g.addColorStop(1, '#FFBE2E'); oval(c, x, y, r, r, C.orange); oval(c, x, y, r - 3, r - 3, g);
}
export function trang(c, x, y, r) { const g = c.createRadialGradient(x, y, r * 0.6, x, y, r * 2.2); g.addColorStop(0, 'rgba(255,250,220,.5)'); g.addColorStop(1, 'rgba(255,250,220,0)'); oval(c, x, y, r * 2.2, r * 2.2, g); oval(c, x, y, r, r, '#FDF7DC'); for (const [u, v, k] of [[-.3, -.25, .2], [.28, .1, .26], [-.12, .42, .15]]) oval(c, x + u * r, y + v * r, k * r, k * r, '#E8DFB8'); }
export function mat(c, x, y, r) { c.save(); oval(c, x, y, r * 1.5, r * 0.9, C.navy); oval(c, x, y, r * 1.5 - 3, r * 0.9 - 3, '#fff'); oval(c, x, y, r * 0.52, r * 0.52, C.ocean); oval(c, x, y, r * 0.25, r * 0.25, '#0A1220'); oval(c, x - r * 0.14, y - r * 0.16, r * 0.1, r * 0.1, '#fff'); c.restore(); }

/* ---------- tia sáng ---------- */
/** Tia lượn sóng theo đường gấp khúc P; t làm sóng chạy theo chiều tia; n: số bước sóng chạy qua trong một giây. */
export function tiaSong(c, P, mau, o = {}) {
  const { w = 4.5, A = 5, bl = 26, t = 0, n = 1, mui = true, a = 1 } = o, d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = d[d.length - 1], T = ST.giam ? 0 : t; if (L < 4) return; c.save(); c.globalAlpha *= a; c.strokeStyle = mau; c.fillStyle = mau; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  let j = 1; const cuoi = mui ? L - w * 2.4 : L;
  for (let s = 0; ; s = Math.min(cuoi, s + 3)) {
    while (j < P.length - 1 && s > d[j]) j++; const u = (s - d[j - 1]) / (d[j] - d[j - 1]), ux = (P[j][0] - P[j - 1][0]) / (d[j] - d[j - 1]), uy = (P[j][1] - P[j - 1][1]) / (d[j] - d[j - 1]);
    const gc = Math.min(1, ...d.slice(1, -1).map((k) => Math.abs(s - k) / 14)), k = A * Math.sin(TAU * (s / bl - T * n)) * Math.min(1, s / 20, Math.max(0, (L - s) / 20)) * gc;
    const x = P[j - 1][0] + ux * u * (d[j] - d[j - 1]) - uy * k, y = P[j - 1][1] + uy * u * (d[j] - d[j - 1]) + ux * k; s ? c.lineTo(x, y) : c.moveTo(x, y); if (s >= cuoi) break;
  }
  c.stroke();
  if (mui) { const p = P[P.length - 1], q = P[P.length - 2], g = Math.atan2(p[1] - q[1], p[0] - q[0]), h = w * 4; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] - h * Math.cos(g - 0.45), p[1] - h * Math.sin(g - 0.45)); c.lineTo(p[0] - h * Math.cos(g + 0.45), p[1] - h * Math.sin(g + 0.45)); c.closePath(); c.fill(); }
  c.restore();
}
/** Dấu bị hấp thụ: vòng tròn gạch chéo. */
export function biGiu(c, x, y, r, mau) { c.save(); c.strokeStyle = mau; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.moveTo(x - r * 0.7, y - r * 0.7); c.lineTo(x + r * 0.7, y + r * 0.7); c.stroke(); c.restore(); }
/** Đốm sáng chạy dọc đoạn thẳng, cách nhau kc px, mỗi giây đi đúng một khoảng kc nên khép vòng theo giây. */
export function domSang(c, x1, y1, x2, y2, kc, r, mau, t, a = 1) {
  const L = Math.hypot(x2 - x1, y2 - y1), T = ST.giam ? 0.5 : t; c.save();
  for (let s = (T % 1) * kc; s < L - 14; s += kc) { c.globalAlpha = a * clamp(s / 20, 0, 1) * clamp((L - 14 - s) / 20, 0, 1); oval(c, x1 + (x2 - x1) * s / L, y1 + (y2 - y1) * s / L, r, r, mau); } c.restore();
}

/* ---------- đĩa Secchi, đèn lặn ---------- */
export function diaSecchi(c, x, y, rx, a = 1, mau = [1, 1, 1]) {
  const ry = rx * 0.26; c.save(); c.globalAlpha *= a; oval(c, x, y + 3, rx, ry, css(mau.map((k) => k * 0.55))); oval(c, x, y, rx, ry, css(mau)); c.fillStyle = 'rgba(18,28,44,.9)';
  for (const k of [0, 1]) { c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, rx * 0.97, ry * 0.97, 0, k * Math.PI, k * Math.PI + Math.PI / 2); c.closePath(); c.fill(); } c.restore();
}
/** Đèn cầm tay quay sang trái, miệng đèn ở (x, y). */
export function den(c, x, y, k = 1, sang = true) {
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#D9A400'; c.strokeStyle = '#5C4600'; c.lineWidth = 2; rrect(c, 26, -15, 74, 30, 7); c.fill(); c.stroke(); c.fillStyle = '#33404F'; c.beginPath(); c.moveTo(0, -26); c.lineTo(28, -17); c.lineTo(28, 17); c.lineTo(0, 26); c.closePath(); c.fill();
  oval(c, 0, 0, 7, 26, sang ? '#FFF8D8' : '#8796A8'); c.fillStyle = '#33404F'; rrect(c, 54, 14, 16, 30, 5); c.fill(); c.restore();
}

/* ---------- sinh vật ---------- */
const nhan = (m, k, b = 0) => m.map((v) => clamp(v * k + b, 0, 1));
/** Đường cong kín từ danh sách điểm: điểm đầu, rồi từng bộ ba điểm của đường Bézier bậc ba; đuôi lệch theo vay. */
function duong(c, P, f) { c.beginPath(); c.moveTo(...f(P[0])); for (let i = 1; i < P.length; i += 3) c.bezierCurveTo(...f(P[i]), ...f(P[i + 1]), ...f(P[i + 2])); c.closePath(); }
/** Cá nhìn ngang: (x, y) tâm thân, s nửa chiều dài thân, huong 1 quay sang phải; kieu 'hong' thân cao, 'dai' thân thuôn; vay: góc quẫy đuôi (−1…1). */
export function ca(c, x, y, s, mau, huong = 1, o = {}) {
  const { kieu = 'hong', sang = 1.18, toi = 0.72, coMat = true, vay = 0, a = 1 } = o, b = kieu === 'hong' ? 0.40 : 0.27, v = o.vay2 || nhan(mau, toi);
  const f = (p) => { const k = p[0] < -0.3 ? (-0.3 - p[0]) : 0; return [p[0] + k * 0.10 * Math.abs(vay), p[1] + k * k * 0.16 * vay]; };
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(huong * s, s);
  c.fillStyle = css(v);
  duong(c, [[-.80, 0], [-1.05, -.10], [-1.25, -.38], [-1.48, -.46], [-1.36, -.20], [-1.34, -.08], [-1.26, 0], [-1.34, .08], [-1.36, .20], [-1.48, .46], [-1.25, .38], [-1.05, .10], [-.80, 0]], f); c.fill();
  duong(c, [[.42, -b * .86], [.25, -b * 1.75], [-.05, -b * 1.72], [-.20, -b * 1.40], [-.38, -b * 1.28], [-.52, -b * 1.15], [-.66, -b * .42], [-.30, -b * .70], [0, -b * .9], [.42, -b * .86]], f); c.fill();
  duong(c, [[-.12, b * .84], [-.20, b * 1.25], [-.38, b * 1.38], [-.50, b * 1.30], [-.46, b], [-.48, b * .8], [-.55, b * .5], [-.40, b * .6], [-.25, b * .7], [-.12, b * .84]], f); c.fill();
  const than = [[1, .02], [.90, -b * .45], [.62, -b * 1.02], [.22, -b * 1.04], [-.22, -b * 1.04], [-.62, -b * .40], [-.90, -.055], [-.94, -.02], [-.94, .03], [-.90, .06], [-.62, b * .42], [-.22, b], [.22, b * 1.02], [.62, b], [.90, b * .55], [1, .02]];
  duong(c, than, f); c.fillStyle = css(mau); c.fill(); c.save(); c.clip(); oval(c, .05, b * .95, .85, b * .475, css(nhan(mau, sang, .05), .75)); c.restore();
  c.strokeStyle = css(nhan(mau, toi * .8)); c.lineWidth = Math.max(.028, 1.2 / s); c.beginPath(); c.ellipse(.50, 0, .11, b * .72, 0, Math.PI * .58, Math.PI * 1.42); c.stroke();
  c.fillStyle = css(v); duong(c, [[.34, b * .10], [.20, b * .10], [.02, b * .42], [-.02, b * .72], [.14, b * .66], [.28, b * .44], [.34, b * .10]], f); c.fill();
  if (coMat) { oval(c, .74, -b * .22, .072, .072, o.trangMat ? css(o.trangMat) : '#F5F1E0'); oval(c, .75, -b * .22, .042, .042, '#0A1220'); }
  c.restore();
}
export function sua(c, x, y, s, mau, t, a = .85) {
  const q = ST.giam ? 0 : Math.sin(t * TAU / 3) * 0.06; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * (1 + q), s * (1 - q)); c.fillStyle = mau; c.strokeStyle = mau; c.lineCap = 'round';
  c.beginPath(); c.arc(0, 0, 1, Math.PI, TAU); for (let i = 0; i <= 24; i++) c.lineTo(1 - i / 12, .09 * Math.sin(i / 24 * Math.PI * 6)); c.closePath(); c.globalAlpha *= .8; c.fill(); c.lineWidth = .055;
  for (let k = 0; k < 6; k++) { const dx = -.66 + k * .264, L = 1.5 + .25 * Math.cos(k * 2.1); c.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, px = dx + .10 * Math.sin(u * 7 + k - (ST.giam ? 0 : t * TAU / 3)) * u, py = .05 + u * L; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
  c.restore();
}
/** Cá đèn lồng: thân bạc, hàng đốm phát sáng dọc bụng; sang: đốm đang phát sáng. */
export function caDen(c, x, y, s, huong = -1, o = {}) {
  ca(c, x, y, s, o.mau || [.56, .64, .72], huong, { kieu: 'dai', sang: 1.3, vay: o.vay || 0, a: o.a });
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; for (let k = 0; k < 7; k++) { const u = .45 - k * .19, r = s * .05, X = x + huong * s * u, Y = y + s * .20 * (1 - .35 * Math.abs(u)); if (o.sang) oval(c, X, Y, r * 2.6, r * 2.6, 'rgba(143,243,255,.22)'); oval(c, X, Y, r, r, o.sang ? '#8FF3FF' : '#D8E6EE'); } c.restore();
}
/** Cá cần câu: mồi phát sáng ở đầu cần, sáng mờ theo t. */
export function canCau(c, x, y, s, huong, t, vay = 0) {
  const m = [.30, .25, .29]; ca(c, x, y, s, m, huong, { coMat: false, sang: 1.25, vay }); oval(c, x + huong * s * .66, y - s * .12, s * .06, s * .06, '#E8E2C8'); oval(c, x + huong * s * .67, y - s * .12, s * .025, s * .025, '#0A1220');
  const X = (u) => x + huong * s * u, Y = (v) => y + s * v; c.fillStyle = '#140F14'; c.beginPath(); c.moveTo(X(1), Y(0)); c.lineTo(X(.55), Y(.10)); c.lineTo(X(.95), Y(.26)); c.closePath(); c.fill(); c.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(X(.95 - .09 * k), Y(.02)); c.lineTo(X(.91 - .09 * k), Y(.02)); c.lineTo(X(.93 - .09 * k), Y(.11)); c.closePath(); c.fill(); }
  c.strokeStyle = css(m); c.lineWidth = s / 20; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24; c.lineTo(X(.45 + .75 * u), Y(-.36 - .52 * Math.sin(u * 2.6))); } c.stroke();
  const mx = X(1.2), my = Y(-.36 - .52 * Math.sin(2.6)), k = ST.giam ? 1 : .85 + .15 * Math.sin(t * TAU / 2); for (const [r, al] of [[.42, .10], [.26, .20], [.14, .45], [.075, 1]]) oval(c, mx, my, s * r * k, s * r * k, `rgba(155,246,255,${al})`);
}
/** Tảo đơn bào: hạt lục có viền. */
export function tao(c, x, y, g, k = 1, a = 1) { c.save(); c.globalAlpha *= a; oval(c, x, y, 5.6 * k, 3.9 * k, '#0E6B3A', g); oval(c, x, y, 4.7 * k, 3 * k, '#2DB86B', g); c.restore(); }
