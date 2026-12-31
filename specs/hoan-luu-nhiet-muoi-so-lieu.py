# Tính lại mọi số của bài hoan-luu-nhiet-muoi. Chạy: python3 specs/hoan-luu-nhiet-muoi-so-lieu.py  (không cần thư viện ngoài)
# Mật độ: phương trình trạng thái một atm EOS-80, Millero và Poisson (1981), doi:10.1016/0198-0149(81)90122-9.
# sigma0 = rho(S, T, p = 0) - 1000 (kg/m3). Bài giảng tính bằng gsw (TEOS-10); script đối chiếu hai cách.


def sigma(S, t):
    rw = 999.842594 + 6.793952e-2*t - 9.095290e-3*t**2 + 1.001685e-4*t**3 - 1.120083e-6*t**4 + 6.536332e-9*t**5
    A = 8.24493e-1 - 4.0899e-3*t + 7.6438e-5*t**2 - 8.2467e-7*t**3 + 5.3875e-9*t**4
    B = -5.72466e-3 + 1.0227e-4*t - 1.6546e-6*t**2
    return rw + A*S + B*S**1.5 + 4.8314e-4*S*S - 1000


def dong_bang(S):
    # nhiệt độ đóng băng ở mặt biển (UNESCO 1983)
    return -0.0575*S + 1.710523e-3*S**1.5 - 2.154996e-4*S*S


print('1. So với bảng của bài giảng (slide 23, 25)')
for S, t, bg in [(33.2, 29.5, 20.55), (33.2, 2.5, 26.49), (34.6, 29.5, 21.60), (34.6, 2.5, 27.61), (35, -1.8, 28.18), (36, -1.8, 29.00)]:
    s = sigma(S, t); print(f'   S={S:4} T={t:5}: {s:6.3f}  bài giảng {bg}  lệch {s-bg:+.3f}'); assert abs(s-bg) < 0.012

print('2. Ba cách làm nước nặng thêm (slide 24, 25)')
lanh = sigma(34, 19.5) - sigma(34, 29.5); boc = sigma(34.2, 29.5) - sigma(33.2, 29.5); bang = sigma(36, -1.8) - sigma(35, -1.8)
print(f'   lạnh 29,5 -> 19,5 (S=34): {lanh:+.2f} (bài giảng +2,98); bốc hơi thêm 1 độ muối: {boc:+.2f} (+0,75); băng loại muối 35 -> 36: {bang:+.2f} (+0,81)')
print(f'   lạnh 27 độ (S=33,2): {sigma(33.2,2.5)-sigma(33.2,29.5):+.2f} (+5,94); thêm muối 1,4 (29,5 độ): {sigma(34.6,29.5)-sigma(33.2,29.5):+.2f} (+1,05)')

print('3. Phải đủ cả lạnh và mặn (cảnh 4)')
sau = sigma(34.64, 1.79)
print(f'   nước sâu Bắc Thái Bình Dương 1,79 độ, S 34,64 (slide 31): {sau:.2f}')
print(f'   A mặn mà ấm   (29,5; 34,6): {sigma(34.6,29.5):.2f}')
print(f'   B lạnh, ít muối (Bắc TBD, S 32,8) ở 10; 2; -1,8 độ: {sigma(32.8,10):.2f}; {sigma(32.8,2):.2f}; {sigma(32.8,-1.8):.2f}; đóng băng ở {dong_bang(32.8):.2f}')
print(f'   C lạnh và mặn (Bắc ĐTD, S 34,9) ở 10; 2; -1,8 độ: {sigma(34.9,10):.2f}; {sigma(34.9,2):.2f}; {sigma(34.9,-1.8):.2f}; đóng băng ở {dong_bang(34.9):.2f}')
T = 10.0
while sigma(34.9, T) < sau: T -= 0.01
print(f'   C nặng bằng nước sâu khi lạnh tới {T:.1f} độ; B không bao giờ tới: còn thiếu {sau-sigma(32.8,-1.8):.2f}')
assert sigma(32.8, -1.8) < sau < sigma(34.9, 2)

print('4. Tốc độ, quãng đường (slide 28, 29, 31)')
nam = 365*86400; v = 40_000e3/(1000*nam); gs = 1.8
print(f'   nước sâu: {v*1000:.2f} mm/s = {v*86400:.0f} m/ngày = {v*nam/1000:.0f} km/năm')
print(f'   Gulf Stream 1,8 m/s = {gs*86.4:.1f} km/ngày (slide ghi 154); tỉ số {gs/v:.0f} (slide ghi 1.403, ứng với {1403*v:.2f} m/s)')
print(f'   AMOC 17,2 Sv / Mê Công 15.052 m3/s = {17.2e6/15052:.0f}; tràn eo Luzon 0,84 Sv = {0.84e6/15052:.0f} lần')
print(f'   câu hỏi 3: 12.000 km / 40 km mỗi năm = {12000/40:.0f} năm')
