// Bản đồ của bài: thang màu, ảnh trường số liệu, đường đẳng trị, lớp đất liền, khung bản đồ thế giới và Biển Đông, thang màu, đồ thị theo vĩ độ.
import { C, TAU, ng, vn, clamp, lerp, rrect, oval, chu, nhanDao, dayDu, toiGian, coChu } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { doan, soTruc } from '../phan-tang-nuoc-bien/ve-rieng.js';
import { PARACEL, SPRATLY } from '../van-chuyen-ekman/bando-du-lieu.js';
import { HG, LA0, BO_TG, BO_BD } from './giai-ma.js';
import { nho, theoVi } from './vat-ly.js';

/* ---------- thang màu ---------- */
const hex = (m) => [1, 3, 5].map((i) => parseInt(m.slice(i, i + 2), 16));
/** Bảng 256 màu chia đều từ v0 tới v1. */
function thang(v0, v1, ...mau) {
  const p = mau.map(hex), b = new Uint8ClampedArray(768);
  for (let k = 0; k < 256; k++) { const u = k / 255 * (p.length - 1), i = Math.min(p.length - 2, Math.floor(u)); for (let j = 0; j < 3; j++) b[k * 3 + j] = lerp(p[i][j], p[i + 1][j], u - i); }
  const o = { v0, v1, b }; o.mau = (v) => { const k = Math.round(clamp((v - v0) / (v1 - v0), 0, 1) * 255) * 3; return `rgb(${b[k]},${b[k + 1]},${b[k + 2]})`; }; return o;
}
const M_NHIET = ['#0B2A5B', '#1B4E8F', '#3C8FCB', '#8CCFE8', '#E9F0C8', '#F9C86A', '#F07800', '#B93A0B'];
export const TM = {
  nhiet: thang(-2, 30, ...M_NHIET), nhietBD: thang(17, 31, ...M_NHIET),
  muoi: thang(32, 37.5, '#F3F7D9', '#B9E0C2', '#5FBF9F', '#239A84', '#0E6E6E', '#0A3F55'),
  muoi6: thang(31, 37.5, '#F3F7D9', '#B9E0C2', '#5FBF9F', '#239A84', '#0E6E6E', '#0A3F55'), muoiKin: thang(17, 39.5, '#F7F4D2', '#CDE8C4', '#8AD0B0', '#3FAE93', '#178079', '#0A3F55'),
  muoiBD: thang(31.4, 34.4, '#F3F7D9', '#B9E0C2', '#5FBF9F', '#239A84', '#0E6E6E', '#0A3F55'),
  lech: thang(-7, 7, '#1B4E8F', '#60C0F0', '#F7FAFC', '#F9B35A', '#C2460A'), bien: thang(0, 20, '#F4F8FB', '#CFE4F2', '#F9DDAE', '#F3A64B', '#D3620C', '#7E2208'),
  sigma: thang(20, 28.2, '#FFF4D6', '#F6CF7C', '#9FC7A6', '#3C8FA8', '#1F4E8C', '#1A1F55'),
};

const KHO = {}, LE = 2;

/* ---------- ảnh và đường đẳng trị ---------- */
/** Ảnh H × W của trường (hàng đầu ở phía nam) theo thang màu, giữ trong ô o; khóa đổi thì tô lại. */
export function anh(o, khoa, a, H, W, tm, phong = 1, goc = 18) {
  const vong = W === 360, L = vong ? LE : 0, cot0 = ((goc + 180) % 360 + 360) % 360; // lưới toàn cầu: cột đầu ở kinh độ goc, thêm 4 cột, để bản đồ không có vạch nối
  let k = KHO['a' + o]; if (!k) k = KHO['a' + o] = { cv: document.createElement('canvas'), khoa: null };
  if (k.khoa === khoa) return k.cv;
  const w = (W + 2 * L) * phong, h = H * phong, g = k.cv.getContext('2d'); if (k.cv.width !== w || k.cv.height !== h) { k.cv.width = w; k.cv.height = h; }
  const im = g.createImageData(w, h), d = im.data, b = tm.b, q = 255 / (tm.v1 - tm.v0);
  const f = typeof a === 'function' ? a() : a;
  for (let j = 0; j < h; j++) {
    const v = (j + 0.5) / phong - 0.5, j0 = clamp(Math.floor(v), 0, H - 1), j1 = Math.min(H - 1, j0 + 1), fv = clamp(v - j0, 0, 1);
    for (let i = 0; i < w; i++) {
      let x; if (phong === 1) x = f[j * W + (vong ? (i + cot0) % W : i)]; else { const u = (i + 0.5) / phong - 0.5 + (vong ? cot0 : 0), q0 = Math.floor(u), i0 = vong ? ((q0 % W) + W) % W : clamp(q0, 0, W - 1), i1 = vong ? (q0 + 1 + W) % W : Math.min(W - 1, i0 + 1), fu = clamp(u - q0, 0, 1); x = (f[j0 * W + i0] * (1 - fu) + f[j0 * W + i1] * fu) * (1 - fv) + (f[j1 * W + i0] * (1 - fu) + f[j1 * W + i1] * fu) * fv; }
      let c = (x - tm.v0) * q; c = (c < 0 ? 0 : c > 255 ? 255 : Math.round(c)) * 3; const p = ((h - 1 - j) * w + i) * 4; d[p] = b[c]; d[p + 1] = b[c + 1]; d[p + 2] = b[c + 2]; d[p + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0); k.khoa = khoa; return k.cv;
}
function lamMin(a, H, W, lan, vong) {
  let p = a; for (let l = 0; l < lan; l++) { const o = new Float32Array(H * W); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const t = i ? i - 1 : vong ? W - 1 : 0, s = i < W - 1 ? i + 1 : vong ? 0 : W - 1, n = Math.max(0, j - 1), b = Math.min(H - 1, j + 1); o[j * W + i] = (2 * p[j * W + i] + p[j * W + t] + p[j * W + s] + p[n * W + i] + p[b * W + i]) / 6; } p = o; } return p;
}
/** Các đoạn của đường đẳng trị muc, tọa độ [kinh, vĩ, kinh, vĩ] nối tiếp; vong: trường khép vòng theo kinh độ. */
export function dangTri(o, khoa, a, H, W, lo0, la0, d, muc, lan = 3, vong = true) {
  let k = KHO['d' + o]; if (k && k.khoa === khoa) return k.s;
  const p = lamMin(typeof a === 'function' ? a() : a, H, W, lan, vong), s = [], W1 = vong ? W : W - 1, X = (i) => lo0 + i * d, Y = (j) => la0 + j * d;
  for (let j = 0; j < H - 1; j++) for (let i = 0; i < W1; i++) {
    const i1 = i === W - 1 ? 0 : i + 1, v = [p[j * W + i], p[j * W + i1], p[(j + 1) * W + i1], p[(j + 1) * W + i]], q = [];
    const m = (v[0] > muc) + (v[1] > muc) + (v[2] > muc) + (v[3] > muc); if (m === 0 || m === 4) continue;
    const g = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
    for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; if ((v[e] > muc) !== (v[f] > muc)) { const u = (muc - v[e]) / (v[f] - v[e]); q.push(X(lerp(g[e][0], g[f][0], u)), Y(lerp(g[e][1], g[f][1], u))); } }
    for (let e = 0; e + 3 < q.length; e += 4) s.push(q[e], q[e + 1], q[e + 2], q[e + 3]);
  }
  KHO['d' + o] = { khoa, s }; return s;
}
export function veDang(c, M, s, mau, day, net) {
  c.save(); c.strokeStyle = mau; c.lineWidth = day; c.lineCap = net ? 'butt' : 'round'; c.beginPath();
  for (const k of M.lech) for (let i = 0; i < s.length; i += 4) { const a = s[i] + k, b = s[i + 2] + k; if (Math.max(a, b) < M.lo0 || Math.min(a, b) > M.lo1) continue; if (net && Math.floor((a + s[i + 1]) / net) % 2) continue; c.moveTo(M.X(a), M.Y(s[i + 1])); c.lineTo(M.X(b), M.Y(s[i + 3])); }
  c.stroke(); c.restore();
}

/* ---------- khung bản đồ ---------- */
export function khung(x, y, w, h, lo0, lo1, la0, la1) {
  const M = { x, y, w, h, lo0, lo1, la0, la1, kx: w / (lo1 - lo0), ky: h / (la1 - la0) }; M.X = (lo) => x + (lo - lo0) * M.kx; M.Y = (la) => y + (la1 - la) * M.ky;
  M.lech = [-360, 0, 360].filter((k) => -180 + k < lo1 && 180 + k > lo0); M.khoa = [x, y, w, h, lo0, lo1, la0, la1].join(); return M;
}
/** Kinh độ viết trong khoảng của khung. */
export const trongKhung = (M, lo) => { while (lo < M.lo0) lo += 360; while (lo > M.lo1) lo -= 360; return lo; };
/** Vẽ ảnh trường toàn cầu 1° vào khung; ảnh phải được tô với goc = M.lo0 − 2. */
export function veAnh(c, M, cv) { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(cv, M.X(M.lo0 - LE), M.Y(LA0 - 0.5 + HG), (360 + 2 * LE) * M.kx, HG * M.ky); }
let dpr = 1; export const datDpr = (d) => { dpr = d; };
/** Lớp vẽ sẵn cỡ khung bản đồ (đất liền), tô một lần ở đúng độ phân giải. */
export function lop(khoa, M, ve) {
  return nho('l' + khoa + M.khoa, () => { const k = Math.max(1, dpr), cv = document.createElement('canvas'); cv.width = Math.ceil(M.w * k); cv.height = Math.ceil(M.h * k); const g = cv.getContext('2d'); g.scale(k, k); g.translate(-M.x, -M.y); ve(g); return cv; });
}
/** Lớp tĩnh đổi được: vẽ lại khi khóa đổi, còn lại chỉ dán ảnh. */
export function danLop(c, o, khoa, M, ve) {
  const k0 = Math.max(1, dpr), kh = khoa + '|' + M.khoa; let k = KHO['L' + o]; if (!k) k = KHO['L' + o] = { cv: document.createElement('canvas'), khoa: null };
  if (k.khoa !== kh) { const w = Math.ceil(M.w * k0), h = Math.ceil(M.h * k0), g = k.cv.getContext('2d'); if (k.cv.width !== w || k.cv.height !== h) { k.cv.width = w; k.cv.height = h; } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h); g.setTransform(k0, 0, 0, k0, -M.x * k0, -M.y * k0); ve(g); k.khoa = kh; }
  c.drawImage(k.cv, M.x, M.y, M.w, M.h);
}
/** Lớp chấm: chỉ vẽ thêm chấm mới theo đúng thứ tự; tua lui thì vẽ lại từ đầu. */
export function danCham(c, M, n, veMot) {
  const k0 = Math.max(1, dpr); let k = KHO.cham; if (!k) k = KHO.cham = { cv: document.createElement('canvas'), khoa: null, n: 0 };
  const g = k.cv.getContext('2d'); if (k.khoa !== M.khoa || n < k.n) { k.cv.width = Math.ceil(M.w * k0); k.cv.height = Math.ceil(M.h * k0); k.khoa = M.khoa; k.n = 0; }
  g.setTransform(k0, 0, 0, k0, -M.x * k0, -M.y * k0); for (; k.n < n; k.n++) veMot(g, k.n); c.drawImage(k.cv, M.x, M.y, M.w, M.h);
}
function vongDat(g, M, bo, lech) { g.beginPath(); for (const k of lech) for (const p of bo) { let trong = false; for (let i = 0; i < p.length; i += 2) if (p[i] + k > M.lo0 - 1 && p[i] + k < M.lo1 + 1) { trong = true; break; } if (!trong) continue; for (let i = 0; i < p.length; i += 2) (i ? g.lineTo(M.X(p[i] + k), M.Y(p[i + 1])) : g.moveTo(M.X(p[i]  + k), M.Y(p[i + 1]))); g.closePath(); } }
/** Lớp đất liền; M2: khung đích khi cần thu nhỏ bản đồ M đã vẽ sẵn. */
export function dat(c, M, kieu = 'tg', M2 = M) {
  const cv = lop('dat' + kieu, M, (g) => {
    vongDat(g, M, kieu === 'bd' ? BO_BD : BO_TG, kieu === 'bd' ? [0] : M.lech); g.lineJoin = 'round';
    const s = g.createLinearGradient(0, M.y, 0, M.y + M.h); s.addColorStop(0, '#F3EBDA'); s.addColorStop(1, '#E9DEC6');
    g.save(); g.shadowColor = 'rgba(8,28,60,.5)'; g.shadowBlur = (kieu === 'bd' ? 12 : 7) * dpr; g.fillStyle = s; g.fill('evenodd'); g.restore();
    g.fillStyle = s; g.fill('evenodd'); g.strokeStyle = '#8F8062'; g.lineWidth = kieu === 'bd' ? 1.3 : 0.9; g.stroke();
  });
  c.drawImage(cv, M2.x, M2.y, M2.w, M2.h);
}
export function trongVien(c, M, ve, r = 10) { c.save(); rrect(c, M.x, M.y, M.w, M.h, r); c.clip(); ve(); c.restore(); c.strokeStyle = '#9FB2C8'; c.lineWidth = 1.5; rrect(c, M.x, M.y, M.w, M.h, r); c.stroke(); }
const TEN_HS = () => ng('Quần đảo *Hoàng Sa* (Việt Nam)', '*Hoang Sa* Archipelago (Vietnam)'), TEN_TS = () => ng('Quần đảo *Trường Sa* (Việt Nam)', '*Truong Sa* Archipelago (Vietnam)');
/** Hai quần đảo trên bản đồ thế giới: chấm đúng vị trí, nhãn đặt ngoài khơi phía đông, có đường dẫn. */
export function daoTG(c, M, o = {}) {
  c.fillStyle = '#5B3508'; for (const [lo, la] of [...PARACEL, ...SPRATLY]) oval(c, M.X(lo), M.Y(la), 1.3, 1.3, '#5B3508');
  const sz = o.sz || (toiGian() ? 34 : 22), x = M.X(o.lo || 131);
  if (!coChu()) return;
  for (const [s, lo, la, yy] of [[TEN_HS(), 112.2, 16.5, M.Y(o.la1 || 23.5)], [TEN_TS(), 114.2, 9.6, M.Y(o.la2 || 12)]]) { doan(c, M.X(lo) + 3, M.Y(la), x + 2, yy, '#5B3508', 1.6); nhanDao(c, s, x, yy - sz * 0.72, { sz, szTG: sz }); }
}
/** Hai quần đảo trên bản đồ Biển Đông. */
export function daoBD(c, M, nhe) {
  for (const [lo, la] of [...PARACEL, ...SPRATLY]) { oval(c, M.X(lo), M.Y(la), 4, 4, '#fff'); oval(c, M.X(lo), M.Y(la), 2.8, 2.8, '#5B3508'); }
  const tg = toiGian(), o = { sz: 22, szTG: 30, align: 'center' };
  nhanDao(c, ng('Quần đảo *Hoàng Sa*\n(Việt Nam)', '*Hoang Sa* Archipelago\n(Vietnam)'), M.X(tg ? 114.2 : 113.6), M.Y(17.35) - (tg ? 82 : 62), o);
  nhanDao(c, ng('Quần đảo *Trường Sa*\n(Việt Nam)', '*Truong Sa* Archipelago\n(Vietnam)'), M.X(tg ? 113.6 : 114), M.Y(nhe ? 7.1 : 7.1), o);
}
/** Số vĩ độ ở mép trái và đường xích đạo. */
export function luoiVi(c, M, ds = [60, 40, 20, 0, -20, -40, -60]) { for (const v of ds) { doan(c, M.x - 7, M.Y(v), M.x, M.Y(v), C.slate, 2); soTruc(c, v ? `${Math.abs(v)}°${v > 0 ? 'N' : 'S'}` : '0°', M.x - 12, M.Y(v) + 10, { align: 'right', sz: 30 }); } }
export const xichDao = (c, M) => doan(c, M.x, M.Y(0), M.x + M.w, M.Y(0), 'rgba(255,255,255,.75)', 1.8, [10, 8]);

/* ---------- thang màu và đồ thị theo vĩ độ ---------- */
export function thanhMau(c, tm, x, y, w, h, moc, ten, o = {}) {
  const g = c.createLinearGradient(x, 0, x + w, 0); for (let k = 0; k <= 24; k++) g.addColorStop(k / 24, tm.mau(lerp(tm.v0, tm.v1, k / 24)));
  rrect(c, x, y, w, h, h / 2); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(84,110,143,.55)'; c.lineWidth = 1.3; c.stroke();
  const tg = toiGian(), sz = tg ? 50 : 30;
  for (const v of moc) { const X = x + w * (v - tm.v0) / (tm.v1 - tm.v0), s = (o.dau && v > 0 ? '+' : '') + vn(v, o.d || 0); if (!tg) { doan(c, X, y + h, X, y + h + 6, C.slate, 2); soTruc(c, s, X, y + h + 34, { align: 'center' }); } else if (coChu() && (v === moc[0] || v === moc[moc.length - 1] || v === o.giua)) chu(c, s, X, y + h + 52, { chinh: true, nho: true, szTG: sz, w: 600, align: 'center', color: C.slate, halo: false }); }
  if (dayDu() && ten) chu(c, ten, x - 18, y + h / 2 + 11, { sz: 30, w: 600, align: 'right', color: C.navy, halo: false });
}
/** Khung đồ thị ngang hàng với bản đồ: trục đứng là vĩ độ của M. */
export function khungVi(c, P, M, xs, ten, mau = C.navy) {
  c.save(); rrect(c, P.x0 - 12, M.y, P.x1 - P.x0 + 24, M.h, 10); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
  c.strokeStyle = '#DDE6F0'; c.beginPath(); for (const v of xs) { c.moveTo(P.X(v), M.y + 6); c.lineTo(P.X(v), M.y + M.h - 6); } for (const v of [-60, -40, -20, 20, 40, 60]) { c.moveTo(P.x0 - 12, M.Y(v)); c.lineTo(P.x1 + 12, M.Y(v)); } c.stroke(); c.restore();
  doan(c, P.x0 - 12, M.Y(0), P.x1 + 12, M.Y(0), '#9FB2C8', 2, [10, 8]);
  for (const v of xs) soTruc(c, vn(v), P.X(v), M.y + M.h + 32, { align: 'center' });
  if (dayDu() && ten) chu(c, ten, (P.x0 + P.x1) / 2, M.y + M.h + 70, { sz: 30, w: 700, align: 'center', color: mau, halo: false });
}
export const trucVi = (x0, x1, v0, v1) => ({ x0, x1, v0, v1, X: (v) => lerp(x0, x1, (v - v0) / (v1 - v0)) });
export function duongVi(c, P, M, d, a, b, mau, day, net, al = 1) {
  c.save(); c.globalAlpha *= al; c.strokeStyle = mau; c.lineWidth = day; c.lineJoin = 'round'; c.lineCap = net ? 'butt' : 'round'; if (net) c.setLineDash(net); c.beginPath(); let m = 0;
  for (let la = a; ; la = Math.min(b, la + 1)) { const X = P.X(theoVi(d, la)), Y = M.Y(la); if (m++) c.lineTo(X, Y); else c.moveTo(X, Y); if (la >= b) break; }
  c.stroke(); c.restore();
}
