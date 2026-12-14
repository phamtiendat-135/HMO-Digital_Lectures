// Quét tên gọi bị cấm trong mọi tệp được xuất bản lên trang web.
// Quy tắc của Khoa: chỉ dùng "Biển Đông" (tiếng Việt) và "East Vietnam Sea" (tiếng Anh).
// Tên gọi bị cấm được ghép từ từng chữ để chính tệp này không chứa nguyên cụm từ.
//
// Dùng:  node tools/tu-cam.mjs [thư mục]     (mặc định: gốc repo; trong workflow: _site)
// Thoát với mã 1 nếu tìm thấy, kèm tên tệp và đoạn chữ quanh chỗ tìm thấy.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// "South China" đứng riêng cũng bị chặn, nên chặn luôn mọi cụm dài hơn bắt đầu bằng nó.
export const TU_CAM = [
  ['South', 'China'].join(' '),
  ['Biển', 'Nam', 'Trung', 'Hoa'].join(' '),
  ['Nam', 'Trung', 'Hoa'].join(' '),
  ['độ', 'mặn'].join(' '),
];

// Chuẩn hoá trước khi so: giải mã \uXXXX (bundle tiếng Việt viết dấu dạng này), &#...; của HTML,
// NFC, chữ thường, gộp khoảng trắng.
export const chuanHoa = (s) => s
  .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
  .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .normalize('NFC').toLowerCase().replace(/\s+/g, ' ');

const DUOI_CHU = new Set(['.html', '.htm', '.js', '.mjs', '.json', '.css', '.md', '.txt', '.svg', '.xml', '.webmanifest', '']);

// Những tệp được xuất bản, tính từ gốc repo (khớp bước "Gom các tệp được xuất bản" trong pages.yml).
const PHAT_HANH = ['index.html', 'manifest.json', 'video-lien-quan.json', 'animations', 'assets', 'lib/fonts'];

function* duyet(p) {
  if (!fs.existsSync(p)) return;
  const st = fs.statSync(p);
  if (st.isDirectory()) { for (const c of fs.readdirSync(p)) if (c !== 'node_modules' && c !== '.git') yield* duyet(path.join(p, c)); }
  else if (DUOI_CHU.has(path.extname(p).toLowerCase())) yield p;
}

export function quet(cacGoc) {
  const tim = [];
  const tu = TU_CAM.map(chuanHoa);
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
  const thuMuc = process.argv[2];
  const cacGoc = thuMuc ? [path.resolve(thuMuc)] : PHAT_HANH.map((p) => path.join(GOC, p));
  const tim = quet(cacGoc);
  if (tim.length) {
    for (const { tep, doan } of tim) console.error(`✗ ${tep}: …${doan}…`);
    console.error(`Có ${tim.length} chỗ chứa tên gọi bị cấm trong bản phát hành.`);
    process.exit(1);
  }
  console.log('✓ Không có tên gọi bị cấm trong bản phát hành.');
}
