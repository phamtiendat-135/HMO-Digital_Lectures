export const PHY = (function () {
  var G = 9.81;
  function waveK(h, T) {
    var w = 2 * Math.PI / T, k0 = w * w / G;
    if (h <= 0) h = 1e-3;
    var x0 = k0 * h;
    var k = k0 / Math.pow(Math.tanh(Math.pow(x0, 0.75)), 2 / 3); // Fenton–McKee start
    for (var i = 0; i < 6; i++) { // Newton
      var th = Math.tanh(k * h);
      var f = G * k * th - w * w;
      var df = G * th + G * k * h * (1 - th * th);
      k -= f / df;
    }
    return k;
  }
  function props(h, T) {
    var w = 2 * Math.PI / T, k = waveK(h, T), kh = k * h;
    var c = w / k, n = 0.5 * (1 + (kh > 20 ? 0 : 2 * kh / Math.sinh(2 * kh)));
    return { k: k, L: 2 * Math.PI / k, c: c, n: n, cg: n * c };
  }
  /* ---------- 4A: straight coast, slope 1:40, shoreline x = 2000 ---------- */
  function hA(x) { return x <= 0 ? 50 : (x >= 2000 ? 0 : 0.025 * (2000 - x)); }
  function makeStraight(theta0deg, T) {
    var p50 = props(50, T), th0 = theta0deg * Math.PI / 180;
    var ky = p50.k * Math.sin(th0), w = 2 * Math.PI / T;
    var X0 = -4000, X1 = 1999, DX = 1, N = Math.round((X1 - X0) / DX) + 1;
    var I = new Float64Array(N), Yr = new Float64Array(N), kk = new Float64Array(N);
    var prevKx = null, prevTan = null;
    for (var i = 0; i < N; i++) {
      var x = X0 + i * DX, h = Math.max(hA(x), 0.05);
      var k = (x <= 0) ? p50.k : waveK(h, T); kk[i] = k;
      var kx = Math.sqrt(Math.max(k * k - ky * ky, 0)), tn = ky / kx;
      if (i === 0) { I[i] = kx * x; Yr[i] = tn * x; }
      else { I[i] = I[i - 1] + 0.5 * (kx + prevKx) * DX; Yr[i] = Yr[i - 1] + 0.5 * (tn + prevTan) * DX; }
      prevKx = kx; prevTan = tn;
    }
    // shift so I(0)=0, Y(0)=0
    var i0 = Math.round(-X0 / DX), I0 = I[i0], Y0 = Yr[i0];
    for (i = 0; i < N; i++) { I[i] -= I0; Yr[i] -= Y0; }
    function lerp(a, x) { var f = (x - X0) / DX; if (f <= 0) return a[0]; if (f >= N - 1) return a[N - 1]; var j = Math.floor(f), r = f - j; return a[j] * (1 - r) + a[j + 1] * r; }
    function at(h) { // local quantities at depth h
      var p = props(h, T), s = Math.sin(th0) * p.c / p50.c, th = Math.asin(s);
      var Ks = Math.sqrt(p50.cg / p.cg), Kr = Math.sqrt(Math.cos(th0) / Math.cos(th));
      return { h: h, L: p.L, c: p.c, cg: p.cg, theta: th * 180 / Math.PI, Ks: Ks, Kr: Kr, H: 1.5 * Ks * Kr };
    }
    // breaking depth: H/h = 0.78
    var hb = 0; for (var hh = 10; hh > 0.3; hh -= 0.01) { if (at(hh).H / hh >= 0.78) { hb = hh; break; } }
    function Iinv(v) {
      if (v <= I[0]) return X0; if (v >= I[N - 1]) return X1 + 1;
      var lo = 0, hi = N - 1; while (hi - lo > 1) { var md = (lo + hi) >> 1; if (I[md] <= v) lo = md; else hi = md; }
      return X0 + (lo + (v - I[lo]) / (I[hi] - I[lo])) * DX;
    }
    return { T: T, w: w, th0: th0, ky: ky, p50: p50, I: function (x) { return lerp(I, x); }, Y: function (x) { return lerp(Yr, x); }, Iinv: Iinv,
      theta: function (x) { return Math.asin(Math.min(1, ky / lerp(kk, x))); }, kAt: function (x) { return lerp(kk, x); },
      at: at, hb: hb, xb: 2000 - hb / 0.025 };
  }
  /* ---------- 4B: headland & bay ---------- */
  var B = { X0: -1100, X1: 2300, Y0: 0, Y1: 3000, D: 5 };
  B.NX = Math.round((B.X1 - B.X0) / B.D) + 1; B.NY = Math.round((B.Y1 - B.Y0) / B.D) + 1;
  function xc(h, y) { return 1400 - 40 * h - 800 * Math.exp(-h / 60) * Math.cos(2 * Math.PI * (y - 1500) / 3000); }
  var Hgrid = null;
  function buildDepth() {
    if (Hgrid) return Hgrid;
    Hgrid = new Float32Array(B.NX * B.NY);
    var NS = 2001, xs = new Float64Array(NS);
    for (var j = 0; j < B.NY; j++) {
      var y = B.Y0 + j * B.D;
      for (var s = 0; s < NS; s++) xs[s] = xc(s * 0.025, y); // decreasing in h
      var s0 = NS - 1;
      for (var i = 0; i < B.NX; i++) {
        var x = B.X0 + i * B.D, h;
        if (x <= xs[NS - 1]) h = 50;
        else if (x >= xs[0]) h = -(x - xs[0]) * 0.025; // land (negative)
        else {
          while (s0 > 0 && xs[s0 - 1] <= x) s0--; // xs[s0] <= x < xs[s0-1]
          var xa = xs[s0], xb2 = xs[s0 - 1];
          var r = (x - xa) / (xb2 - xa);
          h = (s0 - r) * 0.025;
        }
        Hgrid[j * B.NX + i] = h;
      }
    }
    return Hgrid;
  }
  function wrapY(y) { var P = 3000; y = ((y % (2 * P)) + 2 * P) % (2 * P); return y > P ? 2 * P - y : y; }
  function bil(arr, x, y) {
    y = wrapY(y);
    var fx = (x - B.X0) / B.D, fy = (y - B.Y0) / B.D;
    if (fx < 0) fx = 0; if (fx > B.NX - 1.001) fx = B.NX - 1.001;
    if (fy < 0) fy = 0; if (fy > B.NY - 1.001) fy = B.NY - 1.001;
    var i = Math.floor(fx), j = Math.floor(fy), rx = fx - i, ry = fy - j, n = B.NX;
    return (arr[j * n + i] * (1 - rx) + arr[j * n + i + 1] * rx) * (1 - ry) + (arr[(j + 1) * n + i] * (1 - rx) + arr[(j + 1) * n + i + 1] * rx) * ry;
  }
  function* makeHeadland(T) {
    var H = buildDepth(), N = B.NX * B.NY, w = 2 * Math.PI / T;
    // c(h) lookup
    var LUT = new Float64Array(5001), KUT = new Float64Array(5001), CG = new Float64Array(5001);
    for (var q = 0; q <= 5000; q++) { var p = props(Math.max(q * 0.01, 0.05), T); LUT[q] = p.c; KUT[q] = p.k; CG[q] = p.cg; }
    function lu(a, h) { if (h < 0.05) h = 0.05; if (h > 50) h = 50; var f = h * 100, i = Math.floor(f); if (i >= 5000) return a[5000]; var r = f - i; return a[i] * (1 - r) + a[i + 1] * r; }
    var C = new Float32Array(N), Cx = new Float32Array(N), Cy = new Float32Array(N);
    for (var m = 0; m < N; m++) C[m] = lu(LUT, H[m]);
    var nx = B.NX, ny = B.NY;
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
      var id = j * nx + i;
      var il = i > 0 ? i - 1 : i, ir = i < nx - 1 ? i + 1 : i;
      Cx[id] = (C[j * nx + ir] - C[j * nx + il]) / ((ir - il) * B.D);
      var jl = j > 0 ? j - 1 : 1, jr = j < ny - 1 ? j + 1 : ny - 2; // mirror boundaries -> 0 gradient at edges
      Cy[id] = (j === 0 || j === ny - 1) ? 0 : (C[jr * nx + i] - C[jl * nx + i]) / (2 * B.D);
    }
    function hAt(x, y) { return bil(H, x, y); }
    function deriv(x, y, th) {
      var c = bil(C, x, y), cx = bil(Cx, x, y), yy = wrapY(y), sgn = 1;
      // mirror: in reflected copy dc/dy flips sign
      var yr = ((y % 6000) + 6000) % 6000; if (yr > 3000) sgn = -1;
      var cy = sgn * bil(Cy, x, y);
      return [Math.cos(th), Math.sin(th), (Math.sin(th) * cx - Math.cos(th) * cy) / c];
    }
    var p50 = props(50, T);
    function trace(y0) {
      var ds = 4, x = B.X0, y = y0, th = 0, S = 0;
      var X = [x], Y = [y], TH = [0], SS = [0], HH = [hAt(x, y)];
      for (var st = 0; st < 3000; st++) {
        var k1 = deriv(x, y, th);
        var k2 = deriv(x + ds / 2 * k1[0], y + ds / 2 * k1[1], th + ds / 2 * k1[2]);
        var k3 = deriv(x + ds / 2 * k2[0], y + ds / 2 * k2[1], th + ds / 2 * k2[2]);
        var k4 = deriv(x + ds * k3[0], y + ds * k3[1], th + ds * k3[2]);
        var kA = lu(KUT, hAt(x, y));
        x += ds / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
        y += ds / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
        th += ds / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
        var h = hAt(x, y), kB = lu(KUT, Math.max(h, 0.05));
        S += 0.5 * (kA + kB) * ds;
        X.push(x); Y.push(y); TH.push(th); SS.push(S); HH.push(h);
        if (h <= 1.5) break;
      }
      return { y0: y0, x: X, y: Y, th: TH, S: SS, h: HH, n: X.length };
    }
    // dense rays every 10 m over 0..3000
    var DY = 10, rays = [];
    for (var y0 = 0; y0 <= 3000 + 1e-6; y0 += DY) {
      rays.push(trace(y0));
      if (rays.length % 50 === 0) yield;
    }
    // point on ray at phase S (linear interp)
    function atS(r, S) {
      var a = r.S; if (S < 0 || S > a[r.n - 1]) return null;
      var lo = 0, hi = r.n - 1; while (hi - lo > 1) { var md = (lo + hi) >> 1; if (a[md] <= S) lo = md; else hi = md; }
      var f = (S - a[lo]) / (a[hi] - a[lo] || 1);
      return { x: r.x[lo] + f * (r.x[hi] - r.x[lo]), y: r.y[lo] + f * (r.y[hi] - r.y[lo]), th: r.th[lo] + f * (r.th[hi] - r.th[lo]), h: r.h[lo] + f * (r.h[hi] - r.h[lo]), i: lo + f };
    }
    function atH(r, hT) { // first crossing of depth hT
      for (var i = 1; i < r.n; i++) if (r.h[i] <= hT) {
        var f = (r.h[i - 1] - hT) / (r.h[i - 1] - r.h[i]);
        return { x: r.x[i - 1] + f * (r.x[i] - r.x[i - 1]), y: r.y[i - 1] + f * (r.y[i] - r.y[i - 1]), th: r.th[i - 1] + f * (r.th[i] - r.th[i - 1]), S: r.S[i - 1] + f * (r.S[i] - r.S[i - 1]), h: hT };
      }
      return null;
    }
    // ray-tube width b at phase S on ray index ir (neighbours ±1, spacing DY)
    function tubeB(ir, S) {
      var a = rays[Math.max(ir - 1, 0)], b = rays[Math.min(ir + 1, rays.length - 1)], span = (Math.min(ir + 1, rays.length - 1) - Math.max(ir - 1, 0));
      var pa, pb;
      if (ir === 0) { pb = atS(rays[1], S); var p0 = atS(rays[0], S); if (!pb || !p0) return null; return Math.hypot(pb.x - p0.x, pb.y - p0.y); }
      if (ir === rays.length - 1) { pa = atS(rays[ir - 1], S); var p1 = atS(rays[ir], S); if (!pa || !p1) return null; return Math.hypot(pa.x - p1.x, pa.y - p1.y); }
      pa = atS(a, S); pb = atS(b, S); if (!pa || !pb) return null;
      return Math.hypot(pb.x - pa.x, pb.y - pa.y) / span;
    }
    function quantAt(ir, hT) { // Kr, Ks, H at depth hT along ray ir
      var r = rays[ir], p = atH(r, hT); if (!p) return null;
      var b = tubeB(ir, p.S); var Kr = Math.sqrt(DY / b);
      var Ks = Math.sqrt(p50.cg / lu(CG, hT));
      return { x: p.x, y: p.y, th: p.th * 180 / Math.PI, b: b * 5, Kr: Kr, Ks: Ks, H: 1.5 * Ks * Kr, E: DY / b, S: p.S };
    }
    // breaking along each ray: march along ray, H/h >= 0.78
    for (var ir = 0; ir < rays.length; ir++) {
      var r = rays[ir]; r.ib = r.n - 1; r.hb = r.h[r.n - 1]; r.Hb = null;
      for (var i = 1; i < r.n; i++) {
        var hh = r.h[i]; if (hh > 6) continue;
        var bb = tubeB(ir, r.S[i]); if (!bb) break;
        var Hh = 1.5 * Math.sqrt(p50.cg / lu(CG, hh)) * Math.sqrt(DY / bb);
        if (Hh / hh >= 0.78) { r.ib = i; r.hb = hh; r.Hb = Hh; break; }
      }
      r.Sb = r.S[r.ib];
      if ((ir + 1) % 50 === 0) yield;
    }
    return { T: T, w: w, rays: rays, DY: DY, atS: atS, atH: atH, tubeB: tubeB, quantAt: quantAt, hAt: hAt, c: function (h) { return lu(LUT, h); }, k: function (h) { return lu(KUT, h); }, p50: p50 };
  }
  return { G: G, waveK: waveK, props: props, hA: hA, makeStraight: makeStraight, B: B, xc: xc, buildDepth: buildDepth, makeHeadland: makeHeadland, wrapY: wrapY };
})();
