// Ghép src/<slug>/ + noidung/<slug>.json + lib/ thành animations/<slug>/index.html (một file tự chứa).
// Dùng: node tools/build.mjs [slug…]      build các animation thật (mặc định: tất cả) và ghi manifest.json
//       node tools/build.mjs --test       thêm animation mẫu src/_mau vào dist-test/ để thử bộ khung
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NGUONG = { '2D': 500 * 1024, '3D': 1536 * 1024 };
const thamSo = process.argv.slice(2);
const kemMau = thamSo.includes('--test');
const chon = thamSo.filter((a) => !a.startsWith('--'));
const { TEN_KHO } = await import(pathToFileURL(path.join(GOC, 'lib/ten-kho.js')).href);
const cauHinhGoc = (await import(pathToFileURL(path.join(GOC, 'config.js')).href)).default;

const MUC_TOM_TAT = ['kienThuc', 'kyNang', 'ungDung'];
const timEntry = (thuMuc) => ['main.js', 'main.jsx'].map((f) => path.join(thuMuc, f)).find((f) => fs.existsSync(f));
const anToan = (s) => s.replace(/<\/(script|style)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const html = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function buildMot(slug, thuMucRa, cauHinh = cauHinhGoc) {
  const thuMuc = path.join(GOC, 'src', slug);
  const entry = timEntry(thuMuc);
  if (!entry) throw new Error(`${slug}: thiếu src/${slug}/main.js hoặc main.jsx`);
  const tepND = path.join(GOC, 'noidung', slug + '.json');
  if (!fs.existsSync(tepND)) throw new Error(`${slug}: thiếu noidung/${slug}.json`);
  const nd = JSON.parse(fs.readFileSync(tepND, 'utf8'));
  if (nd.slug !== slug) throw new Error(`${slug}: trường slug trong noidung không khớp`);
  for (const c of nd.canh || []) { // bảng số tuỳ chọn: {cot:[chuỗi], dong:[[ô…]]}, mỗi dòng đủ số cột
    if (c.bang == null) continue;
    const { cot, dong } = c.bang;
    const oHopLe = (x) => typeof x === 'string' || typeof x === 'number';
    if (!Array.isArray(cot) || !cot.length || !cot.every(oHopLe)) throw new Error(`${slug}: cảnh ${c.id}: bang.cot phải là mảng chuỗi không rỗng`);
    if (!Array.isArray(dong) || !dong.every((d) => Array.isArray(d) && d.length === cot.length && d.every(oHopLe))) throw new Error(`${slug}: cảnh ${c.id}: mỗi dòng của bang.dong phải có đúng ${cot.length} ô (chuỗi hoặc số)`);
  }
  if (nd.tomTat != null) { // tóm tắt tuỳ chọn: {kienThuc:[chuỗi], kyNang:[chuỗi], ungDung:[chuỗi]}, mỗi mục 1–4 ý
    for (const k of Object.keys(nd.tomTat)) if (!MUC_TOM_TAT.includes(k)) throw new Error(`${slug}: tomTat chỉ có ${MUC_TOM_TAT.join(', ')} (gặp "${k}")`);
    for (const k of MUC_TOM_TAT) {
      const ds = nd.tomTat[k];
      if (!Array.isArray(ds) || ds.length < 1 || ds.length > 4 || !ds.every((x) => typeof x === 'string' && x.trim()))
        throw new Error(`${slug}: tomTat.${k} phải là mảng 1–4 câu không rỗng`);
    }
  }
  const kq = await build({
    stdin: {
      contents: `import ${JSON.stringify(path.join(GOC, 'lib/fonts/fonts.css'))};\nimport ${JSON.stringify(path.join(GOC, 'lib/khung.css'))};\nimport ${JSON.stringify(path.join(GOC, 'lib/khung.js'))};\nimport ${JSON.stringify(entry)};\n`,
      resolveDir: GOC, loader: 'js',
    },
    bundle: true, minify: true, format: 'iife', target: 'es2020',
    write: false, outdir: path.join(GOC, 'dist-test'), legalComments: 'none',
    loader: { '.woff2': 'dataurl', '.png': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl', '.glsl': 'text' },
    jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'warning',
  });
  const js = kq.outputFiles.find((f) => f.path.endsWith('.js')).text;
  const css = (kq.outputFiles.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const en = nd.ngonNgu === 'en';
  if (nd.ngonNgu != null && !['vi', 'en'].includes(nd.ngonNgu)) throw new Error(`${slug}: ngonNgu phải là "vi" hoặc "en"`);
  const trang = `<!doctype html>
<html lang="${en ? 'en' : 'vi'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0A2E5C">
<title>${html(nd.ten)} — ${html(TEN_KHO[en ? 'en' : 'vi'].ten)}</title>
<meta name="description" content="${html(nd.moTa || nd.ten)}">
<style>${anToan(css)}</style>
</head>
<body>
<noscript>${en ? 'This animation needs JavaScript.' : 'Animation này cần JavaScript.'}</noscript>
<script>window.HMO_CONFIG=${anToan(JSON.stringify(cauHinh))};window.HMO_NOIDUNG=${anToan(JSON.stringify({ slug: nd.slug, ten: nd.ten, canh: nd.canh, cauHoi: nd.cauHoi, nguon: nd.nguon, ...(nd.tomTat ? { tomTat: nd.tomTat } : {}), ...(en ? { ngonNgu: 'en' } : {}) }))};</script>
<script>${anToan(js)}</script>
</body>
</html>
`;
  const ra = path.join(thuMucRa, slug);
  fs.mkdirSync(ra, { recursive: true });
  fs.writeFileSync(path.join(ra, 'index.html'), trang);
  const byte = Buffer.byteLength(trang);
  const loai = nd.loai === '3D' ? '3D' : '2D';
  const dat = byte <= NGUONG[loai];
  console.log(`${dat ? '✓' : '✗'} ${slug.padEnd(26)} ${loai} ${(byte / 1024).toFixed(0).padStart(5)} KB (ngưỡng ${NGUONG[loai] / 1024} KB)`);
  return { nd, byte, loai, dat };
}

const tatCa = fs.readdirSync(path.join(GOC, 'src'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_') && timEntry(path.join(GOC, 'src', d.name))).map((d) => d.name).sort();
const ds = chon.length ? chon : tatCa;
let loi = false;
const muc = [];
for (const slug of ds) {
  const { nd, byte, loai, dat } = await buildMot(slug, path.join(GOC, 'animations'));
  if (!dat) loi = true;
  muc.push({ slug, ten: nd.ten, hocPhan: nd.hocPhan || '', bai: nd.bai || '', moTa: nd.moTa || '', tags: nd.tags || [], loai,
    ngayCapNhat: nd.ngayCapNhat || '', ...(nd.ngonNgu === 'en' ? { ngonNgu: 'en' } : {}), phienBan: nd.phienBan || '1.0.0', dungLuong: byte, giayThumb: nd.giayThumb ?? 0, canhThumb: nd.canhThumb ?? 0, ...(nd.tomTat ? { tomTat: nd.tomTat } : {}) });
}
if (!chon.length) fs.writeFileSync(path.join(GOC, 'manifest.json'), JSON.stringify({ animations: muc }, null, 2) + '\n');
else if (fs.existsSync(path.join(GOC, 'manifest.json'))) { // build lẻ: cập nhật riêng các mục đó
  const m = JSON.parse(fs.readFileSync(path.join(GOC, 'manifest.json'), 'utf8'));
  for (const x of muc) { const i = m.animations.findIndex((a) => a.slug === x.slug); if (i >= 0) m.animations[i] = x; else m.animations.push(x); }
  m.animations.sort((a, b) => a.slug.localeCompare(b.slug));
  fs.writeFileSync(path.join(GOC, 'manifest.json'), JSON.stringify(m, null, 2) + '\n');
}
// Khối bình luận (assets/phan-hoi.js) và trang quản lý (assets/quan-ly.js): dựng riêng một lần cho cả kho,
// bài chỉ tải khi cần (xem lib/phan-hoi/ và docs/HUONG_DAN_BINH_LUAN.md). Cấu hình lấy từ config.js → phanHoi.
for (const [vao, ra] of [['lib/phan-hoi/phan-hoi.js', 'assets/phan-hoi.js'], ['lib/phan-hoi/quan-ly.js', 'assets/quan-ly.js']]) {
  const kqPH = await build({
    entryPoints: [path.join(GOC, vao)], bundle: true, minify: true, format: 'iife', target: 'es2020',
    write: false, legalComments: 'none', loader: { '.css': 'text' }, logLevel: 'warning',
    define: { __PHAN_HOI__: JSON.stringify(cauHinhGoc.phanHoi || {}) },
  });
  const maPH = kqPH.outputFiles[0].text;
  fs.mkdirSync(path.dirname(path.join(GOC, ra)), { recursive: true });
  fs.writeFileSync(path.join(GOC, ra), maPH);
  console.log(`✓ ${ra.padEnd(26)}    ${(Buffer.byteLength(maPH) / 1024).toFixed(0).padStart(5)} KB (tải khi cần)`);
}
// video-lien-quan.json (giảng viên sửa trực tiếp trên GitHub, bài đọc lúc chạy): kiểm cú pháp và link để lỗi lộ ra khi build.
const tepVideo = path.join(GOC, 'video-lien-quan.json');
if (fs.existsSync(tepVideo)) {
  const { tachYouTube } = await import(pathToFileURL(path.join(GOC, 'lib/khung-video.js')).href);
  let du;
  try { du = JSON.parse(fs.readFileSync(tepVideo, 'utf8')); } catch (e) { console.error(`✗ video-lien-quan.json sai cú pháp JSON: ${e.message}`); process.exit(1); }
  const slugCo = new Set(tatCa.map((s) => s.replace(/-en$/, '')));
  let n = 0;
  const kiemDs = (ten, ds) => {
    if (!Array.isArray(ds)) { console.error(`✗ video-lien-quan.json: "${ten}" phải là danh sách […]`); process.exit(1); }
    for (const v of ds) {
      if (!v || !tachYouTube(v.url)) { console.error(`✗ video-lien-quan.json: "${ten}" có link không phải YouTube: ${v && v.url}`); process.exit(1); }
    }
    return ds.length;
  };
  for (const [slug, ds] of Object.entries((du && du.video) || {})) {
    if (!slugCo.has(slug)) console.warn(`! video-lien-quan.json: "${slug}" không phải bài nào trong src/`);
    n += kiemDs(slug, ds);
  }
  console.log(`✓ video-lien-quan.json: ${n} video`);
}
// Bản mẫu dùng URL sổ điểm giả để test gửi điểm bằng route của Playwright.
if (kemMau) await buildMot('_mau', path.join(GOC, 'dist-test'), { ...cauHinhGoc, soDiemUrl: 'https://so-diem.test/exec' });
if (loi) { console.error('Có animation vượt ngưỡng dung lượng.'); process.exit(1); }
