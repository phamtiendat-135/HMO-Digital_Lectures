// ban-do-mat-bien: test thuần cho kho số liệu đã đóng gói (giải mã đúng), các số ghi trên hình và trong lời giải thích, mật độ và câu hỏi
// (chạy trong Node, không mở trang). Chỉ chạy ở project laptop: kết quả không phụ thuộc khung nhìn.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { GOC } from './chung.js';
import { HG, LA0, MUOI, DUONG, CHAM, BO_TG, BO_BD, BD_NHIET, BD_MUOI, BD_U, BD_V } from '../src/ban-do-mat-bien/giai-ma.js';
import { CHAM_NAM, BON_DIEM, HAI_DIEM, MUOI_3, NEN } from '../src/ban-do-mat-bien/du-lieu.js';
import { NHIET_TB, nhietThang, truongBien, truongSigma, sigma0, theoVi, tai } from '../src/ban-do-mat-bien/vat-ly.js';

test.beforeEach(({}, info) => { test.skip(info.project.name !== 'laptop', 'test thuần: chạy một lần'); });
const doc = (s) => JSON.parse(fs.readFileSync(path.join(GOC, 'noidung', s + '.json'), 'utf8'));
const nd = doc('ban-do-mat-bien'), en = doc('ban-do-mat-bien-en');
const LA = Array.from({ length: HG }, (_, i) => LA0 + i), dinh = (d, a, b, lon) => LA.filter((v) => v > a && v < b).reduce((m, v) => ((lon ? theoVi(d, v) > theoVi(d, m) : theoVi(d, v) < theoVi(d, m)) ? v : m));
const bien = (d) => Math.max(...d) - Math.min(...d);

test.describe('ban-do-mat-bien: kho số liệu', () => {
  test('giải mã đủ trường, đủ đường bờ, không có giá trị lạ', () => {
    expect(NHIET_TB.length).toBe(HG * 360); expect(MUOI.length).toBe(HG * 360); expect(Math.min(...NHIET_TB)).toBeGreaterThan(-2.5); expect(Math.max(...NHIET_TB)).toBeLessThan(31);
    expect(BO_TG.length).toBeGreaterThan(300); expect(BO_BD.length).toBeGreaterThan(100); for (const p of BO_BD) for (let i = 0; i < p.length; i += 2) { expect(p[i]).toBeGreaterThan(101); expect(p[i]).toBeLessThan(121.5); }
    for (const k of [0, 7]) { expect(Math.max(...BD_NHIET[k])).toBeLessThan(31.5); expect(Math.min(...BD_NHIET[k])).toBeGreaterThan(14); expect(Math.max(...BD_MUOI[k])).toBeLessThan(35.5); }
  });
  test('chấm Argo: xếp đủ 18 năm, số chấm tăng dần', () => {
    expect(CHAM.length).toBe(CHAM_NAM[17]); for (let i = 1; i < 18; i++) expect(CHAM_NAM[i]).toBeGreaterThan(CHAM_NAM[i - 1]);
  });
  test('gió Biển Đông: tháng 1 thổi từ đông bắc, tháng 8 từ tây nam', () => {
    const i = 15 * 22 + 13; expect(BD_U[0][i]).toBeLessThan(-4); expect(BD_V[0][i]).toBeLessThan(-4); expect(BD_U[7][i]).toBeGreaterThan(2); expect(BD_V[7][i]).toBeGreaterThan(2);
  });
});

test.describe('ban-do-mat-bien: nhiệt độ (cảnh 1, 2, 3)', () => {
  test('ấm nhất ở khoảng 6°N, 28,2 °C; xích đạo 27,5 °C', () => {
    expect(Math.abs(dinh(DUONG.nhiet, -30, 30, true) - 6)).toBeLessThanOrEqual(1); expect(theoVi(DUONG.nhiet, 6)).toBeCloseTo(28.2, 1); expect(theoVi(DUONG.nhiet, 0)).toBeCloseTo(27.5, 1);
  });
  test('5°N tới 15°N lạnh đi 1 °C; 30°N tới 45°N lạnh đi 11 °C', () => {
    expect(Math.round(theoVi(DUONG.nhiet, 5) - theoVi(DUONG.nhiet, 15))).toBe(1); expect(Math.round(theoVi(DUONG.nhiet, 30) - theoVi(DUONG.nhiet, 45))).toBe(11);
  });
  test('bản đồ theo tháng dựng từ hai điều hòa khớp số từng tháng ở biển Nhật Bản và bắc Biển Đông', () => {
    expect(Math.abs(tai(nhietThang(8), 135.1, 38.1) - BON_DIEM[0][7])).toBeLessThan(1); expect(Math.abs(tai(nhietThang(1), 115.1, 18.1) - BON_DIEM[3][0])).toBeLessThan(0.6);
  });
  test('biên độ bốn điểm: 15,2; 0,4; 2,2; 5,5 °C; bản đồ biên độ cùng cỡ', () => {
    [15.2, 0.4, 2.2, 5.5].forEach((v, i) => expect(bien(BON_DIEM[i])).toBeCloseTo(v, 1)); expect(Math.abs(tai(truongBien(), 135.1, 38.1) - 15.2)).toBeLessThan(1);
  });
  test('hai khung ở 25°N, xích đạo, 20°S: 25,8 và 20,7; 29,5 và 24,2; 25,7 và 19,8', () => {
    const o = (a, b, c, d) => { let s = 0, n = 0; for (let la = c + 0.5; la < d; la++) for (let lo = a + 0.5; lo < b; lo++) { s += tai(NHIET_TB, lo, la); n++; } return s / n; };
    for (const [k, v] of [[[123, 130, 23, 27], 25.8], [[242, 247, 23, 27], 20.7], [[150, 165, -3, 3], 29.5], [[250, 270, -3, 1], 24.2], [[155, 165, -22, -18], 25.7], [[280, 288, -22, -18], 19.8]]) expect(Math.abs(o(...k) - v)).toBeLessThan(0.3);
  });
});

test.describe('ban-do-mat-bien: độ muối (cảnh 4, 5, 6)', () => {
  test('mặn nhất ở khoảng 25° hai bán cầu, nhạt ở 7,5°N: 35,7; 34,3; 35,7', () => {
    expect(Math.abs(dinh(DUONG.muoi, 10, 50, true) - 24.5)).toBeLessThanOrEqual(1); expect(Math.abs(dinh(DUONG.muoi, -60, 0, true) + 24.5)).toBeLessThanOrEqual(1);
    for (const [la, v] of [[24.5, 35.67], [7.5, 34.27], [-24.5, 35.72]]) expect(theoVi(DUONG.muoi, la)).toBeCloseTo(v, 1); expect(tai(MUOI, -40.5, 24.5)).toBeCloseTo(37.5, 0);
  });
  test('6,5°N mưa 2,85 m, bốc hơi 1,56 m; 22,5°N 0,75 và 1,76 m; bốc hơi trội nhất ở 20–23°', () => {
    expect(theoVi(DUONG.mua, 6.5)).toBeCloseTo(2.85, 1); expect(theoVi(DUONG.boc, 6.5)).toBeCloseTo(1.56, 1); expect(theoVi(DUONG.mua, 22.5)).toBeCloseTo(0.75, 1); expect(theoVi(DUONG.boc, 22.5)).toBeCloseTo(1.76, 1);
    const ep = DUONG.boc.map((v, i) => v - DUONG.mua[i]); expect(Math.abs(dinh(ep, 10, 50, true) - 23)).toBeLessThanOrEqual(1.5); expect(Math.abs(dinh(ep, -60, 0, true) + 20)).toBeLessThanOrEqual(1.5);
  });
});

test.describe('ban-do-mat-bien: Biển Đông và mật độ (cảnh 7, 8)', () => {
  test('vịnh Bắc Bộ 20,8 → 29,4 °C, biên độ 9,2 (tính từ số chưa làm tròn); Cà Mau 25,7 → 28,8 °C', () => {
    expect(HAI_DIEM[0][0]).toBe(20.8); expect(HAI_DIEM[0][7]).toBe(29.4); expect(Math.abs(bien(HAI_DIEM[0]) - 9.2)).toBeLessThan(0.11); expect(HAI_DIEM[1][0]).toBe(25.7); expect(HAI_DIEM[1][7]).toBe(28.8); expect(Math.abs(bien(HAI_DIEM[1]) - 4.3)).toBeLessThan(0.11);
  });
  test('ngoài cửa Mê Công: tháng 1–3 là 33,5; tháng 7–9 là 32,1', () => {
    const tb = (d, k) => (d[k] + d[k + 1] + d[k + 2]) / 3; expect(tb(MUOI_3[0], 0)).toBeCloseTo(33.5, 1); expect(tb(MUOI_3[0], 6)).toBeCloseTo(32.1, 1);
  });
  test('σ₀: 21,8 ở 6,5°N; nơi mặn nhất Đại Tây Dương 25,3; phía nam Greenland 27,3', () => {
    expect(theoVi(DUONG.sigma, 6.5)).toBeCloseTo(21.8, 1); const s = truongSigma('ca-hai'), tb = (a, b, c, d) => { let t = 0, n = 0; for (let la = c + 0.5; la < d; la++) for (let lo = a + 0.5; lo < b; lo++) { t += tai(s, lo, la); n++; } return t / n; };
    expect(Math.abs(tb(-45, -35, 23, 27) - 25.3)).toBeLessThan(0.1); expect(Math.abs(tb(-45, -35, 56, 60) - 27.3)).toBeLessThan(0.1);
  });
  test('từ 5°N tới 60°N: cả hai +4,6; riêng nhiệt độ +5,2; riêng độ muối −0,5', () => {
    const tb = (d, la) => [-2, -1, 0, 1, 2].reduce((s, k) => s + theoVi(d, la + k), 0) / 5; const [a, b, c, d] = [tb(DUONG.nhiet, 5), tb(DUONG.muoi, 5), tb(DUONG.nhiet, 60), tb(DUONG.muoi, 60)];
    expect(Math.abs(sigma0(c, d) - sigma0(a, b) - 4.6)).toBeLessThan(0.12); expect(Math.abs(sigma0(c, b) - sigma0(a, b) - 5.2)).toBeLessThan(0.12); expect(Math.abs(sigma0(a, d) - sigma0(a, b) + 0.5)).toBeLessThan(0.12);
    expect(Math.abs(NEN.s - theoVi(DUONG.muoi, 7.5))).toBeLessThan(0.05);
  });
  test('câu 3 và câu 4: 1,0 và 2,1 kg/m³', () => {
    expect(36.4 * 50 / (50 - 1.3) - 36.4).toBeCloseTo(1.0, 1); expect(1025 * 2.1e-4 * 20 - 1025 * 7.6e-4 * 2.8).toBeCloseTo(2.1, 1); expect(Math.abs(sigma0(5, 34.7) - sigma0(25, 37.5) - 2.1)).toBeLessThan(0.3);
  });
});

test('ban-do-mat-bien: hai bản cùng cảnh, cùng đáp án; Giải thích tối đa 67 tiếng; 4 câu × 4 phương án', () => {
  expect(en.canh.map((c) => c.id)).toEqual(nd.canh.map((c) => c.id)); expect(en.cauHoi.map((q) => q.dapAn)).toEqual(nd.cauHoi.map((q) => q.dapAn));
  for (const d of [nd, en]) { for (const c of d.canh) expect(c.giaiThich.split(/\s+/).length).toBeLessThanOrEqual(67); expect(d.cauHoi.length).toBe(4); for (const q of d.cauHoi) expect(q.phuongAn.length).toBe(4); }
});
