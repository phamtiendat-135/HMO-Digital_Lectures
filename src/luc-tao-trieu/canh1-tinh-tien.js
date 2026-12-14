// Cảnh 1: Trái Đất tịnh tiến quanh khối tâm chung CM. Nhìn từ cực Bắc, quay ngược chiều kim đồng hồ.
import { tt, MAU, TI_SO_CM, TAU, nghin, CM_KM, nen, chu, nhanNgoai, trongCung, tieuDe, chanTrang, tron, doan, matTrang, ng } from './chung.js';

const LAP = 7, N = 8;
const st = { ma: true, duong: true, trang: true };
const CX = 720, CY = 545, R = 150, RC = R * TI_SO_CM, RM = 330, RMT = 24;

// Ba điểm mẫu: độ lệch so với tâm Trái Đất, tính bằng bán kính Trái Đất (y hướng lên).
const DIEM = [
  { ten: 'A', lech: [-1, 0], mau: 'rgba(192,57,43,0.6)', ve(g, x, y, s) { tron(g, x, y, s, '#C0392B', MAU.navy, 2); } },
  { ten: 'B', lech: [-0.35, 0.86], mau: 'rgba(240,120,0,0.65)', ve(g, x, y, s) {
    g.beginPath(); g.moveTo(x, y - s * 1.15); g.lineTo(x + s * 1.1, y + s * 0.8); g.lineTo(x - s * 1.1, y + s * 0.8); g.closePath();
    g.fillStyle = MAU.cam; g.fill(); g.lineWidth = 2; g.strokeStyle = MAU.navy; g.stroke(); } },
  { ten: 'C', lech: [0, 0], mau: 'rgba(140,110,40,0.65)', ve(g, x, y, s) {
    g.fillStyle = MAU.vang; g.fillRect(x - s * 0.9, y - s * 0.9, s * 1.8, s * 1.8);
    g.lineWidth = 2; g.strokeStyle = MAU.navy; g.strokeRect(x - s * 0.9, y - s * 0.9, s * 1.8, s * 1.8); } },
];

/** Tâm Trái Đất tại góc a (rad), toạ độ sân khấu. Mặt Trăng luôn ở phía đối diện qua CM. */
export const tamTraiDat = (a) => [CX + RC * Math.cos(a), CY - RC * Math.sin(a)];
export const viTriTrang = (a) => [CX - RM * Math.cos(a), CY + RM * Math.sin(a)];

export default {
  id: 'tinh-tien', lap: LAP,
  moTa: ng('Trái Đất và Mặt Trăng quay quanh khối tâm chung CM. Trái Đất chỉ tịnh tiến: ba điểm A, B, C vẽ ba đường tròn bằng nhau.', 'The Earth and the Moon revolve around their common center of mass CM. The Earth only translates: points A, B and C trace three equal circles.'),
  dieuKhien: [
    { id: 'c1-tam-thoi-diem', loai: 'bat-tat', nhan: ng('8 thời điểm chồng lên nhau', '8 moments overlaid'), giaTri: true },
    { id: 'c1-duong-tron', loai: 'bat-tat', nhan: ng('Đường tròn của A, B, C', 'Circles of A, B, C'), giaTri: true },
    { id: 'c1-mat-trang', loai: 'bat-tat', nhan: ng('Mặt Trăng', 'Moon'), giaTri: true },
    { id: 'c1-thoi-diem', loai: 'truot', nhan: ng('Tua tới thời điểm', 'Jump to moment'), min: 0, max: 355, buoc: 5, giaTri: 0, donVi: '°' },
  ],
  khiDoi(id, v) {
    if (id === 'c1-tam-thoi-diem') st.ma = v; else if (id === 'c1-duong-tron') st.duong = v; else if (id === 'c1-mat-trang') st.trang = v;
    else if (id === 'c1-thoi-diem') { window.HMO.phat(false); window.HMO.tua(v / 360 * LAP); }
  },
  ve(g, t) {
    const a = TAU * t / LAP;
    nen(g);
    tieuDe(g, ng('Trái Đất tịnh tiến quanh khối tâm chung CM', 'The Earth translates around the barycenter CM'),
      ng(`A, B trên mặt đất, C ở tâm: ba đường tròn bằng nhau, bán kính ${nghin(CM_KM)} km.`, `A, B on the surface, C at the center: equal circles, radius ${nghin(CM_KM)} km.`));
    chanTrang(g, ng('Nhìn từ cực Bắc. Không theo tỉ lệ: khoảng cách Trái Đất – Mặt Trăng thu ngắn. Vòng mờ: tám thời điểm trong một vòng.', 'Seen from the North Pole. Not to scale: Earth–Moon distance shortened. Faint rings: eight moments in one orbit.'));
    if (st.ma) {
      for (let i = 0; i < N; i++) {
        const ai = i * TAU / N, [x, y] = tamTraiDat(ai);
        tron(g, x, y, R, i % 2 ? 'rgba(140,110,190,0.16)' : 'rgba(27,78,143,0.16)', 'rgba(96,192,240,0.75)', 1.5);
        g.globalAlpha = 0.55;
        DIEM.forEach((m) => m.ve(g, x + m.lech[0] * R, y - m.lech[1] * R, R * 0.055));
        g.globalAlpha = 1;
      }
    }
    if (st.duong) DIEM.forEach((m) => { g.setLineDash([7, 7]); tron(g, CX + m.lech[0] * R, CY - m.lech[1] * R, RC, null, null); g.strokeStyle = m.mau; g.lineWidth = 2.5; g.stroke(); g.setLineDash([]); });

    const [ex, ey] = tamTraiDat(a);
    let mx = 0, my = 0;
    if (st.trang) {
      for (let i = 0; i < N; i++) { const [x, y] = viTriTrang(i * TAU / N); tron(g, x, y, RMT * 0.72, 'rgba(195,200,208,0.5)', 'rgba(84,110,143,0.5)', 1.5); }
      [mx, my] = viTriTrang(a);
      doan(g, ex, ey, mx, my, MAU.slate, 2, [9, 7]);
      matTrang(g, mx, my, RMT);
    }
    // Trái Đất hiện thời: chỉ tịnh tiến, đường xích đạo giữ nguyên hướng.
    tron(g, ex, ey, R, 'rgba(27,78,143,0.88)', MAU.navy, 3);
    doan(g, ex - R, ey, ex + R, ey, 'rgba(255,255,255,0.4)', 2);
    const vt = DIEM.map((m) => [ex + m.lech[0] * R, ey - m.lech[1] * R]);
    DIEM.forEach((m, i) => m.ve(g, vt[i][0], vt[i][1], R * 0.085));
    tron(g, CX, CY, 9, MAU.navy, '#FFFFFF', 2.5);

    // Nhãn đặt theo quy tắc cố định (không dò chỗ): mỗi nhãn là hàm liên tục của vị trí vật mang nó.
    const toiGian = tt.muc === 'toi-gian';
    const oDiem = { co: 32, dam: 700, mau: '#FFFFFF', vien: MAU.navy, khoa: true };
    const [[xa, ya], [xb, yb], [xc, yc]] = vt;
    // A bên trái điểm, B ngay trên điểm, C bên phải điểm (độ lệch cố định)
    chu(g, 'A', xa - 20, ya, { ...oDiem, can: 'right', goc: 'middle' });
    chu(g, 'B', xb, yb - 22, { ...oDiem, can: 'center', goc: 'bottom' });
    chu(g, 'C', xc + 18, yc, { ...oDiem, can: 'left', goc: 'middle' });
    if (toiGian) {
      // Mức tối giản: nhãn to, quanh CM không có chỗ nào trống suốt vòng; nhãn đứng yên dưới CM 190 px, có đường dẫn.
      doan(g, CX, CY + 12, CX, CY + 152, MAU.slate, 2, [6, 6]);
      chu(g, 'CM', CX, CY + 190, { ...oDiem, can: 'center', goc: 'middle' });
    } else if (trongCung(a, 310, 55)) {
      // Trái Đất ở góc 310°–55°: A đi qua ngay dưới CM, nhãn CM sang phải (cung dài 105°, tức 2 s, để không đổi phía dồn dập)
      chu(g, 'CM', CX + 18, CY, { ...oDiem, can: 'left', goc: 'middle' });
    } else chu(g, 'CM', CX, CY + 18, { ...oDiem, can: 'center', goc: 'top' });
    // Mặt Trăng: phía ngoài đĩa theo hướng bán kính từ CM, cách mép 8 px
    if (st.trang) nhanNgoai(g, ng('Mặt Trăng', 'Moon'), mx, my, RMT, mx - CX, my - CY, 8, { co: 30, dam: 700, mau: MAU.navy, khoa: true });
    if (toiGian) {
      // Mức tối giản (S-17): độ lệch cố định so với tâm Trái Đất, phía trên đĩa và trên nhãn B (chữ 60 px rộng gần bằng đĩa,
      // trong đĩa không đủ chỗ), có đường dẫn tới mép đĩa. Mặt Trăng luôn ở phía đối diện qua CM nên không tới gần nhãn.
      doan(g, ex, ey - 232, ex, ey - R - 6, MAU.slate, 6, [14, 10]);   // nét 6 px sân khấu: vẫn thấy được ở khung dọc
      chu(g, ng('Trái Đất', 'Earth'), ex, ey - 270, { co: 30, dam: 700, mau: MAU.navy, can: 'center', goc: 'middle', khoa: true });
    } else {
      // Mức đầy đủ: trong đĩa, ở nửa không có CM; đổi phía với độ trễ 10° quanh lúc tâm Trái Đất ngang CM
      const tren = trongCung(a, 10, 190);   // Trái Đất ở phía trên CM: CM nằm ở nửa dưới đĩa, nhãn đặt ở nửa trên
      chu(g, ng('Trái Đất', 'Earth'), ex, tren ? ey - R * 0.4 : ey + R * 0.5, { co: 30, dam: 700, mau: '#FFFFFF', vien: MAU.navy, can: 'center', goc: 'middle' });
    }
  },
};
