// Cảnh 1–4: thả máy đo → ba lớp nước → lớp trộn theo mùa → từ xích đạo lên vĩ độ cao.
import { W, TOP, SRC_Y, C, F, LA_EN, ng, vn, clamp, lerp, prog, ease, ep, rn, dayDu, toiGian, coChu, oval, sac, chu, nhanHop, chuThich, muiTen, muiTenKhoi, duongCong, matBien, vienNuoc, troi, may, rrect } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { nhiet, muoi, sigma, Z_CUOI, GIAM_10M, thang, xuHuong, nhietVi, muoiVi, phanGop } from './vat-ly.js';
import { LUC, XANH, mauNhiet, troiQua, thuocCan, khungDoThi, duongDo, cham, the, doan, anhMatCat, tau, cumMayDo, hatNuoc, vongTron, soTruc } from './ve-rieng.js';
import { THE_GIOI } from '../hoan-luu-nhiet-muoi/du-lieu.js';

const NEN = '#F4F8FC', DO_SAU = ng('độ sâu (m)', 'depth (m)');
const nen = (c) => { c.fillStyle = NEN; c.fillRect(0, TOP, W, SRC_Y - TOP); };
/** Chữ xoay dọc cạnh trục độ sâu, chỉ ở mức đầy đủ. */
export function chuDoc(c, s, x, y) { if (!dayDu()) return; c.save(); c.translate(x, y); c.rotate(-Math.PI / 2); chu(c, s, 0, 0, { sz: 30, w: 600, align: 'center', color: C.slate, halo: false }); c.restore(); }

/* ================= Cảnh 1: thả máy đo ================= */
const X1 = 430, Y1 = { y0: 224, y1: 850 }, yz1 = thuocCan(Y1.y0, Y1.y1, 2000);
const O1 = [
  { x0: 566, x1: 806, a: 0, b: 31, xs: [0, 10, 20, 30], f: nhiet, mau: '#D65F00', ten: ng('Nhiệt độ (°C)', 'Temp. (°C)'), tg: ng('Nhiệt độ', 'Temp.'), so: [[9.9, 1, 'l'], [200, 1, 'l'], [1960, 1, 'r']] },
  { x0: 872, x1: 1112, a: 33.2, b: 34.8, xs: [33.5, 34, 34.5], f: muoi, mau: LUC, ten: ng('Độ muối', 'Salinity'), tg: ng('Độ muối', 'Salinity'), so: [[12, 2, 'r'], [146, 2, 'l'], [497, 2, 'l']] },
  { x0: 1178, x1: 1418, a: 20, b: 28.4, xs: [20, 24, 28], f: sigma, mau: XANH, ten: ng('Mật độ σ₀ (kg/m³)', 'Density σ₀ (kg/m³)'), tg: ng('Mật độ', 'Density'), so: [[12, 2, 'r'], [200, 2, 'l'], [1960, 2, 'l']] },
];
/** Độ sâu của máy theo giây: xuống 200 m, dừng để hỏi, rồi xuống tới mức đo cuối. */
function doSau1(t) {
  const a = Math.sqrt(200), b = Math.sqrt(Z_CUOI);
  return (t < 7.2 ? a * prog(t, 1.6, 4.8) : lerp(a, b, prog(t, 7.2, 14.6))) ** 2;
}
export function canh1(c, t) {
  const tr = troiQua(t), yMat = matBien(Y1.y0, tr, 7), z = doSau1(t), yM = yz1(z), tg = toiGian();
  nen(c);
  c.save(); c.beginPath(); c.rect(0, TOP, X1, SRC_Y - TOP); c.clip();
  troi(c, 0, TOP, X1, Y1.y0 + 20); may(c, 70 + (tr * 4) % 50, 116, 0.5);
  const g = c.createLinearGradient(0, Y1.y0, 0, SRC_Y); for (let k = 0; k <= 24; k++) { const y = lerp(Y1.y0, SRC_Y, k / 24), zz = 2000 * clamp((y - Y1.y0) / (Y1.y1 - Y1.y0), 0, 1) ** 2; g.addColorStop(k / 24, mauNhiet(nhiet(zz))); }
  c.beginPath(); c.moveTo(0, SRC_Y); duongCong(c, 0, X1, yMat, 30, true); c.lineTo(X1, SRC_Y); c.closePath(); c.fillStyle = g; c.fill();
  hatNuoc(c, 70, 0, Y1.y0 + 14, X1, SRC_Y - Y1.y0 - 20, tr, 5);
  tau(c, 176, yMat(176) - 2, 0.98, 0.012 * Math.sin(tr * 1.3));
  vienNuoc(c, 0, X1, yMat, true);
  // dây cáp và cụm máy đo
  const xM = 276, yTau = yMat(176) - 74; doan(c, xM, yTau, xM, yM - 56, '#1B2A41', 3); cumMayDo(c, xM, yM, 0.92);
  c.restore();
  // vạch độ sâu trên cột nước
  for (const zz of tg ? [200, 2000] : [50, 200, 500, 1000, 2000]) {
    doan(c, 0, yz1(zz), 18, yz1(zz), '#fff', 4);
    chu(c, vn(zz) + ' m', 26, yz1(zz) + (tg ? (zz === 2000 ? 88 : 20) : 11), { chinh: true, sz: 32, w: 600, color: '#fff', haloColor: zz < 120 ? '#A84F00' : zz < 400 ? '#2F6E95' : '#143A72' });
  }
  // ba đồ thị cùng thước độ sâu với cột nước
  the(c, X1 + 22, TOP + 14, W - X1 - 34, SRC_Y - TOP - 26);
  O1.forEach((o, i) => {
    const x = (v) => lerp(o.x0, o.x1, (v - o.a) / (o.b - o.a));
    khungDoThi(c, { ...o, ...Y1 }, x, yz1, o.xs, [0, 50, 200, 500, 1000, 2000]);
    const phai = i === 2 && !tg; chu(c, tg ? o.tg : o.ten, phai ? o.x1 : (o.x0 + o.x1) / 2, tg ? 178 : 148, { chinh: true, sz: 32, szTG: ng(1, 0) ? 58 : 56, w: 700, align: phai ? 'right' : 'center', color: o.mau, halo: false });
    for (const v of o.xs) soTruc(c, vn(v, v % 1 ? 1 : 0), x(v), 204, { align: 'center' });
    duongDo(c, o.f, x, yz1, 0, Z_CUOI, { mau: 'rgba(84,110,143,.16)', w: 5 });
    if (z > 0.3) { duongDo(c, o.f, x, yz1, 0, z, { mau: o.mau, w: tg ? 13 : 8 }); cham(c, x(o.f(z)), yM, o.mau, tg ? 19 : 11); }
    if (dayDu()) for (const [zz, d, ben] of o.so) if (z >= Math.min(zz, Z_CUOI - 1) || (zz > 1900 && z > 1900)) {
      const xx = x(o.f(zz)); chu(c, vn(o.f(zz), d), ben === 'r' ? xx + 20 : xx - 20, yz1(zz) + (zz < 20 ? 34 : zz > 1900 ? -8 : 11), { sz: 34, w: 700, align: ben === 'r' ? 'left' : 'right', color: o.mau });
    }
  });
  for (const zz of [0, 50, 200, 500, 1000, 2000]) soTruc(c, vn(zz), O1[0].x0 - 12, yz1(zz) + 11, { align: 'right' });
  if (coChu() && z > 1) { // số đọc ngay cạnh máy
    const s = `${vn(z < 100 ? Math.round(z) : Math.round(z / 10) * 10)} m`, y = clamp(yM, Y1.y0 + 60, 880);
    if (!tg) nhanHop(c, s, xM, yM + 86, { sz: 32, align: 'center', color: C.navy });
    else chu(c, `${vn(nhiet(z < 22 ? 9.9 : z), 1)} °C`, X1 - 14, y + 110 > 930 ? y - 80 : y + 104, { chinh: true, szTG: 62, w: 700, align: 'right', color: '#fff', haloColor: '#0A2E5C' });
  }
  const cx = (X1 + 22 + W - 12) / 2;
  chuThich(c, ng('Ở 200 m còn 15,3 °C. Xuống 2.000 m còn bao nhiêu?', 'At 200 m: 15.3 °C. What will it be at 2,000 m?'), cx, 872, 960, Math.min(ep(t, 4.9, 5.5), 1 - ep(t, 8.2, 8.8)), { center: true, w: 600, vien: C.orange });
  chuThich(c, ng('200 m đầu lạnh đi 13,6 °C, 1.800 m sau chỉ 12,8 °C', 'First 200 m: 13.6 °C colder. Next 1,800 m: only 12.8'), cx, 872, 960, ep(t, 15.2, 16.2), { center: true, w: 600, vien: C.orange });
}

/* ================= Cảnh 2: ba lớp nước ================= */
const P2 = { x0: 128, x1: 772, y0: 208, y1: 912 }, X2 = W - 24, XB = 812, yz2 = thuocCan(P2.y0, P2.y1, 2000), xT2 = (T) => lerp(P2.x0, P2.x1, T / 31), PXB = 150;
export function canh2(c, t) {
  const tt = t - 20, tr = troiQua(t), tg = toiGian(), a1 = ep(tt, 2.6, 3.6), a2 = ep(tt, 6, 7), a3 = ep(tt, 13.4, 14.4);
  nen(c);
  c.save(); rrect(c, P2.x0, P2.y0, X2 - P2.x0, P2.y1 - P2.y0, 10); c.clip();
  c.fillStyle = '#EDF3F9'; c.fillRect(P2.x0, P2.y0, X2 - P2.x0, P2.y1 - P2.y0);
  const dai = (z0, z1, a, ...m) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = sac(c, yz2(z0), yz2(z1), ...m); c.fillRect(P2.x0, yz2(z0), X2 - P2.x0, yz2(z1) - yz2(z0)); c.restore(); };
  dai(0, 45, a1, '#FFD9AE', '#FFE6C8'); dai(45, 1000, a2, '#FBE7CB', [0.12, '#E4F1F4'], '#C5DFF0'); dai(1000, 2000, a3, '#A9C6E4', '#8FB2D8');
  if (a1 > 0) { c.save(); c.globalAlpha = a1; vongTron(c, 7, P2.x0 + 6, P2.y0 + 5, xT2(27) - P2.x0 - 20, yz2(45) - P2.y0 - 10, tr, 0.16, '#E98A2B'); c.restore(); }
  c.restore();
  khungDoThi(c, P2, xT2, yz2, [5, 10, 15, 20, 25, 30], []);
  for (const v of [5, 10, 15, 20, 25, 30]) soTruc(c, String(v), xT2(v), P2.y0 - 14, { align: 'center' });
  if (dayDu()) chu(c, ng('Nhiệt độ (°C)', 'Temperature (°C)'), (P2.x0 + P2.x1) / 2, 144, { sz: 34, w: 700, align: 'center', color: '#D65F00', halo: false });
  // thanh giảm nhiệt độ cho mỗi 10 m
  const zB = 2000 * prog(tt, 5, 13.4) ** 2;
  if (dayDu() && zB > 0) chu(c, ng('Xuống thêm 10 m, lạnh đi bao nhiêu', 'Cooling over each 10 m going down'), XB, 184, { sz: 32, w: 600, color: C.slate, halo: false, a: ep(tt, 4.4, 5.2) });
  GIAM_10M.forEach((d, i) => {
    const z = i * 10; if (z >= zB || d <= 0) return; const u = ease(clamp((zB - z) / (40 + z * 0.25), 0, 1)), y = yz2(z), h = Math.max(1.6, yz2(z + 10) - y - 1.4);
    c.fillStyle = z >= 40 && z < 100 ? C.orange : '#3E8FCB'; c.fillRect(XB, y + 0.7, Math.max(2, d * PXB * u), h);
  });
  doan(c, XB, P2.y0, XB, P2.y1, 'rgba(84,110,143,.45)', 2);
  // đường nhiệt độ
  duongDo(c, nhiet, xT2, yz2, 0, Z_CUOI, { mau: 'rgba(84,110,143,.22)', w: tg ? 9 : 6 });
  const zD = 2000 * prog(tt, 0.2, 2.4) ** 2; duongDo(c, nhiet, xT2, yz2, 0, Math.min(zD, Z_CUOI), { mau: '#D65F00', w: tg ? 14 : 9 });
  // ranh giới và mốc độ sâu
  for (const [z, a] of [[45, a1], [1000, a3]]) if (a > 0) { c.save(); c.globalAlpha = a; doan(c, P2.x0, yz2(z), X2, yz2(z), C.navy, 3, [14, 9]); c.restore(); }
  for (const z of [0, 200, 500, 2000]) soTruc(c, vn(z), P2.x0 - 12, yz2(z) + 11, { align: 'right' });
  chu(c, tg ? '45 m' : '45', tg ? P2.x0 + 10 : P2.x0 - 12, yz2(45) + (tg ? 64 : 11), { chinh: true, sz: 32, w: 700, align: tg ? 'left' : 'right', color: C.navy, a: a1 });
  chu(c, tg ? '1.000 m'.replace('.', ng('.', ',')) : vn(1000), tg ? P2.x0 + 190 : P2.x0 - 12, yz2(1000) + (tg ? 66 : 11), { chinh: true, sz: 32, w: 700, align: tg ? 'left' : 'right', color: C.navy, a: a3 });
  chuDoc(c, DO_SAU, 40, 500);
  // tên ba lớp
  const xR = X2 - 18, R = { align: 'right' };
  chu(c, tg ? ng('lớp trộn', 'mixed layer') : ng('Lớp trộn: 0–45 m, 28,9 °C', 'Mixed layer: 0–45 m, 28.9 °C'), xR, tg ? 288 : 258, { chinh: true, sz: 40, szTG: 72, w: 700, color: '#8A4300', a: a1, haloColor: '#FFE6C8', ...R });
  chu(c, tg ? ng('nhảy nhiệt', 'thermocline') : ng('Nhảy nhiệt (nêm nhiệt)', 'Thermocline'), xR, 500, { chinh: true, sz: 42, szTG: 72, w: 700, color: C.navy, a: a2, ...R });
  chu(c, tg ? ng('lớp sâu', 'deep layer') : ng('Lớp sâu', 'Deep layer'), xR, 806, { chinh: true, sz: 42, szTG: 72, w: 700, color: C.navy, a: a3, haloColor: '#C9DBEF', ...R });
  if (dayDu()) {
    [ng('mạnh nhất ở 40–100 m:', 'strongest at 40–100 m:'), ng('lạnh đi 9,4 °C', '9.4 °C colder')].forEach((s, k) => chu(c, s, xR, 548 + k * 44, { sz: 34, w: 600, color: C.navy, a: a2, haloColor: '#EAF3F6', ...R }));
    chu(c, ng('10 m chỉ lạnh thêm 0,01–0,05 °C', '10 m deeper: only 0.01–0.05 °C'), xR, 854, { sz: 34, w: 600, color: C.navy, a: a3, haloColor: '#C9DBEF', ...R });
    chu(c, vn(GIAM_10M[4], 1) + ' °C', XB + GIAM_10M[4] * PXB + 14, yz2(45) + 26, { sz: 38, w: 700, color: '#B34F00', a: ep(tt, 7, 7.8) });
  }
}

/* ================= Cảnh 3: lớp trộn theo mùa ================= */
const Q3 = { y0: 272, y1: 716 }, yz3 = (z) => lerp(Q3.y0, Q3.y1, z / 150), D3 = { x0: 900, x1: 1404, y0: 204, y1: 716 }, yd3 = (z) => lerp(D3.y0, D3.y1, z / 150), xT3 = (T) => lerp(D3.x0, D3.x1, (T - 15.5) / 15);
const COT3 = [{ x0: 36, x1: 392 }, { x0: 432, x1: 788 }], MAU3 = [XANH, '#D65F00'];
const TEN_THANG = (m) => ng(`Tháng ${m}`, ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]);
const THANG_NGAN = (m) => ng(`T${m}`, 'JFMAMJJASOND'[m - 1]);
function cotNuoc3(c, o, m, tr, mau, tg) {
  const d = thang(m), w = o.x1 - o.x0, xh = xuHuong(m), yMat = (x) => matBien(Q3.y0, tr, 1.4 + d.gio * 0.85)(x), gioDB = m >= 10 || m <= 4;
  c.save(); rrect(c, o.x0, 190, w, Q3.y1 - 190, 12); c.clip();
  troi(c, o.x0, 190, o.x1, Q3.y0 + 14, xh < -0.4 ? ['#C3D3DF', '#DCE6EC', '#EEF3F6'] : ['#BFE6FA', '#E6F6FD', '#FFF7E0']);
  if (xh >= 0.4) { oval(c, o.x1 - 46, 226, 40, 40, 'rgba(255,214,110,.4)'); oval(c, o.x1 - 46, 226, 24, 24, '#FFC93C'); } else may(c, o.x1 - 70, 216, 0.55, xh < -0.4 ? '#8FA3B5' : '#FFFFFFE0');
  const g = c.createLinearGradient(0, Q3.y0, 0, Q3.y1); for (let k = 0; k <= 20; k++) g.addColorStop(k / 20, mauNhiet(d.nhiet(150 * k / 20)));
  c.beginPath(); c.moveTo(o.x0, Q3.y1); duongCong(c, o.x0, o.x1, yMat, 20, true); c.lineTo(o.x1, Q3.y1); c.closePath(); c.fillStyle = g; c.fill();
  // gió khuấy: vòng xáo trộn sâu tới đáy lớp trộn, quay nhanh theo tốc độ gió
  vongTron(c, 5, o.x0 + 6, Q3.y0 + 8, w - 12, yz3(d.lt) - Q3.y0 - 14, tr, d.gio * 0.024, '#fff');
  vienNuoc(c, o.x0, o.x1, yMat, true);
  doan(c, o.x0, yz3(d.lt), o.x1, yz3(d.lt), '#fff', 5);
  c.restore();
  // gió: mũi tên dài theo tốc độ; mùa đông từ đông bắc (sang trái), mùa hè từ tây nam (sang phải)
  const L = d.gio * 19, cx = (o.x0 + o.x1) / 2 - (xh >= 0.4 ? 24 : 0), s = gioDB ? -1 : 1; muiTenKhoi(c, cx - s * L / 2, 224, cx + s * L / 2, 224, ['#BFD7E6', '#3F7299'], { w: 15, head: 36 });
  chu(c, tg ? THANG_NGAN(m) === 'x' ? '' : ng(`Tháng ${m}`, TEN_THANG(m).slice(0, 3)) : TEN_THANG(m), (o.x0 + o.x1) / 2, tg ? 168 : 134, { chinh: true, sz: 42, szTG: 72, w: 700, align: 'center', color: mau, halo: false });
  if (dayDu()) chu(c, ng(`gió ${vn(d.gio, 1)} m/s`, `wind ${vn(d.gio, 1)} m/s`), (o.x0 + o.x1) / 2, 178, { sz: 32, w: 600, align: 'center', color: C.slate, halo: false });
  const yN = yz3(d.lt); chu(c, tg ? `${d.lt} m` : ng(`đáy lớp trộn ${d.lt} m`, `base at ${d.lt} m`), (o.x0 + o.x1) / 2, yN + (tg ? 66 : 42), { chinh: true, sz: 36, szTG: 76, w: 700, align: 'center', color: '#fff', haloColor: '#9A4A00' });
  if (dayDu()) chu(c, xh > 0.4 ? ng('mặt biển đang ấm lên', 'surface is warming') : xh < -0.4 ? ng('mặt biển đang lạnh đi', 'surface is cooling') : ng('nhiệt độ mặt ít đổi', 'surface nearly steady'), (o.x0 + o.x1) / 2, 750, { sz: 32, w: 600, align: 'center', color: xh > 0.4 ? '#B34F00' : xh < -0.4 ? XANH : C.slate, halo: false });
}
export function canh3(c, t, dk) {
  const m = dk.thang, tr = troiQua(t), tg = toiGian(); nen(c);
  cotNuoc3(c, COT3[0], 1, tr, MAU3[0], tg); cotNuoc3(c, COT3[1], m, tr, MAU3[1], tg);
  // đường nhiệt độ
  the(c, 822, TOP + 14, W - 836, 676); khungDoThi(c, D3, xT3, yd3, [16, 20, 24, 28], [0, 50, 100, 150]);
  if (dayDu()) chu(c, ng('Nhiệt độ (°C) theo độ sâu (m)', 'Temperature (°C) by depth (m)'), (D3.x0 + D3.x1) / 2 - 18, 142, { sz: 32, w: 700, align: 'center', color: C.navy, halo: false });
  for (const v of [16, 20, 24, 28]) soTruc(c, String(v), xT3(v), D3.y0 - 13, { align: 'center' }); for (const z of [0, 50, 100, 150]) soTruc(c, String(z), D3.x0 - 12, yd3(z) + 11, { align: 'right' });
  for (let k = 1; k <= 12; k++) duongDo(c, thang(k).nhiet, xT3, yd3, 0, 150, { mau: 'rgba(84,110,143,.2)', w: 3, n: 60 });
  [[1, 0], [m, 1]].forEach(([k, i]) => { const d = thang(k); duongDo(c, d.nhiet, xT3, yd3, 0, 150, { mau: MAU3[i], w: tg ? 14 : 8, n: 90 }); });
  [[1, 0], [m, 1]].forEach(([k, i]) => { const d = thang(k); cham(c, xT3(d.nhiet(d.lt)), yd3(d.lt), MAU3[i], tg ? 18 : 11); });
  if (dayDu()) { [[1, 0], [m, 1]].forEach(([k, i]) => { if (i && m === 1) return; const y = D3.y1 - 66 + i * 46; doan(c, 1196, y - 11, 1236, y - 11, MAU3[i], 8); chu(c, TEN_THANG(k), 1248, y, { sz: 32, w: 700, color: MAU3[i], halo: false }); }); }
  // độ dày lớp trộn của 12 tháng
  const X0 = 150, bw = (W - 40 - X0) / 12, yb = (z) => 812 + z * 1.45; doan(c, X0 - 6, 812, W - 34, 812, C.slate, 2.5);
  for (let k = 1; k <= 12; k++) {
    const d = thang(k), x = X0 + (k - 1) * bw, chon = k === m ? MAU3[1] : k === 1 ? MAU3[0] : '#B7CDE6';
    c.fillStyle = chon; c.fillRect(x + 6, 812, bw - 12, d.lt * 1.45);
    if (dayDu()) { chu(c, THANG_NGAN(k), x + bw / 2, 803, { sz: 30, w: k === m || k === 1 ? 700 : 400, align: 'center', color: k === m ? MAU3[1] : k === 1 ? MAU3[0] : C.slate, halo: false }); chu(c, String(d.lt), x + bw / 2, yb(d.lt) + 31, { sz: 30, w: 700, align: 'center', color: C.ink, halo: false }); }
  }
  if (dayDu()) { chu(c, ng('Lớp trộn', 'Mixed'), 18, 852, { sz: 30, w: 600, color: C.slate, halo: false }); chu(c, ng('(m)', 'layer (m)'), 18, 888, { sz: 30, w: 600, color: C.slate, halo: false }); }
}

/* ================= Cảnh 4: từ xích đạo lên vĩ độ cao ================= */
const S4 = { x0: 128, x1: 868, y0: 196, y1: 744 }, xV = (la) => lerp(S4.x0, S4.x1, (la - 1) / 52), yz4 = thuocCan(S4.y0, S4.y1, 1000);
const O4 = [{ x0: 962, x1: 1172, a: 0, b: 31, xs: [0, 10, 20, 30], f: nhietVi, ten: ng('Nhiệt độ (°C)', 'Temp. (°C)'), tg: ng('nhiệt độ', 'temp.') }, { x0: 1218, x1: 1410, a: 32.3, b: 35.6, xs: [33, 34, 35], f: muoiVi, ten: ng('Độ muối', 'Salinity'), tg: ng('độ muối', 'salinity') }];
/** Đường đẳng nhiệt: ở mỗi vĩ độ, độ sâu đầu tiên lạnh tới T. */
const DN4 = [25, 20, 15, 10, 5].map((T) => { const p = []; for (let la = 1; la <= 53; la += 0.5) { if (nhietVi(la, 0) <= T) { if (p.length) p.push([la, 0]); break; } let z = 0; while (z < 1000 && nhietVi(la, z) > T) z += 4; if (z < 1000) p.push([la, z]); } return { T, p }; });
const NHAN4 = { 25: 14, 20: 20, 15: 27, 10: 33, 5: 21 };
export function canh4(c, t, dk) {
  const la = dk.viDo, tr = troiQua(t), tg = toiGian(), B = '#0F6FC4', A = '#D65F00'; nen(c);
  // mặt cắt nhiệt độ dọc kinh tuyến 180°
  const im = anhMatCat('vi', 180, 140, (u, v) => mauNhiet(nhietVi(1 + 52 * u, 1000 * v * v)));
  c.save(); rrect(c, S4.x0, S4.y0, S4.x1 - S4.x0, S4.y1 - S4.y0, 6); c.clip(); c.imageSmoothingEnabled = true; c.drawImage(im, S4.x0, S4.y0, S4.x1 - S4.x0, S4.y1 - S4.y0);
  for (const { T, p } of DN4) { c.beginPath(); p.forEach(([l, z], i) => (i ? c.lineTo(xV(l), yz4(z)) : c.moveTo(xV(l), yz4(z)))); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = T === 20 || T === 5 ? 4 : 2.4; c.stroke(); }
  c.restore(); c.strokeStyle = C.slate; c.lineWidth = 2; c.strokeRect(S4.x0, S4.y0, S4.x1 - S4.x0, S4.y1 - S4.y0);
  // hai vị trí: 5°N đứng yên, vĩ độ đang chọn
  const zm = 1000 * (0.5 - 0.5 * Math.cos(tr / 8 * Math.PI * 2)) ** 2;
  for (const [l, m] of [[5, A], [la, B]]) { doan(c, xV(l), S4.y0 - 8, xV(l), S4.y1, '#fff', 11); doan(c, xV(l), S4.y0 - 8, xV(l), S4.y1, m, 6); cham(c, xV(l), yz4(zm), m, 12); }
  if (coChu()) for (const { T, p } of DN4) { if (tg && T !== 20 && T !== 5) continue; const l = tg ? (T === 5 ? 16 : 12) : NHAN4[T], q = p.find((v) => v[0] >= l) || p[p.length - 1]; chu(c, `${T} °C`, xV(q[0]), yz4(q[1]) + (tg ? 24 : 11), { chinh: true, sz: 30, w: 700, align: 'center', color: '#fff', haloColor: T > 17 ? '#B4681A' : T > 12 ? '#4B8FB0' : '#1F5595' }); }
  for (const l of [10, 20, 30, 40, 50]) soTruc(c, `${l}°N`, xV(l), S4.y1 + 38, { align: 'center' }); for (const z of [0, 50, 200, 500, 1000]) soTruc(c, vn(z), S4.x0 - 12, yz4(z) + 11, { align: 'right' });
  chuDoc(c, DO_SAU, 34, 470);
  // hai đồ thị
  the(c, 890, TOP + 14, W - 904, 690);
  O4.forEach((o) => {
    const x = (v) => lerp(o.x0, o.x1, (v - o.a) / (o.b - o.a)); khungDoThi(c, { ...o, y0: S4.y0, y1: S4.y1 }, x, yz4, o.xs, [0, 50, 200, 500, 1000]);
    chu(c, tg ? o.tg : o.ten, (o.x0 + o.x1) / 2 + (tg ? (o.a === 0 ? -43 : -14) : 0), tg ? 170 : 136, { chinh: true, sz: 31, szTG: LA_EN ? 58 : 60, w: 700, align: 'center', color: C.navy, halo: false });
    for (const v of o.xs) soTruc(c, String(v), x(v), S4.y0 - 12, { align: 'center' });
    for (const [l, m] of [[5, A], [la, B]]) duongDo(c, (z) => o.f(l, z), x, yz4, 0, 1000, { mau: m, w: tg ? 13 : 8, n: 100 });
    for (const [l, m] of [[5, A], [la, B]]) cham(c, x(o.f(l, zm)), yz4(zm), m, tg ? 17 : 10);
  });
  chuThich(c, ng('Nhảy nhiệt yếu dần khi đi lên phía bắc', 'The thermocline weakens northward'), (S4.x0 + S4.x1) / 2, 98, 800, 1, { center: true, w: 600 });
  // bản đồ nhỏ: Bắc Thái Bình Dương, tuyến 180°
  const M = { x: 36, y: 796, w: 268, h: 146, lo0: 138, lo1: 242, la0: -4, la1: 60 }, mx = (l) => M.x + (l - M.lo0) / (M.lo1 - M.lo0) * M.w, my = (l) => M.y + (M.la1 - l) / (M.la1 - M.la0) * M.h;
  c.save(); rrect(c, M.x, M.y, M.w, M.h, 8); c.clip(); c.fillStyle = C.sea; c.fillRect(M.x, M.y, M.w, M.h); c.beginPath();
  for (const d of [0, 360]) for (const p of THE_GIOI) { if (p.every(([l]) => l + d < M.lo0 - 2 || l + d > M.lo1 + 2)) continue; p.forEach(([l, a], i) => (i ? c.lineTo(mx(l + d), my(a)) : c.moveTo(mx(l + d), my(a)))); c.closePath(); }
  c.fillStyle = C.land; c.fill(); c.strokeStyle = C.landLine; c.lineWidth = 1; c.stroke(); doan(c, M.x, my(0), M.x + M.w, my(0), 'rgba(27,78,143,.5)', 1.5, [8, 6]);
  doan(c, mx(180), my(53), mx(180), my(1), C.navy, 4); oval(c, mx(180), my(5), 8, 8, A); oval(c, mx(180), my(la), 9, 9, '#fff'); oval(c, mx(180), my(la), 7, 7, B); c.restore();
  c.strokeStyle = C.line; c.lineWidth = 1.5; rrect(c, M.x, M.y, M.w, M.h, 8); c.stroke();
  // phân tầng do đâu
  const doDau = (l) => { const [a, b] = phanGop(l); return a >= 60 ? ng('nhiệt độ tạo ra phân tầng', 'temperature makes the layering') : b >= 60 ? ng('độ muối tạo ra phân tầng', 'salinity makes the layering') : ng('cả nhiệt độ và độ muối tạo ra phân tầng', 'temperature and salinity share the layering'); };
  const so = (l) => `${vn(nhietVi(l, 10), 1)} → ${vn(nhietVi(l, 200), 1)} °C`;
  if (dayDu()) {
    if (la !== 5) chu(c, `5°N: ${doDau(5)}`, 334, 834, { sz: 36, w: 700, color: A, halo: false }); chu(c, `${la}°N: ${doDau(la)}`, 334, la !== 5 ? 886 : 860, { sz: 36, w: 700, color: B, halo: false });
    chu(c, ng(`Từ 10 xuống 200 m: 5°N ${so(5)}${la !== 5 ? `; ${la}°N ${so(la)}` : ''}`, `From 10 to 200 m: 5°N ${so(5)}${la !== 5 ? `; ${la}°N ${so(la)}` : ''}`), 334, la !== 5 ? 932 : 912, { sz: 31, color: C.slate, halo: false });
  }
  if (tg) { chu(c, '5°N', 360, 884, { chinh: true, szTG: 72, w: 700, color: A, halo: false }); if (la !== 5) chu(c, `${la}°N`, 560, 884, { chinh: true, szTG: 72, w: 700, color: B, halo: false }); }
}
