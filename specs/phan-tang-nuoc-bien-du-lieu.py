"""Sinh src/phan-tang-nuoc-bien/du-lieu.js từ số đo Argo và gió ERA5 (dùng lại các hàm trong phan-tang-nuoc-bien-so-lieu.py).

Chạy:  python specs/phan-tang-nuoc-bien-du-lieu.py [thư mục lưu tạm, mặc định /tmp/argo]
"""
import importlib.util, json, os, sys
import gsw, numpy as np

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_s = importlib.util.spec_from_file_location('so_lieu', os.path.join(GOC, 'specs/phan-tang-nuoc-bien-so-lieu.py'))
sl = importlib.util.module_from_spec(_s)
sys.modules['so_lieu'] = sl
_s.loader.exec_module(sl)
Z = sl.Z

# Đường đi bão Ketsana (JMA, qua Digital Typhoon), giờ UTC: [giờ kể từ 26/9 00h, kinh độ, vĩ độ, gió kt]
BAO = [[6, 121.2, 15.1, 40], [12, 119.5, 15.4, 40], [18, 117.7, 15.3, 45], [24, 116.5, 15.2, 50], [30, 115.5, 15.2, 50], [36, 114.5, 15.6, 55], [42, 113.7, 15.7, 60], [48, 112.8, 15.8, 60],
       [54, 111.9, 15.8, 70], [60, 111.1, 16.0, 70], [66, 110.2, 16.0, 70], [72, 109.5, 15.5, 70], [78, 108.9, 15.4, 70], [84, 108.4, 15.3, 60], [90, 107.9, 15.3, 45]]


def tron(a, d):
    return [None if not np.isfinite(v) else (int(v) if d == 0 else round(float(v), d)) for v in np.asarray(a, float)]


def viet(ten, ghi, v):
    return f'// {ghi}\nexport const {ten}={json.dumps(v, separators=(",", ":"), ensure_ascii=False)};\n'


def cot(t, s, z, lo, la, zz):
    """Mức tăng mật độ so với 10 m: cả hai, chỉ nhiệt độ, chỉ độ muối, kể cả áp suất."""
    f = lambda y, v: np.interp(v, z, y)
    T, S, T0, S0 = f(t, zz), f(s, zz), f(t, 10), f(s, 10)
    s0 = lambda a, b: sl.sigma0(a, b, lo, la)
    goc = s0(T0, S0)
    p, p10 = gsw.p_from_z(-zz, la), gsw.p_from_z(-10., la)
    rho = lambda a, b, q: gsw.rho_t_exact(gsw.SA_from_SP(b, q, lo, la), a, q)
    return [tron(r, 3) for r in zip(zz, s0(T, S) - goc, s0(T, S0 * np.ones_like(T)) - goc, s0(T0 * np.ones_like(T), S) - goc, rho(T, S, p) - rho(T0, S0, p10))]


def cach_duong_di(lo, la):
    """Khoảng cách (km) từ một điểm tới đường đi bão."""
    k, d = np.cos(np.radians(la)) * 111.2, 1e9
    for (_, x0, y0, _), (_, x1, y1, _) in zip(BAO, BAO[1:]):
        for u in np.linspace(0, 1, 60):
            d = min(d, np.hypot((x0 + (x1 - x0) * u - lo) * k, (y0 + (y1 - y0) * u - la) * 111.2))
    return d


bd = sl.bien_dong()
z, t, s, sg, rho, lo, la = sl.canh_1_2_6_7()
thang = sl.canh_3(bd)
L, TT, SS = sl.canh_4()
luz = sl.canh_5(bd)
bao = sl.canh_8(bd)

ra = ['// Dữ liệu cho bài Nhiệt độ, độ muối, mật độ theo độ sâu. Tạo bằng specs/phan-tang-nuoc-bien-du-lieu.py, không sửa tay.\n']
ra.append(viet('PHAO', 'Phao Argo 2902745, chu kỳ 41, 18/6/2018, 12,888°N 115,053°E: [độ sâu m, nhiệt độ °C, độ muối, σ₀ theo TEOS-10].',
               [[round(float(a), 1), round(float(b), 3), round(float(c), 3), round(float(d), 4)] for a, b, c, d in zip(z, t, s, sg)]))
k = Z <= 150
ra.append(viet('Z_THANG', 'Độ sâu (m) của nhiệt độ theo tháng.', [0] + tron(Z[k], 0)))
ra.append(viet('THANG', '12 tháng, 17–21°N, 112–118°E: [đáy lớp trộn m, gió 10 m (m/s), nhiệt độ ở các độ sâu Z_THANG]. Argo 2006–2022 (trung vị); ERA5 2012–2021.',
               [[int(m + .5), round(float(w), 1), tron(np.r_[T[0], T[k]], 3)] for m, w, T in thang]))
zv = np.array([0, 10, 20, 30, 40, 50, 60, 75, 90, 110, 130, 150, 175, 200, 250, 300, 350, 400, 500, 600, 700, 800, 900, 1000.])
f = lambda y, v: np.interp(v, Z, y)
ra.append(viet('Z_VI', 'Độ sâu (m) của hai mặt cắt.', tron(zv, 0)))
VI = []
for i, v in enumerate(L):
    T, S = TT[i], SS[i]
    s0 = lambda a, b: float(sl.sigma0(f(T, a), f(S, b), 180, v))
    D = s0(200, 200) - s0(10, 10)
    VI.append([int(v), tron(f(T, zv), 3), tron(f(S, zv), 3), round(100 * (s0(200, 10) - s0(10, 10)) / D), round(100 * (s0(10, 200) - s0(10, 10)) / D)])
ra.append(viet('VI_DO', 'Mặt cắt 170°E–170°W: [vĩ độ, nhiệt độ, độ muối, phần góp % của nhiệt độ và của độ muối vào mức tăng σ₀ từ 10 đến 200 m].', VI))
ra.append(viet('LUZON', 'Mặt cắt 18,5–21,5°N: [kinh độ, độ muối ở các độ sâu Z_VI] (trung vị theo từng độ kinh).',
               [[b + .5, tron(f(np.where(np.isfinite(y), y, np.interp(Z, Z[np.isfinite(y)], y[np.isfinite(y)])), zv), 3)] for b, y in luz.items() if b >= 112]))
zz = np.r_[np.arange(0, 100, 5.), np.arange(100, 501, 10.)]
j = list(L).index(51)
ra.append(viet('TRAM', 'Mức tăng mật độ so với 10 m (kg/m³): [độ sâu, σ₀ cả hai, chỉ nhiệt độ, chỉ độ muối, kể cả áp suất]. bd: phao 2902745; tbd: 50–52°N, 180°.',
               {'bd': cot(t, s, z, lo, la, zz), 'tbd': cot(TT[j], SS[j], Z, 180, 51, zz)}))
ra.append(viet('BAO', 'Bão Ketsana 2009 (JMA, qua Digital Typhoon): [giờ kể từ 26/9 00h UTC, kinh độ, vĩ độ, gió kt].', BAO))
kb = Z <= 120
P = []
for n, ngay, x, y, a, b in bao:
    la_, lo_ = (x[2] + y[2]) / 2, (x[3] + y[3]) / 2
    P.append({'so': n, 'ngay': ngay, 'lo': round(lo_, 2), 'la': round(la_, 2), 'cach': int(round(cach_duong_di(lo_, la_), -1)),
              'truoc': tron(np.r_[x[5][0], x[5][kb]], 3), 'sau': tron(np.r_[y[5][0], y[5][kb]], 3), 'tb': [round(float(a), 3), round(float(b), 3)],
              'lt': [int(sl.lop_tron(x[5])), int(sl.lop_tron(y[5]))]})
ra.append(viet('PHAO_BAO', 'Năm phao Argo quanh đường đi bão: nhiệt độ trước và sau bão ở 0, 5, 10 … 120 m; tb: trung bình 0–75 m; lt: đáy lớp trộn; cach: km tới đường đi bão.', P))
os.makedirs(os.path.join(GOC, 'src/phan-tang-nuoc-bien'), exist_ok=True)
tep = os.path.join(GOC, 'src/phan-tang-nuoc-bien/du-lieu.js')
open(tep, 'w').write(''.join(ra))
print('\nđã ghi', tep, os.path.getsize(tep), 'byte')
for p in P:
    print(p['so'], p['ngay'], p['lo'], p['la'], p['cach'], 'km', p['tb'], p['lt'])
print([(v[0], v[3], v[4]) for v in VI])
