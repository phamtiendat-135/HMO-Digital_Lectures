// Mẫu lỗi 1 — chữ đè chữ: nhãn "Điểm A" và "Điểm B" của hai điểm sát nhau chồng lên nhau suốt cảnh.
import { dangKyMau, chu, cham } from './_chung.js';
dangKyMau({
  canh: [{ id: 'chu-de-chu', batDau: 0, ketThuc: 3 }],
  ve(g) {
    cham(g, 600, 500); cham(g, 640, 520);
    chu(g, 'Điểm A', 620, 470);
    chu(g, 'Điểm B', 660, 490);
  },
});
