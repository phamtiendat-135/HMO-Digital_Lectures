import numpy as np
from kho import *
z=np.load('tang15.npz'); lat=z['lat']; lev=z['lev'].astype(float); n=z['n']; d=np.load('thang15.npz')
K6=Kho(WB+'era5/1959-2022-6h-240x121_equiangular_with_poles_conservative.zarr'); print([k for k in K6.m if 'geopotential_at' in k])
gs=K6.khoi('geopotential_at_surface').mean(0)
a=6.371e6; g=9.81; w=n/n.sum()
def psi(v):  # v[mực,vĩ] trung bình vĩ hướng; tích phân từ đỉnh xuống; hiệu chỉnh cân bằng khối lượng (trừ trung bình cột)
    ph=np.concatenate([[0],(lev[1:]+lev[:-1])/2,[1012]])*100; dp=np.diff(ph)[:,None]
    v=v-(v*dp).sum(0)/dp.sum(0)
    return ph[1:]/100, 2*np.pi*a*np.cos(np.radians(lat))/g*np.cumsum(v*dp,0)
def cat0(y,x,lo,hi):
    return [round(float(x[i]-y[i]*(x[i+1]-x[i])/(y[i+1]-y[i])),1) for i in range(len(y)-1) if y[i]*y[i+1]<0 and lo<=x[i]<=hi]
o={}
for t,W in (('nam',w),('T1',np.eye(12)[0]),('T7',np.eye(12)[6]),('DJF',(n*np.isin(np.arange(12),[11,0,1]))/n[[11,0,1]].sum()),('JJA',(n*np.isin(np.arange(12),[5,6,7]))/n[[5,6,7]].sum())):
    p,s=psi(np.tensordot(W,z['v'],1)); o[t]=s; j=np.argmin(abs(p-550)); s5=s[j]/1e10
    print('==',t,'mực',p[j],'psi=0 tại',cat0(s5,lat,-80,80))
    for nm,lo,hi in (('0-35N',0,35),('35-65N',35,65),('65-90N',63,89),('0-35S',-35,0),('35-65S',-65,-35),('65-90S',-89,-63)):
        I=(lat>=lo)&(lat<=hi); q=s[:,I]/1e10; k=np.unravel_index(np.argmax(abs(q)),q.shape); print(f'   {nm}: cực trị {q[k]:.1f}e10 kg/s ở {lat[I][k[1]]}°, {p[k[0]]:.0f} hPa')
np.savez('psi.npz',lat=lat,p=p,**o)
