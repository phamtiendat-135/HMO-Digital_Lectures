"""Số liệu cho animation dong-trieu (sóng triều tuyến tính, nước nông, đáy phẳng, không ma sát).
Chạy: python3 specs/dong-trieu-so-lieu.py
"""
import math, cmath
g = 9.81
T_M2 = 360 / 28.9841042 * 3600        # chu kỳ M2 (s), từ tốc độ góc 28,9841042 °/h
w = 2 * math.pi / T_M2
print(f"T_M2 = {T_M2/3600:.4f} h = {int(T_M2//3600)} h {round(T_M2%3600/60)} ph")
for h in (5, 10, 20, 50):
    c = math.sqrt(g * h); lam = c * T_M2
    print(f"h={h:>3} m: c={c:5.2f} m/s, lambda={lam/1000:6.1f} km, lambda/4={lam/4000:6.1f} km, u/A={math.sqrt(g/h):.3f} 1/s")
A, h = 1.0, 10.0
c = math.sqrt(g*h); U = A*math.sqrt(g/h)
print(f"Sóng tiến A=1 m, h=10 m: u_max={U:.3f} m/s; biên độ dịch chuyển hạt U/w={U/w/1000:.2f} km; quãng triều (đỉnh-đỉnh)={2*U/w/1000:.1f} km")
print(f"Lệch pha sóng đứng: T/4 = {T_M2/4/3600:.3f} h = {int(T_M2/4//3600)} h {round(T_M2/4%3600/60)} ph")
# sóng đứng, vịnh kín dài lambda/4, biên độ ở đầu vịnh A=1 m
print(f"Sóng đứng: ở nút u_max = A*sqrt(g/h) = {U:.3f} m/s (A là biên độ tại bụng)")
# phản xạ một phần, điểm cách bờ phản xạ lambda/8: lệch pha mực nước - dòng chảy = 2*atan(R)
print("R    lệch pha(°)  từ nước lớn tới nước đứng (h:ph)")
for R in (0, 0.25, 0.5, 0.75, 1.0):
    th = math.pi/4
    eta = cmath.exp(1j*th) + R*cmath.exp(-1j*th)
    u = cmath.exp(1j*th) - R*cmath.exp(-1j*th)
    d = math.degrees(cmath.phase(eta) - cmath.phase(u)) % 360
    if d > 180: d -= 360
    # dòng chảy đi trước mực nước một góc |d|; nước đứng đến sau nước lớn (90 - |d|)/360 chu kỳ
    lag = (90 - abs(d)) / 360 * T_M2
    print(f"{R:4.2f} {d:8.1f}  {int(lag//3600)} h {round(lag%3600/60):02d} ph   (2·atan(R) = {math.degrees(2*math.atan(R)):.1f}°)")

# câu hỏi q3: sóng tiến biên độ 0,5 m, sâu 5 m
print(f"q3: u = {0.5*math.sqrt(g/5):.2f} m/s")
# q4: nước lớn 14:00, sóng tiến -> nước đứng sau T/4
m = 14*60 + T_M2/4/60
print(f"q4: {int(m//60)}:{round(m%60):02d}")
# cảnh 7 elip triều (minh họa): trục lớn 0,8 m/s, tỉ số trục nhỏ/trục lớn -0,25 (âm = chiều kim đồng hồ), hướng 30° tính từ Đông
a, eps = 0.8, -0.25
print(f"elip: trục nhỏ = {abs(a*eps):.2f} m/s; elip dịch chuyển: nửa trục lớn {a/w/1000:.2f} km, dài {2*a/w/1000:.1f} km; nửa trục nhỏ {abs(a*eps)/w/1000:.2f} km")
