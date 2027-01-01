"""Đóng gói số liệu của bài Bản đồ mặt biển thành src/ban-do-mat-bien/du-lieu.js.

Chạy sau ban-do-mat-bien-du-lieu.py:
  python specs/ban-do-mat-bien-dong-goi.py [thư mục số liệu] [thư mục Natural Earth có ne_50m_land.geojson, ne_10m_land.geojson]
Mọi trường lượng tử hóa thành số nguyên, đoán theo ba ô kề rồi mã hóa phần dư bằng bộ mã khoảng thích nghi (kiểu LZMA); giải mã ở giai-ma.js.
"""
import base64, glob, json, os, sys, warnings
import gsw, numpy as np
from scipy import ndimage as nd

warnings.filterwarnings('ignore')
TAM = sys.argv[1] if len(sys.argv) > 1 else '/tmp/mat-bien'
NE = sys.argv[2] if len(sys.argv) > 2 else os.path.join(TAM, 'ne')
RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'ban-do-mat-bien', 'du-lieu.js')


class Ma:
    """Bộ mã khoảng nhị phân, xác suất 11 bit, thích nghi 1/16."""
    def __init__(s): s.low, s.rng, s.cache, s.n, s.out, s.p = 0, 0xFFFFFFFF, 0, 1, bytearray(), {}
    def _day(s):
        if s.low < 0xFF000000 or s.low > 0xFFFFFFFF:
            c = s.low >> 32; s.out.append((s.cache + c) & 255)
            for _ in range(s.n - 1): s.out.append((255 + c) & 255)
            s.n = 0; s.cache = (s.low >> 24) & 255
        s.n += 1; s.low = (s.low & 0xFFFFFF) << 8
    def bit(s, k, b):
        p = s.p.get(k, 1024); g = (s.rng >> 11) * p
        if b: s.low += g; s.rng -= g; p -= p >> 4
        else: s.rng = g; p += (2048 - p) >> 4
        s.p[k] = p
        while s.rng < 1 << 24: s.rng = (s.rng << 8) & 0xFFFFFFFF; s._day()
    def so(s, c, u):
        """Số nguyên ≥ 0 trong ngữ cảnh c: độ dài nhị phân mã một phân, rồi các bit còn lại."""
        v = int(u) + 1; n = v.bit_length() - 1
        for k in range(n): s.bit((c, k), 1)
        s.bit((c, n), 0)
        for b in range(n - 1, -1, -1): s.bit((c, 20 + n * 16 + b), (v >> b) & 1)
    def dau(s, c, r): s.so(c, 2 * r - 1 if r > 0 else -2 * r)
    def xong(s):
        for _ in range(5): s._day()
        return bytes(s.out)


def truong(m, a, loai):
    """Mảng nguyên 2 chiều (hàng, cột)."""
    a = np.asarray(a).astype(int); H, W_ = a.shape; R = np.zeros((H + 1, W_ + 1), int)
    for j in range(H):
        for i in range(W_):
            w = a[j, i - 1] if i else (a[j - 1, i] if j else 0); n = a[j - 1, i] if j else w; nw = a[j - 1, i - 1] if i and j else n
            p = sorted((w, n, w + n - nw))[1]; r = a[j, i] - p; g = R[j + 1, i] + R[j, i + 1]
            m.dau(loai * 8 + (0 if g == 0 else 1 if g < 3 else 2 if g < 7 else 3), r); R[j + 1, i + 1] = abs(r)


def duong_bo(m, ps, buoc, lo0, la0):
    """Các vòng kín, tọa độ nguyên theo bước."""
    m.so(200, len(ps))
    for p in ps:
        q = np.round((p - [lo0, la0]) / buoc).astype(int); q = q[np.r_[True, np.any(np.diff(q, axis=0) != 0, 1)]]
        if len(q) > 1 and (q[0] == q[-1]).all(): q = q[:-1]
        m.so(201, len(q)); m.so(202, q[0, 0]); m.so(203, q[0, 1]); cu = [0, 0]
        for d in np.diff(q, axis=0):
            for k in (0, 1): m.dau(204 + k * 4 + min(3, cu[k].bit_length()), int(d[k])); cu[k] = abs(int(d[k]))


def rut(p, e):
    """Douglas–Peucker."""
    giu = np.zeros(len(p), bool); giu[[0, -1]] = True; ngan = [(0, len(p) - 1)]
    while ngan:
        a, b = ngan.pop()
        if b - a < 2: continue
        d = p[b] - p[a]; q = p[a + 1:b] - p[a]; l = np.hypot(*d); h = np.abs(d[0] * q[:, 1] - d[1] * q[:, 0]) / l if l > 1e-9 else np.hypot(q[:, 0], q[:, 1]); k = int(h.argmax())
        if h[k] > e: giu[a + 1 + k] = True; ngan += [(a, a + 1 + k), (a + 1 + k, b)]
    return p[giu]


dt = lambda p: abs(np.sum(p[:-1, 0] * p[1:, 1] - p[1:, 0] * p[:-1, 1])) / 2
def vong(ten):
    o = []
    for g in json.load(open(os.path.join(NE, ten + '.geojson')))['features']:
        q = g['geometry']
        for p in ([q['coordinates']] if q['type'] == 'Polygon' else q['coordinates']): o += [np.array(r, float)[:, :2] for r in p]
    return o


def cat(p, x0, x1, y0, y1):
    """Cắt đa giác theo hộp (Sutherland–Hodgman)."""
    for k, v, d in ((0, x0, 1), (0, x1, -1), (1, y0, 1), (1, y1, -1)):
        if not len(p): return p
        q = []; t = (p[:, k] - v) * d >= 0
        for i in range(len(p)):
            a, b = p[i - 1], p[i]
            if t[i - 1] != t[i]: q.append(a + (b - a) * (v - a[k]) / (b[k] - a[k]))
            if t[i]: q.append(b)
        p = np.array(q)
    return p


def lap(a):
    """Lấp đất bằng ô biển gần nhất, khép vòng theo kinh độ."""
    L = np.concatenate([a, a, a], 1); i = nd.distance_transform_edt(~np.isfinite(L), return_distances=False, return_indices=True); n = a.shape[1]
    return L[tuple(i)][:, n:2 * n]


D = dict(np.load(os.path.join(TAM, 'truong.npz')))
LA, LO = np.arange(-89.5, 90), np.arange(-179.5, 180); Y, X = np.meshgrid(LA, LO, indexing='ij')
Tm, S = D['Tm'], D['S']; T = Tm.mean(0); sea = np.isfinite(T) & np.isfinite(S); kin = np.zeros_like(sea)
for a, b, c, d in ((30, 47, -5.6, 42), (12, 31, 32, 43.5), (23, 31, 47, 56.5), (53, 66, 9.8, 31), (50, 66, -96, -76)): kin |= (Y > a) & (Y < b) & (X > c) & (X < d)
mo = sea & ~kin; HG = slice(19, 167)                      # 70,5°S → 76,5°N, 148 hàng
m = Ma()

# 1. nhiệt độ: trung bình năm và hai điều hòa (1°)
g = 2 * np.pi * (np.arange(12) + .5) / 12
he = [T] + [2 / 12 * np.tensordot(f(k * g), Tm, 1) for k in (1, 2) for f in (np.cos, np.sin)]
qh = [np.round(nd.gaussian_filter(lap(h), .45, mode=('nearest', 'wrap'))[HG] * 10) for h in he]
for k, q in enumerate(qh): truong(m, q, 0 if k == 0 else 1)
lai = np.stack([sum(q / 10 * (1 if k == 0 else [np.cos, np.sin][(k - 1) % 2](((k + 1) // 2) * g[i])) for k, q in enumerate(qh)) for i in range(12)])
e = np.where(mo[HG], lai - Tm[:, HG], np.nan); print('nhiệt độ 12 tháng, lệch căn trung bình bình phương', round(float(np.sqrt(np.nanmean(e ** 2))), 3), '°C; 99% dưới', round(float(np.nanpercentile(abs(e), 99)), 2))
n1 = len(m.out)

# 2. độ muối (1°)
qS = np.round(np.clip(nd.gaussian_filter(lap(S), .45, mode=('nearest', 'wrap'))[HG], 5, 41) * 20); truong(m, qS, 2); n2 = len(m.out)

# 3. các đường theo vĩ độ (đại dương mở, trượt 3°)
def doi(a, n=3):
    z = np.array([np.nanmean(np.where(mo[i], a[i], np.nan)) for i in range(180)]); k = np.ones(n); return np.convolve(np.nan_to_num(z), k, 'same') / np.convolve(np.isfinite(z) * 1., k, 'same')
def sg(s, t): SA = gsw.SA_from_SP(s, 0, 0, 0); return gsw.sigma0(SA, gsw.CT_from_pt(SA, t))
ta, sa = (np.nanmean(np.where(mo & (abs(Y - 7.5) < 1), a, np.nan)) for a in (T, S)); P, E, SW = D['P'].mean(0) * .365, D['E'].mean(0) * .365, D['SW'].mean(0)
RH, RT, RS = sg(S, T), sg(np.where(sea, sa, np.nan), T), sg(S, np.where(sea, ta, np.nan)); R = np.nanmax(Tm, 0) - np.nanmin(Tm, 0)
hang = [(doi(SW), 1), (doi(S), 100), (doi(P), 100), (doi(E), 100), (doi(RH), 100), (doi(RT), 100), (doi(RS), 100), (doi(R), 10), (doi(T), 100)]
for a, k in hang: truong(m, np.round(np.nan_to_num(lap(a[None])[0][HG]) * k)[None], 3)
truong(m, np.stack([np.round(lap(doi(t)[None])[0][HG] * 10) for t in Tm]), 3); n3 = len(m.out)

# 4. chấm Argo: mỗi ô rộng cỡ 2,5° lấy ngẫu nhiên một lần đo, xếp theo thời gian
A = np.concatenate([np.load(p) for p in sorted(glob.glob(os.path.join(TAM, 'argo', '*.npy')))]); A = A[(A[:, 0] > -70) & (A[:, 0] < 76) & (A[:, 3] > 25) & (A[:, 3] < 40)]
rg = np.random.default_rng(2027); A = A[rg.permutation(len(A))]; cA = np.floor(A[:, 0] / 2.5); w = np.round(144 * np.cos(np.radians((cA + .5) * 2.5))); cO = np.floor((A[:, 1] + 180) / 360 * w)
_, i = np.unique(cA * 1000 + cO, return_index=True); A = A[i]; A = A[np.lexsort((rg.random(len(A)), A[:, 4]))]
nam = (A[:, 4] // 100).astype(int); CHAM = [int((nam <= y).sum()) for y in range(2005, 2023)]
m.so(210, len(A))
def deu(v, n):
    for b in range(n - 1, -1, -1): m.bit((211, b), (int(v) >> b) & 1)
for r in A: deu(np.clip(round((r[1] + 180) * 4), 0, 1439), 11); deu(np.clip(round((r[0] + 70) * 4), 0, 1023), 10); deu(np.clip(round((r[3] - 31) * 9), 0, 63), 6)
n4 = len(m.out)

# 5. đường bờ thế giới 1:50 triệu (mịn hơn ở hai vùng phóng to của cảnh 6)
def vung(p):
    x0, y0 = p.min(0); x1, y1 = p.max(0); return any(x1 > a and x0 < b and y1 > c and y0 < d for a, b, c, d in ((43, 100, 2, 28), (-7, 43, 29, 48)))
bo = []
for p in vong('ne_50m_land'):
    v = vung(p); s = dt(p)
    if s < (.02 if v else .12): continue
    if v and len(p) > 400:             # lục địa lớn: rút mịn trong vùng, thô bên ngoài
        t = ((p[:, 0] > 43) & (p[:, 0] < 100) & (p[:, 1] > 2) & (p[:, 1] < 28)) | ((p[:, 0] > -7) & (p[:, 0] < 43) & (p[:, 1] > 29) & (p[:, 1] < 48)); c = np.r_[0, np.flatnonzero(np.diff(t.astype(int))) + 1, len(p) - 1]; q = [rut(p[a:b + 1], .035 if t[min(a + 1, len(p) - 1)] else .1)[:-1] for a, b in zip(c[:-1], c[1:]) if b > a]; p = np.concatenate(q + [p[-1:]])
    else: p = rut(p, .035 if v else .1)
    p = p[:, :]; p[:, 1] = np.clip(p[:, 1], -78, 84)
    if len(p) > 3: bo.append(p)
bo.sort(key=lambda p: -len(p)); duong_bo(m, bo, .05, -180, -90); n5 = len(m.out); print('bờ thế giới', len(bo), 'vòng', sum(map(len, bo)), 'điểm')

# 6. đường bờ Biển Đông 1:10 triệu
BX = (101.6, 120.8, .8, 23.6); b10 = []
for p in vong('ne_10m_land'):
    x0, y0 = p.min(0); x1, y1 = p.max(0)
    if x1 < BX[0] or x0 > BX[1] or y1 < BX[2] or y0 > BX[3]: continue
    q = cat(p[:-1], *BX)
    if len(q) < 3: continue
    q = np.vstack([q, q[:1]])
    if dt(q) < .0012: continue
    b10.append(rut(q, .014))
b10.sort(key=lambda p: -len(p)); duong_bo(m, b10, .01, 101, 0); n6 = len(m.out); print('bờ Biển Đông', len(b10), 'vòng', sum(map(len, b10)), 'điểm')

# 7. Biển Đông: nhiệt độ 0,25° × 12 tháng, độ muối 0,5° × 12 tháng, gió 1° × 12 tháng
oi = np.stack([np.roll(np.load(os.path.join(TAM, 'oisst', f'{k:02d}.npy')), 720, 1) for k in range(1, 13)])
j0, i0, H2, W2 = int((.75 + 90) * 4), int((101.5 + 180) * 4), 92, 78; cu = 0
for k in range(12):
    q = np.round(lap(oi[k, j0 - 20:j0 + H2 + 20, i0 - 20:i0 + W2 + 20])[20:-20, 20:-20] * 10).astype(int); truong(m, q - cu, 4); cu = q
b = np.load(os.path.join(TAM, 'bien-dong.npz')); print('độ muối Biển Đông', b['la'][[0, -1]], b['lo'][[0, -1]]); j1, i1 = int(np.argmin(abs(b['la'] - .75 - .25))), int(np.argmin(abs(b['lo'] - 101.75))); LS = (float(b['la'][0]), float(b['lo'][0])); cu = 0
for k in range(12):
    q = np.round(lap(b['S'][k]) * 20).astype(int); truong(m, q - cu, 5); cu = q
W_ = [[np.load(os.path.join(TAM, 'gio', f'{t}{k:02d}.npy')) for k in range(1, 13)] for t in 'uv']; print('gió', W_[0][0].shape)
for t in W_:
    for a in t: truong(m, np.round(a[90:115, 280:302] * 5), 6)
n7 = len(m.out); kho = m.xong()
print('byte: nhiệt', n1, 'muối', n2 - n1, 'đường', n3 - n2, 'chấm', n4 - n3, 'bờ TG', n5 - n4, 'bờ BĐ', n6 - n5, 'Biển Đông', n7 - n6, '; tổng', len(kho), '→ base64', len(kho) * 4 // 3)

# số đọc thẳng
def diem(la, lo, r=3): j, i = int((la + 90) * 4), int((lo + 180) * 4); return [round(float(v), 1) for v in np.nanmean(oi[:, j - r:j + r + 1, i - r:i + r + 1], (1, 2))]
BON = [diem(38.1, 135.1, 0), diem(.1, 160.1, 0), diem(-54.9, -139.9, 0), diem(18.1, 115.1, 0)]; HAI = [diem(20.4, 107.6), diem(8.2, 105.6)]
gs = lambda la, lo: [round(float(np.mean([b['S'][(k + d) % 12][abs(b['la'] - la).argmin(), abs(b['lo'] - lo).argmin()] for d in (0,)])), 2) for k in range(12)]
MUOI3 = [gs(9.3, 107.2), gs(20.1, 107.6), gs(15.1, 115.1)]
# đa thức σ₀(t, S) khớp TEOS-10 (độ muối 15–41, −2…32 °C)
tt, ss = np.meshgrid(np.linspace(-2, 32, 60), np.linspace(15, 41, 50)); M = lambda t, s: np.stack([t ** i * s ** j for j in range(3) for i in range(5 if j < 2 else 3)], -1); y = sg(ss, tt); co = np.linalg.lstsq(M(tt, ss).reshape(-1, 13), y.ravel(), rcond=None)[0]
print('σ₀ đa thức lệch tối đa', round(float(abs(M(tt, ss) @ co - y).max()), 4))
js = f"""// Sinh tự động từ specs/ban-do-mat-bien-dong-goi.py, không sửa tay.
// Nhiệt độ: OISST v2.1, 1991–2020. Độ muối: Argo 2005–2022 và World Ocean Database. Mưa, bốc hơi, bức xạ, gió: ERA5, 1991–2020. Mật độ: TEOS-10. Đường bờ: Natural Earth.
export const KHO = '{base64.b64encode(kho).decode()}';
/** Số chấm Argo đã vẽ tới hết mỗi năm 2005–2022; mỗi ô khoảng 2,5° lấy một lần đo. */
export const CHAM_NAM = {json.dumps(CHAM)};
/** Nhiệt độ 12 tháng (°C): biển Nhật Bản 38°N, xích đạo 160°E, Nam đại dương 55°S, bắc Biển Đông 18°N. */
export const BON_DIEM = {json.dumps(BON)};
/** Nhiệt độ 12 tháng (°C): vịnh Bắc Bộ 20,4°N 107,6°E; ngoài khơi Cà Mau 8,2°N 105,6°E. */
export const HAI_DIEM = {json.dumps(HAI)};
/** Độ muối 12 tháng: ngoài cửa Mê Công 9,3°N 107,2°E; vịnh Bắc Bộ 20,1°N 107,6°E; giữa Biển Đông 15,1°N 115,1°E. */
export const MUOI_3 = {json.dumps(MUOI3)};
/** Gốc lưới độ muối Biển Đông (vĩ, kinh), số hàng, số cột, bước. */
export const LUOI_MUOI = {json.dumps([LS[0], LS[1], b['S'].shape[1], b['S'].shape[2], .5])};
/** Hệ số σ₀(t, S) khớp TEOS-10, lệch dưới 0,01 kg/m³: 5 số với S⁰, 5 số với S¹, 3 số với S². */
export const HS_SIGMA = {json.dumps([float(f'{c:.6g}') for c in co])};
export const NEN = {{ t: {ta:.3f}, s: {sa:.3f} }};
"""
open(RA, 'w').write(js); print('ghi', RA, len(js))
