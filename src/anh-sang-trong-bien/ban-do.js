// Bản đồ Biển Đông và ảnh vệ tinh của bài: ảnh WebP nhúng sẵn, lớp đất liền từ đường bờ Natural Earth 1:10 triệu, chấm và nhãn hai quần đảo.
import { C, ng, rrect, oval, chu, nhanDao, dayDu, toiGian } from '../hoan-luu-nhiet-muoi/ve-chung.js';
import { doan } from '../phan-tang-nuoc-bien/ve-rieng.js';
import { PARACEL, SPRATLY } from '../van-chuyen-ekman/bando-du-lieu.js';
import { BO_BIEN, BAN_DO, ANH } from './du-lieu.js';

/** Khung bản đồ: 101–121,5°E, 3–23,5°N; mỗi độ kinh và độ vĩ dài bằng nhau. */
export const LO0 = 101, LO1 = 121.5, LA0 = 3, LA1 = 23.5;
export const khung = (x, y, w, h = w) => ({ x, y, w, h, X: (lo) => x + (lo - LO0) * w / (LO1 - LO0), Y: (la) => y + (LA1 - la) * h / (LA1 - LA0) });

/** Các vòng đường bờ, tọa độ [kinh, vĩ, …]. */
export const BO = (() => {
  const b = Uint8Array.from(atob(BO_BIEN), (k) => k.charCodeAt(0)), ds = []; let i = 0;
  const so = () => { let n = 0, d = 0, k; do { k = b[i++]; n |= (k & 127) << d; d += 7; } while (k & 128); return n; }, dau = () => { const u = so(); return u & 1 ? -(u + 1) / 2 : u / 2; };
  for (let n = so(); n > 0; n--) { const m = so(), p = new Float32Array(2 * m); let x = 0, y = 0; for (let k = 0; k < m; k++) { x += dau(); y += dau(); p[2 * k] = 100 + x * 0.005; p[2 * k + 1] = y * 0.005; } ds.push(p); }
  return ds;
})();

/* ---------- ảnh nhúng ---------- */
const IM = {}; let daTai = 0;
/** Giải mã mọi ảnh nhúng; mỗi ảnh xong thì gọi xong() để vẽ lại. */
export function taiAnh(xong) {
  for (const [nhom, ds] of [['bd', BAN_DO], ['s2', ANH]]) for (const k of Object.keys(ds)) { const im = new Image(); im.onload = () => { IM[nhom + k] = im; daTai++; xong(); }; im.src = 'data:image/webp;base64,' + ds[k]; }
}
export const coAnh = (k) => IM[k];
/** Dán ảnh vệ tinh vào khung bo góc; chưa tải xong thì để màu nước. */
export function danAnh(c, k, x, y, w, h, r = 10) { c.save(); rrect(c, x, y, w, h, r); c.clip(); c.fillStyle = '#1B4E6F'; c.fillRect(x, y, w, h); if (IM[k]) { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(IM[k], x, y, w, h); } c.restore(); c.strokeStyle = '#9FB2C8'; c.lineWidth = 1.5; rrect(c, x, y, w, h, r); c.stroke(); }

/* ---------- bản đồ ---------- */
let dpr = 1; export const datDpr = (d) => { dpr = d; };
const LOP = {};
/** Nền bản đồ (ảnh trường và đất liền), vẽ sẵn một lần cho mỗi khung và mỗi ảnh. */
export function nenBanDo(c, M, k) {
  const o = 'L' + k + [M.x, M.y, M.w, M.h].join(), kh = IM['bd' + k] ? 1 : 0; let l = LOP[o]; if (!l) l = LOP[o] = { cv: document.createElement('canvas'), kh: -1 };
  if (l.kh !== kh) {
    const d = Math.max(1, dpr), g = l.cv.getContext('2d'); l.cv.width = Math.ceil(M.w * d); l.cv.height = Math.ceil(M.h * d); g.setTransform(d, 0, 0, d, -M.x * d, -M.y * d); g.fillStyle = '#1B4E8F'; g.fillRect(M.x, M.y, M.w, M.h);
    if (kh) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(IM['bd' + k], M.x, M.y, M.w, M.h); }
    g.beginPath(); for (const p of BO) { for (let i = 0; i < p.length; i += 2) (i ? g.lineTo(M.X(p[i]), M.Y(p[i + 1])) : g.moveTo(M.X(p[i]), M.Y(p[i + 1]))); g.closePath(); }
    const s = g.createLinearGradient(0, M.y, 0, M.y + M.h); s.addColorStop(0, '#F3EBDA'); s.addColorStop(1, '#E6DBC4'); g.save(); g.shadowColor = 'rgba(8,28,60,.45)'; g.shadowBlur = 6 * d; g.fillStyle = s; g.fill('evenodd'); g.restore(); g.fillStyle = s; g.fill('evenodd'); g.strokeStyle = '#8F8062'; g.lineWidth = 1; g.lineJoin = 'round'; g.stroke(); l.kh = kh;
  }
  c.save(); rrect(c, M.x, M.y, M.w, M.h, 10); c.clip(); c.drawImage(l.cv, M.x, M.y, M.w, M.h);
  c.restore(); c.strokeStyle = '#9FB2C8'; c.lineWidth = 1.5; rrect(c, M.x, M.y, M.w, M.h, 10); c.stroke();
  if (dayDu()) for (const v of [5, 10, 15, 20]) { doan(c, M.x, M.Y(v), M.x + 12, M.Y(v), '#3A4A60', 2); chu(c, `${v}°N`, M.x + 16, M.Y(v) + 8, { sz: 24, nho: true, w: 600, color: '#3A4A60' }); }
}
/** Hai quần đảo của Việt Nam: chấm ở tọa độ thật (specs/toa-do-dao.md), nhãn đặt ở vùng biển trống bên dưới; hiện cả ở mức tối giản. */
export function quanDao(c, M) {
  for (const [lo, la] of [...PARACEL, ...SPRATLY]) { oval(c, M.X(lo), M.Y(la), 3.6, 3.6, '#0A2E5C'); oval(c, M.X(lo), M.Y(la), 2.5, 2.5, '#fff'); }
  const sz = toiGian() ? 38 : 24;
  nhanDao(c, ng('Quần đảo *Hoàng Sa*\n(Việt Nam)', '*Hoang Sa* Archipelago\n(Vietnam)'), M.X(113.4), M.Y(15.5), { sz, szTG: sz, align: 'center' });
  nhanDao(c, ng('Quần đảo *Trường Sa*\n(Việt Nam)', '*Truong Sa* Archipelago\n(Vietnam)'), M.X(112.1), M.Y(7), { sz, szTG: sz, align: 'center' });
}
export const bienDong = (c, M, lo = 115.4, la = 18.3) => chu(c, ng('Biển Đông', 'East Vietnam Sea'), M.X(lo), M.Y(la), { sz: 32, w: 700, align: 'center', color: '#fff', haloColor: C.navy });
/** Dấu điểm màu cam; to: điểm đang chọn. */
export function diem(c, x, y, chon, s) {
  const r = (toiGian() ? 30 : s ? 18 : 11) * (chon ? 1.18 : 1); if (chon) { oval(c, x, y, r + 9, r + 9, 'rgba(240,120,0,.35)'); } oval(c, x, y, r + 3, r + 3, '#fff'); oval(c, x, y, r, r, chon ? C.orange : '#B45A00'); if (s) chu(c, s, x, y + (toiGian() ? 16 : 10), { sz: 28, nho: true, szTG: 46, chinh: true, w: 700, align: 'center', color: '#fff', halo: false });
}
