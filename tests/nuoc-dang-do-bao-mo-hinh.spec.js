// nuoc-dang-do-bao: test thuần cho mô hình một chiều, mô hình hai chiều đã đóng gói, số liệu cảnh 9 và các số ghi trên hình,
// trong lời giải thích, câu hỏi (chạy trong Node, không mở trang). Chỉ chạy ở project laptop: kết quả không phụ thuộc khung nhìn.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { GOC } from './chung.js';
import { P_INF, tau, ib, matBien, khiAp, trieu, nuocDang, DINH_DE } from '../src/nuoc-dang-do-bao/vat-ly.js';
import { MH } from '../src/nuoc-dang-do-bao/mo-hinh-2d.js';
import { TANG, SAU50, DOAN } from '../src/nuoc-dang-do-bao/bien-viet-nam.js';

test.beforeEach(({}, info) => { test.skip(info.project.name !== 'laptop', 'test thuần: chạy một lần'); });
const doc = (s) => JSON.parse(fs.readFileSync(path.join(GOC, 'noidung', s + '.json'), 'utf8'));
const nd = doc('nuoc-dang-do-bao'), en = doc('nuoc-dang-do-bao-en');

test.describe('nuoc-dang-do-bao: gió và áp suất (cảnh 3–6)', () => {
  test('gió 30 m/s: 2,70 N/m²; thềm rộng 2,20 m, thềm hẹp 0,30 m, biển sâu 0,05 m', () => {
    expect(tau(30)).toBeCloseTo(2.7, 2); [['rong', 2.2], ['hep', .3], ['sau', .05]].forEach(([k, v]) => expect(matBien(30, k).bo).toBeCloseTo(v, 2));
  });
  test('gió 20 → 40 m/s: ứng suất gấp 4, nước dâng 1,0 → 3,7 m', () => { expect(tau(40) / tau(20)).toBeCloseTo(4, 6); expect(matBien(20, 'rong').bo).toBeCloseTo(1, 1); expect(matBien(40, 'rong').bo).toBeCloseTo(3.7, 1); });
  test('áp suất: 1 hPa → 0,99 cm; khí áp quanh bão 1.013 hPa: tâm 950 → 0,63 m, 920 → 0,92 m, 960 → 0,5 m, 1.013 → 0', () => {
    expect(P_INF).toBe(1013); expect(100 * ib(1)).toBeCloseTo(.99, 2); expect(ib(P_INF - 950)).toBeCloseTo(.63, 2); expect(ib(P_INF - 920)).toBeCloseTo(.92, 2); expect(ib(P_INF - 960)).toBeCloseTo(.5, 1);
    expect(khiAp(0, 950)).toBeCloseTo(950, 3); expect(khiAp(0, P_INF)).toBe(P_INF); expect(ib(0)).toBe(0);
  });
  test('gió 40 m/s, tâm 950 hPa: áp suất chiếm 15% trên thềm rộng, hơn một nửa trên thềm hẹp, 87% ở biển sâu', () => { const a = ib(P_INF - 950); [['rong', 15], ['hep', 54], ['sau', 87]].forEach(([k, v]) => expect(Math.round((100 * a) / (a + matBien(40, k).bo))).toBe(v)); });
  test('một giá trị khí áp quanh bão trong mô hình hai chiều, lời giải thích, câu hỏi và dòng nguồn', () => {
    expect(MH.pInf).toBe(P_INF); for (const [d, so] of [[nd, '1.013'], [en, '1,013']]) { const s = JSON.stringify(d); expect(s).toContain(so + ' hPa'); expect(s).not.toMatch(/1[.,]?010 hPa/); expect(d.canh[4].giaiThich).toContain(P_INF - 950 + ' hPa'); }
  });
});

test.describe('nuoc-dang-do-bao: bên phải đường đi bão và giờ triều (cảnh 7, 8)', () => {
  test('lúc bão vào bờ: cao nhất 3,8 m cách 35 km về bên phải, bên trái hạ khoảng 1,5 m', () => {
    const b = Buffer.from(MH.bo, 'base64'), h = MH.x0Km / MH.vKmH, k = Math.floor(h), u = h - k, v = Array.from({ length: 60 }, (_, j) => ((1 - u) * b.readInt8(k * 60 + j) + u * b.readInt8((k + 1) * 60 + j)) * MH.buocM), M = Math.max(...v), m = Math.min(...v), cach = (x) => v.indexOf(x) * 10 + 5 - 300;
    expect(M).toBeCloseTo(3.8, 1); expect(cach(M)).toBe(35); expect(Math.abs(m + 1.5)).toBeLessThan(.1); expect(cach(m)).toBeLessThan(0);
    expect(nd.canh[6].giaiThich).toContain('3,8 m'); expect(en.canh[6].giaiThich).toContain('3.8 m');
  });
  test('vào lúc nước lớn 3,5 m, tràn đê 3 m; vào lúc nước ròng 0,5 m', () => { expect(trieu(12) + nuocDang(12, 12)).toBeCloseTo(3.5, 2); expect(trieu(12) + nuocDang(12, 12)).toBeGreaterThan(DINH_DE); expect(trieu(24) + nuocDang(24, 24)).toBeCloseTo(.5, 2); });
});

test.describe('nuoc-dang-do-bao: dọc bờ biển Việt Nam (cảnh 9)', () => {
  test('tám dòng khớp slide 25 (Bảng 6.8 năm 2016, Bảng 5.7 năm 2020), cm', () => {
    expect(DOAN.map((d) => [d.da, d.co])).toEqual([[350, 490], [440, 500], [390, 420], [180, 230], [170, 220], [120, 200], [200, 270], [120, 210]]);
  });
  test('bảng số trong phần tự học khớp kho số liệu, hai bản như nhau', () => {
    const so = (s) => parseFloat(s.replace(',', '.')), b = nd.canh[8].bang.dong, e = en.canh[8].bang.dong; expect(b.length).toBe(8);
    DOAN.forEach((d, i) => { const km = d.km50 < 20 ? d.km50 : Math.round(d.km50 / 10) * 10; expect(b[i].slice(1).map(so)).toEqual([d.da / 100, d.co / 100, km]); expect(e[i].slice(1).map(so)).toEqual(b[i].slice(1).map(so)); });
  });
  test('đường sâu 50 m sát bờ nhất ở Đà Nẵng – Ninh Thuận, xa nhất ở Nam Bộ', () => { const k = DOAN.map((d) => d.km50); expect(Math.max(k[3], k[4])).toBeLessThan(20); expect(Math.min(...k.filter((_, i) => i !== 3 && i !== 4))).toBeGreaterThan(30); expect(Math.max(...k)).toBe(k[7]); });
  test('tám đoạn bờ nối liền nhau từ Móng Cái tới Hà Tiên; các vùng sâu đọc được', () => {
    DOAN.slice(1).forEach((d, i) => { const a = DOAN[i].bo.at(-1), b = d.bo[0]; expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(.02); });
    expect(DOAN[0].bo[0][1]).toBeGreaterThan(21.3); expect(DOAN[7].bo.at(-1)[0]).toBeLessThan(104.6); expect(TANG.map((v) => v.m)).toEqual([20, 50, 100, 200, 1000, 2000, 3000, 4000]); expect(SAU50.length).toBeGreaterThan(0);
  });
});

test.describe('nuoc-dang-do-bao: nội dung hai bản', () => {
  test('9 cảnh cùng thứ tự, giải thích ≤ 67 tiếng, 4 câu hỏi cùng đáp án', () => {
    expect(nd.canh.map((c) => c.id)).toEqual(en.canh.map((c) => c.id)); expect(nd.canh.length).toBe(9);
    for (const c of [...nd.canh, ...en.canh]) expect(c.giaiThich.split(/\s+/).length).toBeLessThanOrEqual(67);
    expect(nd.cauHoi.length).toBe(4); expect(nd.cauHoi.map((q) => [q.id, q.dapAn])).toEqual(en.cauHoi.map((q) => [q.id, q.dapAn]));
  });
});
