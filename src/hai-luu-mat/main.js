// Hải lưu mặt (HDHDC · Bài 7 Hải lưu): chai nhựa ở Biển Đông → gió kéo nước mặt → đai gió → lục địa chắn,
// vòng hoàn lưu → dòng biên tây (Stommel 1948) → năm vòng hoàn lưu → Biển Đông theo mùa → trả lời.
// Một canvas 1440 × 1080, ve(t) là hàm thuần của t và trạng thái điều khiển: đường dòng, đường hạt đều tính sẵn trong khoiTao.
// Bản tiếng Anh dùng chung mã: noidung có ngonNgu = 'en' thì ng(vi, en) chọn chuỗi tiếng Anh.
import { PARACEL, SPRATLY } from '../van-chuyen-ekman/bando-du-lieu.js';
import { LAND } from '../van-chuyen-ekman/duong-bo.js';
import { BON, vanToc, duongDong } from './stommel.js';
import { THE_GIOI } from './the-gioi.js';
import { GIO, DONG, CHAI } from './du-lieu.js';
import { taoHat, viTriHat, tuoiHat, noiSuy } from './hat-troi.js';

const W = 1440, H = 1080, TOP = 86, SRC_Y = 952;
const C = { navy: '#0A2E5C', ocean: '#1B4E8F', sky: '#60C0F0', orange: '#F07800', orangeDark: '#9A4A00', ink: '#0F1E3A', slate: '#546E8F', line: '#B9C8DB', pale: '#EAF4FB', sea: '#D9ECF8', green: '#1E7B4A', red: '#B3261E', cold: '#2F7FD0', warm: '#F6C68E', land: '#EFE5CF', landLine: '#A8987A' };
const FONT = '"Be Vietnam Pro","Segoe UI",Arial,sans-serif';
const F = (sz, w = 400, it = false) => `${it ? 'italic ' : ''}${w >= 700 ? 700 : w >= 600 ? 600 : 400} ${sz}px ${FONT}`;
const TAU = Math.PI * 2;

const LA_EN = (window.HMO_NOIDUNG || {}).ngonNgu === 'en';
const ng = (vi, en) => (LA_EN ? en : vi);
/** Số kiểu Việt Nam 1.483,5; bản tiếng Anh 1,483.5 */
const vn = (x, d = 0) => { const s = x.toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, LA_EN ? ',' : '.'); return s.join(LA_EN ? '.' : ','); };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, u) => a + (b - a) * u;
const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const ep = (t, a, b) => ease(prog(t, a, b));
const fade = (t, a, b, d = 0.5) => (t < a || t > b ? 0 : Math.min(1, (t - a) / d, (b - t) / d));

/* ---------- trạng thái hiển thị ---------- */
const ST = { muc: 'day-du', giam: false };
const coChu = () => ST.muc !== 'tat';
const dayDu = () => ST.muc === 'day-du';
const toiGian = () => ST.muc === 'toi-gian';

/* ---------- cảnh ---------- */
const CANH = [
  { id: 'cau-hoi', batDau: 0, ketThuc: 14, ten: ng('Chai nhựa trôi về đâu?', 'Where does a plastic bottle drift?') },
  { id: 'gio-keo-nuoc', batDau: 14, ketThuc: 34, ten: ng('Gió kéo lớp nước mặt', 'Wind drags the surface layer') },
  { id: 'dai-gio', batDau: 34, ketThuc: 52, ten: ng('Trái Đất toàn nước: dòng chạy theo đai gió', 'An all-water Earth: currents follow the wind belts') },
  { id: 'luc-dia-chan', batDau: 52, ketThuc: 72, ten: ng('Lục địa chắn dòng, dòng khép thành vòng', 'Continents block the flow, closing it into gyres') },
  // lap 24: mặc định tự đổi, 9 s Coriolis như nhau rồi 15 s Coriolis đổi theo vĩ độ (anh Vin, 30/12: người xem phải thấy dòng lệch mà không cần tìm nút)
  { id: 'dong-bien-tay', lap: 24, ten: ng('Vì sao dòng dồn về bờ tây', 'Why currents crowd to the west'),
    dieuKhien: [{ id: 'coriolis-doi', loai: 'chon', nhan: ng('Coriolis đổi theo vĩ độ', 'Coriolis varies with latitude'), giaTri: 'tu-dong', luaChon: [{ giaTri: 'tu-dong', nhan: ng('Tự đổi', 'Alternate') }, { giaTri: 'tat', nhan: ng('Tắt', 'Off') }, { giaTri: 'bat', nhan: ng('Bật', 'On') }] }] },
  { id: 'nam-vong', batDau: 72, ketThuc: 96, ten: ng('Năm vòng hoàn lưu cận nhiệt', 'Five subtropical gyres') },
  // lap 24: mặc định tự đổi, 12 giây tháng 1 rồi 12 giây tháng 7 (góp ý Duyệt 2: người xem phải thấy được bản đồ tháng 7 mà không cần tìm nút)
  { id: 'bien-dong', lap: 24, ten: ng('Biển Đông đổi chiều theo gió mùa', 'The East Vietnam Sea turns with the monsoon'),
    dieuKhien: [{ id: 'thang', loai: 'chon', nhan: ng('Tháng', 'Month'), giaTri: 'tu-dong', luaChon: [{ giaTri: 'tu-dong', nhan: ng('Tự đổi', 'Alternate') }, { giaTri: 'thang-1', nhan: ng('Tháng 1', 'January') }, { giaTri: 'thang-7', nhan: ng('Tháng 7', 'July') }] }] },
  { id: 'tra-loi', batDau: 96, ketThuc: 118, ten: ng('Trả lời: hai mùa, hai hướng', 'Answer: two seasons, two directions') },
];
const THOI_LUONG = 118;
const DK = { coriolis: 'tu-dong', thang: 'tu-dong' };

const NGUON_1 = ng('Nguồn: bài giảng HDHDC Bài 7 Hải lưu (Phạm Tiến Đạt, Khoa KTTV&HDH); Stommel (1948), Trans. AGU 29; Donohue và nnk. (2016), GRL 43; Lebreton và nnk. (2018), Sci. Rep. 8',
  'Sources: HMO General Oceanography lecture 7, Ocean currents (Pham Tien Dat, Faculty of Meteorology, Hydrology and Oceanography); Stommel (1948), Trans. AGU 29; Donohue et al. (2016), GRL 43; Lebreton et al. (2018), Sci. Rep. 8');
const NGUON_2 = ng('Gió ERA5 (ECMWF) và dòng chảy GLORYS12V1 (Copernicus Marine): trung bình tháng 1, tháng 7 các năm 2012–2021; đường bờ: Natural Earth',
  'Wind: ERA5 (ECMWF); currents: GLORYS12V1 (Copernicus Marine); January and July means, 2012–2021; coastline: Natural Earth');
const GHI_CHU = {
  'cau-hoi': ng('Điểm thả chai: 11,0°B, 110,0°Đ, ngoài khơi Nam Trung Bộ; đường bờ: Natural Earth', 'Release point: 11.0°N, 110.0°E, off south-central Vietnam; coastline: Natural Earth'),
  'gio-keo-nuoc': ng('Sơ đồ, không theo tỉ lệ ngang; số 2–3% và 100–200 m: bài giảng Bài 7, slide 7–8; hướng chảy thật: xem bài Vận chuyển Ekman', 'Schematic, horizontal not to scale; 2–3% of wind speed and the 100–200 m layer: Lecture 7, slides 7–8; the real flow is deflected from the wind (see Ekman transport)'),
  'dai-gio': ng('Sơ đồ: Trái Đất giả định toàn nước, gió trung bình theo vĩ độ', 'Schematic: a hypothetical all-water Earth, latitude-averaged winds'),
  'luc-dia-chan': ng('Mô hình bồn lý tưởng, Coriolis không đổi (nghiệm Stommel với β = 0); chiều lệch phải: xem bài Hiệu ứng Coriolis', 'Idealised basin, constant Coriolis (Stommel solution with β = 0); why flow turns right: see The Coriolis effect'),
  'dong-bien-tay': ng('Bổ sung ngoài bài giảng. Mô hình Stommel (1948): bồn 6.000 × 3.000 km, sâu 200 m, ứng suất gió 0,1 N/m², ma sát r = 3 × 10⁻⁶ s⁻¹', 'Beyond the lecture. Stommel (1948) model: basin 6,000 × 3,000 km, 200 m deep, wind stress 0.1 N/m², friction r = 3 × 10⁻⁶ s⁻¹'),
  'nam-vong': ng('Sơ đồ minh họa, không phải số đo; đường bờ: Natural Earth', 'Schematic illustration, not measurements; coastline: Natural Earth'),
  'bien-dong': ng('Gió ERA5 và dòng chảy GLORYS12V1, trung bình tháng 1 hoặc tháng 7, 2012–2021', 'ERA5 wind and GLORYS12V1 currents, January or July mean, 2012–2021'),
  'tra-loi': ng('Đường trôi 30 ngày tính từ dòng chảy GLORYS12V1 trung bình tháng; chai coi như trôi đúng theo dòng mặt', '30-day drift paths computed from monthly mean GLORYS12V1 currents; the bottle is assumed to move with the surface current'),
};

let cv, ctx, dpr = 1;

/* ---------- hàm vẽ chung (cùng kiểu với bài Vận chuyển Ekman) ---------- */
function rrect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
/** Cỡ chữ theo mức nhãn (STANDARDS §3–4): đầy đủ ≥ 30 px; tối giản chỉ nhãn then chốt (chinh), ≥ 60 px. null = không vẽ. */
function coNhan(o, macDinh = 30) {
  if (!coChu()) return null;
  // o.nho: nhãn quần đảo, chủ bài yêu cầu nhỏ lại (góp ý Duyệt 2, 19/12): dùng đúng cỡ ghi, không nâng lên mức tối thiểu
  if (toiGian()) return o.chinh ? (o.nho ? o.szTG : Math.max(60, o.szTG || 60)) : null;
  return o.nho ? o.sz : Math.max(30, o.sz || macDinh);
}
function chu(c, s, x, y, o = {}) {
  const sz = coNhan(o); if (sz == null) return;
  c.font = F(sz, o.w || 400, o.it); c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic';
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  if (o.halo !== false) { c.lineJoin = 'round'; c.strokeStyle = o.haloColor || '#fff'; c.lineWidth = 7; c.strokeText(s, x, y); }
  c.fillStyle = o.color || C.ink; c.fillText(s, x, y);
  c.restore();
}
function boChu(c, text, maxW, sz, w) {
  c.font = F(sz, w); const out = []; let line = '';
  for (const word of text.split(' ')) {
    const thu = line ? line + ' ' + word : word;
    if (c.measureText(thu).width > maxW && line) { out.push(line); line = word; } else line = thu;
  }
  if (line) out.push(line);
  return out;
}
/** Chú thích trong hộp trắng, chỉ hiện ở mức đầy đủ. */
function chuThich(c, text, x, y, w, a, o = {}) {
  if (a <= 0.001 || !dayDu()) return;
  const sz = Math.max(36, o.sz || 36), lh = Math.round(sz * 1.25), pad = 18;
  const dong = boChu(c, text, w - pad * 2, sz, o.w || 400);
  let bw = 0; c.font = F(sz, o.w || 400); for (const d of dong) bw = Math.max(bw, c.measureText(d).width); bw += pad * 2;
  const bh = dong.length * lh + pad * 2 - (lh - sz) + 6;
  const bx = o.center ? x - bw / 2 : o.right ? x - bw : x;
  c.save(); c.globalAlpha *= a;
  c.shadowColor = 'rgba(10,30,60,.18)'; c.shadowBlur = 16; c.shadowOffsetY = 4;
  rrect(c, bx, y, bw, bh, 14); c.fillStyle = o.nen || '#fff'; c.fill();
  c.shadowColor = 'transparent'; c.lineWidth = o.vien ? 3 : 1.5; c.strokeStyle = o.vien || C.line; c.stroke();
  c.fillStyle = o.color || C.ink; c.font = F(sz, o.w || 400); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  dong.forEach((d, i) => c.fillText(d, bx + pad, y + pad + sz * 0.88 + i * lh));
  c.restore();
}
function muiTen(c, x1, y1, x2, y2, o = {}) {
  const w = o.w || 5, hd = o.head || 22, col = o.color || C.ink;
  const a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return;
  const hdx = Math.min(hd, len * 0.9);
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round';
  const hx = x2 - Math.cos(a) * hdx * 0.8, hy = y2 - Math.sin(a) * hdx * 0.8;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(hx, hy); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.42) * hdx, y2 - Math.sin(a - 0.42) * hdx); c.lineTo(x2 - Math.cos(a + 0.42) * hdx, y2 - Math.sin(a + 0.42) * hdx); c.closePath(); c.fill();
  c.restore();
}
function muiTenVien(c, x1, y1, x2, y2, o) {
  muiTen(c, x1, y1, x2, y2, { ...o, color: 'rgba(255,255,255,.85)', w: o.w + 4, head: o.head + 5 });
  muiTen(c, x1, y1, x2, y2, o);
}
function cham(c, x, y, r, fill, stroke) {
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); if (stroke) { c.lineWidth = 3; c.strokeStyle = stroke; c.stroke(); }
}
/** Hộp nhãn có nền trắng, tuỳ chọn đường dẫn tới điểm neo. */
function nhanHop(c, s, x, y, o = {}) {
  const sz = coNhan(o); if (sz == null) return;
  c.font = F(sz, o.w || 600); const tw = c.measureText(s).width; const pad = 8;
  const bx = o.align === 'right' ? x - tw - pad * 2 : o.align === 'center' ? x - tw / 2 - pad : x;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  if (o.neo) { c.strokeStyle = o.lc || C.slate; c.lineWidth = 2; c.beginPath(); c.moveTo(o.neo[0], o.neo[1]); c.lineTo(bx + (o.align === 'right' ? tw + pad * 2 : o.align === 'center' ? tw / 2 + pad : 0), y - sz * 0.35); c.stroke(); }
  rrect(c, bx, y - sz - pad * 0.4, tw + pad * 2, sz + pad * 1.6, 8); c.fillStyle = o.nen || 'rgba(255,255,255,.9)'; c.fill();
  if (o.vien) { c.strokeStyle = o.vien; c.lineWidth = 1.5; c.stroke(); }
  c.fillStyle = o.color || C.ink; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, bx + pad, y);
  c.restore();
}
/* chữ có đoạn *nhấn* (như bài Sóng thần) */
function dongNhan(c, text, maxW, sz, wt) {
  const tk = []; let dam = false;
  for (const part of text.split('*')) { for (const w of part.split(/(\s+)/)) if (w) tk.push({ w, b: dam, sp: /^\s+$/.test(w) }); dam = !dam; }
  const lines = []; let line = [], lw = 0;
  for (const t of tk) {
    c.font = F(sz, t.b ? 700 : wt); t.wd = c.measureText(t.w).width;
    if (!t.sp && lw + t.wd > maxW && line.length) { while (line.length && line[line.length - 1].sp) lw -= line.pop().wd; lines.push({ toks: line, w: lw }); line = []; lw = 0; }
    if (t.sp && t.w.includes('\n')) { if (line.length) { while (line.length && line[line.length - 1].sp) lw -= line.pop().wd; lines.push({ toks: line, w: lw }); line = []; lw = 0; } continue; }
    if (t.sp && !line.length) continue;
    line.push(t); lw += t.wd;
  }
  while (line.length && line[line.length - 1].sp) lw -= line.pop().wd;
  if (line.length) lines.push({ toks: line, w: lw });
  return { lines, w: Math.max(0, ...lines.map((l) => l.w)) };
}
/** Nhãn trên bản đồ: nền trắng bo góc, có thể có đường dẫn tới điểm neo. */
function nhanBD(c, text, x, y, o = {}) {
  const tg = toiGian(), sz = coNhan(o); if (sz == null) return;
  const wt = o.wt || 600, lh = Math.round(sz * 1.2), px = tg ? 16 : 12, py = tg ? 8 : 6;
  const L = dongNhan(c, text, o.w || 600, sz, wt), bw = L.w + px * 2, bh = L.lines.length * lh - (lh - sz) + py * 2 + 8;
  const bx = o.align === 'right' ? x - bw : o.align === 'left' ? x : x - bw / 2, by = y;
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
  if (o.neo) {
    const [ax, ay] = o.neo;
    c.strokeStyle = 'rgba(15,30,58,.85)'; c.lineWidth = tg ? 3 : 2; c.beginPath();
    const sx = clamp(ax, bx + 10, bx + bw - 10), sy = ay > by + bh ? by + bh : ay < by ? by : by + bh / 2; c.moveTo(sx, sy); c.lineTo(ax, ay);
    c.stroke();
    c.fillStyle = C.ink; c.beginPath(); c.arc(ax, ay, tg ? 6 : 4, 0, TAU); c.fill();
  }
  rrect(c, bx, by, bw, bh, 10); c.fillStyle = o.nen || 'rgba(255,255,255,.94)'; c.fill();
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  L.lines.forEach((ln, i) => {
    let xx = bx + px; const yy = by + py + 2 + sz * 0.9 + i * lh;
    for (const t of ln.toks) { if (!t.sp) { c.font = F(sz, t.b ? 700 : wt); c.fillStyle = t.b ? '#B45500' : C.ink; c.fillText(t.w, xx, yy); } xx += t.wd; }
  });
  c.restore();
}
/** Dòng chữ lớn ở cột phải, giữ ở mọi mức trừ tắt chữ (câu hỏi, số chính). */
function chuLon(c, s, x, y, o = {}) {
  chu(c, s, x, y, { sz: o.sz || 40, szTG: o.szTG, chinh: true, w: 700, color: o.color || C.navy, align: o.align, a: o.a });
}

/* ---------- chai nhựa ---------- */
function veChai(c, x, y, goc, k = 1, a = 1) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(goc); c.scale(k, k);
  c.shadowColor = 'rgba(10,30,60,.3)'; c.shadowBlur = 6; c.shadowOffsetY = 2;
  rrect(c, -22, -10, 36, 20, 8); c.fillStyle = 'rgba(160,215,235,.95)'; c.fill();
  c.shadowColor = 'transparent';
  c.lineWidth = 2; c.strokeStyle = '#1B6F8F'; c.stroke();
  c.fillStyle = '#1B6F8F'; c.fillRect(14, -5, 6, 10);
  c.fillStyle = C.orange; c.fillRect(20, -6, 5, 12);
  c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-14, -6, 18, 4);
  c.restore();
}

/* ---------- bản đồ Biển Đông (cảnh 1, 7, 8), cùng khung với bài Vận chuyển Ekman ---------- */
const MAP = { x0: 40, y0: 96, w: 820, h: 848, lon0: 102.5, lat1: 23.3, sx: 43.636, sy: 44.9 };
const MX = (lon) => MAP.x0 + (lon - MAP.lon0) * MAP.sx, MY = (lat) => MAP.y0 + (MAP.lat1 - lat) * MAP.sy;
const DIEM_THA = [110.0, 11.0];

function veBienDong(c) {
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  c.save(); rrect(c, MAP.x0, MAP.y0, MAP.w, MAP.h, 14); c.clip();
  c.fillStyle = C.sea; c.fillRect(MAP.x0, MAP.y0, MAP.w, MAP.h);
  // lưới kinh vĩ 5°
  c.strokeStyle = 'rgba(27,78,143,.12)'; c.lineWidth = 1; c.beginPath();
  for (let lo = 105; lo <= 120; lo += 5) { c.moveTo(MX(lo), MAP.y0); c.lineTo(MX(lo), MAP.y0 + MAP.h); }
  for (let la = 5; la <= 20; la += 5) { c.moveTo(MAP.x0, MY(la)); c.lineTo(MAP.x0 + MAP.w, MY(la)); }
  c.stroke();
  c.beginPath();
  for (const p of LAND) { p.forEach(([lo, la], i) => (i ? c.lineTo(MX(lo), MY(la)) : c.moveTo(MX(lo), MY(la)))); c.closePath(); }
  c.fillStyle = C.land; c.fill('nonzero'); c.strokeStyle = C.landLine; c.lineWidth = 1.1; c.lineJoin = 'round'; c.stroke();
  c.fillStyle = '#7A6A4E'; for (const [lo, la] of PARACEL.concat(SPRATLY)) { c.beginPath(); c.arc(MX(lo), MY(la), 3.2, 0, TAU); c.fill(); }
  c.restore();
  c.strokeStyle = C.line; c.lineWidth = 1.5; rrect(c, MAP.x0, MAP.y0, MAP.w, MAP.h, 14); c.stroke();
}
/** Tên biển, nước, hai quần đảo: vẽ sau cùng để nằm trên mũi tên và đường trôi. */
function nhanBienDong(c) {
  if (!coChu()) return;
  const tg = toiGian();
  c.save(); c.font = F(tg ? 60 : 50, 700, true); c.fillStyle = 'rgba(27,78,143,.7)'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineJoin = 'round';
  const dongBD = ng(['BIỂN ĐÔNG'], ['EAST', 'VIETNAM', 'SEA']), lh = tg ? 64 : 54, bx = MX(LA_EN ? 117.3 : 116.0), by = MY(LA_EN ? 14.0 : 14.2);
  dongBD.forEach((s, k) => { const y = by + (k - (dongBD.length - 1) / 2) * lh; c.strokeText(s, bx, y); c.fillText(s, bx, y); });
  c.restore();
  nhanBD(c, ng('VIỆT NAM', 'VIETNAM'), MX(105.0), MY(16.2), { wt: 700, nen: 'rgba(255,255,255,.78)' });
  nhanBD(c, ng('TRUNG QUỐC', 'CHINA'), MX(111.6), MY(23.05), { wt: 700, nen: 'rgba(255,255,255,.78)' });
  // hai quần đảo: giữ ở mọi mức có chữ (bản đồ phải ghi Hoàng Sa, Trường Sa thuộc Việt Nam)
  const oQD = { nho: true, sz: 22, szTG: 32, chinh: true, w: 400, nen: 'rgba(255,255,255,.8)' };
  const tHS = ng('Quần đảo *Hoàng Sa*\n(Việt Nam)', '*Hoang Sa* Archipelago\n(Vietnam)'), tTS = ng('Quần đảo *Trường Sa*\n(Việt Nam)', '*Truong Sa* Archipelago\n(Vietnam)');
  // đặt sát chấm đảo: Hoàng Sa phía trên-phải cụm đảo, Trường Sa phía dưới cụm đảo
  nhanBD(c, tHS, MX(112.9), MY(17.6) - (tg ? 78 : 56), { ...oQD, align: 'left' });
  nhanBD(c, tTS, MX(114.0) + (tg ? 34 : 0), MY(7.3), oQD);
}

/* ---------- Cảnh 1: câu hỏi mở đầu ---------- */
function canh1(c, t) {
  veBienDong(c);
  const [x, y] = [MX(DIEM_THA[0]), MY(DIEM_THA[1])];
  const nhip = ST.giam ? 0 : Math.sin(t * 2.2);
  // vòng sóng quanh chai
  if (!ST.giam) for (let k = 0; k < 2; k++) {
    const u = (t * 0.5 + k * 0.5) % 1;
    c.save(); c.globalAlpha = 0.5 * (1 - u); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + 4, 20 + 40 * u, 8 + 16 * u, 0, 0, TAU); c.stroke(); c.restore();
  }
  veChai(c, x, y + nhip * 4, -0.25 + nhip * 0.12, 1.4, ep(t, 0.5, 1.5));
  if (dayDu()) nhanHop(c, ng('11,0°B · 110,0°Đ', '11.0°N · 110.0°E'), x - 30, y + 62, { sz: 30, w: 400, align: 'right', a: ep(t, 1.5, 2.5) });
  nhanBienDong(c);
  // hai câu hỏi theo tháng
  const thang = [[ng('Tháng 1?', 'January?'), C.cold, 4], [ng('Tháng 7?', 'July?'), C.orangeDark, 6.5]];
  thang.forEach(([s, col, t0], k) => {
    const a = ep(t, t0, t0 + 1); if (a <= 0 || !dayDu()) return;
    const bx = 920 + k * 250, by = 520;
    c.save(); c.globalAlpha = a;
    rrect(c, bx, by, 220, 160, 18); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = col; c.stroke();
    // la bàn nhỏ: kim quay tìm hướng
    const g = ST.giam ? -Math.PI / 2 : -Math.PI / 2 + Math.sin(t * 1.3 + k * 2) * 1.6;
    c.strokeStyle = C.line; c.lineWidth = 2; c.beginPath(); c.arc(bx + 110, by + 62, 36, 0, TAU); c.stroke();
    muiTen(c, bx + 110 - Math.cos(g) * 26, by + 62 - Math.sin(g) * 26, bx + 110 + Math.cos(g) * 30, by + 62 + Math.sin(g) * 30, { color: col, w: 5, head: 16 });
    chu(c, s, bx + 110, by + 142, { sz: 36, w: 700, align: 'center', color: col, halo: false });
    c.restore();
  });
  const cauHoi = toiGian() ? ng(['Tháng 1 và', 'tháng 7 có', 'giống nhau?'], ['January and', 'July: the', 'same path?']) : ng(['Tháng 1 và tháng 7', 'có giống nhau không?'], ['January and July:', 'the same path?']);
  cauHoi.forEach((s, k) => chuLon(c, s, 1160, (toiGian() ? 230 : 230) + k * (toiGian() ? 76 : 54), { align: 'center', a: ep(t, 2.5, 3.5) }));
  chuThich(c, ng('Chai không tự bơi. Ai đẩy lớp nước mặt?', 'A bottle can\'t swim. What moves the water?'), 1150, 730, 500, fade(t, 9, 99), { center: true, vien: C.orange });
}

/* ---------- Cảnh 2: gió kéo nước mặt (mặt cắt thẳng đứng) ---------- */
const S2 = { x0: 40, x1: 1400, mat: 330, kz: 2.2 }; // kz: px cho mỗi mét độ sâu
const zY = (z) => S2.mat + z * S2.kz;
/** Tốc độ tương đối của lớp nước ở độ sâu z (m): mạnh ở mặt, tắt dần, gần như bằng 0 dưới 150 m (sơ đồ). */
const tocDoLop = (z) => (z >= 170 ? 0 : Math.exp(-z / 55) * (1 - ease(prog(z, 110, 170))));
function canh2(c, t) {
  const tt = t - 14;
  // trời và biển
  const gr = c.createLinearGradient(0, TOP, 0, S2.mat); gr.addColorStop(0, '#F2F8FD'); gr.addColorStop(1, '#E3F0FA');
  c.fillStyle = gr; c.fillRect(0, TOP, W, S2.mat - TOP);
  const gb = c.createLinearGradient(0, S2.mat, 0, SRC_Y); gb.addColorStop(0, '#9CCFEE'); gb.addColorStop(0.42, '#4F93C9'); gb.addColorStop(1, '#1B4E8F');
  c.fillStyle = gb; c.fillRect(0, S2.mat, W, SRC_Y - S2.mat);
  // nhảy mật độ (dải đứng yên)
  const aNem = ep(tt, 6, 8);
  if (aNem > 0) {
    c.save(); c.globalAlpha = aNem;
    const gn = c.createLinearGradient(0, zY(160), 0, zY(215)); gn.addColorStop(0, 'rgba(10,46,92,0)'); gn.addColorStop(0.5, 'rgba(10,46,92,.45)'); gn.addColorStop(1, 'rgba(10,46,92,0)');
    c.fillStyle = gn; c.fillRect(0, zY(160), W, zY(215) - zY(160));
    c.restore();
    nhanHop(c, ng('Nhảy mật độ', 'Pycnocline'), 1390, zY(190) + 12, { align: 'right', sz: 30, a: aNem });
  }
  // mặt biển gợn
  c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath();
  for (let x = 0; x <= W; x += 10) { const y = S2.mat + 3 * Math.sin(x / 40 - (ST.giam ? 0 : tt * 3)); if (x) c.lineTo(x, y); else c.moveTo(x, y); }
  c.stroke();
  // gió: các mũi tên xám chạy sang phải
  const aGio = ep(tt, 0.3, 1.8);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
    const x = ((i * 300 + j * 110 + (ST.giam ? 0 : tt * 230)) % 1600) - 140, y = 150 + j * 52;
    muiTen(c, x, y, x + 150, y, { color: 'rgba(84,110,143,.75)', w: 5, head: 20, a: aGio });
  }
  nhanHop(c, ng('Gió 10 m/s', 'Wind 10 m/s'), 40, toiGian() ? 160 : 134, { sz: 34, chinh: true, w: 700, a: aGio });
  // hạt nước theo lớp: chạy chậm, giảm dần theo độ sâu
  const aNuoc = ep(tt, 2, 4);
  if (aNuoc > 0) {
    for (let r = 0; r < 12; r++) {
      const z = 6 + r * 17, v = tocDoLop(z), y = zY(z);
      for (let i = 0; i < 9; i++) {
        const x = ((i * 170 + r * 47 + (ST.giam ? 0 : tt * 120 * v * prog(tt, 2, 4))) % 1530) - 45;
        c.save(); c.globalAlpha = aNuoc * (0.35 + 0.65 * Math.min(1, v * 2.5));
        cham(c, x, y, 5, '#fff');
        if (v > 0.08) muiTen(c, x + 8, y, x + 8 + 70 * v, y, { color: 'rgba(255,255,255,.9)', w: 3, head: 10 });
        c.restore();
      }
    }
  }
  // thang độ sâu
  if (coChu()) {
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(70, S2.mat); c.lineTo(70, zY(260)); c.stroke();
    for (const z of [0, 100, 200]) { c.beginPath(); c.moveTo(62, zY(z)); c.lineTo(78, zY(z)); c.stroke(); chu(c, z + ' m', 88, zY(z) + 11, { sz: 30, w: 600, color: '#fff', haloColor: 'rgba(10,46,92,.6)' }); }
    const aNgoac = ep(tt, 5, 6.5);
    if (aNgoac > 0 && dayDu()) {
      c.save(); c.globalAlpha = aNgoac; c.strokeStyle = '#fff'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(190, S2.mat + 6); c.lineTo(178, S2.mat + 6); c.lineTo(178, zY(150)); c.lineTo(190, zY(150)); c.stroke(); c.restore();
      chu(c, ng('100–200 m: lớp gió khuấy được', '100–200 m: the layer the wind can stir'), 200, zY(80), { sz: 30, w: 600, color: '#fff', haloColor: 'rgba(10,46,92,.6)', a: aNgoac });
    }
  }
  // bộ đếm quãng đường theo ngày
  const aSo = ep(tt, 8, 9.5);
  if (aSo > 0 && coChu()) {
    const bx = 800, by = 108, bw = 610, bh = 232;
    // số ngày chạy 0 → 1 rồi đứng; quãng đường tăng tương ứng
    const ngay = ST.giam ? 1 : ep(tt, 10, 15), km = vn(17.28 * ngay, 0) + '–' + vn(25.92 * ngay, 0) + ' km';
    c.save(); c.globalAlpha = aSo;
    if (dayDu()) {
      rrect(c, bx, by, bw, bh, 16); c.fillStyle = 'rgba(255,255,255,.96)'; c.fill(); c.strokeStyle = C.orange; c.lineWidth = 3; c.stroke();
      chu(c, ng('Gió 10 m/s → nước 0,2–0,3 m/s', 'Wind 10 m/s → water 0.2–0.3 m/s'), bx + 24, by + 56, { sz: 34, w: 700, halo: false });
      chu(c, (LA_EN ? 'Day ' : 'Ngày ') + vn(ngay, 1).replace(/[,.]0$/, ''), bx + 24, by + 130, { sz: 32, w: 400, color: C.slate, halo: false });
      chu(c, km, bx + bw - 24, by + 134, { sz: 52, w: 700, align: 'right', color: C.orangeDark, halo: false });
      chu(c, ng('1 ngày = 86.400 s → 17–26 km', '1 day = 86,400 s → 17–26 km'), bx + 24, by + 200, { sz: 30, color: C.slate, halo: false });
    } else chu(c, km + ng('/ngày', '/day'), 1400, 190, { chinh: true, w: 700, align: 'right', color: C.orangeDark });
    c.restore();
  }
  chuThich(c, ng('Nước mặt chỉ chạy bằng 2–3% tốc độ gió.', 'Surface water moves at only 2–3% of the wind speed.'), 800, 362, 610, fade(tt, 11, 99));
  chuThich(c, ng('Hướng chảy thật lệch khỏi gió: xem bài Vận chuyển Ekman.', 'The real flow is deflected from the wind: see Ekman transport.'), 800, 806, 610, fade(tt, 15, 99), { color: C.slate });
}

/* ---------- Cảnh 3: Trái Đất toàn nước, dòng theo đai gió ---------- */
const P3 = { x0: 190, y0: 120, w: 1220, h: 640, lat0: 60 };
const Y3 = (lat) => P3.y0 + ((P3.lat0 - lat) / (2 * P3.lat0)) * P3.h;
/** Dòng mặt (tương đối) theo vĩ độ trên Trái Đất toàn nước: về tây ở 0–30°, về đông ở 30–60°. */
const dongVD = (lat) => { const a = Math.abs(lat); return a <= 30 ? -Math.sin((Math.PI * (a + 10)) / 40) : 0.8 * Math.sin((Math.PI * (a - 30)) / 30); };
function veDaiNen(c) {
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  rrect(c, P3.x0, P3.y0, P3.w, P3.h, 14); c.fillStyle = C.sea; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
  // tô nhẹ từng đới gió để thấy đới nào nằm giữa vĩ độ nào (góp ý Duyệt 2)
  c.save(); rrect(c, P3.x0, P3.y0, P3.w, P3.h, 14); c.clip();
  for (const [a, b, mau] of [[0, 30, 'rgba(232,119,34,.10)'], [-30, 0, 'rgba(232,119,34,.10)'], [30, 60, 'rgba(46,111,183,.10)'], [-60, -30, 'rgba(46,111,183,.10)']]) {
    c.fillStyle = mau; c.fillRect(P3.x0, Y3(b), P3.w, Y3(a) - Y3(b));
  }
  c.restore();
  for (const la of [60, 30, 0, -30, -60]) {
    const y = Y3(la), xd = la === 0;
    c.strokeStyle = xd ? C.navy : 'rgba(10,46,92,.35)'; c.lineWidth = xd ? 4 : 2; c.setLineDash(xd ? [] : [10, 8]);
    c.beginPath(); c.moveTo(P3.x0 - 10, y); c.lineTo(P3.x0 + P3.w, y); c.stroke(); c.setLineDash([]);
    // vạch vĩ độ ở lề trái, ngoài vùng nước: giữ ở mọi mức có chữ
    chu(c, xd ? '0°' : Math.abs(la) + '°' + (la > 0 ? ng('B', 'N') : ng('N', 'S')), P3.x0 - 18, y + (toiGian() ? 16 : 11), { nho: true, sz: 32, szTG: 46, chinh: true, w: 700, align: 'right', color: C.navy });
  }
  // tên đường xích đạo, ngay trên đường
  chu(c, ng('Xích đạo', 'Equator'), P3.x0 + 16, Y3(0) - 12, { sz: 32, szTG: 60, chinh: true, w: 700, color: C.navy });
}
function canh3(c, t) {
  const tt = t - 34;
  veDaiNen(c);
  c.save(); rrect(c, P3.x0, P3.y0, P3.w, P3.h, 14); c.clip();
  // dòng mặt: vệt cam chạy theo vĩ độ
  const aDong = ep(tt, 6, 8);
  if (aDong > 0) {
    for (let la = -56; la <= 56; la += 7) {
      if (Math.abs(la) < 2) continue;
      const v = dongVD(la), y = Y3(la);
      for (let i = 0; i < 10; i++) {
        const x = P3.x0 + ((((i * 140 + la * 17 + (ST.giam ? 0 : (tt - 6) * 70 * v)) % 1400) + 1400) % 1400) - 50;
        const L = 46 * Math.abs(v) + 6;
        muiTen(c, x, y, x + Math.sign(v) * L, y, { color: C.orange, w: 5, head: 14, a: aDong * (0.4 + 0.6 * Math.abs(v)) });
      }
    }
  }
  // gió: mũi tên xám, mậu dịch thổi về tây và về xích đạo, gió tây thổi về đông và về cực
  const aGio = ep(tt, 0.5, 2.5) * (1 - 0.55 * ep(tt, 7, 9));
  for (const la of [-48, -15, 15, 48]) for (let i = 0; i < 6; i++) {
    const s = Math.sign(la), tay = Math.abs(la) < 30, x = P3.x0 + 110 + i * 215, y = Y3(la);
    const dx = (tay ? -1 : 1) * 70, dy = (tay ? 1 : -1) * s * 20; // mậu dịch: về tây và về xích đạo; gió tây: về đông và về cực
    muiTenVien(c, x - dx / 2, y - dy / 2, x + dx / 2, y + dy / 2, { color: 'rgba(84,110,143,.9)', w: 5, head: 18, a: aGio });
  }
  c.restore();
  // nhãn đai gió (giữ ở tối giản)
  const aN = ep(tt, 2, 3.5);
  const tg3 = toiGian();
  for (const [la, s, vd] of [[15, ng('Gió mậu dịch', 'Trade winds'), '0–30°'], [-15, ng('Gió mậu dịch', 'Trade winds'), '0–30°'], [45, ng('Gió tây', 'Westerlies'), '30–60°'], [-45, ng('Gió tây', 'Westerlies'), '30–60°']])
    nhanHop(c, tg3 ? s : s + ' (' + vd + ')', P3.x0 + P3.w - 12, Y3(la) + (tg3 ? 22 : 12), { align: 'right', sz: 32, chinh: true, a: aN, color: Math.abs(la) < 30 ? C.orangeDark : C.cold });
  chuThich(c, ng('Gió mậu dịch → dòng về tây', 'Trade winds → westward current'), P3.x0, 790, 620, fade(tt, 8, 99), { vien: C.orange });
  chuThich(c, ng('Gió tây → dòng về đông', 'Westerlies → eastward current'), P3.x0 + P3.w, 790, 620, fade(tt, 10, 99), { right: true, vien: C.orange });
}

/* ---------- Mô hình bồn (cảnh 4, 5): đường dòng tính sẵn ---------- */
const MUC = [0.12, 0.3, 0.5, 0.7, 0.88];
const SO_BUOC_BETA = 7; // các mức β từ 0 tới β đầy đủ, để vòng biến dạng dần
const MH = { dong: [], hat0: null, hatB: null, so: null };
/** Đổi thứ tự điểm cho cùng chiều dòng chảy (theo vận tốc tại điểm đầu). */
function theoChieu(duong, coBeta, bon) {
  const [x0, y0] = duong[0], [x1, y1] = duong[1];
  const [u, v] = vanToc(x0, y0, coBeta, bon);
  return u * (x1 - x0) + v * (y1 - y0) < 0 ? duong.slice().reverse() : duong;
}
function chuanBiMoHinh() {
  if (MH.dong.length) return;
  for (let k = 0; k < SO_BUOC_BETA; k++) {
    const s = k / (SO_BUOC_BETA - 1), bon = { ...BON, beta: BON.beta * s }, coBeta = s > 0;
    MH.dong.push(duongDong(coBeta, MUC, bon, 161, 81).map((ds) => ds.map((d) => theoChieu(d, coBeta, bon))));
  }
  // hạt trôi: 10 s hoạt hình ≈ K giây thật, 30 khung/s, mỗi khung 4 bước RK4 con
  const K = 3e6, NK = 300, dt = K / 30 / 4;
  const hat = (coBeta) => {
    const ds = [];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) {
      let x = BON.Lx * (0.06 + 0.125 * i + (j % 2) * 0.03), y = BON.Ly * (0.14 + 0.18 * j);
      const p = new Float32Array(NK * 2);
      for (let n = 0; n < NK; n++) {
        p[2 * n] = x; p[2 * n + 1] = y;
        for (let m = 0; m < 4; m++) {
          const f = (a, b) => vanToc(clamp(a, 0, BON.Lx), clamp(b, 0, BON.Ly), coBeta);
          const k1 = f(x, y), k2 = f(x + k1[0] * dt / 2, y + k1[1] * dt / 2), k3 = f(x + k2[0] * dt / 2, y + k2[1] * dt / 2), k4 = f(x + k3[0] * dt, y + k3[1] * dt);
          x = clamp(x + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), 2e3, BON.Lx - 2e3);
          y = clamp(y + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]), 2e3, BON.Ly - 2e3);
        }
      }
      ds.push(p);
    }
    return ds;
  };
  MH.hat0 = hat(false); MH.hatB = hat(true);
  // số cho bảng: v lớn nhất ở nửa tây và |v| lớn nhất ở nửa đông, giữa bồn
  const bang = (coBeta) => {
    let tay = 0, dong = 0;
    for (let i = 0; i <= 600; i++) {
      const x = (BON.Lx * i) / 600, v = vanToc(x, BON.Ly / 2, coBeta)[1];
      if (x < BON.Lx / 2) tay = Math.max(tay, v); else dong = Math.max(dong, -v);
    }
    return { tay, dong };
  };
  MH.so = { tat: bang(false), bat: bang(true) };
}
/** Vẽ đường dòng một bồn vào khung (x, y, w, h); lat: true lật Nam bán cầu; dash chạy theo chiều dòng. */
function veBon(c, ds, kh, o = {}) {
  const X = (x) => kh.x + (x / BON.Lx) * kh.w, Y = (y) => (o.lat ? kh.y + (y / BON.Ly) * kh.h : kh.y + kh.h - (y / BON.Ly) * kh.h);
  ds.forEach((muc, i) => {
    for (const d of muc) {
      c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
      c.strokeStyle = o.mau ? o.mau(i) : C.ocean; c.lineWidth = o.w || 3.5; c.lineCap = 'round'; c.lineJoin = 'round';
      if (o.dash) { c.setLineDash(o.dash); c.lineDashOffset = -(o.chay || 0); }
      c.beginPath(); d.forEach(([x, y], k) => (k ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); c.closePath(); c.stroke();
      c.restore();
    }
  });
}
/** Mũi tên cong chỉ chiều quay ở tâm bồn. */
function chieuQuay(c, x, y, r, cungChieuKim, a = 1, mau = C.navy) {
  c.save(); c.globalAlpha *= a; c.strokeStyle = mau; c.lineWidth = 6; c.lineCap = 'round';
  const g0 = -2.4, g1 = 1.9;
  c.beginPath(); c.arc(x, y, r, cungChieuKim ? g0 : -g0, cungChieuKim ? g1 : -g1, !cungChieuKim); c.stroke();
  const ge = cungChieuKim ? g1 : -g1, ex = x + r * Math.cos(ge), ey = y + r * Math.sin(ge);
  const tg = ge + (cungChieuKim ? Math.PI / 2 : -Math.PI / 2);
  muiTen(c, ex - Math.cos(tg) * 10, ey - Math.sin(tg) * 10, ex + Math.cos(tg) * 8, ey + Math.sin(tg) * 8, { color: mau, w: 6, head: 22 });
  c.restore();
}

/* ---------- Cảnh 4: lục địa chắn, dòng khép thành vòng ---------- */
const B4 = { x: 140, w: 700, h: 340, yB: 120, yN: 530 };
function canh4(c, t) {
  const tt = t - 52;
  chuanBiMoHinh();
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const vao = ep(tt, 0.5, 4); // lục địa trượt vào
  const khung = [{ y: B4.yB, lat: false }, { y: B4.yN, lat: true }];
  // biển nền rộng, thu hẹp lại vào bồn khi lục địa vào
  for (const k of khung) { rrect(c, B4.x - 300 * (1 - vao), k.y, B4.w + 600 * (1 - vao), B4.h, 12); c.fillStyle = C.sea; c.fill(); }
  // xích đạo
  const yXD = (B4.yB + B4.h + B4.yN) / 2;
  c.strokeStyle = 'rgba(10,46,92,.5)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(40, yXD); c.lineTo(930, yXD); c.stroke();
  chu(c, ng('Xích đạo', 'Equator'), 50, yXD - 10, { sz: 30, w: 600, color: C.navy });
  // dải dòng thẳng (như cảnh 3) mờ dần, vòng hiện dần
  const aDai = 1 - ep(tt, 4, 7), aVong = ep(tt, 4.5, 8);
  if (aDai > 0) for (const k of khung) {
    c.save(); rrect(c, B4.x - 300 * (1 - vao), k.y, B4.w + 600 * (1 - vao), B4.h, 12); c.clip();
    for (let j = 1; j < 7; j++) {
      const yy = j / 7, u = -Math.cos(Math.PI * yy), y = k.lat ? k.y + yy * B4.h : k.y + B4.h - yy * B4.h;
      for (let i = 0; i < 8; i++) {
        const x = B4.x - 300 + ((((i * 170 + j * 41 + (ST.giam ? 0 : tt * 60 * u)) % 1360) + 1360) % 1360);
        muiTen(c, x, y, x + Math.sign(u) * (40 * Math.abs(u) + 8), y, { color: C.orange, w: 5, head: 14, a: aDai * (0.4 + 0.6 * Math.abs(u)) });
      }
    }
    c.restore();
  }
  if (aVong > 0) for (const k of khung) {
    veBon(c, MH.dong[0], { x: B4.x, y: k.y, w: B4.w, h: B4.h }, { lat: k.lat, a: aVong, dash: [26, 16], chay: ST.giam ? 0 : tt * 40, mau: (i) => (i >= 3 ? C.orangeDark : C.ocean) });
    chieuQuay(c, B4.x + B4.w / 2, k.y + B4.h / 2, 36, !k.lat, ep(tt, 8, 9.5), k.lat ? C.cold : C.orangeDark);
  }
  // lục địa hai bên
  for (const k of khung) {
    const wl = 80, xl = B4.x - wl - 260 * (1 - vao), xr = B4.x + B4.w + 260 * (1 - vao);
    c.save(); c.globalAlpha = ep(tt, 0, 1);
    c.fillStyle = C.land; c.strokeStyle = C.landLine; c.lineWidth = 1.5;
    c.fillRect(xl, k.y - 6, wl, B4.h + 12); c.strokeRect(xl, k.y - 6, wl, B4.h + 12);
    c.fillRect(xr, k.y - 6, wl, B4.h + 12); c.strokeRect(xr, k.y - 6, wl, B4.h + 12);
    c.restore();
  }
  if (coChu()) {
    nhanHop(c, ng('Bắc bán cầu', 'Northern Hemisphere'), B4.x + 12, B4.yB + 44, { sz: 30 });
    nhanHop(c, ng('Nam bán cầu', 'Southern Hemisphere'), B4.x + 12, B4.yN + B4.h - 14, { sz: 30 });
  }
  const aQ = ep(tt, 8, 9.5);
  if (coChu() && aQ > 0) {
    if (toiGian()) {
      // tối giản: nhãn ra cột phải (trống vì chú thích ẩn), hai dòng, không che vòng
      for (const [s, y0, col] of [[ng(['Theo chiều', 'kim đồng hồ'], ['Clockwise', '']), B4.yB, C.orangeDark], [ng(['Ngược chiều', 'kim đồng hồ'], ['Anti-', 'clockwise']), B4.yN, C.cold]])
        s.forEach((d, i) => d && chu(c, d, 900, y0 + B4.h / 2 - 10 + i * 72, { chinh: true, w: 700, color: col, a: aQ }));
    } else {
      nhanHop(c, ng('Theo chiều kim đồng hồ', 'Clockwise'), B4.x + B4.w / 2, B4.yB + B4.h / 2 + 80, { align: 'center', sz: 32, a: aQ, color: C.orangeDark });
      nhanHop(c, ng('Ngược chiều kim đồng hồ', 'Anticlockwise'), B4.x + B4.w / 2, B4.yN + B4.h / 2 + 80, { align: 'center', sz: 32, a: aQ, color: C.cold });
    }
  }
  chuThich(c, ng('Lục địa chắn, dòng khép thành vòng.', 'Continents block it: the flow closes into a gyre.'), 940, 150, 470, fade(tt, 5, 99), { vien: C.orange });
  chuThich(c, ng('Vì sao lệch phải: xem bài Hiệu ứng Coriolis.', 'Why it turns right: see The Coriolis effect.'), 940, 560, 470, fade(tt, 10, 99), { color: C.slate });
}

/* ---------- Cảnh 5: dòng biên tây (tự do, lap 24) ---------- */
const PHA5 = 9; // tự đổi: 0–9 s Coriolis như nhau, 9–24 s Coriolis đổi theo vĩ độ
const B5 = { x: 120, y: 200, w: 860, h: 430 };
function canh5(c, tLap) {
  chuanBiMoHinh();
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  // t: giờ riêng của trạng thái đang hiện; chế độ chọn tay lặp lại mỗi 12 s như trước
  const tuDong = DK.coriolis === 'tu-dong';
  const bat = tuDong ? tLap >= PHA5 : DK.coriolis === 'bat';
  const t = tuDong ? (bat ? tLap - PHA5 : tLap) : tLap % 12;
  // khi bật: vòng biến dạng dần về bờ tây trong 3 s đầu mỗi vòng lặp; giảm chuyển động: hình cuối luôn
  const s = bat ? (ST.giam ? 1 : ep(t, 0, 3)) : 0;
  const ks = Math.round(s * (SO_BUOC_BETA - 1));
  rrect(c, B5.x, B5.y, B5.w, B5.h, 10); c.fillStyle = C.sea; c.fill();
  c.fillStyle = C.land; c.strokeStyle = C.landLine; c.lineWidth = 1.5;
  c.fillRect(B5.x - 60, B5.y - 8, 52, B5.h + 16); c.strokeRect(B5.x - 60, B5.y - 8, 52, B5.h + 16);
  c.fillRect(B5.x + B5.w + 8, B5.y - 8, 52, B5.h + 16); c.strokeRect(B5.x + B5.w + 8, B5.y - 8, 52, B5.h + 16);
  veBon(c, MH.dong[ks], B5, { w: 3, mau: (i) => (i >= 3 ? 'rgba(10,46,92,.75)' : 'rgba(27,78,143,.5)') });
  // hạt trôi (tính sẵn theo nghiệm Stommel)
  const ds = bat ? MH.hatB : MH.hat0, t0 = bat ? 3 : 0;
  const aHat = ST.giam ? 0 : fade(t, t0, tuDong ? (bat ? 12.9 : PHA5 - 0.2) : 9.98, 0.4);
  if (aHat > 0) {
    const n = clamp(Math.floor((t - t0) * 30), 0, 299);
    c.save(); c.globalAlpha = aHat;
    for (const p of ds) {
      const X = (x) => B5.x + (x / BON.Lx) * B5.w, Y = (y) => B5.y + B5.h - (y / BON.Ly) * B5.h;
      c.strokeStyle = 'rgba(240,120,0,.55)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
      for (let m = Math.max(0, n - 12); m <= n; m++) (m === Math.max(0, n - 12) ? c.moveTo(X(p[2 * m]), Y(p[2 * m + 1])) : c.lineTo(X(p[2 * m]), Y(p[2 * m + 1])));
      c.stroke();
      cham(c, X(p[2 * n]), Y(p[2 * n + 1]), 5.5, C.orange, '#fff');
    }
    c.restore();
  }
  // lề phải: mũi tên f theo vĩ độ (tắt: bằng nhau; bật: dài dần lên phía bắc)
  const fx = B5.x + B5.w + 110;
  for (let j = 0; j < 4; j++) {
    const yy = (j + 0.5) / 4, y = B5.y + B5.h - yy * B5.h, L = lerp(60, 22 + 90 * yy, s);
    muiTen(c, fx, y, fx + L, y, { color: C.green, w: 6, head: 18 });
  }
  if (coChu()) {
    chu(c, 'f', fx, B5.y - 14, { sz: 36, w: 700, it: true, color: C.green });
    chu(c, ng('Bắc', 'North'), fx + 40, B5.y + 10, { sz: 30, color: C.slate });
    chu(c, ng('Nam', 'South'), fx + 40, B5.y + B5.h + 4, { sz: 30, color: C.slate });
    chuLon(c, bat ? ng('Coriolis mạnh dần lên phía bắc', 'Coriolis grows towards the north') : ng('Coriolis như nhau ở mọi vĩ độ', 'The same Coriolis at every latitude'), B5.x, toiGian() ? 176 : 168, { sz: 36, color: bat ? C.green : C.navy });
    if (bat) nhanHop(c, toiGian() ? ng('Ngoài bài giảng', 'Beyond the lecture') : ng('Bổ sung ngoài bài giảng: Stommel (1948)', 'Beyond the lecture: Stommel (1948)'), B5.x + B5.w, B5.y + B5.h + (toiGian() ? 90 : 56), { align: 'right', sz: 30, chinh: true, color: C.orangeDark, vien: C.orange });
    if (bat && toiGian() && s > 0.99) chu(c, ng('Bờ tây nhanh gấp hàng chục lần', 'West side: tens of times faster'), B5.x, B5.y + B5.h + 190, { chinh: true, w: 700, color: C.orangeDark });
  }
  // bảng bờ tây / bờ đông (số tính từ mô hình)
  if (dayDu()) {
    const so = MH.so[bat && s > 0.99 ? 'bat' : 'tat'];
    const bx = B5.x - 60, by = B5.y + B5.h + 84, cw = LA_EN ? [240, 280, 250] : [280, 250, 250];
    const hang = [
      ['', ng('Bờ tây', 'West side'), ng('Bờ đông', 'East side')],
      [ng('Tốc độ lớn nhất', 'Peak speed'), vn(so.tay, 2) + ' m/s', vn(so.dong, bat && s > 0.99 ? 3 : 2) + ' m/s'],
    ];
    hang.push([ng('Bề rộng dòng', 'Current width'), bat && s > 0.99 ? ng('hẹp, ≈ 100 km', 'narrow, ≈ 100 km') : ng('như nhau', 'the same'), bat && s > 0.99 ? ng('rộng, chậm', 'broad, slow') : ng('như nhau', 'the same')]);
    const rh = 50, tw = cw[0] + cw[1] + cw[2];
    rrect(c, bx, by, tw, rh * hang.length + 16, 12); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
    hang.forEach((h, i) => {
      let x = bx + 18;
      h.forEach((o, k) => { chu(c, o, x, by + 8 + rh * (i + 0.72), { sz: 30, w: i === 0 || k === 0 ? 700 : 600, color: k === 1 && i > 0 ? C.orangeDark : k === 2 && i > 0 ? C.cold : C.ink, halo: false }); x += cw[k]; });
    });
  }
  chuThich(c, ng('Dòng về bắc dồn sát bờ tây nên chảy rất nhanh.', 'Northward flow crowds to the west, so it runs fast.'), 870, 720, 540, bat ? fade(t, 3.5, 99) : 0);
  chuThich(c, tuDong ? ng('Sắp đổi: Coriolis mạnh dần lên phía bắc.', 'Next: Coriolis grows towards the north.') : ng('Bật “Coriolis đổi theo vĩ độ” để so sánh.', 'Switch on “Coriolis varies with latitude” to compare.'), 870, 720, 540, bat ? 0 : 1, { color: C.slate });
  if (tuDong) {
    // thanh nhỏ: đang ở trạng thái nào trong vòng 24 s
    const x = 1100, y = 662, w = 300, w1 = (w - 8) * (PHA5 / 24);
    c.save(); c.globalAlpha = 0.9;
    rrect(c, x, y, w1, 12, 6); c.fillStyle = bat ? 'rgba(10,46,92,.22)' : C.navy; c.fill();
    rrect(c, x + w1 + 8, y, w - w1 - 8, 12, 6); c.fillStyle = bat ? C.green : 'rgba(30,123,74,.25)'; c.fill();
    c.restore();
  }
}

/* ---------- Cảnh 6: năm vòng hoàn lưu trên bản đồ thế giới ---------- */
const P6 = { x0: 40, y0: 112, w: 1360, lon0: 20, lat1: 66, lat0: -72 };
P6.k = P6.w / 360; P6.h = (P6.lat1 - P6.lat0) * P6.k;
const X6 = (lon) => P6.x0 + ((((lon - P6.lon0) % 360) + 360) % 360) * P6.k, Y6 = (lat) => P6.y0 + (P6.lat1 - lat) * P6.k;
// vòng sơ đồ: tâm (kinh độ 0–360 tính từ Greenwich), nửa trục, chiều (1 thuận kim đồng hồ), lệch tâm về tây cho dòng biên tây hẹp
const VONG = [
  { ten: ng('Bắc Thái Bình Dương', 'North Pacific'), lon: 180, lat: 28, rx: 55, ry: 13, cw: 1, ma: [ng('Kuroshio', 'Kuroshio'), ng('California', 'California')] },
  { ten: ng('Nam Thái Bình Dương', 'South Pacific'), dyT: 56, dxT: LA_EN ? 16 : 0, dyD: -50, lon: 210, lat: -28, rx: 66, ry: 13, cw: -1, ma: [ng('Đông Úc', 'E. Australian'), ng('Peru', 'Peru')] },
  { ten: ng('Bắc Đại Tây Dương', 'North Atlantic'), lon: 318, lat: 30, rx: 32, ry: 12, cw: 1, ma: ['Gulf Stream', ng('Canary', 'Canary')] },
  { ten: ng('Nam Đại Tây Dương', 'South Atlantic'), dyT: -30, xD: 1395, dyD: -50, lon: 338, lat: -26, rx: 24, ry: 11, cw: -1, ma: [ng('Brazil', 'Brazil'), ng('Benguela', 'Benguela')] },
  { ten: ng('Ấn Độ Dương', 'Indian Ocean'), dyD: -24, lon: 75, lat: -28, rx: 38, ry: 11, cw: -1, ma: [ng('Agulhas', 'Agulhas'), ng('Tây Úc', 'W. Australian')] },
];
/** Điểm trên vòng sơ đồ: u ∈ [0, 1), đi theo chiều dòng; phía tây bị ép hẹp. */
function diemVong(v, u) {
  const g = (v.cw > 0 ? -1 : 1) * u * TAU;
  let cx = Math.cos(g); const sy = Math.sin(g);
  cx = cx < 0 ? cx * 0.7 : cx; // nửa tây hẹp lại
  return [v.lon + cx * v.rx, v.lat + sy * v.ry];
}
function veTheGioi(c) {
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  c.save(); rrect(c, P6.x0, P6.y0, P6.w, P6.h, 12); c.clip();
  c.fillStyle = C.sea; c.fillRect(P6.x0, P6.y0, P6.w, P6.h);
  c.fillStyle = C.land; c.strokeStyle = C.landLine; c.lineWidth = 1; c.lineJoin = 'round';
  for (const doi of [0, 360]) {
    c.beginPath();
    for (const p of THE_GIOI) p.forEach(([lo, la], i) => { const x = P6.x0 + (lo + doi - P6.lon0) * P6.k, y = Y6(la); if (i) c.lineTo(x, y); else c.moveTo(x, y); });
    c.fill('nonzero'); c.stroke();
  }
  c.restore();
  c.strokeStyle = C.line; c.lineWidth = 1.5; rrect(c, P6.x0, P6.y0, P6.w, P6.h, 12); c.stroke();
}
function canh6(c, t) {
  const tt = t - 72;
  veTheGioi(c);
  c.save(); rrect(c, P6.x0, P6.y0, P6.w, P6.h, 12); c.clip();
  // dòng vòng cực Nam Cực: chảy về đông quanh Nam Cực
  const aACC = ep(tt, 9, 11);
  if (aACC > 0) for (const la of [-52, -57]) for (let i = 0; i < 14; i++) {
    const lo = P6.lon0 + ((i * 360) / 14 + (ST.giam ? 0 : tt * 9) + (la === -52 ? 12 : 0)) % 360;
    muiTen(c, X6(lo), Y6(la), X6(lo) + 46, Y6(la), { color: C.cold, w: 5, head: 15, a: aACC });
  }
  // dòng ngược xích đạo ở Thái Bình Dương (khoảng 5°B)
  const aECC = ep(tt, 11, 12.5);
  if (aECC > 0 && !toiGian()) for (let i = 0; i < 6; i++) {
    const lo = 135 + ((i * 22 + (ST.giam ? 0 : tt * 6)) % 132);
    muiTen(c, X6(lo), Y6(6), X6(lo) + 30, Y6(6), { color: C.slate, w: 4, head: 12, a: aECC });
  }
  // năm vòng: hiện lần lượt; nửa tây ấm (cam), nửa đông lạnh (xanh)
  VONG.forEach((v, k) => {
    const a = ep(tt, 1 + k * 1.3, 2.3 + k * 1.3); if (a <= 0) return;
    const N = 72;
    for (let n = 0; n < N; n++) {
      const [lo1, la1] = diemVong(v, n / N), [lo2, la2] = diemVong(v, (n + 1) / N);
      const tay = lo1 < v.lon;
      c.save(); c.globalAlpha = a; c.strokeStyle = tay ? C.orange : C.cold; c.lineWidth = tay ? 7 : 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(X6(lo1), Y6(la1)); c.lineTo(X6(lo2), Y6(la2)); c.stroke(); c.restore();
    }
    // mũi tên chạy theo chiều vòng
    for (let m = 0; m < 4; m++) {
      const u = (m / 4 + (ST.giam ? 0 : tt * 0.05)) % 1, [lo1, la1] = diemVong(v, u), [lo2, la2] = diemVong(v, u + 0.02);
      const tay = lo1 < v.lon;
      muiTen(c, X6(lo1), Y6(la1), X6(lo2), Y6(la2), { color: tay ? C.orangeDark : C.ocean, w: 4, head: 20, a });
    }
  });
  // vật nổi gom về tâm vòng Bắc Thái Bình Dương
  const aRac = ep(tt, 13, 14.5);
  if (aRac > 0) {
    const v = VONG[0], gom = ST.giam ? 1 : ep(tt, 14, 22);
    for (let i = 0; i < 46; i++) {
      const g0 = i * 2.399, r0 = 0.15 + 0.6 * ((i * 0.618) % 1);
      const r = r0 * (1 - 0.82 * gom), g = g0 - (ST.giam ? 0 : tt * 0.25);
      cham(c, X6(v.lon + Math.cos(g) * r * v.rx * 0.8), Y6(v.lat + Math.sin(g) * r * v.ry * 0.75), 3.5, `rgba(84,110,143,${0.8 * aRac})`);
    }
  }
  // hai quần đảo của Việt Nam: chấm phóng to quanh tâm mỗi quần đảo (sơ đồ, không theo tỉ lệ; góp ý Duyệt 2)
  for (const cum of [PARACEL, SPRATLY]) {
    const tx = cum.reduce((a, p) => a + p[0], 0) / cum.length, ty = cum.reduce((a, p) => a + p[1], 0) / cum.length;
    for (const [lo, la] of cum) cham(c, X6(tx + (lo - tx) * 2.2), Y6(ty + (la - ty) * 2.2), 2.6, '#7A6A4E');
  }
  c.restore();
  // nhãn Biển Đông và hai quần đảo: mức đầy đủ đặt trên đất liền châu Á; mức tối giản đặt dưới bản đồ (chỗ trống)
  // nhãn nhỏ đặt ngay bên trái chấm (trên bán đảo Đông Dương và vịnh Bengal), không kéo đường dẫn dài
  const oQ = { nho: true, sz: 20, szTG: 26, chinh: true, w: 500, align: 'right', nen: 'rgba(255,255,255,.82)' }, tg6 = toiGian();
  nhanBD(c, ng('*Hoàng Sa* (Việt Nam)', '*Hoang Sa* (Vietnam)'), X6(109.5), Y6(16.4) - (tg6 ? 34 : 28), oQ);
  nhanBD(c, ng('*Trường Sa* (Việt Nam)', '*Truong Sa* (Vietnam)'), X6(109.5), Y6(9.6) - (tg6 ? 2 : 0), oQ);
  if (dayDu()) nhanBD(c, ng('Biển Đông', 'East Vietnam Sea'), X6(109.5), Y6(16.4) - 62, { ...oQ, chinh: false, sz: 20, wt: 700 });
  // tên vòng (giữ ở tối giản)
  VONG.forEach((v, k) => {
    const a = ep(tt, 1.5 + k * 1.3, 2.8 + k * 1.3); if (a <= 0) return;
    // tối giản: tên đại dương ghi một lần mỗi đại dương (bên dưới), không ghi tên từng vòng
    if (!dayDu()) return;
    nhanHop(c, v.ten, X6(v.lon + v.rx * 0.2), Y6(v.lat + (v.cw > 0 ? v.ry + 2 : -v.ry - 2)) + (v.cw > 0 ? -4 : 32), { align: 'center', sz: 30, a });
    const [loT, laT] = [v.lon - v.rx * 0.7, v.lat], [loD, laD] = [v.lon + v.rx, v.lat];
    chu(c, v.ma[0], X6(loT) - 8 + (v.dxT || 0), Y6(laT) + (v.cw > 0 ? -14 : 30) + (v.dyT || 0), { sz: 30, w: 600, color: C.orangeDark, align: 'right', a });
    if (v.xD) chu(c, v.ma[1], v.xD, Y6(laD) + v.dyD, { sz: 30, w: 600, color: C.cold, align: 'right', a });
    else chu(c, v.ma[1], X6(loD) + 8, Y6(laD) + 10 + (v.dyD || 0), { sz: 30, w: 600, color: C.cold, a });
  });
  // tối giản: tên ba đại dương ở khoảng trống giữa các vòng (góp ý Duyệt 2: sinh viên phải nhận ra đại dương)
  if (toiGian()) {
    const aTen = ep(tt, 1.5, 3);
    for (const [s, lo, la] of [[ng('Thái Bình Dương', 'Pacific Ocean'), 205, 2], [ng('Đại Tây Dương', 'Atlantic Ocean'), 330, 2], [ng('Ấn Độ Dương', 'Indian Ocean'), 70, -8]])
      nhanHop(c, s, X6(lo), Y6(la) + 18, { align: 'center', chinh: true, nho: true, szTG: 40, w: 700, color: C.navy, a: aTen, nen: 'rgba(255,255,255,.8)' });
  }
  if (aACC > 0) nhanHop(c, ng('Dòng vòng cực Nam Cực', 'Antarctic Circumpolar Current') + (dayDu() ? ng(' ≈ 173 Sv', ' ≈ 173 Sv') : ''), X6(200), Y6(-62) + 14, { align: 'center', sz: 30, a: aACC, color: C.cold });
  if (aECC > 0 && dayDu()) nhanHop(c, ng('Dòng ngược xích đạo', 'Equatorial Countercurrent'), X6(200), Y6(6) + 48, { align: 'center', sz: 30, a: aECC });
  // chú giải màu và hai chú thích
  const yCG = P6.y0 + P6.h + 26;
  if (dayDu()) {
    c.save(); c.globalAlpha = ep(tt, 2, 3);
    c.strokeStyle = C.orange; c.lineWidth = 7; c.beginPath(); c.moveTo(60, yCG); c.lineTo(110, yCG); c.stroke();
    chu(c, ng('dòng ấm', 'warm current'), 120, yCG + 11, { sz: 30, w: 600 });
    c.strokeStyle = C.cold; c.lineWidth = 5; c.beginPath(); c.moveTo(LA_EN ? 340 : 300, yCG); c.lineTo(LA_EN ? 390 : 350, yCG); c.stroke();
    chu(c, ng('dòng lạnh', 'cold current'), LA_EN ? 400 : 360, yCG + 11, { sz: 30, w: 600 });
    c.restore();
  }
  chuThich(c, ng('Bờ tây mang nước ấm lên cực, bờ đông mang nước lạnh về.', 'West: warm water goes poleward. East: cold water comes back.'), 40, yCG + 36, 670, fade(tt, 8, 99), { vien: C.orange });
  chuThich(c, ng('Rác tụ ở tâm vòng: mảng Bắc Thái Bình Dương ≈ 1,6 triệu km².', 'Debris collects at gyre centres: ≈ 1.6 million km² in the North Pacific.'), 1400, yCG + 36, 670, fade(tt, 15, 99), { right: true });
}

/* ---------- Cảnh 7–8: Biển Đông theo dữ liệu (gió ERA5, dòng chảy GLORYS12V1, du-lieu.js) ---------- */
const BD = { hat: {}, gio: {}, chaiDuong: {}, km: {} };
const CHU_KY_HAT = 12;   // 48 điểm × 6 giờ = 12 ngày dòng chảy chạy hết trong 12 giây: 1 giây ≈ 1 ngày
function chuanBiBienDong() {
  for (const k of ['thang-1', 'thang-7']) {
    BD.hat[k] = taoHat(DONG, k, 1100, k === 'thang-1' ? 11 : 17);
    // mũi tên gió mỗi 2°, chỉ trên biển (nơi có dòng chảy)
    const ds = [];
    for (let lo = 104; lo <= 120; lo += 2) for (let la = 6; la <= 22; la += 2) {
      if (!noiSuy(DONG, k, lo, la)) continue;
      const g = noiSuy(GIO, k, lo, la); if (g) ds.push([lo, la, g[0], g[1]]);
    }
    BD.gio[k] = ds;
    BD.chaiDuong[k] = CHAI[k].map(([lo, la]) => [MX(lo), MY(la)]);
    BD.km[k] = CHAI.km[k];
  }
}
const mauThang = (k) => (k === 'thang-1' ? C.cold : C.orange);
const kmTron = (k) => vn(Math.round(BD.km[k] / 10) * 10);
function veGio(c, k, a) {
  for (const [lo, la, u, v] of BD.gio[k]) {
    const x = MX(lo), y = MY(la), L = 6.5; // 6,5 px cho 1 m/s
    muiTen(c, x - (u * L) / 2, y + (v * L) / 2, x + (u * L) / 2, y - (v * L) / 2, { color: 'rgba(84,110,143,.4)', w: 2.5, head: 10, a });
  }
}
function veHatBD(c, k, t, a) {
  const hat = BD.hat[k], tp = ST.giam ? 0 : t, soVet = 10, dtVet = ST.giam ? 0.3 : 0.22;
  c.save(); rrect(c, MAP.x0, MAP.y0, MAP.w, MAP.h, 14); c.clip();
  c.lineCap = 'round'; c.lineWidth = 2.6;
  for (let i = 0; i < hat.duong.length; i++) {
    const p = viTriHat(hat, i, tp, CHU_KY_HAT); if (!p) continue;
    const tu = tuoiHat(hat, i, tp, CHU_KY_HAT);
    c.globalAlpha = a * Math.min(1, tu * 10, (1 - tu) * 10) * 0.85;
    c.strokeStyle = C.navy; c.beginPath(); c.moveTo(MX(p[0]), MY(p[1]));
    for (let j = 1; j <= soVet; j++) {
      const tj = tp - j * dtVet; if (tuoiHat(hat, i, tj, CHU_KY_HAT) > tu) break;   // không nối qua lúc hạt sinh lại
      const q = viTriHat(hat, i, tj, CHU_KY_HAT); if (!q) break;
      c.lineTo(MX(q[0]), MY(q[1]));
    }
    c.stroke();
    c.fillStyle = C.navy; c.fillRect(MX(p[0]) - 1.6, MY(p[1]) - 1.6, 3.2, 3.2);
  }
  c.restore();
}
/** Mũi tên cong lớn đánh dấu một dòng (đi qua các điểm kinh vĩ), có viền trắng. */
function muiTenDong(c, diem, mau, a) {
  if (a <= 0.001) return;
  const P = diem.map(([lo, la]) => [MX(lo), MY(la)]);
  c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, col] of [[15, 'rgba(255,255,255,.85)'], [9, mau]]) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  }
  c.restore();
  const [x1, y1] = P[P.length - 2], [x2, y2] = P[P.length - 1];
  muiTenVien(c, x1, y1, x2, y2, { color: mau, w: 9, head: 30, a });
}
const DONG_NOI_BAT = {
  'thang-1': [
    { diem: [[109.75, 15.6], [109.45, 13.2], [109.0, 11.2], [107.9, 9.6]], nhan: ng('Dòng dọc bờ\nvề tây nam', 'Coastal current\nto the southwest'), x: LA_EN ? 108.0 : 107.2, y: 14.3, align: 'right' },
    { diem: [[121.1, 20.7], [120.0, 20.75], [118.6, 20.3]], nhan: ng('Nước vào qua eo Luzon', 'Inflow via Luzon Strait'), x: 121.2, y: 22.05, align: 'right' },
  ],
  'thang-7': [
    { diem: [[109.3, 12.3], [109.55, 14.2], [109.9, 16.2]], nhan: ng('Dòng dọc bờ\nvề bắc', 'Coastal current\nto the north'), x: LA_EN ? 108.2 : 107.3, y: 14.3, align: 'right' },
    { diem: [[109.4, 11.25], [111.0, 11.7], [113.6, 11.2]], nhan: ng('Dòng tách bờ\nra phía đông', 'Offshore jet\nto the east'), x: LA_EN ? 110.3 : 111.3, y: 13.7, align: 'left' },
  ],
};
function canh7(c, t) {
  const tuDong = DK.thang === 'tu-dong', k = tuDong ? (t < 12 ? 'thang-1' : 'thang-7') : DK.thang;
  veBienDong(c);
  veGio(c, k, 1);
  veHatBD(c, k, t % CHU_KY_HAT, 1);
  for (const d of DONG_NOI_BAT[k]) muiTenDong(c, d.diem, mauThang(k), 0.75);
  nhanBienDong(c);
  if (dayDu()) for (const d of DONG_NOI_BAT[k]) nhanBD(c, d.nhan, MX(d.x), MY(d.y), { align: d.align, sz: 30, w: 420, nen: 'rgba(255,255,255,.92)' });
  const thang1 = k === 'thang-1', mau = thang1 ? C.cold : C.orangeDark;
  const xoay = thang1 ? ng('Xoáy thuận', 'Cyclonic') : ng('Xoáy nghịch', 'Anticyclonic');
  if (toiGian()) {
    // tối giản: tháng, gió, chiều xoáy, mỗi thứ một dòng
    const dong = [thang1 ? ng('Tháng 1', 'January') : ng('Tháng 7', 'July'), thang1 ? ng('Gió Đông Bắc', 'NE monsoon') : ng('Gió Tây Nam', 'SW monsoon'), xoay];
    dong.forEach((s, i) => chuLon(c, s, 1160, 190 + i * 80, { align: 'center', color: i === 2 ? C.navy : mau }));
  } else {
    chuLon(c, thang1 ? ng('Tháng 1: gió Đông Bắc', 'January: NE monsoon') : ng('Tháng 7: gió Tây Nam', 'July: SW monsoon'), 1160, 172, { align: 'center', color: mau });
    chu(c, ng('Hoàn lưu ', 'Circulation: ') + xoay.toLowerCase(), 1160, 226, { sz: 36, w: 700, align: 'center', color: C.navy });
  }
  // chú giải: mũi tên gió và hạt dòng chảy
  if (dayDu()) {
    const x = 910, y = 262, sz = 30;
    c.save(); rrect(c, x, y, 510, 132, 14); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke(); c.restore();
    muiTen(c, x + 26, y + 44, x + 26 + 5 * 6.5, y + 44, { color: 'rgba(84,110,143,.6)', w: 2.5, head: 10 });
    chu(c, ng('gió 10 m (mẫu: 5 m/s)', '10 m wind (sample: 5 m/s)'), x + 76, y + 54, { sz, halo: false });
    c.strokeStyle = C.navy; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 26, y + 96); c.lineTo(x + 58, y + 92); c.stroke();
    c.fillStyle = C.navy; c.fillRect(x + 56, y + 90, 4, 4);
    chu(c, ng('dòng chảy mặt, 1 s ≈ 1 ngày', 'surface current, 1 s ≈ 1 day'), x + 76, y + 104, { sz, halo: false });
  }
  chuThich(c, thang1
    ? ng('Dòng dọc bờ Việt Nam chảy về tây nam.', 'The current along Vietnam flows southwest.')
    : ng('Dòng tách bờ Nam Trung Bộ, chảy ra phía đông.', 'The current leaves the coast, heading east.'),
    910, 430, 510, 1, { vien: thang1 ? C.cold : C.orange });
  chuThich(c, tuDong ? ng('Tháng 1 và tháng 7 tự đổi nhau mỗi 12 giây.', 'January and July swap every 12 s.') : ng('Đổi tháng ở nút phía dưới để so sánh.', 'Switch the month below to compare.'), 910, 700, 510, 1, { color: C.slate });
  if (tuDong) {
    // thanh tiến trình nhỏ: đang ở tháng nào trong vòng 24 giây
    const x = 910, y = 650, w = 510;
    c.save(); c.globalAlpha = 0.9;
    rrect(c, x, y, w / 2 - 4, 12, 6); c.fillStyle = k === 'thang-1' ? C.cold : 'rgba(46,111,183,.25)'; c.fill();
    rrect(c, x + w / 2 + 4, y, w / 2 - 4, 12, 6); c.fillStyle = k === 'thang-7' ? C.orange : 'rgba(232,119,34,.25)'; c.fill();
    c.restore();
  }
}

/** Vị trí chai trên đường trôi ở tỉ lệ u (0–1 của 30 ngày): [x, y, góc]. */
function viTriChai(k, u) {
  const P = BD.chaiDuong[k], s = clamp(u, 0, 1) * (P.length - 1), i = Math.min(Math.floor(s), P.length - 2), f = s - i;
  const [x1, y1] = P[i], [x2, y2] = P[i + 1];
  return [lerp(x1, x2, f), lerp(y1, y2, f), Math.atan2(y2 - y1, x2 - x1)];
}
function veDuongChai(c, k, u, a) {
  if (a <= 0.001 || u <= 0) return;
  const P = BD.chaiDuong[k], s = clamp(u, 0, 1) * (P.length - 1), n = Math.floor(s), [xe, ye] = viTriChai(k, u);
  c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, col] of [[11, 'rgba(255,255,255,.9)'], [6, mauThang(k)]]) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i <= n; i++) c.lineTo(P[i][0], P[i][1]);
    c.lineTo(xe, ye); c.stroke();
  }
  // chấm mỗi 5 ngày (10 điểm 12 giờ)
  c.fillStyle = '#fff'; c.strokeStyle = mauThang(k); c.lineWidth = 2.5;
  for (let i = 10; i <= n; i += 10) { c.beginPath(); c.arc(P[i][0], P[i][1], 5.5, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
function theTraLoi(c, k, x, y, a) {
  if (a <= 0.001 || !dayDu()) return;
  const thang1 = k === 'thang-1', col = thang1 ? C.cold : C.orangeDark, P = BD.chaiDuong[k];
  const [x0, y0] = P[0], [x1, y1] = P[P.length - 1], g = Math.atan2(y1 - y0, x1 - x0);   // hướng thật từ điểm thả tới điểm cuối
  c.save(); c.globalAlpha = a;
  rrect(c, x, y, 220, 200, 18); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = col; c.stroke();
  c.strokeStyle = C.line; c.lineWidth = 2; c.beginPath(); c.arc(x + 110, y + 62, 36, 0, TAU); c.stroke();
  muiTen(c, x + 110 - Math.cos(g) * 26, y + 62 - Math.sin(g) * 26, x + 110 + Math.cos(g) * 30, y + 62 + Math.sin(g) * 30, { color: col, w: 5, head: 16 });
  chu(c, thang1 ? ng('Tháng 1', 'January') : ng('Tháng 7', 'July'), x + 110, y + 142, { sz: 36, w: 700, align: 'center', color: col, halo: false });
  chu(c, '≈ ' + kmTron(k) + ' km', x + 110, y + 184, { sz: 32, w: 600, align: 'center', color: C.ink, halo: false });
  c.restore();
}
function canh8(c, t) {
  const tt = t - 96;
  const PHA = { 'thang-1': [1.5, 8.5], 'thang-7': [9.5, 16.5] };
  veBienDong(c);
  const [xt, yt] = [MX(DIEM_THA[0]), MY(DIEM_THA[1])];
  cham(c, xt, yt, 7, '#fff', C.ink);
  for (const k of ['thang-1', 'thang-7']) {
    const u = ST.giam ? (tt >= PHA[k][0] ? 1 : 0) : prog(tt, ...PHA[k]);
    const mo = k === 'thang-1' && tt > PHA['thang-7'][0] && tt < 17 ? 0.55 : 1;   // đường tháng 1 nhạt đi khi vẽ tháng 7
    veDuongChai(c, k, u, mo);
  }
  // chai: ở điểm thả, rồi chạy theo đường đang vẽ
  const kDang = tt < PHA['thang-7'][0] ? 'thang-1' : 'thang-7';
  const uDang = ST.giam ? 1 : prog(tt, ...PHA[kDang]);
  if (tt < 17) {
    const [x, y, g] = tt < PHA['thang-1'][0] ? [xt, yt, -0.25] : viTriChai(kDang, uDang);
    veChai(c, x, y, g, 1.3);
  }
  nhanBienDong(c);
  // nhãn quãng đường ở cuối mỗi đường
  if (coChu()) for (const k of ['thang-1', 'thang-7']) {
    const a = ep(tt, PHA[k][1], PHA[k][1] + 0.6); if (a <= 0) continue;
    const P = BD.chaiDuong[k], [x, y] = P[P.length - 1], thang1 = k === 'thang-1';
    const tg = toiGian();
    nhanHop(c, (tg ? '' : thang1 ? ng('Tháng 1: ', 'January: ') : ng('Tháng 7: ', 'July: ')) + '≈ ' + kmTron(k) + ' km', thang1 ? x + 4 : x + 18, thang1 ? y + (tg ? 84 : 62) : y + (tg ? 24 : 12),
      { sz: 30, chinh: true, color: thang1 ? C.cold : C.orangeDark, vien: thang1 ? C.cold : C.orange, a });
  }
  // đếm ngày ở cột phải
  const dangVe = tt >= PHA['thang-1'][0] && tt < 17;
  if (coChu() && dangVe) {
    const ngay = Math.round(uDang * 30);
    chuLon(c, (kDang === 'thang-1' ? ng('Thả tháng 1', 'Released in January') : ng('Thả tháng 7', 'Released in July')), 1150, 200, { align: 'center', color: kDang === 'thang-1' ? C.cold : C.orangeDark });
    chu(c, ng('Ngày ', 'Day ') + ngay + ' / 30', 1150, toiGian() ? 280 : 262, { sz: 36, chinh: true, w: 600, align: 'center', color: C.ink });
  }
  if (tt >= 17) for (const [k, s] of [ng(['Cùng một chỗ thả,', 'hai mùa, hai hướng'], ['One release point,', 'two seasons, two paths'])].flat().entries()) chuLon(c, s, 1150, 200 + k * (toiGian() ? 76 : 52), { align: 'center', a: ep(tt, 17, 18) });
  theTraLoi(c, 'thang-1', 920, 330, ep(tt, PHA['thang-1'][1], PHA['thang-1'][1] + 0.8));
  theTraLoi(c, 'thang-7', 1170, 330, ep(tt, PHA['thang-7'][1], PHA['thang-7'][1] + 0.8));
  chuThich(c, ng('Gió mùa đổi chiều, dòng chảy đổi chiều.', 'The monsoon flips, so the current flips.'),
    920, 570, 470, ep(tt, 17.5, 18.5), { vien: C.orange });
}

/* ---------- khung: tiêu đề, dải đáy ---------- */
function veKhung(c, i) {
  c.fillStyle = C.navy; c.fillRect(0, 0, W, 80); c.fillStyle = C.orange; c.fillRect(0, 80, W, 6);
  if (coChu()) {
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#fff';
    if (toiGian()) { c.font = F(56, 700); c.fillText(CANH[i].ten, 28, 62, W - 56); }
    else {
      const chip = ng('Cảnh ', 'Scene ') + (i + 1) + ' / ' + CANH.length; c.font = F(30, 600); const cw = c.measureText(chip).width + 30;
      c.font = F(44, 700); c.fillText(CANH[i].ten, 32, 56, W - cw - 90);
      rrect(c, W - 28 - cw, 17, cw, 46, 23); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.stroke();
      c.font = F(30, 600); c.fillStyle = '#fff'; c.fillText(chip, W - 28 - cw + 15, 50);
    }
  }
  c.fillStyle = '#fff'; c.fillRect(0, SRC_Y, W, H - SRC_Y); c.fillStyle = '#DCE5EF'; c.fillRect(0, SRC_Y, W, 1);
  if (dayDu()) {
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const note = GHI_CHU[CANH[i].id];
    if (note) { c.font = F(22); c.fillStyle = C.slate; c.fillText(note, W / 2, SRC_Y + 34, W - 40); }
    c.font = F(22, 400, true); c.fillStyle = C.slate; c.fillText(NGUON_1, W / 2, SRC_Y + 78, W - 40); c.fillText(NGUON_2, W / 2, SRC_Y + 106, W - 40);
    c.textAlign = 'left';
  }
}

const VE_CANH = [canh1, canh2, canh3, canh4, canh5, canh6, canh7, canh8];
function ve(t, idCanh) {
  let i = CANH.findIndex((k) => k.id === idCanh); if (i < 0) i = 0;
  const c = ctx;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H);
  c.setLineDash([]); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.save(); c.beginPath(); c.rect(0, TOP, W, SRC_Y - TOP); c.clip();
  VE_CANH[i](c, t);
  c.restore();
  veKhung(c, i);
}

HMO.dangKy({
  canh: CANH.map(({ id, batDau, ketThuc, lap, dieuKhien }) => (lap != null ? { id, lap, dieuKhien } : { id, batDau, ketThuc })),
  thoiLuong: THOI_LUONG,
  khoiTao(sanKhau, mt) {
    dpr = mt.dpr; ST.giam = !!mt.giamChuyenDong;
    cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx = cv.getContext('2d');
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', ng('Hoạt hình hải lưu mặt: gió kéo lớp nước mặt, dòng chảy theo đai gió, lục địa chắn tạo vòng hoàn lưu, dòng biên tây, năm vòng hoàn lưu cận nhiệt và hoàn lưu Biển Đông đổi chiều theo gió mùa',
      'Animation of surface currents: wind drags the surface layer, currents follow the wind belts, continents close them into gyres, western boundary currents, the five subtropical gyres and the seasonal reversal of the East Vietnam Sea circulation'));
    sanKhau.append(cv);
    chuanBiMoHinh();
    chuanBiBienDong();
    if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Lực ạ'))).then(() => HMO.yeuCauVe(), () => {});
  },
  ve,
  datNhan(muc) { ST.muc = muc; },
  khiDoi(id, v) {
    if (id === 'coriolis-doi') DK.coriolis = v;
    else if (id === 'thang') DK.thang = v;
  },
  huy() { cv.remove(); },
});
