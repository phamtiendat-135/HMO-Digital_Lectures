// Chụp từng cảnh của một animation ra ảnh PNG mà KHÔNG cần trình duyệt.
// Dùng khi máy không cài được Playwright/Chromium (ví dụ phiên Claude trên đám mây) để tự xem hình trước khi gửi duyệt.
//
// Cài một lần (không ghi vào package.json):   npm i --no-save @napi-rs/canvas
// Dùng:  node tools/xem-canh.mjs <slug> [--nhan day-du|toi-gian|tat] [--moi 1|2|3] [--ra <thư mục>] [--canh <id>] [--giay <t>]
//   --nhan   mức nhãn (mặc định day-du; toi-gian là cách bài hiện trên điện thoại)
//   --moi    số khung mỗi cảnh, rải đều trong cảnh (mặc định 1, ở 60% thời lượng cảnh)
//   --canh   chỉ chụp một cảnh; đi kèm --giay để chụp đúng giây t (cùng nghĩa với t của ve(t, idCanh))
//   --ra     thư mục ảnh (mặc định xem-canh/<slug>/, đã nằm trong .gitignore)
// Ra: <thư mục>/<số>-<id cảnh>[-k].png (1440 × 1080) và tong-hop.png (lưới ảnh nhỏ của mọi cảnh).
//
// Giới hạn: chỉ chụp được bài vẽ bằng <canvas> 2D (ví dụ van-chuyen-ekman, hieu-ung-coriolis, song-than-hut-chim).
// Bài vẽ bằng SVG, Preact hay three.js (3D) thì mở animations/<slug>/index.html trong trình duyệt để xem.
// Đây là ảnh tham khảo để tự soát bố cục, chữ, màu; không thay cho Playwright hay xem trên điện thoại thật.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const thamSo = process.argv.slice(2);
const lay = (ten, macDinh) => { const i = thamSo.indexOf(ten); return i >= 0 ? thamSo[i + 1] : macDinh; };
const slug = thamSo.find((a, i) => !a.startsWith('--') && !(i > 0 && thamSo[i - 1].startsWith('--')));
if (!slug) { console.error('Thiếu slug. Ví dụ: node tools/xem-canh.mjs van-chuyen-ekman'); process.exit(2); }
const mucNhan = lay('--nhan', 'day-du');
const soKhung = Math.max(1, Math.min(6, Number(lay('--moi', 1)) || 1));
const chiCanh = lay('--canh', null);
const giayRieng = lay('--giay', null);
const thuMucRa = path.resolve(lay('--ra', path.join(GOC, 'xem-canh', slug)));

let napi;
try { napi = await import('@napi-rs/canvas'); } catch {
  console.error('Chưa có @napi-rs/canvas. Chạy:  npm i --no-save @napi-rs/canvas   rồi chạy lại lệnh này.');
  process.exit(2);
}
const { createCanvas, GlobalFonts } = napi;
for (const tep of fs.readdirSync(path.join(GOC, 'lib/fonts')).filter((f) => f.endsWith('.woff2'))) GlobalFonts.registerFromPath(path.join(GOC, 'lib/fonts', tep), 'Be Vietnam Pro');

const thuMucSrc = path.join(GOC, 'src', slug);
const entry = ['main.js', 'main.jsx'].map((f) => path.join(thuMucSrc, f)).find((f) => fs.existsSync(f));
if (!entry) { console.error(`Không thấy src/${slug}/main.js`); process.exit(2); }
const noiDung = JSON.parse(fs.readFileSync(path.join(GOC, 'noidung', slug + '.json'), 'utf8'));

// Môi trường giả tối thiểu: window, document.createElement('canvas'), HMO.dangKy.
let dinhNghia = null;
const canvasCuaBai = [];
const taoCanvas = () => {
  const c = createCanvas(300, 150);
  c.style = {}; c.classList = { add() {}, remove() {}, toggle() {} };
  c.addEventListener = () => {}; c.removeEventListener = () => {}; c.setAttribute = () => {}; c.remove = () => {};
  return c;
};
const phanTuGia = () => ({ style: {}, children: [], append(...x) { this.children.push(...x); }, appendChild(x) { this.children.push(x); return x; },
  addEventListener() {}, removeEventListener() {}, setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, remove() {} });
globalThis.window = globalThis;
globalThis.HMO_NOIDUNG = { slug: noiDung.slug, ten: noiDung.ten, canh: noiDung.canh, ...(noiDung.ngonNgu === 'en' ? { ngonNgu: 'en' } : {}) };
globalThis.document = {
  createElement(tag) { if (tag === 'canvas') return taoCanvas(); return phanTuGia(); },
  createElementNS() { throw new Error('Bài này vẽ bằng SVG: mở animations/' + slug + '/index.html trong trình duyệt để xem.'); },
  fonts: undefined, body: phanTuGia(), documentElement: phanTuGia(),
};
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.HMO = new Proxy({ dangKy(d) { dinhNghia = d; } }, { get: (o, k) => (k in o ? o[k] : () => {}) });

const kq = await build({ entryPoints: [entry], bundle: true, write: false, format: 'esm', platform: 'neutral', target: 'es2020',
  jsx: 'automatic', jsxImportSource: 'preact', loader: { '.css': 'empty', '.png': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl', '.glsl': 'text' }, logLevel: 'error' });
const tam = path.join(GOC, 'xem-canh', `.tam-${slug}.mjs`);
fs.mkdirSync(path.dirname(tam), { recursive: true });
fs.writeFileSync(tam, kq.outputFiles[0].text);
try { await import(pathToFileURL(tam).href); } finally { fs.rmSync(tam, { force: true }); }
if (!dinhNghia) { console.error('Bài không gọi HMO.dangKy(...).'); process.exit(1); }
// Bài 3D (T3): không có WebGL2 ở đây nên chụp bản dự phòng 2D, đúng như máy không có WebGL2.
if (dinhNghia.canWebGL2 && dinhNghia.duPhong) { console.log('Bài 3D: chụp bản dự phòng 2D (duPhong).'); dinhNghia = dinhNghia.duPhong; }

const sanKhau = phanTuGia();
sanKhau.append = (...x) => { for (const c of x) if (c && typeof c.getContext === 'function') canvasCuaBai.push(c); };
sanKhau.appendChild = (c) => { sanKhau.append(c); return c; };
sanKhau.prepend = sanKhau.append;
try { dinhNghia.khoiTao(sanKhau, { rong: 1440, cao: 1080, dpr: 1, webgl2: false, giamChuyenDong: false }); }
catch (e) { console.error(String(e.message || e)); process.exit(1); }
if (!canvasCuaBai.length) { console.error('Bài không gắn <canvas> nào vào sân khấu (có thể vẽ bằng SVG/Preact/3D): mở bản build trong trình duyệt để xem.'); process.exit(1); }
if (dinhNghia.datNhan) dinhNghia.datNhan(mucNhan);

fs.mkdirSync(thuMucRa, { recursive: true });
const anh = [];
const chup = (t, id, ten) => {
  dinhNghia.ve(t, id);
  const ra = createCanvas(1440, 1080); const g = ra.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1440, 1080);
  for (const c of canvasCuaBai) g.drawImage(c, 0, 0, 1440, 1080);
  fs.writeFileSync(path.join(thuMucRa, ten), ra.toBuffer('image/png'));
  anh.push({ ra, nhan: `${id}  t = ${t.toFixed(2)}` });
};
dinhNghia.canh.forEach((c, i) => {
  if (chiCanh && c.id !== chiCanh) return;
  const so = String(i + 1).padStart(2, '0');
  const dau = c.lap != null ? 0 : c.batDau, dai = c.lap != null ? c.lap : c.ketThuc - c.batDau;
  if (giayRieng != null) { chup(Number(giayRieng), c.id, `${so}-${c.id}.png`); return; }
  for (let k = 0; k < soKhung; k++) {
    const t = dau + dai * (soKhung === 1 ? 0.6 : (k + 0.5) / soKhung);
    chup(c.lap != null ? t % c.lap : Math.min(t, c.ketThuc - 1e-3), c.id, `${so}-${c.id}${soKhung > 1 ? '-' + (k + 1) : ''}.png`);
  }
});

// Ảnh tổng hợp: 3 cột ảnh nhỏ 480 × 360, có nhãn cảnh và t.
const cot = 3, w = 480, h = 360, dong = Math.ceil(anh.length / cot);
const th = createCanvas(cot * w, dong * (h + 34)); const g = th.getContext('2d');
g.fillStyle = '#0F1E3A'; g.fillRect(0, 0, th.width, th.height);
anh.forEach((a, i) => {
  const x = (i % cot) * w, y = Math.floor(i / cot) * (h + 34);
  g.drawImage(a.ra, x, y + 34, w, h);
  g.fillStyle = '#ffffff'; g.font = '600 20px "Be Vietnam Pro"'; g.fillText(`${i + 1}. ${a.nhan}`, x + 8, y + 24);
});
fs.writeFileSync(path.join(thuMucRa, 'tong-hop.png'), th.toBuffer('image/png'));
console.log(`Đã chụp ${anh.length} ảnh (mức nhãn ${mucNhan}) vào ${path.relative(process.cwd(), thuMucRa) || '.'}/ ; xem tong-hop.png trước.`);
