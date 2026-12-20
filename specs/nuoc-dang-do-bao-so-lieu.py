# Số liệu animation Nước dâng do bão (bản nháp, chờ đối chiếu bài giảng)
import math
RHO=1025.0; G=9.81; RHOA=1.2; CD=2.5e-3
def tau(U): return RHOA*CD*U*U
def ib(dp_hpa): return dp_hpa*100/(RHO*G)
def profile(kind, x):  # x = km from coast (0 = coast)
    if kind=='rong':   # thềm rộng, nông: 200 km, 5 -> 60 m
        return 5+55*min(x,200)/200 if x<=200 else 60+(x-200)*20
    if kind=='hep':    # thềm hẹp, dốc: 40 km, 5 -> 150 m, rồi sườn dốc tới 1000 m ở 60 km
        if x<=40: return 5+145*x/40
        if x<=60: return 150+850*(x-40)/20
        return 1000.0
def setup(U, kind, Lkm=200, n=20000):
    t=tau(U); eta=0.0; dx=Lkm*1000/n
    for i in range(n):  # từ khơi (x=L) vào bờ (x=0)
        x=Lkm-(i+0.5)*Lkm/n
        h=profile(kind,x)
        eta+= t/(RHO*G*(h+eta))*dx
    return eta
print(f"IB: {ib(1)*100:.2f} cm/hPa")
for pc in (1000,980,960,950,940,920,900):
    print(f"pc={pc}: dp={1010-pc} hPa -> {ib(1010-pc):.2f} m")
for U in (10,20,25,30,40,50):
    print(f"U={U}: tau={tau(U):.2f} N/m2  rong={setup(U,'rong'):.2f} m  hep={setup(U,'hep'):.2f} m  sau1000m(200km)={tau(U)*200e3/(RHO*G*1000):.3f} m")
