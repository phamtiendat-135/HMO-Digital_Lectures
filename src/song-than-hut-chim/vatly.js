// Vật lý: nghiệm số nước nông tuyến tính 1D (mặt cắt cảnh 2–7) và trường thời gian sóng tới (bản đồ cảnh 8).
// Mọi thứ tính một lần lúc khởi tạo; hàm vẽ chỉ đọc bảng đã tính, nên ve(t) là hàm thuần.
import { clamp, lerp, ng } from './chung.js';
import { LAND, TRENCH } from './bando-du-lieu.js';

export const G_ = 9.81;
/** Độ sâu (m, dương) theo x (km); 0 trên đất liền. */
export function bathy(x) {
  if (x <= -50) return 5500; if (x <= 0) return 5500 + (x + 50) / 50 * 2000;
  if (x <= 150) return 7500 - (x / 150) * 7300; if (x <= 180) return 200 - (x - 150) / 30 * 200; return 0;
}
/** Cao độ đất (m trên mực biển) với x > 180 km. */
export const landElev = (x) => (x - 180) * 10 + 350 * Math.exp(-(((x - 200) / 7) ** 2));
/** Mặt nước ban đầu = biến dạng đáy biển khi động đất: gò +5 m ở x = 50 km, vùng sụt −2 m ở x = 155 km. */
export const eta0 = (x) => 5 * Math.exp(-(((x - 50) / 25) ** 2)) - 2 * Math.exp(-(((x - 155) / 30) ** 2));
export const SIM = { X0: -300, N: 479, dt: 1, dx: 1000, T: 2400, every: 5 };
export const PX = [-245, 125, 160]; // các cột hạt nước (km)
/** Hệ số sóng leo (R = 2,5·η) và độ dốc bờ (10 m/km) của bản gốc. */
export const K_LEO = 2.5, DOC_BO = 10;

export function runSim() {
  const N = SIM.N, dt = SIM.dt, dx = SIM.dx;
  const eta = new Float64Array(N), u = new Float64Array(N + 1), hf = new Float64Array(N + 1);
  for (let i = 0; i < N; i++) eta[i] = eta0(SIM.X0 + i + 0.5);
  for (let j = 0; j <= N; j++) hf[j] = Math.max(bathy(SIM.X0 + j), 5);
  const nS = SIM.T / SIM.every + 1; const snapE = new Float32Array(nS * N);
  const st = new Float32Array(SIM.T + 1); const xi = PX.map(() => new Float32Array(SIM.T + 1)); const xiAcc = PX.map(() => 0);
  const pIdx = PX.map((x) => Math.round(x - SIM.X0 - 0.5));
  for (let n = 0; n <= SIM.T; n++) {
    st[n] = eta[N - 1];
    if (n % SIM.every === 0) { const k = n / SIM.every; for (let i = 0; i < N; i++) snapE[k * N + i] = eta[i]; }
    pIdx.forEach((pi, m) => { xi[m][n] = xiAcc[m]; });
    if (n === SIM.T) break;
    for (let j = 1; j < N; j++) u[j] -= G_ * dt / dx * (eta[j] - eta[j - 1]);
    u[0] = -Math.sqrt(G_ / hf[0]) * eta[0];   // biên trái: bức xạ Sommerfeld
    u[N] = Math.sqrt(G_ / hf[N]) * eta[N - 1]; // biên phải: mở về phía bờ (h = 10 m)
    for (let i = 0; i < N; i++) eta[i] -= dt / dx * (hf[i + 1] * u[i + 1] - hf[i] * u[i]);
    pIdx.forEach((pi, m) => { xiAcc[m] += 0.5 * (u[pi] + u[pi + 1]) * dt; });
  }
  const xiMax = xi.map((a) => { let m = 1e-6; for (const v of a) m = Math.max(m, Math.abs(v)); return m; });
  // S-05: mép nước theo mực nước so với bờ đã sụt cùng đáy biển: dùng η_trạm(t) − η_trạm(0).
  const st0 = st[0];
  // S-06 (quyết định 30/11/2026): sóng leo so với bờ đã sụt, R = 2,5 × (η_trạm − η_trạm(0)), lấy giá trị lớn nhất tới thời điểm đó.
  const rMax = new Float32Array(SIM.T + 1); let m = 0;
  for (let n = 0; n <= SIM.T; n++) { m = Math.max(m, K_LEO * (st[n] - st0)); rMax[n] = m; }
  const xbRun = new Float32Array(SIM.T + 1); let mx = -1e9;
  for (let n = 0; n <= SIM.T; n++) { mx = Math.max(mx, mepNuoc(st[n] - st0)); xbRun[n] = mx; }
  return { snapE, st, st0, xi, xiMax, rMax, xbRun, N };
}
/** Vị trí mép nước (km) từ mực nước tương đối tại trạm ven bờ (m). */
// Nước rút (η < 0): giữ công thức tuyến tính của bản gốc. Nước leo (η > 0): mép nước là điểm trên bờ có cao độ đúng
// bằng R = 2,5·η (giải ngược landElev bằng chia đôi), nên vạch R và mép nước vẽ ra trùng nhau.
export function mepNuoc(etaRel) {
  if (etaRel <= 0) return Math.max(178.6, 180 + K_LEO * etaRel / DOC_BO);
  const R = K_LEO * etaRel; let a = 180, b = 180 + R / DOC_BO + 0.5;
  for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (landElev(m) < R) a = m; else b = m; }
  return (a + b) / 2;
}

export function series(arr, ts) {
  const f = clamp(ts, 0, SIM.T); const i = Math.min(Math.floor(f), SIM.T - 1), a = f - i; return arr[i] * (1 - a) + arr[i + 1] * a;
}
/** Mặt nước tại thời gian mô phỏng ts (nội suy giữa hai ảnh lưu); có bộ đệm theo ts nên vẫn thuần. */
export function taoEta(S) {
  const ETA = new Float32Array(SIM.N); let ETA_T = -1;
  const at = (ts) => {
    if (ts === ETA_T) return ETA; ETA_T = ts; const N = SIM.N; const f = clamp(ts, 0, SIM.T) / SIM.every; const k = Math.min(Math.floor(f), SIM.T / SIM.every - 1); const a = f - k;
    const o0 = k * N, o1 = (k + 1) * N; for (let i = 0; i < N; i++) ETA[i] = S.snapE[o0 + i] * (1 - a) + S.snapE[o1 + i] * a; return ETA;
  };
  const x = (xx) => { const f = xx - SIM.X0 - 0.5; if (f <= 0) return ETA[0]; if (f >= SIM.N - 1) return ETA[SIM.N - 1]; const i = Math.floor(f), a = f - i; return ETA[i] * (1 - a) + ETA[i + 1] * a; };
  return { ETA, at, x };
}

/* ======================= BẢN ĐỒ: trường thời gian sóng tới ======================= */
export const GR = { lon0: 101, lat0: 2, d: 0.1, nx: 251, ny: 231 };
export const MAP = { x0: 40, y0: 96, w: 960, h: 848, lon0: 102.5, lat1: 23.3, sx: 43.636, sy: 44.9 };
export const MX = (lon) => MAP.x0 + (lon - MAP.lon0) * MAP.sx, MY = (lat) => MAP.y0 + (MAP.lat1 - lat) * MAP.sy;
// Số kịch bản rãnh Manila: Nguyễn Hồng Phương và nnk. (2014). t: giây sau động đất (null = lấy từ trường thời gian).
export const STATIONS = [
  { name: 'Tuy Hòa', lon: 109.32, lat: 13.08, t: 7560, txt: ng('Tuy Hòa: sóng tới sau *2 giờ 06 phút*', 'Tuy Hoa: arrives after *2 h 06 min*') },
  { name: 'Nha Trang', lon: 109.2, lat: 12.25, t: 8880, txt: ng('Nha Trang: sóng tới sau *2 giờ 28 phút*', 'Nha Trang: arrives after *2 h 28 min*') },
  { name: 'Quy Nhơn', lon: 109.22, lat: 13.77, t: 9120, txt: ng('Quy Nhơn: sóng tới sau *2 giờ 32 phút*', 'Quy Nhon: arrives after *2 h 32 min*') },
  { name: 'Quảng Ngãi', lon: 108.85, lat: 15.15, t: null, txt: ng('Quảng Ngãi: độ cao sóng lớn nhất *~18 m*', 'Quang Ngai: maximum wave height *~18 m*') },
  { name: 'Hải Phòng', lon: 106.7, lat: 20.86, t: 30900, txt: ng('Hải Phòng: *3,5 m*, sau *8 giờ 35 phút*', 'Hai Phong: *3.5 m*, after *8 h 35 min*') },
];

class Heap {
  constructor() { this.a = []; this.k = []; }
  push(n, key) { const a = this.a, k = this.k; a.push(n); k.push(key); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (k[p] <= k[i]) break; [a[p], a[i]] = [a[i], a[p]]; [k[p], k[i]] = [k[i], k[p]]; i = p; } }
  pop() {
    const a = this.a, k = this.k; const top = a[0], tk = k[0]; const la = a.pop(), lk = k.pop();
    if (a.length) { a[0] = la; k[0] = lk; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && k[l] < k[m]) m = l; if (r < a.length && k[r] < k[m]) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; [k[m], k[i]] = [k[i], k[m]]; i = m; } }
    return [top, tk];
  }
}

export function buildMap() {
  const NX = GR.nx, NY = GR.ny, NN = NX * NY;
  const pip = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; };
  const land = new Uint8Array(NN);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const lon = GR.lon0 + i * GR.d, lat = GR.lat0 + j * GR.d; for (const p of LAND) { if (pip(lon, lat, p)) { land[j * NX + i] = 1; break; } } }
  const KM = 111.2, NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
  const stepKm = (j, di, dj) => { const lat = GR.lat0 + j * GR.d; return Math.hypot(di * GR.d * KM * Math.cos(lat * Math.PI / 180), dj * GR.d * KM); };
  // Khoảng cách tới bờ → độ sâu giản lược
  const dl = new Float32Array(NN).fill(1e9);
  { const h = new Heap(); for (let n = 0; n < NN; n++) if (land[n]) { dl[n] = 0; h.push(n, 0); }
    while (h.a.length) { const [n, d] = h.pop(); if (d > dl[n]) continue; const i = n % NX, j = (n / NX) | 0; for (const [di, dj] of NB) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= NX || jj >= NY) continue; const m = jj * NX + ii; const nd = d + stepKm(j, di, dj); if (nd < dl[m]) { dl[m] = nd; h.push(m, nd); } } } }
  const dep = new Float32Array(NN), cc = new Float32Array(NN);
  for (let n = 0; n < NN; n++) {
    if (land[n]) continue; const lon = GR.lon0 + (n % NX) * GR.d, lat = GR.lat0 + ((n / NX) | 0) * GR.d; let h = Math.min(4300, 15 + 8.5 * dl[n]);
    if (lat > 17.2 && lon < 110 && lon > 105) h = Math.min(h, 40);
    if (lat > 19.2 && lon > 110 && lon < 117.5) h = Math.min(h, 60 + 6 * dl[n]);
    if ((lat < 10.8 && lon < 109) || (lat < 7.2 && lon < 113.5) || (lat < 9.2 && lon < 110.5)) h = Math.min(h, 60);
    dep[n] = Math.max(h, 20); cc[n] = Math.sqrt(9.81 * dep[n]);
  }
  // Thời gian sóng tới từ rãnh Manila (Dijkstra trên lưới, c = √(g·h))
  const arr = new Float32Array(NN).fill(1e9);
  { const h = new Heap();
    for (let s = 0; s < TRENCH.length - 1; s++) for (let f = 0; f <= 1; f += 0.05) { const lon = lerp(TRENCH[s][0], TRENCH[s + 1][0], f), lat = lerp(TRENCH[s][1], TRENCH[s + 1][1], f); const n = Math.round((lat - GR.lat0) / GR.d) * NX + Math.round((lon - GR.lon0) / GR.d); if (!land[n]) { arr[n] = 0; h.push(n, 0); } }
    while (h.a.length) { const [n, t] = h.pop(); if (t > arr[n]) continue; const i = n % NX, j = (n / NX) | 0; for (const [di, dj] of NB) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= NX || jj >= NY) continue; const m = jj * NX + ii; if (land[m]) continue; const nt = t + stepKm(j, di, dj) * 1000 / (0.5 * (cc[n] + cc[m])); if (nt < arr[m]) { arr[m] = nt; h.push(m, nt); } } } }
  // Ô biển gần trạm nhất (trong 0,4°)
  const nearCell = (lon, lat) => {
    let best = 1e9, bn = -1;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i; if (land[n] || arr[n] > 1e8) continue; const d = Math.hypot((GR.lon0 + i * GR.d - lon) * Math.cos(lat * 0.01745), GR.lat0 + j * GR.d - lat); if (d < best && d < 0.4) { best = d; bn = n; } }
    return bn;
  };
  // S-07: hiệu chỉnh trường thời gian minh hoạ để mặt sóng chạm từng trạm đúng giờ trong bảng (giữ nguyên số của bài báo).
  // Nhân arr với một hệ số trơn: gần trạm i bằng r_i, xa các trạm về 1 (trọng số Gauss theo khoảng cách).
  const moc = STATIONS.filter((s) => s.t !== null).map((s) => ({ s, n: nearCell(s.lon, s.lat), r: 1, sg: s.name === 'Hải Phòng' ? 1.0 : 0.33 }));
  const W0 = 0.05;
  const heSo = (lon, lat) => {
    let sw = W0, sr = W0;
    for (const m of moc) { const d = Math.hypot((lon - m.s.lon) * Math.cos(lat * 0.01745), lat - m.s.lat); const w = Math.exp(-((d / m.sg) ** 2)); sw += w; sr += w * m.r; }
    return sr / sw;
  };
  const lonN = (n) => GR.lon0 + (n % NX) * GR.d, latN = (n) => GR.lat0 + ((n / NX) | 0) * GR.d;
  for (let k = 0; k < 12; k++) for (const m of moc) m.r *= m.s.t / (arr[m.n] * heSo(lonN(m.n), latN(m.n)));
  const arrC = new Float32Array(NN);
  for (let n = 0; n < NN; n++) arrC[n] = arr[n] > 1e8 ? arr[n] : arr[n] * heSo(lonN(n), latN(n));
  // Kéo trường vào đất liền để đường đồng mức liền nét (đất vẽ đè lên sau)
  const ext = Float32Array.from(arrC);
  { const q = []; for (let n = 0; n < NN; n++) if (ext[n] < 1e8) q.push(n); let qi = 0;
    while (qi < q.length) { const n = q[qi++]; const i = n % NX, j = (n / NX) | 0; for (const [di, dj] of NB.slice(0, 4)) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= NX || jj >= NY) continue; const m = jj * NX + ii; if (ext[m] > 1e8) { ext[m] = ext[n] + 60; q.push(m); } } } }
  // Đường đồng mức (marching squares), toạ độ sân khấu
  const PXg = (i) => MX(GR.lon0 + i * GR.d), PYg = (j) => MY(GR.lat0 + j * GR.d);
  const TAB = [[], [[3, 0]], [[0, 1]], [[3, 1]], [[1, 2]], [[3, 0], [1, 2]], [[0, 2]], [[3, 2]], [[2, 3]], [[0, 2]], [[0, 1], [2, 3]], [[1, 2]], [[1, 3]], [[0, 1]], [[3, 0]], []];
  const i0 = Math.floor((102 - GR.lon0) / GR.d), i1 = Math.ceil((125 - GR.lon0) / GR.d), j0 = Math.floor((4 - GR.lat0) / GR.d), j1 = Math.ceil((23.6 - GR.lat0) / GR.d);
  function ms(L) {
    const seg = [];
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const v0 = ext[j * NX + i], v1 = ext[j * NX + i + 1], v2 = ext[(j + 1) * NX + i + 1], v3 = ext[(j + 1) * NX + i];
      const code = (v0 > L ? 1 : 0) | (v1 > L ? 2 : 0) | (v2 > L ? 4 : 0) | (v3 > L ? 8 : 0); if (code === 0 || code === 15) continue;
      if (land[j * NX + i] && land[j * NX + i + 1] && land[(j + 1) * NX + i] && land[(j + 1) * NX + i + 1]) continue;
      const P = (e) => { let a, b, va, vb; if (e === 0) { a = [i, j]; b = [i + 1, j]; va = v0; vb = v1; } else if (e === 1) { a = [i + 1, j]; b = [i + 1, j + 1]; va = v1; vb = v2; } else if (e === 2) { a = [i + 1, j + 1]; b = [i, j + 1]; va = v2; vb = v3; } else { a = [i, j + 1]; b = [i, j]; va = v3; vb = v0; }
        const u = (L - va) / (vb - va); return [PXg(a[0] + (b[0] - a[0]) * u), PYg(a[1] + (b[1] - a[1]) * u)]; };
      for (const [e1, e2] of TAB[code]) { const p = P(e1), q = P(e2); seg.push(p[0], p[1], q[0], q[1]); }
    }
    return seg;
  }
  const levels = []; for (let k = 1; k <= 17; k++) levels.push({ T: k * 1800, seg: ms(k * 1800) });
  // Trạm không có giờ trong bảng (Quảng Ngãi): lấy thời điểm từ trường đã hiệu chỉnh
  for (const s of STATIONS) { const n = nearCell(s.lon, s.lat); s.tMoHinh = n >= 0 ? arrC[n] : null; if (s.t === null) s.tSang = s.tMoHinh || 8400; else s.tSang = s.t; }
  return { arr: arrC, ext, land, dep, levels, ms };
}
