// Hằng số, trạng thái hiển thị và các hàm vẽ chữ dùng chung cho mọi cảnh.
export const W = 1440, H = 1080, TOP = 86, SRC_Y = 952;
export const C = { navy: '#0A2E5C', ocean: '#1B4E8F', sky: '#60C0F0', orange: '#F07800', ink: '#0F1E3A', slate: '#546E8F', red: '#D7263D' };
export const FONT = '"Be Vietnam Pro","Segoe UI",Arial,sans-serif';
// Chỉ dùng ba độ đậm đã nhúng: 400 / 600 / 700.
const DAM = (w) => (w >= 700 ? 700 : w >= 600 ? 600 : 400);
export const F = (sz, w, it) => `${it ? 'italic ' : ''}${DAM(w || 400)} ${sz}px ${FONT}`;

/** Trạng thái ngoài t: mức nhãn, giảm chuyển động, cờ "không vẽ chữ" khi vẽ ảnh hoà cảnh. */
export const ST = { muc: 'day-du', giam: false, khongChu: false };
export const coChu = () => ST.muc !== 'tat' && !ST.khongChu;   // có vẽ chữ không
export const dayDu = () => ST.muc === 'day-du' && !ST.khongChu; // mức đầy đủ

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, u) => a + (b - a) * u;
export const ease = (u) => { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
export const ep = (t, a, b) => ease(prog(t, a, b));
export const backOut = (u) => { u = clamp(u, 0, 1); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
export const fadeA = (t, t0, t1, d = 0.4) => (t < t0 || t > t1 ? 0 : Math.min(1, (t - t0) / d, (t1 - t) / d));
export const gauss = (x, c, s) => Math.exp(-(((x - c) / s) ** 2));
/** Bản tiếng Anh: nội dung có ngonNgu = 'en'. ng(vi, en) chọn chuỗi theo ngôn ngữ. */
export const LA_EN = (window.HMO_NOIDUNG || {}).ngonNgu === 'en';
export const ng = (vi, en) => (LA_EN ? en : vi);
/** Số kiểu Việt Nam: 1.483,5; bản tiếng Anh: 1,483.5 */
export const vn = (x, d = 0) => { const s = x.toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, LA_EN ? ',' : '.'); return s.join(LA_EN ? '.' : ','); };

/* ---------- chữ có đoạn *đậm* ---------- */
function tokens(text) {
  const out = []; let bold = false;
  for (const part of text.split('*')) {
    if (part.length) for (const w of part.split(/(\s+)/)) { if (w === '') continue; out.push({ w, b: bold, sp: /^\s+$/.test(w) }); }
    bold = !bold;
  }
  return out;
}
export function layout(c, text, maxW, sz, wt) {
  const tk = tokens(text); const lines = []; let line = [], lw = 0;
  const words = []; let cur = null;
  for (const t of tk) {
    c.font = F(sz, t.b ? 700 : wt); const w = c.measureText(t.w).width; const o = { ...t, wd: w };
    if (t.sp) { words.push({ sp: true, toks: [o], w }); cur = null; } else { if (!cur) { cur = { sp: false, toks: [], w: 0 }; words.push(cur); } cur.toks.push(o); cur.w += w; }
  }
  for (const wd of words) {
    if (wd.sp) { if (line.length) { line.push(...wd.toks); lw += wd.w; } continue; }
    if (lw + wd.w > maxW && line.length) { while (line.length && line[line.length - 1].sp) lw -= line.pop().wd; lines.push({ toks: line, w: lw }); line = []; lw = 0; }
    line.push(...wd.toks); lw += wd.w;
  }
  while (line.length && line[line.length - 1].sp) lw -= line.pop().wd;
  if (line.length) lines.push({ toks: line, w: lw });
  return { lines, w: Math.max(0, ...lines.map((l) => l.w)) };
}
export function drawLines(c, L, x, y, sz, wt, color, lh, align, boldColor) {
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  L.lines.forEach((ln, i) => {
    let xx = align === 'center' ? x - ln.w / 2 : align === 'right' ? x - ln.w : x; const yy = y + sz * 0.9 + i * lh;
    for (const t of ln.toks) { if (!t.sp) { c.font = F(sz, t.b ? 700 : wt); c.fillStyle = t.b && boldColor ? boldColor : color; c.fillText(t.w, xx, yy); } xx += t.wd; }
  });
}
export function rrect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
/** Chú thích 36 px trong hộp trắng, có thể có đường dẫn tới điểm neo. Chỉ hiện ở mức đầy đủ. */
export function caption(c, o, a) {
  if (a <= 0.001 || !dayDu()) return null;
  const sz = o.sz || 36, lh = Math.round(sz * 1.24), pad = 18, wt = o.wt || 400;
  const L = layout(c, o.text, (o.w || 640) - pad * 2, sz, wt);
  const bw = Math.min(o.w || 640, L.w + pad * 2 + 2), bh = L.lines.length * lh + pad * 2 - (lh - sz) + 4;
  let bx = o.x; const by = o.y; if (o.alignRight) bx = o.x - bw;
  c.save(); c.globalAlpha *= a;
  const warn = o.tone === 'warn';
  if (o.anchor) {
    const [ax, ay] = o.anchor; const cx = clamp(ax, bx + 16, bx + bw - 16), cy = ay < by ? by : ay > by + bh ? by + bh : by + bh / 2;
    c.strokeStyle = warn ? C.red : C.ink; c.lineWidth = 2.2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(ax, ay); c.stroke();
    c.fillStyle = warn ? C.red : C.ink; c.beginPath(); c.arc(ax, ay, 5.5, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  }
  c.shadowColor = 'rgba(10,30,60,.22)'; c.shadowBlur = 18; c.shadowOffsetY = 5;
  rrect(c, bx, by, bw, bh, 14); c.fillStyle = warn ? '#FFF4F5' : '#fff'; c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.lineWidth = warn ? 3 : 1.5; c.strokeStyle = warn ? C.red : '#B9C8DB'; c.stroke();
  drawLines(c, L, bx + pad, by + pad, sz, wt, warn ? '#8E0F1F' : C.ink, lh, 'left', warn ? C.red : '#B45500');
  c.restore();
  return { x: bx, y: by, w: bw, h: bh };
}
/**
 * Nhãn trên hình: chữ trong nền sáng (pill). o.chinh = nhãn then chốt (vẫn hiện ở mức tối giản, cỡ ≥ 60 px).
 * Vị trí do người gọi tính từ hình học (STANDARDS mục 4): hàm không tự dò chỗ trống.
 */
export function label(c, text, x, y, a, o = {}) {
  if (a <= 0.001 || !coChu()) return null;
  if (ST.muc === 'toi-gian' && !o.chinh) return null;
  const tg = ST.muc === 'toi-gian';
  const sz = tg ? Math.max(60, o.szTG || 60) : (o.sz || 30), lh = Math.round(sz * 1.2), px = tg ? 18 : 12, py = tg ? 8 : 6;
  const L = layout(c, text, tg ? (o.wTG || 600) : (o.w || 560), sz, o.wt || 600);
  const bw = L.w + px * 2, bh = L.lines.length * lh - (lh - sz) + py * 2 + 8;
  const bx = o.align === 'right' ? x - bw : o.align === 'left' ? x : x - bw / 2;
  const by = o.valign === 'bottom' ? y - bh : o.valign === 'middle' ? y - bh / 2 : y;
  c.save(); c.globalAlpha *= a;
  if (o.anchor) {
    c.strokeStyle = o.lc || 'rgba(15,30,58,.85)'; c.lineWidth = tg ? 3 : 2; c.beginPath(); const ax = o.anchor[0], ay = o.anchor[1];
    const sx = clamp(ax, bx + 10, bx + bw - 10), sy = ay > by + bh ? by + bh : ay < by ? by : by + bh / 2; c.moveTo(sx, sy); c.lineTo(ax, ay); c.stroke();
    c.fillStyle = o.lc || C.ink; c.beginPath(); c.arc(ax, ay, tg ? 7 : 4.5, 0, 7); c.fill();
  }
  rrect(c, bx, by, bw, bh, 10); c.fillStyle = o.bg || 'rgba(255,255,255,.94)'; c.fill();
  if (o.border) { c.strokeStyle = o.border; c.lineWidth = 2; c.stroke(); }
  drawLines(c, L, bx + px, by + py + 2, sz, o.wt || 600, o.color || C.ink, lh, o.center ? 'center' : 'left', '#B45500');
  c.restore();
  return { x: bx, y: by, w: bw, h: bh };
}
export function arrow(c, x1, y1, x2, y2, col, lw, head) {
  head = head || lw * 3.2; const a = Math.atan2(y2 - y1, x2 - x1);
  c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * head * 0.8, y2 - Math.sin(a) * head * 0.8); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.42) * head, y2 - Math.sin(a - 0.42) * head); c.lineTo(x2 - Math.cos(a + 0.42) * head, y2 - Math.sin(a + 0.42) * head); c.closePath(); c.fill();
}
/** Ghi chú tỉ lệ: luôn ở dòng đầu của dải đáy (y 952–1080), hiện suốt cảnh. */
export function scaleNote(c, txt) {
  if (!dayDu()) return;
  c.font = F(22, 400); c.fillStyle = C.slate; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(txt, W / 2, SRC_Y + 32); c.textAlign = 'left';
}
