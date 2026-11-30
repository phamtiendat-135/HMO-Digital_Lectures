// Bộ quét nhãn chung: kiểm tự động quy tắc đặt nhãn (STANDARDS mục 4) cho mọi animation, không cần animation khai báo nhãn.
//
// Dùng:  npm run quet-nhan                       quét mọi animation trong manifest.json
//        npm run quet-nhan -- <slug> [<slug>…]   quét các slug chỉ định (_mau = bản mẫu trong dist-test/)
//        npm run quet-nhan -- --tep <đường/dẫn.html>   quét một trang bất kỳ (trang mẫu lỗi trong tests/quet-nhan-mau/)
// Tuỳ chọn: --khung laptop,doc,ngang   --muc day-du,toi-gian   --canh <id>[,<id>]   --hop (in hộp chữ từng cảnh)
//           --ra <thư mục>  (mặc định ket-qua-quet-nhan/, đã .gitignore)   --khong-gop (quét lại cả trạng thái cho chữ giống hệt)
//           --toi-da-giay N (cảnh dài hơn N s: quét 4 cửa sổ tổng N s; mặc định quét cả chu kỳ ở trạng thái mặc định)
//           --toi-da-giay-phu N (như trên cho các trạng thái điều khiển khác, mặc định 32)   --toan-bo (cả chu kỳ ở mọi trạng thái)
// Mã thoát: 0 = không có lỗi cứng; 1 = có lỗi cứng (nhãn nhảy/hiện-ẩn dồn, lật A → B → A, chữ đè chữ, lỗi JS); 2 = lỗi chạy.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { KHUNG, MUC_NHAN, quetTrang, dem, vanBan, coWebGL2 } from './quet-nhan/quet.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ts = process.argv.slice(2);
const lay = (ten) => { const i = ts.indexOf(ten); if (i < 0) return null; const v = ts[i + 1]; ts.splice(i, 2); return v; };
const co = (ten) => { const i = ts.indexOf(ten); if (i < 0) return false; ts.splice(i, 1); return true; };
const thuMucRa = path.resolve(GOC, lay('--ra') || 'ket-qua-quet-nhan');
const tepRieng = lay('--tep');
const chonKhung = (lay('--khung') || KHUNG.map((k) => k.ten).join(',')).split(',');
const chonMuc = (lay('--muc') || MUC_NHAN.join(',')).split(',');
const chiCanh = (lay('--canh') || '').split(',').filter(Boolean);
const inHop = co('--hop'), gop = !co('--khong-gop'), toanBo = co('--toan-bo');
// Cảnh dài: trạng thái mặc định quét cả chu kỳ; trạng thái khác quét 4 cửa sổ, tổng 32 s (--toan-bo: quét cả chu kỳ mọi trạng thái)
const toiDaGiay = Number(lay('--toi-da-giay')) || Infinity;
const toiDaGiayPhu = toanBo ? toiDaGiay : Math.min(toiDaGiay, Number(lay('--toi-da-giay-phu')) || 32);

function danhSach() {
  if (tepRieng) {
    const tep = path.resolve(tepRieng);
    return [{ slug: path.basename(tep) === 'index.html' ? path.basename(path.dirname(tep)) : path.basename(tep, '.html'), tep, loai: '2D' }];
  }
  const m = JSON.parse(fs.readFileSync(path.join(GOC, 'manifest.json'), 'utf8')).animations;
  const chon = ts.filter((a) => !a.startsWith('--'));
  const ds = chon.length ? chon : m.map((a) => a.slug);
  return ds.map((slug) => ({
    slug, loai: (m.find((a) => a.slug === slug) || {}).loai || '2D',
    tep: slug === '_mau' ? path.join(GOC, 'dist-test/_mau/index.html') : path.join(GOC, 'animations', slug, 'index.html'),
  }));
}

const batDau = Date.now();
let tongLoi = 0, tongCB = 0;
const tongHop = [];
fs.mkdirSync(thuMucRa, { recursive: true });
const trinhDuyet = await chromium.launch();
try {
  for (const a of danhSach()) {
    if (!fs.existsSync(a.tep)) { console.error(`✗ ${a.slug}: không thấy ${path.relative(GOC, a.tep)} (chạy node tools/build.mjs ${a.slug} trước)`); process.exitCode = 2; continue; }
    const t0 = Date.now();
    // ba khung chạy song song, mỗi khung một context
    const kq = await Promise.all(KHUNG.filter((k) => chonKhung.includes(k.ten)).map(async (k) => {
      const ctx = await trinhDuyet.newContext(k.tuyChon);
      const page = await ctx.newPage();
      const ra = [];
      try {
        for (const muc of chonMuc) ra.push({ khung: k.ten, ...(await quetTrang(page, a.tep, muc, { gop, chiCanh: chiCanh.length ? chiCanh : null, toiDaGiay, toiDaGiayPhu })) });
        if (a.loai === '3D' && !(await coWebGL2(page))) ra.forEach((r) => { r.ghiChu = 'máy không có WebGL2: cảnh 3D chạy bản dự phòng 2D'; });
      } finally { await ctx.close(); }
      return ra;
    }));
    const phang = kq.flat();
    let loi = 0, cb = 0;
    const dong = [`== ${a.slug} ==`];
    for (const r of phang) {
      const d = dem(r); loi += d.loi; cb += d.canhBao;
      dong.push(`[${r.khung} ${r.mucNhan}] ${d.loi} lỗi, ${d.canhBao} cảnh báo${r.ghiChu ? ' — ' + r.ghiChu : ''}`);
      dong.push(vanBan(r, { hop: inHop && r.khung === phang[0].khung }));
    }
    const giay = ((Date.now() - t0) / 1000).toFixed(1);
    dong.push(`${loi ? '✗' : '✓'} ${a.slug}: ${loi} lỗi cứng, ${cb} cảnh báo; ${phang.length} tổ hợp khung × mức nhãn; ${giay} s`);
    const tenTep = a.slug.replace(/[^\w.-]+/g, '_');
    fs.writeFileSync(path.join(thuMucRa, tenTep + '.json'), JSON.stringify({ slug: a.slug, tep: path.relative(GOC, a.tep), ngay: new Date().toISOString(), ketQua: phang }, null, 1));
    fs.writeFileSync(path.join(thuMucRa, tenTep + '.txt'), dong.join('\n') + '\n');
    console.log(dong.join('\n'));
    tongLoi += loi; tongCB += cb;
    tongHop.push(`${loi ? '✗' : '✓'} ${a.slug.padEnd(28)} ${String(loi).padStart(4)} lỗi ${String(cb).padStart(4)} cảnh báo  ${giay} s`);
  }
} finally { await trinhDuyet.close(); }
console.log('\n' + tongHop.join('\n'));
console.log(`Tổng: ${tongLoi} lỗi cứng, ${tongCB} cảnh báo; ${((Date.now() - batDau) / 1000).toFixed(1)} s. Báo cáo: ${path.relative(GOC, thuMucRa) || '.'}/`);
if (tongLoi && !process.exitCode) process.exitCode = 1;
