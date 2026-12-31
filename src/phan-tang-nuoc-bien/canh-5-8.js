// Cảnh 5–8: độ muối theo độ sâu → nhiệt độ hay độ muối → độ ổn định → bão Ketsana khuấy qua nhảy mật độ.
import { W, TOP, SRC_Y, C, TAU, F, ST, ng, LA_EN, vn, clamp, lerp, prog, ease, ep, rn, dayDu, toiGian, coChu, rrect, oval, chu, dongChu, nhanHop, nhanDao, chuThich, muiTen, muiTenKhoi, mauSigma, tron, may } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { muoiLuzon, bens, sigma, noiSuy, BA_LOP, doLech, GIO0, GIO1, viTriBao, gioGanNhat, Z_BAO, nhietBao } from './vat-ly.js';
import { TRAM, Z_VI, BAO, PHAO_BAO } from './du-lieu.js';
import { LUC, XANH, mauNhiet, mauMuoi, troiQua, thuocCan, khungDoThi, duongDo, cham, the, doan, anhMatCat, dangTri, veDangTri, soMu, soTruc } from './ve-rieng.js';
import { chuDoc } from './canh-1-4.js';
import { PARACEL, SPRATLY } from '../van-chuyen-ekman/bando-du-lieu.js';
import { LAND } from '../van-chuyen-ekman/duong-bo.js';

const nen = (c) => { c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP); };
const CAM = '#D65F00', DO_SAU = ng('độ sâu (m)', 'depth (m)');
const TEN_HS = ng('Quần đảo *Hoàng Sa*\n(Việt Nam)', '*Hoang Sa* Archipelago\n(Vietnam)'), TEN_TS = ng('Quần đảo *Trường Sa*\n(Việt Nam)', '*Truong Sa* Archipelago\n(Vietnam)');
/** Bản đồ Biển Đông trong khung M: bờ Natural Earth 1:10 triệu, chấm hai quần đảo. */
function banDo(c, M, mx, my, r = 2.6) {
  c.fillStyle = C.sea; c.fillRect(M.x, M.y, M.w, M.h); c.beginPath();
  for (const p of LAND) { p.forEach(([lo, la], i) => (i ? c.lineTo(mx(lo), my(la)) : c.moveTo(mx(lo), my(la)))); c.closePath(); }
  c.fillStyle = C.land; c.fill('nonzero'); c.strokeStyle = C.landLine; c.lineWidth = 1.1; c.lineJoin = 'round'; c.stroke();
  for (const [lo, la] of PARACEL.concat(SPRATLY)) oval(c, mx(lo), my(la), r, r, '#7A6A4E');
}

/* ================= Cảnh 5: độ muối không tăng đều theo độ sâu ================= */
const S5 = { x0: 128, x1: 882, y0: 204, y1: 646 }, LO0 = 112.5, LO1 = 129.5, xL = (lo) => lerp(S5.x0, S5.x1, (lo - LO0) / (LO1 - LO0)), yz5 = thuocCan(S5.y0, S5.y1, 1000);
const D5 = { x0: 1002, x1: 1404 }, xS5 = (s) => lerp(D5.x0, D5.x1, (s - 33.3) / 1.8);
const TAY = bens(114, 119), DONG = bens(123, 130), fTay = (z) => noiSuy(Z_VI, TAY, z), fDong = (z) => noiSuy(Z_VI, DONG, z);
const M5 = { x: 36, y: 690, w: 244, h: 254, lo0: 104.6, lo1: 123.4, la0: 4.2, la1: 23.4 };
export function canh5(c, t) {
  const tt = t - 42, tr = troiQua(t), tg = toiGian(); nen(c);
  const w = S5.x1 - S5.x0, h = S5.y1 - S5.y0, xChu = 300, lo = (u) => LO0 + u * (LO1 - LO0), hien = ep(tt, 0.4, 5.5);
  c.fillStyle = '#E3EAF2'; c.fillRect(S5.x0, S5.y0, w, h);
  // lúc mở cảnh: mặt cắt hiện mờ; sau đó màu độ muối đậm dần từ phía Thái Bình Dương sang Biển Đông
  const anh = anhMatCat('luzon', 170, 130, (u, v) => mauMuoi(muoiLuzon(lo(u), 1000 * v * v)));
  c.save(); c.globalAlpha = 0.28; c.imageSmoothingEnabled = true; c.drawImage(anh, S5.x0, S5.y0, w, h); c.restore();
  c.save(); c.beginPath(); c.rect(S5.x1 - w * hien, S5.y0, w * hien + 1, h); c.clip(); c.imageSmoothingEnabled = true;
  c.drawImage(anh, S5.x0, S5.y0, w, h);
  veDangTri(c, dangTri('luzon-dt', 68, 60, (u, v) => muoiLuzon(lo(u), 1000 * v * v), [34.3, 34.55, 34.8]), S5.x0, S5.y0, w, h, 'rgba(255,255,255,.85)', 2.4);
  c.restore();
  // hạt nước muối cao đi từ đông sang tây qua eo, ở khoảng 100–200 m
  const aM = ep(tt, 6.5, 7.5);
  for (let i = 0; i < 26 && aM > 0; i++) { const u = (rn(i, 5) + (tr * 0.028)) % 1, l = lerp(128.8, 114, u), z = 150 + (rn(i, 6) - 0.5) * 130 * (1 - 0.55 * u), x = xL(l), y = yz5(z), a = aM * Math.min(1, u * 8, (1 - u) * 5); c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 16, y); c.lineTo(x, y); c.stroke(); oval(c, x, y, 3.6, 3.6, '#fff'); c.restore(); }
  if (aM > 0) muiTenKhoi(c, xL(123.5), yz5(150), lerp(xL(123.5), xL(116), ep(tt, 6.8, 9)), yz5(150), ['#FFD6A6', C.orange], { w: 22, head: 48, a: aM });
  doan(c, xL(121), S5.y0 - 10, xL(121), S5.y1, C.navy, 4, [14, 10]); c.strokeStyle = C.slate; c.lineWidth = 2; c.strokeRect(S5.x0, S5.y0, w, h);
  // mưa trên Biển Đông
  if (dayDu()) { c.save(); c.globalAlpha = 0.95; may(c, 158, 134, 0.3, '#9DB2C6'); may(c, 184, 128, 0.26, '#B4C5D5'); c.strokeStyle = '#4C8FC4'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const y = 148 + ((tr * 60 + i * 17) % 46); c.beginPath(); c.moveTo(136 + i * 10, y); c.lineTo(133 + i * 10, y + 9); c.stroke(); } c.restore(); }
  chu(c, ng('Biển Đông', 'East Vietnam Sea'), tg ? S5.x0 + 10 : xL(LA_EN ? 117.4 : 117), tg ? 176 : 180, { chinh: true, sz: LA_EN ? 32 : 38, szTG: LA_EN ? 60 : 66, w: 700, align: tg ? 'left' : 'center', color: C.navy, halo: false });
  if (tg && LA_EN) chu(c, 'Luzon Strait', xL(121) + 16, S5.y1 - 26, { chinh: true, szTG: 60, w: 600, color: '#fff', haloColor: '#0B5438', maxW: 335 });
  else chu(c, ng('eo Luzon', 'Luzon Strait'), tg ? S5.x1 : xL(LA_EN ? 122 : 121), tg ? 176 : LA_EN ? 140 : 180, { chinh: true, sz: 32, szTG: 60, w: 600, align: tg ? 'right' : 'center', color: C.navy, halo: false });
  if (dayDu()) {
    chu(c, ng('biển Philippines', 'Philippine Sea'), xL(LA_EN ? 126.8 : 126.2), 180, { sz: LA_EN ? 32 : 36, w: 700, align: 'center', color: C.navy, halo: false });
    chu(c, ng('nước muối cao', 'salty water'), xL(126.5), yz5(150) + 12, { sz: 32, w: 700, align: 'center', color: '#fff', haloColor: '#0B5438', a: aM }); chu(c, ng('nước nhạt hơn', 'fresher water'), xL(126.3), yz5(600) + 11, { sz: 32, w: 700, align: 'center', color: '#0B4A32', haloColor: '#BFE6D3', a: ep(tt, 7.5, 8.5) });
    for (const l of [114, 117, 120, 123, 126, 129]) soTruc(c, `${l}°E`, l === 129 ? S5.x1 + 8 : xL(l), S5.y1 + 34, { align: l === 129 ? 'right' : 'center' }); for (const z of [0, 50, 200, 500, 1000]) soTruc(c, vn(z), S5.x0 - 12, yz5(z) + 11, { align: 'right' });
  }
  chuDoc(c, DO_SAU, 34, 425);
  // hai đường độ muối
  the(c, 908, TOP + 14, W - 922, 636); khungDoThi(c, { ...D5, y0: S5.y0, y1: S5.y1 }, xS5, yz5, [33.5, 34, 34.5, 35], [0, 50, 200, 500, 1000]);
  chu(c, ng('Độ muối', 'Salinity'), (D5.x0 + D5.x1) / 2, tg ? 176 : 138, { chinh: true, sz: 34, szTG: 64, w: 700, align: 'center', color: LUC, halo: false });
  for (const v of [33.5, 34, 34.5, 35]) soTruc(c, vn(v, v % 1 ? 1 : 0), xS5(v), S5.y0 - 12, { align: 'center' }); for (const z of [0, 50, 200, 500, 1000]) soTruc(c, vn(z), D5.x0 - 10, yz5(z) + 11, { align: 'right', sz: 30 });
  const zD = 1000 * prog(tt, 1.5, 6) ** 2, zT = 1000 * prog(tt, 9.5, 14) ** 2;
  for (const f of [fDong, fTay]) duongDo(c, f, xS5, yz5, 0, 1000, { mau: 'rgba(84,110,143,.16)', w: tg ? 8 : 5, n: 120 });
  duongDo(c, fDong, xS5, yz5, 0, zD, { mau: '#7F95AD', w: tg ? 10 : 7, net: [20, 11], n: 120 }); duongDo(c, fTay, xS5, yz5, 0, zT, { mau: LUC, w: tg ? 15 : 10, n: 120 });
  const a1 = ep(tt, 14, 14.8), a2 = ep(tt, 16.2, 17);
  if (a1 > 0) { c.save(); c.globalAlpha = a1; cham(c, xS5(fTay(140)), yz5(140), LUC, tg ? 17 : 12); c.restore(); } if (a2 > 0) { c.save(); c.globalAlpha = a2; cham(c, xS5(fTay(450)), yz5(450), LUC, tg ? 17 : 12); c.restore(); }
  chu(c, tg ? vn(34.58, 2) : ng('34,58 ở 140 m', '34.58 at 140 m'), xS5(fTay(140)) - 26, yz5(140) + (tg ? 26 : 12), { chinh: true, sz: 32, szTG: 60, w: 700, align: 'right', color: LUC, a: a1 });
  chu(c, vn(34.42, 2), tg ? xS5(fTay(450)) - 26 : xS5(fTay(450)) + 26, yz5(450) + (tg ? 26 : 6), { chinh: true, sz: 32, szTG: 60, w: 700, align: tg ? 'right' : 'left', color: LUC, a: a2 }); if (dayDu()) chu(c, ng('ở 450 m', 'at 450 m'), xS5(fTay(450)) + 26, yz5(450) + 44, { sz: 32, w: 700, color: LUC, a: a2 });
  if (dayDu()) [[ng('phía đông eo Luzon', 'east of the strait'), '#6B8199', 2, 684, [13, 8]], [ng('Biển Đông (114–119°E)', 'East Vietnam Sea'), LUC, 10, 720]].forEach(([s, m, s0, y, net]) => { const a = ep(tt, s0, s0 + 1); if (a <= 0) return; c.save(); c.globalAlpha = a; doan(c, 1002, y - 10, 1054, y - 10, m, 8, net); c.restore(); chu(c, s, 1066, y, { sz: 31, w: 600, color: m, halo: false, a }); });
  // bản đồ tuyến cắt
  const mx = (l) => M5.x + (l - M5.lo0) / (M5.lo1 - M5.lo0) * M5.w, my = (l) => M5.y + (M5.la1 - l) / (M5.la1 - M5.la0) * M5.h;
  c.save(); rrect(c, M5.x, M5.y, M5.w, M5.h, 10); c.clip(); banDo(c, M5, mx, my, 2); doan(c, mx(LO0), my(20), mx(123.4), my(20), '#fff', 9); doan(c, mx(LO0), my(20), mx(123.4), my(20), C.orange, 5); c.restore();
  c.strokeStyle = C.line; c.lineWidth = 1.5; rrect(c, M5.x, M5.y, M5.w, M5.h, 10); c.stroke();
  if (dayDu()) { nhanDao(c, ng('*Hoàng Sa*\n(Việt Nam)', '*Hoang Sa*\n(Vietnam)'), mx(113.1), my(17.6), { sz: 22 }); nhanDao(c, ng('*Trường Sa* (Việt Nam)', '*Truong Sa* (Vietnam)'), M5.x + 3, M5.y + M5.h - 38, { sz: 22 }); }
  if (tg) for (const [s, a, b, y] of [[ng('Quần đảo *Hoàng Sa* (Việt Nam)', '*Hoang Sa* Archipelago (Vietnam)'), 112.9, 16.6, 748], [ng('Quần đảo *Trường Sa* (Việt Nam)', '*Truong Sa* Archipelago (Vietnam)'), 115.6, 9.6, 850]]) { doan(c, mx(a), my(b), xChu, y + 30, C.orangeDark, 3); nhanDao(c, s, xChu, y, { szTG: 46 }); }
  if (dayDu()) chu(c, ng('tuyến cắt 20°N', 'section at 20°N'), xChu, 730, { sz: 30, w: 600, color: '#9A4A00', halo: false });
  chuThich(c, ng('Nước muối cao từ Thái Bình Dương vào qua eo Luzon', 'Salty Pacific water enters through the Luzon Strait'), xChu, 746, 1110, ep(tt, 8, 9), { w: 400 });
  chuThich(c, ng('Biển Đông mặn nhất ở 140 m, nhạt nhất tầng giữa ở 450 m', 'Saltiest at 140 m, freshest middle layer at 450 m'), xChu, 848, 1110, ep(tt, 18.5, 19.5), { w: 600, vien: C.orange });
}

/* ================= Cảnh 6: nhiệt độ hay độ muối ================= */
const LOAI6 = [
  { id: 'ca-hai', k: 1, mau: C.navy, ten: ng('cả hai', 'both') }, { id: 'nhiet', k: 2, mau: CAM, ten: ng('chỉ nhiệt độ', 'temperature only') },
  { id: 'muoi', k: 3, mau: LUC, ten: ng('chỉ độ muối', 'salinity only') }, { id: 'ap-suat', k: 4, mau: '#7A3E9D', ten: ng('kể cả áp suất', 'with pressure') }];
const G6 = [
  { d: TRAM.bd, x0: 118, x1: 678, ten: ng('Biển Đông, 12,9°N', 'East Vietnam Sea, 12.9°N'), tg: ng('Biển Đông', 'East Vietnam Sea'), a: [6.4, 9], xs: [[0, 2, 4, 6], [0, 2, 4, 6, 8]] },
  { d: TRAM.tbd, x0: 836, x1: 1396, ten: ng('Bắc Thái Bình Dương, 51°N', 'North Pacific, 51°N'), tg: ng('51°N', '51°N'), a: [1.8, 4.4], xs: [[0, 0.5, 1, 1.5], [0, 1, 2, 3, 4]] }];
const Y6 = { y0: 326, y1: 748 }, yz6 = thuocCan(Y6.y0, Y6.y1, 500);
const tai = (d, k, z) => noiSuy(d.map((r) => r[0]), d.map((r) => r[k]), z);
export const GOP6 = G6.map(({ d }) => [2, 3].map((k) => 100 * tai(d, k, 200) / tai(d, 1, 200)));
export function canh6(c, t, dk) {
  const tg = toiGian(), chon = LOAI6.find((l) => l.id === dk.doi) || LOAI6[0], ap = chon.k === 4, z = 500 * prog(t, 0.4, 6.6) ** 2; nen(c);
  if (dayDu()) {
    the(c, 36, 98, W - 72, 74, 12, '#fff');
    dongChu(c, 'ρ = ρ(S, T, p)', 120, 148, 40, { w: 700, color: C.navy }); dongChu(c, 'ρ ≈ ρ₀ [ 1 − α (T − T₀) + β (S − S₀) ]', 560, 148, 40, { w: 700, color: C.navy });
  }
  G6.forEach((o, i) => {
    const A = o.a[ap ? 1 : 0], x = (v) => lerp(o.x0, o.x1, (v / A + 0.06) / 1.06);
    the(c, o.x0 - 82, 186, o.x1 - o.x0 + 104, 712); khungDoThi(c, { ...o, ...Y6 }, x, yz6, o.xs[ap ? 1 : 0], [0, 50, 100, 200, 500]);
    chu(c, tg ? o.tg : o.ten, (o.x0 + o.x1) / 2 - 20, tg ? 262 : 230, { chinh: true, sz: 38, szTG: i === 0 && LA_EN ? 56 : 68, w: 700, align: 'center', color: C.navy, halo: false });
    if (dayDu()) chu(c, ng('mật độ tăng so với mức 10 m (kg/m³)', 'density increase from 10 m (kg/m³)'), (o.x0 + o.x1) / 2 - 20, 270, { sz: 30, align: 'center', color: C.slate, halo: false });
    for (const v of o.xs[ap ? 1 : 0]) soTruc(c, (v ? '+' : '') + vn(v, v % 1 ? 1 : 0), x(v), Y6.y0 - (v ? 13 : 20), { align: 'center' }); for (const zz of [0, 50, 100, 200, 500]) soTruc(c, vn(zz), o.x0 - 10, yz6(zz) + 11, { align: 'right' });
    c.save(); c.beginPath(); c.rect(o.x0 - 4, Y6.y0 - 4, o.x1 - o.x0 + 8, Y6.y1 - Y6.y0 + 8); c.clip();
    for (const l of LOAI6) if (l !== chon && (l.k < 4)) duongDo(c, (zz) => tai(o.d, l.k, zz), x, yz6, 0, 500, { mau: l.mau, w: tg ? 8 : 5, a: 0.4, n: 90 });
    duongDo(c, (zz) => tai(o.d, chon.k, zz), x, yz6, 0, 500, { mau: chon.mau, w: tg ? 16 : 11, n: 90 }); c.restore();
    const v = tai(o.d, chon.k, z); cham(c, x(v), yz6(z), chon.mau, tg ? 20 : 12);
    if (dayDu() && z > 25) { const phai = x(v) > (o.x0 + o.x1) / 2 + 40; nhanHop(c, `${vn(Math.round(z / 10) * 10)} m: +${vn(v, 2)}`, x(v) + (phai ? -30 : 30), Math.min(yz6(z) + 11, Y6.y1 - 14), { sz: 32, w: 700, align: phai ? 'right' : 'left', color: chon.mau }); }
    // phần góp từ 10 đến 200 m
    const [pT, pS] = GOP6[i], w = o.x1 - o.x0 + 40, xb = o.x0 - 40, r = w / (pT + pS), y = tg ? 772 : 816, hB = tg ? 108 : 60;
    if (dayDu()) chu(c, ng('phần góp vào mức tăng σ₀ từ 10 đến 200 m', 'share of the σ₀ increase from 10 to 200 m'), xb + w / 2, 798, { sz: 30, w: 600, align: 'center', color: C.slate, halo: false, maxW: w });
    c.fillStyle = CAM; c.fillRect(xb, y, pT * r, hB); c.fillStyle = LUC; c.fillRect(xb + pT * r, y, pS * r, hB);
    if (coChu()) for (const [p, x0, ten, tn] of [[pT, xb, ng('nhiệt độ', 'temperature'), ng('nhiệt', 'temp.')], [pS, xb + pT * r, ng('độ muối', 'salinity'), ng('muối', 'salt')]]) {
      const s = `${Math.round(p)}%`; dongChu(c, p > 50 ? `${tg ? tn : ten} ${s}` : s, x0 + p * r / 2, y + hB / 2 + (tg ? 22 : 12), tg ? 62 : 34, { w: 700, align: 'center', color: '#fff', maxW: p * r - 8 });
    }
  });
  chuDoc(c, DO_SAU, 26, 537);
  if (dayDu()) { let x = 60; const y = 930; for (const l of LOAI6) { const on = l === chon; if (l.k === 4 && !ap) continue; doan(c, x, y - 10, x + 46, y - 10, l.mau, on ? 11 : 6); chu(c, l.ten, x + 58, y, { sz: 32, w: on ? 700 : 400, color: l.mau, halo: false }); x += (ap ? 338 : 420) - (l.k === 1 ? 90 : 0); } }
}

/* ================= Cảnh 7: độ ổn định ================= */
const B7 = [36, 506, 976], H7 = { y0: 222, get y1() { return toiGian() ? 800 : 640; } }, ym7 = (d) => lerp(H7.y0, H7.y1, (d + 21) / 42), PHUT = 30, DAY = 1.5;
const dai = (z0, buoc) => { const r = []; for (let z = z0 - 20.5; z < z0 + 20.5; z += 0.25) { const a = Math.floor(sigma(z) / buoc), b = Math.floor(sigma(z + 0.25) / buoc); if (a !== b) r.push(z - z0); } return r; };
const VACH7 = BA_LOP.map((l) => dai(l.z, 0.2));
const THAT = BA_LOP.map((l, i) => ({ E: l.E, s: (d) => sigma(l.z + d), vach: VACH7[i], ten: [ng('Lớp trộn, 25 m', 'Mixed layer, 25 m'), ng('Nhảy mật độ, 75 m', 'Pycnocline, 75 m'), ng('Lớp sâu, 1.250 m', 'Deep layer, 1,250 m')][i], tg: [ng('lớp trộn', 'mixed layer'), ng('nhảy mật độ', 'pycnocline'), ng('lớp sâu', 'deep layer')][i], ck: vn(l.chuKy, l.chuKy < 10 ? 1 : 0) }));
const KIEU = [
  { E: BA_LOP[1].E, s: (d) => sigma(75 + d), vach: VACH7[1], ten: ng('Ổn định', 'Stable'), kq: ng('nước dưới nặng hơn: bị đẩy về', 'heavier below: pushed back'), dau: 'E > 0' },
  { E: 0, s: () => 23.6, vach: [], ten: ng('Phiếm định', 'Neutral'), kq: ng('nặng như nhau: ở lại chỗ mới', 'equal density: stays put'), dau: 'E = 0' },
  { E: -BA_LOP[0].E, s: (d) => 23.6 - d * 0.05, vach: [], ten: ng('Bất ổn định', 'Unstable'), kq: ng('nước nặng ở trên: chìm tiếp', 'heavier above: keeps sinking'), dau: 'E < 0' }];
export function canh7(c, t, dk) {
  const tg = toiGian(), that = dk.kieu !== 'ba-kieu', DS = that ? THAT : KIEU, ph = PHUT * prog(t, DAY, 15), day = ease(prog(t, 0.2, DAY - 0.2)); nen(c);
  DS.forEach((o, i) => {
    const x0 = B7[i], xt = x0 + 176, xp = x0 + 194, xq = x0 + 428, xc = x0 + 88, d = t < DAY ? 10 * day : doLech(o.E, 10, ph), yy = ym7(clamp(d, -21, 30));
    // cột nước tô theo mật độ, vạch trắng: mỗi vạch σ₀ tăng 0,2
    c.save(); rrect(c, x0, H7.y0, 176, H7.y1 - H7.y0, 8); c.clip(); const g = c.createLinearGradient(0, H7.y0, 0, H7.y1); for (let k = 0; k <= 12; k++) g.addColorStop(k / 12, mauSigma(o.s(-21 + 42 * k / 12))); c.fillStyle = g; c.fillRect(x0, H7.y0, 176, H7.y1 - H7.y0);
    for (const v of o.vach) doan(c, x0, ym7(v), xt, ym7(v), 'rgba(255,255,255,.62)', 2);
    doan(c, x0, ym7(0), xt, ym7(0), '#fff', 4, [12, 8]); c.strokeStyle = '#fff'; c.lineWidth = 3; c.setLineDash([7, 6]); c.beginPath(); c.arc(xc, ym7(0), 25, 0, TAU); c.stroke(); c.setLineDash([]);
    // lực đẩy về: dài theo E và độ lệch
    const f = -o.E * d / (BA_LOP[1].E * 10) * 86; if (t >= DAY && Math.abs(f) > 5) muiTen(c, xc + 52, yy, xc + 52, yy + f, { color: '#FFE08A', w: 9, head: 26 });
    if (t < DAY) muiTen(c, xc, yy - 92, xc, yy - 32, { color: '#fff', w: 9, head: 26 });
    c.save(); c.shadowColor = 'rgba(5,20,45,.5)'; c.shadowBlur = 12; oval(c, xc, yy, 25, 25, mauSigma(o.s(0))); c.restore(); c.strokeStyle = C.orange; c.lineWidth = 7; c.beginPath(); c.arc(xc, yy, 25, 0, TAU); c.stroke(); c.restore();
    c.strokeStyle = C.slate; c.lineWidth = 2; rrect(c, x0, H7.y0, 176, H7.y1 - H7.y0, 8); c.stroke();
    // vị trí theo thời gian
    the(c, xp - 6, H7.y0, xq - xp + 14, H7.y1 - H7.y0, 6); for (const p of [10, 20]) doan(c, lerp(xp, xq, p / PHUT), H7.y0, lerp(xp, xq, p / PHUT), H7.y1, '#DDE6F0', 1.5); doan(c, xp - 6, ym7(0), xq + 8, ym7(0), '#8FA3BA', 2.5, [10, 7]);
    c.save(); c.beginPath(); c.rect(xp - 6, H7.y0, xq - xp + 14, H7.y1 - H7.y0); c.clip(); c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [p1, m, w] of [[PHUT, 'rgba(84,110,143,.18)', 4], [ph, C.orange, tg ? 11 : 7]]) { c.strokeStyle = m; c.lineWidth = w; c.beginPath(); for (let k = 0; k <= 240; k++) { const p = p1 * k / 240, y = ym7(clamp(doLech(o.E, 10, p), -40, 60)); (k ? c.lineTo(lerp(xp, xq, p / PHUT), y) : c.moveTo(xp, y)); } c.stroke(); } if (t >= DAY && d < 21) cham(c, lerp(xp, xq, ph / PHUT), yy, C.orange, tg ? 16 : 10); c.restore();
    const xg = x0 + 217;
    chu(c, tg && that ? o.tg : o.ten, xg, tg ? 160 : 138, { chinh: true, sz: 38, szTG: LA_EN ? 56 : 60, w: 700, align: 'center', color: C.navy, halo: false });
    if (that) chu(c, tg ? ng(`${o.ck} phút`, `${o.ck} min`) : ng(`chu kỳ ${o.ck} phút`, `period ${o.ck} min`), xg, tg ? 896 : 192, { chinh: true, sz: 34, szTG: 76, w: 700, align: 'center', color: '#B34F00', halo: false });
    else { if (dayDu()) dongChu(c, o.kq, xg, 192, 31, { w: 600, align: 'center', color: '#B34F00', maxW: 446 }); if (tg) chu(c, o.dau, xg, 896, { chinh: true, szTG: 76, w: 700, align: 'center', color: '#B34F00', halo: false }); }
    if (dayDu()) { for (const p of [0, 10, 20, 30]) soTruc(c, String(p), lerp(xp, xq, p / PHUT), H7.y1 + 34, { align: 'center' }); chu(c, ng('phút', 'minutes'), (xp + xq) / 2, H7.y1 + 68, { sz: 30, align: 'center', color: C.slate, halo: false }); if (i === (that ? 0 : 1)) chu(c, ng('chỗ cũ', 'old level'), xq, that ? ym7(0) + 36 : ym7(0) - 14, { sz: 30, w: 600, align: 'right', color: C.slate }); if (that && i === 1) [ng('mỗi vạch:', 'each line:'), ng('σ₀ tăng 0,2', 'σ₀ +0.2')].forEach((s, k) => chu(c, s, xc, H7.y1 + 34 + k * 34, { sz: 30, align: 'center', color: C.slate, halo: false })); }
  });
  if (!dayDu()) return;
  the(c, 36, 726, W - 72, 212, 16, '#FFF6EB', C.orange);
  if (that) {
    dongChu(c, ng('Tính bằng tay từ hai mực đo', 'By hand, from two depths'), 60, 770, 34, { w: 700, color: '#9A4A00' }); dongChu(c, ng('E = (1/ρ) · Δσ₀/Δz (1/m)', 'E = (1/ρ) · Δσ₀/Δz (1/m)'), 610, 770, 34, { w: 600, color: C.ocean, maxW: 400 }); dongChu(c, ng('chu kỳ = 2π/√(gE)', 'period = 2π/√(gE)'), 1384, 770, 34, { w: 600, align: 'right', color: C.ocean, maxW: 320 });
    BA_LOP.forEach((l, i) => {
      const y = 822 + i * 44, m = Math.floor(Math.log10(l.E)), dam = i === 1 ? 700 : 400, q = { w: dam, color: i === 1 ? '#9A4A00' : C.ink };
      dongChu(c, `${vn(l.z1)} → ${vn(l.z2)} m`, 60, y, 34, q); dongChu(c, `Δσ₀ = ${vn(l.d, i ? 2 : 3)}`, 376, y, 34, q); soMu(c, `E = ${vn(l.E / 10 ** m, 1)} × 10`, `−${-m}`, '', 610, y, 34, q); dongChu(c, ng(`${THAT[i].ck} phút`, `${THAT[i].ck} min`), 884, y, 34, q);
    });
    const D = ng(['Nhảy mật độ ổn định', 'hơn hai lớp kia', 'khoảng 100 lần'], ['The pycnocline is', 'about 100 times', 'more stable']); D.forEach((s, i) => dongChu(c, s, 1384, 822 + i * 44, 36, { w: 700, align: 'right', color: C.navy, maxW: 340 }));
  } else {
    KIEU.forEach((o, i) => dongChu(c, o.dau, B7[i] + 217, 812, 64, { w: 700, align: 'center', color: C.navy }));
    dongChu(c, ng('E = (1/ρ) · Δσ₀/Δz. Nhảy mật độ là E > 0 thật; hai cột kia là ví dụ giả định.', 'E = (1/ρ) · Δσ₀/Δz. The stable column is real data; the other two are made-up examples.'), W / 2, 896, 34, { w: 400, align: 'center', color: C.ink, maxW: 1320 });
  }
}

/* ================= Cảnh 8: bão Ketsana ================= */
const M8 = { x: 36, y: 104, w: 812, h: 834, lo0: 105.9, lo1: 120.3, la0: 7.25, la1: 21.75 }, X8 = (l) => M8.x + (l - M8.lo0) / (M8.lo1 - M8.lo0) * M8.w, Y8 = (l) => M8.y + (M8.la1 - l) / (M8.la1 - M8.la0) * M8.h;
const D8 = { x0: 954, x1: 1396, y0: 204, y1: 690 }, xT8 = (T) => lerp(D8.x0, D8.x1, (T - 15.8) / 15), yz8 = (z) => lerp(D8.y0, D8.y1, z / 120);
const VT8 = [[-10, -34, 'center'], [2, -34, 'center'], [-6, 60, 'center'], [36, 12, 'left'], [0, 62, 'center']];
const hieu = (i) => nhietBao(i, 'sau', 10) - nhietBao(i, 'truoc', 10);
const CD = (g) => ng(`${26 + g / 24}/9`, `${26 + g / 24} Sep`);
/** Giờ (UTC, kể từ 26/9 00h) mà bão đang ở, theo giây trong vòng lặp. */
const gio8 = (t) => lerp(GIO0, GIO1, prog(t, 0.6, 9));
function xoayBao(c, x, y, kt, t, a) {
  const R = 30 + kt * 1.05, g = -t * 1.5;   // Bắc bán cầu: quay ngược chiều kim đồng hồ
  c.save(); c.globalAlpha = a; c.translate(x, y); const v = c.createRadialGradient(0, 0, 8, 0, 0, R * 1.5); v.addColorStop(0, 'rgba(255,255,255,.95)'); v.addColorStop(0.5, 'rgba(225,235,246,.7)'); v.addColorStop(1, 'rgba(225,235,246,0)'); c.fillStyle = v; c.beginPath(); c.arc(0, 0, R * 1.5, 0, TAU); c.fill();
  c.rotate(g); c.lineCap = 'round'; for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.strokeStyle = k % 2 ? 'rgba(27,78,143,.85)' : 'rgba(84,110,143,.75)'; c.beginPath(); for (let i = 0; i <= 26; i++) { const u = i / 26, r = 11 + (R - 11) * u, q = 2.5 * u; c.lineWidth = 9; (i ? c.lineTo(r * Math.cos(q), r * Math.sin(q)) : c.moveTo(r, 0)); } c.stroke(); }
  oval(c, 0, 0, 11, 11, '#fff'); c.strokeStyle = C.navy; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.stroke(); c.restore();
}
export function canh8(c, t, dk) {
  const tg = toiGian(), tr = troiQua(t), i8 = +dk.phao, P = PHAO_BAO[i8], h = gio8(t), [lo, la, kt] = viTriBao(h); nen(c);
  c.save(); rrect(c, M8.x, M8.y, M8.w, M8.h, 14); c.clip(); banDo(c, M8, X8, Y8, 3.2);
  // đường đi: nét mảnh cả đường, nét đậm phần đã qua
  const ve = (h1, m, w, net) => { c.save(); c.strokeStyle = m; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; if (net) c.setLineDash(net); c.beginPath(); for (let k = 0; k <= 90; k++) { const [a, b] = viTriBao(lerp(GIO0, h1, k / 90)); (k ? c.lineTo(X8(a), Y8(b)) : c.moveTo(X8(a), Y8(b))); } c.stroke(); c.restore(); };
  ve(GIO1, 'rgba(10,46,92,.35)', 4, [10, 10]); ve(h, C.navy, 7);
  for (const [g, a, b] of BAO) if (g % 24 === 0 && h >= g) { oval(c, X8(a), Y8(b), 11, 11, '#fff'); oval(c, X8(a), Y8(b), 8, 8, C.navy); }
  xoayBao(c, X8(lo), Y8(la), kt, tr, 1 - 0.55 * ep(t, 9.2, 10));
  // năm phao
  PHAO_BAO.forEach((p, i) => {
    const x = X8(p.lo), y = Y8(p.la), u = ease(clamp((h - gioGanNhat[i]) / 16, 0, 1)), chon = i === i8; if (chon) { c.strokeStyle = C.orange; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 25 + (ST.giam ? 0 : 3 * Math.sin(tr * 4)), 0, TAU); c.stroke(); }
    oval(c, x, y, 17, 17, '#fff'); oval(c, x, y, 13, 13, mauNhiet(lerp(p.truoc[2], p.sau[2], u))); c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 13, 0, TAU); c.stroke();
    const [dx, dy, al] = VT8[i];
    if (dayDu()) chu(c, `${vn(hieu(i), 1)} °C`, x + dx, y + dy, { sz: chon ? 34 : 32, w: 700, align: al, color: '#A83A00', a: u });
    else if (chon) chu(c, ng(`lạnh đi ${vn(-hieu(i), 1)} °C`, `cooled ${vn(-hieu(i), 1)} °C`), clamp(x, M8.x + 225, M8.x + M8.w - 225), i === 4 ? y + 88 : y - 46, { chinh: true, szTG: 64, w: 700, align: 'center', color: '#A83A00', a: u });
  });
  if (coChu()) {
    if (!tg) for (const [g, a, b] of BAO) if (g % 24 === 0 && h >= g) chu(c, CD(g), X8(a), Y8(b) + 44, { sz: 30, w: 700, align: 'center', color: C.navy });
    c.save(); c.font = F(tg ? 52 : 46, 700, true); c.textAlign = 'center'; c.fillStyle = 'rgba(27,78,143,.8)'; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 6; c.lineJoin = 'round'; { const s = ng('BIỂN ĐÔNG', 'EAST VIETNAM SEA'); const yB = tg ? 688 : 672; c.strokeText(s, X8(114.2), yB); c.fillText(s, X8(114.2), yB); } c.restore();
    nhanDao(c, TEN_HS, tg ? 330 : 344, tg ? 132 : 244, { sz: 24, szTG: 38 }); nhanDao(c, TEN_TS, tg ? 60 : 96, tg ? 834 : 866, { sz: 24, szTG: 38 });
  }
  if (dayDu()) nhanHop(c, ng('Bão Ketsana (bão số 9)', 'Typhoon Ketsana'), M8.x + 14, M8.y + 52, { sz: 34, w: 700, color: C.navy });
  if (dayDu()) nhanHop(c, ng(`${Math.floor(26 + h / 24)}/9/2009`, `${Math.floor(26 + h / 24)} Sep 2009`), M8.x + 14, M8.y + 112, { sz: 34, w: 700, color: '#B34F00' });
  if (dayDu()) nhanHop(c, ng('số cam: mức lạnh đi ở mặt', 'orange: surface cooling'), M8.x + M8.w - 14, M8.y + 112, { sz: 30, w: 600, align: 'right', color: '#A83A00', a: ep(t, 3, 4) });
  c.restore(); c.strokeStyle = C.line; c.lineWidth = 1.5; rrect(c, M8.x, M8.y, M8.w, M8.h, 14); c.stroke();
  // đường nhiệt độ của phao đang chọn
  the(c, 868, TOP + 14, W - 882, tg ? 842 : 626);
  const D = tg ? { ...D8, y0: 190, y1: 900 } : D8, yy = (z) => lerp(D.y0, D.y1, z / 120), u = ease(clamp((h - gioGanNhat[i8]) / 16, 0, 1)), truoc = (z) => nhietBao(i8, 'truoc', z), sau = (z) => lerp(nhietBao(i8, 'truoc', z), nhietBao(i8, 'sau', z), u);
  khungDoThi(c, D, xT8, yy, [16, 20, 24, 28], [0, 20, 40, 60, 80, 100, 120]);
  // phần lạnh đi (xanh) và ấm lên (cam)
  for (const [dauHieu, m] of [[-1, 'rgba(96,180,235,.45)'], [1, 'rgba(245,150,60,.42)']]) {
    c.fillStyle = m; c.beginPath(); for (let z = 0; z <= 120; z += 1) (z ? c.lineTo(xT8(truoc(z)), yy(z)) : c.moveTo(xT8(truoc(z)), yy(z)));
    for (let z = 120; z >= 0; z -= 1) { const a = truoc(z), b = sau(z); c.lineTo(xT8((b - a) * dauHieu > 0 ? b : a), yy(z)); } c.closePath(); c.fill();
  }
  duongDo(c, truoc, xT8, yy, 0, 120, { mau: C.slate, w: tg ? 9 : 6, net: [18, 11], n: 100 });
  // trước khi bão tới gần phao: chỉ có đường đo trước bão (nét đứt); đường sau bão và phần kết quả hiện cùng lúc với u
  const aS = clamp(u * 5, 0, 1); if (aS > 0) { c.save(); c.globalAlpha = aS; duongDo(c, sau, xT8, yy, 0, 120, { mau: CAM, w: tg ? 14 : 9, n: 100 }); c.restore(); }
  for (const v of [16, 20, 24, 28]) soTruc(c, String(v), xT8(v), D.y0 - 12, { align: 'center' }); for (const z of [0, 40, 80, 120]) soTruc(c, String(z), D.x0 - 10, yy(z) + 11, { align: 'right' });
  const nam = i8 === 4, tenP = nam ? ng('Phao phía nam đường đi', 'Float south of the track') : ng(`Phao phía bắc số ${i8 + 1}`, `Northern float ${i8 + 1}`);
  chu(c, tg ? ng(nam ? 'phao nam' : `phao bắc ${i8 + 1}`, nam ? 'south float' : `north float ${i8 + 1}`) : tenP, (D.x0 + D.x1) / 2 - 20, tg ? 166 : 138, { chinh: true, sz: 36, szTG: 60, w: 700, align: 'center', color: C.navy, halo: false });
  const d60 = nhietBao(i8, 'sau', 60) - nhietBao(i8, 'truoc', 60), dau = (v) => (v > 0 ? '+' : '') + vn(v, 1), NG = P.ngay.map((s) => +s.slice(0, 2));
  if (dayDu()) {
    chu(c, ng(`${NG[0]}/9: nét đứt`, `${NG[0]} Sep: dashed`), D.x1, yy(98), { sz: 30, w: 600, align: 'right', color: C.slate }); chu(c, ng(`${NG[1]}/9: nét liền`, `${NG[1]} Sep: solid`), D.x1, yy(108), { sz: 30, w: 700, align: 'right', color: '#B34F00', a: aS });
    [ng('mặt lạnh đi', 'surface cooled'), `${vn(-hieu(i8), 1)} °C`].forEach((s, k) => chu(c, s, D.x0 + 12, yy(12 + k * 9), { sz: 32, w: 700, color: XANH, a: u }));
    if (Math.abs(d60) >= 0.5) [d60 > 0 ? ng('60 m ấm lên', '60 m warmed') : ng('60 m lạnh đi', '60 m cooled'), `${vn(Math.abs(d60), 1)} °C`].forEach((s, k) => chu(c, s, D.x1, yy(72 + k * 9), { sz: 32, w: 700, align: 'right', color: d60 > 0 ? '#A84300' : XANH, a: u }));
    the(c, 868, 740, W - 882, 198, 16, '#FFF6EB', C.orange); const xm = 868 + (W - 882) / 2;
    // trước bão chỉ nêu số đo trước bão; kết quả và lời giải thích hiện cùng lúc đường sau bão
    if (aS < 1) { c.save(); c.globalAlpha = 1 - aS; dongChu(c, ng(`Trung bình 0–75 m: ${vn(P.tb[0], 1)} °C`, `Mean 0–75 m: ${vn(P.tb[0], 1)} °C`), xm, 822, 36, { w: 700, align: 'center', color: '#9A4A00', maxW: 520 }); dongChu(c, ng(`Phao đo ngày ${NG[0]}/9, bão chưa tới`, `Measured on ${NG[0]} Sep, before the storm`), xm, 874, 32, { align: 'center', color: C.ink, maxW: 530 }); c.restore(); }
    if (aS > 0) {
      c.save(); c.globalAlpha = aS;
      dongChu(c, ng(`Trung bình 0–75 m: ${vn(P.tb[0], 1)} → ${vn(P.tb[1], 1)} °C`, `Mean 0–75 m: ${vn(P.tb[0], 1)} → ${vn(P.tb[1], 1)} °C`), xm, 786, 36, { w: 700, align: 'center', color: '#9A4A00', maxW: 520 });
      (nam ? ng(['Gần như cũ: gió bão khuấy nước ấm', 'xuống, đưa nước lạnh lên'], ['Almost unchanged: the storm stirred', 'warm water down, cold water up']) : ng(['Cả lớp lạnh đi: ngoài khuấy trộn còn', 'có thể có nước trồi và dòng chảy'], ['The whole layer cooled: besides mixing,', 'perhaps upwelling and currents too'])).forEach((s, k) => dongChu(c, s, xm, 838 + k * 42, 32, { align: 'center', color: C.ink, maxW: 530 }));
      dongChu(c, nam ? ng('Ở bốn phao phía bắc, cả lớp này lạnh đi', 'At the four northern floats it cooled') : ng('Cả bốn phao phía bắc đều như vậy', 'All four northern floats cooled this way'), xm, 922, 31, { w: 600, align: 'center', color: C.navy, maxW: 530 });
      c.restore();
    }
  }
  if (tg && Math.abs(d60) >= 0.5) ['60 m:', `${dau(d60)} °C`].forEach((s, k) => chu(c, s, D.x1, yy(95) + k * 74, { chinh: true, szTG: 64, w: 700, align: 'right', color: d60 > 0 ? '#A84300' : XANH, a: u }));
}
