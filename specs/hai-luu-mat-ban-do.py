# Tạo src/hai-luu-mat/the-gioi.js: đường bờ thế giới cho cảnh 3 và cảnh 6.
# Nguồn: Natural Earth, đất liền tỉ lệ 1:110 triệu (ne_110m_land, phạm vi công cộng), bản GeoJSON trong kho
# github.com/nvkelso/natural-earth-vector. Chạy: python3 specs/hai-luu-mat-ban-do.py  (chỉ cần numpy)
# Bỏ đảo nhỏ hơn 2.000 km², cắt vĩ độ −70…75, giản lược Douglas–Peucker dung sai 0,3°, làm tròn 0,1°.
import json, math, os, urllib.request
import numpy as np

URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson'
RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'hai-luu-mat', 'the-gioi.js')
DUNG_SAI, LAT_MIN, LAT_MAX, DT_MIN = 0.3, -70.0, 75.0, 2000.0

gj = json.loads(urllib.request.urlopen(URL, timeout=120).read())


def dien_tich_km2(v):
    # diện tích đa giác trên mặt cầu, xấp xỉ bằng phép chiếu diện tích bằng nhau (sin vĩ độ)
    lon = np.radians(v[:, 0]); s = np.sin(np.radians(v[:, 1]))
    return abs(np.sum(lon * np.roll(s, -1) - np.roll(lon, -1) * s)) / 2 * 6371.0 ** 2


def dp(v, eps):
    if len(v) < 3: return v
    a, b = v[0], v[-1]
    ab = b - a; n = math.hypot(*ab)
    w = v - a
    d = np.abs(ab[0] * w[:, 1] - ab[1] * w[:, 0]) / n if n > 0 else np.hypot(w[:, 0], w[:, 1])
    i = int(np.argmax(d))
    if d[i] > eps:
        return np.vstack([dp(v[: i + 1], eps)[:-1], dp(v[i:], eps)])
    return np.vstack([a, b])


da_giac = []
for f in gj['features']:
    g = f['geometry']
    vong = [g['coordinates'][0]] if g['type'] == 'Polygon' else [p[0] for p in g['coordinates']]
    for r in vong:
        v = np.array(r, float)
        if dien_tich_km2(v) < DT_MIN: continue
        v[:, 1] = np.clip(v[:, 1], LAT_MIN, LAT_MAX)
        # đa giác khép kín: giản lược hai nửa để giữ điểm đầu
        h = len(v) // 2
        w = np.vstack([dp(v[: h + 1], DUNG_SAI)[:-1], dp(v[h:], DUNG_SAI)])
        w = np.round(w, 1)
        w = w[np.r_[True, np.any(np.diff(w, axis=0) != 0, axis=1)]]
        if len(w) >= 4: da_giac.append(w)

so_diem = sum(len(w) for w in da_giac)
noi_dung = ','.join('[' + ','.join(f'[{x:g},{y:g}]' for x, y in w) + ']' for w in da_giac)
with open(RA, 'w', encoding='utf-8') as f:
    f.write('// Đường bờ thế giới cho cảnh 3 và cảnh 6. Tạo bằng specs/hai-luu-mat-ban-do.py, không sửa tay.\n')
    f.write('// Nguồn: Natural Earth, đất liền tỉ lệ 1:110 triệu (ne_110m_land, phạm vi công cộng); bỏ đảo < 2.000 km²,\n')
    f.write('// cắt vĩ độ −70…75°, giản lược dung sai 0,3°, làm tròn 0,1°. Mỗi đa giác: [[kinh độ, vĩ độ], …].\n')
    f.write(f'export const THE_GIOI=[{noi_dung}];\n')
kb = os.path.getsize(RA) / 1024
print(f'{len(da_giac)} đa giác, {so_diem} điểm, {kb:.1f} KB')
assert kb <= 40, kb
