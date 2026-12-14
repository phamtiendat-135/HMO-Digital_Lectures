# Ảnh bìa "Hiệu ứng Coriolis": Trái Đất nhìn từ trên cực Bắc, quay ngược chiều kim đồng hồ.
# Vật ném từ cực đi thẳng trong hệ quán tính (vệt xanh nhạt); trong hệ quay cùng Trái Đất,
# đường đi là r = v t, góc = goc0 - Omega t, nên cong về bên phải hướng chuyển động (vệt cam).
import math, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops
S = 2
W, Hh = 800*S, 600*S
INK=(15,30,58); NAVY=(10,46,92); OCEAN=(27,78,143); SKY=(96,192,240); ORANGE=(240,120,0)
def lerp(c1, c2, t): return tuple(int(c1[i] + (c2[i]-c1[i])*t) for i in range(3))

cx, cy, R = 400*S, 300*S, 230*S
goc0 = math.radians(-35)          # hướng ném (y ảnh hướng xuống)
QUAY = 1.05                       # góc Trái Đất quay khi vật đi từ cực tới mép (rad)

# Nền tối có vignette
nen = Image.new('RGB', (W, Hh), INK)
dn = ImageDraw.Draw(nen)
for i in range(80):
    t = i/80
    r = (W*0.75)*(1 - t)
    dn.ellipse([cx-r, cy-r*0.85, cx+r, cy+r*0.85], fill=lerp(INK, NAVY, t**1.5))
nen = nen.filter(ImageFilter.GaussianBlur(30*S))

# Đĩa Trái Đất: đại dương xanh, sáng dần về tâm
dia = Image.new('RGB', (W, Hh), (0, 0, 0)); dd = ImageDraw.Draw(dia)
for i in range(120):
    t = i/120
    r = R*(1 - t)
    ox, oy = -0.28*R*t, -0.28*R*t      # tâm sáng lệch lên trái: đĩa trông như quả cầu
    dd.ellipse([cx+ox-r, cy+oy-r, cx+ox+r, cy+oy+r], fill=lerp(lerp(NAVY, OCEAN, 0.55), lerp(OCEAN, SKY, 0.55), t**0.8))
mask = Image.new('L', (W, Hh), 0); ImageDraw.Draw(mask).ellipse([cx-R, cy-R, cx+R, cy+R], fill=255)
nen.paste(dia, (0, 0), mask)

def phat_sang(lop, bk, cd=1.0):
    mo = lop.filter(ImageFilter.GaussianBlur(bk))
    return Image.eval(mo, lambda v: min(255, int(v*cd))) if cd != 1.0 else mo
cong = ImageChops.add

# Vòng vĩ tuyến và kinh tuyến mờ
lop_l = Image.new('RGB', (W, Hh), (0, 0, 0)); dl = ImageDraw.Draw(lop_l)
mo = lerp((0, 0, 0), SKY, 0.16)
for f in (1/3, 2/3):
    r = R*f
    dl.ellipse([cx-r, cy-r, cx+r, cy+r], outline=mo, width=S)
for k in range(8):
    g = k*math.pi/4
    dl.line([(cx, cy), (cx+R*math.cos(g), cy+R*math.sin(g))], fill=mo, width=S)
nen = cong(nen, lop_l)
# viền đĩa sáng
lop_v = Image.new('RGB', (W, Hh), (0, 0, 0)); ImageDraw.Draw(lop_v).ellipse([cx-R, cy-R, cx+R, cy+R], outline=lerp(SKY, (0,0,0), 0.25), width=3*S)
nen = cong(nen, phat_sang(lop_v, 16*S, 1.3)); nen = cong(nen, lop_v)

# Vệt quán tính (thẳng, xanh nhạt, đứt nét)
r_cuoi = R*0.93
lop_t = Image.new('RGB', (W, Hh), (0, 0, 0)); dt = ImageDraw.Draw(lop_t)
n = 14
for i in range(n):
    a, b = i/n, (i+0.55)/n
    dt.line([(cx+r_cuoi*a*math.cos(goc0), cy+r_cuoi*a*math.sin(goc0)),
             (cx+r_cuoi*b*math.cos(goc0), cy+r_cuoi*b*math.sin(goc0))], fill=lerp((0,0,0), (200,235,255), 0.6), width=3*S)
nen = cong(nen, phat_sang(lop_t, 6*S, 1.2)); nen = cong(nen, lop_t)

# Vệt trong hệ quay: góc ảnh tăng theo chiều kim đồng hồ (trục y hướng xuống),
# nên quay ngược chiều kim đồng hồ nhìn từ trên = góc ảnh giảm; vật lệch theo chiều kim đồng hồ = góc ảnh tăng.
diem = []
for i in range(201):
    s = i/200
    r = r_cuoi*s
    g = goc0 + QUAY*s
    diem.append((cx + r*math.cos(g), cy + r*math.sin(g)))
lop_c = Image.new('RGB', (W, Hh), (0, 0, 0)); dc = ImageDraw.Draw(lop_c)
dc.line(diem, fill=ORANGE, width=6*S, joint='curve')
hx, hy = diem[-1]; rr = 13*S
dc.ellipse([hx-rr, hy-rr, hx+rr, hy+rr], fill=ORANGE)
dc.ellipse([hx-rr*0.75, hy-rr*0.75, hx-rr*0.05, hy-rr*0.05], fill=(255, 205, 130))
nen = cong(nen, Image.eval(phat_sang(lop_c, 16*S), lambda v: int(v*0.55)))
mc = lop_c.convert('L').point(lambda v: 255 if v > 10 else 0).filter(ImageFilter.GaussianBlur(S))
nen = Image.composite(lop_c, nen, mc)       # dán màu cam thật, không cộng sáng thành vàng
# điểm cực
lop_p = Image.new('RGB', (W, Hh), (0, 0, 0)); rp = 7*S
ImageDraw.Draw(lop_p).ellipse([cx-rp, cy-rp, cx+rp, cy+rp], fill=(230, 245, 255))
nen = cong(nen, phat_sang(lop_p, 8*S, 1.4)); nen = cong(nen, lop_p)

anh = nen.resize((800, 600), Image.LANCZOS)
anh.save(os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'thumb-ai', 'hieu-ung-coriolis.webp'), 'WEBP', quality=86, method=6)
print('Trai Dat quay %.0f do khi vat tu cuc toi mep' % math.degrees(QUAY))
