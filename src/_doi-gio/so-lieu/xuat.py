# Đóng gói số liệu cho bài Các đới gió: ERA5 1991-2020 và đường bờ Natural Earth 1:10 triệu -> src/_doi-gio/dl-*.js
import numpy as np, json, base64, sys
import os; RA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
b64=lambda a: base64.b64encode(a.tobytes()).decode()
def q8(a,buoc,ten):
    x=np.rint(a/buoc); vuot=(np.abs(x)>127).mean(); 
    if vuot: print(f'  {ten}: {vuot*100:.2f}% điểm vượt int8, cắt ở ±{127*buoc}')
    return np.clip(x,-127,127).astype('i1')
def ghi(tep,dau,**o):
    s=''.join('// '+l+'\n' for l in dau)+''.join(f'export const {k}={json.dumps(v,ensure_ascii=False,separators=(",",":")) if not isinstance(v,str) else chr(39)+v+chr(39)};\n' for k,v in o.items())
    open(RA+tep,'w').write(s); print(tep,round(len(s)/1024,1),'KB')
CHUNG=['Tạo bằng src/_doi-gio/so-lieu/xuat.py, không sửa tay. Nguồn: ERA5, trung bình 1991-2020 (WeatherBench 2, Google Cloud).']
# ---------- đường bờ ----------
def cat(P,x0,y0,x1,y1):
    for ax,gh,dau in ((0,x0,1),(0,x1,-1),(1,y0,1),(1,y1,-1)):
        Q=[]; n=len(P)
        for i in range(n):
            a,b=P[i-1],P[i]; ia,ib=dau*(a[ax]-gh)>=0,dau*(b[ax]-gh)>=0
            if ia!=ib:
                u=(gh-a[ax])/(b[ax]-a[ax]); Q.append((a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])))
            if ib: Q.append(b)
        P=Q
        if len(P)<3: return []
    return P
def dp(P,tol):
    P=np.array(P); giu=np.zeros(len(P),bool); giu[0]=giu[-1]=True; ng=[(0,len(P)-1)]
    while ng:
        i,j=ng.pop()
        if j-i<2: continue
        a,b=P[i],P[j]; d=b-a; L=np.hypot(*d); q=P[i+1:j]-a
        h=np.abs(d[0]*q[:,1]-d[1]*q[:,0])/L if L>1e-9 else np.hypot(q[:,0],q[:,1])
        k=int(h.argmax())
        if h[k]>tol: giu[i+1+k]=True; ng+=[(i,i+1+k),(i+1+k,j)]
    return P[giu]
def dt(P): P=np.asarray(P); x,y=P[:,0],P[:,1]; return abs(np.dot(x,np.roll(y,1))-np.dot(y,np.roll(x,1)))/2
G=json.load(open('ne10.json')); I=json.load(open('neisl.json')); VONG=[]
for f in G['features']+I['features']:
    g=f['geometry']
    for pg in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']): VONG.append([tuple(p[:2]) for p in pg[0]]); 
    # hồ, biển kín (vòng trong) lấy riêng: chỉ biển Caspi đủ lớn
HO=[[tuple(p[:2]) for p in r] for f in G['features'] for pg in ([f['geometry']['coordinates']] if f['geometry']['type']=='Polygon' else f['geometry']['coordinates']) for r in pg[1:]]
def bo(hop,tol,nho,dv):
    ra=[]; diem=0
    for loai,DS in ((0,VONG),(1,HO)):
        for v in DS:
            xs=[p[0] for p in v]; ys=[p[1] for p in v]
            for dx in (0,360):
                if max(xs)+dx<hop[0] or min(xs)+dx>hop[2] or max(ys)<hop[1] or min(ys)>hop[3]: continue
                P=cat([(x+dx,y) for x,y in v] if dx else v,*hop)
                if len(P)<4 or dt(P)<nho: continue
                P=np.array(P); k=int(np.hypot(P[:,0]-P[0,0],P[:,1]-P[0,1]).argmax()); Q=np.vstack([dp(P[:k+1],tol)[:-1],dp(np.vstack([P[k:],P[:1]]),tol)[:-1]])
                if len(Q)<3: continue
                q=np.rint(Q/dv).astype(int); q=q[np.r_[True,np.any(np.diff(q,axis=0)!=0,axis=1)]]
                if len(q)>2: ra.append((loai,q)); diem+=len(q)
    # định dạng: [số điểm, loại, x0, y0, dx, dy, ...] int16
    o=[]
    for l,q in ra: o+= [len(q),l,q[0,0],q[0,1]]+np.diff(q,axis=0).ravel().tolist()
    o=np.array(o); assert np.abs(o).max()<32768; m=bytearray() # số nhỏ 1 byte, số lớn: byte -128 rồi int16
    for x in o.tolist():
        if -127<=x<=127: m+=int(x).to_bytes(1,'little',signed=True)
        else: m+=b'\x80'+int(x).to_bytes(2,'little',signed=True)
    print('  vòng',len(ra),'điểm',diem); return base64.b64encode(bytes(m)).decode(),dv
if 'bo' in sys.argv or len(sys.argv)==1:
    BO=['Tạo bằng src/_doi-gio/so-lieu/xuat.py, không sửa tay. Đường bờ Natural Earth 1:10 triệu (phạm vi công cộng), giản lược; mã hóa hiệu, 1 byte mỗi số (−128: hai byte sau là int16).']
    a,dv=bo((-180,-85,180,84),0.16,0.6,0.05); ghi('dl-bo-the-gioi.js',BO,BO_TG=a,DV_TG=dv)
    a,dv=bo((28,-40,170,58),0.05,0.02,0.02); ghi('dl-bo-chau-a.js',BO,BO_CA=a,DV_CA=dv)
    a,dv=bo((85,-3,129,31),0.02,0.003,0.01); ghi('dl-bo-viet-nam.js',BO,BO_VN=a,DV_VN=dv)
# ---------- gió, khí áp toàn cầu: trung bình năm + 2 hài ----------
d=np.load('thang15.npz'); lat=d['lat']; lon=d['lon']; TH=np.arange(12)
if 'tg' in sys.argv or len(sys.argv)==1:
    ch=[np.ones(12)]+[f(2*np.pi*k*TH/12) for k in (1,2) for f in (np.cos,np.sin)]; M=np.array([c/(c@c) for c in ch])
    J=np.arange(2,119,2); Ix=np.arange(0,240,2); print('  lat',lat[J][[0,-1]],len(J))
    def gian(a): # làm trơn 1-2-1 rồi lấy thưa 3 độ
        b=(np.roll(a,1,1)+2*a+np.roll(a,-1,1))/4; e=b.copy(); e[...,1:-1]=(b[...,:-2]+2*b[...,1:-1]+b[...,2:])/4; return e[:,Ix][:,:,J]
    o={}
    for k,s,buoc in (('u',1,.12),('v',1,.12),('p',.01,.35)):
        a=gian(d[k])*s - (1012 if k=='p' else 0); h=np.tensordot(M,a,1); ph=np.tensordot(np.array(ch).T,h,1)
        e=ph-a; print('  ',k,'sai số 2 hài rms',e.std().round(2),'max',np.abs(e).max().round(1),'| ở 5-25B tháng 7',e[6][:,(lat[J]>=5)&(lat[J]<=25)].std().round(2))
        o[k.upper()+'_TG']=b64(q8(h,buoc,k)); o['B'+k.upper()]=buoc
    ghi('dl-the-gioi.js',CHUNG+['Lưới 3 độ: [5 hệ số (trung bình, cos1, sin1, cos2, sin2)][120 kinh độ từ 0][vĩ độ từ -87], int8; gió m/s, khí áp hPa trừ 1012.'],NY=len(J),LAT0=float(lat[J][0]),**o)
# ---------- trung bình vĩ hướng 12 tháng ----------
if 'vh' in sys.argv or len(sys.argv)==1:
    z={k:d[k].mean(1) for k in 'uvpr'}; print('  mưa đơn vị max',z['r'].max())
    t=np.load('tang15.npz'); print('  tang',t.files,t['u'].shape,t['lev'])
    ghi('dl-vi-huong.js',CHUNG+['Trung bình vĩ hướng: [12 tháng][121 vĩ độ từ -90, bước 1,5]; int16.'],
        U10=b64(np.rint(z['u']*1000).astype('<i2')),V10=b64(np.rint(z['v']*1000).astype('<i2')),P0=b64(np.rint((z['p']/100-1000)*100).astype('<i2')),MUA=b64(np.rint(z['r']*1e6).astype('<i2')))
# ---------- mặt cắt: hàm dòng và gió vĩ hướng theo tháng ----------
if 'cat' in sys.argv or len(sys.argv)==1:
    t=np.load('tang15.npz'); lev=t['lev'].astype(float); nn=t['n']; a,g=6.371e6,9.81
    ph=np.concatenate([[0],(lev[1:]+lev[:-1])/2,[1012]])*100; dpp=np.diff(ph)[:,None]
    def psi(v): v=v-(v*dpp).sum(0)/dpp.sum(0); return 2*np.pi*a*np.cos(np.radians(lat))/g*np.cumsum(v*dpp,0)
    S=np.array([psi(t['v'][m]) for m in range(12)]+[psi(np.tensordot(nn/nn.sum(),t['v'],1))])/1e10
    U=np.concatenate([t['u'],np.tensordot(nn/nn.sum(),t['u'],1)[None]])
    print('  psi cực trị theo tháng',[(round(float(s.max()),1),round(float(s.min()),1)) for s in S]); print('  u200 T1',U[0,4].max().round(1),lat[U[0,4].argmax()],'nam',U[12,3].max().round(1))
    ghi('dl-mat-cat.js',CHUNG+['[12 tháng rồi cả năm][13 mực][61 vĩ độ từ -90, bước 3]; int8. Hàm dòng khối lượng kinh hướng (10^10 kg/s, tại đáy mỗi lớp, dương = quay theo chiều kim đồng hồ khi nhìn với phía bắc bên phải) và gió vĩ hướng (m/s).'],
        MUC_PSI=[0]+[round(x/100,1) for x in ph[1:]],MUC_U=lev.astype(int).tolist(),PSI=b64(q8(S[:,:,::2],.22,'psi')),B_PSI=.22,U_MC=b64(q8(U[:,:,::2],.45,'u')),B_U=.45)
# ---------- châu Á - Úc, tháng 1 và 7 ----------
def tho(F,la0,la1,lo0,lo1,b): # trung bình ô b độ từ lưới 0,25; F[721 từ 90, 1440]
    y=np.arange(la0,la1+1e-6,b); x=np.arange(lo0,lo1+1e-6,b); r=int(b/.25/2); ra=np.empty((len(y),len(x)))
    for j,yy in enumerate(y):
        J=np.arange(int(round((90-yy)*4))-r,int(round((90-yy)*4))+r+1)
        A=F[J].mean(0)
        for i,xx in enumerate(x): ra[j,i]=A[np.arange(int(round(xx*4))-r,int(round(xx*4))+r+1)%1440].mean()
    return ra
if 'vung' in sys.argv or len(sys.argv)==1:
    e=np.load('d025.npz'); H=(-40,56,30,168,1.5)
    A=np.array([tho(e[k],*H) for k in ('u1','v1','u7','v7')]); P=np.array([tho(e[k],*H)/100-1012 for k in ('p1','p7')]); print('  vùng',A.shape,np.abs(A).max().round(1),P.min().round(1),P.max().round(1))
    ghi('dl-chau-a.js',CHUNG+['Tháng 1 và tháng 7, ô 1,5 độ, vĩ độ từ -40, kinh độ từ 30: GIO [u1,v1,u7,v7][65][93] m/s; KA [p1,p7] hPa trừ 1012; int8.'],NY_CA=A.shape[1],NX_CA=A.shape[2],LA_CA=-40,LO_CA=30,GIO_CA=b64(q8(A,.115,'gió')),B_GIO=.115,KA_CA=b64(q8(P,.3,'khí áp')),B_KA=.3)
    H=(-2,30,86,128,.5); A=np.array([tho(e[k],*H) for k in ('u1','v1','u7','v7')])
    ghi('dl-viet-nam.js',CHUNG+['Tháng 1 và tháng 7, ô 0,5 độ, vĩ độ từ -2, kinh độ từ 86: [u1,v1,u7,v7][65][85], m/s, int8.'],NY_VN=65,NX_VN=85,LA_VN=-2,LO_VN=86,GIO_VN=b64(q8(A,.1,'gió VN')),B_GVN=.1)
if 'thang' in sys.argv or len(sys.argv)==1:
    I=np.where((lon>=91.5)&(lon<=123))[0]; J=np.where((lat>=0)&(lat<=28.5))[0]
    x=np.concatenate([np.load(f'vn12_{r}.npz')['x'] for r in range(3)]); th=np.concatenate([np.load(f'vn12_{r}.npz')['th'] for r in range(3)]); k=np.load('vn12_0.npz')['k'].tolist()
    HO={}
    for i,ten in enumerate(k):
        o=[]
        for m in range(1,13):
            w=x[th==m][:,:,i]; h=np.degrees(np.arctan2(-w[:,0],-w[:,1]))%360; f=np.bincount(((h+22.5)//45%8).astype(int),minlength=8)/len(w)*100
            o.append([round(float(w[:,0].mean()),2),round(float(w[:,1].mean()),2)]+[int(round(z)) for z in f])
        HO[ten]=o; print('  ',ten,[f'{np.degrees(np.arctan2(-q[0],-q[1]))%360:.0f}°/{np.hypot(q[0],q[1]):.1f}' for q in o])
    ghi('dl-thang-vn.js',CHUNG+['GIO_T: 12 tháng [u,v][12][kinh độ từ 91,5][vĩ độ từ 0], ô 1,5 độ, int8.','HOA: từng nơi, 12 tháng [u, v trung bình (m/s), rồi tần suất % của 8 hướng gió THỔI TỪ B, ĐB, Đ, ĐN, N, TN, T, TB], gió 10 m trung bình ngày, 10.958 ngày, lưới 0,25 độ.'],
        NX_T=len(I),NY_T=len(J),LO_T=91.5,LA_T=0,GIO_T=b64(q8(np.array([d['u'][:,I][:,:,J],d['v'][:,I][:,:,J]]),.1,'gió T')),B_GT=.1,HOA=HO)
if 'xd' in sys.argv or len(sys.argv)==1:
    e=np.load('d025.npz'); 
    X={t:np.array([e[f'v{t}'][358:363][:,(np.arange(int(l*4)-5,int(l*4)+6))%1440].mean() for l in np.arange(0,360,3)]) for t in (1,7)}
    for t in (1,7): v=X[t]; L=np.arange(0,360,3); print('  xích đạo T',t,'cực đại',v.max().round(1),L[v.argmax()],'cực tiểu',v.min().round(1),L[v.argmin()],'tb',v.mean().round(2),'phần 39-111Đ của dòng lên bắc',(v[(L>=39)&(L<=111)].clip(0).sum()/v.clip(0).sum()).round(2)); 
    ghi('dl-xich-dao.js',CHUNG+['Thành phần gió 10 m thổi về phía bắc (m/s) dọc xích đạo (0,5°N-0,5°B), từ 0°, bước 3 độ.'],V_XD1=X[1].round(2).tolist(),V_XD7=X[7].round(2).tolist())
# ---------- đường dòng ----------
if 'duong' in sys.argv or len(sys.argv)==1:
    e=np.load('d025.npz')
    def itp(k,x,y):
        i=(x%360)*4; j=(90-y)*4; i0,j0=int(i),int(j); p,q=i-i0,j-j0; F=e[k]; i1=(i0+1)%1440
        return F[j0,i0]*(1-p)*(1-q)+F[j0,i1]*p*(1-q)+F[j0+1,i0]*(1-p)*q+F[j0+1,i1]*p*q
    def di(x,y,t,gio,sg,la=(-90,90)):
        P=[(x,y)]
        for n in range(gio):
            u,v=itp(f'u{t}',x,y),itp(f'v{t}',x,y); d=1800*sg; xm=x+u*d/(111320*np.cos(np.radians(y))); ym=y+v*d/110540
            u,v=itp(f'u{t}',xm,ym),itp(f'v{t}',xm,ym); d=3600*sg; x+=u*d/(111320*np.cos(np.radians(ym))); y+=v*d/110540; P.append((x,y))
            if not la[0]<=y<=la[1]: break
        return np.array(P)
    DD={}
    for ten,x,y,t,gio,la in (('hcm7',106.7,10.8,7,24*32,(-24,90)),('dn7',108.25,16.1,7,24*32,(-24,90)),('hn7',105.85,21.0,7,24*32,(-24,90)),('hn1',105.85,21.0,1,24*30,(-90,52)),('dn1',108.25,16.1,1,24*30,(-90,52)),('hcm1',106.7,10.8,1,24*30,(-90,52)),('tbd1',128.0,9.0,1,24*13,(-90,52))):
        P=di(x,y,t,gio,-1,la)[::-1]; L=dp(P,.04); 
        # giữ thời gian (giờ) theo điểm còn lại
        id_=[int(np.argmin(np.abs(P-q).sum(1))) for q in L]; DD[ten]=[[round(float(a),2),round(float(b),2),i] for (a,b),i in zip(L,id_)]
        print('  ',ten,len(P),'giờ',len(L),'điểm; đầu',P[0].round(1),'xích đạo',[round(float(P[i,0]),1) for i in range(len(P)-1) if P[i,1]<0<=P[i+1,1]], [tuple(P[i].round(0).astype(int)) for i in range(0,len(P),max(1,len(P)//8))])
    P=di(110.5,8.5,1,24*18,1,(-11,90)); L=dp(P,.04); DD['java1']=[[round(float(a),2),round(float(b),2),int(np.argmin(np.abs(P-(a,b)).sum(1)))] for a,b in L]; print('   java1',P[::48].round(0).tolist(),P[-1])
    ghi('dl-duong.js',CHUNG+['Đường dòng trên trường gió 10 m trung bình tháng 7 (đuôi 7) và tháng 1 (đuôi 1), lưới 0,25 độ, dò lùi từ TP.HCM, Đà Nẵng, Hà Nội (tbd1: từ 128°E, 9°N; java1: dò xuôi từ 110,5°E, 8,5°N) rồi đảo lại: [kinh độ, vĩ độ, giờ]. Không phải quỹ đạo của một khối khí có thật.'],DUONG=DD)
# ---------- dải hội tụ nhiệt đới theo kinh độ ----------
if 'itcz' in sys.argv or len(sys.argv)==1:
    J=np.where((lat>=-24)&(lat<=30))[0]; y=lat[J]; L=[]
    for m in range(12):
        r=sum(np.roll(d['r'][m]*1000,k,0) for k in range(-3,4))/7; r=(np.roll(r,1,1)+2*r+np.roll(r,-1,1))/4
        S=np.clip(r[:,J],0,16)/16*3; n=len(J); P=np.abs(y[:,None]-y[None])**2*0.09
        bien=((lon>=165)&(lon<=282))|((lon>=322)&(lon<=351)); S[np.ix_(bien,y<1)]-=4 # Đông Thái Bình Dương, Đại Tây Dương: không theo dải mưa phụ ở Nam bán cầu
        best=None
        for vong in range(2): # hai vòng để khép kín theo kinh độ
            C=S[0].copy() if best is None else S[0]-P[best]*1.0; T=[]
            for i in range(1,240):
                q=C[None]-P; k=q.argmax(1); T.append(k); C=q.max(1)+S[i]
            j=int(C.argmax()); D=[j]
            for k in T[::-1]: j=int(k[j]); D.append(j)
            D=D[::-1]; best=D[-1]
        c=y[np.array(D)]; c=sum(np.roll(c,k) for k in range(-4,5))/9; L.append(c[::4]); print('  ',m+1,c[::20].round(0).astype(int).tolist(),'tb',c.mean().round(1))
    ghi('dl-hoi-tu.js',CHUNG+['Vĩ độ (nhân 4, int8) của dải hội tụ nhiệt đới theo kinh độ, 12 tháng, từ 0°, bước 6 độ: đường nối tốt nhất qua vệt mưa nhiều nhất vùng nhiệt đới.'],HOI_TU=b64(np.rint(np.array(L)*4).astype('i1')))
