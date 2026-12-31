// Bộ khung dùng chung của Kho học liệu số Hải dương học.
// Giữ đồng hồ duy nhất, điều khiển, hai chế độ hiển thị (Tự học / Trình chiếu),
// ba mức sử dụng (Chỉ xem / Tự luyện / Tính điểm), khung giải thích và câu hỏi.
// Animation chỉ gọi HMO.dangKy({...}) — xem docs/STANDARDS.md mục "Hợp đồng".
import { taoSoDiem } from './so-diem.js';
import { tachYouTube } from './khung-video.js';
import { TEN_KHO, NAM_BAN_QUYEN } from './ten-kho.js';

const W = 1440, H = 1080;
const TOC_DO = [0.25, 0.5, 1, 2, 4];
const NGUONG_NHAN = 0.5; // sân khấu co dưới mức này: nhãn 30 px còn < 15 px → chỉ giữ nhãn chính
const ICON = {
  phat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  dung: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4.5v14H6zM13.5 5H18v14h-4.5z"/></svg>',
  truoc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2.5v14H6zM20 5v14L9.5 12z"/></svg>',
  sau: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 5H18v14h-2.5zM4 5v14l10.5-7z"/></svg>',
  toan: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v2.4H6.4V10H4zM14 4h6v6h-2.4V6.4H14zM4 14h2.4v3.6H10V20H4zM17.6 14H20v6h-6v-2.4h3.6z"/></svg>',
};
const el = (the, thuocTinh = {}, ...con) => {
  const e = document.createElement(the);
  for (const [k, v] of Object.entries(thuocTinh)) {
    if (k === 'html') e.innerHTML = v; else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...con.filter(Boolean));
  return e;
};
// Chuỗi giao diện của khung theo ngôn ngữ bài (noidung/<slug>.json: "ngonNgu": "vi" | "en"; mặc định "vi").
// Bài tiếng Việt giữ nguyên mọi chuỗi cũ; bài tiếng Anh dùng dấu chấm thập phân.
const CHUOI = {
  vi: {
    phat: 'Phát', dung: 'Dừng', tocDo: (x) => 'Tốc độ ' + x + ' lần. Bấm để đổi', tocDoNut: 'Tốc độ',
    trinhChieu: 'Trình chiếu', tuHoc: 'Tự học', bangSo: 'Bảng số liệu của cảnh', canhSo: (i, n) => `Cảnh ${i}/${n}`,
    daLuu: 'Đã lưu điểm ✓', cho: 'Chưa gửi được, sẽ tự gửi lại', chuaCauHinh: 'Sổ điểm chưa được cấu hình — điểm không được lưu',
    tuChoi: 'Không lưu được: ', mayChuTuChoi: 'Máy chủ từ chối.', dangGhi: 'Đang ghi điểm cho MSSV <b></b> · lớp <b></b>', khongPhaiToi: 'Không phải tôi',
    viDuMssv: 'Ví dụ: 23001234', nhapMssv: (lop) => `Nhập MSSV để lưu điểm (lớp ${lop}). Không nhập vẫn làm được, chỉ không lưu điểm.`,
    luuMssv: 'Lưu MSSV', dungRoi: 'Đúng. ', chuaDung: (c) => `Chưa đúng. Đáp án: ${c}. `, ketQua: (d, n) => `Kết quả: ${d}/${n} câu đúng.`,
    lamLai: 'Làm lại', moiHoi: (n) => `Làm ${n} câu tự kiểm tra (không bắt buộc)`, cau: (n, hoi) => `Câu ${n}. ${hoi}`,
    veKho: 'Về trang Kho học liệu', veKhoChu: '← Kho', canhTruoc: 'Cảnh trước', canhSau: 'Cảnh sau', tua: 'Tua trong cảnh',
    nhanNut: 'Bật/tắt nhãn (L)', nhan: 'Nhãn', doiCheDo: 'Đổi chế độ Tự học / Trình chiếu', toan: 'Toàn màn hình (F)',
    dieuKhien: 'Điều khiển', xoay: 'Xoay ngang điện thoại để xem rõ hơn', khongWebGL2: 'Thiết bị này không hỗ trợ WebGL2 — đang hiển thị bản 2D.',
    tomTat: 'Mục tiêu bài học', kienThuc: 'Kiến thức', kyNang: 'Kỹ năng', ungDung: 'Ứng dụng',
    video: 'Video hiện tượng thực tế', videoMoTa: 'Bấm vào ảnh để xem ngay trong bài (cần kết nối mạng).', videoRong: 'Chưa có video thực tế cho bài này.', dangTaiVideo: 'Đang tải danh sách video…', loiVideo: 'Chưa tải được danh sách video. Kiểm tra kết nối mạng rồi tải lại trang.', banQuyen: [`© ${NAM_BAN_QUYEN} ${TEN_KHO.vi.chuBanQuyen}. Nội dung bài giảng phát hành theo giấy phép `, '. Video nhúng thuộc bản quyền của kênh gốc.'], videoNut: 'Video', denVideo: 'Xem video hiện tượng thực tế', phatVideo: 'Phát video', moYouTube: 'Mở trên YouTube', nnVideo: { vi: 'Tiếng Việt', en: 'Tiếng Anh' },
    phanHoi: 'Đánh giá và bình luận', phanHoiNut: 'Bình luận', denPhanHoi: 'Xem đánh giá và bình luận', dangTaiPhanHoi: 'Đang tải phần bình luận…', loiPhanHoi: 'Chưa tải được phần bình luận. Kiểm tra kết nối mạng rồi tải lại trang.',
    chuY: 'Chú ý: ', chuYDung: 'Mỗi bài gồm nhiều cảnh, animation sẽ tự dừng sau khi kết thúc cảnh. Bấm nút Phát ▶ hoặc Cảnh sau để xem tiếp.',
    chuYLap: (ten) => ` Riêng cảnh “${ten}” chạy liên tục.`, chuYLapNhieu: (so) => ` Riêng các cảnh ${so.slice(0, -1).join(', ')} và ${so.at(-1)} chạy liên tục.`, chuYLapHet: 'Mỗi bài gồm nhiều cảnh; các cảnh của bài này chạy liên tục, bấm nút Cảnh sau để chuyển cảnh.',
  },
  en: {
    phat: 'Play', dung: 'Pause', tocDo: (x) => 'Speed ' + x + '×. Click to change', tocDoNut: 'Speed',
    trinhChieu: 'Present', tuHoc: 'Self-study', bangSo: 'Data table for this scene', canhSo: (i, n) => `Scene ${i}/${n}`,
    daLuu: 'Score saved ✓', cho: 'Not sent yet, will retry automatically', chuaCauHinh: 'Gradebook not configured — scores are not saved',
    tuChoi: 'Could not save: ', mayChuTuChoi: 'The server refused.', dangGhi: 'Recording scores for student ID <b></b> · class <b></b>', khongPhaiToi: 'Not me',
    viDuMssv: 'Example: 23001234', nhapMssv: (lop) => `Enter your student ID to save your score (class ${lop}). You can answer without it, but your score will not be saved.`,
    luuMssv: 'Save ID', dungRoi: 'Correct. ', chuaDung: (c) => `Not quite. Answer: ${c}. `, ketQua: (d, n) => `Result: ${d}/${n} correct.`,
    lamLai: 'Try again', moiHoi: (n) => `Try ${n} self-check questions (optional)`, cau: (n, hoi) => `Question ${n}. ${hoi}`,
    veKho: 'Back to the learning library', veKhoChu: '← Library', canhTruoc: 'Previous scene', canhSau: 'Next scene', tua: 'Seek within scene',
    nhanNut: 'Show/hide labels (L)', nhan: 'Labels', doiCheDo: 'Switch Self-study / Present mode', toan: 'Full screen (F)',
    dieuKhien: 'Controls', xoay: 'Turn your phone sideways for a better view', khongWebGL2: 'This device does not support WebGL2 — showing the 2D version.',
    tomTat: 'Learning goals', kienThuc: 'Knowledge', kyNang: 'Skills', ungDung: 'Applications',
    video: 'Real-world videos', videoMoTa: 'Select a picture to play the video here (internet connection needed).', videoRong: 'No real-world videos for this lesson yet.', dangTaiVideo: 'Loading the video list…', loiVideo: 'The video list could not be loaded. Check the internet connection and reload the page.', banQuyen: [`© ${NAM_BAN_QUYEN} ${TEN_KHO.en.chuBanQuyen}. Lesson content is released under the `, ' license. Embedded videos remain the property of their original channels.'], videoNut: 'Videos', denVideo: 'Watch real-world videos', phatVideo: 'Play video', moYouTube: 'Open on YouTube', nnVideo: { vi: 'Vietnamese', en: 'English' },
    phanHoi: 'Ratings and comments', phanHoiNut: 'Comments', denPhanHoi: 'Go to ratings and comments', dangTaiPhanHoi: 'Loading the comments section…', loiPhanHoi: 'The comments section could not be loaded. Check the internet connection and reload the page.',
    chuY: 'Note: ', chuYDung: 'Each lesson has several scenes, and the animation pauses automatically at the end of each scene. Press Play ▶ or Next scene to continue.',
    chuYLap: (ten) => ` The “${ten}” scene runs continuously.`, chuYLapNhieu: (so) => ` Scenes ${so.slice(0, -1).join(', ')} and ${so.at(-1)} run continuously.`, chuYLapHet: 'Each lesson has several scenes; in this lesson the scenes run continuously, so press Next scene to move on.',
  },
};
let NN = 'vi', T = CHUOI.vi;
// Sổ điểm (Apps Script) trả lý do bằng tiếng Việt. Bài tiếng Anh: câu tiếng Anh trước, lý do gốc của máy chủ để trong ngoặc.
const lyDoTuChoi = (lyDo) => (!lyDo ? T.mayChuTuChoi : NN === 'en' ? T.mayChuTuChoi + ' (server message: ' + lyDo + ')' : lyDo);
const vnSo = (x) => (NN === 'vi' ? String(x).replace('.', ',') : String(x));

function coWebGL2() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

const S = {
  dn: null,            // định nghĩa animation đang dùng
  nd: null,            // nội dung tự học (window.HMO_NOIDUNG)
  iCanh: 0, tCanh: 0,  // cảnh hiện tại và thời gian trong cảnh (giây hoạt hình)
  dangPhat: false, iTocDo: 2,
  cheDo: 'tu-hoc', muc: 'xem', maLop: '',
  nhanTat: false, mucNhan: 'day-du', tiLe: 1,
  canVe: true, daKetThuc: false, daDenCuoi: false,
  lanThu: 1, traLoi: {}, giaTriDK: {},
};
const D = {}; // các phần tử DOM
let soDiem = null, rafId = 0, tTruoc = 0, henAn = 0;

const canh = () => S.dn.canh[S.iCanh];
const laTuDo = (c) => c.lap != null;
const doDai = (c) => (laTuDo(c) ? c.lap : c.ketThuc - c.batDau);
const tVe = () => (laTuDo(canh()) ? S.tCanh : canh().batDau + S.tCanh);
const ndCanh = (id) => (S.nd.canh || []).find((c) => c.id === id) || { ten: id, giaiThich: '' };

function ve() {
  S.canVe = false;
  S.dn.ve(tVe(), canh().id);
}

function buoc(bayGio) {
  rafId = requestAnimationFrame(buoc);
  const dt = Math.min(0.1, (bayGio - tTruoc) / 1000); // chặn bước nhảy khi tab vừa hiện lại
  tTruoc = bayGio;
  if (S.dangPhat) {
    const c = canh();
    S.tCanh += dt * TOC_DO[S.iTocDo];
    if (laTuDo(c)) S.tCanh %= c.lap;
    else if (S.tCanh >= doDai(c)) { S.tCanh = doDai(c); denCuoiCanh(); }
    S.canVe = true;
  }
  if (S.canVe) { ve(); capNhatTua(); }
}

function denCuoiCanh() {
  datPhat(false);
  S.daKetThuc = true;
  if (S.iCanh === S.dn.canh.length - 1) danhDauDenCuoi();
}
function danhDauDenCuoi() {
  if (S.daDenCuoi) return;
  S.daDenCuoi = true;
  veHoi();
}

function datPhat(b) {
  if (b && S.daKetThuc) { // đang đứng ở cuối cảnh có giờ: phát = sang cảnh sau (hoặc chạy lại cảnh cuối)
    if (S.iCanh < S.dn.canh.length - 1) { denCanh(S.iCanh + 1, true); return; }
    S.tCanh = 0; S.daKetThuc = false;
  }
  S.dangPhat = b;
  D.phat.innerHTML = b ? ICON.dung : ICON.phat;
  D.phat.setAttribute('aria-label', b ? T.dung : T.phat); D.phat.title = b ? T.dung : T.phat;
  D.app.dataset.phat = b ? '1' : '0';
}

function denCanh(i, phat) {
  const n = S.dn.canh.length;
  S.iCanh = Math.max(0, Math.min(n - 1, i));
  S.tCanh = 0; S.daKetThuc = false; S.canVe = true;
  const c = canh();
  if (laTuDo(c) && S.iCanh === n - 1) danhDauDenCuoi();
  // Khối tóm tắt mở sẵn ở cảnh đầu; lần đầu sang cảnh khác thì tự thu gọn (người xem đã tự bấm thì để nguyên).
  if (D.tomTat && S.iCanh > 0 && !D.tomTat.dataset.tuBam) { D.tomTat.open = false; D.tomTat.dataset.tuBam = '1'; }
  veBangCanh();
  datPhat(phat == null ? S.dangPhat : phat);
}

function datTocDo(i) {
  S.iTocDo = Math.max(0, Math.min(TOC_DO.length - 1, i));
  D.tocDo.textContent = vnSo(TOC_DO[S.iTocDo]) + '×';
  D.tocDo.setAttribute('aria-label', T.tocDo(vnSo(TOC_DO[S.iTocDo])));
}

function capNhatTua() {
  const c = canh();
  D.tua.hidden = laTuDo(c);
  if (!laTuDo(c)) D.tuaDay.style.width = (100 * S.tCanh / doDai(c)).toFixed(2) + '%';
}

function capNhatNhan() {
  const moi = S.nhanTat ? 'tat' : (S.cheDo === 'tu-hoc' && S.tiLe < NGUONG_NHAN ? 'toi-gian' : 'day-du');
  if (moi !== S.mucNhan) { S.mucNhan = moi; if (S.dn.datNhan) S.dn.datNhan(moi); S.canVe = true; }
  D.nhan.setAttribute('aria-pressed', String(!S.nhanTat));
}

function coGian() {
  const r = D.vung.getBoundingClientRect();
  if (!r.width || !r.height) return;
  S.tiLe = Math.min(r.width / W, r.height / H);
  const x = (r.width - W * S.tiLe) / 2;
  let y = (r.height - H * S.tiLe) / 2;
  // Trình chiếu: thanh điều khiển nổi ở đáy. Còn chỗ phía trên thì đẩy sân khấu lên cho mép dưới nằm trên thanh, không bị che.
  if (S.cheDo === 'trinh-chieu' && D.bang) y = Math.max(0, Math.min(y, r.height - D.bang.getBoundingClientRect().height - H * S.tiLe));
  D.sanKhau.style.transform = `translate(${x}px,${y}px) scale(${S.tiLe})`;
  capNhatNhan();
  if (S.dn.doiCo) S.dn.doiCo(S.tiLe);
  S.canVe = true;
}

function datCheDo(cheDo) {
  S.cheDo = cheDo;
  D.app.dataset.cheDo = cheDo;
  D.cheDo.textContent = cheDo === 'tu-hoc' ? T.trinhChieu : T.tuHoc;
  (cheDo === 'trinh-chieu' ? D.riengTC : D.riengCho).append(D.rieng);
  hienDK();
  requestAnimationFrame(coGian);
}

function hienDK() {
  D.app.dataset.an = '0';
  clearTimeout(henAn);
  if (S.cheDo === 'trinh-chieu') henAn = setTimeout(() => { D.app.dataset.an = '1'; }, 3000);
}

function toanManHinh() {
  if (document.fullscreenElement) { document.exitFullscreen(); return; }
  datCheDo('trinh-chieu');
  const yc = D.app.requestFullscreen || D.app.webkitRequestFullscreen;
  if (yc) Promise.resolve(yc.call(D.app)).catch(() => {});
}

/* ---------- khung giải thích và điều khiển riêng của cảnh ---------- */
function veBangCanh() {
  const c = canh(), nd = ndCanh(c.id);
  D.tenCanh.textContent = nd.ten;
  D.giaiThich.textContent = nd.giaiThich;
  D.bangSo.replaceChildren(...(nd.bang ? [dungBangSo(nd.bang)] : []));
  D.canhSo.textContent = T.canhSo(S.iCanh + 1, S.dn.canh.length);
  D.truoc.disabled = S.iCanh === 0;
  D.sau.disabled = S.iCanh === S.dn.canh.length - 1;
  D.rieng.replaceChildren(...(c.dieuKhien || []).map(taoDieuKhien));
  capNhatTua();
  // Số điều khiển riêng đổi theo cảnh làm thanh trình chiếu cao thấp khác nhau: tính lại vị trí sân khấu.
  if (S.cheDo === 'trinh-chieu') requestAnimationFrame(coGian);
}

// Bảng số tuỳ chọn của cảnh ({cot:[…], dong:[[…]]}). Chỉ dùng textContent, không bao giờ innerHTML.
function dungBangSo(bang) {
  const hang = (o, the) => el('tr', {}, ...o.map((x) => el(the, { text: String(x) })));
  const ds = (bang.cot || []).map(String);
  const t = el('table', {}, el('thead', {}, hang(ds, 'th')), el('tbody', {}, ...(bang.dong || []).map((d) => hang(d, 'td'))));
  return el('div', { class: 'hmo-bang-cuon', tabindex: '0', role: 'region', 'aria-label': T.bangSo }, t);
}

function doiDK(dk, giaTri) {
  S.giaTriDK[dk.id] = giaTri;
  if (S.dn.khiDoi) S.dn.khiDoi(dk.id, giaTri);
  S.canVe = true;
}

function taoDieuKhien(dk) {
  const gt = dk.id in S.giaTriDK ? S.giaTriDK[dk.id] : dk.giaTri;
  const idDom = 'hmo-dk-' + dk.id;
  if (dk.loai === 'nut') { // nút bấm một lần: không giữ giá trị, chỉ báo cho animation
    return el('div', { class: 'hmo-dkr' }, el('button', { type: 'button', id: idDom, text: dk.nhan, onclick: () => { if (S.dn.khiDoi) S.dn.khiDoi(dk.id, true); S.canVe = true; } }));
  }
  if (dk.loai === 'truot') {
    const dinh = (v) => vnSo(dk.thapPhan != null ? Number(v).toFixed(dk.thapPhan) : v) + (dk.donVi ? ' ' + dk.donVi : '');
    const so = el('span', { text: dinh(gt) });
    const vao = el('input', { type: 'range', id: idDom, min: dk.min, max: dk.max, step: dk.buoc || 1, value: gt,
      oninput: (e) => { const v = Number(e.target.value); so.textContent = dinh(v); doiDK(dk, v); } });
    return el('div', { class: 'hmo-dkr' }, el('label', { for: idDom }, dk.nhan + ': ', so), vao);
  }
  if (dk.loai === 'bat-tat') {
    const nut = el('button', { type: 'button', id: idDom, 'aria-pressed': String(!!gt), text: dk.nhan,
      onclick: () => { const v = nut.getAttribute('aria-pressed') !== 'true'; nut.setAttribute('aria-pressed', String(v)); doiDK(dk, v); } });
    return el('div', { class: 'hmo-dkr' }, nut);
  }
  const nhom = el('div', { class: 'hmo-chon', role: 'group', 'aria-label': dk.nhan });
  for (const lc of dk.luaChon) {
    nhom.append(el('button', { type: 'button', 'aria-pressed': String(lc.giaTri === gt), text: lc.nhan,
      onclick: (e) => { nhom.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); doiDK(dk, lc.giaTri); } }));
  }
  return el('div', { class: 'hmo-dkr' }, el('label', { text: dk.nhan }), nhom);
}

/* ---------- tóm tắt bài và video mở rộng ---------- */
// noidung/<slug>.json: "tomTat": { "kienThuc": [...], "kyNang": [...], "ungDung": [...] }. Chỉ dùng textContent.
function dungTomTat(tt) {
  if (!tt) return null;
  const muc = [['kienThuc', T.kienThuc], ['kyNang', T.kyNang], ['ungDung', T.ungDung]].filter(([k]) => Array.isArray(tt[k]) && tt[k].length);
  if (!muc.length) return null;
  // Ghi nhận người xem tự bấm qua click trên summary (cả Enter/Space), không qua 'toggle' vì 'toggle' cũng bắn khi tạo sẵn open.
  const tieuDe = el('summary', { text: T.tomTat, onclick: () => { hop.dataset.tuBam = '1'; } });
  const hop = el('details', { id: 'hmo-tom-tat', open: true }, tieuDe);
  for (const [k, ten] of muc) hop.append(el('h3', { text: ten }), el('ul', { 'data-muc': k }, ...tt[k].map((x) => el('li', { text: String(x) }))));
  return hop;
}

// Video hiện tượng thực tế (1–2 video mỗi bài), đọc lúc chạy từ <kho>/video-lien-quan.json để giảng viên sửa link mà không phải build lại.
// Mỗi video hiện ảnh bìa; bấm vào thì nhúng trình phát YouTube (youtube-nocookie) ngay trong bài và dừng animation.
// Mở bằng file:// thì bỏ qua (không có mạng, trình duyệt chặn fetch file). Đọc được danh sách mà bài chưa có video thì khối vẫn hiện, ghi "chưa có video".
function oVideo(v, yt) {
  const ten = String(v.tieuDe || 'YouTube');
  const xem = 'https://www.youtube.com/watch?v=' + yt.id + (yt.giay ? '&t=' + yt.giay + 's' : '');
  const nhung = 'https://www.youtube-nocookie.com/embed/' + yt.id + '?autoplay=1&rel=0&playsinline=1' + (yt.giay ? '&start=' + yt.giay : '');
  const khung = el('div', { class: 'hmo-video-khung' });
  const nut = el('button', { type: 'button', class: 'hmo-video-phat', 'aria-label': T.phatVideo + ': ' + ten },
    el('img', { src: 'https://i.ytimg.com/vi/' + yt.id + '/hqdefault.jpg', alt: '', loading: 'lazy', width: '480', height: '360' }),
    el('span', { class: 'hmo-video-nut', 'aria-hidden': 'true' }));
  nut.addEventListener('click', () => {
    datPhat(false);
    khung.replaceChildren(el('iframe', { src: nhung, title: ten, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: '', referrerpolicy: 'strict-origin-when-cross-origin' }));
  });
  khung.append(nut);
  const phu = [T.nnVideo[v.ngonNgu] || '', v.ghiChu || ''].filter(Boolean).join(' · ');
  return el('figure', { class: 'hmo-video-muc' }, khung,
    el('figcaption', {}, el('b', { text: ten }), el('small', {}, phu ? phu + ' · ' : '', el('a', { href: xem, target: '_blank', rel: 'noopener noreferrer', text: T.moYouTube }))));
}
// Khối video luôn hiện khi trang chạy qua mạng: đang tải → danh sách / chưa có video / lỗi tải.
function boVideo(...con) { D.video.replaceChildren(el('h3', { text: T.video }), ...con); }
function denVideo() {
  if (S.cheDo === 'trinh-chieu') datCheDo('tu-hoc');
  requestAnimationFrame(() => {
    D.video.style.scrollMarginTop = (D.dk.offsetHeight + 8) + 'px';
    D.video.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
}
function napVideo() {
  if (!/^https?:$/.test(location.protocol) || !D.video) return;
  boVideo(el('p', { class: 'hmo-video-mo-ta hmo-video-rong', text: T.dangTaiVideo }));
  D.video.hidden = false;
  D.nutVideo.hidden = false;
  const slugGoc = String(S.nd.slug || '').replace(/-en$/, '');
  const goc = new URL((window.HMO_CONFIG || {}).khoUrl || '../../', location.href);
  fetch(new URL('video-lien-quan.json', goc), { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((du) => {
      const ds = du && du.video && Array.isArray(du.video[slugGoc]) ? du.video[slugGoc] : [];
      const muc = [];
      for (const v of ds) { const yt = v && tachYouTube(v.url); if (yt) muc.push(oVideo(v, yt)); }
      boVideo(...(muc.length
        ? [el('p', { class: 'hmo-video-mo-ta', text: T.videoMoTa }), ...muc]
        : [el('p', { class: 'hmo-video-mo-ta hmo-video-rong', text: T.videoRong })]));
      if (muc.length) D.nutVideo.textContent = T.videoNut + ' (' + muc.length + ')';
    })
    .catch(() => { boVideo(el('p', { class: 'hmo-video-mo-ta hmo-video-rong', text: T.loiVideo })); });
}

/* ---------- đánh giá và bình luận (Supabase) ---------- */
// Chỉ bật khi config.js có phanHoi.supabaseUrl và phanHoi.supabaseKey (khóa công khai) và trang chạy qua mạng.
// Khối bình luận là mục riêng ngay dưới khung bài (ngoài khung giải thích), nên thấy được ở cả Trình chiếu lẫn Tự học:
// cuộn trang xuống, hoặc bấm nút "Bình luận" trên thanh điều khiển.
// Mã khối nằm riêng ở <kho>/assets/phan-hoi.js (dựng từ lib/phan-hoi/), chỉ tải khi người xem cuộn tới hoặc bấm nút,
// nên bài vẫn nhẹ và chạy offline (file://). Vừa đăng nhập quay về (#access_token=…) thì tải ngay và cuộn tới khối.
function napPhanHoi() {
  const ch = (window.HMO_CONFIG || {}).phanHoi || {};
  if (!/^https?:$/.test(location.protocol) || !ch.supabaseUrl || !ch.supabaseKey || !D.phanHoi) return;
  D.phanHoi.hidden = false;
  D.nutPhanHoi.hidden = false;
  D.phanHoi.replaceChildren(el('h3', { text: T.phanHoi }), el('p', { class: 'hmo-video-mo-ta hmo-video-rong', text: T.dangTaiPhanHoi }));
  const goc = new URL((window.HMO_CONFIG || {}).khoUrl || '../../', location.href);
  const cuonToi = () => { requestAnimationFrame(() => D.phanHoi.scrollIntoView({ block: 'start', behavior: 'smooth' })); };
  const loi = () => { D.phanHoi.replaceChildren(el('h3', { text: T.phanHoi }), el('p', { class: 'hmo-video-mo-ta hmo-video-rong', text: T.loiPhanHoi })); };
  let daNap = false, io = null;
  const nap = () => {
    if (daNap) return;
    daNap = true;
    if (io) io.disconnect();
    const the = document.createElement('script');
    the.src = new URL('assets/phan-hoi.js', goc).href;
    the.async = true;
    the.onload = () => {
      if (!window.HMO_PHAN_HOI) { loi(); return; }
      window.HMO_PHAN_HOI.gan(D.phanHoi, { cauHinh: ch, bai: String(S.nd.slug || '').replace(/-en$/, ''), ngonNgu: NN, cuonToi }).catch(loi);
    };
    the.onerror = loi;
    document.head.append(the);
  };
  let quayLai = /(^#|&)(access_token|error_description)=/.test(location.hash);
  try { quayLai = quayLai || sessionStorage.getItem('hmo-phan-hoi-quay-lai') === '1'; } catch { /* chế độ riêng tư */ }
  D.nutPhanHoi.onclick = () => { datPhat(false); nap(); cuonToi(); };
  if (quayLai) { cuonToi(); nap(); }
  else if ('IntersectionObserver' in window) {
    // Khối nằm sát mép dưới màn hình lúc mở bài: chỉ tải khi đã cuộn vào khối một đoạn, không tải sẵn mỗi lần mở bài.
    io = new IntersectionObserver((ds) => { if (ds.some((x) => x.isIntersecting)) nap(); }, { rootMargin: '0px 0px -40px 0px' });
    io.observe(D.phanHoi);
  } else nap();
}

/* ---------- câu hỏi tự kiểm tra và sổ điểm ---------- */
function baoDiem(tt) {
  if (!D.ttDiem) return;
  const chu = { 'da-luu': T.daLuu, cho: T.cho, 'chua-cau-hinh': T.chuaCauHinh, 'tu-choi': T.tuChoi + lyDoTuChoi(tt.lyDo) }[tt.loai];
  D.ttDiem.textContent = chu;
  D.ttDiem.dataset.loai = tt.loai;
}

function veMssv() {
  const mssv = soDiem.docMssv();
  const hop = el('div', { id: 'hmo-mssv' });
  if (mssv) {
    hop.append(el('div', { html: T.dangGhi }),
      el('button', { type: 'button', class: 'phu', text: T.khongPhaiToi, onclick: () => { soDiem.xoaMssv(); veHoi(); } }));
    const [a, b] = hop.querySelectorAll('b'); a.textContent = mssv; b.textContent = S.maLop;
  } else {
    const vao = el('input', { id: 'hmo-mssv-o', inputmode: 'numeric', autocomplete: 'off', maxlength: '12', placeholder: T.viDuMssv });
    hop.append(el('label', { for: 'hmo-mssv-o', text: T.nhapMssv(S.maLop) }), vao,
      el('button', { type: 'button', text: T.luuMssv, onclick: () => { const v = vao.value.trim(); if (/^[0-9A-Za-z]{4,12}$/.test(v)) { soDiem.ghiMssv(v); veHoi(); } else { vao.focus(); vao.setAttribute('aria-invalid', 'true'); } } }));
  }
  return hop;
}

function chonPhuongAn(cau, i, khoi) {
  if (S.traLoi[cau.id] != null) return;
  S.traLoi[cau.id] = i;
  const dung = i === cau.dapAn;
  khoi.querySelectorAll('.hmo-pa').forEach((nut, j) => {
    nut.disabled = true;
    if (j === cau.dapAn) nut.classList.add('dung'); else if (j === i) nut.classList.add('sai');
  });
  khoi.append(el('p', { class: 'hmo-gt', role: 'status', text: (dung ? T.dungRoi : T.chuaDung('ABCD'[cau.dapAn])) + cau.giaiThich }));
  const mssv = S.muc === 'tinh-diem' ? soDiem.docMssv() : '';
  if (mssv) soDiem.gui({ mssv, maLop: S.maLop, slug: S.nd.slug, qid: cau.id, chon: 'ABCD'[i], dung, lanThu: S.lanThu, thoiGian: new Date().toISOString() });
  const ds = S.nd.cauHoi;
  if (ds.every((c) => S.traLoi[c.id] != null)) {
    const soDung = ds.filter((c) => S.traLoi[c.id] === c.dapAn).length;
    D.hoi.append(el('p', { id: 'hmo-ket-qua', role: 'status', text: T.ketQua(soDung, ds.length) }),
      el('button', { type: 'button', class: 'hmo-pa', text: T.lamLai, onclick: () => { S.lanThu += 1; S.traLoi = {}; veHoi(); } }));
  }
}

function veHoi() {
  const ds = S.nd.cauHoi || [];
  D.hoi.replaceChildren();
  if (!ds.length) return;
  if (S.muc === 'xem') {
    if (S.daDenCuoi) D.hoi.append(el('button', { id: 'hmo-moi-hoi', type: 'button', text: T.moiHoi(ds.length), onclick: () => { S.muc = 'tu-luyen'; D.app.dataset.muc = S.muc; veHoi(); } }));
    return;
  }
  if (S.muc === 'tinh-diem') { D.hoi.append(veMssv()); D.ttDiem = el('div', { id: 'hmo-tt-diem', role: 'status', 'aria-live': 'polite' }); D.hoi.append(D.ttDiem); }
  ds.forEach((cau, n) => {
    const khoi = el('div', { class: 'hmo-cau', 'data-qid': cau.id }, el('h3', { text: T.cau(n + 1, cau.hoi) }));
    cau.phuongAn.forEach((pa, i) => khoi.append(el('button', { type: 'button', class: 'hmo-pa', text: `${'ABCD'[i]}. ${pa}`, onclick: () => chonPhuongAn(cau, i, khoi) })));
    D.hoi.append(khoi);
  });
}

/* ---------- dựng DOM và gắn sự kiện ---------- */
function dung() {
  const nut = (id, nhan, noiDung, khiBam) => el('button', { type: 'button', class: 'hmo-nut', id, 'aria-label': nhan, title: nhan, html: noiDung, onclick: khiBam });
  D.sanKhau = el('div', { id: 'hmo-san-khau' });
  D.thongBao = el('div', { id: 'hmo-thong-bao', role: 'status' });
  D.vung = el('div', { id: 'hmo-vung' }, D.sanKhau, D.thongBao);
  // Nút về kho nằm đầu thanh điều khiển, không đè lên tiêu đề vẽ trên sân khấu.
  D.veKho = el('a', { id: 'hmo-ve-kho', class: 'hmo-nut', href: (window.HMO_CONFIG || {}).khoUrl || '../../', 'aria-label': T.veKho, text: T.veKhoChu });
  D.truoc = nut('hmo-truoc', T.canhTruoc, ICON.truoc, () => denCanh(S.iCanh - 1, false));
  D.phat = nut('hmo-phat', T.phat, ICON.phat, () => datPhat(!S.dangPhat));
  D.sau = nut('hmo-sau', T.canhSau, ICON.sau, () => denCanh(S.iCanh + 1, false));
  D.tuaDay = el('div', { id: 'hmo-tua-day' });
  D.tua = el('div', { id: 'hmo-tua', role: 'slider', tabindex: '0', 'aria-label': T.tua }, el('div', { id: 'hmo-tua-ray' }, D.tuaDay));
  D.canhSo = el('span', { id: 'hmo-canh-so' });
  D.tocDo = nut('hmo-toc-do', T.tocDoNut, '1×', () => datTocDo((S.iTocDo + 1) % TOC_DO.length));
  D.nhan = nut('hmo-nhan', T.nhanNut, T.nhan, () => { S.nhanTat = !S.nhanTat; capNhatNhan(); });
  D.cheDo = nut('hmo-che-do', T.doiCheDo, '', () => datCheDo(S.cheDo === 'tu-hoc' ? 'trinh-chieu' : 'tu-hoc'));
  D.nutVideo = nut('hmo-nut-video', T.denVideo, '', denVideo);
  D.nutVideo.textContent = T.videoNut;
  D.nutVideo.hidden = true;
  D.nutPhanHoi = nut('hmo-nut-phan-hoi', T.denPhanHoi, '', null);
  D.nutPhanHoi.textContent = T.phanHoiNut;
  D.nutPhanHoi.hidden = true;
  D.toan = nut('hmo-toan', T.toan, ICON.toan, toanManHinh);
  D.riengTC = el('div', { id: 'hmo-rieng-tc' });
  D.dk = el('div', { id: 'hmo-dk', role: 'toolbar', 'aria-label': T.dieuKhien }, D.veKho, D.truoc, D.phat, D.sau, D.canhSo, D.tua, D.tocDo, D.nhan, D.nutVideo, D.nutPhanHoi, D.cheDo, D.toan);
  D.tenCanh = el('h2', { id: 'hmo-ten-canh' });
  D.giaiThich = el('p', { id: 'hmo-giai-thich' });
  D.bangSo = el('div', { id: 'hmo-bang-so' });
  D.rieng = el('div', { id: 'hmo-rieng' });
  D.riengCho = el('div', {}, D.rieng);
  D.hoi = el('div', { id: 'hmo-hoi' });
  D.tomTat = dungTomTat(S.nd.tomTat);
  D.video = el('section', { id: 'hmo-video', hidden: true });
  D.phanHoi = el('section', { id: 'hmo-phan-hoi', hidden: true });
  D.noiDung = el('div', { id: 'hmo-noi-dung' }, D.tomTat, D.video, D.tenCanh, D.giaiThich, D.bangSo, D.riengCho, D.hoi, S.nd.nguon ? el('p', { id: 'hmo-nguon', text: S.nd.nguon }) : null, dungBanQuyen());
  D.bang = el('div', { id: 'hmo-bang' }, D.riengTC, D.dk, dungChuY(), D.noiDung);
  // Dòng trên cùng của trang (tên kho và người phát triển, lib/ten-kho.js): nằm ngoài sân khấu, hiện ở cả hai chế độ.
  // Màn hẹp: tên kho và người phát triển thành hai dòng, gạch nối ẩn đi (lib/khung.css).
  D.dau = el('header', { id: 'hmo-dau' }, el('b', { text: TEN_KHO[NN].ten }), ' ', el('span', { class: 'hmo-gach', text: '-' }), ' ', el('span', { text: TEN_KHO[NN].phatTrien }));
  D.app = el('div', { id: 'hmo-app' }, D.dau, D.vung, el('div', { id: 'hmo-xoay', text: T.xoay }), D.bang);
  // Mục bình luận riêng, ngay dưới khung bài: trang cuộn xuống là thấy, ở cả hai chế độ.
  document.body.append(D.app, el('div', { id: 'hmo-phan-hoi-ngoai' }, D.phanHoi));
}

// Lời chú ý ngay dưới thanh điều khiển, chung cho mọi bài: cảnh có giờ tự dừng ở cuối cảnh (denCuoiCanh),
// cảnh tự do (có lap) chạy vòng liên tục. Câu chữ chọn theo đúng loại cảnh của bài để không nói sai.
function dungChuY() {
  const ds = S.dn.canh;
  const tuDo = ds.filter(laTuDo);
  let noiDung;
  if (tuDo.length === ds.length) noiDung = T.chuYLapHet;
  else if (tuDo.length > 1) noiDung = T.chuYDung + T.chuYLapNhieu(tuDo.map((c) => ds.indexOf(c) + 1));
  else noiDung = T.chuYDung + tuDo.map((c) => T.chuYLap(ndCanh(c.id).ten)).join('');
  return el('p', { id: 'hmo-chu-y' }, el('b', { text: T.chuY }), noiDung);
}

// Dòng bản quyền cuối phần nội dung, chung cho mọi bài (giấy phép nội dung: tệp LICENSE ở gốc repo).
function dungBanQuyen() {
  const [truoc, sau] = T.banQuyen;
  const lienKet = el('a', { href: 'https://creativecommons.org/licenses/by-nc-sa/4.0/', rel: 'license noopener', target: '_blank', text: 'CC BY-NC-SA 4.0' });
  return el('p', { id: 'hmo-ban-quyen' }, truoc, lienKet, sau);
}

function ganSuKien() {
  // Tua trong cảnh có giờ
  const tuaTai = (e) => { const r = D.tua.getBoundingClientRect(); const c = canh(); if (laTuDo(c)) return; S.tCanh = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * doDai(c); S.daKetThuc = false; S.canVe = true; };
  D.tua.addEventListener('pointerdown', (e) => { D.tua.setPointerCapture(e.pointerId); tuaTai(e); });
  D.tua.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') tuaTai(e); });
  D.tua.addEventListener('keydown', (e) => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.stopPropagation(); e.preventDefault(); const c = canh(); if (laTuDo(c)) return; S.tCanh = Math.max(0, Math.min(doDai(c), S.tCanh + (e.key === 'ArrowRight' ? 2 : -2))); S.daKetThuc = false; S.canVe = true; });

  // Chạm sân khấu = phát/dừng; vuốt ngang = đổi cảnh. Cảnh có giuCham thì animation tự xử lý chạm.
  let x0 = 0, y0 = 0, t0 = 0, theo = false;
  D.sanKhau.addEventListener('pointerdown', (e) => { theo = !canh().giuCham && e.isPrimary; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; });
  D.sanKhau.addEventListener('pointerup', (e) => {
    if (!theo) return; theo = false;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) denCanh(S.iCanh + (dx < 0 ? 1 : -1), false);
    else if (Math.hypot(dx, dy) < 10 && e.timeStamp - t0 < 500) datPhat(!S.dangPhat);
  });
  D.sanKhau.addEventListener('pointercancel', () => { theo = false; });

  document.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input,textarea,select,#hmo-phan-hoi')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === ' ' || k === 'b' || k === 'B' || k === '.') { if (e.target.closest && e.target.closest('button') && k === ' ') return; datPhat(!S.dangPhat); }
    else if (k === 'ArrowRight' || k === 'PageDown') denCanh(S.iCanh + 1, false);
    else if (k === 'ArrowLeft' || k === 'PageUp') denCanh(S.iCanh - 1, false);
    else if (k === 'ArrowUp') datTocDo(S.iTocDo + 1);
    else if (k === 'ArrowDown') datTocDo(S.iTocDo - 1);
    else if (k === 'f' || k === 'F') toanManHinh();
    else if (k === 'l' || k === 'L') { S.nhanTat = !S.nhanTat; capNhatNhan(); }
    else return;
    e.preventDefault(); hienDK();
  });
  for (const sk of ['pointermove', 'pointerdown']) document.addEventListener(sk, hienDK, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) datPhat(false); });
  window.addEventListener('resize', coGian);
  window.addEventListener('orientationchange', () => setTimeout(coGian, 200));
  if (window.ResizeObserver) new ResizeObserver(coGian).observe(D.vung);
}

function khoiDong(dinhNghia) {
  let dn = dinhNghia, thongBao = '';
  const webgl2 = coWebGL2();
  if (dn.canWebGL2 && !webgl2) {
    if (!dn.duPhong) throw new Error('Animation cần WebGL2 nhưng không khai báo duPhong');
    dn = dn.duPhong;
    thongBao = 'WEBGL2';
  }
  S.dn = dn;
  S.nd = window.HMO_NOIDUNG || { slug: '', canh: [], cauHoi: [] };
  NN = S.nd.ngonNgu === 'en' ? 'en' : 'vi';
  T = CHUOI[NN];
  document.documentElement.lang = NN;
  if (thongBao) thongBao = T.khongWebGL2;
  const q = new URLSearchParams(location.search);
  S.maLop = (q.get('lop') || '').trim().slice(0, 24);
  S.muc = S.maLop ? 'tinh-diem' : 'xem';
  soDiem = taoSoDiem({ url: (window.HMO_CONFIG || {}).soDiemUrl || '' }, baoDiem);

  dung();
  D.app.dataset.muc = S.muc;
  D.thongBao.textContent = thongBao;
  // Thông báo nằm đè dải đáy sân khấu (dòng nguồn): hiện 6 s rồi tự ẩn; trình đọc màn hình đã đọc qua role=status.
  if (thongBao) setTimeout(() => { D.thongBao.textContent = ''; }, 6000);
  const diDong = window.innerWidth < 1024 || matchMedia('(pointer:coarse)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, diDong ? 1 : 1.5);
  const giam = matchMedia('(prefers-reduced-motion:reduce)').matches;
  dn.khoiTao(D.sanKhau, { rong: W, cao: H, dpr, webgl2, giamChuyenDong: giam });
  // Điện thoại dựng đứng: khung chữ thấp, nên gập sẵn mục tiêu bài học để khối video lộ ngay bên dưới.
  if (D.tomTat && window.innerWidth < 600 && window.innerHeight > window.innerWidth) D.tomTat.open = false;
  datCheDo(q.get('che-do') === 'trinh-chieu' ? 'trinh-chieu' : q.get('che-do') === 'tu-hoc' ? 'tu-hoc' : (diDong ? 'tu-hoc' : 'trinh-chieu'));
  ganSuKien();
  datTocDo(2);
  denCanh(0, false);
  veHoi();
  coGian();
  if (S.muc === 'tinh-diem') soDiem.xaHangDoi();
  napVideo();
  napPhanHoi();
  tTruoc = performance.now();
  rafId = requestAnimationFrame(buoc);
  // Mọi chế độ đều mở ở trạng thái dừng: người xem bấm phát khi sẵn sàng (đỡ tốn pin và 4G).
}

window.HMO = {
  /** Đăng ký animation. Gọi đúng một lần. */
  dangKy(dinhNghia) {
    if (S.dn) throw new Error('HMO.dangKy chỉ được gọi một lần');
    const chay = () => khoiDong(dinhNghia);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chay); else chay();
  },
  /** Ngôn ngữ của bài ('vi' hoặc 'en'); animation dùng để chọn chuỗi và định dạng số. */
  ngonNgu: () => (S.nd ? NN : ((typeof window !== 'undefined' && (window.HMO_NOIDUNG || {}).ngonNgu) === 'en' ? 'en' : 'vi')),
  /** Animation gọi khi trạng thái ngoài t thay đổi (xoay camera, kéo thả…). */
  yeuCauVe() { S.canVe = true; },
  /** Animation gọi để dừng đồng hồ (ví dụ khi người xem bấm nút "Bước"). */
  tamDung() { datPhat(false); },
  /** Dùng cho test và gỡ lỗi. */
  trangThai: () => ({ t: tVe(), iCanh: S.iCanh, idCanh: S.dn ? canh().id : null, dangPhat: S.dangPhat, tocDo: TOC_DO[S.iTocDo], cheDo: S.cheDo, muc: S.muc, mucNhan: S.mucNhan, tiLe: S.tiLe, daDenCuoi: S.daDenCuoi }),
  denCanh: (i, phat) => denCanh(i, !!phat),
  tua(tTrongCanh) { S.tCanh = Math.max(0, Math.min(doDai(canh()), tTrongCanh)); S.daKetThuc = false; S.canVe = true; },
  phat: (b) => datPhat(b),
};
