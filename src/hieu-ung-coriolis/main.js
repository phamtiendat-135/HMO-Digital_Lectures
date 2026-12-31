// Hiệu ứng Coriolis (HDHDC · Hoàn lưu khí quyển – đại dương).
// Một canvas 1440 × 1080, ve(t) là hàm thuần: mọi quỹ đạo viết dạng giải tích theo t.
// Bản tiếng Anh dùng chung mã: noidung có ngonNgu = 'en' thì ng(vi, en) chọn chuỗi tiếng Anh.

const W = 1440, H = 1080, TOP = 86, SRC_Y = 952;
const C = { navy: '#0A2E5C', ocean: '#1B4E8F', sky: '#60C0F0', orange: '#F07800', orangeDark: '#9A4A00', ink: '#0F1E3A', slate: '#546E8F', line: '#B9C8DB', pale: '#EAF4FB', disc: '#D6EAF8', green: '#1E7B4A', red: '#B3261E' };
const FONT = '"Be Vietnam Pro","Segoe UI",Arial,sans-serif';
const F = (sz, w = 400, it = false) => `${it ? 'italic ' : ''}${w >= 700 ? 700 : w >= 600 ? 600 : 400} ${sz}px ${FONT}`;
const TAU = Math.PI * 2;

// Hằng số vật lý (nguồn ở dòng nguồn): tốc độ góc tự quay của Trái Đất và bán kính trung bình.
const OMEGA = 7.2921e-5; // rad/s
const R_E = 6371e3;      // m
const fCor = (phiDeg) => 2 * OMEGA * Math.sin((phiDeg * Math.PI) / 180);

const LA_EN = (window.HMO_NOIDUNG || {}).ngonNgu === 'en';
const ng = (vi, en) => (LA_EN ? en : vi);
/** Số kiểu Việt Nam 1.483,5; bản tiếng Anh 1,483.5 */
const vn = (x, d = 0) => { const s = x.toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, LA_EN ? ',' : '.'); return s.join(LA_EN ? '.' : ','); };
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** 5,23 × 10⁻⁵ */
function khoaHoc(x, d = 2) {
  if (x === 0) return '0';
  let e = Math.floor(Math.log10(Math.abs(x))); let m = x / 10 ** e;
  if (Number(m.toFixed(d)) >= 10) { m /= 10; e += 1; }
  return vn(m, d) + ' × 10' + String(e).split('').map((ch) => SUP[ch]).join('');
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, u) => a + (b - a) * u;
const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const ep = (t, a, b) => ease(prog(t, a, b));
const fade = (t, a, b, d = 0.5) => (t < a || t > b ? 0 : Math.min(1, (t - a) / d, (b - t) / d));

/* ---------- trạng thái hiển thị ---------- */
const ST = { muc: 'day-du', giam: false };
const coChu = () => ST.muc !== 'tat';
const dayDu = () => ST.muc === 'day-du';
const toiGian = () => ST.muc === 'toi-gian';

/* ---------- cảnh ---------- */
const CANH = [
  { id: 'nem-bong', batDau: 0, ketThuc: 18, ten: ng('Ném bóng từ Bắc Cực về Hà Nội', 'Throwing a ball from the North Pole to Hanoi') },
  { id: 'van-toc-quay', batDau: 18, ketThuc: 34, ten: ng('Vận tốc quay giảm dần từ xích đạo về cực', 'Rotation speed falls from equator to pole') },
  { id: 'theo-kinh-tuyen', batDau: 34, ketThuc: 52, ten: ng('Đi theo kinh tuyến: luôn lệch sang phải', 'Moving north or south: always deflected right') },
  { id: 'tham-so-f', lap: 6, ten: ng('Tham số Coriolis thay đổi theo vĩ độ', 'The Coriolis parameter changes with latitude'),
    dieuKhien: [{ id: 'vi-do', loai: 'truot', nhan: ng('Vĩ độ', 'Latitude'), min: 0, max: 90, buoc: 1, giaTri: 21, donVi: '°N' }] },
  { id: 'moi-huong', lap: 8, ten: ng('Đi hướng nào cũng bị lệch', 'Every direction is deflected'),
    dieuKhien: [{ id: 'ban-cau', loai: 'chon', nhan: ng('Bán cầu', 'Hemisphere'), giaTri: 'bac', luaChon: [{ giaTri: 'bac', nhan: ng('Bắc bán cầu', 'Northern') }, { giaTri: 'nam', nhan: ng('Nam bán cầu', 'Southern') }] }] },
  { id: 'dao-dong-quan-tinh', lap: 8, ten: ng('Dao động quán tính: nước chạy vòng tròn', 'Inertial oscillation: water moves in circles'),
    dieuKhien: [
      { id: 'vi-do-qt', loai: 'truot', nhan: ng('Vĩ độ', 'Latitude'), min: 5, max: 60, buoc: 1, giaTri: 21, donVi: '°N' },
      { id: 'toc-do', loai: 'truot', nhan: ng('Tốc độ dòng chảy', 'Current speed'), min: 0.1, max: 0.5, buoc: 0.1, giaTri: 0.2, donVi: ' m/s', thapPhan: 1 },
    ] },
  { id: 'so-rossby', batDau: 52, ketThuc: 68, ten: ng('Khi nào phải tính đến Coriolis?', 'When does Coriolis matter?') },
  { id: 'dai-gio', batDau: 68, ketThuc: 86, ten: ng('Coriolis và các đai gió toàn cầu', 'Coriolis and the global wind belts') },
];
const THOI_LUONG = 86;
const DK = { viDo: 21, banCau: 'bac', viDoQT: 21, tocDo: 0.2 };

const NGUON_1 = ng('Nguồn: Ω = 7,2921 × 10⁻⁵ rad/s, R = 6.371 km, f = 2Ω·sin φ, T = 2π/f (Stewart 2008, Introduction to Physical Oceanography;',
  'Sources: Ω = 7.2921 × 10⁻⁵ rad/s, R = 6,371 km, f = 2Ω·sin φ, T = 2π/f (Stewart 2008, Introduction to Physical Oceanography;');
const NGUON_2 = ng('Segar, Introduction to Ocean Sciences); bài giảng Lực Coriolis (Phạm Tiến Đạt). Số liệu ở cảnh số Rossby là giá trị minh họa.',
  'Segar, Introduction to Ocean Sciences); lecture slides on the Coriolis force (Pham Tien Dat). Values in the Rossby scene are illustrative.');
const GHI_CHU = {
  'nem-bong': ng('Không theo tỉ lệ: Trái Đất quay rất nhanh để thấy rõ độ lệch', 'Not to scale: Earth spins much faster here so the deflection is visible'),
  'theo-kinh-tuyen': ng('Sơ đồ, không theo tỉ lệ: độ lệch phóng đại', 'Schematic, not to scale: deflection exaggerated'),
  'moi-huong': ng('Sơ đồ: bốn khối nước cùng tốc độ, cùng vĩ độ', 'Schematic: four water parcels, same speed and latitude'),
  'dai-gio': ng('Sơ đồ, không theo tỉ lệ: hướng gió trung bình gần mặt đất', 'Schematic, not to scale: average near-surface wind directions'),
};

let cv, ctx, dpr = 1;

/* ---------- hàm vẽ chung ---------- */
function rrect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
/** Chữ có viền sáng (halo) để đọc được khi nằm trên nét phụ. */
function chu(c, s, x, y, o = {}) {
  const sz = o.sz || 30;
  c.font = F(sz, o.w || 400, o.it); c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic';
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  if (o.halo !== false) { c.lineJoin = 'round'; c.strokeStyle = o.haloColor || '#fff'; c.lineWidth = 7; c.strokeText(s, x, y); }
  c.fillStyle = o.color || C.ink; c.fillText(s, x, y);
  c.restore();
}
function boChu(c, text, maxW, sz, w) {
  c.font = F(sz, w); const out = []; let line = '';
  for (const word of text.split(' ')) {
    const thu = line ? line + ' ' + word : word;
    if (c.measureText(thu).width > maxW && line) { out.push(line); line = word; } else line = thu;
  }
  if (line) out.push(line);
  return out;
}
/** Chú thích 36 px trong hộp trắng, chỉ hiện ở mức đầy đủ. */
function chuThich(c, text, x, y, w, a, o = {}) {
  if (a <= 0.001 || !dayDu()) return;
  const sz = o.sz || 36, lh = Math.round(sz * 1.25), pad = 18;
  const dong = boChu(c, text, w - pad * 2, sz, o.w || 400);
  let bw = 0; c.font = F(sz, o.w || 400); for (const d of dong) bw = Math.max(bw, c.measureText(d).width); bw += pad * 2;
  const bh = dong.length * lh + pad * 2 - (lh - sz) + 6;
  const bx = o.center ? x - bw / 2 : x;
  c.save(); c.globalAlpha *= a;
  c.shadowColor = 'rgba(10,30,60,.18)'; c.shadowBlur = 16; c.shadowOffsetY = 4;
  rrect(c, bx, y, bw, bh, 14); c.fillStyle = o.nen || '#fff'; c.fill();
  c.shadowColor = 'transparent'; c.lineWidth = o.vien ? 3 : 1.5; c.strokeStyle = o.vien || C.line; c.stroke();
  c.fillStyle = o.color || C.ink; c.font = F(sz, o.w || 400); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  dong.forEach((d, i) => c.fillText(d, bx + pad, y + pad + sz * 0.88 + i * lh));
  c.restore();
}
function muiTen(c, x1, y1, x2, y2, o = {}) {
  const w = o.w || 5, hd = o.head || 22, col = o.color || C.ink;
  const a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round';
  if (o.dash) c.setLineDash(o.dash);
  const hx = x2 - Math.cos(a) * hd * 0.8, hy = y2 - Math.sin(a) * hd * 0.8;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(hx, hy); c.stroke(); c.setLineDash([]);
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.42) * hd, y2 - Math.sin(a - 0.42) * hd); c.lineTo(x2 - Math.cos(a + 0.42) * hd, y2 - Math.sin(a + 0.42) * hd); c.closePath(); c.fill();
  c.restore();
}
/** Mũi tên dọc theo một đường cong (mảng điểm), đầu mũi tên ở điểm cuối. */
function duongCong(c, pts, o = {}) {
  if (pts.length < 2) return;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.strokeStyle = o.color || C.ink; c.lineWidth = o.w || 5; c.lineCap = 'round'; c.lineJoin = 'round';
  if (o.dash) c.setLineDash(o.dash);
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts) c.lineTo(p[0], p[1]); c.stroke(); c.setLineDash([]);
  if (o.head) {
    const n = pts.length - 1; let k = n - 1; while (k > 0 && Math.hypot(pts[n][0] - pts[k][0], pts[n][1] - pts[k][1]) < 10) k--;
    const a = Math.atan2(pts[n][1] - pts[k][1], pts[n][0] - pts[k][0]); const hd = o.head; const [x2, y2] = pts[n];
    c.fillStyle = o.color || C.ink; c.beginPath(); c.moveTo(x2 + Math.cos(a) * 4, y2 + Math.sin(a) * 4);
    c.lineTo(x2 - Math.cos(a - 0.42) * hd, y2 - Math.sin(a - 0.42) * hd); c.lineTo(x2 - Math.cos(a + 0.42) * hd, y2 - Math.sin(a + 0.42) * hd); c.closePath(); c.fill();
  }
  c.restore();
}
function dauX(c, x, y, s, col) {
  c.save(); c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); c.restore();
}
function cham(c, x, y, r, fill, stroke) {
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); if (stroke) { c.lineWidth = 3; c.strokeStyle = stroke; c.stroke(); }
}

/* ---------- Cảnh 1: ném bóng từ Bắc Cực ---------- */
// Nhìn từ trên Bắc Cực, Trái Đất quay ngược chiều kim đồng hồ. Bóng ném từ cực (vận tốc quay ở cực bằng 0),
// nên trong hệ quán tính bóng bay thẳng theo bán kính; trong hệ quay cùng Trái Đất, toạ độ bị quay ngược −W·τ.
const S1 = { W: 0.15, t0: 4, tBay: 6, r0: 240, rD: 275, goc0: -Math.PI / 2 }; // W rad/giây hoạt hình; goc0: Hà Nội ở phía dưới tâm lúc t0
function veDia(c, cx, cy, quay, nhanHN) {
  const r = S1.rD;
  const g = c.createRadialGradient(cx, cy, 20, cx, cy, r); g.addColorStop(0, '#F4FAFE'); g.addColorStop(1, C.disc);
  c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = C.ocean; c.stroke();
  c.save(); c.strokeStyle = 'rgba(27,78,143,.28)'; c.lineWidth = 2;
  for (let k = 0; k < 12; k++) { const a = quay + (k * TAU) / 12; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + r * Math.cos(a), cy - r * Math.sin(a)); c.stroke(); }
  for (const rr of [S1.r0 * 0.5, S1.r0]) { c.beginPath(); c.arc(cx, cy, rr, 0, TAU); c.stroke(); }
  c.restore();
  // Hà Nội quay cùng đĩa
  const a = quay + S1.goc0; const hx = cx + S1.r0 * Math.cos(a), hy = cy - S1.r0 * Math.sin(a);
  cham(c, hx, hy, 13, C.green, '#fff');
  // mức tối giản: chữ 60 px đặt dưới chấm, căn giữa, để không chạm mép phải khung hình
  if (nhanHN && dayDu()) chu(c, ng('Hà Nội', 'Hanoi'), hx + 20, hy + 34, { sz: 30, w: 600, color: C.green });
  else if (nhanHN && toiGian()) chu(c, ng('Hà Nội', 'Hanoi'), hx + 10, hy + 84, { sz: 60, w: 600, align: 'center', color: C.green });
  cham(c, cx, cy, 9, C.navy, '#fff');
  return [hx, hy];
}
function viTriBong(tau) { // hệ quán tính, gốc ở cực, toạ độ toán (y lên); hướng ném = hướng Hà Nội lúc t0
  const a = S1.W * S1.t0 + S1.goc0; const s = (S1.r0 / S1.tBay) * tau;
  return [s * Math.cos(a), s * Math.sin(a)];
}
function quayDiem(p, g) { const cg = Math.cos(g), sg = Math.sin(g); return [p[0] * cg - p[1] * sg, p[0] * sg + p[1] * cg]; }
function canh1(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const L = [380, 470], R = [1060, 470];
  const tau = clamp(t - S1.t0, 0, S1.tBay);
  if (dayDu()) {
    chu(c, ng('(a) Nhìn từ vũ trụ', '(a) Seen from space'), L[0], 140, { sz: 32, w: 700, align: 'center', color: C.navy });
    chu(c, ng('(b) Nhìn từ mặt đất (quay cùng Trái Đất)', '(b) Seen from the ground (turning with Earth)'), R[0], 140, { sz: 32, w: 700, align: 'center', color: C.navy });
  }
  // (a) hệ quán tính: đĩa quay, bóng bay thẳng
  const quayA = S1.W * Math.min(t, S1.t0 + S1.tBay); // dừng ở lúc bóng chạm đất để so sánh
  veDia(c, L[0], L[1], quayA, dayDu()); // mức tối giản: nhãn 60 px chỉ đặt ở đĩa (b) cho khỏi tràn
  // mũi tên chiều quay quanh vành
  c.save(); c.strokeStyle = C.slate; c.lineWidth = 4; c.beginPath(); c.arc(L[0], L[1], S1.rD + 22, -2.2, -0.9); c.stroke(); c.restore();
  muiTen(c, L[0] + (S1.rD + 22) * Math.cos(-2.25), L[1] + (S1.rD + 22) * Math.sin(-2.25), L[0] + (S1.rD + 22) * Math.cos(-2.4), L[1] + (S1.rD + 22) * Math.sin(-2.4), { color: C.slate, w: 4, head: 20 });
  if (dayDu()) chu(c, ng('Trái Đất quay', 'Earth turns'), 60, 215, { sz: 30, color: C.slate });
  if (dayDu()) chu(c, ng('Bắc Cực', 'North Pole'), L[0] + 16, L[1] - 18, { sz: 30, w: 600, color: C.navy });
  // (b) hệ quay: đĩa đứng yên theo hướng lúc t0
  const quayB = S1.W * S1.t0;
  const [hbx, hby] = veDia(c, R[0], R[1], quayB, true);
  if (dayDu()) chu(c, ng('Bắc Cực', 'North Pole'), R[0] + 16, R[1] - 18, { sz: 30, w: 600, color: C.navy });
  if (t >= S1.t0 - 0.001) {
    const nb = 60, ptsA = [], ptsB = [];
    for (let k = 0; k <= nb; k++) {
      const s = (tau * k) / nb; const p = viTriBong(s);
      ptsA.push([L[0] + p[0], L[1] - p[1]]);
      const q = quayDiem(p, -S1.W * s);
      ptsB.push([R[0] + q[0], R[1] - q[1]]);
    }
    // đường dự định (đứt) ở hệ quay: thẳng từ cực tới Hà Nội
    duongCong(c, [[R[0], R[1]], [hbx, hby]], { color: C.slate, w: 3, dash: [12, 10] });
    duongCong(c, ptsA, { color: C.orange, w: 5 });
    duongCong(c, ptsB, { color: C.orange, w: 5 });
    const pa = ptsA[nb], pb = ptsB[nb];
    cham(c, pa[0], pa[1], 14, C.orange, '#fff'); cham(c, pb[0], pb[1], 14, C.orange, '#fff');
  }
  // chú thích
  chuThich(c, ng('Đứng ở Bắc Cực ném bóng thẳng về Hà Nội. Bóng có rơi trúng Hà Nội không?', 'Stand at the North Pole and throw a ball straight at Hanoi. Will it land on Hanoi?'), W / 2, 790, 1000, fade(t, 0.3, S1.t0 + 0.6), { center: true });
  const aKq = fade(t, S1.t0 + S1.tBay + 0.3, 99);
  chuThich(c, ng('Bóng bay thẳng; Hà Nội đã quay đi về phía Đông.', 'The ball flies straight; Hanoi has turned away to the east.'), L[0], 790, 620, aKq, { center: true });
  chuThich(c, ng('Người trên mặt đất thấy bóng lệch sang phải.', 'People on the ground see the ball curve to the right.'), R[0], 790, 620, aKq, { center: true, vien: C.orange, w: 600 });
  if (toiGian() && t > S1.t0 + S1.tBay) chu(c, ng('Lệch phải', 'Deflected right'), R[0], 880, { sz: 60, w: 700, align: 'center', color: C.orangeDark });
}

/* ---------- Cảnh 2: vận tốc quay theo vĩ độ ---------- */
const VI_DO_V = [0, 30, 60, 90];
const vQuay = (phi) => OMEGA * R_E * Math.cos((phi * Math.PI) / 180) * 3.6; // km/h
function veTraiDat(c, cx, cy, R, kinhTuyen = true) {
  const g = c.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.1, cx, cy, R); g.addColorStop(0, '#E9F5FD'); g.addColorStop(1, '#9CCDEB');
  c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = C.ocean; c.stroke();
  if (kinhTuyen) { c.save(); c.strokeStyle = 'rgba(27,78,143,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy - R); c.lineTo(cx, cy + R); c.stroke(); c.restore(); }
}
function vongViDo(c, cx, cy, R, phi, o = {}) {
  const y = cy - R * Math.sin((phi * Math.PI) / 180), hw = R * Math.cos((phi * Math.PI) / 180);
  c.save(); c.strokeStyle = o.color || 'rgba(27,78,143,.5)'; c.lineWidth = o.w || 2; if (o.dash) c.setLineDash(o.dash);
  c.beginPath(); c.ellipse(cx, y, Math.max(hw, 0.1), Math.max(hw * 0.12, 0.1), 0, 0, TAU); c.stroke(); c.restore();
  return [y, hw];
}
function canh2(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const cx = 430, cy = 540, R = 320;
  veTraiDat(c, cx, cy, R);
  // trục quay
  c.save(); c.strokeStyle = C.navy; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(cx, cy - R - 40); c.lineTo(cx, cy + R + 30); c.stroke(); c.restore();
  VI_DO_V.forEach((phi, i) => {
    const [y] = vongViDo(c, cx, cy, R, phi, phi === 0 ? { color: C.navy, w: 3 } : {});
    const u = ep(t, 19 + i * 1.6, 20.4 + i * 1.6);
    const len = 200 * Math.cos((phi * Math.PI) / 180) * u;
    const yy = y + R * Math.cos((phi * Math.PI) / 180) * 0.12; // điểm trên kinh tuyến giữa, mặt trước
    cham(c, cx, yy, 9, C.orange, '#fff');
    if (phi < 90) muiTen(c, cx, yy, cx + len, yy, { color: C.orange, w: 7, head: 24, a: u > 0 ? 1 : 0 });
    if (u > 0.3 && dayDu()) {
      const nhan = phi === 90 ? '0 km/h' : vn(Math.round(vQuay(phi))) + ' km/h';
      chu(c, `${phi}°: ${nhan}`, phi === 90 ? cx + 24 : cx + len + 16, yy + 11, { sz: 30, w: 600, color: C.ink, a: prog(u, 0.3, 1) });
    }
  });
  if (dayDu()) {
    chu(c, ng('Xích đạo', 'Equator'), cx - R + 14, cy - 18, { sz: 30, color: C.navy, w: 600 });
    chu(c, ng('→ hướng Đông', '→ eastward'), cx - R + 14, cy - R + 60, { sz: 30, color: C.orangeDark, w: 600 });
  }
  // bảng công thức bên phải
  const bx = 900, by = 190;
  if (coChu()) {
    if (dayDu()) {
      rrect(c, bx, by, 500, 150, 16); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
      chu(c, ng('Vận tốc dài hướng Đông', 'Eastward speed of the ground'), bx + 26, by + 50, { sz: 30, color: C.slate, halo: false });
      chu(c, 'v = Ω·R·cos φ', bx + 26, by + 115, { sz: 52, w: 700, color: C.navy, halo: false });
    } else {
      chu(c, 'v = Ω·R·cos φ', bx, by + 80, { sz: 60, w: 700, color: C.navy });
      const cuc = '0 km/h', xd = vn(Math.round(vQuay(0))) + ' km/h';
      chu(c, cuc, cx + 26, cy - R - 14, { sz: 60, w: 600, color: C.ink, a: ep(t, 24.3, 25) });
      chu(c, ng('Xích đạo:', 'Equator:'), cx + R + 40, cy - 4, { sz: 60, w: 600, color: C.navy, a: ep(t, 19.5, 20.4) });
      chu(c, xd, cx + R + 40, cy + 72, { sz: 60, w: 700, color: C.orangeDark, a: ep(t, 19.5, 20.4) });
    }
  }
  chuThich(c, ng('Mọi điểm quay một vòng trong cùng 23 giờ 56 phút. Vòng xích đạo dài nhất nên chạy nhanh nhất; ở cực vận tốc bằng 0.', 'Every point turns once in the same 23 h 56 min. The equator is the longest circle, so it moves fastest; at the pole the speed is 0.'), bx, 380, 500, fade(t, 25.5, 99), { sz: 30 });
  chuThich(c, ng('Vật đổi vĩ độ vẫn giữ vận tốc hướng Đông cũ, nên chạy nhanh hơn hoặc chậm hơn mặt đất bên dưới.', 'A moving object keeps its old eastward speed when it changes latitude, so it runs faster or slower than the ground below.'), bx, 650, 500, fade(t, 29, 99), { vien: C.orange, sz: 30 });
}

/* ---------- Cảnh 3: đi theo kinh tuyến ---------- */
function canh3(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const P = [{ x0: 110, chieu: 1 }, { x0: 770, chieu: -1 }]; // chieu 1: xích đạo → 60°N; −1: 60°N → xích đạo
  const yLat = (phi) => 600 - (phi / 60) * 380; // 0° ở y = 600, 60° ở y = 220
  const u = ep(t, 37, 45);
  P.forEach((p, k) => {
    const x0 = p.x0, w = 560, xm = x0 + w / 2;
    rrect(c, x0, 170, w, 470, 14); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
    c.save(); c.strokeStyle = 'rgba(27,78,143,.3)'; c.lineWidth = 2;
    for (const phi of [0, 30, 60]) { c.beginPath(); c.moveTo(x0 + 20, yLat(phi)); c.lineTo(x0 + w - 20, yLat(phi)); c.stroke(); }
    for (const dx of [-160, 0, 160]) { c.beginPath(); c.moveTo(xm + dx, 190); c.lineTo(xm + dx, 620); c.stroke(); }
    c.restore();
    if (dayDu()) {
      chu(c, k === 0 ? ng('Xích đạo → 60°N', 'Equator → 60°N') : ng('60°N → Xích đạo', '60°N → Equator'), xm, 152, { sz: 32, w: 700, align: 'center', color: C.navy });
      for (const phi of [0, 30, 60]) chu(c, phi === 0 ? '0°' : phi + '°N', x0 + w - 24, yLat(phi) - 10, { sz: 30, align: 'right', color: C.slate });
      chu(c, ng('Đông →', 'East →'), x0 + w - 24, 628, { sz: 30, align: 'right', color: C.slate, w: 600 });
    }
    const yA = k === 0 ? yLat(0) : yLat(60), yB = k === 0 ? yLat(60) : yLat(0);
    // đường nếu Trái Đất không quay + điểm đích dự kiến
    duongCong(c, [[xm, yA], [xm, yB]], { color: C.slate, w: 3, dash: [12, 10] });
    dauX(c, xm, yB, 16, C.slate);
    // đường thấy từ mặt đất: lệch dần sang phải hướng đi (Đông khi đi lên, Tây khi đi xuống)
    const n = 50, pts = [];
    for (let i = 0; i <= n; i++) { const s = (u * i) / n; pts.push([xm + p.chieu * 170 * s * s, lerp(yA, yB, s)]); }
    duongCong(c, pts, { color: C.orange, w: 6, head: u > 0.05 ? 24 : 0 });
    if (u <= 0.05) cham(c, xm, yA, 12, C.orange, '#fff');
    if (toiGian() && u > 0.9) chu(c, k === 0 ? ng('→ Đông', '→ East') : ng('Tây ←', 'West ←'), xm + p.chieu * 120, (yA + yB) / 2, { sz: 60, w: 700, align: 'center', color: C.orangeDark });
  });
  const a = fade(t, 45.3, 99);
  chuThich(c, ng('Mang vận tốc Đông lớn lên nơi mặt đất chạy chậm: vượt lên phía Đông.', 'Carries a large eastward speed to where the ground is slower: it pulls ahead to the east.'), 110, 670, 560, a, { sz: 30 });
  chuThich(c, ng('Mang vận tốc Đông nhỏ xuống nơi mặt đất chạy nhanh: tụt lại phía Tây.', 'Carries a small eastward speed to where the ground is faster: it falls behind to the west.'), 770, 670, 560, a, { sz: 30 });
  chuThich(c, ng('Cả hai đều lệch sang PHẢI hướng chuyển động.', 'Both are deflected to the RIGHT of their motion.'), W / 2, 850, 1240, fade(t, 47.5, 99), { center: true, w: 700, vien: C.orange });
  if (dayDu() && t < 45.3) {
    chu(c, ng('- - - nếu Trái Đất không quay', '- - - if Earth did not spin'), 110, 700, { sz: 30, color: C.slate });
    chu(c, ng('━ đường đi thấy từ mặt đất', '━ path seen from the ground'), 770, 700, { sz: 30, color: C.orangeDark, w: 600 });
  }
}

/* ---------- Cảnh 4: tham số f theo vĩ độ ---------- */
const MOC_F = [
  { phi: 10.8, vi: 'TP.HCM', en: 'Ho Chi Minh City' },
  { phi: 21, vi: 'Hà Nội', en: 'Hanoi' },
  { phi: 45, vi: '45°N', en: '45°N' },
  { phi: 90, vi: 'Cực', en: 'Pole' },
];
function mucManh(phi) {
  if (phi < 0.5) return ng('Không có lực Coriolis', 'No Coriolis force');
  if (phi < 15) return ng('Lệch yếu', 'Weak deflection');
  if (phi < 35) return ng('Lệch vừa', 'Moderate deflection');
  if (phi < 89.5) return ng('Lệch mạnh', 'Strong deflection');
  return ng('Lệch lớn nhất', 'Maximum deflection');
}
function canh4(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const phi = DK.viDo, f = fCor(phi);
  // địa cầu bên trái
  const gx = 290, gy = 560, gR = 230;
  veTraiDat(c, gx, gy, gR);
  vongViDo(c, gx, gy, gR, 0, { color: C.navy, w: 3 });
  const [yv, hw] = vongViDo(c, gx, gy, gR, phi, { color: C.orange, w: 5 });
  const nhay = ST.giam ? 1 : 0.75 + 0.25 * Math.sin((TAU * t) / 6);
  cham(c, gx, yv + hw * 0.12, 12 * nhay + 2, C.orange, '#fff');
  if (dayDu()) chu(c, `φ = ${vn(phi)}°N`, gx, gy - gR - 28, { sz: 34, w: 700, align: 'center', color: C.navy });
  if (toiGian()) {
    chu(c, `${vn(phi)}°N`, gx, gy - gR - 30, { sz: 60, w: 700, align: 'center', color: C.orangeDark });
    chu(c, ng('Vĩ độ →', 'Latitude →'), 1380, 930, { sz: 60, w: 600, align: 'right', color: C.slate });
  }
  // đồ thị f(φ)
  const X0 = 640, X1 = 1360, Y0 = 860, Y1 = 330, fMax = 1.5e-4;
  const px = (p) => X0 + ((X1 - X0) * p) / 90, py = (v) => Y0 - ((Y0 - Y1) * v) / fMax;
  c.save(); c.strokeStyle = C.slate; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(X0, Y1 - 20); c.lineTo(X0, Y0); c.lineTo(X1 + 20, Y0); c.stroke();
  c.strokeStyle = 'rgba(84,110,143,.25)'; c.lineWidth = 1.5;
  for (const v of [0.5e-4, 1e-4, 1.5e-4]) { c.beginPath(); c.moveTo(X0, py(v)); c.lineTo(X1, py(v)); c.stroke(); }
  c.restore();
  if (dayDu()) {
    for (const p of [0, 30, 60, 90]) chu(c, p + '°', px(p), Y0 + 40, { sz: 30, align: 'center', color: C.slate });
    for (const v of [0.5e-4, 1e-4, 1.5e-4]) chu(c, khoaHoc(v, 1), X0 - 14, py(v) + 10, { sz: 26, align: 'right', color: C.slate });
    chu(c, ng('Vĩ độ φ', 'Latitude φ'), X1, Y0 + 82, { sz: 30, align: 'right', color: C.slate, w: 600 });
    chu(c, 'f (s⁻¹)', X0 - 10, Y1 - 34, { sz: 30, color: C.slate, w: 600 });
  }
  const pts = []; for (let p = 0; p <= 90; p += 1) pts.push([px(p), py(fCor(p))]);
  duongCong(c, pts, { color: C.ocean, w: 5 });
  for (const m of MOC_F) {
    const x = px(m.phi), y = py(fCor(m.phi));
    cham(c, x, y, 8, '#fff', C.ocean);
    if (dayDu()) chu(c, LA_EN ? m.en : m.vi, m.phi > 80 ? x - 14 : x + 14, y + 36, { sz: 26, color: C.ocean, w: 600, align: m.phi > 80 ? 'right' : 'left' });
  }
  // điểm đang chọn
  const xs = px(phi), ys = py(f);
  c.save(); c.strokeStyle = C.orange; c.lineWidth = 2.5; c.setLineDash([8, 7]); c.beginPath(); c.moveTo(xs, Y0); c.lineTo(xs, ys); c.lineTo(X0, ys); c.stroke(); c.restore();
  cham(c, xs, ys, 14, C.orange, '#fff');
  // số đọc
  if (coChu()) {
    const sz = dayDu() ? 52 : 60;
    chu(c, `f = ${khoaHoc(f, 2)} s⁻¹`, 1360, 200, { sz, w: 700, align: 'right', color: C.navy });
    if (dayDu()) {
      chu(c, 'f = 2Ω·sin φ', 640, 200, { sz: 40, w: 600, color: C.slate });
      chu(c, mucManh(phi), 1360, 260, { sz: 34, w: 600, align: 'right', color: C.orangeDark });
    }
  }
}

/* ---------- Cảnh 5: mọi hướng đều lệch ---------- */
// Dao động quán tính, toạ độ toán (y lên), vận tốc ban đầu (u0, v0) đơn vị, θ = |f|τ, độ dài theo r = U/|f|.
function viTriQT(u0, v0, th, bac) {
  const s = Math.sin(th), k = 1 - Math.cos(th);
  return bac ? [u0 * s + v0 * k, v0 * s - u0 * k] : [u0 * s - v0 * k, v0 * s + u0 * k];
}
const HUONG = [{ u: 0, v: 1, vi: 'Bắc', en: 'N' }, { u: 1, v: 0, vi: 'Đông', en: 'E' }, { u: 0, v: -1, vi: 'Nam', en: 'S' }, { u: -1, v: 0, vi: 'Tây', en: 'W' }];
function canh5(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const bac = DK.banCau === 'bac';
  const cx = 560, cy = 530, r = 300, thMax = 1.1;
  const th = thMax * ep(t, 0.4, 6);
  // la bàn
  for (const h of HUONG) {
    const L = r * thMax;
    duongCong(c, [[cx, cy], [cx + h.u * L, cy - h.v * L]], { color: C.slate, w: 3, dash: [12, 10] });
    const pts = []; for (let i = 0; i <= 40; i++) { const p = viTriQT(h.u, h.v, (th * i) / 40, bac); pts.push([cx + r * p[0], cy - r * p[1]]); }
    duongCong(c, pts, { color: C.orange, w: 6, head: th > 0.05 ? 24 : 0 });
    if (dayDu()) {
      const L2 = L + 44; chu(c, LA_EN ? h.en : h.vi, cx + h.u * L2, cy - h.v * L2 + 11, { sz: 30, w: 600, align: 'center', color: C.slate });
    }
  }
  cham(c, cx, cy, 12, C.navy, '#fff');
  if (coChu()) {
    const tieuDe = bac ? ng('Bắc bán cầu: lệch PHẢI', 'Northern Hemisphere: deflected RIGHT') : ng('Nam bán cầu: lệch TRÁI', 'Southern Hemisphere: deflected LEFT');
    if (dayDu()) chu(c, tieuDe, 1390, 170, { sz: 36, w: 700, align: 'right', color: C.orangeDark });
    else chu(c, bac ? ng('Lệch phải', 'Right') : ng('Lệch trái', 'Left'), 1360, 300, { sz: 60, w: 700, align: 'right', color: C.orangeDark });
  }
  chuThich(c, ng('Đi về hướng nào cũng bị lệch, kể cả Đông và Tây. Lệch về phía nào chỉ phụ thuộc bán cầu.', 'Every direction is deflected, east and west included. Which side depends only on the hemisphere.'), 1000, 400, 400, fade(t, 6, 99, 0.4));
  if (dayDu()) chu(c, ng('- - - đường đi nếu không có Coriolis', '- - - path without Coriolis'), 1390, 800, { sz: 30, color: C.slate, align: 'right' });
}

/* ---------- Cảnh 6: dao động quán tính ---------- */
function soDep(x) { const e = 10 ** Math.floor(Math.log10(x)); const m = x / e; return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * e; }
function canh6(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const phi = DK.viDoQT, U = DK.tocDo, f = fCor(phi);
  const rKm = U / f / 1000, TGio = TAU / f / 3600;
  const cx = 470, cy = 520, rPx = 290;
  // lưới nền
  c.save(); c.strokeStyle = 'rgba(27,78,143,.12)'; c.lineWidth = 1.5;
  for (let x = cx - 360; x <= cx + 360; x += 60) { c.beginPath(); c.moveTo(x, 160); c.lineTo(x, 880); c.stroke(); }
  for (let y = 160; y <= 880; y += 60) { c.beginPath(); c.moveTo(cx - 360, y); c.lineTo(cx + 360, y); c.stroke(); }
  c.restore();
  // Bắc bán cầu: quay theo chiều kim đồng hồ. Bắt đầu ở đỉnh vòng, đi về phía Đông.
  const goc = (TAU * t) / 8; // 8 s hoạt hình = một chu kỳ quán tính
  c.save(); c.strokeStyle = 'rgba(240,120,0,.25)'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, rPx, 0, TAU); c.stroke(); c.restore();
  const vet = []; const dai = Math.min(goc, TAU * 0.6);
  for (let i = 0; i <= 50; i++) { const g = goc - dai + (dai * i) / 50; vet.push([cx + rPx * Math.sin(g), cy - rPx * Math.cos(g)]); }
  duongCong(c, vet, { color: C.orange, w: 6 });
  const x = cx + rPx * Math.sin(goc), y = cy - rPx * Math.cos(goc);
  // vận tốc (tiếp tuyến, theo chiều kim đồng hồ) và lực Coriolis (hướng tâm, bên phải hướng đi)
  muiTen(c, x, y, x + 120 * Math.cos(goc), y + 120 * Math.sin(goc), { color: C.navy, w: 6, head: 24 });
  muiTen(c, x, y, x + (cx - x) * 0.36, y + (cy - y) * 0.36, { color: C.red, w: 6, head: 24 });
  cham(c, x, y, 14, C.orange, '#fff');
  cham(c, cx, cy, 6, C.slate);
  if (dayDu()) {
    // chú giải cố định thay cho nhãn bám theo hạt
    muiTen(c, 90, 180, 150, 180, { color: C.navy, w: 6, head: 22 }); chu(c, ng('Vận tốc', 'Velocity'), 165, 191, { sz: 30, color: C.navy, w: 600 });
    muiTen(c, 90, 228, 150, 228, { color: C.red, w: 6, head: 22 }); chu(c, ng('Lực Coriolis', 'Coriolis force'), 165, 239, { sz: 30, color: C.red, w: 600 });
    // thước tỉ lệ
    const kmPx = rKm / rPx; const bar = soDep(kmPx * 220); const barPx = bar / kmPx;
    c.save(); c.strokeStyle = C.ink; c.lineWidth = 4; c.beginPath(); c.moveTo(110, 900); c.lineTo(110 + barPx, 900); c.moveTo(110, 888); c.lineTo(110, 912); c.moveTo(110 + barPx, 888); c.lineTo(110 + barPx, 912); c.stroke(); c.restore();
    chu(c, vn(bar, bar < 1 ? 1 : 0) + ' km', 110 + barPx + 16, 911, { sz: 30, w: 600 });
  }
  // bảng số bên phải
  if (coChu()) {
    const bx = 900;
    if (dayDu()) {
      rrect(c, bx, 170, 480, 485, 16); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
      const dong = [
        [ng('Vĩ độ', 'Latitude'), vn(phi) + '°N'],
        [ng('Tốc độ U', 'Speed U'), vn(U, 1) + ' m/s'],
        ['f', khoaHoc(f, 2) + ' s⁻¹'],
      ];
      dong.forEach(([k, v], i) => { chu(c, k, bx + 26, 230 + i * 56, { sz: 30, color: C.slate, halo: false }); chu(c, v, bx + 454, 230 + i * 56, { sz: 30, w: 600, align: 'right', halo: false }); });
      chu(c, ng('Bán kính r = U / f', 'Radius r = U / f'), bx + 26, 440, { sz: 30, color: C.slate, halo: false });
      chu(c, vn(rKm, rKm < 10 ? 1 : 0) + ' km', bx + 26, 494, { sz: 48, w: 700, color: C.navy, halo: false });
      chu(c, ng('Chu kỳ T = 2π / f', 'Period T = 2π / f'), bx + 26, 570, { sz: 30, color: C.slate, halo: false });
      chu(c, vn(TGio, 1) + ng(' giờ', ' h'), bx + 26, 624, { sz: 48, w: 700, color: C.orangeDark, halo: false });
    } else {
      chu(c, 'T = ' + vn(TGio, 1) + ng(' giờ', ' h'), 1380, 260, { sz: 60, w: 700, align: 'right', color: C.orangeDark });
      chu(c, ng('Vận tốc', 'Velocity'), 1380, 430, { sz: 60, w: 600, align: 'right', color: C.navy });
      chu(c, ng('Lực Coriolis', 'Coriolis force'), 1380, 520, { sz: 60, w: 600, align: 'right', color: C.red });
    }
  }
  chuThich(c, ng('8 giây hoạt hình = một chu kỳ thực. Lực Coriolis luôn vuông góc với vận tốc nên chỉ bẻ hướng, không làm nhanh hay chậm.', '8 s of animation = one real period. The Coriolis force is always at right angles to the velocity, so it turns the water without speeding it up or slowing it down.'), 900, 672, 480, 1, { sz: 30 });
}

/* ---------- Cảnh 7: số Rossby ---------- */
const VI_DU_RO = [
  { vi: 'Nước xả bồn rửa', en: 'Sink draining', U: 0.1, L: 0.5, uTxt: '0,1 m/s', lTxt: '0,5 m', uEn: '0.1 m/s', lEn: '0.5 m' },
  { vi: 'Bão', en: 'Tropical storm', U: 30, L: 5e5, uTxt: '30 m/s', lTxt: '500 km', uEn: '30 m/s', lEn: '500 km' },
  { vi: 'Xoáy đại dương', en: 'Ocean eddy', U: 0.5, L: 1e5, uTxt: '0,5 m/s', lTxt: '100 km', uEn: '0.5 m/s', lEn: '100 km' },
];
function canh7(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const f = fCor(21);
  const X0 = 560, X1 = 1340, lo = -2, hi = 4;
  const px = (ro) => X0 + ((X1 - X0) * (Math.log10(ro) - lo)) / (hi - lo);
  if (coChu()) {
    if (dayDu()) {
      chu(c, 'Ro = U / (f·L)', 80, 180, { sz: 48, w: 700, color: C.navy });
      chu(c, ng(`f ở Hà Nội (21°N) = ${khoaHoc(f, 2)} s⁻¹`, `f at Hanoi (21°N) = ${khoaHoc(f, 2)} s⁻¹`), 80, 232, { sz: 30, color: C.slate });
    } else {
      chu(c, 'Ro = U / (f·L)', 40, 200, { sz: 60, w: 700, color: C.navy });
      chu(c, ng('Coriolis chi phối', 'Coriolis dominates'), px(1) - 24, 910, { sz: 60, w: 600, align: 'right', color: C.orangeDark });
      chu(c, ng('không đáng kể', 'negligible'), px(1) + 24, 910, { sz: 60, w: 600, color: C.slate });
    }
  }
  // nền hai vùng
  const yTop = 290, yBot = 820;
  c.fillStyle = 'rgba(240,120,0,.10)'; c.fillRect(X0, yTop, px(1) - X0, yBot - yTop);
  c.fillStyle = 'rgba(84,110,143,.08)'; c.fillRect(px(1), yTop, X1 - px(1), yBot - yTop);
  c.save(); c.strokeStyle = C.orange; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(px(1), yTop); c.lineTo(px(1), yBot + 10); c.stroke(); c.restore();
  c.save(); c.strokeStyle = C.slate; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X0, yBot); c.lineTo(X1, yBot); c.stroke(); c.restore();
  if (dayDu()) {
    for (let e = lo; e <= hi; e++) { const x = px(10 ** e); c.fillStyle = C.slate; c.fillRect(x - 1, yBot, 2, 12); chu(c, e === 0 ? '1' : '10' + String(e).split('').map((ch) => SUP[ch]).join(''), x, yBot + 46, { sz: 30, align: 'center', color: C.slate }); }
    chu(c, ng('Coriolis chi phối', 'Coriolis dominates'), (X0 + px(1)) / 2, yTop + 40, { sz: 30, w: 600, align: 'center', color: C.orangeDark });
    chu(c, ng('Coriolis không đáng kể', 'Coriolis negligible'), (px(1) + X1) / 2, yTop + 40, { sz: 30, w: 600, align: 'center', color: C.slate });
    chu(c, ng('Số Rossby Ro (thang log)', 'Rossby number Ro (log scale)'), X1, yBot + 92, { sz: 30, align: 'right', color: C.slate });
  }
  VI_DU_RO.forEach((v, i) => {
    const a = ep(t, 53 + i * 3, 54 + i * 3); if (a <= 0) return;
    const ro = v.U / (f * v.L); const y = 400 + i * 150;
    c.save(); c.globalAlpha = a;
    c.save(); c.strokeStyle = 'rgba(84,110,143,.35)'; c.lineWidth = 2; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(X0, y); c.lineTo(px(ro), y); c.stroke(); c.restore();
    cham(c, px(ro), y, 16, i === 0 ? C.slate : C.orange, '#fff');
    if (dayDu()) {
      chu(c, LA_EN ? v.en : v.vi, 80, y - 6, { sz: 34, w: 700, color: C.navy });
      chu(c, `U = ${LA_EN ? v.uEn : v.uTxt}, L = ${LA_EN ? v.lEn : v.lTxt}`, 80, y + 36, { sz: 26, color: C.slate });
      const roTxt = 'Ro ≈ ' + (ro >= 100 ? vn(Math.round(ro / 100) * 100) : vn(ro, 1));
      chu(c, roTxt, px(ro) + (ro > 1000 ? -26 : 26), y - 26, { sz: 30, w: 700, align: ro > 1000 ? 'right' : 'left', color: C.ink });
    } else if (toiGian()) {
      chu(c, LA_EN ? v.en : v.vi, 40, y + 20, { sz: 60, w: 700, color: C.navy });
      chu(c, 'Ro ≈ ' + (ro >= 100 ? vn(Math.round(ro / 100) * 100) : vn(ro, 1)), px(ro) + (ro > 1000 ? -30 : 30), y - 14, { sz: 60, w: 700, align: ro > 1000 ? 'right' : 'left', color: C.ink });
    }
    c.restore();
  });
  chuThich(c, ng('Bồn rửa quá nhỏ và nước chảy quá nhanh: chiều xoáy do hình dạng bồn quyết định, không do bán cầu.', 'A sink is too small and drains too fast: its swirl is set by the basin shape, not the hemisphere.'), 740, 100, 640, fade(t, 62.5, 99), { sz: 30, vien: C.orange });
}

/* ---------- Cảnh 8: đai gió ---------- */
// Mỗi đai: vĩ độ giữa, hướng đi thẳng ban đầu (theo kinh tuyến, +1 = lên Bắc) và hướng lệch cuối (độ, toạ độ màn hình).
const DAI = [
  { phi: 75, len: -1, gocCuoi: 160, vi: 'Gió Đông cực', en: 'Polar easterlies', n: 1 },
  { phi: 45, len: 1, gocCuoi: -25, vi: 'Gió Tây ôn đới', en: 'Westerlies', n: 2 },
  { phi: 15, len: -1, gocCuoi: 160, vi: 'Mậu dịch Đông Bắc', en: 'NE trade winds', n: 2 },
  { phi: -15, len: 1, gocCuoi: 200, vi: 'Mậu dịch Đông Nam', en: 'SE trade winds', n: 2 },
  { phi: -45, len: -1, gocCuoi: 25, vi: 'Gió Tây ôn đới', en: 'Westerlies', n: 2 },
  { phi: -75, len: 1, gocCuoi: 200, vi: 'Gió Đông cực', en: 'Polar easterlies', n: 1 },
];
const AP = [{ phi: 90, k: 'H' }, { phi: 60, k: 'L' }, { phi: 30, k: 'H' }, { phi: 0, k: 'L' }, { phi: -30, k: 'H' }, { phi: -60, k: 'L' }, { phi: -90, k: 'H' }];
function canh8(c, t) {
  c.fillStyle = C.pale; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const cx = 440, cy = 520, R = toiGian() ? 340 : 360; // tối giản: chữ H, L cỡ 60 px cần thêm chỗ ở hai cực
  veTraiDat(c, cx, cy, R, false);
  for (const p of [-60, -30, 0, 30, 60]) vongViDo(c, cx, cy, R, p, p === 0 ? { color: C.navy, w: 3 } : { dash: [8, 6] });
  const u = ep(t, 71, 78);
  for (const d of DAI) {
    const y = cy - R * Math.sin((d.phi * Math.PI) / 180), hw = R * Math.cos((d.phi * Math.PI) / 180);
    const xs = d.n === 1 ? [cx] : [cx - hw * 0.42, cx + hw * 0.42];
    const g0 = d.len > 0 ? -90 : 90; // thẳng theo kinh tuyến trên màn hình
    let g1 = d.gocCuoi; if (g1 - g0 > 180) g1 -= 360; if (g0 - g1 > 180) g1 += 360;
    const g = ((lerp(g0, g1, u)) * Math.PI) / 180;
    const L = d.n === 1 ? 70 : 90;
    for (const x of xs) muiTen(c, x - (L / 2) * Math.cos(g), y - (L / 2) * Math.sin(g), x + (L / 2) * Math.cos(g), y + (L / 2) * Math.sin(g), { color: C.orange, w: 7, head: 24 });
  }
  // vùng áp ở vành trái
  if (coChu()) {
    for (const a of AP) {
      const ang = (a.phi * Math.PI) / 180; const x = cx - (R + 40) * Math.cos(ang), y = cy - (R + 40) * Math.sin(ang);
      chu(c, a.k, x, y + 14, { sz: dayDu() ? 38 : 60, w: 700, align: 'center', color: a.k === 'H' ? C.red : C.ocean });
    }
  }
  if (dayDu()) {
    DAI.forEach((d) => {
      const y = cy - R * Math.sin((d.phi * Math.PI) / 180);
      chu(c, LA_EN ? d.en : d.vi, 830, y + 11, { sz: 30, w: 600, color: C.navy, a: prog(u, 0.6, 1) });
    });
    for (const p of [60, 30, 0, -30, -60]) {
      const y = cy - R * Math.sin((p * Math.PI) / 180);
      chu(c, p === 0 ? '0°' : Math.abs(p) + (p > 0 ? '°N' : '°S'), cx + R * Math.cos((p * Math.PI) / 180) + 14, y + 10, { sz: 26, color: C.slate });
    }
    chu(c, ng('H: áp cao', 'H: high pressure'), 1110, 150, { sz: 30, color: C.red, w: 600 });
    chu(c, ng('L: áp thấp', 'L: low pressure'), 1110, 192, { sz: 30, color: C.ocean, w: 600 });
  }
  if (toiGian()) {
    DAI.forEach((d) => {
      const y = cy - R * Math.sin((d.phi * Math.PI) / 180);
      chu(c, LA_EN ? d.en : d.vi, 806, y + 21, { sz: 60, w: 600, color: C.navy, a: prog(u, 0.6, 1) });
    });
    chu(c, ng('H áp cao', 'H high'), 806, cy + 21, { sz: 60, w: 700, color: C.red });
    chu(c, ng('L áp thấp', 'L low'), 1112, cy + 21, { sz: 60, w: 700, color: C.ocean });
  }
  chuThich(c, ng('Gió từ áp cao về áp thấp bị Coriolis bẻ lệch: phải ở Bắc, trái ở Nam bán cầu.', 'Air flowing from high to low pressure is bent: right in the north, left in the south.'), 1115, 650, 310, fade(t, 78.5, 99), { sz: 30, vien: C.orange });
}

/* ---------- khung: tiêu đề, dải đáy ---------- */
function veKhung(c, i) {
  c.fillStyle = C.navy; c.fillRect(0, 0, W, 80); c.fillStyle = C.orange; c.fillRect(0, 80, W, 6);
  if (coChu()) {
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#fff';
    if (toiGian()) { c.font = F(60, 700); c.fillText(CANH[i].ten, 28, 64, W - 56); }
    else {
      const chip = ng('Cảnh ', 'Scene ') + (i + 1) + ' / ' + CANH.length; c.font = F(30, 600); const cw = c.measureText(chip).width + 30;
      c.font = F(44, 700); c.fillText(CANH[i].ten, 32, 56, W - cw - 90);
      rrect(c, W - 28 - cw, 17, cw, 46, 23); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.stroke();
      c.font = F(30, 600); c.fillStyle = '#fff'; c.fillText(chip, W - 28 - cw + 15, 50);
    }
  }
  c.fillStyle = '#fff'; c.fillRect(0, SRC_Y, W, H - SRC_Y); c.fillStyle = '#DCE5EF'; c.fillRect(0, SRC_Y, W, 1);
  if (dayDu()) {
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const note = GHI_CHU[CANH[i].id];
    if (note) { c.font = F(22); c.fillStyle = C.slate; c.fillText(note, W / 2, SRC_Y + 34); }
    c.font = F(22, 400, true); c.fillStyle = C.slate; c.fillText(NGUON_1, W / 2, SRC_Y + 78, W - 40); c.fillText(NGUON_2, W / 2, SRC_Y + 106, W - 40);
    c.textAlign = 'left';
  }
}

const VE_CANH = [canh1, canh2, canh3, canh4, canh5, canh6, canh7, canh8];
function ve(t, idCanh) {
  let i = CANH.findIndex((k) => k.id === idCanh); if (i < 0) i = 0;
  const c = ctx;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H);
  c.setLineDash([]); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.save(); c.beginPath(); c.rect(0, TOP, W, SRC_Y - TOP); c.clip();
  VE_CANH[i](c, t);
  c.restore();
  veKhung(c, i);
}

HMO.dangKy({
  canh: CANH.map(({ id, batDau, ketThuc, lap, dieuKhien }) => (lap != null ? { id, lap, dieuKhien } : { id, batDau, ketThuc })),
  thoiLuong: THOI_LUONG,
  khoiTao(sanKhau, mt) {
    dpr = mt.dpr; ST.giam = !!mt.giamChuyenDong;
    cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx = cv.getContext('2d');
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', ng('Hoạt hình hiệu ứng Coriolis: ném bóng trên Trái Đất quay, vận tốc quay theo vĩ độ, tham số f, dao động quán tính, số Rossby và các đai gió toàn cầu',
      'Animation of the Coriolis effect: a ball thrown on the spinning Earth, rotation speed by latitude, the parameter f, inertial oscillations, the Rossby number and the global wind belts'));
    sanKhau.append(cv);
    if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Lực ạ'))).then(() => HMO.yeuCauVe(), () => {});
  },
  ve,
  datNhan(muc) { ST.muc = muc; },
  khiDoi(id, v) {
    if (id === 'vi-do') DK.viDo = Number(v);
    else if (id === 'ban-cau') DK.banCau = v;
    else if (id === 'vi-do-qt') DK.viDoQT = Number(v);
    else if (id === 'toc-do') DK.tocDo = Number(v);
  },
  huy() { cv.remove(); },
});
