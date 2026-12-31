import numpy as np
d=np.load('d025.npz'); lat=d['lat']; lon=d['lon']
def tb(k,la,lo):
    J=(lat>=la[0])&(lat<=la[1]); I=(lon>=lo[0])&(lon<=lo[1]); return float(d[k][np.ix_(J,I)].mean())
H=['B','BĐB','ĐB','ĐĐB','Đ','ĐĐN','ĐN','NĐN','N','NTN','TN','TTN','T','TTB','TB','BTB']
V={'Đồng bằng Bắc Bộ (đất)':((20.25,21.25),(105.5,106.5)),'Vịnh Bắc Bộ':((18.5,21),(106.75,108.5)),'Bắc Trung Bộ, ven biển Hà Tĩnh–Quảng Bình (đất)':((17.25,18.5),(105.75,106.5)),
'Vùng biển Quảng Trị–Quảng Ngãi':((15,17),(108.75,110)),'Trung Trung Bộ (đất)':((15,16.25),(107.75,108.5)),'Vùng biển Nam Trung Bộ':((11,14),(109.75,111)),'Nam Bộ (đất)':((9.5,11.25),(105.25,107)),'Biển ngoài khơi Nam Bộ':((7.5,9.5),(105,108)),'Biển Đông giữa 10-15N':((10,15),(111,117)),'Xích đạo 105-110E':((-1,1),(105,110)),'Java 5-8S,105-115E':((-9,-6.5),(105,115))}
for t in (1,7):
    print('Tháng',t)
    for k,(la,lo) in V.items():
        u,v,s=tb(f'u{t}',la,lo),tb(f'v{t}',la,lo),tb(f's{t}',la,lo); g=np.degrees(np.arctan2(-u,-v))%360
        print(f'  {k}: hướng {g:.0f}° ({H[int((g+11.25)//22.5)%16]}), vectơ tb {np.hypot(u,v):.1f} m/s, tốc độ tb ngày {s:.1f}, ổn định {np.hypot(u,v)/s*100:.0f}%')
# đường dòng lùi từ ba nơi trên trường gió 10 m trung bình tháng 7
def itp(k,x,y):
    x%=360; i=x/0.25; j=(90-y)/0.25; i0=int(i); j0=int(j); a=i-i0; b=j-j0; F=d[k]
    return (F[j0,i0]*(1-a)*(1-b)+F[j0,(i0+1)%1440]*a*(1-b)+F[j0+1,i0]*(1-a)*b+F[j0+1,(i0+1)%1440]*a*b)
def lui(x,y,t,ngay,sg=-1):
    P=[(x,y)]; dt=3600.
    for n in range(int(ngay*24)):
        u,v=itp(f'u{t}',x,y),itp(f'v{t}',x,y); xm=x+sg*u*dt/2/(111320*np.cos(np.radians(y))); ym=y+sg*v*dt/2/110540
        u,v=itp(f'u{t}',xm,ym),itp(f'v{t}',xm,ym); x+=sg*u*dt/(111320*np.cos(np.radians(ym))); y+=sg*v*dt/110540; P.append((x,y))
    return P
for t,ds in ((7,(('TP.HCM',106.7,10.6),('Đà Nẵng ngoài khơi',108.8,16.2),('Hà Nội',105.8,20.9),('Vịnh Bắc Bộ',107.8,20))),(1,(('TP.HCM',107.5,10.2),('Hà Nội',105.8,20.9)))):
    for nm,x,y in ds:
        P=lui(x,y,t,24); print('lùi',t,nm,[f'{P[k][0]%360:.0f},{P[k][1]:.0f}' for k in range(0,len(P),48)])
