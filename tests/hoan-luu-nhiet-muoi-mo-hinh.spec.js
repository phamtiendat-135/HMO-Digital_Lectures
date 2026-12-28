// hoan-luu-nhiet-muoi: test thuần cho mật độ, tầng cân bằng, mặt cắt Đại Tây Dương, băng chuyền và eo Luzon (chạy trong Node, không mở trang).
// Chỉ chạy ở project laptop: kết quả không phụ thuộc khung nhìn.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { GOC } from './chung.js';
import { sigma, nhietDoBD, doMuoiBD, tangCanBang, COT_SIGMA, NUOC_SAU, KHOI, tangNuoc, dayDTD, VI_DO_TG, TOC_DO } from '../src/hoan-luu-nhiet-muoi/vat-ly.js';
import { SAU, MAT, NOI_CHIM, NOI_TROI, trenDat } from '../src/hoan-luu-nhiet-muoi/bang-chuyen.js';
import { DAY_LUZON, THE_GIOI, ARGO } from '../src/hoan-luu-nhiet-muoi/du-lieu.js';

test.beforeEach(({}, info) => { test.skip(info.project.name !== 'laptop', 'test thuần: chạy một lần'); });

test.describe('hoan-luu-nhiet-muoi: mật độ', () => {
  test('σ₀ khớp giá trị kiểm của Millero và Poisson (1981)', () => {
    expect(sigma(35, 5) + 1000).toBeCloseTo(1027.67547, 3);
    expect(sigma(35, 25) + 1000).toBeCloseTo(1023.34306, 3);
    expect(sigma(0, 5) + 1000).toBeCloseTo(999.96675, 3);
  });
  test('bốn cặp giá trị trong bảng của cảnh 2', () => {
    const nd = JSON.parse(fs.readFileSync(path.join(GOC, 'noidung/hoan-luu-nhiet-muoi.json'), 'utf8')), so = (s) => Number(s.replace(',', '.'));
    const bang = nd.canh.find((k) => k.id === 'mat-do').bang.dong;
    expect(bang.length).toBe(4);
    for (const [T, S, s] of bang) expect(Math.abs(sigma(so(S), so(T)) - so(s))).toBeLessThan(0.01);
  });
  test('ba cách làm nước nặng thêm: +2,98; +0,81; +0,75', () => {
    expect(sigma(34, 19.5) - sigma(34, 29.5)).toBeCloseTo(2.98, 2);
    expect(sigma(36, -1.8) - sigma(35, -1.8)).toBeCloseTo(0.81, 2);
    expect(sigma(34.2, 29.5) - sigma(33.2, 29.5)).toBeCloseTo(0.75, 2);
  });
  test('cột nước Biển Đông: 29,5 °C ở mặt, 2,5 °C ở 2.000 m, σ₀ không giảm theo độ sâu', () => {
    expect(nhietDoBD(2)).toBeCloseTo(29.45, 1); expect(nhietDoBD(2000)).toBeCloseTo(2.49, 1);
    for (let i = 1; i < COT_SIGMA.length; i++) expect(COT_SIGMA[i][1]).toBeGreaterThanOrEqual(COT_SIGMA[i - 1][1]);
    expect(ARGO.length).toBeGreaterThanOrEqual(25);
  });
  test('khối nước dừng đúng tầng nặng bằng nó', () => {
    expect(tangCanBang(sigma(33.2, 29.5))).toBeLessThan(15);
    expect(tangCanBang(20)).toBe(0); expect(tangCanBang(28)).toBe(2000);
    for (const s of [22, 24, 26, 27.3]) { const z = tangCanBang(s); expect(sigma(doMuoiBD(z), nhietDoBD(z))).toBeCloseTo(s, 1); }
  });
  test('cảnh 2: ở mọi nấc thanh trượt, chỗ đứng yên trùng giá trị trên thước σ₀', () => {
    const mat = sigma(doMuoiBD(0), nhietDoBD(0)), day = sigma(doMuoiBD(2000), nhietDoBD(2000)); let n = 0;
    for (let i = 0; i <= 318; i++) for (let j = 0; j <= 50; j++) {
      const s = sigma(32 + j / 10, -1.8 + i / 10), z = tangCanBang(s);
      if (s <= mat) expect(z).toBe(0); else if (s >= day) expect(z).toBe(2000);
      else { n++; if (Math.abs(sigma(doMuoiBD(z), nhietDoBD(z)) - s) > 0.05) throw new Error(`lệch ở σ₀ = ${s}, z = ${z}`); }
    }
    expect(n).toBeGreaterThan(5000);
  });
  test('cảnh 4: chỉ nước Bắc Đại Tây Dương vượt σ₀ của nước sâu, khi lạnh dưới 4,1 °C', () => {
    expect(NUOC_SAU).toBeCloseTo(27.70, 2);
    expect(sigma(KHOI.A.S, KHOI.A.T1)).toBeLessThan(NUOC_SAU);
    for (let T = 10; T >= -1.8; T -= 0.1) expect(sigma(KHOI.B.S, T)).toBeLessThan(NUOC_SAU - 1.2);
    expect(sigma(KHOI.C.S, 4.2)).toBeLessThan(NUOC_SAU); expect(sigma(KHOI.C.S, 4.0)).toBeGreaterThan(NUOC_SAU);
  });
});

test.describe('hoan-luu-nhiet-muoi: đường đi của nước sâu', () => {
  test('cảnh 5: đáy < sâu < trung gian, mọi lớp nằm trên đáy biển', () => {
    for (let la = -76; la <= 68; la += 0.5) {
      const l = tangNuoc(la), day = dayDTD(la);
      expect(l.day[1]).toBeLessThanOrEqual(day); expect(l.sau[1]).toBeLessThanOrEqual(l.day[0] + 1e-6); expect(l.sau[0]).toBeLessThanOrEqual(l.sau[1] + 1e-6);
      if (la > VI_DO_TG[0] && la < VI_DO_TG[1]) expect(l.tg[1]).toBeLessThanOrEqual(l.sau[0] + 1);
    }
  });
  test('cảnh 6: không điểm nào của băng chuyền nằm trên đất liền', () => {
    for (const nhom of [SAU, MAT]) for (const [ten, d] of Object.entries(nhom)) expect(d.p.filter(([lo, la]) => trenDat(THE_GIOI, lo, la)), ten).toEqual([]);
    for (const [lo, la] of [...NOI_CHIM, ...NOI_TROI]) expect(trenDat(THE_GIOI, lo, la)).toBe(false);
    expect(trenDat(THE_GIOI, 105, 40)).toBe(true); expect(trenDat(THE_GIOI, 300, -15)).toBe(true);
  });
  test('cảnh 7: 155 km và 110 m mỗi ngày, hơn một nghìn lần', () => {
    expect(TOC_DO.gs * 86.4).toBeCloseTo(155.5, 1); expect(Math.round(TOC_DO.sau * 86400 / 10) * 10).toBe(110);
    expect(TOC_DO.gs / TOC_DO.sau).toBeGreaterThan(1000);
  });
  test('cảnh 8: chỗ nông nhất của tuyến là ngưỡng 2.400 m, hai bên sâu hơn', () => {
    const z = DAY_LUZON.map((d) => d[1]); expect(Math.min(...z)).toBe(2400);
    const i = z.indexOf(2400); expect(Math.max(...z.slice(0, i))).toBeGreaterThan(3500); expect(Math.max(...z.slice(i))).toBeGreaterThan(5000);
  });
});
