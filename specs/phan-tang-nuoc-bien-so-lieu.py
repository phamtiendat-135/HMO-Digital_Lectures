"""Số liệu cho specs/phan-tang-nuoc-bien.md: tải profile Argo, gió ERA5 rồi in mọi con số dùng trong kịch bản.

Chạy:  pip install numpy gsw netCDF4 numcodecs
       python specs/phan-tang-nuoc-bien-so-lieu.py [thư mục lưu tạm, mặc định /tmp/argo]
Lần đầu tải khoảng 330 MB (chỉ mục Argo, 143 phao ở Biển Đông, khoảng 1.700 profile rời).

Nguồn: Argo GDAC (bản sao trên AWS), doi:10.17882/42182; ERA5, kho công khai ARCO-ERA5.
Mật độ: TEOS-10 (thư viện gsw). Đáy lớp trộn: độ sâu đầu tiên có nhiệt độ lệch 0,2 °C so với mức 10 m
(de Boyer Montégut và nnk., 2004). Chỉ dùng số đo đã hiệu chỉnh (ADJUSTED) có cờ chất lượng 1 hoặc 2.
Hai mặt cắt lấy mẫu ngẫu nhiên có hạt giống từ chỉ mục Argo ngày 31/12/2026; chỉ mục mới hơn có thể làm lệch
con số ở chữ số cuối.
"""
import collections, datetime as dt, glob, gzip, json, os, random, sys, urllib.request, warnings
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor
import gsw, netCDF4, numcodecs, numpy as np

warnings.filterwarnings('ignore')
TAM = sys.argv[1] if len(sys.argv) > 1 else '/tmp/argo'
GDAC = 'https://argo-gdac-sandbox.s3.eu-west-3.amazonaws.com/pub/'
ERA = 'https://storage.googleapis.com/gcp-public-data-arco-era5/ar/1959-2022-1h-360x181_equiangular_with_poles_conservative.zarr/'
Z = np.r_[np.arange(5, 200, 5), np.arange(200, 500, 10), np.arange(500, 1000, 25), np.arange(1000, 2001, 50)].astype(float)
G = 9.81
DAY0 = dt.datetime(1950, 1, 1)


def tai(u):
    for lan in range(3):
        try:
            return urllib.request.urlopen(u, timeout=60).read()
        except Exception as e:
            loi = e
    print('không tải được', u, loi)


def luu(ten, u):
    p = os.path.join(TAM, ten)
    if not (os.path.exists(p) and os.path.getsize(p)):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        b = tai(u)
        if b:
            open(p, 'wb').write(b)
    return p


def chi_muc():
    """(tệp, ngày, vĩ độ, kinh độ) của mọi profile Argo."""
    for l in gzip.open(luu('prof.gz', GDAC + 'idx/ar_index_global_prof.txt.gz'), 'rt', errors='replace'):
        a = l.split(',')
        try:
            yield a[0], a[1], float(a[2]), float(a[3])
        except (ValueError, IndexError):
            pass


def doc(d, i):
    """P, T, S đã hiệu chỉnh và đạt cờ chất lượng của profile thứ i, xếp theo độ sâu."""
    r = []
    for v in ('PRES_ADJUSTED', 'TEMP_ADJUSTED', 'PSAL_ADJUSTED'):
        y = np.ma.filled(d[v][i].astype(float), np.nan)
        y[~np.isin(np.ma.filled(d[v + '_QC'][i], b' '), [b'1', b'2'])] = np.nan
        r.append(y)
    ok = np.isfinite(sum(r))
    r = [y[ok] for y in r]
    o = np.argsort(r[0])
    return [y[o] for y in r]


def len_luoi(p, y):
    return np.where((Z <= p[-1] + 5) & (Z >= p[0] - 6), np.interp(Z, p, y), np.nan)


def mot_phao(tep):
    out = []
    try:
        d = netCDF4.Dataset(tep)
        la, lo, j = (np.ma.filled(d[v][:], np.nan) for v in ('LATITUDE', 'LONGITUDE', 'JULD'))
        cy = np.ma.filled(d['CYCLE_NUMBER'][:], -1)
        d['PSAL_ADJUSTED']
    except Exception:
        return out
    for i in range(len(la)):
        if 5 <= la[i] <= 23 and 105 <= lo[i] <= 121:
            p, t, s = doc(d, i)
            if len(p) >= 20 and p[0] <= 12:
                out.append((os.path.basename(tep)[:-3], int(cy[i]), float(la[i]), float(lo[i]), float(j[i]), len_luoi(p, t), len_luoi(p, s)))
    return out


def mot_profile(x):
    tep, ngay, la, lo, b = x
    try:
        p, t, s = doc(netCDF4.Dataset('m', memory=b), 0)
    except Exception:
        return None
    if len(p) < 25 or p[0] > 12 or p[-1] < 950:
        return None
    return la, lo, len_luoi(p, t), len_luoi(p, s)


def lay_mau(o, n):
    """Mẫu ngẫu nhiên có hạt giống: tối đa n profile mỗi ô."""
    random.seed(1)
    chon = [x for _, v in sorted(o.items()) for x in random.sample(sorted(v), min(n, len(v)))]
    with ThreadPoolExecutor(32) as ex:
        R = [(*x, b) for x, b in zip(chon, ex.map(lambda x: tai(GDAC + 'dac/' + x[0]), chon)) if b]
    with ProcessPoolExecutor() as ex:
        return [q for q in ex.map(mot_profile, R, chunksize=20) if q]


def sigma0(t, s, lo, la):
    SA = gsw.SA_from_SP(s, 0, lo, la)
    return gsw.sigma0(SA, gsw.CT_from_t(SA, t, 0))


def cot(t, s, z, lo, la):
    p = gsw.p_from_z(-z, la)
    SA = gsw.SA_from_SP(s, p, lo, la)
    CT = gsw.CT_from_t(SA, t, p)
    return SA, CT, gsw.sigma0(SA, CT), gsw.rho(SA, CT, p)


def lop_tron(t):
    d = np.abs(t - t[Z == 10]) > .2
    d[Z <= 10] = False
    return Z[d.argmax()] if d.any() else np.nan


def gop(ten, t, s, z, lo, la, a, b):
    f = lambda y, v: float(np.interp(v, z, y))
    s0 = lambda u, v: float(sigma0(f(t, u), f(s, v), lo, la))
    D, dt_, ds = s0(b, b) - s0(a, a), s0(b, a) - s0(a, a), s0(a, b) - s0(a, a)
    print(f'  {ten} {a}→{b} m: Δσ₀ {D:.2f}; chỉ nhiệt độ {dt_:.2f} ({100 * dt_ / D:.0f}%); chỉ độ muối {ds:.2f} ({100 * ds / D:.0f}%)')


def phut(E):
    return 2 * np.pi / np.sqrt(G * E) / 60


def canh_1_2_6_7():
    print('\n== Cảnh 1, 2, 6, 7: phao 2902745, chu kỳ 41')
    d = netCDF4.Dataset(os.path.join(TAM, 'nc/2902745.nc'))
    i = int(np.where(d['CYCLE_NUMBER'][:] == 41)[0][0])
    la, lo = float(d['LATITUDE'][i]), float(d['LONGITUDE'][i])
    p, t, s = doc(d, i)
    z = -gsw.z_from_p(p, la)
    SA, CT, sg, rho = cot(t, s, z, lo, la)
    f = lambda y, v: float(np.interp(v, z, y))
    print(' ', DAY0 + dt.timedelta(days=float(d['JULD'][i])), f'UTC; {la:.3f}°N, {lo:.3f}°E; {len(z)} mức, tới {z[-1]:.0f} m; chế độ {d["DATA_MODE"][i]}')
    for v in (10, 40, 45, 50, 60, 75, 100, 145, 200, 300, 500, 1000, 1500, 1984):
        print(f'  {v:>5} m: T {f(t, v):.2f}  S {f(s, v):.2f}  σ₀ {f(sg, v):.2f}  ρ tại chỗ {f(rho, v):.1f}')
    print(f'  giảm nhiệt độ 10→200 m {f(t, 10) - f(t, 200):.1f} °C; 200→1.984 m {f(t, 200) - f(t, 1984):.1f} °C')
    print(f'  đáy lớp trộn {z[(t < f(t, 10) - .2) & (z > 10)][0]:.0f} m')
    zz = np.arange(0, 1990, 10.)
    g = -np.diff(np.interp(zz, z, t))
    print('  giảm nhiệt độ mỗi 10 m:', {int(q): round(float(g[int(q // 10)]), 2) for q in (30, 40, 50, 60, 70, 80, 90, 100, 200, 500)}, f'; dưới 1.000 m: {g[100:].min():.3f}–{g[100:].max():.3f}')
    k, m = (z > 60) & (z < 300), (z > 250) & (z < 900)
    print(f'  độ muối lớn nhất {s[k].max():.2f} ở {z[k][s[k].argmax()]:.0f} m; nhỏ nhất tầng giữa {s[m].min():.2f} ở {z[m][s[m].argmin()]:.0f} m')
    gop('Biển Đông', t, s, z, lo, la, 10, 200)
    gop('Biển Đông', t, s, z, lo, la, 10, 500)
    for a, b in ((10, 40), (50, 100), (1000, 1500)):
        E = (f(sg, b) - f(sg, a)) / (1000 + (f(sg, a) + f(sg, b)) / 2) / (b - a)
        pm = gsw.p_from_z(-(a + b) / 2, la)
        r1, r2 = (gsw.rho(f(SA, v), f(CT, v), pm) for v in (a, b))
        E_ = float((r2 - r1) / ((r1 + r2) / 2) / (b - a))
        print(f'  {a}→{b} m: Δσ₀ {f(sg, b) - f(sg, a):.3f}; E {E:.2e} m⁻¹; chu kỳ {phut(E):.1f} phút (tính ở áp suất tại chỗ: E {E_:.2e}, {phut(E_):.1f} phút)')
    return z, t, s, sg, rho, lo, la


def canh_3(bd):
    print('\n== Cảnh 3: khí hậu tháng 17–21°N, 112–118°E')
    q = [r for r in bd if 17 <= r[2] < 21 and 112 <= r[3] < 118 and np.isfinite(r[5][1]) and r[6][1] > 30]
    nam = [(DAY0 + dt.timedelta(days=r[4])).year for r in q]
    print(' ', len(q), 'profile,', min(nam), '–', max(nam))
    md = json.loads(tai(ERA + '.zmetadata'))['metadata']
    B = numcodecs.Blosc()
    la, lo = (np.frombuffer(B.decode(tai(ERA + v + '/0')), md[v + '/.zarray']['dtype']) for v in ('latitude', 'longitude'))
    J, I = (la >= 17) & (la <= 21), (lo >= 112) & (lo <= 118)

    def gio(t):
        c = int((t - dt.datetime(1959, 1, 1)).total_seconds() // 3600) // 8 + t.day % 3
        u, v = (np.frombuffer(B.decode(tai(f'{ERA}10m_{k}_component_of_wind/{c}.0.0')), '<f4').reshape(-1, 360, 181)[:, I][:, :, J] for k in 'uv')
        return t.month, np.hypot(u, v).mean()
    with ThreadPoolExecutor(32) as ex:
        W = np.array(list(ex.map(gio, [dt.datetime(y, m, d) for y in range(2012, 2022) for m in range(1, 13) for d in (3, 10, 17, 24)])))
    ra = []
    for m in range(1, 13):
        k = [r for r in q if (DAY0 + dt.timedelta(days=r[4])).month == m]
        ra.append((np.nanmedian([lop_tron(r[5]) for r in k]), W[W[:, 0] == m, 1].mean(), np.nanmedian([r[5] for r in k], 0)))
        print(f'  tháng {m:>2}: {len(k):>3} profile; T 10 m {np.nanmedian([r[5][1] for r in k]):.1f} °C; lớp trộn {np.nanmedian([lop_tron(r[5]) for r in k]):.0f} m; gió {W[W[:, 0] == m, 1].mean():.1f} m/s')
    return ra


def canh_4():
    print('\n== Cảnh 4 (và trạm phải của cảnh 6): 170°E–170°W, 0–54°N, từ 2010')
    o = collections.defaultdict(list)
    for x in chi_muc():
        if '/D' in x[0] and 0 <= x[2] < 54 and (x[3] >= 170 or x[3] <= -170) and x[1][:4] >= '2010':
            o[int(x[2] // 2)].append(x)
    Q = lay_mau(o, 40)
    la = np.array([r[0] for r in Q])
    print(' ', len(Q), 'profile dùng được')
    for v in (5, 15, 25, 35, 45, 51):
        k = la // 2 == v // 2
        t, s = (np.nanmean([r[c] for r, kk in zip(Q, k) if kk], 0) for c in (2, 3))
        print(f'  {v}°N:', '; '.join(f'{h} m {t[Z == h][0]:.1f} °C, {s[Z == h][0]:.2f}' for h in (10, 200, 500, 1000)))
        gop(f'{v}°N', t, s, Z, 180, v, 10, 200)
    L = np.arange(1, 54, 2)
    return L, *(np.array([np.nanmean([r[c] for r in Q if r[0] // 2 == v // 2], 0) for v in L]) for c in (2, 3))


def canh_5(bd):
    print('\n== Cảnh 5: 18,5–21,5°N, qua eo Luzon')
    o = collections.defaultdict(list)
    for x in chi_muc():
        if '/D' in x[0] and 18.5 <= x[2] <= 21.5 and 119 <= x[3] < 130:
            o[int(x[3])].append(x)
    A = [(r[3], r[6]) for r in bd if 18.5 <= r[2] <= 21.5 and 111 <= r[3] < 119 and np.isfinite(r[5][1]) and r[6][1] > 30]
    A += [(r[1], r[3]) for r in lay_mau(o, 60)]
    tb = {}
    for b in range(111, 130):
        k = [s for lo, s in A if int(lo) == b]
        tb[b] = np.nanmedian(k, 0)
        h, g = Z < 320, (Z > 300) & (Z < 1000)
        if np.isfinite(tb[b][g]).any():
            print(f'  {b},5°E ({len(k)}): lớn nhất {np.nanmax(tb[b][h]):.2f} ở {Z[h][np.nanargmax(tb[b][h])]:.0f} m; nhỏ nhất tầng giữa {np.nanmin(tb[b][g]):.2f} ở {Z[g][np.nanargmin(tb[b][g])]:.0f} m')
    for ten, a, b in (('phía tây 114–119°E', 114, 119), ('phía đông 123–130°E', 123, 130)):
        s = np.nanmean([tb[i] for i in range(a, b)], 0)
        h, g = Z < 320, (Z > 300) & (Z < 1000)
        print(f'  {ten}: {s[h].max():.2f} ở {Z[h][s[h].argmax()]:.0f} m; {s[g].min():.2f} ở {Z[g][s[g].argmin()]:.0f} m')
    return tb


def canh_8(bd):
    print('\n== Cảnh 8: trước và sau bão Ketsana (26–30/9/2009)')
    P = {(r[0], r[1]): r for r in bd}
    ra = []
    for n, a, b in (('2900822', 223, 225), ('2901145', 27, 29), ('2901146', 27, 28), ('2900834', 175, 177), ('2901144', 28, 29)):
        x, y = P[n, a], P[n, b]
        tb = lambda r: np.trapezoid(np.r_[r[5][0], r[5][Z <= 75]], np.r_[0, Z[Z <= 75]]) / 75
        ngay = ['{:%d/%m}'.format(DAY0 + dt.timedelta(days=r[4])) for r in (x, y)]
        i60 = Z == 60
        print(f'  {n} {ngay[0]}→{ngay[1]} ({y[2]:.2f}°N, {y[3]:.2f}°E): 10 m {x[5][1]:.1f}→{y[5][1]:.1f} °C; 60 m {x[5][i60][0]:.1f}→{y[5][i60][0]:.1f}; lớp trộn {lop_tron(x[5]):.0f}→{lop_tron(y[5]):.0f} m; trung bình 0–75 m {tb(x):.2f}→{tb(y):.2f}')
        ra.append((n, ngay, x, y, tb(x), tb(y)))
    return ra


def bien_dong():
    """Mọi profile dùng được ở Biển Đông (5–23°N, 105–121°E)."""
    phao = sorted({tuple(x[0].split('/')[:2]) for x in chi_muc() if 5 <= x[2] <= 23 and 105 <= x[3] <= 121})
    with ThreadPoolExecutor(24) as ex:
        list(ex.map(lambda k: luu(f'nc/{k[1]}.nc', f'{GDAC}dac/{k[0]}/{k[1]}/{k[1]}_prof.nc'), phao))
    with ProcessPoolExecutor() as ex:
        bd = sum(ex.map(mot_phao, sorted(glob.glob(os.path.join(TAM, 'nc/*.nc')))), [])
    print(len(phao), 'phao;', len(bd), 'profile dùng được ở Biển Đông (5–23°N, 105–121°E)')
    return bd


if __name__ == '__main__':
    bd = bien_dong()
    canh_1_2_6_7()
    canh_3(bd)
    canh_4()
    canh_5(bd)
    canh_8(bd)
