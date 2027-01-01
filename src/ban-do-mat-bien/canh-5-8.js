// Cảnh 5–8: mưa và bốc hơi → các cặp biển cùng vĩ độ → Biển Đông theo tháng → ghép hai bản đồ thành mật độ.
import { W, TOP, SRC_Y, C, TAU, ST, LA_EN, ng, vn, clamp, lerp, prog, ease, ep, fade, rn, dayDu, toiGian, coChu, rrect, oval, sac, chu, nhanHop, dongChu, may, vienNuoc, matBien, duongCong } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { cham, doan, soTruc, troiQua } from '../phan-tang-nuoc-bien/ve-rieng.js';
import { HG, LA0, LO0, MUOI, DUONG, BD_NHIET, BD_MUOI, BD_U, BD_V } from './giai-ma.js';
import { HAI_DIEM, MUOI_3, LUOI_MUOI, NEN } from './du-lieu.js';
import { NHIET_TB, truongSigma, theoVi } from './vat-ly.js';
import { danLop, lop, TM, anh, dangTri, veDang, khung, veAnh, dat, trongVien, daoTG, daoBD, luoiVi, xichDao, thanhMau, khungVi, trucVi, duongVi } from './ban-do.js';
import { nen, dongChinh, dongDuoi, KTG, KBT, TEN_THANG } from './canh-1-4.js';

const XANH = '#1B4E8F', CAM = '#D65F00', LUC = '#0E6E6E', LA = '#1E8A5A';
const phay = (s) => (LA_EN ? s.replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)\.(\d{3})(?!\d)/g, '$1,$2') : s);

/* ================= Cảnh 5: mưa và bốc hơi ================= */
const X5 = (la) => lerp(130, 1404, (la + 60) / 125);
const TEN_VI = (v) => (v === 0 ? ng('xích đạo', 'equator') : `${vn(Math.abs(v), v % 1 ? 1 : 0)}°${v > 0 ? 'N' : 'S'}`);
function duong5(c, d, Y, mau, day) { c.beginPath(); for (let la = -60; la <= 65; la++) c.lineTo(X5(la), Y(theoVi(d, la))); c.strokeStyle = mau; c.lineWidth = day; c.lineJoin = 'round'; c.stroke(); }
/** Đám mây bồng: to và sẫm dần theo lượng mưa. */
function dam5(c, x, y, r, toi) {
  const m = (k) => `rgb(${Math.round(lerp(250, 112, toi) - k)},${Math.round(lerp(252, 134, toi) - k)},${Math.round(lerp(255, 160, toi) - k)})`;
  for (const [k, dy] of [[26, 3], [0, 0]]) { c.fillStyle = m(k); c.beginPath(); for (const [u, v, q] of [[-0.95, 0.12, 0.62], [0, -0.28, 0.95], [0.9, 0.1, 0.68]]) { c.moveTo(x + u * r + q * r, y + v * r + dy); c.arc(x + u * r, y + v * r + dy, q * r, 0, TAU); } c.rect(x - r * 1.2, y + r * 0.1 + dy, r * 2.35, r * 0.62); c.fill(); }
}
export function canh5(c, t, dk) {
  const tg = toiGian(), tr = troiQua(t), v = dk.vi5, y0 = tg ? 104 : 168, yB = tg ? 470 : 388, yD = tg ? 540 : 440, x0 = X5(-60), x1 = X5(65); nen(c);
  c.save(); rrect(c, x0, y0, x1 - x0, yD - y0, 12); c.clip();
  c.fillStyle = sac(c, y0, yB, '#BFDDF0', '#E3F2FB', '#FBF7E6'); c.fillRect(x0, y0, x1 - x0, yB - y0 + 8);
  const g = c.createLinearGradient(x0, 0, x1, 0); for (let k = 0; k <= 50; k++) g.addColorStop(k / 50, TM.muoi.mau(32.4 + (theoVi(DUONG.muoi, -60 + 2.5 * k) - 33.3) * 1.75)); const yMat = (x) => yB + (ST.giam ? 0 : 3.2) * Math.sin(TAU * (x / 120 - tr / 2)) * 0.9;
  c.beginPath(); c.moveTo(x0, yD); for (let x = x0; x <= x1; x += 12) c.lineTo(x, yMat(x)); c.lineTo(x1, yD); c.closePath(); c.fillStyle = g; c.fill(); c.beginPath(); for (let x = x0; x <= x1; x += 12) c.lineTo(x, yMat(x)); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
  // vĩ độ đang chọn
  c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(X5(v) - 25, y0, 50, yB - y0);
  for (let k = 0; k < 25; k++) {
    const la = -57.5 + 5 * k, x = X5(la), p = theoVi(DUONG.mua, la), e = theoVi(DUONG.boc, la), yM = y0 + (tg ? 62 : 46), toi = clamp(p / 2.8, 0, 1);
    const n = Math.round(p * 7), cao = yB - yM - 22; c.strokeStyle = XANH; c.lineWidth = tg ? 3.4 : 2.6; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < n; i++) { const u = (rn(k * 31 + i, 5) + tr * 0.85) % 1, xx = x - 9 + (rn(k * 31 + i, 6) - 0.5) * (17 + 7 * p), yy = yM + 18 + u * cao; c.moveTo(xx, yy); c.lineTo(xx - 2.5, Math.min(yB - 2, yy + 17)); } c.stroke();
    dam5(c, x - 9, yM, (tg ? 9 : 7.5) + 5.4 * p, toi);
    // bốc hơi: mũi tên cao theo lượng, vạch sáng chạy lên
    const h = e * (tg ? 96 : 68), xe = x + 15, w = tg ? 9 : 7; c.save(); const q = c.createLinearGradient(0, yB, 0, yB - h); q.addColorStop(0, 'rgba(240,120,0,.35)'); q.addColorStop(1, '#F07800'); c.fillStyle = q; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(xe - w / 2, yB - 3); c.lineTo(xe - w / 2, yB - h + 16); c.lineTo(xe - w * 1.35, yB - h + 16); c.lineTo(xe, yB - h); c.lineTo(xe + w * 1.35, yB - h + 16); c.lineTo(xe + w / 2, yB - h + 16); c.lineTo(xe + w / 2, yB - 3); c.closePath(); c.stroke(); c.fill();
    const uu = (tr * 0.5 + rn(k, 8)) % 1, yy = yB - 6 - uu * Math.max(0, h - 30); c.fillStyle = `rgba(255,255,255,${0.85 * Math.sin(Math.PI * uu)})`; c.fillRect(xe - w / 2, yy - 9, w, 10); c.restore();
  }
  c.restore(); c.strokeStyle = C.line; c.lineWidth = 1.5; rrect(c, x0, y0, x1 - x0, yD - y0, 12); c.stroke();
  // mưa và bốc hơi theo vĩ độ
  const a0 = tg ? 566 : 458, a1 = tg ? 786 : 684, Y = (q) => lerp(a1, a0, q / 3), b0 = 722, b1 = 860, Z = (s) => lerp(b1, b0, (s - 33) / 3.1);
  c.fillStyle = '#fff'; c.fillRect(x0, a0, x1 - x0, a1 - a0);
  for (let la = -60; la < 65; la += 0.5) { const p = theoVi(DUONG.mua, la + 0.25), e = theoVi(DUONG.boc, la + 0.25); c.fillStyle = e > p ? '#FFDDB5' : '#BBDCF2'; c.fillRect(X5(la), Y(Math.max(p, e)), X5(la + 0.5) - X5(la) + 1, Y(Math.min(p, e)) - Y(Math.max(p, e))); }
  c.strokeStyle = 'rgba(160,180,205,.45)'; c.lineWidth = 1.5; c.beginPath(); for (let q = 0; q <= 3; q++) { c.moveTo(x0, Y(q)); c.lineTo(x1, Y(q)); } for (let la = -60; la <= 60; la += 20) { c.moveTo(X5(la), a0); c.lineTo(X5(la), a1); } c.stroke();
  duong5(c, DUONG.mua, Y, XANH, tg ? 12 : 7); duong5(c, DUONG.boc, Y, '#F07800', tg ? 12 : 7);
  if (!tg) {
    for (let q = 0; q <= 3; q++) soTruc(c, String(q), x0 - 14, Y(q) + 11, { align: 'right' });
    c.fillStyle = '#fff'; c.fillRect(x0, b0, x1 - x0, b1 - b0); c.strokeStyle = '#DDE6F0'; c.lineWidth = 1.5; c.beginPath(); for (let s = 33; s <= 36; s++) { c.moveTo(x0, Z(s)); c.lineTo(x1, Z(s)); } for (let la = -60; la <= 60; la += 20) { c.moveTo(X5(la), b0); c.lineTo(X5(la), b1); } c.stroke();
    duong5(c, DUONG.muoi, Z, LUC, 8); for (const s of [33, 34, 35, 36]) soTruc(c, String(s), x0 - 14, Z(s) + 11, { align: 'right' });
    for (let la = -60; la <= 60; la += 20) soTruc(c, la ? `${Math.abs(la)}°${la > 0 ? 'N' : 'S'}` : '0°', X5(la), b1 + 36, { align: 'center' });
    for (const [s, yy] of [[ng('mét / năm', 'm / year'), (a0 + a1) / 2], [ng('độ muối', 'salinity'), (b0 + b1) / 2]]) if (dayDu()) { c.save(); c.translate(38, yy); c.rotate(-Math.PI / 2); chu(c, s, 0, 0, { sz: 30, w: 600, align: 'center', color: C.slate, halo: false }); c.restore(); }
  }
  doan(c, X5(v), y0, X5(v), tg ? a1 : b1, C.navy, tg ? 7 : 4);
  for (const [d, Q, mau] of [[DUONG.mua, Y, XANH], [DUONG.boc, Y, '#F07800'], ...(tg ? [] : [[DUONG.muoi, Z, LUC]])]) cham(c, X5(v), Q(theoVi(d, v)), mau, tg ? 17 : 10);
  const p = theoVi(DUONG.mua, v), e = theoVi(DUONG.boc, v), s = theoVi(DUONG.muoi, v);
  if (!tg) {
    dongChinh(c, ng('Mưa nhiều hơn bốc hơi thì biển nhạt; bốc hơi nhiều hơn thì biển mặn', 'More rain than evaporation: fresher sea. More evaporation: saltier sea'));
    if (dayDu()) {
      chu(c, ng('bốc hơi', 'evaporation'), X5(v < 12 ? -29 : -14), Y(2.16), { sz: 34, w: 700, align: 'center', color: '#B85200' }); chu(c, ng('mưa', 'rain'), X5(v > 9 && v < 26 ? 2.2 : 11), Y(2.5), { sz: 34, w: 700, align: v > 9 && v < 26 ? 'right' : 'left', color: XANH });
      const phai = v < 12, xb = phai ? X5(65) - 12 : X5(-60) + 12, dong = [[TEN_VI(v), C.navy], [ng(`mưa ${vn(p, 1)} m`, `rain ${vn(p, 1)} m`), XANH], [ng(`bốc hơi ${vn(e, 1)} m`, `evaporation ${vn(e, 1)} m`), '#B85200'], [ng(`độ muối ${vn(s, 1)}`, `salinity ${vn(s, 1)}`), LUC]], w = ng(268, 330);
      const xl = phai ? xb - w : xb; rrect(c, xl, a0 + 8, w, 176, 12); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill(); c.strokeStyle = C.navy; c.lineWidth = 2.5; c.stroke(); dong.forEach(([q, mau], i) => chu(c, q, xl + 18, a0 + 46 + i * 41, { sz: i ? 32 : 34, w: 700, color: mau, halo: false }));
    }
    dongDuoi(c, ng('Bốc hơi trội nhất ở 20–23°, mặn nhất ở 25°: gió đẩy nước mặt thêm về phía cực', 'Evaporation wins most at 20–23°, saltiest at 25°: wind pushes surface water poleward'), 1, W / 2, 940, { maxW: 1380 });
  } else {
    chu(c, TEN_VI(v), 40, 912, { chinh: true, szTG: v ? 92 : 76, w: 700, color: C.navy, halo: false });
    chu(c, ng(`mưa ${vn(p, 1)} m`, `rain ${vn(p, 1)} m`), 440, 908, { chinh: true, szTG: 74, w: 700, color: XANH, halo: false }); chu(c, ng(`bốc hơi ${vn(e, 1)} m`, `evap. ${vn(e, 1)} m`), 1410, 908, { chinh: true, szTG: 74, w: 700, align: 'right', color: '#C25A00', halo: false });
  }
}

/* ================= Cảnh 6: các cặp biển cùng vĩ độ ================= */
const B6 = {
  ap: { M: (tg) => (tg ? khung(20, 104, 1400, 540, 43, 99, 3, 27) : khung(40, 168, 1360, 432, 43, 99, 3, 27)), tm: TM.muoi6, moc: [31, 33, 35, 37], dong: ng('Biển Ả Rập mất nước ngọt, vịnh Bengal nhận thêm nước ngọt', 'The Arabian Sea loses fresh water; the Bay of Bengal gains it'),
    hai: [{ ten: ng('Biển Ả Rập', 'Arabian Sea'), h: [60, 70, 12, 22], s: '36,4', mau: '#fff', p: 0.38, e: 1.70, kl: ng('mỗi năm mất 1,3 m nước', 'loses 1.3 m of water a year'), ba: ng('ít sông lớn', 'few rivers') },
      { ten: ng('Vịnh Bengal', 'Bay of Bengal'), h: [83, 94, 12, 22], s: '32,0', mau: C.ink, p: 2.08, e: 1.62, kl: ng('mưa và nước sông nhiều hơn bốc hơi', 'rain and rivers exceed evaporation'), song: ng('2.950 km³', '2,950 km³') }],
    sg: [[[90.2, 25.8], [90.5, 22.2]], [[95.2, 21.6], [95.2, 15.9]]], nhan: [[78, 19.5, ng('Ấn Độ', 'India')]], sl: [[88.9, 24.6, 'Ganga, Brahmaputra', 'right'], [98.7, 22.9, 'Irrawaddy', 'right']] },
  bac: { M: (tg) => (tg ? khung(20, 104, 1400, 540, 150, 368, 22, 68) : khung(40, 168, 1360, 432, 150, 368, 22, 68)), tm: TM.muoi, moc: [32, 33, 34, 35, 36, 37], dong: ng('Cùng ở 50–60°N, Bắc Đại Tây Dương mặn hơn Bắc Thái Bình Dương', 'At 50–60°N, the North Atlantic is saltier than the North Pacific'),
    hai: [{ ten: ng('Bắc Thái Bình Dương', 'North Pacific'), h: [185, 215, 50, 60], s: '32,3', mau: C.ink, p: 1.13, e: 0.54, kl: ng('mưa gấp đôi bốc hơi', 'rain is twice evaporation'), ba: ng('', '') },
      { ten: ng('Bắc Đại Tây Dương', 'North Atlantic'), h: [320, 345, 50, 60], s: '35,0', mau: '#fff', p: 1.40, e: 0.96, kl: ng('hải lưu mang nước mặn tới', 'currents bring salty water'), ba: ng('nước mặn từ phía nam', 'salty water from the south'), muoi: true }], sg: [], nhan: [[258, 45, ng('Bắc Mỹ', 'North America')]], hl: [[284, 31], [296, 36.5], [314, 39.5], [331, 42], [340, 49]] },
  kin: { M: (tg) => (tg ? khung(20, 104, 1400, 540, -6, 42, 29.5, 47.8) : khung(40, 168, 1360, 432, -6, 42, 29.5, 47.8)), tm: TM.muoiKin, moc: [18, 24, 30, 36, 39], dong: ng('Hai biển gần như kín: một biển rất mặn, một biển rất nhạt', 'Two nearly enclosed seas: one very salty, one very fresh'),
    hai: [{ ten: ng('Địa Trung Hải phía đông', 'Eastern Mediterranean'), ngan: ng('Địa Trung Hải', 'Mediterranean'), h: [20, 34, 32, 36], s: '39,1', mau: '#fff', p: 0.32, e: 1.32, kl: ng('mỗi năm mất 1,0 m nước', 'loses 1.0 m of water a year'), ba: ng('ít sông lớn', 'few rivers') },
      { ten: ng('Biển Đen', 'Black Sea'), h: [29, 38, 42, 45], s: '18,2', co: 88, mau: C.ink, p: 0.49, e: 0.90, kl: ng('nhận nhiều nước sông', 'large river input'), song: '~350 km³', duoi: true }],
    sg: [[[25.4, 44.5], [28.8, 45.5]], [[32.8, 47.7], [31.9, 46.4]]], nhan: [[15, 46.6, ng('châu Âu', 'Europe')], [33.5, 38.7, ng('Thổ Nhĩ Kỳ', 'Türkiye')]], sl: [[25, 43.9, 'Danube', 'right'], [33.4, 46.5, 'Dnieper', 'left']] },
};
/** Mũi tên khối thẳng đứng dài theo lượng nước, vạch sáng chạy dọc thân. */
function muiTenNuoc(c, x, y0, y1, w, mau, t) {
  const s = Math.sign(y1 - y0), l = Math.abs(y1 - y0), h = Math.min(w * 0.85, l * 0.7); c.save();
  c.beginPath(); c.moveTo(x - w / 2, y0); c.lineTo(x - w / 2, y1 - s * h); c.lineTo(x - w, y1 - s * h); c.lineTo(x, y1); c.lineTo(x + w, y1 - s * h); c.lineTo(x + w / 2, y1 - s * h); c.lineTo(x + w / 2, y0); c.closePath(); c.fillStyle = mau; c.fill(); c.clip();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 5; c.lineJoin = 'round'; for (let k = 0; k < 8; k++) { const y = y0 + s * (((troiQua(t) * 0.5 + k / 8) % 1) * (l + 30) - 15); c.beginPath(); c.moveTo(x - w / 2, y - s * w * 0.3); c.lineTo(x, y); c.lineTo(x + w / 2, y - s * w * 0.3); c.stroke(); } c.restore();
}
function dongNuoc(c, p, t, mau, day) { // sông hoặc hải lưu: nét dày, hạt sáng chạy, đầu mũi tên
  const n = p.length - 1, [a, b] = [p[n - 1], p[n]], g = Math.atan2(b[1] - a[1], b[0] - a[0]), h = day * 2.6; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const ve = (m, w) => { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(b[0] - Math.cos(g) * h * 0.7, b[1] - Math.sin(g) * h * 0.7); c.strokeStyle = m; c.lineWidth = w; c.stroke(); };
  ve('#fff', day + 6); ve(mau, day); c.setLineDash([day * 0.9, day * 1.9]); c.lineDashOffset = -troiQua(t) * day * 4.2; ve('rgba(255,255,255,.75)', day * 0.3); c.setLineDash([]);
  c.translate(b[0], b[1]); c.rotate(g); c.beginPath(); c.moveTo(0, 0); c.lineTo(-h, -h * 0.6); c.lineTo(-h, h * 0.6); c.closePath(); c.fillStyle = mau; c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); c.fill(); c.restore();
}
export function canh6(c, t, dk) {
  const tg = toiGian(), o = B6[dk.cap], M = o.M(tg); nen(c);
  trongVien(c, M, () => {
    danLop(c, 's6', dk.cap, M, (g) => { veAnh(g, M, anh('s6', dk.cap, MUOI, HG, 360, o.tm, 4, M.lo0 - 2)); dat(g, M); });
    if (o.hl) dongNuoc(c, o.hl.map(([a, b]) => [M.X(a), M.Y(b)]), t, '#8E2A7E', tg ? 20 : 14); for (const p of o.sg) dongNuoc(c, p.map(([a, b]) => [M.X(a), M.Y(b)]), t, LA, tg ? 17 : 12);
    for (const q of o.hai) { const [a, b, d, e] = q.h; c.save(); c.setLineDash([14, 9]); c.strokeStyle = q.mau; c.lineWidth = tg ? 5 : 3.5; rrect(c, M.X(a), M.Y(e), M.X(b) - M.X(a), M.Y(d) - M.Y(e), 6); c.stroke(); c.restore(); }
  });
  for (const q of o.hai) { const [a, b, d, e] = q.h, x = (M.X(a) + M.X(b)) / 2, y = (M.Y(d) + M.Y(e)) / 2, hc = q.mau === '#fff' ? '#0A3F55' : '#fff'; chu(c, phay(q.s), x, y + (tg ? (q.co || 120) / 3 : 26), { chinh: true, sz: 64, szTG: q.co || 120, w: 700, align: 'center', color: q.mau, haloColor: hc }); if (dayDu()) { const cao = M.Y(d) - M.Y(e); chu(c, q.ten, x, cao > 130 ? M.Y(e) + 42 : q.duoi ? M.Y(d) + 38 : M.Y(e) - 14, { sz: 32, w: 700, align: 'center', color: cao > 130 ? q.mau : C.navy, haloColor: cao > 130 ? hc : '#fff' }); } }
  if (!tg) {
    if (dayDu()) { for (const [a, b, s] of o.nhan) chu(c, s, M.X(a), M.Y(b), { sz: 30, align: 'center', color: '#6B5B3A', haloColor: '#EFE5CF' }); for (const [a, b, s, al] of o.sl || []) chu(c, s, M.X(a), M.Y(b), { sz: 30, w: 600, align: al, color: '#146B43' }); }
    dongChinh(c, o.dong); thanhMau(c, o.tm, 900, 618, 480, 20, o.moc, ng('Độ muối', 'Salinity')); if (dayDu()) chu(c, ng('Lượng nước mỗi năm', 'Water gained and lost in a year'), 44, 662, { sz: 34, w: 700, color: C.navy, halo: false });
  }
  const y0 = tg ? 662 : 688, yB = tg ? 912 : 926, k = tg ? 76 : 64;
  o.hai.forEach((q, i) => {
    const x = tg ? 20 + i * 706 : 40 + i * 690, w = tg ? 694 : 670; rrect(c, x, y0, w, (tg ? 944 : 944) - y0, 16); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
    if (!tg) {
      chu(c, q.ten, x + 22, y0 + 42, { sz: 32, w: 700, color: C.navy, halo: false }); if (dayDu()) chu(c, q.kl, x + 22, y0 + 82, { sz: 30, w: 600, color: q.e > q.p && !q.muoi && !q.song ? '#A84A00' : q.muoi ? '#8E2A7E' : XANH, halo: false });
      const cot = [[x + 62, q.p, XANH, ng('mưa', 'rain'), 1], [x + ng(266, 258), q.e, '#F07800', ng('bốc hơi', 'evaporation'), -1]];
      for (const [xx, v, mau, s, h] of cot) { const L = v * k; muiTenNuoc(c, xx, h > 0 ? yB - 10 - L : yB - 10, h > 0 ? yB - 10 : yB - 10 - L, 30, mau, t); chu(c, vn(v, 2) + ' m', xx + ng(40, 36), yB - 62, { sz: ng(36, 34), w: 700, color: h > 0 ? XANH : '#B85200', halo: false }); chu(c, s, xx + ng(40, 36), yB - 24, { sz: 30, color: C.slate, halo: false }); }
      const xx = x + ng(454, 490); if (q.song) { dongNuoc(c, [[xx, yB - 128], [xx + 50, yB - 146], [xx + 100, yB - 112], [xx + 172, yB - 122]], t, LA, 13); chu(c, q.song, xx, yB - 62, { sz: ng(36, 33), w: 700, color: '#146B43', halo: false }); chu(c, ng('nước sông', 'river water'), xx, yB - 24, { sz: 30, color: C.slate, halo: false }); }
      else if (q.muoi) { dongNuoc(c, [[xx, yB - 92], [xx + 60, yB - 98], [xx + 110, yB - 126], [xx + 172, yB - 140]], t, '#8E2A7E', 13); chu(c, q.ba.split(' từ ')[0].split(' from ')[0], xx, yB - 58, { sz: 31, w: 700, color: '#8E2A7E', halo: false }); chu(c, ng('từ phía nam', 'from south'), xx, yB - 24, { sz: 30, color: C.slate, halo: false }); }
      else chu(c, q.ba, xx - 6, yB - 62, { sz: 30, color: C.slate, halo: false });
    } else {
      chu(c, (q.ngan || q.ten), x + 22, y0 + 66, { chinh: true, szTG: 60, w: 700, color: C.navy, halo: false });
      const so = [[x + 50, q.p, XANH, 1], [x + 290, q.e, '#F07800', -1]]; for (const [xx, v, mau, h] of so) { const L = v * k; muiTenNuoc(c, xx, h > 0 ? yB - 8 - L : yB - 8, h > 0 ? yB - 8 : yB - 8 - L, 44, mau, t); chu(c, vn(v, 1), xx + 54, yB - 12, { chinh: true, szTG: 84, w: 700, color: h > 0 ? XANH : '#C25A00', halo: false }); }
      if (q.song) dongNuoc(c, [[x + 512, yB - 78], [x + 560, yB - 108], [x + 610, yB - 60], [x + 682, yB - 76]], t, LA, 20); if (q.muoi) dongNuoc(c, [[x + 512, yB - 40], [x + 560, yB - 46], [x + 616, yB - 90], [x + 682, yB - 110]], t, '#8E2A7E', 20);
    }
  });
}

/* ================= Cảnh 7: Biển Đông ================= */
const K7 = [khung(40, 196, 530, 630, 102, 120.4, 1.2, 23.2), khung(592, 196, 530, 630, 102, 120.4, 1.2, 23.2)], K7T = [khung(20, 184, 690, 640, 101.7, 120.7, 2.4, 23.2), khung(730, 184, 690, 640, 101.7, 120.7, 2.4, 23.2)];
const noi2 = (a, H, W_, u, v) => { const i = clamp(Math.floor(u), 0, W_ - 2), j = clamp(Math.floor(v), 0, H - 2), p = clamp(u - i, 0, 1), q = clamp(v - j, 0, 1); return (a[j * W_ + i] * (1 - p) + a[j * W_ + i + 1] * p) * (1 - q) + (a[(j + 1) * W_ + i] * (1 - p) + a[(j + 1) * W_ + i + 1] * p) * q; };
/** Hạt gió: n vệt ngắn chạy theo gió trung bình của tháng, chu kỳ 3 s. */
function gio7(c, M, m, t, tg) {
  const U = BD_U[m - 1], V = BD_V[m - 1], g = (lo, la) => [noi2(U, 25, 22, lo - 100.5, la - 0.5), noi2(V, 25, 22, lo - 100.5, la - 0.5)], day = tg ? 5.5 : 3.6; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (let j = 0; j < 10; j++) for (let i = 0; i < 8; i++) {
    const k = j * 8 + i, pha = (troiQua(t) / 3 + rn(k, 3)) % 1, D = 0.11; let lo = M.lo0 + (i + 0.15 + 0.7 * rn(k, 1)) * (M.lo1 - M.lo0) / 8, la = M.la0 + (j + 0.15 + 0.7 * rn(k, 2)) * (M.la1 - M.la0) / 10;
    const [u0, v0] = g(lo, la), di = pha * 3 * D - 0.17; lo += u0 * di; la += v0 * di; const p = [[lo, la]]; for (let s = 0; s < 6; s++) { const [u, v] = g(lo, la); lo += u * 0.028; la += v * 0.028; p.push([lo, la]); }
    const al = Math.min(1, pha * 6, (1 - pha) * 6) * 0.88; if (al <= 0.02) continue; const n = p.length - 1, [x1, y1] = [M.X(p[n][0]), M.Y(p[n][1])], [x0, y0] = [M.X(p[n - 1][0]), M.Y(p[n - 1][1])], q = Math.atan2(y1 - y0, x1 - x0), h = day * 3.1;
    for (const [mau, w] of [['rgba(255,255,255,.75)', day + 3], ['#14284A', day]]) { c.globalAlpha = al; c.strokeStyle = mau; c.fillStyle = mau; c.lineWidth = w; c.beginPath(); p.forEach(([a, b], s) => (s ? c.lineTo(M.X(a), M.Y(b)) : c.moveTo(M.X(a), M.Y(b)))); c.stroke(); c.beginPath(); c.moveTo(x1 + Math.cos(q) * h, y1 + Math.sin(q) * h); c.lineTo(x1 - Math.sin(q) * h * 0.62, y1 + Math.cos(q) * h * 0.62); c.lineTo(x1 + Math.sin(q) * h * 0.62, y1 - Math.cos(q) * h * 0.62); c.closePath(); if (w > day) c.stroke(); c.fill(); }
  }
  c.restore();
}
function bd7(c, M, m, lop, t, tg, i) {
  const nh = lop === 'nhiet';
  trongVien(c, M, () => {
    danLop(c, 'n7' + i, lop + m, M, (g) => {
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (nh) g.drawImage(anh('bt' + i, m, BD_NHIET[m - 1], 92, 78, TM.nhietBD, 3), M.X(101.5), M.Y(23.75), 78 * 0.25 * M.kx, 92 * 0.25 * M.ky);
    else { const [la, lo, H, W_, d] = LUOI_MUOI; g.drawImage(anh('bs' + i, m, BD_MUOI[m - 1], H, W_, TM.muoiBD, 5), M.X(lo - d / 2), M.Y(la - d / 2 + H * d), W_ * d * M.kx, H * d * M.ky); }
    M.lech = [0]; for (const q of nh ? [22, 24, 26, 28, 29] : [32, 32.5, 33, 33.5, 34]) veDang(g, M, nh ? dangTri(`7t${i}${q}`, m, BD_NHIET[m - 1], 92, 78, 101.625, 0.875, 0.25, q, 4, false) : dangTri(`7s${i}${q}`, m, BD_MUOI[m - 1], LUOI_MUOI[2], LUOI_MUOI[3], LUOI_MUOI[1], LUOI_MUOI[0], 0.5, q, 2, false), 'rgba(255,255,255,.85)', tg ? 3 : 1.9);
    });
    gio7(c, M, m, t, tg); dat(c, M, 'bd'); daoBD(c, M);
  });
  const diem = nh ? [[107.6, 20.4, HAI_DIEM[0], [109.4, tg ? 20.7 : 21.35, 'left']], [105.6, 8.2, HAI_DIEM[1], [103.2, 6.1, 'left']]] : [[107.2, 9.3, MUOI_3[0], [103.2, 6.4, 'left']], [107.6, 20.1, MUOI_3[1], [109.4, tg ? 20.7 : 21.35, 'left']], [115.1, 15.1, MUOI_3[2], [115.9, 14.5, 'left']]], mau = nh ? CAM : LUC;
  for (const [lo, la, d, [a, b, al]] of diem) {
    const s = vn(d[m - 1], 1) + (nh ? ' °C' : ''); if (tg && lo > 110) continue; if (coChu()) doan(c, M.X(lo), M.Y(la), M.X(a) + 20, M.Y(b) - 10, '#fff', 7), doan(c, M.X(lo), M.Y(la), M.X(a) + 20, M.Y(b) - 10, C.navy, 3); cham(c, M.X(lo), M.Y(la), C.navy, tg ? 12 : 8);
    nhanHop(c, tg ? vn(d[m - 1], 1) + (nh ? '°' : '') : s, M.X(a) - 6, M.Y(b) + 4, { chinh: true, sz: 34, szTG: 68, w: 700, align: al, color: C.navy, vien: mau });
  }
  if (nh && m >= 6 && m <= 9) { cham(c, M.X(109.35), M.Y(11.4), '#1F8FD6', tg ? 12 : 8); if (dayDu()) chu(c, ng('nước trồi', 'upwelling'), M.X(108.6), M.Y(11.9), { sz: 30, w: 700, align: 'right', color: '#0F5FA0' }); }
}
const MUA7 = (m) => (m >= 11 || m <= 3 ? ng('gió mùa Đông Bắc', 'northeast monsoon') : m >= 6 && m <= 8 ? ng('gió mùa Tây Nam', 'southwest monsoon') : ng('chuyển mùa', 'between monsoons'));
export function canh7(c, t, dk) {
  const tg = toiGian(), K = tg ? K7T : K7, m = dk.thang7, nh = dk.lop === 'nhiet'; nen(c);
  bd7(c, K[0], 1, dk.lop, t, tg, 0); bd7(c, K[1], m, dk.lop, t, tg, 1);
  [[K[0], 1], [K[1], m]].forEach(([M, k], i) => { const s = tg ? ng(TEN_THANG(k), TEN_THANG(k)) : `${TEN_THANG(k)}: ${MUA7(k)}`; chu(c, s, M.x + M.w / 2, tg ? 164 : 184, { chinh: true, sz: 32, szTG: 72, w: 700, align: 'center', color: i ? CAM : XANH, halo: false }); });
  if (!tg) {
    dongChinh(c, nh ? ng('Mùa đông bắc lạnh nam ấm, mùa hè gần như ấm đều', 'Winter: cold north, warm south. Summer: warm almost everywhere') : ng('Mùa mưa, nước sông Mê Công làm mặt biển nhạt đi', 'In the rainy season the Mekong freshens the sea surface'), 1, W / 2, 134);
    thanhMau(c, nh ? TM.nhietBD : TM.muoiBD, 330, 838, 620, 20, nh ? [18, 20, 22, 24, 26, 28, 30] : [31.5, 32, 32.5, 33, 33.5, 34], nh ? ng('Nhiệt độ (°C)', 'Temperature (°C)') : ng('Độ muối', 'Salinity'), nh ? {} : { d: 1 });
    dongDuoi(c, nh ? ng('Biên độ năm: vịnh Bắc Bộ 9,2 °C, ngoài khơi Cà Mau 4,3 °C', 'Annual range: Gulf of Tonkin 9.2 °C, off Ca Mau 4.3 °C') : ng('Ngoài cửa Mê Công: 33,5 (tháng 1–3) → 32,4 (tháng 7–9)', 'Off the Mekong: 33.5 (Jan–Mar) → 32.4 (Jul–Sep)'), 1, W / 2, 940);
    // hai đồ thị theo tháng
    for (const [y0, y1, ten, ds, v0, v1, moc, on] of [[196, 496, ng('Nhiệt độ (°C)', 'Temp. (°C)'), [[HAI_DIEM[1], CAM, ng('Cà Mau', 'Ca Mau'), 1, 30.6], [HAI_DIEM[0], XANH, [ng('vịnh', 'Gulf of'), ng('Bắc Bộ', 'Tonkin')], 7.6, 24.2]], 18.5, 31.5, [20, 25, 30], nh], [520, 826, ng('Độ muối', 'Salinity'), [[MUOI_3[2], '#6B3FA0', ng('giữa biển', 'central basin'), 99, 33.95], [MUOI_3[1], XANH, ng('vịnh Bắc Bộ', 'G. of Tonkin'), 0, 0], [MUOI_3[0], LUC, [ng('cửa', 'off'), ng('Mê Công', 'Mekong')], 1, 31.72]], 30.9, 34.3, [31, 32, 33, 34], !nh]]) {
      const x0 = 1204, x1 = 1384, X = (k) => lerp(x0, x1, (k - 1) / 11), Y = (v) => lerp(y1 - 48, y0 + 56, (v - v0) / (v1 - v0)); rrect(c, 1144, y0, 268, y1 - y0, 12); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = on ? C.orange : C.line; c.lineWidth = on ? 3 : 1.5; c.stroke();
      if (dayDu()) chu(c, ten, 1278, y0 + 38, { sz: 30, w: 700, align: 'center', color: C.navy, halo: false });
      c.strokeStyle = '#DDE6F0'; c.lineWidth = 1.5; c.beginPath(); for (const v of moc) { c.moveTo(x0, Y(v)); c.lineTo(x1, Y(v)); } c.stroke(); for (const v of moc) soTruc(c, String(v), x0 - 10, Y(v) + 10, { align: 'right' }); for (const k of [1, 6, 12]) soTruc(c, ng('T' + k, 'JFMAMJJASOND'[k - 1]), X(k), y1 - 14, { align: 'center' });
      doan(c, X(m), y0 + 52, X(m), y1 - 48, 'rgba(214,95,0,.5)', 3);
      for (const [d, mau] of ds) { c.beginPath(); d.forEach((v, k) => c.lineTo(X(k + 1), Y(v))); c.strokeStyle = mau; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(); cham(c, X(m), Y(d[m - 1]), mau, 7); }
      if (dayDu()) for (const [, mau, s, k, v] of ds) if (v) [s].flat().forEach((d, i) => chu(c, d, k > 12 ? 1402 : X(k) - (k > 5 ? 0 : 2), Y(v) + i * 32, { sz: 30, w: 600, maxW: k > 1 ? 200 : 118, align: k > 12 ? 'right' : k > 5 ? 'center' : 'left', color: mau }));
    }
  } else thanhMau(c, nh ? TM.nhietBD : TM.muoiBD, 440, 840, 560, 32, nh ? [18, 24, 30] : [32, 33, 34], null, { giua: nh ? 24 : 33 });
}

/* ================= Cảnh 8: mật độ ================= */
const SIG = { 'ca-hai': () => truongSigma('ca-hai'), nhiet: () => truongSigma('nhiet', undefined, NEN.s), muoi: () => truongSigma('muoi', NEN.t) };
const AN8 = [['ca-hai', 'sigma', C.navy, ng('cả nhiệt độ và độ muối', 'temperature and salinity')], ['nhiet', 'sigmaT', '#F07800', ng('chỉ nhiệt độ', 'temperature only')], ['muoi', 'sigmaS', LA, ng('chỉ độ muối', 'salinity only')]];
export function canh8(c, t, dk) {
  const tg = toiGian(), M = tg ? KTG : KBT, k = dk.doi8, P = trucVi(1136, 1398, 20.5, 28.3); nen(c);
  const gh = k === 'ca-hai' ? Math.min(ep(t, 0.5, 1.2), 1 - ep(t, 5, 5.8)) : 0, u = ep(t, 3.5, 5.2); // ghép hai bản đồ
  const veMat = (M2, ten, a, tm, al) => { if (al <= 0) return; c.save(); c.globalAlpha *= al; rrect(c, M2.x, M2.y, M2.w, M2.h, 10); c.clip(); c.drawImage(lop('gh' + ten, M, (g) => { veAnh(g, M, anh(ten, ten, a, HG, 360, tm, 2)); dat(g, M); }), M2.x, M2.y, M2.w, M2.h); c.restore(); }; // đất liền vẽ sẵn trong lớp, để khi lớp mờ dần đất không lộ màu của biển
  trongVien(c, M, () => {
    danLop(c, 'm8', k, M, (g) => { veAnh(g, M, anh('m8', k, SIG[k], HG, 360, TM.sigma, 2)); xichDao(g, M); for (const q of [22, 24, 26, 27]) veDang(g, M, dangTri('8' + q, k, SIG[k], HG, 360, LO0, LA0, 1, q, 4), 'rgba(255,255,255,.85)', tg ? 3.4 : 2.2); dat(g, M); }); daoTG(c, M, tg ? { la1: 31, la2: 20 } : { la1: 25, la2: 16.5 });
    if (gh > 0) {
      c.save(); c.globalAlpha = gh; c.fillStyle = '#EAF1F8'; c.fillRect(M.x, M.y, M.w, M.h); c.restore();
      const s = lerp(0.485, 1, u), w = M.w * s, h = M.h * s, yy = M.y + (M.h - h) / 2, tr = lerp(M.x + 8, M.x + (M.w - w) / 2, u), ph = lerp(M.x + M.w - w - 8, M.x + (M.w - w) / 2, u), A = khung(tr, yy, w, h, M.lo0, M.lo1, M.la0, M.la1), B = khung(ph, yy, w, h, M.lo0, M.lo1, M.la0, M.la1);
      veMat(A, 't8', NHIET_TB, TM.nhiet, gh * (1 - 0.35 * u)); veMat(B, 's8', MUOI, TM.muoi, gh * (u > 0 ? 0.5 + 0.5 * (1 - u) : 1)); c.save(); c.globalAlpha = gh * (1 - ep(t, 3.4, 3.9)); if (c.globalAlpha > 0.01) { daoTG(c, A, { la1: 30, la2: 12, lo: ng(106, 88), sz: tg ? 30 : 22 }); daoTG(c, B, { la1: 30, la2: 12, lo: ng(106, 88), sz: tg ? 30 : 22 }); } c.restore();
      const a = gh * (1 - ep(t, 3.4, 3.9)); chu(c, ng('nhiệt độ', 'temperature'), A.x + A.w / 2, A.y - (tg ? 24 : 18), { chinh: true, sz: 40, szTG: 72, w: 700, align: 'center', color: CAM, a }); chu(c, ng('độ muối', 'salinity'), B.x + B.w / 2, B.y - (tg ? 24 : 18), { chinh: true, sz: 40, szTG: 72, w: 700, align: 'center', color: LUC, a });
      chu(c, '+', M.x + M.w / 2, A.y - (tg ? 20 : 14), { chinh: true, sz: 56, szTG: 90, w: 700, align: 'center', color: C.navy, a }); chu(c, ng('ghép lại thành mật độ', 'together they give density'), M.x + M.w / 2, A.y + A.h + (tg ? 84 : 56), { chinh: true, sz: 38, szTG: 66, w: 700, align: 'center', color: C.navy, a });
    }
  });
  const a = 1 - gh;
  if (a > 0 && k === 'ca-hai') {
    const g = (lo, la, s1, s2, mau, hc, dy) => { cham(c, M.X(lo), M.Y(la), mau, tg ? 15 : 9); chu(c, phay(s1), M.X(lo) + (tg ? 24 : 18), M.Y(la) + dy, { chinh: true, sz: 40, szTG: 76, w: 700, color: '#fff', haloColor: hc }); if (dayDu() && s2) chu(c, s2, M.X(lo) + 18, M.Y(la) + dy + 34, { sz: 30, w: 600, color: '#fff', haloColor: hc }); };
    c.save(); c.globalAlpha = a; g(320, 24.5, '25,3', ng('mặn nhất', 'saltiest'), '#F07800', '#1F4E8C', 12); g(320, 58, '27,3', '', '#F07800', '#1A1F55', tg ? -8 : 2);
    chu(c, '21,8'.replace(',', ng(',', '.')), M.X(195), M.Y(2) + 12, { chinh: true, sz: 40, szTG: 76, w: 700, align: 'center', color: '#5A3A00', haloColor: '#FFF4D6' }); c.restore();
  }
  if (!tg) {
    luoiVi(c, M); khungVi(c, P, M, [22, 24, 26, 28], ng('σ₀ (kg/m³)', 'σ₀ (kg/m³)'), C.navy);
    for (const [q, d, mau] of [...AN8].reverse()) duongVi(c, P, M, DUONG[d], -64, 64, mau, q === k ? 9 : 5, null, q === k ? 1 : 0.62);
    thanhMau(c, TM.sigma, 340, 826, 740, 24, [20, 22, 24, 26, 28], 'σ₀ (kg/m³)');
    dongChinh(c, k === 'ca-hai' ? ng('Nặng nhất ở vĩ độ cao, nơi nước lạnh; không phải nơi mặn nhất', 'Heaviest at high latitudes, where it is cold; not where it is saltiest') : k === 'nhiet' ? ng('Chỉ nhiệt độ thay đổi: từ 5°N tới 60°N nặng thêm 5,2 kg/m³', 'Temperature only: 5.2 kg/m³ heavier from 5°N to 60°N') : ng('Chỉ độ muối thay đổi: từ 5°N tới 60°N nhẹ đi 0,5 kg/m³', 'Salinity only: 0.5 kg/m³ lighter from 5°N to 60°N'));
    if (dayDu()) { let x = 100; for (const [q, , mau, s] of AN8) { doan(c, x, 922, x + 54, 922, mau, q === k ? 10 : 6); chu(c, s, x + 68, 933, { sz: 32, w: q === k ? 700 : 400, color: C.ink, halo: false }); x += ng({ 'ca-hai': 520, nhiet: 360, muoi: 0 }, { 'ca-hai': 520, nhiet: 400, muoi: 0 })[q]; } }
  } else { thanhMau(c, TM.sigma, 90, 826, 560, 34, [20, 24, 28], null, { giua: 24 }); chu(c, k === 'ca-hai' ? ng('lạnh thì nặng', 'cold is heavy') : k === 'nhiet' ? ng('chỉ nhiệt độ', 'temp. only') : ng('chỉ độ muối', 'salinity only'), 1400, 906, { chinh: true, szTG: 80, w: 700, align: 'right', color: C.navy, halo: false }); }
}
