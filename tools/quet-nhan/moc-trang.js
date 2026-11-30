// Phần chạy TRONG TRANG của bộ quét nhãn (nạp bằng page.addInitScript trước mọi script của animation).
// Hàm caiMoc phải tự chứa: Playwright chuyển nó thành chuỗi rồi chạy trong trang.
// Không đặt gì vào window.__*: mọi thứ treo dưới Symbol.for('hmo.quetNhan').
//
// Việc làm:
//  1. Chặn requestAnimationFrame: bình thường vẫn chạy theo khung thật; ở chế độ "tay", bộ quét tự gọi các callback
//     đang chờ ngay sau HMO.tua(t), nên một khung = một lần ve(t), đồng bộ, không phải chờ 16 ms.
//  2. Chặn CanvasRenderingContext2D.fillText/strokeText: ghi hộp bao mực chữ (measureText theo textAlign/textBaseline,
//     maxWidth, ma trận biến đổi hiện hành) vào danh sách của từng canvas. Danh sách được xoá khi canvas bị xoá
//     hoặc phủ kín (clearRect/fillRect đặc toàn canvas, đặt lại width/height); drawImage từ một canvas khác chép chữ
//     của canvas nguồn sang (canvas phụ dùng để hoà cảnh).
//  3. Thu chữ của một khung: chữ canvas + <text>/<tspan> SVG + nút chữ HTML nằm trong #hmo-san-khau, quy về toạ độ
//     sân khấu 1440 × 1080, bỏ chữ trong suốt, bị ẩn hoặc nằm ngoài sân khấu.
export function caiMoc() {
  const KHOA = Symbol.for('hmo.quetNhan');
  if (window[KHOA]) return;
  const P = CanvasRenderingContext2D.prototype;
  const goc = { fillText: P.fillText, strokeText: P.strokeText, clearRect: P.clearRect, fillRect: P.fillRect, drawImage: P.drawImage };
  const ds = new WeakMap(); // canvas → mảng chữ {s, x0, y0, x1, y1, co, a} theo điểm ảnh canvas

  const chuCua = (cv) => { let a = ds.get(cv); if (!a) { a = []; ds.set(cv, a); } return a; };
  const xoa = (cv) => { ds.set(cv, []); };
  const alphaMau = (m) => {
    if (typeof m !== 'string') return 1; // gradient, pattern: coi là đặc
    const k = /rgba?\(([^)]+)\)/.exec(m);
    if (!k) return m === 'transparent' ? 0 : 1;
    const p = k[1].split(/[\s,/]+/).filter(Boolean);
    return p.length >= 4 ? parseFloat(p[3]) * (p[3].endsWith('%') ? 0.01 : 1) : 1;
  };
  const coChu = (font) => { const k = /(\d+(?:\.\d+)?)px/.exec(font || ''); return k ? parseFloat(k[1]) : 10; };
  const bien = (T, pts) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [px, py] of pts) {
      const x = T.a * px + T.c * py + T.e, y = T.b * px + T.d * py + T.f;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { x0, y0, x1, y1 };
  };

  function ghi(ctx, s, x, y, maxW, net) {
    const cv = ctx.canvas;
    if (!(cv instanceof HTMLCanvasElement)) return;
    s = String(s);
    if (!s.trim()) return;
    const a = ctx.globalAlpha * alphaMau(net ? ctx.strokeStyle : ctx.fillStyle);
    if (a < 0.05) return;
    const m = ctx.measureText(s);
    let l = -m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight;
    const tr = m.actualBoundingBoxAscent, du = m.actualBoundingBoxDescent;
    if (maxW != null && m.width > maxW && m.width > 0) { const k = maxW / m.width; l *= k; r *= k; }
    if (!(r - l > 0.5) || !(tr + du > 0.5)) return;
    const T = ctx.getTransform();
    const h = bien(T, [[x + l, y - tr], [x + r, y - tr], [x + r, y + du], [x + l, y + du]]);
    h.s = s.replace(/\s+/g, ' ').trim();
    h.co = coChu(ctx.font) * Math.sqrt(Math.abs(T.a * T.d - T.b * T.c));
    h.a = a;
    chuCua(cv).push(h);
  }
  // hình chữ nhật (x, y, w, h) theo ma trận hiện hành có phủ kín canvas không
  function phuKin(ctx, x, y, w, h) {
    const T = ctx.getTransform(), cv = ctx.canvas;
    if (Math.abs(T.b) > 1e-6 || Math.abs(T.c) > 1e-6) return false;
    const b = bien(T, [[x, y], [x + w, y + h]]);
    return b.x0 <= 1 && b.y0 <= 1 && b.x1 >= cv.width - 1 && b.y1 >= cv.height - 1;
  }

  P.fillText = function (s, x, y, maxW) { try { ghi(this, s, x, y, maxW, false); } catch (e) { /* bỏ qua */ } return goc.fillText.apply(this, arguments); };
  P.strokeText = function (s, x, y, maxW) { try { ghi(this, s, x, y, maxW, true); } catch (e) { /* bỏ qua */ } return goc.strokeText.apply(this, arguments); };
  P.clearRect = function (x, y, w, h) { try { if (this.canvas instanceof HTMLCanvasElement && phuKin(this, x, y, w, h)) xoa(this.canvas); } catch (e) { /* bỏ qua */ } return goc.clearRect.apply(this, arguments); };
  P.fillRect = function (x, y, w, h) {
    try {
      const cv = this.canvas, a = this.globalAlpha * alphaMau(this.fillStyle);
      if (cv instanceof HTMLCanvasElement && this.globalCompositeOperation === 'source-over' && typeof this.fillStyle === 'string' && a > 0.05) {
        if (a >= 0.99 && phuKin(this, x, y, w, h)) xoa(cv);
        else if (ds.get(cv) && ds.get(cv).length) {
          // ô đặc vẽ sau, phủ trọn một chữ: chữ đó mờ đi theo độ đặc của ô (bị che)
          const T = this.getTransform();
          if (Math.abs(T.b) < 1e-6 && Math.abs(T.c) < 1e-6) {
            const b = bien(T, [[x, y], [x + w, y + h]]);
            for (const c of ds.get(cv)) if (c.x0 >= b.x0 - 1 && c.y0 >= b.y0 - 1 && c.x1 <= b.x1 + 1 && c.y1 <= b.y1 + 1) c.a *= 1 - a;
          }
        }
      }
    } catch (e) { /* bỏ qua */ }
    return goc.fillRect.apply(this, arguments);
  };
  P.drawImage = function (img, ...so) {
    try {
      if (img instanceof HTMLCanvasElement && this.canvas instanceof HTMLCanvasElement && ds.get(img) && ds.get(img).length) {
        let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, dw, dh;
        if (so.length === 2) [dx, dy] = so, dw = sw, dh = sh;
        else if (so.length === 4) [dx, dy, dw, dh] = so;
        else [sx, sy, sw, sh, dx, dy, dw, dh] = so;
        const T = this.getTransform(), kx = dw / sw, ky = dh / sh, a = this.globalAlpha;
        const dich = chuCua(this.canvas);
        for (const c of ds.get(img)) {
          if (c.x1 < sx || c.x0 > sx + sw || c.y1 < sy || c.y0 > sy + sh) continue;
          const h = bien(T, [[dx + (c.x0 - sx) * kx, dy + (c.y0 - sy) * ky], [dx + (c.x1 - sx) * kx, dy + (c.y1 - sy) * ky]]);
          h.s = c.s; h.co = c.co * Math.sqrt(Math.abs(kx * ky)) * Math.sqrt(Math.abs(T.a * T.d - T.b * T.c)); h.a = c.a * a;
          if (h.a >= 0.05) dich.push(h);
        }
      }
    } catch (e) { /* bỏ qua */ }
    return goc.drawImage.call(this, img, ...so);
  };
  for (const thuocTinh of ['width', 'height']) {
    const mt = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, thuocTinh);
    Object.defineProperty(HTMLCanvasElement.prototype, thuocTinh, {
      configurable: true, enumerable: mt.enumerable, get: mt.get,
      set(v) { xoa(this); mt.set.call(this, v); },
    });
  }

  /* ---- requestAnimationFrame: tự chạy hoặc chạy tay ---- */
  const rafThat = window.requestAnimationFrame.bind(window), huyThat = window.cancelAnimationFrame.bind(window);
  let hang = [], soId = 0, cho = 0, tay = false, giuTay = false;
  const bom = (ts) => { cho = 0; const c = hang; hang = []; for (const [, cb] of c) cb(ts); };
  window.requestAnimationFrame = (cb) => { const id = ++soId; hang.push([id, cb]); if (!tay && !cho) cho = rafThat(bom); return id; };
  window.cancelAnimationFrame = (id) => { hang = hang.filter((x) => x[0] !== id); };
  void huyThat;

  /* ---- thu chữ của khung hiện tại ---- */
  let thuoc = null;
  const doMo = (e, dung) => { // độ mờ hiệu dụng; 0 nếu bị ẩn
    let a = 1;
    for (let n = e; n && n !== dung.parentElement; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none') return 0;
      a *= parseFloat(cs.opacity);
    }
    const cs = getComputedStyle(e);
    if (cs.visibility !== 'visible') return 0;
    return a;
  };
  function doFont(cs, s) {
    if (!thuoc) thuoc = document.createElement('canvas').getContext('2d');
    thuoc.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    return thuoc.measureText(s);
  }
  const HIEN = 0.3; // độ hiện hiệu dụng tối thiểu để tính là chữ đang hiện (chữ mờ hơn, hoặc bị lớp phủ che, coi như ẩn)
  // Lớp che: phần tử HTML có nền đặc, <rect> SVG tô đặc. Chữ nằm trọn trong một lớp che vẽ sau nó thì mờ theo độ đặc của lớp.
  function lopChe(sk) {
    const ra = [];
    for (const e of sk.querySelectorAll('*')) {
      const laSvg = e instanceof SVGElement;
      if (laSvg && e.tagName !== 'rect') continue;
      if (!laSvg && (e.tagName === 'CANVAS' || e.tagName === 'svg')) continue;
      const cs = getComputedStyle(e);
      const mau = laSvg ? (cs.fill === 'none' ? 0 : alphaMau(cs.fill) * parseFloat(cs.fillOpacity || 1)) : alphaMau(cs.backgroundColor);
      if (mau < 0.05) continue;
      const a = mau * doMo(e, sk);
      if (a < 0.05) continue;
      const r = e.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      ra.push({ e, a, r });
    }
    return ra;
  }
  function doChe(e, r, che) { // phần còn hiện của chữ thuộc phần tử e, hộp màn hình r
    let con = 1;
    for (const o of che) {
      if (o.e === e || o.e.contains(e) || e.contains(o.e)) continue;
      if (!(e.compareDocumentPosition(o.e) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      if (r.left >= o.r.left - 1 && r.top >= o.r.top - 1 && r.right <= o.r.right + 1 && r.bottom <= o.r.bottom + 1) con *= 1 - o.a;
    }
    return con;
  }
  function thu() {
    const sk = document.getElementById('hmo-san-khau');
    const R = sk.getBoundingClientRect(), k = 1440 / R.width;
    const che = lopChe(sk);
    const ra = [];
    // (x0…y1) theo toạ độ màn hình; e = phần tử mang chữ (để xét lớp che)
    const them = (s, e, x0, y0, x1, y1, co, a) => {
      if (a * doChe(e, { left: x0, top: y0, right: x1, bottom: y1 }, che) < HIEN) return;
      x0 = Math.max(0, (x0 - R.left) * k); y0 = Math.max(0, (y0 - R.top) * k); x1 = Math.min(1440, (x1 - R.left) * k); y1 = Math.min(1080, (y1 - R.top) * k);
      if (x1 - x0 < 0.5 || y1 - y0 < 0.5) return;
      ra.push([s, Math.round(x0 * 10) / 10, Math.round(y0 * 10) / 10, Math.round(x1 * 10) / 10, Math.round(y1 * 10) / 10, Math.round(co * 10) / 10]);
    };
    for (const cv of sk.querySelectorAll('canvas')) {
      const chu = ds.get(cv);
      if (!chu || !chu.length || !cv.width || !cv.height) continue;
      const op = doMo(cv, sk);
      if (op < HIEN) continue;
      const r = cv.getBoundingClientRect();
      const fx = r.width / cv.width, fy = r.height / cv.height;
      for (const c of chu) {
        if (c.a * op < HIEN) continue;
        if (c.x1 < 0 || c.y1 < 0 || c.x0 > cv.width || c.y0 > cv.height) continue;
        them(c.s, cv, r.left + c.x0 * fx, r.top + c.y0 * fy, r.left + c.x1 * fx, r.top + c.y1 * fy, c.co * fy * k, c.a * op);
      }
    }
    // SVG: mỗi <tspan> (hoặc <text> không có tspan) là một mẩu chữ
    for (const t of sk.querySelectorAll('text')) {
      const la = t.querySelector('tspan') ? [...t.querySelectorAll('tspan')].filter((x) => !x.querySelector('tspan')) : [t];
      for (const e of la) {
        const s = (e.textContent || '').replace(/\s+/g, ' ').trim();
        if (!s) continue;
        const cs = getComputedStyle(e);
        if (cs.fill === 'none' && cs.stroke === 'none') continue;
        const op = doMo(e, sk) * (cs.fill === 'none' ? 1 : parseFloat(cs.fillOpacity || 1) * alphaMau(cs.fill));
        if (op < HIEN) continue;
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        // hộp của SVG là hộp em (ascent/descent của font); thu về hộp mực theo measureText cùng font
        const m = doFont(cs, s), em = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
        const tl = em > 0 ? r.height / em : 1; // điểm ảnh màn hình trên một px font
        const day = r.bottom - m.fontBoundingBoxDescent * tl;
        them(s, e, r.left, day - m.actualBoundingBoxAscent * tl, r.right, day + m.actualBoundingBoxDescent * tl, parseFloat(cs.fontSize) * tl * k, op);
      }
    }
    // HTML: các nút chữ trực tiếp của cùng một phần tử, trên cùng một dòng, gộp thành một mẩu ("Góc tia: " + "16,9" + "°")
    const nhom = new Map();
    const w = document.createTreeWalker(sk, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const e = n.parentElement;
      if (!e || e.closest('svg')) continue;
      if (!n.textContent.trim()) continue;
      if (!nhom.has(e)) nhom.set(e, []);
      nhom.get(e).push(n);
    }
    for (const [e, ds2] of nhom) {
      const cs = getComputedStyle(e);
      const op = doMo(e, sk) * alphaMau(cs.color);
      if (op < HIEN) continue;
      const dong = new Map();
      for (const n of ds2) {
        const rg = document.createRange();
        rg.selectNodeContents(n);
        for (const r of rg.getClientRects()) {
          if (!r.width || !r.height) continue;
          const key = Math.round((r.top + r.bottom) / 8);
          const d = dong.get(key) || { s: '', x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
          d.s += n.textContent; d.x0 = Math.min(d.x0, r.left); d.y0 = Math.min(d.y0, r.top); d.x1 = Math.max(d.x1, r.right); d.y1 = Math.max(d.y1, r.bottom);
          dong.set(key, d);
        }
      }
      for (const d of dong.values()) {
        const s = d.s.replace(/\s+/g, ' ').trim();
        if (!s) continue;
        // hộp dòng HTML là hộp em: thu về hộp mực theo measureText cùng font
        const m = doFont(cs, s), em = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
        const tl = em > 0 ? (d.y1 - d.y0) / em : 1;
        const day = d.y1 - m.fontBoundingBoxDescent * tl;
        them(s, e, d.x0, day - m.actualBoundingBoxAscent * tl, d.x1, day + m.actualBoundingBoxDescent * tl, parseFloat(cs.fontSize) * tl * k, op);
      }
    }
    return ra;
  }

  window[KHOA] = {
    thu,
    /** Giữ rAF ở chế độ tay cả giữa các lượt quét: trang chỉ vẽ khi bộ quét gọi (bấm điều khiển không kéo theo
     *  vòng vẽ tự chạy; cảnh 3D vẽ bằng phần mềm rất chậm khi máy không có GPU). */
    giuTay(b) { giuTay = tay = !!b; if (tay && cho) { huyThat(cho); cho = 0; } if (!tay && hang.length && !cho) cho = rafThat(bom); },
    /** Chạy tay các callback rAF đang chờ (một khung). */
    chay() { const c = hang; hang = []; const ts = performance.now(); for (const [, cb] of c) cb(ts); },
    /** Quét: với mỗi t, HMO.tua(t) rồi vẽ đồng bộ một khung và thu chữ. */
    quet(dsT) {
      tay = true;
      if (cho) { huyThat(cho); cho = 0; }
      const ra = [];
      try {
        for (const t of dsT) { window.HMO.tua(t); this.chay(); ra.push(thu()); }
      } finally {
        tay = giuTay;
        if (!tay && hang.length && !cho) cho = rafThat(bom);
      }
      return ra;
    },
  };
}
