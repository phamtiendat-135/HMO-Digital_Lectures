// Quả cầu nhìn từ ngoài: từ một vòng hoàn lưu tới ba vòng, và cách cắt dọc khí quyển.
import { W, C, M, TOP, SRC_Y, ST, ng, vn, clamp, lerp, prog, ep, ease, fade, loiDan, giaiBo, mauGio, chu, nhanHop, muiTen, dongChu, oval, rrect, dayDu, coChu, toiGian, TAU, chuGiaiMau } from './nen.js';
import { BO_TG, DV_TG } from './dl-bo-the-gioi.js';
const RAD = Math.PI / 180;
// Đường bờ thưa hơn bản đồ phẳng: bỏ vòng nhỏ, giữ điểm cách nhau từ 0,7 độ.
const BO = giaiBo(BO_TG, DV_TG).filter((v) => v.p.length > 24).map((v) => { const o = []; let x = 1e9, y = 1e9; for (let i = 0; i < v.p.length; i += 2) if (Math.hypot(v.p[i] - x, v.p[i + 1] - y) > 0.7) { x = v.p[i]; y = v.p[i + 1]; o.push(Math.cos(y * RAD) * Math.cos(x * RAD), Math.cos(y * RAD) * Math.sin(x * RAD), Math.sin(y * RAD)); } return { loai: v.loai, q: o }; }).filter((v) => v.q.length > 9);
/** Phép chiếu trực giao, nhìn thẳng xích đạo, kinh độ giữa l0. Trả về [x, y, z]; z > 0 là mặt trước. */
export const chieu = (g, l, b) => { const d = (l - g.l0) * RAD, cb = Math.cos(b * RAD); return [g.x + g.R * cb * Math.sin(d), g.y - g.R * Math.sin(b * RAD), cb * Math.cos(d)]; };
export function quaCau(c, g, o = {}) {
  const { x, y, R } = g; c.save(); c.shadowColor = 'rgba(10,30,60,.25)'; c.shadowBlur = 30; c.shadowOffsetY = 8; const gr = c.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x, y, R * 1.05); gr.addColorStop(0, '#EAF6FD'); gr.addColorStop(1, '#B9D9EE'); oval(c, x, y, R, R, gr); c.restore();
  c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip(); const l0 = g.l0 * RAD;
  const cl = Math.cos(l0), sl = Math.sin(l0); // điểm trên cầu đã đổi sang tọa độ vuông góc; phần khuất cắt ở mép cầu, nối bằng cung ngắn nhất dọc mép
  for (const loai of [0, 1]) { c.beginPath(); for (const v of BO) { if (v.loai !== loai) continue; const q = v.q, n = q.length / 3; let dau = -1; const z = (i) => q[3 * i] * cl + q[3 * i + 1] * sl;
      for (let i = 0; i < n; i++) if (z(i) > 0 && z((i + n - 1) % n) <= 0) { dau = i; break; } if (dau < 0) { if (z(0) <= 0) continue; dau = 0; }
      let ra = null, moi = true; const XY = (i) => [q[3 * i + 1] * cl - q[3 * i] * sl, -q[3 * i + 2]], cat = (i, j) => { const a = z(i), b = z(j), u = a / (a - b), p = XY(i), r = XY(j), X = p[0] + (r[0] - p[0]) * u, Y = p[1] + (r[1] - p[1]) * u; return Math.atan2(Y, X); };
      const cung = (g0, g1) => { let d = ((g1 - g0 + 3 * Math.PI) % TAU) - Math.PI; const m = Math.ceil(Math.abs(d) / 0.1); for (let k = 1; k <= m; k++) c.lineTo(x + R * Math.cos(g0 + (d * k) / m), y + R * Math.sin(g0 + (d * k) / m)); };
      let g0 = null; for (let k = 0; k <= n; k++) { const i = (dau + k) % n, tr = (i + n - 1) % n, tz = z(i) > 0;
        if (k === 0) { if (z(tr) <= 0) { g0 = cat(i, tr); c.moveTo(x + R * Math.cos(g0), y + R * Math.sin(g0)); const p = XY(i); c.lineTo(x + R * p[0], y + R * p[1]); } else { const p = XY(i); c.moveTo(x + R * p[0], y + R * p[1]); } continue; }
        if (tz) { if (ra != null) { const e = cat(i, tr); cung(ra, e); ra = null; } if (k < n) { const p = XY(i); c.lineTo(x + R * p[0], y + R * p[1]); } } else if (ra == null) { ra = cat(tr, i); c.lineTo(x + R * Math.cos(ra), y + R * Math.sin(ra)); } }
      if (ra != null && g0 != null) cung(ra, g0); c.closePath(); }
    c.fillStyle = loai ? '#C9E2F1' : '#E6D9B8'; c.fill(); c.strokeStyle = '#A8987A'; c.lineWidth = 1.2; c.stroke(); }
  if (o.vi) for (const b of o.vi) { const yy = y - R * Math.sin(b * RAD), r = R * Math.cos(b * RAD); c.strokeStyle = b === 0 ? '#3D5670' : '#5E7894'; c.lineWidth = b === 0 ? 3 : 2; c.setLineDash(b === 0 ? [] : [10, 9]); c.beginPath(); c.moveTo(x - r, yy); c.lineTo(x + r, yy); c.stroke(); } c.setLineDash([]);
  const bg = c.createRadialGradient(x - R * 0.25, y - R * 0.3, R * 0.5, x, y, R); bg.addColorStop(0, 'rgba(10,46,92,0)'); bg.addColorStop(1, 'rgba(10,46,92,.24)'); c.fillStyle = bg; c.fillRect(x - R, y - R, 2 * R, 2 * R); c.restore();
}
/** Vệt gió trên mặt cầu: từ (l, b) đi theo hướng (đông, bắc) một cung dài (độ), đầu ở phần u. */
function vetCau(c, g, l, b, e, n, dai, u, mau, w, a) {
  const N = 14, p = []; for (let i = 0; i <= N; i++) { const s = (u - 0.55 + (0.55 * i) / N) * dai; if (s < 0) continue; const bb = b + n * s, ll = l + (e * s) / Math.max(0.25, Math.cos(bb * RAD)), q = chieu(g, ll, bb); if (q[2] < 0.12) return; p.push(q); }
  if (p.length < 3) return; c.save(); c.globalAlpha *= a; c.strokeStyle = c.fillStyle = mau; c.lineWidth = w; c.lineCap = 'round'; const h = p.at(-1), k = p.at(-3), an = Math.atan2(h[1] - k[1], h[0] - k[0]);
  c.beginPath(); p.forEach((q, i) => { const xx = i === p.length - 1 ? q[0] - Math.cos(an) * 12 : q[0], yy = i === p.length - 1 ? q[1] - Math.sin(an) * 12 : q[1]; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }); c.stroke();
  c.beginPath(); c.moveTo(h[0], h[1]); for (const s of [0.45, -0.45]) c.lineTo(h[0] - Math.cos(an + s) * 24, h[1] - Math.sin(an + s) * 24); c.closePath(); c.fill(); c.restore();
}
/** Vòng hoàn lưu ở mép phải quả cầu, từ vĩ độ b1 tới b2 (độ), cao h px; chieuQ = 1: khí lên ở b1, xuống ở b2. */
function vongMep(c, g, b1, b2, h, chieuQ, t, o = {}) {
  const goc = 10, P = (s) => { // s 0…1: dưới b2→b1, lên ở b1, trên b1→b2, xuống ở b2
    const r0 = g.R + goc, r1 = g.R + goc + h, le = (b2 - b1) * 0.06, a = b1 + le, b = b2 - le; let bb, r; const q = ((s % 1) + 1) % 1;
    if (q < 0.4) { bb = lerp(b, a, q / 0.4); r = r0; } else if (q < 0.5) { bb = a; r = lerp(r0, r1, (q - 0.4) / 0.1); } else if (q < 0.9) { bb = lerp(a, b, (q - 0.5) / 0.4); r = r1; } else { bb = b; r = lerp(r1, r0, (q - 0.9) / 0.1); }
    return [g.x + r * Math.cos(bb * RAD), g.y - r * Math.sin(bb * RAD)]; };
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.lineJoin = c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 80; i++) { const p = P(i / 80); i ? c.lineTo(...p) : c.moveTo(...p); } c.closePath(); c.fillStyle = o.nen || '#E3F1FA'; c.globalAlpha *= 0.75; c.fill(); c.globalAlpha /= 0.75; c.strokeStyle = o.mau || C.ocean; c.lineWidth = 7; c.stroke();
  const n = o.n || 5; for (let i = 0; i < n; i++) { const s = chieuQ * (i / n) + chieuQ * (ST.giam ? 0 : t / (o.T || 9)), p = P(s), q = P(s + chieuQ * 0.012), an = Math.atan2(q[1] - p[1], q[0] - p[0]); c.fillStyle = o.mau || C.ocean; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(p[0] + Math.cos(an) * 20, p[1] + Math.sin(an) * 20); for (const d of [2.5, -2.5]) c.lineTo(p[0] + Math.cos(an + d) * 17, p[1] + Math.sin(an + d) * 17); c.closePath(); c.stroke(); c.fill(); }
  c.restore();
}
const quay = (e, n, d) => [e * Math.cos(d) - n * Math.sin(d), e * Math.sin(d) + n * Math.cos(d)];
/** Từ một vòng tới ba vòng hoàn lưu. 32 s. */
export function canhBaVong(c, t) {
  const nen = c.createLinearGradient(0, TOP, 0, SRC_Y); nen.addColorStop(0, '#F3F8FC'); nen.addColorStop(1, '#E3EEF7'); c.fillStyle = nen; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const d = ep(t, 8.2, 11.5), ba = ep(t, 14.2, 16.5), dai = ep(t, 22, 23.5), g = { x: 640, y: 592, R: 272, l0: 105 - (ST.giam ? 0 : 6 * Math.max(0, t - 8)) };
  quaCau(c, g, { vi: ba > 0.5 ? [0, 30, -30, 60, -60] : [0] });
  // gió sát mặt đất
  const veDoi = (b0, b1, e, n, a, mau) => { for (let i = -3; i <= 3; i++) for (let k = 0; k < 2; k++) { const l = g.l0 + i * 24 + (k ? 12 : 0), u = ST.giam ? 0.8 : (t / 3.2 + (i * 0.37 + k * 0.5 + b0 * 0.13)) % 1; const uu = ((u % 1) + 1) % 1; vetCau(c, g, l, b0, e, n, Math.abs(b1 - b0) / Math.max(0.35, Math.abs(n)), 0.35 + 0.65 * uu, mau, 6, a * Math.min(1, (1 - uu) * 5, uu * 5)); } };
  for (const s of [1, -1]) {
    if (ba < 1) { const [e, n] = quay(0, -s, -s * d * 0.95); for (const b of [72, 48, 24]) veDoi(s * b, s * (b - 22), e, n, 1 - ba, d > 0.02 ? M.dong : C.navy); }
    if (ba > 0) { veDoi(s * 27, s * 6, -0.8, -s * 0.6, ba, M.dong); veDoi(s * 35, s * 56, 0.86, s * 0.5, ba, M.tay); veDoi(s * 83, s * 64, -0.8, -s * 0.6, ba, M.dong); }
  }
  // vòng hoàn lưu ở mép
  for (const s of [1, -1]) {
    if (ba < 1) vongMep(c, g, s * 1, s * 88, 74, 1, t, { a: 1 - ba, mau: '#4B6A8A', nen: '#EAF1F7', n: 7, T: 13 });
    if (ba > 0) { vongMep(c, g, s * 1, s * 29.5, 110, 1, t, { a: ba, mau: '#0E7C74', nen: '#D6EFEB', T: 7 }); vongMep(c, g, s * 59.5, s * 30.5, 84, 1, t, { a: ba, mau: '#7A4FB0', nen: '#E9E0F6', T: 16, n: 4 }); vongMep(c, g, s * 60.5, s * 88, 60, 1, t, { a: ba, mau: '#4F5B6B', nen: '#E4E9EE', T: 16, n: 4 }); }
  }
  const nhanV = (s, b, mau, r = 408, o = {}) => chu(c, s, g.x + r * Math.cos(b * RAD) + 8, g.y - r * Math.sin(b * RAD) + 12, { sz: 36, w: 700, color: mau, a: ba * fade(t, 14, 99, 1), ...o });
  nhanV(ng('Vòng Hadley', 'Hadley cell'), 14, '#0B5F59', 408, { chinh: true, szTG: 60 }); nhanV(ng('Vòng Hadley', 'Hadley cell'), -17, '#0B5F59'); nhanV(ng('Vòng Ferrel', 'Ferrel cell'), 45, '#5C3792', 382); nhanV(ng('Vòng Ferrel', 'Ferrel cell'), -48, '#5C3792', 382); nhanV(ng('Vòng cực', 'Polar cell'), 66, '#3C4856', 372); nhanV(ng('Vòng cực', 'Polar cell'), -66, '#3C4856', 372);
  const tr = (s, b, mau, a) => chu(c, s, g.x - g.R * Math.cos(b * RAD) - 22, g.y - g.R * Math.sin(b * RAD) + 12, { sz: 32, w: 600, color: mau, align: 'right', a });
  const ap = ep(t, 17, 18.5) * (1 - dai); tr(ng('Áp thấp xích đạo', 'Equatorial low'), 0, M.thap, ap); for (const s of [1, -1]) { tr(ng('Áp cao cận nhiệt, 30°', 'Subtropical high, 30°'), s * 30, M.cao, ap); tr(ng('Áp thấp cận cực, 60°', 'Subpolar low, 60°'), s * 60, M.thap, ap); }
  tr(ng('Tín phong Đông Bắc', 'Northeast trades'), 15, M.dong, dai); tr(ng('Tín phong Đông Nam', 'Southeast trades'), -15, M.dong, dai); for (const s of [1, -1]) { tr(ng('Gió Tây ôn đới', 'Westerlies'), s * 45, '#B34F00', dai); tr(ng('Gió Đông cực', 'Polar easterlies'), s * 72, M.dong, dai); }
  loiDan(c, t, [[0.6, 8, ng('Nếu Trái Đất không quay: khí bốc lên ở xích đạo, hạ xuống ở cực, mỗi bán cầu một vòng.', 'If the Earth did not spin, air would rise at the equator and sink at the poles: one cell per hemisphere.')],
    [8, 14.2, ng('Trái Đất quay: gió lệch phải ở Bắc bán cầu, lệch trái ở Nam bán cầu.', 'The Earth spins: wind turns right in the Northern Hemisphere, left in the Southern.')],
    [14.2, 22, ng('Dòng khí trên cao không tới được cực, hạ xuống ở khoảng 30°. Mỗi bán cầu thành ba vòng.', 'High-level air cannot reach the poles and sinks near 30°. Each hemisphere has three cells.')],
    [22, 32, ng('Nhánh gió sát mặt đất của ba vòng là ba đới: tín phong, gió Tây ôn đới, gió Đông cực.', 'The surface branches form three belts: trades, westerlies and polar easterlies.')]]);
}
