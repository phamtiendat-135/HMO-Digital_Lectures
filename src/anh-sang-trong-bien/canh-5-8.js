// Cảnh 5–8: ba vùng sáng, nước đục và vùng sáng, vì sao biển xanh, màu nước Biển Đông. Mỗi hàm vẽ (c, t, dk) là hàm thuần.
import { C, TAU, ng, vn, clamp, lerp, prog, ep, rn, sac, rrect, oval, chu, rongChu, muiTen, mauMoc, toiGian, ST } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { doan, soTruc } from '../phan-tang-nuoc-bien/ve-rieng.js';
import { nen, dongChinh, lon } from '../tinh-chat-nuoc-bien/ve-rieng.js';
import { hapThu, tanXa, mauLop, mauSong, css } from './quang-hoc.js';
import { NOI, KENH, THANG_VS } from './du-lieu.js';
import { NAU, hopKet, the, matTroi, trang, mat, tiaSong, biGiu, diaSecchi, ca, sua, caDen, canCau, tao } from './ve-rieng.js';
import { khung, nenBanDo, quanDao, bienDong, diem, danAnh } from './ban-do.js';

const mc = (v) => mauMoc([[0, '#020308'], [.35, '#030D29'], [.75, '#053880'], [1, '#73CCEB']], clamp(v, 0, 1));
const nhieu = (c, ds, x, y, lh, o) => ds.forEach((s, i) => chu(c, s, x, y + i * lh, o));
const hexMang = (m) => [1, 3, 5].map((i) => parseInt(m.slice(i, i + 2), 16) / 255);

/* ---------- 5. Ba vùng sáng của đại dương ---------- */
export function canh5(c, t, dk) {
  nen(c); const dem = dk.gio5 === 'dem', tg = toiGian(), X = tg ? 40 : 150, W = tg ? 1360 : 900, y0 = tg ? 150 : 198, MY = [y0, tg ? 400 : 372, tg ? 680 : 660, 938], MZ = [0, 200, 1000, 4000];
  const yz = (z) => { let i = 0; while (i < 2 && z > MZ[i + 1]) i++; return lerp(MY[i], MY[i + 1], (z - MZ[i]) / (MZ[i + 1] - MZ[i])); }, T = ST.giam ? 0 : t, song = (k, n = 1) => (ST.giam ? 0 : Math.sin(TAU * (t * n / 12 + k)));
  dongChinh(c, dem ? ng('Ban đêm, đàn cá đèn lồng bơi lên kiếm ăn gần mặt nước', 'At night lanternfish swim up to feed near the surface') : ng('Chỉ vùng trên cùng đủ sáng cho quang hợp', 'Only the top zone has enough light for photosynthesis'));
  // bầu trời và cột nước: độ sáng theo thang lôgarit của ánh sáng còn lại; đêm trăng tròn yếu hơn nắng trưa 400.000 lần
  c.save(); rrect(c, X, y0 - 40, W, MY[3] - y0 + 40, 12); c.clip(); c.fillStyle = dem ? '#0B1630' : sac(c, y0 - 40, y0, '#BFE0F4', '#EAF5FB'); c.fillRect(X, y0 - 40, W, 42); if (dem) for (let k = 0; k < 40; k++) oval(c, X + W * rn(k, 1), y0 - 36 + 30 * rn(k, 2), 1.3, 1.3, '#C9D6EE');
  const g = c.createLinearGradient(0, MY[0], 0, MY[3]); for (let k = 0; k <= 70; k++) { const y = lerp(MY[0], MY[3], k / 70), i = y < MY[1] ? 0 : y < MY[2] ? 1 : 2, z = lerp(MZ[i], MZ[i + 1], (y - MY[i]) / (MY[i + 1] - MY[i])); g.addColorStop(k / 70, mc((-0.043 * z / Math.LN10 + (dem ? -5.6 : 0) + 12) / 12)); } c.fillStyle = g; c.fillRect(X, MY[0], W, MY[3] - MY[0]); doan(c, X, y0, X + W, y0, dem ? 'rgba(200,220,255,.6)' : '#fff', 3);
  if (dem) trang(c, X + W - 60, y0 - 19, 15); else matTroi(c, X + W - 60, y0 - 16, 14, t);
  // tảo, vụn hữu cơ
  for (let k = 0; k < 120; k++) { const u = rn(k, 11), v = 1 - Math.sqrt(1 - rn(k, 12)); tao(c, X + (tg ? 30 : 236) + u * (W - (tg ? 60 : 256)) + 6 * song(rn(k, 13)), y0 + 12 + v * (yz(105) - y0 - 14), rn(k, 14) * 3, tg ? 1.5 : 1, dem ? .6 : 1); }
  for (let k = 0; k < 90; k++) { const v = (rn(k, 22) + T / 12 * (1 + (k % 2))) % 1, y = lerp(MY[1] - 30, MY[3], v); c.save(); c.globalAlpha = .6 * Math.min(1, v * 6, (1 - v) * 10); oval(c, X + 20 + rn(k, 21) * (W - 40) + 8 * song(rn(k, 23)), y, 1.5 + 1.5 * rn(k, 24), 1.5 + 1.5 * rn(k, 24), '#DDE8F0'); c.restore(); }
  for (const z of [200, 1000]) doan(c, X, yz(z), X + W, yz(z), '#fff', 2.5, [14, 10]);
  const k = tg ? 1.5 : 1, px = (u) => X + u * W;
  // vùng sáng
  ca(c, px(.70) + 14 * song(0), yz(62), 50 * k, dem ? [.12, .22, .38] : [.25, .44, .65], 1, { kieu: 'dai', sang: 1.5, vay: song(.1, 9) * .6 }); [[.885, 40, 34], [.945, 100, 27], [.845, 128, 25]].forEach(([u, z, s], i) => ca(c, px(u) + 10 * song(.2 * i + .3), yz(z), s * k, dem ? [.34, .28, .18] : [.88, .63, .19], -1, { vay: song(.3 * i, 12) * .6 }));
  if (!tg) { doan(c, X, yz(91), X + W, yz(91), C.orange, 3); chu(c, ng('khoảng 90 m: ánh sáng còn 1%', 'about 90 m: 1% of the light is left'), X + 20, yz(91) + 36, { sz: 30, w: 600, color: '#FFD9AE', haloColor: dem ? 'rgba(4,14,44,.8)' : 'rgba(10,60,120,.75)' }); }
  // vùng chạng vạng
  const bac = dem ? [.40, .47, .55] : [.56, .64, .72]; sua(c, px(tg ? .37 : .30), yz(780) + 8 * song(.4), 32 * k, 'rgba(191,230,255,.9)', t, .8); ca(c, px(tg ? .25 : .13) + 12 * song(.6), yz(800), 42 * k, [.66, .12, .13], 1, { sang: 1.15, vay: song(.2, 9) * .5 });
  // đàn cá đèn lồng: con nào cũng đi từ tầng kia sang tầng đang ở, mỗi con một lúc nên luôn có con đang bơi
  const N = tg ? 13 : 11; for (let i = 0; i < N; i++) {
    const u = ((T / 12) + (i * 5 % N) / N) % 1, d = clamp(u / .28, 0, 1), e = d * d * (3 - 2 * d), sau = 470 + 330 * rn(i, 31), nong = 26 + 120 * rn(i, 32), z = dem ? lerp(sau, nong, e) : lerp(nong, sau, e), xx = px((tg ? .44 : .60) + (tg ? .45 : .30) * ((i * 7 % N) + .5) / N) + 12 * song(rn(i, 33)), a = Math.min(1, u / .05, (1 - u) / .05) * (ST.giam && d < 1 ? 0 : 1);
    if (!dem && z < 170 && !tg && e < .02) continue; caDen(c, xx, yz(z), (26 + 12 * rn(i, 34)) * k, i % 3 ? -1 : 1, { a, mau: bac, sang: dem || z > 300, vay: song(rn(i, 35), 12) * .6 });
  }
  if (!tg) { const ax = px(.955), y1 = yz(820), y2 = yz(120); muiTen(c, ax, dem ? y1 : y2 + 46, ax, dem ? y2 + 46 : y1, { w: 6, color: '#FFC94A', head: 26 }); nhieu(c, dem ? [ng('đêm', 'up at'), ng('bơi lên', 'night')] : [ng('ngày', 'down'), ng('lặn xuống', 'by day')], ax - 20, yz(330), 36, { sz: 30, w: 600, align: 'right', color: '#FFE9A8', haloColor: 'rgba(2,8,28,.7)' }); }
  // vùng tối
  canCau(c, px(.70) + 16 * song(.15), yz(3000), 62 * k, -1, t, song(0, 6) * .5); sua(c, px(.46), yz(2000) + 8 * song(.7), 28 * k, '#7FE8FF', t, .7); caDen(c, px(.90) + 14 * song(.5), yz(1700), 30 * k, 1, { mau: [.15, .20, .24], sang: true, vay: song(.4, 10) * .5 }); ca(c, px(.33) - 12 * song(.25), yz(3300), 26 * k, [.11, .10, .14], 1, { kieu: 'dai', sang: 1.6, vay: song(.6, 9) * .5 });
  c.restore();
  const V = [[ng('Vùng sáng', 'Sunlight zone'), dem ? '#DCEBFA' : C.navy, MY[0], '5%'], [ng('Vùng chạng vạng', 'Twilight zone'), '#fff', MY[1], '20%'], [ng('Vùng tối', 'Midnight zone'), '#fff', MY[2], '75%']];
  if (tg) { V.forEach(([s, m, y, p], i) => { lon(c, s, X + 24, y + 78, 70, m, i || dem ? { halo: true, haloColor: 'rgba(2,8,28,.6)' } : {}); lon(c, p, X + 24, y + 166, 84, '#FFD98E', { halo: true, haloColor: i || dem ? 'rgba(2,8,28,.6)' : 'rgba(6,40,92,.75)' }); }); lon(c, '200 m', X + W - 20, MY[1] - 16, 62, '#fff', { align: 'right', halo: true, haloColor: 'rgba(2,20,60,.7)' }); lon(c, vn(1000) + ' m', X + W - 20, MY[2] - 16, 62, '#fff', { align: 'right', halo: true, haloColor: 'rgba(2,8,28,.7)' }); return; }
  V.forEach(([s, m, y], i) => chu(c, s, X + 20, y + (i === 1 ? 78 : 44), { sz: 35, w: 700, color: m, halo: false }));
  if (!dem) doan(c, X, yz(300), X + W * .62, yz(300), '#FFE9A8', 2.5, [3, 5]);
  nhieu(c, dem ? ng(['ánh trăng quá yếu,', 'tảo không quang hợp được'], ['moonlight is too weak', 'for algae to photosynthesise']) : ng(['khoảng 300 m: giữa trưa', 'chỉ sáng bằng đêm trăng tròn'], ['about 300 m: noon here is only', 'as bright as a full-moon night']), X + 20, MY[1] + 118, 36, { sz: 30, w: 600, color: '#FFE9A8', haloColor: 'rgba(2,8,28,.7)' });
  nhieu(c, ng(['76% con vật gặp trong nước', 'có khả năng tự phát sáng'], ['76% of animals seen in the water', 'can make their own light']), X + 20, 880, 36, { sz: 30, w: 600, color: '#9BF6FF', haloColor: 'rgba(2,4,10,.7)' });
  for (const [z, s, dy] of [[0, '0', 10], [200, '200 m', 10], [1000, vn(1000) + ' m', 10], [4000, vn(4000) + ' m', 0]]) soTruc(c, s, X - 12, yz(z) + dy, { align: 'right', maxW: 130 });
  const P = [[ng('thể tích đại dương', 'of ocean volume'), ng(['Tảo quang hợp,', 'nuôi cả chuỗi thức ăn'], ['Algae make the food for', 'the whole food web'])], [ng('thể tích', 'of the volume'), ng(['Mắt to, thân bạc hoặc', 'đỏ để khó bị nhìn thấy'], ['Large eyes; silver or', 'red bodies, hard to see'])], [ng('thể tích', 'of the volume'), ng(['Sống nhờ thức ăn', 'rơi từ trên xuống'], ['Live on food that', 'sinks from above'])]];
  P.forEach(([a, b], i) => { const y = [256, 486, 766][i], w = V[i][3]; chu(c, w, 1074, y, { sz: 50, w: 700, color: C.ocean, halo: false }); chu(c, a, 1074 + (i ? 128 : 92), y - 2, { sz: 30, color: C.slate, halo: false, maxW: 1410 - 1074 - (i ? 128 : 92) }); nhieu(c, b, 1074, y + 46, 38, { sz: 30, w: 600, color: C.ink, halo: false, maxW: 336 }); });
  for (const z of [200, 1000]) doan(c, 1066, yz(z), 1404, yz(z), '#C9D6E4', 1.5);
}

/* ---------- 6. Nước càng đục, vùng sáng càng mỏng ---------- */
const N6 = [['giua', ng(['giữa', 'Biển Đông'], ['open', 'sea'])], ['bacbo', ng(['vịnh', 'Bắc Bộ'], ['Gulf of', 'Tonkin'])], ['balat', ng(['cửa', 'Ba Lạt'], ['Ba Lat', 'mouth'])], ['dinhan', ng(['cửa', 'Định An'], ['Dinh An', 'mouth'])]];
const so6 = (v) => vn(v, v < 5 ? 1 : 0);
/** Độ sâu của đĩa: đầu chu kỳ ở chỗ vừa khuất, kéo lên, thả xuống lại. */
const sauDia = (t, zs) => (ST.giam || t < 2 || t >= 8 ? zs : t < 3.6 ? zs * (1 - ep(t, 2, 3.6)) : zs * prog(t, 4, 8));
function cotNuoc(c, m, x, y0, w, H, t, dong, xs) {
  const n = NOI[m], ze = n.vs[0], zs = n.sd[0], K = Math.log(100) / ze, M = hexMang(n.mau.nam), g = c.createLinearGradient(0, y0, 0, y0 + H); for (let k = 0; k <= 40; k++) { const s = Math.exp(-K * (k / 40) ** 2 * 100) ** .55; g.addColorStop((k / 40) ** 2, css(M.map((v, i) => Math.min(1, v * 1.15) * s + [.01, .02, .05][i] * (1 - s)))); }
  c.fillStyle = g; c.fillRect(x, y0, w, H); const Y = (z) => y0 + H * z / 100, z = dong ? sauDia(t, zs) : zs, cx = x + w / 2, th = Math.exp(-2.1 * z / zs);
  doan(c, x - 4, Y(ze), x + w + 4, Y(ze), C.orange, 6); doan(c, cx, y0 - 22, cx, Y(z), '#E8EEF4', 2.5); diaSecchi(c, cx, Y(z), xs, Math.max(.3, th), [1, 1, 1]); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.8; c.setLineDash([5, 4]); c.beginPath(); c.ellipse(cx, Y(zs), xs, xs * .26, 0, 0, TAU); c.stroke(); c.setLineDash([]);
  return { Y, ze, zs };
}
const thang6 = (c, x, y, w, h) => { const g = c.createLinearGradient(x, 0, x + w, 0); THANG_VS.forEach((m, i) => g.addColorStop(i / 6, m)); rrect(c, x, y, w, h, h / 2); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(84,110,143,.55)'; c.lineWidth = 1.3; c.stroke(); };
export function canh6(c, t, dk) {
  nen(c); const tg = toiGian(), chon = dk.noi6, M = tg ? khung(40, 112, 820) : khung(40, 166, 690), n = NOI[chon], V = Math.round(n.vs[0]);
  dongChinh(c, { giua: ng('Giữa Biển Đông: khoảng 90 m. Ngoài cửa Định An: 7 m', 'Mid East Vietnam Sea: about 90 m. Off Dinh An mouth: 7 m'), bacbo: ng(`Giữa vịnh Bắc Bộ: vùng sáng dày khoảng ${V} m`, `Mid Gulf of Tonkin: a sunlit layer about ${V} m thick`), balat: ng(`Ngoài cửa Ba Lạt: vùng sáng chỉ dày khoảng ${V} m`, `Off Ba Lat mouth: a sunlit layer only about ${V} m thick`), dinhan: ng(`Ngoài cửa Định An: vùng sáng chỉ dày khoảng ${V} m`, `Off Dinh An mouth: a sunlit layer only about ${V} m thick`) }[chon]);
  nenBanDo(c, M, 'vs'); quanDao(c, M); const DX = { giua: [0, -1.15, 'center'], bacbo: [.35, -1.35, 'center'], balat: [-.55, .2, 'right'], dinhan: [-.5, .75, 'right'] };
  for (const [m] of N6) { const q = NOI[m], ch = m === chon, x = M.X(q.lo), y = M.Y(q.la); if (ch && !ST.giam) { const u = (t / 2.5) % 1; c.save(); c.globalAlpha = 1 - u; c.strokeStyle = C.orange; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 14 + 26 * u, 0, TAU); c.stroke(); c.restore(); } diem(c, x, y, ch); if (!tg || ch) { const [dx, dy, al] = DX[m], bien = m === 'giua' || m === 'bacbo'; chu(c, `${vn(q.vs[0], 0)} m`, M.X(q.lo + dx * (tg ? 1.3 : 1)), M.Y(q.la + dy * (tg ? 1.55 : 1)) + (tg ? 18 : 11), { sz: 33, szTG: 66, chinh: true, w: 700, align: al, color: bien ? '#fff' : NAU, haloColor: bien ? C.navy : '#fff' }); } }
  if (tg) {
    const x = 1072, w = 190, y0 = 262, H = 420, i = N6.findIndex(([m]) => m === chon), r = cotNuoc(c, chon, x, y0, w, H, t, true, 66); N6[i][1].forEach((s, k) => lon(c, s, 1135, 166 + k * 62 - (k ? 0 : 4), 60, C.navy, { align: 'center', maxW: 520 }));
    lon(c, '0', x - 16, y0 + 40, 60, C.slate, { align: 'right' }); lon(c, '100 m', x - 16, y0 + H, 60, C.slate, { align: 'right' });
    doan(c, 886, 772, 960, 772, C.orange, 12); lon(c, `1%: ${so6(r.ze)} m`, 980, 796, 66, NAU); diaSecchi(c, 923, 872, 40); lon(c, `Secchi: ${vn(r.zs, r.zs < 9.5 ? 1 : 0)} m`, 980, 894, 66, C.ocean, { maxW: 446 }); return;
  }
  const x0 = ng(204, 262), rong = 730 - x0; thang6(c, x0, 876, rong, 20); for (const v of [0, 20, 40, 60, 80, 100]) { const X = x0 + rong * v / 110; doan(c, X, 896, X, 902, C.slate, 2); soTruc(c, String(v), X, 932, { align: 'center' }); } chu(c, ng('Dày (m)', 'Thickness (m)'), 40, 898, { sz: 30, w: 600, color: C.navy, halo: false });
  the(c, 752, 166, 648, 670); N6.forEach(([m, ten], i) => {
    const x = 864 + i * 136, y0 = 292, H = 420, ch = m === chon; if (ch) { rrect(c, x - 20, 178, 138, 594, 12); c.fillStyle = '#FFF1E0'; c.fill(); c.strokeStyle = C.orange; c.lineWidth = 2.5; c.stroke(); }
    const r = cotNuoc(c, m, x, y0, 98, H, t, ch, 34); nhieu(c, ten, x + 49, 218, 34, { sz: 30, w: 600, align: 'center', color: ch ? NAU : C.ink, halo: false, maxW: 138 });
    const yy = r.Y(r.ze); chu(c, `${so6(r.ze)} m`, x + 49, yy > y0 + H - 50 ? yy - 14 : yy + 38, { sz: 31, w: 700, align: 'center', color: '#FFC98A', haloColor: 'rgba(8,16,28,.75)' }); chu(c, `${vn(r.zs, r.zs < 9.5 ? 1 : 0)} m`, x + 49, 754, { sz: 32, w: 700, align: 'center', color: C.ocean, halo: false });
  });
  for (const v of [0, 50, 100]) soTruc(c, v ? `${v} m` : '0', 836, 292 + 4.2 * v + 10, { align: 'right', maxW: 78 });
  doan(c, 768, 804, 802, 804, C.orange, 6); chu(c, ng('còn 1% ánh sáng', '1% of light left'), 812, 815, { sz: 30, w: 600, halo: false }); diaSecchi(c, 1112, 804, 24); chu(c, ng('đĩa vừa khuất', 'disk vanishes'), 1146, 815, { sz: 30, w: 600, halo: false });
  hopKet(c, ng(['Đĩa Secchi khuất ở 20 m', 'thì vùng sáng dày khoảng 60 m'], ['If the Secchi disk vanishes at 20 m,', 'the sunlit layer is about 60 m thick']), 752, 850, 648, 92, { sz: 36, lh: 40 });
}

/* ---------- 7. Vì sao biển xanh? ---------- */
const LOP7 = { c10: [.1, ng('cốc 10 cm', '10 cm glass')], m1: [1, '1 m'], m5: [5, '5 m'], m20: [20, '20 m'] }, MAU7 = Object.fromEntries(Object.entries(LOP7).map(([k, [z]]) => [k, css(mauLop(z, .93))]));
const TIA = [[680, '#FF5A3C', ng('đỏ', 'red')], [600, '#FF9A3C', ng('cam', 'orange')], [580, '#FFD23C', ng('vàng', 'yellow')], [550, '#4FD36B', ng('lục', 'green')], [450, '#5FA8FF', ng('lam', 'blue')], [400, '#A98BFF', ng('tím', 'violet')]];
const phanGon = (v) => vn(v, 0) + '%';
function bienSau(c, P, m, t) {
  const k = P.h / 540, X = (x) => P.x + (x - 40) * P.w / 700, Y = (d) => m + d * k; c.fillStyle = sac(c, P.y, m, '#B8DEF5', '#EBF7FC'); c.fillRect(P.x, P.y, P.w, m - P.y); c.fillStyle = sac(c, m, P.y + P.h, '#0F5CAD', '#07407F', '#031537'); c.fillRect(P.x, m, P.w, P.y + P.h - m); doan(c, P.x, m, P.x + P.w, m, '#fff', 3); matTroi(c, X(104), P.y + 42 * k, 25 * k, t);
  const o = { t, n: 1, w: 4.5 * k, A: 5 * k, bl: 26 * k }, di = (ds, mau, q = {}) => tiaSong(c, ds.map(([x, d]) => [X(x), Y(d)]), mau, { ...o, ...q }), R = TIA[0][1], G = TIA[3][1], B = '#6FB8FF';
  for (const [x, l] of [[170, 70], [300, 105], [420, 60]]) { di([[x - 52, -74], [x, 0], [x + l * .45, l]], R); biGiu(c, X(x + l * .45 + 9), Y(l + 17), 13 * k, R); }
  di([[228, -74], [262, 0], [330, 230]], G); biGiu(c, X(335), Y(248), 13 * k, G);
  di([[60, 14], [95, 340]], B, { w: 4 * k }); di([[500, -74], [520, 0], [560, 240], [606, 350]], B, { w: 4 * k });
  di([[200, -74], [232, 0], [300, 318], [352, 346], [560, 0], [604, -60]], B, { w: 5.5 * k }); di([[350, -74], [384, 0], [430, 200], [478, 214], [590, 0], [626, -58]], B, { w: 5.5 * k });
  for (const [x, d] of [[326, 335], [455, 210]]) { const u = ST.giam ? .5 : (t / 2 + x / 97) % 1; c.save(); c.globalAlpha = .8 * (1 - u); c.strokeStyle = '#CFE7FF'; c.lineWidth = 3; c.beginPath(); c.arc(X(x), Y(d), (8 + 26 * u) * k, 0, TAU); c.stroke(); c.restore(); oval(c, X(x), Y(d), 7 * k, 7 * k, '#CFE7FF'); }
  mat(c, X(672), P.y + 34 * k, 21 * k);
}
function lopNuoc(c, P, key, t) {
  const [z] = LOP7[key], k = P.h / 540, hv = { c10: 46, m1: 110, m5: 210, m20: 312 }[key] * k, yt = P.y + 54 * k, y0 = P.y + 84 * k, y1 = y0 + hv, yb = P.y + P.h - 88 * k, bw = P.w / 8.1, ms = mauLop(z, .93);
  c.fillStyle = '#26364D'; c.fillRect(P.x, P.y, P.w, P.h); const w0 = 30 * k;
  rrect(c, P.x + 24, y0, P.w - 48, hv, 8); c.fillStyle = css(ms.map((v) => v * .62 + .12), .55); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.5; c.stroke();
  TIA.forEach(([w, m], i) => {
    const a = hapThu(w), x = P.x + bw * (i + 1.1), r = (d) => Math.exp(-a * z * d); c.fillStyle = m; c.beginPath(); c.moveTo(x - w0 / 2, yt); c.lineTo(x - w0 / 2, y0); for (let q = 0; q <= 20; q++) c.lineTo(x - Math.max(.6, w0 / 2 * r(q / 20)), lerp(y0, y1, q / 20)); const e = Math.max(.6, w0 / 2 * r(1)); c.lineTo(x - e, yb); c.lineTo(x + e, yb); for (let q = 20; q >= 0; q--) c.lineTo(x + Math.max(.6, w0 / 2 * r(q / 20)), lerp(y0, y1, q / 20)); c.lineTo(x + w0 / 2, yt); c.closePath(); c.globalAlpha = .9; c.fill(); c.globalAlpha = 1;
    if (!ST.giam) for (let q = 0; q < 5; q++) { const u = (t / 2 + q / 5 + i * .13) % 1, y = lerp(yt, yb, u), d = clamp((y - y0) / hv, 0, 1), rr = 5 * k * Math.sqrt(r(d)); if (rr > .8) oval(c, x, y, rr, rr * 1.6, '#fff'); }
  });
  c.fillStyle = '#fff'; c.fillRect(P.x, P.y, P.w, yt - P.y); c.fillStyle = css(ms); c.fillRect(P.x, yb, P.w, P.y + P.h - yb); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(P.x, yb); c.lineTo(P.x + P.w, yb); c.stroke(); return { y0, y1, yb, bw, z };
}
export function canh7(c, t, dk) {
  nen(c); const tg = toiGian(), L = dk.lop7, sau = L === 'sau', P = tg ? { x: 40, y: 112, w: 800, h: 600 } : { x: 40, y: 166, w: 700, h: 540 }, mBD = NOI.giua.mau.nam, toi = L === 'm20';
  dongChinh(c, { sau: ng('Nước giữ ánh sáng đỏ và trả lại ánh sáng lam', 'Water keeps the red light and sends back the blue'), c10: ng('Cốc nước 10 cm: không màu', 'A 10 cm glass of water: no colour'), m1: ng('Lớp nước 1 m: gần như không màu', 'A layer 1 m thick: almost no colour'), m5: ng('Lớp nước 5 m: xanh nhạt', 'A layer 5 m thick: pale blue'), m20: ng('Lớp nước 20 m: xanh lam', 'A layer 20 m thick: blue') }[L]);
  c.save(); rrect(c, P.x, P.y, P.w, P.h, 12); c.clip(); let r = null; if (sau) bienSau(c, P, P.y + 100 * P.h / 540, t); else r = lopNuoc(c, P, L, t); c.restore();
  if (sau) chu(c, ng('đỏ bị giữ lại ở trên, lam tán xạ quay lên', 'red is kept near the top, blue is scattered back up'), P.x + P.w / 2, P.y + P.h - 22, { sz: 30, w: 600, align: 'center', color: '#fff', haloColor: 'rgba(4,20,50,.7)', maxW: P.w - 30 });
  else { const q = [0, 4].map((i) => 100 * Math.exp(-hapThu(TIA[i][0]) * r.z)); chu(c, q[0] < .5 ? ng(`${tg ? 'đỏ hết' : 'đỏ gần như hết'}, lam còn ${phanGon(q[1])}`, tg ? `no red, blue ${phanGon(q[1])}` : `almost no red, ${phanGon(q[1])} of blue left`) : ng(`đỏ còn ${phanGon(q[0])}, lam còn ${phanGon(q[1])}`, tg ? `red ${phanGon(q[0])}, blue ${phanGon(q[1])}` : `${phanGon(q[0])} of red, ${phanGon(q[1])} of blue left`), P.x + P.w / 2, P.y + P.h - (tg ? 26 : 30), { sz: 34, szTG: 62, chinh: true, w: 700, align: 'center', color: toi ? '#fff' : C.ink, halo: false, maxW: P.w - 30 }); if (!tg) { chu(c, ng('ánh sáng trắng, đủ mọi màu', 'white light: every colour'), P.x + P.w / 2, P.y + 38, { sz: 30, w: 600, align: 'center', color: C.ink, halo: false }); chu(c, `${LOP7[L][1].replace(/^.*?(\d.*)$/, '$1').replace(' glass', '')}`, P.x + P.w - 38, (r.y0 + r.y1) / 2 + 11, { sz: 32, w: 700, align: 'right', color: '#fff', haloColor: 'rgba(20,30,46,.8)' }); } }
  if (tg) {
    for (const [y, m, a, b, d] of [[172, '#A82B0C', ng('hấp thụ:', 'absorption:'), ng('đỏ gấp', 'red'), ng('50 lần', '50 times')], [478, C.ocean, ng('tán xạ:', 'scattering:'), ng('lam gấp', 'blue'), ng('6 lần', '6 times')]]) { lon(c, a, 876, y, 62, m, { maxW: 540 }); lon(c, b, 876, y + 78, 66, m); lon(c, d, 876, y + 178, 86, m); }
    rrect(c, 40, 738, 1360, 194, 14); c.fillStyle = sau ? mBD : MAU7[L]; c.fill(); c.strokeStyle = C.orange; c.lineWidth = 5; c.stroke(); lon(c, sau ? ng('giữa Biển Đông', 'mid East Vietnam Sea') : LOP7[L][1], 720, 862, 84, sau || toi ? '#fff' : C.navy, { align: 'center' }); return;
  }
  // hấp thụ và tán xạ theo bước sóng, trục đứng lôgarit
  const p = { x0: 872, x1: 1384, y0: 214, y1: 490 }, x = (w) => p.x0 + (p.x1 - p.x0) * (w - 400) / 300, y = (v) => p.y1 - (p.y1 - p.y0) * (Math.log10(v) + 3.55) / 3.65; chu(c, ng('Trong mỗi mét nước (1/m)', 'In each metre of water (1/m)'), 1100, 196, { sz: 31, w: 700, align: 'center', halo: false });
  c.fillStyle = '#fff'; c.fillRect(p.x0, p.y0, p.x1 - p.x0, p.y1 - p.y0); for (let w = 400; w < 700; w += 5) { c.fillStyle = css(mauSong(w)); c.fillRect(x(w), p.y1 - 14, x(w + 5) - x(w) + .8, 14); } c.strokeStyle = '#DDE6F0'; c.lineWidth = 1.5; c.beginPath(); for (const v of [.001, .01, .1, 1]) { c.moveTo(p.x0, y(v)); c.lineTo(p.x1, y(v)); } for (const w of [500, 600]) { c.moveTo(x(w), p.y0); c.lineTo(x(w), p.y1); } c.stroke();
  for (const w of [450, 680]) doan(c, x(w), p.y0, x(w), p.y1, w === 450 ? 'rgba(30,107,255,.55)' : 'rgba(217,50,20,.55)', 3, [7, 6]);
  for (const [f, m] of [[hapThu, '#C2330F'], [tanXa, C.ocean]]) { c.strokeStyle = m; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); for (let w = 400; w <= 700; w += 5) c.lineTo(x(w), y(f(w))); c.stroke(); for (const w of [450, 680]) { oval(c, x(w), y(f(w)), 10, 10, '#fff'); oval(c, x(w), y(f(w)), 7, 7, m); } }
  c.strokeStyle = C.slate; c.lineWidth = 2.5; c.beginPath(); c.moveTo(p.x0, p.y0); c.lineTo(p.x0, p.y1); c.lineTo(p.x1, p.y1); c.stroke(); for (const v of [.001, .01, .1, 1]) soTruc(c, v === 1 ? '1' : vn(v, v === .1 ? 1 : v === .01 ? 2 : 3), p.x0 - 12, y(v) + 10, { align: 'right' }); for (const w of [400, 500, 600, 700]) soTruc(c, String(w), Math.min(x(w), p.x1 - 12), p.y1 + 36, { align: 'center' });
  soTruc(c, ng('bước sóng (nm)', 'wavelength (nm)'), 1128, p.y1 + 74, { align: 'center' }); chu(c, ng('hấp thụ', 'absorption'), x(505), y(.16), { sz: 31, w: 700, align: 'center', color: '#C2330F' }); chu(c, ng('tán xạ', 'scattering'), x(590), y(.0026), { sz: 31, w: 700, align: 'center', color: C.ocean });
  chu(c, ng('Hấp thụ: đỏ gấp 50 lần lam', 'Absorption: red 50 times blue'), 1100, 616, { sz: 36, w: 700, align: 'center', color: '#A82B0C', halo: false, maxW: 620 }); chu(c, ng('Tán xạ: lam gấp 6 lần đỏ', 'Scattering: blue 6 times red'), 1100, 672, { sz: 36, w: 700, align: 'center', color: C.ocean, halo: false, maxW: 620 });
  the(c, 40, 722, 1360, 216); chu(c, ng('Nhìn qua lớp nước dày:', 'Looking through a layer of:'), 68, 764, { sz: 31, w: 700, color: C.ocean, halo: false }); chu(c, ng('Biển trả ánh sáng lên:', 'The sea sends back:'), 1178, 764, { sz: 31, w: 700, align: 'center', color: C.ocean, halo: false });
  const o = (x0, w, mau, ten, ch) => { rrect(c, x0, 784, w, 98, 10); c.fillStyle = mau; c.fill(); c.strokeStyle = ch ? C.orange : '#B9C8D8'; c.lineWidth = ch ? 7 : 2; c.stroke(); chu(c, ten, x0 + w / 2, 920, { sz: 30, w: ch ? 700 : 600, align: 'center', color: ch ? NAU : C.ink, halo: false, maxW: w + 20 }); };
  Object.entries(LOP7).forEach(([k, [, ten]], i) => o(70 + i * 222, 194, MAU7[k], ten, k === L)); o(984, 388, mBD, ng('giữa Biển Đông, đo từ vệ tinh', 'East Vietnam Sea, satellite'), sau);
}

/* ---------- 8. Phù du và phù sa đổi màu nước biển ---------- */
const N8 = { A: ['giua', ng('Cụm Song Tử, quần đảo Trường Sa (Việt Nam)', 'Song Tu, Truong Sa Archipelago (Vietnam)')], B: ['balat', ng('Cửa Ba Lạt nhìn từ vệ tinh', 'Ba Lat river mouth from space')], C: ['dinhan', ng('Cửa Định An nhìn từ vệ tinh', 'Dinh An river mouth from space')] };
const SA = ng('phù sa', 'silt'), LOANG = ng('phù du, phù sa loãng', 'plankton, thin silt'), KHOI = ng('nước ngoài khơi', 'offshore water'), CHU8 = { A: [[.765, .30, ng('nước sâu: lam thẫm', 'deep water: dark blue'), '#0A1E50'], [.36, .93, ng('nền san hô nông: xanh ngọc', 'shallow coral: turquoise'), '#0A3A66']], B: [[.455, .70, SA, '#4A3A10'], [.74, .22, LOANG, '#123A22'], [.78, .90, KHOI, '#10182E']], C: [[.17, .44, SA, '#6A4A18'], [.62, .30, LOANG, '#1B4A3C'], [.74, .90, KHOI, '#14243A']] };
/** Nội suy bậc ba đơn điệu qua các kênh đo. */
function noiPho(p) { const n = KENH.length, h = [], s = [], m = []; for (let i = 0; i < n - 1; i++) { h.push(KENH[i + 1] - KENH[i]); s.push((p[i + 1] - p[i]) / h[i]); } m.push(s[0]); for (let i = 1; i < n - 1; i++) m.push(s[i - 1] * s[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / s[i - 1] + (h[i] + 2 * h[i - 1]) / s[i])); m.push(s[n - 2]); return (w) => { let i = 0; while (i < n - 2 && w > KENH[i + 1]) i++; const u = (w - KENH[i]) / h[i], v = 1 - u; return p[i] * (1 + 2 * u) * v * v + h[i] * m[i] * u * v * v + p[i + 1] * u * u * (3 - 2 * u) - h[i] * m[i + 1] * u * u * v; }; }
export function canh8(c, t, dk) {
  nen(c); const tg = toiGian(), ch = dk.noi8, mua = dk.mua8, M = tg ? khung(40, 112, 820) : khung(40, 166, 690);
  dongChinh(c, { nam: ng('Màu thật của nước, đã bỏ mây và ánh trời phản chiếu', 'The true colour of the water, without clouds or reflected sky'), dong: ng('Mùa đông: dải nước đục ven bờ lan rộng', 'Winter: the band of cloudy coastal water spreads out'), he: ng('Mùa hè: dải nước đục ven bờ co lại', 'Summer: the band of cloudy coastal water shrinks') }[mua]);
  nenBanDo(c, M, mua);
  // vệ tinh quét dọc theo quỹ đạo từ bắc xuống nam
  if (!ST.giam) { const u = prog(t, 1, 9), a = Math.min(1, u * 10, (1 - u) * 10); if (a > 0 && u < 1) { c.save(); rrect(c, M.x, M.y, M.w, M.h, 10); c.clip(); c.globalAlpha = a; const y = lerp(M.y - 20, M.y + M.h + 20, u), x = lerp(M.x + M.w * .66, M.x + M.w * .46, u), b = M.w * .3; c.translate(x, y); c.rotate(.14); const g = c.createLinearGradient(0, -90, 0, 8); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.34)'); c.fillStyle = g; c.fillRect(-b, -90, 2 * b, 98); doan(c, -b, 8, b, 8, 'rgba(255,255,255,.9)', 2.5); c.fillStyle = '#E8EEF5'; c.strokeStyle = '#1B2B44'; c.lineWidth = 2; rrect(c, -14, -16, 28, 30, 4); c.fill(); c.stroke(); for (const s of [-1, 1]) { rrect(c, s > 0 ? 18 : -56, -9, 38, 16, 2); c.fillStyle = '#2B5FA8'; c.fill(); c.stroke(); } c.restore(); } }
  quanDao(c, M); if (!tg) bienDong(c, M);
  for (const k of ['A', 'B', 'C']) { const q = NOI[N8[k][0]]; diem(c, M.X(q.lo), M.Y(q.la), k === ch, k); }
  if (tg) { ['A', 'B', 'C'].forEach((k, i) => { const y = 112 + i * 277, x = 888, w = 512, h = 266; c.save(); rrect(c, x, y, w, h, 10); c.clip(); danAnh(c, 's2' + k, x, y - 15, w, 297); c.restore(); rrect(c, x, y, w, h, 10); c.strokeStyle = k === ch ? C.orange : '#9FB2C8'; c.lineWidth = k === ch ? 10 : 2; c.stroke(); diem(c, x + 58, y + 58, k === ch, k); }); return; }
  chu(c, { nam: ng('Cả năm, 2/2023–1/2024', 'Whole year, Feb 2023–Jan 2024'), dong: ng('Mùa đông: tháng 12, 1, 2', 'Winter: December to February'), he: ng('Mùa hè: tháng 6, 7, 8', 'Summer: June to August') }[mua], 40, 894, { sz: 31, w: 700, color: C.ocean, halo: false });
  chu(c, ng('Ngoài khơi lam thẫm, ven bờ lục, cửa sông vàng', 'Offshore blue, coast green, river mouths yellow'), 40, 934, { sz: 30, w: 600, color: C.ink, halo: false, maxW: 690 });
  const I = { x: 752, y: 206, w: 648, h: 376 }; chu(c, N8[ch][1], I.x + I.w / 2, 194, { sz: 31, w: 700, align: 'center', halo: false, maxW: I.w }); danAnh(c, 's2' + ch, I.x, I.y, I.w, I.h); for (const [u, v, s, m] of CHU8[ch]) chu(c, s, I.x + Math.min(u * I.w, I.w - 16 - rongChu(c, s, 30, 700) / 2), I.y + v * I.h, { sz: 30, w: 700, align: 'center', color: '#fff', haloColor: m });
  const p = { x0: 850, x1: 1386, y0: 642, y1: 858 }, x = (w) => p.x0 + (p.x1 - p.x0) * (w - 400) / 309, y = (v) => p.y1 - (p.y1 - p.y0) * v / 7.6; chu(c, ng('Phần ánh sáng nước trả lại', 'Share of light the water sends back'), 1118, 626, { sz: 31, w: 700, align: 'center', halo: false, maxW: 560 });
  c.fillStyle = '#fff'; c.fillRect(p.x0, p.y0, p.x1 - p.x0, p.y1 - p.y0); for (let w = 400; w < 709; w += 5) { c.fillStyle = css(mauSong(Math.min(w, 690))); c.fillRect(x(w), p.y1 - 8, Math.min(x(w + 5), p.x1) - x(w) + .8, 8); } c.strokeStyle = '#DDE6F0'; c.lineWidth = 1.5; c.beginPath(); for (const v of [2, 4, 6]) { c.moveTo(p.x0, y(v)); c.lineTo(p.x1, y(v)); } for (const w of [500, 600, 700]) { c.moveTo(x(w), p.y0); c.lineTo(x(w), p.y1); } c.stroke(); c.strokeStyle = C.slate; c.lineWidth = 2.5; c.beginPath(); c.moveTo(p.x0, p.y0); c.lineTo(p.x0, p.y1); c.lineTo(p.x1, p.y1); c.stroke();
  const NET = { A: C.ocean, B: '#1E6B5A', C: '#8A6A12' }, CHO = { A: 418, B: 530, C: 622 };
  for (const k of ['A', 'B', 'C'].sort((a, b) => (a === ch) - (b === ch))) { const f = noiPho(NOI[N8[k][0]].pho[mua]), on = k === ch; c.save(); c.globalAlpha = on ? 1 : .45; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = NET[k]; c.lineWidth = on ? 10 : 5; c.beginPath(); for (let w = 400; w <= 708; w += 4) c.lineTo(x(w), y(Math.max(0, f(w)))); c.stroke(); if (on) { c.strokeStyle = NOI[N8[k][0]].mau[mua]; c.lineWidth = 5; c.stroke(); } c.restore(); chu(c, k, x(CHO[k]), y(Math.max(0, f(CHO[k]))) - (k === 'B' ? 14 : 16), { sz: 34, w: 700, align: 'center', color: NET[k], a: on ? 1 : .75 }); }
  for (const v of [0, 2, 4, 6]) soTruc(c, v ? v + '%' : '0', p.x0 - 12, y(v) + 10, { align: 'right' }); for (const w of [400, 500, 600, 700]) soTruc(c, String(w), x(w), p.y1 + 36, { align: 'center' }); soTruc(c, ng('bước sóng (nm)', 'wavelength (nm)'), 1118, p.y1 + 76, { align: 'center' });
}
