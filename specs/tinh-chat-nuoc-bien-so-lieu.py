"""In mọi con số dùng trong specs/tinh-chat-nuoc-bien.md, theo từng cảnh (khoảng 1 phút).

Chạy:  pip install numpy gsw
       python specs/tinh-chat-nuoc-bien-so-lieu.py [thư mục lưu tạm, mặc định /tmp/mat-bien]
Cảnh 5, 6, 7 cần truong.npz do ban-do-mat-bien-du-lieu.py tạo ra; các cảnh khác không cần dữ liệu.
Tính chất của nước, nước biển, băng: TEOS-10 (thư viện gsw). Ẩn nhiệt hóa hơi và nhiệt dung riêng các chất khác:
OpenStax University Physics 2, bảng 1.3 và 1.4. Thành phần muối: Millero và nnk. (2008), doi:10.1016/j.dsr.2007.10.001.
Nồng độ trong nước sông: White, Geochemistry, bảng 15.1.
"""
import os, sys, warnings
import gsw, numpy as np

warnings.filterwarnings('ignore')
TAM = sys.argv[1] if len(sys.argv) > 1 else '/tmp/mat-bien'
v = lambda x, n=2: f'{x:,.{n}f}'.replace(',', '_').replace('.', ',').replace('_', '.')
SA = gsw.SR_from_SP
rho = lambda S, t: gsw.rho_t_exact(SA(S), t, 0)
dong = lambda S: float(gsw.t_freezing(SA(S), 0, 0))

print('CẢNH 1  liên kết hydro')
print('  nhiệt độ sôi (°C): H₂O 100, H₂S −60, H₂Se −41, H₂Te −2; nước không có liên kết hydro: −70 (Segar) → chênh', 100 + 70)

print('\nCẢNH 2  mật độ nước ngọt và băng')
t = np.linspace(0, 10, 10001)
i = rho(0, t).argmax()
bg = gsw.rho_ice(0, 0)
print('  nặng nhất ở', v(t[i]), '°C:', v(rho(0, t[i])), '; 0 °C:', v(rho(0, 0)), '; 20 °C:', v(rho(0, 20), 1), 'kg/m³')
print('  băng 0 °C:', v(bg, 1), '; nhẹ hơn nước', v(rho(0, 0) - bg, 0), 'kg/m³; nở ra', v((rho(0, 0) / bg - 1) * 100, 1), '%')
print('  phần băng chìm: trong nước biển độ muối 35 ở −1,9 °C', v(bg / rho(35, -1.9) * 100, 0), '%; trong nước ngọt', v(bg / rho(0, 0) * 100, 0), '%')

print('\nCẢNH 3  đóng băng và nhiệt độ nặng nhất')
x = np.linspace(-6, 6, 12001)
nang = lambda S: x[gsw.rho_t_exact(SA(S), x, 0).argmax()]
for S in (0, 10, 20, 30, 35):
    print(f'   độ muối {S:2d}: đóng băng {v(dong(S))} °C, nặng nhất {v(nang(S))} °C')
a, b = 20., 28.
while b - a > 1e-3:
    m = (a + b) / 2
    a, b = (m, b) if nang(m) > dong(m) else (a, m)
print('   hai đường gặp nhau ở độ muối', v(a, 1))


def cot_nuoc(S, H=50, T0=10., Q=150., dt=3600):
    """Cột nước H mét nguội dần, mất Q W/m² ở mặt; nước nặng hơn thì chìm và trộn đều. Trả số ngày tới khi có băng, nhiệt độ."""
    sa, T, n = SA(S), np.full(H, T0), 0
    cp = gsw.cp_t_exact(sa, 4., 0)
    while T[0] > dong(S):
        T[0] -= Q * dt / (gsw.rho_t_exact(sa, T[0], 0) * cp)
        k = 1
        while k < H and gsw.rho_t_exact(sa, T[:k].mean(), 0) > gsw.rho_t_exact(sa, T[k], 0) + 1e-9:
            k += 1
        T[:k] = T[:k].mean()
        n += 1
    return n * dt / 86400, T


for S in (0, 10, 20, 24, 30, 35):
    n, T = cot_nuoc(S)
    print(f'   cột 50 m, độ muối {S:2d}: có băng sau {v(n, 0)} ngày, đáy {v(T[-1], 1)} °C')

print('\nCẢNH 4  nhiệt dung, ẩn nhiệt')
bien = gsw.cp_t_exact(SA(35), 20, 0)
print('  nhiệt dung riêng (J/kg/K): nước ngọt 4.184, nước biển', v(bien, 0), ', băng', v(gsw.cp_ice(0, 0), 0), ', không khí 1.015, granit 840; nước ngọt/granit', v(4184 / 840, 1))
q = np.array([2.1 * 20, 334, 4.19 * 100, 2257])
print('  1 g từ −20 °C tới hơi 100 °C:', [round(k) for k in q], 'tổng', round(q.sum()), 'J; phần bay hơi', v(q[3] / q.sum() * 100, 0), '%')
kk = 5.148e18 * 1004                                         # nhiệt dung khí quyển, J/K
print('  lớp nước biển trữ nhiệt bằng khí quyển:', v(kk / (3.618e14 * 1025 * 3990), 1), 'm; cả đại dương gấp', v(1.335e18 * 1025 * 3990 / kk, 0), 'lần')

D = np.load(os.path.join(TAM, 'truong.npz'))
LA, LO = np.arange(-89.5, 90), np.arange(-179.5, 180)
Y, X = np.meshgrid(LA, LO, indexing='ij')
w = np.cos(np.radians(Y))
T2, dat = D['T2'], D['dat']
R = T2.max(0) - T2.min(0)
o = lambda y, x: (int(np.floor(y + 90)), int(np.floor(x + 180)))

print('\nCẢNH 5  biên độ năm của nhiệt độ không khí 2 m, bán cầu Bắc (°C)')
for a in range(0, 70, 10):
    q = (Y > a) & (Y < a + 10)
    f = lambda m: (R[q & m] * w[q & m]).sum() / w[q & m].sum()
    b, l = f(dat < .1), f(dat > .9)
    print(f'   {a}–{a + 10}°N: biển {v(b, 1)}, đất {v(l, 1)}, gấp {v(l / b, 1)}')
for t, y, x in (('giữa Đại Tây Dương 50,5°N 29,5°W', 50.5, -29.5), ('Kazakhstan 50,5°N 75,5°E', 50.5, 75.5), ('Biển Đông 19,5°N 115,5°E', 19.5, 115.5),
                ('miền trung Ấn Độ 20,5°N 78,5°E', 20.5, 78.5), ('Yakutsk 62,5°N 129,5°E', 62.5, 129.5)):
    a = T2[(slice(None),) + o(y, x)]
    print('  ', t, v(a.min(), 1), '→', v(a.max(), 1), 'biên độ', v(a.max() - a.min(), 1))

print('\nCẢNH 6  nhiệt qua mặt biển và nhiệt biển mang đi')
Q = (D['SW'] + D['LW'] + D['LH'] + D['SH']).mean(0)
sea = np.isfinite(D['S']) & np.isfinite(D['Tm'].mean(0))
dt_ = 6.371e6 ** 2 * np.radians(1) ** 2 * w
tb = (Q[sea] * dt_[sea]).sum() / dt_[sea].sum()
F = np.cumsum((np.where(sea, Q - tb, 0) * dt_).sum(1)) / 1e15
z = np.array([np.nanmean(np.where(sea[i], Q[i], np.nan)) for i in range(180)])
print('  trung bình cả đại dương', v(tb, 1), 'W/m² (trừ đi trước khi cộng dồn); xích đạo', v(z[88:92].mean(), 0), '; 35–40°N', v(z[125:130].mean(), 0), 'W/m²')
print('  mang về bắc nhiều nhất', v(F.max(), 1), 'PW ở', LA[F.argmax()] + .5, '°N; về nam', v(-F.min(), 1), 'PW ở', -(LA[F.argmin()] + .5), '°S')
print('  không khí tháng 1 ở 51,5°N: 56,5°W', v(T2[0][o(51.5, -56.5)], 1), '; 9,5°W', v(T2[0][o(51.5, -9.5)], 1))

print('\nCẢNH 7  thành phần muối (g trong 1 kg nước biển độ muối 35)')
ion = dict(Cl=19.3527, Na=10.7815, SO4=2.7124, Mg=1.2837, Ca=.4121, K=.3991)
tong = 35.1650
print('  ', {k: v(a, 2) for k, a in ion.items()}, '; sáu ion', v(sum(ion.values()) / tong * 100, 1), '%; clorua và natri', v((ion['Cl'] + ion['Na']) / tong * 100, 0), '%')
print('   S = 1,80655 × Cl: Cl 19,374 →', v(1.80655 * 19.374, 2))
S = D['S']
h = lambda a, b, c, d: (lambda q: (S[q] * w[q]).sum() / w[q].sum())((Y > a) & (Y < b) & (X > c) & (X < d) & sea)
bd = os.path.join(TAM, 'bien-dong.npz')
print('   độ muối mặt biển: Baltic', v(h(55, 60, 17, 22), 1), '; Biển Đen', v(h(42, 45, 29, 38), 1), '; Biển Đông', v(h(10, 18, 111, 118), 1), '; Địa Trung Hải phía đông', v(h(32, 36, 20, 34), 1), '; bắc Biển Đỏ', v(h(22, 27, 34, 38), 1))

print('\nCẢNH 8  thời gian lưu')
M, r = 1.335e21, 3.74e16                                     # kg nước biển; lít nước sông mỗi năm
for t, bi, so in (('natri', 10.7815, 5.3), ('canxi', .4121, 14.5), ('clorua', 19.3527, 4.7), ('magie', 1.2837, 3.1), ('kali', .3991, 1.45)):
    print(f'   {t}: biển {v(bi, 1)} g/kg, sông {v(so, 1)} mg/L → {v(bi * M / (so * 1e-3 * r) / 1e6, 1)} triệu năm')
mu = M * .035165 / 1e3
print('   tổng muối trong biển', f'{mu:.1e} tấn; sông đưa ra 2,5–5,4 tỉ tấn mỗi năm → {mu / 5.4e9 / 1e6:.0f}–{mu / 2.5e9 / 1e6:.0f} triệu năm')
