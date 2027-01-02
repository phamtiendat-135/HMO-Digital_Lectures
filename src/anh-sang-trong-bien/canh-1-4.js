// Cảnh 1–4: qua mặt biển, năng lượng theo độ sâu, giảm theo hàm mũ, màu tắt dần. Mỗi hàm vẽ (c, t, dk) là hàm thuần.
import { C, TAU, ng, vn, clamp, lerp, prog, ep, rn, sac, rrect, oval, chu, muiTen, tron, toiGian, ST } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { doan, soTruc, khungDoThi } from '../phan-tang-nuoc-bien/ve-rieng.js';
import { nen, dongChinh, lon } from '../tinh-chat-nuoc-bien/ve-rieng.js';
import { quaMat, PHO_NANG, nangLuong, mauSong, Knuoc, sau1, mauVat, mauNen, VAT, css } from './quang-hoc.js';
import { PHAO } from './du-lieu.js';
import { MAU_NANG, NAU, hopKet, the, cung, matTroi, mat, domSang, ca, den } from './ve-rieng.js';

const LUC = '#1E8A5A', RAD = Math.PI / 180, pt = (x, d) => vn(x, d) + '%';
/** Phần trăm viết gọn: từ 10 trở lên làm tròn đơn vị, nhỏ hơn thì một chữ số thập phân. */
const ptGon = (x) => (x >= 9.95 ? pt(x, 0) : x >= 0.095 ? pt(x, 1) : x >= 0.0095 ? pt(x, 2) : ng('gần 0', 'near 0'));

/* ---------- 1. Ánh sáng đi qua mặt biển ---------- */
export function canh1(c, t, dk) {
  nen(c); const h = dk.cao1, q = quaMat(h), i = q.toi * RAD, r = q.khucXa * RAD, tg = toiGian(), R = q.phanXa, k = tg ? 1.3 : 1;
  const P = tg ? { x: 40, y: 112, w: 1360, h: 816 } : { x: 40, y: 166, w: 820, h: 694 }, ym = tg ? 470 : 430, ox = tg ? 640 : 450;
  dongChinh(c, h >= 90 ? ng('Mặt Trời ở đỉnh đầu: tia sáng đi thẳng xuống', 'Sun overhead: the ray goes straight down') : ng('Vào nước, tia sáng bị bẻ về phía thẳng đứng', 'In water, the ray bends toward the vertical'));
  c.save(); rrect(c, P.x, P.y, P.w, P.h, 12); c.clip();
  c.fillStyle = sac(c, P.y, ym, '#BFE0F4', '#EAF5FB'); c.fillRect(P.x, P.y, P.w, ym - P.y);
  const L = Math.min(357 * k, (ym - P.y - 68 * k) / Math.max(0.01, Math.cos(i))), sx = ox - L * Math.sin(i), sy = ym - L * Math.cos(i); matTroi(c, sx, sy, 40 * k, t);
  c.fillStyle = sac(c, ym, P.y + P.h, '#2F86B8', '#14528A', '#0B2F5E'); c.fillRect(P.x, ym, P.w, P.y + P.h - ym); doan(c, P.x, ym, P.x + P.w, ym, '#fff', 3);
  doan(c, ox, P.y + 20, ox, P.y + P.h - 20, 'rgba(15,30,58,.6)', 2, [7, 6]); doan(c, ox, ym, ox, P.y + P.h - 20, 'rgba(255,255,255,.55)', 2, [7, 6]);
  // tia tới, tia phản xạ, tia khúc xạ: độ đậm theo phần năng lượng
  const Lx = Math.min(270 * k, (ym - P.y - 62 * k) / Math.max(0.01, Math.cos(i))), rx = ox + Lx * Math.sin(i), ry = ym - Lx * Math.cos(i), D = tg ? lerp(320, 440, q.khucXa / 48) : 360, kx = ox + D * Math.sin(r), ky = ym + D * Math.cos(r);
  if (L > 60 * k) muiTen(c, sx + 46 * k * Math.sin(i), sy + 46 * k * Math.cos(i), ox, ym, { w: 13 * k, color: '#FFB000', head: 34 * k });
  muiTen(c, ox, ym, rx, ry, { w: Math.max(2.5, 13 * k * R), color: '#F09A00', head: (16 + 18 * R) * k }); muiTen(c, ox, ym, kx, ky, { w: Math.max(3, 13 * k * (1 - R)), color: '#FFD873', head: 34 * k });
  // đốm sáng: trong nước chạy chậm hơn 1,34 lần
  domSang(c, sx + 46 * k * Math.sin(i), sy + 46 * k * Math.cos(i), ox, ym, 74 * k, 4 * k, '#FFF7D6', t, 0.95); domSang(c, ox, ym, kx, ky, 74 * k / 1.34, 4 * k, '#fff', t, 0.95);
  if (i > 0.08) cung(c, ox, ym, 95 * k, -Math.PI / 2 - i, -Math.PI / 2, C.ink, 3); if (r > 0.06) cung(c, ox, ym, 105 * k, Math.PI / 2 - r, Math.PI / 2, '#fff', 3);
  c.restore();
  const sz = 34, S = 76, a1 = `${vn(q.toi)}°`, a2 = `${vn(q.khucXa)}°`, d1 = 122 * k;
  chu(c, a1, q.toi >= (tg ? 50 : 45) ? ox - (tg ? 16 : 22) : ox - d1 * Math.tan(i) - 30 * k, ym - d1 + (tg ? 20 : 12), { sz, szTG: S, chinh: true, w: 700, align: 'right', haloColor: '#E3F1FA' });
  const d2 = 150 * k; if (q.khucXa >= (tg ? 38 : 33)) chu(c, a2, ox + (tg ? 14 : 20), ym + d2 + (tg ? 52 : 14), { sz, szTG: S, chinh: true, w: 700, color: '#fff', halo: false }); else chu(c, a2, ox + d2 * Math.tan(r) + 28 * k, ym + d2, { sz, szTG: S, chinh: true, w: 700, color: '#fff', halo: false });
  const px = ng('phản xạ ', 'reflected ') + pt(R * 100, 0), ngoai = q.toi <= 40; if (ngoai) chu(c, px, q.toi <= 10 ? ox + 82 * k : rx + 20 * k, ry + 12, { sz: 32, szTG: 62, chinh: true, w: 600, color: NAU, haloColor: '#E3F1FA' }); else chu(c, px, Math.min(rx, P.x + P.w - (tg ? 250 : 130)), ry - 24 * k, { sz: 32, szTG: 62, chinh: true, w: 600, align: 'center', color: NAU, haloColor: '#E3F1FA' });
  chu(c, ng('đi vào ', 'enters ') + pt(100 - Math.round(R * 100), 0), kx, ky + (tg ? 66 : 44), { sz: 34, szTG: 62, chinh: true, w: 600, align: 'center', color: '#FFE7A8', halo: false });
  if (tg) return;
  chu(c, ng('không khí', 'air'), P.x + P.w - 20, h > 20 ? ym - 18 : P.y + 44, { sz: 30, w: 600, align: 'right', color: C.slate, halo: false }); chu(c, ng('nước biển', 'seawater'), P.x + 20, ym + 46, { sz: 30, w: 600, color: '#DCEFFA', halo: false });
  // nhìn từ dưới nước lên: cả bầu trời trong hình nón 97°
  the(c, 890, 166, 510, 318); chu(c, ng('Nhìn từ dưới nước lên', 'Looking up from under water'), 1145, 208, { sz: 31, w: 700, align: 'center', color: C.ocean, halo: false });
  const mx = 1145, my = 442, H2 = 186, ya = my - H2, w2 = H2 * Math.tan(48.27 * RAD); c.fillStyle = '#E4F2FA'; c.fillRect(905, ya - 30, 480, 30); c.fillStyle = sac(c, ya, my + 26, '#2A6FA3', '#1A4E80'); c.fillRect(905, ya, 480, H2 + 26); c.fillStyle = sac(c, ya, my, '#D6ECF9', '#8FC4E4'); c.beginPath(); c.moveTo(mx, my); c.lineTo(mx - w2, ya); c.lineTo(mx + w2, ya); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); doan(c, 905, ya, 1385, ya, '#fff', 3);
  if (!ST.giam) for (let n = 0; n < 5; n++) { const g = (n - 2) * 20 * RAD, u = (t / 4 + n * 0.21) % 1, l = H2 / Math.cos(g); c.save(); c.globalAlpha = Math.min(1, 5 * u, 5 * (1 - u)); oval(c, mx + (1 - u) * l * Math.sin(g), my - (1 - u) * l * Math.cos(g), 4, 4, '#fff'); c.restore(); }
  mat(c, mx, my - 2, 19); chu(c, ng('cả bầu trời', 'the whole sky'), mx, ya + 50, { sz: 30, w: 600, align: 'center', color: C.navy, halo: false }); chu(c, '97°', mx, my - 46, { sz: 34, w: 700, align: 'center', color: C.navy, halo: false });
  // phần phản xạ theo độ cao Mặt Trời
  const p = { x0: 985, x1: 1380, y0: 560, y1: 776 }, x = (v) => p.x0 + (p.x1 - p.x0) * v / 90, y = (v) => p.y1 - (p.y1 - p.y0) * v / 0.7;
  chu(c, ng('Phần ánh sáng phản xạ', 'Share of light reflected'), 1145, 530, { sz: 31, w: 700, align: 'center', color: C.ocean, halo: false });
  c.fillStyle = '#fff'; c.fillRect(p.x0, p.y0, p.x1 - p.x0, p.y1 - p.y0); c.strokeStyle = '#DDE6F0'; c.lineWidth = 1.5; c.beginPath(); for (const v of [10, 30, 60, 90]) { c.moveTo(x(v), p.y0); c.lineTo(x(v), p.y1); } for (const v of [.2, .4, .6]) { c.moveTo(p.x0, y(v)); c.lineTo(p.x1, y(v)); } c.stroke(); c.strokeStyle = C.slate; c.lineWidth = 2.5; c.beginPath(); c.moveTo(p.x0, p.y0); c.lineTo(p.x0, p.y1); c.lineTo(p.x1, p.y1); c.stroke();
  c.save(); c.beginPath(); c.rect(p.x0, p.y0, p.x1 - p.x0 + 4, p.y1 - p.y0 + 4); c.clip(); c.strokeStyle = C.orange; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); for (let v = 2; v <= 90; v += 1) c.lineTo(x(v), y(quaMat(v).phanXa)); c.stroke(); c.restore();
  oval(c, x(h), y(R), 14, 14, '#fff'); oval(c, x(h), y(R), 10, 10, C.navy);
  for (const v of [0, .2, .4, .6]) soTruc(c, pt(v * 100, 0), p.x0 - 12, y(v) + 10, { align: 'right' }); for (const v of [10, 30, 60, 90]) soTruc(c, `${v}°`, x(v), p.y1 + 36, { align: 'center' });
  soTruc(c, ng('độ cao của Mặt Trời', 'height of the Sun'), 1182, p.y1 + 74, { align: 'center' }); if (h !== 10) { oval(c, x(10), y(quaMat(10).phanXa), 7, 7, NAU); } chu(c, '10°: 35%', x(10) + 26, y(.35) - 8, { sz: 30, w: 600, color: NAU });
  hopKet(c, [ng('Nhìn thẳng xuống, đáy sâu 2 m trông như chỉ sâu 1,5 m', 'Seen from straight above, a bottom 2 m deep looks only 1.5 m deep')], 40, 878, 1360, 62);
}

/* ---------- 2. Hơn nửa năng lượng dừng lại ở mét nước đầu tiên ---------- */
const DUNG = [0, .01, .1, 1, 10, 100], DEN = [0, 4.5, 7.5, 10.5, 14.5, 18.5], TEN_SAU = [ng('mặt biển', 'surface'), '1 cm', '10 cm', '1 m', '10 m', '100 m'];
const MAU_PHO = PHO_NANG.map((k) => css(mauSong(Math.min(k.w, 690))));
/** Độ sâu của máy đo ở giây t: dừng ở từng mốc, giữa hai mốc đi trong 1,4 giây. */
export function sauMayDo(t) { let n = 0; while (n < 5 && t >= DEN[n + 1] - 1.4) n++; if (n === 0) return { z: 0, n: 0, u: 1 }; const u = ep(t, DEN[n] - 1.4, DEN[n]); return { n, u, z: n === 1 ? .01 * u : DUNG[n - 1] * (DUNG[n] / DUNG[n - 1]) ** u }; }
export function canh2(c, t) {
  nen(c); const tg = toiGian(), { z, n, u } = sauMayDo(t), p = tg ? { x0: 60, x1: 1390, y0: 250, y1: 860 } : { x0: 124, x1: 910, y0: 180, y1: 800 }, x = (w) => p.x0 + (p.x1 - p.x0) * (w - 300) / 2200, y = (e) => p.y1 - (p.y1 - p.y0) * e / 1.68;
  const tt = u < 0.5 ? n - 1 : n;
  dongChinh(c, t < 4 ? ng('Nắng ở mặt biển: một nửa là tia hồng ngoại, mắt không thấy', 'Sunlight at the surface: half is infrared, which we cannot see') : t < 14 ? ng('Nước giữ gần hết tia hồng ngoại ngay trong mét đầu', 'Water takes nearly all the infrared within the first metre') : ng('Càng xuống sâu càng chỉ còn ánh sáng lam, và ít dần', 'Deeper down only blue light is left, and less of it'));
  c.fillStyle = '#fff'; c.fillRect(p.x0, p.y0, p.x1 - p.x0, p.y1 - p.y0); c.strokeStyle = '#E3EAF2'; c.lineWidth = 1.5; c.beginPath(); for (const w of [400, 700, 1000, 1500, 2000, 2500]) { c.moveTo(x(w), p.y0); c.lineTo(x(w), p.y1); } for (const e of [.5, 1, 1.5]) { c.moveTo(p.x0, y(e)); c.lineTo(p.x1, y(e)); } c.stroke();
  const quet = lerp(300, 2500, ep(t, 0, 2.6)), duong = (f, dong) => { c.beginPath(); if (dong) c.moveTo(x(300), y(0)); PHO_NANG.forEach((k) => c.lineTo(x(k.w), y(f(k)))); if (dong) { c.lineTo(x(2500), y(0)); c.closePath(); } };
  // phổ ở mặt biển: nền nâu nhạt, luôn hiện để so
  duong((k) => k.e, true); c.fillStyle = '#F1DDCD'; c.fill(); duong((k) => k.e); c.strokeStyle = '#B0603A'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke();
  // phổ còn lại ở độ sâu z
  const e = (k) => k.e * Math.exp(-k.K * z); c.save(); c.beginPath(); c.rect(p.x0, p.y0, x(quet) - p.x0, p.y1 - p.y0 + 2); c.clip();
  PHO_NANG.forEach((k, i) => { if (i === PHO_NANG.length - 1) return; const b = PHO_NANG[i + 1], v = k.w < 400 ? '#6B5B95' : k.w < 700 ? MAU_PHO[i] : '#A5502B'; if (e(k) < 0.002 && e(b) < 0.002) return; c.fillStyle = v; c.beginPath(); c.moveTo(x(k.w), y(0)); c.lineTo(x(k.w), y(e(k))); c.lineTo(x(b.w) + 0.7, y(e(b))); c.lineTo(x(b.w) + 0.7, y(0)); c.closePath(); c.fill(); });
  duong(e); c.strokeStyle = C.navy; c.lineWidth = 3.5; c.stroke(); c.restore();
  c.strokeStyle = C.slate; c.lineWidth = 2.5; c.beginPath(); c.moveTo(p.x0, p.y0); c.lineTo(p.x0, p.y1); c.lineTo(p.x1, p.y1); c.stroke();
  if (tg) {
    lon(c, n ? `${TEN_SAU[tt]}: ${ng('còn', '')} ${ptGon(100 * nangLuong(z))}`.replace('  ', ' ') : ng('ở mặt biển: 100%', 'surface: 100%'), 720, 196, 84, tt === 3 ? NAU : C.navy, { align: 'center' });
    lon(c, ng('hồng ngoại', 'infrared'), 960, n >= 3 ? 560 : 560, 64, '#9A3E1B', { align: 'center', a: n >= 3 ? 0.55 : 1 }); lon(c, ng('nhìn thấy', 'visible'), x(700) + 14, 330, 60, C.ocean); return;
  }
  for (const [v, s] of [[0, '0'], [.5, vn(.5, 1)], [1, '1'], [1.5, vn(1.5, 1)]]) soTruc(c, s, p.x0 - 12, y(v) + 10, { align: 'right' }); for (const w of [400, 700, 1000, 1500, 2000, 2500]) soTruc(c, vn(w), Math.min(x(w), p.x1 - 20), p.y1 + 38, { align: 'center' });
  soTruc(c, ng('bước sóng (nm)', 'wavelength (nm)'), (p.x0 + p.x1) / 2, p.y1 + 78, { align: 'center' }); c.save(); c.translate(40, (p.y0 + p.y1) / 2); c.rotate(-Math.PI / 2); soTruc(c, 'W/m²/nm', 0, 0, { align: 'center', sz: 30 }); c.restore();
  chu(c, ng('ở mặt biển', 'at the surface'), x(1260), y(1.3), { sz: 32, w: 600, color: '#9A4B22', halo: false });
  const mz = ep(t, 3.6, 4.4); if (n) chu(c, ng('ở sâu ', 'at ') + TEN_SAU[Math.max(1, tt)], x(1260), y(1.3) + 46, { sz: 32, w: 700, color: C.navy, halo: false, a: mz });
  chu(c, ng('nhìn thấy được', 'visible'), x(742), y(1.56), { sz: 30, w: 700, color: C.ocean, halo: false });
  const hn = ep(t, 10.6, 11.6); chu(c, ng('hồng ngoại', 'infrared'), x(1680), y(.74), { sz: 32, w: 600, align: 'center', color: '#8C2F12', halo: false }); chu(c, ng('gần hết sau 1 m', 'nearly gone after 1 m'), x(1680), y(.74) + 42, { sz: 30, w: 600, align: 'center', color: '#8C2F12', halo: false, a: hn });
  // năng lượng còn lại; máy đo hạ dần theo dây
  the(c, 946, 166, 454, 684); chu(c, ng('Năng lượng còn lại', 'Energy left'), 1173, 212, { sz: 32, w: 700, align: 'center', color: C.ocean, halo: false });
  const Y = (k) => 274 + k * 104, ym = Y(n ? lerp(n - 1, n, u) : 0); c.fillStyle = sac(c, 236, 836, '#BFE4F2', '#3F8FC4', '#0B2F5E'); rrect(c, 960, 236, 30, 600, 10); c.fill(); doan(c, 975, 236, 975, ym, '#33404F', 2.5); rrect(c, 963, ym - 16, 24, 32, 6); c.fillStyle = C.orange; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  DUNG.forEach((v, k) => { const y0 = Y(k), co = k === 0 ? 1 : ep(t, DEN[k] - .3, DEN[k] + .5), E = nangLuong(v), dang = k === tt; rrect(c, 1140, y0 - 27, 146, 54, 6); c.fillStyle = '#E1EAF3'; c.fill(); if (co > 0) { rrect(c, 1140, y0 - 27, Math.max(5, 146 * E * co), 54, Math.min(6, 73 * E * co, 2.5 + 73 * E * co)); c.fillStyle = dang ? C.orange : C.ocean; c.fill(); } chu(c, TEN_SAU[k], 1130, y0 + 11, { sz: 30, w: 600, align: 'right', color: dang ? NAU : C.ink, halo: false }); chu(c, ptGon(100 * E), 1298, y0 + 12, { sz: 33, w: 700, color: dang ? NAU : C.ink, halo: false, a: co }); });
  const a3 = ep(t, 19, 20); if (a3 > 0) { c.save(); c.globalAlpha = a3; hopKet(c, [ng('Còn 44% ở 1 m, 23% ở 10 m, 2,5% ở 100 m', '44% left at 1 m, 23% at 10 m, 2.5% at 100 m')], 40, 893, 1360, 50, { sz: 36 }); c.restore(); }
}

/* ---------- 3. Mỗi mét nước giữ lại một tỉ lệ như nhau ---------- */
const NUOC3 = { '0.02': { ten: ng('Rất trong, K = 0,02', 'Very clear, K = 0.02'), m: ['#DDF3FF', '#0B3C78'] }, '0.2': { ten: ng('Ven bờ, K = 0,2', 'Coastal, K = 0.2'), m: ['#E0F4F1', '#073446'] }, 2: { ten: ng('Cửa sông, K = 2', 'River mouth, K = 2'), m: ['#F3E8CB', '#2B1E0B'] } };
export function canh3(c, t, dk) {
  nen(c); const tg = toiGian(), K = dk.k3, N = NUOC3[String(K)] || NUOC3['0.2'], x0 = tg ? 40 : 100, w = tg ? 330 : 220, y0 = tg ? 208 : 222, h = tg ? 70 : 62, y1 = y0 + 10 * h, r = (z) => Math.exp(-K * z);
  dongChinh(c, ng('Ánh sáng giảm theo cấp số nhân, không giảm đều', 'Light falls by the same fraction each metre, not by the same amount'));
  const g = c.createLinearGradient(0, y0, 0, y1); for (let k = 0; k <= 20; k++) g.addColorStop(k / 20, tron(N.m[1], N.m[0], r(k / 2))); c.fillStyle = g; c.fillRect(x0, y0, w, y1 - y0); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k <= 10; k++) { c.moveTo(x0, y0 + k * h); c.lineTo(x0 + w, y0 + k * h); } c.stroke();
  // tia sáng thuôn theo phần còn lại, và các hạt ánh sáng bị giữ lại dọc đường
  const mx = x0 + w / 2, B = tg ? 46 : 32; c.fillStyle = MAU_NANG; c.beginPath(); c.moveTo(mx - B, y0 - 10); for (let k = 0; k <= 40; k++) c.lineTo(mx - Math.max(.8, B * r(k / 4)), y0 + k / 4 * h); for (let k = 40; k >= 0; k--) c.lineTo(mx + Math.max(.8, B * r(k / 4)), y0 + k / 4 * h); c.lineTo(mx + B, y0 - 10); c.closePath(); c.fill();
  const T = ST.giam ? 1 : t; for (let k = 0; k < 90; k++) { const song = -Math.log(1 - rn(k, 3)) / K, z = ((T / 4 + rn(k, 7)) % 1) * 11 - .6, a = z < 0 ? 0 : z < song ? 1 : Math.max(0, 1 - (z - song) * 3); if (a <= 0 || z > 10) continue; const X = x0 + 12 + (w - 24) * rn(k, 5), Y = y0 + Math.min(z, song) * h, no = z > song; c.save(); c.globalAlpha = a * .95; if (no) { c.strokeStyle = '#FFE08A'; c.lineWidth = 2.5; c.beginPath(); c.arc(X, Y, 4 + (z - song) * 24, 0, TAU); c.stroke(); } else { oval(c, X, Y, 5, 5, '#B97A00'); oval(c, X, Y, 3.8, 3.8, '#FFE9A8'); } c.restore(); }
  if (tg) {
    for (const k of [0, 5, 10]) lon(c, ptGon(100 * r(k)), x0 + w + 16, y0 + k * h + (k ? 22 : 40), 64, k ? C.ink : NAU); lon(c, 'K = ' + vn(K, K < 1 ? (K < .1 ? 2 : 1) : 0), x0 + 4, 186, 68, C.ocean); lon(c, '10 m', mx, y1 - 16, 60, '#fff', { align: 'center', haloColor: 'rgba(5,20,40,.6)', halo: true });
  } else {
    chu(c, N.ten, x0 + w / 2 + 14, 196, { sz: 31, w: 700, align: 'center', color: C.ocean, halo: false, maxW: 380 });
    for (let k = 0; k <= 10; k++) { if (k % 2 === 0) soTruc(c, k ? `${k} m` : '0', x0 - 10, y0 + k * h + 10, { align: 'right' }); chu(c, ptGon(100 * r(k)), x0 + w + 14, y0 + k * h + 11, { sz: 31, w: k === 0 || k === 10 ? 700 : 600, color: k === 0 || k === 10 ? NAU : C.ink, halo: false }); }
    chu(c, ng('Mỗi mét giữ lại ', 'Each metre takes ') + pt(100 * (1 - r(1)), 0), 30, 892, { sz: 31, w: 600, color: C.ink, halo: false }); chu(c, ng('Còn 1% ở ', '1% left at ') + `${vn(Math.log(100) / K, K > 1 ? 1 : 0)} m`, 30, 934, { sz: 31, w: 600, color: NAU, halo: false });
  }
  // số đo của hai phao Argo
  const MAU = [C.ocean, LUC], zf = ST.giam ? 999 : t < 8 ? 158 * prog(t, 0, 7.5) : 999, Y0 = tg ? 208 : 246, Y1 = tg ? 838 : 796, Yz = (z) => Y0 + (Y1 - Y0) * z / 150;
  const ve = (p, X, lg) => {
    c.fillStyle = '#fff'; c.fillRect(p.x0, Y0, p.x1 - p.x0, Y1 - Y0); khungDoThi(c, { ...p, y0: Y0, y1: Y1 }, X, Yz, lg ? [1, 10, 100] : [50, 100], [50, 100, 150]); if (lg) doan(c, X(1), Y0, X(1), Y1, C.orange, 3.5, [12, 8]);
    c.save(); c.beginPath(); c.rect(p.x0 - 8, Y0 - 8, p.x1 - p.x0 + 16, Y1 - Y0 + 10); c.clip();
    PHAO.forEach((f, j) => { c.strokeStyle = MAU[j]; c.lineWidth = tg ? 6 : 3.5; c.beginPath(); for (let z = 0; z <= 150; z += 1.5) { const v = 100 * Math.exp(-f.K * z); if (lg && v < .5) break; c.lineTo(X(v), Yz(z)); } c.stroke(); f.z.forEach((z, i) => { const v = 100 * 10 ** f.lg[i]; if (lg && v < .5) return; c.globalAlpha = z <= zf ? .8 : .22; oval(c, X(v), Yz(z), tg ? 9 : 6, tg ? 9 : 6, MAU[j]); c.globalAlpha = 1; }); });
    c.restore(); if (zf < 150) { doan(c, p.x0, Yz(zf), p.x1, Yz(zf), 'rgba(15,30,58,.35)', 2, [5, 6]); }
  };
  const lg = (p) => (v) => p.x0 + (p.x1 - p.x0) * (Math.log10(v) - Math.log10(.5)) / (Math.log10(130) - Math.log10(.5)), th = (p) => (v) => p.x0 + (p.x1 - p.x0) * v / 108;
  if (tg) {
    const p = { x0: 720, x1: 1390 }, X = lg(p); ve(p, X, true); lon(c, '1%', X(1), 190, 66, NAU, { align: 'center' }); lon(c, '100%', 1428, 190, 60, C.slate, { align: 'right' }); lon(c, '129 m', X(1) + 24, Yz(129) + 62, 70, C.ocean); lon(c, '45 m', X(1) + 24, Yz(45) + 66, 70, LUC); lon(c, '0', p.x0 - 14, Y0 + 44, 60, C.slate, { align: 'right' }); lon(c, '150 m', p.x0 - 14, Y1 + 4, 60, C.slate, { align: 'right' }); return;
  }
  const A = { x0: 548, x1: 900 }, D = { x0: 1018, x1: 1390 }, XA = th(A), XD = lg(D); ve(A, XA, false); ve(D, XD, true);
  for (const p of [A, D]) for (const z of [0, 50, 100, 150]) soTruc(c, z ? `${z} m` : '0', p.x0 - 12, Yz(z) + 10, { align: 'right' }); for (const v of [0, 50, 100]) soTruc(c, v ? v + '%' : '0', XA(v), Y1 + 38, { align: 'center' }); for (const v of [1, 10, 100]) soTruc(c, v + '%', XD(v), Y1 + 38, { align: 'center' });
  chu(c, ng('Thang thường', 'Ordinary scale'), (A.x0 + A.x1) / 2, 214, { sz: 32, w: 700, align: 'center', halo: false }); chu(c, ng('Thang lôgarit', 'Logarithmic scale'), (D.x0 + D.x1) / 2, 214, { sz: 32, w: 700, align: 'center', halo: false });
  const tenA = ng(['Nam Thái', 'Bình Dương'], ['South', 'Pacific']), tenB = ng(['Bắc Đại Tây Dương,', 'tháng 5'], ['North Atlantic,', 'May']); tenA.forEach((s, i) => chu(c, s, XA(52), Yz(42) + i * 36, { sz: 30, w: 600, color: C.ocean })); tenB.forEach((s, i) => chu(c, s, XA(12), Yz(96) + i * 36, { sz: 30, w: 600, color: LUC }));
  chu(c, '129 m', XD(1) + 20, Yz(129) + 42, { sz: 32, w: 700, color: C.ocean }); chu(c, '45 m', XD(1) + 20, Yz(45) + 46, { sz: 32, w: 700, color: LUC }); chu(c, ng('còn 1%', '1% left'), XD(1) + 14, Y0 + 34, { sz: 30, w: 700, color: NAU });
  hopKet(c, [ng('Trên thang lôgarit, số đo thật nằm trên đường thẳng', 'On a log scale, real measurements fall on a straight line')], 430, 872, 970, 66, { sz: 36 });
}

/* ---------- 4. Màu đỏ tắt trước, màu lam xuống sâu nhất ---------- */
const DAI = [[680, ng('đỏ', 'red'), '#FF2A1A'], [600, ng('cam', 'orange'), '#FF7A00'], [580, ng('vàng', 'yellow'), '#FFC400'], [550, ng('lục', 'green'), '#2FD13A'], [450, ng('lam', 'blue'), '#1E6BFF'], [400, ng('tím', 'violet'), '#8A3CFF']];
const NHO = {}, nho = (k, f) => NHO[k] || (NHO[k] = f());
const mau4 = (z, d) => nho(`m${z}|${d}`, () => ({ do: mauVat(VAT.do, z, d), vang: mauVat(VAT.vang, z), lam: mauVat(VAT.lam, z), trang: mauVat(VAT.trang, z), den: mauVat(VAT.trang, z, 1), nen: z ? mauNen(z) : [.55, .78, .90] }));
const nhanMau = (m, k) => css(m.map((v) => clamp(v * k, 0, 1)));
/** Dải màu dọc của một bước sóng, tô sẵn theo phần ánh sáng còn lại (nén mũ 0,75 cho dễ nhìn). */
const dai = (i) => nho('d' + i, () => { const [w, , m] = DAI[i], cv = document.createElement('canvas'); cv.width = 1; cv.height = 600; const g = cv.getContext('2d'), K = Knuoc(w); for (let j = 0; j < 600; j++) { g.fillStyle = tron('#081B33', m, Math.exp(-K * j / 2) ** .75); g.fillRect(0, j, 1, 1); } return cv; });
export function canh4(c, t, dk) {
  nen(c); const z = dk.sau4, d = dk.den4, tg = toiGian(), X = tg ? 190 : 130, Y = tg ? 196 : 226, H = tg ? 730 : 656, W = tg ? 92 : 84, zm = 300, y = (v) => Y + H * v / zm, M = mau4(z, d ? .92 : 0), M0 = mau4(0, 0), doR = 100 * Math.exp(-Knuoc(680) * z), lamR = 100 * Math.exp(-Knuoc(450) * z);
  dongChinh(c, d ? ng('Đèn chiếu gần: con cá đỏ hiện lại màu thật', 'With a torch close by, the red fish shows its true colour') : z === 0 ? ng('Ở mặt nước, mọi vật hiện đúng màu', 'At the surface everything shows its true colour') : z < 15 ? ng(`Ở ${z} m, màu đỏ đã xỉn đi`, `At ${z} m the red has already dulled`) : ng(`Ở ${z} m, con cá đỏ trông gần như đen`, `At ${z} m the red fish looks almost black`));
  c.fillStyle = '#081B33'; c.fillRect(X, Y, W * 6, H); c.imageSmoothingEnabled = true;
  DAI.forEach(([w, ten], i) => {
    const K = Knuoc(w), x = X + i * W, z1 = sau1(K); c.drawImage(dai(i), x + 4, Y, W - 8, H);
    for (let k = 0; k < 5; k++) { const u = ((ST.giam ? 0 : t / 5) + k / 5 + i * .07) % 1, v = u * zm, a = Math.exp(-K * v) ** .6; if (a > .03) { c.save(); c.globalAlpha = a * Math.min(1, u * 12); oval(c, x + W / 2, y(v), 3.5, 11, '#fff'); c.restore(); } }
    doan(c, x + 2, y(z1), x + W - 2, y(z1), '#fff', 4.5);
    if (!tg) { chu(c, vn(z1), x + W / 2, z1 < 15 ? y(z1) + 52 : z1 > 250 ? y(z1) - 14 : y(z1) + 36, { sz: 30, w: 700, align: 'center', color: '#fff', haloColor: 'rgba(8,27,51,.7)' }); chu(c, ten, x + W / 2, Y - (ng(0, i % 2) ? 46 : 14), { sz: 30, w: 600, align: 'center', halo: false }); }
  });
  if (tg) { lon(c, ng('đỏ', 'red'), X + W / 2, Y - 20, 62, '#C2230F', { align: 'center' }); lon(c, ng('lam', 'blue'), X + 4.5 * W, Y - 20, 62, C.ocean, { align: 'center' }); lon(c, '10 m', X + 8, y(10) + 84, 60, '#fff'); lon(c, '274 m', X + 4.5 * W, y(274) - 20, 60, '#fff', { align: 'center' }); for (const v of [0, 150, 300]) lon(c, String(v), X - 14, y(v) + (v === 300 ? 0 : v ? 20 : 40), 60, C.slate, { align: 'right' }); } else for (const v of [0, 100, 200, 300]) soTruc(c, v ? `${v} m` : '0', X - 12, y(v) + 10, { align: 'right' });
  doan(c, X - 8, y(z), X + 6 * W + 10, y(z), C.orange, 3.5, [12, 8]); c.fillStyle = C.orange; c.beginPath(); c.moveTo(X + 6 * W + 8, y(z)); c.lineTo(X + 6 * W + 34, y(z) - 15); c.lineTo(X + 6 * W + 34, y(z) + 15); c.closePath(); c.fill();
  chu(c, ng('Vạch trắng: độ sâu chỉ còn 1%', 'White bar: depth where 1% is left'), X + 3 * W, Y + H + 48, { sz: 31, w: 600, align: 'center', halo: false, maxW: 600 });
  // cảnh dưới nước: cá và đĩa trắng đổi màu theo phép tính
  const q = (k, v = 2) => (ST.giam ? 0 : Math.sin(TAU * (t / (10 / v) + k))), ve = (x, yy, w, h, m, s, sau) => {
    c.save(); rrect(c, x, yy, w, h, 12); c.clip(); c.fillStyle = sac(c, yy, yy + h, nhanMau(m.nen, sau ? 1.25 : 1.06), nhanMau(m.nen, sau ? .66 : .8)); c.fillRect(x, yy, w, h);
    if (sau && d) { const lx = x + 104, ly = yy + h * .47, bt = w * (tg ? .72 : .48), g = c.createRadialGradient(lx, ly, 10, lx, ly, bt * 1.04); g.addColorStop(0, css(m.den, .75)); g.addColorStop(1, css(m.den, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(lx, ly - 24); c.lineTo(lx + bt, ly - bt * .48); c.quadraticCurveTo(lx + bt * 1.15, ly, lx + bt, ly + bt * .48); c.lineTo(lx, ly + 24); c.closePath(); c.fill(); }
    if (sau) { c.save(); c.translate(x + 104, yy + h * .47); c.scale(-1, 1); den(c, 0, 0, 1, d); c.restore(); }
    const o = { trangMat: m.trang }; ca(c, x + w * (tg ? .58 : sau ? .40 : .36) + 5 * q(0, 1), yy + h * .47 + 5 * q(.2), 92 * s, m.do, -1, { ...o, vay: q(0, 10) * .5 });
    if (!tg) { ca(c, x + w * .735 - 7 * q(.4, 1), yy + h * .25 + 4 * q(.1), 54 * s, m.vang, -1, { ...o, vay: q(.3, 10) * .5 }); ca(c, x + w * .76 + 6 * q(.7, 1), yy + h * .72 + 4 * q(.6), 54 * s, m.lam, 1, { ...o, vay: q(.6, 10) * .5 }); oval(c, x + w * .925, yy + h * .47, 34 * s, 34 * s, css(m.trang)); }
    c.restore();
  };
  if (tg) { ve(800, 112, 600, 820, M, 1.45, true); lon(c, `${z} m`, 1100, 220, 96, '#fff', { align: 'center' }); lon(c, ng('đỏ còn ', 'red: ') + ptGon(doR), 1100, 880, 70, '#fff', { align: 'center' }); return; }
  ve(720, 166, 680, 190, M0, .68, false); ve(720, 370, 680, 372, M, 1, true);
  chu(c, ng('ở mặt nước', 'at the surface'), 738, 342, { sz: 30, w: 700, color: '#fff', haloColor: 'rgba(10,46,92,.75)' }); chu(c, z ? ng(`sâu ${z} m`, `${z} m deep`) : ng('sâu 0 m', '0 m deep'), 738, 726, { sz: 30, w: 700, color: '#fff', haloColor: 'rgba(10,46,92,.75)' });
  hopKet(c, z ? [doR < .0095 ? ng(`Ở ${z} m: đỏ gần như hết, lam còn ${ptGon(lamR)}`, `At ${z} m: almost no red, blue ${ptGon(lamR)}`) : ng(`Ở ${z} m: đỏ còn ${ptGon(doR)}, lam còn ${ptGon(lamR)}`, `Left at ${z} m: red ${ptGon(doR)}, blue ${ptGon(lamR)}`), ng('Cá vẫn đỏ, nhưng ánh sáng đỏ để nó phản xạ', 'The fish is still red, but the red light it would'), ng('đã bị lớp nước phía trên giữ lại.', 'reflect has been taken by the water above.')] : [ng('Ở mặt nước, ánh sáng có đủ mọi màu', 'At the surface, light has every colour'), ng('Kéo độ sâu xuống để xem màu nào mất trước.', 'Slide the depth down to see which goes first.')], 720, 760, 680, 176, { sz: 34, sz2: 30, lh: 44 });
}
