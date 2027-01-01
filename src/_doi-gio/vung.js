// Cảnh bản đồ vùng: Việt Nam cận cảnh, châu Á – châu Úc tháng 1 và tháng 7, đường đi của dòng khí.
import { W, C, M, TOP, SRC_Y, ST, ng, vn, clamp, lerp, prog, ep, ease, fade, may, giuaMay, veBanDo, nenBanDo, luoiVi, haiQuanDao, truongLuoi, tronTruong, gieo, veGio, duongMuc, loiDan, chamNoi, huongTu, tenHuong, muiGio, laBan, chuGiaiMau, nhanThang, giai8, taoBo, mauGio, trongKhung, chu, chuThich, nhanHop, muiTen, dongChu, oval, rrect, viDo, dayDu, coChu, toiGian, TAU } from './nen.js';
import { BO_CA, DV_CA } from './dl-bo-chau-a.js';
import { BO_VN, DV_VN } from './dl-bo-viet-nam.js';
import { GIO_CA, B_GIO, KA_CA, B_KA, NX_CA, NY_CA, LA_CA, LO_CA } from './dl-chau-a.js';
import { GIO_VN, B_GVN, NX_VN, NY_VN, LA_VN, LO_VN } from './dl-viet-nam.js';
import { DUONG } from './dl-duong.js';

export const boCA = taoBo(BO_CA, DV_CA), boVN = taoBo(BO_VN, DV_VN);
const g = giai8(GIO_CA, B_GIO), n1 = NX_CA * NY_CA, luoiCA = { nx: NX_CA, ny: NY_CA, l0: LO_CA, b0: LA_CA, d: 1.5 };
export const gioCA = { 1: truongLuoi({ u: g.subarray(0, n1), v: g.subarray(n1, 2 * n1), ...luoiCA }), 7: truongLuoi({ u: g.subarray(2 * n1, 3 * n1), v: g.subarray(3 * n1), ...luoiCA }) };
const tronKA = (a) => { const o = Float32Array.from(a); for (let j = 1; j < NY_CA - 1; j++) for (let i = 1; i < NX_CA - 1; i++) { const k = j * NX_CA + i; o[k] = (4 * a[k] + 2 * (a[k - 1] + a[k + 1] + a[k - NX_CA] + a[k + NX_CA]) + a[k - NX_CA - 1] + a[k - NX_CA + 1] + a[k + NX_CA - 1] + a[k + NX_CA + 1]) / 16; } return o; };
const ka = giai8(KA_CA, B_KA); export const khiApCA = { 1: tronKA(tronKA(ka.subarray(0, n1))), 7: tronKA(tronKA(ka.subarray(n1))) };
const gv = giai8(GIO_VN, B_GVN), n2 = NX_VN * NY_VN, luoiVN = { nx: NX_VN, ny: NY_VN, l0: LO_VN, b0: LA_VN, d: 0.5 };
export const gioVN = { 1: truongLuoi({ u: gv.subarray(0, n2), v: gv.subarray(n2, 2 * n2), ...luoiVN }), 7: truongLuoi({ u: gv.subarray(2 * n2, 3 * n2), v: gv.subarray(3 * n2), ...luoiVN }) };
export const HAT_CA = () => gieo('ca', 1500, [30, -40, 168, 56]);
export const HAT_VN = () => gieo('vn', 1500, [86, -2, 128, 30]);
export const NOI = { hn: { l: 105.85, b: 21.03, ten: ng('Hà Nội', 'Ha Noi') }, dn: { l: 108.22, b: 16.07, ten: ng('Đà Nẵng', 'Da Nang') }, hcm: { l: 106.7, b: 10.78, ten: ng('TP. Hồ Chí Minh', 'Ho Chi Minh City') } };

/* ---------- đẳng áp ---------- */
const NHO = {};
function doanDangAp(th, buoc) {
  const kh = th + '-' + buoc; if (NHO[kh]) return NHO[kh];
  const p = khiApCA[th], f = (i, j) => p[j * NX_CA + i], ra = []; for (let q = 992; q <= 1040; q += buoc) { const s = duongMuc(f, NX_CA, NY_CA, q - 1012 + 0.013); if (s.length) ra.push({ q, s: s.filter(([x, y]) => ((LO_CA + x * 1.5 - 83) / 25) ** 2 + ((LA_CA + y * 1.5 - 35) / 8.5) ** 2 > 1) }); } // bỏ cao nguyên Tây Tạng: khí áp quy về mực biển ở đó không có nghĩa
  return (NHO[kh] = ra);
}
export function dangAp(c, m, th, o = {}) {
  if (o.a === 0) return; c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.strokeStyle = o.mau || '#5D6F86'; c.lineCap = 'round';
  for (const { q, s } of doanDangAp(th, o.buoc || 2)) { c.lineWidth = q % 4 === 0 ? 2.4 : 1.3; c.beginPath(); for (const [x1, y1, x2, y2] of s) { c.moveTo(m.x(LO_CA + x1 * 1.5), m.y(LA_CA + y1 * 1.5)); c.lineTo(m.x(LO_CA + x2 * 1.5), m.y(LA_CA + y2 * 1.5)); } c.stroke(); }
  c.restore();
}
/** Tâm khí áp: chữ C (cao) hoặc T (thấp) và tên. */
export function tamAp(c, m, l, b, cao, ten, o = {}) {
  const x = m.x(l), y = m.y(b), mau = cao ? M.cao : M.thap; if (o.a === 0) return;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; oval(c, x, y, 36, 36, '#FFFFFFE6'); oval(c, x, y, 31, 31, mau);
  if (coChu()) dongChu(c, cao ? ng('C', 'H') : ng('T', 'L'), x, y + 15, 44, { w: 700, color: '#fff', align: 'center' }); c.restore();
  if (ten) chu(c, ten, x + (o.dx || 0), y + (o.dy == null ? 74 : o.dy), { sz: o.sz || 32, w: 700, color: mau, align: o.align || 'center', a: o.a, chinh: o.chinh, szTG: o.szTG });
}

/* ---------- đường đi của dòng khí ---------- */
const DAY = {};
function dayDuong(ten) {
  if (DAY[ten]) return DAY[ten]; const p = DUONG[ten], gio = p.at(-1)[2] || 1; return (DAY[ten] = { p, gio });
}
/** Vị trí ở phần s (0…1) theo thời gian của đường dòng. */
export function tren(ten, s) {
  const { p, gio } = dayDuong(ten), h = clamp(s, 0, 1) * gio; let i = 1; while (i < p.length - 1 && p[i][2] < h) i++;
  const a = p[i - 1], b = p[i], u = clamp((h - a[2]) / Math.max(1e-6, b[2] - a[2]), 0, 1); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), i, h];
}
export const thoiDiemQua = (ten, vi) => { const { p, gio } = dayDuong(ten); for (let i = 1; i < p.length; i++) if ((p[i - 1][1] - vi) * (p[i][1] - vi) <= 0 && p[i - 1][1] !== p[i][1]) return lerp(p[i - 1][2], p[i][2], (vi - p[i - 1][1]) / (p[i][1] - p[i - 1][1])) / gio; return 1; };
/** Vẽ đường từ phần s0 tới s1, tô xanh hay cam theo hướng gió tại chỗ. */
export function veDuong(c, m, ten, s0, s1, o = {}) {
  if (s1 <= s0) return; const N = 90, q = []; for (let i = 0; i <= N; i++) { const s = s0 + ((s1 - s0) * i) / N, r = tren(ten, s); q.push([m.x(r[0]), m.y(r[1])]); }
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.lineCap = c.lineJoin = 'round'; const w = o.w || 9;
  c.strokeStyle = '#fff'; c.lineWidth = w + 7; c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); c.lineWidth = w;
  let cu = null; for (let i = 1; i <= N; i++) { const e = q[Math.max(0, i - 4)], f = q[Math.min(N, i + 3)], mau = o.mau || (f[0] < e[0] ? M.dong : M.tay); if (mau !== cu) { if (cu) c.stroke(); c.strokeStyle = mau; c.beginPath(); c.moveTo(...q[i - 1]); cu = mau; } c.lineTo(...q[i]); } c.stroke();
  c.restore();
}
/** Khối khí đang đi: vòng sáng có vệt. */
export function khoiKhi(c, x, y, r = 15, mau = C.navy) { oval(c, x, y, r + 9, r + 9, '#FFFFFFB0'); oval(c, x, y, r, r, '#fff'); oval(c, x, y, r * 0.7, r * 0.7, mau); }
export const huongTren = (ten, s, d = 0.012) => { const a = tren(ten, clamp(s - d, 0, 1)), b = tren(ten, clamp(s + d, 0, 1)); return [(b[0] - a[0]) * Math.cos((a[1] * Math.PI) / 180), b[1] - a[1]]; };

/* ================= Cảnh ================= */
const camVN = () => may(107, 15.3, 42.2);
const camCA = () => may(100, 5.2, 12.1);

/** Câu hỏi mở đầu: gió tháng 7 ở Việt Nam. 18 s. */
export function canhHoi(c, t) {
  const m = camVN(); nenBanDo(c, m, boVN, 'vn', { net: 1.6 }); luoiVi(c, m, [10, 15, 20]);
  trongKhung(c, m, () => veGio(c, gioVN[7], m, HAT_VN(), t, { toc: 0.15, r: 3, duoi: 1, dt: 0.1 })); haiQuanDao(c, m);
  for (const k of ['hn', 'dn', 'hcm']) chamNoi(c, m, NOI[k].l, NOI[k].b, NOI[k].ten, k === 'hcm' ? { dx: 16, dy: -12 } : k === 'dn' ? { dx: -16, align: 'right' } : { dx: -16, align: 'right', dy: -8 });
  const a1 = ep(t, 0.6, 1.6), a2 = ep(t, 6, 7);
  muiGio(c, m.x(105.3), m.y(9.75), 2.5, 1.55, 170, { w: 18, head: 56, a: a1 }); nhanHop(c, ng('Nam Bộ: gió Tây Nam', 'South: southwesterly'), m.x(97.2), m.y(7.6), { sz: 40, w: 700, color: '#B34F00', a: a1, chinh: true, szTG: 60 });
  muiGio(c, m.x(106.9), m.y(20.35), -0.35, 2.05, 150, { w: 18, head: 56, a: a2, mau: C.navy }); nhanHop(c, ng('Bắc Bộ: gió Nam và Đông Nam', 'North: southerly to southeasterly'), m.x(107.9), m.y(21.15), { sz: 40, w: 700, color: C.navy, a: a2, chinh: true, szTG: 60 });
  loiDan(c, t, [[0.8, 6, ng('Gió trung bình tháng 7. Ở Nam Bộ, 67% số ngày có gió Tây Nam.', 'Mean wind in July. In the south, 67% of days have southwesterly wind.')],
    [6, 11.6, ng('Đồng bằng Bắc Bộ lại chủ yếu là gió Nam và Đông Nam.', 'The Red River delta mostly has southerly to southeasterly wind.')],
    [11.6, 18, ng('Hình trong sách ghi vùng này là tín phong Đông Bắc. Vậy gió Tây Nam từ đâu tới?', 'Textbooks draw northeast trades here. So where does the southwesterly come from?')]]);
  const a3 = ep(t, 12, 13); if (a3 > 0) { c.save(); c.setLineDash([16, 12]); for (const [l, b] of [[113.4, 14.6], [118.2, 14.6], [111.5, 8.6]]) muiTen(c, m.x(l), m.y(b), m.x(l) - 118, m.y(b) + 78, { w: 9, head: 34, color: M.dong, a: a3 * 0.95 }); c.restore(); chu(c, ng('Tín phong trong hình của sách', 'Trade wind in textbooks'), m.x(114.8), m.y(12.35) + 14, { sz: 34, w: 600, color: M.dong, a: a3, align: 'center' }); }
}

/** Tháng 1 và tháng 7: khí áp, gió, hai tâm khí áp mùa. 26 s. */
export function canhHaiMua(c, t) {
  const s = ep(t, 12, 14.5), m = giuaMay(may(100, 14, 11.2), camCA(), s); if (s > 0 && s < 1) veBanDo(c, m, boCA); else nenBanDo(c, m, boCA, 'ca'); luoiVi(c, m, [-15, 0, 15, 30]);
  dangAp(c, m, 1, { a: (1 - s) * 0.75 }); dangAp(c, m, 7, { a: s * 0.75 });
  veGio(c, tronTruong(gioCA[1], gioCA[7], s), m, HAT_CA(), t, { toc: 0.42 }); haiQuanDao(c, m);
  const a = 1 - s; tamAp(c, m, 94, 48.4, true, ng('Áp cao Siberia', 'Siberian High'), { a, dx: toiGian() ? -50 : 50, dy: 12, align: toiGian() ? 'right' : 'left', chinh: true }); tamAp(c, m, 127, -18.5, false, ng('Áp thấp Úc', 'Australian Low'), { a, dx: 48, dy: 12, align: 'left' });
  tamAp(c, m, 66, 29.5, false, ng('Áp thấp Nam Á', 'South Asian Low'), { a: s, chinh: true }); tamAp(c, m, 137, -26, true, ng('Áp cao Úc', 'Australian High'), { a: s, dy: -48 });
  nhanThang(c, s < 0.5 ? ng('Tháng 1', 'January') : ng('Tháng 7', 'July'), W - 26, TOP + 18, { align: 'right', a: Math.abs(s - 0.5) * 2 });
  loiDan(c, t, [[0.6, 6.4, ng('Tháng 1: lục địa châu Á lạnh, khí áp cao. Gió từ đó thổi xuống Biển Đông.', 'January: cold Asia has high pressure, and air flows out over the East Vietnam Sea.')],
    [6.4, 12, ng('Dòng khí vượt xích đạo rồi chuyển thành gió Tây Bắc ở Indonesia và bắc Úc.', 'The flow crosses the equator and turns northwesterly over Indonesia and north Australia.')],
    [14, 20, ng('Tháng 7: lục địa châu Á nóng, khí áp thấp. Gió đổi chiều, thổi từ biển vào.', 'July: hot Asia has low pressure. The wind reverses and blows in from the sea.')],
    [20, 26, ng('Gió đổi hướng gần ngược lại giữa hai mùa như vậy gọi là gió mùa.', 'A wind that nearly reverses between two seasons is called a monsoon.')]], { x: 26, rong: 930, day: true });
  chuGiaiMau(c, W - 26, TOP + 104, { phai: true });
}

/** Đường đi của gió Tây Nam tháng 7: từ tín phong Nam bán cầu tới Nam Bộ. 30 s. */
export function canhDuong(c, t) {
  const m = camCA(); nenBanDo(c, m, boCA, 'ca'); luoiVi(c, m, [-30, -15, 0, 15, 30]);
  veGio(c, gioCA[7], m, HAT_CA(), t, { toc: 0.42, a: 0.38 }); haiQuanDao(c, m);
  tamAp(c, m, 137, -26, true, ng('Áp cao Úc', 'Australian High'), { dy: -46 }); tamAp(c, m, 66, 29.5, false, ng('Áp thấp Nam Á', 'South Asian Low'), {});
  const s = 0.12 + 0.88 * prog(t, 1, 21), qua = thoiDiemQua('hcm7', 0), tq = 1 + (20 * (qua - 0.12)) / 0.88;
  const phu = ep(t, 21.5, 23); if (phu > 0) for (const k of ['dn7', 'hn7']) veDuong(c, m, k, 0.12, 0.12 + 0.88 * phu, { w: 6 });
  veDuong(c, m, 'hcm7', 0.12, s); const p = tren('hcm7', s), h = huongTren('hcm7', s);
  chamNoi(c, m, NOI.hcm.l, NOI.hcm.b, '', {}); if (phu > 0) { chamNoi(c, m, NOI.dn.l, NOI.dn.b); chamNoi(c, m, NOI.hn.l, NOI.hn.b); }
  if (t < 21.4) khoiKhi(c, m.x(p[0]), m.y(p[1]));
  chu(c, ng('Tín phong Đông Nam', 'Southeast trades'), m.x(79), m.y(-14.2), { sz: 38, w: 700, color: M.dong, align: 'center', a: ep(t, 3, 4), chinh: true }); chu(c, ng('Gió mùa Tây Nam', 'Southwest monsoon'), m.x(86), m.y(12), { sz: 38, w: 700, color: '#B34F00', align: 'center', a: ep(t, 16, 17), chinh: true });
  laBan(c, W - 150, TOP + 170, 84, h[0], h[1]);
  if (dayDu()) { nhanHop(c, ng('Bắc bán cầu: lệch về bên phải', 'Northern Hemisphere: turns right'), 26, m.y(0) - 74, { sz: 32, color: M.coriolis, a: ep(t, tq + 0.3, tq + 1.2) }); nhanHop(c, ng('Nam bán cầu: lệch về bên trái', 'Southern Hemisphere: turns left'), 26, m.y(0) + 66, { sz: 32, color: M.coriolis, a: ep(t, 4, 5) }); }
  loiDan(c, t, [[0.6, 6, ng('Tháng 7, tín phong Đông Nam thổi từ áp cao Úc về phía xích đạo.', 'In July, southeast trades blow from the Australian High towards the equator.')],
    [6, tq + 1, ng('Áp thấp Nam Á kéo dòng khí này vượt sang Bắc bán cầu.', 'The South Asian Low draws this air into the Northern Hemisphere.')],
    [tq + 1, 21.5, ng('Qua xích đạo, lực Coriolis đổi chiều. Gió lệch sang phải, thành gió Tây Nam.', 'Past the equator, the Coriolis force reverses. The wind turns right and becomes southwesterly.')],
    [21.5, 30, ng('Dò ngược từ TP. Hồ Chí Minh, Đà Nẵng hay Hà Nội đều về tín phong Nam bán cầu.', 'Traced back from Ho Chi Minh City, Da Nang or Ha Noi, the air comes from the southern trades.')]], { x: 26, rong: 1040, day: true });
}
