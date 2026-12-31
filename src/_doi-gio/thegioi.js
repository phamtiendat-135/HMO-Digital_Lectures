// Cảnh cả Trái Đất: bản đồ gió ERA5 theo tháng và cột gió trung bình theo vĩ độ.
import { W, C, F, M, TOP, SRC_Y, ST, ng, vn, clamp, lerp, prog, ep, fade, may, veBanDo, nenBanDo, luoiVi, haiQuanDao, truongLuoi, gieo, veGio, doiDau, loiDan, chuGiaiMau, nhanThang, giai8, giai16, taoBo, mauGio, trongKhung, chu, nhanHop, muiTen, dongChu, oval, rrect, viDo, dayDu, coChu, toiGian, TAU } from './nen.js';
import { BO_TG, DV_TG } from './dl-bo-the-gioi.js';
import { U_TG, V_TG, P_TG, BU, BV, BP, NY, LAT0 } from './dl-the-gioi.js';
import { HOI_TU } from './dl-hoi-tu.js';
import { U10, V10, P0, MUA } from './dl-vi-huong.js';

export const boTG = taoBo(BO_TG, DV_TG);
const hU = giai8(U_TG, BU), hV = giai8(V_TG, BV), NL = 120, NN = NL * NY, u = new Float32Array(NN), v = new Float32Array(NN); let daTinh;
const heSo = (th) => { if (th == null) return [1, 0, 0, 0, 0]; const w = (2 * Math.PI * (th - 1)) / 12; return [1, Math.cos(w), Math.sin(w), Math.cos(2 * w), Math.sin(2 * w)]; };
/** Trường gió toàn cầu ở tháng th (có thể lẻ); null là trung bình cả năm. */
export function gioTG(th) {
  if (daTinh !== th) { const h = heSo(th); for (let i = 0; i < NN; i++) { let a = 0, b = 0; for (let k = 0; k < 5; k++) if (h[k]) { a += h[k] * hU[k * NN + i]; b += h[k] * hV[k * NN + i]; } u[i] = a; v[i] = b; } daTinh = th; }
  return truongLuoi({ u, v, nx: NL, ny: NY, l0: 0, b0: LAT0, d: 3, kinhTruoc: true, quanh: true });
}
/* ---------- trung bình vĩ hướng ---------- */
export const VI = Array.from({ length: 121 }, (_, i) => -90 + 1.5 * i), NGAY = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const Z = { u: giai16(U10, 0.001), v: giai16(V10, 0.001), p: giai16(P0, 0.01), r: giai16(MUA, 0.001) };
const nhoZ = new Map();
/** Hàng 121 vĩ độ của u10, v10 (m/s), p (hPa trừ 1000) hay r (mm/ngày) ở tháng th, hoặc cả năm. */
export function hang(ten, th) {
  const kh = ten + th; if (nhoZ.has(kh)) return nhoZ.get(kh); const a = Z[ten], o = new Array(121);
  if (th == null) { const s = NGAY.reduce((x, y) => x + y); for (let j = 0; j < 121; j++) { let q = 0; for (let k = 0; k < 12; k++) q += a[k * 121 + j] * NGAY[k]; o[j] = q / s; } } else { const i = Math.floor(th - 1), f = th - 1 - i, p = (((i % 12) + 12) % 12) * 121, q = ((((i + 1) % 12) + 12) % 12) * 121; for (let j = 0; j < 121; j++) o[j] = a[p + j] * (1 - f) + a[q + j] * f; }
  if (nhoZ.size > 60) nhoZ.clear(); nhoZ.set(kh, o); return o;
}
/** Các ranh giới đọc từ gió trung bình vĩ hướng: gió đông sang gió tây (b, n), mép phía cực của gió tây (cb, cn), dải hội tụ (ht). */
export function ranhGioi(th) {
  const a = hang('u', th), w = hang('v', th), gan = (ds, x) => (ds.length ? ds.reduce((p, q) => (Math.abs(q - x) < Math.abs(p - x) ? q : p)) : null);
  return { b: gan(doiDau(a, VI, 18, 48, 1), 31), n: gan(doiDau(a, VI, -48, -18, -1), -32), cb: gan(doiDau(a, VI, 50, 85, -1), 66), cn: gan(doiDau(a, VI, -80, -50, 1), -65), ht: gan(doiDau(w, VI, -25, 28, -1), 5) };
}

const HT = giai8(HOI_TU, 0.25);
/** Dải hội tụ nhiệt đới của tháng th (nguyên), vẽ theo kinh độ. */
export function daiHoiTu(c, m, th, a = 1) {
  const p = []; for (let l = m.l0 - 6; l <= m.l1 + 6; l += 2) { const x = ((l % 360) + 360) % 360 / 6, i = Math.floor(x) % 60, f = x - Math.floor(x), q = (th - 1) * 60; p.push([m.v.x + m.v.w / 2 + (l - m.cx) * m.k, m.y(HT[q + i] * (1 - f) + HT[q + ((i + 1) % 60)] * f)]); }
  c.save(); c.globalAlpha = a * 0.42; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#D81B60'; c.lineWidth = 26; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.stroke(); c.globalAlpha = a; c.lineWidth = 3; c.setLineDash([12, 9]); c.stroke(); c.restore();
}
/* ---------- khung hình ---------- */
const MD = { x: 0, y: TOP, w: 1064, h: SRC_Y - TOP }, camTG = () => may(150, 0, MD.w / 360, { v: MD, ky: 5.02, quanh: true });
const COT = { x: 1100, w: 318, x0: 1259, k: 17.5 };
const HAT_TG = () => gieo('tg', 1500, [-180, -82, 180, 82], true);
function cotGio(c, m, th, o = {}) {
  const a = hang('u', th); c.fillStyle = '#F7FAFD'; c.fillRect(MD.w, TOP, W - MD.w, SRC_Y - TOP);
  const kq = o.hien == null ? 1 : o.hien, dai = m.ky * 1.5 - 1.6;
  c.save(); c.globalAlpha = kq; c.strokeStyle = '#C5D3E2'; c.lineWidth = 1.2; for (const q of [-8, -4, 4, 8]) { c.beginPath(); c.moveTo(COT.x0 + q * COT.k, TOP + 118); c.lineTo(COT.x0 + q * COT.k, SRC_Y - 12); c.stroke(); }
  for (let j = 4; j < 117; j++) { const y = m.y(VI[j]); if (y < TOP + 118) continue; c.fillStyle = mauGio(a[j]); c.globalAlpha = kq * 0.86; c.fillRect(Math.min(COT.x0, COT.x0 + a[j] * COT.k), y - dai / 2, Math.abs(a[j]) * COT.k, dai); }
  if (o.nen != null) { const b = hang('u', o.nen); c.globalAlpha = kq * 0.9; c.strokeStyle = '#33485F'; c.lineWidth = 2.4; c.setLineDash([9, 7]); c.beginPath(); let bd = false; for (let j = 4; j < 117; j++) { const y = m.y(VI[j]); if (y < TOP + 118) continue; const x = COT.x0 + b[j] * COT.k; if (bd) c.lineTo(x, y); else { c.moveTo(x, y); bd = true; } } c.stroke(); c.setLineDash([]); }
  c.globalAlpha = kq; c.strokeStyle = C.navy; c.lineWidth = 2; c.beginPath(); c.moveTo(COT.x0, TOP + 118); c.lineTo(COT.x0, SRC_Y - 12); c.stroke();
  if (dayDu()) { dongChu(c, ng('Gió trung bình', 'Mean wind along'), COT.x + COT.w / 2, TOP + 38, 30, { w: 600, align: 'center', color: C.navy }); dongChu(c, ng('theo vĩ tuyến, m/s', 'latitude, m/s'), COT.x + COT.w / 2, TOP + 72, 30, { align: 'center', color: C.navy });
    for (const q of [-8, -4, 0, 4, 8]) dongChu(c, vn(Math.abs(q)), COT.x0 + q * COT.k, TOP + 110, 30, { align: 'center', color: q < 0 ? M.dong : q > 0 ? '#B34F00' : C.navy }); }
  c.restore(); c.fillStyle = '#C5D3E2'; c.fillRect(MD.w, TOP, 2, SRC_Y - TOP);
}
/** Vạch ranh giới chạy suốt bản đồ và cột gió. */
function vach(c, m, b, mau, s, a = 1, o = {}) {
  if (b == null || a <= 0) return; const y = m.y(b); c.save(); c.globalAlpha = a; c.strokeStyle = mau; c.lineWidth = o.day || 4; c.setLineDash(o.net || []); c.beginPath(); c.moveTo(0, y); c.lineTo(o.het || W, y); c.stroke(); c.restore();
  if (s) nhanHop(c, s, o.x == null ? 18 : o.x, y + (o.dy == null ? -12 : o.dy), { sz: o.sz || 32, w: 700, color: mau, a, align: o.align });
}
const nen = (c, th, t, o = {}) => { const m = camTG(); nenBanDo(c, m, boTG, 'tg', { net: 1 }); luoiVi(c, m, o.luoi || [0], { nhan: o.nhanLuoi !== false }); trongKhung(c, m, () => { veGio(c, gioTG(th), m, HAT_TG(), t, { toc: 0.95, r: 2.1, duoi: 0.95, dt: 0.16 }); haiQuanDao(c, m, { sz: 22, dy1: -44, dy2: -6 }); }); return m; };

/** Hình trong sách chia 30° và 60°, số liệu cả năm chia ở đâu. 28 s. */
export function canhSachVaThat(c, t) {
  const m = nen(c, null, t), r = ranhGioi(null), a1 = fade(t, 0.8, 8.2, 0.6), a2 = ep(t, 8.2, 9.4);
  cotGio(c, m, null, { hien: ep(t, 7.6, 8.8) }); if (t < 7.6 && dayDu()) { /* cột để trống tới khi giới thiệu */ }
  for (const b of [30, 60, -30, -60]) vach(c, m, b, '#33485F', viDo(b), a1, { net: [16, 12], het: MD.w, x: b === -60 ? 906 : 18 });
  if (a2 > 0) { vach(c, m, r.b, C.navy, viDo(Math.round(r.b * 10) / 10), a2, {}); vach(c, m, r.n, C.navy, viDo(Math.round(r.n * 10) / 10), a2, { dy: 42 }); vach(c, m, r.cb, C.navy, viDo(Math.round(r.cb * 10) / 10), a2, { het: MD.w }); vach(c, m, r.cn, C.navy, viDo(Math.round(r.cn * 10) / 10), a2, { x: 906 }); }
  const ten = (s, b, mau, o = {}) => (toiGian() && s.length > 14 ? [s.slice(0, s.lastIndexOf(' ', s.lastIndexOf(' ') - 1)), s.slice(s.lastIndexOf(' ', s.lastIndexOf(' ') - 1) + 1)] : [s]).forEach((d, i, ds) => chu(c, d, o.xx || (ds.length > 1 ? 846 : 792), m.y(b) + 14 + (ds.length > 1 ? i * 66 - 26 : 0), { sz: 40, w: 700, color: mau, align: 'center', a: ep(t, 2, 3), chinh: true, szTG: 60, den: MD.w, ...o }));
  ten(ng('Tín phong Đông Bắc', 'Northeast trades'), 17, M.dong); ten(ng('Tín phong Đông Nam', 'Southeast trades'), -17, M.dong); ten(ng('Gió Tây ôn đới', 'Westerlies'), 47, '#B34F00'); ten(ng('Gió Tây ôn đới', 'Westerlies'), -47, '#B34F00');
  if (dayDu()) { ten(ng('Gió Đông cực', 'Polar easterlies'), 76, M.dong); ten(ng('Gió Đông cực', 'Polar easterlies'), -76, M.dong, { sz: 34, align: 'right', xx: MD.w - 14 }); }
  const s = Math.max(...hang('u', null).slice(20, 60)), n = Math.max(...hang('u', null).slice(75, 105));
  loiDan(c, t, [[0.8, 8.2, ng('Hình trong sách chia ở 30° và 60°. Nền là gió thật, trung bình 1991–2020.', 'Textbooks draw the belts at 30° and 60°. Behind them: the real mean wind, 1991–2020.')],
    [8.2, 15, ng('Theo số liệu, gió đông đổi sang gió tây ở 31,1°N và 32,2°S.', 'In the data, easterlies give way to westerlies at 31.1°N and 32.2°S.')],
    [15, 21.6, ng(`Gió Tây ôn đới phía nam mạnh hơn phía bắc: ${vn(s, 1)} so với ${vn(n, 1)} m/s, vì ít lục địa cản.`, `Southern westerlies are stronger, ${vn(s, 1)} against ${vn(n, 1)} m/s, with little land in the way.`)],
    [21.6, 28, ng('Gió Đông cực ở Bắc bán cầu yếu và hay đổi hướng, gần như không thành đới.', 'Northern polar easterlies are weak and variable, hardly a belt at all.')]], { x: 16, rong: 770, day: true });
}
/** Kéo tháng: các đới dịch theo mùa. */
export function canhTheoThang(c, t, dk) {
  const th = dk.thang || 7, m = nen(c, th, t), r = ranhGioi(th); cotGio(c, m, th, { nen: null });
  vach(c, m, r.b, C.navy, r.b == null ? '' : viDo(Math.round(r.b * 10) / 10)); vach(c, m, r.n, C.navy, r.n == null ? '' : viDo(Math.round(r.n * 10) / 10), 1, { dy: 42 });
  trongKhung(c, m, () => daiHoiTu(c, m, th)); nhanHop(c, ng('Dải hội tụ nhiệt đới', 'Convergence zone'), MD.w - 18, toiGian() ? m.y(-13) : m.y(HT[(th - 1) * 60 + 35]) + (th > 4 && th < 12 ? -26 : 58), { den: MD.w, sz: 32, w: 700, color: '#AD1457', align: 'right', chinh: true });
  nhanThang(c, ng('Tháng ' + th, ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][th - 1]), MD.w - 16, TOP + 18, { align: 'right' });
  chuGiaiMau(c, 18, SRC_Y - 108);
}
