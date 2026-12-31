import numpy as np
d=np.load('vn.npz'); lat=d['lat']; lon=d['lon']; H8=['B','ĐB','Đ','ĐN','N','TN','T','TB']
V={'Đồng bằng Bắc Bộ':((20.25,21.25),(105.5,106.5)),'Vịnh Bắc Bộ':((18.5,21),(106.75,108.5)),'Bắc Trung Bộ (đất)':((17.25,18.5),(105.75,106.5)),'Biển Quảng Trị–Quảng Ngãi':((15,17),(108.75,110)),'Biển Nam Trung Bộ':((11,14),(109.75,111)),'Nam Bộ (đất)':((9.5,11.25),(105.25,107)),'Biển ngoài khơi Nam Bộ':((7.5,9.5),(105,108))}
tb={}
for t in (1,7):
    print('Tháng',t,'(930 ngày)')
    for k,(la,lo) in V.items():
        J=np.where((lat>=la[0])&(lat<=la[1]))[0]; I=np.where((lon>=lo[0])&(lon<=lo[1]))[0]
        x=d[f't{t}'][:,:,J[0]:J[-1]+1,I[0]:I[-1]+1].mean((2,3)); g=np.degrees(np.arctan2(-x[:,0],-x[:,1]))%360
        s=((g+22.5)//45%8).astype(int); f=np.bincount(s,minlength=8)/len(s)*100; m=x.mean(0); gm=np.degrees(np.arctan2(-m[0],-m[1]))%360; tb[t,k]=gm
        print(f'  {k}: tb {gm:.0f}°, '+', '.join(f'{H8[i]} {f[i]:.0f}%' for i in np.argsort(-f)[:4]))
for k in V: a=abs(tb[1,k]-tb[7,k]); print(k,'góc đổi hướng T1→T7:',round(min(a,360-a)))
