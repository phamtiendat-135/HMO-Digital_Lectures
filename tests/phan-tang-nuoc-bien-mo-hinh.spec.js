// phan-tang-nuoc-bien: test thuần cho profile Argo, lớp trộn theo mùa, phần góp của nhiệt độ và độ muối, độ ổn định và năm phao quanh bão Ketsana
// (chạy trong Node, không mở trang). Chỉ chạy ở project laptop: kết quả không phụ thuộc khung nhìn.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { GOC } from './chung.js';
import { nhiet, muoi, sigma, Z_CUOI, LOP_TRON, GIAM_10M, BA_LOP, doLech, thang, xuHuong, nhietVi, muoiVi, muoiLuzon, bens, phanGop, noiSuy, nhietBao, viTriBao, gioGanNhat, GIO0, GIO1 } from '../src/phan-tang-nuoc-bien/vat-ly.js';
import { PHAO, PHAO_BAO, TRAM, Z_VI } from '../src/phan-tang-nuoc-bien/du-lieu.js';

test.beforeEach(({}, info) => { test.skip(info.project.name !== 'laptop', 'test thuần: chạy một lần'); });
const doc = (s) => JSON.parse(fs.readFileSync(path.join(GOC, 'noidung', s + '.json'), 'utf8'));
const nd = doc('phan-tang-nuoc-bien'), en = doc('phan-tang-nuoc-bien-en');

test.describe('phan-tang-nuoc-bien: profile ở Biển Đông (cảnh 1, 2)', () => {
  test('số ghi trên hình khớp số đo: 28,9; 15,3; 2,5 °C và 33,43; 34,61; 34,42', () => {
    expect(nhiet(9.9)).toBeCloseTo(28.95, 1); expect(nhiet(200)).toBeCloseTo(15.32, 2); expect(nhiet(Z_CUOI)).toBeCloseTo(2.51, 2);
    expect(muoi(9.9)).toBeCloseTo(33.43, 2); expect(Math.max(...PHAO.map((d) => d[2]))).toBeCloseTo(34.61, 2); expect(muoi(497)).toBeCloseTo(34.42, 2);
    expect(sigma(9.9)).toBeCloseTo(20.91, 2); expect(sigma(200)).toBeCloseTo(25.57, 2); expect(sigma(Z_CUOI)).toBeCloseTo(27.64, 2);
  });
  test('200 m đầu lạnh đi 13,6 °C, 1.800 m sau chỉ 12,8 °C', () => {
    expect(nhiet(10) - nhiet(200)).toBeCloseTo(13.6, 1); expect(nhiet(200) - nhiet(Z_CUOI)).toBeCloseTo(12.8, 1);
  });
  test('lớp trộn 45 m; nhiệt độ giảm nhanh nhất ngay dưới đó, 40–100 m giảm 9,4 °C', () => {
    expect(LOP_TRON).toBe(45); expect(nhiet(10) - nhiet(40)).toBeLessThan(0.1);
    expect(GIAM_10M.indexOf(Math.max(...GIAM_10M))).toBe(4); expect(GIAM_10M[4]).toBeCloseTo(2.85, 1); expect(nhiet(40) - nhiet(100)).toBeCloseTo(9.4, 1);
    for (let i = 100; i < 198; i++) { expect(GIAM_10M[i]).toBeLessThan(0.055); expect(GIAM_10M[i]).toBeGreaterThan(0); }
  });
});

test.describe('phan-tang-nuoc-bien: theo mùa, theo vĩ độ, theo kinh độ (cảnh 3, 4, 5)', () => {
  test('lớp trộn 12 tháng: dày nhất tháng 12 và 1, mỏng nhất tháng 4–6', () => {
    expect(Array.from({ length: 12 }, (_, i) => thang(i + 1).lt)).toEqual([65, 35, 30, 20, 20, 20, 25, 30, 30, 45, 58, 65]);
    expect(thang(1).gio).toBe(9.7); expect(thang(5).gio).toBe(4.8);
    expect(xuHuong(5)).toBeGreaterThan(0.4); expect(xuHuong(11)).toBeLessThan(-0.4);
  });
  test('5°N: 29,3 → 13,3 °C, phân tầng do nhiệt độ; 51°N: 6,9 → 4,0 °C, phân tầng do độ muối', () => {
    expect(nhietVi(5, 10)).toBeCloseTo(29.3, 1); expect(nhietVi(5, 200)).toBeCloseTo(13.3, 1); expect(nhietVi(51, 10)).toBeCloseTo(6.9, 1); expect(nhietVi(51, 200)).toBeCloseTo(4.0, 1);
    expect(muoiVi(51, 10)).toBeCloseTo(32.61, 2); expect(muoiVi(51, 200)).toBeCloseTo(33.78, 2);
    expect(phanGop(5)[0]).toBeGreaterThan(90); expect(phanGop(51)[1]).toBe(73);
    for (let la = 1; la <= 53; la += 2) expect(nhietVi(la, 1000)).toBeLessThan(5);
  });
  test('độ muối Biển Đông: cao nhất 34,58 gần 140 m, thấp nhất tầng giữa 34,42 gần 450 m; phía đông eo Luzon cao hơn', () => {
    const t = (z) => noiSuy(Z_VI, bens(114, 119), z), d = (z) => noiSuy(Z_VI, bens(123, 130), z);
    expect(t(140)).toBeCloseTo(34.58, 1); expect(t(450)).toBeCloseTo(34.42, 1); expect(t(0)).toBeLessThan(33.8);
    expect(t(140)).toBeGreaterThan(t(450)); expect(t(1000)).toBeGreaterThan(t(450)); expect(d(150)).toBeCloseTo(34.88, 1); expect(muoiLuzon(127, 150)).toBeGreaterThan(muoiLuzon(115, 150));
  });
});

test.describe('phan-tang-nuoc-bien: mật độ và độ ổn định (cảnh 6, 7)', () => {
  test('phần góp từ 10 đến 200 m: 81% và 18% ở Biển Đông, 27% và 73% ở 51°N', () => {
    const phan = (d) => { const r = d.find((k) => k[0] === 200); return [Math.round(100 * r[2] / r[1]), Math.round(100 * r[3] / r[1])]; };
    expect(phan(TRAM.bd)).toEqual([81, 18]); expect(phan(TRAM.tbd)).toEqual([27, 73]);
  });
  test('chu kỳ 45; 4,7; 54 phút; nhảy mật độ ổn định hơn hai lớp kia 90–130 lần', () => {
    expect(BA_LOP[0].chuKy).toBeCloseTo(44.8, 0); expect(BA_LOP[1].chuKy).toBeCloseTo(4.7, 1); expect(BA_LOP[2].chuKy).toBeCloseTo(53.6, 0);
    for (const k of [0, 2]) { const r = BA_LOP[1].E / BA_LOP[k].E; expect(r).toBeGreaterThan(85); expect(r).toBeLessThan(135); }
  });
  test('hạt nước: thả ở 10 m; ổn định thì quay lại sau đúng một chu kỳ, phiếm định đứng yên, bất ổn định đi xa dần', () => {
    const { E, chuKy } = BA_LOP[1];
    expect(doLech(E, 10, 0)).toBe(10); expect(doLech(E, 10, chuKy)).toBeCloseTo(10, 3); expect(doLech(E, 10, chuKy / 2)).toBeCloseTo(-10, 3);
    expect(doLech(0, 10, 20)).toBe(10); expect(doLech(-BA_LOP[0].E, 10, 10)).toBeGreaterThan(doLech(-BA_LOP[0].E, 10, 5));
  });
  test('câu hỏi 3: đáp án đúng 4,7 phút, hai đáp án sai là quên 2π và quên khai căn', () => {
    const E = 2.6 / (1025 * 50), N = Math.sqrt(9.8 * E);
    expect(2 * Math.PI / N / 60).toBeCloseTo(4.7, 1); expect(1 / N / 60).toBeCloseTo(0.7, 1); expect(2 * Math.PI / (9.8 * E) / 60).toBeCloseTo(210.6, 0);
    expect(nd.cauHoi[2].phuongAn[nd.cauHoi[2].dapAn]).toBe('4,7 phút');
  });
});

test.describe('phan-tang-nuoc-bien: bão Ketsana (cảnh 8)', () => {
  const lech = (i, z) => nhietBao(i, 'sau', z) - nhietBao(i, 'truoc', z);
  test('mức lạnh đi ở mặt: 5,0; 4,1; 2,3; 2,1; 2,6 °C; phao phía nam ấm lên 4,0 °C ở 60 m', () => {
    expect([0, 1, 2, 3, 4].map((i) => +lech(i, 10).toFixed(1))).toEqual([-5, -4.1, -2.3, -2.1, -2.6]); expect(+lech(4, 60).toFixed(1)).toBe(4);
  });
  test('trung bình 0–75 m: phao phía nam gần như cũ, bốn phao phía bắc đều lạnh đi', () => {
    expect(PHAO_BAO[4].tb[1] - PHAO_BAO[4].tb[0]).toBeCloseTo(0.28, 1);
    for (let i = 0; i < 4; i++) expect(PHAO_BAO[i].tb[1]).toBeLessThan(PHAO_BAO[i].tb[0] - 0.5);
    for (const d of [nd, en]) expect(d.canh[7].giaiThich).toMatch(/bốn phao phía bắc|four northern floats/);
  });
  test('đường đi bão từ đông sang tây; giờ bão gần phao nhất nằm trong khoảng vẽ', () => {
    expect(viTriBao(GIO0)[0]).toBeGreaterThan(viTriBao(GIO1)[0] + 10); for (const h of gioGanNhat) { expect(h).toBeGreaterThan(GIO0); expect(h).toBeLessThan(GIO1); }
  });
});

test('phan-tang-nuoc-bien: hai bản cùng cảnh, cùng đáp án; Giải thích tối đa 67 tiếng; 4 câu × 4 phương án', () => {
  expect(en.canh.map((c) => c.id)).toEqual(nd.canh.map((c) => c.id)); expect(en.cauHoi.map((q) => q.dapAn)).toEqual(nd.cauHoi.map((q) => q.dapAn));
  for (const d of [nd, en]) { for (const c of d.canh) expect(c.giaiThich.split(/\s+/).length).toBeLessThanOrEqual(67); expect(d.cauHoi.length).toBe(4); for (const q of d.cauHoi) expect(q.phuongAn.length).toBe(4); }
});
