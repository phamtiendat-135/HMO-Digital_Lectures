// Cảnh 8: sơ đồ Biển Đông, mặt sóng từ rãnh Manila (kịch bản Nguyễn Hồng Phương và nnk. 2014) và màn tổng kết.
import { W, TOP, SRC_Y, C, F, ST, coChu, dayDu, clamp, lerp, ep, layout, drawLines, rrect, label, ng, LA_EN } from './chung.js';
import { GR, MAP, MX, MY, STATIONS } from './vatly.js';
import { TRENCH, PARACEL, SPRATLY } from './bando-du-lieu.js';
import { LAND } from './duong-bo.js';

/** Thời gian thực trên bản đồ (s sau động đất): 1 giây hoạt hình = 40 phút. */
/** Mốc đầu cảnh 8 (giây hoạt hình). */
export const T8 = 155;
export const mapT = (t) => clamp((t - T8 - 2) * 2400, 0, 31200);
// Tâm huy hiệu số của 5 trạm (toạ độ sân khấu): cột x = kinh độ 110,4° cho 4 trạm miền Trung, cách nhau 52 px.
const HUY_HIEU = [[MX(110.4), 552], [MX(110.4), 604], [MX(110.4), 500], [MX(110.4), 448], [MX(107.6), MY(20.86)]];
let MP = null, dpr = 1, imgD = null, imgT = null, tintData = null, tintT = -1, iso = null, isoN = -1;

export function ganBanDo(mp, dprMoi) {
  MP = mp; dpr = dprMoi;
  const NX = GR.nx, NY = GR.ny;
  // nền độ sâu (tô một lần)
  imgD = document.createElement('canvas'); imgD.width = NX; imgD.height = NY; const gd = imgD.getContext('2d'); const id = gd.createImageData(NX, NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const n = j * NX + i, o = ((NY - 1 - j) * NX + i) * 4; const d = MP.land[n] ? 0 : clamp(Math.log(MP.dep[n] / 20) / Math.log(4300 / 20), 0, 1);
    id.data[o] = Math.round(lerp(214, 120, d)); id.data[o + 1] = Math.round(lerp(238, 176, d)); id.data[o + 2] = Math.round(lerp(250, 226, d)); id.data[o + 3] = 255;
  }
  gd.putImageData(id, 0, 0);
  imgT = document.createElement('canvas'); imgT.width = NX; imgT.height = NY; tintData = imgT.getContext('2d').createImageData(NX, NY); tintT = -1;
  iso = document.createElement('canvas'); iso.width = Math.round(W * dpr); iso.height = Math.round(1080 * dpr); isoN = -1;
}

function veMatBien(c, T) {
  const gx = MX(GR.lon0 - GR.d / 2), gyT = MY(GR.lat0 + (GR.ny - 0.5) * GR.d), gw = GR.nx * GR.d * MAP.sx, gh = GR.ny * GR.d * MAP.sy;
  c.imageSmoothingEnabled = true; c.drawImage(imgD, gx, gyT, gw, gh);
  // S-12: vùng sóng đã đi qua phủ Ocean nhạt (vẫn xanh, tách khỏi màu đất). Bộ đệm theo T nên vẫn thuần.
  if (T > 0) {
    if (tintT !== T) {
      const d = tintData.data, NX = GR.nx, NY = GR.ny;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i, o = ((NY - 1 - j) * NX + i) * 4; const v = MP.arr[n];
        if (v < T && !MP.land[n]) { d[o] = 27; d[o + 1] = 78; d[o + 2] = 143; d[o + 3] = Math.round(255 * lerp(0.46, 0.36, clamp(v / T, 0, 1))); } else d[o + 3] = 0; }
      imgT.getContext('2d').putImageData(tintData, 0, 0); tintT = T;
    }
    c.drawImage(imgT, gx, gyT, gw, gh);
  }
  // đường đẳng thời 30 phút: vẽ lại toàn bộ bộ đệm khi số đường thay đổi (tua lui cũng đúng, S-02)
  const n = MP.levels.filter((L) => L.T <= T).length;
  if (n !== isoN) {
    const g = iso.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, iso.width, iso.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.lineWidth = 1.6; g.strokeStyle = 'rgba(150,60,0,.55)';
    for (let q = 0; q < n; q++) { const s = MP.levels[q].seg; g.beginPath(); for (let k = 0; k < s.length; k += 4) { g.moveTo(s[k], s[k + 1]); g.lineTo(s[k + 2], s[k + 3]); } g.stroke(); }
    isoN = n;
  }
  if (n > 0) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(iso, 0, 0); c.restore(); }
  if (T > 0 && T < 31000) { const s = MP.ms(T); c.lineWidth = 3.5; c.strokeStyle = C.red; c.beginPath(); for (let k = 0; k < s.length; k += 4) { c.moveTo(s[k], s[k + 1]); c.lineTo(s[k + 2], s[k + 3]); } c.stroke(); }
}

export function drawMap(c, t) {
  const T = mapT(t); const tg = ST.muc === 'toi-gian';
  // Khi màn tổng kết hiện (mức đầy đủ), chữ của bản đồ mờ dần để không lẫn với chữ tổng kết.
  const aN = tg ? 1 : 1 - ep(t, T8 + 15.3, T8 + 16.1);
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  c.save(); rrect(c, MAP.x0, MAP.y0, MAP.w, MAP.h, 14); c.clip();
  veMatBien(c, T);
  c.beginPath();
  for (const p of LAND) { p.forEach(([lo, la], i) => (i ? c.lineTo(MX(lo), MY(la)) : c.moveTo(MX(lo), MY(la)))); c.closePath(); }
  c.fillStyle = '#EFE5CF'; c.fill(); c.strokeStyle = '#A8987A'; c.lineWidth = 1.1; c.lineJoin = 'round'; c.stroke();
  // rãnh Manila
  c.strokeStyle = C.red; c.fillStyle = C.red; c.lineWidth = 4; c.beginPath(); TRENCH.forEach(([lo, la], i) => (i ? c.lineTo(MX(lo), MY(la)) : c.moveTo(MX(lo), MY(la)))); c.stroke();
  for (let s = 0; s < TRENCH.length - 1; s++) { const a = [MX(TRENCH[s][0]), MY(TRENCH[s][1])], b = [MX(TRENCH[s + 1][0]), MY(TRENCH[s + 1][1])]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L;
    for (let f = 0.15; f < 1; f += 0.34) { const px = lerp(a[0], b[0], f), py = lerp(a[1], b[1], f); const tx = (b[0] - a[0]) / L * 7, ty = (b[1] - a[1]) / L * 7; c.beginPath(); c.moveTo(px - tx, py - ty); c.lineTo(px + tx, py + ty); c.lineTo(px - nx * 13, py - ny * 13); c.closePath(); c.fill(); } }
  // quần đảo Hoàng Sa, Trường Sa
  c.fillStyle = '#7A6A4E'; for (const [lo, la] of PARACEL.concat(SPRATLY)) { c.beginPath(); c.arc(MX(lo), MY(la), 3.2, 0, 7); c.fill(); }
  c.restore();
  c.strokeStyle = '#B9C8DB'; c.lineWidth = 1.5; rrect(c, MAP.x0, MAP.y0, MAP.w, MAP.h, 14); c.stroke();
  // trạm: chấm nhỏ đúng vị trí; ở mức đầy đủ thêm huy hiệu số 30 px (S-11) xếp thành cột trên biển cho khỏi chồng nhau,
  // nối với chấm bằng đường dẫn cố định.
  STATIONS.forEach((s, i) => {
    const hit = T >= s.tSang; const px = MX(s.lon), py = MY(s.lat);
    if (dayDu() && aN > 0.01) {
      const [hx, hy] = HUY_HIEU[i];
      c.save(); c.globalAlpha = aN; c.strokeStyle = C.navy; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py); c.lineTo(hx, hy); c.stroke();
      c.beginPath(); c.arc(hx, hy, 22, 0, 7); c.fillStyle = hit ? C.orange : '#fff'; c.fill(); c.strokeStyle = hit ? '#fff' : C.navy; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = hit ? C.ink : C.navy; c.font = F(30, 700); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(String(i + 1), hx, hy + 11); c.textAlign = 'left';
      c.restore();
    }
    c.beginPath(); c.arc(px, py, tg ? 11 : 7, 0, 7); c.fillStyle = hit ? C.orange : C.navy; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  });
  // nhãn bản đồ
  if (coChu() && aN > 0.01) {
    c.save(); c.globalAlpha = aN; c.font = F(tg ? 64 : 52, 700, true); c.fillStyle = 'rgba(27,78,143,.85)'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineJoin = 'round';
    // Vị trí cố định theo mức nhãn. Tối giản (64 px, hộp ~376 px): tâm MX(114,4), chân chữ MY(12,4) để hộp nằm giữa
    // các trạm (x ≤ 348) và rãnh Manila (x ≥ 767), dưới Hoàng Sa, trên Trường Sa.
    // Bản tiếng Anh: "EAST VIETNAM SEA" quá dài cho một dòng, nên xếp ba dòng; dòng giữa có chân chữ ở MY(13,6),
    // dòng trên dưới Hoàng Sa, dòng dưới trên Trường Sa; dòng rộng nhất ("VIETNAM") nằm giữa cột trạm và rãnh Manila.
    const bdX = tg ? MX(114.4) : MX(115.3), bdY = tg && !LA_EN ? MY(12.4) : MY(13.6);
    const dongBD = ng(['BIỂN ĐÔNG'], ['EAST', 'VIETNAM', 'SEA']), lhBD = tg ? 66 : 56;
    dongBD.forEach((s, k) => { const y = bdY + (k - (dongBD.length - 1) / 2) * lhBD; c.strokeText(s, bdX, y); c.fillText(s, bdX, y); }); c.restore();
  }
  const lab = (t1, lo, la, o) => label(c, t1, MX(lo), MY(la), aN, o);
  lab(ng('VIỆT NAM', 'VIETNAM'), 105.0, 15.6, { bg: 'rgba(255,255,255,.75)', wt: 700 });
  lab(ng('TRUNG QUỐC', 'CHINA'), 112.0, 23.0, { bg: 'rgba(255,255,255,.75)', wt: 700 });
  lab('PHILIPPINES', 122.5, 16.9, { bg: 'rgba(255,255,255,.75)', wt: 700 });
  // T-1: nhãn "Rãnh Manila" đặt phía tây rãnh (phía không có răng cưa), mép phải cách rãnh ≥ 20 px, đường dẫn tới rãnh ở 16,4°N
  label(c, ng('Rãnh Manila', 'Manila Trench'), MX(118.8), MY(16.0), aN, { align: 'right', color: C.red, border: C.red, lc: C.red, anchor: [MX(119.2) - 6, MY(16.4)] });
  if (tg) {
    // Mức tối giản: bảng bên phải bị ẩn, hai nhãn quần đảo đặt ở cột phải, cỡ 60 px, đường dẫn cố định tới quần đảo.
    label(c, ng('Quần đảo *Hoàng Sa* (Việt Nam)', '*Hoang Sa* Archipelago (Vietnam)'), 1030, 200, 1, { chinh: true, align: 'left', wTG: 380, anchor: [MX(112.0), MY(16.45)] });
    label(c, ng('Quần đảo *Trường Sa* (Việt Nam)', '*Truong Sa* Archipelago (Vietnam)'), 1030, 700, 1, { chinh: true, align: 'left', wTG: 380, anchor: [MX(114.32), MY(9.88)] });
  } else {
    lab(ng('Quần đảo *Hoàng Sa* (Việt Nam)', '*Hoang Sa* Archipelago (Vietnam)'), 114.6, 19.0, { w: 340, anchor: [MX(112.1), MY(16.7)] });
    lab(ng('Quần đảo *Trường Sa* (Việt Nam)', '*Truong Sa* Archipelago (Vietnam)'), 114.2, 7.6, { w: 340, anchor: [MX(114.32), MY(9.88)] });
  }
  // bảng bên: kịch bản xấu nhất (ẩn ở mức tối giản)
  if (dayDu() && aN > 0.01) {
    const px = 1020, pw = 396; let y = 192;
    c.save(); c.globalAlpha = aN; rrect(c, px, y, pw, 752, 14); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#B9C8DB'; c.lineWidth = 1.5; c.stroke();
    c.font = F(30, 700); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(ng('Kịch bản xấu nhất', 'Worst-case scenario'), px + 20, y + 42);
    c.fillStyle = C.red; c.fillText(ng('Mw 9,3', 'Mw 9.3'), px + 20, y + 80); // S-11: dòng riêng, không tràn khung
    y += 100;
    STATIONS.forEach((s, i) => {
      const hit = T >= s.tSang; const L = layout(c, s.txt, pw - 84, 30, 400); const hh = L.lines.length * 36 + 20;
      if (hit) { c.fillStyle = 'rgba(240,120,0,.12)'; rrect(c, px + 10, y, pw - 20, hh, 10); c.fill(); }
      c.beginPath(); c.arc(px + 34, y + 30, 21, 0, 7); c.fillStyle = hit ? C.orange : '#fff'; c.fill(); c.strokeStyle = hit ? C.orange : C.navy; c.lineWidth = 2.5; c.stroke();
      c.font = F(30, 700); c.fillStyle = hit ? C.ink : C.navy; c.textAlign = 'center'; c.fillText(String(i + 1), px + 34, y + 41); c.textAlign = 'left';
      drawLines(c, L, px + 64, y + 8, 30, 400, hit ? C.ink : '#4A5A70', 36, 'left', hit ? '#B45500' : C.ink); y += hh + 3;
    });
    y += 8; c.strokeStyle = C.red; c.lineWidth = 3.5; c.beginPath(); c.moveTo(px + 20, y + 18); c.lineTo(px + 60, y + 18); c.stroke(); c.strokeStyle = 'rgba(150,60,0,.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(px + 20, y + 30); c.lineTo(px + 60, y + 30); c.stroke();
    const Lg = layout(c, ng('Mặt sóng · đẳng thời 30 phút', 'Wave front · 30-min isochrones'), pw - 90, 30, 400); drawLines(c, Lg, px + 72, y, 30, 400, C.ink, 36); y += Lg.lines.length * 36 + 14;
    const Ls = layout(c, ng('Mô phỏng COMCOT: Nguyễn Hồng Phương và nnk. (2014), Viện Vật lý Địa cầu.', 'COMCOT simulation: Nguyen Hong Phuong et al. (2014), Institute of Geophysics.'), pw - 40, 22, 400); drawLines(c, Ls, px + 20, y, 22, 400, C.slate, 27);
    c.restore();
  }
  // tổng kết (chữ dài: chỉ ở mức đầy đủ; nội dung cũng có trong khung Giải thích)
  const sA = ep(t, T8 + 15.3, T8 + 16.1);
  if (sA > 0 && dayDu()) {
    c.save(); c.globalAlpha = sA * 0.82; c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP); c.restore();
    const items = ng(['*~79%* sóng thần do động đất đáy biển, chủ yếu ở *đới hút chìm*.', 'Sóng thần do *đáy biển biến dạng vĩnh viễn* nâng cả cột nước, không phải do sóng địa chấn.', '*c = √(g·h)*: ngoài khơi nhanh như máy bay, vào bờ chậm lại, dồn năng lượng thành sóng cao.', '*Rung mạnh* hoặc *nước rút bất thường* → lên chỗ cao ngay, không chờ.'],
      ['*~79%* of tsunamis come from undersea earthquakes, mostly in *subduction zones*.', 'Tsunamis come from *permanent deformation of the seabed* lifting the whole water column, not from seismic waves.', '*c = √(g·h)*: as fast as a jet airliner offshore; near the coast the wave slows and its energy piles up into a high wave.', '*Strong shaking* or *unusual withdrawal of the sea* → go to high ground at once, do not wait.']);
    let yy = 128;
    items.forEach((s, i) => {
      const a = ep(t, T8 + 16 + i * 2, T8 + 16.8 + i * 2); if (a <= 0) { yy += 190; return; } c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 24);
      const L = layout(c, s, 1080, 36, 400); const hh = Math.max(150, L.lines.length * 46 + 48);
      rrect(c, 120, yy + 6, 1200, hh, 18); c.fillStyle = 'rgba(10,46,92,.10)'; c.fill(); rrect(c, 120, yy, 1200, hh, 18); c.fillStyle = i === 3 ? '#FFF4F5' : '#fff'; c.fill(); c.strokeStyle = i === 3 ? C.red : '#C9D6E6'; c.lineWidth = i === 3 ? 3 : 1.5; c.stroke();
      c.beginPath(); c.arc(178, yy + hh / 2, 32, 0, 7); c.fillStyle = i === 3 ? C.red : C.navy; c.fill(); c.font = F(34, 700); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(String(i + 1), 178, yy + hh / 2 + 12); c.textAlign = 'left';
      drawLines(c, L, 232, yy + (hh - L.lines.length * 46) / 2 - 4, 36, 400, C.ink, 46, 'left', i === 3 ? C.red : '#B45500'); c.restore(); yy += hh + 24;
    });
  }
}
