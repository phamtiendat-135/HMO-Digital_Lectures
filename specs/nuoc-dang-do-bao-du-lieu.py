#!/usr/bin/env python3
"""Cảnh 9 của bài Nước dâng do bão: độ sâu đáy biển, tám đoạn bờ của bảng nước dâng, khoảng cách từ bờ tới đường sâu 50 m.

Dùng:  python specs/nuoc-dang-do-bao-du-lieu.py <thư mục tạm>     ghi src/nuoc-dang-do-bao/bien-viet-nam.js
Cần:   pip install numpy scipy pillow contourpy

Nguồn (tải công khai, không cần tài khoản):
  - Độ sâu: ETOPO1 (NOAA), lấy qua kho Terrain Tiles trên AWS (elevation-tiles-prod, mức 8), đưa về lưới 1 phút.
    Lọc trung vị 5 × 5 ô vì ETOPO1 có một ô hỏng sâu 1.160 m giữa vịnh Bắc Bộ.
  - Đường bờ: Natural Earth 1:10 triệu, dùng chung src/van-chuyen-ekman/duong-bo.js.
  - Ranh giới tám đoạn bờ: tỉnh ven biển trong Natural Earth 1:10 triệu (ne_10m_admin_1_states_provinces), tên tỉnh theo bảng năm 2016.
    Hai đoạn cuối tách ở mũi Cà Mau.
"""
import json, math, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, median_filter
from scipy.spatial import cKDTree
from contourpy import contour_generator

GOC = Path(__file__).resolve().parent.parent
TAM = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/nuoc-dang'); TAM.mkdir(parents=True, exist_ok=True)
MUC, X0, X1, Y0, Y1 = 8, 200, 212, 110, 124
KHUNG = (101.3, 118.3, 5.2, 24.2)                 # kinh độ, vĩ độ của phần giữ lại
NGUONG = [20, 50, 100, 200, 1000, 2000, 3000, 4000]  # mét

# Nước dâng do bão (cm): Bộ Tài nguyên và Môi trường, Kịch bản biến đổi khí hậu 2016 (Bảng 6.8, slide 25 của bài giảng)
# và bản cập nhật 2020 (Bảng 5.7, trang 96); hai bảng giống nhau ở cả tám dòng.
BANG = [
    (['Quảng Ninh', 'Hải Phòng', 'Thái Bình', 'Nam Định', 'Ninh Bình', 'Thanh Hóa'], 350, 490),
    (['Nghệ An', 'Ha Tinh'], 440, 500),
    (['Quảng Bình', 'Quảng Trị', 'Thừa Thiên - Huế'], 390, 420),
    (['Đà Nẵng', 'Quàng Nam', 'Quảng Ngãi', 'Bình Định'], 180, 230),
    (['Phú Yên', 'Khánh Hòa', 'Ninh Thuận'], 170, 220),
    (['Bình Thuận', 'Bà Rịa - Vũng Tàu'], 120, 200),
    (['Hồ Chí Minh city', 'Tiền Giang', 'Bến Tre', 'Trà Vinh', 'Sóc Trăng', 'Bạc Liêu', 'Cà Mau'], 200, 270),
    (['Kiên Giang'], 120, 210),
]


def tai(url, tep):
    if not tep.exists():
        tep.write_bytes(urllib.request.urlopen(url, timeout=120).read())
    return tep


def luoi_sau():
    o = [(x, y) for x in range(X0, X1 + 1) for y in range(Y0, Y1 + 1)]
    with ThreadPoolExecutor(12) as ex:
        ds = list(ex.map(lambda k: tai(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{MUC}/{k[0]}/{k[1]}.png', TAM / f'{MUC}_{k[0]}_{k[1]}.png'), o))
    a = np.zeros(((Y1 - Y0 + 1) * 256, (X1 - X0 + 1) * 256), np.float32)
    for (x, y), t in zip(o, ds):
        p = np.asarray(Image.open(t).convert('RGB')).astype(np.float32)
        a[(y - Y0) * 256:(y - Y0 + 1) * 256, (x - X0) * 256:(x - X0 + 1) * 256] = p[..., 0] * 256 + p[..., 1] + p[..., 2] / 256 - 32768
    n = 2 ** MUC * 256
    lon = (np.arange(a.shape[1]) + X0 * 256 + .5) / n * 360 - 180
    lat = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (np.arange(a.shape[0]) + Y0 * 256 + .5) / n))))
    g = 3; H, W = a.shape[0] // g, a.shape[1] // g    # 3 ô mức 8 ≈ 1 phút
    a = a[:H * g, :W * g].reshape(H, g, W, g).mean((1, 3)); lon = lon[:W * g].reshape(W, g).mean(1); lat = lat[:H * g].reshape(H, g).mean(1)
    return np.where(a < 0, median_filter(a, 5), a), lon, lat


def gian_luoc(p, d):
    """Douglas–Peucker, dung sai d độ."""
    giu = np.zeros(len(p), bool); giu[0] = giu[-1] = True; ngan = [(0, len(p) - 1)]
    while ngan:
        i, j = ngan.pop()
        if j - i < 2: continue
        v = p[j] - p[i]; L = math.hypot(*v); q = p[i + 1:j] - p[i]
        k = np.abs(v[0] * q[:, 1] - v[1] * q[:, 0]) / L if L > 1e-9 else np.hypot(q[:, 0], q[:, 1])
        m = int(k.argmax())
        if k[m] > d: giu[i + 1 + m] = True; ngan += [(i, i + 1 + m), (i + 1 + m, j)]
    return p[giu]


def bo_cua_song(p, r=.34, k=1.7):
    """Nối thẳng qua cửa sông và vũng hẹp: hai điểm cách nhau dưới r độ mà đường bờ giữa chúng dài hơn k lần."""
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; giu, i = [0], 0
    while i < len(p) - 1:
        d = np.hypot(*(p[i + 1:] - p[i]).T); j = np.where((d < r) & (s[i + 1:] - s[i] > k * d))[0]
        i = i + 1 + int(j[-1]) if len(j) else i + 1; giu.append(i)
    return p[giu]


def dien_tich(p): return abs(np.dot(p[:-1, 0], p[1:, 1]) - np.dot(p[1:, 0], p[:-1, 1])) / 2


def ma(p):
    """Mỗi đỉnh 0,01°, ghi hiệu với đỉnh trước."""
    q = np.round((p - [100, 0]) * 100).astype(int); q = q[np.r_[True, np.any(np.diff(q, axis=0) != 0, axis=1)]]
    d = np.diff(q, axis=0, prepend=[[0, 0]]); return ' '.join(f'{x},{y}' for x, y in d)


a, lon, lat = luoi_sau()
t, p, n, b = KHUNG
ii = np.where((lon > t) & (lon < p))[0]; jj = np.where((lat > n) & (lat < b))[0]
S = -a[jj[0]:jj[-1] + 1, ii[0]:ii[-1] + 1]; lo, la = lon[ii], lat[jj]
S = gaussian_filter(np.maximum(S, -30), 1.3)
V = np.full((S.shape[0] + 2, S.shape[1] + 2), -30.); V[1:-1, 1:-1] = S     # viền cạn để mọi vùng khép kín
lo2 = np.r_[2 * lo[0] - lo[1], lo, 2 * lo[-1] - lo[-2]]; la2 = np.r_[2 * la[0] - la[1], la, 2 * la[-1] - la[-2]]
cg = contour_generator(lo2, la2, V); tang = []
for k in NGUONG:
    v = [gian_luoc(d, .012 if k <= 200 else .025) for d in cg.lines(k) if len(d) > 8]
    v = [d for d in v if len(d) > 3 and dien_tich(d) > (.01 if k <= 200 else .03)]
    tang.append(';'.join(ma(d) for d in v)); print(k, 'm:', len(v), 'vòng', sum(map(len, v)), 'đỉnh', len(tang[-1]), 'byte')

# Đường sâu 50 m vẽ đậm: làm trơn thêm, chỉ giữ các vòng lớn để không lẫn các cồn nhỏ ngoài khơi Nam Bộ
V[1:-1, 1:-1] = gaussian_filter(np.maximum(-a[jj[0]:jj[-1] + 1, ii[0]:ii[-1] + 1], -30), 3)
v = [gian_luoc(d, .02) for d in contour_generator(lo2, la2, V).lines(50) if len(d) > 8]
sau50 = ';'.join(ma(d) for d in v if len(d) > 3 and dien_tich(d) > .6); print('đường 50 m:', len(sau50), 'byte')

# ---------- tám đoạn bờ ----------
MA = re.search(r"const MA = '([^']*)'", (GOC / 'src/van-chuyen-ekman/duong-bo.js').read_text()).group(1)
khoi = [np.array([[100 + int(x) / 1000, int(y) / 1000] for x, y in (q.split(',') for q in k.split())]) for k in MA.split(';')]
L = max(khoi, key=len)
gan = lambda P, x, y: int(np.argmin((P[:, 0] - x) ** 2 + (P[:, 1] - y) ** 2))
i, j = gan(L, 108.03, 21.53), gan(L, 104.45, 10.39)   # Móng Cái, Hà Tiên
duong = L[i:j + 1]
tinh = json.loads(tai('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson', TAM / 'adm1.geojson').read_text())
hinh = {f['properties']['name']: f['geometry'] for f in tinh['features'] if f['properties'].get('adm0_a3') == 'VNM'}
P, nh = [], []
for k, (ds, _, _) in enumerate(BANG):
    for ten in ds:
        g = hinh[ten]
        for v in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
            P += [(x * .966, y) for x, y in v[0]]; nh += [k] * len(v[0])
_, q = cKDTree(P).query(np.c_[duong[:, 0] * .966, duong[:, 1]]); nhom = np.array(nh)[q]
moc = [0] + [int(np.where(nhom == k)[0][0]) for k in range(1, 7)]
moc[6] = int(np.where(nhom == 5)[0][-1]) + 1          # ranh giới Vũng Tàu – TP. Hồ Chí Minh uốn qua vịnh Gành Rái
moc += [gan(duong, 104.72, 8.60), len(duong) - 1]      # mũi Cà Mau
assert moc == sorted(moc)

km = math.cos(math.radians(15)) * 111.2, 111.2
bo50 = []
for sau in (50, 100):
    jj, ii = np.where(a < -sau); T = cKDTree(np.c_[lon[ii] * km[0], lat[jj] * km[1]]); r = []
    for k in range(8):
        d = duong[moc[k]:moc[k + 1] + 1]; s = np.r_[0, np.cumsum(np.hypot(np.diff(d[:, 0]) * .966, np.diff(d[:, 1])))]; u = np.linspace(0, s[-1], 200)
        r.append(round(float(np.median(T.query(np.c_[np.interp(u, s, d[:, 0]) * km[0], np.interp(u, s, d[:, 1]) * km[1]])[0]))))
    print(f'từ bờ tới {sau} m (km, trung vị mỗi đoạn):', r); bo50.append(r)

ra = f'''// Số liệu cảnh 9, sinh bằng specs/nuoc-dang-do-bao-du-lieu.py. Không sửa tay.
// Độ sâu: ETOPO1 (NOAA), lưới 1 phút; đường bờ và ranh giới tỉnh: Natural Earth 1:10 triệu.
// Nước dâng: Bộ Tài nguyên và Môi trường, Kịch bản biến đổi khí hậu 2016 (Bảng 6.8) và 2020 (Bảng 5.7, trang 96).
// Mỗi vùng là các vòng khép kín cách nhau bằng ';', mỗi đỉnh 'kinh,vĩ' theo 0,01° và ghi hiệu với đỉnh trước (gốc 100°E, 0°N).
const giai = (s) => s.split(';').filter(Boolean).map((v) => {{ let x = 10000, y = 0; return v.split(' ').map((k) => {{ const [a, b] = k.split(','); x += +a; y += +b; return [x / 100, y / 100]; }}); }});
/** Các vùng sâu hơn `m` mét. */
export const TANG = [{', '.join(f"{{ m: {k}, v: giai('{s}') }}" for k, s in zip(NGUONG, tang))}];
/** Đường sâu 50 m (làm trơn) để vẽ đậm. */
export const SAU50 = giai('{sau50}');
/** Tám đoạn bờ từ bắc vào nam: nước dâng đã ghi nhận và có thể xảy ra (cm), khoảng cách từ bờ tới đường sâu 50 m (km), đường bờ. */
export const DOAN = [
''' + '\n'.join(f"  {{ da: {BANG[k][1]}, co: {BANG[k][2]}, km50: {bo50[0][k]}, bo: giai('{ma(gian_luoc(bo_cua_song(duong[moc[k]:moc[k + 1] + 1]), .04))}')[0] }}," for k in range(8)) + '\n];\n'
(GOC / 'src/nuoc-dang-do-bao/bien-viet-nam.js').write_text(ra); print('đã ghi', len(ra), 'byte')
