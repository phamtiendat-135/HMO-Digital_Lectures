// Cảnh riêng của hướng 2: đi theo một dòng khí từ Nam bán cầu tới Việt Nam và chuyến ngược lại vào mùa đông.
import { W, C, M, TOP, SRC_Y, ST, ng, vn, clamp, lerp, prog, ep, ease, fade, may, giuaMay, veBanDo, nenBanDo, luoiVi, haiQuanDao, veGio, tronTruong, loiDan, chamNoi, huongTu, tenHuong, muiGio, laBan, chuGiaiMau, nhanThang, trongKhung, chu, chuThich, nhanHop, muiTen, dongChu, oval, rrect, viDo, dayDu, coChu, toiGian, TAU } from './nen.js';
import { boCA, gioCA, HAT_CA, NOI, dangAp, tamAp, tren, thoiDiemQua, veDuong, khoiKhi, huongTren } from './vung.js';
import { oLuc } from './luc.js';
const cam = () => may(100, 5.2, 12.1), OM = 7.2921e-5, fCor = (b) => 2 * OM * Math.sin((b * Math.PI) / 180);
const nen = (c, m, t, th, a = 0.4, o = {}) => { if (o.dong) veBanDo(c, m, boCA); else nenBanDo(c, m, boCA, 'ca'); luoiVi(c, m, o.vi || [-30, -15, 0, 15, 30]); if (o.ap) dangAp(c, m, th, { a: o.ap }); veGio(c, gioCA[th], m, HAT_CA(), t, { toc: 0.42, a }); haiQuanDao(c, m, { szTG: 27 }); };
const D7 = (c, m, a = 1) => { tamAp(c, m, 137, -26, true, ng('Áp cao Úc', 'Australian High'), { dy: -46, a }); tamAp(c, m, 66, 29.5, false, ng('Áp thấp Nam Á', 'South Asian Low'), { a }); };

/** Lần ngược từ TP. Hồ Chí Minh. 20 s. */
export function canhLui(c, t) {
  const m = giuaMay(may(107, 9, 24), cam(), ep(t, 5, 9)); nen(c, m, t, 7, 0.55, { dong: t > 5 && t < 9 }); const s1 = 1 - 0.88 * ep(t, 6, 17.5) ;
  veDuong(c, m, 'hcm7', s1, 1); chamNoi(c, m, NOI.hcm.l, NOI.hcm.b, NOI.hcm.ten, { dx: 18, dy: -14, a: 1 - ep(t, 5, 6) }); if (t > 6) { const p = tren('hcm7', s1); khoiKhi(c, m.x(p[0]), m.y(p[1])); }
  const h = huongTren('hcm7', s1); laBan(c, W - 150, TOP + 170, 84, h[0], h[1]);
  loiDan(c, t, [[0.5, 6, ng('Tháng 7, 67% số ngày ở Nam Bộ có gió Tây Nam. Dòng khí này từ đâu tới?', 'In July, 67% of days in the south have southwesterly wind. Where does the air come from?')],
    [6, 12, ng('Lần ngược theo hướng gió: qua vịnh Thái Lan, ra Ấn Độ Dương.', 'Follow the wind backwards: across the Gulf of Thailand, out to the Indian Ocean.')],
    [12, 20, ng('Dòng khí đến từ bên kia xích đạo, từ vùng tín phong Đông Nam gần nước Úc.', 'The air comes from beyond the equator, from the southeast trades near Australia.')]], { x: 26, rong: 1000, day: true });
}
/** Nơi xuất phát: áp cao cận nhiệt Nam bán cầu và ba lực. 24 s. */
export function canhApCao(c, t) {
  const m = giuaMay(cam(), may(112, -13, 17.5), ep(t, 0.5, 3)); nen(c, m, t, 7, 0.75, { dong: t < 3 && t > 0.4, ap: 0.8, vi: [-30, -20, -10, 0] }); tamAp(c, m, 137, -27, true, ng('Áp cao Úc, 1022 hPa', 'Australian High, 1022 hPa'), { dy: -48 });
  const s = 0.12 + 0.3 * prog(t, 3, 24); veDuong(c, m, 'hcm7', 0.12, s, { a: ep(t, 3, 4) }); const p = tren('hcm7', s); if (t > 3) khoiKhi(c, m.x(p[0]), m.y(p[1]));
  const a = ep(t, 7, 8.2); if (a > 0) { c.save(); c.globalAlpha = a; const x = 26, y = TOP + 22, w = 560, h = 500; c.fillStyle = '#FFFFFFE8'; rrect(c, x - 10, y - 10, w + 20, h + 20, 20); c.fill(); oLuc(c, x, y, w, h, -1, 20, ST.giam ? 7 : clamp((t - 8.4) / 1.35, 0, 6.2), { nen: '#DDEFF9', goc: ep(t, 17, 18) }); c.restore(); }
  chu(c, ng('Tín phong Đông Nam', 'Southeast trades'), m.x(119), m.y(-7.6), { sz: 40, w: 700, color: M.dong, align: 'center', a: ep(t, 18, 19), chinh: true });
  loiDan(c, t, [[0.5, 7, ng('Mùa đông Nam bán cầu, nước Úc lạnh. Áp cao cận nhiệt mạnh lên, không khí tỏa ra.', 'In the southern winter Australia is cold. The subtropical high strengthens and air flows out.')],
    [7, 12.5, ng('Lực gradient khí áp đẩy không khí về phía xích đạo.', 'The pressure gradient force pushes air towards the equator.')],
    [12.5, 18, ng('Lực Coriolis ở Nam bán cầu kéo gió lệch sang trái, ma sát giữ gió chậm lại.', 'In the Southern Hemisphere the Coriolis force turns it left; friction slows it down.')],
    [18, 24, ng('Ba lực cân bằng, gió thổi chéo qua đẳng áp: tín phong Đông Nam.', 'The three forces balance and wind crosses the isobars: the southeast trades.')]], { x: 26, rong: 1080, day: true });
}
/** Vượt xích đạo: f đổi dấu, gió đổi từ Đông Nam sang Tây Nam. 26 s. */
export function canhVuot(c, t) {
  const m = giuaMay(may(112, -13, 17.5), may(103, -1.5, 21), ep(t, 0.4, 3.4)); nen(c, m, t, 7, 0.6, { dong: t > 0.3 && t < 3.4, vi: [-15, -10, -5, 0, 5, 10, 15] });
  const s0 = 0.4, s = s0 + (0.93 - s0) * prog(t, 3.4, 22), p = tren('hcm7', s), h = huongTren('hcm7', s, 0.02), x = m.x(p[0]), y = m.y(p[1]); veDuong(c, m, 'hcm7', 0.2, s); 
  const f = fCor(p[1]), n = Math.hypot(h[0], h[1]) || 1, L = clamp(f / 2.6e-5, -1, 1) * 150, ex = (h[1] / n) * L, ey = (h[0] / n) * L; // lực Coriolis: vuông góc bên phải gió khi f > 0
  if (Math.abs(L) > 16) { muiTen(c, x, y, x + ex, y + ey, { w: 17, head: 44, color: '#fff' }); muiTen(c, x, y, x + ex, y + ey, { w: 10, head: 34, color: M.coriolis }); chu(c, ng('Lực Coriolis', 'Coriolis force'), x + ex * 0.62 + (ex > 0 ? 26 : -26), y + ey * 0.62 + 12, { sz: 34, w: 700, color: M.coriolis, align: ex > 0 ? 'left' : 'right' }); }
  khoiKhi(c, x, y); laBan(c, W - 150, TOP + 170, 84, h[0], h[1]);
  // thước f
  if (coChu()) { const X0 = W - 320, Y0 = SRC_Y - 74, w = 270; rrect(c, X0 - 30, Y0 - 84, w + 60, 142, 14); c.fillStyle = '#FFFFFFF0'; c.fill(); if (dayDu()) dongChu(c, ng('Hệ số Coriolis f', 'Coriolis parameter f'), X0 + w / 2, Y0 - 44, 32, { w: 700, color: M.coriolis, align: 'center' }); c.fillStyle = '#E4DDF4'; c.fillRect(X0, Y0 - 10, w, 20); c.fillStyle = M.coriolis; const d = clamp(f / 4e-5, -1, 1) * (w / 2); c.fillRect(Math.min(X0 + w / 2, X0 + w / 2 + d), Y0 - 10, Math.abs(d), 20); c.fillStyle = C.navy; c.fillRect(X0 + w / 2 - 1.5, Y0 - 18, 3, 36); if (dayDu()) { dongChu(c, ng('âm', 'negative'), X0, Y0 + 42, 30, { color: C.slate }); dongChu(c, '0', X0 + w / 2, Y0 + 46, 30, { color: C.slate, align: 'center' }); dongChu(c, ng('dương', 'positive'), X0 + w, Y0 + 42, 30, { color: C.slate, align: 'right' }); } }
  loiDan(c, t, [[0.4, 7, ng('Phía nam xích đạo, f âm: lực Coriolis nằm bên trái gió.', 'South of the equator f is negative: the Coriolis force points left of the wind.')],
    [7, 13.5, ng('Gần xích đạo, f tiến về 0. Áp thấp Nam Á vẫn kéo dòng khí đi lên phía bắc.', 'Near the equator f tends to zero. The South Asian Low still draws the air northward.')],
    [13.5, 20, ng('Phía bắc xích đạo, f dương: lực Coriolis chuyển sang bên phải, gió rẽ dần về phía đông.', 'North of the equator f is positive: the force now points right and the wind veers east.')],
    [20, 26, ng('Tín phong Đông Nam đã thành gió mùa Tây Nam.', 'The southeast trades have become the southwest monsoon.')]], { x: 26, rong: 1040, day: true });
}
/** Chọn nơi đến. Vòng 16 s. */
export function canhDen(c, t, dk) {
  const k = dk.noi || 'hcm', ten = k + '7', m = cam(); nen(c, m, t, 7, 0.4); D7(c, m); const s = ST.giam ? 1 : clamp(0.1 + 0.9 * (t / 12.5), 0, 1);
  for (const q of ['hcm', 'dn', 'hn']) if (q !== k) veDuong(c, m, q + '7', 0.1, 1, { w: 4, a: 0.3 }); veDuong(c, m, ten, 0.1, s); const p = tren(ten, s); khoiKhi(c, m.x(p[0]), m.y(p[1])); const h = huongTren(ten, s); laBan(c, W - 150, TOP + 170, 84, h[0], h[1]);
  for (const q of ['hcm', 'dn', 'hn']) chamNoi(c, m, NOI[q].l, NOI[q].b, q === k ? NOI[q].ten : '', { dx: -16, dy: -14, align: 'right', chinh: true });
  const qx = thoiDiemQua(ten, 0), l0 = tren(ten, qx)[0]; if (s >= qx) nhanHop(c, ng('Vượt xích đạo ở ', 'Crosses the equator at ') + vn(l0) + '°E', m.x(l0) - 24, m.y(0) + 62, { sz: 34, w: 700, color: M.coriolis, align: 'right' });
  if (dayDu()) chuThich(c, k === 'hcm' ? ng('Tới Nam Bộ, dòng khí là gió Tây Nam: 67% số ngày tháng 7.', 'In the south it arrives from the southwest on 67% of July days.') : k === 'dn' ? ng('Tới miền Trung, dòng khí vượt dãy Trường Sơn rồi đi xuống, khô và nóng: gió Lào.', 'In the centre it crosses the Annamite Range and descends hot and dry.') : ng('Tới đồng bằng Bắc Bộ, dòng khí bị hút vào rãnh áp thấp, thành gió Nam và Đông Nam.', 'Over the Red River delta it bends around the monsoon trough and arrives from the south to southeast.'), 26, SRC_Y - 142, 1000, 1, {});
}
/** Mùa đông: dòng khí đi theo chiều ngược lại. 30 s. */
export function canhDong(c, t) {
  const m = may(103, 12.6, 11.2); nen(c, m, t, 1, 0.42, { ap: 0.55, vi: [-15, 0, 15, 30] }); tamAp(c, m, 94, 47.2, true, ng('Áp cao Siberia', 'Siberian High'), { dx: 50, dy: 12, align: 'left' });
  veDuong(c, m, 'hcm1', 0.12, 0.12 + 0.88 * prog(t, 1, 10.5), { mau: '#123F80' }); if (t < 10.5) { const p = tren('hcm1', 0.12 + 0.88 * prog(t, 1, 10.5)); khoiKhi(c, m.x(p[0]), m.y(p[1])); } chamNoi(c, m, NOI.hcm.l, NOI.hcm.b);
  if (t > 11) { veDuong(c, m, 'tbd1', 0.44, 0.44 + 0.56 * prog(t, 11, 17), { mau: '#2E86DE' }); if (t < 17) { const p = tren('tbd1', 0.44 + 0.56 * prog(t, 11, 17)); khoiKhi(c, m.x(p[0]), m.y(p[1])); } }
  if (t > 21) { const s = prog(t, 21, 28); veDuong(c, m, 'java1', 0, s); if (t < 28) { const p = tren('java1', s); khoiKhi(c, m.x(p[0]), m.y(p[1])); } } haiQuanDao(c, m, { szTG: 27 });
  chu(c, ng('Gió mùa Đông Bắc', 'Northeast monsoon'), m.x(toiGian() ? 94 : 104), m.y(26.5), { sz: 38, w: 700, align: 'center', color: '#123F80', a: ep(t, 6, 7), chinh: true }); chu(c, ng('Tín phong Đông Bắc', 'Northeast trades'), m.x(147), m.y(toiGian() ? -6 : 4.2), { sz: 38, w: 700, align: 'center', color: '#2068B8', a: ep(t, 14, 15), chinh: true }); chu(c, ng('Gió mùa Tây Bắc', 'Northwest monsoon'), m.x(116), m.y(-12.6), { sz: 38, w: 700, align: 'center', color: '#B34F00', a: ep(t, 25, 26) });
  loiDan(c, t, [[0.4, 10.8, ng('Tháng 1, không khí lạnh từ áp cao Siberia vòng qua biển Hoa Đông rồi xuống Việt Nam.', 'In January cold air from the Siberian High curves over the East China Sea down to Viet Nam.')],
    [10.8, 16, ng('Tín phong Đông Bắc lại xuất phát từ áp cao cận nhiệt trên Thái Bình Dương.', 'The northeast trades start elsewhere: the subtropical high over the Pacific.')],
    [16, 21, ng('Cùng hướng Đông Bắc nhưng khác nguồn: một dòng lạnh từ lục địa, một dòng ấm, ẩm từ đại dương.', 'Same direction, different sources: one cold from the continent, the other warm and moist from the ocean.')],
    [21, 30, ng('Dòng khí mùa đông vượt xích đạo xuống phía nam, thành gió mùa Tây Bắc ở Indonesia.', 'The winter flow crosses the equator southward and becomes the northwest monsoon of Indonesia.')]], { x: 26, rong: 1000, day: true });
}
