// Cảnh 2–7: một mặt cắt liên tục, camera trôi theo t (đới hút chìm → dồn nén → đứt gãy → tách sóng → vào nông → leo bờ).
import { W, TOP, SRC_Y, C, F, ST, dayDu, clamp, lerp, ease, prog, ep, backOut, fadeA, gauss, vn, layout, drawLines, rrect, caption, label, arrow, ng } from './chung.js';
import { bathy, landElev, eta0, SIM, PX, series, mepNuoc } from './vatly.js';

let S = null, E = null, NOISE = null, STRIPES = null;
export function ganMatCat(sim, eta, noise, stripes) { S = sim; E = eta; NOISE = noise; STRIPES = stripes; }

/** Thời gian mô phỏng (s sau động đất, tính từ lúc đứt gãy xong) theo t hoạt hình. */
// Cảnh 7 (125–155 s): đoạn nước rút phát chậm 4 lần (12,5 s mô phỏng mỗi giây) tới 137 s, chuyển trơn trong 2 s
// (tốc độ tăng theo smoothstep, tích phân dạng đóng nên ts liên tục và đạo hàm liên tục), rồi 50 s mỗi giây.
export const T7 = { dau: 125, hetCham: 137, chuyen: 2, cham: 12.5, nhanh: 50 };
export function simT(t) {
  if (t < 75) return 0; if (t < 90) return (t - 75) * 10; if (t < 125) return 150 + (t - 90) * 25;
  const { dau, hetCham, chuyen: D, cham, nhanh } = T7; const ts1 = 1025 + cham * (hetCham - dau);
  if (t <= hetCham) return 1025 + cham * (t - dau);
  if (t <= hetCham + D) { const u = (t - hetCham) / D; return ts1 + cham * (t - hetCham) + (nhanh - cham) * D * (u ** 3 - u ** 4 / 2); }
  return Math.min(SIM.T, ts1 + cham * D + (nhanh - cham) * D / 2 + nhanh * (t - hetCham - D));
}

const VIEWS = {
  G: { xl: -120, xr: 220, ys: 230, kz: 11.67, kw: 11.67 },
  G2: { xl: -100, xr: 220, ys: 262, kz: 16.7, kw: 16.7 },
  O: { xl: -300, xr: 220, ys: 386, kz: 69.2, kw: 13.85 },
  B: { xl: 18.9, xr: 184.4, ys: 420, kz: 140, kw: 13.85 },
  Cc: { xl: 178.9, xr: 183.6, ys: 680, kz: 6000, kw: 6 },
};
const CAMK = [[0, 'G'], [64, 'G'], [66.5, 'G2'], [75, 'G2'], [77, 'O'], [106, 'O'], [108.5, 'B'], [125, 'B'], [127.6, 'Cc'], [999, 'Cc']];
function camAt(t) {
  let i = 0; while (i < CAMK.length - 2 && t >= CAMK[i + 1][0]) i++;
  const [ta, a] = CAMK[i], [tb, b] = CAMK[i + 1]; const A = VIEWS[a], B = VIEWS[b];
  if (a === b) return { ...A };
  const u = ease(prog(t, ta, tb)); const wa = A.xr - A.xl, wb = B.xr - B.xl, ca = (A.xl + A.xr) / 2, cb = (B.xl + B.xr) / 2;
  const wd = Math.exp(lerp(Math.log(wa), Math.log(wb), u)); const g = Math.abs(wa - wb) > 1e-6 ? (wa - wd) / (wa - wb) : u; const cx = lerp(ca, cb, g);
  return { xl: cx - wd / 2, xr: cx + wd / 2, ys: lerp(A.ys, B.ys, u), kz: Math.exp(lerp(Math.log(A.kz), Math.log(B.kz), u)), kw: Math.exp(lerp(Math.log(A.kw), Math.log(B.kw), u)) };
}
// S-09: biến dạng thời kỳ dồn nén. Chỗ phồng +1,2 m đặt ở x = 155 km (bề rộng 30 km), trùng vùng sụt khi động đất (đàn hồi bật lại).
export const wInter = (x) => -5 * gauss(x, 50, 25) + 1.2 * gauss(x, 155, 30);
const doDocRanh = 0.268;
const slabZ = (x) => (x <= 0 ? bathy(x) / 1000 : 7.5 + doDocRanh * x + 0.0012 * x * x);
const slabS = (x) => (x <= 0 ? 0 : doDocRanh + 0.0024 * x);
// Cảnh 2–4: nội suy Hermite từ đáy phẳng đến rãnh. Đoạn uốn dài
// tạo gờ thoải trước rãnh và nối đúng tiếp tuyến của mặt hút chìm.
const daiUon = 40;
const heSoUon = daiUon * doDocRanh;
function matMang(x) {
  if (x > 0) return slabZ(x);
  const u = Math.max(0, 1 + x / daiUon);
  return 5.5 + u * u * (6 - heSoUon + (heSoUon - 4) * u);
}
function docMang(x) {
  if (x > 0) return slabS(x);
  const u = Math.max(0, 1 + x / daiUon);
  return u * (2 * (6 - heSoUon) + 3 * (heSoUon - 4) * u) / daiUon;
}

// Sườn phía lục địa thoải ở đáy rãnh, khớp cả độ sâu và độ dốc
// với địa hình cũ sau 32 km. Chỉ dùng khi vẽ cảnh 2–4.
function dayRanh(x) {
  if (x <= 0) return 1000 * matMang(x);
  if (x >= 32) return bathy(x);
  return 7500 + (bathy(x) - 7500) * (1 - (1 - x / 32) ** 3);
}

// Dời theo pháp tuyến trong hệ km trước khi phóng đại trục đứng.
function diemMang(x, d) {
  const s = docMang(x), dz = d / Math.hypot(1, s);
  return [x - s * dz, matMang(x) + dz];
}

function veMang(c, xs, X, Yd) {
  const mep = (d) => xs.map((x) => {
    const [u, z] = diemMang(x, d);
    return [X(u), Yd(z)];
  });
  const tren = mep(0);
  function lop(d, giua, mau) {
    c.beginPath();
    tren.forEach(([x, y]) => c.lineTo(x, y));
    mep(d).reverse().forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    const g = c.createLinearGradient(0, Yd(5.5), 0, Yd(5.5 + 2 * giua));
    mau.forEach((m, i) => g.addColorStop(i / 2, m));
    c.fillStyle = g;
    c.fill();
  }
  c.save();
  c.shadowColor = 'rgba(40,18,12,.38)';
  c.shadowBlur = 16;
  c.shadowOffsetY = 8;
  lop(28, 17, ['#61757A', '#3E4C52', '#26353E']);
  c.restore();
  lop(7, 5, ['#81988A', '#55695F', '#41584F']);
  for (const d of [2, 6.6, 10, 17, 25]) {
    c.beginPath();
    mep(d).forEach(([x, y]) => c.lineTo(x, y));
    c.strokeStyle = 'rgba(218,243,227,.09)';
    c.lineWidth = 1.5;
    c.stroke();
  }
}

const HYPO = 70;
// Bảng tốc độ: c = √(g·h) tính ngay khi vẽ.
const TABLE = [[5500, ng('máy bay phản lực', 'jet airliner')], [4000, ''], [1000, ng('tàu cao tốc', 'high-speed train')], [200, ''], [50, ng('ô tô trên quốc lộ', 'car on a highway')], [10, ng('≈ Usain Bolt chạy 100 m (37,6 km/h): *không ai chạy thoát*', '≈ Usain Bolt running 100 m (37.6 km/h): *nobody can outrun it*')]];
const CHU_KY = ng('Chu kỳ T ≈ 10–20 phút, gần như không đổi. Bước sóng λ = c·T co lại: ~140 km ở 5.500 m → ~6 km ở 10 m (với T = 10 phút)', 'Period T ≈ 10–20 min, almost unchanged. Wavelength λ = c·T shrinks: ~140 km at 5,500 m → ~6 km at 10 m (for T = 10 min)');
const GREEN = ng('Định luật Green: A₂ = A₁·(h₁/h₂)^¼ → 2 m × (4.000/10)^¼ ≈ *9 m*.', 'Green\'s law: A₂ = A₁·(h₁/h₂)^¼ → 2 m × (4,000/10)^¼ ≈ *9 m*.');

/*
 * S-15: mốc thời gian của mọi chú thích gom vào một bảng. a = [hiện, ẩn] (giây hoạt hình).
 * neo(g) trả về điểm neo trên hình (toạ độ sân khấu) từ hình học của khung đang vẽ, hoặc null.
 */
const CHU_THICH = [
  { a: [24.6, 35.4], x: 24, y: 98, w: 520, text: ng('*≈ 8 cm/năm*: gấp đôi tốc độ mọc móng tay', '*≈ 8 cm/yr*: twice as fast as fingernails grow'), neo: (g) => [g.X(-76), g.Yd(slabZ(-76) + 3.5) - 10] },
  { a: [28.8, 35.4], x: 600, y: 98, w: 620, text: ng('*VÙNG KHÓA:* hai mảng dính chặt, không trượt được', '*LOCKED ZONE:* the two plates stick together and cannot slip'), neo: (g) => [g.X(48), g.Yd(slabZ(48)) - 8] },
  { a: [37, 44.4], x: 448, y: 98, w: 490, text: ng('Mảng đại dương kéo mép mảng lục địa *cong xuống*', 'The oceanic plate drags the edge of the continental plate *downward*'), neo: (g) => [g.X(50), g.Ye(g.ground(50))] },
  { a: [44.2, 55.4], x: 448, y: 98, w: 490, text: ng('8 cm/năm × 300 năm = *24 m* độ trượt bị “nợ” lại', '8 cm/yr × 300 years = *24 m* of slip “owed”'), neo: (g) => [g.X(48), g.Yd(slabZ(48)) - 6] },
  { a: [56.6, 61.4], x: 760, y: 700, w: 656, text: ng('Sóng địa chấn (P ≈ 6–8 km/s, S ≈ 3,5–4,5 km/s) gây *rung lắc mạnh*…', 'Seismic waves (P ≈ 6–8 km/s, S ≈ 3.5–4.5 km/s) cause *strong shaking*…'), neo: (g) => [g.X(181.6), g.Ye(g.ground(181.6)) - 6] },
  { a: [61.2, 65], x: 760, y: 700, w: 656, text: ng('…nhưng sóng địa chấn *KHÔNG* phải thứ tạo ra sóng thần.', '…but seismic waves are *NOT* what creates the tsunami.'), neo: (g) => [g.X(181.6), g.Ye(g.ground(181.6)) - 6] },
  { a: [64.8, 75.4], x: 24, y: 700, w: 640, text: ng('Sóng thần sinh ra do *ĐÁY BIỂN BIẾN DẠNG VĨNH VIỄN*.', 'The tsunami comes from *PERMANENT DEFORMATION OF THE SEABED*.'), neo: (g) => [g.X(46), g.Yw(eta0(46) * g.U) - 4] },
  // S-11: hộp phép tính tách làm ba chú thích nối tiếp (36 px, mỗi hộp ≤ 20 từ). So sánh hồ Hòa Bình: 20 km³ / 9,862 tỉ m³ = 2,03
  // (dung tích ứng với mực nước dâng bình thường, Quy trình kèm QĐ 1936/QĐ-TTg ngày 06/10/2026, Điều 5 khoản 2).
  { a: [66, 69.6], x: 24, y: 98, w: 560, text: ng('Một dải đáy biển *200 km × 50 km* nâng trung bình *2 m*…', 'A strip of seabed *200 km × 50 km* rises *2 m* on average…') },
  { a: [69.4, 72.6], x: 24, y: 98, w: 560, text: ng('…đẩy lên *20 km³ nước* chỉ trong vài phút…', '…lifting *20 km³ of water* in just a few minutes…') },
  { a: [72.4, 75.4], x: 24, y: 98, w: 560, text: ng('…xấp xỉ *2 lần* dung tích hồ Hòa Bình (ở mực nước dâng bình thường).', '…about *twice* the storage of the Hoa Binh reservoir (at normal water level).') },
  { a: [68, 71.8], x: 760, y: 700, w: 656, text: ng('Đứt gãy chỉ vài phút: quá nhanh, nước *không kịp chảy đi*…', 'The rupture takes only minutes: too fast for the water *to flow away*…') },
  { a: [71.6, 75.4], x: 760, y: 700, w: 656, text: ng('…nên mặt nước nhô lên *giống hệt đáy biển*.', '…so the sea surface rises *in the same shape as the seabed*.'), neo: (g) => [g.X(60), g.Yw(eta0(60) * g.U) + 10] },
  { a: [78, 89.6], x: 24, y: 98, w: 900, text: ng('Trọng lực kéo gò nước sụp xuống → tách thành *hai sóng* chạy ngược chiều.', 'Gravity pulls the water mound down → it splits into *two waves* running in opposite directions.') },
  { a: [91.2, 104], x: 24, y: 98, w: 620, text: ng('Sóng thần làm chuyển động *cả cột nước* từ mặt tới đáy.', 'A tsunami moves *the whole water column* from surface to seabed.'), neo: (g) => [g.X(-245), g.Yw(g.surf(-245)) - 4] },
  { a: [95.6, 104], x: 300, y: 560, w: 860, text: ng('Ngoài khơi: nước dâng 2–3 m trải trên hàng chục km, *tàu gần như không nhận ra*.', 'Offshore: a 2–3 m rise spread over tens of km; *ships barely notice it*.'), neo: (g) => [g.X(-150), g.Yw(g.surf(-150)) + 8] },
  { a: [110, 124.6], x: 880, y: 194, w: 536, text: ng('Đỉnh sóng *chậm lại và dồn cao* khi vào vùng nước nông.', 'The wave crest *slows down and piles up* in shallow water.') },
  { a: [127.8, 138.6], x: 24, y: 98, w: 900, tone: 'warn', text: ng('*NƯỚC RÚT BẤT THƯỜNG = DẤU HIỆU TỰ NHIÊN CỦA SÓNG THẦN.* Chạy ngay lên chỗ cao!', '*UNUSUAL WITHDRAWAL OF THE SEA = A NATURAL TSUNAMI WARNING.* Run to high ground now!'), neo: (g) => [g.X(179.93), g.Ye(g.ground(179.93)) - 6] },
  { a: [148.5, 155.4], x: 24, y: 98, w: 860, text: ng('Sóng thần là *CHUỖI sóng* cách nhau hàng chục phút; sóng đầu chưa chắc lớn nhất.', 'A tsunami is a *SERIES of waves* tens of minutes apart; the first is not always the largest.') },
  { a: [151.4, 155.4], x: 24, y: 232, w: 600, text: ng('Tōhoku 2011: sóng leo cao nhất *40,5 m*.', 'Tōhoku 2011: maximum run-up *40.5 m*.') },
];

/** Chỉ số cảnh (0–7) chứa thời điểm t, dùng để gắn chú thích vào đúng cảnh. */
const MOC_CANH = [0, 20, 35, 55, 75, 90, 125, 155, 182];
const canhCua = (t) => { let i = 0; while (i < 7 && t >= MOC_CANH[i + 1]) i++; return i; };

export function drawSection(c, t, idx = canhCua(t)) {
  const cm = camAt(t); const kx = W / (cm.xr - cm.xl);
  const X = (x) => (x - cm.xl) * kx, Xi = (px) => cm.xl + px / kx;
  const Yd = (z) => cm.ys + z * cm.kz, Ye = (m) => cm.ys - m * cm.kz / 1000, Yw = (e) => cm.ys - e * cm.kw;
  const geo = t < 75;
  const p3 = t < 35 ? 0 : ep(t, 36, 53);
  const r = clamp((t - 55) * 7.5, 0, 150);
  const U = t < 55 ? 0 : ease(prog(r, 10, 75));
  const wdm = (x) => (geo ? wInter(x) * p3 * (1 - U) : 0);
  // Mảng đại dương vẽ trơn ở cảnh 2–4 (đới hút chìm, dồn nén, đứt gãy). Đầu cảnh 5, trong 2 s camera
  // lùi xa (t 75–77), hòa dần về địa hình bathy() mà mô phỏng sóng dùng, để không có chỗ nhảy hình.
  const wMoi = idx >= 1 && idx <= 4 ? 1 - ep(t, 75, 77) : 0, moi = wMoi > 0;
  const dayBien = (x) => (moi ? lerp(bathy(x), dayRanh(x), wMoi) : bathy(x));
  const ground = (x) => (x < 180 ? -dayBien(x) + wdm(x) * 1000 : landElev(x));
  const ts = simT(t); if (!geo) E.at(ts);
  let xb = 180, bore = 0;
  if (!geo) {
    const etaSt = series(S.st, ts);
    xb = mepNuoc(etaSt - S.st0); // S-05
    const rate = (series(S.st, ts + 2) - series(S.st, ts - 2)) / 4; bore = clamp(rate * 120, 0, 6);
  }
  const gb = ground(xb), e178 = geo ? 0 : E.x(178.5);
  const surf = (x) => {
    if (geo) return eta0(x) * U; if (x <= 178.5) return E.x(x);
    let z = lerp(e178, gb, (x - 178.5) / (xb - 178.5)); if (bore > 0.3) { const d = xb - x; if (d < 0.2) z = Math.max(z, ground(x) + bore * (1 - 0.4 * d / 0.2)); } return z;
  };
  const g = { X, Yd, Ye, Yw, ground, surf, U };
  const span = cm.xr - cm.xl, x0 = cm.xl - span * 0.03, x1 = cm.xr + span * 0.03, NS = 380;
  const sx = []; for (let i = 0; i <= NS; i++) sx.push(x0 + (x1 - x0) * i / NS);
  if (moi) {
    // Lấy mẫu dày ở khúc uốn, chung nút rãnh với nước và mảng lục địa.
    for (let i = 0; i <= 120; i++) sx.push(-daiUon * i / 120);
    sx.sort((a, b) => a - b);
  }
  if (xb > x0 && xb < x1) { sx.push(xb); sx.sort((a, b) => a - b); }
  const gy = sx.map((x) => Ye(ground(x)));
  const wi = []; sx.forEach((x, i) => { if (x <= xb) wi.push(i); });
  // Gợn sóng trang trí trên mặt nước: tắt khi giảm chuyển động (S-14)
  const wy = wi.map((i) => { const x = sx[i]; let y = Yw(surf(x)); const dpx = gy[i] - y; if (dpx > 5 && !ST.giam) y += 1.3 * Math.sin(X(x) * 0.11 + t * 1.6) * Math.sin(X(x) * 0.031 - t * 0.6); return Math.min(y, gy[i]); });
  const OX = 20, OY = -26;
  // bầu trời
  const sk = c.createLinearGradient(0, TOP, 0, cm.ys); sk.addColorStop(0, '#E4F3FC'); sk.addColorStop(1, '#FFFFFF'); c.fillStyle = sk; c.fillRect(0, TOP, W, SRC_Y - TOP);
  // mặt trên của đất
  c.beginPath(); let first = true; const li = []; sx.forEach((x, i) => { if (x >= xb) li.push(i); });
  if (li.length > 1) { li.forEach((i) => { first ? c.moveTo(X(sx[i]), gy[i]) : c.lineTo(X(sx[i]), gy[i]); first = false; }); for (let k = li.length - 1; k >= 0; k--) c.lineTo(X(sx[li[k]]) + OX, gy[li[k]] + OY); c.closePath(); c.fillStyle = '#D5E4B8'; c.fill(); }
  // mặt trên của biển
  if (wi.length > 1) {
    c.beginPath(); wi.forEach((i, k) => { k ? c.lineTo(X(sx[i]), wy[k]) : c.moveTo(X(sx[i]), wy[k]); }); for (let k = wi.length - 1; k >= 0; k--) c.lineTo(X(sx[wi[k]]) + OX, wy[k] + OY); c.closePath();
    const tg = c.createLinearGradient(0, cm.ys + OY - 40, 0, cm.ys + 10); tg.addColorStop(0, '#D9F1FC'); tg.addColorStop(1, '#A6DDF6'); c.fillStyle = tg; c.fill();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.5; c.beginPath(); wi.forEach((i, k) => { k ? c.lineTo(X(sx[i]) + OX, wy[k] + OY) : c.moveTo(X(sx[i]) + OX, wy[k] + OY); }); c.stroke();
  }
  // lòng đất (cắt dưới mặt đất)
  c.save(); c.beginPath(); c.moveTo(X(sx[0]), SRC_Y + 50); sx.forEach((x, i) => c.lineTo(X(x), gy[i])); c.lineTo(X(sx[sx.length - 1]), SRC_Y + 50); c.closePath(); c.clip();
  const ag = c.createLinearGradient(0, Yd(0), 0, Yd(60)); ag.addColorStop(0, '#EE9445'); ag.addColorStop(1, '#8E2A1F'); c.fillStyle = ag; c.fillRect(0, TOP, W, SRC_Y - TOP + 50);
  const poly = (top, bot, xs) => { c.beginPath(); xs.forEach((x, i) => (i ? c.lineTo(X(x), top(x)) : c.moveTo(X(x), top(x)))); for (let i = xs.length - 1; i >= 0; i--) c.lineTo(X(xs[i]), bot(xs[i])); c.closePath(); };
  const th = (x) => Math.sqrt(1 + slabS(x) ** 2);
  if (wMoi < 1) {
    poly((x) => Yd(slabZ(x)), (x) => Yd(slabZ(x) + 28 * th(x)), sx); c.fillStyle = '#3E4C52'; c.fill();
    poly((x) => Yd(slabZ(x)), (x) => Yd(slabZ(x) + 7 * th(x)), sx); c.fillStyle = '#55695F'; c.fill();
  }
  if (moi) { c.save(); c.globalAlpha = wMoi; veMang(c, sx, X, Yd); c.restore(); }
  const cx = sx.filter((x) => x >= 0); if (cx.length && cx[0] > 0) cx.unshift(0);
  if (cx.length > 1) { poly((x) => Ye(ground(x)), (x) => Yd(Math.min(slabZ(x), 35)), cx); const cg = c.createLinearGradient(0, Ye(0), 0, Yd(35)); cg.addColorStop(0, '#DDBD83'); cg.addColorStop(1, '#A47C47'); c.fillStyle = cg; c.fill(); }
  c.globalAlpha = 0.6; c.fillStyle = c.createPattern(NOISE, 'repeat'); c.fillRect(0, TOP, W, SRC_Y - TOP + 50); c.globalAlpha = 1;
  c.restore();
  if (moi) {
    c.save(); c.globalAlpha = wMoi;
    c.beginPath();
    sx.forEach((x) => c.lineTo(X(x), Yd(matMang(x))));
    c.strokeStyle = 'rgba(218,248,229,.8)';
    c.lineWidth = 3;
    c.stroke();
    c.restore();
  }
  // lớp địa chất
  const gA = 1 - ep(t, 74, 76.5);
  if (gA > 0 && t >= 20) {
    c.save(); c.globalAlpha = gA;
    const lzA = ep(t, 28.4, 29.4) * (t < 55 ? 1 : 1 - ep(r, 40, 110) * 0.6);
    if (lzA > 0) { c.globalAlpha = gA * lzA; const xs = []; for (let x = 9; x <= 87; x += 1.5) xs.push(x); const hw = Math.max(5, 1.1 * cm.kz);
      poly((x) => Yd(slabZ(x)) - hw, (x) => Yd(slabZ(x)) + hw, xs); c.fillStyle = c.createPattern(STRIPES, 'repeat'); c.fill(); c.strokeStyle = C.red; c.lineWidth = 2; c.stroke(); c.globalAlpha = gA; }
    // mũi tên chuyển động của mảng (mang nội dung: giữ khi giảm chuyển động)
    const chA = ep(t, 21, 22.5); if (chA > 0) { c.globalAlpha = gA * chA * 0.8; c.strokeStyle = '#fff'; c.lineWidth = 3; const sp = 24, off = ((t * 3.2) % sp);
      for (let x = -200 + off; x < 110; x += sp) { if (x < x0 || x > x1) continue;
        const [u, z] = moi ? diemMang(x, 3.5) : [x, slabZ(x) + 3.5 * th(x)];
        const px = X(u), py = Yd(z), ang = Math.atan2((moi ? docMang(x) : slabS(x)) * cm.kz, kx);
        c.save(); c.translate(px, py); c.rotate(ang); c.beginPath(); c.moveTo(-6, -7); c.lineTo(3, 0); c.lineTo(-6, 7); c.stroke(); c.restore(); } c.globalAlpha = gA; }
    const maA = ep(t, 24, 25); if (maA > 0) { c.globalAlpha = gA * maA; const ya = Yd(slabZ(-75) + 3.5); c.setLineDash([16, 10]); c.lineDashOffset = -t * 30; arrow(c, X(-112), ya, X(-40), ya, C.orange, 9, 30); c.setLineDash([]); c.lineDashOffset = 0; c.globalAlpha = gA; }
    const mkA = ep(t, 36, 37.5) * (1 - ep(t, 70, 72));
    if (mkA > 0) { const D = t < 55 ? 10 * p3 : 10 * (1 - backOut(prog(r, 12, 80))); c.globalAlpha = gA * mkA; c.strokeStyle = 'rgba(70,45,20,.7)'; c.lineWidth = 2.5; c.setLineDash([7, 5]);
      for (const xk of [28, 48, 68, 88, 108]) { const zt = -ground(xk) / 1000, zb = Math.min(slabZ(xk), 35) - 0.6; c.beginPath(); for (let k = 0; k <= 14; k++) { const f = k / 14, z = lerp(zt, zb, f), x = xk + D * f * f; k ? c.lineTo(X(x), Yd(z)) : c.moveTo(X(x), Yd(z)); } c.stroke(); } c.setLineDash([]); c.globalAlpha = gA; }
    if (t >= 54.5) { const hx = X(HYPO), hy = Yd(slabZ(HYPO));
      const xu = Math.max(0, HYPO - 2.5 * r * 0.93), xd = Math.min(87, HYPO + 2.5 * r * 0.9); const rg = 1 - 0.75 * prog(r, 90, 150);
      if (t >= 55) { c.save(); c.shadowColor = C.orange; c.shadowBlur = 22; c.strokeStyle = `rgba(255,170,60,${rg})`; c.lineWidth = 7; c.beginPath(); for (let x = xu; x <= xd; x += 1) x === xu ? c.moveTo(X(x), Yd(slabZ(x))) : c.lineTo(X(x), Yd(slabZ(x))); c.stroke();
        if (r < 40) { c.fillStyle = '#FFF2C8'; [xu, xd].forEach((x) => { c.beginPath(); c.arc(X(x), Yd(slabZ(x)), 7, 0, 7); c.fill(); }); } c.restore(); }
      const sa = ep(t, 54.5, 55.3); c.globalAlpha = gA * sa; c.fillStyle = C.orange; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 7 : 17; c.lineTo(hx + Math.cos(a) * rr, hy + Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); c.globalAlpha = gA;
    }
    c.restore();
  }
  // sóng địa chấn
  if (t >= 55 && t < 76) { c.save(); c.beginPath(); c.rect(0, cm.ys, W, SRC_Y - cm.ys); c.clip(); const hx = X(HYPO), hy = Yd(slabZ(HYPO));
    for (let re = 0; re <= 120; re += 15) { const age = r - re; if (age <= 0) continue; [[7, '#CDEFFF', 2.5], [4, '#FFD27A', 2.5]].forEach(([v, col, lw]) => { const R = v * age; if (R > 520) return; c.globalAlpha = 0.85 * (1 - R / 520) * (1 - ep(t, 74, 75.5)); c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.ellipse(hx, hy, R * kx, R * cm.kz, 0, 0, 7); c.stroke(); }); }
    c.restore(); }
  // nhà và cây; rung nhà tắt khi giảm chuyển động (S-14)
  const shake = (t >= 55 && t < 75 && !ST.giam) ? (r < 16 ? 0 : r < 29 ? 1.6 : 3.2) * (1 - prog(r, 130, 150)) : 0;
  const wdepth = (x) => (x <= xb && !geo ? Math.max(0, surf(x) - ground(x)) : 0);
  drawVillage(c, X, Xi, Ye, ground, kx, shake, t, wdepth);
  // mặt trước của khối nước
  if (wi.length > 1) {
    c.beginPath(); wi.forEach((i, k) => { k ? c.lineTo(X(sx[i]), wy[k]) : c.moveTo(X(sx[i]), wy[k]); }); for (let k = wi.length - 1; k >= 0; k--) c.lineTo(X(sx[wi[k]]), gy[wi[k]]); c.closePath();
    const wg = c.createLinearGradient(0, Math.min(cm.ys, TOP + 300), 0, Yd(7.5)); wg.addColorStop(0, C.sky); wg.addColorStop(0.45, C.ocean); wg.addColorStop(1, C.navy);
    c.globalAlpha = cm.kz > 1500 ? 0.84 : 1; c.fillStyle = wg; c.fill(); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2.2; c.beginPath(); wi.forEach((i, k) => { k ? c.lineTo(X(sx[i]), wy[k]) : c.moveTo(X(sx[i]), wy[k]); }); c.stroke();
    if (bore > 0.6 && xb > x0 && xb < x1) { const fx = X(xb), fy = Yw(surf(xb - 0.01)); c.fillStyle = 'rgba(255,255,255,.9)'; for (let k = 0; k < 9; k++) { const a = k / 9; const j = ST.giam ? 0 : 6 * Math.sin(t * 7 + k); c.beginPath(); c.arc(fx - a * 40 - j, fy + a * 10 - 4, Math.max(2, (1 - a) * bore * 1.6), 0, 7); c.fill(); } }
  }
  // mũi tên nước dâng / hạ khi đáy biến dạng (cảnh 4)
  if (t >= 63 && t < 77) { const a = ep(t, 63, 64.5) * (1 - ep(t, 75, 77)); c.save(); c.globalAlpha = a;
    for (const x of [22, 38, 54, 70]) { const yt = Yw(eta0(x) * U), yb = Ye(ground(x)); const off = ((t * 40) % 30); c.setLineDash([12, 8]); c.lineDashOffset = -off; arrow(c, X(x), yb - 4, X(x), yt - 6, C.orange, 5, 18); c.setLineDash([]); }
    for (const x of [140, 156, 170]) { const yb = Ye(ground(x)); const yt = Math.min(Yw(eta0(x) * U), yb - 2); c.setLineDash([12, 8]); c.lineDashOffset = -((t * 40) % 30); arrow(c, X(x), yt - 46, X(x), yb, '#2a6fd1', 5, 18); c.setLineDash([]); }
    c.lineDashOffset = 0; c.restore(); }
  // hạt nước (cảnh 6)
  const pA = ep(t, 90.5, 91.5) * (1 - ep(t, 124, 125));
  if (pA > 0) { c.save(); c.globalAlpha = pA; PX.forEach((x, m) => { if (x < x0 || x > x1) return; const ds = 14 * series(S.xi[m], ts) / S.xiMax[m]; const yb = Ye(ground(x)), yt = Yw(surf(x)); if (yb - yt < 16) return;
    for (let cI = 0; cI < 4; cI++) for (let rI = 0; rI < 6; rI++) { const f = (rI + 0.5) / 6; const px = X(x) + (cI - 1.5) * 13 + ds, py = lerp(yb - 4, yt + 6, f); c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, 4.6, 0, 7); c.fill(); c.strokeStyle = 'rgba(10,46,92,.5)'; c.lineWidth = 1; c.stroke(); } }); c.restore(); }
  // tàu ngoài khơi
  const bA = ep(t, 90, 91) * (1 - ep(t, 106, 107.5));
  if (bA > 0) drawBoat(c, X(-150), Yw(surf(-150)), Math.atan2(Yw(surf(-148)) - Yw(surf(-152)), 4 * kx), 1.7, bA);
  // cận cảnh bờ (cảnh 7): cá và thuyền nằm trên dải đáy lộ ra (mép nước lùi tối đa ~140 m, S-05)
  const cuA = ep(t, 126.6, 127.6);
  if (cuA > 0) { c.save(); c.globalAlpha = cuA;
    for (const [fx, ph] of [[179.885, 0], [179.925, 1.7], [179.965, 3.1]]) { if (xb < fx - 0.008) { const fy = Ye(ground(fx)) - 6; c.save(); c.translate(X(fx), fy); c.rotate(ST.giam ? 0 : 0.5 * Math.sin(t * 9 + ph)); drawFish(c); c.restore(); } }
    // L3: thuyền đặt ngoài dải đáy lộ ra (179,25 km, x ≈ 107 px). Tư thế là hàm liên tục của độ sâu nước dưới thân:
    // nổi = smoothstep((d − 0,3)/0,7); góc và độ cao nội suy giữa mắc cạn (0,38 rad, trên đáy) và nổi (0 rad, trên mặt nước).
    const bx = 179.25, bg = ground(bx), bs = surf(bx); const dSau = xb > bx ? Math.max(0, bs - bg) : 0;
    const uN = clamp((dSau - 0.3) / 0.7, 0, 1), noi = uN * uN * (3 - 2 * uN);
    drawBoat(c, X(bx), lerp(Ye(bg) - 2, Yw(Math.max(bs, bg)), noi), lerp(0.38, 0, noi), 2.1, 1);
    c.setLineDash([10, 8]); c.strokeStyle = 'rgba(15,30,58,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, Ye(0)); c.lineTo(W, Ye(0)); c.stroke(); c.setLineDash([]);
    c.restore();
  }
  // trạm ven bờ
  const stA = ep(t, 78, 79) * (1 - ep(t, 124.5, 125.5));
  if (stA > 0) { const sxp = X(178.5), syp = Yw(surf(178.5)); c.save(); c.globalAlpha = stA; c.fillStyle = C.orange; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(sxp, syp - 4); c.lineTo(sxp - 9, syp - 22); c.lineTo(sxp + 9, syp - 22); c.closePath(); c.fill(); c.stroke(); c.restore(); }

  /* ----------------------------- chữ ----------------------------- */
  // Mọi nhãn: vị trí là hàm của hình học (camera, điểm neo cố định), không dò chỗ trống.
  // nhãn cận cảnh chỉ hiện khi camera đã dừng ở cận cảnh (sau 127,6 s)
  const cuL = ep(t, 127.6, 128.2);
  if (cuL > 0) {
    label(c, ng('Mực nước tĩnh', 'Still water level'), 24, Ye(0) + 24, cuL, { align: 'left' });
    label(c, ng('Đường bờ ban đầu', 'Original shoreline'), X(180), Ye(0) + 84, cuL * (1 - ep(t, 151.5, 152.3)), { anchor: [X(180), Ye(0)] });
    const mA = ep(t, 151.6, 152.6);
    if (mA > 0) {
      // S-06: R = 2,5 × (η_trạm − η_trạm(0)) lớn nhất, so với bờ đã sụt; mép nước leo xm có cao độ đúng bằng R; ghi rõ "ước lượng".
      const n = Math.floor(clamp(ts, 0, SIM.T)); const Rm = S.rMax[n]; const xm = S.xbRun[n];
      c.save(); c.globalAlpha = mA;
      const ax = X(xm) + 30;
      arrow(c, ax, Ye(0), ax, Ye(Rm), C.red, 4, 18); arrow(c, ax, Ye(Rm), ax, Ye(0), C.red, 4, 18);
      c.setLineDash([6, 6]); c.strokeStyle = C.red; c.lineWidth = 2; c.beginPath(); c.moveTo(X(xm) - 10, Ye(Rm)); c.lineTo(X(xm) + 44, Ye(Rm)); c.stroke(); c.setLineDash([]);
      const hy = Ye(0) + 46; arrow(c, X(180), hy, X(xm), hy, C.navy, 4, 18); arrow(c, X(xm), hy, X(180), hy, C.navy, 4, 18);
      c.restore();
      label(c, ng('Độ cao sóng leo R ≈ ', 'Run-up height R ≈ ') + vn(Rm) + ng(' m (ước lượng)', ' m (estimate)'), Math.min(X(xm) + 40, W - 16), Ye(Rm) - 14, mA, { align: 'right', valign: 'bottom', color: C.red, w: 640 });
      label(c, ng('Khoảng cách ngập ≈ ', 'Inundation distance ≈ ') + vn(xm - 180, 0) + ng(' km (ước lượng)', ' km (estimate)'), (X(180) + X(xm)) / 2, hy + 12, mA, { color: C.navy, w: 640 });
    }
  }
  // nhãn trạm: dưới mặt nước, trên phần vỏ lục địa, chỉ khi camera ở toàn cảnh (78–107 s), đường dẫn lên trạm
  const stL = ep(t, 78.5, 79.5) * (1 - ep(t, 106, 107));
  if (stL > 0) { const sxp = X(178.5), syp = Yw(surf(178.5)); label(c, ng('Trạm ven bờ', 'Coastal station'), W - 16, cm.ys + 60, stL, { align: 'right', anchor: [sxp, syp - 4] }); }
  const L1 = (x) => ep(t, x, x + 0.8) * (1 - ep(t, 55.6, 56.4));
  if (t < 57) {
    label(c, ng('Rãnh đại dương', 'Ocean trench'), X(0) - 40, cm.ys + 10, L1(21) * (1 - ep(t, 35.4, 36.4)), { align: 'right', anchor: [X(0), Yd(moi ? 7.5 : 7.7)] });
    label(c, dayDu() ? ng('*Mảng đại dương* vỏ bazan ~7 km · 3,0 g/cm³', '*Oceanic plate* basaltic crust ~7 km · 3.0 g/cm³') : ng('Mảng đại dương', 'Oceanic plate'), X(-116), Yd(19), L1(22), { chinh: true, align: 'left', w: 400, bg: moi ? '#fff' : undefined });
    label(c, dayDu() ? ng('*Mảng lục địa* vỏ ~35 km · 2,7 g/cm³', '*Continental plate* crust ~35 km · 2.7 g/cm³') : ng('Mảng lục địa', 'Continental plate'), X(94), Yd(14), L1(23), { chinh: true, align: 'left', w: 420, wTG: 400 });
    label(c, ng('Quyển mềm', 'Asthenosphere'), X(150), Yd(48), L1(24), { align: 'left' });
    label(c, ng('Đường bờ', 'Shoreline'), X(180) - 30, cm.ys + 40, ep(t, 25, 25.8) * (1 - ep(t, 35, 36)), { align: 'right', anchor: [X(180), cm.ys] });
  }
  if (t >= 54.6 && t < 75) label(c, ng('Tâm chấn', 'Hypocenter'), X(HYPO) + 22, Yd(slabZ(HYPO)) + 16, ep(t, 54.8, 55.6) * (1 - ep(t, 66.8, 67.6)), { align: 'left' });
  if (t >= 55 && t < 64) label(c, ng('Vết vỡ lan 2–3 km/s; toàn bộ đứt gãy kéo dài ~2–3 phút', 'Rupture spreads at 2–3 km/s; the whole rupture lasts ~2–3 min'), X(-60), Yd(30), fadeA(t, 55.6, 63.4), { align: 'left', w: 420, color: '#8a3b00' });
  // P và S: nhãn nằm trên vòng sóng, phía bờ, cao hơn tâm chấn 40 px (tránh nhãn "Tâm chấn"); chỉ hiện khi hai vòng đã cách nhau đủ xa
  if (t >= 57.4 && t < 60.5) {
    const a = ep(t, 57.5, 58) * (1 - ep(t, 60, 60.4)); const hx = X(HYPO), hy = Yd(slabZ(HYPO)); const ag2 = r - 15; const dy = 40;
    const xVong = (v) => { const R = v * ag2; const ry = R * cm.kz; return hx + R * kx * Math.sqrt(Math.max(0, 1 - (dy / Math.max(ry, dy)) ** 2)); };
    label(c, 'P', xVong(7), hy - dy, a, { valign: 'middle', bg: '#CDEFFF' }); label(c, 'S', xVong(4), hy - dy, a, { valign: 'middle', bg: '#FFD27A' });
  }
  // nhãn sóng (cảnh 5–6): bám theo đỉnh/hõm sóng tính từ nghiệm số
  let xc = 100, vc = 0;
  if (t >= 83 && t < 125.6) {
    const Ea = E.ETA; let im = 0, vm = -1e9, it = 0, vt = 1e9, ic = 0; vc = -1e9;
    for (let i = 0; i < SIM.N; i++) { const x = SIM.X0 + i + 0.5; if (x < 45 && Ea[i] > vm) { vm = Ea[i]; im = i; } if (x > 60 && x < 178 && Ea[i] < vt) { vt = Ea[i]; it = i; } if (x > 40 && Ea[i] > vc) { vc = Ea[i]; ic = i; } }
    const xl = SIM.X0 + im + 0.5, xt = SIM.X0 + it + 0.5; xc = SIM.X0 + ic + 0.5;
    const la = fadeA(t, 83.5, 106.4);
    if (la > 0) {
      const txt = xl < -55 ? ng('Sóng ra khơi: *232 m/s ≈ 836 km/h*', 'Seaward wave: *232 m/s ≈ 836 km/h*') : ng('Sóng ra khơi: *đỉnh* đi trước', 'Seaward wave: *crest* first');
      // phía trên mặt nước, cao hơn cột buồm của tàu (đáy nhãn ở ys − 95)
      label(c, txt, Math.min(X(xl) + 40, 896), cm.ys - 95, la, { align: 'right', valign: 'bottom', anchor: [X(xl), Yw(vm)] });
      label(c, ng('Sóng vào bờ: *HÕM* đi trước (do vùng sụt nằm phía bờ)', 'Landward wave: *TROUGH* first (the subsided zone is on the landward side)'), W - 524, 200, la * (t < 101 ? 1 : 1 - ep(t, 101, 102)), { align: 'left', w: 500, anchor: [X(xt), Yw(vt)] });
    }
    const lc = fadeA(t, 109, 125.4);
    if (lc > 0) label(c, ng('Đỉnh sóng vào bờ', 'Landward wave crest'), clamp(X(xc) - 60, 880, W - 330), cm.ys + 50, lc, { align: 'left', anchor: [X(xc), Yw(vc)] });
  }
  // thước nhựa và thanh ứng suất (cảnh 3–4)
  const sbA = ep(t, 36.5, 37.5) * (1 - ep(t, 69, 70.5));
  if (sbA > 0) { const st = t < 55 ? p3 : 1 - ep(r, 6, 70); drawStress(c, 1376, 262, 40, 300, st, sbA, t); }
  const ruA = ep(t, 36.5, 37.5) * (1 - ep(t, 63.5, 65));
  if (ruA > 0) { const st = t < 55 ? p3 : (1 - backOut(prog(r, 6, 45))); drawRuler(c, 24, 96, 410, 190, st, ruA); }
  // chú thích theo bảng mốc thời gian
  // chú thích chỉ hiện trong cảnh chứa mốc bắt đầu của nó (không tràn sang đầu cảnh sau)
  for (const o of CHU_THICH) { if (canhCua(o.a[0]) !== idx) continue; const a = fadeA(t, o.a[0], o.a[1]); if (a <= 0) continue; caption(c, { ...o, anchor: o.neo ? o.neo(g) : null }, a); }
  // bảng tốc độ (ẩn ở mức tối giản, S-04)
  if (t >= 106 && t < 125.6) drawTable(c, 24, 96, bathy(xc), fadeA(t, 108.6, 125.6));
}

/** Ghi chú tỉ lệ của mặt cắt tại t (vẽ ở dải đáy). */
export function ghiChuTiLe(t) {
  const cm = camAt(t); const kx = W / (cm.xr - cm.xl); const geo = t < 75;
  if (t >= 125.5 && cm.kz > 1500) return ng('Không theo tỉ lệ: độ cao phóng đại ', 'Not to scale: heights exaggerated ') + Math.round(cm.kz / kx) + ng(' lần so với chiều ngang', ' times relative to the horizontal');
  if (geo) return ng('Không theo tỉ lệ: độ sâu phóng đại ', 'Not to scale: depth exaggerated ') + vn(cm.kz / kx, 0) + ng(' lần', ' times') + (t >= 35 ? ng('; biến dạng vỏ và mặt nước phóng đại 1.000 lần', '; crust and sea-surface deformation exaggerated 1,000 times') : '');
  if (cm.kz < 1500) return ng('Không theo tỉ lệ: độ sâu phóng đại ', 'Not to scale: depth exaggerated ') + Math.round(cm.kz / kx) + ng(' lần; độ cao sóng phóng đại ', ' times; wave height exaggerated ') + Math.round(cm.kw * 1000 / cm.kz) + ng(' lần (so với độ sâu)', ' times (relative to depth)');
  return null;
}

function drawVillage(c, X, Xi, Ye, ground, kx, shake, t, wdepth) {
  const hw = clamp(0.24 * kx, 9, 56), sp = Math.max(0.4 * kx, hw * 1.3);
  for (let i = 0; i < 5; i++) {
    const px = X(180.35) + i * sp; if (px < -60 || px > W + 60) continue; const x = Xi(px); const gyy = Ye(ground(x)); const d = wdepth(x); const tilt = clamp((d - 2) * 0.035, 0, 0.25);
    const ox = shake ? shake * Math.sin(t * 55 + i * 1.7) : 0; c.save(); c.translate(px + ox, gyy + 1); c.rotate(-tilt);
    c.fillStyle = '#F3E8D3'; c.strokeStyle = '#7a5b3a'; c.lineWidth = Math.max(1, hw / 22); c.fillRect(-hw / 2, -hw * 0.72, hw, hw * 0.72); c.strokeRect(-hw / 2, -hw * 0.72, hw, hw * 0.72);
    c.fillStyle = '#C8553D'; c.beginPath(); c.moveTo(-hw * 0.62, -hw * 0.7); c.lineTo(0, -hw * 1.22); c.lineTo(hw * 0.62, -hw * 0.7); c.closePath(); c.fill();
    c.fillStyle = '#6b4a2b'; c.fillRect(-hw * 0.12, -hw * 0.38, hw * 0.24, hw * 0.38); c.restore();
  }
  const tz = clamp(0.3 * kx, 10, 64);
  for (const x of [182.72, 183.12, 183.52, 193, 196.5, 200, 203.5, 207, 211]) {
    const px = X(x); if (px < -80 || px > W + 80) continue; const gyy = Ye(ground(x)); const ox = shake ? shake * 0.7 * Math.sin(t * 50 + x) : 0;
    c.fillStyle = '#6E4B2C'; c.fillRect(px - tz * 0.08 + ox * 0.3, gyy - tz * 0.7, tz * 0.16, tz * 0.72); c.fillStyle = '#5E9E4A'; c.beginPath(); c.arc(px + ox, gyy - tz * 0.85, tz * 0.42, 0, 7); c.fill(); c.fillStyle = '#78B55E'; c.beginPath(); c.arc(px + ox - tz * 0.12, gyy - tz * 0.98, tz * 0.2, 0, 7); c.fill();
  }
}
function drawBoat(c, x, y, ang, s, a) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.strokeStyle = C.ink; c.lineWidth = 1.5 / s * 1.4; c.beginPath(); c.moveTo(-18, -6); c.lineTo(18, -6); c.lineTo(12, 3); c.lineTo(-13, 3); c.closePath(); c.fillStyle = C.orange; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0, -6); c.lineTo(0, -30); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(1, -29); c.lineTo(15, -9); c.lineTo(1, -9); c.closePath(); c.fill(); c.stroke(); c.restore();
}
function drawFish(c) { c.fillStyle = '#8FA6BF'; c.strokeStyle = '#3b4f66'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, 0, 15, 6, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(13, 0); c.lineTo(22, -6); c.lineTo(22, 6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#000'; c.beginPath(); c.arc(-9, -1.5, 1.6, 0, 7); c.fill(); }
function drawStress(c, x, y, w, h, v, a, t) {
  c.save(); c.globalAlpha = a;
  if (dayDu()) { c.font = F(30, 700); const tw = c.measureText(ng('Ứng suất', 'Stress')).width; rrect(c, x + w - tw - 24 + 4, y - 50, tw + 24, 42, 10); c.fillStyle = 'rgba(255,255,255,.94)'; c.fill(); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(ng('Ứng suất', 'Stress'), x + w - tw - 12 + 4, y - 18); }
  rrect(c, x - 6, y - 6, w + 12, h + 12, 12); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#B9C8DB'; c.lineWidth = 2; c.stroke();
  const g = c.createLinearGradient(0, y + h, 0, y); g.addColorStop(0, '#3FA9F5'); g.addColorStop(0.5, '#F2C230'); g.addColorStop(1, C.red);
  const fh = h * clamp(v, 0, 1); rrect(c, x, y + h - fh, w, Math.max(fh, 0.1), 8); c.fillStyle = g; c.fill();
  // nháy viền khi ứng suất đầy: tắt khi giảm chuyển động (S-14)
  if (v > 0.97 && t < 56 && !ST.giam) { const fl = 0.5 + 0.5 * Math.sin(t * 14); c.globalAlpha = a * fl; c.strokeStyle = C.red; c.lineWidth = 6; rrect(c, x - 8, y - 8, w + 16, h + 16, 14); c.stroke(); }
  c.restore();
}
function drawRuler(c, x, y, w, h, v, a) {
  c.save(); c.globalAlpha = a; rrect(c, x, y, w, h, 14); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#B9C8DB'; c.lineWidth = 1.5; c.stroke();
  const cx = x + w / 2, y0 = y + 70, L = w - 90, bend = v * 44; c.lineCap = 'round';
  c.strokeStyle = '#F2C230'; c.lineWidth = 16; c.beginPath(); c.moveTo(cx - L / 2, y0); c.quadraticCurveTo(cx, y0 + bend * 2, cx + L / 2, y0); c.stroke();
  c.strokeStyle = '#8a6d10'; c.lineWidth = 1.5; for (let k = 1; k < 12; k++) { const u = k / 12, px = cx - L / 2 + L * u, py = y0 + bend * 2 * 2 * u * (1 - u); c.beginPath(); c.moveTo(px, py - 6); c.lineTo(px, py + (k % 3 ? 0 : 6)); c.stroke(); }
  c.fillStyle = C.slate; c.fillRect(cx - L / 2 - 22, y0 - 22, 18, 44); c.fillRect(cx + L / 2 + 4, y0 - 22, 18, 44);
  if (v > 0.05) { arrow(c, cx - L / 2 - 44, y0, cx - L / 2 - 26, y0, C.ink, 3, 12); arrow(c, cx + L / 2 + 44, y0, cx + L / 2 + 26, y0, C.ink, 3, 12); }
  if (dayDu()) { const L2 = layout(c, ng('Như thước nhựa bị ép cong dần', 'Like a plastic ruler slowly bent'), w - 30, 30, 600); drawLines(c, L2, cx, y + h - 16 - L2.lines.length * 36, 30, 600, C.ink, 36, 'center'); }
  c.restore();
}
function drawTable(c, x, y, hCrest, a) {
  if (a <= 0 || !dayDu()) return; c.save(); c.globalAlpha = a; const w = 840;
  let best = 0, bd = 1e9; TABLE.forEach((r, i) => { const d = Math.abs(Math.log(r[0]) - Math.log(Math.max(hCrest, 5))); if (d < bd) { bd = d; best = i; } });
  const rows = TABLE.map((r) => { const L = layout(c, r[1] || '—', 400, 30, 400); return { r, L, h: Math.max(46, L.lines.length * 36 + 10) }; });
  const f1 = layout(c, CHU_KY, w - 36, 30, 400);
  const f2 = layout(c, GREEN, w - 36, 30, 400);
  const hh = 56 + rows.reduce((s, r) => s + r.h, 0) + 20 + f1.lines.length * 37 + 12 + f2.lines.length * 37 + 22;
  c.shadowColor = 'rgba(10,30,60,.22)'; c.shadowBlur = 18; c.shadowOffsetY = 5; rrect(c, x, y, w, hh, 14); c.fillStyle = '#fff'; c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; c.strokeStyle = '#B9C8DB'; c.lineWidth = 1.5; c.stroke();
  c.save(); rrect(c, x, y, w, hh, 14); c.clip(); c.fillStyle = C.navy; c.fillRect(x, y, w, 52); c.restore();
  c.font = F(32, 700); c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText(ng('Độ sâu h', 'Depth h'), x + 176, y + 38); c.fillText('c = √(g·h)', x + 390, y + 38); c.textAlign = 'left'; c.fillText(ng('So sánh', 'Comparison'), x + 412, y + 38);
  let yy = y + 56;
  rows.forEach((o, i) => {
    if (i === best) { c.fillStyle = 'rgba(240,120,0,.16)'; c.fillRect(x + 4, yy, w - 8, o.h); }
    c.font = F(32, 700); c.fillStyle = i === best ? '#B45500' : C.ink; c.textAlign = 'right'; c.fillText(vn(o.r[0]) + ' m', x + 176, yy + 34); c.fillText(vn(Math.sqrt(9.81 * o.r[0]) * 3.6) + ' km/h', x + 390, yy + 34); c.textAlign = 'left';
    drawLines(c, o.L, x + 412, yy + 6, 30, 400, o.r[1] ? C.ink : '#6B7A8E', 36); yy += o.h;
    c.strokeStyle = '#E3EAF2'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 12, yy); c.lineTo(x + w - 12, yy); c.stroke();
  });
  yy += 16; drawLines(c, f1, x + 18, yy, 30, 400, C.ink, 37, 'left', '#B45500'); yy += f1.lines.length * 37 + 12; drawLines(c, f2, x + 18, yy, 30, 400, C.ink, 37, 'left', '#B45500');
  c.restore();
}
