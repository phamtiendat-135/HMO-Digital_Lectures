// Cảnh 5–8: xếp tầng ở Đại Tây Dương → băng chuyền đại dương → chậm hơn nghìn lần → nước sâu vào Biển Đông.
import { W, TOP, SRC_Y, C, TAU, F, ST, ng, vn, clamp, lerp, prog, ease, ep, rn, dayDu, toiGian, coChu, rrect, oval, sac, chu, rongChu, dongChu, nhanHop, nhanDao, chuThich, muiTen, muiTenKhoi, duongCong, matBien, vienNuoc, troi, may, dayCat, vetHat, tron } from './ve-chung.js';
import { noiSuyBang, dayDTD, tangNuoc, VI_DO_TG, TOC_DO } from './vat-ly.js';
import { DAY_DTD, DAY_LUZON, THE_GIOI } from './du-lieu.js';
import { SAU, MAT, NOI_CHIM, NOI_TROI } from './bang-chuyen.js';
import { PARACEL, SPRATLY } from '../van-chuyen-ekman/bando-du-lieu.js';
import { LAND } from '../van-chuyen-ekman/duong-bo.js';
import { mayDo } from './canh-1-4.js';

const troiQua = (t) => (ST.giam ? 0 : t);
/** Đường đáy làm trơn (trung bình Gauss) từ hàm độ sâu, để đáy thoải mà vẫn qua đúng số đo ở tỉ lệ hình. */
const tronDay = (f, b) => (x) => { let s = 0, w = 0; for (let k = -3; k <= 3; k++) { const g = Math.exp(-k * k / 3); s += g * f(x + k * b); w += g; } return s / w; };

/* ================= Cảnh 5: nước chìm xếp tầng ================= */
const LA0 = -76.5, LA1 = 69, X5a = 96, X5b = 1360, Y5 = 226, PX5 = 0.1125;
const xLa = (la) => lerp(X5a, X5b, (la - LA0) / (LA1 - LA0)), laX = (x) => LA0 + (LA1 - LA0) * (x - X5a) / (X5b - X5a), yZ5 = (z) => Y5 + z * PX5;
const dayTron = tronDay(dayDTD, 0.9);
/** Đường đáy biển và hai bờ băng (px). */
function yDay5(x) {
  if (x < X5a) return lerp(yZ5(dayTron(LA0)), 150, ease((X5a - x) / 74)); if (x > X5b) return lerp(yZ5(dayTron(LA1)), 164, ease((x - X5b) / 62));
  return yZ5(dayTron(laX(x)));
}
/** Các khối nước: màu, chiều đi (1 = về bắc), vĩ độ đầu nguồn và cuối, giây bắt đầu và kết thúc lan. */
const KN5 = {
  sau: { mau: ['#4F9AD8', '#2B6FBC'], chieu: -1, tu: 67, den: -66, t0: 2, t1: 11 },
  day: { mau: ['#23408F', '#151C55'], chieu: 1, tu: -75.5, den: 47, t0: 6.5, t1: 15 },
  tg: { mau: ['#46B9A6', '#25958A'], chieu: 1, tu: -62, den: 24, t0: 11, t1: 17.5 },
};
/** Mặt trên, mặt dưới của khối nước n ở vĩ độ la khi đầu dòng đã tới vĩ độ f; null nếu chưa tới. */
function lop5(n, la, f) {
  const k = KN5[n], q = (f - la) * k.chieu; if (q <= 0) return null;
  if ((la - k.tu) * k.chieu < 0) return null;
  let [a, b] = tangNuoc(la)[n]; if (b - a < 1) return null;
  const m = Math.sqrt(1 - (1 - Math.min(1, q / 13)) ** 2), giua = n === 'day' ? b : (a + b) / 2;   // đầu dòng tròn mềm
  a = giua + (a - giua) * m; b = giua + (b - giua) * m;
  return [a, b];
}
export function canh5(c, t) {
  const tt = t - 70, tr = troiQua(tt), yMat = matBien(Y5, tr, 5);
  troi(c, 0, TOP, W, Y5 + 20, ['#BFE3F6', '#E2F3FB', '#F3F9FC']); may(c, 420, 128, 0.6); may(c, 1010, 120, 0.7);
  c.beginPath(); c.moveTo(0, SRC_Y); duongCong(c, 0, W, yMat, 30, true); c.lineTo(W, SRC_Y); c.closePath(); c.fillStyle = sac(c, Y5, 910, '#A8E0EA', [0.12, '#93D2E6'], [0.35, '#84C4E0'], [1, '#6FAFD6']); c.fill();
  // ba khối nước lan dần
  for (const n of ['sau', 'day', 'tg']) {
    const k = KN5[n], u = prog(tt, k.t0, k.t1); if (u <= 0) continue;
    const f = lerp(k.tu, k.den + k.chieu * 4, u), P = [];
    for (let la = Math.min(k.tu, k.den) - 4; la <= Math.max(k.tu, k.den) + 4; la += 0.75) { const l = lop5(n, la, f); if (l) P.push([xLa(la), yZ5(l[0]), yZ5(l[1])]); }
    if (P.length < 3) continue;
    c.save(); c.beginPath(); c.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length; i++) c.quadraticCurveTo(P[i - 1][0], P[i - 1][1], (P[i - 1][0] + P[i][0]) / 2, (P[i - 1][1] + P[i][1]) / 2);
    c.lineTo(P.at(-1)[0], P.at(-1)[1]); c.lineTo(P.at(-1)[0], P.at(-1)[2] + (n === 'day' ? 30 : 0));
    for (let i = P.length - 1; i > 0; i--) c.quadraticCurveTo(P[i][0], P[i][2] + (n === 'day' ? 30 : 0), (P[i - 1][0] + P[i][0]) / 2, (P[i - 1][2] + P[i][2]) / 2 + (n === 'day' ? 30 : 0));
    c.lineTo(P[0][0], P[0][2] + (n === 'day' ? 30 : 0)); c.closePath();
    const y0 = Math.min(...P.map((p) => p[1])), y1 = Math.max(...P.map((p) => p[2]));
    c.fillStyle = sac(c, y0, y1, ...k.mau); c.shadowColor = k.mau[0]; c.shadowBlur = 16; c.fill(); c.restore();
    // hạt nước đi theo lớp
    const span = Math.abs(k.den - k.tu), N = n === 'tg' ? 26 : 54, v = n === 'tg' ? 5 : 6.5;
    for (let i = 0; i < N; i++) {
      const la = k.tu + k.chieu * ((rn(i, 11) * span + tr * v) % span), l = lop5(n, la, f), l2 = lop5(n, la - k.chieu * 1.6, f); if (!l || !l2 || (l[1] - l[0]) * PX5 < 14) continue;
      const e = 0.16 + 0.68 * rn(i, 12), x = xLa(la), y = yZ5(lerp(l[0], l[1], e)), x2 = xLa(la - k.chieu * 1.6), y2 = yZ5(lerp(l2[0], l2[1], e));
      vetHat(c, x, y, x - x2, y - y2, 'rgba(255,255,255,.82)', 2.8);
    }
  }
  vienNuoc(c, 0, W, yMat, true);
  dayCat(c, 0, W, yDay5, SRC_Y, 0.7);
  // hai đầu: băng Nam Cực và Greenland
  for (const [a, b, dau] of [[0, 84, 1], [1378, W, -1]]) {
    c.beginPath(); c.moveTo(a, yDay5(a) + 6); for (let x = a; x <= b; x += 6) c.lineTo(x, Math.min(yDay5(x), Y5 + 44) - 34 * Math.sin(Math.min(1, (dau > 0 ? b - x : x - a) / 46) * Math.PI / 2) - 2); c.lineTo(b, yDay5(b) + 6); for (let x = b; x >= a; x -= 6) c.lineTo(x, Math.min(yDay5(x) + 6, Y5 + 50)); c.closePath();
    c.fillStyle = sac(c, 110, Y5 + 40, '#FFFFFF', '#DDF0FA', '#B5DCEF'); c.fill(); c.strokeStyle = '#8FBFD9'; c.lineWidth = 2.5; c.stroke();
  }
  // nước mặt lạnh đi rồi chìm ở hai đầu
  const aC = ep(tt, 0.8, 2);
  for (const la of [59.5, 63]) muiTenKhoi(c, xLa(la), Y5 + 12, xLa(la) - 6, Y5 + 12 + 92 * aC, ['#CFE6F6', '#1F5FA8'], { w: 14, head: 34, a: aC });
  muiTenKhoi(c, xLa(-73.6), Y5 + 34, xLa(-70.6), Y5 + 34 + 150 * ep(tt, 5.4, 6.6), ['#CFE6F6', '#1A2A72'], { w: 14, head: 34, a: ep(tt, 5.4, 6.4) });
  // xích đạo, trục độ sâu
  c.save(); c.setLineDash([12, 10]); c.strokeStyle = 'rgba(15,30,58,.55)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(xLa(0), 178); c.lineTo(xLa(0), yDay5(xLa(0))); c.stroke(); c.restore();
  if (dayDu()) {
    chu(c, ng('xích đạo', 'equator'), xLa(0), 168, { sz: 32, w: 600, align: 'center', color: C.navy });
    chu(c, ng('NAM', 'SOUTH'), 190, 168, { sz: 32, w: 700, color: C.slate }); chu(c, ng('BẮC', 'NORTH'), 1268, 168, { sz: 32, w: 700, color: C.slate, align: 'right' });
    chu(c, ng('Nam Cực', 'Antarctica'), 14, 122, { sz: 32, w: 700, color: C.navy }); chu(c, 'Greenland', W - 14, 122, { sz: 32, w: 700, color: C.navy, align: 'right' });
    for (const z of [2, 4]) { c.strokeStyle = '#7A4E2A'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, yZ5(z * 1000)); c.lineTo(16, yZ5(z * 1000)); c.stroke(); chu(c, z + ' km', 22, yZ5(z * 1000) + 11, { sz: 30, w: 600, color: '#5C3A1C', haloColor: '#FBE9CC' }); }
  }
  // chiều đi của từng khối: mũi tên cạnh nhãn
  for (const [la, z, d, a, m] of [[9.5, 960, 1, ep(tt, 15.5, 16.5), '#0C6A60'], [-22, 2560, -1, ep(tt, 7.6, 8.6), '#134488'], [-57, 3760, 1, ep(tt, 11.5, 12.5), '#0D1348']]) muiTenKhoi(c, xLa(la) - 34 * d, yZ5(z), xLa(la) + 34 * d, yZ5(z), ['#E8F4FF', m], { w: 15, head: 36, a });
  // nhãn đặt giữa vĩ độ la, nhưng luôn cách mũi tên (tâm ở vĩ độ laM, dài 68) ít nhất 12 px dù chữ dài hay ngắn
  const nh = (s, sTG, la, laM, z, a, mau) => {
    const chuNhan = toiGian() ? sTG : s, nua = rongChu(c, chuNhan, toiGian() ? 60 : 34, 700) / 2 + 10, cach = 34 + 12 + nua;
    nhanHop(c, chuNhan, la > laM ? Math.max(xLa(la), xLa(laM) + cach) : Math.min(xLa(la), xLa(laM) - cach), yZ5(z) + 12, { chinh: true, sz: 34, szTG: 60, w: 700, align: 'center', a, color: mau });
  };
  nh(ng('Nước trung gian Nam Cực', 'Antarctic Intermediate Water'), ng('nước trung gian', 'intermediate'), -22, 9.5, 1000, ep(tt, 15, 16), '#0C6A60');
  nh(ng('Nước sâu Bắc Đại Tây Dương', 'North Atlantic Deep Water'), ng('nước sâu', 'deep water'), 14, -22, 2560, ep(tt, 7, 8), '#1B5298');
  nh(ng('Nước đáy Nam Cực', 'Antarctic Bottom Water'), ng('nước đáy', 'bottom water'), -30, -57, 4030, ep(tt, 11.5, 12.5), '#1B2470');
  chuThich(c, ng('Nặng nhất nằm sát đáy, nhẹ hơn nằm trên', 'The heaviest lies on the bottom, lighter water above'), W / 2, 862, 1000, ep(tt, 18.5, 19.5), { center: true, w: 600, vien: C.orange });
}

/* ================= Cảnh 6: băng chuyền đại dương ================= */
const P6 = { x0: 40, y0: 98, w: 1360, h: 664, lon0: 20, la0: -78, la1: 78 };
const X6 = (lo) => P6.x0 + (lo - P6.lon0) * P6.w / 360, Y6 = (la) => P6.y0 + (P6.la1 - la) * P6.h / (P6.la1 - P6.la0);
/** Phần đường đi từ đầu tới tỉ lệ u, vẽ dải mềm có viền trắng và hạt chạy; mũi tên ở đầu khi đang lan. */
function dai6(c, d, u, mau, tr, o = {}) {
  if (u <= 0) return;
  const n = Math.max(2, Math.round((d.p.length - 1) * u) + 1), Q = d.p.slice(0, n), w = o.w || 15;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); Q.forEach(([lo, la], i) => (i ? c.lineTo(X6(lo), Y6(la)) : c.moveTo(X6(lo), Y6(la))));
  c.strokeStyle = '#fff'; c.lineWidth = w + 7; c.stroke(); c.strokeStyle = mau; c.lineWidth = w; c.stroke(); c.restore();
  // hạt sáng chạy theo dòng
  const cach = 26, buoc = d.dai / (d.p.length - 1), lui = ((tr * (o.v || 5)) % cach) / buoc;
  for (let k = lui; k < n - 1.5; k += cach / buoc) { const i = Math.floor(k), a = d.p[i], b = d.p[i + 1], x = X6(a[0] + (b[0] - a[0]) * (k - i)), y = Y6(a[1] + (b[1] - a[1]) * (k - i)), g = Math.atan2(Y6(b[1]) - Y6(a[1]), X6(b[0]) - X6(a[0])); c.save(); c.translate(x, y); c.rotate(g); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-4, -5.5); c.lineTo(3.5, 0); c.lineTo(-4, 5.5); c.stroke(); c.restore(); }
  if (o.dau && u >= 0.12) { const [a, b] = [Q[n - 2], Q[n - 1]], g = Math.atan2(Y6(b[1]) - Y6(a[1]), X6(b[0]) - X6(a[0])), x = X6(b[0]), y = Y6(b[1]); c.save(); c.translate(x, y); c.rotate(g); c.beginPath(); c.moveTo(24, 0); c.lineTo(-6, -19); c.lineTo(-6, 19); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); c.fillStyle = mau; c.fill(); c.restore(); }
}
function banDo(c, x, y, loMin, loMax) {
  c.beginPath();
  for (const d of [0, 360]) for (const p of THE_GIOI) { if (p.every(([lo]) => lo + d < loMin - 1 || lo + d > loMax + 1)) continue; p.forEach(([lo, la], i) => (i ? c.lineTo(x(lo + d), y(la)) : c.moveTo(x(lo + d), y(la)))); c.closePath(); }
  c.fillStyle = C.land; c.fill('nonzero'); c.strokeStyle = C.landLine; c.lineWidth = 1.1; c.lineJoin = 'round'; c.stroke();
}
export function canh6(c, t) {
  const tt = t - 96, tr = troiQua(tt);
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  c.save(); rrect(c, P6.x0, P6.y0, P6.w, P6.h, 14); c.clip();
  c.fillStyle = '#D3EAF7'; c.fillRect(P6.x0, P6.y0, P6.w, P6.h);
  c.strokeStyle = 'rgba(27,78,143,.24)'; c.lineWidth = 1.5; for (const la of [-60, -30, 30, 60]) { c.beginPath(); c.moveTo(P6.x0, Y6(la)); c.lineTo(P6.x0 + P6.w, Y6(la)); c.stroke(); }
  c.setLineDash([12, 9]); c.strokeStyle = 'rgba(27,78,143,.6)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(P6.x0, Y6(0)); c.lineTo(P6.x0 + P6.w, Y6(0)); c.stroke(); c.setLineDash([]);
  banDo(c, X6, Y6, 20, 380);
  // nhánh sâu lan trước, nhánh mặt trở về sau
  const xanh = '#1D55A5', cam = '#E8720C', S = (a, b) => prog(tt, a, b);
  const ns = [['dtd', 1.5, 7.5], ['labrador', 1.5, 3], ['weddell', 4.5, 7.5], ['nam', 7.5, 14], ['ross', 7.5, 10], ['an', 8.6, 11.5]];
  for (const [n, a, b] of ns) dai6(c, SAU[n], S(a, b), xanh, tr, { dau: tt < b || n === 'nam' || n === 'an' });
  const nm = [['tbd', 14.6, 18.6], ['an', 14.6, 16.6], ['dtd', 18.6, 22]];
  for (const [n, a, b] of nm) dai6(c, MAT[n], S(a, b), cam, tr, { w: 13, v: 7, dau: tt < b || n === 'dtd' });
  // nơi chìm: vòng tím co vào; nơi trồi: mũi tên hướng lên
  NOI_CHIM.forEach(([lo, la], i) => {
    const a = ep(tt, 0.4 + (i > 1 ? 3 : 0), 1.4 + (i > 1 ? 3 : 0)); if (a <= 0) return; const x = X6(lo), y = Y6(la), p = ST.giam ? 0.5 : (tr * 0.55 + i * 0.3) % 1;
    c.save(); c.globalAlpha = a; c.strokeStyle = tron('#7B3FB5', '#7B3FB5', 0, p); c.lineWidth = 5; c.beginPath(); c.arc(x, y, 34 - 18 * p, 0, TAU); c.stroke(); c.restore(); c.save(); c.globalAlpha = a;
    oval(c, x, y, 15, 15, '#fff'); oval(c, x, y, 12, 12, C.tim); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, y + 8); c.lineTo(x - 7, y - 3); c.lineTo(x + 7, y - 3); c.closePath(); c.fill(); c.restore();
  });
  NOI_TROI.forEach(([lo, la], i) => {
    const a = ep(tt, 12.6 + i * 0.25, 13.6 + i * 0.25); if (a <= 0) return; const x = X6(lo), y = Y6(la), l = ST.giam ? 0 : 4 * Math.sin(tr * 2 + i);
    c.save(); c.globalAlpha = a; oval(c, x, y, 21, 21, '#fff'); oval(c, x, y, 17.5, 17.5, '#0E8F7E'); muiTen(c, x, y + 11 - l * 0.5, x, y - 12 - l * 0.5, { color: '#fff', w: 5, head: 13 }); c.restore();
  });
  // chấm hai quần đảo (phóng to quanh tâm, sơ đồ)
  for (const cum of [PARACEL, SPRATLY]) { const tx = cum.reduce((a, p) => a + p[0], 0) / cum.length, ty = cum.reduce((a, p) => a + p[1], 0) / cum.length; for (const [lo, la] of cum) oval(c, X6(tx + (lo - tx) * 2.2), Y6(ty + (la - ty) * 2.2), 2.6, 2.6, '#7A6A4E'); }
  c.restore();
  c.strokeStyle = C.line; c.lineWidth = 1.5; rrect(c, P6.x0, P6.y0, P6.w, P6.h, 14); c.stroke();
  if (!coChu()) return;
  const tg = toiGian();
  const oD = { sz: 20, szTG: 28, align: 'right' };
  nhanDao(c, ng('*Hoàng Sa* (Việt Nam)', '*Hoang Sa* (Vietnam)'), X6(109.2), Y6(17) - (tg ? 34 : 24), oD);
  nhanDao(c, ng('*Trường Sa* (Việt Nam)', '*Truong Sa* (Vietnam)'), X6(109.2), Y6(10.5) - (tg ? 8 : 6), oD);
  if (dayDu()) nhanDao(c, ng('Biển Đông', 'East Vietnam Sea'), X6(109.2), Y6(17) - 56, oD);
  for (const [s, lo, la] of [[ng('Thái Bình Dương', 'Pacific Ocean'), toiGian() ? 241 : 232, -17], [ng('Đại Tây|Dương', 'Atlantic|Ocean'), 334, 33], [ng('Ấn Độ Dương', 'Indian Ocean'), 93, -30]])
    if (tg) s.split('|').forEach((d, i) => nhanHop(c, d, X6(lo), Y6(la) + 14 + i * 50, { chinh: true, nho: true, szTG: 40, w: 700, align: 'center', color: C.navy, nen: 'rgba(255,255,255,.85)' }));
    else s.split('|').forEach((d, i) => chu(c, d, X6(lo), Y6(la) + 12 + i * 38, { sz: 32, w: 700, align: 'center', color: '#1B4E8F' }));
  if (dayDu()) {
    for (const [la, s] of [[60, '60°N'], [30, '30°N'], [0, '0°'], [-30, '30°S'], [-60, '60°S']]) chu(c, s, P6.x0 + P6.w - 10, Y6(la) - 6, { sz: 24, nho: true, w: 600, align: 'right', color: C.ocean });
    // chú giải
    const y = P6.y0 + P6.h + 40; let x = 52;
    const muc = [[xanh, ng('sâu, lạnh', 'deep, cold'), 1.5], [cam, ng('mặt, ấm', 'surface, warm'), 14.6], ['chim', ng('nơi chìm', 'sinking'), 0.4], ['troi', ng('nơi trồi', 'rising'), 12.6]];
    for (const [m, s, t0] of muc) {
      const a = ep(tt, t0, t0 + 1); c.save(); c.globalAlpha = Math.max(0.001, a);
      if (m === 'chim') { oval(c, x + 18, y - 10, 13, 13, C.tim); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + 18, y - 2); c.lineTo(x + 11, y - 13); c.lineTo(x + 25, y - 13); c.closePath(); c.fill(); }
      else if (m === 'troi') { oval(c, x + 18, y - 10, 15, 15, '#0E8F7E'); muiTen(c, x + 18, y - 1, x + 18, y - 20, { color: '#fff', w: 4, head: 11 }); }
      else { c.strokeStyle = m; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 6, y - 10); c.lineTo(x + 54, y - 10); c.stroke(); }
      c.restore(); const dx = m[0] === '#' ? 72 : 42; chu(c, s, x + dx, y, { sz: 32, w: 600, a }); x += dx + (LA_RONG[s] || (LA_RONG[s] = doRong(c, s, 32))) + 52;
    }
  }
  // 17,2 Sv ở 26,5°N: đường dẫn từ nhánh Đại Tây Dương
  const aS = ep(tt, 9, 10);
  chuThich(c, ng('Đại Tây Dương: 17,2 Sv = 1.143 sông Mê Công', 'Atlantic branch: 17.2 Sv = 1,143 Mekong Rivers'), 44, 830, 960, aS, { w: 600 });
  if (dayDu()) chuThich(c, ng('Một vòng ≈ 1.000 năm', 'One loop ≈ 1,000 years'), W - 44, 830, 480, ep(tt, 21, 22), { w: 600, vien: C.orange, right: true });
  else chu(c, ng('một vòng ≈ 1.000 năm', 'one loop ≈ 1,000 years'), W / 2, 880, { chinh: true, szTG: 68, w: 700, align: 'center', color: C.orangeDark, a: ep(tt, 21, 22) });
}
const LA_RONG = {};
function doRong(c, s, sz) { c.save(); c.font = F(sz, 600); const w = c.measureText(s).width; c.restore(); return w; }

/* ================= Cảnh 7: chậm hơn một nghìn lần ================= */
const X7a = 60, X7b = 1300;
export function canh7(c, t) {
  const tt = t - 122, tr = troiQua(tt), u = prog(tt, 1.2, 8.2), gio = 24 * u, km = TOC_DO.gs * 3.6 * gio, met = TOC_DO.sau * 3600 * gio;
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  // hai làn cùng tỉ lệ ngang
  const xk = (k) => X7a + (X7b - X7a) * k / (TOC_DO.gs * 86.4);
  const lan = [[104, 280, ['#8FDDE6', '#4FB4D8', '#2F8FC6'], 1], [298, 466, ['#1C4C93', '#123A7A', '#0B2657'], 0]];
  lan.forEach(([y0, y1, mau, tren]) => {
    c.save(); rrect(c, 28, y0, W - 56, y1 - y0, 20); c.clip(); c.fillStyle = sac(c, y0, y1, ...mau); c.fillRect(0, y0, W, y1 - y0);
    if (tren) { const yMat = matBien(y0 + 30, tr, 6); c.beginPath(); c.moveTo(0, y0 - 5); duongCong(c, 0, W, yMat, 30, true); c.lineTo(W, y0 - 5); c.closePath(); c.fillStyle = sac(c, y0, y0 + 40, '#D5EFFB', '#FFF9E6'); c.fill(); vienNuoc(c, 0, W, yMat, true); }
    const chay = tren ? (xk(km) - X7a) + tr * 3 : tr * 0.6;
    for (let i = 0; i < (tren ? 34 : 40); i++) vetHat(c, (rn(i, 31 + tren) * 1500 + chay) % 1500 - 30, lerp(y0 + (tren ? 56 : 18), y1 - 14, rn(i, 33 + tren)), tren ? (u > 0 && u < 1 ? 42 : 10) : 3, 0, tren ? 'rgba(255,255,255,.85)' : 'rgba(180,215,245,.6)', 3);
    c.restore();
  });
  // vật trôi: quả phao cam trên hai làn
  const phao = (x, y) => { c.save(); c.shadowColor = 'rgba(5,20,45,.45)'; c.shadowBlur = 10; oval(c, x, y, 21, 21, '#fff'); c.restore(); oval(c, x, y, 16.5, 16.5, C.orange); oval(c, x - 5, y - 6, 5, 4, '#FFFFFFB0'); };
  const xg = xk(km), xs = xk(met / 1000), yg = 240, ys = 422;
  c.save(); c.strokeStyle = '#FFE1B8'; c.lineWidth = 7; c.lineCap = 'round'; c.setLineDash([1, 16]); c.beginPath(); c.moveTo(X7a, yg); c.lineTo(xg, yg); if (xg - X7a > 6) c.stroke(); c.restore();
  phao(xg, yg); phao(xs, ys);
  chu(c, 'Gulf Stream', 60, 194, { chinh: true, sz: 36, w: 700, color: '#fff', haloColor: '#1B5E9C', a: 1 });
  chu(c, ng('nước sâu', 'deep water'), 60, toiGian() ? 364 : 352, { chinh: true, sz: 36, w: 700, color: '#fff', haloColor: '#0B2657' });
  const tg = toiGian();
  chu(c, `${vn(Math.floor(km))} km`, xg < 1000 ? xg + 40 : xg - 44, yg + 18, { chinh: true, sz: 56, szTG: 64, w: 700, align: xg < 1000 ? 'left' : 'right', color: '#fff', haloColor: C.orangeDark, a: ep(tt, 1.2, 1.8) });
  // đồng hồ một ngày
  const yD = 382, xD = 1290; c.save(); oval(c, xD, yD, 48, 48, '#fff'); c.strokeStyle = C.navy; c.lineWidth = 5; c.beginPath(); c.arc(xD, yD, 48, 0, TAU); c.stroke();
  c.fillStyle = '#FFD9A6'; c.beginPath(); c.moveTo(xD, yD); c.arc(xD, yD, 42, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(u, 0.9995)); c.closePath(); c.fill();
  for (let i = 0; i < 8; i++) { const g = i * TAU / 8; c.strokeStyle = C.slate; c.lineWidth = 3; c.beginPath(); c.moveTo(xD + 36 * Math.cos(g), yD + 36 * Math.sin(g)); c.lineTo(xD + 43 * Math.cos(g), yD + 43 * Math.sin(g)); c.stroke(); }
  c.strokeStyle = C.orangeDark; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(xD, yD); c.lineTo(xD + 33 * Math.sin(TAU * u), yD - 33 * Math.cos(TAU * u)); c.stroke(); c.restore();
  chu(c, ng(`${vn(gio)} giờ`, `${vn(gio)} hours`), xD - 66, yD + (tg ? 21 : 13), { chinh: true, sz: 38, w: 700, align: 'right', color: '#fff', haloColor: '#0B2657' });
  // kính lúp: 110 m trên một sân bóng đá dài 105 m
  const L = { x: 330, y: 716, r: 192 }, aK = ep(tt, 1.6, 2.6);
  c.save(); c.globalAlpha = aK; c.strokeStyle = C.slate; c.lineWidth = 3; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(xs - 20, ys + 12); c.lineTo(L.x - L.r * 0.93, L.y - 74); c.moveTo(xs + 20, ys + 12); c.lineTo(L.x + L.r * 0.5, L.y - L.r * 0.88); c.stroke(); c.setLineDash([]);
  c.beginPath(); c.arc(L.x, L.y, L.r, 0, TAU); c.save(); c.clip(); c.fillStyle = sac(c, L.y - L.r, L.y + L.r, '#1C4C93', '#0E2F68'); c.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2);
  const pm = 2.75, sx = L.x - 52.5 * pm, sy = L.y - 34 * pm, sw = 105 * pm, sh = 68 * pm; // sân 105 × 68 m, 2,75 px/m
  c.fillStyle = '#4E9A57'; c.fillRect(sx, sy, sw, sh); c.fillStyle = '#5BA764'; for (let i = 0; i < 7; i += 2) c.fillRect(sx + sw * i / 7, sy, sw / 7, sh);
  c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(sx, sy, sw, sh); c.beginPath(); c.moveTo(L.x, sy); c.lineTo(L.x, sy + sh); c.moveTo(L.x + 9.15 * pm, L.y); c.arc(L.x, L.y, 9.15 * pm, 0, TAU); c.stroke();
  for (const k of [0, 1]) { const a = 16.5 * pm, b = 40.3 * pm; c.strokeRect(k ? sx + sw - a : sx, L.y - b / 2, a, b); }
  c.restore();
  c.lineWidth = 12; c.strokeStyle = C.navy; c.beginPath(); c.arc(L.x, L.y, L.r, 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#9FC3E8'; c.beginPath(); c.arc(L.x, L.y, L.r - 8, 0, TAU); c.stroke();
  c.lineWidth = 6; c.strokeStyle = '#FFE1B8'; c.lineCap = 'round'; c.setLineDash([1, 13]); c.beginPath(); c.moveTo(sx - 2.5 * pm, L.y); c.lineTo(sx - 2.5 * pm + met * pm, L.y); if (met > 3) c.stroke(); c.setLineDash([]);
  phao(sx - 2.5 * pm + met * pm, L.y); c.restore();
  chu(c, `${vn(met)} m`, L.x, L.y + 146, { chinh: true, sz: 56, szTG: 64, w: 700, align: 'center', color: '#fff', haloColor: C.orangeDark, a: aK });
  if (dayDu()) nhanHop(c, ng('cỡ một sân bóng đá', 'about one football pitch'), L.x, L.y - 134, { sz: 32, w: 600, align: 'center', a: ep(tt, 3, 4) });
  // một vòng 40.000 km, 1.000 năm
  const R = { x: 1216, y: 716, r: 128 }, aR = ep(tt, 9, 10), v = ep(tt, 9.6, 14);
  c.save(); c.globalAlpha = aR; c.lineCap = 'round'; c.strokeStyle = '#CFE0EF'; c.lineWidth = 24; c.beginPath(); c.arc(R.x, R.y, R.r, 0, TAU); c.stroke();
  const gr = c.createLinearGradient(R.x, R.y - R.r, R.x, R.y + R.r); gr.addColorStop(0, '#3E86CB'); gr.addColorStop(1, '#123A7A'); c.strokeStyle = gr; c.beginPath(); c.arc(R.x, R.y, R.r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(v, 0.9995) + 0.001); c.stroke();
  const gg = -Math.PI / 2 + TAU * v; c.restore(); if (aR > 0) { c.save(); c.globalAlpha = aR; phao(R.x + R.r * Math.cos(gg), R.y + R.r * Math.sin(gg)); c.restore(); }
  chu(c, vn(1000 * v), R.x, R.y + 8, { chinh: true, sz: 56, szTG: 64, w: 700, align: 'center', color: C.navy, a: aR });
  chu(c, ng('năm', 'years'), R.x, R.y + (tg ? 66 : 52), { chinh: true, sz: 36, szTG: 60, w: 600, align: 'center', color: C.navy, a: aR });
  if (dayDu()) chu(c, ng('một vòng 40.000 km', 'one 40,000 km loop'), R.x, R.y + R.r + 56, { sz: 32, w: 600, align: 'center', a: aR });
  chuThich(c, ng('Một ngày: Gulf Stream đi 155 km, nước sâu đi 110 m', 'In one day: Gulf Stream 155 km, deep water 110 m'), 560, 536, 500, ep(tt, 7.6, 8.4), { w: 600 });
  chuThich(c, ng('Gulf Stream nhanh gấp hơn 1.000 lần nước sâu', 'The Gulf Stream is over 1,000 times faster'), 560, 706, 500, ep(tt, 10.5, 11.5), { w: 600, vien: C.orange });
}

/* ================= Cảnh 8: nước sâu vào Biển Đông ================= */
const Y8 = 434, PX8 = 0.0905, KM8 = 1431;
const xKm = (k) => 24 + (W - 48) * k / KM8, kmX = (x) => (x - 24) * KM8 / (W - 48), yZ8 = (z) => Y8 + z * PX8;
const dayLz = (k) => noiSuyBang(DAY_LUZON, clamp(k, 0, KM8)), dayLzTron = tronDay(dayLz, 9), NGUONG = { km: 965, z: 2400 };
/** Tuyến cắt trên bản đồ nhỏ, trùng tuyến lấy đáy biển trong specs/hoan-luu-nhiet-muoi-du-lieu.py. */
const TUYEN = [[115.6, 14.6], [117.6, 16.6], [118.9, 18.8], [119.9, 20.5], [120.9, 21.2], [121.6, 21.4], [123, 21.3], [125.5, 20.5]];
const yDay8 = (x) => yZ8(Math.min(dayLzTron(kmX(x)), 5600));
export function canh8(c, t) {
  const tt = t - 138, tr = troiQua(tt), yMat = matBien(Y8, tr, 5);
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  // mặt cắt
  c.save(); c.beginPath(); c.rect(0, 372, W, SRC_Y - 372); c.clip();
  troi(c, 0, 372, W, Y8 + 20, ['#DDF1FB', '#F3FAFD', '#FFFBEF']);
  c.beginPath(); c.moveTo(0, SRC_Y); duongCong(c, 0, W, yMat, 30, true); c.lineTo(W, SRC_Y); c.closePath(); c.fillStyle = sac(c, Y8, yZ8(5000), '#9BE0E8', [0.08, '#6FC3DD'], [0.25, '#57AAD3'], [0.45, '#4E9FCC'], [1, '#4795C4']); c.fill();
  // nước lạnh Thái Bình Dương: dưới 2.000 m, luôn có ở bên phải ngưỡng
  const lanh = (y0) => sac(c, y0, yZ8(5000), '#2C6DB4', [0.35, '#1B4C93'], [1, '#0C2A5F']);
  const xN = xKm(NGUONG.km), uT = ep(tt, 3, 9), uD = ep(tt, 8.4, 14.5), xDau = lerp(xN + 30, -110, uT), zMuc = lerp(4150, 2050, uD);
  // mặt trên của lớp lạnh theo x: bên phải ngưỡng ở 2.050 m; bên trái là dòng bám sườn dốc, rồi mực nước dâng dần
  const dinh = (x) => {
    const k = kmX(x), day = Math.min(dayLzTron(k), 5600), d1 = 2050 + 60 * Math.sin(x / 90 + tr * 0.5);
    if (x >= xN) return d1;
    const muc = zMuc + 26 * Math.sin(x / 120 - tr * 0.45) * (uD > 0 ? 1 : 0), q = clamp((x - xDau) / 90, 0, 1), day0 = lerp(day - 330, d1, ep(x, xN - 150, xN)), suon = q > 0 ? day - (day - day0) * Math.sqrt(q) : day;
    return Math.min(suon, uD > 0 ? Math.min(muc, day) : day);
  };
  c.beginPath(); c.moveTo(0, SRC_Y); for (let x = 0; x <= W; x += 6) c.lineTo(x, yZ8(dinh(x))); c.lineTo(W, SRC_Y); c.closePath(); c.fillStyle = lanh(yZ8(2000)); c.fill();
  // hạt nước lạnh: từ Thái Bình Dương qua ngưỡng, xuống dốc rồi tỏa ra
  for (let i = 0; i < 74; i++) {
    const v = 26, dai = W + 40, s = (rn(i, 41) * dai + tr * v) % dai, x = W + 20 - s, dich = 2250 + 1500 * rn(i, 42), cao = 60 + 230 * rn(i, 43);
    const zz = (xx) => { const k = kmX(xx), day = Math.min(dayLzTron(k), 5600), phai = Math.min(lerp(2150, 2360 - 0.2 * cao, ep(xx, xN + 190, xN + 40)) + (xx > xN + 40 ? (rn(i, 44) - 0.4) * 900 * ep(xx, xN + 60, xN + 300) : 0), day - 60); if (xx >= xN) return phai; return Math.min(day - cao * 0.8 - 30, Math.max(dich, 2380 - 0.2 * cao)); };
    const z = zz(x), z2 = zz(x + 9); if (z < dinh(x) + 30 || x < 0) continue;
    vetHat(c, x, yZ8(z), -9, yZ8(z) - yZ8(z2), 'rgba(255,255,255,.88)', 3);
  }
  vienNuoc(c, 0, W, yMat, true);
  dayCat(c, 0, W, yDay8, SRC_Y, 0.6);
  c.restore();
  // ngưỡng
  const aN = ep(tt, 1.6, 2.6), yN = yZ8(NGUONG.z);
  c.save(); c.globalAlpha = aN; c.setLineDash([10, 8]); c.strokeStyle = '#FFC46B'; c.lineWidth = 4; c.beginPath(); c.moveTo(xN, yMat(xN) + 6); c.lineTo(xN, yN - 4); c.stroke(); c.setLineDash([]); c.restore();
  muiTenKhoi(c, xN + 150, yN - 26, xN - 60, yN - 14, ['#7FB6EA', '#0E3676'], { w: 20, head: 46, a: ep(tt, 3, 4) });
  nhanHop(c, ng('ngưỡng 2.400 m', 'sill at 2,400 m'), xN, yN - 92, { chinh: true, sz: 36, szTG: 60, w: 700, align: 'center', a: aN, color: C.orangeDark });
  if (dayDu()) { chu(c, ng('BIỂN ĐÔNG', 'EAST VIETNAM SEA'), 36, Y8 + 62, { sz: 38, w: 700, color: C.navy }); chu(c, ng('THÁI BÌNH DƯƠNG', 'PACIFIC'), W - 24, Y8 + 62, { sz: 38, w: 700, align: 'right', color: C.navy }); chu(c, ng('eo Luzon', 'Luzon Strait'), xN, Y8 - 22, { sz: 34, w: 700, align: 'center', color: C.navy }); }
  chu(c, vn(0.84, 2) + ' Sv', xKm(toiGian() ? 560 : 610), yZ8(toiGian() ? 850 : 1120), { chinh: true, sz: 48, szTG: 64, w: 700, align: 'center', color: C.orangeDark, a: ep(tt, 7, 8) });
  if (dayDu()) { chu(c, ng('= 56 sông Mê Công', '= 56 Mekong Rivers'), xKm(610), yZ8(1120) + 44, { sz: 32, w: 600, align: 'center', a: ep(tt, 7.6, 8.6) }); nhanHop(c, ng('nước ở lại 30–70 năm', 'water stays 30–70 years'), xKm(90), yZ8(3500), { sz: 34, w: 600, color: C.cold, a: ep(tt, 14, 15) }); }
  if (toiGian()) { chu(c, ng('Biển Đông', 'East Vietnam Sea'), 24, Y8 - 14, { chinh: true, w: 700, color: C.navy }); chu(c, ng('Thái Bình Dương', 'Pacific'), W - 24, Y8 - 14, { chinh: true, w: 700, align: 'right', color: C.navy }); }
  // máy đo của cảnh 1 trở lại ở 2.000 m
  const aM = ep(tt, 15.4, 16.4);
  if (aM > 0) { c.save(); c.globalAlpha = aM; mayDo(c, xKm(180), yZ8(2000), 0.78); c.restore(); chu(c, vn(2.5, 1) + ' °C', xKm(180) + 26, yZ8(2000) - 14, { chinh: true, sz: 44, szTG: 60, w: 700, color: C.cold, a: aM }); }
  // bản đồ nhỏ: tuyến cắt qua eo Luzon
  const M = { x: 28, y: 100, w: 420, h: 262, lo0: 104.5, lo1: 123.4, la0: 5.2, la1: 23.4 }, kx = M.w / (M.lo1 - M.lo0), ky = M.h / (M.la1 - M.la0), mx = (lo) => M.x + (lo - M.lo0) * kx, my = (la) => M.y + (M.la1 - la) * ky;
  c.save(); rrect(c, M.x, M.y, M.w, M.h, 12); c.clip(); c.fillStyle = '#D3EAF7'; c.fillRect(M.x, M.y, M.w, M.h);
  c.beginPath(); for (const p of LAND) { p.forEach(([lo, la], i) => (i ? c.lineTo(mx(lo), my(la)) : c.moveTo(mx(lo), my(la)))); c.closePath(); } c.fillStyle = C.land; c.fill('nonzero'); c.strokeStyle = C.landLine; c.lineWidth = 1.1; c.stroke();
  for (const [lo, la] of PARACEL.concat(SPRATLY)) oval(c, mx(lo), my(la), 2.4, 2.4, '#7A6A4E');
  c.strokeStyle = C.orange; c.lineWidth = 5; c.beginPath(); TUYEN.forEach(([lo, la], i) => (i ? c.lineTo(mx(lo), my(la)) : c.moveTo(mx(lo), my(la)))); c.stroke();
  c.restore(); c.strokeStyle = C.line; c.lineWidth = 2; rrect(c, M.x, M.y, M.w, M.h, 12); c.stroke();
  muiTenKhoi(c, mx(123.2), my(20.4), mx(119.2), my(19.6), ['#7FB6EA', '#0E3676'], { w: 11, head: 26, a: ep(tt, 3, 4) });
  if (coChu()) {
    const tg = toiGian(), o = { sz: 20, szTG: 24 };
    nhanDao(c, ng('*Hoàng Sa*\n(Việt Nam)', '*Hoang Sa*\n(Vietnam)'), mx(111), my(16.6) - (tg ? 34 : 28), { ...o, align: 'right' });
    nhanDao(c, ng('*Trường Sa*\n(Việt Nam)', '*Truong Sa*\n(Vietnam)'), mx(113.2), my(9.3) - (tg ? 30 : 26), { ...o, align: 'right' });
  }
  chuThich(c, ng('Nước Thái Bình Dương lạnh, nặng, tràn qua ngưỡng 2.400 m', 'Cold, dense Pacific water spills over the sill'), 476, 104, 936, ep(tt, 4, 5), { w: 600 });
  chuThich(c, ng('Lạnh và mặn → nặng → chìm → lan tới Biển Đông', 'Cold and salty → heavy → sinks → reaches the East Vietnam Sea'), 476, 246, 936, ep(tt, 18, 19), { w: 600, vien: C.orange });
}
