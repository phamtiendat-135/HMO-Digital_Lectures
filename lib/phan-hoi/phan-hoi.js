// Khối "Đánh giá và bình luận" dưới mỗi bài. Bộ khung (lib/khung.js) chỉ tải tệp này (assets/phan-hoi.js)
// khi khối sắp lọt vào màn hình, trên trang chạy qua mạng, và khi config.js có phanHoi.supabaseUrl.
// Dùng: window.HMO_PHAN_HOI.gan(phanTuSection, { cauHinh, bai, ngonNgu, cuonToi })
import cssKhoi from './phan-hoi.css';
import { CHUOI } from './chuoi.js';
import { taoKetNoi, el, diaChiQuayVe, docLoiDangNhap, donDiaChi, ghiQuayLai, layQuayLai, maLoi, tenMacDinh } from './chung.js';

const MOI_LAN = 20;
// Truy vấn Supabase chỉ là thenable (không có .catch): bọc lại để lỗi mạng cũng trả về { error }.
const an = (p) => Promise.resolve(p).catch((x) => ({ error: x }));
const KHOA_TEN = 'hmo-ten-hien-thi';
const ICON_GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.2C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.6 0 20.2 0 24s.9 7.4 2.7 10.7l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.2-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
const ICON_THICH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6c-.4.4-.6.9-.6 1.4v10c0 1.1.9 2 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z"/></svg>';

function chenCss() {
  if (document.getElementById('hmo-phan-hoi-css')) return;
  document.head.append(el('style', { id: 'hmo-phan-hoi-css', text: cssKhoi }));
}
const docTen = () => { try { return localStorage.getItem(KHOA_TEN) || ''; } catch { return ''; } };
const ghiTen = (t) => { try { localStorage.setItem(KHOA_TEN, t); } catch { /* bỏ qua */ } };

export async function gan(goc, { cauHinh, bai, ngonNgu = 'vi', cuonToi } = {}) {
  const T = CHUOI[ngonNgu === 'en' ? 'en' : 'vi'];
  chenCss();
  goc.hidden = false;
  goc.classList.add('ph');
  const loiDangNhap = docLoiDangNhap();
  const quayLai = layQuayLai() || /access_token=/.test(location.hash);
  const kn = taoKetNoi(cauHinh);
  // Chờ Supabase đọc phiên đăng nhập trong địa chỉ (link email / Google) rồi mới dọn địa chỉ.
  let phien = null;
  try { phien = (await kn.auth.getSession()).data.session; } catch { /* mạng lỗi: coi như chưa đăng nhập */ }
  donDiaChi();

  const S = { nguoi: phien ? phien.user : null, thich: 0, khongThich: 0, cuaToi: 0, ds: [], het: false, tong: 0, dangGuiVote: false };

  // ---------- dựng khung ----------
  const nutVote = (gt, nhan) => el('button', { type: 'button', class: 'ph-vote', 'data-gia-tri': String(gt), 'aria-pressed': 'false', onclick: () => datVote(gt) });
  const nutThich = nutVote(1, T.thich), nutKhong = nutVote(-1, T.khongThich);
  const veNutVote = () => {
    for (const [nut, gt, nhan, so] of [[nutThich, 1, T.thich, S.thich], [nutKhong, -1, T.khongThich, S.khongThich]]) {
      nut.innerHTML = ICON_THICH;
      nut.append(el('span', { text: nhan }), el('b', { text: String(so) }));
      nut.setAttribute('aria-pressed', S.cuaToi === gt ? 'true' : 'false');
      nut.setAttribute('aria-label', `${nhan}: ${so}`);
    }
  };
  const thongBao = el('p', { class: 'ph-tb', role: 'status', 'aria-live': 'polite' });
  const bao = (chu, loai = '') => { thongBao.textContent = chu; thongBao.dataset.loai = loai; };
  const taiKhoan = el('div', { class: 'ph-tai-khoan' });
  const form = el('form', { class: 'ph-form', hidden: true, novalidate: true });
  const tieuDeDs = el('h4', { class: 'ph-tieu-de-ds' });
  const ds = el('ol', { class: 'ph-ds' });
  const nutThem = el('button', { type: 'button', class: 'ph-them', hidden: true, text: T.xemThem, onclick: () => taiBinhLuan(false) });

  goc.replaceChildren(
    el('h3', { text: T.tieuDe }),
    el('div', { class: 'ph-danh-gia', role: 'group', 'aria-label': T.danhGiaBai }, nutThich, nutKhong),
    taiKhoan, form, thongBao,
    el('p', { class: 'ph-rieng-tu', text: T.riengTu }),
    tieuDeDs, ds, nutThem,
  );
  veNutVote();
  if (loiDangNhap) bao(T.loiDangNhap + loiDangNhap, 'loi');

  // ---------- đăng nhập ----------
  function veTaiKhoan() {
    if (S.nguoi) {
      const email = S.nguoi.email || '';
      taiKhoan.replaceChildren(el('p', {}, T.daDangNhap, el('b', { text: email }), ' · ',
        el('button', { type: 'button', class: 'ph-lien-ket', text: T.dangXuat, onclick: async () => { await kn.auth.signOut().catch(() => {}); } })));
      veForm();
      return;
    }
    form.hidden = true;
    const o = el('input', { type: 'email', name: 'email', autocomplete: 'email', inputmode: 'email', required: true, placeholder: 'ten@hus.edu.vn', 'aria-label': T.emailNhan });
    const nut = el('button', { type: 'submit', class: 'ph-chinh', text: T.guiLink });
    const fEmail = el('form', { class: 'ph-email', novalidate: true }, o, nut);
    fEmail.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = o.value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { bao(T.emailSai, 'loi'); o.focus(); return; }
      nut.disabled = true; nut.textContent = T.dangGuiLink;
      const { error } = await an(kn.auth.signInWithOtp({ email, options: { emailRedirectTo: diaChiQuayVe(), shouldCreateUser: true } }));
      nut.disabled = false; nut.textContent = T.guiLink;
      if (error) { bao(T.loi[maLoi(error)] || T.loi.khac, 'loi'); return; }
      bao(T.daGuiLink(email), 'tot');
    });
    const nutGoogle = el('button', { type: 'button', class: 'ph-google', onclick: async () => {
      ghiQuayLai();
      const { error } = await an(kn.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: diaChiQuayVe(), queryParams: { prompt: 'select_account' } } }));
      if (error) bao(T.loi[maLoi(error)] || T.loi.khac, 'loi');
    } });
    nutGoogle.innerHTML = ICON_GOOGLE;
    nutGoogle.append(el('span', { text: T.google }));
    // Mặc định chỉ đăng nhập bằng Google. Link qua email chỉ bật khi Supabase đã có hộp thư gửi đi riêng (SMTP).
    const khoi = [el('p', { class: 'ph-can-dn', text: T.canDangNhap })];
    if (cauHinh.dangNhapGoogle !== false) khoi.push(nutGoogle);
    if (cauHinh.dangNhapEmail) {
      if (cauHinh.dangNhapGoogle !== false) khoi.push(el('p', { class: 'ph-hoac', text: T.hoacEmail }));
      khoi.push(el('p', { class: 'ph-goi-y', text: T.emailGoiY }), fEmail);
    }
    taiKhoan.replaceChildren(...khoi);
  }

  // ---------- viết bình luận ----------
  function veForm() {
    const oTen = el('input', { type: 'text', name: 'ten', maxlength: '60', autocomplete: 'name', required: true, value: docTen() || tenMacDinh(S.nguoi) });
    const oND = el('textarea', { name: 'noi-dung', rows: '3', maxlength: '2000', required: true, placeholder: T.goiY });
    const dem = el('small', { class: 'ph-dem', text: T.conLai(2000) });
    oND.addEventListener('input', () => { dem.textContent = T.conLai(2000 - oND.value.length); });
    const nut = el('button', { type: 'submit', class: 'ph-chinh', text: T.gui });
    const laTrongTruong = /@hus\.edu\.vn$/i.test(S.nguoi.email || '');
    form.replaceChildren(
      el('label', {}, el('span', { text: T.tenNhan }), oTen),
      el('label', {}, el('span', { text: T.noiDungNhan }), oND),
      el('div', { class: 'ph-hang' }, dem, nut),
      laTrongTruong ? null : el('p', { class: 'ph-goi-y', text: T.ghiChuNgoai }),
    );
    form.hidden = false;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const ten = oTen.value.trim(), nd = oND.value.trim();
      if (!ten) { bao(T.thieuTen, 'loi'); oTen.focus(); return; }
      if (!nd) { bao(T.thieuNoiDung, 'loi'); oND.focus(); return; }
      nut.disabled = true; nut.textContent = T.dangGui;
      const { data, error } = await an(kn.from('binh_luan').insert({ bai, ngon_ngu: ngonNgu === 'en' ? 'en' : 'vi', ten_hien_thi: ten, noi_dung: nd })
        .select('id,bai,ngon_ngu,user_id,ten_hien_thi,noi_dung,trong_truong,trang_thai,tao_luc').single());
      nut.disabled = false; nut.textContent = T.gui;
      if (error) { bao(T.loi[maLoi(error)] || T.loi.khac, 'loi'); return; }
      ghiTen(ten);
      oND.value = ''; dem.textContent = T.conLai(2000);
      S.ds.unshift(data); S.tong += 1;
      veDs();
      bao(data.trang_thai === 'hien' ? T.daGui : T.daGuiChoDuyet, 'tot');
    };
  }

  // ---------- đánh giá ----------
  async function taiVote() {
    const { data, error } = await an(kn.rpc('so_danh_gia', { p_bai: bai }));
    if (error || !data || !data[0]) return;
    S.thich = Number(data[0].thich) || 0; S.khongThich = Number(data[0].khong_thich) || 0; S.cuaToi = Number(data[0].cua_toi) || 0;
    veNutVote();
  }
  async function datVote(gt) {
    if (!S.nguoi) { bao(T.canDangNhap, 'loi'); const o = taiKhoan.querySelector('input, button'); if (o) o.focus(); return; }
    if (S.dangGuiVote) return;
    S.dangGuiVote = true;
    const moi = S.cuaToi === gt ? 0 : gt;
    const cu = { ...S };
    // Đổi ngay trên màn hình, sai thì trả lại.
    if (S.cuaToi === 1) S.thich -= 1; if (S.cuaToi === -1) S.khongThich -= 1;
    if (moi === 1) S.thich += 1; if (moi === -1) S.khongThich += 1;
    S.cuaToi = moi; veNutVote();
    const { data, error } = await an(kn.rpc('dat_danh_gia', { p_bai: bai, p_gia_tri: moi, p_ngon_ngu: ngonNgu === 'en' ? 'en' : 'vi' }));
    S.dangGuiVote = false;
    if (error || !data || !data[0]) { S.thich = cu.thich; S.khongThich = cu.khongThich; S.cuaToi = cu.cuaToi; veNutVote(); bao(T.loi[maLoi(error)] || T.loi.khac, 'loi'); return; }
    S.thich = Number(data[0].thich) || 0; S.khongThich = Number(data[0].khong_thich) || 0; S.cuaToi = Number(data[0].cua_toi) || 0;
    veNutVote();
  }

  // ---------- danh sách bình luận ----------
  const dinhDangNgay = (s) => { try { return new Date(s).toLocaleString(T.ngonNgu, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };
  function oBinhLuan(b) {
    const cuaToi = S.nguoi && b.user_id === S.nguoi.id;
    const dau = el('div', { class: 'ph-dau' }, el('b', { text: b.ten_hien_thi }),
      b.trong_truong ? el('span', { class: 'ph-nhan', title: T.trongTruongGoiY, text: T.trongTruongNhan }) : null,
      el('time', { datetime: b.tao_luc, text: dinhDangNgay(b.tao_luc) }),
      b.trang_thai !== 'hien' ? el('span', { class: 'ph-cho', text: T.choDuyet }) : null);
    if (cuaToi) dau.append(el('button', { type: 'button', class: 'ph-lien-ket ph-xoa', text: T.xoa, onclick: () => xoa(b) }));
    return el('li', { 'data-id': String(b.id), 'data-trang-thai': b.trang_thai }, dau, el('p', { text: b.noi_dung }));
  }
  function veDs() {
    tieuDeDs.textContent = T.soBinhLuan(S.tong);
    ds.replaceChildren(...(S.ds.length ? S.ds.map(oBinhLuan) : [el('li', { class: 'ph-rong', text: T.chuaCo })]));
    nutThem.hidden = S.het;
  }
  async function taiBinhLuan(dau) {
    const tu = dau ? 0 : S.ds.length;
    const { data, error, count } = await an(kn.from('binh_luan')
      .select('id,bai,ngon_ngu,user_id,ten_hien_thi,noi_dung,trong_truong,trang_thai,tao_luc', { count: 'exact' })
      .eq('bai', bai).order('tao_luc', { ascending: false }).range(tu, tu + MOI_LAN - 1));
    if (error) { if (dau) { tieuDeDs.textContent = ''; ds.replaceChildren(el('li', { class: 'ph-rong', text: T.loiTai })); } else bao(T.loi[maLoi(error)] || T.loi.khac, 'loi'); return; }
    S.ds = dau ? data : S.ds.concat(data.filter((b) => !S.ds.some((x) => x.id === b.id)));
    S.tong = count ?? S.ds.length;
    S.het = data.length < MOI_LAN;
    veDs();
  }
  async function xoa(b) {
    if (!window.confirm(T.xacNhanXoa)) return;
    const { error } = await an(kn.from('binh_luan').delete().eq('id', b.id));
    if (error) { bao(T.loi[maLoi(error)] || T.loi.khac, 'loi'); return; }
    S.ds = S.ds.filter((x) => x.id !== b.id); S.tong = Math.max(0, S.tong - 1);
    veDs();
  }

  kn.auth.onAuthStateChange((suKien, p) => {
    const moi = p ? p.user : null;
    if ((moi && moi.id) === (S.nguoi && S.nguoi.id)) return;
    S.nguoi = moi;
    veTaiKhoan(); taiVote(); taiBinhLuan(true);
  });

  ds.replaceChildren(el('li', { class: 'ph-rong', text: T.dangTai }));
  veTaiKhoan();
  await Promise.all([taiVote(), taiBinhLuan(true)]);
  if (quayLai && typeof cuonToi === 'function') cuonToi();
}

window.HMO_PHAN_HOI = { gan };
