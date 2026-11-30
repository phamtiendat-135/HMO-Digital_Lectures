// Mẫu lỗi 3 — lật A → B → A: nhãn sang bên kia điểm trong 0,4 s rồi quay lại chỗ cũ (đổi phía không có ngưỡng trễ).
import { dangKyMau, chu, cham } from './_chung.js';
dangKyMau({
  canh: [{ id: 'lat-aba', batDau: 0, ketThuc: 6 }],
  ve(g, t) {
    const x = 300 + 100 * t;                         // điểm trôi đều sang phải
    cham(g, x, 500);
    const benTrai = t >= 2 && t < 2.4;
    chu(g, 'Nhãn lật', benTrai ? x - 30 : x + 30, 500, { canh: benTrai ? 'right' : 'left' });
  },
});
