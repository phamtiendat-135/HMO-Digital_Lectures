# Tạo src/hoan-luu-nhiet-muoi/du-lieu.js: cột nước Biển Đông (phao Argo), đáy biển hai tuyến cắt, đường bờ thế giới.
# Nguồn:
#   Argo: phao 2902696, chu kỳ 1 (22/9/2016), kho GDAC công khai trên AWS (argo-gdac-sandbox), tệp NetCDF cổ điển.
#   Đáy biển: Natural Earth 1:10 triệu, đa giác đẳng sâu 200, 1.000, 2.000, …, 6.000 m (phạm vi công cộng).
#   Đường bờ: Natural Earth 1:110 triệu (ne_110m_land, phạm vi công cộng).
# Chạy: python3 specs/hoan-luu-nhiet-muoi-du-lieu.py [thư mục lưu tạm]   (chỉ cần numpy)
import json, math, os, struct, sys, tempfile, urllib.request
import numpy as np

GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
RA = os.path.join(GOC, 'src', 'hoan-luu-nhiet-muoi', 'du-lieu.js')
TAM = sys.argv[1] if len(sys.argv) > 1 else os.path.join(tempfile.gettempdir(), 'hlnm')
NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
ARGO = 'https://argo-gdac-sandbox.s3.amazonaws.com/pub/dac/csio/2902696/2902696_prof.nc'
TANG = [(200, 'K_200'), (1000, 'J_1000'), (2000, 'I_2000'), (3000, 'H_3000'), (4000, 'G_4000'), (5000, 'F_5000'), (6000, 'E_6000')]
os.makedirs(TAM, exist_ok=True)


def tai(url):
    p = os.path.join(TAM, url.rsplit('/', 1)[1])
    if not os.path.exists(p):
        with urllib.request.urlopen(url, timeout=180) as r, open(p, 'wb') as f: f.write(r.read())
    return p


# ---------- Argo: đọc NetCDF cổ điển (CDF-1/CDF-2), không cần thư viện netCDF ----------
def doc_cdf(p):
    b = open(p, 'rb').read(); assert b[:3] == b'CDF'; phien = b[3]; o = 4
    def i4():
        nonlocal o; x = struct.unpack('>i', b[o:o + 4])[0]; o += 4; return x
    def vi_tri():
        nonlocal o
        if phien == 1: return i4()
        x = struct.unpack('>q', b[o:o + 8])[0]; o += 8; return x
    def ten():
        nonlocal o; n = i4(); s = b[o:o + n].decode(); o += (n + 3) // 4 * 4; return s
    K = {1: ('i1', 1), 2: ('S1', 1), 3: ('>i2', 2), 4: ('>i4', 4), 5: ('>f4', 4), 6: ('>f8', 8)}
    def thuoc_tinh():
        nonlocal o; i4()
        for _ in range(i4()):
            ten(); k = i4(); m = i4(); o += (K[k][1] * m + 3) // 4 * 4
    nrec = i4(); i4(); chieu = [(ten(), i4()) for _ in range(i4())]; thuoc_tinh(); i4()
    V = {}
    for _ in range(i4()):
        k = ten(); ds = [i4() for _ in range(i4())]; thuoc_tinh(); kieu = i4(); co = i4(); V[k] = (ds, kieu, co, vi_tri())
    buoc = sum(co for ds, _, co, _ in V.values() if ds and chieu[ds[0]][1] == 0)
    def lay(k):
        ds, kieu, co, dau = V[k]; dt = np.dtype(K[kieu][0]); sh = [chieu[d][1] for d in ds]
        if ds and sh[0] == 0:
            n = int(np.prod(sh[1:])) if sh[1:] else 1
            return np.stack([np.frombuffer(b, dt, n, dau + r * buoc).reshape(sh[1:]) for r in range(nrec)])
        return np.frombuffer(b, dt, int(np.prod(sh)) if sh else 1, dau).reshape(sh)
    return lay


lay = doc_cdf(tai(ARGO))
i = int(np.where(lay('CYCLE_NUMBER') == 1)[0][0])
P, T, S = (lay(k)[i].astype(float) for k in ('PRES_ADJUSTED', 'TEMP_ADJUSTED', 'PSAL_ADJUSTED'))
ok = (P < 9e4) & (T < 90) & (S < 90); P, T, S = P[ok], T[ok], S[ok]
# áp suất dbar coi như độ sâu m (ở 2.000 dbar lệch khoảng 1%); giữ dày ở trên, thưa ở dưới
muc = np.r_[2, 10, 20, 30, 40, 50, 60, 75, 90, 110, 130, 150, 175, 200, 250, 300, 350, 400, 500, 600, 700, 800, 900, 1000, 1200, 1400, 1600, 1800, 2000]
argo = [[int(z), round(float(np.interp(z, P, T)), 2), round(float(np.interp(z, P, S)), 2)] for z in muc]
assert abs(argo[0][1] - 29.45) < 0.02 and abs(argo[-1][1] - 2.49) < 0.02, argo

# ---------- đáy biển ----------
vong = {}
for z, n in TANG:
    vong[z] = []
    for f in json.load(open(tai(NE + f'ne_10m_bathymetry_{n}.geojson')))['features']:
        g = f['geometry']
        for p in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
            vong[z] += [np.array(r, float)[:, :2] for r in p]


def ben_trong(R, p):
    c = False
    for a in R:
        x, y = a[:, 0], a[:, 1]
        if p[1] < y.min() or p[1] > y.max() or p[0] > x.max(): continue
        x2, y2 = np.roll(x, -1), np.roll(y, -1); m = (y > p[1]) != (y2 > p[1])
        if m.any(): c ^= bool(np.sum(p[0] < x[m] + (p[1] - y[m]) / (y2[m] - y[m]) * (x2[m] - x[m])) % 2)
    return c


def khoang_cach(R, p, w=12):
    k = math.cos(math.radians(p[1])); tot = 1e9
    for a in R:
        m = (abs(a[:, 1] - p[1]) < w) & (abs(a[:, 0] - p[0]) < w / k)
        if m.any(): tot = min(tot, float(np.min(np.hypot((a[m, 0] - p[0]) * k, a[m, 1] - p[1]))))
    return tot


def do_sau(p):
    zs = [z for z, _ in TANG]; z0 = 0
    for z in zs:
        if ben_trong(vong[z], p): z0 = z
        else: break
    if z0 == 0: return 120.0
    if z0 == 6000: return 6100.0
    z1 = zs[zs.index(z0) + 1]; d0, d1 = khoang_cach(vong[z0], p), khoang_cach(vong[z1], p)
    return z0 + (z1 - z0) * (d0 / (d0 + d1) if d0 + d1 < 1e8 else 0.5)


def tuyen(moc, n):
    W = np.array(moc, float); k = np.cos(np.radians((W[1:, 1] + W[:-1, 1]) / 2))
    s = np.r_[0, np.cumsum(np.hypot(np.diff(W[:, 0]) * k, np.diff(W[:, 1])))]; u = np.linspace(0, s[-1], n)
    return np.c_[np.interp(u, s, W[:, 0]), np.interp(u, s, W[:, 1])], u * 111.2


def tron(z, n=1):
    for _ in range(n): z = np.r_[z[0], (z[:-2] + 2 * z[1:-1] + z[2:]) / 4, z[-1]]
    return z


# Đại Tây Dương: đi theo các bồn sâu phía tây (nơi nước đáy Nam Cực thật sự đi qua), từ biển Weddell tới eo Đan Mạch
MOC_DTD = [(-45, -76.5), (-38, -71), (-26, -63.5), (-22.5, -58), (-24, -52.5), (-29, -49), (-43, -42), (-39.3, -31), (-31, -20), (-30, -8), (-37, 0.5), (-46, 9),
           (-55, 18), (-61, 28), (-57, 37), (-42, 42.5), (-41.5, 47.5), (-44, 50.5), (-46, 53), (-44, 56.5), (-37.5, 60), (-32, 63.5), (-26.5, 66.4), (-20, 69)]
pt, _ = tuyen(MOC_DTD, 150)
sau = tron(np.array([do_sau(p) for p in pt]), 2)
# trục ngang của hình là vĩ độ: tuyến đi lên bắc nên vĩ độ tăng đều; bỏ điểm lùi (nếu có)
day_dtd, truoc = [], -99
for (lo, la), z in zip(pt, sau):
    if la > truoc + 0.25: day_dtd.append([round(float(la), 1), int(round(z / 10) * 10)]); truoc = la

# Eo Luzon: từ lòng chảo Biển Đông (trái) qua kênh Bashi sang Thái Bình Dương (phải)
MOC_LZ = [(115.6, 14.6), (117.6, 16.6), (118.9, 18.8), (119.9, 20.5), (120.9, 21.2), (121.6, 21.4), (123, 21.3), (125.5, 20.5)]
pl, km = tuyen(MOC_LZ, 90)
zl = np.array([do_sau(p) for p in pl])
# đẳng sâu cách nhau 1.000 m không thấy được đáy kênh Bashi: chỗ nông hơn ngưỡng thì đặt đúng 2.400 m (Zhou và nnk., 2023)
NGUONG = 2400
zl = np.maximum(tron(zl, 2), NGUONG)
day_lz = [[int(round(k)), int(round(z / 10) * 10)] for k, z in zip(km, zl)]
assert min(z for _, z in day_lz) == NGUONG

# ---------- đường bờ thế giới ----------
def dp(v, eps):
    if len(v) < 3: return v
    a, b = v[0], v[-1]; ab = b - a; n = math.hypot(*ab); w = v - a
    d = np.abs(ab[0] * w[:, 1] - ab[1] * w[:, 0]) / n if n > 0 else np.hypot(w[:, 0], w[:, 1])
    j = int(np.argmax(d))
    return np.vstack([dp(v[:j + 1], eps)[:-1], dp(v[j:], eps)]) if d[j] > eps else np.vstack([a, b])


def dien_tich(v):
    lon = np.radians(v[:, 0]); s = np.sin(np.radians(v[:, 1]))
    return abs(np.sum(lon * np.roll(s, -1) - np.roll(lon, -1) * s)) / 2 * 6371.0 ** 2


the_gioi = []
for f in json.load(open(tai(NE + 'ne_110m_land.geojson')))['features']:
    g = f['geometry']
    for r in ([g['coordinates'][0]] if g['type'] == 'Polygon' else [p[0] for p in g['coordinates']]):
        v = np.array(r, float)
        if dien_tich(v) < 2000: continue
        v[:, 1] = np.clip(v[:, 1], -78, 80); h = len(v) // 2
        w = np.round(np.vstack([dp(v[:h + 1], 0.3)[:-1], dp(v[h:], 0.3)]), 1)
        w = w[np.r_[True, np.any(np.diff(w, axis=0) != 0, axis=1)]]
        if len(w) >= 4: the_gioi.append(w)

g2 = lambda ds: '[' + ','.join('[' + ','.join(f'{x:g}' for x in d) + ']' for d in ds) + ']'
with open(RA, 'w', encoding='utf-8') as f:
    f.write('// Dữ liệu cho bài Hoàn lưu nhiệt muối. Tạo bằng specs/hoan-luu-nhiet-muoi-du-lieu.py, không sửa tay.\n')
    f.write('// Phao Argo 2902696, chu kỳ 1, 22/9/2016, 12,0°B 114,5°Đ (kho GDAC): [độ sâu m, nhiệt độ °C, độ muối].\n')
    f.write(f'export const ARGO={g2(argo)};\n')
    f.write('// Đáy biển nội suy từ đẳng sâu Natural Earth 1:10 triệu. Tuyến Đại Tây Dương theo các bồn phía tây: [vĩ độ, sâu m].\n')
    f.write(f'export const DAY_DTD={g2(day_dtd)};\n')
    f.write('// Tuyến Biển Đông → kênh Bashi → Thái Bình Dương: [km, sâu m]; chỗ nông nhất đặt ở ngưỡng 2.400 m (Zhou và nnk., 2023).\n')
    f.write(f'export const DAY_LUZON={g2(day_lz)};\n')
    f.write('// Đường bờ Natural Earth 1:110 triệu, bỏ đảo < 2.000 km², cắt −78…80°, giản lược 0,3°.\n')
    f.write(f'export const THE_GIOI=[{",".join(g2(w) for w in the_gioi)}];\n')
kb = os.path.getsize(RA) / 1024
print(f'Argo {len(argo)} mức; Đại Tây Dương {len(day_dtd)} điểm; Luzon {len(day_lz)} điểm, dài {km[-1]:.0f} km; đường bờ {len(the_gioi)} đa giác; {kb:.0f} KB')
print('ĐTD:', ' '.join(f'{a:g}:{z}' for a, z in day_dtd[::4]))
print('Luzon:', ' '.join(f'{a}:{z}' for a, z in day_lz[::3]))
assert kb <= 80
