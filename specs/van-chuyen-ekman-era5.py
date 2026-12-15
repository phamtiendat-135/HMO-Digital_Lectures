# Tạo src/van-chuyen-ekman/era5.js: gió 10 m và nhiệt độ mặt biển ERA5 trung bình tháng 8, 2012–2021.
# Đọc bộ ARCO-ERA5 công khai trên Google Cloud Storage (không cần khóa). Chạy: python3 specs/van-chuyen-ekman-era5.py
# Cần numpy và numcodecs. Bước 1 tải và lấy trung bình, bước 2 ghi file JS.

import json, sys, datetime as dt, numpy as np, urllib.request, numcodecs
from concurrent.futures import ThreadPoolExecutor
BK='https://storage.googleapis.com/gcp-public-data-arco-era5/ar/'
S1=BK+'1959-2022-1h-360x181_equiangular_with_poles_conservative.zarr/'
S6=BK+'1959-2022-6h-1440x721.zarr/'
blosc=numcodecs.Blosc()
def get(u):
    for k in range(4):
        try: return urllib.request.urlopen(u, timeout=120).read()
        except Exception as e: err=e
    raise err
def arr(store,name,shape_tail,idx):
    raw=blosc.decode(get(f'{store}{name}/{idx}.0.0'))
    return np.frombuffer(raw,'<f4').reshape((-1,)+shape_tail)
def coord(store,name):
    meta=json.loads(get(store+name+'/.zarray'))
    return np.frombuffer(blosc.decode(get(store+name+'/0')),meta['dtype'])
H0=dt.datetime(1959,1,1)
YRS=range(2012,2022)
# wind, 1 deg hourly, 8h chunks: one chunk per day, rotating 0-7/8-15/16-23 UTC
lat1=coord(S1,'latitude'); lon1=coord(S1,'longitude')
jobs=[]
for y in YRS:
    for d in range(31):
        h=int((dt.datetime(y,8,1+d)-H0).total_seconds()//3600)//8*8 + 8*(d%3)
        jobs.append(h//8)
def wind(ci):
    return arr(S1,'10m_u_component_of_wind',(360,181),ci).mean(0), arr(S1,'10m_v_component_of_wind',(360,181),ci).mean(0)
with ThreadPoolExecutor(16) as ex: res=list(ex.map(wind,jobs))
u=np.mean([r[0] for r in res],0); v=np.mean([r[1] for r in res],0)
np.savez('/tmp/era5s/gio.npz',u=u,v=v,lat=lat1,lon=lon1,n=len(jobs)*8)
print('wind ok',len(jobs),lat1[:3],lon1[:3])
# SST 0.25 deg 6h, every 2nd day rotating synoptic time
lat6=coord(S6,'latitude'); lon6=coord(S6,'longitude')
jobs=[]
for y in YRS:
    for d in range(0,31,2):
        h=int((dt.datetime(y,8,1+d)-H0).total_seconds()//3600)+6*((d//2)%4)
        jobs.append(h//6)
def sst(ci):
    a=arr(S6,'sea_surface_temperature',(721,1440),ci)[0]
    return a
with ThreadPoolExecutor(12) as ex: res=list(ex.map(sst,jobs))
s=np.nanmean(np.array(res),0)
np.savez('/tmp/era5s/sst.npz',sst=s,lat=lat6,lon=lon6,n=len(jobs))
print('sst ok',len(jobs),lat6[:3],lon6[:3])

# ---- bước 2: ghi era5.js ----
import base64
d=np.load('/tmp/era5s/sst.npz'); s=d['sst']-273.15; lat=d['lat']; lon=d['lon']; ns=int(d['n'])
I=np.where((lon>=101-1e-6)&(lon<=123+1e-6))[0]; J=np.where((lat>=2-1e-6)&(lat<=25+1e-6))[0]
J=J[np.argsort(lat[J])]  # tăng dần
T=s[np.ix_(J,I)].astype(float)  # [lat, lon]
ny,nx=T.shape; print(nx,ny, np.isnan(T).sum())
# lấp đất bằng trung bình láng giềng
for it in range(400):
    m=np.isnan(T)
    if not m.any(): break
    P=np.pad(T,1,constant_values=np.nan); acc=np.zeros_like(T); cnt=np.zeros_like(T)
    for a,b in [(0,1),(2,1),(1,0),(1,2),(0,0),(0,2),(2,0),(2,2)]:
        q=P[a:a+ny,b:b+nx]; ok=~np.isnan(q); acc[ok]+=q[ok]; cnt[ok]+=1
    fill=m&(cnt>0); T[fill]=acc[fill]/cnt[fill]
q=np.clip(np.round((T-20)*200),0,65535).astype('<u2')  # 0,005°C
sst_b64=base64.b64encode(q.tobytes()).decode()
g=np.load('/tmp/era5s/gio.npz'); u=g['u']; v=g['v']; gl=g['lat']; go=g['lon']; ng_=int(g['n'])
Ii=np.where((go>=100)&(go<=124))[0]; Jj=np.where((gl>=1-1e-6)&(gl<=27+1e-6))[0]
U=[int(round(x*100)) for x in u[np.ix_(Ii,Jj)].T.ravel()]  # [lat][lon]
V=[int(round(x*100)) for x in v[np.ix_(Ii,Jj)].T.ravel()]
js=f"""// Trung bình tháng 8, 2012–2021, ERA5 (ECMWF/Copernicus), lấy từ bộ dữ liệu ARCO-ERA5 công khai.
// Tạo bằng specs/van-chuyen-ekman-era5.py, không sửa tay.
// SST: lưới 0,25°, kinh độ 101–123°E, vĩ độ 2–25°N, hàng theo vĩ độ tăng; giá trị = 20 + n/200 (°C); điểm trên đất đã được lấp bằng giá trị biển lân cận.
// Gió 10 m: lưới 1°, kinh độ 100–124°E, vĩ độ 1–27°N, hàng theo vĩ độ tăng; đơn vị 0,01 m/s.
export const ERA5_SST = {{ lon0: 101, lat0: 2, d: 0.25, nx: {nx}, ny: {ny}, soMau: {ns}, b64: '{sst_b64}' }};
export const ERA5_GIO = {{ lon0: 100, lat0: 1, d: 1, nx: {len(Ii)}, ny: {len(Jj)}, soMau: {ng_},
  u: {json.dumps(U, separators=(',',':'))},
  v: {json.dumps(V, separators=(',',':'))} }};
"""
open('src/van-chuyen-ekman/era5.js','w').write(js)
