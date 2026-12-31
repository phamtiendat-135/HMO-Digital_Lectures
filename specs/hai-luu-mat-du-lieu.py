# Tạo src/hai-luu-mat/du-lieu.js cho cảnh 1, 7, 8: gió 10 m ERA5, dòng chảy mặt GLORYS12V1 và đường trôi của chai.
#
# Chạy:  python3 specs/hai-luu-mat-du-lieu.py <tệp GLORYS .nc> [tệp .nc khác …]
#        python3 specs/hai-luu-mat-du-lieu.py --kiem-tra        (kiểm định tính du-lieu.js đã ghi)
# Cần numpy, numcodecs (đọc ARCO-ERA5) và netCDF4 (đọc tệp GLORYS). Không commit tệp .nc.
#
# Gió: ERA5 (ECMWF/Copernicus), bộ ARCO-ERA5 công khai trên Google Cloud, lưới 1°, trung bình tháng 1 và tháng 7,
#      2012–2021, mỗi ngày một khối 8 giờ xoay vòng 0–7/8–15/16–23 UTC (cách làm của specs/van-chuyen-ekman-era5.py).
# Dòng: GLORYS12V1 (Copernicus Marine, GLOBAL_MULTIYEAR_PHY_001_030, doi:10.48670/moi-00021), uo, vo tầng nông nhất,
#      trung bình tháng 1 và tháng 7, 2012–2021, chủ bài tải và gửi. Lưới hiển thị 0,5° lấy trung bình khối 1/12°.
# Chai: Runge–Kutta bậc 4, bước 3 giờ, 30 ngày, trên lưới 1/12° gốc, trường dòng tháng không đổi theo thời gian,
#      không cộng tác động của gió lên chai; lưu mỗi 12 giờ (61 điểm), dừng sớm khi chạm đất hoặc ra khỏi vùng.
import base64, datetime as dt, json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import warnings
import numpy as np

warnings.filterwarnings('ignore', category=RuntimeWarning)   # trung bình trên ô toàn đất ra NaN, đã xử lý

GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
RA = os.path.join(GOC, 'src', 'hai-luu-mat', 'du-lieu.js')
BO_DEM = '/tmp/hai-luu-mat'
LON0, LON1, LAT0, LAT1 = 99.0, 125.0, 0.0, 26.0
NAM = range(2012, 2022)
THANG = {'thang-1': 1, 'thang-7': 7}
DIEM_THA = (110.0, 11.0)     # kinh độ, vĩ độ: chủ bài chưa chốt, mặc định theo kịch bản
THIEU = -32768
D_DONG = 0.5


def dung(thong_bao):
    sys.exit('DỪNG: ' + thong_bao)


def b64(a):
    return base64.b64encode(np.asarray(a, '<i2').tobytes()).decode()


# ---------- gió ERA5 ----------
def gio_era5():
    tep = os.path.join(BO_DEM, 'gio.npz')
    if os.path.exists(tep):
        return dict(np.load(tep))
    import numcodecs
    blosc = numcodecs.Blosc()
    S1 = 'https://storage.googleapis.com/gcp-public-data-arco-era5/ar/1959-2022-1h-360x181_equiangular_with_poles_conservative.zarr/'

    def get(u):
        for _ in range(4):
            try:
                return urllib.request.urlopen(u, timeout=120).read()
            except Exception as e:
                loi = e
        raise loi

    def toa_do(ten):
        meta = json.loads(get(S1 + ten + '/.zarray'))
        return np.frombuffer(blosc.decode(get(S1 + ten + '/0')), meta['dtype'])

    def khoi(ten, ci):
        return np.frombuffer(blosc.decode(get(f'{S1}{ten}/{ci}.0.0')), '<f4').reshape((-1, 360, 181)).mean(0)

    lat, lon = toa_do('latitude'), toa_do('longitude')
    H0 = dt.datetime(1959, 1, 1)
    ra = {'lat': lat, 'lon': lon}
    for k, th in THANG.items():
        viec = []
        for y in NAM:
            for d in range(31):
                h = int((dt.datetime(y, th, 1 + d) - H0).total_seconds() // 3600) // 8 * 8 + 8 * (d % 3)
                viec.append(h // 8)
        with ThreadPoolExecutor(16) as ex:
            u = list(ex.map(lambda c: khoi('10m_u_component_of_wind', c), viec))
            v = list(ex.map(lambda c: khoi('10m_v_component_of_wind', c), viec))
        ra[k + '-u'], ra[k + '-v'] = np.mean(u, 0), np.mean(v, 0)
        print(f'gió {k}: {len(viec)} khối 8 giờ')
    os.makedirs(BO_DEM, exist_ok=True)
    np.savez(tep, **ra)
    return ra


def luoi_gio(g):
    lat, lon = g['lat'], g['lon']
    I = np.where((lon >= LON0 - 1e-6) & (lon <= LON1 + 1e-6))[0]
    J = np.where((lat >= LAT0 - 1e-6) & (lat <= LAT1 + 1e-6))[0]
    J = J[np.argsort(lat[J])]
    ra = {'lon0': float(lon[I[0]]), 'lat0': float(lat[J[0]]), 'd': 1, 'nx': len(I), 'ny': len(J)}
    for k in THANG:
        ra[k] = {c: b64(np.round(g[f'{k}-{c}'][np.ix_(I, J)].T * 100)) for c in 'uv'}
    return ra


# ---------- dòng GLORYS ----------
def doc_glorys(tep_ds):
    try:
        import netCDF4
    except ImportError:
        dung('cần gói netCDF4 để đọc tệp GLORYS')
    gop = {k: [] for k in THANG}
    lon = lat = None
    for tep in tep_ds:
        ds = netCDF4.Dataset(tep)
        ten = {v.lower(): v for v in ds.variables}
        for bien in ('uo', 'vo'):
            if bien not in ten:
                dung(f'{tep} không có biến {bien} (có: {", ".join(ds.variables)})')
        lo = next((ten[n] for n in ('longitude', 'lon', 'nav_lon') if n in ten), None)
        la = next((ten[n] for n in ('latitude', 'lat', 'nav_lat') if n in ten), None)
        tg = next((ten[n] for n in ('time', 'time_counter') if n in ten), None)
        khi_hau = ds[ten['uo']].dimensions[0].lower() == 'month'   # tệp khí hậu tháng 1, tháng 7 đã tính sẵn
        if not (lo and la and (tg or khi_hau)):
            dung(f'{tep} thiếu toạ độ kinh độ, vĩ độ hoặc thời gian')
        x = np.array(ds[lo][:], float); y = np.array(ds[la][:], float)
        x = np.where(x > 180, x - 360, x)
        u = ds[ten['uo']]; v = ds[ten['vo']]
        chieu = [c.lower() for c in u.dimensions]
        U = np.ma.filled(np.ma.masked_invalid(u[:]).astype(float), np.nan)
        V = np.ma.filled(np.ma.masked_invalid(v[:]).astype(float), np.nan)
        U[np.abs(U) > 10] = np.nan; V[np.abs(V) > 10] = np.nan   # số điền chỗ thiếu
        if 'depth' in chieu:
            k = chieu.index('depth')
            sau = np.array(ds[ten['depth']][:], float) if 'depth' in ten else np.arange(U.shape[k])
            U = np.take(U, int(np.argmin(sau)), axis=k); V = np.take(V, int(np.argmin(sau)), axis=k)
            print(f'{os.path.basename(tep)}: lấy tầng {sau.min():.3f} m')
            chieu.pop(k)
        if chieu[0] not in ('time', 'time_counter', 'month') or len(chieu) != 3:
            dung(f'{tep}: chiều của uo là {u.dimensions}, cần (time hoặc month, [depth,] lat, lon)')
        if khi_hau:
            # tệp khí hậu: chiều month mang giá trị 1 và 7 (hoặc chỉ số 0, 1 theo thứ tự tháng 1, tháng 7)
            th_tep = [int(m) for m in ds[ten['month']][:]] if 'month' in ten else list(range(U.shape[0]))
            if sorted(th_tep) == [0, 1]:
                th_tep = [1, 7]
                print(f'{os.path.basename(tep)}: chiều month là chỉ số 0, 1; coi là tháng 1, tháng 7')
            if sorted(th_tep) != [1, 7]:
                dung(f'{tep}: chiều month có {th_tep}, cần tháng 1 và tháng 7')
            mo_ta = {a: getattr(ds, a) for a in ds.ncattrs()}
            print(f'{os.path.basename(tep)}: tệp khí hậu tháng {th_tep}; thuộc tính: {mo_ta or "không có"}')
        else:
            ngay = netCDF4.num2date(ds[tg][:], ds[tg].units, getattr(ds[tg], 'calendar', 'standard'))
        if not np.all(np.diff(y) > 0):
            o = np.argsort(y); y = y[o]; U = U[:, o]; V = V[:, o]
        o = np.argsort(x); x = x[o]; U = U[:, :, o]; V = V[:, :, o]
        if lon is None:
            lon, lat = x, y
        elif len(x) != len(lon) or len(y) != len(lat) or np.abs(x - lon).max() > 1e-6 or np.abs(y - lat).max() > 1e-6:
            dung('các tệp GLORYS có lưới khác nhau')
        if khi_hau:
            for n, th_n in enumerate(th_tep):
                for k, th in THANG.items():
                    if th_n == th:
                        gop[k].append(('khí hậu', U[n], V[n]))
        else:
            for n, nd in enumerate(ngay):
                for k, th in THANG.items():
                    if nd.month == th and nd.year in NAM:
                        gop[k].append((nd.year, U[n], V[n]))
        ds.close()
    # cho lệch tối đa một ô lưới 1/12° ở mép (tệp CMEMS dừng ở 124,917°Đ)
    if lon.min() > LON0 + 0.1 or lon.max() < LON1 - 0.1 or lat.min() > LAT0 + 0.1 or lat.max() < LAT1 - 0.1:
        dung(f'vùng tệp {lon.min():.2f}–{lon.max():.2f}°Đ, {lat.min():.2f}–{lat.max():.2f}°B không phủ {LON0:g}–{LON1:g}°Đ, {LAT0:g}–{LAT1:g}°B')
    ra = {'lon': lon, 'lat': lat}
    for k, ds_ in gop.items():
        if not ds_:
            dung(f'không có số liệu {k} trong 2012–2021')
        nam = sorted({a for a, _, _ in ds_ if a != 'khí hậu'})
        if not nam:
            print(f'dòng {k}: lấy từ tệp khí hậu (trung bình 2012–2021 do người gửi tính sẵn)')
        else:
            print(f'dòng {k}: gộp {len(ds_)} trường, các năm {nam[0]}–{nam[-1]} ({len(nam)} năm)')
        if nam and len(nam) < len(NAM):
            print(f'  LƯU Ý: thiếu năm {sorted(set(NAM) - set(nam))}')
        ra[k + '-u'] = np.nanmean([a for _, a, _ in ds_], 0)
        ra[k + '-v'] = np.nanmean([b for _, _, b in ds_], 0)
        dat = np.isnan(np.array([a for _, a, _ in ds_])).any(0)   # ô thiếu ở bất kỳ tháng nào coi là đất
        ra[k + '-u'][dat] = np.nan; ra[k + '-v'][dat] = np.nan
    return ra


def luoi_dong(g):
    lon, lat = g['lon'], g['lat']
    nx = int(round((LON1 - LON0) / D_DONG)) + 1; ny = int(round((LAT1 - LAT0) / D_DONG)) + 1
    ra = {'lon0': LON0, 'lat0': LAT0, 'd': D_DONG, 'nx': nx, 'ny': ny}
    for k in THANG:
        out = {}
        for c in 'uv':
            F = g[f'{k}-{c}']; o = np.full((ny, nx), THIEU, int)
            for j in range(ny):
                J = np.abs(lat - (LAT0 + j * D_DONG)) <= D_DONG / 2 + 1e-6
                for i in range(nx):
                    I = np.abs(lon - (LON0 + i * D_DONG)) <= D_DONG / 2 + 1e-6
                    khoi = F[np.ix_(J, I)]
                    if khoi.size and np.isfinite(khoi).mean() >= 0.5:
                        o[j, i] = int(round(np.nanmean(khoi) * 100))
            out[c] = b64(o)
        ra[k] = out
    return ra


def noi_suy(lon, lat, U, V, x, y):
    if not (lon[0] <= x <= lon[-1] and lat[0] <= y <= lat[-1]):
        return None
    i = min(np.searchsorted(lon, x) - 1, len(lon) - 2); j = min(np.searchsorted(lat, y) - 1, len(lat) - 2)
    i = max(i, 0); j = max(j, 0)
    a = (x - lon[i]) / (lon[i + 1] - lon[i]); b = (y - lat[j]) / (lat[j + 1] - lat[j])
    q = [(j, i), (j, i + 1), (j + 1, i), (j + 1, i + 1)]
    w = [(1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b]
    u = [U[p] for p in q]; v = [V[p] for p in q]
    if not np.all(np.isfinite(u + v)):
        return None
    return sum(wi * ui for wi, ui in zip(w, u)), sum(wi * vi for wi, vi in zip(w, v))


def duong_chai(g, k):
    lon, lat, U, V = g['lon'], g['lat'], g[k + '-u'], g[k + '-v']
    dtg = 3 * 3600.0

    def f(x, y):
        uv = noi_suy(lon, lat, U, V, x, y)
        if uv is None:
            return None
        return uv[0] / (111320 * np.cos(np.radians(y))), uv[1] / 110540

    x, y = DIEM_THA
    if f(x, y) is None:
        dung(f'điểm thả {DIEM_THA} nằm trên đất hoặc ô thiếu số')
    diem = [(x, y)]
    for n in range(1, 30 * 8 + 1):
        k1 = f(x, y); k2 = k1 and f(x + k1[0] * dtg / 2, y + k1[1] * dtg / 2)
        k3 = k2 and f(x + k2[0] * dtg / 2, y + k2[1] * dtg / 2); k4 = k3 and f(x + k3[0] * dtg, y + k3[1] * dtg)
        if not k4:
            print(f'  chai {k} dừng sau {n - 1} bước 3 giờ')
            break
        x += (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) * dtg / 6
        y += (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) * dtg / 6
        if n % 4 == 0:
            diem.append((x, y))
    return [[round(float(a), 3), round(float(b), 3)] for a, b in diem]


def quang_duong_km(p):
    s = 0.0
    for (x0, y0), (x1, y1) in zip(p, p[1:]):
        s += np.hypot((x1 - x0) * 111.32 * np.cos(np.radians((y0 + y1) / 2)), (y1 - y0) * 110.54)
    return s


def ghi(gio, dong, chai):
    noi = f'''// Dữ liệu cảnh 1, 7, 8. Tạo bằng specs/hai-luu-mat-du-lieu.py, không sửa tay.
// GIO: gió 10 m ERA5 (ECMWF/Copernicus, bộ ARCO-ERA5), trung bình tháng 1 và tháng 7, 2012–2021, lưới 1°.
// DONG: dòng chảy mặt GLORYS12V1 (Copernicus Marine, doi:10.48670/moi-00021), tầng nông nhất, trung bình tháng 1
//   và tháng 7, 2012–2021, trung bình khối về lưới 0,5°.
// u, v: base64 của Int16 little-endian, đơn vị 0,01 m/s, hàng theo vĩ độ tăng; ô đất hoặc thiếu số = −32768.
// CHAI: đường trôi 30 ngày từ điểm thả, RK4 bước 3 giờ trên lưới 1/12° gốc, trường dòng tháng không đổi,
//   không cộng tác động của gió lên chai; mỗi 12 giờ một điểm [kinh độ, vĩ độ]; km = quãng đường đã đi.
export const GIO = {json.dumps(gio, ensure_ascii=False, separators=(',', ':'))};
export const DONG = {json.dumps(dong, ensure_ascii=False, separators=(',', ':'))};
export const CHAI = {json.dumps(chai, ensure_ascii=False, separators=(',', ':'))};
'''
    with open(RA, 'w', encoding='utf-8') as f:
        f.write(noi)
    print(f'ghi {RA}: {os.path.getsize(RA) / 1024:.1f} KB')


# ---------- kiểm định tính ----------
def kiem_tra():
    s = open(RA, encoding='utf-8').read()
    lay = lambda ten: json.loads(re.search(rf'export const {ten} = (.*);\n', s).group(1))
    dong, chai = lay('DONG'), lay('CHAI')
    sai = []

    def trung_binh(k, c, lo, la):
        a = np.frombuffer(base64.b64decode(dong[k][c]), '<i2').reshape(dong['ny'], dong['nx']).astype(float)
        a[a == THIEU] = np.nan
        I = [i for i in range(dong['nx']) if lo[0] <= dong['lon0'] + i * dong['d'] <= lo[1]]
        J = [j for j in range(dong['ny']) if la[0] <= dong['lat0'] + j * dong['d'] <= la[1]]
        return np.nanmean(a[np.ix_(J, I)]) / 100

    v1 = trung_binh('thang-1', 'v', (109, 111), (12, 16))
    u7 = trung_binh('thang-7', 'u', (110, 112), (11, 12))
    print(f'tháng 1, dòng dọc bờ 12–16°B, 109–111°Đ: v = {v1:.3f} m/s (cần < 0, về nam)')
    print(f'tháng 7, 11–12°B, 110–112°Đ: u = {u7:.3f} m/s (cần > 0, tách bờ về đông)')
    if not v1 < 0: sai.append('tháng 1 không có dòng dọc bờ về nam')
    if not u7 > 0: sai.append('tháng 7 không có dòng tách bờ về đông')
    for k in THANG:
        p = chai[k]
        if p[0] != [DIEM_THA[0], DIEM_THA[1]]: sai.append(f'chai {k} không bắt đầu ở điểm thả')
        if not all(LON0 <= x <= LON1 and LAT0 <= y <= LAT1 for x, y in p): sai.append(f'chai {k} ra khỏi vùng')
        print(f'chai {k}: {len(p)} điểm, {chai["km"][k]} km, cuối ở {p[-1][0]:.2f}°Đ, {p[-1][1]:.2f}°B')
    kb = os.path.getsize(RA) / 1024
    if kb > 120: sai.append(f'tệp {kb:.0f} KB > 120 KB')
    if sai:
        dung('; '.join(sai) + '. Báo chủ bài, không chỉnh dữ liệu.')
    print('Kiểm tra đạt.')


if __name__ == '__main__':
    if sys.argv[1:] == ['--kiem-tra']:
        kiem_tra(); sys.exit()
    tep = sys.argv[1:]
    if not tep:
        dung('cần đường dẫn tệp GLORYS .nc')
    g = doc_glorys(tep)
    dong = luoi_dong(g)
    chai = {'tha': list(DIEM_THA), 'km': {}}
    for k in THANG:
        chai[k] = duong_chai(g, k)
        chai['km'][k] = int(round(quang_duong_km(chai[k])))
    gio = luoi_gio(gio_era5())
    ghi(gio, dong, chai)
    kiem_tra()
