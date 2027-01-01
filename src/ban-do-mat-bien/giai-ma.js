// Giải mã kho số liệu (specs/ban-do-mat-bien-dong-goi.py): bộ mã khoảng thích nghi, trường đoán theo ba ô kề, đường bờ theo hiệu tọa độ.
import { KHO } from './du-lieu.js';

const B = Uint8Array.from(atob(KHO), (k) => k.charCodeAt(0));
let vt = 5, rong = 0xffffffff, ma = ((B[1] << 24) | (B[2] << 16) | (B[3] << 8) | B[4]) >>> 0;
const P = new Uint16Array(256 * 400).fill(1024);
function bit(k) {
  const g = (rong >>> 11) * P[k]; let b = 0;
  if (ma < g) { rong = g; P[k] += (2048 - P[k]) >> 4; } else { b = 1; ma -= g; rong -= g; P[k] -= P[k] >> 4; }
  while (rong < 16777216) { rong = (rong * 256) >>> 0; ma = ((ma << 8) | (B[vt++] || 0)) >>> 0; }
  return b;
}
function so(c) { let n = 0, v = 1; while (bit(c * 400 + n)) n++; for (let b = n - 1; b >= 0; b--) v = v * 2 + bit(c * 400 + 20 + n * 16 + b); return v - 1; }
const dau = (c) => { const u = so(c); return u & 1 ? (u + 1) / 2 : -u / 2; };
/** Đọc trường nguyên H × W, nhân hệ số k, cộng thêm trường truoc (số nguyên) nếu có. */
function truong(H, W, loai, k, truoc) {
  const a = new Int16Array(H * W), R = new Int16Array((H + 1) * (W + 1)), W1 = W + 1;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const w = i ? a[j * W + i - 1] : j ? a[(j - 1) * W + i] : 0, n = j ? a[(j - 1) * W + i] : w, nw = i && j ? a[(j - 1) * W + i - 1] : n, q = w + n - nw;
    const p = Math.max(Math.min(w, n), Math.min(Math.max(w, n), q)), g = R[(j + 1) * W1 + i] + R[j * W1 + i + 1], r = dau(loai * 8 + (g === 0 ? 0 : g < 3 ? 1 : g < 7 ? 2 : 3));
    a[j * W + i] = p + r; R[(j + 1) * W1 + i + 1] = Math.abs(r);
  }
  const o = new Float32Array(H * W); for (let i = 0; i < a.length; i++) { if (truoc) a[i] += truoc.n[i]; o[i] = a[i] * k; }
  return { a: o, n: a, H, W };
}
function duongBo(buoc, lo0, la0) {
  const ds = [], bl = (v) => Math.min(3, 32 - Math.clz32(v));
  for (let n = so(200); n > 0; n--) {
    const k = so(201), p = new Float32Array(k * 2); let x = so(202), y = so(203), a = 0, b = 0; p[0] = lo0 + x * buoc; p[1] = la0 + y * buoc;
    for (let i = 1; i < k; i++) { const dx = dau(204 + bl(a)), dy = dau(208 + bl(b)); x += dx; y += dy; a = Math.abs(dx); b = Math.abs(dy); p[i * 2] = lo0 + x * buoc; p[i * 2 + 1] = la0 + y * buoc; }
    ds.push(p);
  }
  return ds;
}
const deu = (n) => { let v = 0; for (let b = n - 1; b >= 0; b--) v = v * 2 + bit(211 * 400 + b); return v; };
const day = (n, f) => Array.from({ length: n }, (_, i) => f(i));

// Thứ tự đọc phải đúng thứ tự ghi.
/** Lưới thế giới 1°: 148 hàng từ 70,5°S, 360 cột từ 179,5°W. */
export const HG = 148, LA0 = -70.5, LO0 = -179.5;
export const HAI_HOA = day(5, (k) => truong(HG, 360, k ? 1 : 0, 0.1).a);
export const MUOI = truong(HG, 360, 2, 0.05).a;
/** Đường trung bình theo vĩ độ trên đại dương mở (148 giá trị từ 70,5°S). */
export const DUONG = Object.fromEntries([['nang', 1], ['muoi', 0.01], ['mua', 0.01], ['boc', 0.01], ['sigma', 0.01], ['sigmaT', 0.01], ['sigmaS', 0.01], ['bien', 0.1], ['nhiet', 0.01]].map(([k, h]) => [k, truong(1, HG, 3, h).a]));
const dt = truong(12, HG, 3, 0.1).a; export const NHIET_THANG = day(12, (k) => dt.subarray(k * HG, (k + 1) * HG));
/** Chấm Argo [kinh độ, vĩ độ, độ muối], xếp theo thời gian. */
export const CHAM = day(so(210), () => { const lo = deu(11) / 4 - 180, la = deu(10) / 4 - 70; return [lo, la, 31 + deu(6) / 9]; });
export const BO_TG = duongBo(0.05, -180, -90);
export const BO_BD = duongBo(0.01, 101, 0);
/** Biển Đông: nhiệt độ 92 × 78 ô 0,25° từ 0,875°N, 101,625°E; gió 25 × 22 ô 1° từ 0,5°N, 100,5°E. */
const chuoi = (H, W, loai, k) => { let t = null; return day(12, () => { t = truong(H, W, loai, k, t); return t.a; }); };
export const BD_NHIET = chuoi(92, 78, 4, 0.1);
export const BD_MUOI = chuoi(52, 50, 5, 0.05);
export const BD_U = day(12, () => truong(25, 22, 6, 0.2).a), BD_V = day(12, () => truong(25, 22, 6, 0.2).a);
