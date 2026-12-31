// Sóng vào bờ: biến dạng và sóng vỡ (Hải dương học đại cương · Chương Sóng biển).
// Ghép từ _nguon/bien_dang_song_vo.html vào bộ khung chung. Mọi hình là hàm thuần của t, cảnh,
// giá trị điều khiển và mức nhãn (docs/STANDARDS.md mục 2). Vật lý giữ nguyên trong vatly.js.
import { TAU2, kep, lerp, BO, XW0, XW1, NXG, CHI_SO_VO, XI_TRAN, XI_DANG, TAU_B, groundAt, build, samp, prof, hNuocNong } from './vatly.js';

/* ===================== HẰNG SỐ VÀ KỊCH BẢN ===================== */
const W = 1440, HS = 1080;
const FONT = '"Be Vietnam Pro","Segoe UI",Arial,sans-serif';
// Bản tiếng Anh (noidung/bien-dang-song-vo-en.json, "ngonNgu": "en") dùng chung mã này: ng(vi, en) chọn chuỗi theo ngôn ngữ.
const LA_EN = (window.HMO_NOIDUNG || {}).ngonNgu === 'en';
const ng = (vi, en) => (LA_EN ? en : vi);
const C = { navy: '#0A2E5C', ocean: '#1B4E8F', sky: '#60C0F0', orange: '#F07800', camDam: '#B45500', ink: '#0F1E3A', slate: '#546E8F', red: '#D7263D', nau: '#6E4A18' };
const NEN = '#F4F8FC';
const Y_DAY = 950;                         // dải đáy: chỉ nội dung hiện suốt cảnh

// Thứ tự cảnh và mốc thời gian (giây hoạt hình). S-07: phần có giờ = 234 s.
const CANH = ['nuoc-sau', 'cham-day', 'h-l-c', 'vi-sao-vo', 'ba-kieu-vo', 'vung-sat-bo', 'thu-nghiem'];
const TEN = ng(['Sóng ở nước sâu', 'Sóng chạm đáy', 'H, L, c thay đổi thế nào?', 'Vì sao sóng vỡ?', 'Ba kiểu sóng vỡ', 'Vùng sóng đổ và vùng sóng vỗ', 'Thử nghiệm'],
  ['Waves in deep water', 'Waves feel the bottom', 'How H, L and c change', 'Why waves break', 'Three types of breakers', 'Surf zone and swash zone', 'Experiment']);
const MOC = [[0, 20], [20, 40], [40, 100], [100, 184], [184, 214], [214, 234]];
const THOI_LUONG = 234, LAP_THU = 8;

// Ánh xạ t → τ (giây thực). S-15: mọi mốc nằm ở đây.
const TAU = {
  c3: { t0: 40, t1: 100, tau0: 40, tau1: TAU_B },   // cảnh 3: sóng cam tới điểm vỡ đúng cuối cảnh (nhanh 2,1 lần)
  c4: { giu1: 158, giu2: 180, cham: 4, camDung: 169 }, // cảnh 4: dừng hình tại điểm vỡ tới t = 158, chậm 4 lần tới 180, rồi dừng
  c5: 184,                                          // từ cảnh 5: thời gian thật
};
const TOC3 = (TAU.c3.tau1 - TAU.c3.tau0) / (TAU.c3.t1 - TAU.c3.t0);
const TAU_C5 = TAU_B + (TAU.c4.giu2 - TAU.c4.giu1) / TAU.c4.cham + (MOC[3][1] - TAU.c4.giu2);
function tauCua(t, i) {
  if (i <= 1) return t;
  if (i === 2) return TAU.c3.tau0 + (t - TAU.c3.t0) * TOC3;
  if (i === 3) return TAU_B + kep(t - TAU.c4.giu1, 0, TAU.c4.giu2 - TAU.c4.giu1) / TAU.c4.cham;
  if (i <= 5) return TAU_C5 + (t - TAU.c5);
  return 200 + t * DK.T / LAP_THU;                 // cảnh 7: vòng lặp 8 s đúng một chu kỳ T
}

// Kịch bản chữ: [bắt đầu, kết thúc] theo t của cảnh. Hai chú thích cùng chỗ không bao giờ trùng giờ.
const KB = {
  c1a: { tu: 3, den: 11, text: ng('Hạt nước chỉ *quay tròn tại chỗ*: sóng truyền năng lượng, không mang nước đi.', 'Water particles only *circle in place*: the wave carries energy, not water.') },
  c1b: { tu: 11.4, den: 20, text: ng('Ở độ sâu L/2, chuyển động chỉ còn *dưới 1/10* so với mặt.', 'At depth L/2, the motion is *under 1/10* of that at the surface.') },     // S-04
  c2: { tu: 26, den: 40, text: ng('Đáy cản chuyển động của nước → *sóng chậm lại*, bắt đầu biến dạng.', 'The bottom drags on the water → *the wave slows* and deforms.') }, // S-01
  dai2: { tu: 21, den: 40 }, quyDao2: { tu: 22.5, den: 40 }, congThuc: { tu: 0.5, den: 40 },
  c3a: { tu: 41.5, den: 52, text: ng('Chu kỳ *KHÔNG ĐỔI*. c = L/T: L ngắn lại thì c giảm.', 'The period *STAYS THE SAME*. c = L/T: shorter L, lower c.') },
  c3b: { tu: 60, den: 71 },
  c3d: { tu: 74, den: 83, text: ng('Như dòng ô tô từ cao tốc vào đường làng: xe chậm lại thì *dồn sát nhau*.', 'Like cars leaving a highway for a village road: slower cars *bunch up*.') },
  c3e: { tu: 83.4, den: 99, text: ng('Sóng chậm lại → năng lượng dồn lại → *sóng cao lên*.', 'The wave slows → energy piles up → *the wave grows*.') },
  c3c: { tu: 88, den: 99 },
  demDinh: { tu: 41, den: 100 }, vachVo: { tu: 91, den: 93 },
  r1: 101, r2: 118, r3: 135,
  hop1: { tu: 101, den: 118 }, muiTen2: { tu: 118, den: 135 }, thuoc3: { tu: 135, den: 160 },
  c4a: { tu: 118.6, den: 135, text: ng('Đỉnh nhanh hơn chân khoảng 50% → *mặt trước dựng đứng*.', 'The crest outruns the trough by about 50% → *the front steepens*.') },
  c4b: { tu: 160, den: 176, text: ng('Nước ở đỉnh chạy nhanh hơn chính con sóng → *đổ nhào*.', 'Water at the crest outruns the wave itself → *it topples over*.') },
  boLanLuot: [184, 194, 204],
  c5a: { tu: 186, den: 199, text: ng('Bờ càng dốc, sóng vỡ *càng gần bờ* và *càng mạnh*.', 'Steeper beach: waves break *closer to shore* and *harder*.') },
  c5b: { tu: 199.4, den: 214 },
  c6a: { tu: 216, den: 224.5, text: ng('Sau khi vỡ, nước mới *thực sự chảy vào bờ*…', 'Only after breaking does water *really flow shoreward*…') },
  c6b: { tu: 225, den: 234, text: ng('…tạo dòng chảy ven bờ và *vận chuyển bùn cát*.', '…driving longshore currents and *sediment transport*.') },
  c7: { text: ng('Sóng lừng chu kỳ dài vỡ ở chỗ *sâu hơn hay nông hơn*? Thử kéo T lên 12 s.', 'Do long-period swells break in *deeper or shallower* water? Set T to 12 s.') },
};

const KIEU = ng({
  spill: ['VỠ TRÀN', 'bọt tràn dần trên đỉnh · bãi tắm thoải'],
  plunge: ['VỠ CUỘN', 'đỉnh cuộn thành ống, đổ ập · lướt ván'],
  surge: ['VỠ DÂNG', 'không đổ, dâng lên bờ rồi rút · kè đá'],
}, {
  spill: ['SPILLING', 'crest spills foam · gentle beaches'],
  plunge: ['PLUNGING', 'crest curls over and crashes · surfing'],
  surge: ['SURGING', 'surges up and back · rock revetments'],
});
const NGUON = ng([
  'Không theo tỉ lệ (hình trên): độ sâu phóng đại 6 lần, độ cao sóng phóng đại 18 lần. Kính lúp: tỉ lệ thật 1:1.',
  'Nguồn: lý thuyết sóng tuyến tính; tiêu chuẩn vỡ McCowan (1894); phân loại sóng vỡ theo số Iribarren, Battjes (1974).',
], [
  'Not to scale (top panel): depth exaggerated 6 times, wave height 18 times. Magnifier: true scale 1:1.',
  'Sources: linear wave theory; breaking criterion of McCowan (1894); breaker types by Iribarren number, Battjes (1974).',
]);
const NGUON3 = ng('Sóng mẫu: H₀ = 1,5 m, T = 8 s. Chỉ số vỡ 0,78 dùng chung cho mọi độ dốc bờ (giản lược).',
  'Example wave: H₀ = 1.5 m, T = 8 s. One breaker index, 0.78, is used for every beach slope (simplified).');
const NGUON3_THU = ng('Mỗi vòng lặp 8 s chiếu đúng một chu kỳ T. Chỉ số vỡ 0,78 dùng chung cho mọi độ dốc bờ (giản lược).',
  'Each 8 s loop shows exactly one period T. One breaker index, 0.78, is used for every beach slope (simplified).');

/* ===================== TRẠNG THÁI NGOÀI t ===================== */
let cv, ctx, dpr = 1, giam = false, mucNhan = 'day-du';
const DK = { bo: 0, bo5: 'lan-luot', H0: 1.5, T: 8 };
let SH = null, EXPS = null;

// Trạng thái của khung đang vẽ: tính lại ở đầu mỗi lần ve, chỉ từ t, cảnh và điều khiển
let MX = null, TAUv = 0, ICANH = 0, TT = 0, xCamDung = 0;

/* ===================== TIỆN ÍCH ===================== */
const ease = (u) => { u = kep(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const prog = (t, a, b) => kep((t - a) / (b - a), 0, 1);
const ep = (t, a, b) => ease(prog(t, a, b));
const fadeA = (t, t0, t1, d = 0.4) => (t < t0 || t > t1) ? 0 : Math.min(1, (t - t0) / d, (t1 - t) / d);
const cua = (w) => fadeA(TT, w.tu, w.den);
const NB = '\u00A0';
// Số: tiếng Việt dùng dấu phẩy thập phân, dấu chấm hàng nghìn; tiếng Anh ngược lại
const vn = (x, d = 0) => { const s = x.toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, LA_EN ? ',' : '.'); return s.join(LA_EN ? '.' : ','); };
const F = (sz, w, it) => `${it ? 'italic ' : ''}${w || 400} ${sz}px ${FONT}`;
const coChu = () => mucNhan !== 'tat';
const dayDu = () => mucNhan === 'day-du';

function tokens(text) {
  const out = []; let bold = false;
  for (const part of text.split('*')) {
    if (part.length) for (const w of part.split(/( +)/)) { if (w === '') continue; out.push({ w, b: bold, sp: /^ +$/.test(w) }); }
    bold = !bold;
  }
  return out;
}
function layout(c, text, maxW, sz, wt) {
  const tk = tokens(text); const lines = []; let line = [], lw = 0; const words = []; let cur = null;
  for (const t of tk) {
    c.font = F(sz, t.b ? 700 : wt); const w = c.measureText(t.w).width; const o = { ...t, wd: w };
    if (t.sp) { words.push({ sp: true, toks: [o], w }); cur = null; } else { if (!cur) { cur = { sp: false, toks: [], w: 0 }; words.push(cur); } cur.toks.push(o); cur.w += w; }
  }
  for (const wd of words) {
    if (wd.sp) { if (line.length) { line.push(...wd.toks); lw += wd.w; } continue; }
    if (lw + wd.w > maxW && line.length) { while (line.length && line[line.length - 1].sp) lw -= line.pop().wd; lines.push({ toks: line, w: lw }); line = []; lw = 0; }
    line.push(...wd.toks); lw += wd.w;
  }
  while (line.length && line[line.length - 1].sp) lw -= line.pop().wd;
  if (line.length) lines.push({ toks: line, w: lw });
  return { lines, w: Math.max(0, ...lines.map((l) => l.w)) };
}
function drawLines(c, L, x, y, sz, wt, color, lh, boldColor) {
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  L.lines.forEach((ln, i) => {
    let xx = x; const yy = y + sz * 0.9 + i * lh;
    for (const t of ln.toks) { if (!t.sp) { c.font = F(sz, t.b ? 700 : wt); c.fillStyle = t.b && boldColor ? boldColor : color; c.fillText(t.w, xx, yy); } xx += t.wd; }
  });
}
function rrect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
// Chữ đặt thẳng lên hình (không khung): viền màu nền dày 8 px (4 px mỗi phía) trước khi tô chữ
function chuVien(c, text, x, y, sz, wt, color, align, vien) {
  c.font = F(sz, wt); c.textAlign = align || 'left'; c.textBaseline = 'alphabetic';
  c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = vien || 'rgba(255,255,255,0.95)'; c.strokeText(text, x, y);
  c.fillStyle = color; c.fillText(text, x, y); c.textAlign = 'left';
}
// Chú thích (≥ 36 px, ≤ 2 dòng), khung trắng
function chuThich(c, o, a) {
  if (a <= 0.001 || !dayDu()) return;
  const sz = 36, lh = 45, pad = 16;
  const L = layout(c, o.text, (o.w || 660) - pad * 2, sz, 400);
  const bw = Math.min(o.w || 660, L.w + pad * 2 + 2), bh = L.lines.length * lh + pad * 2 - (lh - sz) + 6;
  const bx = o.x, by = o.y;
  c.save(); c.globalAlpha *= a;
  if (o.anchor) {
    const [ax, ay] = o.anchor; const cx = kep(ax, bx + 16, bx + bw - 16), cy = ay < by ? by : ay > by + bh ? by + bh : by + bh / 2;
    c.strokeStyle = C.ink; c.lineWidth = 2.2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(ax, ay); c.stroke();
    c.fillStyle = C.ink; c.beginPath(); c.arc(ax, ay, 5, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  }
  rrect(c, bx, by + 5, bw, bh, 14); c.fillStyle = 'rgba(10,30,60,.12)'; c.fill();
  rrect(c, bx, by, bw, bh, 14); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#B9C8DB'; c.stroke();
  drawLines(c, L, bx + pad, by + pad, sz, 400, C.ink, lh, C.camDam);
  c.restore();
}
// Nhãn trên hình (≥ 30 px) có nền
function nhan(c, text, x, y, a, o = {}) {
  if (a <= 0.001 || !coChu()) return null;
  if (!o.toiGian && !dayDu()) return null;
  const sz = o.sz || 30, lh = Math.round(sz * 1.2), px = 10, py = 5;
  const L = layout(c, text, o.w || 900, sz, o.wt || 600);
  const bw = L.w + px * 2, bh = L.lines.length * lh - (lh - sz) + py * 2 + 8;
  let bx = o.align === 'right' ? x - bw : o.align === 'left' ? x : x - bw / 2;
  const by = o.valign === 'bottom' ? y - bh : o.valign === 'middle' ? y - bh / 2 : y;
  if (o.maxX !== undefined) bx = Math.min(bx, o.maxX - bw);
  if (o.minX !== undefined) bx = Math.max(bx, o.minX);
  c.save(); c.globalAlpha *= a;
  if (o.anchor) {
    c.strokeStyle = o.lc || 'rgba(15,30,58,.85)'; c.lineWidth = 2; c.beginPath();
    const [ax, ay] = o.anchor; const sx = kep(ax, bx + 8, bx + bw - 8), sy = ay > by + bh ? by + bh : ay < by ? by : by + bh / 2;
    c.moveTo(sx, sy); c.lineTo(ax, ay); c.stroke(); c.fillStyle = o.lc || C.ink; c.beginPath(); c.arc(ax, ay, 4, 0, 7); c.fill();
  }
  rrect(c, bx, by, bw, bh, 9); c.fillStyle = o.bg || 'rgba(255,255,255,.94)'; c.fill();
  if (o.border) { c.strokeStyle = o.border; c.lineWidth = 2; c.stroke(); }
  drawLines(c, L, bx + px, by + py + 2, sz, o.wt || 600, o.color || C.ink, lh, o.boldColor || C.camDam);
  c.restore();
  return { x0: bx, y0: by, x1: bx + bw, y1: by + bh };
}
function arrow(c, x1, y1, x2, y2, col, lw, head) {
  head = head || lw * 3.2; const a = Math.atan2(y2 - y1, x2 - x1);
  c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * head * 0.8, y2 - Math.sin(a) * head * 0.8); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.42) * head, y2 - Math.sin(a - 0.42) * head);
  c.lineTo(x2 - Math.cos(a + 0.42) * head, y2 - Math.sin(a + 0.42) * head); c.closePath(); c.fill();
}
function fmtClock(s) { s = Math.max(0, Math.floor(s)); const m = Math.floor(s / 60), r = s % 60; return m ? m + ng(' phút ', ' min ') + String(r).padStart(2, '0') + ' s' : r + ' s'; }

/* ===================== TRỘN BỜ (chỉ theo t và điều khiển) ===================== */
function tronBo(t, i) {
  if (i <= 3) return { set: SH, a: 0, b: 0, u: 1 };
  if (i === 4) {
    if (DK.bo5 !== 'lan-luot') { const k = +DK.bo5; return { set: SH, a: k, b: k, u: 1 }; }
    const [m0, m1, m2] = KB.boLanLuot;
    const k = t < m1 ? 0 : t < m2 ? 1 : 2, kt = [m0, m1, m2][k];
    return k === 0 ? { set: SH, a: 0, b: 0, u: 1 } : { set: SH, a: k - 1, b: k, u: ep(t, kt, kt + 1) };
  }
  if (i === 5) return { set: SH, a: DK.bo, b: DK.bo, u: 1 };
  return { set: EXPS, a: DK.bo, b: DK.bo, u: 1 };
}
function mixArr(name, x) { const A = MX.set[MX.a], B = MX.set[MX.b]; const vb = samp(B[name], x); return MX.u >= 1 ? vb : lerp(samp(A[name], x), vb, MX.u); }
function mixS(name) { const A = MX.set[MX.a], B = MX.set[MX.b]; return lerp(A[name], B[name], MX.u); }
const mixKieu = () => MX.set[MX.u < 0.5 ? MX.a : MX.b].kieu;     // S-03: kiểu vỡ vẽ ra lấy từ ξ₀ như bảng
const ground = (x) => lerp(groundAt(x, MX.set[MX.a].m), groundAt(x, MX.set[MX.b].m), MX.u);
const omega = () => MX.set[MX.b].w;
const psiAt = (x) => mixArr('th', x) - omega() * TAUv;
function etaAt(x) { const a = 0.5 * mixArr('Hf', x); if (a <= 0) return 0; return a * prof(psiAt(x), mixArr('s', x), mixArr('r', x)); }
function crestX(n, tau = TAUv) {
  const target = omega() * tau + TAU2 * n; let lo = XW0, hi = XW1;
  if (mixArr('th', lo) > target) return XW0 - 1; if (mixArr('th', hi) < target) return XW1 + 1;
  for (let i = 0; i < 34; i++) { const mid = (lo + hi) / 2; if (mixArr('th', mid) < target) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
function crestsIn(x0, x1) {
  const w = omega() * TAUv; const n0 = Math.ceil((mixArr('th', x0) - w) / TAU2), n1 = Math.floor((mixArr('th', Math.min(x1, mixS('xs'))) - w) / TAU2);
  const out = []; for (let n = n0; n <= n1; n++) { const x = crestX(n); if (x >= x0 && x <= x1) out.push({ n, x }); }
  return out;
}
function swashX() {
  const xs = mixS('xs'), Rh = mixS('Rh'); const ps = psiAt(xs - 1.5); let f = (-ps / TAU2) % 1; if (f < 0) f += 1;
  const g = f < 0.3 ? lerp(-0.25, 1, ease(f / 0.3)) : lerp(1, -0.25, ease((f - 0.3) / 0.7)); return xs + Rh * g;
}
function orbit(x, z) {
  const h = Math.max(mixArr('h', x), 0.05), k = mixArr('k', x), a = 0.5 * mixArr('Hf', x); const sh = Math.sinh(k * h); const zz = Math.max(z + h, 0);
  const ax = a * Math.cosh(k * zz) / sh, az = a * Math.sinh(k * zz) / sh, ps = psiAt(x);
  return { X: -ax * Math.sin(ps), Z: az * Math.cos(ps), ax, az };
}
const xOrange = () => crestX(0);
function xForDepth(h) { const m = lerp(MX.set[MX.a].m, MX.set[MX.b].m, MX.u); return h >= 10 ? (50 - h) * 20 : 800 + (10 - h) * m; }

/* ===================== MẶT CẮT ===================== */
function mkView(r, xl, kx, ys, kz, kw) { return { r, xl, kx, ys, kz, kw, X: (x) => r.x + (x - xl) * kx, Xi: (px) => xl + (px - r.x) / kx, Yz: (m) => ys - m * kz, Yw: (e) => ys - e * kw, xr: xl + r.w / kx }; }
function drawSection(c, V, o) {
  const r = V.r; c.save(); rrect(c, r.x, r.y, r.w, r.h, o.radius || 0); c.clip();
  const sk = c.createLinearGradient(0, r.y, 0, V.ys); sk.addColorStop(0, '#E6F4FC'); sk.addColorStop(1, '#FFFFFF'); c.fillStyle = sk; c.fillRect(r.x, r.y, r.w, r.h);
  const xs = mixS('xs'), xsw = swashX(), step = 2;
  const pts = []; for (let px = r.x - 2; px <= r.x + r.w + 2; px += step) pts.push(V.Xi(px));
  const gyS = pts.map((x) => V.Yz(ground(x)));
  const wx = [], wy = []; const xEnd = Math.max(xsw, xs);
  for (const x of pts) {
    if (x > xEnd) break; const gy = V.Yz(ground(x)); let y;
    if (x <= xs) y = (xsw < xs && x > xsw) ? gy : Math.min(V.Yw(etaAt(x)), gy);
    else if (x < xsw) { const u = (x - xs) / Math.max(xsw - xs, 0.01); y = gy - Math.max(0.03, 0.25 * (1 - u) * (1 - u)) * V.kw; }
    else y = gy;
    wx.push(x); wy.push(y);
  }
  if (xEnd < V.xr + 2 && xEnd > V.xl) { wx.push(xEnd); wy.push(V.Yz(ground(xEnd))); }
  if (wx.length > 1) {
    c.beginPath(); wx.forEach((x, i) => (i ? c.lineTo(V.X(x), wy[i]) : c.moveTo(V.X(x), wy[i])));
    for (let i = wx.length - 1; i >= 0; i--) c.lineTo(V.X(wx[i]), V.Yz(ground(wx[i]))); c.closePath();
    const wg = c.createLinearGradient(0, V.ys - 20, 0, Math.max(V.ys + 40, V.Yz(-50))); wg.addColorStop(0, '#7FCFF4'); wg.addColorStop(0.35, '#3F86C8'); wg.addColorStop(1, C.ocean); c.fillStyle = wg; c.fill();
    if (o.bands) o.bands(c);
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = o.lw || 2; c.beginPath(); wx.forEach((x, i) => (i ? c.lineTo(V.X(x), wy[i]) : c.moveTo(V.X(x), wy[i]))); c.stroke();
  }
  c.beginPath(); c.moveTo(r.x - 4, r.y + r.h + 4); pts.forEach((x, i) => c.lineTo(V.X(x), gyS[i])); c.lineTo(r.x + r.w + 4, r.y + r.h + 4); c.closePath();
  const gg = c.createLinearGradient(0, V.ys - 40, 0, r.y + r.h); gg.addColorStop(0, '#EFDDB2'); gg.addColorStop(1, '#D6B97E'); c.fillStyle = gg; c.fill();
  c.strokeStyle = '#B99A62'; c.lineWidth = 1.5; c.beginPath(); pts.forEach((x, i) => (i ? c.lineTo(V.X(x), gyS[i]) : c.moveTo(V.X(x), gyS[i]))); c.stroke();
  const Rh = mixS('Rh'); c.strokeStyle = 'rgba(140,105,55,.55)'; c.lineWidth = o.wetW || 4; c.beginPath(); let st = false;
  for (const x of pts) { if (x < xs || x > xs + Rh) { st = false; continue; } const y = V.Yz(ground(x)) + 1; st ? c.lineTo(V.X(x), y) : c.moveTo(V.X(x), y); st = true; }
  c.stroke();
  // Bọt trên đỉnh đã vỡ. Khi đang chuyển bờ (cảnh 5, lần lượt) hoà hai kiểu vỡ theo u, không đổi kiểu trong một khung
  const xb = mixS('xb');
  const kieuA = MX.set[MX.a].kieu, kieuB = MX.set[MX.b].kieu;
  const lop = kieuA === kieuB || MX.u >= 1 ? [[kieuB, 1]] : [[kieuA, 1 - MX.u], [kieuB, MX.u]];
  for (const [ty, al] of lop) {
    if (ty === 'surge' || al <= 0.001) continue;
    c.save(); c.globalAlpha *= al;
    for (const cr of crestsIn(V.xl, V.xr)) { if (cr.x < xb || cr.x > xs) continue; const a = 0.5 * mixArr('Hf', cr.x); if (a < 0.02) continue; o.foam(c, V, cr.x, a, ty); }
    c.restore();
  }
  if (o.after) o.after(c);
  c.restore();
}
function foamPanel(c, V, x, a) {
  c.globalAlpha *= kep((x - mixS('xb')) / 3, 0, 1);
  const yc = V.Yw(a * 1.2), yt = V.Yw(-a); c.fillStyle = 'rgba(255,255,255,.92)';
  c.beginPath(); c.ellipse(V.X(x) + 2, (yc + yt) / 2, 4, Math.max(3, (yt - yc) / 2), 0, 0, 7); c.fill();
  for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(V.X(x) - 4 - k * 3, yc + 2 + k * 1.5, 2.2, 0, 7); c.fill(); }
}

/* ===================== BỐ CỤC ===================== */
const PR = { x: 20, y: 100, w: 1400, h: 448 };
const PKX = 1400 / (XW1 - XW0);
const PV = mkView(PR, XW0, PKX, 268, 6 * PKX, 18 * PKX);
const Y_DUOI = 560, CAO_DUOI = 380;          // khung dưới: kính lúp + bảng (kết thúc y = 940 < 950)
const TBR = { x: 740, y: Y_DUOI, w: 680, h: CAO_DUOI };
const Y_HANG1 = PR.y + 46;                   // hàng nhãn phía trên mặt nước của hình toàn cảnh

function bigness(t, i) {
  if (!dayDu()) return 1;                     // tối giản / tắt: kính lúp chiếm cả chiều ngang
  if (i <= 2 || i === 6) return 0;
  if (i === 3) return ep(t, MOC[3][0], MOC[3][0] + 1);
  return 1;
}
function camFor(i) {
  if (i <= 1) return 110;
  if (i === 2) return Math.max(xOrange(), 22);
  if (i === 3) return Math.min(xOrange(), xCamDung) + 3;
  if (i === 4) return mixS('xb') + 3;
  if (i === 5) return mixS('xs') + 1;
  return mixS('xb') + 2;
}
function magView(t, i) {
  const b = bigness(t, i), phong = i <= 2 || i === 6 ? 0 : b;   // độ phóng chỉ theo cảnh; chiều rộng theo mức nhãn
  const rong = dayDu() ? lerp(700, 1400, b) : 1400;
  const r = { x: 20, y: Y_DUOI, w: rong, h: CAO_DUOI };
  const kx = Math.exp(lerp(Math.log(700 / 60), Math.log(1400 / 30), phong)); const ys = r.y + lerp(122, 250, phong);
  let cx = camFor(i);
  if (i > 0 && i < 6) { const t0 = MOC[i][0]; const u = ep(t, t0, t0 + 3); if (u < 1) cx = lerp(camFor(i - 1), cx, u); }   // lia 3 s: vật trong kính lúp không trượt quá 40 px/khung
  const xl = cx - 0.55 * r.w / kx; return mkView(r, xl, kx, ys, kx, kx);
}

/* ===================== HÌNH TOÀN CẢNH ===================== */
function particles(c, V, cols, fr, alpha) {
  if (alpha <= 0) return; c.save(); c.globalAlpha *= alpha;
  for (const x of cols) {
    const h = mixArr('h', x); if (h <= 0.1) continue;
    for (const f of fr) {
      const z = -f * h; const o = orbit(x, z); const cx = V.X(x), cy = V.Yz(z);
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(cx, cy, Math.max(o.ax * V.kw, 0.5), Math.max(o.az * V.kw, 0.3), 0, 0, 7); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + o.X * V.kw, cy - o.Z * V.kw, 3.6, 0, 7); c.fill(); c.strokeStyle = 'rgba(10,46,92,.5)'; c.lineWidth = 1; c.stroke();
    }
  }
  c.restore();
}
function veToanCanh(c, t, i) {
  const V = PV;
  const bandA = i === 1 ? ep(t, KB.dai2.tu, KB.dai2.tu + 1.5) : 0;
  const x5 = xForDepth(5), xs = mixS('xs'), xb = mixS('xb'), xn = xForDepth(hNN);
  drawSection(c, V, {
    foam: foamPanel, radius: 12,
    bands: bandA > 0 ? (cc) => { cc.save(); cc.globalAlpha = bandA; cc.fillStyle = 'rgba(10,46,92,.28)'; cc.fillRect(V.X(XW0), V.ys - 40, V.X(0) - V.X(XW0), 400); cc.fillStyle = 'rgba(255,255,255,.28)'; cc.fillRect(V.X(x5), V.ys - 40, V.X(xs) - V.X(x5), 400); cc.restore(); } : null,
    after: (cc) => {
      const fr = [0.03, 0.19, 0.35, 0.51, 0.67, 0.83];
      if (i === 0) particles(cc, V, [30, 50, 70, 90, 110], fr, ep(t, 1, 2));
      if (i === 1) {
        const x3 = xForDepth(3.5); const sp = Math.max(2.5, (xs - x3) / 6); const a = ep(t, 21, 22.5);
        particles(cc, V, [30, 50, 70, 90, 110], fr, 1);
        particles(cc, V, [600, 618, 636, 654, 672], fr, a);
        particles(cc, V, [x3 - 2 * sp, x3 - sp, x3, x3 + sp, x3 + 2 * sp], fr, a);
        // Mốc nước nông thật sự h = L/20 (S-02)
        if (bandA > 0) { cc.save(); cc.globalAlpha = bandA; cc.setLineDash([6, 5]); cc.strokeStyle = '#fff'; cc.lineWidth = 2; cc.beginPath(); cc.moveTo(V.X(xn), V.ys - 30); cc.lineTo(V.X(xn), V.Yz(ground(xn))); cc.stroke(); cc.setLineDash([]); cc.restore(); }
      }
      // Vạch điểm vỡ
      const bA = i >= 3 ? 1 : i === 2 ? ep(t, KB.vachVo.tu, KB.vachVo.den) : 0;
      if (bA > 0) { cc.save(); cc.globalAlpha = bA; cc.setLineDash([7, 6]); cc.strokeStyle = C.red; cc.lineWidth = 2.5; cc.beginPath(); cc.moveTo(V.X(xb), V.ys - 48); cc.lineTo(V.X(xb), V.Yz(ground(xb))); cc.stroke(); cc.setLineDash([]); cc.restore(); }
      // Sóng cam
      if (i === 2 || i === 3) {
        const xo = xOrange();
        if (xo > XW0 && xo < xs && TAUv < 170) {
          const oa = TAUv > 168 ? 1 - prog(TAUv, 168, 170) : 1; cc.save(); cc.globalAlpha = oa;
          if (!giam) for (let k = 8; k >= 1; k--) { // vệt cam trang trí (S-13: tắt khi giảm chuyển động)
            const xp = crestX(0, TAUv - k * 0.35); const yp = V.Yw(etaAt(xp)); cc.fillStyle = `rgba(240,120,0,${0.35 * (1 - k / 9)})`; cc.beginPath(); cc.arc(V.X(xp), yp, 3, 0, 7); cc.fill();
          }
          cc.strokeStyle = 'rgba(240,120,0,.55)'; cc.lineWidth = 1.5; cc.beginPath(); cc.moveTo(V.X(xo), V.Yw(etaAt(xo))); cc.lineTo(V.X(xo), V.Yz(ground(xo))); cc.stroke();
          cc.fillStyle = C.orange; cc.strokeStyle = '#fff'; cc.lineWidth = 2; cc.beginPath(); cc.arc(V.X(xo), V.Yw(etaAt(xo)), 7, 0, 7); cc.fill(); cc.stroke(); cc.restore();
        }
      }
      if (i === 2) { const cA = cua(KB.demDinh); if (cA > 0) for (const [xx, hh] of [[0, 50], [x5, 5]]) mayDem(cc, V, xx, hh, cA, 'vach'); }
    },
  });
  if (!coChu()) return;
  // Trục độ sâu (cảnh 6 đổi thành dải vùng)
  // Cảnh 6: dải vùng thay cho trục độ sâu (không hoà hai bộ chữ)
  const zA = i === 5 ? ep(t, MOC[5][0], MOC[5][0] + 0.6) : 0;
  if (dayDu() && i !== 5) {
    c.save();
    const tuX = i === 3 ? 760 : 0;            // cảnh 4: ba hộp lý do chiếm nửa trái
    if (!tuX) chuVien(c, ng('Độ sâu:', 'Depth:'), V.r.x + 10, V.r.y + 34, 30, 600, C.slate);
    let lastPx = -1e9;
    for (const h of [50, 20, 10, 5, 2]) {
      if (h < 10 && i === 4) continue;      // cảnh 5 đổi bờ lần lượt: chỉ ghi các độ sâu trên dốc cố định 1:20
      const px = V.X(xForDepth(h)); if (px - lastPx < 96 || px < tuX) continue; lastPx = px;
      c.strokeStyle = 'rgba(84,110,143,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px, V.r.y + 40); c.lineTo(px, V.r.y + 48); c.stroke();
      chuVien(c, vn(h) + ' m', Math.max(px, V.r.x + 190), V.r.y + 34, 30, 700, C.ink, 'center');
    }
    c.restore();
  }
  if (zA > 0 && dayDu()) zoneBar(c, V, zA);
  if (i === 2 && dayDu()) { const cA = cua(KB.demDinh); if (cA > 0) for (const [xx, hh] of [[0, 50], [x5, 5]]) mayDem(c, V, xx, hh, cA, 'hop'); }
  if (bandA > 0) {
    // S-02: dải thứ ba là "GẦN BỜ"; ngưỡng nước nông thật sự tính theo L tại chỗ
    const y1 = V.ys + 34, y2 = y1 + 54, x3 = xForDepth(3.5);
    nhan(c, ng('NƯỚC SÂU', 'DEEP WATER'), V.X(-70), y1, bandA, { bg: 'rgba(10,46,92,.9)', color: '#fff', minX: 24 });
    nhan(c, 'h > L₀/2 = 50 m', 24, y2, bandA, { wt: 400, align: 'left' });
    nhan(c, ng('TRUNG GIAN', 'INTERMEDIATE'), V.X(380), y1, bandA);
    nhan(c, ng('GẦN BỜ', 'NEARSHORE'), V.r.x + V.r.w - 6, y1, bandA, { align: 'right' });
    nhan(c, ng('nước nông thật sự: h < L/20 ≈ ', 'true shallow water: h < L/20 ≈ ') + vn(hNN, 1) + ' m', V.r.x + V.r.w - 6, y2, bandA, { wt: 400, align: 'right', anchor: [V.X(xn), V.Yz(ground(xn)) - 2] });
  }
  if (i === 1) {
    const oA = cua(KB.quyDao2), x3 = xForDepth(3.5);
    if (oA > 0) {
      nhan(c, ng('tròn', 'circles'), V.X(70), V.ys + 228, oA);
      nhan(c, ng('elip dẹt', 'flat ellipses'), V.X(600) - 14, V.ys + 132, oA, { align: 'right' });
      nhan(c, ng('sát đáy: tới – lui', 'at the bottom: to and fro'), V.X(x3) - 12, V.Yz(ground(x3)) + 14, oA, { align: 'right' });
    }
  }
  if (i <= 1) {
    const L0 = SH[0].L0, c0 = SH[0].c0;
    const fA = fadeA(t, KB.congThuc.tu, KB.congThuc.den);
    if (fA > 0) nhan(c, 'L₀ = g·T²/2π = ' + vn(9.81, 2) + ' × 8² / ' + vn(6.28, 2) + ' = *' + vn(L0, 1) + ' m*   c₀ = ' + vn(c0, 1) + ' m/s', V.r.x + 190, Y_HANG1 + 4, fA, { align: 'left', w: 1100 });
  }
  if (i === 4 || i === 6) nhan(c, ng('Đường sóng vỡ', 'Breaker line'), V.X(xb) - 10, Y_HANG1 + 2, 1, { align: 'right', color: C.red, minX: 24 });
}
// Máy đếm đỉnh sóng (cảnh 3). 'vach': nét dọc trong hình; 'hop': hộp chữ
function mayDem(c, V, x, h, a, phan) {
  const w = omega() * TAUv - mixArr('th', x), w40 = omega() * TAU.c3.tau0 - mixArr('th', x);
  const n = Math.max(0, Math.floor(w / TAU2) - Math.floor(w40 / TAU2)); let f = (w / TAU2) % 1; if (f < 0) f += 1;
  // Đèn báo đỉnh đi qua: sáng lên và tắt dần liên tục theo pha (không bật/tắt trong một khung)
  const fl = n > 0 ? Math.max(0, 1 - Math.min(f, 1 - f) / 0.05) : 0;
  const px = V.X(x), bw = 324, bh = 88, bx = kep(px - bw / 2, V.r.x + 6, V.r.x + V.r.w - bw - 6), by = Y_HANG1 - 2;
  c.save(); c.globalAlpha = a;
  if (phan === 'vach') {
    c.strokeStyle = 'rgba(15,30,58,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, by + bh); c.lineTo(px, V.ys + 8); c.stroke();
    if (fl > 0) { c.globalAlpha = a * fl; c.strokeStyle = C.orange; c.lineWidth = 4; c.stroke(); }
  } else if (dayDu()) {
    rrect(c, bx, by, bw, bh, 10); c.fillStyle = 'rgba(255,255,255,.96)'; c.fill(); c.strokeStyle = '#B9C8DB'; c.lineWidth = 1.5; c.stroke();
    // Viền cam sáng lên khi có đỉnh đi qua; nền giữ trắng nên chữ luôn đủ tương phản
    if (fl > 0) { c.globalAlpha = a * fl; c.strokeStyle = C.orange; c.lineWidth = 5; c.stroke(); c.globalAlpha = a; }
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.font = F(30, 600); c.fillStyle = C.slate; c.fillText(ng('Máy đếm', 'Counter') + ' · h = ' + h + ' m', bx + 12, by + 36);
    c.font = F(30, 700); c.fillStyle = C.ink; c.fillText(ng('đỉnh ', 'crests ') + n + (n >= 2 ? ' · T = ' + vn(MX.set[MX.b].T, 1) + ' s' : ''), bx + 12, by + 76);
  }
  c.restore();
}
function zoneBar(c, V, a) {
  const xb = mixS('xb'), xs = mixS('xs'), Rh = mixS('Rh'); const y = V.r.y + 4;
  const segs = [[XW0, 0, '#9BB4CF'], [0, xb - 4, '#7FCFF4'], [xb - 4, xb + 4, C.red], [xb + 4, xs - Rh * 0.3, '#F2B66B'], [xs - Rh * 0.3, xs + Rh, '#C9A46A']];
  c.save(); c.globalAlpha = a; segs.forEach(([x0, x1, col]) => { c.fillStyle = col; c.fillRect(V.X(x0), y, Math.max(2, V.X(x1) - V.X(x0)), 12); }); c.restore();
  // Hàng 1: NGOÀI KHƠI · VÙNG BIẾN DẠNG SÓNG · ĐƯỜNG SÓNG VỠ; hàng 2: VÙNG SÓNG ĐỔ (vị trí chỉ theo x_b của bờ đang chọn)
  const Xb = V.X(xb), Xd = V.X((xb + xs - Rh * 0.3) / 2), y1 = y + 22, y2 = y1 + 52;
  c.font = F(30, 600); const TXT_DO = ng('VÙNG SÓNG ĐỔ', 'SURF ZONE'), TXT_BD = ng('VÙNG BIẾN DẠNG SÓNG', 'SHOALING ZONE'); const wDo = c.measureText(TXT_DO).width + 20;
  const doPhai = Xb + 10 + wDo > V.r.x + V.r.w - 6;
  const k1 = nhan(c, ng('ĐƯỜNG SÓNG VỠ', 'BREAKER LINE'), Xb - 8, y1, a, { align: 'right', color: C.red, anchor: [Xb, y + 12] });
  nhan(c, TXT_DO, doPhai ? V.r.x + V.r.w - 6 : Xb + 10, y2, a, { align: doPhai ? 'right' : 'left', anchor: [Xd, y + 12] });
  c.font = F(30, 600); const wBd = c.measureText(TXT_BD).width + 20;
  const xBd = Math.min(V.X(xb / 2), (k1 ? k1.x0 : W) - 14 - wBd / 2);
  nhan(c, ng('NGOÀI KHƠI', 'OFFSHORE'), V.X(-70), y1, a, { minX: 24 });
  nhan(c, TXT_BD, xBd, y1, a);
}

/* ===================== KÍNH LÚP (tỉ lệ thật 1:1) ===================== */
function foamMag(c, V, x, a, ty) {
  const xb = mixS('xb'), xs = mixS('xs'), d = x - xb;
  if (ty === 'plunge') { const Lp = Math.min(14, 0.7 * (xs - xb)); const p = d / Lp; if (p < 1) { drawCurl(c, V, x, a, p); return; } }
  c.globalAlpha *= kep(d / 1.5, 0, 1);       // bọt hiện dần khi đỉnh vừa qua điểm vỡ
  const big = V.kx > 25, s = big ? 1 : 0.5; const amt = ty === 'spill' ? kep(d / 6, 0.25, 1) : 1;
  c.fillStyle = 'rgba(255,255,255,.95)';
  if (giam) { // S-13: không bọt bắn, chỉ một mũ bọt bám theo đỉnh
    const y0 = V.Yw(etaAt(x)); c.beginPath(); c.ellipse(V.X(x) - 6 * s, y0 + 3, 16 * s * (0.6 + 0.6 * amt), 6 * s, 0, 0, 7); c.fill(); return;
  }
  for (let k = 0; k < 12; k++) { const xx = x + (k - 2) * 0.12; const y = V.Yw(etaAt(xx)) + k * 1.6 * s * amt; c.beginPath(); c.arc(V.X(xx), y + 2, (5.5 - k * 0.35) * s * (0.6 + 0.6 * amt), 0, 7); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 1; k < 10; k++) { const xx = x - k * 0.55; const y = V.Yw(etaAt(xx)); c.beginPath(); c.arc(V.X(xx) + Math.sin(k * 2.3) * 3, y + 2, (4 - k * 0.3) * s, 0, 7); c.fill(); }
}
function drawCurl(c, V, x, a, p) {
  const cx = V.X(x), cy = V.Yw(etaAt(x)), Hp = 2 * a * V.kw; const l = 0.95 * Hp * Math.min(1, p / 0.45);
  const drop = p < 0.45 ? 0.08 * Hp * p / 0.45 : lerp(0.08, 1.05, ease((p - 0.45) / 0.35)) * Hp; const tx = cx + l, ty = cy + drop;
  c.save(); c.beginPath(); c.moveTo(cx - 0.2 * Hp, cy + 0.06 * Hp); c.quadraticCurveTo(cx + 0.55 * l, cy - 0.28 * Hp, tx, ty); c.quadraticCurveTo(cx + 0.42 * l, cy + 0.12 * Hp + drop * 0.35, cx + 0.02 * Hp, cy + 0.5 * Hp); c.closePath();
  const g = c.createLinearGradient(0, cy - 0.3 * Hp, 0, cy + Hp); g.addColorStop(0, '#8FD6F6'); g.addColorStop(1, '#3F86C8'); c.fillStyle = g; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.stroke();
  const ga = c.globalAlpha;
  if (p > 0.15 && p < 0.95) { c.globalAlpha = ga * Math.min(1, (p - 0.15) / 0.15) * (1 - prog(p, 0.85, 0.95)); c.fillStyle = '#EAF6FD'; c.beginPath(); c.ellipse(cx + 0.48 * l, cy + 0.22 * Hp + drop * 0.42, 0.27 * l, 0.2 * Hp * Math.min(1, drop / (0.5 * Hp) + 0.2), 0, 0, 7); c.fill(); c.globalAlpha = ga; }
  if (p > 0.72 && !giam) { const q = prog(p, 0.72, 1); c.fillStyle = 'rgba(255,255,255,.95)'; for (let k = 0; k < 14; k++) { const ang = -Math.PI * (0.15 + 0.7 * k / 13); const rr = (0.15 + 0.9 * q) * Hp * (0.5 + 0.5 * Math.sin(k * 1.9) ** 2); c.beginPath(); c.arc(tx + Math.cos(ang) * rr * 0.8, ty + Math.sin(ang) * rr * 0.6, Math.max(2, Hp * 0.05 * (1 - q * 0.5)) * Math.min(1, q / 0.1), 0, 7); c.fill(); } }
  c.restore();
}
function veKinhLup(c, t, i) {
  const V = magView(t, i), r = V.r;
  c.save(); rrect(c, r.x, r.y + 5, r.w, r.h, 14); c.fillStyle = 'rgba(10,30,60,.12)'; c.fill(); c.restore();
  const s4 = i === 3;
  drawSection(c, V, {
    radius: 14, lw: 2.4, wetW: 6,
    foam: (cc, VV, x, a, ty) => { if (s4 && Math.abs(x - xOrange()) < 0.5) return; foamMag(cc, VV, x, a, ty); },
    after: (cc) => {
      const big = V.kx > 25, sp = big ? 2.5 : 5; const x0 = Math.ceil(V.xl / sp) * sp; const rows = [0.4, 1.2, 2.4, 4, 6.5, 10, 14, 19, 25];
      cc.save(); cc.globalAlpha = i === 4 || i === 5 ? 0.55 : 1;
      for (let x = x0; x < V.xr; x += sp) {
        const h = mixArr('h', x); if (h <= 0.15) continue;
        for (const d of rows) {
          if (d > h - 0.12) break; const o = orbit(x, -d); const px = V.X(x), py = V.Yz(-d); if (py > r.y + r.h + 10) break;
          cc.globalAlpha = (i === 4 || i === 5 ? 0.55 : 1) * kep((h - 0.12 - d) / 0.3, 0, 1);   // hạt sát đáy mờ dần khi đáy đổi
          if (o.ax * V.kx > 1.5) { cc.strokeStyle = 'rgba(255,255,255,.38)'; cc.lineWidth = 1; cc.beginPath(); cc.ellipse(px, py, o.ax * V.kx, Math.max(0.5, o.az * V.kx), 0, 0, 7); cc.stroke(); }
          cc.fillStyle = 'rgba(255,255,255,.95)'; cc.beginPath(); cc.arc(px + o.X * V.kx, py - o.Z * V.kx, big ? 4.5 : 3, 0, 7); cc.fill();
        }
      }
      cc.restore();
      if (i === 2 || i === 3) { const xo = xOrange(); if (xo > V.xl && xo < V.xr && TAUv < 168.5) { cc.globalAlpha = 1 - prog(TAUv, 167.5, 168.5); cc.fillStyle = C.orange; cc.strokeStyle = '#fff'; cc.lineWidth = 2; cc.beginPath(); cc.arc(V.X(xo), V.Yw(etaAt(xo)) - 2, V.kx > 25 ? 9 : 7, 0, 7); cc.fill(); cc.stroke(); cc.globalAlpha = 1; } }
      if (s4) canh4KinhLup(cc, V, t, 'hinh');
    },
  });
  c.strokeStyle = '#9DB0C6'; c.lineWidth = 2; rrect(c, r.x, r.y, r.w, r.h, 14); c.stroke();
  if (s4) canh4KinhLup(c, V, t, 'chu');
  if (!coChu()) return V;
  // Nhãn của kính lúp
  if (dayDu()) {
    c.save(); c.font = F(30, 700); const chip = ng('KÍNH LÚP · TỈ LỆ THẬT 1:1', 'MAGNIFIER · TRUE SCALE 1:1'); const cw = c.measureText(chip).width + 24;
    rrect(c, r.x + 10, r.y + 10, cw, 46, 8); c.fillStyle = C.navy; c.fill(); c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'; c.fillText(chip, r.x + 22, r.y + 44);
    // Thước tỉ lệ
    // Thước tỉ lệ: chữ đứng yên ở góc, thanh dài theo độ phóng
    const sb = V.kx > 25 ? 2 : 10; chuVien(c, sb + ' m', r.x + 16, r.y + r.h - 14, 26, 700, C.ink);
    c.fillStyle = C.ink; c.fillRect(r.x + 76, r.y + r.h - 26, sb * V.kx, 4);
    // Đáy nằm ngoài khung?
    const cxw = V.Xi(r.x + r.w * 0.5), hc = mixArr('h', cxw);
    if (V.Yz(-hc) > r.y + r.h - 8) { const ax = r.x + r.w * 0.5; arrow(c, ax, r.y + r.h - 70, ax, r.y + r.h - 40, C.navy, 3, 12); chuVien(c, ng('đáy ở độ sâu ', 'bottom at ') + vn(hc, 0) + ' m', ax, r.y + r.h - 82, 30, 700, C.navy, 'center'); }
    c.restore();
  }
  return V;
}

/* ===================== CẢNH 4: BA LÝ DO, TRONG KÍNH LÚP ===================== */
function canh4KinhLup(c, V, t, phan) {
  const A = SH[0], xo = xOrange(), a = 0.5 * mixArr('Hf', xo), r = V.r;
  if (phan === 'hinh') {
    if (TAUv > TAU_B + 0.001) {
      const p = (TAUv - TAU_B) / 3.8; drawCurl(c, V, xo, a, kep(p, 0, 1));
      if (!giam) { c.fillStyle = '#fff'; for (let k = 0; k < 12; k++) { const tk = TAU_B + 0.9 + k * 0.16; const dt = TAUv - tk; if (dt <= 0 || dt >= 1.3) continue; const dx = 0.9 + 2.6 * dt + 0.2 * Math.sin(k * 3.1), dz = 0.9 * a * 2 + 2.4 * dt - 4.9 * dt * dt; c.beginPath(); c.arc(V.X(xo + dx), V.Yw(dz), 4 * Math.min(1, dt / 0.1, (1.3 - dt) / 0.1), 0, 7); c.fill(); } }
    }
    // ② mũi tên tốc độ đỉnh / chân
    const a2 = cua(KB.muiTen2);
    if (a2 > 0) {
      const { xt, et } = chanSong(xo); const k = 26; c.save(); c.globalAlpha = a2;
      const cy = V.Yw(etaAt(xo)) - 16; arrow(c, V.X(xo), cy, V.X(xo) + cDinh * k, cy, C.orange, 6, 20);
      const ty = V.Yw(et) + 16; arrow(c, V.X(xt), ty, V.X(xt) + cChan * k, ty, C.navy, 6, 20); c.restore();
    }
    // ③ thước H và h dưới đỉnh
    const a3 = cua(KB.thuoc3);
    if (a3 > 0) {
      const { hh, Hl } = thuocHh(xo), red = Hl / hh >= 0.775; const bx = V.X(xo) - 74;
      c.save(); c.globalAlpha = a3; c.fillStyle = C.navy; c.fillRect(bx, V.Yz(0), 14, V.Yz(-hh) - V.Yz(0));
      c.fillStyle = red ? C.red : C.orange; const yc = V.Yw(Hl / 2), ytr = V.Yw(-Hl / 2); c.fillRect(bx + 20, yc, 14, ytr - yc); c.restore();
    }
    return;
  }
  if (!coChu()) return;
  const a1 = cua(KB.hop1), a2 = cua(KB.muiTen2), a3 = cua(KB.thuoc3);
  // ① hộp so sánh độ dốc (cùng tỉ lệ thật)
  if (a1 > 0 && dayDu()) {
    const bw = 600, bh = 186, bx = r.x + r.w - bw - 20, by = r.y + 16; c.save(); c.globalAlpha = a1;
    rrect(c, bx, by, bw, bh, 12); c.fillStyle = 'rgba(255,255,255,.97)'; c.fill(); c.strokeStyle = '#B9C8DB'; c.lineWidth = 1.5; c.stroke();
    const k = 6, y1 = by + 70, y2 = by + 150;
    c.strokeStyle = '#5D7FA3'; c.lineWidth = 2.5; c.beginPath(); for (let px = 0; px <= bw - 40; px += 2) { const x = px / k; const e = 0.5 * A.H0 * Math.cos(TAU2 * x / A.L0); px ? c.lineTo(bx + 20 + px, y1 - e * k) : c.moveTo(bx + 20 + px, y1 - e * k); } c.stroke();
    c.strokeStyle = C.orange; c.beginPath(); for (let px = 0; px <= bw - 40; px += 2) { const x = px / k; const e = 0.5 * A.Hb * prof(TAU2 * x / A.Lb, 0.35, 0.35) - 0.2; px ? c.lineTo(bx + 20 + px, y2 - e * k) : c.moveTo(bx + 20 + px, y2 - e * k); } c.stroke();
    chuVien(c, ng('Ngoài khơi', 'Offshore') + ': H/L = ' + vn(A.H0, 1) + ' / ' + vn(A.L0, 1) + ' = ' + vn(A.H0 / A.L0, 3), bx + 20, by + 38, 30, 600, C.slate);
    chuVien(c, ng('Tại điểm vỡ', 'At breaking') + ': H/L = ' + vn(A.Hb, 2) + ' / ' + vn(A.Lb, 1) + ' = ' + vn(A.Hb / A.Lb, 3), bx + 20, by + 114, 30, 600, C.camDam);
    chuVien(c, ng('cùng tỉ lệ thật', 'same true scale'), bx + bw - 16, by + bh - 8, 22, 400, C.slate, 'right');
    c.restore();
  }
  if (a2 > 0) {
    const { xt, et } = chanSong(xo); const cy = V.Yw(etaAt(xo)) - 16, ty = V.Yw(et) + 16;
    nhan(c, ng('ĐỈNH (độ sâu nước h + H/2 = ', 'CREST (water depth h + H/2 = ') + vn(hDinh, 2) + ' m): c ≈ √(' + vn(9.81, 2) + ' × ' + vn(hDinh, 2) + ') = *' + vn(cDinh, 1) + ' m/s*', V.X(xo) - 10, cy - 16, a2, { valign: 'bottom', align: 'left', w: 640, maxX: r.x + r.w - 10 });
    nhan(c, ng('CHÂN SÓNG', 'TROUGH') + ' (h − H/2 = ' + vn(hChan, 2) + ' m): c ≈ *' + vn(cChan, 1) + ' m/s*', V.X(xt) + 4, ty + 14, a2, { align: 'left', w: 700, maxX: r.x + r.w - 10 });
  }
  if (a3 > 0) {
    const { hh, Hl } = thuocHh(xo), ratio = Hl / hh, red = ratio >= 0.775; const bx = V.X(xo) - 74;
    const yc = V.Yw(Hl / 2), ytr = V.Yw(-Hl / 2);
    nhan(c, 'h = ' + vn(hh, 2) + ' m', bx - 8, V.Yz(-hh / 2), a3, { align: 'right', valign: 'middle', color: C.navy });
    nhan(c, 'H = ' + vn(Hl, 2) + ' m', bx - 8, Math.min((yc + ytr) / 2, V.Yz(-hh / 2) - 60), a3, { align: 'right', valign: 'middle', color: red ? C.red : C.camDam });
    nhan(c, 'H/h = ' + vn(ratio, 2) + (red ? ng(' → VỠ', ' → BREAKS') : ''), r.x + r.w - 20, r.y + 16, a3, { sz: dayDu() ? 36 : 60, wt: 700, align: 'right', color: red ? '#fff' : C.ink, bg: red ? C.red : 'rgba(255,255,255,.95)', border: red ? C.red : '#B9C8DB', toiGian: true });
  }
}
// Thước H, h dưới sóng cam: lúc dừng hình đúng tại điểm vỡ dùng nghiệm nội suy (H_b, h_b) như hộp lý do 3
function thuocHh(xo) {
  if (TAUv <= TAU_B + 1e-6) return { hh: SH[0].hb, Hl: SH[0].Hb };
  return { hh: Math.max(mixArr('h', xo), 0.1), Hl: mixArr('Hf', xo) };
}
// Vị trí chân sóng ngay trước đỉnh (điểm thấp nhất trong 0,6 L phía bờ)
function chanSong(xo) { let xt = xo, et = 1e9; const L = mixArr('L', xo); for (let x = xo; x < xo + 0.6 * L; x += 0.1) { const e = etaAt(x); if (e < et) { et = e; xt = x; } } return { xt, et }; }
let hDinh = 0, hChan = 0, cDinh = 0, cChan = 0, hNN = 1.5;

/* ===================== BẢNG SỐ, BIỂU ĐỒ (cảnh 1–3) ===================== */
function veBang(c, t, i) {
  const r = TBR;
  rrect(c, r.x, r.y + 5, r.w, r.h, 14); c.fillStyle = 'rgba(10,30,60,.12)'; c.fill(); rrect(c, r.x, r.y, r.w, r.h, 14); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#B9C8DB'; c.lineWidth = 1.5; c.stroke();
  const xo = i >= 2 ? xOrange() : 0; const x = kep(xo, 0, mixS('xs') - 0.5); const A = MX.set[MX.b];
  const h = mixArr('h', x), L = mixArr('L', x), cc = mixArr('c', x), Hh = x < mixS('xb') ? mixArr('Hs', x) : mixArr('Hf', x);
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  c.font = F(30, 700); c.fillStyle = C.ink; const tdBang = i >= 2 ? ng('Số đo tại sóng cam', 'At the orange wave') : ng('Số đo tại x = 0 (nước sâu)', 'At x = 0 (deep water)');
  c.fillText(tdBang, r.x + 18, r.y + 40);
  if (i >= 2) { const xCham = r.x + 18 + c.measureText(tdBang).width + 22; c.fillStyle = C.orange; c.beginPath(); c.arc(xCham, r.y + 30, 9, 0, 7); c.fill(); }
  const Hhv = h > 0.05 ? Hh / h : CHI_SO_VO;
  const cells = [['h', 'm', h, 1, h / 50], ['H', 'm', Hh, 2, Hh / 2.2], ['L', 'm', L, 1, L / A.L0], ['H/L', '', Hh / L, 3, Hh / L / 0.06], ['c', 'm/s', cc, 2, cc / A.c0], ['H/h', '', Hhv, 2, Hhv / CHI_SO_VO], ['T', 's', A.T, 1, 1], ['L₀', 'm', A.L0, 1, -1]];
  cells.forEach((cl, k) => {
    const col = k % 2, row = (k / 2) | 0; const x0 = r.x + 18 + col * 330, y0 = r.y + 50 + row * 52;
    c.font = F(30, 600); c.fillStyle = C.slate; c.fillText(cl[0] + (cl[1] ? ' (' + cl[1] + ')' : ''), x0, y0 + 32);
    const red = cl[0] === 'H/h' && cl[2] >= 0.775; c.font = F(32, 700); c.fillStyle = red ? C.red : C.ink; c.textAlign = 'right'; c.fillText(vn(cl[2], cl[3]), x0 + 300, y0 + 33); c.textAlign = 'left';
    if (cl[4] >= 0) { c.fillStyle = '#E6EDF5'; c.fillRect(x0, y0 + 42, 300, 5); c.fillStyle = red ? C.red : cl[0][0] === 'H' ? C.orange : C.sky; c.fillRect(x0, y0 + 42, 300 * kep(cl[4], 0, 1), 5); }
  });
  // Biểu đồ H/H₀, L/L₀, c/c₀ theo x
  const gx = r.x + 76, gy = r.y + 276, gw = r.w - 96, gh = 64, xsA = mixS('xs');
  const X = (xx) => gx + gw * xx / xsA, Y = (v) => gy + gh - gh * (v - 0.3) / 1.1;
  c.strokeStyle = '#C9D6E6'; c.lineWidth = 1; for (const v of [0.5, 1.0]) { c.beginPath(); c.moveTo(gx, Y(v)); c.lineTo(gx + gw, Y(v)); c.stroke(); }
  const xbA = mixS('xb'); c.strokeStyle = C.red; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(X(xbA), gy - 6); c.lineTo(X(xbA), gy + gh); c.stroke(); c.setLineDash([]);
  if (i >= 2) {
    const xm = kep(xo, 0, xsA - 1);
    const line = (fn, col, lw) => { c.strokeStyle = col; c.lineWidth = lw || 3; c.beginPath(); let f = true; for (let xx = 0; xx <= xm; xx += 2) { const v = fn(xx); if (!isFinite(v)) continue; f ? c.moveTo(X(xx), Y(v)) : c.lineTo(X(xx), Y(v)); f = false; } c.stroke(); };
    line((xx) => (xx < xbA ? mixArr('Hs', xx) : mixArr('Hf', xx)) / A.H0, C.orange); line((xx) => mixArr('L', xx) / A.L0, C.sky, 7); c.setLineDash([8, 6]); line((xx) => mixArr('c', xx) / A.c0, C.navy); c.setLineDash([]);
  }
  chuVien(c, vn(1, 1), r.x + 14, Y(1) + 10, 30, 600, C.slate);
  const ly = r.y + r.h - 12;
  chuVien(c, 'x_b', X(xbA) - 8, ly, 30, 600, C.red, 'right');
  [['H/H₀', C.orange, C.camDam], ['L/L₀', C.sky, '#1B5E8F'], ['c/c₀', C.navy, C.navy]].forEach(([s, col, chu], k) => {
    const lx = r.x + 18 + k * 140; c.fillStyle = col; c.fillRect(lx, ly - 10, 24, 6); chuVien(c, s, lx + 30, ly, 30, 600, chu);
  });
}

/* ===================== CẢNH 5–7: HỘP ξ₀ VÀ BẢNG THỬ NGHIỆM ===================== */
function xiBox(c, V, a) {
  if (a <= 0 || !dayDu()) return; const r = V.r, bw = 640, bh = 160, bx = r.x + r.w - bw - 20, by = r.y + 16; const xi = mixS('xi');
  c.save(); c.globalAlpha = a; rrect(c, bx, by, bw, bh, 12); c.fillStyle = 'rgba(255,255,255,.97)'; c.fill(); c.strokeStyle = '#B9C8DB'; c.lineWidth = 1.5; c.stroke();
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.font = F(30, 700); c.fillStyle = C.ink; c.fillText('ξ₀ = tanβ / √(H₀/L₀) = ' + vn(xi, 2), bx + 18, by + 40);
  const gx = bx + 24, gw = bw - 48, gy = by + 88, X = (v) => gx + gw * kep(v, 0, 5) / 5;
  [[0, XI_TRAN, '#7FCFF4', ng('Tràn', 'Spilling')], [XI_TRAN, XI_DANG, '#F2B66B', ng('Cuộn', 'Plunging')], [XI_DANG, 5, '#C9A46A', ng('Dâng', 'Surging')]].forEach(([a0, a1, col, tx]) => { c.fillStyle = col; c.fillRect(X(a0), gy, X(a1) - X(a0), 18); c.font = F(30, 600); c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText(tx, a0 === 0 ? X(a0) + 40 : (X(a0) + X(a1)) / 2, gy + 62); });
  // Số ngưỡng ghi trên dải, chỗ mũi chỉ ξ₀ không đi qua (mũi chỉ chỉ nằm từ gy tới gy + 34)
  c.font = F(30, 600); c.fillStyle = C.slate; c.textAlign = 'right'; c.fillText(vn(XI_TRAN, 1), X(XI_TRAN) - 6, gy - 8); c.textAlign = 'left'; c.fillText(vn(XI_DANG, 1), X(XI_DANG) + 6, gy - 8);
  const px = X(xi); c.fillStyle = C.navy; c.beginPath(); c.moveTo(px, gy + 20); c.lineTo(px - 10, gy + 34); c.lineTo(px + 10, gy + 34); c.closePath(); c.fill(); c.fillRect(px - 2, gy, 4, 20);
  c.font = F(22, 400, true); c.fillStyle = C.slate; c.textAlign = 'right'; c.fillText('Battjes (1974)', bx + bw - 14, by + 38); c.textAlign = 'left';
  c.restore();
}
function veKetQua(c) {
  const r = TBR, A = EXPS[DK.bo];
  rrect(c, r.x, r.y + 5, r.w, r.h, 14); c.fillStyle = 'rgba(10,30,60,.12)'; c.fill(); rrect(c, r.x, r.y, r.w, r.h, 14); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#B9C8DB'; c.lineWidth = 1.5; c.stroke();
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  c.font = F(30, 700); c.fillStyle = C.ink; c.fillText('H₀ = ' + vn(A.H0, 1) + ' m · T = ' + vn(A.T, 1) + ' s · ' + ng('bờ', 'slope') + ' ' + BO[DK.bo].ten, r.x + 18, r.y + 44);
  const items = [['h_b (m)', vn(A.hb, 2)], ['H_b (m)', vn(A.Hb, 2)], ['L_b (m)', vn(A.Lb, 1)], [ng('Cách bờ (m)', 'From shore (m)'), vn(A.xs - A.xb, 0)], ['L₀ (m)', vn(A.L0, 1)], ['ξ₀', vn(A.xi, 2)]];
  items.forEach(([k, v], j) => {
    const col = j % 2, row = (j / 2) | 0; const x0 = r.x + 18 + col * 330, y0 = r.y + 70 + row * 66;
    c.font = F(30, 600); c.fillStyle = C.slate; c.fillText(k, x0, y0 + 34); c.font = F(32, 700); c.fillStyle = C.ink; c.textAlign = 'right'; c.fillText(v, x0 + 300, y0 + 34); c.textAlign = 'left';
    c.fillStyle = '#E6EDF5'; c.fillRect(x0, y0 + 46, 300, 2);
  });
  c.font = F(30, 600); c.fillStyle = C.slate; c.fillText(ng('Kiểu vỡ', 'Breaker type'), r.x + 18, r.y + 314);
  c.font = F(44, 700); c.fillStyle = C.camDam; c.textAlign = 'right'; c.fillText(KIEU[A.kieu][0], r.x + r.w - 22, r.y + 318); c.textAlign = 'left';
  c.font = F(30, 400); c.fillStyle = C.ink; c.fillText(KIEU[A.kieu][1], r.x + 18, r.y + 360);
}
function hopLyDo(c, n, text, y, a) {
  if (a <= 0 || !dayDu()) return 0; c.save(); c.globalAlpha = a;
  const L = layout(c, text, 560, 36, 400); const bh = L.lines.length * 45 + 26;
  rrect(c, 36, y + 5, 660, bh, 12); c.fillStyle = 'rgba(10,30,60,.12)'; c.fill(); rrect(c, 36, y, 660, bh, 12); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = n === 3 ? C.red : '#B9C8DB'; c.lineWidth = n === 3 ? 2.5 : 1.5; c.stroke();
  c.beginPath(); c.arc(74, y + bh / 2, 24, 0, 7); c.fillStyle = n === 3 ? C.red : C.camDam; c.fill(); c.font = F(30, 700); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(String(n), 74, y + bh / 2 + 11); c.textAlign = 'left';
  drawLines(c, L, 112, y + 9, 36, 400, C.ink, 45, n === 3 ? C.red : C.camDam); c.restore(); return bh;
}

/* ===================== CHỮ THEO CẢNH ===================== */
function veChuCanh(c, t, i, MV) {
  const A = SH[0];
  if (i === 0) {
    chuThich(c, { text: KB.c1a.text, x: 330, y: 300, w: 920, anchor: [PV.X(90), PV.ys + 20] }, cua(KB.c1a));
    chuThich(c, { text: KB.c1b.text, x: 330, y: 300, w: 920, anchor: [PV.X(90), PV.Yz(-0.83 * 49)] }, cua(KB.c1b));
  }
  if (i === 1) chuThich(c, { text: KB.c2.text, x: 740, y: 420, w: 660 }, cua(KB.c2));
  if (i === 2) {
    const x5 = xForDepth(5), p5 = SH[0];
    chuThich(c, { text: KB.c3a.text, x: 740, y: 300, w: 660 }, cua(KB.c3a));
    chuThich(c, { text: ng('H giảm nhẹ còn *' + vn(Hmin.H, 2) + NB + 'm* quanh độ sâu ' + vn(Hmin.h, 0) + NB + 'm: năng lượng tạm dàn mỏng vì cg tăng.',
      'H dips slightly to *' + vn(Hmin.H, 2) + NB + 'm* near ' + vn(Hmin.h, 0) + NB + 'm depth: energy spreads thinner as cg rises.'), x: 40, y: 300, w: 860, anchor: [PV.X(Hmin.x), PV.Yw(0.7)] }, cua(KB.c3b));
    chuThich(c, { text: KB.c3d.text, x: 40, y: 300, w: 860 }, cua(KB.c3d));
    chuThich(c, { text: KB.c3e.text, x: 40, y: 300, w: 660 }, cua(KB.c3e));
    chuThich(c, { text: ng('Tại 5', 'At 5') + NB + 'm: L ' + vn(p5.L0, 0) + ' → *' + vn(samp(p5.L, x5), 0) + NB + 'm*; c ' + vn(p5.c0, 1) + ' → *' + vn(samp(p5.c, x5), 1) + NB + 'm/s*; H ' + vn(p5.H0, 1) + ' → *' + vn(samp(p5.Hs, x5), 2) + NB + 'm*.', x: 720, y: 300, w: 680, anchor: [PV.X(x5), PV.ys + 10] }, cua(KB.c3c));
  }
  if (i === 3) {
    let y = PR.y + 4;
    y += 10 + hopLyDo(c, 1, ng('Sóng dốc lên: H/L tăng từ ' + vn(A.H0 / A.L0, 3) + ' lên *' + vn(A.Hb / A.Lb, 3) + '* (gấp ' + vn((A.Hb / A.Lb) / (A.H0 / A.L0), 1) + ' lần).',
      'The wave steepens: H/L rises from ' + vn(A.H0 / A.L0, 3) + ' to *' + vn(A.Hb / A.Lb, 3) + '* (' + vn((A.Hb / A.Lb) / (A.H0 / A.L0), 1) + ' times).'), y, ep(t, KB.r1, KB.r1 + 0.6));
    y += 10 + hopLyDo(c, 2, ng('*Đỉnh đi nhanh hơn* chân sóng.', '*The crest moves faster* than the trough.'), y, ep(t, KB.r2, KB.r2 + 0.6));
    hopLyDo(c, 3, ng('Không đủ nước bên dưới', 'Not enough water below') + ': H/h = ' + vn(A.Hb, 2) + '/' + vn(A.hb, 2) + ' = *' + vn(CHI_SO_VO, 2) + ng(' → VỠ*.', ' → BREAKS*.'), y, ep(t, KB.r3, KB.r3 + 0.6));
    chuThich(c, { text: KB.c4a.text, x: 720, y: 300, w: 680 }, cua(KB.c4a));
    chuThich(c, { text: KB.c4b.text, x: 720, y: 300, w: 680 }, cua(KB.c4b));
  }
  if (i === 4) {
    const a = ep(t, MOC[4][0] + 1, MOC[4][0] + 2); xiBox(c, MV, a); const ty = KIEU[mixKieu()];
    nhan(c, ty[0], MV.r.x + 20, MV.r.y + (dayDu() ? 66 : 20), a, { sz: dayDu() ? 44 : 60, wt: 700, align: 'left', color: C.camDam, toiGian: true });
    nhan(c, ty[1], MV.r.x + 20, MV.r.y + 130, a, { wt: 400, align: 'left', w: 700 });
    chuThich(c, { text: KB.c5a.text, x: 40, y: 300, w: 660 }, cua(KB.c5a));
    chuThich(c, { text: ng('Bờ 1:50 vỡ cách bờ *' + vn(SH[0].xs - SH[0].xb, 0) + ' m*; bờ 1:10 vỡ cách bờ *' + vn(SH[1].xs - SH[1].xb, 0) + ' m*.',
      'On a 1:50 slope waves break *' + vn(SH[0].xs - SH[0].xb, 0) + ' m* from shore; on 1:10, *' + vn(SH[1].xs - SH[1].xb, 0) + ' m*.'), x: 40, y: 300, w: 660 }, cua(KB.c5b));
  }
  if (i === 5) {
    const a = ep(t, MOC[5][0] + 1, MOC[5][0] + 2), xs = mixS('xs');
    nhan(c, ng('Sau điểm vỡ', 'After breaking') + ': H = ' + vn(0.78, 2) + '·h (h = 2 m → *' + vn(1.56, 2) + ' m*; h = 1 m → *' + vn(0.78, 2) + ' m*)', MV.r.x + 20, MV.r.y + 66, a, { align: 'left', wt: 400 });
    const xw = xs + mixS('Rh') * 0.5;
    // Nhãn vùng sóng vỗ đặt trong cát, dưới vệt ướt, nối lên giữa vùng nước trườn
    const gy = MV.Yz(ground(xw));
    nhan(c, ng('VÙNG SÓNG VỖ (vệt ướt)', 'SWASH ZONE (wet strip)'), MV.X(xw), Math.min(gy + 34, MV.r.y + MV.r.h - 60), a, { color: C.nau, maxX: MV.r.x + MV.r.w - 10, minX: MV.r.x + 10, anchor: [MV.X(xw), gy + 3] });
    chuThich(c, { text: KB.c6a.text, x: 40, y: 300, w: 660 }, cua(KB.c6a));
    chuThich(c, { text: KB.c6b.text, x: 40, y: 300, w: 660 }, cua(KB.c6b));
  }
  if (i === 6) {
    chuThich(c, { text: KB.c7.text, x: 40, y: 340, w: 720 }, 1);   // thấp hơn: sóng H₀ = 3 m trên hình phóng đại 18 lần
    // y = r.y + 4: sóng cao nhất của thanh trượt (H₀ = 3 m, T = 14 s) có đỉnh ở y ≈ r.y + 92, cách đáy nhãn ≥ 10 px
    if (mucNhan === 'toi-gian') nhan(c, KIEU[EXPS[DK.bo].kieu][0], MV.r.x + 20, MV.r.y + 4, 1, { sz: 60, wt: 700, align: 'left', color: C.camDam, toiGian: true });
  }
}
let Hmin = { H: 0, h: 0, x: 0 };
/** Mức tối giản (điện thoại): vài nhãn then chốt cỡ 60 px, đặt ở khoảng trời của hai khung nên không đè mặt nước. */
function veChuGon(c, t, i, MV) {
  const yT = PR.y + 8, yD = MV.r.y + 8, trai = 32, phai = PR.x + PR.w - 12;
  const g = (text, x, y, a, o = {}) => nhan(c, text, x, y, a, { sz: 60, wt: 700, align: 'left', w: 1360, toiGian: true, ...o });
  if (i === 0) {
    g(ng('Nước sâu: h > L/2', 'Deep water: h > L/2'), trai, yT, ep(t, 0.4, 1.2));
    g(ng('Hạt nước quay tròn tại chỗ', 'Water circles in place'), trai, yD, ep(t, 3, 3.8), { color: C.camDam });
  }
  if (i === 1) {
    const a = ep(t, KB.dai2.tu, KB.dai2.tu + 1.5);
    g(ng('Nước sâu', 'Deep water'), trai, yT, a);
    g(ng('Gần bờ', 'Nearshore'), phai, yT, a, { align: 'right' });
    g(ng('Đáy cản nước, sóng chậm lại', 'Bottom drag slows the wave'), trai, yD, ep(t, KB.c2.tu, KB.c2.tu + 0.8), { color: C.camDam });
  }
  if (i === 2) {
    const x = kep(xOrange(), 0, mixS('xs') - 0.5), H = x < mixS('xb') ? mixArr('Hs', x) : mixArr('Hf', x);
    g('L ' + vn(mixArr('L', x), 0) + ' m', trai, yD, 1);
    g('c ' + vn(mixArr('c', x), 1) + ' m/s', 480, yD, 1);
    g('H ' + vn(H, 2) + ' m', 1000, yD, 1, { color: C.camDam });
    g(ng('Vào bờ: L và c giảm, H tăng', 'Shoreward: L, c drop, H rises'), trai, yT, ep(t, KB.c3e.tu, KB.c3e.tu + 0.8));
  }
  if (i === 3) {
    g(ng('1. Sóng dốc lên', '1. The wave steepens'), trai, yT, fadeA(t, KB.r1, KB.r2 - 0.1));
    g(ng('2. Đỉnh nhanh hơn chân', '2. Crest outruns trough'), trai, yT, fadeA(t, KB.r2, KB.r3 - 0.1));
    g(ng('3. Thiếu nước bên dưới', '3. Too little water below'), trai, yT, ep(t, KB.r3, KB.r3 + 0.6), { color: C.red });
  }
  if (i === 5) {
    const a = ep(t, MOC[5][0] + 1, MOC[5][0] + 2), xs = mixS('xs'), xw = xs + mixS('Rh') * 0.5, xd = MV.Xi(MV.r.x + 260);
    g(ng('Vùng sóng đổ', 'Surf zone'), trai, MV.r.y + 60, a, { anchor: [MV.X(xd), MV.Yw(0)] });
    g(ng('Vùng sóng vỗ', 'Swash zone'), MV.X(xw), MV.r.y + MV.r.h - 100, a, { align: 'center', color: C.nau, maxX: MV.r.x + MV.r.w - 10, minX: MV.r.x + 10, anchor: [MV.X(xw), MV.Yz(ground(xw)) + 3] });
    g(ng('Đường sóng vỡ', 'Breaker line'), PV.X(mixS('xb')) + 60, yT, a, { align: 'right', color: C.red, maxX: phai });
  }
}

/* ===================== TIÊU ĐỀ VÀ DẢI ĐÁY ===================== */
function veKhungTren(c, t, i) {
  c.fillStyle = C.navy; c.fillRect(0, 0, W, 88); c.fillStyle = C.orange; c.fillRect(0, 88, W, 6);
  if (!coChu()) return;
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#fff';
  if (!dayDu()) { c.font = F(60, 700); c.fillText(TEN[i], 24, 68); return; }
  c.font = F(48, 700); c.fillText(TEN[i], 24, 62);
  if (i <= 5) {
    let s = ng('Thời gian thực: ', 'Real time: ') + fmtClock(TAUv);
    if (i === 2) s = ng('Nhanh ' + vn(TOC3, 1) + ' lần', vn(TOC3, 1) + '× faster') + ' · ' + s.toLowerCase();
    if (i === 3) s = t < TAU.c4.giu1 || t >= TAU.c4.giu2 ? ng('Dừng hình để quan sát', 'Paused for a closer look') : ng('Chậm ' + TAU.c4.cham + ' lần', TAU.c4.cham + '× slower') + ' · ' + s.toLowerCase();
    c.font = F(30, 600); c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText(s, W - 24, 56); c.textAlign = 'left';
  }
}
function veDaiDay(c, i) {
  c.fillStyle = '#fff'; c.fillRect(0, Y_DAY, W, HS - Y_DAY); c.fillStyle = '#DCE5EF'; c.fillRect(0, Y_DAY, W, 1);
  if (!dayDu()) return;
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.font = F(24, 400); c.fillStyle = C.slate;
  c.fillText(NGUON[0], 24, Y_DAY + 36); c.fillText(NGUON[1], 24, Y_DAY + 72); c.fillText(i === 6 ? NGUON3_THU : NGUON3, 24, Y_DAY + 108);
}

/* ===================== VẼ MỘT KHUNG ===================== */
function veKhung(t, id) {
  const i = Math.max(0, CANH.indexOf(id));
  ICANH = i; TT = t;
  MX = tronBo(t, i);
  xCamDung = crestX(0, TAU.c4.camDung); TAUv = tauCua(t, i);
  const c = ctx;
  // Đặt lại mọi trạng thái nét ở đầu mỗi lần vẽ (ve thuần)
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.setLineDash([]); c.lineDashOffset = 0; c.lineCap = 'butt'; c.lineJoin = 'miter';
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.shadowBlur = 0;
  c.fillStyle = NEN; c.fillRect(0, 0, W, HS);
  veToanCanh(c, t, i);
  const b = bigness(t, i);
  // Bảng mờ dần trong lúc kính lúp phóng to (không biến mất trong một khung)
  if (dayDu() && b < 1) { c.save(); c.globalAlpha = Math.max(0, 1 - 2 * b); if (i <= 3) veBang(c, t, i); else if (i === 6) veKetQua(c); c.restore(); }
  const MV = veKinhLup(c, t, i);
  if (coChu()) veChuCanh(c, t, i, MV);
  if (mucNhan === 'toi-gian') veChuGon(c, t, i, MV);
  veKhungTren(c, t, i);
  veDaiDay(c, i);
}

/* ===================== ĐĂNG KÝ ===================== */
function tinhSan() {
  SH = BO.map((b) => build(b.m, 1.5, 8));
  EXPS = BO.map((b) => build(b.m, DK.H0, DK.T));
  const A = SH[0];
  hDinh = A.hb + A.Hb / 2; hChan = A.hb - A.Hb / 2; cDinh = Math.sqrt(9.81 * hDinh); cChan = Math.sqrt(9.81 * hChan);
  hNN = hNuocNong(8);
  let mn = 1e9; for (let x = 0; x < A.xb; x += 0.5) { const H = samp(A.Hs, x); if (H < mn) { mn = H; Hmin = { H, h: samp(A.h, x), x }; } }
}
const BO_CHON = BO.map((b, k) => ({ giaTri: k, nhan: ng(['Thoải ', 'Vừa ', 'Dốc '], ['Gentle ', 'Moderate ', 'Steep '])[k] + b.ten }));
HMO.dangKy({
  canh: [
    ...MOC.map(([a, b], k) => ({ id: CANH[k], batDau: a, ketThuc: b, ...(k === 4 ? { dieuKhien: [{ id: 'bo-c5', loai: 'chon', nhan: ng('Độ dốc bờ', 'Beach slope'), giaTri: 'lan-luot', luaChon: [{ giaTri: 'lan-luot', nhan: ng('Lần lượt', 'One by one') }, ...BO_CHON.map((o) => ({ giaTri: String(o.giaTri), nhan: o.nhan }))] }] } : {}), ...(k === 5 ? { dieuKhien: [{ id: 'bo', loai: 'chon', nhan: ng('Độ dốc bờ', 'Beach slope'), giaTri: 0, luaChon: BO_CHON }] } : {}) })),
    { id: CANH[6], lap: LAP_THU, dieuKhien: [
      { id: 'h0', loai: 'truot', nhan: ng('Độ cao sóng H₀', 'Wave height H₀'), min: 0.5, max: 3, buoc: 0.1, thapPhan: 1, giaTri: 1.5, donVi: 'm' },
      { id: 'chu-ky', loai: 'truot', nhan: ng('Chu kỳ T', 'Period T'), min: 5, max: 14, buoc: 0.5, thapPhan: 1, giaTri: 8, donVi: 's' },
      { id: 'bo', loai: 'chon', nhan: ng('Độ dốc bờ', 'Beach slope'), giaTri: 0, luaChon: BO_CHON },
    ] },
  ],
  thoiLuong: THOI_LUONG,
  khoiTao(sanKhau, mt) {
    dpr = mt.dpr; giam = !!mt.giamChuyenDong;
    cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(HS * dpr); cv.style.width = W + 'px'; cv.style.height = HS + 'px';
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', ng('Mặt cắt sóng từ ngoài khơi vào bờ: bước sóng và tốc độ giảm, độ cao sóng tăng rồi sóng vỡ; kính lúp tỉ lệ thật bên dưới',
      'Cross-section of a wave moving from offshore to the shore: wavelength and speed decrease, wave height increases, then the wave breaks; true-scale magnifier below'));
    ctx = cv.getContext('2d'); sanKhau.append(cv);
    tinhSan();
    if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Sóng ạ'))).then(() => HMO.yeuCauVe(), () => {});
  },
  ve(t, id) { veKhung(t, id); },
  datNhan(muc) { mucNhan = muc; },
  khiDoi(id, v) {
    if (id === 'bo') DK.bo = +v;
    else if (id === 'bo-c5') DK.bo5 = v;
    else if (id === 'h0' || id === 'chu-ky') { if (id === 'h0') DK.H0 = +v; else DK.T = +v; EXPS = BO.map((b) => build(b.m, DK.H0, DK.T)); }
    HMO.yeuCauVe();
  },
  huy() { cv.remove(); },
});
