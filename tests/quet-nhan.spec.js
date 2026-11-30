// Bộ quét nhãn chung (tools/quet-nhan/): kiểm quy tắc đặt nhãn trên hình động, STANDARDS mục 4, cho MỌI animation đã build,
// ở khung của project đang chạy và cả hai mức nhãn (đầy đủ, tối giản), mọi cảnh, mọi trạng thái điều khiển đặt sẵn.
// Lỗi cứng: nhãn nhảy > 40 px / hiện-ẩn quá 1 lần trong 2 s, lật A → B → A trong 1 s, chữ đè chữ, lỗi JS khi quét.
// Cảnh báo (không làm trượt, có trong tệp đính kèm): chữ thoáng qua ở dải đáy, cỡ chữ nhỏ.
// Máy không có WebGL2: cảnh 3D chạy bản dự phòng 2D và bộ quét kiểm bản đó (cảnh 3D thật bỏ qua như các test khác).
// Dòng lệnh đầy đủ hơn (cả chu kỳ của cảnh dài, in hộp chữ để kiểm tay "chữ đè vật chính"): npm run quet-nhan -- <slug>
import { test, expect } from '@playwright/test';
import { danhSach } from './chung.js';
import { quetTrang, dem, vanBan, coWebGL2, MUC_NHAN } from '../tools/quet-nhan/quet.mjs';
import { dungMau } from '../tools/quet-nhan/dung-mau.mjs';

// Trong test, cảnh dài hơn 24 s (ví dụ cảnh lặp một tháng sao 327,84 s) quét 4 cửa sổ tổng 24 s để cả bộ test ≤ 4 phút;
// trạng thái không mặc định quét 4 cửa sổ tổng 12 s. Lệnh npm run quet-nhan quét cả chu kỳ ở trạng thái mặc định.
const TOI_DA_GIAY = 24, TOI_DA_GIAY_PHU = 12;

// Lỗi THẬT đã biết ở bản đã duyệt, chờ trưởng nhóm giao sửa. Không nới quy tắc: test vẫn trượt nếu có lỗi nào khác,
// và trượt khi lỗi đã biết không còn (để xoá khỏi danh sách này sau khi sửa).
const LOI_DA_BIET = [
  { slug: 'hat-nuoc-quay-vong', canh: 'tu-kham-pha', trangThai: /Vectơ vận tốc=bật/, chu: /^(Ở đỉnh: hạt tiến →|← Ở chân: hạt lùi)$/,
    lyDo: 'src/hat-nuoc-quay-vong/main.js:326–341 dò chỗ trống lại ở từng khung và gắn nhãn vào đỉnh sóng gần nhất: nhãn nhảy ≈ 310–350 px (một bước sóng) và lật A → B → A' },
];

const laDaBiet = (slug, canh, s, l) => LOI_DA_BIET.some((b) => b.slug === slug && b.canh === canh && b.trangThai.test(s.ten)
  && [].concat(l.chu).some((c) => b.chu.test(c)));

for (const a of danhSach()) {
  test.describe(a.slug, () => {
    test('quét nhãn: không nhảy chỗ, không lật A → B → A, không chữ đè chữ (STANDARDS mục 4)', async ({ page }, info) => {
      test.setTimeout(200_000);
      const ketQua = [];
      for (const muc of MUC_NHAN) ketQua.push(await quetTrang(page, a.tep, muc, { toiDaGiay: TOI_DA_GIAY, toiDaGiayPhu: TOI_DA_GIAY_PHU }));
      const gl = a.loai === '3D' ? (await coWebGL2(page) ? 'có WebGL2: quét cảnh 3D' : 'không có WebGL2: quét bản dự phòng 2D') : '';
      const conLai = [], daBiet = [];
      for (const r of ketQua) {
        for (const e of r.loiTrang) conLai.push(`[${r.mucNhan}] lỗi JS: ${e}`);
        for (const c of r.canh) for (const s of c.trangThai) for (const l of s.loi) {
          const dong = `[${r.mucNhan}] cảnh ${c.i + 1} "${c.id}" [${s.ten}] ${l.loai}: ${l.moTa}`;
          (laDaBiet(a.slug, c.id, s, l) ? daBiet : conLai).push(dong);
        }
      }
      const baoCao = ketQua.map((r) => { const d = dem(r); return `[${info.project.name} ${r.mucNhan}] ${d.loi} lỗi, ${d.canhBao} cảnh báo\n${vanBan(r)}`; }).join('\n');
      await info.attach('quet-nhan.txt', { body: (gl ? gl + '\n' : '') + baoCao, contentType: 'text/plain' });
      if (gl) info.annotations.push({ type: 'quet-nhan', description: gl });
      for (const d of daBiet) info.annotations.push({ type: 'lỗi đã biết', description: d });
      expect(conLai, 'vi phạm quy tắc đặt nhãn (xem tệp đính kèm quet-nhan.txt)').toEqual([]);
      for (const b of LOI_DA_BIET.filter((x) => x.slug === a.slug)) {
        expect(daBiet.length, `lỗi đã biết "${b.lyDo}" không còn: xoá khỏi LOI_DA_BIET`).toBeGreaterThan(0);
      }
    });
  });
}

// Tự kiểm bộ quét: ba trang mẫu lỗi phải bị bắt đúng loại lỗi, trang mẫu sạch phải đạt. Chỉ chạy ở khung laptop.
test.describe('quet-nhan tự kiểm', () => {
  const MAU = [
    { ten: 'chu-de-chu', phaiCo: ['chu-de-chu'], khongCo: ['nhay-hien-an', 'lat'] },
    { ten: 'nhan-nhay', phaiCo: ['nhay-hien-an'], khongCo: ['chu-de-chu', 'lat'] },
    { ten: 'lat-aba', phaiCo: ['lat'], khongCo: ['chu-de-chu'] },
    { ten: 'sach', phaiCo: [], khongCo: ['chu-de-chu', 'nhay-hien-an', 'lat'] },
  ];
  for (const m of MAU) {
    test(`trang mẫu ${m.ten}: ${m.phaiCo.length ? 'bộ quét báo ' + m.phaiCo.join(', ') : 'không có lỗi, không cảnh báo'}`, async ({ page }, info) => {
      test.skip(info.project.name !== 'laptop', 'tự kiểm bộ quét: một khung là đủ');
      const tep = (await dungMau(info.outputPath('mau'), [m.ten]))[m.ten];
      const loai = new Set(), dong = [];
      let canhBao = 0;
      for (const muc of MUC_NHAN) {
        const r = await quetTrang(page, tep, muc);
        expect(r.loiTrang, 'lỗi JS ở trang mẫu').toEqual([]);
        canhBao += dem(r).canhBao;
        for (const c of r.canh) for (const s of c.trangThai) for (const l of s.loi) { loai.add(l.loai); dong.push(`[${muc}] ${l.loai}: ${l.moTa}`); }
      }
      await info.attach('quet-nhan.txt', { body: dong.join('\n') || 'không có lỗi', contentType: 'text/plain' });
      for (const x of m.phaiCo) expect(loai.has(x), `trang ${m.ten} phải bị bắt lỗi ${x}; bắt được: ${[...loai].join(', ') || 'không'}`).toBe(true);
      for (const x of m.khongCo) expect(loai.has(x), `trang ${m.ten} không được báo ${x}:\n${dong.join('\n')}`).toBe(false);
      if (!m.phaiCo.length) expect(canhBao, 'trang mẫu sạch không được có cảnh báo').toBe(0);
    });
  }
});
