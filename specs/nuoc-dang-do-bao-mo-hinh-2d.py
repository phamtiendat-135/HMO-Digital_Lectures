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
