# Trung bình tháng 1 và tháng 7, 1991-2020, ERA5 trung bình ngày, lưới 0,25 độ
import datetime as dt; from kho import *
D=Kho(WB+'era5_daily/1959-2023_01_10-full_37-1h-0p25deg-chunk-1-s2s.zarr'); H0=dt.date(1959,1,1)
o={'lat':D.truc('latitude'),'lon':D.truc('longitude')}
for th in (1,7):
    ng=[(dt.date(y,th,d)-H0).days for y in range(1991,2021) for d in range(1,32)]
    def lam(i):
        u,v,p=[D.khoi(t,i)[0].astype('f8') for t in ('10m_u_component_of_wind','10m_v_component_of_wind','mean_sea_level_pressure')]
        return np.array([u,v,p,np.hypot(u,v)])
    S=0
    with ThreadPoolExecutor(16) as ex:
        for k in range(0,len(ng),31): S=S+sum(ex.map(lam,ng[k:k+31]))
    S=S/len(ng); print(th,len(ng),flush=True)
    for j,t in enumerate('uvps'): o[f'{t}{th}']=S[j].astype('f4')
np.savez('d025.npz',**o)
