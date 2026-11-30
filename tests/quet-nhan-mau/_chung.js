// Khung dùng chung cho các trang mẫu của bộ quét nhãn: một canvas 1440 × 1080, vẽ bằng hàm ve(g, t) của từng mẫu.
// Trang mẫu chỉ dùng để tự kiểm bộ quét (tests/quet-nhan.spec.js); không phải animation phát hành.
export function dangKyMau({ canh, ve }) {
  let g = null, muc = 'day-du';
  window.HMO.dangKy({
    canh, thoiLuong: canh.reduce((a, c) => Math.max(a, c.ketThuc || 0), 0),
    khoiTao(sk, mt) {
      const cv = document.createElement('canvas');
      cv.width = 1440 * mt.dpr; cv.height = 1080 * mt.dpr;
      cv.style.cssText = 'width:1440px;height:1080px';
      sk.append(cv);
      g = cv.getContext('2d'); g.scale(mt.dpr, mt.dpr);
    },
    ve(t, id) {
      g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 1440, 1080);
      g.fillStyle = '#0F1E3A'; g.font = '700 48px "Be Vietnam Pro",sans-serif'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
      g.fillText('Trang mẫu: ' + id, 40, 70);
      if (muc !== 'tat') ve(g, t, id, muc);
    },
    datNhan(m) { muc = m; },
  });
}
export const chu = (g, s, x, y, o = {}) => {
  g.font = `${o.dam || 600} ${o.co || 32}px "Be Vietnam Pro",sans-serif`;
  g.textAlign = o.canh || 'left'; g.textBaseline = 'middle';
  if (o.vien) { g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = '#FFFFFF'; g.strokeText(s, x, y); }
  g.fillStyle = o.mau || '#0F1E3A'; g.fillText(s, x, y);
};
export const cham = (g, x, y) => { g.beginPath(); g.arc(x, y, 14, 0, 2 * Math.PI); g.fillStyle = '#F07800'; g.fill(); };
