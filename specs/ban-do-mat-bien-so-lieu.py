"""In mọi con số dùng trong specs/ban-do-mat-bien.md, theo từng cảnh.

Chạy sau ban-do-mat-bien-du-lieu.py:  python specs/ban-do-mat-bien-so-lieu.py [thư mục lưu tạm, mặc định /tmp/mat-bien]
Mật độ tính bằng TEOS-10 (thư viện gsw). "Đại dương mở" bỏ Địa Trung Hải, Biển Đen, Biển Đỏ, vịnh Ba Tư, Baltic, vịnh Hudson.
"""
import os, sys, warnings
import gsw, numpy as np

warnings.filterwarnings('ignore')
TAM = sys.argv[1] if len(sys.argv) > 1 else '/tmp/mat-bien'
D = dict(np.load(os.path.join(TAM, 'truong.npz')))
LA, LO = np.arange(-89.5, 90), np.arange(-179.5, 180)
Y, X = np.meshgrid(LA, LO, indexing='ij')
CO = np.cos(np.radians(Y))
Tm, Sm, S = D['Tm'], D['Sm'], D['S']
T = Tm.mean(0)
P, E, SW = D['P'].mean(0) * .365, D['E'].mean(0) * .365, D['SW'].mean(0)      # m/năm, W/m²
sea = np.isfinite(T) & np.isfinite(S)
kin = np.zeros_like(sea)
for a, b, c, d in ((30, 47, -5.6, 42), (12, 31, 32, 43.5), (23, 31, 47, 56.5), (53, 66, 9.8, 31), (50, 66, -96, -76)):
    kin |= (Y > a) & (Y < b) & (X > c) & (X < d)
mo = sea & ~kin
oi = np.stack([np.roll(np.load(os.path.join(TAM, 'oisst', f'{m:02d}.npy')), 720, 1) for m in range(1, 13)])     # 0,25°, từ 180°W
v = lambda x, n=2: f'{x:.{n}f}'.replace('.', ',')


def doi(a, n=3):
    """Trung bình theo vĩ tuyến trên đại dương mở, trượt n độ."""
    z = np.array([np.nanmean(np.where(mo[i], a[i], np.nan)) for i in range(180)])
    k = np.ones(n)
    return np.convolve(np.nan_to_num(z), k, 'same') / np.convolve(np.isfinite(z) * 1., k, 'same')


def o(a, y0, y1, x0, x1, m=sea):
    """Trung bình có trọng số diện tích trong một ô vĩ, kinh."""
    q = (Y > y0) & (Y < y1) & (X > x0) & (X < x1) & m & np.isfinite(a)
    return (a[q] * CO[q]).sum() / CO[q].sum()


def sg(s, t):
    SA = gsw.SA_from_SP(s, 0, 0, 0)
    return gsw.sigma0(SA, gsw.CT_from_pt(SA, t))


def diem(la, lo, r=3):
    """12 tháng nhiệt độ quanh một điểm, trung bình ô (2r+1) × 0,25°."""
    j, i = int((la + 90) * 4), int((lo + 180) * 4)
    return np.nanmean(oi[:, j - r:j + r + 1, i - r:i + r + 1], (1, 2))


zT, zS, zP, zE, zQ = (doi(a) for a in (T, S, P, E, SW))
tai = lambda z, la: np.interp(la, LA, z)
cuc = lambda z, a, b, f: (lambda q: (LA[q][f(z[q])], z[q][f(z[q])]))((LA > a) & (LA < b))

print('ĐỐI CHIẾU với WOA23 (số trung bình đới 5° trong giáo trình, chỉ tính ô có từ 6 profile Argo)')
woa = {-57.5: 33.939, -52.5: 34.017, -47.5: 34.179, -42.5: 34.589, -37.5: 35.061, -32.5: 35.445, -27.5: 35.671, -22.5: 35.708,
       -17.5: 35.600, -12.5: 35.336, -7.5: 35.084, -2.5: 35.040, 2.5: 34.639, 7.5: 34.351, 12.5: 34.711, 17.5: 35.111, 22.5: 35.546,
       27.5: 35.589, 32.5: 35.298, 37.5: 34.840, 42.5: 33.977, 47.5: 33.454, 52.5: 33.389, 57.5: 33.808, 62.5: 34.493}
lech = {k: np.nanmean(np.where(mo & (D['nA'] >= 6), S, np.nan)[abs(LA - k) < 2.5]) - s for k, s in woa.items()}
print('  lệch lớn nhất', max(lech.items(), key=lambda a: abs(a[1])), '; căn trung bình bình phương', v(np.sqrt(np.mean(np.square(list(lech.values()))))),
      '; trong 57,5°S–42,5°N lớn nhất', v(max(abs(b) for a, b in lech.items() if a < 45)))

print('\nCẢNH 1  nhiệt độ theo vĩ độ')
print('  ấm nhất', cuc(zT, -30, 30, np.argmax), '; xích đạo', v(tai(zT, 0)), '; 5, 15, 30, 45, 60°N:', [v(tai(zT, a), 1) for a in (5, 15, 30, 45, 60)],
      '; 60°S', v(tai(zT, -60), 1))
print('  nắng biển nhận (W/m²) 0, 30, 60°N:', [round(float(tai(zQ, a))) for a in (0, 30, 60)], '; phần đại dương mở trên 28 °C:', v((CO * (mo & (T > 28))).sum() / (CO * mo).sum() * 100, 0), '%')

print('\nCẢNH 2  biên độ năm (tháng ấm nhất trừ tháng lạnh nhất)')
R = np.nanmax(oi, 0) - np.nanmin(oi, 0)
big = np.kron(mo, np.ones((4, 4))) > 0
Yb = np.repeat(np.arange(-89.875, 90, .25)[:, None], 1440, 1)
def bd(a, b):
    q = big & np.isfinite(R) & (Yb > a) & (Yb < b)
    w = np.cos(np.radians(Yb))
    return v((R[q] * w[q]).sum() / w[q].sum(), 1)
print('  10°S–10°N', bd(-10, 10), '; 15–25°N', bd(15, 25), '; 30–45°N', bd(30, 45), '; 30–45°S', bd(-45, -30), '; 50–60°S', bd(-60, -50))
for t, la, lo in (('biển Nhật Bản 38°N 135°E', 38.1, 135.1), ('xích đạo 160°E', .1, 160.1), ('Nam đại dương 55°S 140°W', -54.9, -139.9), ('bắc Biển Đông 18°N 115°E', 18.1, 115.1)):
    a = diem(la, lo, 0)
    print('  ', t, v(a.min(), 1), '→', v(a.max(), 1), 'biên độ', v(a.max() - a.min(), 1))
for m in (2, 8):
    z = np.array([np.nanmean(np.where(mo[i], Tm[m - 1][i], np.nan)) for i in range(180)])
    print('   vĩ độ ấm nhất tháng', m, LA[np.nanargmax(np.where(abs(LA) < 30, np.convolve(np.nan_to_num(z), np.ones(5) / 5, 'same'), np.nan))])

print('\nCẢNH 3  hai bờ Thái Bình Dương')
for t, a, b in (('25°N', (23, 27, 123, 130), (23, 27, -118, -113)), ('xích đạo', (-3, 3, 150, 165), (-3, 1, -110, -90)), ('20°S', (-22, -18, 155, 165), (-22, -18, -80, -72))):
    print('  ', t, 'phía tây', v(o(T, *a), 1), 'phía đông', v(o(T, *b), 1))

print('\nCẢNH 4  độ muối')
q = np.where(mo, S, np.nan)
j, i = np.unravel_index(np.nanargmax(q), q.shape)
print('  cao nhất đại dương mở', v(q[j, i]), 'ở', LA[j], LO[i], '; đới cao nhất nam', cuc(zS, -60, 0, np.argmax), 'bắc', cuc(zS, 10, 50, np.argmax), '; thấp nhất nhiệt đới', cuc(zS, -15, 20, np.argmin))
print('  90% mặt đại dương mở nằm trong', [v(a, 1) for a in np.interp([.05, .95], np.cumsum(np.sort(np.c_[S[mo], CO[mo]].view('f8,f8'), 0)['f1'].ravel()) / CO[mo].sum(), np.sort(S[mo]))],
      '; trung bình', v((S[mo] * CO[mo]).sum() / CO[mo].sum()))
print('  Nam Thái Bình Dương', v(np.nanmax(np.where(mo & (Y < 0) & (X > -160) & (X < -90), S, np.nan))), '; 50°N 150°W', v(o(S, 48, 52, -155, -145)), '; số profile Argo', int(D['nA'].sum()))

print('\nCẢNH 5  mưa, bốc hơi (m/năm)')
ep = doi(E - P)
print('  6,5°N mưa', v(tai(zP, 6.5)), 'bốc hơi', v(tai(zE, 6.5)), '; 22,5°N', v(tai(zP, 22.5)), v(tai(zE, 22.5)), '; 19,5°S', v(tai(zP, -19.5)), v(tai(zE, -19.5)))
print('  bốc hơi trừ mưa lớn nhất: nam', cuc(ep, -60, 0, np.argmax), 'bắc', cuc(ep, 10, 50, np.argmax), '; nhỏ nhất', cuc(ep, -15, 20, np.argmin),
      '; tương quan với độ muối', v(np.corrcoef(zS[35:150], ep[35:150])[0, 1]))

print('  cả đại dương: mưa', v(o(P, -90, 90, -180, 180)), 'bốc hơi', v(o(E, -90, 90, -180, 180)))

print('\nCẢNH 6  ba cặp biển')
for t, *b in (('Biển Ả Rập', 12, 22, 60, 70), ('vịnh Bengal', 12, 22, 83, 94), ('Bắc Đại Tây Dương', 50, 60, -40, -15), ('Bắc Thái Bình Dương', 50, 60, -175, -145),
              ('Địa Trung Hải phía đông', 32, 36, 20, 34), ('Biển Đen', 42, 45, 29, 38)):
    s, t_, p, e = (o(a, *b) for a in (S, T, P, E))
    print(f'   {t:26s} độ muối {v(s)}  nhiệt độ {v(t_, 1)}  σ₀ {v(sg(s, t_))}  mưa {v(p)}  bốc hơi {v(e)}  bốc hơi − mưa {v(e - p)}')

print('\nCẢNH 7  Biển Đông')
for t, la, lo in (('vịnh Bắc Bộ 20,4°N 107,6°E', 20.4, 107.6), ('ngoài khơi Cà Mau 8,2°N 105,6°E', 8.2, 105.6), ('quần đảo Hoàng Sa 16,5°N 112°E', 16.5, 112), ('quần đảo Trường Sa 9°N 113°E', 9, 113)):
    a = diem(la, lo)
    print('  ', t, 'T1', v(a[0], 1), 'T8', v(a[7], 1), 'thấp nhất', v(a.min(), 1), 'cao nhất', v(a.max(), 1), 'biên độ', v(a.max() - a.min(), 1))
print('   trung bình vùng: bắc vịnh Bắc Bộ 20–21,7°N T1', v(o(Tm[0], 20, 21.7, 106, 108.5), 1), 'T2', v(o(Tm[1], 20, 21.7, 106, 108.5), 1), '; nam Biển Đông 2–7°N 104–114°E T1', v(o(Tm[0], 2, 7, 104, 114), 1), 'T2', v(o(Tm[1], 2, 7, 104, 114), 1))
print('   nước trồi 11,4°N tháng 8: sát bờ 109,35°E', v(diem(11.4, 109.35, 0)[7], 1), 'ngoài khơi 112°E', v(diem(11.4, 112)[7], 1))
bs = np.load(os.path.join(TAM, 'bien-dong.npz'))
g = lambda m, la, lo: bs['S'][m][abs(bs['la'] - la).argmin(), abs(bs['lo'] - lo).argmin()]  # S[m] đã gộp ba tháng m−1, m, m+1: không lấy trung bình lần nữa
for t, la, lo in (('ngoài cửa Mê Công', 9.3, 107.2), ('vịnh Bắc Bộ', 20.1, 107.6), ('giữa Biển Đông', 15.1, 115.1)):
    print('   độ muối', t, 'T1–3', v(g(1, la, lo), 1), 'T7–9', v(g(7, la, lo), 1))

print('\nCẢNH 8  mật độ')
RH = np.where(sea, sg(S, T), np.nan)
zR = doi(RH)
print('  nhẹ nhất', cuc(zR, -20, 25, np.argmin), '; 25, 40, 60°N', [v(tai(zR, a), 1) for a in (25, 40, 60)], '; 60°S', v(tai(zR, -60), 1))
h = lambda a, la: np.nanmean(np.where(mo, a, np.nan)[abs(LA - la) <= 2.5])
(ta, sa), (tb, sb) = ((h(T, a), h(S, a)) for a in (5, 60))
print('  từ 5°N tới 60°N: cả hai', v(sg(sb, tb) - sg(sa, ta), 1), '; riêng nhiệt độ', v(sg(sa, tb) - sg(sa, ta), 1), '; riêng độ muối', v(sg(sb, ta) - sg(sa, ta), 1))
print('  nơi mặn nhất Đại Tây Dương 23–27°N 45–35°W: độ muối', v(o(S, 23, 27, -45, -35), 1), 'σ₀', v(o(RH, 23, 27, -45, -35), 1), '; phía nam Greenland 56–60°N 45–35°W: độ muối', v(o(S, 56, 60, -45, -35), 1), 'σ₀', v(o(RH, 56, 60, -45, -35), 1))
for m in (2, 8):
    print('   tháng', m, {t: (v(o(Sm[m - 1], *b), 1), v(o(Tm[m - 1], *b), 1), v(sg(o(Sm[m - 1], *b), o(Tm[m - 1], *b)), 1)) for t, b in
          (('tây Địa Trung Hải', (39, 43, 3, 8)), ('biển Labrador', (56, 60, -56, -48)), ('biển Greenland', (72, 76, -6, 6)), ('Bắc Thái Bình Dương', (50, 58, -175, -150)))})
