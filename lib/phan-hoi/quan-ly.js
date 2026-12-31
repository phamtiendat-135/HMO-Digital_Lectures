// Trang quản lý bình luận và đánh giá: <kho>/quan-ly/ (dựng thành assets/quan-ly.js).
// Chỉ tài khoản có email trong bảng quan_tri (supabase/phan-hoi.sql) mới xem được; máy chủ kiểm quyền ở mọi hàm qt_*.
import cssKhoi from './quan-ly.css';
import { TEN_KHO } from '../ten-kho.js';
import { taoKetNoi, el, diaChiQuayVe, docLoiDangNhap, donDiaChi, maLoi } from './chung.js';

/* global __PHAN_HOI__ */
const CH = typeof __PHAN_HOI__ !== 'undefined' ? __PHAN_HOI__ : {};
const TRANG_THAI = { hien: 'Đang hiện', cho_duyet: 'Chờ duyệt', an: 'Đã ẩn' };
const LOI = {
  'qua-nhieu-email': 'Đã gửi nhiều link trong thời gian ngắn. Đợi vài phút rồi thử lại.',
  'khong-quyen': 'Tài khoản này chưa có quyền quản lý.', 'dang-nhap': 'Phiên đăng nhập đã hết hạn, đăng nhập lại.',
  mang: 'Chưa kết nối được Supabase. Kiểm tra mạng, hoặc dự án Supabase đang tạm dừng (Supabase → Restore project).', khac: 'Có lỗi xảy ra.',
  'qua-nhanh': 'Gửi nhanh quá.',
};
const an = (p) => Promise.resolve(p).catch((x) => ({ error: x }));
const goc = document.getElementById('quan-ly');
const tb = el('p', { class: 'ql-tb', role: 'status', 'aria-live': 'polite' });
const bao = (chu, loai = '') => { tb.textContent = chu; tb.dataset.loai = loai; };
const thanTrang = el('div');
let kn = null, tenBai = {}, tab = 'cho_duyet', dsBL = [], thongKe = [];

const ngay = (s) => new Date(s).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const tenCua = (bai) => tenBai[bai] || bai;

function taiCsv(tenTep, cot, dong) {
  const o = (x) => { const s = String(x ?? ''); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const noiDung = '﻿' + [cot, ...dong].map((d) => d.map(o).join(',')).join('\r\n');
  const a = el('a', { href: URL.createObjectURL(new Blob([noiDung], { type: 'text/csv;charset=utf-8' })), download: tenTep });
  document.body.append(a); a.click(); a.remove();
}
const homNay = () => new Date().toISOString().slice(0, 10);

function veDangNhap() {
  const o = el('input', { type: 'email', autocomplete: 'email', placeholder: 'email quản trị', 'aria-label': 'Email' });
  const nut = el('button', { type: 'submit', class: 'ql-chinh', text: 'Gửi link đăng nhập' });
  const f = el('form', { class: 'ql-email' }, o, nut);
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = o.value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { bao('Email chưa đúng định dạng.', 'loi'); return; }
    nut.disabled = true;
    const { error } = await an(kn.auth.signInWithOtp({ email, options: { emailRedirectTo: diaChiQuayVe(), shouldCreateUser: true } }));
    nut.disabled = false;
    if (error) { bao(LOI[maLoi(error)] || error.message, 'loi'); return; }
    bao(`Đã gửi link đăng nhập tới ${email}. Mở email và bấm vào link.`, 'tot');
  });
  const khoi = [el('p', { text: 'Đăng nhập bằng tài khoản quản trị để duyệt bình luận và xem thống kê.' })];
  if (CH.dangNhapGoogle !== false) {
    khoi.push(el('button', { type: 'button', class: 'ql-chinh', text: 'Đăng nhập bằng Google', onclick: async () => {
      const { error } = await an(kn.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: diaChiQuayVe(), queryParams: { prompt: 'select_account' } } }));
      if (error) bao(LOI[maLoi(error)] || error.message, 'loi');
    } }));
  }
  if (CH.dangNhapEmail) khoi.push(f);
  thanTrang.replaceChildren(...khoi);
}

async function veQuanLy(nguoi) {
  const { data: laQT, error } = await an(kn.rpc('la_quan_tri'));
  const dauTrang = el('p', { class: 'ql-ai' }, 'Đang đăng nhập: ', el('b', { text: nguoi.email || '' }), ' · ',
    el('button', { type: 'button', class: 'ql-lien-ket', text: 'Đăng xuất', onclick: () => kn.auth.signOut() }));
  if (error || !laQT) {
    thanTrang.replaceChildren(dauTrang, el('p', { class: 'ql-loi', text: error ? (LOI[maLoi(error)] || error.message) : 'Tài khoản này chưa có quyền quản lý. Thêm email vào bảng quan_tri (xem docs/HUONG_DAN_BINH_LUAN.md).' }));
    return;
  }
  const nutTab = (id, nhan) => el('button', { type: 'button', role: 'tab', 'data-tab': id, 'aria-selected': String(tab === id), text: nhan, onclick: () => { tab = id; veTab(); } });
  const thanhTab = el('div', { class: 'ql-tab', role: 'tablist' }, nutTab('cho_duyet', 'Chờ duyệt'), nutTab('tat_ca', 'Tất cả bình luận'), nutTab('thong_ke', 'Thống kê'));
  const vung = el('div', { class: 'ql-vung' });
  thanTrang.replaceChildren(dauTrang, thanhTab, vung);

  async function napDuLieu() {
    const [a, b] = await Promise.all([an(kn.rpc('qt_danh_sach_binh_luan', { p_trang_thai: null })), an(kn.rpc('qt_thong_ke'))]);
    if (a.error || b.error) { bao(LOI[maLoi(a.error || b.error)] || (a.error || b.error).message, 'loi'); return false; }
    dsBL = a.data || []; thongKe = b.data || [];
    const cho = dsBL.filter((x) => x.trang_thai === 'cho_duyet').length;
    thanhTab.querySelector('[data-tab="cho_duyet"]').textContent = `Chờ duyệt (${cho})`;
    thanhTab.querySelector('[data-tab="tat_ca"]').textContent = `Tất cả bình luận (${dsBL.length})`;
    return true;
  }
  async function doiTrangThai(b, tt) {
    const { error: e } = await an(kn.rpc('qt_dat_trang_thai', { p_id: b.id, p_trang_thai: tt }));
    if (e) { bao(LOI[maLoi(e)] || e.message, 'loi'); return; }
    b.trang_thai = tt; bao(`Đã chuyển bình luận của ${b.ten_hien_thi} sang "${TRANG_THAI[tt]}".`, 'tot');
    await napDuLieu(); veTab();
  }
  async function xoa(b) {
    if (!window.confirm(`Xóa hẳn bình luận của ${b.ten_hien_thi}? Không khôi phục được.`)) return;
    const { error: e } = await an(kn.rpc('qt_xoa_binh_luan', { p_id: b.id }));
    if (e) { bao(LOI[maLoi(e)] || e.message, 'loi'); return; }
    bao('Đã xóa bình luận.', 'tot');
    await napDuLieu(); veTab();
  }
  function theBL(b) {
    const nut = [];
    if (b.trang_thai !== 'hien') nut.push(el('button', { type: 'button', class: 'ql-chinh', text: b.trang_thai === 'cho_duyet' ? 'Duyệt' : 'Hiện lại', onclick: () => doiTrangThai(b, 'hien') }));
    if (b.trang_thai !== 'an') nut.push(el('button', { type: 'button', class: 'ql-phu', text: 'Ẩn', onclick: () => doiTrangThai(b, 'an') }));
    nut.push(el('button', { type: 'button', class: 'ql-xoa', text: 'Xóa', onclick: () => xoa(b) }));
    return el('li', { 'data-trang-thai': b.trang_thai },
      el('div', { class: 'ql-dau' }, el('b', { text: b.ten_hien_thi }), el('span', { text: b.email || '' }),
        el('span', { class: 'ql-nhom', text: b.trong_truong ? 'Trong trường' : 'Ngoài trường' }), el('span', { class: 'ql-tt', text: TRANG_THAI[b.trang_thai] })),
      el('div', { class: 'ql-phu-de', text: `${tenCua(b.bai)} · ${b.ngon_ngu === 'en' ? 'bản tiếng Anh' : 'bản tiếng Việt'} · ${ngay(b.tao_luc)}` }),
      el('p', { text: b.noi_dung }), el('div', { class: 'ql-nut' }, ...nut));
  }
  function veTab() {
    for (const n of thanhTab.children) n.setAttribute('aria-selected', String(n.dataset.tab === tab));
    if (tab === 'thong_ke') {
      const tong = thongKe.reduce((t, r) => { for (const k of Object.keys(r)) if (k !== 'bai') t[k] = (t[k] || 0) + Number(r[k]); return t; }, {});
      const cot = ['Bài', 'Thích (trong trường)', 'Không thích (trong trường)', 'Thích (ngoài trường)', 'Không thích (ngoài trường)', 'Bình luận đang hiện', 'Chờ duyệt', 'Đã ẩn'];
      const k = ['thich_trong', 'khong_thich_trong', 'thich_ngoai', 'khong_thich_ngoai', 'binh_luan_hien', 'binh_luan_cho', 'binh_luan_an'];
      const dong = thongKe.map((r) => [tenCua(r.bai), ...k.map((x) => Number(r[x]))]);
      vung.replaceChildren(
        el('div', { class: 'ql-bang-cuon' }, el('table', {},
          el('thead', {}, el('tr', {}, ...cot.map((c) => el('th', { text: c })))),
          el('tbody', {}, ...(dong.length ? dong.map((d) => el('tr', {}, ...d.map((x) => el('td', { text: String(x) })))) : [el('tr', {}, el('td', { colspan: String(cot.length), text: 'Chưa có đánh giá hay bình luận nào.' }))])),
          dong.length ? el('tfoot', {}, el('tr', {}, el('td', { text: 'Tổng' }), ...k.map((x) => el('td', { text: String(tong[x] || 0) })))) : null)),
        el('div', { class: 'ql-nut' },
          el('button', { type: 'button', class: 'ql-phu', text: 'Tải bảng thống kê (CSV)', onclick: () => taiCsv(`thong-ke-danh-gia-${homNay()}.csv`, cot, dong) }),
          el('button', { type: 'button', class: 'ql-phu', text: 'Tải toàn bộ bình luận (CSV)', onclick: () => taiCsv(`binh-luan-${homNay()}.csv`,
            ['Bài', 'Ngôn ngữ', 'Tên hiển thị', 'Email', 'Nhóm', 'Trạng thái', 'Thời gian', 'Nội dung'],
            dsBL.map((b) => [tenCua(b.bai), b.ngon_ngu, b.ten_hien_thi, b.email, b.trong_truong ? 'Trong trường' : 'Ngoài trường', TRANG_THAI[b.trang_thai], ngay(b.tao_luc), b.noi_dung])) })));
      return;
    }
    const loc = tab === 'cho_duyet' ? dsBL.filter((b) => b.trang_thai === 'cho_duyet') : dsBL;
    vung.replaceChildren(loc.length ? el('ol', { class: 'ql-ds' }, ...loc.map(theBL)) : el('p', { class: 'ql-rong', text: tab === 'cho_duyet' ? 'Không có bình luận nào chờ duyệt.' : 'Chưa có bình luận nào.' }));
  }
  if (await napDuLieu()) veTab();
}

async function khoiDong() {
  document.head.append(el('style', { text: cssKhoi }));
  goc.replaceChildren(el('h1', { text: 'Quản lý bình luận và đánh giá' }), el('p', { class: 'ql-phu-de', text: TEN_KHO.vi.ten + ' - ' + TEN_KHO.vi.phatTrien }), tb, thanTrang);
  if (!CH.supabaseUrl || !CH.supabaseKey) {
    thanTrang.replaceChildren(el('p', { class: 'ql-loi', text: 'Chưa cấu hình Supabase: điền phanHoi.supabaseUrl và phanHoi.supabaseKey trong config.js rồi build lại (xem docs/HUONG_DAN_BINH_LUAN.md).' }));
    return;
  }
  const loiDN = docLoiDangNhap();
  kn = taoKetNoi(CH);
  const { data } = await an(kn.auth.getSession());
  donDiaChi();
  if (loiDN) bao('Đăng nhập chưa thành công: ' + loiDN, 'loi');
  await fetch('../manifest.json', { cache: 'no-cache' }).then((r) => r.json()).then((m) => {
    for (const a of m.animations || []) if (a.ngonNgu !== 'en') tenBai[a.slug] = a.ten;
  }).catch(() => {});
  let hienTai = data && data.session ? data.session.user : null;
  if (hienTai) await veQuanLy(hienTai); else veDangNhap();
  kn.auth.onAuthStateChange((_, p) => {
    const moi = p ? p.user : null;
    if ((moi && moi.id) === (hienTai && hienTai.id)) return;
    hienTai = moi; bao('');
    if (moi) veQuanLy(moi); else veDangNhap();
  });
}
khoiDong();
