// Mô hình bồn lý tưởng Stommel (1948), nghiệm giải tích, dùng cho cảnh 3–5.
// Hàm thuần, không đụng window, để test được trong Node. Số kiểm bằng specs/hai-luu-mat-so-lieu.py.
// Quy ước: x về đông (0 ở bờ tây), y về bắc (0 ở bờ nam), đơn vị m.
// ψ > 0 trong lòng bồn là vòng thuận chiều kim đồng hồ; v = ∂ψ/∂x, u = −∂ψ/∂y.

export const BON = { Lx: 6e6, Ly: 3e6, D: 200, tau0: 0.1, rho: 1025, r: 3e-6, beta: 1.98e-11 };

function heSo(coBeta, b) {
  const k = Math.PI / b.Ly;
  const F = (b.tau0 * k) / (b.rho * b.D);
  const C = F / (b.r * k * k);
  if (!coBeta) return { k, C, coBeta: false, ch: Math.cosh((k * b.Lx) / 2) };
  const a = b.beta / b.r;
  const can = Math.sqrt((a * a) / 4 + k * k);
  const A = -a / 2 + can, B = -a / 2 - can;
  const eA = Math.exp(A * b.Lx), eB = Math.exp(B * b.Lx);
  const p = (1 - eB) / (eA - eB);
  return { k, C, coBeta: true, A, B, p, q: 1 - p };
}

/** Hàm dòng ψ (m²/s) tại (x, y). */
export function psi(x, y, coBeta, bon = BON) {
  const h = heSo(coBeta, bon);
  const s = Math.sin(h.k * y);
  if (!h.coBeta) return h.C * s * (1 - Math.cosh(h.k * (x - bon.Lx / 2)) / h.ch);
  return h.C * s * (1 - h.p * Math.exp(h.A * x) - h.q * Math.exp(h.B * x));
}

/** Vận tốc [u, v] (m/s) tại (x, y), đạo hàm giải tích của ψ. */
export function vanToc(x, y, coBeta, bon = BON) {
  const h = heSo(coBeta, bon);
  const s = Math.sin(h.k * y), c = Math.cos(h.k * y);
  let g, dg;
  if (!h.coBeta) {
    g = 1 - Math.cosh(h.k * (x - bon.Lx / 2)) / h.ch;
    dg = (-h.k * Math.sinh(h.k * (x - bon.Lx / 2))) / h.ch;
  } else {
    const eA = Math.exp(h.A * x), eB = Math.exp(h.B * x);
    g = 1 - h.p * eA - h.q * eB;
    dg = -h.p * h.A * eA - h.q * h.B * eB;
  }
  return [-h.C * h.k * c * g, h.C * s * dg];
}

/** ψ trên lưới đều nx × ny (hàng theo y tăng), kèm ψ lớn nhất. */
export function luoiPsi(coBeta, nx, ny, bon = BON) {
  const g = new Float64Array(nx * ny);
  let max = 0;
  for (let j = 0; j < ny; j++) {
    const y = (bon.Ly * j) / (ny - 1);
    for (let i = 0; i < nx; i++) {
      const v = psi((bon.Lx * i) / (nx - 1), y, coBeta, bon);
      g[j * nx + i] = v;
      if (v > max) max = v;
    }
  }
  return { g, nx, ny, max };
}

/**
 * Đường đồng mức ψ cho từng mức trong mucPsi (tính theo tỉ lệ 0–1 của ψ lớn nhất), bằng ô vuông hành quân
 * trên lưới 241 × 121. Trả về mảng, mỗi phần tử là danh sách đường [[x, y], …] (m) của một mức.
 */
export function duongDong(coBeta, mucPsi, bon = BON, nx = 241, ny = 121) {
  const L = luoiPsi(coBeta, nx, ny, bon);
  const dx = bon.Lx / (nx - 1), dy = bon.Ly / (ny - 1);
  return mucPsi.map((m) => {
    const muc = m * L.max;
    const doan = [];
    const diem = (i0, j0, i1, j1) => {
      if (j1 < j0 || (j1 === j0 && i1 < i0)) [i0, j0, i1, j1] = [i1, j1, i0, j0]; // cùng cạnh thì cùng điểm
      const a = L.g[j0 * nx + i0], b = L.g[j1 * nx + i1];
      const u = (muc - a) / (b - a);
      return [(i0 + (i1 - i0) * u) * dx, (j0 + (j1 - j0) * u) * dy];
    };
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const v0 = L.g[j * nx + i], v1 = L.g[j * nx + i + 1], v2 = L.g[(j + 1) * nx + i + 1], v3 = L.g[(j + 1) * nx + i];
        const ma = (v0 > muc ? 1 : 0) | (v1 > muc ? 2 : 0) | (v2 > muc ? 4 : 0) | (v3 > muc ? 8 : 0);
        if (ma === 0 || ma === 15) continue;
        const c = [];
        if ((v0 > muc) !== (v1 > muc)) c.push(diem(i, j, i + 1, j));
        if ((v1 > muc) !== (v2 > muc)) c.push(diem(i + 1, j, i + 1, j + 1));
        if ((v2 > muc) !== (v3 > muc)) c.push(diem(i + 1, j + 1, i, j + 1));
        if ((v3 > muc) !== (v0 > muc)) c.push(diem(i, j + 1, i, j));
        if (c.length === 2) doan.push(c);
        else if (c.length === 4) { doan.push([c[0], c[1]]); doan.push([c[2], c[3]]); }
      }
    }
    return noiDoan(doan, Math.min(dx, dy) * 1e-3).filter((l) => l.length >= 5); // bỏ mẩu vụn ở điểm trùng mức
  });
}

/** Nối các đoạn thẳng có đầu trùng nhau thành đường liền. */
function noiDoan(doan, tol) {
  const khoa = (p) => Math.round(p[0] / tol) + ',' + Math.round(p[1] / tol);
  const theoDau = new Map();
  doan.forEach((d, k) => {
    for (const p of d) { const s = khoa(p); if (!theoDau.has(s)) theoDau.set(s, []); theoDau.get(s).push(k); }
  });
  const dung = new Uint8Array(doan.length);
  const ra = [];
  for (let k0 = 0; k0 < doan.length; k0++) {
    if (dung[k0]) continue;
    dung[k0] = 1;
    const duong = [doan[k0][0], doan[k0][1]];
    for (const dau of [true, false]) {
      for (;;) {
        const p = dau ? duong[duong.length - 1] : duong[0];
        const ke = (theoDau.get(khoa(p)) || []).find((k) => !dung[k]);
        if (ke == null) break;
        dung[ke] = 1;
        const [a, b] = doan[ke];
        const tiep = khoa(a) === khoa(p) ? b : a;
        if (dau) duong.push(tiep); else duong.unshift(tiep);
      }
    }
    ra.push(duong);
  }
  return ra;
}
