// Vật lý của bài Dòng triều: sóng dài tuyến tính, đáy phẳng, không ma sát (specs/dong-trieu-so-lieu.py).
// Mọi hàm thuần. θ = ωt (rad). Vận tốc dương = vào bờ, ngược sông (dòng triều lên).
export const G = 9.81;
export const T_M2 = 360 / 28.9841042 * 3600;          // 44.712 s = 12 h 25 ph
export const W_M2 = 2 * Math.PI / T_M2;
export const GIO_CHU_KY = T_M2 / 3600;                 // 12,4206 h

/** Sóng tiến biên độ A (m) trong kênh sâu h (m). */
export function songTien(A, h) {
  const c = Math.sqrt(G * h);
  const uMax = A * Math.sqrt(G / h);
  return { c, uMax, lambda: c * T_M2, quangTrieu: 2 * uMax / W_M2 };
}

/**
 * Sóng tới + sóng phản xạ hệ số R tại điểm cách bờ phản xạ một pha ks (rad).
 * Mực nước và vận tốc tương đối (biên độ sóng tới = 1).
 */
export function phanXa(theta, ks, R) {
  const a = theta + ks, b = theta - ks;
  return { eta: Math.cos(a) + R * Math.cos(b), u: Math.cos(a) - R * Math.cos(b) };
}

/** Góc dòng chảy đi trước mực nước tại ks = π/4: 2·arctan R (rad). */
export const lechPha = (R) => 2 * Math.atan(R);

/** Thời gian từ nước lớn tới nước đứng kế tiếp (giờ) tại ks = π/4. */
export const treNuocDung = (R) => (Math.PI / 2 - lechPha(R)) / (2 * Math.PI) * GIO_CHU_KY;

/** Giờ, phút từ số giờ thập phân. */
export function gioPhut(h) {
  let g = Math.floor(h), p = Math.round((h - g) * 60);
  if (p === 60) { g += 1; p = 0; }
  return { g, p };
}

/**
 * Elip vận tốc: trục lớn a (m/s), tỉ số trục nhỏ/trục lớn eps (âm = quay chiều kim đồng hồ),
 * góc nghiêng inc (rad, tính từ hướng Đông, ngược chiều kim đồng hồ). Vận tốc lớn nhất lúc θ = 0.
 * Trả về thành phần Đông (u) và Bắc (v).
 */
export function elip(theta, a, eps, inc) {
  const p = a * Math.cos(theta), q = eps * a * Math.sin(theta);
  return { u: p * Math.cos(inc) - q * Math.sin(inc), v: p * Math.sin(inc) + q * Math.cos(inc) };
}
/** Dịch chuyển của hạt nước (m) theo elip vận tốc: tích phân theo thời gian. */
export function dichChuyen(theta, a, eps, inc) {
  const s = a / W_M2;
  const p = s * Math.sin(theta), q = -eps * s * Math.cos(theta);
  return { x: p * Math.cos(inc) - q * Math.sin(inc), y: p * Math.sin(inc) + q * Math.cos(inc) };
}
