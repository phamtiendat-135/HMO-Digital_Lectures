"""Đóng gói số liệu của bài Ánh sáng trong biển thành src/anh-sang-trong-bien/du-lieu.js.

Chạy sau anh-sang-trong-bien-du-lieu.py và anh-sang-trong-bien-so-lieu.py (cần ghep.npz và hai phao Argo trong thư mục tạm):
  pip install numpy scipy pillow rasterio netCDF4 pvlib pyshp requests shapely
  python3 specs/anh-sang-trong-bien-dong-goi.py [thư mục tạm]     (mặc định /tmp/anh-sang)
Tải thêm: đường bờ Natural Earth 1:10 triệu và ba mảnh ảnh Sentinel-2 mức 2A (kho mở sentinel-cogs trên AWS).

Bản đồ (độ dày vùng sáng, màu nước cả năm, mùa đông, mùa hè) tô màu sẵn ở lưới 0,05° rồi nén WebP; chỗ thiếu số liệu và đất liền
lấp bằng ô biển gần nhất vì lớp đất vẽ đè lên. Các con số hiện trên hình không đọc từ ảnh mà ghi riêng trong mảng NOI.
"""
import base64, importlib.util, io, json, os, sys, warnings, zipfile
import netCDF4, numpy as np, rasterio, shapefile
from PIL import Image
from rasterio.enums import Resampling
from rasterio.warp import transform
from scipy import ndimage
from shapely.geometry import Polygon, box
from shapely.ops import unary_union

warnings.filterwarnings('ignore')
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAM = sys.argv[1] if len(sys.argv) > 1 else '/tmp/anh-sang'
RA = os.path.join(GOC, 'src', 'anh-sang-trong-bien', 'du-lieu.js')
_s = importlib.util.spec_from_file_location('sl', os.path.join(GOC, 'specs', 'anh-sang-trong-bien-so-lieu.py'))
sl = importlib.util.module_from_spec(_s)
_s.loader.exec_module(sl)
sl.TAM = TAM
LO0, LO1, LA0, LA1 = 101.0, 121.5, 3.0, 23.5                 # khung bản đồ
d = dict(np.load(os.path.join(TAM, 'ghep.npz')))
O = (slice(0, 410), slice(40, 450))                          # phần lưới 0,05° nằm trong khung


def lap(v):
    i = ndimage.distance_transform_edt(~np.isfinite(v), return_distances=False, return_indices=True)
    return v[tuple(i)]


def mau(R, sang):
    """Phản xạ (11 kênh, …) → sRGB 0–1; sang: hệ số phơi sáng chung cho mọi nơi; ngoài gam thì kéo về xám cùng độ chói."""
    buoc = np.arange(380, 741, 5.0)
    c = sl.cie(buoc) * np.interp(buoc, sl.D65[:, 0], sl.D65[:, 1])
    c = c / c[1].sum()
    s = R.shape
    q = R.reshape(s[0], -1)
    i = np.clip(np.searchsorted(sl.KENH, buoc, side='right') - 1, 0, 9)
    t = np.clip((buoc - sl.KENH[i]) / (sl.KENH[i + 1] - sl.KENH[i]), 0, 1)[:, None]
    X = sang * (c @ (q[i] * (1 - t) + q[i + 1] * t))
    v = np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]]) @ X
    y = np.clip(X[1], 0, 1)
    for duoi in (True, False):
        m = v.min(0) if duoi else v.max(0)
        k = np.where(m < 0, y / np.maximum(y - m, 1e-12), 1) if duoi else np.where(m > 1, (1 - y) / np.maximum(m - y, 1e-12), 1)
        v = y + (v - y) * np.clip(k, 0, 1)
    v = np.clip(v, 0, 1)
    return np.where(v <= 0.0031308, 12.92 * v, 1.055 * v ** (1 / 2.4) - 0.055).reshape((3,) + s[1:])


def webp(a, q):
    """Mảng H × W × 3 (0–1, hàng đầu ở trên) → chuỗi data URL."""
    b = io.BytesIO()
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype('u1')).save(b, 'WEBP', quality=q, method=6)
    print('   ', a.shape, f'{len(b.getvalue()) / 1024:.1f} KB')
    return base64.b64encode(b.getvalue()).decode()


def ma_hex(v):
    return '#' + ''.join(f'{round(255 * float(x)):02x}' for x in v)


r = lambda v, n: [round(float(x), n) for x in v]
ra = {}

# ---------- cảnh 2, 4: phổ nắng ----------
w, E = sl.pho_nang()
moc = np.r_[np.arange(300, 700, 5.0), np.arange(700, 2501, 10.0)]
ra['BUOC_SONG'] = [300, 700, 2500, 5, 10]                    # từ, đổi bước ở, tới; hai bước (nm)
ra['NANG'] = r([np.trapezoid(np.interp(np.linspace(a - h, a + h, 41), w, E), dx=h / 20) / (2 * h)
                for a in moc for h in [2.5 if a < 700 else 5]], 3)

# ---------- cảnh 3: hai phao Argo ----------
ra['PHAO'] = []
for phao, chu_ky in ((6902701, 265), (6901516, 28)):
    f = netCDF4.Dataset(os.path.join(TAM, f'{phao}.nc'))
    P, I, ck = (np.ma.filled(f[t][:].astype(float), np.nan) for t in ('PRES', 'DOWN_IRRADIANCE490_ADJUSTED', 'CYCLE_NUMBER'))
    kq = [(i, x) for i in np.where(ck == chu_ky)[0] for x in [sl.mot_profile(P[i], I[i])] if x]
    i, (z1, K, r2) = max(kq, key=lambda x: x[1][2])
    m = np.isfinite(P[i]) & np.isfinite(I[i]) & (I[i] > 1e-4)
    p, e = P[i][m], I[i][m]
    t = np.argsort(p)
    p, e = p[t], e[t]
    e0 = np.exp(np.polyfit(p[p < 30], np.log(e[p < 30]), 1)[1])
    g = (p < 155) & (e / e0 > 0.004)
    p, e = p[g], e[g] / e0
    k = np.unique(np.round(np.linspace(0, len(p) - 1, min(len(p), 90))).astype(int))
    print('phao', phao, len(p), 'điểm, giữ', len(k), f'K = {K:.4f}, 1% ở {z1:.1f} m')
    ra['PHAO'].append({'K': round(float(K), 4), 'z1': round(float(z1)), 'z': r(p[k], 1), 'lg': r(np.log10(e[k]), 3)})

# ---------- cảnh 6, 8: bốn nơi ----------
MUA = ('nam', 'dong', 'he')
nha = {}
zeu, sec = [], []
for s in range(3):
    a, bb = sl.qaa(d['R'][s] / np.pi)
    zeu.append(sl.vung_sang(a[490], bb[490]))
    sec.append(sl.secchi(a, bb, d['R'][s] / np.pi))
for ma, (ten, o) in zip(('giua', 'bacbo', 'balat', 'dinhan'), sl.NOI.items()):
    nha[ma] = {'la': o[0], 'lo': o[1], 'vs': r([sl.o_vuong(v, *o) for v in zeu], 1), 'sd': r([sl.o_vuong(v, *o) for v in sec], 1),
               'pho': {m: r(100 * np.maximum(sl.o_vuong(d['R'][s], *o), 0), 3) for s, m in enumerate(MUA)},
               'mau': {m: ma_hex(mau(sl.o_vuong(d['R'][s], *o)[:, None], 12.0)[:, 0]) for s, m in enumerate(MUA)}}
    print(ten, nha[ma]['vs'], nha[ma]['sd'], nha[ma]['mau'])
ra['NOI'] = nha
ra['KENH'] = [float(k) for k in sl.KENH]

# ---------- bản đồ ----------
TM = ['#6B3E12', '#B9802F', '#E8D9A0', '#8FD3C8', '#3C93C4', '#1B4E8F', '#0A2456']
ra['THANG_VS'] = TM                                          # chia đều 0–110 m
bang = np.array([[int(m[i:i + 2], 16) / 255 for i in (1, 3, 5)] for m in TM])
v = np.clip(lap(zeu[0])[O] / 110, 0, 1) * 6
i = np.minimum(v.astype(int), 5)
A = bang[i] * (1 - (v - i))[..., None] + bang[i + 1] * (v - i)[..., None]
print('bản đồ')
ra['BAN_DO'] = {'vs': webp(A[::-1], 80)}
for s, m in enumerate(MUA):
    R = np.stack([lap(np.maximum(x, 0)) for x in d['R'][s]])[(slice(None),) + O]
    ra['BAN_DO'][m] = webp(np.moveaxis(mau(R, 9.0), 0, -1)[::-1], 84)

# ---------- đường bờ ----------
khung = box(LO0 - 0.3, LA0 - 0.3, LO1 + 0.3, LA1 + 0.3)
vong, dat = [], []
for lop in ('land', 'minor_islands'):
    z = zipfile.ZipFile(sl.tai(f'https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_{lop}.zip', f'ne_10m_{lop}.zip'))
    t = [x for x in z.namelist() if x.endswith('.shp')][0][:-4]
    for h in shapefile.Reader(**{k: io.BytesIO(z.read(f'{t}.{k}')) for k in ('shp', 'dbf', 'shx')}).shapes():
        q = list(h.parts) + [len(h.points)]
        for a, b in zip(q[:-1], q[1:]):
            p = Polygon(h.points[a:b])
            if not p.envelope.intersects(khung):
                continue
            dat.append(p.buffer(0).intersection(khung))
p = unary_union(dat).buffer(0.018).buffer(-0.018)            # lấp các lạch hẹp hơn 4 km, vẽ ra chỉ còn là nét gai
for g in getattr(p, 'geoms', [p]):
    if g.area < 0.0012:                                      # đảo dưới khoảng 15 km²: bỏ; hai quần đảo vẽ bằng chấm riêng
        continue
    g = g.simplify(0.008)
    vong += [np.round((np.array(v.coords)[:-1] - [100, 0]) / 0.005).astype(int) for v in [g.exterior, *g.interiors]]
by = bytearray()


def so_nguyen(n):
    while n > 127:
        by.append(n & 127 | 128)
        n >>= 7
    by.append(n)


so_nguyen(len(vong))
for p in vong:
    so_nguyen(len(p))
    x = y = 0
    for u, q in p:
        for dlt in (u - x, q - y):
            so_nguyen(int(2 * dlt if dlt >= 0 else -2 * dlt - 1))
        x, y = u, q
ra['BO_BIEN'] = base64.b64encode(bytes(by)).decode()
print('đường bờ', len(vong), 'vòng,', sum(map(len, vong)), 'đỉnh,', len(by) // 1024, 'KB')

# ---------- ảnh Sentinel-2 ----------
KHO_S2 = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/'
CO = (700, 406)


def anh_s2(ten, lo0, lo1, la):
    """Cắt khung rộng lo0–lo1, giữa ở vĩ độ la; trả phản xạ 0–1 của ba kênh đỏ, lục, lam."""
    tep = os.path.join(TAM, f's2-{ten}-{lo0}-{la}.npy')
    if os.path.exists(tep):
        return np.load(tep)
    s, t, n = ten.split('_')[:3]
    A = []
    for b in ('B04', 'B03', 'B02'):
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open(f'{KHO_S2}{int(t[:2])}/{t[2]}/{t[3:]}/{n[:4]}/{int(n[4:6])}/{ten}/{b}.tif') as f:
            x, y = transform('EPSG:4326', f.crs, [(lo0 + lo1) / 2], [la])
            r_ = (lo1 - lo0) * 111320 * np.cos(np.radians(la)) / 2
            c = r_ * CO[1] / CO[0]
            A.append(f.read(1, window=rasterio.windows.from_bounds(x[0] - r_, y[0] - c, x[0] + r_, y[0] + c, f.transform),
                            out_shape=(CO[1], CO[0]), resampling=Resampling.average, boundless=True, fill_value=0) / 1e4)
    np.save(tep, np.stack(A, -1))
    return np.stack(A, -1)


print('ảnh vệ tinh')
ra['ANH'] = {}
for ma, ten, khung_, bot, tran, q in (('A', 'S2A_50PKT_20240422_0_L2A', (114.255, 114.520, 11.425), 0.018, 0.10, 78),
                                      ('B', 'S2B_48QXH_20241006_0_L2A', (106.36, 106.96, 20.17), 0.002, 0.152, 76),
                                      ('C', 'S2A_48PXR_20230825_0_L2A', (106.285, 106.885, 9.43), 0.012, 0.18, 70)):
    a = anh_s2(ten, *khung_)
    print('   ', ma, 'rộng', round((khung_[1] - khung_[0]) * 111.32 * np.cos(np.radians(khung_[2]))), 'km; đen', round(float((a[..., 0] == 0).mean()), 3),
          '; 2%, 50%, 98%:', np.percentile(a, [2, 50, 98], axis=(0, 1)).round(3).tolist())
    ra['ANH'][ma] = webp(np.clip((a - bot) / (tran - bot), 0, 1) ** (1 / 1.9), q)

os.makedirs(os.path.dirname(RA), exist_ok=True)
with open(RA, 'w', encoding='utf8') as f:
    f.write('// Sinh tự động từ specs/anh-sang-trong-bien-dong-goi.py, không sửa tay. Nguồn: ASTM G173-03, Argo, Copernicus Sentinel-2 và Sentinel-3, Natural Earth.\n')
    for k, v in ra.items():
        f.write(f'export const {k} = {json.dumps(v, separators=(",", ":"))};\n')
print(RA, os.path.getsize(RA) // 1024, 'KB')
