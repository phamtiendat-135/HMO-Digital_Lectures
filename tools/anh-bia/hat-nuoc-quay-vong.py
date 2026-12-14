# Ảnh bìa "Hạt nước quay vòng": sóng nước sâu tuyến tính.
# Đường kính quỹ đạo ở mặt = độ cao sóng H; bán kính giảm theo e^(-kz); ~0 ở z = L/2.
import math
from PIL import Image, ImageDraw, ImageFilter, ImageChops
S = 2                       # vẽ gấp đôi rồi thu nhỏ cho mịn
W, Hh = 800*S, 600*S
L = 560*S                   # bước sóng (px)
H = 68*S                    # độ cao sóng, H/L = 0.12 (dưới giới hạn vỡ ~1/7)
a = H/2
k = 2*math.pi/L
y0 = 165*S                  # mực nước trung bình
x_col = 400*S               # cột quỹ đạo
x_crest = x_col - L/8       # đỉnh sóng lệch trái 1/8 bước sóng -> pha tại cột = pi/4
theta = k*(x_col - x_crest)
eta = lambda x: a*math.cos(k*(x - x_crest))   # cao độ mặt nước (dương = lên)

def lerp(c1, c2, t): return tuple(int(c1[i] + (c2[i]-c1[i])*t) for i in range(3))
INK=(15,30,58); NAVY=(10,46,92); OCEAN=(27,78,143); SKY=(96,192,240); ORANGE=(240,120,0)

# Nền: trời tối phía trên mặt nước, nước xanh đậm dần theo độ sâu, viền tối.
nen = Image.new('RGB', (W, Hh))
d = ImageDraw.Draw(nen)
for y in range(Hh):
    d.line([(0, y), (W, y)], fill=lerp(INK, NAVY, min(1, y/(y0*1.2))))
nuoc = Image.new('RGB', (W, Hh))
dn = ImageDraw.Draw(nuoc)
for y in range(Hh):
    t = max(0, (y - y0)/(Hh - y0))
    dn.line([(0, y), (W, y)], fill=lerp(lerp(OCEAN, SKY, 0.12), NAVY, t**0.8))
mask = Image.new('L', (W, Hh), 0)
dm = ImageDraw.Draw(mask)
mat = [(x, y0 - eta(x)) for x in range(0, W+1, 2)]
dm.polygon(mat + [(W, Hh), (0, Hh)], fill=255)
nen.paste(nuoc, (0, 0), mask)
# vignette
vg = Image.new('L', (W, Hh), 0); dv = ImageDraw.Draw(vg)
for i in range(60):
    t = i/60
    dv.ellipse([-W*0.25 + t*W*0.3, -Hh*0.35 + t*Hh*0.3, W*1.25 - t*W*0.3, Hh*1.35 - t*Hh*0.3], fill=int(255*t))
vg = vg.filter(ImageFilter.GaussianBlur(40*S))
nen = Image.composite(nen, Image.new('RGB', (W, Hh), INK), vg)

def phat_sang(lop_ve, ban_kinh, cuong_do=1.0):
    mo = lop_ve.filter(ImageFilter.GaussianBlur(ban_kinh))
    if cuong_do != 1.0:
        mo = Image.eval(mo, lambda v: min(255, int(v*cuong_do)))
    return mo

def cong(nen, lop):
    return ImageChops.add(nen, lop)

# Lớp đường mặt nước
lop = Image.new('RGB', (W, Hh), (0, 0, 0)); dl = ImageDraw.Draw(lop)
dl.line(mat, fill=SKY, width=4*S, joint='curve')
# viền cam nhẹ ở đỉnh sóng bên phải
x_c2 = x_crest + 2*L
for x in range(int(x_c2 - 70*S), int(x_c2 + 90*S), 2):
    if 0 <= x <= W:
        t = 1 - abs(x - (x_c2 + 10*S))/(85*S)
        if t > 0:
            dl.line([(x, y0 - eta(x)), (x+2, y0 - eta(x+2))], fill=lerp(SKY, ORANGE, min(1, t*1.2)), width=4*S)
nen = cong(nen, phat_sang(lop, 14*S, 1.4))
nen = cong(nen, phat_sang(lop, 4*S, 1.2))
nen = cong(nen, lop)

# Quỹ đạo theo độ sâu: tâm ở z, bán kính a*e^(-kz)
do_sau = [0, 45*S, 95*S, 150*S, 215*S]
lop_q = Image.new('RGB', (W, Hh), (0, 0, 0)); dq = ImageDraw.Draw(lop_q)
lop_h = Image.new('RGB', (W, Hh), (0, 0, 0)); dh = ImageDraw.Draw(lop_h)
for z in do_sau:
    r = a*math.exp(-k*z)
    cx, cy = x_col, y0 + z
    dq.ellipse([cx-r, cy-r, cx+r, cy+r], outline=lerp(SKY, (200, 240, 255), 0.3), width=max(2, int(2.2*S)))
    # vị trí hạt: dịch ngang -r sin(theta), dịch đứng +r cos(theta) (lên trên)
    hx, hy = cx - r*math.sin(theta), cy - r*math.cos(theta)
    rr = max(5*S, 7*S*math.exp(-k*z*0.35))
    dh.ellipse([hx-rr, hy-rr, hx+rr, hy+rr], fill=ORANGE)
    dh.ellipse([hx-rr*0.45-rr*0.2, hy-rr*0.45-rr*0.2, hx+rr*0.45-rr*0.2, hy+rr*0.45-rr*0.2], fill=(255, 200, 120))
nen = cong(nen, phat_sang(lop_q, 8*S, 1.3))
nen = cong(nen, lop_q)
nen = cong(nen, phat_sang(lop_h, 10*S, 1.6))
nen = cong(nen, lop_h)

anh = nen.resize((800, 600), Image.LANCZOS)
anh.save(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', '..', 'assets', 'thumb-ai', 'hat-nuoc-quay-vong.webp'), 'WEBP', quality=86, method=6)
for z in do_sau: print('z=%5.1f px  r=%5.2f px  d/H=%.3f' % (z/S, a*math.exp(-k*z)/S, 2*a*math.exp(-k*z)/H))
print('H/L=%.3f, e^(-pi)=%.3f' % (H/L, math.exp(-math.pi)))
