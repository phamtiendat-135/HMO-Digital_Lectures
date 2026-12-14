// Phần dùng chung của khối bình luận trong bài và trang quản lý: kết nối Supabase, chuỗi lỗi, tiện ích DOM.
// Khóa trong config.js là khóa công khai (publishable / anon) của Supabase: được phép nằm trong trang web,
// mọi quyền được giới hạn ở máy chủ bằng supabase/phan-hoi.sql. Không bao giờ đặt khóa bí mật (secret / service_role) ở đây.
import { createClient } from '@supabase/supabase-js';

let ketNoi = null;
export function taoKetNoi(cauHinh) {
  if (!ketNoi) {
    ketNoi = createClient(cauHinh.supabaseUrl, cauHinh.supabaseKey, {
      auth: { flowType: 'implicit', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, storageKey: 'hmo-phan-hoi' },
    });
  }
  return ketNoi;
}

export const el = (the, thuocTinh = {}, ...con) => {
  const e = document.createElement(the);
  for (const [k, v] of Object.entries(thuocTinh)) {
    if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...con.filter((x) => x != null && x !== false));
  return e;
};

// Địa chỉ quay về sau khi đăng nhập: trang hiện tại, bỏ phần # (Supabase trả phiên đăng nhập qua #).
export const diaChiQuayVe = () => location.origin + location.pathname + location.search;

// Supabase trả lỗi đăng nhập qua #error_description=…; đọc trước khi tạo kết nối rồi xóa khỏi thanh địa chỉ.
export function docLoiDangNhap() {
  const h = new URLSearchParams(location.hash.replace(/^#/, ''));
  return h.get('error_description') || h.get('error') || '';
}
export function donDiaChi() {
  if (/(^#|&)(access_token|refresh_token|error|error_description|type)=/.test(location.hash)) {
    try { history.replaceState(history.state, '', diaChiQuayVe()); } catch { /* trình duyệt cũ: để nguyên */ }
  }
}

export const KHOA_QUAY_LAI = 'hmo-phan-hoi-quay-lai';
export function ghiQuayLai() { try { sessionStorage.setItem(KHOA_QUAY_LAI, '1'); } catch { /* chế độ riêng tư */ } }
export function layQuayLai() {
  try { const c = sessionStorage.getItem(KHOA_QUAY_LAI); sessionStorage.removeItem(KHOA_QUAY_LAI); return !!c; } catch { return false; }
}

export function maLoi(loi) {
  const m = String((loi && (loi.message || loi.error_description)) || loi || '');
  if (/qua_nhanh/.test(m)) return 'qua-nhanh';
  if (/rate limit|too many|security purposes|429/i.test(m)) return 'qua-nhieu-email';
  if (/khong_co_quyen|42501|permission denied|row-level security/i.test(m)) return 'khong-quyen';
  if (/can_dang_nhap|JWT|not authenticated|session/i.test(m)) return 'dang-nhap';
  if (/Failed to fetch|NetworkError|Load failed|network/i.test(m)) return 'mang';
  return 'khac';
}

export function tenMacDinh(nguoiDung) {
  const md = (nguoiDung && nguoiDung.user_metadata) || {};
  return String(md.full_name || md.name || '').trim().slice(0, 60);
}
