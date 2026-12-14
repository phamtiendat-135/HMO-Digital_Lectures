// Quét tên gọi bị cấm trong mọi tệp được xuất bản lên trang web.
// Quy tắc của Khoa: chỉ dùng "Biển Đông" (tiếng Việt) và "East Vietnam Sea" (tiếng Anh).
// Tên gọi bị cấm được ghép từ từng chữ để chính tệp này không chứa nguyên cụm từ.
//
// Dùng:  node tools/tu-cam.mjs [thư mục]     quét mọi từ cấm trong tệp xuất bản và noidung/ (hoặc trong thư mục chỉ định, như _site)
//        node tools/tu-cam.mjs --toan-bo     quét tên gọi nước ngoài của Biển Đông trong toàn bộ repo
// Thoát với mã 1 nếu tìm thấy, kèm tên tệp và đoạn chữ quanh chỗ tìm thấy.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Cụm đầu tiên (hai chữ) chặn cả khi đứng riêng lẫn mọi cụm dài hơn bắt đầu bằng nó.
export const TEN_GOI_CAM = [
  ['South', 'China'].join(' '),
  ['Biển', 'Nam', 'Trung', 'Hoa'].join(' '),
  ['Nam', 'Trung', 'Hoa'].join(' '),
];
export const TU_CAM = [...TEN_GOI_CAM, ['độ', 'mặn'].join(' ')];

// Chuẩn hoá trước khi so: giải mã \uXXXX (bundle tiếng Việt viết dấu dạng này), &#...; của HTML,
// NFC, chữ thường, gộp khoảng trắng.
export const chuanHoa = (s) => s
  .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
  .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .normalize('NFC').toLowerCase().replace(/\s+/g, ' ');

const DUOI_CHU = new Set(['.html', '.htm', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.json', '.css', '.md', '.txt', '.svg', '.xml', '.yml', '.yaml', '.py', '.m', '.glsl', '.csv', '.webmanifest', '']);

// Những tệp được xuất bản, tính từ gốc repo (khớp bước "Gom các tệp được xuất bản" trong pages.yml).
const PHAT_HANH = ['index.html', 'manifest.json', 'video-lien-quan.json', 'animations', 'assets', 'lib/fonts', 'noidung', 'quan-ly', 'quyen-rieng-tu'];

function* duyet(p) {
  if (!fs.existsSync(p)) return;
  const st = fs.statSync(p);
  if (st.isDirectory()) { for (const c of fs.readdirSync(p)) if (!['node_modules', '.git', 'dist-test', 'test-results', 'playwright-report', '_site'].includes(c)) yield* duyet(path.join(p, c)); }
  else if (DUOI_CHU.has(path.extname(p).toLowerCase())) yield p;
}

export function quet(cacGoc, danhSachTu = TU_CAM) {
  const tim = [];
  const tu = danhSachTu.map(chuanHoa);
  for (const g of cacGoc) for (const tep of duyet(g)) {
    const chu = chuanHoa(fs.readFileSync(tep, 'utf8'));
    for (const t of tu) {
      let i = chu.indexOf(t);
      while (i >= 0) { tim.push({ tep: path.relative(process.cwd(), tep), doan: chu.slice(Math.max(0, i - 40), i + t.length + 40) }); i = chu.indexOf(t, i + 1); }
    }
  }
  return tim;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const thamSo = process.argv[2];
  const toanBo = thamSo === '--toan-bo';
  const cacGoc = toanBo ? [GOC] : thamSo ? [path.resolve(thamSo)] : PHAT_HANH.map((p) => path.join(GOC, p));
  const tim = quet(cacGoc, toanBo ? TEN_GOI_CAM : TU_CAM);
  if (tim.length) {
    for (const { tep, doan } of tim) console.error(`✗ ${tep}: …${doan}…`);
    console.error(`Có ${tim.length} chỗ chứa tên gọi bị cấm${toanBo ? " trong repo" : " trong bản phát hành"}.`);
    process.exit(1);
  }
  console.log(toanBo ? '✓ Không có tên gọi nước ngoài của Biển Đông trong toàn bộ repo.' : '✓ Không có tên gọi bị cấm trong bản phát hành.');
}
