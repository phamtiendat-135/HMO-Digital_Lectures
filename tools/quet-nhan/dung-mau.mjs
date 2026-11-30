// Dựng các trang mẫu tự kiểm của bộ quét nhãn: tests/quet-nhan-mau/<tên>.js + bộ khung thật (lib/) →
// dist-test/quet-nhan-mau/<tên>/index.html (thư mục đã .gitignore). Không ghi gì vào animations/ hay manifest.json.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const THU_MUC_MAU = path.join(GOC, 'tests/quet-nhan-mau');
export const THU_MUC_RA = path.join(GOC, 'dist-test/quet-nhan-mau');

/** Dựng các trang mẫu (mặc định: tất cả) vào thuMucRa; trả về {tên: đường dẫn index.html}. */
export async function dungMau(thuMucRa = THU_MUC_RA, chi = null) {
  const ra = {};
  for (const f of fs.readdirSync(THU_MUC_MAU).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort()) {
    if (chi && !chi.includes(f.replace(/\.js$/, ''))) continue;
    const ten = f.replace(/\.js$/, '');
    const kq = await build({
      stdin: {
        contents: ['lib/fonts/fonts.css', 'lib/khung.css', 'lib/khung.js'].map((p) => `import ${JSON.stringify(path.join(GOC, p))};`).join('\n')
          + `\nimport ${JSON.stringify(path.join(THU_MUC_MAU, f))};\n`,
        resolveDir: GOC, loader: 'js',
      },
      bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, outdir: thuMucRa,
      loader: { '.woff2': 'dataurl' }, logLevel: 'warning',
    });
    const js = kq.outputFiles.find((o) => o.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script');
    const css = (kq.outputFiles.find((o) => o.path.endsWith('.css')) || { text: '' }).text.replace(/<\/style/gi, '<\\/style');
    const nd = { slug: 'quet-nhan-mau-' + ten, ten: 'Trang mẫu ' + ten, canh: [], cauHoi: [], nguon: '' };
    const trang = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">`
      + `<title>Trang mẫu ${ten}</title><style>${css}</style></head><body>`
      + `<script>window.HMO_CONFIG={};window.HMO_NOIDUNG=${JSON.stringify(nd)};</script><script>${js}</script></body></html>\n`;
    const tep = path.join(thuMucRa, ten, 'index.html');
    fs.mkdirSync(path.dirname(tep), { recursive: true });
    fs.writeFileSync(tep, trang);
    ra[ten] = tep;
  }
  return ra;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [ten, tep] of Object.entries(await dungMau())) console.log(`${ten}: ${path.relative(GOC, tep)}`);
}
