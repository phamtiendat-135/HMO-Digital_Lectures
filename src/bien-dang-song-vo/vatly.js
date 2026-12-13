// Vật lý sóng vào bờ: lý thuyết sóng tuyến tính, không ma sát, tính trước trên lưới 0,5 m.
// Giữ nguyên mô hình của bản gốc (_nguon/bien_dang_song_vo.html dòng 143–181); chỉ đổi cách chọn kiểu vỡ theo ξ₀ (S-03).
export const G = 9.81;
export const TAU2 = Math.PI * 2;
export const kep = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, u) => a + (b - a) * u;

// Ba độ dốc bờ (phần dốc gần bờ, sau địa hình 1:20 từ 50 m lên 10 m)
export const BO = [{ m: 50, ten: '1:50' }, { m: 10, ten: '1:10' }, { m: 2, ten: '1:2' }];
export const XW0 = -140, XW1 = 1400, DX = 0.5;
export const NXG = Math.round((XW1 - XW0) / DX) + 1;
const BERM = 4;
export const CHI_SO_VO = 0.78;            // tiêu chuẩn McCowan (1894), dùng chung cho mọi độ dốc (giản lược)
export const XI_TRAN = 0.5, XI_DANG = 3.3; // ngưỡng Battjes (1974)
// Sóng cam (đỉnh n = 0) tới điểm vỡ tại τ = TAU_B (giây thực)
export const TAU_B = 166;

export function depthAt(x, m) { if (x < 0) return 50; if (x <= 800) return 50 - x * 40 / 800; return 10 - (x - 800) / m; } // âm → đất liền
export function groundAt(x, m) { const d = depthAt(x, m); return d >= 0 ? -d : Math.min(-d, BERM); }
export function kOf(h, w) {
  let k = w * w / G / Math.sqrt(Math.tanh(w * w / G * h));
  for (let i = 0; i < 8; i++) { const th = Math.tanh(k * h); const f = G * k * th - w * w, df = G * th + G * k * h * (1 - th * th); k -= f / df; }
  return k;
}
export function waveAt(h, T, H0) {
  const w = TAU2 / T, k = kOf(h, w), c = w / k, n = 0.5 * (1 + 2 * k * h / Math.sinh(2 * k * h)), cg = n * c, L0 = G * T * T / TAU2;
  return { k, L: TAU2 / k, c, cg, H: H0 * Math.sqrt(L0 / T / 2 / cg) };
}
// Kiểu vỡ theo số Iribarren ξ₀ (S-03): bảng số và hình vẽ dùng chung hàm này
export const kieuVo = (xi) => (xi < XI_TRAN ? 'spill' : xi < XI_DANG ? 'plunge' : 'surge');

export function build(m, H0, T) {
  const w = TAU2 / T, L0 = G * T * T / TAU2, c0 = L0 / T, xs = 800 + 10 * m;
  const xi = Math.tan(Math.atan(1 / m)) / Math.sqrt(H0 / L0);
  const kieu = kieuVo(xi);
  const A = { m, H0, T, w, L0, c0, xs, xi, kieu, x: new Float32Array(NXG), h: new Float32Array(NXG), k: new Float32Array(NXG), L: new Float32Array(NXG), c: new Float32Array(NXG), cg: new Float32Array(NXG), Hs: new Float32Array(NXG), Hf: new Float32Array(NXG), th: new Float64Array(NXG), r: new Float32Array(NXG), s: new Float32Array(NXG), tt: new Float64Array(NXG) };
  for (let i = 0; i < NXG; i++) {
    const x = XW0 + i * DX; A.x[i] = x; const h = depthAt(x, m); A.h[i] = h;
    const p = waveAt(Math.max(h, 0.03), T, H0);
    A.k[i] = p.k; A.L[i] = p.L; A.c[i] = p.c; A.cg[i] = p.cg; A.Hs[i] = h > 0 ? p.H : 0;
  }
  const i0 = Math.round(-XW0 / DX); A.th[i0] = 0; A.tt[i0] = 0;
  for (let i = i0 + 1; i < NXG; i++) { A.th[i] = A.th[i - 1] + 0.5 * (A.k[i] + A.k[i - 1]) * DX; A.tt[i] = A.tt[i - 1] + DX * 0.5 * (1 / A.c[i] + 1 / A.c[i - 1]); }
  for (let i = i0 - 1; i >= 0; i--) { A.th[i] = A.th[i + 1] - A.k[i] * DX; A.tt[i] = A.tt[i + 1] - DX / A.c[i]; }
  let ib = -1; for (let i = i0; i < NXG; i++) { if (A.h[i] > 0 && A.Hs[i] / A.h[i] >= CHI_SO_VO) { ib = i; break; } }
  A.ib = ib;
  { const r0 = A.Hs[ib - 1] / A.h[ib - 1], r1 = A.Hs[ib] / A.h[ib], f = kep((CHI_SO_VO - r0) / (r1 - r0), 0, 1), li = (arr) => arr[ib - 1] + (arr[ib] - arr[ib - 1]) * f;
    A.xb = li(A.x); A.hb = li(A.h); A.Hb = li(A.Hs); A.Lb = li(A.L); A.tb = li(A.tt); A.thb = li(A.th); }
  const surge = kieu === 'surge';
  for (let i = 0; i < NXG; i++) {
    const x = A.x[i], h = Math.max(A.h[i], 0);
    if (i < ib) { A.Hf[i] = A.Hs[i]; A.s[i] = 0.9 * kep((x - (A.xb - 30)) / 30, 0, 1); }
    else { A.Hf[i] = surge ? Math.min(A.Hs[i], CHI_SO_VO * h) : CHI_SO_VO * h; A.s[i] = surge ? 0.45 : 0.95; }
    const Ur = h > 0.05 ? A.Hf[i] * A.L[i] * A.L[i] / (h * h * h) : 150; A.r[i] = 0.35 * Math.min(1, Ur / 150);
  }
  // Mốc pha: sóng cam ở x_b khi τ = TAU_B
  const off = w * TAU_B - A.thb; for (let i = 0; i < NXG; i++) A.th[i] += off;
  A.R = H0 * Math.min(xi, 2.3); A.Rh = Math.min(A.R * m, 30);
  return A;
}

export const idxOf = (x) => kep((x - XW0) / DX, 0, NXG - 1);
export function samp(arr, x) { const f = idxOf(x), i = Math.min(Math.floor(f), NXG - 2), a = f - i; return arr[i] * (1 - a) + arr[i + 1] * a; }
// Mặt sóng: đỉnh tại ψ = 0; s làm dốc mặt trước; r thêm hài bậc 2 (theo số Ursell)
export function prof(psi, s, r) {
  let p = psi % TAU2; if (p < 0) p += TAU2;
  const wf = Math.PI * (1 - 0.92 * s);
  const q = p < wf ? Math.PI * p / wf : Math.PI + Math.PI * (p - wf) / (TAU2 - wf);
  return Math.cos(q) + r * Math.cos(2 * q);
}
// Độ sâu h tại đó h = L/20 (nước nông thật sự) cho chu kỳ T
export function hNuocNong(T) {
  const w = TAU2 / T; let lo = 0.05, hi = 20;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; const L = TAU2 / kOf(mid, w); if (mid < L / 20) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
