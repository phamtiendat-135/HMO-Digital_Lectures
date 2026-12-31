// Mặt cắt dọc khí quyển theo kinh hướng: hàm dòng khối lượng, gió vĩ hướng, hạt khí chạy theo vòng hoàn lưu.
import { W, C, M, TOP, SRC_Y, ST, ng, vn, clamp, lerp, prog, ep, ease, fade, loiDan, giai8, duongMuc, mauGio, chu, nhanHop, nhanThang, muiTen, dongChu, oval, rrect, dayDu, coChu, toiGian, TAU, gieo, F, viDo, huongTu } from './nen.js';
import { PSI, B_PSI, U_MC, B_U, MUC_PSI, MUC_U } from './dl-mat-cat.js';
import { V_XD1, V_XD7 } from './dl-xich-dao.js';
import { hang, VI, ranhGioi, boTG, gioTG } from './thegioi.js';
import { quaCau, chieu } from './cau.js';
import { may, veBanDo, nenBanDo, veGio, luoiVi, haiQuanDao, trongKhung } from './nen.js';
import { THANG } from './ten-thang.js';
const psi = giai8(PSI, B_PSI), uz = giai8(U_MC, B_U), NP = 13, NB = 61;
const chiSo = (th) => (th == null ? 12 : th - 1);
/** Hàm dòng tại (vĩ độ, hPa), 10^10 kg/s; mực đỉnh = 0. */
export function hamDong(th, b, p) {
  const m = chiSo(th) * NP * NB, x = clamp((b + 90) / 3, 0, NB - 1.001), i = Math.floor(x), f = x - i; let k = 0; while (k < NP - 1 && MUC_PSI[k + 1] < p) k++; // tầng k giữa MUC_PSI[k] và [k+1]
  const lay = (q) => (q === 0 ? 0 : psi[m + (q - 1) * NB + i] * (1 - f) + psi[m + (q - 1) * NB + i + 1] * f), w = clamp((p - MUC_PSI[k]) / (MUC_PSI[k + 1] - MUC_PSI[k]), 0, 1); return lay(k) * (1 - w) + lay(k + 1) * w;
}
export const gioTang = (th, muc, j) => uz[(chiSo(th) * NP + MUC_U.indexOf(muc)) * NB + j];
/* ---------- khung mặt cắt ---------- */
export const K0 = { x: 96, y: TOP + 66, w: 1300, h: 470 };
const Z = (p) => Math.log(1012 / p) / Math.log(1012 / 100);
// Trục ngang theo sin vĩ độ: khoảng cách trên hình tỉ lệ với diện tích thật của dải vĩ độ, vùng nhiệt đới rộng ra.
const SIN = (b) => Math.sin((b * Math.PI) / 180), VT = (u) => (Math.asin(clamp(2 * u - 1, -1, 1)) * 180) / Math.PI;
const X = (k, b) => k.x + ((SIN(b) + 1) / 2) * k.w, Y = (k, p) => k.y + k.h * (1 - Z(p)), Pn = (k, y) => 1012 * Math.pow(100 / 1012, 1 - (y - k.y) / k.h);
const nhoLuoi = new Map();
/** Hàm dòng nội suy sẵn trên lưới điểm ảnh 91 × 34 của khung, kèm đường mức. */
function luoi(th) {
  if (nhoLuoi.has(th)) return nhoLuoi.get(th); const nx = 91, ny = 34, a = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) a[j * nx + i] = hamDong(th, VT(i / (nx - 1)), Pn({ y: 0, h: 1 }, j / (ny - 1)));
  const f = (i, j) => a[j * nx + i], ds = []; for (const q of [-24, -20, -16, -12, -8, -4, -1.5, 1.5, 4, 8, 12, 16, 20, 24]) ds.push([q, duongMuc(f, nx, ny, q)]);
  let anh = document.createElement('canvas'); anh.width = nx; anh.height = ny; const g = anh.getContext('2d'); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = f(i, j), u = clamp(Math.sqrt(Math.abs(v)) / 5, 0, 1); g.fillStyle = v > 0 ? `rgba(14,124,116,${u * 0.62})` : `rgba(122,79,176,${u * 0.58})`; g.fillRect(i, j, 1, 1); }
  const o = { a, nx, ny, ds, anh }; if (nhoLuoi.size > 14) nhoLuoi.clear(); nhoLuoi.set(th, o); return o;
}
const HAT_MC = () => gieo('mc', 900, [0, 0.02, 1, 0.98]);
/** Mặt cắt: nền tím và xanh lục theo chiều quay, đường mức, hạt khí. a: độ đục; hat: có hạt hay không; vung: [vĩ từ, vĩ tới] chỉ cho hạt trong khoảng đó. */
export function matCat(c, k, th, t, o = {}) {
  const L = luoi(th), D = o.map; c.save(); if (!D) { c.beginPath(); c.rect(k.x, k.y, k.w, k.h); c.clip(); } const g = c.createLinearGradient(0, k.y, 0, k.y + k.h); g.addColorStop(0, '#E9F0F8'); g.addColorStop(1, '#FAFCFE'); c.fillStyle = g; if (!D) c.fillRect(k.x, k.y, k.w, k.h);
  c.save(); c.globalAlpha = o.a == null ? 1 : o.a; c.imageSmoothingEnabled = true; const cx = k.w / (L.nx - 1), cy = k.h / (L.ny - 1); const P = D || ((x, y) => [k.x + x * cx, k.y + y * cy]);
  if (!D) c.drawImage(L.anh, k.x - cx / 2, k.y - cy / 2, k.w + cx, k.h + cy);
  else for (let i = 0; i < L.nx - 1; i += 1) for (let j = 0; j < L.ny - 1; j += 3) { const j2 = Math.min(L.ny - 1, j + 3), v = L.a[Math.min(L.ny - 1, j + 1) * L.nx + i], u = clamp(Math.sqrt(Math.abs(v)) / 5, 0, 1), m = v > 0 ? [14, 124, 116] : [122, 79, 176], q = i < 4 ? [221, 227, 234] : m.map((z) => Math.round(lerp(246, z, u * 0.6))); c.fillStyle = c.strokeStyle = `rgb(${q.join(',')})`; c.lineWidth = 1; c.beginPath(); c.moveTo(...P(i, j)); c.lineTo(...P(i + 1, j)); c.lineTo(...P(i + 1, j2)); c.lineTo(...P(i, j2)); c.closePath(); c.fill(); c.stroke(); }
  for (const [q, s] of L.ds) { c.strokeStyle = q > 0 ? '#0B5F5988' : '#5C379288'; c.lineWidth = Math.abs(q) % 8 === 0 ? 2.6 : 1.5; c.beginPath(); for (const [x1, y1, x2, y2] of s) { c.moveTo(...P(x1, y1)); c.lineTo(...P(x2, y2)); } c.stroke(); } c.restore();
  if (o.hat !== false) { // hạt đi dọc đường mức: vận tốc điểm ảnh = (∂ψ/∂y, −∂ψ/∂x), nhanh chậm theo độ mạnh thật
    const he = o.he || 400, A = (x, y) => { const u = clamp(x, 0, L.nx - 1.001), v = clamp(y, 0, L.ny - 1.001), i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, B = j * L.nx + i; return L.a[B] * (1 - p) * (1 - q) + L.a[B + 1] * p * (1 - q) + L.a[B + L.nx] * (1 - p) * q + L.a[B + L.nx + 1] * p * q; };
    const td = ST.giam ? 1.9 : t, dt = 0.08, nd = 11, e = 0.7; const lop = { x: [], t: [] };
    let dem = 0; for (const h of HAT_MC()) { if (D && ++dem % 3) continue; let x = h.l * (L.nx - 1), y = h.b * (L.ny - 1); const b0 = VT(x / (L.nx - 1)); if (b0 < -66 || (o.vung && (b0 < o.vung[0] || b0 > o.vung[1]))) continue; const T = h.T * 1.35, ph = (td / T + h.p) % 1, n = Math.floor((ph * T) / dt); if (Math.abs(A(x, y)) < 0.35) continue; const p = []; let duong = A(x, y) > 0;
      for (let i = 0; i <= n; i++) { const sx = (A(x, y + e) - A(x, y - e)) / (2 * e * cy), sy = -(A(x + e, y) - A(x - e, y)) / (2 * e * cx); if (i >= n - nd) p.push(...P(x, y)); const mx = x + (sx * he * dt) / 2 / cx, my = y + (sy * he * dt) / 2 / cy; const s2 = (A(mx, my + e) - A(mx, my - e)) / (2 * e * cy), s3 = -(A(mx + e, my) - A(mx - e, my)) / (2 * e * cx); x += (s2 * he * dt) / cx; y += (s3 * he * dt) / cy; }
      lop[duong ? 'x' : 't'].push([p, Math.min(1, ph * 5, (1 - ph) * 5)]); }
    for (const [kk, mau] of [['x', '#0B5F59'], ['t', '#5C3792']]) for (const [p, al] of lop[kk]) { if (al < 0.1) continue; c.globalAlpha = al * 0.55 * (o.a == null ? 1 : o.a); c.strokeStyle = c.fillStyle = mau; c.lineWidth = 2.6; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); c.globalAlpha = al * (o.a == null ? 1 : o.a); oval(c, p.at(-2), p.at(-1), D ? 2.6 : 3.6, D ? 2.6 : 3.6, mau); } }
  if (D) { c.restore(); return; }
  c.globalAlpha = 0.9; c.fillStyle = '#DDE3EA'; c.fillRect(k.x, k.y, X(k, -66) - k.x, k.h); c.globalAlpha = 1; c.restore();
  c.strokeStyle = '#33485F'; c.lineWidth = 2; c.strokeRect(k.x, k.y, k.w, k.h);
  if (dayDu()) { for (const p of [200, 500, 850]) { const y = Y(k, p); dongChu(c, String(p), k.x - 10, y + 10, 30, { align: 'right', color: C.slate }); c.fillStyle = '#33485F'; c.fillRect(k.x - 6, y - 1, 6, 2); } dongChu(c, 'hPa', k.x - 10, k.y + 26, 30, { align: 'right', color: C.slate });
    c.save(); c.translate((k.x + X(k, -66)) / 2 + 11, k.y + k.h / 2); c.rotate(-Math.PI / 2); dongChu(c, ng('Nam Cực', 'Antarctica'), 0, 0, 30, { align: 'center', color: '#5D6B7B' }); c.restore(); }
}
/** Dải gió đông tây sát mặt đất ngay dưới mặt cắt. */
export function daiGio(c, k, y, h, th, o = {}) {
  const a = hang('u', th), gi = y + h / 2, m = (h / 2 - 6) / 7.6; c.fillStyle = '#F7FAFD'; c.fillRect(k.x, y, k.w, h); 
  for (let j = 1; j < 120; j++) { const xa = X(k, VI[j] - 0.75), bw = X(k, VI[j] + 0.75) - xa; c.fillStyle = mauGio(a[j]); c.globalAlpha = 0.88 * (o.a == null ? 1 : o.a); const d = a[j] * m; c.fillRect(xa + 0.6, Math.min(gi, gi - d), Math.max(0.6, bw - 1.2), Math.abs(d)); } c.globalAlpha = 1;
  c.strokeStyle = C.navy; c.lineWidth = 2; c.beginPath(); c.moveTo(k.x, gi); c.lineTo(k.x + k.w, gi); c.stroke(); c.strokeStyle = '#33485F'; c.strokeRect(k.x, y, k.w, h);
  if (dayDu()) { dongChu(c, ng('Tây', 'W'), k.x - 10, y + 34, 30, { w: 700, align: 'right', color: '#B34F00' }); dongChu(c, ng('Đông', 'E'), k.x - 10, y + h - 10, 30, { w: 700, align: 'right', color: M.dong }); }
}
export function daiMua(c, k, y, h, th) {
  const a = hang('r', th), m = (h - 6) / 9.4; c.fillStyle = '#F7FAFD'; c.fillRect(k.x, y, k.w, h); c.beginPath(); c.moveTo(k.x, y + h); for (let j = 0; j < 121; j++) c.lineTo(X(k, VI[j]), y + h - a[j] * m); c.lineTo(k.x + k.w, y + h); c.closePath(); c.fillStyle = '#3F98CC'; c.fill(); c.strokeStyle = '#33485F'; c.lineWidth = 2; c.strokeRect(k.x, y, k.w, h);
  if (dayDu()) dongChu(c, ng('Mưa', 'Rain'), k.x - 10, y + h / 2 + 12, 30, { w: 700, align: 'right', color: '#1E63B5' });
}
export function trucVi(c, k, y) { for (const b of [-60, -30, 0, 30, 60]) { const x = X(k, b); c.fillStyle = '#33485F'; c.fillRect(x - 1, y, 2, 9); if (coChu()) dongChu(c, b === 0 ? ng('Xích đạo', 'Equator') : viDo(b), x, y + 40, 32, { align: 'center', color: C.navy, w: b === 0 ? 700 : 400 }); } }
const vienDoc = (c, k, b, y1, mau = '#33485F') => { const x = X(k, b); c.save(); c.strokeStyle = mau; c.lineWidth = 2.5; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(x, k.y); c.lineTo(x, y1); c.stroke(); c.restore(); };
const nenTrang = (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, TOP, W, SRC_Y - TOP); };
export const cucTri = (th, b0, b1, dau) => { const m = chiSo(th) * NP * NB; let v = 0, vi = 0; for (let k = 0; k < NP; k++) for (let i = 0; i < NB; i++) { const b = -90 + 3 * i, q = psi[m + k * NB + i]; if (b >= b0 && b <= b1 && q * dau > v) { v = q * dau; vi = b; } } return [v, vi]; };

/** Cả năm: vòng Hadley, Ferrel và gió sát mặt đất. 30 s. */
export function canhCaNam(c, t) {
  nenTrang(c); const k = { ...K0, y: TOP + 142, h: 416 }, yg = k.y + k.h + 14, hg = 132; const vung = t < 8 ? [-34, 34] : null;
  matCat(c, k, null, t, { vung, a: ep(t, 0, 1) }); const a3 = ep(t, 17, 18.5); if (a3 > 0) { c.save(); c.globalAlpha = a3; daiGio(c, k, yg, hg, null); c.restore(); } trucVi(c, k, a3 > 0 ? yg + hg : k.y + k.h);
  const nh = (s, b, p, mau, a, o = {}) => chu(c, s, X(k, b), Y(k, p), { sz: 40, w: 700, color: mau, align: 'center', a, ...o });
  nh(ng('Vòng Hadley', 'Hadley cell'), 15, 330, '#0B5F59', ep(t, 1.5, 2.5), { chinh: true, szTG: 60 }); nh(ng('Vòng Hadley', 'Hadley cell'), -15, 330, '#5C3792', ep(t, 1.5, 2.5)); nh(ng('80 triệu tấn/s', '80 Mt/s'), 15, 420, '#0B5F59', ep(t, 4, 5), { sz: 34 }); nh(ng('120 triệu tấn/s', '120 Mt/s'), -15, 420, '#5C3792', ep(t, 4, 5), { sz: 34 });
  nh(ng('Vòng Ferrel', 'Ferrel cell'), 47, 330, '#5C3792', ep(t, 8.5, 9.5)); nh(ng('Vòng Ferrel', 'Ferrel cell'), -45.5, 330, '#0B5F59', ep(t, 8.5, 9.5)); nh(ng('30 triệu tấn/s', '30 Mt/s'), 47, 420, '#5C3792', ep(t, 10.5, 11.5), { sz: 34 }); nh(ng('40 triệu tấn/s', '40 Mt/s'), -45.5, 420, '#0B5F59', ep(t, 10.5, 11.5), { sz: 34 });
  if (t > 13) nh(ng('Vòng cực', 'Polar cell'), 89, 250, '#3C4856', ep(t, 13, 14), { sz: 34, align: 'right' });
  if (a3 > 0) { const r = ranhGioi(null); for (const b of [r.b, r.n]) { c.save(); c.globalAlpha = a3; vienDoc(c, k, b, yg + hg); c.restore(); }
    const g = (s, b, d, mau) => chu(c, s, X(k, b), yg + (d > 0 ? 40 : hg - 14), { sz: 32, w: 700, color: mau, align: 'center', a: ep(t, 19, 20) }); g(ng('Tín phong', 'Trades'), 14, 1, M.dong); g(ng('Tín phong', 'Trades'), -14, 1, M.dong); g(ng('Gió Tây ôn đới', 'Westerlies'), 49, -1, '#B34F00'); g(ng('Gió Tây ôn đới', 'Westerlies'), -49, -1, '#B34F00'); }
  loiDan(c, t, [[0.6, 8, ng('Trung bình năm: khí bốc lên gần xích đạo, hạ xuống quanh 30° ở hai bên.', 'Annual mean: air rises near the equator and sinks near 30° in both hemispheres.')],
    [8, 13, ng('Vòng Ferrel quay ngược chiều và yếu hơn vòng Hadley gần ba lần.', 'The Ferrel cell turns the other way and is almost three times weaker.')],
    [13, 17, ng('Vòng cực rất yếu. Ở Bắc bán cầu chỉ khoảng 6 triệu tấn mỗi giây.', 'The polar cell is very weak: about 6 Mt per second in the north.')],
    [17, 24, ng('Nhánh sát mặt đất của vòng Hadley chính là tín phong.', 'The surface branch of the Hadley cell is the trade wind.')],
    [24, 30, ng('Dưới vòng Ferrel là gió Tây ôn đới. Hai đới đổi nhau ở 31,1°N và 32,2°S.', 'Below the Ferrel cell are the westerlies. The belts meet at 31.1°N and 32.2°S.')]], { rong: 1340, y: TOP + 14 });
}
const tron10 = (v) => vn(Math.round(v) * 10);
/** Kéo tháng: vòng Hadley của nửa mùa đông mạnh lên, dải mưa đi theo. */
export function canhThang(c, t, dk) {
  const th = dk.thang || 7; nenTrang(c); const k = { ...K0, y: TOP + 84, h: 436 }, y1 = k.y + k.h + 12, h1 = 120, y2 = y1 + h1 + 10, h2 = 96; matCat(c, k, th, t); daiGio(c, k, y1, h1, th); daiMua(c, k, y2, h2, th); trucVi(c, k, y2 + h2);
  nhanThang(c, THANG(th), W - 24, TOP + 8, { align: 'right' }); const [vb, bb] = cucTri(th, -30, 34, 1), [vn1, bn] = cucTri(th, -34, 30, -1);
  const lon = vb > vn1 ? [vb, bb, '#0B5F59'] : [vn1, bn, '#5C3792']; chu(c, ng(`Vòng Hadley chính: khoảng ${tron10(lon[0])} triệu tấn khí mỗi giây`, `Main Hadley cell: about ${tron10(lon[0])} Mt per second`), k.x, TOP + 58, { sz: 40, w: 700, color: lon[2] });
  if (toiGian()) chu(c, tron10(lon[0]) + ng(' triệu tấn/giây', ' Mt/s'), k.x, TOP + 66, { chinh: true, szTG: 60, w: 700, color: lon[2] });
  muiTen(c, X(k, lon[1]) - (lon[2] === '#0B5F59' ? 130 : -130), Y(k, 185), X(k, lon[1]) + (lon[2] === '#0B5F59' ? 130 : -130), Y(k, 185), { w: 12, head: 40, color: lon[2] }); muiTen(c, X(k, lon[1]) + (lon[2] === '#0B5F59' ? 130 : -130), Y(k, 925), X(k, lon[1]) - (lon[2] === '#0B5F59' ? 130 : -130), Y(k, 925), { w: 12, head: 40, color: lon[2] });
}
export { X as xMC, Y as yMC, THANG };

/** Cắt dọc khí quyển rồi trải phẳng. 20 s. */
export function canhCat(c, t) {
  const nen = c.createLinearGradient(0, TOP, 0, SRC_Y); nen.addColorStop(0, '#F3F8FC'); nen.addColorStop(1, '#E3EEF7'); c.fillStyle = nen; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const u = ep(t, 8, 13), g = { x: 860, y: 590, R: 236, l0: 195 }, k = { ...K0, y: TOP + 168, h: 560 }, L = { nx: 91, ny: 34 }, cao = lerp(92, k.h, u), hien = ep(t, 3, 5);
  c.save(); c.globalAlpha = 1 - ep(t, 8, 10.5); if (c.globalAlpha > 0.01) quaCau(c, g, { vi: [0, 30, -30, 60, -60] }); c.restore();
  // đường giữa: ở quả cầu là mép trái, khi trải phẳng là trục ngang
  const N = 90, Q = [], bs = Array.from({ length: N + 1 }, (_, i) => VT(i / N)), gocTai = (b) => ((b - 90) * Math.PI) / 180 * (1 - u), v = (b) => lerp(g.R, (k.w / 2) * Math.cos((b * Math.PI) / 180), u); const tich = (b1) => { const n = 24; let x = 0, y = 0; for (let i = 0; i < n; i++) { const b = (b1 * (i + 0.5)) / n, d = ((b1 / n) * Math.PI) / 180; x += Math.cos(gocTai(b)) * v(b) * d; y += Math.sin(gocTai(b)) * v(b) * d; } return [x, y]; };
  const P0 = [lerp(g.x - g.R - 4, X(k, 0), u), lerp(g.y, k.y + k.h, u)]; for (const b of bs) { const q = tich(b), a = gocTai(b) - Math.PI / 2; Q.push([P0[0] + q[0], P0[1] + q[1], Math.cos(a), Math.sin(a)]); }
  const map = (x, y) => { const i = clamp(Math.floor(x), 0, N - 1), f = x - i, p = Q[i], q = Q[i + 1], h = (1 - y / (L.ny - 1)) * cao; return [lerp(p[0], q[0], f) + lerp(p[2], q[2], f) * h, lerp(p[1], q[1], f) + lerp(p[3], q[3], f) * h]; };
  if (u < 1) { matCat(c, k, null, t, { map, a: hien, hat: u < 0.02 || u > 0.9 ? true : false }); c.save(); c.globalAlpha = hien; c.strokeStyle = '#33485F'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= N; i++) { const p = map(i, L.ny - 1); i ? c.lineTo(...p) : c.moveTo(...p); } for (let i = N; i >= 0; i--) c.lineTo(...map(i, 0)); c.closePath(); c.stroke(); c.restore();
    if (hien > 0) for (const b of [60, 30, 0, -30, -60]) { const i = ((SIN(b) + 1) / 2) * N, p = map(i, L.ny - 1), q = map(i, -4); chu(c, b === 0 ? ng('Xích đạo', 'Equator') : viDo(b), lerp(q[0], p[0], u) - 14 * (1 - u), lerp(q[1] + 11, p[1] + 42, u), { sz: 32, color: C.navy, w: b === 0 ? 700 : 400, align: u < 0.5 ? 'right' : 'center', a: hien }); } }
  else { matCat(c, k, null, t); trucVi(c, k, k.y + k.h); }
  const nx = ep(t, 15, 16); muiTen(c, 1010, 0, 1010, 0, {}); if (nx > 0 && dayDu()) { nhanHop(c, ng('Khí đi lên, nhiều mưa', 'Rising air, much rain'), X(k, 5), k.y + 92, { align: 'center', sz: 34, w: 700, color: C.navy, a: nx }); for (const b of [33, -36]) nhanHop(c, ng('Khí đi xuống, khô', 'Sinking air, dry'), X(k, b), k.y + 170, { align: 'center', sz: 34, w: 700, color: '#9A4A00', a: nx }); }
  loiDan(c, t, [[0.4, 8, ng('Cắt khí quyển dọc từ cực Bắc tới cực Nam. Độ cao vẽ phóng đại khoảng 150 lần.', 'Slice the atmosphere from pole to pole. Height is drawn about 150 times too large.')],
    [8, 14, ng('Trải lát cắt ra: Nam Cực ở bên trái, Bắc Cực ở bên phải, đỉnh hình ở khoảng 16 km.', 'Unroll it: South Pole on the left, North Pole on the right, about 16 km high.')],
    [14, 20, ng('Màu lục: vòng quay theo chiều kim đồng hồ. Màu tím: vòng quay ngược lại.', 'Green cells turn clockwise, purple cells the other way.')]], { rong: 1340, y: TOP + 14 });
}
const OM = 7.2921e-5, AE = 6.371e6, uBT = (b) => (OM * AE * Math.sin((b * Math.PI) / 180) ** 2) / Math.cos((b * Math.PI) / 180);
/** Vì sao vòng Hadley dừng ở khoảng 30°: bảo toàn động lượng góc. 28 s. */
export function canhDongLuong(c, t) {
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP); const b = 30 * ep(t, 6.5, 15), g = { x: 306, y: 604, R: 250, l0: 105 }, u = uBT(b);
  quaCau(c, g, { vi: [0, 30, -30] }); const r = g.R + 34, y = g.y - r * Math.sin((b * Math.PI) / 180), rx = r * Math.cos((b * Math.PI) / 180);
  c.save(); c.strokeStyle = '#E36A0066'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(g.x - rx, y); c.lineTo(g.x + rx, y); c.stroke(); c.restore();
  // quãng đường góc đã đi so với mặt đất: tích phân u / (a cos φ), phóng nhanh cho dễ thấy
  let goc = 0; { const n = 40, d = t / n; for (let i = 0; i < n; i++) { const bb = 30 * ep((i + 0.5) * d, 6.5, 15); goc += (uBT(bb) / Math.cos((bb * Math.PI) / 180)) * d; } goc *= 0.45; }
  for (let i = 0; i < 12; i++) { const a = ((i * 30 + (ST.giam ? 0 : goc)) % 360) - 180; if (Math.abs(a) > 90) continue; const x = g.x + rx * Math.sin((a * Math.PI) / 180), co = Math.cos((a * Math.PI) / 180); oval(c, x, y, 5 + 6 * co, 5 + 6 * co, '#fff'); oval(c, x, y, 3 + 6 * co, 3 + 6 * co, '#B34F00'); if (u > 6) muiTen(c, x, y, x + clamp(u * 0.62, 0, 90) * co, y, { w: 6, head: 20, color: M.tay }); }
  chu(c, viDo(Math.round(b)), toiGian() ? 756 : g.x + rx + 24, toiGian() ? y - 34 : y + 14, { align: toiGian() ? 'right' : 'left', sz: 40, w: 700, color: '#B34F00', chinh: true, szTG: 60 });
  // đồ thị
  const X0 = 770, X1 = 1400, Y0 = 862, Y1 = 312, xx = (q) => X0 + (q / 40) * (X1 - X0), yy = (q) => Y0 - (q / 160) * (Y0 - Y1); c.fillStyle = '#fff'; c.fillRect(X0, Y1, X1 - X0, Y0 - Y1); c.strokeStyle = '#D5DFEA'; c.lineWidth = 1.5; for (const q of [40, 80, 120, 160]) { c.beginPath(); c.moveTo(X0, yy(q)); c.lineTo(X1, yy(q)); c.stroke(); if (dayDu()) dongChu(c, String(q), X0 - 12, yy(q) + 11, 30, { align: 'right', color: C.slate }); } for (const q of [0, 10, 20, 30, 40]) { c.beginPath(); c.moveTo(xx(q), Y0); c.lineTo(xx(q), Y1); c.stroke(); if (dayDu()) dongChu(c, viDo(q), xx(q), Y0 + 38, 30, { align: 'center', color: C.slate }); }
  c.strokeStyle = C.navy; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X0, Y1); c.lineTo(X0, Y0); c.lineTo(X1, Y0); c.stroke(); if (dayDu()) dongChu(c, ng('Tốc độ gió tây trên cao, m/s', 'Upper westerly wind, m/s'), X0, Y1 - 22, 32, { w: 600, color: C.navy });
  c.save(); c.beginPath(); c.rect(X0, Y1, X1 - X0, Y0 - Y1); c.clip(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = M.tay; c.lineWidth = 6; c.beginPath(); for (let q = 0; q <= Math.max(0.01, b); q += 0.25) q ? c.lineTo(xx(q), yy(uBT(q))) : c.moveTo(xx(0), yy(0)); c.stroke(); const that = ep(t, 15.5, 17.5); if (that > 0) { c.strokeStyle = C.navy; c.lineWidth = 6; c.beginPath(); for (let j = 30; j <= 30 + 13.33 * that; j++) { const p = [xx(-90 + 3 * j), yy(Math.max(0, gioTang(1, 200, j)))]; j === 30 ? c.moveTo(...p) : c.lineTo(...p); } c.stroke(); } c.restore();
  oval(c, xx(b), yy(u), 13, 13, '#fff'); oval(c, xx(b), yy(u), 9, 9, M.tay); if (b > 3) chu(c, vn(u) + ' m/s', xx(b) - 20, yy(u) - 14, { sz: 40, w: 700, color: '#B34F00', align: 'right', chinh: true, szTG: 60 });
  if (that > 0) { const j30 = gioTang(1, 200, 40); chu(c, ng('Đo được, tháng 1: ', 'Observed, January: ') + vn(j30) + ' m/s', xx(39.4), yy(9), { sz: 32, w: 700, color: C.navy, align: 'right', a: that }); for (const [i, s1] of ng(['Nếu động lượng góc', 'giữ nguyên'], ['If angular', 'momentum is kept']).entries()) chu(c, s1, xx(21.5), yy(104) + i * 38, { sz: 32, w: 600, color: '#B34F00', align: 'right', a: that }); }
  loiDan(c, t, [[0.4, 6.5, ng('Một vành khí trên cao ở xích đạo quay cùng Trái Đất, khoảng 465 m/s.', 'A ring of air above the equator spins with the Earth, at about 465 m/s.')],
    [6.5, 15, ng('Đi về phía cực, vành khí co lại, quay nhanh hơn mặt đất: thành gió tây.', 'Moving poleward, the ring shrinks and spins faster than the ground: westerly wind aloft.')],
    [15, 21.5, ng('Nếu động lượng góc giữ nguyên, tới 30° gió đạt 134 m/s. Thực tế chỉ khoảng 44 m/s.', 'With angular momentum kept, the wind would reach 134 m/s at 30°. In reality it is about 44.')],
    [21.5, 28, ng('Gió mạnh quá thì dòng khí mất ổn định và sinh xoáy. Vòng Hadley dừng ở khoảng 30°.', 'Such strong flow becomes unstable and breaks into eddies. The Hadley cell ends near 30°.')]], { rong: 1340 });
}
/** Dòng vượt xích đạo tháng 7 không đều theo kinh độ. 26 s. */
export function canhXichDao(c, t) {
  nenTrang(c); const v = { x: 0, y: TOP + 128, w: W, h: 356 }, m = may(150, 0, W / 360, { v, ky: 6.6, quanh: true }); nenBanDo(c, m, boTG, 'xd', { net: 1 }); luoiVi(c, m, [-20, 0, 20]);
  trongKhung(c, m, () => { veGio(c, gioTG(7), m, gieo('xd', 1100, [-180, -28, 180, 28]), t, { toc: 0.8, r: 2.4, duoi: 0.95, dt: 0.12 }); haiQuanDao(c, m, { dy1: -40, dy2: -8 }); });
  const y0 = v.y + v.h, Y0 = 838, k = 24, hien = ep(t, 5, 8), a = V_XD7; c.fillStyle = '#F7FAFD'; c.fillRect(0, y0, W, SRC_Y - y0); c.strokeStyle = '#D5DFEA'; c.lineWidth = 1.5; for (const q of [2, 4, 6, 8]) { c.beginPath(); c.moveTo(0, Y0 - q * k); c.lineTo(W, Y0 - q * k); c.stroke(); if (dayDu()) dongChu(c, String(q), 12, Y0 - q * k + 10, 30, { color: C.slate }); }
  const bw = 12; for (let i = 0; i < 120; i++) { const l = i * 3, x = m.x(l), d = a[i] * k * hien, nb = (l >= 39 && l <= 57 && t > 9) || (l >= 81 && l <= 96 && t > 15); c.fillStyle = nb ? '#D81B60' : '#5E7FA3'; c.fillRect(x - bw / 2 + 1, Math.min(Y0, Y0 - d), bw - 2, Math.abs(d)); } c.fillStyle = C.navy; c.fillRect(0, Y0 - 1, W, 2.5);
  if (dayDu()) { dongChu(c, ng('Gió thổi về phía bắc qua xích đạo, tháng 7 (m/s)', 'Northward wind across the equator, July (m/s)'), 60, y0 + 44, 32, { w: 600, color: C.navy }); for (const [l, s] of [[0, '0°'], [45, '45°E'], [90, '90°E'], [135, '135°E'], [180, '180°'], [225, '135°W'], [270, '90°W'], [315, '45°W']]) dongChu(c, s, m.x(l), Y0 + 38, 30, { align: 'center', color: C.slate }); const tb = a.reduce((x, y) => x + y) / 120; if (hien >= 1) { c.save(); c.setLineDash([12, 9]); c.strokeStyle = '#33485F'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, Y0 - tb * k); c.lineTo(W, Y0 - tb * k); c.stroke(); c.restore(); chu(c, ng('trung bình ', 'mean ') + vn(tb, 1), m.x(186), Y0 - tb * k - 12, { sz: 32, align: 'center', color: '#33485F' }); } }
  chu(c, ng('Đông Phi: 8,3', 'East Africa: 8.3'), m.x(45) + 30, Y0 - 8.3 * k + 26, { sz: 34, w: 700, color: '#AD1457', a: ep(t, 9.5, 10.5), chinh: true, szTG: 60 }); chu(c, ng('Đông Ấn Độ Dương: 3,1', 'East Indian Ocean: 3.1'), m.x(76), Y0 - 4.5 * k, { sz: 32, w: 700, color: '#AD1457', a: ep(t, 15.5, 16.5) });
  loiDan(c, t, [[0.4, 6.5, ng('Tháng 7, nhánh dưới của vòng Hadley vượt xích đạo. Dòng này có đều quanh Trái Đất không?', 'In July the lower branch of the Hadley cell crosses the equator. Is it even all around the Earth?')],
    [6.5, 14, ng('Mạnh nhất ở ven Đông Phi: 8,3 m/s, gần gấp bốn lần trung bình.', 'Strongest off East Africa: 8.3 m/s, almost four times the mean.')],
    [14, 20, ng('Dòng khí tới Việt Nam vượt xích đạo ở khoảng 85°E đến 95°E.', 'The air that reaches Viet Nam crosses the equator at about 85°E to 95°E.')],
    [20, 26, ng('Sang Bắc bán cầu, gió lệch phải thành gió Tây Nam. Đó là gió mùa mùa hè châu Á.', 'In the Northern Hemisphere it turns right into a southwesterly: the Asian summer monsoon.')]], { rong: 1340, y: TOP + 14 });
}
