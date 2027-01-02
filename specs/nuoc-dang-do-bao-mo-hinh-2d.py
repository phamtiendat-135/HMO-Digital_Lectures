# Thử mô hình nước nông tuyến tính 2 chiều: bão đi về phía tây vào bờ thẳng bắc-nam
import numpy as np, math
g=9.81; rho=1025; rhoa=1.2; Cd=2.5e-3; f=2*7.2921e-5*math.sin(math.radians(18))
dx=10e3; nx,ny=60,80   # x: 0 = bờ (tây), tăng ra khơi; y: nam->bắc
x=(np.arange(nx)+0.5)*dx; y=(np.arange(ny)+0.5)*dx
X,Y=np.meshgrid(x,y)   # [ny,nx]
xkm=X/1e3
H=np.where(xkm<=200, 5+55*xkm/200, np.minimum(60+(xkm-200)*20,1000.0))
pinf=1010e2; pc=950e2; dp=pinf-pc; Rm=40e3; B=1.5
vs=5.0  # tốc độ bão m/s, đi về phía tây
x0=550e3; y0=ny*dx/2; T=2*86400
def storm(t):
    xc=x0-vs*t; yc=y0
    dxs=X-xc; dys=Y-yc; r=np.sqrt(dxs**2+dys**2)+1.0
    p=pinf-dp+dp*np.exp(-(Rm/r)**B)
    # gió gradient (Holland) gần đúng
    Vg=np.sqrt(B*dp/rhoa*(Rm/r)**B*np.exp(-(Rm/r)**B)+(r*f/2)**2)-r*f/2
    V=0.8*Vg
    th=np.arctan2(dys,dxs)
    a=math.radians(20)  # góc thổi vào tâm
    # tiếp tuyến ngược kim đồng hồ: (-sin, cos); cộng hướng vào tâm
    u=V*(-np.sin(th)*math.cos(a)-np.cos(th)*math.sin(a))
    v=V*(np.cos(th)*math.cos(a)-np.sin(th)*math.sin(a))
    u+= -vs*0.5*np.exp(-r/(4*Rm))  # cộng tốc độ di chuyển (về tây)
    W=np.sqrt(u*u+v*v)
    return p,u,v,W,xc
eta=np.zeros((ny,nx)); U=np.zeros((ny,nx+1)); Vv=np.zeros((ny+1,nx))  # transport
dt=50.0; nst=int(T/dt); rb=2.5e-3
Hu=np.zeros((ny,nx+1)); Hu[:,1:-1]=0.5*(H[:,1:]+H[:,:-1]); Hu[:,-1]=H[:,-1]
Hv=np.zeros((ny+1,nx)); Hv[1:-1,:]=0.5*(H[1:,:]+H[:-1,:]); Hv[0]=H[0]; Hv[-1]=H[-1]
coast=[]; peak=np.zeros(ny); peakib=None
for n in range(nst):
    t=n*dt; p,uw,vw,W,xc=storm(t)
    tx=rhoa*Cd*W*uw; ty=rhoa*Cd*W*vw
    ib=(pinf-p)/(rho*g)
    # biên mở: eta = IB
    eta[:,-1]=ib[:,-1]; eta[0,:]=ib[0,:]; eta[-1,:]=ib[-1,:]
    # u (mặt x), coast u=0 at index 0
    Vatu=np.zeros_like(U); vc=0.25*(Vv[:-1,:]+Vv[1:,:]); Vatu[:,1:-1]=0.5*(vc[:,1:]+vc[:,:-1])
    detadx=(eta[:,1:]-eta[:,:-1])/dx; dpdx=(p[:,1:]-p[:,:-1])/dx
    txu=0.5*(tx[:,1:]+tx[:,:-1])
    Uin=U[:,1:-1]; Hi=Hu[:,1:-1]
    U[:,1:-1]=(Uin+dt*(f*Vatu[:,1:-1]-g*Hi*detadx-Hi*dpdx/rho+txu/rho))/(1+dt*rb*np.abs(Uin)/Hi**2+dt*1e-5)
    Uatv=np.zeros_like(Vv); uc=0.5*(U[:,:-1]+U[:,1:]); Uatv[1:-1,:]=0.5*(uc[1:,:]+uc[:-1,:])
    detady=(eta[1:,:]-eta[:-1,:])/dx; dpdy=(p[1:,:]-p[:-1,:])/dx; tyv=0.5*(ty[1:,:]+ty[:-1,:])
    Vin=Vv[1:-1,:]; Hj=Hv[1:-1,:]
    Vv[1:-1,:]=(Vin+dt*(-f*Uatv[1:-1,:]-g*Hj*detady-Hj*dpdy/rho+tyv/rho))/(1+dt*rb*np.abs(Vin)/Hj**2+dt*1e-5)
    eta[1:-1,:-1]-=dt*((U[1:-1,1:nx]-U[1:-1,:nx-1])/dx+(Vv[2:-1,:-1]-Vv[1:-2,:-1])/dx)
    if n%int(3600/dt)==0:
        coast.append(eta[:,0].copy())
    peak=np.maximum(peak,eta[:,0])
ykm=(y-y0)/1e3
print("max eta coast",peak.max().round(2),"at y km",ykm[peak.argmax()].round(0))
print("min coast over time", min(c.min() for c in coast).round(2))
for yy in (-150,-80,-40,0,40,80,150):
    i=np.argmin(abs(ykm-yy)); print(yy, peak[i].round(2))
np.save('/tmp/nuoc-dang-bo.npy',np.array(coast))

# ---- Ghi dữ liệu cho cảnh 7: src/nuoc-dang-do-bao/mo-hinh-2d.js ----
# Chạy lại toàn bộ, lưu trường mực nước mỗi 2 giờ trên lưới 20 km (vùng dọc bờ ±300 km quanh đường đi bão)
# và mực nước sát bờ mỗi giờ trên lưới 10 km. Mã hóa int8, bước 5 cm.
import base64, os, sys
def chay_luu():
    eta=np.zeros((ny,nx)); U=np.zeros((ny,nx+1)); Vv=np.zeros((ny+1,nx))
    j0=int(round((y0-300e3)/dx)); j1=j0+60
    khung=[]; bo=[]
    for n in range(nst+1):
        t=n*dt
        if n%int(7200/dt)==0:
            e=eta[j0:j1,:].reshape(30,2,30,2).mean(axis=(1,3)); khung.append(e.copy())
        if n%int(3600/dt)==0: bo.append(eta[j0:j1,0].copy())
        if n==nst: break
        p,uw,vw,W,xc=storm(t)
        tx=rhoa*Cd*W*uw; ty=rhoa*Cd*W*vw; ib=(pinf-p)/(rho*g)
        eta[:,-1]=ib[:,-1]; eta[0,:]=ib[0,:]; eta[-1,:]=ib[-1,:]
        Vatu=np.zeros_like(U); vc=0.25*(Vv[:-1,:]+Vv[1:,:]); Vatu[:,1:-1]=0.5*(vc[:,1:]+vc[:,:-1])
        detadx=(eta[:,1:]-eta[:,:-1])/dx; dpdx=(p[:,1:]-p[:,:-1])/dx; txu=0.5*(tx[:,1:]+tx[:,:-1])
        Uin=U[:,1:-1]; Hi=Hu[:,1:-1]
        U[:,1:-1]=(Uin+dt*(f*Vatu[:,1:-1]-g*Hi*detadx-Hi*dpdx/rho+txu/rho))/(1+dt*rb*np.abs(Uin)/Hi**2+dt*1e-5)
        Uatv=np.zeros_like(Vv); uc=0.5*(U[:,:-1]+U[:,1:]); Uatv[1:-1,:]=0.5*(uc[1:,:]+uc[:-1,:])
        detady=(eta[1:,:]-eta[:-1,:])/dx; dpdy=(p[1:,:]-p[:-1,:])/dx; tyv=0.5*(ty[1:,:]+ty[:-1,:])
        Vin=Vv[1:-1,:]; Hj=Hv[1:-1,:]
        Vv[1:-1,:]=(Vin+dt*(-f*Uatv[1:-1,:]-g*Hj*detady-Hj*dpdy/rho+tyv/rho))/(1+dt*rb*np.abs(Vin)/Hj**2+dt*1e-5)
        eta[1:-1,:-1]-=dt*((U[1:-1,1:nx]-U[1:-1,:nx-1])/dx+(Vv[2:-1,:-1]-Vv[1:-2,:-1])/dx)
    q=lambda a: np.clip(np.round(np.array(a)/0.05),-127,127).astype(np.int8)
    K=q(khung); B=q(bo)
    ra=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','nuoc-dang-do-bao','mo-hinh-2d.js')
    with open(ra,'w') as fh:
        fh.write('// Sinh bởi specs/nuoc-dang-do-bao-mo-hinh-2d.py. Không sửa tay.\n')
        fh.write('// Mô hình nước nông tuyến tính hai chiều (minh họa): bờ thẳng ở x = 0, bão 950 hPa đi về phía tây 5 m/s, f ở 18°B.\n')
        fh.write('// KHUNG: %d khung mỗi 2 giờ (0–48 h), mỗi khung 30 × 30 ô 20 km (hàng = dọc bờ từ nam lên bắc, cột = từ bờ ra khơi), int8 × 0,05 m.\n' % len(K))
        fh.write('// BO: %d giờ (0–48 h), 60 điểm sát bờ cách 10 km (nam → bắc), int8 × 0,05 m. Đường đi bão: y = 0 ở giữa.\n' % len(B))
        fh.write("export const MH = { buocM: 0.05, oKm: 20, nKhung: %d, gioKhung: 2, khung: '%s', nBo: %d, bo: '%s', x0Km: 550, vKmH: 18, rMaxKm: 40, pc: 950, pInf: 1010 };\n" % (len(K), base64.b64encode(K.tobytes()).decode(), len(B), base64.b64encode(B.tobytes()).decode()))
    print('đã ghi', ra, os.path.getsize(ra), 'byte; đỉnh sát bờ', float(np.max(bo)), 'đáy', float(np.min(bo)))
if '--ghi' in sys.argv: chay_luu()
