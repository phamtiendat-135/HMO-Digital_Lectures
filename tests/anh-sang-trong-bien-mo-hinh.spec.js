// anh-sang-trong-bien: test thuần cho phần quang học, kho số liệu đã đóng gói và các số ghi trên hình, trong lời giải thích, câu hỏi
// (chạy trong Node, không mở trang). Chỉ chạy ở project laptop: kết quả không phụ thuộc khung nhìn.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { GOC } from './chung.js';
import { quaMat, GOC_TOI_HAN, sauBieuKien, nangLuong, Knuoc, sau1, hapThu, tanXa, conLai, mauLop, mauVat, VAT, PHO_NANG } from '../src/anh-sang-trong-bien/quang-hoc.js';
import { PHAO, NOI, KENH, BAN_DO, ANH, BO_BIEN } from '../src/anh-sang-trong-bien/du-lieu.js';

test.beforeEach(({}, info) => { test.skip(info.project.name !== 'laptop', 'test thuần: chạy một lần'); });
const doc = (s) => JSON.parse(fs.readFileSync(path.join(GOC, 'noidung', s + '.json'), 'utf8'));
const nd = doc('anh-sang-trong-bien'), en = doc('anh-sang-trong-bien-en');
const hex = (v) => '#' + v.map((k) => Math.round(255 * k).toString(16).padStart(2, '0')).join('');
const canh = (d, id) => d.canh.find((k) => k.id === id);

test.describe('anh-sang-trong-bien: mặt biển (cảnh 1)', () => {
  test('Mặt Trời cao 60°, 30°, 10°: phản xạ 2,2%, 6,1%, 35%; góc trong nước 21,9°, 40,3°, 47,3°', () => {
    for (const [h, R, r] of [[60, 2.2, 21.9], [30, 6.1, 40.3], [10, 35.0, 47.3]]) { const q = quaMat(h); expect(100 * q.phanXa).toBeCloseTo(R, 1); expect(q.khucXa).toBeCloseTo(r, 1); }
  });
  test('Mặt Trời ở đỉnh đầu: 2,1%, tia đi thẳng; hình nón 97°; đáy sâu 2 m trông như 1,5 m', () => {
    expect(100 * quaMat(90).phanXa).toBeCloseTo(2.1, 1); expect(quaMat(90).khucXa).toBe(0); expect(Math.round(2 * GOC_TOI_HAN)).toBe(97); expect(sauBieuKien(2)).toBeCloseTo(1.49, 2);
  });
  test('phần phản xạ giảm đều khi Mặt Trời lên cao', () => { for (let h = 10; h <= 90; h += 5) expect(quaMat(h).phanXa).toBeLessThan(quaMat(h - 5).phanXa); });
});

test.describe('anh-sang-trong-bien: năng lượng và hàm mũ (cảnh 2, 3)', () => {
  test('còn 81%, 65%, 44%, 23%, 2,5% ở 1 cm, 10 cm, 1 m, 10 m, 100 m', () => {
    for (const [z, p] of [[.01, 81], [.1, 65], [1, 44], [10, 23]]) expect(Math.round(100 * nangLuong(z))).toBe(p); expect(100 * nangLuong(100)).toBeCloseTo(2.5, 1); expect(nangLuong(0)).toBe(1);
  });
  test('hồng ngoại chiếm khoảng một nửa nắng, sau 1 m còn dưới 7% của chính nó', () => {
    const t = (f, z) => PHO_NANG.filter(f).reduce((s, k) => s + k.e * k.d * Math.exp(-k.K * z), 0), ir = (k) => k.w > 700; expect(Math.abs(t(ir, 0) / t(() => true, 0) - .52)).toBeLessThan(.02); expect(t(ir, 1) / t(ir, 0)).toBeLessThan(.07);
  });
  test('bảng cảnh 3: K = 0,02; 0,2; 2', () => {
    const b = canh(nd, 'ham-mu').bang.dong, so = (s) => (s === 'gần 0' ? 0 : parseFloat(s.replace(',', '.')));
    for (const [i, z] of [1, 10, 50, 100].entries()) [.02, .2, 2].forEach((K, j) => { const v = 100 * conLai(K, z), g = so(b[i][j + 1]); if (g === 0) expect(v).toBeLessThan(.01); else expect(Math.abs(v - g)).toBeLessThan(g < .01 ? .0006 : .6); });
    [230, 23, 2.3].forEach((g, j) => { const v = sau1([.02, .2, 2][j]); expect(Math.abs(v - g) / g).toBeLessThan(.005); expect(so(b[4][j + 1])).toBe(g); });
  });
  test('hai phao Argo: 129 m và 45 m, số đo nằm trên đường thẳng của thang lôgarit', () => {
    expect(PHAO.map((f) => f.z1)).toEqual([129, 45]);
    for (const f of PHAO) { expect(f.z.length).toBe(f.lg.length); const lech = f.z.map((z, i) => Math.abs(f.lg[i] + f.K * z / Math.LN10)); expect(Math.max(...lech)).toBeLessThan(.1); expect(Math.abs(sau1(f.K) - f.z1)).toBeLessThan(2); }
  });
});

test.describe('anh-sang-trong-bien: màu (cảnh 4, 7)', () => {
  test('còn 1% ở 10, 19, 42, 71, 274, 220 m; đỏ tắt nhanh gấp 27 lần lam', () => { expect([680, 600, 580, 550, 450, 400].map((w) => Math.round(sau1(Knuoc(w))))).toEqual([10, 19, 42, 71, 274, 220]); expect(Math.round(Knuoc(680) / Knuoc(450))).toBe(27); });
  test('ở 20 m: đỏ còn 0,01%, lam còn 71%', () => { expect(100 * conLai(Knuoc(680), 20)).toBeCloseTo(.01, 2); expect(Math.round(100 * conLai(Knuoc(450), 20))).toBe(71); });
  test('hấp thụ đỏ gấp 50 lần lam, tán xạ lam gấp 6 lần đỏ', () => { expect(Math.round(hapThu(680) / hapThu(450))).toBe(50); expect(Math.round(tanXa(450) / tanXa(680))).toBe(6); });
  test('cá đỏ: đỏ ở mặt nước, gần như đen ở 20 m, đỏ lại khi có đèn', () => {
    const [a, b, d] = [mauVat(VAT.do, 0), mauVat(VAT.do, 20), mauVat(VAT.do, 20, .92)]; expect(a[0]).toBeGreaterThan(.7); expect(a[0]).toBeGreaterThan(3 * a[1]); expect(Math.max(...b)).toBeLessThan(.3); expect(b[0]).toBeLessThan(.05); expect(d[0]).toBeGreaterThan(2 * d[1]);
  });
  test('màu lớp nước: cốc 10 cm gần như trắng, 20 m xanh lam', () => { expect([.1, 1, 5, 20].map((z) => hex(mauLop(z)))).toEqual(['#fbffff', '#dffaff', '#76e5fe', '#009fde']); });
});

test.describe('anh-sang-trong-bien: số liệu vệ tinh (cảnh 6, 8)', () => {
  test('bảng cảnh 6 khớp kho số liệu ở bốn nơi, ba mùa', () => {
    const b = canh(nd, 'trong-duc').bang.dong, e = canh(en, 'trong-duc').bang.dong; ['giua', 'bacbo', 'balat', 'dinhan'].forEach((m, i) => NOI[m].vs.forEach((v, j) => { expect(Math.abs(v - parseFloat(b[i][j + 1]))).toBeLessThanOrEqual(.5); expect(e[i][j + 1]).toBe(b[i][j + 1]); }));
  });
  test('đĩa Secchi 26; 21; 4,0; 1,5 m; vùng sáng dày khoảng 3 đến 5 lần', () => { expect(['giua', 'bacbo'].map((m) => Math.round(NOI[m].sd[0]))).toEqual([26, 21]); expect([NOI.balat.sd[0], NOI.dinhan.sd[0]]).toEqual([4, 1.5]); for (const n of Object.values(NOI)) { const k = n.vs[0] / n.sd[0]; expect(k).toBeGreaterThan(3); expect(k).toBeLessThan(5); } });
  test('ánh sáng trả lại nhiều nhất: A ở 400 nm 3,4%, B ở 560 nm 2,5%, C ở 560 nm 6,2%', () => { for (const [m, w, v] of [['giua', 400, 3.4], ['balat', 560, 2.5], ['dinhan', 560, 6.2]]) { const p = NOI[m].pho.nam, t = Math.max(...p); expect(KENH[p.indexOf(t)]).toBe(w); expect(t).toBeCloseTo(v, 1); } });
  test('ảnh nhúng đủ và là WebP, đường bờ đọc được', () => { for (const a of [...Object.values(BAN_DO), ...Object.values(ANH)]) expect(Buffer.from(a, 'base64').subarray(8, 12).toString()).toBe('WEBP'); expect(Object.keys(BAN_DO)).toEqual(['vs', 'nam', 'dong', 'he']); expect(Object.keys(ANH)).toEqual(['A', 'B', 'C']); expect(Buffer.from(BO_BIEN, 'base64').length).toBeGreaterThan(5000); });
});

test.describe('anh-sang-trong-bien: nội dung', () => {
  test('mỗi đoạn giải thích không quá 67 tiếng, bản Anh không quá 67 từ', () => { for (const d of [nd, en]) for (const k of d.canh) expect(k.giaiThich.split(/\s+/).length).toBeLessThanOrEqual(67); });
  test('hai bản cùng cảnh, cùng số câu hỏi và đáp án; không đánh số bài', () => { expect(en.canh.map((k) => k.id)).toEqual(nd.canh.map((k) => k.id)); expect(en.cauHoi.map((k) => k.dapAn)).toEqual(nd.cauHoi.map((k) => k.dapAn)); for (const d of [nd, en]) { expect(d.cauHoi.length).toBe(4); expect(d.bai).toBe(''); for (const q of d.cauHoi) expect(q.phuongAn.length).toBe(4); } });
  test('đáp án câu 3, 4 tính lại khớp', () => { expect(Math.round(100 * conLai(.1, 30))).toBe(5); expect(Math.round(sau1(.1))).toBe(46); expect(nd.cauHoi[2].phuongAn[nd.cauHoi[2].dapAn]).toBe('5% và 46 m'); expect(nd.cauHoi[3].phuongAn[nd.cauHoi[3].dapAn]).toBe('6 m và 75 m'); });
});
