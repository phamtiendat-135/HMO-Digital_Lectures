// Phần dùng chung của ba bản xem thử "Các đới gió": giải mã số liệu ERA5, bản đồ, trường gió, hạt gió, ký hiệu.
// Mọi hàm vẽ nhận c (ngữ cảnh canvas) và là hàm thuần của tham số. Quy ước màu của cả bài:
// XANH = gió đông (thổi từ phía đông tới, u < 0); CAM = gió tây (thổi từ phía tây tới, u > 0).
import { W, SRC_Y, TOP, C, F, TAU, ST, vn, ng, clamp, lerp, prog, ease, ep, fade, chu as chu0, chuThich, nhanHop as nhanHop0, nhanDao, rongChu, muiTen, dongChu, rrect, oval, coChu, dayDu, toiGian } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { PARACEL, SPRATLY } from '../van-chuyen-ekman/bando-du-lieu.js';

export const M = { dong: '#1557B0', tay: '#E36A00', bien: '#E4F0F8', dat: '#EDE3CC', vien: '#A8987A', luoi: '#9DB4CC', cao: '#7A1F5C', thap: '#0E7C74', gradient: '#C62828', coriolis: '#5B35A8', masat: '#4F5B6B', gio: '#0A2E5C' };
export const mauGio = (u) => (u < 0 ? M.dong : M.tay);
export const VUNG = { x: 0, y: TOP, w: W, h: SRC_Y - TOP };

/* Chữ và hộp nhãn của kho, thêm một việc: tự dời ngang cho khỏi tràn mép hình (o.den: mép phải, mặc định cả khung). */
const dich = (c, s, x, o, dem, w0) => { const r = rongChu(c, s, toiGian() ? Math.max(60, o.szTG || 60) : Math.max(30, o.sz || 30), o.w || w0) + dem * 2, t = o.align === 'right' ? x - r : o.align === 'center' ? x - r / 2 : x; return clamp(t, 10, Math.max(10, (o.den || W) - 10 - r)) - t; };
export const chu = (c, s, x, y, o = {}) => { if (!s || o.a === 0 || !coChu() || (toiGian() && !o.chinh)) return; chu0(c, s, x + dich(c, s, x, o, 0, 400), y, o); };
export const nhanHop = (c, s, x, y, o = {}) => { if (!s || o.a === 0 || !coChu() || (toiGian() && !o.chinh)) return; nhanHop0(c, s, x + dich(c, s, x, o, 10, 600), y, o); };

/* ---------- giải mã ---------- */
const byte = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
export const giai8 = (s, k = 1) => { const a = new Int8Array(byte(s).buffer), o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] * k; return o; };
export const giai16 = (s, k = 1) => { const a = new Int16Array(byte(s).buffer), o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] * k; return o; };
/** Đường bờ: chuỗi [số điểm, loại, x0, y0, dx, dy, …]; loại 0 là đất, 1 là biển kín. */
export function giaiBo(s, dv) {
  const a = new DataView(byte(s).buffer), n = a.byteLength; let i = 0;
  const so = () => { const v = a.getInt8(i++); if (v !== -128) return v; const r = a.getInt16(i, true); i += 2; return r; };
  const ra = [];
  while (i < n) { const m = so(), loai = so(); let x = so(), y = so(); const p = [x * dv, y * dv]; for (let k = 1; k < m; k++) { x += so(); y += so(); p.push(x * dv, y * dv); } ra.push({ loai, p }); }
  return ra;
}
const duongBo = (ds, loai) => { const p = new Path2D(); for (const v of ds) if (v.loai === loai) { const q = v.p; p.moveTo(q[0], q[1]); for (let k = 2; k < q.length; k += 2) p.lineTo(q[k], q[k + 1]); p.closePath(); } return p; };
export const taoBo = (s, dv) => { const ds = giaiBo(s, dv); return { ds, dat: duongBo(ds, 0), ho: duongBo(ds, 1) }; };

/* ---------- khung nhìn: kinh vĩ độ → điểm ảnh ---------- */
/** cx, cy: tâm (độ); k: px mỗi độ kinh; ky: px mỗi độ vĩ; v: khung chữ nhật. quanh: bản đồ cả thế giới, kinh độ quấn vòng. */
export function may(cx, cy, k, o = {}) {
  const v = o.v || VUNG, ky = o.ky || k, mx = v.x + v.w / 2, my = v.y + v.h / 2, q = o.quanh;
  return { cx, cy, k, ky, v, quanh: q, x: (l) => mx + (q ? ((l - cx + 540) % 360 + 360) % 360 - 180 : l - cx) * k, y: (b) => my - (b - cy) * ky, l0: cx - v.w / 2 / k, l1: cx + v.w / 2 / k, b0: cy - v.h / 2 / ky, b1: cy + v.h / 2 / ky };
}
export const giuaMay = (a, b, u) => may(lerp(a.cx, b.cx, u), lerp(a.cy, b.cy, u), a.k * (b.k / a.k) ** u, { v: a.v, ky: a.ky * (b.ky / a.ky) ** u });
export function trongKhung(c, m, f) { c.save(); c.beginPath(); c.rect(m.v.x, m.v.y, m.v.w, m.v.h); c.clip(); f(); c.restore(); }
/** Vẽ một lần lên canvas phụ rồi dùng lại: nền bản đồ đứng yên không phải vẽ lại mỗi khung hình. */
const ANH = new Map();
export function anhNen(c, khoa, ve) {
  const q = ST.dpr || 1; khoa += '|' + q; let a = ANH.get(khoa);
  if (!a) { a = document.createElement('canvas'); a.width = Math.round(W * q); a.height = Math.round(1080 * q); const g = a.getContext('2d'); g.scale(q, q); ve(g); if (ANH.size > 5) ANH.delete(ANH.keys().next().value); ANH.set(khoa, a); }
  c.drawImage(a, 0, 0, W, 1080);
}
export const nenBanDo = (c, m, bo, ten, o = {}) => anhNen(c, [ten, m.cx, m.cy, m.k, m.ky, m.v.w].join(','), (g) => veBanDo(g, m, bo, o));
export function veBanDo(c, m, bo, o = {}) {
  c.fillStyle = o.bien || M.bien; c.fillRect(m.v.x, m.v.y, m.v.w, m.v.h);
  trongKhung(c, m, () => {
    for (const dx of m.quanh ? [0, 360, -360] : [0]) {
      if (m.quanh && (180 + dx < m.l0 || -180 + dx > m.l1)) continue;
      c.save(); c.translate(m.v.x + m.v.w / 2 - (m.cx - dx) * m.k, m.v.y + m.v.h / 2 + m.cy * m.ky); c.scale(m.k, -m.ky);
      c.fillStyle = o.dat || M.dat; c.fill(bo.dat); c.fillStyle = o.bien || M.bien; c.fill(bo.ho);
      c.strokeStyle = o.vien || M.vien; c.lineWidth = (o.net || 1.3) / m.k; c.lineJoin = 'round'; c.stroke(bo.dat); c.stroke(bo.ho); c.restore();
    }
  });
}
export const viDo = (b) => (Math.abs(b) < 0.05 ? '0°' : vn(Math.abs(b), Math.abs(b - Math.round(b)) < 0.05 ? 0 : 1) + (b > 0 ? '°N' : '°S'));
export function luoiVi(c, m, ds, o = {}) {
  c.save();
  for (const b of ds) {
    const y = m.y(b); if (y < m.v.y + 4 || y > m.v.y + m.v.h - 4) continue;
    c.strokeStyle = b === 0 ? '#5E7894' : M.luoi; c.lineWidth = b === 0 ? 2.5 : 1.4; c.globalAlpha = o.a == null ? (b === 0 ? 0.9 : 0.65) : o.a; c.setLineDash(b === 0 ? [] : [7, 8]);
    c.beginPath(); c.moveTo(m.v.x, y); c.lineTo(m.v.x + m.v.w, y); c.stroke();
    if (o.nhan !== false) { c.setLineDash([]); c.globalAlpha = 1; chu(c, b === 0 ? ng('Xích đạo', 'Equator') : viDo(b), m.v.x + 12, y - 8, { sz: 30, color: '#3D5670', w: b === 0 ? 600 : 400, haloColor: '#FFFFFFD8' }); }
  }
  c.restore();
}
/** Hai quần đảo của Việt Nam: chấm ở tọa độ thật (specs/toa-do-dao.md) và nhãn. */
export function haiQuanDao(c, m, o = {}) {
  const r = clamp(m.k * 0.055, 1.3, 2.6), sz = o.sz || (m.k > 20 ? 24 : 22);
  for (const p of [PARACEL, SPRATLY]) for (const [l, b] of p) oval(c, m.x(l), m.y(b), r, r, C.orangeDark);
  if (!coChu() || o.nhan === false) return;
  const g = (s1, s2, l, b, dy = 0) => nhanDao(c, `*${s1}*\n${s2}`, Math.min(m.x(l) + 10, m.v.x + m.v.w - (toiGian() ? o.szTG || 30 : sz) * 7.3 - 6), m.y(b) + dy, { sz, szTG: o.szTG || 30, align: o.align });
  g(ng('QĐ Hoàng Sa', 'Hoang Sa Is.'), ng('(Việt Nam)', '(Viet Nam)'), 112.8, 17.3, o.dy1 || 0); g(ng('QĐ Trường Sa', 'Truong Sa Is.'), ng('(Việt Nam)', '(Viet Nam)'), o.ts ? o.ts[0] : 115.7, o.ts ? o.ts[1] : 10.6, o.dy2 || 0);
}

/* ---------- trường gió ---------- */
/** Lưới đều: mảng u, v theo [j vĩ][i kinh] (hoặc [i][j] nếu kinhTruoc). Trả về hàm (kinh, vĩ, ra) → ghi ra[0], ra[1]. */
export function truongLuoi({ u, v, nx, ny, l0, b0, d, kinhTruoc = false, quanh = false }) {
  const id = kinhTruoc ? (i, j) => i * ny + j : (i, j) => j * nx + i;
  return (l, b, r) => {
    let x = (l - l0) / d; if (quanh) x = ((x % nx) + nx) % nx;
    const y = (b - b0) / d; if (y < 0 || y > ny - 1 || (!quanh && (x < 0 || x > nx - 1))) { r[0] = r[1] = NaN; return r; }
    const i = Math.min(Math.floor(x), quanh ? nx - 1 : nx - 2), j = Math.min(Math.floor(y), ny - 2), p = x - i, q = y - j, i1 = quanh ? (i + 1) % nx : i + 1;
    const a = (1 - p) * (1 - q), e = p * (1 - q), f = (1 - p) * q, g = p * q, A = id(i, j), B = id(i1, j), D = id(i, j + 1), E = id(i1, j + 1);
    r[0] = u[A] * a + u[B] * e + u[D] * f + u[E] * g; r[1] = v[A] * a + v[B] * e + v[D] * f + v[E] * g; return r;
  };
}
export const tronTruong = (f, g, s) => { if (s <= 0) return f; if (s >= 1) return g; const q = [0, 0]; return (l, b, r) => { f(l, b, r); g(l, b, q); r[0] += (q[0] - r[0]) * s; r[1] += (q[1] - r[1]) * s; return r; }; };

/* ---------- hạt gió ---------- */
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const NHO_HAT = new Map();
/** n hạt gieo đều trong khung [l0, b0, l1, b1] (độ), mỗi hạt có pha và tuổi thọ riêng; mật độ theo cos vĩ độ nếu cos = true. */
export function gieo(khoa, n, [l0, b0, l1, b1], cos = false) {
  if (NHO_HAT.has(khoa)) return NHO_HAT.get(khoa);
  const h = []; for (let i = 1; h.length < n && i < n * 4; i++) { const b = b0 + (b1 - b0) * halton(i, 3); if (cos && halton(i, 7) > Math.cos((b * Math.PI) / 180) + 0.12) continue; h.push({ l: l0 + (l1 - l0) * halton(i, 2), b, p: halton(i, 5), T: 4.2 + 2.6 * halton(i, 11) }); }
  NHO_HAT.set(khoa, h); return h;
}
const R2 = [0, 0];
/** Hạt gió chạy dọc đường dòng của trường tức thời. toc: số độ kinh đi được mỗi giây hoạt hình khi gió 1 m/s; duoi: độ dài vệt (giây). */
export function veGio(c, truong, m, hat, t, o = {}) {
  const toc = o.toc || 0.35, duoi = o.duoi || 0.85, dt = o.dt || 0.12, a0 = o.a == null ? 1 : o.a, r = o.r || 2.6, che = o.che, mau = o.mau;
  const gx = new Map(), px = [], X0 = m.v.x - 60, X1 = m.v.x + m.v.w + 60, Y0 = m.v.y - 60, Y1 = m.v.y + m.v.h + 60, nd = Math.max(2, Math.round(duoi / dt));
  const td = ST.giam ? 1.7 : t;
  for (const h of hat) {
    const xs = m.x(h.l), ys = m.y(h.b); if (xs < X0 || xs > X1 || ys < Y0 || ys > Y1) continue;
    const ph = (td / h.T + h.p) % 1, tau = ph * h.T; let l = h.l, b = h.b, k = Math.floor(tau / dt), du = tau - k * dt; px.length = 0; let u = 0, ok = true, s = 0;
    for (let i = 0; i <= k; i++) {
      const d = i === k ? du : dt; truong(l, b, R2); if (R2[0] !== R2[0]) { ok = false; break; }
      u = R2[0]; s = Math.hypot(R2[0], R2[1]); if (i >= k - nd) px.push(m.x(l), m.y(b));
      const co = m.phang ? 1 : Math.max(0.2, Math.cos((b * Math.PI) / 180)); l += (R2[0] * toc * d) / co; b += R2[1] * toc * d;
    }
    if (!ok || px.length < 4) continue; px.push(m.x(l), m.y(b));
    if (che && che(l, b)) continue;
    const al = Math.min(1, ph * 5, (1 - ph) * 5) * a0 * (o.mo ? clamp(s / o.mo, 0.25, 1) : 1); if (al < 0.06) continue;
    const mc = mau ? mau(R2[0], R2[1]) : mauGio(u), kh = mc + '|' + Math.ceil(al * 4); let g = gx.get(kh); if (!g) gx.set(kh, (g = { mc, al: Math.ceil(al * 4) / 4, d1: [], d2: [], ch: [] }));
    const n = px.length / 2, giua = Math.floor(n / 2); let gay = false; for (let i = 1; i < n; i++) if (Math.abs(px[2 * i] - px[2 * i - 2]) > 200) gay = true; if (gay) continue;
    g.d1.push(px.slice(0, 2 * giua + 2)); g.d2.push(px.slice(2 * giua)); g.ch.push(px[px.length - 2], px[px.length - 1]);
  }
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const net = (ds) => { c.beginPath(); for (const p of ds) { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); } c.stroke(); };
  for (const g of gx.values()) {
    c.strokeStyle = c.fillStyle = g.mc; c.globalAlpha = g.al * 0.45; c.lineWidth = r * 0.75; net(g.d1); c.globalAlpha = g.al * 0.85; c.lineWidth = r * 1.15; net(g.d2);
    c.globalAlpha = g.al; c.beginPath(); for (let i = 0; i < g.ch.length; i += 2) { c.moveTo(g.ch[i] + r, g.ch[i + 1]); c.arc(g.ch[i], g.ch[i + 1], r, 0, TAU); } c.fill();
  }
  c.restore();
}

/* ---------- đường mức (ô vuông chia bốn) ---------- */
/** f(i, j) trên lưới nx × ny; trả về đoạn thẳng [x1, y1, x2, y2…] theo chỉ số lưới tại mức q. */
export function duongMuc(f, nx, ny, q) {
  const ra = [];
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = f(i, j) - q, b = f(i + 1, j) - q, d = f(i + 1, j + 1) - q, e = f(i, j + 1) - q, p = [];
    if (a * b < 0) p.push(i + a / (a - b), j); if (b * d < 0) p.push(i + 1, j + b / (b - d)); if (e * d < 0) p.push(i + e / (e - d), j + 1); if (a * e < 0) p.push(i, j + a / (a - e));
    if (p.length === 4) ra.push(p); else if (p.length === 8) { ra.push(p.slice(0, 4)); ra.push(p.slice(4)); }
  }
  return ra;
}
/** Điểm đổi dấu đầu tiên của dãy y theo x trong [lo, hi]; huong = 1: từ âm sang dương, −1: từ dương sang âm, 0: cả hai. */
export function doiDau(y, x, lo, hi, huong = 0) {
  const ra = []; for (let i = 0; i < y.length - 1; i++) if (y[i] * y[i + 1] < 0 && (huong === 0 || huong * (y[i + 1] - y[i]) > 0)) { const v = x[i] - (y[i] * (x[i + 1] - x[i])) / (y[i + 1] - y[i]); if (v >= lo && v <= hi) ra.push(v); }
  return ra;
}

/* ---------- chữ và ký hiệu ---------- */
/** Các câu dẫn nối nhau: [từ giây, đến giây, câu]. */
export function loiDan(c, t, ds, o = {}) { for (const [a, b, s] of ds) chuThich(c, s, o.x == null ? W / 2 : o.x, o.y || (o.day ? SRC_Y - 142 : 104), o.rong || 1180, fade(t, a, b, 0.45), { center: o.x == null, right: o.phai }); }
export function chamNoi(c, m, l, b, ten, o = {}) {
  const x = m.x(l), y = m.y(b); oval(c, x, y, o.r || 8, o.r || 8, '#fff'); oval(c, x, y, (o.r || 8) * 0.68, (o.r || 8) * 0.68, o.mau || C.navy);
  if (ten) chu(c, ten, x + (o.dx == null ? 14 : o.dx), y + (o.dy == null ? 10 : o.dy), { sz: o.sz || 32, w: 600, color: C.navy, align: o.align, chinh: o.chinh, szTG: o.szTG, a: o.a });
}
/** Màu theo 8 hướng: gió Bắc và gió Nam màu xanh đen, các hướng có thành phần đông màu xanh, có thành phần tây màu cam. */
export const mau8 = (u, v) => { const k = Math.floor(((huongTu(u, v) + 22.5) % 360) / 45); return k % 4 === 0 ? C.navy : k < 4 ? M.dong : M.tay; };
const TEN8 = ng(['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'], ['northerly', 'northeasterly', 'easterly', 'southeasterly', 'southerly', 'southwesterly', 'westerly', 'northwesterly']);
/** Hướng gió thổi TỪ đâu tới (độ, 0 = bắc). */
export const huongTu = (u, v) => ((Math.atan2(-u, -v) * 180) / Math.PI + 360) % 360;
export const tenHuong = (g) => TEN8[Math.floor(((g + 22.5) % 360) / 45)];
/** Mũi tên gió to, viền trắng: tâm (x, y), hướng theo (u, v), dài px. */
export function muiGio(c, x, y, u, v, dai, o = {}) {
  const s = Math.hypot(u, v) || 1, dx = (u / s) * dai / 2, dy = (-v / s) * dai / 2, mau = o.mau || mauGio(u);
  if (o.vien !== false) muiTen(c, x - dx, y - dy, x + dx, y + dy, { w: (o.w || 12) + 8, head: (o.head || 40) + 14, color: '#fff', a: o.a });
  muiTen(c, x - dx * 0.96, y - dy * 0.96, x + dx * 0.96, y + dy * 0.96, { w: o.w || 12, head: o.head || 40, color: mau, a: o.a });
}
/** La bàn nhỏ: mũi tên gió hiện thời và tên hướng. */
export function laBan(c, x, y, r, u, v, o = {}) {
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  oval(c, x, y, r + 7, r + 7, '#FFFFFFF2'); c.strokeStyle = C.navy; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, l = i % 2 ? 8 : 14; c.lineWidth = i % 2 ? 2 : 3; c.beginPath(); c.moveTo(x + Math.sin(a) * r, y - Math.cos(a) * r); c.lineTo(x + Math.sin(a) * (r - l), y - Math.cos(a) * (r - l)); c.stroke(); }
  if (coChu()) [[ng('B', 'N'), 0], [ng('Đ', 'E'), 1], [ng('N', 'S'), 2], [ng('T', 'W'), 3]].forEach(([s, i]) => { const a = (i * Math.PI) / 2; dongChu(c, s, x + Math.sin(a) * (r + 30), y - Math.cos(a) * (r + 30) + 11, 32, { w: 700, color: C.navy, align: 'center', vien: '#fff' }); });
  muiGio(c, x, y, u, v, r * 1.6, { w: r * 0.13, head: r * 0.42, vien: false, mau: o.mau || mau8(u, v) });
  c.restore();
  if (o.ten !== false) nhanHop(c, ng('Gió ', '') + tenHuong(huongTu(u, v)), toiGian() ? 26 : x, toiGian() ? SRC_Y - 40 : y + r + 88, { align: toiGian() ? 'left' : 'center', sz: 34, w: 700, color: o.mau || mau8(u, v), a: o.a, chinh: true });
}
/** Chú giải màu của cả bài. */
export function chuGiaiMau(c, x, y, o = {}) {
  if (!dayDu()) return; const s1 = ng('Gió đông (từ phía đông tới)', 'Easterlies (from the east)'), s2 = ng('Gió tây (từ phía tây tới)', 'Westerlies (from the west)');
  c.save(); c.font = F(30, 600); const w = Math.max(c.measureText(s1).width, c.measureText(s2).width) + 96; const x0 = o.phai ? x - w : x;
  rrect(c, x0, y, w, 92, 12); c.fillStyle = '#FFFFFFE8'; c.fill(); c.restore();
  muiTen(c, x0 + 66, y + 27, x0 + 14, y + 27, { w: 7, head: 22, color: M.dong }); dongChu(c, s1, x0 + 80, y + 38, 30, { w: 600, color: M.dong });
  muiTen(c, x0 + 14, y + 67, x0 + 66, y + 67, { w: 7, head: 22, color: M.tay }); dongChu(c, s2, x0 + 80, y + 78, 30, { w: 600, color: '#B34F00' });
}
/** Chữ trên nền màu, dùng cho tên tháng. */
export function nhanThang(c, s, x, y, o = {}) {
  if (!coChu()) return; const sz = toiGian() ? 64 : o.sz || 46; c.save(); c.font = F(sz, 700); const w = c.measureText(s).width + 44; const x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  c.globalAlpha *= o.a == null ? 1 : o.a; rrect(c, x0, y, w, sz * 1.5, 14); c.fillStyle = o.nen || C.navy; c.fill(); dongChu(c, s, x0 + 22, y + sz * 1.1, sz, { w: 700, color: '#fff' }); c.restore();
}
export const nut = (u, a, b) => lerp(a, b, ease(u));
export { W, SRC_Y, TOP, C, F, TAU, ST, vn, ng, clamp, lerp, prog, ease, ep, fade, chuThich, muiTen, dongChu, rrect, oval, coChu, dayDu, toiGian };
