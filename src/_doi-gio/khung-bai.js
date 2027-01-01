// Khung chung của ba bản xem thử: thanh tên cảnh, dòng ghi chú và nguồn, đăng ký với bộ khung của kho.
import { W, H, TOP, SRC_Y, C, F, ST, ng, coChu, dayDu, toiGian, rrect, dongChu } from '../hoan-luu-nhiet-muoi/ve-chung.js';

export const NGUON = ng('Nguồn: ERA5 1991–2020 (Copernicus, ECMWF), qua WeatherBench 2; Trần Công Minh (2007), chương 7; Segar; NOAA JetStream; Met Office; Natural Earth',
  'Sources: ERA5 1991–2020 (Copernicus, ECMWF) via WeatherBench 2; Tran Cong Minh (2007), chapter 7; Segar; NOAA JetStream; Met Office; Natural Earth');
export const truotThang = (giaTri) => ({ id: 'thang', loai: 'truot', nhan: ng('Tháng', 'Month'), min: 1, max: 12, buoc: 1, giaTri });
/** canh: [{ id, ten, ve(c, t giây trong cảnh, dk), giay | lap, dieuKhien, ghiChu }]. */
export function dung(canh, moTa) {
  let dau = 0; const DS = canh.map((k) => { const o = { ...k }; if (k.giay) { o.batDau = dau; dau += k.giay; o.ketThuc = dau; } return o; }), dk = {};
  for (const k of DS) for (const d of k.dieuKhien || []) dk[k.id] = { ...(dk[k.id] || {}), [d.id]: d.giaTri };
  let cv = null, ctx = null, dpr = 1, dangXem = DS[0].id;
  const khung = (c, i) => {
    const k = DS[i]; c.fillStyle = C.navy; c.fillRect(0, 0, W, 80); c.fillStyle = C.orange; c.fillRect(0, 80, W, 6);
    if (toiGian()) dongChu(c, k.ten, 28, 62, 60, { w: 700, color: '#fff', maxW: W - 56 });
    else if (coChu()) { const s = ng('Cảnh ', 'Scene ') + (i + 1) + ' / ' + DS.length; c.font = F(30, 600); const w = c.measureText(s).width + 30; dongChu(c, k.ten, 32, 56, 44, { w: 700, color: '#fff', maxW: W - w - 90 }); rrect(c, W - 28 - w, 17, w, 46, 23); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.stroke(); dongChu(c, s, W - 13 - w, 50, 30, { w: 600, color: '#fff' }); }
    c.fillStyle = '#fff'; c.fillRect(0, SRC_Y, W, H - SRC_Y); c.fillStyle = '#DCE5EF'; c.fillRect(0, SRC_Y, W, 1);
    if (dayDu()) { dongChu(c, k.ghiChu, W / 2, SRC_Y + 42, 24, { align: 'center', color: C.slate, maxW: W - 40 }); dongChu(c, NGUON, W / 2, SRC_Y + 88, 22, { align: 'center', it: true, color: C.slate, maxW: W - 40 }); }
  };
  HMO.dangKy({
    canh: DS.map(({ id, batDau, ketThuc, lap, dieuKhien }) => (lap != null ? { id, lap, dieuKhien } : { id, batDau, ketThuc })), thoiLuong: dau,
    khoiTao(san, mt) {
      dpr = mt.dpr; ST.dpr = dpr; ST.giam = !!mt.giamChuyenDong; cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx = cv.getContext('2d');
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', ((window.HMO_NOIDUNG || {}).ten || '') + '. ' + moTa); san.append(cv);
      if (document.fonts && document.fonts.load) Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 36px "Be Vietnam Pro"`, 'Lực ạ'))).then(() => HMO.yeuCauVe(), () => {});
    },
    ve(t, id) {
      let i = DS.findIndex((k) => k.id === id); if (i < 0) i = 0; const k = DS[i], c = ctx; dangXem = k.id;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); c.setLineDash([]); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      c.save(); c.beginPath(); c.rect(0, TOP, W, SRC_Y - TOP); c.clip(); k.ve(c, k.lap != null ? t : t - k.batDau, dk[k.id] || {}); c.restore(); khung(c, i);
    },
    datNhan(m) { ST.muc = m; },
    khiDoi(id, v) { const o = (dk[dangXem] = dk[dangXem] || {}); o[id] = id === 'thang' ? +v : v; for (const k of DS) if ((k.dieuKhien || []).some((d) => d.id === id)) (dk[k.id] = dk[k.id] || {})[id] = o[id]; },
    huy() { cv.remove(); },
  });
}
