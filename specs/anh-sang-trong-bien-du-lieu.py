"""Tải màu nước Sentinel-3 OLCI cho bài Ánh sáng trong biển, ghép trung vị cho cả năm và từng mùa.

Chạy:  python3 specs/anh-sang-trong-bien-du-lieu.py [thư mục tạm, mặc định /tmp/anh-sang]
Ra:    <thư mục tạm>/ghep.npz, khoảng 28 MB. Không commit tệp này.
Cần:   numpy, h5py, requests. Tải khoảng 20 GB dữ liệu theo khối, mất chừng 15 phút trên máy có mạng nhanh.

Nguồn: Copernicus Sentinel-3A, 3B, OLCI mức 2 WRR (EUMETSAT), kho mở meeo-s3 trên AWS, ngày 1/2/2023 tới 31/1/2024,
       cách một ngày lấy một ngày. Đây là 12 tháng liền duy nhất có đủ trong kho này (kiểm ngày 2/1/2027).
Vùng:  99–123°E, 3–25°N, lưới 0,05°. Chỉ giữ điểm ảnh là nước và không dính cờ mây, chói nắng, băng, lỗi hiệu chỉnh.
Mùa:   đông = tháng 12, 1, 2; hè = tháng 6, 7, 8; thêm tháng 4–5. Trung vị của mọi lượt quét trong khoảng đó.
Ghi công khi dùng: "Chứa dữ liệu Copernicus Sentinel đã chỉnh sửa, 2023–2024".
"""
import datetime as dt, glob, io, os, re, sys, warnings
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import h5py, numpy as np, requests
from requests.adapters import HTTPAdapter

warnings.filterwarnings('ignore', category=RuntimeWarning)   # trung vị trên ô toàn đất ra NaN, đã xử lý

KHO = 'https://meeo-s3.s3.amazonaws.com/'
LON0, LAT0, BUOC, NX, NY = 99.0, 3.0, 0.05, 480, 440
NGAY0, NGAY1 = dt.date(2023, 2, 1), dt.date(2024, 1, 31)
KENH = [f'{i:02d}' for i in range(1, 12)]                    # Oa01–Oa11: 400–708,75 nm
MUA = [range(1, 13), (12, 1, 2), (6, 7, 8), (4, 5)]          # cả năm, đông, hè, tháng 4–5
CO_NUOC = 2
CO_XAU = sum([1, 4, 8, 1 << 23, 1 << 24,                     # hỏng, đất, mây, mây chưa chắc, rìa mây
              16, 256, 512, 1024, 2048,                      # băng, cosmetic, nghi ngờ, Mặt Trời thấp, bão hòa
              8192, 16384, 1 << 17])                         # chói nắng, bọt sóng, hiệu chỉnh khí quyển hỏng
S = requests.Session()
S.mount('https://', HTTPAdapter(pool_maxsize=64, max_retries=4))


class TepMang(io.RawIOBase):
    """Đọc tệp HDF5 qua mạng theo khối, khỏi tải cả tệp."""

    def __init__(self, khoa, co=1 << 20):
        self.u, self.co, self.khoi, self.p = KHO + khoa, co, {}, 0
        r = S.get(self.u, headers={'Range': f'bytes=0-{co - 1}'}, timeout=60)
        r.raise_for_status()
        self.khoi[0] = r.content
        self.n = int(r.headers['Content-Range'].split('/')[1])

    def readable(self):
        return True

    def seekable(self):
        return True

    def tell(self):
        return self.p

    def seek(self, o, goc=0):
        self.p = o if goc == 0 else self.p + o if goc == 1 else self.n + o
        return self.p

    def readinto(self, b):
        n = min(len(b), self.n - self.p)
        if n <= 0:
            return 0
        i0, i1 = self.p // self.co, (self.p + n - 1) // self.co
        thieu = [i for i in range(i0, i1 + 1) if i not in self.khoi]
        if thieu:
            a, z = thieu[0], thieu[-1]
            cuoi = min((z + 1) * self.co, self.n) - 1
            r = S.get(self.u, headers={'Range': f'bytes={a * self.co}-{cuoi}'}, timeout=90)
            r.raise_for_status()
            for i in range(a, z + 1):
                self.khoi[i] = r.content[(i - a) * self.co:(i - a + 1) * self.co]
        d = b''.join(self.khoi[i] for i in range(i0, i1 + 1))
        o = self.p - i0 * self.co
        b[:n] = d[o:o + n]
        self.p += n
        return n


def luot_trong_ngay(d):
    """Các lượt quét bay qua Biển Đông (01:15–03:50 UTC) của một ngày."""
    ra = []
    for ve in ('S3A', 'S3B'):
        u = f'{KHO}?list-type=2&delimiter=/&prefix=NTC/{ve}/OL_2_WRR___/{d:%Y/%m/%d}/'
        for p in re.findall(r'<Prefix>([^<]+SEN3/)</Prefix>', S.get(u, timeout=60).text):
            if '011500' <= p.split('/')[-2][25:31] <= '035000':
                ra.append(p)
    return ra


def len_luoi(k, v):
    """Trung bình các điểm ảnh rơi vào cùng một ô lưới; ô trống là NaN."""
    c = np.bincount(k, minlength=NX * NY)
    s = np.bincount(k, weights=v, minlength=NX * NY)
    return np.where(c > 0, s / np.maximum(c, 1), np.nan)


def mot_luot(viec):
    p, thu_muc = viec
    ten = p.split('/')[-2]
    tep = os.path.join(thu_muc, ten[:3] + ten[16:31] + '.npz')
    if os.path.exists(tep):
        return
    h = h5py.File(TepMang(p + 'tie_geo_coordinates.nc'), 'r')
    la, lo = h['latitude'][:] * 1e-6, h['longitude'][:] * 1e-6
    lo = np.where(lo < 0, lo + 360, lo)
    trong = (la > LAT0) & (la < LAT0 + NY * BUOC) & (lo > LON0) & (lo < LON0 + NX * BUOC)
    hang = np.where(trong.any(1))[0]
    if len(hang) < 150:
        return
    a, z = hang[0], hang[-1] + 1
    # tọa độ chỉ cho ở mỗi 16 điểm ảnh: nội suy tuyến tính theo cột
    x, xt = np.arange(1217), np.minimum(np.arange(77) * 16, 1216)
    i = np.clip(np.searchsorted(xt, x, side='right') - 1, 0, 75)
    w = (x - xt[i]) / (xt[i + 1] - xt[i])
    La = la[a:z][:, i] * (1 - w) + la[a:z][:, i + 1] * w
    Lo = lo[a:z][:, i] * (1 - w) + lo[a:z][:, i + 1] * w
    co = h5py.File(TepMang(p + 'wqsf.nc'), 'r')['WQSF'][a:z].astype('u8')
    ix, iy = ((Lo - LON0) / BUOC).astype(int), ((La - LAT0) / BUOC).astype(int)
    ok = ((co & CO_NUOC) > 0) & ((co & CO_XAU) == 0)
    ok &= (ix >= 0) & (ix < NX) & (iy >= 0) & (iy < NY) & (Lo >= LON0) & (La >= LAT0)
    if ok.sum() < 500:
        return
    k = (iy * NX + ix)[ok]
    R = np.full((11, NY * NX), np.nan, 'f4')
    for j, b in enumerate(KENH):
        v = h5py.File(TepMang(f'{p}Oa{b}_reflectance.nc'), 'r')[f'Oa{b}_reflectance']
        q = v[a:z][ok]
        g = q != 65535
        R[j] = len_luoi(k[g], q[g] * float(v.attrs['scale_factor'][0]) + float(v.attrs['add_offset'][0]))
    q = h5py.File(TepMang(p + 'chl_oc4me.nc'), 'r')['CHL_OC4ME'][a:z][ok]
    g = q != 255
    C = len_luoi(k[g], q[g] * 0.01574803 - 2.0)              # log10 của diệp lục, mg/m³
    np.savez(tep, R=(R * 1e4).round().astype('f2').reshape(11, NY, NX), C=C.astype('f2').reshape(NY, NX))


def ghep(tep, j):
    """Trung vị theo mùa của kênh j (j = 11 là diệp lục)."""
    thang = np.array([int(os.path.basename(f)[7:9]) for f in tep])
    A = np.stack([(d['R'][j] if j < 11 else d['C']).astype('f2') for d in map(np.load, tep)])
    o = [np.nanmedian(A[np.isin(thang, list(m))].astype('f4'), 0) for m in MUA]
    return np.stack(o).astype('f4'), np.isfinite(A).sum(0)


if __name__ == '__main__':
    tam = sys.argv[1] if len(sys.argv) > 1 else '/tmp/anh-sang'
    luot = os.path.join(tam, 'luot')
    os.makedirs(luot, exist_ok=True)
    ngay = [NGAY0 + dt.timedelta(i) for i in range(0, (NGAY1 - NGAY0).days + 1, 2)]
    with ThreadPoolExecutor(12) as e:
        viec = [(p, luot) for ds in e.map(luot_trong_ngay, ngay) for p in ds]
    print(len(viec), 'lượt quét cần đọc', flush=True)
    with ProcessPoolExecutor(14) as e:
        list(e.map(mot_luot, viec))
    hop_le = {f'{d:%Y%m%d}' for d in ngay}                    # bỏ tệp của ngày khác còn sót trong thư mục tạm
    tep = sorted(f for f in glob.glob(os.path.join(luot, '*.npz')) if os.path.basename(f)[3:11] in hop_le)
    print(len(tep), 'lượt có nước biển trong vùng', flush=True)
    R = np.empty((len(MUA), 11, NY, NX), 'f4')
    for j in range(12):
        v, n = ghep(tep, j)
        if j < 11:
            R[:, j] = v * 1e-4
        else:
            C = v
    np.savez(os.path.join(tam, 'ghep.npz'), R=R, C=C, n=n)
    print('xong', os.path.join(tam, 'ghep.npz'))
