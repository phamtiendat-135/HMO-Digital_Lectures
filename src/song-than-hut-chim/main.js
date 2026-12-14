// Sóng thần do động đất tại đới hút chìm (HDHDC · Chương Sóng biển).
// Ghép từ _nguon/song_than_hut_chim_1.html vào bộ khung: một canvas 1440 × 1080, ve(t) thuần.
// Cảnh 2–7 dùng nghiệm số nước nông tuyến tính 1D tính trước; cảnh 8 dùng trường thời gian sóng tới tính trước.
import { W, H, TOP, SRC_Y, C, F, ST, coChu, dayDu, clamp, lerp, rrect, ng } from './chung.js';
import { runSim, taoEta, buildMap } from './vatly.js';
import { drawScene1 } from './canh1.js';
import { drawSection, ganMatCat, simT, ghiChuTiLe, T7 } from './matcat.js';
import { drawMap, ganBanDo, mapT, T8 } from './bando.js';

const CANH = [
  { id: 'nguyen-nhan', batDau: 0, ketThuc: 20, ten: ng('Điều gì tạo ra sóng thần?', 'What causes a tsunami?') },
  { id: 'doi-hut-chim', batDau: 20, ketThuc: 35, ten: ng('Đới hút chìm: nơi hai mảng gặp nhau', 'Subduction zone: where two plates meet') },
  { id: 'don-nen', batDau: 35, ketThuc: 55, ten: ng('Hàng trăm năm dồn nén', 'Centuries of building strain') },
  { id: 'dut-gay', batDau: 55, ketThuc: 75, ten: ng('Đứt gãy: mép mảng bật lên', 'Rupture: the plate edge springs up') },
  { id: 'tach-song', batDau: 75, ketThuc: 90, ten: ng('Một gò nước tách thành hai sóng', 'One water mound splits into two waves') },
  { id: 'vao-nong', batDau: 90, ketThuc: 125, ten: ng('Càng vào nông càng chậm, càng cao', 'Shallower water: slower and higher') },
  { id: 'nuoc-rut', batDau: 125, ketThuc: 155, ten: ng('Nước rút, rồi sóng ập vào', 'The sea withdraws, then the wave strikes') },
  { id: 'bien-dong', batDau: 155, ketThuc: 182, ten: ng('Biển Đông có nguy cơ không?', 'Is the East Vietnam Sea at risk?') },
];
const THOI_LUONG = 182;
const NGUON_1 = ng('Số liệu: NOAA NCEI – ITIC (3/2026); Fujiwara và nnk. (2011), Science; QĐ 1936/QĐ-TTg (2026);', 'Data: NOAA NCEI – ITIC (Mar 2026); Fujiwara et al. (2011), Science; Decision 1936/QĐ-TTg (2026);');
const NGUON_2 = ng('Nguyễn Hồng Phương và nnk. (2014), Physics of the Earth and Planetary Interiors 236: 95–108.', 'Nguyen Hong Phuong et al. (2014), Physics of the Earth and Planetary Interiors 236: 95–108.');

let cv, ctx, off, octx, dpr = 1;

function makeNoise() {
  const n = document.createElement('canvas'); n.width = n.height = 192; const g = n.getContext('2d'); const id = g.createImageData(192, 192);
  let s = 12345; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  for (let i = 0; i < id.data.length; i += 4) { const v = rnd(); const d = v < 0.5 ? 0 : 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = d; id.data[i + 3] = Math.floor(rnd() * rnd() * 46); }
  g.putImageData(id, 0, 0); return n;
}
function makeStripes() {
  const n = document.createElement('canvas'); n.width = n.height = 16; const g = n.getContext('2d'); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, 0, 16, 16);
  g.strokeStyle = C.red; g.lineWidth = 5; g.beginPath(); g.moveTo(-4, 20); g.lineTo(20, -4); g.moveTo(-12, 12); g.lineTo(12, -12); g.moveTo(4, 28); g.lineTo(28, 4); g.stroke(); return n;
}

function fmtS(s) {
  s = Math.max(0, Math.floor(s)); if (s < 60) return '+' + s + ' s';
  if (s < 3600) { const m = Math.floor(s / 60), r = s % 60; return '+' + m + ng(' phút ', ' min ') + String(r).padStart(2, '0') + ' s'; }
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return '+' + h + ng(' giờ ', ' h ') + String(m).padStart(2, '0') + ng(' phút', ' min');
}
/** Chuỗi dài nhất của đồng hồ trong từng cảnh (để cố định bề rộng hộp). */
const MAU_DH = ng({ 2: 'Năm 300', 3: '+2 phút 30 s', 4: '+5 phút 00 s', 5: '+19 phút 50 s', 6: '+40 phút 00 s', 7: '+8 giờ 40 phút' },
  { 2: 'Year 300', 3: '+2 min 30 s', 4: '+5 min 00 s', 5: '+19 min 50 s', 6: '+40 min 00 s', 7: '+8 h 40 min' });
/** Đồng hồ thời gian thực của cảnh i tại t: giá trị và thang (1 giây hoạt hình = …). */
function dongHo(t, i) {
  if (i <= 1) return null;
  if (i === 2) return { gt: ng('Năm ', 'Year ') + Math.round(clamp((t - 35) * 15, 0, 300)), thang: ng('1 giây hoạt hình = 15 năm', '1 s of animation = 15 years') };
  if (i === 3) return { gt: fmtS(clamp((t - 55) * 7.5, 0, 150)), thang: ng('1 giây hoạt hình = 7,5 giây thực', '1 s of animation = 7.5 s real time') };
  if (i <= 5) return { gt: fmtS(150 + simT(t)), thang: i === 4 ? ng('1 giây hoạt hình = 10 giây thực', '1 s of animation = 10 s real time') : ng('1 giây hoạt hình = 25 giây thực', '1 s of animation = 25 s real time') };
  // cảnh 7: thang đổi ở giữa đoạn chuyển tốc độ (137–139 s)
  if (i === 6) return { gt: fmtS(150 + simT(t)), thang: t < T7.hetCham + T7.chuyen / 2 ? ng('1 giây hoạt hình = 12,5 giây thực', '1 s of animation = 12.5 s real time') : ng('1 giây hoạt hình = 50 giây thực', '1 s of animation = 50 s real time'), thangDai: ng('1 giây hoạt hình = 12,5 giây thực', '1 s of animation = 12.5 s real time') };
  return { gt: fmtS(mapT(t)), thang: ng('1 giây hoạt hình = 40 phút thực', '1 s of animation = 40 min real time') };
}

function veKhung(c, t, i) {
  const tg = ST.muc === 'toi-gian';
  c.fillStyle = C.navy; c.fillRect(0, 0, W, 80); c.fillStyle = C.orange; c.fillRect(0, 80, W, 6);
  if (coChu()) {
    // Màn tổng kết chỉ vẽ ở mức đầy đủ; mức tối giản giữ bản đồ nên giữ tên cảnh 8
    const tieuDe = i === 7 && t >= T8 + 15.5 && dayDu() ? ng('Tổng kết', 'Summary') : CANH[i].ten;
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#fff';
    if (tg) { c.font = F(60, 700); c.fillText(tieuDe, 28, 64); }
    else {
      c.font = F(44, 700); c.fillText(tieuDe, 32, 56);
      const chip = ng('Cảnh ', 'Scene ') + (i + 1) + ' / 8'; c.font = F(30, 600); const cw = c.measureText(chip).width + 30;
      rrect(c, W - 28 - cw, 17, cw, 46, 23); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#fff'; c.fillText(chip, W - 28 - cw + 15, 50);
    }
    // đồng hồ thời gian thực: nháy cam 0,5 s đầu cảnh khi thang thời gian vừa đổi (theo t, không theo giờ máy, S-02)
    const dh = (i < 7 || t < T8 + 15.4 || !dayDu()) ? dongHo(t, i) : null;
    if (dh) {
      const fl = (i >= 3 && !ST.giam) ? clamp(1 - (t - CANH[i].batDau) / 0.5, 0, 1) : 0;
      c.save();
      if (tg) {
        c.font = F(60, 700); const bw = c.measureText(MAU_DH[i]).width + 40; const bx = W - 24 - bw, by = 98;
        rrect(c, bx, by, bw, 84, 14); c.fillStyle = 'rgba(255,255,255,.96)'; c.fill(); c.strokeStyle = '#B9C8DB'; c.lineWidth = 2; c.stroke();
        c.fillStyle = C.ink; c.fillText(dh.gt, bx + 20, by + 64);
      } else {
        // bề rộng hộp cố định trong mỗi cảnh (theo chuỗi dài nhất của cảnh) để chữ không nhảy khi số đổi độ dài
        const main = ng('Thời gian thực: ', 'Real time: ') + dh.gt;
        c.font = F(30, 700); const w1 = c.measureText(ng('Thời gian thực: ', 'Real time: ') + MAU_DH[i]).width; c.font = F(22, 400); const w2 = c.measureText(dh.thangDai || dh.thang).width; const bw = Math.max(w1, w2) + 36; const bx = W - 24 - bw, by = 96;
        c.shadowColor = 'rgba(10,30,60,.18)'; c.shadowBlur = 14; c.shadowOffsetY = 4; rrect(c, bx, by, bw, 84, 14);
        c.fillStyle = fl > 0 ? `rgb(${Math.round(lerp(255, 240, fl))},${Math.round(lerp(255, 120, fl))},${Math.round(lerp(255, 0, fl))})` : 'rgba(255,255,255,.96)'; c.fill();
        c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; c.strokeStyle = fl > 0 ? C.orange : '#B9C8DB'; c.lineWidth = 2; c.stroke();
        c.font = F(30, 700); c.fillStyle = C.ink; c.fillText(main, bx + 18, by + 40); c.font = F(22, 400); c.fillStyle = fl > 0 ? C.ink : C.slate; c.fillText(dh.thang, bx + 18, by + 70);
      }
      c.restore();
    }
  }
  // dải đáy (y 952–1080): ghi chú tỉ lệ + dòng nguồn, hiện suốt cảnh, chỉ ở mức đầy đủ
  c.fillStyle = '#fff'; c.fillRect(0, SRC_Y, W, H - SRC_Y); c.fillStyle = '#DCE5EF'; c.fillRect(0, SRC_Y, W, 1);
  if (dayDu()) {
    const note = i === 0 ? null : i === 7 ? ng('Sơ đồ, không theo tỉ lệ: đường bờ theo Natural Earth, độ sâu giản lược; đường đẳng thời minh họa', 'Schematic, not to scale: coastline from Natural Earth, depth simplified; isochrones illustrative') : ghiChuTiLe(t);
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    if (note) { c.font = F(22, 400); c.fillStyle = C.slate; c.fillText(note, W / 2, SRC_Y + 34); }
    c.font = F(22, 400, true); c.fillStyle = C.slate;
    c.fillText(NGUON_1, W / 2, SRC_Y + 78); c.fillText(NGUON_2, W / 2, SRC_Y + 106);
    c.textAlign = 'left';
  }
}

/** Vẽ một cảnh khác vào canvas phụ (không chữ) để hoà sang cảnh mới. */
function anhHoa(fn, t) {
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, off.width, off.height); octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cu = ST.khongChu; ST.khongChu = true;
  try { octx.save(); octx.beginPath(); octx.rect(0, TOP, W, SRC_Y - TOP); octx.clip(); fn(octx, t); octx.restore(); } finally { ST.khongChu = cu; }
}

function ve(t, idCanh) {
  let i = CANH.findIndex((c) => c.id === idCanh); if (i < 0) i = 0;
  const c = ctx;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H);
  c.lineDashOffset = 0; c.setLineDash([]); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.save(); c.beginPath(); c.rect(0, TOP, W, SRC_Y - TOP); c.clip();
  if (i === 0) drawScene1(c, t);
  else if (i < 7) {
    drawSection(c, t, i);
    if (i === 1 && t < 21) { anhHoa(drawScene1, 19.999); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - clamp((t - 20) / 1, 0, 1) ** 1; c.drawImage(off, 0, 0); c.restore(); }
  } else {
    drawMap(c, t);
    if (t < T8 + 1.2) { anhHoa((k, tt) => drawSection(k, tt, 6), T8 - 0.001); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - clamp((t - T8) / 1.2, 0, 1); c.drawImage(off, 0, 0); c.restore(); }
  }
  c.restore();
  veKhung(c, t, i);
}

HMO.dangKy({
  canh: CANH.map(({ id, batDau, ketThuc }) => ({ id, batDau, ketThuc })),
  thoiLuong: THOI_LUONG,
  khoiTao(sanKhau, mt) {
    dpr = mt.dpr; ST.giam = !!mt.giamChuyenDong;
    const tao = () => { const k = document.createElement('canvas'); k.width = Math.round(W * dpr); k.height = Math.round(H * dpr); k.style.width = W + 'px'; k.style.height = H + 'px'; return k; };
    cv = tao(); ctx = cv.getContext('2d'); off = tao(); octx = off.getContext('2d');
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', ng('Hoạt hình sóng thần do động đất ở đới hút chìm: nguyên nhân, dồn nén, đứt gãy, lan truyền, leo bờ và sơ đồ Biển Đông', 'Animation of a tsunami from a subduction-zone earthquake: cause, strain build-up, rupture, propagation, run-up and a map of the East Vietnam Sea'));
    sanKhau.append(cv);
    const S = runSim();
    ganMatCat(S, taoEta(S), makeNoise(), makeStripes());
    ganBanDo(buildMap(), dpr);
    // Vẽ lại khi font nhúng đã sẵn (canvas không tự vẽ lại khi font về)
    if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Sóng ạ'))).then(() => HMO.yeuCauVe(), () => {});
  },
  ve,
  datNhan(muc) { ST.muc = muc; },
  huy() { cv.remove(); },
});
