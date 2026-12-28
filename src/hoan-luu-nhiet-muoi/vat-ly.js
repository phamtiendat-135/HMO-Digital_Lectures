// Vật lý của bài Hoàn lưu nhiệt muối: mật độ nước biển, tầng cân bằng, mặt phân tầng Đại Tây Dương.
// Hàm thuần, không phụ thuộc trình duyệt; đối chiếu số bằng specs/hoan-luu-nhiet-muoi-so-lieu.py.
import { ARGO, DAY_DTD } from './du-lieu.js';

/** σ₀ (kg/m³ − 1000) ở áp suất mặt biển, EOS-80: Millero và Poisson (1981). S: độ muối, T: °C. */
export function sigma(S, T) {
  const rw = 999.842594 + 6.793952e-2 * T - 9.095290e-3 * T ** 2 + 1.001685e-4 * T ** 3 - 1.120083e-6 * T ** 4 + 6.536332e-9 * T ** 5;
  const A = 8.24493e-1 - 4.0899e-3 * T + 7.6438e-5 * T ** 2 - 8.2467e-7 * T ** 3 + 5.3875e-9 * T ** 4;
  const B = -5.72466e-3 + 1.0227e-4 * T - 1.6546e-6 * T ** 2;
  return rw + A * S + B * S ** 1.5 + 4.8314e-4 * S * S - 1000;
}
/** Nhiệt độ đóng băng ở mặt biển (°C), UNESCO (1983). */
export const dongBang = (S) => -0.0575 * S + 1.710523e-3 * S ** 1.5 - 2.154996e-4 * S * S;

/** Nội suy tuyến tính trong bảng [[x, y…], …] xếp theo x tăng; ngoài bảng thì giữ giá trị đầu mút. */
export function noiSuyBang(bang, x, cot = 1) {
  if (x <= bang[0][0]) return bang[0][cot];
  for (let i = 1; i < bang.length; i++) if (x <= bang[i][0]) {
    const [a, b] = [bang[i - 1], bang[i]];
    return a[cot] + (b[cot] - a[cot]) * (x - a[0]) / (b[0] - a[0]);
  }
  return bang[bang.length - 1][cot];
}

/* ---------- cột nước Biển Đông (phao Argo) ---------- */
export const nhietDoBD = (z) => noiSuyBang(ARGO, z, 1);
export const doMuoiBD = (z) => noiSuyBang(ARGO, z, 2);
export const COT_SIGMA = ARGO.map(([z, T, S]) => [z, sigma(S, T)]);
/** Độ sâu (m) nơi nước Biển Đông nặng bằng khối nước sig: 0 = nổi trên mặt, 2000 = nặng hơn mọi tầng đo được. */
export function tangCanBang(sig) {
  if (sig <= COT_SIGMA[0][1]) return 0;
  for (let i = 1; i < COT_SIGMA.length; i++) {
    const [z0, s0] = COT_SIGMA[i - 1], [z1, s1] = COT_SIGMA[i];
    if (sig <= s1) return s1 > s0 ? z0 + (z1 - z0) * (sig - s0) / (s1 - s0) : z1;
  }
  return COT_SIGMA[COT_SIGMA.length - 1][0];
}

/* ---------- cảnh 4: ba khối nước thử chìm ---------- */
/** Nước sâu Bắc Thái Bình Dương: 1,79 °C, độ muối 34,64 (bài giảng, slide 31) → σ₀ = 27,70. */
export const NUOC_SAU = sigma(34.64, 1.79);
export const KHOI = {
  A: { S: 34.6, T0: 29.5, T1: 29.5 },   // nhiệt đới: mặn mà ấm (slide 23)
  B: { S: 32.8, T0: 10, T1: -1.8 },     // Bắc Thái Bình Dương: lạnh, ít muối (Warren, 1983)
  C: { S: 34.9, T0: 10, T1: -1.8 },     // Bắc Đại Tây Dương: lạnh và mặn (Emile-Geay và nnk., 2003)
};

/* ---------- cảnh 5: các mặt phân tầng trên mặt cắt Đại Tây Dương (sơ đồ theo slide 27) ---------- */
const TREN_DAY = [[-78, 700], [-74, 1000], [-70, 1900], [-65, 2900], [-60, 3150], [-50, 3300], [-30, 3480], [-10, 3600], [5, 3650], [15, 3950], [28, 4450], [40, 4900], [48, 5400], [80, 6500]];
const TREN_SAU = [[-78, 700], [-74, 900], [-68, 900], [-62, 900], [-55, 1400], [-45, 1900], [-30, 1750], [0, 1600], [20, 1500], [40, 1350], [50, 1000], [56, 600], [61, 150], [66, 60], [80, 60]];
const TREN_TG = [[-62, 30], [-56, 60], [-50, 350], [-44, 620], [-30, 720], [0, 720], [15, 780], [24, 930]];
const DUOI_TG = [[-62, 60], [-56, 420], [-50, 950], [-44, 1250], [-30, 1300], [0, 1200], [15, 1120], [24, 960]];
/** Làm trơn bảng thưa bằng trung bình trượt Gauss theo vĩ độ để ranh giới lượn mềm. */
const lam = (b) => (la) => { let s = 0, w = 0; for (let k = -4; k <= 4; k++) { const g = Math.exp(-k * k / 6); s += g * noiSuyBang(b, la + k * 1.3); w += g; } return s / w; };
export const dayDTD = (la) => noiSuyBang(DAY_DTD, la);
const [fDay, fSau, fTg1, fTg2] = [TREN_DAY, TREN_SAU, TREN_TG, DUOI_TG].map(lam);
/** Các khối nước ở vĩ độ la: [mặt trên, mặt dưới] tính bằng m, luôn nằm trên đáy biển thật. */
export function tangNuoc(la) {
  const day = dayDTD(la), tDay = Math.min(fDay(la), day), tSau = Math.min(fSau(la), tDay);
  return { day: [tDay, day], sau: [tSau, tDay], tg: [fTg1(la), Math.max(fTg1(la), fTg2(la))], bien: day };
}
export const VI_DO_TG = [-62, 24], VI_DO_DTD = [DAY_DTD[0][0], DAY_DTD[DAY_DTD.length - 1][0]];

/* ---------- cảnh 7: tốc độ ---------- */
export const TOC_DO = { gs: 1.8, sau: 40e6 / (1000 * 365 * 86400) };   // m/s (bài giảng, slide 29)
