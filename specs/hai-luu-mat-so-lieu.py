# Tính lại mọi số trong specs/hai-luu-mat.md mục 3 và tự kiểm. Chạy: python3 specs/hai-luu-mat-so-lieu.py
# Chỉ cần numpy. Sai một số là dừng với AssertionError.
import numpy as np

OMEGA = 7.2921e-5      # rad/s
R = 6.371e6            # m
RHO = 1025.0           # kg/m³, nước biển
RHO_A = 1.2            # kg/m³, không khí
NGAY = 86400.0         # s


def gan(a, b, tol):
    assert abs(a - b) <= tol, (a, b)


bang = []
def ghi(ten, gia_tri, don_vi=''):
    bang.append((ten, gia_tri, don_vi))


# Dòng mặt do gió và quãng đường mỗi ngày (slide 8)
km1, km2 = 0.2 * NGAY / 1e3, 0.3 * NGAY / 1e3
gan(km1, 17.28, 1e-9); gan(km2, 25.92, 1e-9)
ghi('Quãng đường/ngày ở 0,2 và 0,3 m/s', f'{km1:.2f} và {km2:.2f}', 'km')

ti = RHO / RHO_A
gan(round(ti), 854, 0)
ghi('ρ nước / ρ không khí', f'{ti:.1f}')

gs = 1.8 * NGAY / 1e3
gan(gs, 155.52, 1e-9)
ghi('Gulf Stream 1,8 m/s mỗi ngày', f'{gs:.1f}', 'km')

kur, mekong = 21.5e6, 15052.0
gan(kur / mekong, 1428.4, 0.05)
ghi('Kuroshio / Mê Công', f'{kur / mekong:.1f}')

acc = 173.3
gan(acc / 21.5, 8.06, 0.005)
ghi('ACC / Kuroshio', f'{acc / 21.5:.2f}')

gan(1.6e6 / 331212, 4.83, 0.005)
ghi('Mảng rác / diện tích Việt Nam', f'{1.6e6 / 331212:.2f}')

f = lambda phi: 2 * OMEGA * np.sin(np.radians(phi))
for phi, ky_vong in ((10, 2.53), (20, 4.99), (30, 7.29), (40, 9.37)):
    gan(f(phi) * 1e5, ky_vong, 0.005)
    ghi(f'f ở {phi}°N', f'{f(phi) * 1e5:.2f} × 10⁻⁵', 's⁻¹')

beta = 2 * OMEGA * np.cos(np.radians(30)) / R
gan(beta * 1e11, 1.98, 0.005)
ghi('β ở 30°N', f'{beta * 1e11:.2f} × 10⁻¹¹', 'm⁻¹ s⁻¹')

# Mô hình Stommel (cảnh 4–5): nghiệm giải tích, cùng công thức với src/hai-luu-mat/stommel.js
LX, LY, D, TAU0, RF, BETA = 6e6, 3e6, 200.0, 0.1, 3e-6, 1.98e-11
k = np.pi / LY
F = TAU0 * k / (RHO * D)
x = np.linspace(0, LX, 60001)
y = LY / 2
a = BETA / RF
A = -a / 2 + np.sqrt(a * a / 4 + k * k)
B = -a / 2 - np.sqrt(a * a / 4 + k * k)
p = (1 - np.exp(B * LX)) / (np.exp(A * LX) - np.exp(B * LX)); q = 1 - p
C = F / (RF * k * k) * np.sin(k * y)
v = C * (-p * A * np.exp(A * x) - q * B * np.exp(B * x))
psi = C * (1 - p * np.exp(A * x) - q * np.exp(B * x))
v0 = C * (-k * np.sinh(k * (x - LX / 2)) / np.cosh(k * LX / 2))

delta = RF / BETA / 1e3
vw, ve = v.max(), np.abs(v[x > LX / 2]).max()
nua = x[np.abs(v) > vw / 2].max() / 1e3
sv = psi.max() * D / 1e6
gan(delta, 151.5, 0.1)
assert vw / ve >= 20, vw / ve
assert 80 <= nua <= 130, nua
gan(abs(v0[0]), abs(v0[-1]), 1e-12)
ghi('Stommel: δ = r/β', f'{delta:.0f}', 'km')
ghi('Stommel β = 0: tốc độ sát hai bờ', f'{abs(v0[0]):.3f}', 'm/s')
ghi('Stommel có β: sát bờ tây / lớn nhất nửa đông', f'{vw:.3f} / {ve:.4f} = {vw / ve:.1f} lần', 'm/s')
ghi('Stommel có β: bề rộng nơi v > ½ max ở bờ tây', f'{nua:.0f}', 'km')
ghi('Stommel có β: lưu lượng vòng', f'{sv:.1f}', 'Sv')

for ten, gt, dv in bang:
    print(f'{ten:<48} {gt} {dv}')
print('Tất cả số khớp.')
