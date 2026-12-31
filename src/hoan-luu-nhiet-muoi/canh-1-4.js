// Cảnh 1–4: dòng chảy biển sâu là gì → mật độ → ba cách làm nước mặt nặng thêm → vì sao gọi là hoàn lưu nhiệt – muối.
import { W, TOP, SRC_Y, C, TAU, F, ST, ng, vn, clamp, lerp, prog, ease, ep, rn, dayDu, toiGian, coChu, rrect, oval, sac, chu, nhanHop, chuThich, muiTen, muiTenKhoi, duongCong, matBien, vienNuoc, troi, may, vetHat, mauSigma, mauMoc, tron } from './ve-chung.js';
import { sigma, nhietDoBD, doMuoiBD, tangCanBang, NUOC_SAU, KHOI, dongBang } from './vat-ly.js';

const troiQua = (t) => (ST.giam ? 0 : t);

/* ================= Cảnh 1: dòng chảy biển sâu là gì ================= */
const X1 = 900, Y0_1 = 262, PX_1 = 0.316;          // mặt cắt trái rộng 900 px; 2.000 m = 632 px
const yS1 = (z) => Y0_1 + z * PX_1;
const xT1 = (T) => 1004 + (T / 30) * 366;
const MAU_T = [[2, '#0B2F66'], [4, '#124585'], [8, '#1F69AE'], [15, '#3A97CC'], [22, '#6CC3DF'], [29.5, '#A6E3EA']];
/** Máy đo kiểu phao Argo. */
export function mayDo(c, x, y, k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k);
  c.shadowColor = 'rgba(5,20,45,.45)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
  rrect(c, -13, -46, 26, 92, 12); c.fillStyle = '#FFC42E'; c.fill(); c.shadowColor = 'transparent';
  c.strokeStyle = '#8A5A00'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = '#8A5A00'; c.fillRect(-13, -18, 26, 6); c.fillRect(-13, 16, 26, 6);
  c.fillStyle = '#FFE59A'; rrect(c, -7, -38, 6, 74, 3); c.fill();
  rrect(c, -8, -62, 16, 18, 5); c.fillStyle = '#33475F'; c.fill();
  c.strokeStyle = '#33475F'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -60); c.lineTo(0, -84); c.stroke();
  c.restore();
}
export function canh1(c, t) {
  const tr = troiQua(t), yMat = matBien(Y0_1, tr, 9), duoi = SRC_Y;
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  c.save(); c.beginPath(); c.rect(0, TOP, X1, SRC_Y - TOP); c.clip();
  troi(c, 0, TOP, X1, Y0_1 + 20); may(c, 190 + (tr * 5) % 60, 122, 0.8); may(c, 700 + (tr * 4) % 60, 140, 0.62);
  // nước: màu theo nhiệt độ thật ở từng độ sâu
  const g = c.createLinearGradient(0, Y0_1, 0, duoi);
  for (const z of [0, 60, 120, 200, 300, 450, 700, 1000, 1400, 2000]) g.addColorStop(clamp((yS1(z) - Y0_1) / (duoi - Y0_1), 0, 1), mauMoc(MAU_T, nhietDoBD(z)));
  c.beginPath(); c.moveTo(0, duoi); duongCong(c, 0, X1, yMat, 30, true); c.lineTo(X1, duoi); c.closePath(); c.fillStyle = g; c.fill();
  vienNuoc(c, 0, X1, yMat, true);
  // hạt nước: lớp gió khuấy chạy nhanh, càng xuống càng chậm; nước sâu chỉ nhích
  for (let i = 0; i < 150; i++) {
    const tren = i < 62, z = tren ? 12 + 150 * rn(i, 1) : 240 + 1880 * ((i - 62) / 88 + 0.01 * rn(i, 2)), v = tren ? 92 * Math.exp(-z / 95) + 10 : 3.4, r = tren ? 3.2 : 3;
    const x = (rn(i, 3) * (X1 + 60) + tr * v) % (X1 + 60) - 30, y = yS1(z) + (tren ? 3 * Math.sin(tr * 1.4 + i) : 0) + (yMat(x) - Y0_1) * Math.exp(-z / 60);
    vetHat(c, x, y, tren ? v * 0.34 : 5, 0, tren ? 'rgba(255,255,255,.92)' : 'rgba(190,222,248,.6)', r);
  }
  // gió
  for (let i = 0; i < 3; i++) { const x = (i * 310 + tr * 70) % 960 - 60; muiTenKhoi(c, x, 172 - (i % 2) * 28, x + 118, 172 - (i % 2) * 28, ['#BFD7E6', '#5F8FB0'], { w: 15, head: 34, a: 0.95 }); }
  c.restore();
  // dấu ngoặc lớp gió khuấy
  const aL = ep(t, 1, 2);
  if (coChu()) {
    c.save(); c.globalAlpha = aL; c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(38, yS1(20)); c.lineTo(24, yS1(20)); c.lineTo(24, yS1(185)); c.lineTo(38, yS1(185)); c.stroke(); c.restore();
  }
  if (dayDu()) {
    nhanHop(c, ng('gió kéo lớp 100–200 m trên cùng', 'wind drives the top 100–200 m'), 20, Y0_1 - 26, { sz: 32, a: aL, color: C.orangeDark, vien: '#F3C58E' });
    nhanHop(c, ng('nhảy mật độ', 'pycnocline'), 48, yS1(360), { sz: 32, a: ep(t, 2, 3), color: C.ocean });
  }
  // máy đo hạ xuống 2.000 m
  const u = ep(t, 4, 14), z = 2 + 1998 * u, yF = yS1(z) + (u < 0.02 ? yMat(780) - Y0_1 : 0), xF = 780, aF = ep(t, 2.6, 3.4);
  // trục độ sâu và đường nhiệt độ, cùng thước đứng với mặt cắt
  const xL = xT1(0), xR = xT1(30);
  c.save(); rrect(c, X1 + 22, 108, W - X1 - 44, SRC_Y - 124, 18); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
  c.strokeStyle = '#DDE6F0'; c.lineWidth = 1.5; c.beginPath();
  for (const zz of [0, 500, 1000, 1500, 2000]) { c.moveTo(xL, yS1(zz)); c.lineTo(xR, yS1(zz)); }
  for (const T of [0, 10, 20, 30]) { c.moveTo(xT1(T), yS1(0)); c.lineTo(xT1(T), yS1(2000)); }
  c.stroke();
  c.strokeStyle = C.slate; c.lineWidth = 2.5; c.beginPath(); c.moveTo(xL, yS1(0)); c.lineTo(xL, yS1(2000)); c.moveTo(xL, yS1(0)); c.lineTo(xR, yS1(0)); c.stroke(); c.restore();
  if (dayDu()) {
    for (const T of [0, 10, 20, 30]) chu(c, String(T), xT1(T), yS1(0) - 14, { sz: 30, align: 'center', color: C.slate });
    chu(c, ng('nhiệt độ (°C)', 'temperature (°C)'), (xL + xR) / 2, yS1(0) - 58, { sz: 32, w: 600, align: 'center' });
    for (const zz of [500, 1000, 1500, 2000]) chu(c, vn(zz) + ' m', xR, yS1(zz) - 10, { sz: 30, align: 'right', color: C.slate });
  }
  if (aF > 0) {
    c.save(); c.globalAlpha = aF;
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.setLineDash([4, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(xF, yMat(xF)); c.lineTo(xF, yF - 80); if (yF - 80 > yMat(xF)) c.stroke(); c.setLineDash([]);
    // đường nối máy đo với đồ thị
    c.strokeStyle = C.orange; c.lineWidth = 2.5; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(xF + 18, yF); c.lineTo(xT1(nhietDoBD(z)) - 12, yF); c.stroke(); c.setLineDash([]);
    c.lineWidth = 8; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = C.orange; c.beginPath();
    for (let k = 0; k <= 160; k++) { const zz = 2 + (z - 2) * k / 160; (k ? c.lineTo(xT1(nhietDoBD(zz)), yS1(zz)) : c.moveTo(xT1(nhietDoBD(zz)), yS1(zz))); } c.stroke();
    oval(c, xT1(nhietDoBD(z)), yS1(z), 11, 11, '#fff'); oval(c, xT1(nhietDoBD(z)), yS1(z), 8, 8, C.orangeDark);
    mayDo(c, xF, yF); c.restore();
  }
  chu(c, vn(29.5, 1) + ' °C', xR, yS1(toiGian() ? 430 : 300), { chinh: true, sz: 44, szTG: 60, w: 700, align: 'right', color: C.orangeDark, a: ep(t, 4.4, 5.2) });
  chu(c, vn(2.5, 1) + ' °C', xT1(5), yS1(1870), { chinh: true, sz: 44, szTG: 60, w: 700, color: C.cold, a: ep(t, 13.6, 14.4) });
  if (dayDu() && u > 0.02 && u < 0.995) nhanHop(c, `${vn(Math.round(z / 10) * 10)} m`, xF - 26, yF + 12, { sz: 30, align: 'right', a: aF });
  chuThich(c, ng('Dòng chảy biển sâu: dưới nhảy\u00a0mật\u00a0độ, gió không với tới', 'Deep current: flow below the pycnocline, beyond the wind'), 20, yS1(720), 620, ep(t, 5, 6), { w: 600 });
  chuThich(c, ng('Nước lạnh 2,5 °C này từ đâu đến?', 'Where does this 2.5 °C water come\u00a0from?'), 20, yS1(1540), 720, ep(t, 15.5, 16.5), { w: 600, vien: C.orange, sz: 38 });
}

/* ================= Cảnh 2: mật độ do nhiệt độ và độ muối ================= */
const TS = { x0: 100, x1: 596, y0: 176, y1: 806 };
/** Thang σ₀ giữa hai hình: nhẹ ở trên, nặng ở dưới, cùng bảng màu với biểu đồ và bể nước. */
const TH = { x0: 638, x1: 670, s0: 19, s1: 30 };
const yTh = (s) => lerp(TS.y0, TS.y1, (s - TH.s0) / (TH.s1 - TH.s0));
const xS2 = (S) => lerp(TS.x0, TS.x1, (S - 32) / 5), yT2 = (T) => lerp(TS.y1, TS.y0, (T + 2) / 33);
const BE = { x0: 800, x1: 1240, y0: 214, y1: 806 };
const yB2 = (z) => lerp(BE.y0, BE.y1, Math.sqrt(z / 2000));
/** Nhiệt độ ứng với (S, σ₀): chia đôi. */
function nhietTheoSigma(S, s) { let a = -9, b = 40; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (sigma(S, m) > s) a = m; else b = m; } return (a + b) / 2; }
const DANG_MAT_DO = Array.from({ length: 19 }, (_, i) => 19 + i * 0.5).map((s) => ({ s, p: Array.from({ length: 61 }, (_, k) => { const S = 32 + k / 12; return [S, nhietTheoSigma(S, s)]; }) }));
/** Khối nước: quả cầu màu theo σ₀, viền cam. */
function khoi(c, x, y, r, s, o = {}) {
  c.save(); c.shadowColor = 'rgba(5,20,45,.4)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
  c.fillStyle = mauSigma(s); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.shadowColor = 'transparent';
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.05, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.lineWidth = o.vien || 6; c.strokeStyle = o.mau || C.orange; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.restore();
}
export function canh2(c, t, dk) {
  const { T, S } = dk, s = sigma(S, T), zc = tangCanBang(s), tr = troiQua(t);
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  /* biểu đồ T–S */
  c.save(); c.beginPath(); c.rect(TS.x0, TS.y0, TS.x1 - TS.x0, TS.y1 - TS.y0); c.clip();
  c.fillStyle = mauSigma(18.8); c.fillRect(TS.x0, TS.y0, TS.x1 - TS.x0, TS.y1 - TS.y0);
  for (const { s: k, p } of DANG_MAT_DO) { c.beginPath(); p.forEach(([a, b], i) => (i ? c.lineTo(xS2(a), yT2(b)) : c.moveTo(xS2(a), yT2(b)))); c.lineTo(TS.x1, TS.y1 + 5); c.lineTo(TS.x0, TS.y1 + 5); c.closePath(); c.fillStyle = mauSigma(k + 0.25); c.fill(); }
  for (const { s: k, p } of DANG_MAT_DO) if (k % 1 === 0) { c.beginPath(); p.forEach(([a, b], i) => (i ? c.lineTo(xS2(a), yT2(b)) : c.moveTo(xS2(a), yT2(b)))); c.strokeStyle = 'rgba(255,255,255,.72)'; c.lineWidth = k % 2 === 0 ? 3 : 1.6; c.stroke(); }
  // đường cùng σ₀ đi qua khối nước đang chọn
  c.strokeStyle = '#FFB25C'; c.lineWidth = 6; c.setLineDash([16, 10]); c.beginPath(); for (let k = 0; k <= 60; k++) { const a = 32 + k / 12, b = nhietTheoSigma(a, s); (k ? c.lineTo(xS2(a), yT2(b)) : c.moveTo(xS2(a), yT2(b))); } c.stroke(); c.setLineDash([]);
  c.restore();
  // thang σ₀ và vạch chỉ giá trị của khối nước
  const gt = c.createLinearGradient(0, TS.y0, 0, TS.y1); for (let k = 0; k <= 22; k++) gt.addColorStop(k / 22, mauSigma(lerp(TH.s0, TH.s1, k / 22)));
  c.fillStyle = gt; c.fillRect(TH.x0, TS.y0, TH.x1 - TH.x0, TS.y1 - TS.y0); c.strokeStyle = C.slate; c.lineWidth = 2.5; c.strokeRect(TH.x0, TS.y0, TH.x1 - TH.x0, TS.y1 - TS.y0);
  const yS = yTh(s); c.fillStyle = C.orange; c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(TH.x0 + 3, yS); c.lineTo(TH.x0 - 26, yS - 16); c.lineTo(TH.x0 - 26, yS + 16); c.closePath(); c.stroke(); c.fill(); c.fillRect(TH.x0, yS - 3, TH.x1 - TH.x0, 6);
  if (coChu()) {
    chu(c, 'σ₀', (TH.x0 + TH.x1) / 2, TS.y0 - 22, { chinh: true, sz: 36, w: 700, align: 'center', color: C.navy });
    for (const k of [20, 22, 24, 26, 28]) { c.strokeStyle = C.slate; c.lineWidth = 3; c.beginPath(); c.moveTo(TH.x1, yTh(k)); c.lineTo(TH.x1 + 10, yTh(k)); c.stroke(); chu(c, String(k), TH.x1 + 16, yTh(k) + (toiGian() ? 21 : 11), { chinh: true, sz: 32, w: 600, color: C.ocean }); }
  }
  c.strokeStyle = C.slate; c.lineWidth = 2.5; c.strokeRect(TS.x0, TS.y0, TS.x1 - TS.x0, TS.y1 - TS.y0);
  if (dayDu()) {
    for (const k of [20, 22, 24, 26, 28]) { // nhãn nằm trên đường đẳng mật độ, gần mép phải hoặc mép trên
      const S0 = k <= 22 ? 33.1 + (k - 20) * 1.1 : 36.5, T0 = nhietTheoSigma(S0, k), x = xS2(S0), y = yT2(T0);
      if (T0 < 30.4 && T0 > -1) chu(c, String(k), x, y + 11, { sz: 30, w: 700, align: 'center', color: '#fff', haloColor: tron('#1B5E9C', '#0A2450', (k - 20) / 8) });
    }
    for (const a of [32, 33, 34, 35, 36, 37]) chu(c, String(a), xS2(a), TS.y1 + 40, { sz: 30, align: 'center', color: C.slate });
    for (const a of [0, 10, 20, 30]) chu(c, String(a), TS.x0 - 14, yT2(a) + 11, { sz: 30, align: 'right', color: C.slate });
    chu(c, ng('độ muối', 'salinity'), (TS.x0 + TS.x1) / 2, TS.y1 + 84, { sz: 34, w: 600, align: 'center' });
    chu(c, ng('nhiệt độ (°C)', 'temperature (°C)'), TS.x0 - 80, TS.y0 - 24, { sz: 34, w: 600 });
    chu(c, ng('đường cùng σ₀', 'lines of equal σ₀'), TS.x1, TS.y0 - 24, { sz: 30, align: 'right', color: C.ocean });
    // hai mốc của Biển Đông
    for (const [a, b, n, dx, dy, al] of [[33.24, 29.45, ng('mặt Biển Đông', 'East Vietnam Sea|surface'), 18, 50, 'left'], [34.61, 2.49, ng('sâu 2.000 m', '2,000 m deep'), 24, 11, 'left']]) {
      c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(xS2(a), yT2(b), 11, 0, TAU); c.stroke();
      n.split('|').forEach((d, i) => chu(c, d, xS2(a) + dx, yT2(b) + dy + 34 * i, { sz: 30, w: 600, align: al, color: '#fff', haloColor: '#1B5E9C' }));
    }
  }
  if (toiGian()) {
    chu(c, ng('nhiệt độ (°C)', 'temp. (°C)'), 14, TS.y0 - 24, { chinh: true, w: 700, color: C.navy }); chu(c, ng('độ muối', 'salinity'), (TS.x0 + TS.x1) / 2, TS.y1 + 64, { chinh: true, w: 700, align: 'center', color: C.navy });
    for (const a of [0, 30]) chu(c, String(a), TS.x0 - 10, yT2(a) + 21, { chinh: true, w: 600, align: 'right', color: C.slate });
    for (const a of [32, 37]) chu(c, String(a), xS2(a), TS.y1 + 64, { chinh: true, w: 600, align: 'center', color: C.slate });
  }
  const px = xS2(S), py = yT2(T);
  oval(c, px, py, 22, 22, '#fff'); oval(c, px, py, 17, 17, C.orange); oval(c, px, py, 6, 6, '#fff');
  /* bể nước: cột nước Biển Đông thật, thước độ sâu theo căn bậc hai để thấy rõ lớp trên */
  const yMat = matBien(BE.y0, tr, 5);
  troi(c, BE.x0, 128, BE.x1, BE.y0 + 20);
  c.save(); c.beginPath(); c.moveTo(BE.x0, BE.y1); duongCong(c, BE.x0, BE.x1, yMat, 30, true); c.lineTo(BE.x1, BE.y1); c.closePath();
  const g = c.createLinearGradient(0, BE.y0, 0, BE.y1);
  for (let k = 0; k <= 20; k++) { const z = 2000 * (k / 20) ** 2; g.addColorStop(k / 20, mauSigma(sigma(doMuoiBD(z), nhietDoBD(z)))); }
  c.fillStyle = g; c.fill(); c.clip(); vienNuoc(c, BE.x0, BE.x1, yMat, true); c.restore();
  c.strokeStyle = C.slate; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(BE.x0, 128); c.lineTo(BE.x0, BE.y1); c.lineTo(BE.x1, BE.y1); c.lineTo(BE.x1, 128); c.stroke();
  if (dayDu()) for (const z of [100, 500, 1000, 2000]) {
    const y = yB2(z); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(BE.x0 + 4, y); c.lineTo(BE.x0 + 24, y); c.stroke();
    chu(c, vn(z) + ' m', BE.x0 + 32, z === 2000 ? BE.y1 - 14 : y + 11, { sz: 30, w: 600, color: '#fff', haloColor: '#1B4E8F' });
  }
  // thước σ₀ của nước trong bể: cùng các mốc 22, 24, 26 với thang bên trái, đặt đúng độ sâu có giá trị đó
  if (coChu()) {
    const day = sigma(doMuoiBD(2000), nhietDoBD(2000)), mat = sigma(doMuoiBD(0), nhietDoBD(0));
    chu(c, 'σ₀', BE.x1 + 18, toiGian() ? 160 : 176, { chinh: true, sz: 36, w: 700, color: C.navy });
    for (const [k, le] of [[mat, 1], [22, 0], ...(toiGian() ? [] : [[24, 0]]), [26, 0], [27, 0], [day, 1]]) {
      const y = k === mat ? BE.y0 : k === day ? BE.y1 : yB2(tangCanBang(k));
      c.strokeStyle = C.slate; c.lineWidth = 3; c.beginPath(); c.moveTo(BE.x1, y); c.lineTo(BE.x1 + 12, y); c.stroke();
      chu(c, vn(k, le), BE.x1 + 18, y + (toiGian() ? 21 : 11) - (k === day ? 8 : 0), { chinh: true, sz: 32, w: 600, color: C.ocean });
    }
  }
  // khối nước: thả từ mặt, tới tầng có mật độ bằng nó (dao động tắt dần)
  const r = 46, noi = zc < 5, chim = zc >= 1500, x = toiGian() ? 872 : 1016;
  const yTha = BE.y0 - 10, yDich = noi ? BE.y0 + 8 : Math.min(yB2(zc), BE.y1 - r - 4), tt = ST.giam ? 12 : t - 1;
  const w = 1.7, tat = 0.62, q = tt <= 0 ? 1 : Math.exp(-tat * tt) * (Math.cos(w * tt) + (tat / w) * Math.sin(w * tt));
  const y = Math.min(yDich + (yTha - yDich) * q, BE.y1 - r - 4) + (noi ? yMat(x) - BE.y0 : 0);
  if (!noi && tt > 0) { c.strokeStyle = 'rgba(255,255,255,.65)'; c.setLineDash([4, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(x, BE.y0 + 20); if (y - r > BE.y0 + 24) c.lineTo(x, y - r - 6); c.stroke(); c.setLineDash([]); }
  // đường nối khối nước với thước σ₀: tại chỗ đứng yên, thước ghi đúng σ₀ của khối
  if (!noi && !chim) { c.strokeStyle = '#FFB25C'; c.lineWidth = 4; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(x + r, y); c.lineTo(BE.x1 - 4, y); c.stroke(); c.setLineDash([]); c.fillStyle = C.orange; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(BE.x1 - 2, y); c.lineTo(BE.x1 - 28, y - 15); c.lineTo(BE.x1 - 28, y + 15); c.closePath(); c.stroke(); c.fill(); }
  khoi(c, x, y, r, s);
  const kq = noi ? ng('nổi', 'floats') : chim ? ng('chìm', 'sinks') : ng('lơ lửng', 'hovers');
  chu(c, 'σ₀ = ' + vn(s, 2), 1040, SRC_Y - 82, { chinh: true, sz: 56, szTG: 64, w: 700, align: 'center', color: C.orangeDark });
  nhanHop(c, kq, x + r + 16, noi || chim ? clamp(y + 14, BE.y0 + 60, BE.y1 - 16) : y - 20 < BE.y0 + 66 ? y + (toiGian() ? 78 : 56) : y - 20, { chinh: true, sz: 38, szTG: 60, w: 700, color: noi ? C.orangeDark : C.cold, a: ep(tt, 0.4, 1) });
  if (dayDu()) chu(c, ng('Nặng hơn nước quanh nó thì chìm', 'Denser than its surroundings: sinks'), 1040, SRC_Y - 26, { sz: 36, w: 600, align: 'center', color: C.navy, maxW: 620 });
}

/* ================= Cảnh 3: ba cách làm nước mặt nặng thêm ================= */
const KH3 = [30, 495, 960], RG3 = 450, YK3 = 104, YM3 = 330, YD3 = 742;
/** Dòng nước nặng chìm: thân mềm uốn nhẹ, đầu tròn; u: tiến độ 0…1. */
function dongChim(c, x, y0, y1, u, w, tr, mau, pha = 0) {
  if (u <= 0.01) return;
  const n = 26, dau = lerp(y0, y1, u), tam = (y) => x + 13 * Math.sin((y - y0) / 62 - tr * 0.9 + pha) * prog(y, y0, y0 + 160), rong = (k) => w * (0.52 + 1.5 * Math.exp(-k * 9) + 0.42 * Math.exp(-(((k - 0.93) / 0.085) ** 2)));
  c.save(); const g = c.createLinearGradient(0, y0, 0, dau + w); g.addColorStop(0, tron(mau[0], mau[0], 0, 0)); g.addColorStop(Math.min(0.3, 60 / (dau - y0 + 1)), mau[0]); g.addColorStop(0.6, mau[1]); g.addColorStop(1, mau[2]);
  c.fillStyle = g; c.beginPath();
  for (let i = 0; i <= n; i++) { const y = lerp(y0, dau, i / n), d = rong(i / n); (i ? c.lineTo(tam(y) - d, y) : c.moveTo(tam(y) - d, y)); }
  c.quadraticCurveTo(tam(dau), dau + w * 1.5, tam(dau) + rong(1), dau);
  for (let i = n; i >= 0; i--) { const y = lerp(y0, dau, i / n), d = rong(i / n); c.lineTo(tam(y) + d, y); }
  c.closePath(); c.fill();
  c.restore();
  for (let k = 0; k < 6; k++) { const v = ((k / 6 + tr * 0.11 + pha) % 1), y = lerp(y0, dau, v); if (v > 0.05) vetHat(c, tam(y) + (k % 2 ? 6 : -6), y, 0, 16, 'rgba(255,255,255,.85)', 3); }
}
function khungCach(c, k, tieu, tr, mauTroi, mauNuoc, ve) {
  const x = KH3[k];
  c.save(); rrect(c, x, YK3, RG3, YD3 - YK3, 22); c.clip();
  c.fillStyle = sac(c, YK3, YM3, ...mauTroi); c.fillRect(x, YK3, RG3, YM3 - YK3 + 30);
  ve(x, (nuoc) => { const yMat = matBien(YM3, tr + k * 1.3, 6); c.beginPath(); c.moveTo(x, YD3); duongCong(c, x, x + RG3, yMat, 30, true); c.lineTo(x + RG3, YD3); c.closePath(); c.fillStyle = sac(c, YM3, YD3, ...mauNuoc); c.fill(); if (nuoc !== false) vienNuoc(c, x, x + RG3, yMat, true); return yMat; });
  c.restore();
  if (dayDu()) nhanHop(c, tieu, x + 18, YK3 + 50, { sz: 38, w: 700, color: C.navy });
}
const MUOI3 = Array.from({ length: 30 }, (_, i) => [rn(i, 5), rn(i, 6), rn(i, 7)]);
export function canh3(c, t) {
  const tt = t - 22, tr = troiQua(tt), u = ep(tt, 2, 13), uc = ep(tt, 3.5, 14.5);
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const nang = ['#2F7FBE', '#1D5E9E', '#123F80'];
  // 1. lạnh đi
  const T1 = 29.5 - 10 * u;
  khungCach(c, 0, ng('1. Lạnh đi', '1. Cooling'), tr, ['#C3D3E0', '#DDE8F0', '#EEF4F8'], ['#5DB7DA', '#4AA2CF', '#3387BE'], (x, nuoc) => {
    may(c, x + 330, 130, 0.9, '#8FA3B5D0'); may(c, x + 110, 176, 0.6, '#A5B6C5C0');
    const yMat = nuoc();
    [0.2, 0.52, 0.82].forEach((k, i) => dongChim(c, x + RG3 * k, YM3 + 26, YD3 - 74 - i % 2 * 46, clamp(uc * 1.1 - i * 0.05, 0, 1), 25, tr, nang, i * 0.37));
    for (let i = 0; i < 3; i++) { const xx = x + ((i * 175 + tr * 85) % 560) - 90; muiTenKhoi(c, xx, 226 + (i % 2) * 26, xx + 108, 226 + (i % 2) * 26, ['#E3F1FA', '#4B8FC2'], { w: 15, head: 34 }); }
    for (let i = 0; i < 5; i++) { // nhiệt bốc lên khỏi mặt nước
      const p = ST.giam ? 0.5 : (tr * 0.34 + i * 0.2) % 1, xx = x + 60 + i * 82, yy = yMat(xx) - 6;
      c.save(); c.globalAlpha = Math.sin(p * Math.PI) * 0.95; c.strokeStyle = C.orange; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath();
      for (let k = 0; k <= 12; k++) { const a = yy - 18 - p * 46 - k * 3.6; (k ? c.lineTo(xx + 7 * Math.sin(k * 0.62), a) : c.moveTo(xx, a)); } c.stroke(); c.restore();
    }
  });
  // 2. đóng băng: băng dày dần, muối bị đẩy xuống
  khungCach(c, 1, ng('2. Băng loại muối', '2. Ice rejects salt'), tr, ['#B7CBE0', '#DCE8F2', '#F5F9FC'], ['#4E97C8', '#3F86BD', '#2F74AE'], (x, nuoc) => {
    may(c, x + 340, 150, 0.7, '#C9D8E6D0');
    for (let i = 0; i < 3; i++) { const xx = x + ((i * 175 + tr * 85 + 60) % 560) - 90; muiTenKhoi(c, xx, 214 + (i % 2) * 24, xx + 108, 214 + (i % 2) * 24, ['#E3F1FA', '#4B8FC2'], { w: 15, head: 34 }); }
    nuoc(false); const day = 16 + 62 * u, yB = YM3 + day;
    [0.24, 0.52, 0.8].forEach((k, i) => dongChim(c, x + RG3 * k, yB - 4, YD3 - 74 - (i + 1) % 2 * 46, clamp(uc * 1.1 - i * 0.05, 0, 1), 23, tr, nang, 0.2 + i * 0.31));
    // khối băng
    const mep = (a) => yB + 5 * Math.sin((a - x) / 38) + 3 * Math.sin((a - x) / 13);
    c.beginPath(); c.moveTo(x, YM3 - 16 - 9 * u); duongCong(c, x, x + RG3, (a) => YM3 - 14 - 9 * u + 4 * Math.sin((a - x) / 55), 30, true); c.lineTo(x + RG3, mep(x + RG3)); for (let a = x + RG3; a >= x; a -= 15) c.lineTo(a, mep(a)); c.closePath();
    c.fillStyle = sac(c, YM3 - 20, yB, '#FFFFFF', '#DDF1FA', '#B4DDF0'); c.fill(); c.strokeStyle = '#7FB7D3'; c.lineWidth = 3; c.stroke();
    c.save(); c.clip(); c.strokeStyle = '#9CCBE2'; c.lineWidth = 2.5; for (const a of [70, 190, 268, 372]) { c.beginPath(); c.moveTo(x + a, YM3 - 30); c.lineTo(x + a + 14, YM3 + 10); c.lineTo(x + a - 4, YM3 + 42); c.lineTo(x + a + 12, YM3 + 96); c.stroke(); } c.restore();
    // hạt muối rơi khỏi băng
    MUOI3.forEach(([a, b, d], i) => { const p = ST.giam ? b : (b + tr * (0.1 + 0.05 * d)) % 1; if (u < 0.03) return; const xx = x + 24 + a * (RG3 - 48) + 6 * Math.sin(tr + i), yy = yB + 6 + p * 250; c.save(); c.globalAlpha = Math.min(1, u * 5) * Math.min(1, (1 - p) * 3); c.fillStyle = '#fff'; c.strokeStyle = '#1B4E8F'; c.lineWidth = 1.6; c.translate(xx, yy); c.rotate(i); c.fillRect(-5, -5, 10, 10); c.strokeRect(-5, -5, 10, 10); c.restore(); });
  });
  // 3. bốc hơi
  khungCach(c, 2, ng('3. Bốc hơi', '3. Evaporation'), tr, ['#9ED8F5', '#D6F0FB', '#FFF3CF'], ['#57C0D6', '#45A8CC', '#3289BE'], (x, nuoc) => {
    const g = c.createRadialGradient(x + 372, 178, 10, x + 372, 178, 130); g.addColorStop(0, '#FFE9A0'); g.addColorStop(0.45, '#FFD76288'); g.addColorStop(1, '#FFD76200'); c.fillStyle = g; c.fillRect(x + 230, 90, 260, 250); oval(c, x + 372, 178, 44, 44, '#FFC63A');
    const yMat = nuoc();
    [0.2, 0.5, 0.8].forEach((k, i) => dongChim(c, x + RG3 * k, YM3 + 26, YD3 - 74 - i % 2 * 46, clamp(uc * 1.1 - i * 0.05, 0, 1), 23, tr, ['#2F86BE', '#1D649E', '#124580'], 0.5 + i * 0.29));
    for (let i = 0; i < 6; i++) { const p = ST.giam ? 0.5 : (tr * 0.22 + i / 6) % 1, xx = x + 46 + i * 62, yy = yMat(xx) - 14 - p * 118; c.save(); c.globalAlpha = Math.sin(p * Math.PI) * 0.9; c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k <= 10; k++) (k ? c.lineTo(xx + 9 * Math.sin(k * 0.6 + p * 4), yy - k * 4.4) : c.moveTo(xx + 9 * Math.sin(p * 4), yy)); c.stroke(); c.restore(); }
    MUOI3.forEach(([a, b], i) => { if (i / 30 > 0.25 + 0.75 * u) return; const xx = x + 24 + a * (RG3 - 48) + 5 * Math.sin(tr * 0.8 + i), yy = YM3 + 30 + b * 54 + 4 * Math.sin(tr * 1.1 + i * 2); c.save(); c.fillStyle = '#fff'; c.strokeStyle = '#1B4E8F'; c.lineWidth = 1.6; c.translate(xx, yy); c.rotate(i); c.fillRect(-5, -5, 10, 10); c.strokeRect(-5, -5, 10, 10); c.restore(); });
  });
  // số σ₀ tăng dần
  const so = [[sigma(34, T1) - sigma(34, 29.5), `${vn(T1, 1)} °C`], [sigma(35 + u, -1.8) - sigma(35, -1.8), `${vn(-1.8, 1)} °C · ` + ng('độ muối ', 'salinity ') + vn(35 + u, 1)], [0.75 * u, ng('độ muối ', 'salinity ') + '+' + vn(u, 1)]];
  const sang = ep(tt, 16, 17.2);
  KH3.forEach((x, k) => {
    const vien = k < 2 ? sang : 0;
    c.save(); rrect(c, x, YK3, RG3, YD3 - YK3, 22); c.strokeStyle = C.line; c.lineWidth = 2; c.stroke();
    if (vien > 0) { c.globalAlpha = vien; c.strokeStyle = C.orange; c.lineWidth = 9; c.stroke(); } c.restore();
    chu(c, 'σ₀ +' + vn(so[k][0], 2), x + RG3 / 2, YD3 + 66, { chinh: true, sz: 56, szTG: 64, w: 700, align: 'center', color: C.orangeDark, a: ep(tt, 1.5, 2.2) });
    if (toiGian()) nhanHop(c, [ng('lạnh đi', 'cooling'), ng('đóng băng', 'freezing'), ng('bốc hơi', 'evaporation')][k], x + RG3 / 2, YD3 - 28, { chinh: true, w: 700, align: 'center', color: C.navy });
    if (dayDu()) nhanHop(c, so[k][1], x + RG3 / 2, YD3 - 20, { sz: 34, w: 600, align: 'center', a: ep(tt, 1.5, 2.2) });
  });
  chuThich(c, ng('Gần cực: vừa lạnh vừa có băng', 'Near the poles: both cold and icy'), 487, SRC_Y - 104, 940, sang, { center: true, w: 600, vien: C.orange });
}

/* ================= Cảnh 4: vì sao gọi là hoàn lưu nhiệt – muối ================= */
const COT4 = [196, 612, 1028], RG4 = 392, Y4a = 160, Y4b = 652;
const yS4 = (s) => lerp(Y4a + 26, Y4b - 22, (s - 21) / 7.6);
const nhietKhoi = (K, tt) => lerp(K.T0, K.T1, prog(tt, 3, 13));
export function canh4(c, t) {
  const tt = t - 44, tr = troiQua(tt), yL = yS4(NUOC_SAU);
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  // thước độ nặng bên trái
  if (coChu()) {
    muiTen(c, 172, yS4(21), 172, Y4b, { color: C.slate, w: 5, head: 22 });
    if (toiGian()) { chu(c, 'σ₀', 30, 140, { chinh: true, w: 700, color: C.navy }); for (const [s, y, le] of [[22, yS4(22), 0], [26, yS4(26), 0], [27.7, yL, 1]]) chu(c, vn(s, le), 152, y + 21, { chinh: true, w: le ? 700 : 600, align: 'right', color: le ? C.navy : C.slate }); }
    if (dayDu()) {
      chu(c, ng('nhẹ', 'light'), 160, yS4(21) + 2, { sz: 32, w: 600, align: 'right', color: C.slate }); chu(c, ng('nặng', 'heavy'), 160, Y4b + 2, { sz: 32, w: 600, align: 'right', color: C.navy });
      chu(c, 'σ₀', 30, 130, { sz: 34, w: 700, color: C.navy });
      for (const s of [22, 24, 26]) { chu(c, String(s), 150, yS4(s) + 11, { sz: 30, align: 'right', color: C.slate }); c.strokeStyle = C.slate; c.lineWidth = 3; c.beginPath(); c.moveTo(162, yS4(s)); c.lineTo(180, yS4(s)); c.stroke(); }
      chu(c, vn(27.7, 2), 150, yL + 11, { sz: 34, w: 700, align: 'right', color: C.navy });
    }
  }
  const ten = [ng('Nhiệt đới', 'Tropics'), ng('Bắc Thái Bình Dương', 'North Pacific'), ng('Bắc Đại Tây Dương', 'North Atlantic')], tenTG = [ng('mặn, ấm', 'salty, warm'), ng('lạnh, ít muối', 'cold, fresh'), ng('lạnh, mặn', 'cold, salty')];
  const ket = [ng('Mặn mà ấm: nổi', 'Salty but warm: floats'), ng('Lạnh mà ít muối: chìm nông', 'Cold but fresh: sinks a little'), ng('Lạnh và mặn: chìm sâu', 'Cold and salty: sinks deep')];
  ['A', 'B', 'C'].forEach((n, k) => {
    const K = KHOI[n], T = nhietKhoi(K, tt), s = sigma(K.S, T), x = COT4[k], yMat = matBien(Y4a + 20, tr + k * 1.7, 5);
    c.save(); rrect(c, x, Y4a - 24, RG4, Y4b - Y4a + 24, 20); c.clip();
    c.fillStyle = sac(c, Y4a - 24, Y4a + 24, ...(k ? ['#C9D9E6', '#EAF1F6'] : ['#BFE8FA', '#FFF6D9'])); c.fillRect(x, Y4a - 24, RG4, 60);
    // nền nước tô theo chính thước σ₀
    const g = c.createLinearGradient(0, yS4(21), 0, yS4(28.6)); for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, mauSigma(21 + 7.6 * i / 12));
    c.beginPath(); c.moveTo(x, Y4b); duongCong(c, x, x + RG4, yMat, 30, true); c.lineTo(x + RG4, Y4b); c.closePath(); c.fillStyle = g; c.fill(); vienNuoc(c, x, x + RG4, yMat, true);
    for (let i = 0; i < 16; i++) vetHat(c, x + (rn(i + k * 20, 1) * RG4 + tr * 5) % RG4, lerp(Y4a + 60, Y4b - 12, rn(i + k * 20, 2)), 5, 0, 'rgba(255,255,255,.38)', 2.6);
    c.restore();
    c.save(); rrect(c, x, Y4a - 24, RG4, Y4b - Y4a + 24, 20); c.strokeStyle = C.line; c.lineWidth = 2; c.stroke(); c.restore();
    // khối nước: thả từ mặt (giây 1,5–3), rồi nặng dần theo nhiệt độ
    const xa = ep(tt, 1.5, 3), y = lerp(Y4a + 16, yS4(s), xa) + (ST.giam ? 0 : 3 * Math.sin(tt * 1.6 + k)), qua = s > NUOC_SAU, r = 40;
    c.save(); c.setLineDash([14, 10]); c.lineWidth = qua && tt > 3 ? 5 : 3.5; c.strokeStyle = qua && tt > 3 ? '#FFC46B' : 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(x + 6, yL); c.lineTo(x + RG4 - 6, yL); c.stroke(); c.restore();
    khoi(c, x + 78, y, r, s, { vien: 5, mau: qua && tt > 3 ? '#FFC46B' : '#fff' });
    if (T <= dongBang(K.S) + 0.05) { c.save(); c.translate(x + 78, y); c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -22); c.moveTo(0, -14); c.lineTo(6, -20); c.moveTo(0, -14); c.lineTo(-6, -20); c.stroke(); } c.restore(); }
    if (dayDu()) {
      chu(c, ten[k], x + RG4 / 2, Y4a - 38, { sz: 34, w: 700, align: 'center', color: C.navy, maxW: RG4 });
      const xx = x + 134, len = k > 0 && y < 212 ? 212 - y : Math.min(0, yL - 48 - y); // khối còn ở mặt nước: hạ chữ xuống để dòng σ₀ không đè tên cột
      chu(c, `${vn(T, 1)} °C`, xx, y - 4 + len, { sz: 34, w: 700, color: '#fff', haloColor: '#17406F' });
      chu(c, ng('độ muối ', 'salinity ') + vn(K.S, 1), xx, y + 32 + len, { sz: 30, w: 600, color: '#fff', haloColor: '#17406F' });
      if (k === 0) chu(c, 'σ₀ ' + vn(s, 2), xx, y + 74, { sz: 34, w: 700, color: '#FFE3B8', haloColor: '#17406F' });
      else chu(c, 'σ₀ ' + vn(s, 2), xx, y - 44 + len, { sz: 34, w: 700, color: '#FFE3B8', haloColor: '#17406F' });
    } else if (toiGian()) { nhanHop(c, tenTG[k], x + RG4 / 2, Y4a - 2, { chinh: true, sz: 44, szTG: 60, w: 700, align: 'center', color: C.navy }); chu(c, vn(s, 2), x + 136, clamp(y + 21, 234, yL - 14), { chinh: true, w: 700, color: '#FFE3B8', haloColor: '#17406F' }); }
    chuThich(c, ket[k], x + RG4 / 2, Y4b + 14, k === 2 ? 340 : RG4 + 30, ep(tt, [5, 13.2, 13.8][k], [6, 14.2, 14.8][k]), { center: true, w: 600, vien: k === 2 ? C.orange : undefined });
  });
  if (dayDu()) chu(c, ng('nước sâu', 'deep water'), COT4[0] + RG4 - 14, yL - 14, { sz: 30, w: 700, align: 'right', color: '#fff', haloColor: '#17406F' });
  // tên gọi: thermo (nhiệt) + haline (muối)
  if (coChu()) {
    const a1 = ep(tt, 16, 17), a2 = ep(tt, 17.4, 18.4), a3 = ep(tt, 19.6, 20.8), y = toiGian() ? 800 : 858;
    const tu = (s, x, col, a, m) => { chu(c, s, x, y, { chinh: true, sz: 64, szTG: 62, w: 700, color: col, a, align: 'center' }); chu(c, m, x, y + 58, { chinh: true, sz: 42, szTG: 60, w: 600, color: col, a, align: 'center' }); };
    tu('THERMO', 176, C.red, a1, ng('nhiệt', 'heat')); chu(c, '+', 346, y, { chinh: true, sz: 60, w: 700, align: 'center', a: a2 });
    tu('HALINE', 496, C.cold, a2, ng('muối', 'salt'));
    muiTenKhoi(c, 644, y - 6, 710, y - 6, ['#FFC46B', C.orange], { w: 16, head: 38, a: a3 });
    chu(c, ng('HOÀN LƯU NHIỆT – MUỐI', 'THERMOHALINE'), 1076, y, { chinh: true, sz: 54, szTG: 60, w: 700, color: C.navy, a: a3, align: 'center', maxW: 700 });
    chu(c, ng('phải đủ cả lạnh và mặn', 'CIRCULATION'), 1076, y + 58, { chinh: true, sz: 40, szTG: 60, w: 600, color: C.orangeDark, a: a3, align: 'center', maxW: 700 });
  }
}
