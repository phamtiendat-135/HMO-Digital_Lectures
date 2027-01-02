// Vật lý một chiều cho bài Nước dâng do bão: cùng công thức và tham số với specs/nuoc-dang-do-bao-so-lieu.py.
// Mọi hàm đều thuần; kết quả tích phân được nhớ theo (U, thềm) để ve(t) không phải tính lại.

export const RHO = 1025, G = 9.81, RHOA = 1.2, CD = 2.5e-3;
export const P_INF = 1010; // hPa, khí áp môi trường (giả định; slide 11 và 27 của bài giảng dùng 1.013 hPa)

/** Ứng suất gió (N/m²) */
export const tau = (U) => RHOA * CD * U * U;
/** Phần dâng do áp suất (m) khi khí áp thấp hơn môi trường dp hPa */
export const ib = (dpHpa) => (dpHpa * 100) / (RHO * G);

/** Độ sâu (m) theo khoảng cách tới bờ x (km): thềm rộng nông, thềm hẹp dốc, biển sâu */
export function doSau(loai, x) {
  if (loai === 'rong') return x <= 200 ? 5 + (55 * Math.min(x, 200)) / 200 : 60 + (x - 200) * 20;
  if (loai === 'hep') { if (x <= 40) return 5 + (145 * x) / 40; if (x <= 60) return 150 + (850 * (x - 40)) / 20; return 1000; }
  return 1000;
}

const NHO = new Map();
/**
 * Mặt biển dừng khi gió thổi thẳng vào bờ trên 200 km: dη/dx = τ / (ρ g (h + η)), tích phân từ khơi (η = 0) vào bờ.
 * Trả về { bo: độ dâng sát bờ (m), mat: Float32Array 101 điểm η từ khơi (i = 0, x = 200 km) tới bờ (i = 100) }.
 */
export function matBien(U, loai, L = 200) {
  const khoa = loai + ':' + U.toFixed(2);
  if (NHO.has(khoa)) return NHO.get(khoa);
  const n = 20000, dx = (L * 1000) / n, t = tau(U), mat = new Float32Array(101);
  let eta = 0; mat[0] = 0;
  for (let i = 0; i < n; i++) {
    const x = L - ((i + 0.5) * L) / n;
    eta += (t / (RHO * G * (doSau(loai, x) + eta))) * dx;
    if ((i + 1) % (n / 100) === 0) mat[(i + 1) / (n / 100)] = eta;
  }
  const kq = { bo: eta, mat };
  NHO.set(khoa, kq);
  return kq;
}

/** Khí áp theo Holland (1980), hPa: p(r) = pc + Δp·exp(−(Rmax/r)^B) */
export function khiAp(rKm, pc, rMax = 40, B = 1.5) {
  const r = Math.max(Math.abs(rKm), 0.5);
  return pc + (P_INF - pc) * Math.exp(-Math.pow(rMax / r, B));
}

/* Triều và nước dâng minh họa (cảnh 1, 2, 8): nhật triều biên độ 1,5 m, đỉnh ở giờ 12 và 36;
   nước dâng dạng chuông, đỉnh 2,0 m, rộng khoảng 18 giờ. */
export const BIEN_DO_TRIEU = 1.5, DINH_DANG = 2.0, DINH_DE = 3.0;
export const trieu = (h) => BIEN_DO_TRIEU * Math.cos((2 * Math.PI * (h - 12)) / 24);
export const nuocDang = (h, hDinh) => DINH_DANG * Math.exp(-Math.pow((h - hDinh) / 5, 2));
