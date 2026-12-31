// Tính toán của bài Nhiệt độ, độ muối, mật độ theo độ sâu: nội suy số đo, độ ổn định, chu kỳ dao động, đường đi bão.
// Hàm thuần, không phụ thuộc trình duyệt; đối chiếu số bằng specs/phan-tang-nuoc-bien-so-lieu.py.
import { PHAO, THANG, Z_THANG, VI_DO, Z_VI, LUZON, BAO, PHAO_BAO } from './du-lieu.js';

export const G = 9.81;
/** Nội suy tuyến tính y theo x (xs tăng); ngoài khoảng thì giữ giá trị đầu mút. */
export function noiSuy(xs, ys, x) {
  if (x <= xs[0]) return ys[0];
  let i = 1; while (i < xs.length - 1 && x > xs[i]) i++;
  if (x >= xs[i]) return ys[i];
  return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
}

/* ---------- cột nước Biển Đông (phao Argo 2902745) ---------- */
const PZ = PHAO.map((r) => r[0]), [PT, PS, PG] = [1, 2, 3].map((k) => PHAO.map((r) => r[k]));
export const Z_CUOI = PZ[PZ.length - 1];
export const nhiet = (z) => noiSuy(PZ, PT, z), muoi = (z) => noiSuy(PZ, PS, z), sigma = (z) => noiSuy(PZ, PG, z);
export const LOP_TRON = 45;   // m, chỗ đầu tiên lạnh hơn mức 10 m 0,2 °C
/** Nhiệt độ giảm bao nhiêu (°C) khi xuống thêm 10 m, tính từ 0, 10, 20 … m. */
export const GIAM_10M = Array.from({ length: 198 }, (_, i) => nhiet(i * 10) - nhiet(i * 10 + 10));

/** Độ ổn định giữa hai mực đo: d = Δσ₀ (kg/m³), E (1/m), chuKy (phút). */
export function onDinh(z1, z2) {
  const a = sigma(z1), b = sigma(z2), d = b - a, E = d / (1000 + (a + b) / 2) / (z2 - z1);
  return { d, E, chuKy: 2 * Math.PI / Math.sqrt(G * E) / 60 };
}
/** Ba lớp nước của cảnh 7: z là chỗ thả hạt, tính ổn định từ z1 đến z2. */
export const BA_LOP = [{ z: 25, z1: 10, z2: 40 }, { z: 75, z1: 50, z2: 100 }, { z: 1250, z1: 1000, z2: 1500 }].map((l) => ({ ...l, ...onDinh(l.z1, l.z2) }));
/** Độ lệch (m, dương là xuống) của hạt nước đẩy xuống d0 m rồi thả, sau t phút, bỏ qua ma sát. */
export function doLech(E, d0, t) {
  const w = Math.sqrt(Math.abs(G * E)) * 60 * t;
  return E > 0 ? d0 * Math.cos(w) : E < 0 ? d0 * Math.cosh(w) : d0;
}

/* ---------- lớp trộn theo tháng ---------- */
export const thang = (m) => { const [lt, gio, T] = THANG[m - 1]; return { lt, gio, T, T10: noiSuy(Z_THANG, T, 10), nhiet: (z) => noiSuy(Z_THANG, T, z) }; };
/** Mức đổi của nhiệt độ 10 m từ tháng trước sang tháng sau (°C). */
export const xuHuong = (m) => thang(m % 12 + 1).T10 - thang((m + 10) % 12 + 1).T10;

/* ---------- hai mặt cắt ---------- */
const VLA = VI_DO.map((r) => r[0]), LLO = LUZON.map((r) => r[0]);
function haiChieu(xs, cot, x, z) {
  let i = 1; while (i < xs.length - 1 && x > xs[i]) i++;
  const u = Math.max(0, Math.min(1, (x - xs[i - 1]) / (xs[i] - xs[i - 1])));
  return noiSuy(Z_VI, cot(i - 1), z) * (1 - u) + noiSuy(Z_VI, cot(i), z) * u;
}
export const nhietVi = (la, z) => haiChieu(VLA, (i) => VI_DO[i][1], la, z), muoiVi = (la, z) => haiChieu(VLA, (i) => VI_DO[i][2], la, z);
export const muoiLuzon = (lo, z) => haiChieu(LLO, (i) => LUZON[i][1], lo, z);
/** Phần góp (%) của nhiệt độ và của độ muối vào mức tăng σ₀ từ 10 đến 200 m ở vĩ độ la (số lẻ 1…53). */
export const phanGop = (la) => { const r = VI_DO.find((v) => v[0] === la) || VI_DO[25]; return [r[3], r[4]]; };
/** Đường độ muối trung bình ở mỗi bên eo Luzon theo các độ sâu Z_VI. */
export const bens = (a, b) => Z_VI.map((_, k) => { const r = LUZON.filter((v) => v[0] > a && v[0] < b); return r.reduce((s, v) => s + v[1][k], 0) / r.length; });

/* ---------- bão Ketsana ---------- */
export const GIO0 = BAO[0][0], GIO1 = BAO[BAO.length - 1][0];
export const viTriBao = (h) => { const x = BAO.map((r) => r[0]); return [1, 2, 3].map((k) => noiSuy(x, BAO.map((r) => r[k]), h)); };
/** Giờ bão tới gần phao nhất. */
export const gioGanNhat = PHAO_BAO.map((p) => { let m = 1e9, g = 0; for (let h = GIO0; h <= GIO1; h += 0.5) { const [lo, la] = viTriBao(h), d = Math.hypot((lo - p.lo) * Math.cos(p.la / 57.3), la - p.la); if (d < m) { m = d; g = h; } } return g; });
export const Z_BAO = PHAO_BAO[0].truoc.map((_, i) => i * 5);
export const nhietBao = (i, khi, z) => noiSuy(Z_BAO, PHAO_BAO[i][khi], z);
