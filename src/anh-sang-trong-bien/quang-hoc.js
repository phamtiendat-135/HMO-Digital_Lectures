// Quang học của nước biển: khúc xạ, phản xạ ở mặt biển, ánh sáng giảm theo độ sâu ở từng bước sóng, đổi phổ ra màu màn hình.
// Hàm thuần, không vẽ gì. Kiểm bằng tests/anh-sang-trong-bien-mo-hinh.spec.js; hằng số và nguồn: specs/anh-sang-trong-bien.md mục 3.
import { NANG, BUOC_SONG } from './du-lieu.js';

const DO = Math.PI / 180;
export const N_NUOC = 1.34;
/** Mặt Trời cao h độ: góc tới, góc trong nước (độ, tính từ phương thẳng đứng), phần phản xạ (Fresnel, ánh sáng tự nhiên, mặt phẳng lặng). */
export function quaMat(h) {
  const i = (90 - h) * DO, r = Math.asin(Math.sin(i) / N_NUOC);
  const R = i < 1e-6 ? ((N_NUOC - 1) / (N_NUOC + 1)) ** 2 : 0.5 * ((Math.sin(i - r) / Math.sin(i + r)) ** 2 + (Math.tan(i - r) / Math.tan(i + r)) ** 2);
  return { toi: 90 - h, khucXa: r / DO, phanXa: R };
}
export const GOC_TOI_HAN = Math.asin(1 / N_NUOC) / DO;
/** Độ sâu nhìn thấy khi nhìn thẳng xuống đáy sâu z. */
export const sauBieuKien = (z) => z / N_NUOC;

// [bước sóng đầu, bước, các giá trị…] hoặc cặp [bước sóng, giá trị]
/** Hệ số suy giảm của nước biển trong nhất (1/m), 300–800 nm, bước 10 nm: Smith và Baker (1981). */
const SB = [.154, .116, .0944, .0765, .0637, .0530, .0439, .0353, .0267, .0233, .0209, .0196, .0184, .0172, .0170, .0168, .0176, .0175, .0194, .0212, .0271, .0370, .0489, .0519, .0568, .0648, .0717, .0807, .109, .158, .245, .290, .310, .320, .330, .350, .400, .430, .450, .500, .650, .834, 1.17, 1.80, 2.38, 2.47, 2.55, 2.51, 2.36, 2.16, 2.07];
/** Hấp thụ của nước ở hồng ngoại (1/cm), [nm, giá trị]: Segelstein (1981). */
const SG = [800, .01964, 820, .024829, 840, .036808, 859, .048978, 879, .057942, 900, .067924, 910, .078707, 920, .11338, 929, .18505, 940, .29005, 951, .38759, 959, .43984, 971, .45345, 980, .43851, 1000, .37699, 1021, .28948, 1040, .2042, 1059, .15414, 1079, .15478, 1099, .1953, 1119, .29512, 1140, .65599, 1159, 1.1591, 1180, 1.2353, 1199, 1.2566, 1219, 1.2154, 1239, 1.1552, 1259, 1.077, 1279, 1.1191, 1300, 1.3533, 1321, 1.8188, 1340, 2.6718, 1361, 4.1595, 1380, 7.1045, 1400, 13.733, 1419, 28.312, 1439, 31.691, 1459, 31.041, 1489, 22.441, 1510, 16.295, 1531, 13.149, 1560, 9.9886, 1581, 8.5127, 1600, 7.3411, 1629, 6.2454, 1660, 5.6004, 1690, 5.6519, 1722, 6.1372, 1750, 7.1808, 1778, 8.6155, 1799, 9.4929, 1820, 9.5283, 1841, 10.594, 1862, 21.63, 1879, 48.313, 1901, 76.747, 1919, 119.64, 1932, 125.01, 1950, 119.09, 1968, 98.845, 2000, 69.178, 2028, 49.881, 2051, 41.308, 2080, 31.984, 2109, 26.235, 2138, 22.488, 2168, 20.322, 2198, 19.318, 2228, 19.504, 2249, 20.892, 2280, 23.661, 2312, 26.731, 2339, 32.208, 2360, 36.485, 2388, 44.666, 2410, 51.642, 2438, 64.43, 2460, 75.194, 2489, 91.383, 2512, 97.699];
/** Hấp thụ của nước tinh khiết (1/m), 380–700 nm, bước 5 nm từ 400 nm: Pope và Fry (1997). */
const PF = [.00663, .00530, .00473, .00444, .00454, .00478, .00495, .00530, .00635, .00751, .00922, .00962, .00979, .01011, .0106, .0114, .0127, .0136, .0150, .0173, .0204, .0256, .0325, .0396, .0409, .0417, .0434, .0452, .0474, .0511, .0565, .0596, .0619, .0642, .0695, .0772, .0896, .1100, .1351, .1672, .2224, .2577, .2644, .2678, .2755, .2834, .2916, .3012, .3108, .325, .340, .371, .410, .429, .439, .448, .465, .486, .516, .559, .624];
const deu = (b, x0, dx, x) => { const u = Math.min(b.length - 1, Math.max(0, (x - x0) / dx)), i = Math.min(b.length - 2, Math.floor(u)); return [b[i], b[i + 1], u - i]; };
const cap = (b, x) => { let i = 0; while (i < b.length - 4 && x > b[i + 2]) i += 2; return [b[i + 1], b[i + 3], Math.min(1, Math.max(0, (x - b[i]) / (b[i + 2] - b[i])))]; };
const noiLog = ([a, b, u]) => Math.exp(Math.log(a) * (1 - u) + Math.log(b) * u), noi = ([a, b, u]) => a * (1 - u) + b * u;
/** Hệ số suy giảm của nước biển trong nhất (1/m). */
export const Knuoc = (w) => (w <= 800 ? noiLog(deu(SB, 300, 10, w)) : 100 * noiLog(cap(SG, w)));
/** Hấp thụ (1/m). */
export const hapThu = (w) => (w < 400 ? noi(w < 390 ? [.0100, .0088, Math.max(0, (w - 380) / 10)] : [.0088, .00663, (w - 390) / 10]) : w <= 700 ? noi(deu(PF, 400, 5, w)) : Knuoc(w));
/** Tán xạ của nước biển (1/m): Morel (1974). */
export const tanXa = (w) => 0.00288 * (w / 500) ** -4.32;
/** Phần ánh sáng còn lại ở độ sâu z với hệ số suy giảm K. */
export const conLai = (K, z) => Math.exp(-K * z);
/** Độ sâu ánh sáng chỉ còn 1%. */
export const sau1 = (K) => Math.log(100) / K;

/* ---------- phổ nắng ---------- */
const [S0, S1, , D1, D2] = BUOC_SONG;
/** Các điểm của phổ nắng: w (nm), e (W/m²/nm), K (1/m), d (bề rộng dải, nm). */
export const PHO_NANG = NANG.map((e, i) => { const n1 = (S1 - S0) / D1, w = i < n1 ? S0 + i * D1 : S1 + (i - n1) * D2; return { w, e, K: Knuoc(w), d: i < n1 ? D1 : D2 }; });
const TONG = PHO_NANG.reduce((s, k) => s + k.e * k.d, 0);
/** Phần năng lượng Mặt Trời còn lại ở độ sâu z (m), nước biển trong nhất. */
export const nangLuong = (z) => PHO_NANG.reduce((s, k) => s + k.e * k.d * Math.exp(-k.K * z), 0) / TONG;

/* ---------- màu ---------- */
/** Hàm so màu CIE 1931, công thức gần đúng của Wyman, Sloan và Shirley (2013). */
export function cie(w) {
  const g = (m, a, b) => Math.exp(-0.5 * ((w - m) * (w < m ? a : b)) ** 2);
  return [0.362 * g(442, .0624, .0374) + 1.056 * g(599.8, .0264, .0323) - 0.065 * g(501.1, .0490, .0382), 0.821 * g(568.8, .0213, .0247) + 0.286 * g(530.9, .0613, .0322), 1.217 * g(437, .0845, .0278) + 0.681 * g(459, .0385, .0725)];
}
/** XYZ (trắng D65 có Y = 1) → sRGB 0…1; màu ngoài gam kéo về xám cùng độ chói. */
export function manHinh([X, Y, Z], sang = 1) {
  let v = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.2040 * Y + 1.0570 * Z].map((k) => k * sang);
  const y = Math.min(1, Math.max(0, Y * sang)), a = Math.min(...v); if (a < 0) v = v.map((k) => y + (k - y) * y / (y - a));
  const b = Math.max(...v); if (b > 1) v = v.map((k) => y + (k - y) * (1 - y) / (b - y));
  return v.map((k) => { k = Math.min(1, Math.max(0, k)); return k <= 0.0031308 ? 12.92 * k : 1.055 * k ** (1 / 2.4) - 0.055; });
}
const LA = Array.from({ length: 73 }, (_, i) => 380 + 5 * i), CIE = LA.map(cie), TRANG = [0.9505, 1, 1.089];
const NG = LA.map((w) => { const k = PHO_NANG, i = Math.min(k.length - 2, k.findIndex((q, j) => j === k.length - 2 || k[j + 1].w > w)); return k[i].e + (k[i + 1].e - k[i].e) * (w - k[i].w) / (k[i + 1].w - k[i].w); });
const KL = LA.map(Knuoc), AL = LA.map(hapThu), tich = (f) => [0, 1, 2].map((j) => LA.reduce((s, _, i) => s + CIE[i][j] * f(i), 0));
const T0 = tich((i) => NG[i]), HE = TRANG.map((k, j) => k / T0[j] * T0[1]);        // nắng ở mặt biển hiện ra màu trắng
/** Hệ số phơi sáng ở độ sâu z: mặt trắng sáng nhất có thể mà vẫn giữ màu của ánh sáng ở đó, không bị tẩy thành trắng. */
const PHOI = {}, phoi = (z) => (PHOI[z] ??= (() => {
  const a = LA.map((_, i) => NG[i] * Math.exp(-KL[i] * z)), ya = a.reduce((s, k, i) => s + k * CIE[i][1], 0), [X, Y, Z] = tich((i) => a[i] / ya * 0.9).map((k, j) => k * HE[j]);
  return Math.min(0.92, Math.max(0.2, 1.25 / Math.max(3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.2040 * Y + 1.0570 * Z)));
})());
/**
 * Màu của vật phản xạ R(λ) ở độ sâu z (m), nhìn gần, độ phơi sáng chỉnh theo mặt trắng đặt cùng chỗ.
 * den: tỉ lệ ánh sáng đèn (0…1), đèn cách vật dm mét nên ánh sáng đi và về qua 2·dm mét nước.
 */
export function mauVat(R, z, den = 0, dm = 1) {
  const a = LA.map((_, i) => NG[i] * Math.exp(-KL[i] * z)), ya = a.reduce((s, k, i) => s + k * CIE[i][1], 0);
  const b = LA.map((_, i) => NG[i] * Math.exp(-KL[i] * 2 * dm)), yb = b.reduce((s, k, i) => s + k * CIE[i][1], 0), s = phoi(z);
  return manHinh(tich((i) => (a[i] / ya * (1 - den) * s + b[i] / yb * den * 0.92) * R(LA[i])).map((k, j) => k * HE[j]));
}
/** Màu nền nước quanh mắt ở độ sâu z: ánh sáng còn lại bị nước tán xạ về phía mắt; càng sâu vẽ càng sẫm. */
export function mauNen(z) {
  const X = tich((i) => NG[i] * Math.exp(-KL[i] * z) * tanXa(LA[i]) / KL[i]).map((k, j) => k * HE[j]), nen = [0.10, 0.30, 0.45];
  return manHinh(X.map((k) => k / X[1]), 0.085).map((k, j) => (0.78 * k + 0.22 * nen[j]) * (1 - 0.0055 * Math.min(100, z)));
}
const D65 = [49.98, 54.65, 82.75, 91.49, 93.43, 86.68, 104.86, 117.01, 117.81, 114.86, 115.92, 108.81, 109.35, 107.80, 104.79, 107.69, 104.41, 104.05, 100, 96.33, 95.79, 88.69, 90.01, 89.60, 87.70, 83.29, 83.70, 80.03, 80.21, 82.28, 78.28, 69.72, 71.61, 74.35, 61.60, 69.89, 75.09];
const DL = LA.map((w) => noi(deu(D65, 380, 10, w))), TD = tich((i) => DL[i])[1];
/** Màu của ánh sáng trắng sau khi đi qua lớp nước tinh khiết dày z mét. */
export const mauLop = (z, sang = 1) => manHinh(tich((i) => DL[i] * Math.exp(-AL[i] * z)).map((k) => k / TD), sang);
/** Màu gần đúng của ánh sáng một bước sóng. */
export function mauSong(w) {
  const [X, Y, Z] = cie(w); let v = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.2040 * Y + 1.0570 * Z];
  const a = Math.min(0, ...v); v = v.map((k) => k - a); const b = Math.max(...v);
  return v.map((k) => { k /= b; return k <= 0.0031308 ? 12.92 * k : 1.055 * k ** (1 / 2.4) - 0.055; });
}
export const css = (v, a = 1) => `rgba(${v.map((k) => Math.round(255 * k)).join(',')},${a})`;
// Phổ phản xạ đơn giản hóa của các vật minh họa ở cảnh 4.
const nac = (a, b, m) => (w) => a + b / (1 + Math.exp(-(w - m) / 10));
export const VAT = { do: nac(.04, .72, 605), vang: nac(.05, .80, 518), lam: (w) => .05 + .5 * Math.exp(-.5 * ((w - 462) / 34) ** 2), trang: () => .9 };
