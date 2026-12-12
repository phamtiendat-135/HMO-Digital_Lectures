// Hình học quỹ đạo Mặt Trăng và các hàm số dùng chung. Mọi hàm là hàm thuần.
// Công thức kinh độ nút và cận điểm: Pugh (1987), như Haigh, Eliot & Pattiaratchi (2011) dẫn lại (phương trình 1–2).

export const D2R = Math.PI / 180, TAU = Math.PI * 2;
// S-01: độ nghiêng hoàng đạo 23,45° = 23°27′ cho khớp chữ, bài báo và Pugh (1987).
export const EPS_DEG = 23.45, INC_DEG = 5.145;
export const EPS = EPS_DEG * D2R, INC = INC_DEG * D2R;
// Tâm sai trung bình của quỹ đạo Mặt Trăng (NASA Moon Fact Sheet).
export const ECC = 0.0549;

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
const outCubic = (k) => 1 - Math.pow(1 - k, 3);
const inOutCubic = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const inOutSine = (k) => -(Math.cos(Math.PI * k) - 1) / 2;
export const enter = (T, s, d = 0.6) => outCubic(clamp((T - s) / d, 0, 1));
export const draw = (T, s, e) => inOutSine(clamp((T - s) / (e - s), 0, 1));
export const glide = (T, s, e) => inOutCubic(clamp((T - s) / (e - s), 0, 1));
export const vis = (T, a, b, f = 0.5) => enter(T, a, f) * (1 - enter(T, b - f, f));

export const nodeLon = (y) => 259.16 - 1934.14 * ((y - 1900) / 100);
export const perigeeLon = (y) => 334.39 + 4069.04 * ((y - 1900) / 100);
export const norm360 = (d) => ((d % 360) + 360) % 360;
/** Độ xích vĩ cực đại (độ) của Mặt Trăng khi kinh độ nút lên là N (độ). */
export function maxDec(Ndeg) {
  const O = Ndeg * D2R;
  const dot = -Math.sin(INC) * Math.cos(O) * Math.sin(EPS) + Math.cos(INC) * Math.cos(EPS);
  return Math.acos(dot) / D2R;
}
// Hệ số nút f theo Pugh (1987), Bảng 1 của Haigh và nnk. (2011).
export const HE_SO = {
  K1: (N) => 1.006 + 0.115 * Math.cos(N * D2R),
  O1: (N) => 1.009 + 0.187 * Math.cos(N * D2R),
  M2: (N) => 1.000 - 0.037 * Math.cos(N * D2R),
};
// Khoảng cách Trái Đất – Mặt Trăng (km), NASA Moon Fact Sheet.
export const KM = { tb: 384400, can: 363300, vien: 405500 };

// Bản tiếng Anh (slug chu-ky-trieu-18-6-nam-en) dùng chung mã này; noidung đặt "ngonNgu": "en".
export const LA_EN = typeof window !== 'undefined' && (window.HMO_NOIDUNG || {}).ngonNgu === 'en';

/** Số kiểu Việt: dấu phẩy thập phân, dấu chấm hàng nghìn (bản tiếng Anh: ngược lại). */
export function vn(x, d = 1) {
  const [nguyen, le] = Math.abs(x).toFixed(d).split('.');
  const s = nguyen.replace(/\B(?=(\d{3})+(?!\d))/g, LA_EN ? ',' : '.');
  return (x < 0 && Number(x.toFixed(d)) !== 0 ? '−' : '') + s + (le ? (LA_EN ? '.' : ',') + le : '');
}
export function fmtDM(d) {
  const deg = Math.floor(d); const m = Math.round((d - deg) * 60);
  return m === 60 ? `${deg + 1}°00′` : `${deg}°${String(m).padStart(2, '0')}′`;
}

/** Chiếu điểm 3D (Trái Đất ở gốc, z hướng cực Bắc hoàng đạo) lên sân khấu. d > 0: điểm nằm phía sau. */
export function proj(v, cam) {
  const a = cam.az * D2R, e = cam.el * D2R;
  const x1 = v[0] * Math.cos(a) - v[1] * Math.sin(a), y1 = v[0] * Math.sin(a) + v[1] * Math.cos(a);
  return { x: cam.cx + x1 * cam.s, y: cam.cy - (y1 * Math.sin(e) + v[2] * Math.cos(e)) * cam.s, d: y1 * Math.cos(e) - v[2] * Math.sin(e) };
}
const f1 = (x) => x.toFixed(1);
/** Đường vòng chia phần trước/sau theo độ sâu. */
export function ringPaths(fn, cam, n = 160) {
  let back = '', front = '', full = '', prev = null, last = null;
  for (let k = 0; k <= n; k++) {
    const P = proj(fn((k / n) * TAU), cam), b = P.d > 0.0001, s = `${f1(P.x)} ${f1(P.y)}`;
    full += (k ? 'L' : 'M') + s;
    if (prev !== b) { if (b) back += (last ? `M${last}L` : 'M') + s; else front += (last ? `M${last}L` : 'M') + s; }
    else if (b) back += 'L' + s; else front += 'L' + s;
    prev = b; last = s;
  }
  return { back, front, full: full + 'Z' };
}
/** Đường đồ thị f(x) trên hộp {x0,x1,y0,y1}, vẽ tới x = upto. */
export function linePath(f, box, xr, yr, upto, n = 240) {
  const end = Math.min(upto, xr[1]);
  if (end <= xr[0]) return '';
  let d = '';
  for (let k = 0; k <= n; k++) {
    const x = xr[0] + (end - xr[0]) * (k / n);
    const px = box.x0 + ((x - xr[0]) / (xr[1] - xr[0])) * (box.x1 - box.x0);
    const py = box.y1 - ((f(x) - yr[0]) / (yr[1] - yr[0])) * (box.y1 - box.y0);
    d += (k ? 'L' : 'M') + f1(px) + ' ' + f1(py);
  }
  return d;
}
