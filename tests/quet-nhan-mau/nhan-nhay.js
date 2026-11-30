// Mẫu lỗi 2 — nhãn nhảy: điểm đứng yên nhưng nhãn đổi chỗ mỗi 0,5 s, mỗi lần nhảy 90 px (dò chỗ lại từng khung).
import { dangKyMau, chu, cham } from './_chung.js';
dangKyMau({
  canh: [{ id: 'nhan-nhay', lap: 4 }],
  ve(g, t) {
    cham(g, 500, 500);
    const buoc = Math.floor(t / 0.5) % 4;           // 4 chỗ thử lần lượt, không quay về chỗ cũ trong 1 s
    chu(g, 'Nhãn nhảy', 530 + 90 * buoc, 500 + 50 * (buoc % 2));
  },
});
