import { PHY } from './vat-ly.js';
import './style.css';

var C = { navy: '#0A2E5C', ocean: '#1B4E8F', sky: '#60C0F0', skyl: '#A8D8F0', orange: '#F07800', white: '#FFFFFF', ink: '#0F1E3A', slate: '#546E8F', line: '#D5E1F0', sand: '#E8D3A2', rock: '#9C8F80' };
var TAU = Math.PI * 2;
let cv, ctx, LAY, overlay, DPR, reducedMotion;
let mucNhan = 'day-du';
const fullLabels = () => mucNhan === 'day-du';
const minimalLabels = () => mucNhan === 'toi-gian';
// Bản tiếng Anh dùng chung mã: noidung có ngonNgu = 'en' thì chọn chuỗi tiếng Anh, số viết dấu chấm thập phân.
const LA_EN = (window.HMO_NOIDUNG || {}).ngonNgu === 'en';
const ng = (vi, en) => (LA_EN ? en : vi);

function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function lerp(a, b, f) { return a + (b - a) * f; }
function smooth(a, b, x) { var f = clamp((x - a) / (b - a), 0, 1); return f * f * (3 - 2 * f); }
function vn(v, d) { var s = v.toFixed(d); return LA_EN ? s : s.replace('.', ','); }               // 12,45
function vth(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, LA_EN ? ',' : '.'); } // 1.146
function hex2rgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
function mixc(a, b, f) { var A = hex2rgb(a), B = hex2rgb(b); return 'rgb(' + Math.round(lerp(A[0], B[0], f)) + ',' + Math.round(lerp(A[1], B[1], f)) + ',' + Math.round(lerp(A[2], B[2], f)) + ')'; }
var NS = 'http://www.w3.org/2000/svg';
var OVE = new Map(), OVU = new Set();
const overlayOrder = {};
function el(id, tag, layer = 'lab') {
  let e = OVE.get(id);
  if (!e) {
    e = document.createElementNS(NS, tag);
    e._a = {};
    LAY[layer].append(e);
    OVE.set(id, e);
  }
  if (!OVU.has(id)) {
    OVU.add(id);
    overlayOrder[layer].push(e);
    if (e._hid) {
      e.style.display = '';
      e._hid = false;
    }
  }
  return e;
}
function A(e, o) { for (var k in o) { var v = o[k]; if (e._a[k] !== v) { e.setAttribute(k, v); e._a[k] = v; } } return e; }
function TX(e, s) { if (e._t !== s) { e.textContent = s; e._t = s; } return e; }
function ovEnd() {
  for (const [id, element] of OVE) {
    if (!OVU.has(id) && !element._hid) {
      element.style.display = 'none';
      element._hid = true;
    }
  }
  // Giữ thứ tự lớp do khung hiện tại vẽ, kể cả khi tua qua các nhãn chưa từng hiện.
  for (const [layer, elements] of Object.entries(overlayOrder)) {
    let cursor = LAY[layer].firstElementChild;
    for (const element of elements) {
      while (cursor?._hid) cursor = cursor.nextElementSibling;
      if (element === cursor) cursor = cursor.nextElementSibling;
      else LAY[layer].insertBefore(element, cursor);
    }
    elements.length = 0;
  }
  OVU.clear();
}
function r1(v) { return Math.round(v * 10) / 10; }
function txt(id, x, y, s, o) {
  o = o || {};
  if (mucNhan === 'tat' || (!fullLabels() && !o.compact)) return;
  var e = el(id, 'text', o.layer);
  var a = { x: r1(x), y: r1(y), 'font-size': fullLabels() ? (o.size || 30) : 60, fill: o.fill === C.orange ? '#914400' : (o.fill || C.ink), 'font-weight': o.weight || 400, 'text-anchor': o.anchor || 'start', opacity: o.op == null ? 1 : r1(o.op * 100) / 100, 'font-style': o.italic ? 'italic' : 'normal' };
  if (o.halo) { a.stroke = o.fill === C.orange ? '#fff' : o.halo; a['stroke-width'] = o.hw || 6; a['paint-order'] = 'stroke'; a['stroke-linejoin'] = 'round'; } else { a.stroke = 'none'; }
  A(e, a); return TX(e, s);
}
function ln(id, x1, y1, x2, y2, o) {
  o = o || {}; var e = el(id, 'line', o.layer);
  return A(e, { x1: r1(x1), y1: r1(y1), x2: r1(x2), y2: r1(y2), stroke: o.stroke || C.ink, 'stroke-width': o.w || 2, 'stroke-dasharray': o.dash || 'none', opacity: o.op == null ? 1 : r1(o.op * 100) / 100, 'marker-end': o.me || 'none', 'marker-start': o.ms || 'none', 'stroke-linecap': 'round' });
}
function pth(id, d, o) {
  o = o || {}; var e = el(id, 'path', o.layer);
  return A(e, { d: d, stroke: o.stroke || 'none', 'stroke-width': o.w || 2, fill: o.fill || 'none', 'stroke-dasharray': o.dash || 'none', opacity: o.op == null ? 1 : r1(o.op * 100) / 100, 'marker-end': o.me || 'none', 'marker-start': o.ms || 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
}
function rct(id, x, y, w, h, o) {
  o = o || {}; var e = el(id, 'rect', o.layer);
  return A(e, { x: r1(x), y: r1(y), width: r1(w), height: r1(h), rx: o.rx == null ? 12 : o.rx, fill: o.fill || '#fff', stroke: o.stroke || 'none', 'stroke-width': o.w || 2, opacity: o.op == null ? 1 : r1(o.op * 100) / 100 });
}
function cir(id, x, y, r, o) {
  o = o || {}; var e = el(id, 'circle', o.layer);
  return A(e, { cx: r1(x), cy: r1(y), r: r, fill: o.fill || C.orange, stroke: o.stroke || '#fff', 'stroke-width': o.w || 3, opacity: o.op == null ? 1 : r1(o.op * 100) / 100 });
}
function arcD(cx, cy, r, a0, a1) {
  var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
  return 'M' + r1(x0) + ',' + r1(y0) + ' A' + r + ',' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + r1(x1) + ',' + r1(y1);
}
// Chú thích dùng vị trí và ngắt dòng cố định để không đổi chỗ khi tua.
function caption(id, { x, y, w, text, op, style }) {
  if (!fullLabels() || op <= 0.001) return;
  const lines = text.split('\n');
  const dark = style === 'navy';
  const layer = 'cap';
  rct(id + '-box', x, y, w, 64 + 52 * (lines.length - 1), {
    fill: dark ? C.navy : '#fff', stroke: dark ? C.navy : C.line, op, layer,
  });
  lines.forEach((line, i) => {
    txt(id + '-line-' + i, x + 18, y + 44 + i * 52, line, {
      size: 36, fill: dark ? '#fff' : C.ink, weight: dark ? 600 : 400, op, layer,
    });
  });
}
function fade(u, t0, t1, fd) {
  if (reducedMotion) return Number(u >= t0 && u < t1);
  return clamp((u - t0) / fd, 0, 1) * clamp((t1 - u) / fd, 0, 1); }

/* ---------------- depth colours ---------------- */
var DSTOP = [[50, hex2rgb(C.navy)], [20, hex2rgb(C.ocean)], [5, hex2rgb(C.skyl)], [0, [238, 247, 252]]];
function depthRGB(h) {
  if (h >= 50) return DSTOP[0][1];
  for (var i = 0; i < DSTOP.length - 1; i++) {
    var a = DSTOP[i], b = DSTOP[i + 1];
    if (h <= a[0] && h >= b[0]) { var f = (a[0] - h) / (a[0] - b[0]); return [lerp(a[1][0], b[1][0], f), lerp(a[1][1], b[1][1], f), lerp(a[1][2], b[1][2], f)]; }
  }
  return DSTOP[3][1];
}
var SAND = hex2rgb(C.sand), ROCK = hex2rgb(C.rock), FLAT = [221, 235, 246];

/* ---------------- views (metres → stage px) ---------------- */
function View(rx, ry, rw, rh, xTop, xBot, yLeft) {
  var s = rh / (xBot - xTop);
  return { rx: rx, ry: ry, rw: rw, rh: rh, s: s, xTop: xTop, xBot: xBot, yLeft: yLeft, yRight: yLeft + rw / s,
    X: function (y) { return rx + (y - yLeft) * s; }, Y: function (x) { return ry + (x - xTop) * s; },
    ym: function (X) { return yLeft + (X - rx) / s; }, xm: function (Y) { return xTop + (Y - ry) / s; } };
}
var V1 = View(16, 150, 1408, 772, -150, 2050, 0);          // straight coast, full width
var V4 = View(16, 150, 884, 772, -150, 2050, 0);           // straight coast + right panel
var V3 = View(16, 150, 1408, 772, 1100, 1900, 0);          // zoom 1100–1900 m
var V5 = View(16, 150, 691, 772, -1100, 2250, -500);
const V5wide = View(16, 150, 1408, 772, -1100, 2250, -1550);
const headlandView = () => fullLabels() ? V5 : V5wide;

function makeImgA(v) {
  var c1 = document.createElement('canvas'), c2 = document.createElement('canvas');
  c1.width = c2.width = v.rw; c1.height = c2.height = v.rh;
  [c1, c2].forEach(function (cc, k) {
    var g = cc.getContext('2d'), im = g.createImageData(v.rw, v.rh), d = im.data;
    for (var r = 0; r < v.rh; r++) {
      var x = v.xTop + (r + 0.5) / v.s, h = PHY.hA(x), col = x >= 2000 ? SAND : (k === 0 ? depthRGB(h) : FLAT);
      for (var q = 0; q < v.rw; q++) { var p = (r * v.rw + q) * 4; d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = 255; }
    }
    g.putImageData(im, 0, 0);
  });
  return { shade: c1, flat: c2 };
}
function landRGB(y) { var x0 = PHY.xc(0, y), f = smooth(1050, 1450, x0); return [lerp(ROCK[0], SAND[0], f), lerp(ROCK[1], SAND[1], f), lerp(ROCK[2], SAND[2], f)]; }
function makeImgB(v, hAt) {
  const width = Math.ceil(v.rw / 2), height = Math.ceil(v.rh / 2);
  const shade = document.createElement('canvas'), flat = document.createElement('canvas');
  shade.width = flat.width = width;
  shade.height = flat.height = height;
  const shadedCtx = shade.getContext('2d'), flatCtx = flat.getContext('2d');
  const shaded = shadedCtx.createImageData(width, height), unshaded = flatCtx.createImageData(width, height);
  const ys = Array.from({ length: width }, (_, col) => v.ym(v.rx + (col + 0.5) * v.rw / width));
  const landColors = ys.map(landRGB);
  for (let row = 0; row < height; row++) {
    const x = v.xm(v.ry + (row + 0.5) * v.rh / height);
    for (let col = 0; col < width; col++) {
      const h = hAt(x, ys[col]), i = (row * width + col) * 4;
      const shadeColor = h <= 0 ? landColors[col] : depthRGB(h);
      const flatColor = h <= 0 ? landColors[col] : FLAT;
      for (let channel = 0; channel < 3; channel++) {
        shaded.data[i + channel] = shadeColor[channel];
        unshaded.data[i + channel] = flatColor[channel];
      }
      shaded.data[i + 3] = unshaded.data[i + 3] = 255;
    }
  }
  shadedCtx.putImageData(shaded, 0, 0);
  flatCtx.putImageData(unshaded, 0, 0);
  return { shade, flat };
}

/* ---------------- state ---------------- */
var ST = { crests: true, rays: null, iso: true, shade: true };

/* ---------------- physics objects (computed once) ---------------- */
var SA = PHY.makeStraight(45, 8);                 // straight coast, θ0 = 45°, T = 8 s
var W8 = SA.w;
var IMG = {};
var HL = {};                                      // headland objects per T
function* prepHeadland(T) {
  var H = yield* PHY.makeHeadland(T), dS = TAU / 48;
  // Nội suy pha một lần trên hải vực gốc. Hai biên vịnh là trục đối xứng.
  const samples = [];
  for (const base of H.rays) {
    const nS = Math.floor(base.Sb / dS) + 1;
    const RX = new Float32Array(nS + 1), RY = new Float32Array(nS + 1);
    for (let j = 0; j <= nS; j++) {
      const p = H.atS(base, Math.min(j * dS, base.Sb));
      RX[j] = p.x;
      RY[j] = p.y;
    }
    samples.push({ base, RX, RY, Sb: base.Sb, nS });
    if (samples.length % 50 === 0) yield;
  }
  const disp = [];
  for (let y0 = -1550; y0 <= 4600; y0 += 10) {
    const y = PHY.wrapY(y0);
    const sg = y0 < 0 || y0 > 3000 ? -1 : 1;
    disp.push({ ...samples[Math.round(y / 10)], y0, sg, offset: y0 - sg * y });
  }
  // energy along coast: E at 3 m crossing vs alongshore y
  var E3 = [];
  for (var i = 0; i < H.rays.length; i++) { var q = H.quantAt(i, 3); if (q) E3.push([q.y, q.E, q.H]); }
  HL[T] = { H: H, disp: disp, dS: dS, E3: E3 };
  return HL[T];
}
function E3at(o, y) { // y in display coords
  var yy = PHY.wrapY(y), a = o.E3;
  if (yy <= a[0][0]) return a[0][1]; if (yy >= a[a.length - 1][0]) return a[a.length - 1][1];
  for (var i = 1; i < a.length; i++) if (a[i][0] >= yy) { var f = (yy - a[i - 1][0]) / (a[i][0] - a[i - 1][0]); return lerp(a[i - 1][1], a[i][1], f); }
  return 1;
}

/* ---------------- canvas helpers ---------------- */
function smoothLine(pts) { // quadratic through midpoints
  if (pts.length < 2) return;
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (var i = 1; i < pts.length - 1; i++) { var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
}
function strokeCrest(segs, kind, alpha) {
  alpha = alpha == null ? 1 : alpha;
  ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  var under = kind === 'o' ? 10 : 6, w = kind === 'o' ? 6 : 3;
  ctx.strokeStyle = 'rgba(10,46,92,0.45)'; ctx.lineWidth = under; ctx.beginPath(); segs.forEach(smoothLine); ctx.stroke();
  ctx.strokeStyle = kind === 'o' ? C.orange : '#fff'; ctx.lineWidth = w; ctx.beginPath(); segs.forEach(smoothLine); ctx.stroke();
  ctx.restore();
}
function strokeRay(pts, alpha) {
  ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4.5; ctx.beginPath(); smoothLine(pts); ctx.stroke();
  ctx.strokeStyle = C.ocean; ctx.lineWidth = 2; ctx.beginPath(); smoothLine(pts); ctx.stroke();
  ctx.restore();
}
function arrowHead(x, y, dx, dy, size, col) {
  var L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
  ctx.beginPath(); ctx.moveTo(x + dx * size, y + dy * size);
  ctx.lineTo(x - dx * size * 0.6 + dy * size * 0.6, y - dy * size * 0.6 - dx * size * 0.6);
  ctx.lineTo(x - dx * size * 0.6 - dy * size * 0.6, y - dy * size * 0.6 + dx * size * 0.6); ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + dx * size * 0.8, y + dy * size * 0.8);
  ctx.lineTo(x - dx * size * 0.45 + dy * size * 0.45, y - dy * size * 0.45 - dx * size * 0.45);
  ctx.lineTo(x - dx * size * 0.45 - dy * size * 0.45, y - dy * size * 0.45 + dx * size * 0.45); ctx.closePath();
  ctx.fillStyle = col || C.ocean; ctx.fill();
}
function clipView(v) { ctx.save(); ctx.beginPath(); ctx.rect(v.rx, v.ry, v.rw, v.rh); ctx.clip(); }
function frameView(v) { ctx.save(); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.strokeRect(v.rx, v.ry, v.rw, v.rh); ctx.restore(); }

/* ---------------- straight-coast map pieces ---------------- */
function bgA(v, key) { var im = IMG[key]; ctx.drawImage(ST.shade ? im.shade : im.flat, v.rx, v.ry); }
var ISO_A = [50, 30, 20, 10, 5, 3];
function xOfHA(h) { return h >= 50 ? 0 : 2000 - h / 0.025; }
function isoA(v, list, op) {
  if (!ST.iso) return;
  ctx.save(); ctx.globalAlpha = op == null ? 1 : op; ctx.setLineDash([2, 8]); ctx.lineCap = 'round';
  list.forEach(function (h) {
    var Y = v.Y(xOfHA(h)); if (Y < v.ry || Y > v.ry + v.rh) return;
    if (h < 8) { ctx.strokeStyle = 'rgba(84,110,143,0.55)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(v.rx, Y); ctx.lineTo(v.rx + v.rw, Y); ctx.stroke(); }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(v.rx, Y); ctx.lineTo(v.rx + v.rw, Y); ctx.stroke();
  });
  ctx.restore();
}
function isoLabelsA(v, list, pre, xoff) {
  if (!ST.iso) return;
  list.forEach(function (h, i) {
    var Y = v.Y(xOfHA(h)); if (Y < v.ry + 20 || Y > v.ry + v.rh) return;
    var deep = h >= 10, X = v.rx + 20 + (xoff ? xoff[i] : 0);
    txt(pre + 'iso' + h, X, Y - 7, h + ' m', { size: 30, weight: 700, fill: deep ? '#fff' : C.navy, halo: deep ? C.navy : '#fff', hw: 6, compact: h === 50 || h === 20 });
  });
}
function crestsA(S, v, phases, xb) { // phases: array of crest phase values P; returns segments per phase
  var res = [], ky = S.ky, Ixt = S.I(v.xTop - 60), Ixb = S.I(xb);
  phases.forEach(function (P) {
    var segs = [], cur = [];
    for (var X = v.rx - 8; X <= v.rx + v.rw + 8; X += 4) {
      var y = v.ym(X), val = P - ky * y;
      if (val > Ixb || val < Ixt) { if (cur.length > 1) segs.push(cur); cur = []; continue; }
      var x = S.Iinv(val); cur.push([X, v.Y(x)]);
    }
    if (cur.length > 1) segs.push(cur);
    res.push(segs);
  });
  return res;
}
function phaseRangeA(S, v, xb, base) { // white crests: P = base + 2πn intersecting view
  var lo = S.I(v.xTop - 60) + Math.min(S.ky * v.yLeft, S.ky * v.yRight), hi = S.I(xb) + Math.max(S.ky * v.yLeft, S.ky * v.yRight);
  var n0 = Math.ceil((lo - base) / TAU), n1 = Math.floor((hi - base) / TAU), out = [];
  for (var n = n0; n <= n1; n++) out.push(base + TAU * n);
  return out;
}
function raysA(S, v, xb, spacing, offset) { // returns list of {y0, pts}
  var Yt = S.Y(v.xTop), Yb = S.Y(xb), lo = Math.min(v.yLeft - Yb, v.yLeft - Yt), hi = Math.max(v.yRight - Yt, v.yRight - Yb), out = [];
  var j0 = Math.floor((lo - offset) / spacing) - 1, j1 = Math.ceil((hi - offset) / spacing) + 1;
  for (var j = j0; j <= j1; j++) {
    var y0 = offset + j * spacing, pts = [];
    for (var x = v.xTop - 30; x <= xb; x += 12) pts.push([v.X(y0 + S.Y(x)), v.Y(x)]);
    pts.push([v.X(y0 + S.Y(xb)), v.Y(xb)]);
    out.push({ y0: y0, pts: pts });
  }
  return out;
}
function drawRaysA(S, v, rays, op) {
  rays.forEach(function (r) { strokeRay(r.pts, op); });
  ctx.save(); ctx.globalAlpha = op == null ? 1 : op;
  rays.forEach(function (r) {
    [350, 1150, 1700].forEach(function (x) {
      if (x > S.xb) return; var th = S.theta(x), X = v.X(r.y0 + S.Y(x)), Y = v.Y(x);
      if (X > v.rx && X < v.rx + v.rw) arrowHead(X, Y, Math.sin(th), Math.cos(th), 11);
    });
  });
  ctx.restore();
}
function scaleBar(id, v, X, Y) { // white plate + 500 m bar
  if (!fullLabels()) return;
  var L = 500 * v.s;
  rct(id + 'p', X - 12, Y - 34, L + 24, 50, { fill: 'rgba(255,255,255,0.92)', stroke: C.line, rx: 8 });
  ln(id + 'b', X, Y, X + L, Y, { stroke: C.ink, w: 4 });
  ln(id + 'b1', X, Y - 8, X, Y + 6, { stroke: C.ink, w: 3 }); ln(id + 'b2', X + L, Y - 8, X + L, Y + 6, { stroke: C.ink, w: 3 });
  txt(id + 't', X + L / 2, Y - 10, '500 m', { size: 22, italic: true, fill: C.slate, anchor: 'middle' });
}
function incidentArrow(id, X, Y, dx, dy, len) {
  var L = Math.hypot(dx, dy); dx /= L; dy /= L;
  ln(id + 'h', X, Y, X + dx * len, Y + dy * len, { stroke: C.navy, w: 9, op: 0.5 });
  ln(id + 'a', X, Y, X + dx * len, Y + dy * len, { stroke: '#fff', w: 5, me: 'url(#arW)' });
  txt(id + 't', X, Y - 14, ng('Hướng sóng tới', 'Wave direction'), { size: 30, weight: 700, fill: '#fff', halo: C.navy, hw: 6, anchor: 'middle', compact: true });
}

/* ---------------- headland map pieces ---------------- */
var ISO_B = [50, 20, 10, 5, 3];
function isoB(v, list, ops) {
  if (!ST.iso) return;
  ctx.save(); ctx.setLineDash([2, 8]); ctx.lineCap = 'round';
  list.forEach(function (h, i) {
    var op = ops ? ops[i] : 1; if (op <= 0) return; ctx.globalAlpha = op;
    var pts = []; for (var y = v.yLeft; y <= v.yRight + 1; y += 15) pts.push([v.X(y), v.Y(PHY.xc(h, y))]);
    if (h < 8) { ctx.strokeStyle = 'rgba(84,110,143,0.55)'; ctx.lineWidth = 3.5; ctx.beginPath(); pts.forEach(function (p, k) { k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke(); }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.beginPath(); pts.forEach(function (p, k) { k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke();
  });
  ctx.restore();
}
var ISOB_LABY = { 50: 2280, 20: 2280, 10: 2280, 5: 2330, 3: -390 };
function isoLabelsB(v, list, ops, pre) {
  if (!ST.iso) return;
  list.forEach(function (h, i) {
    var op = ops ? ops[i] : 1; if (op <= 0) return;
    var y = ISOB_LABY[h], X = v.X(y), Y = v.Y(PHY.xc(h, y)), deep = h >= 10;
    txt(pre + 'isoB' + h, X - (h === 3 ? 0 : 30), Y - 8, h + ' m', { size: 30, weight: 700, fill: deep ? '#fff' : C.navy, halo: deep ? C.navy : '#fff', hw: 6, op: op, compact: h === 50 || h === 20 });
  });
}
function crestsB(o, v, P) { // segments for crest phase P across display rays
  var segs = [], cur = [], dS = o.dS;
  for (var i = 0; i < o.disp.length; i++) {
    var d = o.disp[i];
    if (P < 0 || P > d.Sb) { if (cur.length > 1) segs.push(cur); cur = []; continue; }
    var f = P / dS, j = Math.floor(f), r = f - j; if (j >= d.nS) { j = d.nS - 1; r = 1; }
    var x = d.RX[j] + (d.RX[j + 1] - d.RX[j]) * r, y = d.RY[j] + (d.RY[j + 1] - d.RY[j]) * r;
    cur.push([v.X(d.offset + d.sg * y), v.Y(x)]);
  }
  if (cur.length > 1) segs.push(cur);
  return segs;
}
function drawCrestsB(o, v, tau, orangeP, whiteAlpha) {
  var base = ((o.H.w * tau) % TAU + TAU) % TAU, maxS = 0;
  o.disp.forEach(function (d) { if (d.Sb > maxS) maxS = d.Sb; });
  if (ST.crests) {
    var all = [];
    for (var P = base; P <= maxS; P += TAU) all = all.concat(crestsB(o, v, P));
    strokeCrest(all, 'w', whiteAlpha);
  }
  if (orangeP != null) strokeCrest(crestsB(o, v, orangeP), 'o');
}
var RCACHE = {};
function drawRaysB(o, v, op, every) { // static → cached offscreen per (T, DPR)
  var key = o.H.T + '_' + v.rw + '_' + DPR, c = RCACHE[key];
  if (!c) {
    c = document.createElement('canvas'); c.width = Math.ceil(v.rw * DPR); c.height = Math.ceil(v.rh * DPR);
    var g = c.getContext('2d'), keep = ctx; g.setTransform(DPR, 0, 0, DPR, -v.rx * DPR, -v.ry * DPR);
    ctx = g; drawRaysBraw(o, v, 1, every); ctx = keep; RCACHE[key] = c;
  }
  ctx.save(); ctx.globalAlpha = op; ctx.drawImage(c, v.rx, v.ry, v.rw, v.rh); ctx.restore();
}
function drawRaysBraw(o, v, op, every) {
  every = every || 5;
  ctx.save(); ctx.globalAlpha = op; ctx.lineJoin = 'round';
  var paths = [];
  for (var i = 0; i < o.disp.length; i += every) {
    var { base: b, sg, offset } = o.disp[i], pts = [];
    for (var j = 0; j < b.n; j += 3) pts.push([v.X(offset + sg * b.y[j]), v.Y(b.x[j])]);
    pts.push([v.X(offset + sg * b.y[b.n - 1]), v.Y(b.x[b.n - 1])]); paths.push(pts);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3.4; ctx.beginPath(); paths.forEach(smoothLine); ctx.stroke();
  ctx.strokeStyle = C.ocean; ctx.lineWidth = 1.6; ctx.beginPath(); paths.forEach(smoothLine); ctx.stroke();
  for (i = 0; i < o.disp.length; i += every * 3) {
    ({ base: b, sg, offset } = o.disp[i]);
    [Math.floor(b.n * 0.55)].forEach(function (j) { var th = b.th[j]; arrowHead(v.X(offset + sg * b.y[j]), v.Y(b.x[j]), sg * Math.sin(th), Math.cos(th), 10); });
  }
  ctx.restore();
}
function foamB(o, v, tau, op, loop = false) {
  if (reducedMotion) tau = 0;
  ctx.save(); ctx.globalAlpha = op;
  for (var i = 0; i < o.disp.length; i += 2) {
    var d = o.disp[i], b = d.base, sg = d.sg; if (!b.Hb && b.ib >= b.n - 1) continue;
    var xs = b.x[b.ib], ysh = d.offset + sg * b.y[b.ib], xe = PHY.xc(0, ysh), size = 2.5 + 2.6 * (b.Hb || 1.2);
    for (var k = 0; k < 4; k++) {
      var hsh = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; hsh -= Math.floor(hsh);
      const phase = loop ? TAU * tau / 8 : tau * 1.3;
      const drift = loop ? (1 - Math.cos(phase)) * 0.08 : tau * 0.05;
      var f = (hsh + drift * (1 + k * 0.2)) % 1, x = lerp(xs, xe, f), wob = Math.sin(phase + i + k) * 2;
      var X = v.X(ysh) + wob, Y = v.Y(x);
      ctx.beginPath(); ctx.arc(X, Y, size * (0.7 + 0.5 * hsh), 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = C.slate; ctx.stroke();
    }
  }
  ctx.restore();
}
function headIncident(id, v) { incidentArrow(id, v.X(1000) - 30, v.ry + 52, 0, 1, 58); }

/* ---------------- scene definitions ---------------- */
var SC = [];
function scene(o) { SC.push(o); }

/* ===== SCENE 1 — Câu hỏi ===== */
scene({ title: ng('Câu hỏi', 'The question'), P: 60, spd: 4,
  draw: function (u, fd) {
    var v = V1, S = SA; clipView(v); bgA(v, 'A1'); isoA(v, ISO_A);
    var base = W8 * u;
    if (ST.crests) strokeCrest([].concat.apply([], crestsA(S, v, phaseRangeA(S, v, S.xb, base), S.xb)), 'w');
    if (raysOn(u, false)) drawRaysA(S, v, raysA(S, v, S.xb, 100 / Math.cos(S.th0), 0), 1);
    ctx.restore(); frameView(v);
    isoLabelsA(v, ISO_A, 's1', [0, 0, 0, 0, 0, 80]);
    scaleBar('s1sb', v, 1220, 880); incidentArrow('s1ia', 1030, 300, 1, 1, 70);
    if (fullLabels()) txt('s1-question', 32, 133, ng('Vì sao đỉnh sóng xoay gần song song với bờ?', 'Why do wave crests turn almost parallel to the shore?'), { size: 36 });
    gaugeCrest('s1g1', v.X(2530), v.Y(-40), 45, '45°', fade(u, 4, 999, fd), false);
    var thetaV = S.at(PHY.hA(S.xb)).theta;
    gaugeCrest('s1g2', v.X(3000), v.Y(S.xb), thetaV, vn(thetaV, 0) + '°', fade(u, 10, 999, fd), true);
  } });
function gaugeCrest(id, X, Y, thDeg, label, op, light) { // angle between shore-parallel line and crest
  if (op <= 0) return; var th = thDeg * Math.PI / 180, R = 110, r = 64;
  ln(id + 'r', X, Y, X - R, Y, { stroke: light ? C.navy : '#fff', w: 3, dash: '6 6', op: op });
  ln(id + 'h', X, Y, X - R * Math.cos(th), Y + R * Math.sin(th), { stroke: light ? '#fff' : C.navy, w: 9, op: op * 0.6 });
  ln(id + 'c', X, Y, X - R * Math.cos(th), Y + R * Math.sin(th), { stroke: C.orange, w: 4, op: op });
  pth(id + 'a', arcD(X, Y, r, Math.PI - th, Math.PI), { stroke: C.orange, w: 4, op: op });
  txt(id + 't', X - R - 16, Y + (thDeg > 30 ? 54 : -12), label, { size: 34, weight: 700, fill: C.orange, halo: '#fff', hw: 7, op: op, compact: true, anchor: 'end' });
}

/* ===== SCENE 2 — Nước càng nông, sóng càng chậm ===== */
var S2 = (function () { // cross-section: h linear 50 → 2 over D chosen for 5.5 wavelengths
  var Ik = 0; for (var h = 2; h < 50; h += 0.05) Ik += PHY.waveK(h + 0.025, 8) * 0.05;
  var D = 5.5 * TAU * 48 / Ik, N = 600, phi = new Float64Array(N + 1), hh = new Float64Array(N + 1), ks = new Float64Array(N + 1);
  var cg50 = PHY.props(50, 8).cg;
  for (var i = 0; i <= N; i++) {
    var x = D * i / N; hh[i] = 50 - 48 * x / D; var p = PHY.props(hh[i], 8); ks[i] = Math.sqrt(cg50 / p.cg);
    if (i) phi[i] = phi[i - 1] + 0.5 * (PHY.waveK(hh[i], 8) + PHY.waveK(hh[i - 1], 8)) * D / N;
  }
  return { D: D, N: N, phi: phi, h: hh, ks: ks };
})();
var S2BARS = [50, 20, 10, 5, 2].map(function (h) { return { h: h, c: PHY.props(h, 8).c }; });
scene({ title: ng('Nước càng nông, sóng càng chậm', 'Shallower water, slower waves'), P: 25, spd: 1,
  draw: function (u, fd) {
    var X0 = 60, X1 = 1380, Ys = 236, vs = 5.2, N = S2.N;
    var Xi = function (i) { return X0 + (X1 - X0) * i / N; };
    // water + bottom
    var g = ctx.createLinearGradient(0, Ys, 0, Ys + 50 * vs); g.addColorStop(0, '#DDEFF9'); g.addColorStop(1, C.skyl);
    ctx.beginPath(); ctx.moveTo(X0, Ys);
    var surf = [];
    for (var i = 0; i <= N; i++) { var eta = 20 * S2.ks[i] * Math.cos(S2.phi[i] - W8 * u); surf.push([Xi(i), Ys - eta]); }
    surf.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
    for (i = N; i >= 0; i--) ctx.lineTo(Xi(i), Ys + S2.h[i] * vs);
    ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.moveTo(X0, Ys + 50 * vs + 26); for (i = 0; i <= N; i++) ctx.lineTo(Xi(i), Ys + S2.h[i] * vs); ctx.lineTo(X1 + 30, Ys + 2 * vs); ctx.lineTo(X1 + 30, Ys + 50 * vs + 26); ctx.closePath(); ctx.fillStyle = C.sand; ctx.fill();
    ctx.beginPath(); surf.forEach(function (p, k) { k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.strokeStyle = C.ocean; ctx.lineWidth = 3.5; ctx.stroke();
    // crest markers (moving), period identical everywhere
    var n0 = Math.ceil((0 - W8 * u) / TAU), k = 0;
    for (var n = n0; ; n++) {
      var P = W8 * u + TAU * n; if (P > S2.phi[N]) break; if (P < 0) continue;
      var lo = 0, hi = N; while (hi - lo > 1) { var md = (lo + hi) >> 1; if (S2.phi[md] <= P) lo = md; else hi = md; }
      var f = (P - S2.phi[lo]) / (S2.phi[hi] - S2.phi[lo]), X = lerp(Xi(lo), Xi(hi), f), Yc = Ys - 20 * lerp(S2.ks[lo], S2.ks[hi], f);
      ctx.beginPath(); ctx.arc(X, Yc, 8, 0, TAU); ctx.fillStyle = C.orange; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff'; ctx.stroke(); k++;
    }
    // depth labels
    [50, 20, 10, 5, 2].forEach(function (h) {
      var i = Math.round((50 - h) / 48 * N), X = Xi(i), Yb = Ys + h * vs;
      ln('s2d' + h, X, Ys + 30, X, Yb, { stroke: C.slate, w: 2, dash: '4 6' });
      var off = { 50: 32, 20: 36, 10: 36, 5: 72, 2: 130 }[h];
      if (h < 50) ln('s2dk' + h, X, Yb, X, Yb + off - 26, { stroke: C.slate, w: 2 });
      txt('s2dl' + h, X + (h === 50 ? 8 : 0), Yb + off, 'h = ' + h + ' m', { size: 30, weight: 700, fill: C.navy, anchor: h === 50 ? 'start' : (h === 2 ? 'end' : 'middle'), halo: 'rgba(232,211,162,0.95)', hw: 5, compact: h === 50 || h === 2 });
    });
    txt('s2L1', 80, 186, ng('L = 99,6 m', 'L = 99.6 m'), { size: 30, weight: 700, fill: C.ocean });
    txt('s2L2', 1370, 186, ng('L = 34,7 m', 'L = 34.7 m'), { size: 30, weight: 700, fill: C.ocean, anchor: 'end' });
    txt('s2T', 720, 186, ng('Chu kỳ T = 8 s ở mọi nơi', 'Period T = 8 s everywhere'), { size: 30, weight: 700, fill: C.orange, anchor: 'middle', layer: 'top' });
    txt('s2nt', 1380, 556, ng('Mặt cắt minh họa, độ dốc đáy và độ cao sóng phóng đại', 'Schematic section; bottom slope and wave height exaggerated'), { size: 22, italic: true, fill: C.slate, anchor: 'end' });
    // bar chart
    caption('s2c', { x: 950, y: 670, w: 470, text: ng('Nước càng nông,\nsóng càng chậm.', 'Shallower water,\nslower waves.'), style: 'navy', op: fade(u, 5, 999, fd) });
    var bx = 110, base = 880, sc = 19, bw = 110, gap = 52;
    txt('s2ct', 60, 578, ng('Tốc độ pha c (m/s) theo độ sâu h', 'Phase speed c (m/s) versus depth h'), { size: 30, weight: 700, fill: C.ink, layer: 'top' });
    ln('s2ax', 70, base, 70 + 5 * (bw + gap) + 30, base, { stroke: C.slate, w: 2, layer: 'top' });
    S2BARS.forEach(function (b, i) {
      var grow = smooth(1 + i * 0.6, 3.5 + i * 0.6, u), H = b.c * sc * grow, X = bx + i * (bw + gap);
      ctx.fillStyle = C.ocean; ctx.fillRect(X, base - H, bw, H);
      txt('s2bv' + i, X + bw / 2, base - b.c * sc - 12, vn(b.c, 2), { size: 34, weight: 700, fill: C.orange, anchor: 'middle', op: grow, layer: 'top' });
      txt('s2bl' + i, X + bw / 2, base + 36, b.h + ' m', { size: 30, fill: C.slate, anchor: 'middle', layer: 'top' });
    });
  } });

/* ===== SCENE 3 — Một đỉnh sóng, hai tốc độ ===== */
var S3 = (function () {
  var S = SA, xA = 1200, xB = 1800, a = S.at(20), b = S.at(5);
  var yA0 = V3.ym(1135), Pg = S.ky * yA0 + S.I(xA);            // crest phase at ghost time u = 4
  var thA = a.theta * Math.PI / 180, thB = b.theta * Math.PI / 180;
  var yB0 = (Pg - S.I(xB)) / S.ky;
  var dA = a.c * 8, dB = b.c * 8;                                // 88,8 m and 53,1 m
  var A1 = [yA0 + dA * Math.sin(thA), xA + dA * Math.cos(thA)], B1 = [yB0 + dB * Math.sin(thB), xB + dB * Math.cos(thB)];
  var ang0 = Math.atan2(xB - xA, yB0 - yA0), ang1 = Math.atan2(B1[1] - A1[1], B1[0] - A1[0]);
  return { xA: xA, xB: xB, a: a, b: b, thA: thA, thB: thB, yA0: yA0, yB0: yB0, Pg: Pg, P0: Pg - W8 * 4, dA: dA, dB: dB, A1: A1, B1: B1, rot: Math.abs(ang1 - ang0) * 180 / Math.PI };
})();
/* analogy simulations (pre-computed once) */
var AN = (function () {
  // (a) row of 5 students: Huygens-like walk, slow on sand
  var FX = 0, FY = 0, edge = 190, frames = [], N = 5, sp = 46;
  var dir = 38 * Math.PI / 180, cx = 120, cy = 70, pts = [];
  for (var i = 0; i < N; i++) { var s = (i - 2) * sp; pts.push([cx + s * Math.cos(dir), cy - s * Math.sin(dir)]); }
  var vF = 34, dt = 1 / 30;
  function vel(y) { if (y < edge) return vF; var d = y - edge; return vF * Math.max(0.12, 0.42 * Math.exp(-d / 70)); }
  for (var st = 0; st <= 8 * 30; st++) {
    frames.push(pts.map(function (p) { return [p[0], p[1]]; }));
    var nw = pts.map(function (p, k) {
      var a = pts[Math.max(0, k - 1)], b = pts[Math.min(N - 1, k + 1)], tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty);
      var nx = -ty / L, ny = tx / L; if (ny < 0) { nx = -nx; ny = -ny; }
      var vv = vel(p[1]); return [p[0] + nx * vv * dt, p[1] + ny * vv * dt];
    });
    // keep spacing (arms linked): relax toward neighbour distance
    for (var it = 0; it < 3; it++) for (var k = 1; k < N; k++) {
      var dx = nw[k][0] - nw[k - 1][0], dy = nw[k][1] - nw[k - 1][1], L = Math.hypot(dx, dy), e = (L - sp) / L * 0.5;
      nw[k][0] -= dx * e * 0.5; nw[k][1] -= dy * e * 0.5; nw[k - 1][0] += dx * e * 0.5; nw[k - 1][1] += dy * e * 0.5;
    }
    pts = nw;
  }
  // (b) car: differential drive, right wheels slow in sand
  var car = [], x = 120, y = 40, hd = 40 * Math.PI / 180, track = 34, wb = 56; // heading: angle from +y (down) toward +x
  for (st = 0; st <= 8 * 30; st++) {
    car.push([x, y, hd]);
    var fx = Math.sin(hd), fy = Math.cos(hd), rx = -fy, ry = fx; // right side (screen, y down)
    var yR = y + ry * track / 2, yL = y - ry * track / 2;
    var vR = yR > edge ? 10 : 46, vL = yL > edge ? 10 : 46;
    var vv = (vR + vL) / 2, om = (vL - vR) / track;  // turns toward slower side
    x += fx * vv * dt; y += fy * vv * dt; hd -= om * dt;
  }
  return { frames: frames, car: car, edge: edge };
})();
scene({ title: ng('Một đỉnh sóng, hai tốc độ', 'One crest, two speeds'), P: 44, spd: 0.5,
  draw: function (u, fd) {
    var v = V3, S = SA, D = S3, tau = Math.min(u, 12), P = D.P0 + W8 * tau;
    clipView(v); bgA(v, 'A3'); isoA(v, [20, 10, 5, 3]);
    var xb = S.xb;
    // step 2: region between ghost and new crest
    var r2 = fade(u, 14, 999, fd);
    if (r2 > 0) {
      ctx.save(); ctx.globalAlpha = r2; ctx.beginPath();
      for (var x = D.xA; x <= D.xB; x += 10) { var y = (D.Pg - S.I(x)) / S.ky; x === D.xA ? ctx.moveTo(v.X(y), v.Y(x)) : ctx.lineTo(v.X(y), v.Y(x)); }
      ctx.lineTo(v.X(D.B1[0]), v.Y(D.B1[1]));
      var P12 = D.P0 + W8 * 12;
      for (x = D.B1[1]; x >= D.A1[1]; x -= 10) { y = (P12 - S.I(x)) / S.ky; ctx.lineTo(v.X(y), v.Y(x)); }
      ctx.lineTo(v.X(D.A1[0]), v.Y(D.A1[1])); ctx.closePath(); ctx.fillStyle = 'rgba(240,120,0,0.28)'; ctx.fill(); ctx.strokeStyle = 'rgba(240,120,0,0.6)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    }
    // ghost
    if (u >= 4) strokeCrestDash(crestsA(S, v, [D.Pg], xb)[0]);
    strokeCrest(crestsA(S, v, [P], xb)[0], 'o');
    ctx.restore(); frameView(v);
    isoLabelsA(v, [20, 10, 3], 's3', [0, 0, 16]);
    scaleBar('s3sb', v, 52, 540);
    // points A, B
    if (u < 4) {
      var yA = (P - S.I(D.xA)) / S.ky, yB = (P - S.I(D.xB)) / S.ky;
      speedArrow('s3sa', v.X(yA), v.Y(D.xA), D.thA, D.a.c, 'A', vn(D.a.c, 1) + ' m/s', 1);
      speedArrow('s3sb2', v.X(yB), v.Y(D.xB), D.thB, D.b.c, 'B', vn(D.b.c, 1) + ' m/s', 1);
    } else {
      var gA = [v.X(D.yA0), v.Y(D.xA)], gB = [v.X(D.yB0), v.Y(D.xB)], f = clamp((u - 4) / 8, 0, 1);
      dispArrow('s3da', gA, D.thA, D.dA * f * v.s, 'A');
      dispArrow('s3db', gB, D.thB, D.dB * f * v.s, 'B');
      txt('s3tc', 1400, 190, 't = ' + vn(clamp(u - 4, 0, 8), 1) + ' s', { size: 34, weight: 700, fill: C.orange, anchor: 'end', halo: C.navy, hw: 6, layer: 'top', op: u < 14 ? 1 : 0.0 });
      var m = fade(u, 12, 999, fd);
      if (m > 0) {
        txt('s3ma', gA[0] - 44, gA[1] - 52, ng('11,1 m/s × 8 s = 88,8 m', '11.1 m/s × 8 s = 88.8 m'), { anchor: 'end', size: 30, weight: 700, fill: '#fff', halo: C.navy, hw: 6, op: m });
        txt('s3mb', gB[0] + 44, gB[1] + 24, ng('6,64 m/s × 8 s = 53,1 m', '6.64 m/s × 8 s = 53.1 m'), { size: 30, weight: 700, fill: C.navy, halo: '#fff', hw: 6, op: m });
      }
      // rotation arc (step 2)
      if (r2 > 0) {
        var B1 = [v.X(D.B1[0]), v.Y(D.B1[1])], A1 = [v.X(D.A1[0]), v.Y(D.A1[1])];
        var a0 = Math.atan2(gA[1] - gB[1], gA[0] - gB[0]), a1 = Math.atan2(A1[1] - B1[1], A1[0] - B1[0]), R = 520;
        ln('s3r0', B1[0], B1[1], B1[0] + R * Math.cos(a0), B1[1] + R * Math.sin(a0), { stroke: '#fff', w: 2.5, dash: '8 8', op: r2 });
        ln('s3r1', B1[0], B1[1], B1[0] + R * Math.cos(a1), B1[1] + R * Math.sin(a1), { stroke: C.orange, w: 3, op: r2 });
        pth('s3ra', arcD(B1[0], B1[1], R - 30, Math.min(a0, a1), Math.max(a0, a1)), { stroke: C.orange, w: 6, op: r2 });
        txt('s3rt', B1[0] + (R - 20) * Math.cos(a1) + 26, B1[1] + (R - 20) * Math.sin(a1) + 44, ng('xoay ≈ ', 'turns ≈ ') + vn(D.rot, 1) + ng('° sau 8 s', '° in 8 s'), { size: 30, weight: 700, fill: C.orange, halo: '#fff', hw: 6, op: r2 });
      }
    }
    const conclusion = u < 12 ? ng('Đầu A ở độ sâu 20 m, đầu B ở 5 m.', 'End A is at 20 m depth, end B at 5 m.')
      : u < 22 ? ng('Trong 8 giây, đầu A vượt đầu B 35,7 m.', 'In 8 seconds, end A travels 35.7 m farther than end B.')
      : ng('Đầu đi chậm làm đỉnh sóng xoay về phía nước nông.', 'The slower end turns the crest toward shallow water.');
    if (fullLabels()) txt('s3-conclusion', 32, 133, conclusion, { size: 36 });
    const an = fade(u, 22, 38, fd);
    if (an > 0) analogies(u, an);
  } });
function strokeCrestDash(segs) {
  ctx.save(); ctx.setLineDash([12, 10]); ctx.lineCap = 'round'; ctx.globalAlpha = 0.9;
  ctx.strokeStyle = 'rgba(10,46,92,0.4)'; ctx.lineWidth = 8; ctx.beginPath(); segs.forEach(smoothLine); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,200,140,0.95)'; ctx.lineWidth = 4; ctx.beginPath(); segs.forEach(smoothLine); ctx.stroke(); ctx.restore();
}
function speedArrow(id, X, Y, th, c, name, label, op) {
  var L = c * 10, ex = X + L * Math.sin(th), ey = Y + L * Math.cos(th);
  ln(id + 'h', X, Y, ex, ey, { stroke: C.navy, w: 10, op: 0.4 * op });
  ln(id + 'l', X, Y, ex, ey, { stroke: C.orange, w: 6, me: 'url(#arO)', op: op });
  cir(id + 'p', X, Y, 10, { fill: C.orange, stroke: '#fff', w: 3, op: op });
  txt(id + 'n', X - 18, Y - 16, name, { size: 34, weight: 700, fill: '#fff', halo: C.navy, hw: 6, anchor: 'end', op: op, compact: true });
  txt(id + 't', ex + 14, ey + 10, label, { size: 30, weight: 700, fill: name === 'A' ? '#fff' : C.navy, halo: name === 'A' ? C.navy : '#fff', hw: 6, op: op });
}
function dispArrow(id, g, th, Lpx, name) {
  var ex = g[0] + Lpx * Math.sin(th), ey = g[1] + Lpx * Math.cos(th);
  cir(id + 'g', g[0], g[1], 9, { fill: 'rgba(255,200,140,1)', stroke: '#fff', w: 3 });
  txt(id + 'n', g[0] - 18, g[1] - 16, name, { size: 34, weight: 700, fill: '#fff', halo: C.navy, hw: 6, anchor: 'end', compact: true });
  if (Lpx > 3) {
    ln(id + 'h', g[0], g[1], ex, ey, { stroke: C.navy, w: 10, op: 0.4 });
    ln(id + 'l', g[0], g[1], ex, ey, { stroke: C.orange, w: 6, me: 'url(#arO)' });
    cir(id + 'p', ex, ey, 9, { fill: C.orange, stroke: '#fff', w: 3 });
  }
}
function analogies(u, op) {
  var FX = 945, FY = 495, FW = 470, FH = 412;
  rct('anf', FX, FY, FW, FH, { fill: '#fff', stroke: C.line, w: 2, rx: 12, op: op, layer: 'top' });
  var part = u < 30 ? 'a' : 'b', lu = part === 'a' ? u - 22 : u - 30, k = clamp(Math.floor(lu * 30), 0, 240), fr = clamp(lu * 30 - k, 0, 1);
  var gx = FX + 14, gy = FY + 104, gw = FW - 28, gh = 296, edge = AN.edge;
  // ground (drawn in svg, top layer)
  rct('ang1', gx, gy, gw, edge, { fill: '#E9EEF5', rx: 6, op: op, layer: 'top' });
  rct('ang2', gx, gy + edge, gw, gh - edge, { fill: C.sand, rx: 6, op: op, layer: 'top' });
  ln('ange', gx, gy + edge, gx + gw, gy + edge, { stroke: C.slate, w: 2, dash: '6 6', op: op, layer: 'top' });
  txt('anl1', gx + gw - 8, gy + 28, part === 'a' ? ng('Sân bê tông', 'Concrete') : ng('Đường nhựa', 'Asphalt'), { size: 30, fill: C.slate, anchor: 'end', op: op, layer: 'top' });
  txt('anl2', gx + gw - 8, gy + gh - 12, part === 'a' ? ng('Bãi cát', 'Sand') : ng('Cát lún', 'Soft sand'), { size: 30, fill: C.ink, anchor: 'end', op: op, layer: 'top' });
  if (part === 'a') {
    txt('anh1', FX + 18, FY + 40, ng('Hàng người đi chéo', 'A row of people walks'), { size: 30, weight: 700, fill: C.navy, op: op, layer: 'top' });
    txt('anh2', FX + 18, FY + 76, ng('vào bãi cát', 'at an angle onto sand'), { size: 30, weight: 700, fill: C.navy, op: op, layer: 'top' });
    var F0 = AN.frames[k], F1 = AN.frames[Math.min(240, k + 1)], P = F0.map(function (p, i) { return [gx + lerp(p[0], F1[i][0], fr), gy + lerp(p[1], F1[i][1], fr)]; });
    pth('anarm', 'M' + P.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' L'), { stroke: C.navy, w: 5, op: op, layer: 'top' });
    P.forEach(function (p, i) { var inS = p[1] > gy + edge; cir('anp' + i, p[0], p[1], 15, { fill: inS ? C.orange : C.ocean, stroke: '#fff', w: 3, op: op, layer: 'top' }); });
  } else {
    txt('anh1', FX + 18, FY + 40, ng('Ô tô chạy xiên', 'A car drives at an angle'), { size: 30, weight: 700, fill: C.navy, op: op, layer: 'top' });
    txt('anh2', FX + 18, FY + 76, ng('vào cát lún', 'onto soft sand'), { size: 30, weight: 700, fill: C.navy, op: op, layer: 'top' });
    var c0 = AN.car[k], c1 = AN.car[Math.min(240, k + 1)], x = gx + lerp(c0[0], c1[0], fr), y = gy + lerp(c0[1], c1[1], fr), hd = lerp(c0[2], c1[2], fr);
    var fx = Math.sin(hd), fy = Math.cos(hd), rx = -fy, ry = fx, L = 64, Wd = 36;
    function q(a, b) { return r1(x + fx * a + rx * b) + ',' + r1(y + fy * a + ry * b); }
    pth('anbody', 'M' + q(L / 2, -Wd / 2) + ' L' + q(L / 2, Wd / 2) + ' L' + q(-L / 2, Wd / 2) + ' L' + q(-L / 2, -Wd / 2) + ' Z', { fill: C.ocean, stroke: C.navy, w: 2, op: op, layer: 'top' });
    pth('anwind', 'M' + q(L / 2 - 8, -Wd / 2 + 6) + ' L' + q(L / 2 - 8, Wd / 2 - 6), { stroke: '#fff', w: 5, op: op, layer: 'top' });
    [[L / 2 - 12, Wd / 2 + 4], [-L / 2 + 12, Wd / 2 + 4], [L / 2 - 12, -Wd / 2 - 4], [-L / 2 + 12, -Wd / 2 - 4]].forEach(function (w, i) {
      var wx = x + fx * w[0] + rx * w[1], wy = y + fy * w[0] + ry * w[1], slow = wy > gy + edge;
      pth('anw' + i, 'M' + r1(wx - fx * 9) + ',' + r1(wy - fy * 9) + ' L' + r1(wx + fx * 9) + ',' + r1(wy + fy * 9), { stroke: slow ? C.orange : C.ink, w: 8, op: op, layer: 'top' });
    });
    ln('anfx', x, y, x + fx * 70, y + fy * 70, { stroke: C.navy, w: 3, me: 'url(#arN)', op: op * 0.8, layer: 'top' });
  }
}

/* ===== SCENE 4 — Tia sóng và định luật Snell ===== */
var S4 = (function () {
  var S = SA, sp = 100 / Math.cos(S.th0);                 // b0 = 100 m between drawn rays
  var yTr = V4.ym(430) - S.Y(1200);                         // tracked ray passes X≈430 at 20 m
  var off = yTr;                                            // rays set includes tracked ray
  var x0 = 720, S0 = S.ky * (yTr + S.Y(x0)) + S.I(x0);      // orange crest on tracked ray at x0 when u = 0
  var G = [30, 20, 10, 5, 3], GX = [110, 255, 400, 545, 700], gauges = [];
  G.forEach(function (h, i) { // đặt thước góc tại các vị trí cố định trên đường đẳng sâu
    var x = xOfHA(h), yT = V4.ym(GX[i]);
    gauges.push({ h: h, x: x, y: yT, th: S.at(h).theta });
  });
  return { sp: sp, yTr: yTr, off: off, S0: S0, gauges: gauges };
})();
function trackX(S, y0, P, xb) { // x where crest P meets ray y0 (monotone)
  var f = function (x) { return S.ky * (y0 + S.Y(x)) + S.I(x); };
  if (P <= f(V4.xTop - 200)) return null; if (P >= f(xb)) return xb;
  var lo = V4.xTop - 200, hi = xb; for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (f(m) < P) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
scene({ title: ng('Tia sóng và định luật Snell', 'Wave rays and Snell\'s law'), P: 170, spd: 2,
  draw: function (u, fd) {
    var v = fullLabels() ? V4 : V1, S = SA, D = S4, Po = D.S0 + W8 * u;
    clipView(v); bgA(v, fullLabels() ? 'A4' : 'A1'); isoA(v, ISO_A);
    var rays = raysA(S, v, S.xb, D.sp * 3, D.off);
    // energy tube (two adjacent rays)
    var tb = fade(u, 100, 999, fd);
    if (tb > 0) {
      ctx.save(); ctx.globalAlpha = tb; ctx.beginPath();
      for (var x = v.xTop; x <= S.xb; x += 10) { var X = v.X(D.yTr + S.Y(x)); x === v.xTop ? ctx.moveTo(X, v.Y(x)) : ctx.lineTo(X, v.Y(x)); }
      for (x = S.xb; x >= v.xTop; x -= 10) ctx.lineTo(v.X(D.yTr + D.sp + S.Y(x)), v.Y(x));
      ctx.closePath(); ctx.fillStyle = 'rgba(168,216,240,0.55)'; ctx.fill(); ctx.restore();
    }
    var ro = raysOn(u, true) ? fade(u, 0, 9999, fd * 3) : 0;
    if (ST.crests) strokeCrest([].concat.apply([], crestsA(S, v, phaseRangeA(S, v, S.xb, Po), S.xb)), 'w', ro > 0 ? 0.75 : 1);
    if (ro > 0) { drawRaysA(S, v, rays, ro); if (tb > 0) drawRaysA(S, v, [raysA(S, v, S.xb, 1e7, D.off + D.sp).filter(function (r) { return Math.abs(r.y0 - D.off - D.sp) < 1; })[0]], tb * ro); }
    strokeCrest(crestsA(S, v, [Po], S.xb)[0], 'o');
    ctx.restore(); frameView(v);
    isoLabelsA(v, ISO_A, 's4', [0, 0, 0, 0, 0, 80]);
    // gauges
    D.gauges.forEach(function (g, i) {
      var op = fade(u, 18 + i * 9, 9999, fd); if (op <= 0) return;
      var X = v.X(g.y), Y = v.Y(g.x), th = g.th * Math.PI / 180, R = 72;
      ln('s4gn' + i, X, Y - R, X, Y + 26, { stroke: '#fff', w: 3, dash: '5 5', op: op });
      ln('s4gh' + i, X, Y, X - R * Math.sin(th), Y - R * Math.cos(th), { stroke: C.navy, w: 8, op: op * 0.45 });
      ln('s4gr' + i, X, Y, X - R * Math.sin(th), Y - R * Math.cos(th), { stroke: '#fff', w: 3.5, op: op });
      pth('s4ga' + i, arcD(X, Y, 50, -Math.PI / 2 - th, -Math.PI / 2), { stroke: C.orange, w: 4.5, op: op });
      cir('s4gp' + i, X, Y, 6, { fill: C.orange, stroke: '#fff', w: 2, op: op });
      txt('s4gt' + i, X + 10, Y - 50, vn(g.th, 1) + '°', { size: 30, weight: 700, fill: C.orange, halo: '#fff', hw: 7, op: op, compact: g.h === 10 });
    });
    // tube width labels
    if (tb > 0) {
      var x1 = 0, x2 = S.xb - 4;
      [[x1, 'b₀ = 100 m'], [x2, 'b = ' + vn(100 * Math.cos(S.theta(x2)) / Math.cos(S.th0), 0) + ' m']].forEach(function (q, i) {
        var th = S.theta(q[0]), X = v.X(D.yTr + S.Y(q[0])), Y = v.Y(q[0]), L = (i ? 100 * Math.cos(th) / Math.cos(S.th0) : 100) * v.s;
        var ex = X + L * Math.cos(th), ey = Y - L * Math.sin(th);
        ln('s4tw' + i, X, Y, ex, ey, { stroke: C.navy, w: 3.5, me: 'url(#arN)', ms: 'url(#arN)', op: tb });
        txt('s4tl' + i, ex + (i ? 80 : 26), ey + (i ? -12 : -26), q[1], { size: 30, weight: 700, fill: i ? C.navy : '#fff', halo: i ? '#fff' : C.navy, hw: 6, op: tb });
      });
    }
    // live table (tracked point)
    var xt = trackX(S, D.yTr, Po, S.xb), panelX = 916;
    rct('s4tbg', panelX, 152, 508, 352, { fill: '#fff', stroke: C.line, layer: 'top' });
    txt('s4th', panelX + 20, 194, ng('Theo dõi đỉnh sóng cam', 'Following the orange crest'), { size: 30, weight: 700, fill: C.navy, layer: 'top' });
    var hh = xt == null ? 50 : Math.max(PHY.hA(xt), 2.0), q = S.at(hh), broke = xt != null && xt >= S.xb - 0.5;
    if (xt != null) cir('s4trk', v.X(D.yTr + S.Y(xt)), v.Y(xt), 11, { fill: '#fff', stroke: C.orange, w: 5, layer: 'top' });
    var rows = [[ng('Độ sâu h', 'Depth h'), vn(hh, 1) + ' m'], [ng('Tốc độ pha c', 'Phase speed c'), vn(q.c, 2) + ' m/s'], [ng('Góc tia θ', 'Ray angle θ'), vn(q.theta, 1) + '°'], [ng('Hệ số khúc xạ Kr', 'Refraction coeff. Kr'), vn(q.Kr, 2)], [ng('Độ cao sóng H', 'Wave height H'), vn(q.H, 2) + ' m']];
    rows.forEach(function (r, i) {
      var Y = 248 + i * 50;
      if (i % 2 === 0) rct('s4rb' + i, panelX + 12, Y - 34, 484, 48, { fill: '#F2F7FC', rx: 6, layer: 'top' });
      txt('s4rl' + i, panelX + 24, Y, r[0], { size: 30, fill: C.slate, layer: 'top' });
      txt('s4rv' + i, panelX + 488, Y, r[1], { size: 34, weight: 700, fill: i === 2 ? C.orange : C.ink, anchor: 'end', layer: 'top' });
    });
    txt('s4tn', panelX + 20, 494, broke ? ng('Sóng vỡ', 'Wave breaks') : 'H = H₀ · Ks · Kr', { size: 30, italic: !broke, weight: broke ? 700 : 400, fill: broke ? C.orange : C.slate, layer: 'top' });
    // formula box
    var fb = fade(u, 40, 9999, fd);
    if (fb > 0) {
      rct('s4fb', panelX, 690, 508, 228, { fill: '#fff', stroke: C.ocean, w: 2.5, op: fb, layer: 'top' });
      txt('s4f1', panelX + 22, 738, ng('sinθ / c = hằng số', 'sinθ / c = constant'), { size: 38, weight: 700, fill: C.navy, op: fb, layer: 'top' });
      txt('s4f2', panelX + 22, 776, ng('Định luật Snell', 'Snell\'s law'), { size: 30, fill: C.ink, op: fb, layer: 'top' });
      var ex = fade(u, 62, 9999, fd);
      txt('s4f4', panelX + 22, 830, ng('sin θ = 0,707 × 4,34 / 12,45', 'sin θ = 0.707 × 4.34 / 12.45'), { size: 30, fill: C.ink, op: ex * fb, layer: 'top' });
      txt('s4f5', panelX + 22, 880, ng('Ở 2 m: θ = 14,3°', 'At 2 m: θ = 14.3°'), { size: 32, weight: 700, fill: C.orange, op: ex * fb, layer: 'top' });
    }
    caption('s4-conclusion', { x: panelX, y: 538, w: 508,
      text: u < 100 ? ng('Tia vuông góc\nvới đỉnh sóng.', 'Rays are perpendicular\nto the crests.') : ng('Ống tia rộng, sóng thấp đi.', 'Rays spread apart,\nso the wave gets lower.'),
      op: fade(u, 3, 9999, fd) });
    scaleBar('s4sb', v, 694, 224);
    incidentArrow('s4ia', 520, 244, 1, 1, 60);
  } });

/* ===== SCENE 5 — Mũi đất và vịnh ===== */
var S5 = { uh: 0, hold: 12 };
function tau5(u) { return u < S5.uh ? u : (u < S5.uh + S5.hold ? S5.uh : u - S5.hold); }
scene({ title: ng('Mũi đất và vịnh', 'Headland and bay'), P: 240, spd: 4,
  draw: function (u, fd) {
    var v = headlandView(), o = HL[8], tau = tau5(u);
    clipView(v); bgB(v);
    var ops = ISO_B.map(function (h, i) { return fade(u, 1 + i * 4, 99999, fd); });
    isoB(v, ISO_B, ops);
    var ro = raysOn(u, u >= 150) ? (ST.rays === true ? 1 : fade(u, 150, 99999, fd * 2)) : 0;
    drawCrestsB(o, v, tau, null, 0.95 - 0.6 * ro);
    if (ro > 0) drawRaysB(o, v, ro);
    strokeCrest(crestsB(o, v, W8 * tau), 'o');
    ctx.restore(); frameView(v);
    isoLabelsB(v, ISO_B, ops, 's5');
    headIncident('s5ia', v); scaleBar('s5sb', v, v.rx + v.rw - 150, v.ry + v.rh - 28);
    // ruler: 20 m isobath at headland vs bay
    var rl = fade(u, 40, 120, fd);
    if (rl > 0) {
      var Xh = v.X(1500), Xb = v.X(0), Y27 = v.Y(PHY.xc(20, 1500)), Y1173 = v.Y(PHY.xc(20, 0));
      ln('s5rl', Xb - 40, Y27, Xh + 40, Y27, { stroke: C.orange, w: 3, dash: '10 8', op: rl });
      ln('s5rm', Xb, Y27, Xb, Y1173, { stroke: C.orange, w: 5, me: 'url(#arO)', ms: 'url(#arO)', op: rl });
      cir('s5rh', Xh, Y27, 8, { fill: C.orange, op: rl }); cir('s5rb', Xb, Y1173, 8, { fill: C.orange, op: rl });
      txt('s5rt', Xb + 14, (Y27 + Y1173) / 2 + 10, vth(PHY.xc(20, 0) - PHY.xc(20, 1500)) + ' m', { size: 32, weight: 700, fill: C.orange, halo: '#fff', hw: 7, op: rl });
      txt('s5rh1', Xh + 14, Y27 - 12, '20 m: x = ' + vth(PHY.xc(20, 1500)) + ' m', { size: 30, weight: 700, fill: '#fff', halo: C.navy, op: rl });
      txt('s5rb1', Xb + 14, Y1173 + 34, '20 m: x = ' + vth(PHY.xc(20, 0)) + ' m', { size: 30, weight: 700, fill: C.navy, halo: '#fff', op: rl });
    }
    // hold: speed arrows on the orange crest
    var ho = fade(u, S5.uh - 0.5, S5.uh + S5.hold + 18, fd);
    if (ho > 0) {
      var H = o.H, q10 = H.quantAt(150, 10), pb = H.atS(H.rays[0], q10.S), cb = H.c(pb.h), sc = 7;
      [[v.X(1500), v.Y(q10.x), H.c(10), vn(H.c(10), 1) + ' m/s', 1], [v.X(0), v.Y(pb.x), cb, '≈ ' + Math.round(cb) + ' m/s', 0]].forEach(function (a, i) {
        ln('s5ah' + i, a[0], a[1], a[0], a[1] + a[2] * sc, { stroke: C.navy, w: 10, op: 0.4 * ho });
        ln('s5aa' + i, a[0], a[1], a[0], a[1] + a[2] * sc, { stroke: C.orange, w: 6, me: 'url(#arO)', op: ho });
        cir('s5ap' + i, a[0], a[1], 9, { fill: C.orange, op: ho });
        txt('s5at' + i, a[0] + 16, a[1] + a[2] * sc * 0.6, a[3], { size: 32, weight: 700, fill: i ? '#fff' : C.navy, halo: i ? C.navy : '#fff', hw: 7, op: ho });
      });
      if (u >= S5.uh && u < S5.uh + S5.hold) txt('s5hold', 752, 340, ng('Tạm dừng để so sánh', 'Paused for comparison'), { size: 36, weight: 600, fill: C.navy, layer: 'top' });
    }
    const message = u < 120 ? ng('Đáy nông nhô ra trước mũi đất.', 'A shoal extends off the headland.')
      : u < 152 ? ng('Đỉnh sóng cong ôm lấy mũi đất.', 'Crests bend around the headland.')
      : ng('Tia hội tụ ở mũi đất,\nphân kỳ trong vịnh.', 'Rays converge on the headland\nand diverge in the bay.');
    caption('s5-summary', { x: 730, y: 170, w: 690, text: message, op: fade(u, 4, 99999, fd) });
    if (fullLabels() && u >= S5.uh) {
      rct('s5-speeds', 730, 480, 690, 164, { fill: '#F2F7FC', stroke: C.line, layer: 'top' });
      txt('s5-speed-title', 752, 525, ng('Tốc độ trên cùng một đỉnh sóng', 'Speeds along one crest'), { weight: 700, layer: 'top' });
      txt('s5-speed-land', 752, 573, ng('Mũi đất: c = 8,9 m/s', 'Headland: c = 8.9 m/s'), { layer: 'top' });
      txt('s5-speed-bay', 752, 620, ng('Vịnh: c ≈ 12 m/s', 'Bay: c ≈ 12 m/s'), { layer: 'top' });
    }
  } });
function bgB(v) {
  const im = v === V5 ? IMG.B8 : IMG.B8wide;
  ctx.drawImage(ST.shade ? im.shade : im.flat, v.rx, v.ry, v.rw, v.rh);
}

/* ===== SCENE 6 — Năng lượng dồn về mũi đất ===== */
var S6 = {};
function tubePoly(o, v, y0, hT) { // ray from start to depth hT, display coords (y0 may be negative)
  var H = o.H, b = H.rays[Math.round(Math.abs(y0) / 10)], sg = y0 < 0 ? -1 : 1, pts = [];
  for (var j = 0; j < b.n; j += 2) { if (b.h[j] <= hT) break; pts.push([v.X(sg * b.y[j]), v.Y(b.x[j])]); }
  var e = H.atH(b, hT); if (e) pts.push([v.X(sg * e.y), v.Y(e.x)]);
  return { pts: pts, end: e ? [sg * e.y, e.x] : null };
}
function y0ForEnd(o, yT) { // ray start y0 whose 3 m crossing is at y = yT
  var H = o.H, prev = null;
  for (var i = 0; i < H.rays.length; i++) { var e = H.atH(H.rays[i], 3); if (!e) continue; if (prev && prev[1] <= yT && e.y > yT) return prev[0] + 10 * (yT - prev[1]) / (e.y - prev[1]); prev = [i * 10, e.y]; }
  return null;
}
scene({ title: ng('Năng lượng dồn về mũi đất', 'Energy focuses on the headland'), P: 90, spd: 2,
  draw: function (u, fd) {
    var v = headlandView(), o = HL[8], H = o.H, tau = u;
    clipView(v); bgB(v); isoB(v, ISO_B);
    drawCrestsB(o, v, tau, null, raysOn(u, false) ? 0.35 : 0.7);
    var to = fade(u, 1, 99999, fd);
    var yh = S6.yh, yb = S6.yb;
    [[[3000 - yh, yh], 'rgba(240,120,0,0.32)', C.orange], [[-yb, yb], 'rgba(96,192,240,0.40)', C.sky]].forEach(function (T) {
      var a = tubePoly(o, v, T[0][0], 3), b = tubePoly(o, v, T[0][1], 3);
      ctx.save(); ctx.globalAlpha = to; ctx.beginPath(); a.pts.forEach(function (p, k) { k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
      b.pts.slice().reverse().forEach(function (p) { ctx.lineTo(p[0], p[1]); }); ctx.closePath(); ctx.fillStyle = T[1]; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = T[2]; ctx.beginPath(); smoothLine(a.pts); smoothLine(b.pts); ctx.stroke(); ctx.restore();
    });
    if (raysOn(u, false)) drawRaysB(o, v, 0.8);
    var fo = fade(u, 28, 99999, fd); if (fo > 0) foamB(o, v, tau, fo);
    // energy band along shoreline
    var bo = fade(u, 10, 99999, fd);
    if (bo > 0) {
      ctx.save(); ctx.globalAlpha = bo; ctx.lineWidth = 18; ctx.lineCap = 'butt';
      for (var y = v.yLeft; y < v.yRight; y += 12) {
        var E = E3at(o, y + 6), f = clamp((E - 0.5) / 1.1, 0, 1);
        ctx.strokeStyle = mixc(C.sky, C.orange, f); ctx.beginPath();
        ctx.moveTo(v.X(y), v.Y(PHY.xc(0, y)) + 11); ctx.lineTo(v.X(y + 13), v.Y(PHY.xc(0, y + 13)) + 11); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore(); frameView(v);
    headIncident('s6ia', v);
    if (minimalLabels()) {
      txt('s6-mui', v.X(1500), 725, ng('Mũi đất', 'Headland'), { anchor: 'middle', compact: true, weight: 700, halo: '#fff' });
      txt('s6-vinh', v.X(0), 843, ng('Đáy vịnh', 'Bay head'), { anchor: 'middle', compact: true, weight: 700, halo: '#fff' });
    }
    // tube labels
    if (to > 0) {
      var Y0 = v.ry + 158;
      txt('s6l1', v.X(1500), Y0, vth(Math.round((2 * (1500 - yh)) / 10) * 10) + ' m', { size: 30, weight: 700, fill: C.navy, halo: '#fff', hw: 6, anchor: 'middle', op: to });
      txt('s6l2', v.X(0), Y0, vth(Math.round(2 * yb / 10) * 10) + ' m', { size: 30, weight: 700, fill: '#fff', halo: C.ocean, hw: 6, anchor: 'middle', op: to });
      txt('s6l3', v.X(1500), v.Y(rh0x()) + 120, ng('600 m bờ', '600 m of shore'), { size: 30, weight: 700, fill: C.navy, halo: '#fff', hw: 6, anchor: 'middle', op: to });
      txt('s6l4', v.X(0), v.Y(1700), ng('600 m bờ', '600 m of shore'), { size: 30, weight: 700, fill: C.navy, halo: '#fff', hw: 6, anchor: 'middle', op: to });
    }
    if (fo > 0 && fullLabels()) {
      var rh = H.rays[150], rb = H.rays[0];
      txt('s6b1', v.X(1500), v.Y(rh.x[rh.ib]) + 186, ng('Vỡ: h ≈ ', 'Breaks at h ≈ ') + vn(rh.hb, 1) + ' m', { size: 30, weight: 700, fill: C.navy, halo: '#fff', hw: 6, op: fo, anchor: 'middle' });
      txt('s6b2', v.X(0) + 16, v.Y(rb.x[rb.ib]) - 28, ng('Vỡ: h ≈ ', 'Breaks at h ≈ ') + vn(rb.hb, 1) + ' m', { size: 30, weight: 700, fill: C.navy, halo: '#fff', hw: 6, op: fo });
    }
    if (!fullLabels()) return;
    const PX = 730, co = fade(u, 16, 99999, fd), { qh, qb } = S6;
    rct('s6pb', PX, 152, 690, 442, { fill: '#fff', stroke: C.line, op: co, layer: 'top' });
    txt('s6pt', PX + 20, 197, ng('Tại độ sâu 3 m', 'At 3 m depth'), { size: 36, weight: 700, fill: C.navy, op: co, layer: 'top' });
    txt('s6ay', PX + 20, 243, ng('Mức dồn năng lượng do khúc xạ', 'Energy focusing by refraction'), { size: 30, op: co, layer: 'top' });
    txt('s6formula', PX + 20, 289, 'Kr² = b₀/b', { size: 30, weight: 700, op: co, layer: 'top' });
    [[qh, ng('Mũi đất', 'Headland'), C.orange], [qb, ng('Đáy vịnh', 'Bay head'), C.sky]].forEach(([q, name, color], i) => {
      const X = PX + 192 + i * 290, base = 493, height = q.E * 82 * smooth(16 + i, 22 + i, u);
      rct('s6c' + i, X - 75, base - height, 150, height, { fill: color, rx: 4, op: co, layer: 'top' });
      txt('s6cv' + i, X, base - q.E * 82 - 12, vn(q.E, 2), { size: 34, weight: 700, anchor: 'middle', op: co, layer: 'top' });
      txt('s6cn' + i, X, 533, name, { weight: 700, fill: C.navy, anchor: 'middle', op: co, layer: 'top' });
      txt('s6ch' + i, X, 575, 'H = ' + vn(q.H, 2) + ' m', { anchor: 'middle', op: co, layer: 'top' });
    });
    ln('s6ax', PX + 50, 493, PX + 640, 493, { stroke: C.slate, w: 2, op: co, layer: 'top' });
    caption('s6-summary', { x: PX, y: 626, w: 690,
      text: ng('Kr² ở mũi đất gấp khoảng ', 'Headland Kr² is about ') + Math.round(qh.E / qb.E) + ng(' lần\nso với đáy vịnh.', ' times\nthat at the bay head.'),
      op: fade(u, 22, 99999, fd) });
    if (bo > 0) {
      for (let k = 0; k < 10; k++) rct('s6lgc' + k, PX + 20 + k * 22, 820, 23, 18, { fill: mixc(C.sky, C.orange, k / 9), rx: 0, op: bo, layer: 'top' });
      txt('s6lg0', PX + 20, 877, ng('0,5', '0.5'), { fill: C.slate, op: bo, layer: 'top' });
      txt('s6lg1', PX + 240, 877, ng('1,6', '1.6'), { fill: C.slate, op: bo, anchor: 'end', layer: 'top' });
      txt('s6lgt', PX + 280, 837, ng('Kr² dọc đường bờ', 'Kr² along the shore'), { op: bo, layer: 'top' });
    }
  } });

/* ===== SCENE 7 — Bờ biển tự "là phẳng" ===== */
function shore7(y, p) { return 1400 - 800 * (1 - 0.6 * p) * Math.cos(TAU * (y - 1500) / 3000); }
scene({ title: ng('Bờ biển tự là phẳng', 'The coast straightens itself'), P: 30, spd: 1,
  draw: function (u, fd) {
    var v = headlandView(), p = smooth(2, 22, u);
    var g = ctx.createLinearGradient(0, v.ry, 0, v.ry + v.rh); g.addColorStop(0, C.navy); g.addColorStop(0.45, C.ocean); g.addColorStop(0.85, C.skyl); g.addColorStop(1, '#EEF7FC');
    ctx.fillStyle = ST.shade ? g : 'rgb(221,235,246)'; ctx.fillRect(v.rx, v.ry, v.rw, v.rh);
    clipView(v);
    // original shoreline (ghost) and new land
    var land = function (pp, col) {
      ctx.beginPath(); ctx.moveTo(v.rx, v.ry + v.rh);
      for (var y = v.yLeft; y <= v.yRight + 1; y += 10) ctx.lineTo(v.X(y), v.Y(shore7(y, pp)));
      ctx.lineTo(v.rx + v.rw, v.ry + v.rh); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    };
    land(p, C.sand);
    // rock on headland (shrinking), accreted sand highlight in bay
    ctx.save(); ctx.beginPath(); ctx.moveTo(v.rx, v.ry + v.rh);
    for (var y = v.yLeft; y <= v.yRight + 1; y += 10) ctx.lineTo(v.X(y), v.Y(shore7(y, p)));
    ctx.lineTo(v.rx + v.rw, v.ry + v.rh); ctx.closePath(); ctx.clip();
    var rg = ctx.createLinearGradient(v.X(1050), 0, v.X(1950), 0); rg.addColorStop(0, 'rgba(156,143,128,0)'); rg.addColorStop(0.3, C.rock); rg.addColorStop(0.7, C.rock); rg.addColorStop(1, 'rgba(156,143,128,0)');
    ctx.fillStyle = rg; ctx.beginPath();
    for (y = 1050; y <= 1950; y += 10) { var Xr = v.X(y), Yr = v.Y(shore7(y, p)); y === 1050 ? ctx.moveTo(Xr, Yr) : ctx.lineTo(Xr, Yr); }
    for (y = 1950; y >= 1050; y -= 10) ctx.lineTo(v.X(y), v.Y(shore7(y, p) + 260 + 140 * Math.cos(TAU * (y - 1500) / 1800)));
    ctx.closePath(); ctx.fill(); ctx.restore();
    // old shoreline dashed
    ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath();
    for (y = v.yLeft; y <= v.yRight + 1; y += 10) { var X = v.X(y), Yy = v.Y(shore7(y, 0)); y === v.yLeft ? ctx.moveTo(X, Yy) : ctx.lineTo(X, Yy); }
    ctx.stroke(); ctx.strokeStyle = C.slate; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
    // cliff hatching on eroded headland face
    ctx.save(); ctx.strokeStyle = 'rgba(15,30,58,0.55)'; ctx.lineWidth = 2;
    for (y = 1250; y <= 1750; y += 22) { var Xc = v.X(y), Yc = v.Y(shore7(y, p)); ctx.beginPath(); ctx.moveTo(Xc, Yc + 2); ctx.lineTo(Xc + 7, Yc + 14); ctx.stroke(); }
    ctx.restore();
    // simple crests (illustrative): straight offshore, wrap near headland
    if (ST.crests) {
      var segs = [];
      for (var n = 0; n < 9; n++) {
        var x0 = -1000 + ((u * 40 + n * 330) % 2970), pts = [];
        for (y = v.yLeft; y <= v.yRight; y += 30) { var bend = Math.max(0, x0 + 400) / 2600 * (shore7(y, p) - 1400) * 0.55; var xx = x0 + bend; if (xx < shore7(y, p) - 120) pts.push([v.X(y), v.Y(xx)]); else { if (pts.length > 1) segs.push(pts); pts = []; } }
        if (pts.length > 1) segs.push(pts);
      }
      strokeCrest(segs, 'w', 0.7);
    }
    ctx.restore(); frameView(v);
    // arrows: erosion and sand transport
    var ao = fade(u, 3, 99999, 0.4);
    var hx = v.X(1500), hy = v.Y(shore7(1500, p));
    ln('s7e1', hx, hy - 120, hx, hy - 16, { stroke: C.orange, w: 7, me: 'url(#arO)', op: ao });
    txt('s7e1t', hx + 14, hy - 94, ng('Xói lở', 'Erosion'), { size: 30, weight: 700, fill: '#fff', halo: C.navy, op: ao, compact: true });
    [[1300, 700, -1], [1700, 2300, 1]].forEach(function (a, i) {
      var y1 = a[0], y2 = a[1], X1 = v.X(y1), X2 = v.X(y2), Y1 = v.Y(shore7(y1, p)) - 26, Y2 = v.Y(shore7(y2, p)) - 26;
      pth('s7s' + i, 'M' + r1(X1) + ',' + r1(Y1) + ' Q' + r1((X1 + X2) / 2) + ',' + r1(Math.max(Y1, Y2) - 40) + ' ' + r1(X2) + ',' + r1(Y2), { stroke: '#fff', w: 5, me: 'url(#arW)', op: ao });
    });
    txt('s7st', v.X(2050), v.Y(shore7(2050, p)) - 70, ng('cát', 'sand'), { size: 30, weight: 700, fill: '#fff', halo: C.navy, op: ao, anchor: 'middle' });
    txt('s7bt', v.X(0), v.Y(shore7(0, p)) + 64, ng('Bãi cát bồi', 'Sand deposit'), { size: 30, weight: 700, fill: C.navy, halo: '#fff', op: ao, anchor: 'middle', compact: true });
    caption('s7-summary', { x: 730, y: 170, w: 690,
      text: ng('Mũi đất bị xói, vịnh được bồi.', 'Headlands erode, bays fill in.'), op: fade(u, 4, 99999, fd) });
    if (fullLabels()) txt('s7-note', 32, 133, ng('Minh họa định tính', 'Qualitative illustration'), { size: 36 });
  } });

/* ===== SCENE 8 — Thử nghiệm ===== */
var S8 = { mode: 'A', th0: 45, T: 8, SA: SA, TB: 8, pendingPeriod: null };
let rayTimer;

function selectHeadlandPeriod(period) {
  clearTimeout(rayTimer);
  if (HL[period]) {
    S8.TB = period;
    S8.pendingPeriod = null;
    return;
  }
  S8.pendingPeriod = period;
  const work = prepHeadland(period);
  function nextBatch() {
    if (work.next().done) {
      S8.TB = period;
      S8.pendingPeriod = null;
      HMO.yeuCauVe();
    } else {
      rayTimer = setTimeout(nextBatch, 0);
    }
  }
  rayTimer = setTimeout(nextBatch, 0);
}
scene({ title: ng('Thử nghiệm', 'Experiment'), P: 60, spd: 1, open: true,
  draw: function (u, fd) {
    if (S8.mode === 'A') {
      var v = fullLabels() ? V4 : V1, S = S8.SA, P = TAU * u / 8;
      clipView(v); bgA(v, fullLabels() ? 'A4' : 'A1'); isoA(v, [50, 20, 10, 5, 2]);
      if (ST.crests) strokeCrest([].concat.apply([], crestsA(S, v, phaseRangeA(S, v, S.xb, P), S.xb)), 'w', raysOn(u, true) ? 0.75 : 1);
      if (raysOn(u, true)) drawRaysA(S, v, raysA(S, v, S.xb, 300 / Math.max(Math.cos(S.th0), 0.2), 0), 1);
      ctx.restore(); frameView(v);
      isoLabelsA(v, [50, 20, 10, 5, 2], 's8', [0, 0, 0, 0, 80]);
      incidentArrow('s8ia', 510, 244, Math.sin(S.th0) + 1e-6, Math.cos(S.th0), 60);
      // table
      if (minimalLabels()) {
        const q = S.at(2);
        txt('s8-compact', 32, 93, '2 m: θ = ' + vn(q.theta, 1) + '° · H = ' + vn(q.H, 2) + ' m', { compact: true, weight: 700 });
      }
      if (!fullLabels()) return;
      var PX = 916, Y0 = 242;
      rct('s8tb', PX, Y0, 508, 268, { fill: '#fff', stroke: C.line, layer: 'top' });
      txt('s8h0', PX + 20, Y0 + 44, 'h', { size: 30, weight: 700, fill: C.slate, layer: 'top' });
      txt('s8h1', PX + 260, Y0 + 44, 'θ', { size: 30, weight: 700, fill: C.slate, anchor: 'end', layer: 'top' });
      txt('s8h2', PX + 480, Y0 + 44, 'H', { size: 30, weight: 700, fill: C.slate, anchor: 'end', layer: 'top' });
      [10, 5, 2].forEach(function (h, i) {
        var q = S.at(h), Y = Y0 + 104 + i * 58;
        if (i % 2 === 0) rct('s8rb' + i, PX + 10, Y - 38, 488, 52, { fill: '#F2F7FC', rx: 6, layer: 'top' });
        txt('s8r0' + i, PX + 20, Y, h + ' m', { size: 32, fill: C.ink, layer: 'top' });
        txt('s8r1' + i, PX + 260, Y, vn(q.theta, 1) + '°', { size: 34, weight: 700, fill: C.orange, anchor: 'end', layer: 'top' });
        txt('s8r2' + i, PX + 480, Y, vn(q.H, 2) + ' m', { size: 34, weight: 700, fill: C.ink, anchor: 'end', layer: 'top' });
      });
      txt('s8sb', PX + 20, Y0 + 320, ng('Góc tới đo tại độ sâu 50 m', 'Angle measured at 50 m depth'), { size: 30, italic: true, fill: C.slate, layer: 'top' });
      caption('s8ca', { x: PX, y: 620, w: 508, text: ng('Đổi góc tới để xem\nđỉnh sóng xoay.', 'Change the angle to see\nthe crests turn.'), op: 1 });
    } else {
      var o = HL[S8.TB], vv = headlandView();
      clipView(vv); bgB(vv); isoB(vv, ISO_B);
      drawCrestsB(o, vv, u * S8.TB / 8, null, raysOn(u, true) ? 0.35 : 0.9);
      if (raysOn(u, true)) drawRaysB(o, vv, 1);
      foamB(o, vv, u, 0.9, true);
      ctx.restore(); frameView(vv); isoLabelsB(vv, ISO_B, null, 's8b'); headIncident('s8bia', vv);
      const qh = o.H.quantAt(150, 3), qb = o.H.quantAt(0, 3), PX = 730;
      if (minimalLabels()) {
        txt('s8-bay-compact', 32, 93, S8.pendingPeriod === null
          ? ng('Kr²: mũi đất ', 'Kr²: headland ') + vn(qh.E, 2) + ng(' · vịnh ', ' · bay ') + vn(qb.E, 2)
          : ng('Đang tính lại tia sóng…', 'Recomputing wave rays…'), { compact: true, weight: 700 });
      }
      if (!fullLabels()) return;
      if (S8.pendingPeriod !== null) txt('s8-wait', PX, 208, ng('Đang tính lại tia sóng…', 'Recomputing wave rays…'), { weight: 600 });
      rct('s8bp', PX, 242, 690, 282, { fill: '#fff', stroke: C.line, layer: 'top' });
      txt('s8bt', PX + 20, 290, 'T = ' + S8.TB + ng(' s · Độ sâu 3 m', ' s · Depth 3 m'), { size: 36, weight: 700, fill: C.navy, layer: 'top' });
      txt('s8-formula', PX + 20, 344, ng('Mức dồn năng lượng: Kr² = b₀/b', 'Energy focusing: Kr² = b₀/b'), { size: 30, weight: 700, layer: 'top' });
      const headlandWave = qh.H / 3 > 0.78 ? ng('đã vỡ', 'breaking') : 'H = ' + vn(qh.H, 2) + ' m';
      txt('s8b1', PX + 20, 412, ng('Mũi đất: Kr² = ', 'Headland: Kr² = ') + vn(qh.E, 2) + ' · ' + headlandWave, { size: 30, weight: 700, fill: C.navy, layer: 'top' });
      txt('s8b2', PX + 20, 478, ng('Đáy vịnh: Kr² = ', 'Bay head: Kr² = ') + vn(qb.E, 2) + ' · H = ' + vn(qb.H, 2) + ' m', { size: 30, weight: 700, fill: C.ocean, layer: 'top' });
      txt('s8-ref', PX + 20, 569, ng('So với sóng tại độ sâu 50 m', 'Relative to the wave at 50 m depth'), { size: 22, italic: true, fill: C.slate });
      if (S8.TB === 12) txt('s8-ref12', PX + 20, 602, ng('Với T = 12 s đó chưa phải nước sâu', 'With T = 12 s, 50 m is not yet deep water'), { size: 22, italic: true, fill: C.slate });
      caption('s8-compare', { x: PX, y: 665, w: 690, text: ng('Sóng 6 s hay 12 s dồn mạnh\nhơn vào mũi đất?', 'Which period focuses more on\nthe headland: 6 s or 12 s?'), op: 1 });
    }
  } });

/* ---------------- scene timing ---------------- */
function rh0x() { return PHY.xc(0, 1500); }
function raysOn(u, auto) { return ST.rays === null ? auto : ST.rays; }

const sceneIds = ['cau-hoi', 'nuoc-nong', 'hai-toc-do', 'snell', 'mui-dat-va-vinh', 'don-nang-luong', 'xoi-boi', 'thu-nghiem'];
const layers = [
  { id: 'crests', loai: 'bat-tat', nhan: ng('Đỉnh sóng', 'Wave crests'), giaTri: true },
  { id: 'rays', loai: 'bat-tat', nhan: ng('Tia sóng', 'Wave rays'), giaTri: true },
  { id: 'iso', loai: 'bat-tat', nhan: ng('Đường đẳng sâu', 'Depth contours'), giaTri: true },
  { id: 'shade', loai: 'bat-tat', nhan: ng('Tô màu độ sâu', 'Depth shading'), giaTri: true },
];
const experimentControls = [
  { id: 'mode', loai: 'chon', nhan: ng('Dạng bờ', 'Coast shape'), giaTri: 'A',
    luaChon: [{ giaTri: 'A', nhan: ng('Bờ thẳng', 'Straight coast') }, { giaTri: 'B', nhan: ng('Mũi đất – vịnh', 'Headland – bay') }] },
  { id: 'theta', loai: 'truot', nhan: ng('Góc tới θ₀ (bờ thẳng)', 'Incidence angle θ₀ (straight coast)'), min: 0, max: 60, buoc: 1, giaTri: 45, donVi: '°' },
  { id: 'period', loai: 'truot', nhan: ng('Chu kỳ T (bờ thẳng)', 'Period T (straight coast)'), min: 6, max: 14, buoc: 0.5, giaTri: 8, donVi: 's' },
  { id: 'headland-period', loai: 'chon', nhan: ng('Chu kỳ T (mũi đất – vịnh)', 'Period T (headland – bay)'), giaTri: 8,
    luaChon: [6, 8, 12].map(T => ({ giaTri: T, nhan: T + ' s' })) },
  ...layers,
];

let duration = 0;
const canh = SC.map((scene, index) => {
  const id = sceneIds[index];
  const batDau = duration;
  if (scene.open) return { id, lap: 8, dieuKhien: experimentControls };
  duration += scene.P / scene.spd;
  return { id, batDau, ketThuc: duration };
});
const sceneById = new Map(canh.map((entry, index) => [entry.id, { ...SC[index], ...entry }]));

function createOverlay(rong, cao) {
  overlay = document.createElementNS(NS, 'svg');
  overlay.classList.add('kxs-layer');
  overlay.setAttribute('viewBox', `0 0 ${rong} ${cao}`);
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `<defs>
      <marker id="arO" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#F07800"/></marker>
      <marker id="arN" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#0A2E5C"/></marker>
      <marker id="arW" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#FFFFFF"/></marker>
  </defs>`;
  LAY = {};
  for (const layer of ['lab', 'top', 'cap', 'heading']) {
    LAY[layer] = document.createElementNS(NS, 'g');
    overlayOrder[layer] = [];
    if (layer === 'top') LAY[layer].dataset.kxsPanel = '';
    overlay.append(LAY[layer]);
  }
  return overlay;
}

HMO.dangKy({
  canh,
  thoiLuong: duration,
  khoiTao(sanKhau, mt) {
    DPR = mt.dpr;
    reducedMotion = mt.giamChuyenDong;
    cv = document.createElement('canvas');
    cv.className = 'kxs-layer';
    cv.width = mt.rong * DPR;
    cv.height = mt.cao * DPR;
    cv.setAttribute('role', 'img');
    ctx = cv.getContext('2d');
    sanKhau.append(cv, createOverlay(mt.rong, mt.cao));
    IMG.A1 = makeImgA(V1);
    IMG.A4 = makeImgA(V4);
    IMG.A3 = makeImgA(V3);
    const defaultRays = prepHeadland(8);
    while (!defaultRays.next().done) { /* Tính sẵn một lần cho các cảnh có giờ. */ }
    const o = HL[8];
    IMG.B8 = makeImgB(V5, o.H.hAt);
    IMG.B8wide = makeImgB(V5wide, o.H.hAt);
    S5.uh = o.H.quantAt(150, 10).S / o.H.w;
    S6.yh = y0ForEnd(o, 1200);
    S6.yb = y0ForEnd(o, 300);
    S6.qh = o.H.quantAt(150, 3);
    S6.qb = o.H.quantAt(0, 3);
  },
  ve(t, idCanh) {
    const scene = sceneById.get(idCanh);
    const u = scene.open ? t : (t - scene.batDau) * scene.spd;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 1440, 1080);
    cv.setAttribute('aria-label', scene.title);
    scene.draw(u, 0.4 * scene.spd);
    if (mucNhan === 'day-du') {
      txt('title', 32, 83, scene.title, { size: 44, weight: 700, fill: C.navy, layer: 'heading' });
      txt('source', 32, 1022, window.HMO_NOIDUNG.nguon, { size: 22, fill: C.slate, layer: 'heading' });
    }
    ovEnd();
  },
  datNhan(muc) {
    mucNhan = muc;
    overlay.dataset.nhan = muc;
  },
  khiDoi(id, value) {
    if (id === 'theta' || id === 'period') {
      if (id === 'theta') S8.th0 = value;
      else S8.T = value;
      S8.SA = PHY.makeStraight(S8.th0, S8.T);
    } else if (id === 'mode') {
      S8.mode = value;
    } else if (id === 'headland-period') {
      selectHeadlandPeriod(value);
    } else {
      ST[id] = value;
    }
    HMO.yeuCauVe();
  },
  huy() {
    clearTimeout(rayTimer);
    cv.remove();
    overlay.remove();
    OVE.clear();
    OVU.clear();
  },
});
