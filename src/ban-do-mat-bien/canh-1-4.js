// Cảnh 1–4: nhiệt độ theo vĩ độ → theo mùa → hai bờ đại dương → độ muối hiện ra từ các chấm Argo.
import { W, TOP, SRC_Y, C, F, TAU, ST, LA_EN, ng, vn, clamp, lerp, prog, ease, ep, rn, dayDu, toiGian, coChu, rrect, oval, sac, chu, nhanHop, chuThich, dongChu } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { cham, doan, soTruc, troiQua } from '../phan-tang-nuoc-bien/ve-rieng.js';
import { HG, LA0, LO0, MUOI, DUONG, NHIET_THANG, CHAM } from './giai-ma.js';
import { CHAM_NAM, BON_DIEM } from './du-lieu.js';
import { NHIET_TB, nhietThang, truongBien, truongLech, theoVi } from './vat-ly.js';
import { danLop, danCham, TM, anh, dangTri, veDang, khung, trongKhung, veAnh, dat, trongVien, daoTG, luoiVi, xichDao, thanhMau, khungVi, trucVi, duongVi } from './ban-do.js';

export const nen = (c) => { c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP); };
/** Dòng chính của cảnh, trên bản đồ; chỉ ở mức đầy đủ. */
export const dongChinh = (c, s, a = 1, x = W / 2, y = 142, o = {}) => { if (dayDu() && a > 0) chu(c, s, x, y, { sz: 38, w: 700, align: 'center', color: C.navy, halo: false, a, maxW: 1390, ...o }); };
export const dongDuoi = (c, s, a = 1, x = W / 2, y = 934, o = {}) => { if (dayDu() && a > 0) chu(c, s, x, y, { sz: 36, w: 600, align: 'center', color: C.navy, halo: false, a, ...o }); };
/** Khung bản đồ thế giới: có đồ thị bên phải, hoặc gần kín màn ở mức tối giản. */
export const KTG = khung(20, 104, 1400, 690, 20, 380, -66, 74), KBT = khung(100, 168, 980, 632, 20, 380, -66, 74), KRONG = khung(100, 168, 1310, 590, 20, 380, -66, 74), KTHAP = khung(100, 168, 980, 500, 20, 380, -62, 72);
const CAM = '#D65F00', VANG = '#C98A00', LUC = '#0E6E6E';

/* ================= Cảnh 1: nhiệt độ theo vĩ độ ================= */
const vachSang = (t) => (t < 7 ? lerp(-66, 0, prog(t, 0.8, 7)) : lerp(0, 74, prog(t, 10.2, 15)));
function matTroi(c, x, y, r) { c.save(); c.translate(x, y); c.strokeStyle = '#FFC93C'; c.lineWidth = r * 0.22; c.lineCap = 'round'; for (let k = 0; k < 12; k++) { const g = k * TAU / 12; c.beginPath(); c.moveTo(Math.cos(g) * r * 1.35, Math.sin(g) * r * 1.35); c.lineTo(Math.cos(g) * r * 1.75, Math.sin(g) * r * 1.75); c.stroke(); } oval(c, 0, 0, r, r, '#FFC93C'); c.restore(); }
export function canh1(c, t) {
  const tg = toiGian(), M = tg ? KTG : KBT, la = vachSang(t), xong = ep(t, 15.2, 16.2), P = trucVi(1136, 1398, -3, 31), Q = trucVi(1136, 1398, 0, 262); nen(c);
  trongVien(c, M, () => {
    danLop(c, 'n1', 'n', M, (g) => veAnh(g, M, anh('t1', 'tb', NHIET_TB, HG, 360, TM.nhiet, 2))); c.fillStyle = 'rgba(251,252,253,.76)'; c.fillRect(M.x, M.y, M.w, Math.max(0, M.Y(la) - M.y)); // phía bắc vạch sáng: chưa quét tới, để mờ
    xichDao(c, M);
    if (xong > 0) { c.save(); c.globalAlpha = xong; danLop(c, 'd1', 'd', M, (g) => veDang(g, M, dangTri('28', 'tb', NHIET_TB, HG, 360, LO0, LA0, 1, 28, 3), '#fff', tg ? 5 : 3.4)); doan(c, M.x, M.Y(6), M.x + M.w, M.Y(6), C.navy, tg ? 5 : 3, [16, 9]); c.restore(); }
    dat(c, M);
    if (la < 74) { const y = M.Y(la), g = c.createLinearGradient(0, y - 26, 0, y + 26); g.addColorStop(0, 'rgba(255,214,90,0)'); g.addColorStop(0.5, 'rgba(255,224,120,.85)'); g.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = g; c.fillRect(M.x, y - 26, M.w, 52); doan(c, M.x, y, M.x + M.w, y, '#FFF6D0', 4); }
    daoTG(c, M, tg ? { la1: 31, la2: 19 } : { la1: 25, la2: 16.5 });
  });
  if (la < 74) matTroi(c, M.x + M.w - (tg ? 60 : 34), M.Y(la), tg ? 24 : 15);
  if (!tg) {
    luoiVi(c, M); khungVi(c, P, M, [0, 10, 20, 30], ng('Nhiệt độ (°C)', 'Temperature (°C)'), CAM);
    duongVi(c, Q, M, DUONG.nang, -66, 66, VANG, 4, [12, 8], 0.22); duongVi(c, P, M, DUONG.nhiet, -66, 66, CAM, 7, null, 0.16);
    const b = Math.min(66, la); if (la > -65.9) { duongVi(c, Q, M, DUONG.nang, -66, b, VANG, 4, [12, 8]); duongVi(c, P, M, DUONG.nhiet, -66, b, CAM, 7); }
    if (dayDu()) { doan(c, 1126, 903, 1164, 903, VANG, 5, [11, 7]); chu(c, ng('nắng biển nhận', 'sunlight absorbed'), 1174, 913, { sz: 30, w: 600, color: '#8A6000', halo: false, maxW: 236 }); }
    if (la > -60 && la < 66) { const v = theoVi(DUONG.nhiet, la); cham(c, P.X(v), M.Y(la), CAM, 11); if (dayDu()) chu(c, vn(v, 1) + ' °C', P.X(v) + (v > 13 ? -20 : 20), M.Y(la) - 16, { sz: 32, w: 700, align: v > 13 ? 'right' : 'left', color: CAM }); }
    if (xong > 0 && dayDu()) {
      const a2 = ep(t, 17.4, 18.2), tron1 = (y) => cham(c, P.X(theoVi(DUONG.nhiet, y)), M.Y(y), y === 6 ? CAM : C.navy, y === 6 ? 13 : 8);
      c.save(); c.globalAlpha = xong; c.restore(); chu(c, '28,2 °C'.replace(',', ng(',', '.')), P.X(25.4), M.Y(6) + 12, { sz: 34, w: 700, align: 'right', color: CAM, a: xong });
      if (a2 > 0) { c.save(); c.globalAlpha = a2; for (const y of [5, 15, 30, 45]) tron1(y); c.restore(); for (const [y, s] of [[12, '−1 °C'], [37, '−11 °C']]) chu(c, s, P.X(theoVi(DUONG.nhiet, y)) - 26, M.Y(y), { sz: 30, w: 600, align: 'right', color: C.navy, a: a2 }); }
      c.save(); c.globalAlpha = xong; tron1(6); c.restore();
    }
    thanhMau(c, TM.nhiet, 340, 826, 740, 24, [0, 5, 10, 15, 20, 25, 30], ng('Nhiệt độ (°C)', 'Temp. (°C)'));
  } else {
    thanhMau(c, TM.nhiet, 90, 826, 520, 34, [0, 15, 30], null, { giua: 15 });
    if (la < 74) chu(c, `${vn(theoVi(DUONG.nhiet, clamp(la, -60, 64)), 1)} °C`, 1390, 912, { chinh: true, szTG: 104, w: 700, align: 'right', color: CAM, halo: false });
    else chu(c, ng('28,2 °C ở 6°N', '28.2 °C at 6°N'), 1400, 906, { chinh: true, szTG: 88, w: 700, align: 'right', color: CAM, halo: false });
  }
  dongChinh(c, ng('Vạch sáng đi từ Nam Cực lên Bắc Cực', 'A band of light sweeps from south to north'), 1 - ep(t, 7.2, 7.7));
  dongChinh(c, ng('Xích đạo: 27,5 °C. Đây có phải nơi ấm nhất không?', 'Equator: 27.5 °C. Is this the warmest place?'), Math.min(ep(t, 7.5, 8), 1 - ep(t, 11.8, 12.3)), W / 2, 142, { color: '#B34700' });
  dongChinh(c, ng('Ấm nhất ở khoảng 6°N, không phải đúng xích đạo', 'Warmest near 6°N, not exactly on the equator'), xong);
  if (xong > 0 && dayDu()) chu(c, ng('trên 28 °C', 'above 28 °C'), M.X(178), M.Y(-4.5) + 12, { sz: 32, w: 700, align: 'center', color: '#fff', haloColor: '#A84300', a: xong });
  dongDuoi(c, ng('Từ 5°N tới 15°N chỉ lạnh đi 1 °C; từ 30°N tới 45°N lạnh đi 11 °C', 'From 5°N to 15°N: 1 °C colder. From 30°N to 45°N: 11 °C colder'), ep(t, 17.4, 18.2), 596, 934, { maxW: 1020 });
}

/* ================= Cảnh 2: theo mùa ================= */
export const TEN_THANG = (m) => ng(`Tháng ${m}`, ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]);
// Điểm 4 nằm sát quần đảo Hoàng Sa: số 4 đặt trên đất liền phía bắc (hai số sau), nối với chấm ở đúng vị trí, để không che đảo.
const DIEM2 = [[135.1, 38.1], [160.1, 0.1], [220.1, -54.9], [115.1, 18.1, 108, 32]];
const TEN2 = [ng('1  Biển Nhật Bản', '1  Sea of Japan'), ng('2  Xích đạo, 160°E', '2  Equator, 160°E'), ng('3  Nam đại dương', '3  Southern Ocean'), ng('4  Bắc Biển Đông', '4  N East Vietnam Sea')];
const MAU2 = ['#8E2A7E', '#C2460A', '#1B4E8F', '#0E7C74'];
/** Giá trị ở tháng lẻ th (1…13) từ 12 giá trị giữa tháng. */
const noiThang = (d, th) => { const u = (((th - 1) % 12) + 12) % 12, i = Math.floor(u); return lerp(d[i], d[(i + 1) % 12], u - i); };
export function canh2(c, t, dk) {
  const tg = toiGian(), M = tg ? KTG : KTHAP, th = ((dk.thang2 - 1 + t) % 12) + 1, m = Math.floor(th + 1e-6), P = trucVi(1136, 1398, -3, 31), B = trucVi(1136, 1398, 0, 12), bien = dk.bien; nen(c);
  const kh = Math.round(th * 20) / 20, tr = bien ? null : nhietKho(kh);
  trongVien(c, M, () => {
    if (bien) {
      danLop(c, 'b2', 'b', M, (g) => { veAnh(g, M, anh('b2', 'bien', truongBien, HG, 360, TM.bien, 2)); xichDao(g, M); for (const [k, mau, net] of [[2, '#1B4E8F', 9], [8, '#C2260A', 0]]) veDang(g, M, dangTri('28t' + k, k, () => nhietThang(k), HG, 360, LO0, LA0, 1, 28, 4), mau, tg ? 6 : 4, net); });
    } else { veAnh(c, M, anh('t2', kh, tr, HG, 360, TM.nhiet)); xichDao(c, M); veDang(c, M, dangTri('28m', kh, tr, HG, 360, LO0, LA0, 1, 28, 3), '#fff', tg ? 6 : 4); }
    dat(c, M); daoTG(c, M, tg ? { la1: 31, la2: 21, lo: 144 } : { la1: 28, la2: 19, lo: 142 });
    DIEM2.forEach(([lo, la, lo2 = lo, la2 = la], i) => { const r = tg ? 30 : 19, x = M.X(lo2), y = M.Y(la2); if (lo2 !== lo) { doan(c, M.X(lo), M.Y(la), x, y, '#fff', tg ? 9 : 6); doan(c, M.X(lo), M.Y(la), x, y, MAU2[i], tg ? 5 : 3); oval(c, M.X(lo), M.Y(la), tg ? 9 : 6, tg ? 9 : 6, '#fff'); oval(c, M.X(lo), M.Y(la), tg ? 6.5 : 4.2, tg ? 6.5 : 4.2, MAU2[i]); } oval(c, x, y, r + 3, r + 3, '#fff'); oval(c, x, y, r, r, MAU2[i]); if (coChu()) dongChu(c, String(i + 1), x, y + r * 0.52, tg ? 44 : 28, { w: 700, align: 'center', color: '#fff' }); });
  });
  if (!tg) {
    luoiVi(c, M, [60, 30, 0, -30, -60]);
    if (dayDu()) { chu(c, TEN_THANG(m), 100, 146, { sz: 50, w: 700, color: CAM, halo: false }); chu(c, ng('Xích đạo gần như không có mùa, vĩ độ trung bình thay đổi nhiều nhất', 'Almost no seasons at the equator; mid-latitudes change most'), 1410, 144, { sz: 32, w: 700, align: 'right', color: C.navy, halo: false, maxW: 1060 }); }
    if (bien) {
      khungVi(c, B, M, [0, 4, 8, 12], ng('Biên độ năm (°C)', 'Annual range (°C)'), '#A04800');
      c.save(); c.beginPath(); c.moveTo(B.X(0), M.Y(-60)); for (let la = -60; la <= 64; la++) c.lineTo(B.X(theoVi(DUONG.bien, la)), M.Y(la)); c.lineTo(B.X(0), M.Y(64)); c.closePath(); c.fillStyle = 'rgba(243,166,75,.45)'; c.fill(); c.restore(); duongVi(c, B, M, DUONG.bien, -60, 64, '#D3620C', 6);
      if (dayDu()) for (const [y, a, s] of [[38, '30–45°N', '9,2 °C'], [-38, '30–45°S', '5,2 °C']]) { chu(c, a, B.X(0.3), M.Y(y) - 4, { sz: 30, w: 600, color: C.navy }); chu(c, s.replace(',', ng(',', '.')), B.X(0.3), M.Y(y) + 34, { sz: 34, w: 700, color: '#A04800' }); }
      thanhMau(c, TM.bien, 360, 692, 220, 22, [0, 10, 20], ng('Biên độ năm (°C)', 'Range (°C)'));
      if (dayDu()) { for (const [x, mau, s, net] of [[622, '#1B4E8F', ng('28 °C tháng 2', '28 °C Feb'), [14, 8]], [906, '#C2260A', ng('tháng 8', 'Aug')]]) { doan(c, x, 703, x + 46, 703, mau, 6, net); chu(c, s, x + 56, 714, { sz: 30, w: 600, color: mau, halo: false }); } }
    } else {
      khungVi(c, P, M, [0, 10, 20, 30], ng('Nhiệt độ (°C)', 'Temperature (°C)'), CAM);
      const hep = (k, f) => nhoDai(k, f), lo1 = hep('min', Math.min), hi1 = hep('max', Math.max);
      c.beginPath(); for (let la = -60; la <= 64; la++) c.lineTo(P.X(theoVi(lo1, la)), M.Y(la)); for (let la = 64; la >= -60; la--) c.lineTo(P.X(theoVi(hi1, la)), M.Y(la)); c.closePath(); c.fillStyle = 'rgba(240,120,0,.2)'; c.fill();
      const i = m - 1, u = th - m, a = NHIET_THANG[i], b = NHIET_THANG[(i + 1) % 12], nay = a.map((v, k) => lerp(v, b[k], u)); duongVi(c, P, M, nay, -60, 64, CAM, 7);
      if (dayDu()) chu(c, ng('dải: cả năm', 'band: whole year'), P.X(14), M.Y(-52), { sz: 30, w: 600, align: 'center', color: '#8A4A10' });
      thanhMau(c, TM.nhiet, 372, 692, 470, 22, [0, 10, 20, 30], ng('Nhiệt độ (°C)', 'Temp. (°C)')); if (dayDu()) { doan(c, 876, 703, 922, 703, '#9FB2C8', 9); doan(c, 877, 703, 921, 703, '#fff', 5); chu(c, '28 °C', 932, 714, { sz: 30, w: 600, color: C.navy, halo: false }); }
    }
    // bốn đường nhiệt độ năm
    BON_DIEM.forEach((d, i) => {
      const x0 = 40 + i * 346, w = 322, y0 = 768, h = 176; rrect(c, x0, y0, w, h, 12); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
      const mi = Math.min(...d), ma = Math.max(...d), X = (k) => x0 + 22 + (w - 44) * (k - 1) / 12, Y = (v) => lerp(y0 + h - 12, y0 + 84, v / 31);
      if (dayDu()) { chu(c, TEN2[i], x0 + 16, y0 + 36, { sz: 30, w: 700, color: MAU2[i], halo: false, maxW: w - 30 }); chu(c, `${vn(mi, 1)} → ${vn(ma, 1)} °C`, x0 + 16, y0 + 74, { sz: 32, w: 600, color: C.ink, halo: false }); }
      doan(c, X(1), Y(0), X(13), Y(0), '#DDE6F0', 2); c.beginPath(); for (let k = 1; k <= 13.001; k += 0.25) c.lineTo(X(k), Y(noiThang(d, k))); c.strokeStyle = MAU2[i]; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke();
      doan(c, X(th), y0 + 84, X(th), y0 + h - 10, 'rgba(84,110,143,.45)', 2); cham(c, X(th), Y(noiThang(d, th)), MAU2[i], 9);
    });
  } else {
    chu(c, bien ? ng('biên độ', 'range') : ng(TEN_THANG(m), TEN_THANG(m).slice(0, 3)), 40, 912, { chinh: true, szTG: 84, w: 700, color: CAM, halo: false });
    BON_DIEM.forEach((d, i) => { const X = (bien ? 400 : 440) + i * (bien ? 252 : 245), v = bien ? Math.max(...d) - Math.min(...d) : noiThang(d, th); chu(c, vn(v, bien ? 1 : 0) + '°', X + 62, 912, { chinh: true, szTG: bien ? 66 : 76, w: 700, color: MAU2[i], halo: false }); oval(c, X + 24, 886, 30, 30, MAU2[i]); if (coChu()) dongChu(c, String(i + 1), X + 24, 902, 44, { w: 700, align: 'center', color: '#fff' }); });
  }
}
let kT = null, vT = null; function nhietKho(k) { if (kT !== k) { kT = k; vT = nhietThang(k); } return vT; }
const DAI = {}; function nhoDai(k, f) { if (!DAI[k]) DAI[k] = NHIET_THANG[0].map((_, i) => f(...NHIET_THANG.map((d) => d[i]))); return DAI[k]; }

/* ================= Cảnh 3: hai bờ đại dương ================= */
const BO3 = {
  '25N': { la: 25, ten: '25°N', tay: [123, 130, 25.8], dong: [242, 247, 20.7], h: [23, 27], s: ng('Ở 25°N, phía đông Thái Bình Dương lạnh hơn phía tây hơn 5 °C', 'At 25°N the eastern Pacific is over 5 °C colder than the west'),
    am: [[126, 14], [123.5, 22], [128, 29], [137, 33], [150, 36]], lanh: [[232, 47], [235.5, 40], [239, 33], [245, 25], [247, 17]] },
  xd: { la: 0, ten: ng('Xích đạo', 'Equator'), tay: [150, 165, 29.5], dong: [250, 270, 24.2], h: [-3, 3], s: ng('Ở xích đạo, phía đông Thái Bình Dương lạnh hơn phía tây hơn 5 °C', 'On the equator the eastern Pacific is over 5 °C colder than the west'),
    am: [[238, 5], [215, 6], [192, 6], [170, 5]], lanh: [[277, -9], [270, -3.5], [255, -2], [235, -2], [214, -2]] },
  '20S': { la: -20, ten: '20°S', tay: [155, 165, 25.7], dong: [280, 288, 19.8], h: [-24, -16], s: ng('Ở 20°S, bờ tây Nam Mỹ lạnh hơn biển phía đông Úc gần 6 °C', 'At 20°S, water off western South America is nearly 6 °C colder than off eastern Australia'),
    am: [[160, -8], [154, -16], [154.5, -26], [153, -34], [158, -40]], lanh: [[283, -47], [284.5, -37], [286, -27], [284.5, -17], [278, -10]] },
};
/** Đường cong qua các điểm [kinh, vĩ], trả hàm vị trí theo u trong 0…1. */
function duongCong3(M, p) {
  const q = p.map(([lo, la]) => [M.X(lo), M.Y(la)]), n = q.length - 1;
  return (u) => { const s = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(s)), v = s - i, a = q[Math.max(0, i - 1)], b = q[i], d = q[i + 1], e = q[Math.min(n, i + 2)], f = (k) => 0.5 * (2 * b[k] + (d[k] - a[k]) * v + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * v * v + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * v ** 3); return [f(0), f(1)]; };
}
export function haiLuu(c, M, p, t, mau, day = 13) {
  const f = duongCong3(M, p), n = 44; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, m, b] of [[day + 7, '#fff', 0.93], [day, mau, 0.93]]) { c.beginPath(); for (let k = 0; k <= n * b; k++) { const [x, y] = f(k / n); k ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = m; c.lineWidth = w; c.stroke(); }
  const [x1, y1] = f(1), [x0, y0] = f(0.9), g = Math.atan2(y1 - y0, x1 - x0), h = day * 2.5; c.translate(x1, y1); c.rotate(g); c.beginPath(); c.moveTo(0, 0); c.lineTo(-h, -h * 0.62); c.lineTo(-h, h * 0.62); c.closePath(); c.fillStyle = mau; c.strokeStyle = '#fff'; c.lineWidth = 7; c.stroke(); c.fill(); c.restore();
  for (let k = 0; k < 4; k++) { const u = ((troiQua(t) * 0.2 + k / 4) % 1) * 0.86, [x, y] = f(u), [a, b] = f(u + 0.02), q = Math.atan2(b - y, a - x), s = day * 0.42; c.save(); c.globalAlpha *= Math.min(1, u * 8, (0.86 - u) * 8); c.translate(x, y); c.rotate(q); c.strokeStyle = '#fff'; c.lineWidth = day * 0.24; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-s, -s); c.lineTo(s * 0.5, 0); c.lineTo(-s, s); c.stroke(); c.restore(); }
}
export function canh3(c, t, dk) {
  const tg = toiGian(), M = tg ? KTG : KRONG, o = BO3[dk.bo], A = '#C2460A', B = '#1B4E8F'; nen(c);
  trongVien(c, M, () => {
    danLop(c, 'l3', 'l', M, (g) => veAnh(g, M, anh('l3', 'lech', truongLech, HG, 360, TM.lech, 2))); doan(c, M.x, M.Y(0), M.x + M.w, M.Y(0), 'rgba(84,110,143,.6)', 1.8, [10, 8]); doan(c, M.x, M.Y(o.la), M.x + M.w, M.Y(o.la), C.navy, tg ? 7 : 4.5);
    dat(c, M); daoTG(c, M, dk.bo === '25N' ? (tg ? { la1: -10, la2: -21, lo: 150 } : { la1: -1, la2: -10, lo: 136 }) : dk.bo === 'xd' ? { la1: 36, la2: tg ? 25 : 27 } : tg ? { la1: 31, la2: 20 } : { la1: 27, la2: 18 });
    haiLuu(c, M, o.am, t, A, tg ? 19 : 13); haiLuu(c, M, o.lanh, t, '#1F6FC0', tg ? 19 : 13);
    for (const [d, mau] of [[o.tay, A], [o.dong, B]]) { const x = M.X(d[0]), w = M.X(d[1]) - x, y = M.Y(o.h[1]), h = M.Y(o.h[0]) - y; rrect(c, x, y, w, h, 4); c.strokeStyle = '#fff'; c.lineWidth = tg ? 13 : 9; c.stroke(); c.strokeStyle = C.navy; c.lineWidth = tg ? 7 : 4.5; c.stroke(); }
  });
  // nhiệt độ hai khung, đặt ở phía giữa đại dương
  const y = M.Y(o.la), s1 = vn(o.tay[2], 1) + (tg ? '°' : ' °C'), s2 = vn(o.dong[2], 1) + (tg ? '°' : ' °C'), dy = tg ? 36 : 14;
  const yS = dk.bo === 'xd' ? M.Y(tg ? -19 : -15) : dk.bo === '25N' ? y + (tg ? 66 : 48) : y - (tg ? 76 : 48), xT = dk.bo === 'xd' ? M.X(141) : M.X(o.tay[1]) + (tg ? 14 : 18);
  nhanHop(c, s1, xT, yS + dy, { chinh: true, sz: 42, szTG: 64, w: 700, color: A, vien: A }); nhanHop(c, s2, M.X(o.dong[0]) - (tg ? 14 : 18), yS + dy, { chinh: true, sz: 42, szTG: 64, w: 700, align: 'right', color: B, vien: B });
  if (!tg) {
    luoiVi(c, M);
    dongChinh(c, o.s);
    if (dayDu()) {
      const nh = { '20S': [[171, -31.5, 'left'], [277, -44, 'right']], '25N': [[152, 36, 'left'], [227, 46, 'right']], xd: [[206, 12, 'center'], [262, -28.5, 'right']] }[dk.bo];
      chu(c, dk.bo === 'xd' ? ng('gió Tín phong dồn nước ấm về phía tây', 'trade winds push warm water west') : ng('hải lưu ấm', 'warm current'), M.X(nh[0][0]), M.Y(nh[0][1]), { sz: 32, w: 700, align: nh[0][2], color: A }); chu(c, dk.bo === 'xd' ? ng('nước lạnh trồi lên', 'cold water wells up') : ng('hải lưu lạnh, nước trồi', 'cold current, upwelling'), M.X(nh[1][0]), M.Y(nh[1][1]), { sz: 32, w: 700, align: nh[1][2], color: B });
      chu(c, ng('trên 45°N: bờ đông ấm hơn', 'above 45°N: east side warmer'), M.x + M.w - 14, M.Y(69.5), { sz: 30, w: 600, align: 'right', color: '#8A3A00' });
    }
    thanhMau(c, TM.lech, 830, 776, 560, 22, [-6, -3, 0, 3, 6], ng('So với trung bình của vĩ độ (°C)', 'Compared with the latitude mean (°C)'), { dau: true });
    ['25N', 'xd', '20S'].forEach((k, i) => { const q = BO3[k], x = 100 + i * 444, w = 422, ch = k === dk.bo; rrect(c, x, 850, w, 94, 14); c.fillStyle = ch ? '#FFF3E6' : '#fff'; c.fill(); c.strokeStyle = ch ? C.orange : C.line; c.lineWidth = ch ? 3.5 : 1.5; c.stroke(); if (dayDu()) { chu(c, q.ten, x + 18, 909, { sz: 32, w: 700, color: C.navy, halo: false }); chu(c, ng('phía tây', 'west'), x + ng(176, 186), 888, { sz: 30, color: C.slate, halo: false }); chu(c, vn(q.tay[2], 1), x + w - 14, 888, { sz: 32, w: 700, align: 'right', color: A, halo: false }); chu(c, ng('phía đông', 'east'), x + ng(176, 186), 928, { sz: 30, color: C.slate, halo: false }); chu(c, vn(q.dong[2], 1), x + w - 14, 928, { sz: 32, w: 700, align: 'right', color: B, halo: false }); } });
  } else { thanhMau(c, TM.lech, 90, 826, 560, 34, [-6, 0, 6], null, { dau: true, giua: 0 }); chu(c, o.ten, 1390, 912, { chinh: true, szTG: 100, w: 700, align: 'right', color: C.navy, halo: false }); }
}

/* ================= Cảnh 4: độ muối từ các chấm Argo ================= */
const MAU_CHAM = Array.from({ length: 24 }, (_, k) => TM.muoi.mau(32 + 5.5 * (k + 0.5) / 24));
/** Số chấm đã hiện ở năm (lẻ) n. */
function soCham(n) { const u = clamp(n - 2005, 0, 18), i = Math.min(17, Math.floor(u)), a = i ? CHAM_NAM[i - 1] : 0; return Math.round(lerp(a, CHAM_NAM[i], u - i)); }
/** Phao Argo: thân trụ, ăng ten; (x, y) là đỉnh thân. */
function phao(c, x, y, k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k); doan(c, 0, 0, 0, -34, '#33475F', 4); oval(c, 0, -36, 4.5, 4.5, C.orange); const g = c.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, '#E9A800'); g.addColorStop(0.45, '#FFE27A'); g.addColorStop(1, '#C98A00');
  rrect(c, -15, 0, 30, 86, 12); c.fillStyle = g; c.fill(); c.strokeStyle = '#7A5400'; c.lineWidth = 2; c.stroke(); c.fillStyle = C.navy; c.fillRect(-15, 20, 30, 7); rrect(c, -19, 4, 38, 9, 4); c.fillStyle = '#F7FAFC'; c.fill(); c.stroke(); c.restore();
}
export function canh4(c, t) {
  const tt = t - 22, tg = toiGian(), M = tg ? KTG : KBT, nam = 2005.12 + 17.88 * prog(tt, 0.3, 15.4), n = soCham(nam), lien = ep(tt, 15.8, 18.4), P = trucVi(1136, 1398, 32, 36.4); nen(c);
  trongVien(c, M, () => {
    c.fillStyle = '#E9F0F6'; c.fillRect(M.x, M.y, M.w, M.h); doan(c, M.x, M.Y(0), M.x + M.w, M.Y(0), 'rgba(84,110,143,.45)', 1.8, [10, 8]);
    if (lien < 1) {
      const r = tg ? 6.6 : 4.5, mot = (g, i, k = 1) => oval(g, M.X(trongKhung(M, CHAM[i][0])), M.Y(CHAM[i][1]), r * k, r * k, MAU_CHAM[clamp(Math.floor((CHAM[i][2] - 32) / 5.5 * 24), 0, 23)]);
      danCham(c, M, n, mot); for (let i = Math.max(0, n - 46); i < n; i++) mot(c, i, 1 + 1.3 * (1 - (n - i) / 46)); // chấm mới to hơn rồi nhỏ dần
    }
    if (lien > 0) { c.save(); c.globalAlpha = lien; danLop(c, 's4', 's', M, (g) => { veAnh(g, M, anh('s4', 'muoi', MUOI, HG, 360, TM.muoi, 2)); xichDao(g, M); veDang(g, M, dangTri('36', 'muoi', MUOI, HG, 360, LO0, LA0, 1, 36, 3), '#fff', tg ? 5 : 3.2); }); c.restore(); }
    dat(c, M); daoTG(c, M, tg ? { la1: 37, la2: 27 } : { la1: 25, la2: 15 });
  });
  const a = ep(tt, 18.2, 19), so = (s, lo, la, mau, hc, sz = 40) => chu(c, s.replace(',', ng(',', '.')), M.X(lo), M.Y(la) + 12, { chinh: true, sz, szTG: 84, w: 700, align: 'center', color: mau, haloColor: hc, a });
  so('37,5', 319.5, 24.5, '#fff', '#0A3F55'); if (tg) so('34,3', 232, 7.5, '#0A3F55', '#fff'); else { so('36,4', 243, -19, '#fff', '#0E6E6E'); so('32,5', 207, 50, '#0A3F55', '#fff'); }
  if (!tg) {
    luoiVi(c, M); const coTruc = tt > 15.6; khungVi(c, P, M, coTruc ? [32, 34, 36] : [], coTruc ? ng('Độ muối', 'Salinity') : '', LUC);
    const b = lerp(-64, 64, prog(tt, 16.4, 19)); if (tt > 16.4) duongVi(c, P, M, DUONG.muoi, -64, b, LUC, 7);
    if (dayDu()) for (const [la, s] of [[24.5, 35.67], [7.5, 34.27], [-24.5, 35.72]]) { c.save(); c.globalAlpha = a; cham(c, P.X(theoVi(DUONG.muoi, la)), M.Y(la), LUC, 11); c.restore(); chu(c, vn(s, 1), P.X(theoVi(DUONG.muoi, la)) + (la === 7.5 ? -22 : -24), M.Y(la) + 12, { sz: 36, w: 700, align: 'right', color: LUC, a }); }
    // trước khi có bản đồ: năm và chiếc phao đang lặn, nổi
    const q = 1 - ep(tt, 15.6, 16.4);
    if (q > 0) {
      c.save(); c.globalAlpha = q; const x0 = 1146, w = 242, y0 = 330, y1 = 786, mat = y0 + 62; rrect(c, x0, y0, w, y1 - y0, 12); c.save(); c.clip(); c.fillStyle = sac(c, y0, mat, '#CDEBFA', '#F2FAFE'); c.fillRect(x0, y0, w, mat - y0 + 2); c.fillStyle = sac(c, mat, y1, '#7CC4E4', '#2F79BC', '#173F7A'); c.fillRect(x0, mat, w, y1 - mat);
      const ck = (tt * 0.42 + 0.02) % 1, sau = ck < 0.14 ? 0 : ck < 0.42 ? ease((ck - 0.14) / 0.28) : ck < 0.62 ? 1 : ease(1 - (ck - 0.62) / 0.38); doan(c, x0, mat, x0 + w, mat, '#fff', 4); phao(c, x0 + 42, mat - 10 + sau * 300, 1);
      if (ck < 0.14) for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(240,120,0,${0.85 - k * 0.25})`; c.lineWidth = 4; c.beginPath(); c.arc(x0 + 42, mat - 46, 14 + k * 11, -0.9, 0.9); c.stroke(); } c.restore();
      if (dayDu()) { chu(c, ng('nổi lên đo', 'measures here'), x0 + w - 12, mat + 46, { sz: 30, w: 600, align: 'right', color: '#fff', haloColor: '#2C6EA6', halo: true }); chu(c, '2.000 m'.replace('.', ng('.', ',')), x0 + w - 12, y1 - 22, { sz: 30, w: 600, align: 'right', color: '#fff', haloColor: '#173F7A' }); }
      c.restore();
      if (dayDu()) { chu(c, String(Math.min(2022, Math.floor(nam))), 1267, 264, { sz: 92, w: 700, align: 'center', color: CAM, halo: false, a: q }); chu(c, ng('năm', 'year'), 1267, 308, { sz: 30, align: 'center', color: C.slate, halo: false, a: q }); }
    }
    thanhMau(c, TM.muoi, 340, 826, 740, 24, [32, 33, 34, 35, 36, 37], ng('Độ muối', 'Salinity'));
  } else {
    thanhMau(c, TM.muoi, 90, 826, 520, 34, [32, 35, 37], null, { giua: 35 });
    if (lien < 1) chu(c, String(Math.min(2022, Math.floor(nam))), 1390, 916, { chinh: true, szTG: 112, w: 700, align: 'right', color: CAM, halo: false, a: 1 - lien }); chu(c, ng('mặn nhất ở 25°', 'saltiest near 25°'), 1400, 906, { chinh: true, szTG: 80, w: 700, align: 'right', color: LUC, halo: false, a });
  }
  dongChinh(c, ng('Mỗi chấm là một lần phao Argo nổi lên đo độ muối', 'Each dot: an Argo float surfacing with a salinity reading'), 1 - ep(tt, 16.2, 16.8));
  dongChinh(c, ng('Mặn nhất ở vùng cận nhiệt đới khoảng 25°, không phải ở xích đạo', 'Saltiest in the subtropics near 25°, not at the equator'), ep(tt, 17.2, 18));
  dongDuoi(c, ng('Bắc Thái Bình Dương nhạt hơn Bắc Đại Tây Dương nhiều', 'The North Pacific is much fresher than the North Atlantic'), ep(tt, 19.4, 20.2));
}
