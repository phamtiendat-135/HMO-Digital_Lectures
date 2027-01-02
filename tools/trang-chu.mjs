// Sinh trang chủ kho (index.html ở gốc repo) từ dữ liệu sẵn có, không gõ tay danh sách bài:
//   - manifest.json         các bài đã build (tên, mô tả, học phần, bài, 2D/3D, dung lượng)
//   - specs/<slug>.md       các bài đã có spec nhưng chưa có bản phát hành → thẻ "Sắp có" (tên lấy từ dòng tiêu đề spec);
//                           bảng tra cứu đặt trong specs/ thì khai ở KHONG_PHAI_BAI để không thành thẻ
//   Bộ lọc học phần tự hiện khi manifest có từ 2 học phần khác nhau trở lên (trường hocPhan trong noidung/<slug>.json).
//   - tên kho, người phát triển, chủ bản quyền, logo đầu trang: lib/ten-kho.js
//   - audit/STATUS.md       bài đã build nhưng chưa approved/published → nhãn "Bản thử"
//   - ảnh bìa               assets/thumb-ai/<slug>.webp (bài -en dùng ảnh bản tiếng Việt), nếu không có thì animations/<slug>/thumb.webp, nếu không có nữa thì hình vẽ giữ chỗ
//   - ngôn ngữ              trường ngonNgu trong manifest ('en' cho bản tiếng Anh, mặc định 'vi'). Nút Tiếng Việt / English ở đầu trang
//                           chỉ hiện các bài cùng ngôn ngữ; ?lang=en mở thẳng bản tiếng Anh; lựa chọn được nhớ trong localStorage;
//                           lần đầu vào, máy không cài tiếng Việt (navigator.languages) thì mở English.
// Dùng: node tools/trang-chu.mjs                      ghi index.html
//       node tools/trang-chu.mjs --ra <tệp> --xem-truoc  ghi ra tệp khác, thêm dòng báo "bản xem trước" (dùng khi gửi bản xem thử)
// Trang chủ tự chứa (dữ liệu nhúng sẵn), mở được bằng file:// và trên GitHub Pages. Font lấy từ lib/fonts/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEN_KHO, NAM_BAN_QUYEN, LOGO } from '../lib/ten-kho.js';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const thamSo = process.argv.slice(2);
const iRa = thamSo.indexOf('--ra');
const tepRa = iRa >= 0 ? path.resolve(thamSo[iRa + 1]) : path.join(GOC, 'index.html');
const xemTruoc = thamSo.includes('--xem-truoc');

const docJson = (p) => JSON.parse(fs.readFileSync(path.join(GOC, p), 'utf8'));
const coTep = (p) => fs.existsSync(path.join(GOC, p));

// Chủ đề suy từ tags và tên bài (cả bản tiếng Anh); thứ tự quy tắc là thứ tự ưu tiên (sóng thần trước sóng).
const QUY_TAC = [
  ['Sóng thần', /sóng thần|tsunami/],
  ['Ánh sáng trong biển', /ánh sáng trong biển|light in the sea/],
  ['Âm học biển', /âm học|sofar|tốc độ âm|acoustic|speed of sound/],
  ['Hoàn lưu', /coriolis|hoàn lưu|circulation/],
  ['Bão', /bão|xoáy thuận|cyclone|typhoon/],
  ['Thủy triều', /triều|tide/i],
  ['Sóng biển', /sóng|wave/],
  ['Tính chất nước biển', /độ muối|mật độ nước biển|salinity|seawater/],
];
const THU_TU_CHU_DE = ['Sóng biển', 'Thủy triều', 'Sóng thần', 'Âm học biển', 'Ánh sáng trong biển', 'Hoàn lưu', 'Tính chất nước biển', 'Bão', 'Khác'];
const suyChuDe = (chu) => (QUY_TAC.find(([, re]) => re.test(chu.toLowerCase())) || ['Khác'])[0];

// Ảnh bìa minh họa (assets/thumb-ai) dùng trước; bài tiếng Anh (-en) dùng chung ảnh của bản tiếng Việt.
const anhBia = (slug) => {
  const goc = slug.replace(/-en$/, '');
  return [`assets/thumb-ai/${slug}.webp`, `assets/thumb-ai/${goc}.webp`, `animations/${slug}/thumb.webp`, `animations/${goc}/thumb.webp`].find(coTep) || '';
};

// Trạng thái từ audit/STATUS.md: bài đã build nhưng chưa approved/published hiện nhãn "Bản thử".
const trangThai = {};
if (coTep('audit/STATUS.md')) for (const d of fs.readFileSync(path.join(GOC, 'audit/STATUS.md'), 'utf8').split('\n')) {
  const m = d.match(/^\|\s*`([^`]+)`\s*\|[^|]*\|\s*([a-z-]+)\s*\|/);
  if (m) trangThai[m[1]] = m[2];
}
const manifest = coTep('manifest.json') ? docJson('manifest.json').animations : [];
const bai = [];
for (const m of manifest) {
  if (!coTep(`animations/${m.slug}/index.html`)) continue;
  bai.push({
    slug: m.slug, ngonNgu: m.ngonNgu === 'en' ? 'en' : 'vi', ten: m.ten, moTa: m.moTa, hocPhan: m.hocPhan, bai: m.bai, loai: m.loai, dungLuong: m.dungLuong,
    tags: m.tags, tomTat: m.tomTat || null, chuDe: suyChuDe([...m.tags, m.ten].join(' ')), anh: anhBia(m.slug), coSan: true, banThu: !['approved', 'published'].includes(trangThai[m.slug]),
    link: `animations/${m.slug}/index.html`,
  });
}
// Tệp trong specs/ là bảng tra cứu, không phải bài giảng: không lên trang chủ.
const KHONG_PHAI_BAI = new Set(['toa-do-dao']);
const daCo = new Set(bai.map((b) => b.slug));
for (const f of fs.readdirSync(path.join(GOC, 'specs')).filter((f) => f.endsWith('.md')).sort()) {
  const slug = f.slice(0, -3);
  if (daCo.has(slug) || KHONG_PHAI_BAI.has(slug)) continue;
  const dau = fs.readFileSync(path.join(GOC, 'specs', f), 'utf8').split('\n').find((d) => d.startsWith('# ')) || '';
  const ten = dau.replace(/^#\s+/, '').replace(new RegExp(`^${slug}\\s*[—–-]\\s*`), '').trim() || slug;
  bai.push({ slug, ngonNgu: 'vi', ten, moTa: '', hocPhan: '', bai: '', loai: '', dungLuong: 0, tags: [], chuDe: suyChuDe(ten), anh: anhBia(slug), coSan: false, link: '' });
}
bai.sort((a, b) => (b.coSan - a.coSan) || (THU_TU_CHU_DE.indexOf(a.chuDe) - THU_TU_CHU_DE.indexOf(b.chuDe)) || a.ten.localeCompare(b.ten, 'vi'));

const anToan = (s) => s.replace(/<\/(script|style)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const soCoSan = bai.filter((b) => b.coSan).length;
// Dòng trên cùng (h1) và dòng bản quyền, viết một lần cho cả bản dựng sẵn lẫn lúc đổi ngôn ngữ.
// Gạch nối nằm trong lề trái của cụm thứ hai: đủ chỗ một hàng thì hiện, xuống hàng thì lề đó ra ngoài mép h1 và bị cắt (CSS .hang).
const dongDau = (nn) => `<span class="hang"><span>${TEN_KHO[nn].ten}</span> <span><span class="gach">-</span> <span class="pt">${TEN_KHO[nn].phatTrien}</span></span></span>`;
const LIEN_KET_CC = '<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="license noopener" target="_blank">CC BY-NC-SA 4.0</a>';
const banQuyen = {
  vi: `© ${NAM_BAN_QUYEN} ${TEN_KHO.vi.chuBanQuyen}. Nội dung bài giảng phát hành theo giấy phép ${LIEN_KET_CC}. Video nhúng thuộc bản quyền của kênh gốc.`,
  en: `© ${NAM_BAN_QUYEN} ${TEN_KHO.en.chuBanQuyen}. Lesson content is released under the ${LIEN_KET_CC} license. Embedded videos remain the property of their original channels.`,
};
// Hàng logo + tên đơn vị dưới dòng trên cùng: chỉ có khi lib/ten-kho.js khai LOGO.tep hoặc donVi.
const hangDonVi = [
  LOGO.tep && coTep(LOGO.tep) ? `<img class="logo" src="${LOGO.tep}" width="${LOGO.rong}" height="${LOGO.cao}" alt="${LOGO.moTa}">` : '',
  TEN_KHO.vi.donVi ? `<p class="khoa" data-th="khoa">${TEN_KHO.vi.donVi}</p>` : '',
].join('');

const trang = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0A2E5C">
<title>${TEN_KHO.vi.ten}</title>
<meta name="claude:search" content="Trang chủ kho bài giảng số dạng animation tương tác về hải dương học. Sinh viên tìm bài theo tên, lọc theo chủ đề như sóng biển, thủy triều, sóng thần, âm học biển, bão, rồi bấm thẻ để mở animation. Dải tiêu đề xanh navy có sọc cam và đường sóng, lưới thẻ có ảnh bìa, dung lượng và nhãn Sắp có. Giống một thư viện bài giảng hoặc gallery học liệu.">
<meta name="description" content="Animation tương tác cho các học phần hải dương học. ${TEN_KHO.vi.phatTrien}.">
<link rel="stylesheet" href="lib/fonts/fonts.css">
<style>
:root{color-scheme:light dark;--navy:#0A2E5C;--ocean:#1B4E8F;--sky:#60C0F0;--cam:#F07800;
--bg:light-dark(#fff,#0F1E3A);--ink:light-dark(#0F1E3A,#EAF2FB);--phu:light-dark(#546E8F,#A9BCD3);--vien:light-dark(#D3DDE9,#2A3F63);
--nhan:light-dark(#1B4E8F,#8FD3F5);--o:light-dark(#F1F5FA,#162A4C)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Be Vietnam Pro","Segoe UI",Arial,sans-serif;overflow-x:clip}
a{color:inherit}
:focus-visible{outline:3px solid var(--cam);outline-offset:2px}
.khung{max-width:1240px;margin:0 auto;padding:0 clamp(16px,4vw,32px)}
header{background:var(--navy);color:#fff;border-top:6px solid var(--cam);position:relative;overflow:hidden}
header .khung{position:relative;padding-top:clamp(28px,6vw,56px);padding-bottom:clamp(72px,11vw,120px)}
.dau{display:flex;align-items:center;gap:14px;margin:0 0 18px;flex-wrap:wrap}
.nn{margin-left:auto;display:flex;border:1px solid #5C86BD;border-radius:22px;overflow:hidden;flex:none}
.nn button{font:inherit;font-size:15px;min-height:44px;padding:0 14px;border:0;background:transparent;color:#E3EEF9;cursor:pointer}
.nn button[aria-pressed=true]{background:#fff;color:#0A2E5C;font-weight:600}
.ban{position:relative;z-index:1;font-size:14px;font-weight:600;color:var(--nhan)}
.them{margin:0 0 40px;padding:16px 20px;border-radius:10px;background:var(--o);color:var(--phu);display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}
.them[hidden]{display:none}
.them button{font:inherit;font-size:15px;min-height:44px;padding:0 16px;border-radius:22px;border:1px solid var(--vien);background:var(--bg);color:var(--ink);cursor:pointer}
.logo{height:clamp(64px,9vw,88px);width:auto;display:block;flex:none}
.khoa{margin:0;font-size:14px;line-height:1.4;color:#BFDFF5;max-width:46ch}
h1{margin:0;flex:1 1 288px;font-size:clamp(18px,5.7vw,34px);line-height:1.25;font-weight:700;letter-spacing:-.01em}
h1{overflow:hidden;overflow-x:clip;overflow-y:visible}
h1 .hang{display:flex;flex-wrap:wrap;margin-left:-1.05em}
h1 .hang>span{position:relative;padding-left:1.05em;text-wrap:balance}
h1 .gach{position:absolute;left:.25em;top:0}
h1 .pt{font-size:max(16px,.58em);font-weight:400;letter-spacing:0;color:#E3EEF9}
@media(max-width:999px){h1{flex-basis:100%}}
.dan{margin:12px 0 0;max-width:52ch;font-size:17px;color:#E3EEF9}
.dem{margin:6px 0 0;font-size:15px;color:#BFDFF5}
.tim{margin-top:22px;max-width:560px;position:relative}
.tim input{width:100%;height:52px;border-radius:10px;border:2px solid transparent;padding:0 16px 0 46px;font:inherit;font-size:16px;color:#0F1E3A;background:#fff}
.tim input:focus{border-color:var(--cam);outline:none}
.tim svg{position:absolute;left:15px;top:15px;width:22px;height:22px;stroke:#546E8F}
.song{position:absolute;left:0;right:0;bottom:-1px;width:100%;height:clamp(56px,9vw,96px);display:block}
.loc{display:flex;flex-wrap:wrap;gap:8px;padding:20px 0 4px}
.loc button{font:inherit;font-size:15px;min-height:44px;padding:0 16px;border-radius:22px;border:1px solid var(--vien);background:var(--bg);color:var(--ink);cursor:pointer}
.loc button[aria-pressed=true]{background:var(--ocean);border-color:var(--ocean);color:#fff}
.loc button span{opacity:.75;margin-left:4px}
.luoi{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,272px),1fr));gap:28px 22px;padding:18px 0 40px}
.the{position:relative;display:flex;flex-direction:column}
.anh{aspect-ratio:4/3;border-radius:10px;overflow:hidden;background:var(--navy);position:relative}
.anh img,.anh svg{width:100%;height:100%;object-fit:cover;display:block}
.the h2{margin:12px 0 4px;font-size:19px;line-height:1.3;font-weight:600}
.the h2 a{text-decoration:none}
.the h2 a::after{content:"";position:absolute;inset:0;border-radius:10px}
.the:hover h2 a{text-decoration:underline;text-decoration-color:var(--cam);text-underline-offset:4px}
.the:hover .anh img{transform:scale(1.03)}
.anh img{transition:transform .3s}
.cd{font-size:14px;color:var(--nhan);font-weight:600}
.mt{margin:0;font-size:15px;color:var(--phu)}
.tt{margin:auto 0 0;padding-top:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px;color:var(--phu)}
.chep{position:relative;z-index:1;font:inherit;font-size:14px;min-height:44px;padding:0 12px;border-radius:8px;border:1px solid var(--vien);background:var(--bg);color:var(--ink);cursor:pointer}
.sap .anh{filter:saturate(.35) brightness(.8)}
.sap h2{color:var(--phu)}
.thu{position:absolute;left:10px;top:10px;background:#60C0F0;color:#0F1E3A;font-size:13px;font-weight:700;padding:3px 10px;border-radius:14px}
.huy{position:absolute;left:10px;top:10px;background:var(--cam);color:#0F1E3A;font-size:13px;font-weight:700;padding:3px 10px;border-radius:14px}
.rong{padding:24px;border-radius:10px;background:var(--o);color:var(--phu)}
.meo{background:var(--o)}
.meo .khung{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px 32px;padding-top:24px;padding-bottom:24px;font-size:15px;color:var(--phu)}
.meo b{color:var(--ink);font-weight:600;display:block}
footer .khung{padding-top:20px;padding-bottom:32px;font-size:14px;color:var(--phu)}
footer p{margin:0}
footer .bq{font-size:13px;line-height:1.45}
footer .bq a{color:var(--nhan)}
.hoc{position:relative;z-index:1;margin:8px 0 0;font-size:15px;color:var(--phu)}
.hoc summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600;color:var(--nhan)}
.hoc b{display:block;margin:6px 0 2px;color:var(--ink);font-weight:600}
.hoc ul{margin:0;padding-left:20px}
.gioi{padding:24px 0 8px}
.gioi h2{margin:0 0 8px;font-size:clamp(24px,3.5vw,30px);line-height:1.2}
.gioi>p{margin:0 0 20px;max-width:70ch;font-size:17px}
.ba{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:16px 28px}
.ba h3,.gioi .cdh{margin:0 0 6px;font-size:18px;color:var(--nhan)}
.ba ul{margin:0;padding-left:20px;color:var(--phu)}
.ba li{margin:0 0 4px}
.cds{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:10px 22px}
.cds button{font:inherit;text-align:left;width:100%;min-height:44px;padding:10px 14px;border-radius:10px;border:1px solid var(--vien);background:var(--o);color:var(--phu);cursor:pointer}
.cds button b{display:block;color:var(--ink);font-weight:600}
.cds button:hover b{text-decoration:underline;text-decoration-color:var(--cam);text-underline-offset:4px}
.bao{background:#FFF1E0;color:#5A2E00;font-size:14px;padding:8px 16px;text-align:center}
@media(prefers-reduced-motion:reduce){.anh img{transition:none}.the:hover .anh img{transform:none}}
</style>
</head>
<body>
${xemTruoc ? '<div class="bao">Bản xem trước. Ảnh bìa là ảnh minh họa chưa duyệt.</div>\n' : ''}<header>
<div class="khung">
<div class="dau"><h1 data-th="h1">${dongDau('vi')}</h1>
<div class="nn" id="nn" role="group" aria-label="Ngôn ngữ / Language"><button type="button" lang="vi" data-nn="vi" aria-pressed="true">Tiếng Việt</button><button type="button" lang="en" data-nn="en" aria-pressed="false">English</button></div></div>
${hangDonVi ? `<div class="dau">${hangDonVi}</div>\n` : ''}<p class="dan" data-t="dan">Animation tương tác cho các học phần hải dương học. Chọn một bài để xem ngay trên điện thoại hoặc máy tính.</p>
<p class="dem" id="dem"></p>
<div class="tim"><svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>
<input id="q" type="search" data-p="q" placeholder="Tìm bài, ví dụ: song than, thuy trieu" aria-label="Tìm bài giảng" autocomplete="off"></div>
</div>
<svg class="song" viewBox="0 0 1440 96" preserveAspectRatio="none" aria-hidden="true">
<path d="M0 46 C120 26 240 26 360 46 S600 66 720 46 960 26 1080 46 1320 66 1440 46 V96 H0Z" fill="#1B4E8F"/>
<path d="M0 62 C120 46 240 46 360 62 S600 78 720 62 960 46 1080 62 1320 78 1440 62" fill="none" stroke="#60C0F0" stroke-width="3"/>
<path d="M0 74 C120 60 240 60 360 74 S600 88 720 74 960 60 1080 74 1320 88 1440 74 V96 H0Z" fill="var(--bg)"/>
</svg>
</header>
<main class="khung">
<section class="gioi" id="gioi" aria-labelledby="gioih">
<h2 id="gioih" data-t="gioiH">Giới thiệu kho học liệu</h2>
<p data-t="gioiDan"></p>
<div class="ba">
<div><h3 data-t="hocH"></h3><ul id="hocL"></ul></div>
<div><h3 data-t="coH"></h3><ul id="coL"></ul></div>
<div><h3 data-t="dungH"></h3><ul id="dungL"></ul></div>
</div>
<h3 class="cdh" data-t="cdH" style="margin-top:24px"></h3>
<ul class="cds" id="cds"></ul>
</section>
<div class="loc" id="loc" role="group" aria-label="Lọc theo chủ đề"></div>
<div class="loc" id="lochp" role="group" aria-label="Lọc theo học phần" hidden></div>
<div class="luoi" id="luoi" aria-live="polite"></div>
<div class="them" id="them" hidden></div>
</main>
<section class="meo" aria-label="Mẹo xem">
<div class="khung">
<p data-th="m1"><b>Xoay ngang điện thoại</b>Hình và nhãn to hơn khi xem ngang. Màn dọc có thêm khung giải thích từng cảnh.</p>
<p data-th="m2"><b>Dung lượng trên mỗi thẻ</b>Là lượng dữ liệu cần tải một lần. Mở xong, bài chạy không cần mạng.</p>
<p data-th="m3"><b>Trên máy chiếu</b>Phím Space để phát hoặc dừng, mũi tên trái phải để đổi cảnh, F để toàn màn hình.</p>
</div>
</section>
<footer><div class="khung"><p class="bq" data-th="bq">${banQuyen.vi}</p></div></footer>
<script>
{
const BAI=${anToan(JSON.stringify(bai))};
const CHU_DE=${JSON.stringify(THU_TU_CHU_DE)};
const $=(s)=>document.querySelector(s);
const esc=(s)=>String(s).replace(/[&<>"']/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bo=(s)=>String(s).normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
const T={
vi:{lang:'vi',title:${JSON.stringify(TEN_KHO.vi.ten)},h1:${JSON.stringify(dongDau('vi'))},khoa:${JSON.stringify(TEN_KHO.vi.donVi)},dan:'Animation tương tác cho các học phần hải dương học. Chọn một bài để xem ngay trên điện thoại hoặc máy tính.',
q:'Tìm bài, ví dụ: song than, thuy trieu',qa:'Tìm bài giảng',tatCa:'Tất cả',moiHp:'Mọi học phần',locCd:'Lọc theo chủ đề',locHp:'Lọc theo học phần',
san:(n)=>n+' bài sẵn sàng',sap:(n)=>', '+n+' bài sắp có',rong:'Không có bài nào khớp. Thử từ khác hoặc chọn Tất cả.',
sapCo:'Sắp có',sapMt:'Bài đang được hoàn thiện.',banThu:'Bản thử',banThuMt:'Bản thử: nội dung đang được nghiệm thu, có thể còn chỉnh sửa.',
chep:'Sao chép link',daChep:'Đã sao chép',khongChep:'Không sao chép được',ban:'Xem bản tiếng Anh',them:null,
m1:'<b>Xoay ngang điện thoại</b>Hình và nhãn to hơn khi xem ngang. Màn dọc có thêm khung giải thích từng cảnh.',
m2:'<b>Dung lượng trên mỗi thẻ</b>Là lượng dữ liệu cần tải một lần. Mở xong, bài chạy không cần mạng.',
m3:'<b>Trên máy chiếu</b>Phím Space để phát hoặc dừng, mũi tên trái phải để đổi cảnh, F để toàn màn hình.',
bq:${JSON.stringify(banQuyen.vi)},dau:',',
hocDuoc:'Tóm tắt bài',kt:'Kiến thức',kn:'Kỹ năng',ud:'Ứng dụng',
gioiH:'Giới thiệu kho học liệu',
gioiDan:'Kho gồm các bài giảng dạng animation tương tác dành cho sinh viên. Mỗi bài mô phỏng một quá trình biển dựa trên số liệu và công thức có nguồn dẫn.',
hocH:'Mục tiêu',hocL:['Hiểu cơ chế vật lý của các quá trình biển.','Tính các đại lượng chính bằng công thức trong bài.','Liên hệ kiến thức với các hiện tượng ở biển Việt Nam.'],
coH:'Cấu trúc bài',coL:['Chuỗi cảnh ngắn theo trình tự, mỗi cảnh có phần giải thích.','Mục tiêu bài học: kiến thức, kỹ năng, ứng dụng.','Câu hỏi tự kiểm tra có đáp án, nguồn số liệu và video về hiện tượng ngoài thực tế (nếu có).'],
dungH:'Cách sử dụng',dungL:['Tự học: xem lần lượt từng cảnh, đọc phần giải thích, làm câu hỏi tự kiểm tra.','Trên lớp: giảng viên dùng chế độ Trình chiếu.','Bài chạy trực tiếp trên trình duyệt, không cần cài đặt.'],
cdH:'Chủ đề',soBai:(n)=>n+' bài',sapCd:'Sắp có',
cdMoTa:{'Sóng biển':'Quỹ đạo hạt nước, sóng vào bờ, biến dạng, vỡ và khúc xạ.','Thủy triều':'Lực tạo triều, triều cường, triều kém và các chu kỳ triều nhiều năm.','Sóng thần':'Nguồn phát sinh, tốc độ lan truyền và sự tăng độ cao của sóng thần khi vào bờ.','Âm học biển':'Tốc độ âm trong nước biển và kênh âm SOFAR.','Ánh sáng trong biển':'Ánh sáng theo độ sâu, các vùng sáng và màu của nước biển.','Hoàn lưu':'Lực Coriolis và hoàn lưu khí quyển, đại dương.','Tính chất nước biển':'Nhiệt độ, độ muối, mật độ và sự phân tầng của nước biển.','Bão':'Sự hình thành, phát triển của bão và nước dâng do bão.','Khác':''},
cd:{}},
en:{lang:'en',title:${JSON.stringify(TEN_KHO.en.ten)},h1:${JSON.stringify(dongDau('en'))},khoa:${JSON.stringify(TEN_KHO.en.donVi)},dan:'Interactive animations for oceanography courses. Pick a lesson to open it on your phone or computer.',
q:'Search lessons, e.g. tides',qa:'Search lessons',tatCa:'All',moiHp:'All courses',locCd:'Filter by topic',locHp:'Filter by course',
san:(n)=>n+(n===1?' lesson':' lessons')+' in English',sap:()=>'',rong:'No lessons match. Try another word or choose All.',
sapCo:'Coming soon',sapMt:'This lesson is being finished.',banThu:'Preview',banThuMt:'Preview: the content is still being reviewed and may change.',
chep:'Copy link',daChep:'Copied',khongChep:'Could not copy',ban:'Vietnamese version',
them:(n)=>n+(n===1?' more lesson is':' more lessons are')+' available in Vietnamese only.',themNut:'Show Vietnamese lessons',
m1:'<b>Turn your phone sideways</b>Figures and labels are larger in landscape. Portrait view adds a text panel for each scene.',
m2:'<b>Size on each card</b>The amount of data to download once. After it opens, the lesson runs without a connection.',
m3:'<b>On a projector</b>Space plays or pauses, the left and right arrows change scene, F goes full screen.',
bq:${JSON.stringify(banQuyen.en)},dau:'.',
hocDuoc:'Overview',kt:'Knowledge',kn:'Skills',ud:'Applications',
gioiH:'About the library',
gioiDan:'The library is a collection of interactive animated lessons for students. Each lesson simulates an ocean process using sourced data and formulas.',
hocH:'Objectives',hocL:['Understand the physical mechanisms of ocean processes.','Calculate the key quantities with the formulas in each lesson.','Relate the concepts to processes observed in the seas of Vietnam.'],
coH:'Lesson structure',coL:['A sequence of short scenes, each with an explanation.','Learning goals: knowledge, skills and applications.','Self-check questions with answers, data sources and videos of the real phenomenon (where available).'],
dungH:'How to use',dungL:['Self-study: view the scenes in order, read the explanations and answer the self-check questions.','In class: lecturers use Presentation mode.','Lessons run directly in a web browser; no installation is needed.'],
cdH:'Topics',soBai:(n)=>n+(n===1?' lesson':' lessons'),sapCd:'Coming soon',
cdMoTa:{'Sóng biển':'Water particle orbits, waves approaching the shore, shoaling, breaking and refraction.','Thủy triều':'The tide-generating force, spring and neap tides, and multi-year tidal cycles.','Sóng thần':'Tsunami generation, propagation speed and amplification near the coast.','Âm học biển':'The speed of sound in seawater and the SOFAR sound channel.','Ánh sáng trong biển':'How light fades with depth, the light zones and the colour of the sea.','Hoàn lưu':'The Coriolis force and the circulation of the atmosphere and ocean.','Tính chất nước biển':'Temperature, salinity, density and the layering of seawater.','Bão':'Formation and development of tropical cyclones, and storm surge.','Khác':''},
cd:{'Sóng biển':'Ocean waves','Thủy triều':'Tides','Sóng thần':'Tsunamis','Âm học biển':'Ocean acoustics','Ánh sáng trong biển':'Light in the sea','Hoàn lưu':'Circulation','Tính chất nước biển':'Seawater properties','Bão':'Tropical cyclones','Khác':'Other'}}};
const docNn=()=>{try{const u=new URLSearchParams(location.search).get('lang');if(u==='en'||u==='vi')return u;const l=localStorage.getItem('hmo-ngon-ngu');if(l==='en'||l==='vi')return l;}catch{}
// Chưa có link hay lựa chọn đã lưu: máy không cài tiếng Việt ở vị trí nào thì mở English, còn lại mở Tiếng Việt.
const ds=((navigator.languages&&navigator.languages.length)?[...navigator.languages]:[navigator.language]).filter(Boolean);
return ds.length&&!ds.some((x)=>/^vi(-|$)/i.test(x))?'en':'vi';};
let nn=docNn(),t=T[nn];
const tenCd=(c)=>t.cd[c]||c;
const kb=(b)=>b>=1048576?(b/1048576).toFixed(1).replace('.',t.dau)+' MB':Math.round(b/1024)+' KB';
const SLUG=new Set(BAI.map((b)=>b.slug));
const banKia=(b)=>b.ngonNgu==='en'?b.slug.replace(/-en$/,''):b.slug+'-en';
const VE={
'Sóng biển':'<path d="M0 170 C50 140 100 140 150 170 S250 200 300 170 400 140 400 140" fill="none" stroke="#60C0F0" stroke-width="6"/><path d="M0 200 C50 180 100 180 150 200 S250 220 300 200 400 180 400 180" fill="none" stroke="#1B4E8F" stroke-width="6"/>',
'Thủy triều':'<circle cx="170" cy="150" r="60" fill="#1B4E8F"/><ellipse cx="170" cy="150" rx="105" ry="68" fill="none" stroke="#60C0F0" stroke-width="5"/><circle cx="335" cy="150" r="16" fill="#D3DDE9"/>',
'Sóng thần':'<path d="M0 200 H140 C180 200 190 120 230 120 S280 200 320 200 H400" fill="none" stroke="#60C0F0" stroke-width="6"/><path d="M0 250 L250 250 L400 205" fill="none" stroke="#1B4E8F" stroke-width="6"/>',
'Âm học biển':'<path d="M0 150 C60 110 120 110 200 150 S340 190 400 150" fill="none" stroke="#60C0F0" stroke-width="5"/><path d="M0 150 H400" stroke="#1B4E8F" stroke-width="4" stroke-dasharray="10 10"/>',
'Ánh sáng trong biển':'<path d="M0 84 H400" stroke="#60C0F0" stroke-width="5"/><g stroke="#F9C86A" stroke-linecap="round"><path d="M70 84 L46 170 M170 84 L146 170 M270 84 L246 170 M370 84 L346 170" stroke-width="9" opacity=".95"/><path d="M46 170 L26 240 M146 170 L126 240 M246 170 L226 240 M346 170 L326 240" stroke-width="6" opacity=".45"/><path d="M126 240 L112 288 M226 240 L212 288 M326 240 L312 288" stroke-width="3" opacity=".2"/></g>',
'Hoàn lưu':'<circle cx="200" cy="150" r="95" fill="#1B4E8F"/><path d="M130 95 Q200 80 255 120 M270 205 Q200 220 145 180" fill="none" stroke="#60C0F0" stroke-width="7" stroke-linecap="round"/>',
'Bão':'<path d="M200 150 m-80 0 a80 80 0 1 1 80 80 M200 150 m-40 0 a40 40 0 1 1 40 40" fill="none" stroke="#60C0F0" stroke-width="7" stroke-linecap="round"/>',
'Tính chất nước biển':'<path d="M0 110 H400 M0 190 H400" stroke="#1B4E8F" stroke-width="6"/><path d="M290 40 V105 C290 150 150 130 130 260" fill="none" stroke="#60C0F0" stroke-width="7" stroke-linecap="round"/>',
'Khác':'<path d="M0 170 C100 140 300 200 400 170" fill="none" stroke="#60C0F0" stroke-width="6"/>'};
const hinh=(b)=>b.anh?'<img src="'+esc(b.anh)+'" alt="" loading="lazy" decoding="async" width="800" height="600">'
:'<svg viewBox="0 0 400 300" aria-hidden="true"><rect width="400" height="300" fill="#0A2E5C"/>'+(VE[b.chuDe]||VE['Khác'])+'<circle cx="40" cy="40" r="7" fill="#F07800"/></svg>';
const the=(b)=>{
const hp=[b.hocPhan,b.bai].filter(Boolean).join(', ');
const la=b.ngonNgu!==nn?' lang="'+b.ngonNgu+'"':'';
if(!b.coSan)return '<article class="the sap"><div class="anh">'+hinh(b)+'<span class="huy">'+esc(t.sapCo)+'</span></div><span class="cd">'+esc(tenCd(b.chuDe))+'</span><h2'+la+'>'+esc(b.ten)+'</h2><p class="mt">'+esc(t.sapMt)+'</p></article>';
const k=banKia(b),kia=SLUG.has(k)?BAI.find((x)=>x.slug===k):null;
return '<article class="the"><div class="anh">'+hinh(b)+(b.banThu?'<span class="thu">'+esc(t.banThu)+'</span>':'')+'</div><span class="cd">'+esc(tenCd(b.chuDe))+(hp?'<span style="font-weight:400;color:var(--phu)">, <span'+la+'>'+esc(hp)+'</span></span>':'')+'</span>'
+'<h2'+la+'><a href="'+esc(b.link)+'">'+esc(b.ten)+'</a></h2><p class="mt"'+la+'>'+esc(b.moTa)+'</p>'
+(b.banThu?'<p class="mt">'+esc(t.banThuMt)+'</p>':'')
+(b.tomTat?'<details class="hoc"><summary>'+esc(t.hocDuoc)+'</summary>'+[['kienThuc',t.kt],['kyNang',t.kn],['ungDung',t.ud]].map(([k,ten])=>'<b>'+esc(ten)+'</b><ul'+la+'>'+(b.tomTat[k]||[]).map((x)=>'<li>'+esc(x)+'</li>').join('')+'</ul>').join('')+'</details>':'')
+(kia&&kia.coSan?'<p class="mt"><a class="ban" lang="'+kia.ngonNgu+'" href="'+esc(kia.link)+'">'+esc(t.ban)+'</a></p>':'')
+'<div class="tt"><span>'+esc(b.loai)+', '+kb(b.dungLuong)+'</span><button class="chep" type="button" data-link="'+esc(b.link)+'">'+esc(t.chep)+'</button></div></article>';};
let chon='Tất cả',hp='',hienViet=false;
const dsNn=()=>BAI.filter((b)=>b.ngonNgu===nn||(nn==='en'&&hienViet&&b.ngonNgu==='vi'&&!SLUG.has(b.slug+'-en')));
const veLoc=()=>{const ds=dsNn();const coMat=CHU_DE.filter((c)=>ds.some((b)=>b.chuDe===c));if(chon!=='Tất cả'&&!coMat.includes(chon))chon='Tất cả';
$('#loc').setAttribute('aria-label',t.locCd);
$('#loc').innerHTML=['Tất cả',...coMat].map((c)=>'<button type="button" aria-pressed="'+(c===chon)+'" data-c="'+esc(c)+'">'+esc(c==='Tất cả'?t.tatCa:tenCd(c))+'<span>'+(c==='Tất cả'?ds.length:ds.filter((b)=>b.chuDe===c).length)+'</span></button>').join('');};
const veHp=()=>{const dsHp=[...new Set(dsNn().map((b)=>b.hocPhan).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'));const n=$('#lochp');
if(dsHp.length<2){n.hidden=true;hp='';return;}if(hp&&!dsHp.includes(hp))hp='';n.hidden=false;n.setAttribute('aria-label',t.locHp);
n.innerHTML=['',...dsHp].map((c)=>'<button type="button" aria-pressed="'+(c===hp)+'" data-h="'+esc(c)+'">'+esc(c||t.moiHp)+'</button>').join('');};
const veDem=()=>{const ds=BAI.filter((b)=>b.ngonNgu===nn),san=ds.filter((b)=>b.coSan).length;$('#dem').textContent=t.san(san)+(ds.length>san?t.sap(ds.length-san):'')+'.';
const viet=BAI.filter((b)=>b.ngonNgu==='vi'&&b.coSan&&!SLUG.has(b.slug+'-en')).length,n=$('#them');
if(nn==='en'&&viet&&!hienViet){n.hidden=false;n.innerHTML='<span>'+esc(t.them(viet))+'</span><button type="button" id="hienviet">'+esc(t.themNut)+'</button>';}else{n.hidden=true;n.innerHTML='';}};
const ve=()=>{
const q=bo($('#q').value.trim());
const ds=dsNn().filter((b)=>(chon==='Tất cả'||b.chuDe===chon)&&(!hp||b.hocPhan===hp)&&(!q||bo([b.ten,b.moTa,b.chuDe,tenCd(b.chuDe),b.hocPhan,b.bai,...b.tags].join(' ')).includes(q)));
$('#luoi').innerHTML=ds.length?ds.map(the).join(''):'<p class="rong">'+esc(t.rong)+'</p>';};
const veGioi=()=>{for(const k of ['hocL','coL','dungL'])$('#'+k).innerHTML=t[k].map((x)=>'<li>'+esc(x)+'</li>').join('');
const ds=BAI.filter((b)=>b.ngonNgu==='vi');
$('#cds').innerHTML=CHU_DE.filter((c)=>c!=='Khác'&&ds.some((b)=>b.chuDe===c)).map((c)=>{const n=ds.filter((b)=>b.chuDe===c&&b.coSan).length;
return '<li><button type="button" data-c="'+esc(c)+'"><b>'+esc(tenCd(c))+' · '+esc(n?t.soBai(n):t.sapCd)+'</b>'+esc(t.cdMoTa[c]||'')+'</button></li>';}).join('');};
const datNn=(m,luu)=>{nn=m;t=T[m];hienViet=false;
document.documentElement.lang=t.lang;document.title=t.title;
document.querySelectorAll('[data-t]').forEach((e)=>{e.textContent=t[e.dataset.t];});
document.querySelectorAll('[data-th]').forEach((e)=>{e.innerHTML=t[e.dataset.th];});
$('#q').placeholder=t.q;$('#q').setAttribute('aria-label',t.qa);
document.querySelectorAll('#nn button').forEach((b)=>b.setAttribute('aria-pressed',String(b.dataset.nn===m)));
if(luu){try{localStorage.setItem('hmo-ngon-ngu',m);const u=new URL(location.href);if(m==='en')u.searchParams.set('lang','en');else u.searchParams.delete('lang');history.replaceState(null,'',u);}catch{}}
veGioi();veDem();veLoc();veHp();ve();};
$('#nn').addEventListener('click',(e)=>{const n=e.target.closest('button');if(!n||n.dataset.nn===nn)return;datNn(n.dataset.nn,true);});
$('#them').addEventListener('click',(e)=>{if(!e.target.closest('#hienviet'))return;hienViet=true;veDem();veLoc();veHp();ve();});
$('#loc').addEventListener('click',(e)=>{const n=e.target.closest('button');if(!n)return;chon=n.dataset.c;veLoc();ve();});
$('#lochp').addEventListener('click',(e)=>{const n=e.target.closest('button');if(!n)return;hp=n.dataset.h;veHp();ve();});
$('#q').addEventListener('input',ve);
$('#cds').addEventListener('click',(e)=>{const n=e.target.closest('button');if(!n)return;
if(nn==='en'&&!dsNn().some((b)=>b.chuDe===n.dataset.c))hienViet=true;
chon=n.dataset.c;veDem();veLoc();veHp();ve();$('#loc').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});});
$('#luoi').addEventListener('click',async(e)=>{const n=e.target.closest('.chep');if(!n)return;
const url=new URL(n.dataset.link,location.href).href;
try{await navigator.clipboard.writeText(url);n.textContent=t.daChep;}catch{n.textContent=t.khongChep;}
setTimeout(()=>{n.textContent=t.chep;},2000);});
datNn(nn,false);
}
</script>
</body>
</html>
`;
fs.writeFileSync(tepRa, trang);
console.log(`✓ ${path.relative(process.cwd(), tepRa) || tepRa}: ${soCoSan} bài sẵn sàng, ${bai.length - soCoSan} bài sắp có, ${(Buffer.byteLength(trang) / 1024).toFixed(1)} KB`);
// Chặn tên gọi bị cấm ngay khi build trang chủ (trang web hiện xuất bản thẳng từ nhánh, không qua workflow).
{
  const { quet } = await import('./tu-cam.mjs');
  const tim = quet(['index.html', 'manifest.json', 'video-lien-quan.json', 'animations', 'assets'].map((p) => path.join(GOC, p)));
  if (tim.length) {
    for (const { tep, doan } of tim) console.error(`✗ ${tep}: …${doan}…`);
    throw new Error(`Có ${tim.length} chỗ chứa tên gọi bị cấm trong bản phát hành.`);
  }
  console.log('✓ Không có tên gọi bị cấm trong bản phát hành.');
}
