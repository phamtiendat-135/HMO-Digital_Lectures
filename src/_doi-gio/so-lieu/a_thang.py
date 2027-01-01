# Trung bình từng tháng 1991-2020, ERA5 trung bình ngày, lưới 1,5 độ
import sys, datetime as dt; from kho import *
K=Kho(WB+'era5_daily/1959-2023_01_10-1h-240x121_equiangular_with_poles_conservative.zarr')
H0=dt.date(1959,1,1); N=48
mo=np.array([ (H0+dt.timedelta(int(i))).month if 1991<=(H0+dt.timedelta(int(i))).year<=2020 else 0 for i in range(23386+N)])
c0=(dt.date(1991,1,1)-H0).days//N; c1=(dt.date(2020,12,31)-H0).days//N
def gom(f):
    o={}
    for th in range(1,13): o[th]=f(th)
    return o
def mot(c):
    u,v,p,r=[K.khoi(t,c).astype('f8') for t in ('10m_u_component_of_wind','10m_v_component_of_wind','mean_sea_level_pressure','total_precipitation_24hr')]
    m=mo[c*N:c*N+N]; S=np.zeros((13,5,240,121)); n=np.zeros(13)
    for th in range(1,13):
        k=m==th
        if k.any(): S[th]=[u[k].sum(0),v[k].sum(0),p[k].sum(0),r[k].sum(0),np.hypot(u[k],v[k]).sum(0)]; n[th]=k.sum()
    return S,n
def tang(c):
    m=mo[c*N:c*N+N]; Z=np.zeros((2,13,13,121)); 
    for j,t in enumerate(('v_component_of_wind','u_component_of_wind')):
        a=K.khoi(t,c).mean(2,dtype='f8')  # trung bình vĩ hướng [ngày, mực, vĩ]
        for th in range(1,13):
            k=m==th
            if k.any(): Z[j,th]=a[k].sum(0)
    return Z
with ThreadPoolExecutor(12) as ex: R=list(ex.map(mot,range(c0,c1+1)))
S=sum(r[0] for r in R); n=sum(r[1] for r in R); print(n)
np.savez('thang15.npz',u=S[1:,0]/n[1:,None,None],v=S[1:,1]/n[1:,None,None],p=S[1:,2]/n[1:,None,None],r=S[1:,3]/n[1:,None,None],s=S[1:,4]/n[1:,None,None],n=n[1:],lat=K.truc('latitude'),lon=K.truc('longitude'),lsm=Kho(WB+'era5/1959-2022-6h-240x121_equiangular_with_poles_conservative.zarr').khoi('land_sea_mask'))
print('xong mặt',flush=True)
with ThreadPoolExecutor(5) as ex: T=list(ex.map(tang,range(c0,c1+1)))
Z=sum(T); np.savez('tang15.npz',v=Z[0,1:]/n[1:,None,None],u=Z[1,1:]/n[1:,None,None],lev=K.truc('level'),lat=K.truc('latitude'),n=n[1:])
print('xong tầng')
