// Hoa gió ba miền theo tháng và bản đồ gió Việt Nam theo tháng.
import { W, C, M, TOP, SRC_Y, ST, ng, vn, clamp, lerp, prog, ep, fade, giai8, truongLuoi, may, nenBanDo, luoiVi, haiQuanDao, veGio, gieo, trongKhung, chamNoi, huongTu, tenHuong, muiGio, mau8, chu, nhanHop, nhanThang, muiTen, dongChu, oval, rrect, dayDu, coChu, toiGian, TAU, loiDan } from './nen.js';
import { GIO_T, B_GT, NX_T, NY_T, LO_T, LA_T, HOA } from './dl-thang-vn.js';
import { boVN, NOI } from './vung.js';
import { THANG } from './ten-thang.js';
const g = giai8(GIO_T, B_GT), n = NX_T * NY_T;
const gioT = (th) => truongLuoi({ u: g.subarray((th - 1) * n, th * n), v: g.subarray((11 + th) * n, (12 + th) * n), nx: NX_T, ny: NY_T, l0: LO_T, b0: LA_T, d: 1.5, kinhTruoc: true });
const MAU8 = [C.navy, M.dong, M.dong, M.dong, C.navy, M.tay, M.tay, M.tay];
export const noiGio = { bac: ng('Đồng bằng Bắc Bộ', 'Red River delta'), bienqt: ng('Biển Trung Bộ', 'Off central coast'), nambo: ng('Nam Bộ', 'The south') };
/** Hoa gió: cánh chỉ về phía gió thổi TỚI TỪ đó, dài theo phần trăm số ngày. */
export function hoaGio(c, x, y, r, ds, ten) {
  const f = ds.slice(2), max = 75; oval(c, x, y, r + 4, r + 4, '#FFFFFFF2'); for (const q of [25, 50, 75]) { c.strokeStyle = q === 75 ? '#8DA3BB' : '#D0DBE7'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, (r * q) / max, 0, TAU); c.stroke(); }
  f.forEach((p, i) => { const a = (i * Math.PI) / 4 - Math.PI / 2, d = (r * Math.min(p, max)) / max, m = 0.3; if (d < 1) return; c.fillStyle = MAU8[i]; c.beginPath(); c.moveTo(x, y); c.arc(x, y, d, a - m, a + m); c.closePath(); c.fill(); });
  oval(c, x, y, 5, 5, C.navy); if (dayDu()) [[ng('B', 'N'), 0, -1], [ng('Đ', 'E'), 1, 0], [ng('N', 'S'), 0, 1], [ng('T', 'W'), -1, 0]].forEach(([s, dx, dy]) => dongChu(c, s, x + dx * (r + 20), y + dy * (r + 20) + 11, 30, { w: 700, color: C.slate, align: 'center' }));
  const k = f.indexOf(Math.max(...f)); return { huong: k, p: f[k] };
}
const KIEU = (th) => ([11, 12, 1, 2].includes(th) ? [ng('Gió mùa Đông Bắc, không khí từ áp cao Siberia', 'Northeast monsoon, air from the Siberian High'), M.dong] : [3, 4].includes(th) ? [ng('Gió mùa yếu dần, phía nam chủ yếu là tín phong', 'The monsoon fades; trades prevail in the south'), M.dong] : [6, 7, 8].includes(th) ? [ng('Gió mùa Tây Nam, không khí từ Nam bán cầu', 'Southwest monsoon, air from the Southern Hemisphere'), '#B34F00'] : th === 5 ? [ng('Chuyển mùa: gió Tây Nam tới Nam Bộ trước', 'Transition: the southwesterly reaches the south first'), '#B34F00'] : [ng('Chuyển mùa: gió Bắc, Đông Bắc về dần', 'Transition: northerly wind arrives from the north'), C.navy]);
/** Cảnh tự do: kéo tháng. Vòng 10 s. */
export function canhHoa(c, t, dk) {
  const th = dk.thang || 1, v = { x: 0, y: TOP, w: 800, h: SRC_Y - TOP }, m = may(108, 14.6, 41, { v }); nenBanDo(c, m, boVN, 'hoa', { net: 1.5 }); luoiVi(c, m, [10, 15, 20]);
  trongKhung(c, m, () => { veGio(c, gioT(th), m, gieo('vn', 1500, [86, -2, 128, 30]), t, { toc: 0.14, r: 3, duoi: 1, dt: 0.1 }); haiQuanDao(c, m, { sz: 22, ts: [113.2, 6.9] }); }); c.fillStyle = '#F4F8FC'; c.fillRect(800, TOP, W - 800, SRC_Y - TOP); c.fillStyle = '#C5D3E2'; c.fillRect(800, TOP, 2, SRC_Y - TOP);
  for (const [k, l, b] of [['bac', 106, 20.75], ['bienqt', 109.4, 16], ['nambo', 106.1, 10.4]]) { const d = HOA[k][th - 1], s = Math.hypot(d[0], d[1]); if (s > 0.35) muiGio(c, m.x(l), m.y(b), d[0], d[1], 70 + 15 * Math.min(6, s), { w: 14, head: 46, mau: mau8(d[0], d[1]) }); else oval(c, m.x(l), m.y(b), 14, 14, C.navy); }
  nhanThang(c, THANG(th), 24, TOP + 18, {});
  const R = 84; ['bac', 'bienqt', 'nambo'].forEach((k, i) => { const y = TOP + 146 + i * 262, tx = toiGian() ? 1008 : 1082, q = hoaGio(c, toiGian() ? 900 : 944, y, R, HOA[k][th - 1], noiGio[k]), h = tenHuong(q.huong * 45); chu(c, noiGio[k], 1082, y - 42, { sz: 36, w: 700, color: C.navy }); chu(c, ng('Gió ', '') + h, tx, y + (toiGian() ? 22 : 10), { sz: 40, w: 700, color: q.huong > 4 ? '#B34F00' : q.huong > 0 && q.huong < 4 ? M.dong : C.navy, chinh: true, szTG: 60 }); chu(c, ng(`${q.p}% số ngày`, `${q.p}% of days`), 1082, y + 56, { sz: 34, color: C.ink }); });
  if (dayDu()) { const [s, mau] = KIEU(th); nhanHop(c, s, 24, SRC_Y - 26, { sz: 32, w: 700, color: mau }); }
}
