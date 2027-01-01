import numpy as np
d=np.load('thang15.npz'); lat=d['lat']; lon=d['lon']; n=d['n']; lsm=d['lsm']
w=n/n.sum()
def nam(k): return np.tensordot(w,d[k],1)
F={'nam':{k:nam(k) for k in 'uvprs'}}
for m,t in ((0,'T1'),(6,'T7')): F[t]={k:d[k][m] for k in 'uvprs'}
def cat(y,x):  # vĩ độ đổi dấu
    r=[]
    for i in range(len(y)-1):
        if y[i]*y[i+1]<0: r.append(round(float(x[i]-y[i]*(x[i+1]-x[i])/(y[i+1]-y[i])),1))
    return r
def cuc(y,x,lo,hi,s):  # cực trị parabol trong [lo,hi]
    I=np.where((x>=lo)&(x<=hi))[0]; j=I[np.argmax(s*y[I])]
    if j in (0,len(x)-1): return float(x[j]),float(y[j])
    a,b,c=y[j-1],y[j],y[j+1]; dl=0.5*(a-c)/(a-2*b+c) if a-2*b+c else 0
    return round(float(x[j]+dl*(x[1]-x[0])),1),float(b-0.25*(a-c)*dl)
for t,f in F.items():
    print('=====',t)
    for ten,mask in (('toàn cầu',np.ones_like(lsm,bool)),('biển',lsm<0.1)):
        z={}
        for k in 'uvprs':
            a=np.where(mask,f[k],np.nan); cnt=mask.sum(0); 
            with np.errstate(all='ignore'): z[k]=np.where(cnt>=12,np.nanmean(a,0),np.nan)
        print(' --',ten); 
        print('  u10 đổi dấu:',cat(z['u'],lat)); print('  v10 đổi dấu:',[x for x in cat(z['v'],lat) if abs(x)<80])
        P=z['p']/100; q=np.nan_to_num(P,nan=1013)
        for nm,lo,hi,s in (('cao cận nhiệt B',15,50,1),('cao cận nhiệt N',-50,-15,1),('thấp xích đạo',-25,25,-1),('thấp cận cực B',45,80,-1),('thấp cận cực N',-78,-45,-1)):
            x,y=cuc(q,lat,lo,hi,s); print(f'  {nm}: {x}°, {y:.1f} hPa')
        print('  mưa cực đại:',cuc(np.nan_to_num(z['r']),lat,-30,30,1)[0])
        for nm,lo,hi in (('Đông cực B',65,90),('Tây ôn đới B',35,60),('Tín phong B',5,25),('Tín phong N',-25,-5),('Tây ôn đới N',-60,-35),('Đông cực N',-90,-65)):
            I=(lat>=lo)&(lat<=hi); c=np.cos(np.radians(lat[I])); M=mask[:,I]; ww=M*c
            U=(f['u'][:,I]*ww).sum()/ww.sum(); V=(f['v'][:,I]*ww).sum()/ww.sum(); S=(f['s'][:,I]*ww).sum()/ww.sum()
            print(f'  {nm} {lo}..{hi}: |V tb|={np.hypot(U,V):.1f} m/s, hướng từ {np.degrees(np.arctan2(-U,-V))%360:.0f}°, tốc độ tb ngày={S:.1f}, độ ổn định vectơ cục bộ={(np.hypot(f["u"],f["v"])[:,I]*ww).sum()/(f["s"][:,I]*ww).sum()*100:.0f}%')
        if ten=='toàn cầu':
            for nm,lo,hi,s in (('u max B',30,70,1),('u max N',-70,-30,1),('u min B',5,30,-1),('u min N',-30,-5,-1)):
                print('  ',nm,cuc(z['u'],lat,lo,hi,s))
