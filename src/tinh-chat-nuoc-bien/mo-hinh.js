// Phần tính của bài Tính chất của nước biển (không đụng tới trang): mật độ nước ngọt và băng, cột nước nguội dần, ẩn nhiệt, thành phần muối, thời gian lưu.
import { NUOC, BANG, COT } from './du-lieu.js';

const kep = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Khối lượng 1 m³ nước ngọt ở T °C (0…20), kg; đa thức khớp TEOS-10. */
export const matDoNuoc = (T) => 1000 + NUOC.reduceRight((s, k) => s * T + k, 0);
/** Khối lượng 1 m³ băng ở T ≤ 0 °C, kg. */
export const matDoBang = (T) => BANG[0] + BANG[1] * T;
/** Cột nước 50 m ban đầu 10 °C, mất 150 W/m² ở mặt. Trả nhiệt độ mặt, nhiệt độ phần dưới, và trạng thái ở ngày d. */
export function cotNuoc(S, d) {
  const [, dong, nang, ngayTron, tTron, ngayBang] = COT.find((k) => k[0] === S);
  if (d < ngayTron) { const T = 10 + (tTron - 10) * d / ngayTron; return { mat: T, duoi: T, tron: true, bang: false, dong, nang, ngayBang }; }
  return { mat: d >= ngayBang ? dong : tTron + (dong - tTron) * (d - ngayTron) / Math.max(0.01, ngayBang - ngayTron), duoi: tTron, tron: false, bang: d >= ngayBang, dong, nang, ngayBang };
}
/** Nhiệt dung riêng (J/kg/K) của năm chất ở cảnh 4. */
export const NHIET_DUNG = { nuoc: 4184, bien: 3996, bang: 2097, khi: 1015, granit: 840 };
/** Đun 1 g băng từ −20 °C: các mốc [nhiệt đã cấp (J), nhiệt độ]. */
export const BAC_THANG = [[0, -20], [42, 0], [376, 0], [795, 100], [3052, 100]];
export function nhietDoDun(E) { let i = 1; while (i < 4 && E > BAC_THANG[i][0]) i++; const [a, b] = [BAC_THANG[i - 1], BAC_THANG[i]]; return b[1] === a[1] ? a[1] : a[1] + (b[1] - a[1]) * kep((E - a[0]) / (b[0] - a[0]), 0, 1); }
/** Khối lượng từng ion trong 1 kg nước biển độ muối 35 (g); tổng 35,165 g. Millero và nnk. (2008). */
export const ION = { Cl: 19.3527, Na: 10.7815, SO4: 2.7124, Mg: 1.2837, Ca: 0.4121, K: 0.3991 };
export const TONG_MUOI = 35.165;
ION.khac = TONG_MUOI - Object.values(ION).reduce((a, b) => a + b, 0);
/** Độ muối từ nồng độ clo (g/kg). */
export const tuClo = (cl) => 1.80655 * cl;
/** Nồng độ trong sông (mg/L), trong biển (g/kg) và thời gian lưu (triệu năm). */
export const LUU = { na: { song: 5.3, bien: 10.78, luu: 55 }, ca: { song: 14.5, bien: 0.41, luu: 1.1 } };
/** Nồng độ trong biển sau x triệu năm nếu không còn đường ra: mỗi khoảng thời gian lưu, sông đưa thêm đúng lượng đang có. */
export const khongDuongRa = (q, x) => q.bien * (1 + x / q.luu);
