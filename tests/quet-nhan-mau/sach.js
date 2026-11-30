// Mẫu sạch — phải ĐẠT: nhãn bám điểm chuyển động trơn (có viền halo), số đếm đổi giá trị tại chỗ, nhãn nằm dưới
// một ô đặc vẽ sau (bị che, không tính đè), hai dòng chữ sát nhau không chồng, dòng nguồn 22 px ở dải đáy suốt cảnh.
import { dangKyMau, chu, cham } from './_chung.js';
dangKyMau({
  canh: [{ id: 'sach', batDau: 0, ketThuc: 4 }, { id: 'sach-lap', lap: 3 }],
  ve(g, t, id) {
    const p = id === 'sach' ? t / 4 : t / 3;
    const x = 300 + 700 * (id === 'sach' ? p : 0.5 + 0.4 * Math.sin(2 * Math.PI * p)), y = 400 + 120 * Math.sin(2 * Math.PI * p);
    cham(g, x, y);
    chu(g, 'Phao', x + 26, y - 30, { vien: true });
    chu(g, 't = ' + t.toFixed(1).replace('.', ',') + ' s', 1100, 160);
    chu(g, 'Dòng thứ nhất của chú thích', 120, 720, { co: 36, dam: 400 });
    chu(g, 'Dòng thứ hai ngay bên dưới', 120, 768, { co: 36, dam: 400 });
    chu(g, 'Nhãn bị che', 140, 860);
    g.fillStyle = '#EAF4FB'; g.fillRect(100, 820, 600, 80);
    chu(g, 'Ô chú thích nằm trên', 120, 860, { co: 36 });
    g.font = '400 22px "Be Vietnam Pro",sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#546E8F';
    g.fillText('Nguồn: trang mẫu tự kiểm của bộ quét nhãn.', 24, 1060);
  },
});
