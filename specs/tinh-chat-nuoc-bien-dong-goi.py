"""Đóng gói số liệu của bài Tính chất của nước biển thành src/tinh-chat-nuoc-bien/du-lieu.js.

Chạy sau ban-do-mat-bien-du-lieu.py (cần truong.npz):
  python specs/tinh-chat-nuoc-bien-dong-goi.py [thư mục số liệu] [thư mục Natural Earth có ne_50m_land.geojson]
Ba bản đồ 1° (biên độ năm và nhiệt độ tháng 1 của không khí ở 2 m, nhiệt qua mặt biển) và đường bờ nén bằng bộ mã khoảng của ban-do-mat-bien-dong-goi.py;
giải mã ở src/tinh-chat-nuoc-bien/giai-ma.js. Các con số còn lại ghi thẳng dạng JSON.
"""
import base64, json, os, sys, warnings
import gsw, numpy as np
from scipy import ndimage as nd

warnings.filterwarnings('ignore')
O = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(O, 'ban-do-mat-bien-dong-goi.py'), encoding='utf8').read().split('\nD = dict(')[0].replace("'ban-do-mat-bien', 'du-lieu.js'", "'tinh-chat-nuoc-bien', 'du-lieu.js'"))   # lớp Ma và các hàm nén

D = dict(np.load(os.path.join(TAM, 'truong.npz')))
LA, LO = np.arange(-89.5, 90), np.arange(-179.5, 180); Y, X = np.meshgrid(LA, LO, indexing='ij'); w = np.cos(np.radians(Y))
T2, dat_ = D['T2'], D['dat']; R = T2.max(0) - T2.min(0); Q = (D['SW'] + D['LW'] + D['LH'] + D['SH']).mean(0)
sea = np.isfinite(D['S']) & np.isfinite(D['Tm'].mean(0)); HG = slice(19, 167)        # 70,5°S → 76,5°N, 148 hàng
m = Ma(); mem = lambda a, s=.45: nd.gaussian_filter(a, s, mode=('nearest', 'wrap'))[HG]
truong(m, np.round(mem(R) * 2), 0); a = len(m.out)
truong(m, np.round(mem(lap(np.where(sea, Q, np.nan)), .6) / 4), 1); b = len(m.out)
truong(m, np.round(mem(T2[0]) * 2), 2); c_ = len(m.out)
bo = []
for p in vong('ne_50m_land'):
    if dt(p) < .12: continue
    p = rut(p, .1); p[:, 1] = np.clip(p[:, 1], -78, 84); bo.append(p)
duong_bo(m, bo, .05, -180, -90); kho = m.xong(); print('byte: biên độ', a, '; nhiệt', b - a, '; tháng 1', c_ - b, '; đường bờ', len(kho) - c_, '; tổng', len(kho))

r2 = lambda v, n=2: [round(float(k), n) for k in np.atleast_1d(v)]
o = lambda y, x: (slice(None), int(np.floor(y + 90)), int(np.floor(x + 180)))
# nước ngọt và băng: đa thức khớp TEOS-10
t = np.linspace(0, 20, 401); pn = np.polyfit(t, gsw.rho_t_exact(0, t, 0) - 1000, 5)[::-1]; e = abs(np.polyval(pn[::-1], t) + 1000 - gsw.rho_t_exact(0, t, 0)).max()
tb = np.linspace(-10, 0, 101); pb = np.polyfit(tb, gsw.rho_ice(tb, 0), 1)[::-1]; print('đa thức mật độ nước ngọt lệch nhiều nhất', e, 'băng', abs(np.polyval(pb[::-1], tb) - gsw.rho_ice(tb, 0)).max())
# cột nước 50 m, mất 150 W/m²: cùng mô hình với tinh-chat-nuoc-bien-so-lieu.py
x = np.linspace(-6, 6, 12001); COT = []
for S in range(0, 40, 5):
    sa = gsw.SR_from_SP(S); tf = float(gsw.t_freezing(sa, 0, 0)); tn = float(x[gsw.rho_t_exact(sa, x, 0).argmax()]); T, n, cp, tron = np.full(50, 10.), 0, gsw.cp_t_exact(sa, 4., 0), None
    while T[0] > tf:
        T[0] -= 150 * 3600 / (gsw.rho_t_exact(sa, T[0], 0) * cp); k = 1
        while k < 50 and gsw.rho_t_exact(sa, T[:k].mean(), 0) > gsw.rho_t_exact(sa, T[k], 0) + 1e-9: k += 1
        T[:k] = T[:k].mean(); n += 1
        if k == 50: tron = (n / 24, T[0])
    COT.append([S, round(tf, 2), round(tn, 2), round(tron[0], 1), round(float(tron[1]), 2), round(n / 24, 1), round(float(T[-1]), 2)])
print('cột nước [độ muối, đóng băng, nặng nhất, ngày thôi trộn cả cột, nhiệt độ lúc đó, ngày có băng, đáy]:', *COT, sep='\n  ')
DIEM = {k: r2(T2[o(*v)], 1) for k, v in dict(daiTay=(50.5, -29.5), kaz=(50.5, 75.5), bienDong=(19.5, 115.5), anDo=(20.5, 78.5), naUy=(62.5, 2.5), yakutsk=(62.5, 129.5)).items()}
for k, v in DIEM.items(): print('  ', k, min(v), '→', max(v))
q = lambda l, M: float((R[(Y > l) & (Y < l + 10) & M] * w[(Y > l) & (Y < l + 10) & M]).sum() / w[(Y > l) & (Y < l + 10) & M].sum())
DAI = [[round(q(l, dat_ < .1), 1), round(q(l, dat_ > .9), 1)] for l in range(0, 70, 10)]
dt_ = 6.371e6 ** 2 * np.radians(1) ** 2 * w; tb_ = (Q[sea] * dt_[sea]).sum() / dt_[sea].sum(); F = np.cumsum((np.where(sea, Q - tb_, 0) * dt_).sum(1)) / 1e15
PW = r2(F[27:157], 2); print('PW từ', LA[27] + .5, 'tới', LA[156] + .5, 'lớn nhất', max(PW), 'nhỏ nhất', min(PW))      # mép trên của các ô từ 62°S tới 67°N
so = dict(NUOC=[float(f'{k:.6e}') for k in pn], BANG=r2(pb, 4), COT=COT, DIEM=DIEM, DAI=DAI, PW=PW, T1=r2([T2[0][o(51.5, -56.5)[1:]], T2[0][o(51.5, -9.5)[1:]]], 1))
os.makedirs(os.path.dirname(RA), exist_ok=True)
with open(RA, 'w', encoding='utf8') as f:
    f.write('// Sinh tự động từ specs/tinh-chat-nuoc-bien-dong-goi.py, không sửa tay. Nguồn: ERA5 1991–2020, TEOS-10, Natural Earth.\n')
    for k, v in so.items(): f.write(f'export const {k} = {json.dumps(v, separators=(",", ":"))};\n')
    f.write(f"export const KHO = '{base64.b64encode(kho).decode()}';\n")
print(RA, os.path.getsize(RA) // 1024, 'KB')
