"""Dựng các trường mặt biển cho hai bài "Bản đồ mặt biển" và "Tính chất nước biển" (Bài 3, HDHDC).

Chạy:  pip install numpy scipy pillow gsw netCDF4 numcodecs
       python specs/ban-do-mat-bien-du-lieu.py [thư mục lưu tạm, mặc định /tmp/mat-bien]
Đọc khoảng 100 GB dữ liệu thô từ các kho công khai nhưng không lưu, chỉ giữ phần đã rút gọn (khoảng 150 MB). Chạy lại
thì bỏ qua phần đã có.

Kết quả trong thư mục lưu tạm:
  truong.npz     lưới 1°, 12 tháng: Tm nhiệt độ mặt biển (°C), Sm độ muối, P mưa, E bốc hơi (mm/ngày), T2 nhiệt độ
                 không khí 2 m (°C), SW, LW, LH, SH (W/m², dương là vào biển); S độ muối năm, nA số profile Argo,
                 bien ô biển, dat phần đất trong ô
  bien-dong.npz  độ muối mặt Biển Đông, lưới 0,5°, 12 tháng
  oisst/MM.npy   nhiệt độ mặt biển 0,25°; gio/{u,v}MM.npy gió 10 m, lưới 1°

Nguồn (đều là kho công khai):
  Độ muối: Argo GDAC, doi:10.17882/42182 (bản sao AWS), 2005-2022, cứ 8 ngày lấy một ngày, trung bình 0-15 dbar,
           số đã hiệu chỉnh có cờ 1 hoặc 2; World Ocean Database (NOAA, AWS), CTD và chai lấy mẫu, 0-10 m, cờ 0.
  Nhiệt độ: NOAA OISST v2.1 (AWS), 1991-2020, ngày 5, 15, 25 mỗi tháng.
  Mưa, bốc hơi, bức xạ, nhiệt, gió, nhiệt độ 2 m: ERA5 1991-2020, kho ARCO-ERA5.
  Đường bờ: Natural Earth 1:10 triệu.
Bản đồ độ muối: phân tích Barnes nhiều vòng như World Ocean Atlas, khoảng cách đi theo đường biển để hai bên một
dải đất (Panama, Kra, Ý) không lẫn vào nhau. Đối chiếu với WOA23: xem ban-do-mat-bien-so-lieu.py.
"""
import datetime as dt, glob, json, os, subprocess, sys, urllib.error, urllib.request, warnings
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import netCDF4, numcodecs, numpy as np
from PIL import Image, ImageDraw
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra

warnings.filterwarnings('ignore')
numcodecs.blosc.use_threads = False
TAM = sys.argv[1] if len(sys.argv) > 1 else '/tmp/mat-bien'
ARGO = 'https://argo-gdac-sandbox.s3.amazonaws.com/pub/geo/'
WOD = 'https://noaa-wod-pds.s3.amazonaws.com/'
OISST = 'https://noaa-cdr-sea-surface-temp-optimum-interpolation-pds.s3.amazonaws.com/data/v2.1/avhrr/'
ERA = 'https://storage.googleapis.com/gcp-public-data-arco-era5/ar/'
ERA1 = ERA + '1959-2022-1h-360x181_equiangular_with_poles_conservative.zarr/'      # 1°, khối 8 giờ
ERAF = ERA + 'full_37-1h-0p25deg-chunk-1.zarr-v3/'                                  # 0,25°, khối 1 giờ
NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
LA, LO = np.arange(-89.5, 90), np.arange(-179.5, 180)
DAT = ('ne_10m_land', 'ne_10m_minor_islands')
bl = numcodecs.Blosc()


def noi(*a):
    return os.path.join(TAM, *a)


def tai(u, lan=4, het=90):
    for _ in range(lan):
        try:
            return urllib.request.urlopen(u, timeout=het).read()
        except urllib.error.HTTPError as e:
            if e.code in (403, 404):
                return None
            loi = e
        except Exception as e:
            loi = e
    raise loi


# ---------- Tải và rút gọn ----------
def argo(v):
    """Một ngày, một đại dương → mỗi profile một dòng: vĩ, kinh, nhiệt độ, độ muối, năm-tháng, mã phao."""
    oc, d = v
    ra = noi('argo', f'{oc[:2]}{d:%Y%m%d}.npy')
    if os.path.exists(ra):
        return
    b = tai(f'{ARGO}{oc}/{d:%Y/%m/%Y%m%d}_prof.nc')
    if b is None:
        return np.save(ra, np.zeros((0, 6)))
    n = netCDF4.Dataset('m', memory=b)
    n.set_auto_mask(False)
    P, T, S = (n[x + '_ADJUSTED'][:].astype('f4') for x in ('PRES', 'TEMP', 'PSAL'))
    q = [np.isin(n[x + '_ADJUSTED_QC'][:], [b'1', b'2']) for x in ('PRES', 'TEMP', 'PSAL')]
    la, lo = n['LATITUDE'][:], n['LONGITUDE'][:]
    vt = np.isin(n['POSITION_QC'][:], [b'1', b'2', b'5', b'8'])
    pf = np.array([int(x.strip()) if x.strip().isdigit() else 0 for x in netCDF4.chartostring(n['PLATFORM_NUMBER'][:])])
    ok = q[0] & q[1] & q[2] & (P <= 15) & (P >= 0) & (T < 45) & (T > -2.5) & (S < 46) & (S > 0)
    m = ok.any(1) & vt & (np.abs(la) <= 90) & (np.abs(lo) <= 360)
    so = ok[m].sum(1)
    np.save(ra, np.c_[la[m], (lo[m] + 180) % 360 - 180, np.where(ok, T, 0)[m].sum(1) / so,
                      np.where(ok, S, 0)[m].sum(1) / so, np.full(m.sum(), d.year * 100 + d.month), pf[m]])


def wod(v):
    """Một năm, một loại máy (osd: chai lấy mẫu, ctd) → các dòng như argo()."""
    loai, nam = v
    ra, f = noi('wod', f'{loai}{nam}.npy'), noi('wod', f'{loai}{nam}.nc')
    if os.path.exists(ra):
        return
    if subprocess.run(['curl', '-sf', '--retry', '4', '-o', f, f'{WOD}{nam}/wod_{loai}_{nam}.nc']).returncode:
        return print('không có WOD', loai, nam)
    n = netCDF4.Dataset(f)
    n.set_auto_mask(False)
    R = []
    if 'Salinity_row_size' in n.variables:
        zr, sr, tr = (np.nan_to_num(n[x][:]).astype(np.int64) for x in ('z_row_size', 'Salinity_row_size', 'Temperature_row_size'))
        zr, sr, tr = (np.where((x < 0) | (x > 200000), 0, x) for x in (zr, sr, tr))
        z, S, Sf, T, Tf = (n[x][:] for x in ('z', 'Salinity', 'Salinity_WODflag', 'Temperature', 'Temperature_WODflag'))
        zs, ss, ts = (np.r_[0, np.cumsum(x)[:-1]] for x in (zr, sr, tr))
        la, lo, t = n['lat'][:], n['lon'][:], netCDF4.num2date(n['time'][:], n['time'].units)
        pf = n['Salinity_WODprofileflag'][:] if 'Salinity_WODprofileflag' in n.variables else np.zeros(len(la))
        for i in np.where((sr > 0) & (sr == zr) & (pf == 0))[0]:
            m = min(zr[i], 60)
            a, s = z[zs[i]:zs[i] + m], S[ss[i]:ss[i] + m]
            q = (a <= 10) & (a >= 0) & (Sf[ss[i]:ss[i] + m] == 0) & (s > 0) & (s < 46)
            if not q.any():
                continue
            nd = np.nan
            if tr[i] == zr[i]:
                x = T[ts[i]:ts[i] + m]
                qt = (a <= 10) & (Tf[ts[i]:ts[i] + m] == 0) & (x < 45) & (x > -3)
                nd = x[qt].mean() if qt.any() else np.nan
            R.append((la[i], lo[i], nd, s[q].mean(), t[i].year * 100 + t[i].month, 0))
    n.close()
    np.save(ra, np.array(R) if R else np.zeros((0, 6)))
    os.remove(f)


def oisst(m):
    ra = noi('oisst', f'{m:02d}.npy')
    if os.path.exists(ra):
        return
    s, n = np.zeros((720, 1440)), np.zeros((720, 1440))
    for y in range(1991, 2021):
        for d in (5, 15, 25):
            b = tai(f'{OISST}{y}{m:02d}/oisst-avhrr-v02r01.{y}{m:02d}{d:02d}.nc')
            x = netCDF4.Dataset('m', memory=b)['sst'][0, 0]
            g = ~np.ma.getmaskarray(x)
            s[g] += x.data[g]
            n += g
    np.save(ra, np.where(n > 45, s / np.maximum(n, 1), np.nan).astype('f4'))


MOT = ('2m_temperature', 'total_precipitation', '10m_u_component_of_wind', '10m_v_component_of_wind')
FULL = ('mean_evaporation_rate', 'mean_surface_net_short_wave_radiation_flux', 'mean_surface_net_long_wave_radiation_flux',
        'mean_surface_latent_heat_flux', 'mean_surface_sensible_heat_flux')


def khoi1(v):
    return np.frombuffer(bl.decode(tai(f'{ERA1}{v[0]}/{v[1]}.0.0')), '<f4').reshape(8, 360, 181).mean(0)


def khoif(v):
    return np.frombuffer(bl.decode(tai(f'{ERAF}{v[0]}/{v[1]}.0.0')), '<f4').reshape(721, 1440)[:720].reshape(180, 4, 360, 4).mean((1, 3))


def era5(v):
    """Trung bình một tháng, 1991-2020. Giờ lấy mẫu xoay vòng trong ngày để không lệch ngày, đêm."""
    ten, th = v
    ra = noi('era5', f'{ten}_{th:02d}.npy')
    if os.path.exists(ra):
        return
    gio = lambda y, d, goc: int((dt.datetime(y, th, d) - goc).total_seconds() // 3600)
    if ten in MOT:
        ng = [(y, d) for y in range(1991, 2021) for d in range(1, 29, 3)]
        L = [(ten, (gio(y, d, dt.datetime(1959, 1, 1)) + 8 * (k % 3)) // 8) for k, (y, d) in enumerate(ng)]
    else:
        ng = [(y, d) for y in range(1991, 2021) for d in range(2, 27, 6)]
        L = [(ten, gio(y, d, dt.datetime(1900, 1, 1)) + (k * 7) % 24) for k, (y, d) in enumerate(ng)]
    with ThreadPoolExecutor(4) as ex:
        s = sum(ex.map(khoi1 if ten in MOT else khoif, L))
    np.save(ra, (s / len(L)).astype('f4'))


# ---------- Lưới, đất liền, đường đi trên biển ----------
def da_giac():
    for t in DAT:
        p = noi('ne', t + '.geojson')
        if not os.path.exists(p):
            open(p, 'wb').write(tai(NE + t + '.geojson'))
        for g in json.load(open(p))['features']:
            G = g['geometry']
            yield from [G['coordinates']] if G['type'] == 'Polygon' else G['coordinates']


def phan_dat(x0, x1, y0, y1, h, k=10):
    """Phần đất trong từng ô h°, vẽ đa giác ở độ phân giải h/k."""
    K = round(k / h)
    im = Image.new('L', (round((x1 - x0) * K), round((y1 - y0) * K)), 0)
    d = ImageDraw.Draw(im)
    for p in da_giac():
        for i, v in enumerate(p):
            a = np.array(v)[:, :2]
            if a[:, 0].max() < x0 or a[:, 0].min() > x1 or a[:, 1].max() < y0 or a[:, 1].min() > y1:
                continue
            d.polygon([((x - x0) * K, (y1 - y) * K) for x, y in a], fill=0 if i else 1)
    ny, nx = round((y1 - y0) / h), round((x1 - x0) / h)
    return np.array(im)[::-1].reshape(ny, k, nx, k).mean((1, 3))


# Vạch chắn: không cho số đo ảnh hưởng qua eo hẹp hay dải đất mảnh hơn ô lưới
CHAN = [[(-105, 21), (-99, 17.2), (-94.5, 16.8), (-91, 15), (-87, 13.5), (-84.5, 10.6), (-82.5, 8.8), (-80.3, 8.8), (-79, 9.3), (-77.5, 8), (-76, 4)],
        [(-5.6, 37.5), (-5.6, 35)], [(-1, 44), (3, 43)], [(7.5, 57.8), (10.6, 57.7)], [(10.2, 57.6), (12.3, 57.6)], [(26.3, 41), (26.8, 39.9)],
        [(28.6, 41.8), (29.6, 40.4)], [(36, 45.6), (37, 44.9)], [(42.5, 13), (44, 11.8)], [(56, 27.3), (56.7, 25.8)],
        [(97.5, 17), (98.6, 13), (98.8, 10.5), (99.5, 8.5), (100.4, 6.5), (101.5, 4), (103.6, 1.3)],
        [(95.2, 5.6), (98.5, 2.2), (101, -1), (104, -4.6), (105.8, -6.6), (110, -7.8), (114.4, -8.2)], [(-116, 32.6), (-113.3, 28.5), (-110, 23)],
        [(8.5, 47), (11, 44), (14, 41.6), (16.2, 39), (15.6, 38)], [(-96, 62), (-79, 62.5), (-72, 61)],
        [(139, 45.6), (141, 42), (140.5, 38), (137, 36), (132, 34.3), (130.5, 33)], [(142, 54), (143, 48), (142.5, 46)],
        [(156, 51), (158, 54), (163, 58)], [(-84, 31), (-81.3, 28), (-80.6, 25.4)], [(40, 68), (44, 66.5)]]
CHAN_BD = [[(99, 14), (98.9, 10), (100.4, 6.4), (101.5, 4), (103.9, 1.3)]]


def cat(p, q, a, b):
    c = lambda u, v, w: (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0])
    return c(p, q, a) * c(p, q, b) < 0 and c(a, b, p) * c(a, b, q) < 0


def do_thi(bien, la, lo, h, chan, vong):
    """Nối các ô biển kề nhau (kể cả chéo), trọng số là km; bỏ cạnh cắt vạch chắn."""
    J, I = np.where(bien)
    so = -np.ones(bien.shape, int)
    so[J, I] = np.arange(len(J))
    doan = [(p, q) for v in chan for p, q in zip(v, v[1:])]
    ny, nx = bien.shape
    r, c, w = [], [], []
    for dj, di in ((0, 1), (1, 0), (1, 1), (1, -1)):
        for n in range(len(J)):
            j, i = J[n] + dj, I[n] + di
            if vong:
                i %= nx
            if j >= ny or not 0 <= i < nx or so[j, i] < 0:
                continue
            if dj and di and not (bien[J[n], i] or bien[j, I[n]]):
                continue
            a = (lo[I[n]], la[J[n]])
            b = (a[0] + di * h, a[1] + dj * h)
            if any(cat(p, q, a, b) for p, q in doan):
                continue
            km = 111.2 * h * np.hypot(dj, di * np.cos(np.radians(a[1] + dj * h / 2)))
            r += [n, so[j, i]]
            c += [so[j, i], n]
            w += [km, km]
    return J, I, so, csr_matrix((w, (r, c)), (len(J),) * 2)


def trung_vi(khoa, v, n):
    o = np.lexsort((v, khoa))
    k, x = khoa[o], v[o]
    u, st, ct = np.unique(k, return_index=True, return_counts=True)
    m, c = np.full(n, np.nan), np.zeros(n)
    m[u], c[u] = (x[st + (ct - 1) // 2] + x[st + ct // 2]) / 2, ct
    return m, c


def barnes(x, w, f, ban, W):
    """x số đo theo ô (nan nếu thiếu), w trọng số, f trường ban đầu, ban các bán kính (km)."""
    f, ok = f.copy(), np.isfinite(x)
    for r in ban:
        A, u = W(r), np.where(ok, w, 0)
        tu, mau = A @ (u * np.where(ok, x - f, 0)), A @ u
        f += np.where(mau > 1e-4, tu / np.maximum(mau, 1e-4), 0)
    return f


def doc(*mau):
    return np.concatenate([np.load(f) for m in mau for f in sorted(glob.glob(noi(m)))])


# ---------- Bản đồ độ muối ----------
def do_muoi():
    dat = phan_dat(-180, 180, -90, 90, 1)
    bien = dat < .6
    bien[:12] = False
    J, I, so, G = do_thi(bien, LA, LO, 1, CHAN, True)
    N, R, C, K = len(J), [], [], []
    for s in range(0, N, 1500):
        x = dijkstra(G, indices=np.arange(s, min(s + 1500, N)), limit=900)
        r, c = np.where(x < 900)
        R.append(r + s), C.append(c), K.append(x[r, c].astype('f4'))
    R, C, K = map(np.concatenate, (R, C, K))
    o = lambda a: (np.clip(np.floor(a[:, 0] + 90).astype(int), 0, 179), np.floor(a[:, 1] + 180).astype(int) % 360)
    A, B = doc('argo/*.npy'), doc('wod/*.npy')
    nA = np.zeros((180, 360))
    np.add.at(nA, o(A), 1)
    B = B[B[:, 4] >= 200501]
    B = B[nA[o(B)] < 12]                       # chỉ thêm WOD ở ô ít phao
    print('Argo', len(A), 'profile; WOD thêm', len(B))
    a = np.r_[A, B]
    k, th = so[o(a)], (a[:, 4] % 100).astype(int) - 1
    g = k >= 0
    M, c = trung_vi(k[g] * 12 + th[g], a[g, 3], N * 12)
    M, c = M.reshape(N, 12), c.reshape(N, 12)
    nam, la = np.nanmean(M, 1), LA[J]
    f0 = np.full(N, 34.5)
    for v in np.unique(la):
        q = np.abs(la - v) < 5
        f0[la == v] = np.nanmedian(nam[q]) if np.isfinite(nam[q]).any() else 32
    W = lambda r: csr_matrix((np.exp(-4 * (K / r) ** 2), (R, C)), (N, N))
    F = barnes(nam, np.minimum((c > 0).sum(1), 6.), f0, (892, 669, 446, 300, 220), W)
    T = np.stack([barnes(M[:, m], np.minimum(c[:, m], 5.), F, (669, 446, 300), W) for m in range(12)])
    S, Sm, n = np.full((180, 360), np.nan), np.full((12, 180, 360), np.nan), np.zeros((180, 360))
    S[J, I], Sm[:, J, I], n[J, I] = T.mean(0), T, c.sum(1)
    return dict(S=S, Sm=Sm, nA=nA, n=n, bien=bien, dat=dat)


def bien_dong():
    h = .5
    la, lo = np.arange(-1 + h / 2, 25, h), np.arange(99 + h / 2, 124, h)
    bien = phan_dat(99, 124, -1, 25, h) < .7
    J, I, so, G = do_thi(bien, la, lo, h, CHAN_BD, False)
    K, N = dijkstra(G), len(J)
    A = doc('argo/*.npy', 'wod/*.npy')
    A = A[(A[:, 0] > -1) & (A[:, 0] < 25) & (A[:, 1] > 99) & (A[:, 1] < 124) & (A[:, 3] > 5)]
    n = so[np.floor((A[:, 0] + 1) / h).astype(int), np.floor((A[:, 1] - 99) / h).astype(int)]
    g = n >= 0
    M, c = trung_vi(n[g] * 12 + (A[g, 4] % 100).astype(int) - 1, A[g, 3], N * 12)
    M, c = M.reshape(N, 12), c.reshape(N, 12)
    W = lambda r: np.exp(-4 * (K / r) ** 2) * (K < r * 1.3)
    F = barnes(np.nanmean(M, 1), np.minimum((c > 0).sum(1), 6.), np.full(N, 33.5), (800, 500, 300, 180, 120), W)
    S = np.full((12,) + bien.shape, np.nan)
    for m in range(12):                        # gộp ba tháng trượt cho đủ số đo
        b = [(m - 1) % 12, m, (m + 1) % 12]
        S[m, J, I] = barnes(np.nanmean(M[:, b], 1), np.minimum(c[:, b].sum(1), 5.), F, (500, 300, 180), W)
    print('Biển Đông:', g.sum(), 'số đo')
    np.savez(noi('bien-dong.npz'), la=la, lo=lo, S=S)


# ---------- Gộp ----------
def gop(d):
    thang = lambda t: np.stack([np.load(noi('era5', f'{t}_{m:02d}.npy')) for m in range(1, 13)])
    la1 = np.frombuffer(bl.decode(tai(ERA1 + 'latitude/0')), json.loads(tai(ERA1 + 'latitude/.zarray'))['dtype'])

    def mot(t):                                # nút lưới 1° có cực → tâm ô, kinh độ từ −180
        a = thang(t).transpose(0, 2, 1)
        a = a if la1[0] < 0 else a[:, ::-1]
        a = (a[:, :-1] + a[:, 1:]) / 2
        return np.roll((a + np.roll(a, -1, 2)) / 2, 180, 2)

    full = lambda t: np.roll(thang(t)[:, ::-1], 180, 2)
    o = [np.roll(np.load(noi('oisst', f'{m:02d}.npy')), 720, 1).reshape(180, 4, 360, 4) for m in range(1, 13)]
    np.savez(noi('truong.npz'), Tm=np.stack([np.nanmean(x, (1, 3)) for x in o]), P=mot(MOT[1]) * 24000, E=-full(FULL[0]) * 86400,
             T2=mot(MOT[0]) - 273.15, SW=full(FULL[1]), LW=full(FULL[2]), LH=full(FULL[3]), SH=full(FULL[4]), **d)
    os.makedirs(noi('gio'), exist_ok=True)
    for t, k in zip(MOT[2:], 'uv'):
        for m, x in enumerate(mot(t), 1):
            np.save(noi('gio', f'{k}{m:02d}.npy'), x)


if __name__ == '__main__':
    for t in ('argo', 'wod', 'oisst', 'era5', 'ne'):
        os.makedirs(noi(t), exist_ok=True)
    ng = [dt.date(2005, 1, 1) + dt.timedelta(k) for k in range(0, (dt.date(2022, 12, 31) - dt.date(2005, 1, 1)).days + 1, 8)]
    viec = [(argo, [(o, d) for d in ng for o in ('pacific_ocean', 'atlantic_ocean', 'indian_ocean')], 14),
            (wod, [(l, y) for y in range(1960, 2023) for l in ('osd', 'ctd')], 5), (oisst, range(1, 13), 12),
            (era5, [(t, m) for t in MOT + FULL for m in range(1, 13)], 4)]
    for f, V, n in viec:
        with ProcessPoolExecutor(n) as ex:
            list(ex.map(f, V))
        print('xong', f.__name__, flush=True)
    gop(do_muoi())
    bien_dong()
