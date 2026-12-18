// hai-luu-mat: test thuần cho mô hình Stommel, hạt trôi và dữ liệu (chạy trong Node, không mở trang).
// Chỉ chạy ở project laptop: kết quả không phụ thuộc khung nhìn.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { GOC } from './chung.js';
import { BON, psi, vanToc, duongDong } from '../src/hai-luu-mat/stommel.js';
import { THE_GIOI } from '../src/hai-luu-mat/the-gioi.js';

test.beforeEach(({}, info) => { test.skip(info.project.name !== 'laptop', 'test thuần: chạy một lần'); });

test.describe('hai-luu-mat: mô hình Stommel', () => {
  const y = BON.Ly / 2, N = 6000;
  const xs = Array.from({ length: N + 1 }, (_, i) => (BON.Lx * i) / N);

  test('ψ = 0 trên bốn bờ, ψ > 0 trong lòng bồn', () => {
    for (const coBeta of [false, true]) {
      let max = 0, bien = 0;
      for (let i = 0; i <= 200; i++) for (let j = 0; j <= 100; j++) max = Math.max(max, psi((BON.Lx * i) / 200, (BON.Ly * j) / 100, coBeta));
      for (let i = 0; i <= 200; i++) bien = Math.max(bien, Math.abs(psi((BON.Lx * i) / 200, 0, coBeta)), Math.abs(psi((BON.Lx * i) / 200, BON.Ly, coBeta)));
      for (let j = 0; j <= 100; j++) bien = Math.max(bien, Math.abs(psi(0, (BON.Ly * j) / 100, coBeta)), Math.abs(psi(BON.Lx, (BON.Ly * j) / 100, coBeta)));
      expect(bien).toBeLessThan(1e-6 * max);
      expect(psi(BON.Lx / 2, BON.Ly / 2, coBeta)).toBeGreaterThan(0);
    }
  });

  test('Coriolis không đổi: bờ tây và bờ đông như nhau', () => {
    const v = xs.map((x) => Math.abs(vanToc(x, y, false)[1]));
    const tay = Math.max(...v.slice(0, N / 2)), dong = Math.max(...v.slice(N / 2));
    expect(Math.abs(tay - dong) / tay).toBeLessThan(0.01);
  });

  test('Coriolis đổi theo vĩ độ: dòng bờ tây hẹp, chảy về bắc, nhanh gấp ≥ 20 lần nửa đông', () => {
    const v = xs.map((x) => vanToc(x, y, true)[1]);
    const vw = Math.max(...v), ve = Math.max(...v.slice(N / 2).map(Math.abs));
    expect(v[0]).toBeGreaterThan(0);
    expect(vw / ve).toBeGreaterThanOrEqual(20);
    expect(xs[v.indexOf(vw)]).toBeLessThan(30e3);
    let nua = 0;
    v.forEach((s, i) => { if (Math.abs(s) > vw / 2) nua = xs[i]; });
    expect(nua).toBeGreaterThanOrEqual(80e3);
    expect(nua).toBeLessThanOrEqual(130e3);
  });

  test('vận tốc giải tích khớp đạo hàm số của ψ', () => {
    const h = 10;
    for (const coBeta of [false, true]) {
      const [u, v] = vanToc(1e6, 1e6, coBeta);
      expect(u).toBeCloseTo(-(psi(1e6, 1e6 + h, coBeta) - psi(1e6, 1e6 - h, coBeta)) / (2 * h), 6);
      expect(v).toBeCloseTo((psi(1e6 + h, 1e6, coBeta) - psi(1e6 - h, 1e6, coBeta)) / (2 * h), 6);
    }
  });

  test('mỗi mức ψ cho đúng một đường khép kín', () => {
    for (const coBeta of [false, true]) {
      for (const muc of duongDong(coBeta, [0.1, 0.3, 0.5, 0.7, 0.9])) {
        expect(muc.length).toBe(1);
        const l = muc[0];
        expect(Math.hypot(l[0][0] - l.at(-1)[0], l[0][1] - l.at(-1)[1])).toBeLessThan(1);
      }
    }
  });
});

test.describe('hai-luu-mat: đường bờ thế giới', () => {
  test('có đa giác, mọi điểm trong khung, tệp ≤ 40 KB', () => {
    expect(THE_GIOI.length).toBeGreaterThan(20);
    for (const p of THE_GIOI) for (const [x, y] of p) {
      expect(x).toBeGreaterThanOrEqual(-180); expect(x).toBeLessThanOrEqual(180);
      expect(y).toBeGreaterThanOrEqual(-70); expect(y).toBeLessThanOrEqual(75);
    }
    expect(fs.statSync(path.join(GOC, 'src/hai-luu-mat/the-gioi.js')).size).toBeLessThanOrEqual(40 * 1024);
  });
});
