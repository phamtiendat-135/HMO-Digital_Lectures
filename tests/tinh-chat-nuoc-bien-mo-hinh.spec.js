// tinh-chat-nuoc-bien: test thuần cho kho số liệu đã đóng gói, phần tính (mật độ, cột nước, ẩn nhiệt, muối) và các số ghi trên hình, trong lời giải thích, câu hỏi
// (chạy trong Node, không mở trang). Chỉ chạy ở project laptop: kết quả không phụ thuộc khung nhìn.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { GOC } from './chung.js';
import { HG, LA0, BIEN_KHI, NHIET_VAO, KHI_T1, BO_TG } from '../src/tinh-chat-nuoc-bien/giai-ma.js';
import { DIEM, DAI, PW, T1, COT } from '../src/tinh-chat-nuoc-bien/du-lieu.js';
import { matDoNuoc, matDoBang, cotNuoc, NHIET_DUNG, BAC_THANG, nhietDoDun, ION, TONG_MUOI, tuClo, LUU, khongDuongRa } from '../src/tinh-chat-nuoc-bien/mo-hinh.js';

test.beforeEach(({}, info) => { test.skip(info.project.name !== 'laptop', 'test thuần: chạy một lần'); });
const doc = (s) => JSON.parse(fs.readFileSync(path.join(GOC, 'noidung', s + '.json'), 'utf8'));
const nd = doc('tinh-chat-nuoc-bien'), en = doc('tinh-chat-nuoc-bien-en');
const o = (a, lo, la) => a[Math.round(la - LA0) * 360 + ((Math.round(lo + 179.5) % 360) + 360) % 360];
const bien = (k) => Math.max(...DIEM[k]) - Math.min(...DIEM[k]);

test.describe('tinh-chat-nuoc-bien: nước và băng (cảnh 2, 3)', () => {
  test('nước nặng nhất ở 4 °C: 999,97 kg; băng 0 °C 917 kg, nhẹ hơn 83 kg, nở 9%', () => {
    let m = 0; for (let T = 0; T <= 20; T += 0.01) if (matDoNuoc(T) > matDoNuoc(m)) m = T;
    expect(Math.abs(m - 3.98)).toBeLessThan(0.03); expect(matDoNuoc(4)).toBeCloseTo(999.97, 2); expect(matDoNuoc(0)).toBeCloseTo(999.84, 2); expect(matDoNuoc(20)).toBeCloseTo(998.2, 1);
    expect(matDoBang(0)).toBeCloseTo(916.7, 1); expect(Math.round(matDoNuoc(0) - matDoBang(0))).toBe(83); expect(Math.round(100 * (matDoNuoc(0) / matDoBang(0) - 1))).toBe(9);
  });
  test('phần chìm của băng trong nước biển độ muối 35 (1.028 kg/m³) là 89%', () => { expect(Math.round(100 * matDoBang(0) / 1028.1)).toBe(89); });
  test('cột 50 m mất 150 W/m²: có băng ở ngày 98 (hồ), 166 (độ muối 20), 188 (độ muối 35)', () => {
    for (const [S, n] of [[0, 98], [20, 166], [35, 188]]) expect(Math.abs(cotNuoc(S, 0).ngayBang - n)).toBeLessThanOrEqual(0.5);
    expect(cotNuoc(0, 97.9).bang).toBe(false); expect(cotNuoc(0, 98.1).bang).toBe(true); expect(cotNuoc(35, 150).bang).toBe(false); expect(cotNuoc(35, 189).bang).toBe(true);
  });
  test('số ngày của hồ khớp phép chia tay: từ 10 xuống 4 °C mất khoảng 97 ngày', () => { expect(Math.abs(6 * 50 * 1000 * 4190 / (150 * 86400) - COT[0][3])).toBeLessThan(1); });
  test('hồ: đáy giữ 4 °C khi mặt đã có băng; biển: cả cột −1,9 °C; đổi chiều ở độ muối khoảng 24', () => {
    const h = cotNuoc(0, 120), b = cotNuoc(35, 195); expect(h.mat).toBe(0); expect(h.duoi).toBeCloseTo(4, 1); expect(b.mat).toBeCloseTo(-1.92, 2); expect(b.duoi).toBeCloseTo(-1.92, 2);
    for (const [S, dong, nang] of COT) expect(nang > dong).toBe(S < 23.7);
  });
});

test.describe('tinh-chat-nuoc-bien: nhiệt (cảnh 4)', () => {
  test('cùng lượng nhiệt, đá granit nóng lên gấp 5 lần nước ngọt', () => { expect(Math.round(NHIET_DUNG.nuoc / NHIET_DUNG.granit)).toBe(5); });
  test('1 g băng −20 °C tới hơi 100 °C: tan 334 J, bay hơi 2.257 J, chiếm ba phần tư', () => {
    const d = BAC_THANG.map((k) => k[0]); expect(d[2] - d[1]).toBe(334); expect(d[4] - d[3]).toBe(2257); expect(2257 / d[4]).toBeCloseTo(0.74, 2);
    expect(nhietDoDun(200)).toBe(0); expect(nhietDoDun(2000)).toBe(100); expect(nhietDoDun(21)).toBeCloseTo(-10, 5);
  });
  test('3,5 m nước biển trữ nhiệt bằng khí quyển; cả đại dương gấp khoảng 1.050 lần', () => {
    const khi = 5.15e18 * 1004, h = khi / 3.61e14 / (1025 * 3996); expect(Math.abs(h - 3.5)).toBeLessThan(0.1);
    const ca = 1.335e18 * 1036 * 3990 / khi; expect(Math.abs(ca - 1050)).toBeLessThan(30);   // thể tích đại dương 1,335 × 10¹⁸ m³, mật độ trung bình 1.036 kg/m³
  });
});

test.describe('tinh-chat-nuoc-bien: khí hậu (cảnh 5, 6)', () => {
  test('giải mã đủ ba trường và đường bờ, không có giá trị lạ', () => {
    for (const a of [BIEN_KHI, NHIET_VAO, KHI_T1]) { expect(a.length).toBe(HG * 360); expect(a.every(Number.isFinite)).toBe(true); }
    expect(Math.min(...BIEN_KHI)).toBeGreaterThanOrEqual(0); expect(Math.max(...BIEN_KHI)).toBeLessThan(70); expect(Math.min(...KHI_T1)).toBeGreaterThan(-60); expect(Math.max(...KHI_T1)).toBeLessThan(40); expect(BO_TG.length).toBeGreaterThan(100);
  });
  test('năm cặp số trong bài: 8,3 → 14,7; −14,4 → 19,4; 22,1 → 28,3; 21,1 → 35,4; −38,5 → 19,2', () => {
    for (const [k, a, b] of [['daiTay', 8.3, 14.7], ['kaz', -14.4, 19.4], ['bienDong', 22.1, 28.3], ['anDo', 21.1, 35.4], ['yakutsk', -38.5, 19.2], ['naUy', 4.9, 12.9]]) { expect(Math.min(...DIEM[k])).toBe(a); expect(Math.max(...DIEM[k])).toBe(b); expect(DIEM[k].length).toBe(12); }
    expect(bien('kaz')).toBeGreaterThan(5 * bien('daiTay'));
  });
  test('đất đổi gấp 2 đến 4 lần biển ở mọi dải vĩ độ', () => { for (const [b, d] of DAI) { expect(d / b).toBeGreaterThan(2); expect(d / b).toBeLessThan(4); } });
  test('nhiệt mang về bắc lớn nhất 1,9 PW ở khoảng 19°N, về nam 1,0 PW ở khoảng 15°S', () => {
    const vi = (v) => { const i = PW.indexOf(v), k = PW.lastIndexOf(v); return (i + k) / 2 - 62; }; expect(Math.abs(vi(Math.max(...PW)) - 19)).toBeLessThanOrEqual(1); expect(Math.abs(vi(Math.min(...PW)) + 15)).toBeLessThanOrEqual(1); expect(Math.max(...PW)).toBeCloseTo(1.9, 1); expect(Math.min(...PW)).toBeCloseTo(-1, 1);
  });
  test('biển nhận nhiệt ở xích đạo Thái Bình Dương, trả nhiệt ở ngoài khơi Nhật Bản và Bắc Mỹ', () => {
    expect(o(NHIET_VAO, -110.5, 0.5)).toBeGreaterThan(60); expect(o(NHIET_VAO, 145.5, 35.5)).toBeLessThan(-80); expect(o(NHIET_VAO, -68.5, 38.5)).toBeLessThan(-80);
  });
  test('tháng 1 ở 51,5°N: bờ tây Đại Tây Dương −10,6 °C, bờ đông 7,8 °C; bản đồ cùng số', () => {
    expect(T1).toEqual([-10.6, 7.8]); expect(Math.abs(o(KHI_T1, -56.5, 51.5) + 10.6)).toBeLessThan(0.6); expect(Math.abs(o(KHI_T1, -9.5, 51.5) - 7.8)).toBeLessThan(0.6);
  });
});

test.describe('tinh-chat-nuoc-bien: muối (cảnh 7, 8) và câu hỏi', () => {
  test('1 kg nước biển: 35 g muối; clorua và natri 86%; sáu ion hơn 99%; đo clo ra độ muối', () => {
    expect(Math.round(TONG_MUOI)).toBe(35); expect(Math.round(100 * (ION.Cl + ION.Na) / TONG_MUOI)).toBe(86); expect((TONG_MUOI - ION.khac) / TONG_MUOI).toBeGreaterThan(0.99); expect(Object.values(ION).reduce((a, b) => a + b, 0)).toBeCloseTo(TONG_MUOI, 6); expect(tuClo(ION.Cl)).toBeCloseTo(34.96, 1);
  });
  test('sông có canxi gần gấp 3 natri, biển có natri gấp 26 canxi', () => { expect(LUU.ca.song / LUU.na.song).toBeCloseTo(2.7, 1); expect(Math.round(LUU.na.bien / LUU.ca.bien)).toBe(26); });
  test('tắt đường ra: natri gấp đôi sau 55 triệu năm, canxi gấp đôi sau 1,1 triệu năm', () => {
    expect(khongDuongRa(LUU.na, 55)).toBeCloseTo(2 * LUU.na.bien, 6); expect(khongDuongRa(LUU.ca, 1.1)).toBeCloseTo(2 * LUU.ca.bien, 6); expect(khongDuongRa(LUU.na, 0)).toBe(LUU.na.bien);
  });
  test('câu 3: lạnh đi 1,9 °C; câu 4: độ muối 33,4 và 10,3 g natri', () => {
    expect(150 * 30 * 86400 / (1025 * 3990 * 50)).toBeCloseTo(1.9, 1); expect(tuClo(18.5)).toBeCloseTo(33.4, 1); expect(ION.Na * tuClo(18.5) / 35).toBeCloseTo(10.3, 1);
  });
  test('hai bản cùng cảnh, cùng đáp án; Giải thích tối đa 67 tiếng; 4 câu × 4 phương án', () => {
    expect(en.canh.map((c) => c.id)).toEqual(nd.canh.map((c) => c.id)); expect(en.cauHoi.map((q) => q.dapAn)).toEqual(nd.cauHoi.map((q) => q.dapAn));
    for (const d of [nd, en]) { for (const c of d.canh) expect(c.giaiThich.split(/\s+/).length).toBeLessThanOrEqual(67); expect(d.cauHoi.length).toBe(4); for (const q of d.cauHoi) expect(q.phuongAn.length).toBe(4); }
  });
});
