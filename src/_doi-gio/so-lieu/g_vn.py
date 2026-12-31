# Gió 10 m trung bình ngày vùng 95-125E, 5S-30N, tháng 1 và 7, 1991-2020
import datetime as dt; from kho import *
D=Kho(WB+'era5_daily/1959-2023_01_10-full_37-1h-0p25deg-chunk-1-s2s.zarr'); H0=dt.date(1959,1,1)
lat=D.truc('latitude'); lon=D.truc('longitude'); J=np.where((lat>=-5)&(lat<=30))[0]; I=np.where((lon>=95)&(lon<=125))[0]
o={'lat':lat[J],'lon':lon[I]}
def lam(i): return np.array([D.khoi(t,i)[0][J[0]:J[-1]+1,I[0]:I[-1]+1] for t in ('10m_u_component_of_wind','10m_v_component_of_wind')],'f4')
for th in (1,7):
    ng=[(dt.date(y,th,d)-H0).days for y in range(1991,2021) for d in range(1,32)]
    with ThreadPoolExecutor(12) as ex: o[f't{th}']=np.array(list(ex.map(lam,ng)))
np.savez('vn.npz',**o); print('xong')
