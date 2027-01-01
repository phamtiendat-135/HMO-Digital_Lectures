# Gió 10 m trung bình ngày 1991-2020 ở ba miền: trung bình tháng và tần suất 8 hướng (0,25 độ)
import sys, datetime as dt; from kho import *
D=Kho(WB+'era5_daily/1959-2023_01_10-full_37-1h-0p25deg-chunk-1-s2s.zarr'); H0=dt.date(1959,1,1); lat=D.truc('latitude'); lon=D.truc('longitude')
V={'bac':((20.25,21.25),(105.5,106.5)),'vinh':((18.5,21),(106.75,108.5)),'bactrung':((17.25,18.5),(105.75,106.5)),'bienqt':((15,17),(108.75,110)),'nambien':((11,14),(109.75,111)),'nambo':((9.5,11.25),(105.25,107)),'khoinam':((7.5,9.5),(105,108))}
B={k:(np.where((lat>=a[0])&(lat<=a[1]))[0],np.where((lon>=o[0])&(lon<=o[1]))[0]) for k,(a,o) in V.items()}
r,m=int(sys.argv[1]),int(sys.argv[2])
ng=[(dt.date(1991,1,1)+dt.timedelta(i)) for i in range(10958)][r::m]
def lam(d):
    i=(d-H0).days; o=[]
    for t in ('10m_u_component_of_wind','10m_v_component_of_wind'):
        a=D.khoi(t,i)[0]; o.append([a[J[0]:J[-1]+1,I[0]:I[-1]+1].mean() for J,I in B.values()])
    return o
with ThreadPoolExecutor(8) as ex: x=np.array(list(ex.map(lam,ng)),'f4')
np.savez(f'vn12_{r}.npz',x=x,th=np.array([d.month for d in ng]),k=list(V))
