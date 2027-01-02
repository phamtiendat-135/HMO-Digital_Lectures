"""Số liệu cho specs/anh-sang-trong-bien.md: in mọi con số dùng trong kịch bản.

Chạy:  pip install numpy requests netCDF4 pvlib pyshp
       python3 specs/anh-sang-trong-bien-du-lieu.py [thư mục tạm]     (một lần, ghép màu nước Sentinel-3)
       python3 specs/anh-sang-trong-bien-so-lieu.py [thư mục tạm]     (mặc định /tmp/anh-sang)
Lần đầu tải thêm khoảng 140 MB: hai phao Argo và chín lớp đẳng sâu Natural Earth.

Hằng số: Smith và Baker (1981), hệ số suy giảm của nước biển trong nhất; Pope và Fry (1997), hấp thụ của nước;
Segelstein (1981), hấp thụ ở hồng ngoại; Morel (1974), tán xạ. Phổ nắng: ASTM G173-03 (thư viện pvlib).
Từ màu nước ra độ trong: QAA phiên bản 6; vùng sáng theo Lee và nnk. (2007); đĩa Secchi theo Lee và nnk. (2016);
kiểm chéo bằng Morel và nnk. (2007). Màu: CIE 1931, công thức gần đúng của Wyman, Sloan và Shirley (2013).
"""
import io, os, sys, warnings, zipfile
import netCDF4, numpy as np, pvlib.spectrum, requests, shapefile

warnings.filterwarnings('ignore', category=RuntimeWarning)   # ô đất là NaN, đã xử lý
TAM = sys.argv[1] if len(sys.argv) > 1 and __name__ == '__main__' else '/tmp/anh-sang'
ARGO = 'https://argo-gdac-sandbox.s3.eu-west-3.amazonaws.com/pub/dac/coriolis/'
DANG_SAU = 'https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_bathymetry_'

# ---------- hằng số quang học: bước sóng (nm), giá trị (1/m) ----------
POPE_FRY = np.array([
    380, .0100, 390, .0088, 400, .00663, 405, .00530, 410, .00473, 415, .00444, 420, .00454, 425, .00478,
    430, .00495, 435, .00530, 440, .00635, 445, .00751, 450, .00922, 455, .00962, 460, .00979, 465, .01011,
    470, .0106, 475, .0114, 480, .0127, 485, .0136, 490, .0150, 495, .0173, 500, .0204, 505, .0256, 510, .0325,
    515, .0396, 520, .0409, 525, .0417, 530, .0434, 535, .0452, 540, .0474, 545, .0511, 550, .0565, 555, .0596,
    560, .0619, 565, .0642, 570, .0695, 575, .0772, 580, .0896, 585, .1100, 590, .1351, 595, .1672, 600, .2224,
    605, .2577, 610, .2644, 615, .2678, 620, .2755, 625, .2834, 630, .2916, 635, .3012, 640, .3108, 645, .325,
    650, .340, 655, .371, 660, .410, 665, .429, 670, .439, 675, .448, 680, .465, 685, .486, 690, .516,
    695, .559, 700, .624
]).reshape(-1, 2)
SMITH_BAKER = np.array([
    300, .154, 310, .116, 320, .0944, 330, .0765, 340, .0637, 350, .0530, 360, .0439, 370, .0353, 380, .0267,
    390, .0233, 400, .0209, 410, .0196, 420, .0184, 430, .0172, 440, .0170, 450, .0168, 460, .0176, 470, .0175,
    480, .0194, 490, .0212, 500, .0271, 510, .0370, 520, .0489, 530, .0519, 540, .0568, 550, .0648, 560, .0717,
    570, .0807, 580, .109, 590, .158, 600, .245, 610, .290, 620, .310, 630, .320, 640, .330, 650, .350,
    660, .400, 670, .430, 680, .450, 690, .500, 700, .650, 710, .834, 720, 1.17, 730, 1.80, 740, 2.38,
    750, 2.47, 760, 2.55, 770, 2.51, 780, 2.36, 790, 2.16, 800, 2.07
]).reshape(-1, 2)
SEGELSTEIN = np.array([                                      # 1/cm
    700, .006012, 710, .008851, 719, .012736, 740, .024773, 760, .026114, 780, .022706, 800, .01964,
    820, .024829, 840, .036808, 859, .048978, 879, .057942, 900, .067924, 910, .078707, 920, .11338,
    929, .18505, 940, .29005, 951, .38759, 959, .43984, 971, .45345, 980, .43851, 1000, .37699, 1021, .28948,
    1040, .2042, 1059, .15414, 1079, .15478, 1099, .1953, 1119, .29512, 1140, .65599, 1159, 1.1591,
    1180, 1.2353, 1199, 1.2566, 1219, 1.2154, 1239, 1.1552, 1259, 1.077, 1279, 1.1191, 1300, 1.3533,
    1321, 1.8188, 1340, 2.6718, 1361, 4.1595, 1380, 7.1045, 1400, 13.733, 1419, 28.312, 1439, 31.691,
    1459, 31.041, 1489, 22.441, 1510, 16.295, 1531, 13.149, 1560, 9.9886, 1581, 8.5127, 1600, 7.3411,
    1629, 6.2454, 1660, 5.6004, 1690, 5.6519, 1722, 6.1372, 1750, 7.1808, 1778, 8.6155, 1799, 9.4929,
    1820, 9.5283, 1841, 10.594, 1862, 21.63, 1879, 48.313, 1901, 76.747, 1919, 119.64, 1932, 125.01,
    1950, 119.09, 1968, 98.845, 2000, 69.178, 2028, 49.881, 2051, 41.308, 2080, 31.984, 2109, 26.235,
    2138, 22.488, 2168, 20.322, 2198, 19.318, 2228, 19.504, 2249, 20.892, 2280, 23.661, 2312, 26.731,
    2339, 32.208, 2360, 36.485, 2388, 44.666, 2410, 51.642, 2438, 64.43, 2460, 75.194, 2489, 91.383,
    2512, 97.699, 2594, 119.95
]).reshape(-1, 2)
D65 = np.array([
    380, 49.98, 390, 54.65, 400, 82.75, 410, 91.49, 420, 93.43, 430, 86.68, 440, 104.86, 450, 117.01,
    460, 117.81, 470, 114.86, 480, 115.92, 490, 108.81, 500, 109.35, 510, 107.80, 520, 104.79, 530, 107.69,
    540, 104.41, 550, 104.05, 560, 100., 570, 96.33, 580, 95.79, 590, 88.69, 600, 90.01, 610, 89.60, 620, 87.70,
    630, 83.29, 640, 83.70, 650, 80.03, 660, 80.21, 670, 82.28, 680, 78.28, 690, 69.72, 700, 71.61, 710, 74.35,
    720, 61.60, 730, 69.89, 740, 75.09, 750, 63.59, 760, 46.42, 770, 66.81, 780, 63.38
]).reshape(-1, 2)
KENH = np.array([400, 412.5, 442.5, 490, 510, 560, 620, 665, 673.75, 681.25, 708.75])


def a_nuoc(w):
    """Hấp thụ của nước tinh khiết, 380–700 nm."""
    return np.interp(w, POPE_FRY[:, 0], POPE_FRY[:, 1])


def b_nuoc(w):
    """Tán xạ của nước biển."""
    return 0.00288 * (np.asarray(w, float) / 500) ** -4.32


def bb_nuoc(w):
    return b_nuoc(w) / 2


def K_nuoc(w):
    """Hệ số suy giảm của nước biển trong nhất; trên 800 nm lấy hấp thụ của nước."""
    w = np.asarray(w, float)
    a = np.exp(np.interp(w, SMITH_BAKER[:, 0], np.log(SMITH_BAKER[:, 1])))
    b = 100 * np.exp(np.interp(w, SEGELSTEIN[:, 0], np.log(SEGELSTEIN[:, 1])))
    return np.where(w <= 800, a, b)


# ---------- từ màu nước ra độ trong ----------
def qaa(Rrs):
    """Rrs (11 kênh, …) → hấp thụ a và tán xạ ngược bb ở 443, 490, 510, 560, 665 nm (QAA phiên bản 6)."""
    r = Rrs / (0.52 + 1.7 * Rrs)
    g0, g1 = 0.089, 0.1245
    u = (-g0 + np.sqrt(g0 ** 2 + 4 * g1 * r)) / (2 * g1)
    x = np.log10((r[2] + r[3]) / (r[5] + 5 * r[7] / r[3] * r[7]))
    a560 = a_nuoc(560) + 10 ** (-1.146 - 1.366 * x - 0.469 * x * x)
    a665 = a_nuoc(665) + 0.39 * (Rrs[7] / (Rrs[2] + Rrs[3])) ** 1.14
    duc = Rrs[7] >= 0.0015
    mu = 2 * (1 - 1.2 * np.exp(-0.9 * r[2] / r[5]))
    b560 = u[5] * a560 / (1 - u[5]) - bb_nuoc(560)
    b665 = u[7] * a665 / (1 - u[7]) - bb_nuoc(665)
    a, bb = {}, {}
    for w, i in ((443, 2), (490, 3), (510, 4), (560, 5), (665, 7)):
        hat = np.where(duc, b665 * (665 / w) ** mu, b560 * (560 / w) ** mu)
        bb[w] = bb_nuoc(w) + np.maximum(hat, 0)
        a[w] = (1 - u[i]) * bb[w] / u[i]
    a[560] = np.where(duc, a[560], a560)
    a[665] = np.where(duc, a665, np.maximum(a[665], a_nuoc(665)))
    return a, bb


def Kd(a, bb, w, goc=30.0):
    """Hệ số suy giảm ở một bước sóng, Mặt Trời cách đỉnh đầu goc độ."""
    return (1 + 0.005 * goc) * a + (1 - 0.265 * bb_nuoc(w) / bb) * 4.259 * (1 - 0.52 * np.exp(-10.8 * a)) * bb


def vung_sang(a490, bb490, goc=30.0):
    """Độ sâu ánh sáng 400–700 nm còn 1% (Lee và nnk. 2007)."""
    s, c = np.sin(np.radians(goc)), np.cos(np.radians(goc))
    K1 = (-0.057 + 0.482 * np.sqrt(a490) + 4.221 * bb490) * (1 + 0.09 * s)
    K2 = (0.183 + 0.702 * a490 - 2.567 * bb490) * (1.465 - 0.667 * c)
    z = np.full(np.shape(a490), 30.0)
    for _ in range(80):
        z = 0.5 * z + 0.5 * np.log(100) / (K1 + K2 / np.sqrt(1 + z))
    return z


def secchi(a, bb, Rrs, goc=30.0):
    """Độ sâu đĩa Secchi vừa khuất (Lee và nnk. 2016)."""
    K = np.stack([Kd(a[w], bb[w], w, goc) for w in (443, 490, 510, 560, 665)])
    sang = np.nanmax(Rrs[[2, 3, 4, 5, 7]], 0)
    return np.log(np.abs(0.14 - sang) / 0.013) / (2.5 * np.nanmin(K, 0))


def vung_sang_morel(lgC):
    """Độ dày vùng sáng từ diệp lục (Morel và nnk. 2007)."""
    return 10 ** (1.524 - 0.436 * lgC - 0.0145 * lgC ** 2 + 0.0186 * lgC ** 3)


# ---------- màu ----------
def cie(w):
    w = np.asarray(w, float)

    def g(m, s1, s2):
        return np.exp(-0.5 * ((w - m) * np.where(w < m, s1, s2)) ** 2)
    return np.stack([0.362 * g(442.0, 0.0624, 0.0374) + 1.056 * g(599.8, 0.0264, 0.0323) - 0.065 * g(501.1, 0.0490, 0.0382),
                     0.821 * g(568.8, 0.0213, 0.0247) + 0.286 * g(530.9, 0.0613, 0.0322),
                     1.217 * g(437.0, 0.0845, 0.0278) + 0.681 * g(459.0, 0.0385, 0.0725)])


def mau_man_hinh(pho, w):
    """Phổ truyền qua hoặc trả lại (0–1) dưới ánh sáng D65 → mã màu sRGB."""
    buoc = np.arange(380, 741, 5.0)
    c = cie(buoc) * np.interp(buoc, D65[:, 0], D65[:, 1])
    X = (c / c[1].sum()) @ np.interp(buoc, w, pho)
    v = np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]]) @ X
    if v.min() < 0:                                          # ngoài gam màn hình: kéo về xám cùng độ chói
        v = X[1] + (v - X[1]) * X[1] / (X[1] - v.min())
    v = np.clip(v, 0, 1)
    v = np.where(v <= 0.0031308, 12.92 * v, 1.055 * v ** (1 / 2.4) - 0.055)
    return '#' + ''.join(f'{round(255 * x):02x}' for x in v)


# ---------- tiện ích ----------
def tai(url, ten):
    tep = os.path.join(TAM, ten)
    if not os.path.exists(tep):
        os.makedirs(TAM, exist_ok=True)
        r = requests.get(url, timeout=600)
        r.raise_for_status()
        with open(tep, 'wb') as f:
            f.write(r.content)
    return tep


def so(x, n=1):
    return f'{x:.{n}f}'.replace('.', ',')


def phan_tram(x, n=1):
    return so(100 * x, n) + '%'


def o_vuong(v, la, lo, nua):
    """Trung vị trong ô vuông quanh một điểm; nua là nửa cạnh ô (độ)."""
    LA, LO = 3 + 0.05 * (np.arange(440) + 0.5), 99 + 0.05 * (np.arange(480) + 0.5)
    m = (np.abs(LA - la) < nua)[:, None] & (np.abs(LO - lo) < nua)[None]
    return np.nanmedian(v[..., m], -1)


NOI = {'giữa Biển Đông': (12, 114, 1), 'giữa vịnh Bắc Bộ': (19, 107.5, 0.5),
       'ngoài cửa Ba Lạt': (20.2, 106.7, 0.1), 'ngoài cửa Định An': (9.45, 106.6, 0.1)}


def pho_nang():
    g = pvlib.spectrum.get_reference_spectra()['global']
    return g.index.values.astype(float), g.values


# ---------- từng cảnh ----------
def canh_1():
    n = 1.34
    print('\nCảnh 1. Chiết suất 1,34; tốc độ ánh sáng trong nước', so(2.998 / n, 2), '× 10⁸ m/s')
    for cao in (60, 30, 10):
        i = np.radians(90 - cao)
        t = np.arcsin(np.sin(i) / n)
        R = 0.5 * ((np.sin(i - t) / np.sin(i + t)) ** 2 + (np.tan(i - t) / np.tan(i + t)) ** 2)
        print(f'  Mặt Trời cao {cao}°: phản xạ {phan_tram(R)}, góc trong nước {so(np.degrees(t))}°')
    c = np.degrees(np.arcsin(1 / n))
    print(f'  Góc tới hạn {so(c)}°, hình nón {so(2 * c)}°; đáy sâu 2 m trông như {so(2 / n, 2)} m')
    print('  Nhìn thẳng xuống, mặt biển phản chiếu', phan_tram(((n - 1) / (n + 1)) ** 2))


def canh_2():
    w, E = pho_nang()
    tong = np.trapezoid(E, w)
    phan = [np.trapezoid(E[m], w[m]) / tong for m in (w < 400, (w >= 400) & (w <= 700), w > 700)]
    print('\nCảnh 2. Tử ngoại, nhìn thấy, hồng ngoại:', ', '.join(map(phan_tram, phan)))
    m = (w >= 300) & (w <= 2590)
    w, E = w[m], E[m]
    K = K_nuoc(w)
    for z in (0.01, 0.1, 1, 10, 100):
        print(f'  Sâu {z:g} m còn', phan_tram(np.trapezoid(E * np.exp(-K * z), w) / np.trapezoid(E, w)))
    print('  Paulson và Simpson (1977), nước loại I, sâu 1 m còn',
          phan_tram(0.58 * np.exp(-1 / 0.35) + 0.42 * np.exp(-1 / 23)))
    v = (w >= 400) & (w <= 700)
    z = np.arange(0, 400, 0.1)
    p = np.array([np.trapezoid(w[v] * E[v] * np.exp(-K[v] * q), w[v]) for q in z])
    print(f'  Cả dải 400–700 nm ở nước trong nhất còn 1% ở {z[p < 0.01 * p[0]][0]:.0f} m')


def mot_profile(p, e):
    """Ánh sáng 490 nm của một profile → độ sâu còn 1%, K, r² của đường thẳng trên thang lôgarit."""
    m = np.isfinite(p) & np.isfinite(e) & (e > 1e-4)
    p, e = p[m], e[m]
    if len(p) < 30 or p.min() > 5:
        return None
    t = np.argsort(p)
    p, e = p[t], e[t]
    tren = p < 30
    if tren.sum() < 6:
        return None
    e0 = np.exp(np.polyfit(p[tren], np.log(e[tren]), 1)[1])  # ánh sáng ngay dưới mặt
    i = np.where(e < e0 * 0.01)[0]
    if not len(i):
        return None
    v = p < p[i[0]] * 1.05
    return p[i[0]], -np.polyfit(p[v], np.log(e[v]), 1)[0], np.corrcoef(p[v], np.log(e[v]))[0, 1] ** 2


def canh_3():
    print('\nCảnh 3. Phần còn lại e^(−Kz):')
    for K in (0.02, 0.2, 2):
        print(f'  K = {K:g}:', '; '.join(f'{z} m {100 * np.exp(-K * z):.2g}%' for z in (1, 10, 50, 100)),
              f'; còn 1% ở {so(np.log(100) / K)} m')
    for phao, chu_ky in ((6902701, 265), (6901516, 28)):
        d = netCDF4.Dataset(tai(f'{ARGO}{phao}/{phao}_Sprof.nc', f'{phao}.nc'))
        P, E, ck, la, lo = (np.ma.filled(d[t][:].astype(float), np.nan) for t in
                            ('PRES', 'DOWN_IRRADIANCE490_ADJUSTED', 'CYCLE_NUMBER', 'LATITUDE', 'LONGITUDE'))
        kq = [(i, r) for i in range(len(P)) for r in [mot_profile(P[i], E[i])] if r]
        i, (z1, K, r2) = max((x for x in kq if ck[x[0]] == chu_ky), key=lambda x: x[1][2])
        ngay = netCDF4.num2date(d['JULD'][i], 'days since 1950-01-01')
        sau = np.array([r[0] for _, r in kq])
        print(f'  Phao {phao}, {ngay:%d/%m/%Y}, vĩ độ {so(la[i])}, kinh độ {so(lo[i])}: K = {so(K, 3)},'
              f' còn 1% ở {z1:.0f} m, r² = {so(r2, 4)}')
        print(f'    {len(sau)} profile dùng được: còn 1% ở {sau.min():.0f}–{sau.max():.0f} m, trung vị {np.median(sau):.0f} m')


def canh_4():
    print('\nCảnh 4. Nước biển trong nhất:')
    for ten, w in (('đỏ', 680), ('cam', 600), ('vàng', 580), ('lục', 550), ('lam', 450), ('tím', 400)):
        K = float(K_nuoc(w))
        print(f'  {ten} {w} nm: còn 1% ở {np.log(100) / K:.0f} m; ở 20 m còn {100 * np.exp(-20 * K):.2g}%')
    print('  Hệ số suy giảm đỏ so với lam:', so(float(K_nuoc(680) / K_nuoc(450))), 'lần')


def dien_tich(diem):
    """Diện tích trên mặt cầu của một vòng kinh độ, vĩ độ (km²), có dấu theo chiều vòng."""
    l, f = np.radians(np.array(diem)[:, :2]).T
    return -np.sum((l[1:] - l[:-1]) * (2 + np.sin(f[1:]) + np.sin(f[:-1]))) / 2 * 6371.0072 ** 2


def canh_5(d):
    A = []
    for lop in ('L_0', 'K_200', 'J_1000', 'I_2000', 'H_3000', 'G_4000', 'F_5000', 'E_6000', 'D_7000'):
        z = zipfile.ZipFile(tai(f'{DANG_SAU}{lop}.zip', f'{lop}.zip'))
        t = [x for x in z.namelist() if x.endswith('.shp')][0][:-4]
        r = shapefile.Reader(**{k: io.BytesIO(z.read(f'{t}.{k}')) for k in ('shp', 'dbf', 'shx')})
        s = 0
        for h in r.shapes():
            q = list(h.parts) + [len(h.points)]
            s += sum(dien_tich(h.points[q[i]:q[i + 1]]) for i in range(len(q) - 1))
        A.append(abs(s) / 1e6)
    D = [0, 200, 1000, 2000, 3000, 4000, 5000, 6000, 7000]
    V = [(A[i] + A[i + 1]) / 2 * (D[i + 1] - D[i]) / 1e3 for i in range(8)] + [A[-1] * 0.5]
    print(f'\nCảnh 5. Thể tích đại dương {sum(V):.0f} triệu km³: trên 200 m {phan_tram(V[0] / sum(V))},',
          f'200–1.000 m {phan_tram(V[1] / sum(V))}, dưới 1.000 m {phan_tram(sum(V[2:]) / sum(V))}')
    w, E = pho_nang()
    buoc = np.arange(400, 701.0)
    E = np.interp(buoc, w, E)
    moc = (443, 490, 510, 560, 665)
    a, bb = qaa(o_vuong(d['R'][0], *NOI['giữa Biển Đông'])[:, None] / np.pi)
    them = [Kd(a[x], bb[x], x)[0] - K_nuoc(x) for x in moc]  # phần suy giảm thêm so với nước trong nhất
    K = K_nuoc(buoc) + np.maximum(np.interp(buoc, moc, them), 0)
    z = np.arange(0, 1500.0)
    par = np.array([(E * buoc * np.exp(-K * q)).sum() for q in z])
    lux = np.array([(E * cie(buoc)[1] * np.exp(-K * q)).sum() for q in z])
    print(f'  Giữa Biển Đông, cộng theo từng bước sóng: còn 1% ở {z[par < 0.01 * par[0]][0]:.0f} m;',
          f'độ rọi bằng đêm trăng tròn (0,25 so với 100.000 lux) ở {z[lux < 2.5e-6 * lux[0]][0]:.0f} m')


def canh_6(d):
    print('\nCảnh 6. Vùng sáng / đĩa Secchi (m), cả năm; đông; hè; vùng sáng theo Morel; số lượt quét')
    mua = []
    for s in range(3):
        a, bb = qaa(d['R'][s] / np.pi)
        mua.append((vung_sang(a[490], bb[490]), secchi(a, bb, d['R'][s] / np.pi)))
    for ten, o in NOI.items():
        print(f'  {ten}:', '; '.join(f'{so(o_vuong(v, *o))} / {so(o_vuong(k, *o))}' for v, k in mua),
              '; Morel', so(o_vuong(vung_sang_morel(d['C'][0]), *o)), '; n =', int(o_vuong(d['n'].astype(float), *o)))
    t = np.nanpercentile(mua[0][0] / mua[0][1], [5, 50, 95])
    print('  Vùng sáng gấp mấy lần độ sâu đĩa Secchi, cả vùng (5%, giữa, 95%):', '; '.join(map(so, t)))
    print('  Theo hệ số trong các nghiên cứu:', '; '.join(f'4,6/{so(k, 2)} = {so(4.6 / k)}' for k in (1.86, 1.7, 1.27)))


def canh_7(d):
    print(f'\nCảnh 7. Hấp thụ ở 680 và 450 nm: {so(a_nuoc(680), 3)} và {so(a_nuoc(450), 4)}, gấp',
          f'{so(a_nuoc(680) / a_nuoc(450))} lần; tán xạ 450 so với 680 nm: {so(b_nuoc(450) / b_nuoc(680))} lần')
    buoc = np.arange(380, 741, 5.0)
    K = np.where(buoc <= 700, a_nuoc(buoc), K_nuoc(buoc))
    print('  Màu của lớp nước:', ', '.join(f'{z:g} m {mau_man_hinh(np.exp(-K * z), buoc)}' for z in (0.1, 1, 5, 20)))
    R = o_vuong(d['R'][0], *NOI['giữa Biển Đông'])
    print('  Giữa Biển Đông nước trả lại ở 443, 560, 665 nm:', '; '.join(phan_tram(R[i], 2) for i in (2, 5, 7)))


def canh_8(d):
    print('\nCảnh 8. Ánh sáng nước trả lại nhiều nhất, và diệp lục:')
    for ten, o in NOI.items():
        R = o_vuong(d['R'][0], *o)
        i = int(np.nanargmax(R))
        print(f'  {ten}: {KENH[i]:g} nm, {phan_tram(R[i])}; diệp lục {so(o_vuong(10 ** d["C"][0], *o), 2)} mg/m³')


if __name__ == '__main__':
    ghep = os.path.join(TAM, 'ghep.npz')
    if not os.path.exists(ghep):
        sys.exit(f'Chưa có {ghep}: chạy specs/anh-sang-trong-bien-du-lieu.py trước')
    du_lieu = dict(np.load(ghep))
    for canh in (canh_1, canh_2, canh_3, canh_4):
        canh()
    for canh in (canh_5, canh_6, canh_7, canh_8):
        canh(du_lieu)
