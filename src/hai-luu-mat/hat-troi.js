// Hạt trôi trên trường dòng chảy (cảnh 7). Hàm thuần, không đụng window, để test được trong Node.
// Trường: { lon0, lat0, d, nx, ny, [thang]: { u, v } }, u và v là chuỗi base64 của Int16 little-endian,
// đơn vị 0,01 m/s, hàng theo vĩ độ tăng; ô đất hoặc thiếu số = −32768.
// Đường hạt tính một lần (taoHat) rồi vị trí theo giây chỉ là tra bảng (viTriHat), nên ve(t) vẫn thuần.

export const THIEU = -32768;
const M_DO_VI = 110540;   // m trên 1° vĩ độ
const M_DO_KINH = 111320; // m trên 1° kinh độ ở xích đạo

/** Chuỗi base64 → Int16Array (little-endian). */
export function giaiMa(b64) {
  const s = atob(b64);
  const b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return new Int16Array(b.buffer, 0, b.length >> 1);
}

const boNho = new WeakMap();
function mang(truong, thang) {
  let m = boNho.get(truong);
  if (!m) { m = {}; boNho.set(truong, m); }
  if (!m[thang]) m[thang] = { u: giaiMa(truong[thang].u), v: giaiMa(truong[thang].v) };
  return m[thang];
}

/** Vận tốc [u, v] (m/s) nội suy song tuyến tại (lon, lat); null nếu ngoài lưới hoặc một góc ô là đất / thiếu số. */
export function noiSuy(truong, thang, lon, lat) {
  const { lon0, lat0, d, nx, ny } = truong;
  const fx = (lon - lon0) / d, fy = (lat - lat0) / d;
  if (!(fx >= 0 && fy >= 0 && fx <= nx - 1 && fy <= ny - 1)) return null;
  const i = Math.min(Math.floor(fx), nx - 2), j = Math.min(Math.floor(fy), ny - 2);
  const a = fx - i, b = fy - j;
  const { u, v } = mang(truong, thang);
  const k = [j * nx + i, j * nx + i + 1, (j + 1) * nx + i, (j + 1) * nx + i + 1];
  for (const q of k) if (u[q] === THIEU || v[q] === THIEU) return null;
  const w = [(1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b];
  let su = 0, sv = 0;
  for (let n = 0; n < 4; n++) { su += w[n] * u[k[n]]; sv += w[n] * v[k[n]]; }
  return [su / 100, sv / 100];
}

/** Một bước Runge–Kutta bậc 4, dt giây; null nếu một lần gọi nội suy ra null. */
export function buocRK4(truong, thang, lon, lat, dt) {
  const f = (x, y) => {
    const uv = noiSuy(truong, thang, x, y);
    return uv && [uv[0] / (M_DO_KINH * Math.cos((y * Math.PI) / 180)), uv[1] / M_DO_VI];
  };
  const k1 = f(lon, lat); if (!k1) return null;
  const k2 = f(lon + (k1[0] * dt) / 2, lat + (k1[1] * dt) / 2); if (!k2) return null;
  const k3 = f(lon + (k2[0] * dt) / 2, lat + (k2[1] * dt) / 2); if (!k3) return null;
  const k4 = f(lon + k3[0] * dt, lat + k3[1] * dt); if (!k4) return null;
  return [lon + ((k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) * dt) / 6, lat + ((k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) * dt) / 6];
}

/** Bộ sinh số giả ngẫu nhiên mulberry32, cùng hạt giống thì cùng dãy. */
function sinhSo(hatGiong) {
  let a = hatGiong >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SO_DIEM = 48;           // điểm mỗi đường hạt
export const BUOC_GIAY = 6 * 3600;   // 6 giờ mỗi điểm

/**
 * Gieo soHat hạt ở ô biển ngẫu nhiên (theo hatGiong) và tính sẵn đường của mỗi hạt: tối đa SO_DIEM điểm,
 * bước BUOC_GIAY, dừng khi chạm đất hoặc ra khỏi lưới. duong[i] = Float32Array [lon0, lat0, lon1, lat1, …].
 */
export function taoHat(truong, thang, soHat, hatGiong) {
  const r = sinhSo(hatGiong);
  const { lon0, lat0, d, nx, ny } = truong;
  const duong = [], tuoi0 = new Float32Array(soHat);
  for (let i = 0; i < soHat; i++) {
    let lon = 0, lat = 0;
    for (let thu = 0; thu < 200; thu++) {
      lon = lon0 + r() * d * (nx - 1); lat = lat0 + r() * d * (ny - 1);
      if (noiSuy(truong, thang, lon, lat)) break;
    }
    const p = [lon, lat];
    if (noiSuy(truong, thang, lon, lat)) {
      for (let n = 1; n < SO_DIEM; n++) {
        const q = buocRK4(truong, thang, lon, lat, BUOC_GIAY);
        if (!q) break;
        [lon, lat] = q;
        p.push(lon, lat);
      }
    }
    duong.push(Float32Array.from(p));
    tuoi0[i] = r();
  }
  return { duong, tuoi0 };
}

/**
 * Vị trí [lon, lat] của hạt i ở giây t; mỗi hạt đi hết SO_DIEM điểm trong chuKy giây rồi sinh lại.
 * null khi hạt đã dừng (chạm đất) và chờ sinh lại. Cùng t thì cùng kết quả.
 */
export function viTriHat(hat, i, t, chuKy) {
  const p = hat.duong[i], n = p.length >> 1;
  let tuoi = t / chuKy + hat.tuoi0[i];
  tuoi -= Math.floor(tuoi);
  const s = tuoi * (SO_DIEM - 1);
  const k = Math.floor(s);
  if (k + 1 >= n) return n === 1 && k === 0 ? [p[0], p[1]] : null;
  const a = s - k;
  return [p[2 * k] + (p[2 * k + 2] - p[2 * k]) * a, p[2 * k + 1] + (p[2 * k + 3] - p[2 * k + 1]) * a];
}

/** Tuổi hạt 0–1 ở giây t (để làm mờ lúc sinh và lúc tắt). */
export function tuoiHat(hat, i, t, chuKy) {
  const tuoi = t / chuKy + hat.tuoi0[i];
  return tuoi - Math.floor(tuoi);
}
