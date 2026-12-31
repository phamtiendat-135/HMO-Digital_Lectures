// Hàm vẽ riêng của bài Nhiệt độ, độ muối, mật độ theo độ sâu: màu, trục, đường số đo, mặt cắt tô màu, tàu và máy đo.
import { C, TAU, ST, clamp, rn, mauMoc, rrect, oval, chu, dongChu, rongChu, dayDu } from '../hoan-luu-nhiet-muoi/ve-chung.js';

export const LUC = '#157A50', XANH = '#1B4E8F';
export const mauNhiet = (T, a) => mauMoc([[1, '#122F66'], [4, '#1C4C8E'], [8, '#2F79BC'], [12, '#62B0DA'], [16, '#A9DDE2'], [20, '#F1ECC0'], [24, '#F8BE62'], [27, '#EE8A24'], [30, '#CF4A0C']], T, a);
export const mauMuoi = (S, a) => mauMoc([[33.5, '#E3F6EC'], [34, '#B5E3CC'], [34.2, '#8DD1B1'], [34.42, '#5AB68D'], [34.6, '#2F946C'], [34.95, '#0B5438']], S, a);
export const troiQua = (t) => (ST.giam ? 0 : t);
/** Thước độ sâu theo căn bậc hai: giãn ở lớp trên. */
export const thuocCan = (y0, y1, zm) => (z) => y0 + (y1 - y0) * Math.sqrt(clamp(z, 0, zm) / zm);

/** Khung đồ thị: lưới dọc theo xs, lưới ngang theo zs, viền trái và trên. */
export function khungDoThi(c, p, x, y, xs, zs) {
  c.save(); c.strokeStyle = '#DDE6F0'; c.lineWidth = 1.5; c.beginPath();
  for (const v of xs) { c.moveTo(x(v), p.y0); c.lineTo(x(v), p.y1); }
  for (const z of zs) { c.moveTo(p.x0, y(z)); c.lineTo(p.x1, y(z)); }
  c.stroke(); c.strokeStyle = C.slate; c.lineWidth = 2.5; c.beginPath(); c.moveTo(p.x0, p.y1); c.lineTo(p.x0, p.y0); c.lineTo(p.x1, p.y0); c.stroke(); c.restore();
}
/** Đường số đo từ độ sâu z0 tới z1; f(z) cho giá trị, x và y đổi ra px. */
export function duongDo(c, f, x, y, z0, z1, o = {}) {
  if (z1 <= z0) return;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.strokeStyle = o.mau || C.orange; c.lineWidth = o.w || 8; c.lineCap = 'round'; c.lineJoin = 'round'; if (o.net) { c.setLineDash(o.net); c.lineCap = 'butt'; }
  c.beginPath(); const n = o.n || 180, a = Math.sqrt(z0), b = Math.sqrt(z1);
  for (let k = 0; k <= n; k++) { const z = (a + (b - a) * k / n) ** 2; (k ? c.lineTo(x(f(z)), y(z)) : c.moveTo(x(f(z)), y(z))); }
  c.stroke(); c.restore();
}
export function cham(c, x, y, mau, r = 11) { oval(c, x, y, r + 4, r + 4, '#fff'); oval(c, x, y, r, r, mau); }
export function the(c, x, y, w, h, r = 16, nen = '#fff', vien = C.line) { rrect(c, x, y, w, h, r); c.fillStyle = nen; c.fill(); c.strokeStyle = vien; c.lineWidth = 1.5; c.stroke(); }
export function doan(c, x1, y1, x2, y2, mau, w = 2.5, net) { c.save(); c.strokeStyle = mau; c.lineWidth = w; if (net) c.setLineDash(net); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); }

/** Mặt cắt tô màu: tính một lần trên lưới nx × ny rồi phóng ra khung; mau(u, v) với u, v trong 0…1 trả 'rgba(…)'. */
const KHO = {};
export function anhMatCat(khoa, nx, ny, mau) {
  if (KHO[khoa]) return KHO[khoa];
  const cv = document.createElement('canvas'); cv.width = nx; cv.height = ny; const g = cv.getContext('2d'), im = g.createImageData(nx, ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const m = mau((i + 0.5) / nx, (j + 0.5) / ny).match(/\d+/g), k = 4 * (j * nx + i); im.data[k] = +m[0]; im.data[k + 1] = +m[1]; im.data[k + 2] = +m[2]; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); return (KHO[khoa] = cv);
}
/** Các đoạn đường đẳng trị của f(u, v) = muc trên lưới n × m (ô vuông di chuyển), toạ độ 0…1. */
export function dangTri(khoa, n, m, f, muc) {
  if (KHO[khoa]) return KHO[khoa];
  const v = []; for (let j = 0; j <= m; j++) { v.push([]); for (let i = 0; i <= n; i++) v[j].push(f(i / n, j / m)); }
  const kq = muc.map((L) => {
    const D = [];
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const q = [[i, j, v[j][i]], [i + 1, j, v[j][i + 1]], [i + 1, j + 1, v[j + 1][i + 1]], [i, j + 1, v[j + 1][i]]], P = [];
      for (let k = 0; k < 4; k++) { const [a, b] = [q[k], q[(k + 1) % 4]]; if ((a[2] > L) !== (b[2] > L)) { const u = (L - a[2]) / (b[2] - a[2]); P.push([(a[0] + (b[0] - a[0]) * u) / n, (a[1] + (b[1] - a[1]) * u) / m]); } }
      for (let k = 0; k + 1 < P.length; k += 2) D.push([P[k], P[k + 1]]);
    }
    return { L, D };
  });
  return (KHO[khoa] = kq);
}
export function veDangTri(c, ds, x0, y0, w, h, mau, day) {
  c.save(); c.strokeStyle = mau; c.lineWidth = day; c.lineCap = 'round'; c.beginPath();
  for (const { D } of ds) for (const [a, b] of D) { c.moveTo(x0 + a[0] * w, y0 + a[1] * h); c.lineTo(x0 + b[0] * w, y0 + b[1] * h); }
  c.stroke(); c.restore();
}

/** Số dạng 5,1 × 10⁻⁵ với số mũ vẽ nhỏ nâng cao (phông bài không có các ký tự mũ); trả về bề rộng. */
export function soMu(c, truoc, mu, sau, x, y, sz, o = {}) {
  const w = o.w || 600, a = rongChu(c, truoc, sz, w), b = rongChu(c, mu, sz * 0.66, w), s = { w, color: o.color || C.ink };
  if (!o.do) { dongChu(c, truoc, x, y, sz, s); dongChu(c, mu, x + a + 1, y - sz * 0.36, sz * 0.66, s); if (sau) dongChu(c, sau, x + a + b + 4, y, sz, s); }
  return a + b + 4 + (sau ? rongChu(c, sau, sz, w) : 0);
}

/** Tàu nghiên cứu nhìn ngang, mũi quay sang trái; (x, y): giữa thân ở mực nước. */
export function tau(c, x, y, k = 1, lac = 0) {
  c.save(); c.translate(x, y); c.rotate(lac); c.scale(k, k); c.lineJoin = 'round';
  c.fillStyle = '#EEF3F8'; c.strokeStyle = '#8FA3BA'; c.lineWidth = 1.5;
  rrect(c, -52, -56, 84, 28, 4); c.fill(); c.stroke(); rrect(c, -40, -78, 50, 24, 4); c.fill(); c.stroke();
  c.fillStyle = C.navy; for (let i = 0; i < 4; i++) { c.fillRect(-34 + i * 11, -71, 7, 8); } for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-42 + i * 13, -43, 3.4, 0, TAU); c.fill(); }
  c.strokeStyle = '#5B6F87'; c.lineWidth = 3; c.beginPath(); c.moveTo(-18, -78); c.lineTo(-18, -106); c.moveTo(-28, -96); c.lineTo(-8, -96); c.stroke();
  c.fillStyle = C.orange; c.fillRect(14, -76, 14, 20);
  c.strokeStyle = '#C25F00'; c.lineWidth = 5; c.beginPath(); c.moveTo(74, -26); c.lineTo(82, -72); c.lineTo(104, -72); c.stroke();   // khung thả máy ở đuôi
  c.beginPath(); c.moveTo(-112, -32); c.quadraticCurveTo(-60, -26, 86, -28); c.lineTo(80, 14); c.lineTo(-78, 14); c.quadraticCurveTo(-98, 0, -112, -32); c.closePath(); c.fillStyle = '#12407E'; c.fill(); c.strokeStyle = '#0A2E5C'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-100, -20); c.quadraticCurveTo(-50, -15, 84, -17); c.stroke();
  c.restore();
}
/** Cụm chai lấy mẫu và máy đo treo dây cáp; (x, y): tâm khung. */
export function cumMayDo(c, x, y, k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k); c.shadowColor = 'rgba(5,20,45,.45)'; c.shadowBlur = 12; c.shadowOffsetY = 4;
  for (const [dx, m] of [[-24, '#C9D3DE'], [24, '#C9D3DE'], [-12, '#E4EAF1'], [12, '#E4EAF1'], [0, '#F7FAFC']]) { rrect(c, dx - 8, -34, 16, 62, 6); c.fillStyle = m; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#6A7E95'; c.lineWidth = 1.6; c.stroke(); }
  c.strokeStyle = C.orange; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -34, 36, 9, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(0, 34, 36, 9, 0, 0, TAU); c.stroke();
  for (const dx of [-36, 36]) { c.beginPath(); c.moveTo(dx, -34); c.lineTo(dx, 34); c.stroke(); }
  c.lineWidth = 3.5; c.beginPath(); c.moveTo(-34, -36); c.lineTo(0, -62); c.lineTo(34, -36); c.stroke();
  c.restore();
}
/** Hạt lơ lửng trong khung nước, trôi chậm. */
export function hatNuoc(c, n, x0, y0, w, h, t, v = 4, mau = 'rgba(235,248,255,.55)') {
  for (let i = 0; i < n; i++) { const x = x0 + ((rn(i, 41) * w + t * v * (0.5 + rn(i, 42))) % w), y = y0 + h * rn(i, 43) + 3 * Math.sin(t * 0.8 + i), r = 1.6 + 1.8 * rn(i, 44); oval(c, x, y, r, r, mau); }
}
/** Vòng xáo trộn: n vòng elip cạnh nhau, hạt chạy theo vòng; v: vòng mỗi giây. */
export function vongTron(c, n, x0, y0, w, h, t, v, mau = '#fff') {
  const b = w / n;
  for (let i = 0; i < n; i++) {
    const cx = x0 + b * (i + 0.5), cy = y0 + h / 2, rx = b * 0.4, ry = Math.max(6, h * 0.42), ch = i % 2 ? 1 : -1;
    c.save(); c.globalAlpha *= 0.5; c.strokeStyle = mau; c.lineWidth = 2.5; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.stroke(); c.restore();
    for (let k = 0; k < 3; k++) {
      const g = ch * TAU * (t * v + k / 3 + i * 0.13), x = cx + rx * Math.cos(g), y = cy + ry * Math.sin(g), d = Math.atan2(ry * Math.cos(g) * ch, -rx * Math.sin(g) * ch);
      c.save(); c.translate(x, y); c.rotate(d); c.fillStyle = mau; c.beginPath(); c.moveTo(12, 0); c.lineTo(-7, -8); c.lineTo(-7, 8); c.closePath(); c.fill(); c.restore();
    }
  }
}
/** Nhãn số trục, chỉ ở mức đầy đủ. */
export const soTruc = (c, s, x, y, o = {}) => { if (dayDu()) chu(c, s, x, y, { sz: 30, color: C.slate, halo: false, ...o }); };
