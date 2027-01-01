import numpy as np
from kho import *
d=np.load('thang15.npz'); lat=d['lat']; lon=d['lon']; n=d['n']; lsm=d['lsm']; w=n/n.sum()
K6=Kho(WB+'era5/1959-2022-6h-240x121_equiangular_with_poles_conservative.zarr'); h=K6.khoi('geopotential_at_surface'); h=(h if h.ndim==2 else h.mean(0))/9.81
print('hình',h.shape,h.max())
R=6.371e6; Om=7.292e-5; f=2*Om*np.sin(np.radians(lat))
def goc(u,v,p):
    dy=np.radians(1.5)*R; px=(np.roll(p,-1,0)-np.roll(p,1,0))/(2*dy*np.cos(np.radians(lat))+1e-9); py=np.gradient(p,dy,axis=1)
    ug=-py/(1.2*f); vg=px/(1.2*f)                       # gió địa chuyển
    a=np.degrees(np.arctan2(ug*v-vg*u, ug*u+vg*v))*np.sign(lat)  # >0: lệch về phía áp thấp
    return a, np.hypot(ug,vg), np.hypot(u,v)
for t,W in (('nam',w),('T1',np.eye(12)[0]),('T7',np.eye(12)[6])):
    u,v,p=[np.tensordot(W,d[k],1) for k in 'uvp']; a,G,S=goc(u,v,p)
    for nm,M in (('biển',lsm<0.02),('đất <500 m',(lsm>0.98)&(h<500))):
        r=[]
        for lo,hi in ((10,25),(25,35),(35,60),(-25,-10),(-35,-25),(-60,-35)):
            m=M&(lat>=lo)&(lat<=hi)&(S>1.5)&(G>2); c=np.cos(np.radians(np.broadcast_to(lat,m.shape)))[m]
            if m.sum()<20: r.append(f'{lo}..{hi}: ít điểm'); continue
            x=a[m]; tb=np.degrees(np.arctan2((np.sin(np.radians(x))*c).sum(),(np.cos(np.radians(x))*c).sum())); q=np.percentile(x,[25,50,75]); r.append(f'{lo}..{hi}: tb {tb:.0f}°, trung vị {q[1]:.0f} ({q[0]:.0f}–{q[2]:.0f}), V/Vg={np.median(S[m]/G[m]):.2f}, n={m.sum()}')
        print(t,nm,'|',' | '.join(r))
