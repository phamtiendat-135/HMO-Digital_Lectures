// Phần tính của bài Bản đồ mặt biển (không đụng tới trang): nhiệt độ theo tháng, biên độ, chênh so với vĩ độ, mật độ, tra và nội suy.
import { HG, LA0, HAI_HOA, MUOI, DUONG } from './giai-ma.js';
import { HS_SIGMA } from './du-lieu.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, u) => a + (b - a) * u;
const N = HG * 360;
/** Nhiệt độ ở thời điểm th (1…13, tháng có thể lẻ) dựng từ trung bình năm và hai điều hòa. */
export function nhietThang(th) {
  const a = TAU * (th - 0.5) / 12, [m, c1, s1, c2, s2] = HAI_HOA, k1 = Math.cos(a), k2 = Math.sin(a), k3 = Math.cos(2 * a), k4 = Math.sin(2 * a), o = new Float32Array(N);
  for (let i = 0; i < N; i++) o[i] = m[i] + c1[i] * k1 + s1[i] * k2 + c2[i] * k3 + s2[i] * k4;
  return o;
}
const KHO = {};
/** Giá trị tính một lần theo khóa. */
export const nho = (khoa, f) => (khoa in KHO ? KHO[khoa] : (KHO[khoa] = f()));
export const NHIET_TB = HAI_HOA[0];
export const truongBien = () => nho('bien', () => { const t = Array.from({ length: 12 }, (_, k) => nhietThang(k + 1)), o = new Float32Array(N); for (let i = 0; i < N; i++) { let a = 99, b = -99; for (const q of t) { if (q[i] < a) a = q[i]; if (q[i] > b) b = q[i]; } o[i] = b - a; } return o; });
/** Chênh so với trung bình của cả vĩ độ. */
export const truongLech = () => nho('lech', () => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = NHIET_TB[i] - DUONG.nhiet[Math.floor(i / 360)]; return o; });
/** σ₀ (kg/m³) từ nhiệt độ t (°C) và độ muối s, đa thức khớp TEOS-10. */
export function sigma0(t, s) { const h = HS_SIGMA; return h[0] + t * (h[1] + t * (h[2] + t * (h[3] + t * h[4]))) + s * (h[5] + t * (h[6] + t * (h[7] + t * (h[8] + t * h[9])))) + s * s * (h[10] + t * (h[11] + t * h[12])); }
/** Trường σ₀; t0, s0: giữ nguyên nhiệt độ hoặc độ muối nếu có số. */
export const truongSigma = (khoa, t0, s0) => nho('sg' + khoa, () => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = sigma0(t0 ?? NHIET_TB[i], s0 ?? MUOI[i]); return o; });
const COT = (lo) => ((Math.round(lo + 179.5) % 360) + 360) % 360;
/** Giá trị ở ô 1° chứa (lo, la). */
export const tai = (a, lo, la) => a[clamp(Math.round(la - LA0), 0, HG - 1) * 360 + COT(lo)];
/** Nội suy trên một đường theo vĩ độ. */
export const theoVi = (d, la) => { const u = clamp(la - LA0, 0, HG - 1.001), i = Math.floor(u); return lerp(d[i], d[i + 1], u - i); };
