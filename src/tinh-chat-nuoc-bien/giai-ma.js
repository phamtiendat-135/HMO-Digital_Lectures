// Giải mã kho số liệu (specs/tinh-chat-nuoc-bien-dong-goi.py): bộ mã khoảng thích nghi, trường đoán theo ba ô kề, đường bờ theo hiệu tọa độ.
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

// Thứ tự đọc phải đúng thứ tự ghi.
/** Lưới thế giới 1°: 148 hàng từ 70,5°S, 360 cột từ 179,5°W. */
export const HG = 148, LA0 = -70.5, LO0 = -179.5;
export const BIEN_KHI = truong(HG, 360, 0, 0.5).a;   // biên độ năm của nhiệt độ không khí ở 2 m (°C)
export const NHIET_VAO = truong(HG, 360, 1, 4).a;     // nhiệt qua mặt biển, dương là biển nhận (W/m²)
export const KHI_T1 = truong(HG, 360, 2, 0.5).a;     // nhiệt độ không khí ở 2 m, tháng 1 (°C)
export const BO_TG = duongBo(0.05, -180, -90);
