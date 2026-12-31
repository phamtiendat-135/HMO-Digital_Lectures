// Cân bằng ba lực trong lớp sát mặt đất: lực gradient khí áp, lực Coriolis, ma sát. Nghiệm giải tích của dV/dt = G − i f V − r V.
import { rongChu } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { W, C, M, TOP, SRC_Y, ST, ng, vn, clamp, lerp, prog, ep, fade, loiDan, chu, chuThich, nhanHop, muiTen, dongChu, oval, rrect, dayDu, coChu, toiGian, TAU } from './nen.js';
/** Vận tốc (phức: x sang đông, y lên bắc) sau thời gian s kể từ khi thả ra đứng yên. bc = 1: Bắc bán cầu; −1: Nam bán cầu. goc: góc gió với đẳng áp (độ). */
export function vanToc(s, bc, goc) {
  const f = bc, r = Math.tan((goc * Math.PI) / 180), G = -bc, m = r * r + f * f, ex = (G * f) / m, ey = (G * r) / m, k = Math.exp(-r * s), co = Math.cos(f * s), si = -Math.sin(f * s);
  return [ex - k * (ex * co - ey * si), ey - k * (ex * si + ey * co)];
}
const viTri = (s, bc, goc) => { let x = 0, y = 0; const n = 60, d = s / n; for (let i = 0; i < n; i++) { const v = vanToc((i + 0.5) * d, bc, goc); x += v[0] * d; y += v[1] * d; } return [x, y]; };
/** Một ô nhìn từ trên xuống: đẳng áp ngang, áp cao cận nhiệt ở phía cực, áp thấp xích đạo ở phía xích đạo. */
export function oLuc(c, x, y, w, h, bc, goc, s, o = {}) {
  c.save(); rrect(c, x, y, w, h, 16); c.clip(); c.fillStyle = o.nen; c.fillRect(x, y, w, h);
  const cao = bc > 0 ? y + 44 : y + h - 44, thap = bc > 0 ? y + h - 44 : y + 44, n = 5;
  for (let i = 0; i < n; i++) { const yy = lerp(cao, thap, (i + 0.85) / (n + 0.7)); c.strokeStyle = '#7C8FA6'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); if (dayDu()) dongChu(c, 1020 - 2 * i + '', x + w - 16, yy - 7, 30, { color: '#5D6F86', align: 'right' }); }
  const nh = (s1, yy, mau) => dongChu(c, s1, x + w / 2, yy + 12, 32, { w: 700, color: mau, align: 'center', vien: '#FFFFFFD0' }); if (dayDu()) { nh(ng('Áp cao cận nhiệt', 'Subtropical high'), cao - (bc > 0 ? 6 : -6), M.cao); nh(ng('Áp thấp xích đạo', 'Equatorial low'), thap - (bc > 0 ? -6 : 6), M.thap); }
  const tl = Math.min(1, w / 688), k = 68 * tl, X0 = x + w * (tl < 1 ? 0.9 : 0.84), Y0 = lerp(cao, thap, 0.2), P = (q) => { const p = viTri(q, bc, goc); return [X0 + p[0] * k, Y0 - p[1] * k]; };
  c.strokeStyle = C.navy; c.lineWidth = 5; c.setLineDash([3, 11]); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 50; i++) { const p = P((s * i) / 50); i ? c.lineTo(...p) : c.moveTo(...p); } c.stroke(); c.setLineDash([]);
  const [px, py] = P(s), v = vanToc(s, bc, goc), r = Math.tan((goc * Math.PI) / 180), L = 136 * Math.max(0.8, tl), mt = (dx, dy, mau, w1, ten, o2 = {}) => { const l = Math.hypot(dx, dy) * L; if (l < 12) return; muiTen(c, px, py, px + dx * L, py - dy * L, { w: w1 + 7, head: 38, color: '#fff' }); muiTen(c, px, py, px + dx * L, py - dy * L, { w: w1, head: 32, color: mau }); if (ten && l > 34) { const r = rongChu(c, ten, 32, 700), xt = px + dx * L * 1.05 + (o2.dx || 0) - (o2.align === 'left' ? 0 : o2.align === 'right' ? r : r / 2); chu(c, ten, clamp(xt, x + 12, x + w - 12 - r), py - dy * L * 1.05 + (o2.dy || 0), { sz: 32, w: 700, color: mau, chinh: o2.chinh }); } };
  const hien = o.hien == null ? 1 : o.hien; // hướng gió bên dưới cùng
  mt(0, -bc, M.gradient, 9, ng('Gradient khí áp', 'Pressure gradient'), { dx: clamp(px, x + 130, x + w - 150) - px, dy: bc > 0 ? 38 : -16 });
  mt(bc * v[1], -bc * v[0], M.coriolis, 9, 'Coriolis', { dx: 14, align: 'left', dy: bc > 0 ? 0 : 20 });
  mt(-r * v[0], -r * v[1], M.masat, 9, ng('Ma sát', 'Friction'), { dx: 12, dy: 14, align: 'left' });
  mt(v[0] * 1.15, v[1] * 1.15, M.dong, 16, ng('Gió', 'Wind'), { dx: toiGian() ? -50 : -14, align: 'right', dy: bc > 0 ? (toiGian() ? 70 : 22) : 2, chinh: tl === 1 });
  oval(c, px, py, 17, 17, '#fff'); oval(c, px, py, 12, 12, C.navy);
  const g1 = o.goc || 0; if (g1 > 0) { c.save(); c.globalAlpha = g1; c.strokeStyle = C.navy; c.lineWidth = 3; c.setLineDash([9, 8]); c.beginPath(); c.moveTo(px, py); c.lineTo(px - 178, py); c.stroke(); c.setLineDash([]); const a = Math.atan2(-v[1], v[0]); c.lineWidth = 4; c.beginPath(); c.arc(px, py, 112, Math.min(Math.PI, a < 0 ? a + TAU : a), Math.max(Math.PI, a < 0 ? a + TAU : a)); c.stroke(); c.restore();
    chu(c, vn(goc) + '°', px - 122, py + (bc > 0 ? -16 : 50), { sz: 46, w: 700, color: C.navy, align: 'right', a: g1, chinh: tl === 1, szTG: 72 }); }
  c.restore(); c.strokeStyle = C.line; c.lineWidth = 2; rrect(c, x, y, w, h, 16); c.stroke();
}
/** Cảnh tự do: trên biển và trên đất liền, chọn bán cầu. Vòng 14 s. */
export function canhLuc(c, t, dk) {
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP); const bc = dk.banCau === 'nam' ? -1 : 1, s = ST.giam ? 7 : clamp((t - 0.6) / 1.35, 0, 6.6), g1 = ST.giam ? 1 : ep(t, 9.6, 10.6), y = TOP + 78, h = SRC_Y - y - 128;
  for (const [i, ten, goc, nen] of [[0, ng('Trên biển', 'Over the sea'), 20, '#DDEFF9'], [1, ng('Trên đất liền', 'Over land'), 35, '#F1E8D3']]) {
    const x = 24 + i * 704, w = 688; chu(c, ten, x + w / 2, TOP + 58, { sz: 42, w: 700, color: C.navy, align: 'center', chinh: true, szTG: 60 }); oLuc(c, x, y, w, h, bc, goc, s, { nen, goc: g1 });
  }
  const a = (u, v, x) => fade(t, u, v, 0.4);
  loiDan(c, t, [[0.2, 4.4, ng('Lực gradient khí áp kéo không khí từ áp cao về áp thấp.', 'The pressure gradient force pulls air from high to low pressure.')],
    [4.4, 9.2, bc > 0 ? ng('Gió càng mạnh, lực Coriolis càng lớn, kéo lệch sang phải.', 'The faster the wind, the larger the Coriolis force, pulling it to the right.') : ng('Gió càng mạnh, lực Coriolis càng lớn, kéo lệch sang trái.', 'The faster the wind, the larger the Coriolis force, pulling it to the left.')],
    [9.2, 14, bc > 0 ? ng('Ba lực cân bằng: gió thổi chéo qua đẳng áp, thành tín phong Đông Bắc.', 'The three forces balance: wind crosses the isobars at an angle, giving northeast trades.') : ng('Ba lực cân bằng: gió thổi chéo qua đẳng áp, thành tín phong Đông Nam.', 'The three forces balance: wind crosses the isobars at an angle, giving southeast trades.')]], { y: SRC_Y - 104, rong: 1390 });
}
