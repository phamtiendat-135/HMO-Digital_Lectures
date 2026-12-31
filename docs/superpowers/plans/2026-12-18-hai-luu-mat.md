# Hải lưu mặt (hai-luu-mat): kế hoạch dựng

> **Cho người dựng:** làm theo từng việc, đánh dấu ô `- [ ]` khi xong. Đọc kèm kịch bản và thiết kế ở dòng "Kịch bản" bên dưới; kế hoạch này chỉ ghi những gì đã quyết, không chép lại kịch bản.

**Mục tiêu:** animation 2D 8 cảnh, khoảng 118 s, cho Phần 1 Bài 7 Hải lưu (HDHDC): gió → dải dòng → vòng hoàn lưu → dòng biên tây → 5 vòng → Biển Đông theo mùa → đường trôi của chai nhựa.

**Kiến trúc:** một canvas 1440 × 1080 vẽ bằng `ve(t)` thuần trong khung chung `lib/khung.js` (`HMO.dangKy`). Mô hình Stommel giải tích cho cảnh 3–5 nằm trong một mô-đun thuần, test được trong Node. Dữ liệu thật (ERA5, GLORYS12V1, Natural Earth) được script Python xử lý sẵn thành mô-đun JS; đường trôi của chai tính sẵn lúc build, hạt trôi trên cảnh 7 tính một lần lúc khởi tạo.

**Công nghệ:** JavaScript ES module, esbuild (`tools/build.mjs`), Playwright (`npm test`), Python 3 + numpy (+ netCDF4 hoặc xarray để đọc file GLORYS).

**Kịch bản:** `specs/hai-luu-mat.md` (đã duyệt 18/12/2026) và `docs/superpowers/specs/2026-12-18-hai-luu-mat-design.md`.

## Ràng buộc chung

- Slug `hai-luu-mat`; tầng **T2**; bản build ≤ 500 KB (ngưỡng 2D trong `tools/build.mjs`).
- Nhánh `anim/hai-luu-mat` tạo từ `origin/claude/relaxed-meitner-q01202`; không đẩy lên main, không gộp khi chưa có "duyệt" của chủ bài.
- 8 cảnh, id và giờ đúng như kịch bản mục 6: `cau-hoi` 0–14, `gio-keo-nuoc` 14–34, `dai-gio` 34–52, `luc-dia-chan` 52–72, `dong-bien-tay` (tự do, `lap: 10`), `nam-vong` 72–96, `bien-dong` (tự do, `lap: 12`), `tra-loi` 96–118; `thoiLuong` 118; `canhThumb` 4, `giayThumb` 6.
- `ve(t)` là hàm thuần của `t`, cảnh và trạng thái điều khiển; không `Math.random()` khi vẽ; không `window.__*`.
- Chỉ dùng "Biển Đông" / "East Vietnam Sea" và "độ muối"; bản đồ có Biển Đông phải có Quần đảo Hoàng Sa và Trường Sa "(Việt Nam)" ở tọa độ thật (`PARACEL`, `SPRATLY`).
- Số theo kiểu Việt Nam (1.483,5) qua hàm `vn()`; số chưa có nguồn không hiển thị.
- Dữ liệu thật hoặc mô hình có ghi tên; không trường vẽ tay; không hình Segar hay hình sách.
- Giải thích ≤ 67 tiếng mỗi cảnh; đúng 4 câu hỏi `hai-luu-mat-q1..q4`; mức nhãn `day-du` / `toi-gian` / `tat`; chạy đúng ở 1024 × 768, 390 × 844, 844 × 390.
- Commit không ghi tên mô hình AI; không mã sinh viên, tên, điểm.
- `node tools/tu-cam.mjs` sạch trước mỗi commit có chữ hiển thị.

## Việc còn để ngỏ (chủ bài chốt sau, kế hoạch dùng mặc định)

1. **Điểm thả chai:** mặc định 11,0°B, 110,0°Đ. Đổi điểm chỉ cần đổi hằng `DIEM_THA` trong script dữ liệu (Việc 4) rồi chạy lại.
2. **Nguồn 5 số** (Gulf Stream 1,8 m/s, Kuroshio 21,5 Sv, Mê Công 15.052 m³/s, tỉ lệ 2–3%, lớp 100–200 m, cùng diện tích Việt Nam): đến khi có nguồn, cảnh không hiện các số này; để sẵn trong `SO_CHO_NGUON` (Việc 1) để bật lên khi có.
3. **Gulf Stream:** animation dùng "khoảng 155 km/ngày" (1,8 × 86.400 = 155,5); việc sửa slide 12, 29 là của chủ bài.
4. **Giải thích, 4 câu hỏi, thuật ngữ:** dùng nguyên văn kịch bản mục 7.
5. **File GLORYS12V1** (uo, vo tầng trên cùng, trung bình tháng 1 và tháng 7, 2012–2021, 99–125°Đ, 0–26°B): chưa có. Việc 0–3 và 5–8 không cần file; Việc 4 và 9 chờ file.

## Trọng tâm soát

Những tình huống kịch bản không nói nhưng dễ làm hỏng bài, theo thứ tự khả năng gặp:

1. **Lớp biên tây quá mảnh trên điện thoại dọc.** Với r = 2 × 10⁻⁶ s⁻¹, δ ≈ 101 km ≈ 1/60 bồn, chỉ vài điểm ảnh ở 390 px. Chốt r = 3 × 10⁻⁶ s⁻¹: δ ≈ 152 km ≈ 1/40 bồn, bờ tây vẫn nhanh gấp khoảng 26 lần bờ đông, giữ được tiêu chí "≥ 20 lần" ở kịch bản mục 8. Test ở Việc 2; nếu ảnh `toi-gian` vẫn mảnh, tô dải biên tây bằng màu riêng thay vì tăng r.
2. **Hạt hoặc chai trôi lên đất, ra khỏi vùng dữ liệu, gặp ô thiếu số.** Nội suy phải trả `null`, hạt dừng và sinh lại, không có NaN; test ở Việc 5 và kiểm trong script Việc 4.
3. **File GLORYS khác dạng chờ đợi** (tên biến, có chiều `depth`, kinh độ 0–360, giá trị thiếu là số lớn, chưa lấy trung bình tháng): script dừng và báo rõ, không âm thầm tính sai; test ở Việc 4.
4. **Người học bật "giảm chuyển động" hoặc tua cảnh 7, 8:** cùng `t` phải ra cùng hình; giảm chuyển động thì vẽ đường trôi tĩnh thay cho hạt chạy; test ở Việc 9.
5. **Đổi tháng ở cảnh 7 rồi sang cảnh 8:** cảnh 8 luôn vẽ cả hai đường, không phụ thuộc tháng đang chọn ở cảnh 7; test ở Việc 9.

## Cấu trúc tệp

| Tệp | Vai trò |
|---|---|
| `src/hai-luu-mat/main.js` | Đăng ký cảnh, điều khiển, mức nhãn, hàm vẽ từng cảnh |
| `src/hai-luu-mat/stommel.js` | Mô hình Stommel giải tích, hàm thuần, không đụng `window` |
| `src/hai-luu-mat/hat-troi.js` | Giải mã trường dòng, nội suy, tính sẵn đường hạt, hàm thuần |
| `src/hai-luu-mat/the-gioi.js` | Đường bờ thế giới Natural Earth 1:110 triệu, sinh bằng script, không sửa tay |
| `src/hai-luu-mat/du-lieu.js` | Gió ERA5, dòng GLORYS, đường trôi của chai, sinh bằng script, không sửa tay |
| `specs/hai-luu-mat-so-lieu.py` | Tính lại mọi số trong kịch bản mục 3, tự kiểm |
| `specs/hai-luu-mat-ban-do.py` | Sinh `the-gioi.js` |
| `specs/hai-luu-mat-du-lieu.py` | Sinh `du-lieu.js`, có `--kiem-tra` |
| `noidung/hai-luu-mat.json` | Thẻ bài, tóm tắt, Giải thích, 4 câu hỏi, nguồn |
| `tests/hai-luu-mat-mo-hinh.spec.js` | Test thuần cho `stommel.js`, `hat-troi.js`, `du-lieu.js` |
| `tests/hai-luu-mat.spec.js` | Test trên trang: công tắc cảnh 5, chọn tháng cảnh 7, cảnh 8 |

Dùng lại không chép: `LAND` trong `src/van-chuyen-ekman/duong-bo.js`, `PARACEL`, `SPRATLY` trong `src/van-chuyen-ekman/bando-du-lieu.js` (import tương đối, esbuild gộp vào bản build).

---

### Việc 0: Nhánh và khung bài 8 cảnh

**Tệp:** tạo `src/hai-luu-mat/main.js`, `noidung/hai-luu-mat.json`; chép `specs/hai-luu-mat.md`, bản thiết kế và kế hoạch này sang nhánh mới.

**Giao diện:** tạo ra `CANH` (8 mục, id như Ràng buộc chung), `ST = { muc, giam }`, `DK = { coriolisDoi: false, thang: 'thang-1' }`, các hàm tiện ích như bài Ekman (`ng`, `vn`, `prog`, `ep`, `fade`).

- [ ] Tạo nhánh: `git fetch origin claude/relaxed-meitner-q01202 && git switch -c anim/hai-luu-mat origin/claude/relaxed-meitner-q01202`.
- [ ] Viết `main.js` theo khuôn `src/van-chuyen-ekman/main.js`: `HMO.dangKy` với 8 cảnh; cảnh 5 có điều khiển `{ id: 'coriolis-doi', loai: 'chon', giaTri: 'tat', luaChon: tat/bat }`, cảnh 7 có `{ id: 'thang', loai: 'chon', giaTri: 'thang-1', luaChon: thang-1/thang-7 }`; `ve(t)` tạm vẽ nền và tên cảnh.
- [ ] Viết `noidung/hai-luu-mat.json` đủ khóa như bài Ekman (`slug`, `ten`, `moTa`, `loai: "2D"`, `hocPhan: "Hải dương học đại cương"`, `bai: "Bài 7"`, `tags` có "hoàn lưu do gió", `canhThumb: 4`, `giayThumb: 6`, `phienBan: "0.1.0"`), `canh` và `cauHoi` để trống tạm.
- [ ] Chạy `node tools/build.mjs hai-luu-mat`. Đạt: dòng `✓ hai-luu-mat 2D`, manifest có mục mới.
- [ ] Chạy `npx playwright test tests/smoke.spec.js -g hai-luu-mat`. Đạt: mọi test qua ở 3 khung.
- [ ] Commit "hai-luu-mat: khung 8 cảnh". Mở PR nháp khi chủ bài đồng ý.

### Việc 1: Số liệu tự kiểm

**Tệp:** tạo `specs/hai-luu-mat-so-lieu.py`; sửa `specs/hai-luu-mat.md` mục 3.

**Giao diện:** tạo ra trong `main.js` hằng `SO` (số đã có nguồn) và `SO_CHO_NGUON` (số chờ nguồn, không vẽ).

- [ ] Script in bảng và `assert` từng giá trị trong kịch bản mục 3: 17,28 và 25,92 km/ngày; 1.025 / 1,2 = 854 (làm tròn); 155,5 km/ngày; 1.428,4; 8,06; 4,83; f(10, 20, 30, 40°N) = 2,53; 4,99; 7,29; 9,37 × 10⁻⁵ s⁻¹; β(30°N) = 1,98 × 10⁻¹¹; δ = r/β với r = 3 × 10⁻⁶ s⁻¹ ≈ 152 km.
- [ ] Chạy `python3 specs/hai-luu-mat-so-lieu.py`. Đạt: in bảng, không `AssertionError`.
- [ ] Ghi tham số Stommel cuối cùng (r = 3 × 10⁻⁶ s⁻¹) và kết quả chạy vào kịch bản mục 3; sửa tiêu chí S-05 từ "≈ 1/30 bồn" thành "≈ 1/40 bồn"; khai báo `SO`, `SO_CHO_NGUON` trong `main.js`.
- [ ] Commit.

### Việc 2: Mô hình Stommel

**Tệp:** tạo `src/hai-luu-mat/stommel.js`, `tests/hai-luu-mat-mo-hinh.spec.js`.

**Giao diện:**
- `export const BON = { Lx: 6e6, Ly: 3e6, D: 200, tau0: 0.1, rho: 1025, r: 3e-6, beta: 1.98e-11 }`
- `export function psi(x, y, coBeta, bon = BON): number` (m²/s; dương, vòng thuận chiều kim đồng hồ)
- `export function vanToc(x, y, coBeta, bon = BON): [u, v]` (m/s; `v = ∂ψ/∂x`, `u = −∂ψ/∂y`, lấy đạo hàm giải tích)
- `export function duongDong(coBeta, mucPsi: number[], bon = BON): Array<Array<[x, y]>>` (đường đồng mức ψ, tính một lần lúc khởi tạo)

Công thức (không suy ra được từ chữ ký): k = π/Ly, F = τ₀k/(ρD).
- β = 0: ψ = F/(r k²) · sin(ky) · [1 − cosh(k(x − Lx/2)) / cosh(k Lx/2)].
- β > 0: a = β/r, A = −a/2 + √(a²/4 + k²), B = −a/2 − √(a²/4 + k²), p = (1 − e^{B·Lx}) / (e^{A·Lx} − e^{B·Lx}), q = 1 − p; ψ = F/(r k²) · sin(ky) · [1 − p·e^{Ax} − q·e^{Bx}].

- [ ] Viết test (Node, không mở trang, chỉ chạy ở project `laptop`):
  - `psi` = 0 trên bốn bờ (|ψ| < 1e-6 · ψmax) với cả hai trường hợp;
  - β = 0: |v| lớn nhất ở giữa bồn (y = Ly/2) bờ tây bằng bờ đông, sai khác < 1%;
  - có β: |v|max bờ tây / |v|max nửa đông ≥ 20 (tính thử: 0,644 / 0,0252 ≈ 25,6); |v|max nằm trong 30 km sát bờ tây; bề rộng nơi |v| > ½ max ở bờ tây trong 80–130 km (tính thử 100 km);
  - v ở bờ tây > 0 (chảy về bắc), ψ > 0 trong lòng bồn.
- [ ] Chạy `npx playwright test tests/hai-luu-mat-mo-hinh.spec.js --project=laptop`. Đạt: FAIL vì chưa có mô-đun.
- [ ] Viết `stommel.js`.
- [ ] Chạy lại. Đạt: PASS. Ghi vào kịch bản mục 3 số của r mới (tính thử với nghiệm giải tích: có β bờ tây 0,644 m/s, nửa đông 0,0252 m/s, lưu lượng 17,8 Sv; số cũ 0,98 m/s trong kịch bản lấy từ đạo hàm số trên lưới thô và r = 2 × 10⁻⁶, thay bằng số mới).
- [ ] Commit.

### Việc 3: Đường bờ thế giới

**Tệp:** tạo `specs/hai-luu-mat-ban-do.py`, `src/hai-luu-mat/the-gioi.js`.

**Giao diện:** `export const THE_GIOI = [[[lon, lat], …], …]` (đa giác đất, kinh độ −180…180, vĩ độ −70…75).

- [ ] Script tải `ne_110m_land.geojson` từ kho natural-earth-vector trên GitHub, bỏ đảo < 2.000 km², giản lược dung sai 0,3°, làm tròn 0,1°, ghi tệp có dòng đầu nêu nguồn và "không sửa tay". Nếu máy chủ bị chặn: dừng, báo chủ bài, không lấy nguồn khác.
- [ ] Thêm test: `THE_GIOI` khác rỗng; mọi điểm trong khung trên; tệp ≤ 40 KB.
- [ ] Chạy script rồi test. Đạt: PASS.
- [ ] Commit.

### Việc 4: Dữ liệu Biển Đông (chờ file GLORYS)

**Tệp:** tạo `specs/hai-luu-mat-du-lieu.py`, `src/hai-luu-mat/du-lieu.js`.

**Giao diện** (`du-lieu.js`):
- `export const GIO = { lon0: 99, lat0: 0, d: 1, nx: 27, ny: 27, 'thang-1': { u, v }, 'thang-7': { u, v } }`, `u`, `v` là chuỗi base64 Int16, đơn vị 0,01 m/s, hàng theo vĩ độ tăng.
- `export const DONG = { lon0: 99, lat0: 0, d: 0.5, nx: 53, ny: 53, 'thang-1': { u, v }, 'thang-7': { u, v } }`, cùng mã hóa; ô đất hoặc thiếu số = −32768.
- `export const CHAI = { tha: [110.0, 11.0], 'thang-1': [[lon, lat], …], 'thang-7': [[lon, lat], …] }`, 61 điểm mỗi tháng (mỗi 12 giờ, 30 ngày); dừng sớm nếu ra khỏi vùng hoặc chạm đất.

- [ ] Phần gió: chép cách đọc ARCO-ERA5 từ `specs/van-chuyen-ekman-era5.py`, đổi sang tháng 1 và tháng 7, 2012–2021, khung 99–125°Đ, 0–26°B.
- [ ] Phần dòng: đọc file chủ bài gửi (đường dẫn là tham số dòng lệnh). Kiểm trước khi dùng và dừng với thông báo rõ nếu: không có `uo`/`vo`; có chiều `depth` thì lấy tầng nông nhất; kinh độ 0–360 thì đổi; chưa trung bình tháng thì lấy trung bình theo tháng 1 và tháng 7 các năm 2012–2021 và in số tháng đã gộp; vùng không phủ 99–125°Đ, 0–26°B.
- [ ] Đường trôi của chai: RK4, bước 3 giờ, 30 ngày, trên lưới 1/12° gốc, nội suy song tuyến, trường dòng không đổi theo thời gian, không cộng tác động của gió lên chai; `DIEM_THA = (110.0, 11.0)`.
- [ ] `--kiem-tra` in và dừng nếu sai: tháng 1, dòng trung bình dọc bờ Việt Nam 12–16°B, 109–111°Đ hướng về nam (v < 0); tháng 7, có dòng về đông (u > 0) ở 11–12°B, 110–112°Đ; tệp JS ≤ 120 KB. Sai thì dừng và báo chủ bài, không chỉnh dữ liệu.
- [ ] Thêm test Node: giải mã `GIO`, `DONG` đúng kích thước nx × ny; `CHAI` mỗi tháng có 2–61 điểm, điểm đầu bằng `tha`, mọi điểm trong 99–125°Đ, 0–26°B.
- [ ] Chạy `python3 specs/hai-luu-mat-du-lieu.py <tệp.nc> && python3 specs/hai-luu-mat-du-lieu.py --kiem-tra`, rồi test. Đạt: kiểm tra qua, test PASS.
- [ ] Commit (không commit file NetCDF).

### Việc 5: Hạt trôi

**Tệp:** tạo `src/hai-luu-mat/hat-troi.js`; thêm vào `tests/hai-luu-mat-mo-hinh.spec.js`.

**Giao diện:**
- `export function giaiMa(b64: string): Int16Array`
- `export function noiSuy(truong, thang, lon, lat): [u, v] | null` (m/s; `null` nếu ngoài lưới, ô đất hoặc thiếu số ở bất kỳ góc nào)
- `export function taoHat(truong, thang, soHat, hatGiong): { duong: Float32Array[], tuoi0: Float32Array }`: gieo điểm bằng bộ sinh số giả ngẫu nhiên có hạt giống cố định, mỗi hạt tính sẵn 48 điểm, bước 6 giờ, dừng ở `null`.
- `export function viTriHat(hat, i, t, chuKy): [lon, lat] | null`: vị trí hạt `i` ở giây `t`, quay vòng theo `chuKy`.

- [ ] Viết test với một trường giả nhỏ dựng trong test (dòng đều 0,5 m/s về đông, một ô đất ở giữa): `noiSuy` trả `null` ở ô đất và ngoài lưới; `taoHat` với cùng hạt giống cho cùng kết quả; không điểm nào là NaN; hạt gặp ô đất dừng trước ô đó; `viTriHat` cùng `t` cho cùng vị trí.
- [ ] Chạy test. Đạt: FAIL.
- [ ] Viết `hat-troi.js`.
- [ ] Chạy test. Đạt: PASS.
- [ ] Commit.

### Việc 6: Cảnh 1 và 2

**Tệp:** sửa `src/hai-luu-mat/main.js`.

- [ ] Cảnh 1 `cau-hoi`: bản đồ Biển Đông dùng `LAND`, `PARACEL`, `SPRATLY` với nhãn "Quần đảo Hoàng Sa (Việt Nam)", "Quần đảo Trường Sa (Việt Nam)"; chai ở `CHAI.tha`; hai nhãn "Tháng 1?" "Tháng 7?". Trước khi có Việc 4, lấy điểm thả từ hằng `DIEM_THA` trong `main.js`.
- [ ] Cảnh 2 `gio-keo-nuoc`: mặt cắt; gió 10 m/s; lớp mặt 0,2–0,3 m/s giảm theo độ sâu, dừng ở lớp nêm mật độ; chữ "17–26 km/ngày"; nút sang `van-chuyen-ekman` (S-12). Số 2–3% và 100–200 m chỉ hiện khi đã chuyển khỏi `SO_CHO_NGUON`.
- [ ] Chạy `node tools/build.mjs hai-luu-mat && node tools/xem-canh.mjs hai-luu-mat --canh cau-hoi` và `--canh gio-keo-nuoc`, ở cả `--nhan day-du` và `--nhan toi-gian`. Đạt: tự xem ảnh, khớp kịch bản mục 6 và tiêu chí S-01, S-02.
- [ ] `node tools/tu-cam.mjs`; commit.

### Việc 7: Cảnh 3, 4 và 5

**Tệp:** sửa `src/hai-luu-mat/main.js`; thêm vào `tests/hai-luu-mat.spec.js`.

**Giao diện:** dùng `psi`, `vanToc`, `duongDong`, `BON` từ Việc 2. Đường dòng tính một lần trong `khoiTao`, lưu ở biến mô-đun.

- [ ] Cảnh 3 `dai-gio`: bản đồ phẳng 60°B–60°N toàn nước, hai đai gió mỗi bán cầu, dải dòng cùng chiều gió (u tỉ lệ với τ(y), sơ đồ).
- [ ] Cảnh 4 `luc-dia-chan`: thêm hai bờ; vòng khép từ `duongDong(false, …)`; Nam bán cầu vẽ bằng phép lật y; nút sang `hieu-ung-coriolis`.
- [ ] Cảnh 5 `dong-bien-tay`: `DK.coriolisDoi` chọn `duongDong(false|true, …)`; mũi tên f dài dần lên phía bắc khi bật; chữ "Bổ sung ngoài bài giảng: Stommel (1948)" và "Mô hình lý tưởng"; chỉ ghi tỉ lệ "bờ tây nhanh gấp hàng chục lần bờ đông", không ghi số m/s.
- [ ] Viết test trang: vào cảnh 5, chụp sân khấu khi `tat`, đổi sang `bat`, chụp lại; hai ảnh khác nhau; đổi lại `tat` cho ảnh giống ảnh đầu.
- [ ] Build, chạy test, `xem-canh` ba cảnh ở `day-du` và `toi-gian`. Đạt: PASS; ảnh khớp S-03, S-04, S-05; lớp biên tây thấy rõ ở ảnh `toi-gian`.
- [ ] `tu-cam`; commit.

### Việc 8: Cảnh 6

**Tệp:** sửa `src/hai-luu-mat/main.js`.

- [ ] Cảnh 6 `nam-vong`: `THE_GIOI` trên phép chiếu kinh–vĩ độ đều; 5 vòng cận nhiệt dạng sơ đồ (Bắc Thái Bình Dương, Bắc Đại Tây Dương thuận chiều kim đồng hồ; Nam Thái Bình Dương, Nam Đại Tây Dương, Ấn Độ Dương ngược chiều); dòng ấm cam, lạnh xanh; dòng vòng cực; dòng ngược xích đạo; hạt vật nổi gom dần về tâm vòng (vị trí là hàm của `t`); chữ "Sơ đồ minh họa"; Hoàng Sa, Trường Sa dạng chấm có nhãn ở mức `day-du`. Số 173,3 Sv được hiện; số Kuroshio chỉ khi đã có nguồn.
- [ ] Build, `xem-canh --canh nam-vong` ở ba mức nhãn. Đạt: khớp S-06; ở `toi-gian` vẫn đọc được tên 5 vòng trên ảnh 390 × 844.
- [ ] Kiểm kích thước bản build còn ≤ 500 KB.
- [ ] `tu-cam`; commit.

### Việc 9: Cảnh 7 và 8 (sau Việc 4, 5)

**Tệp:** sửa `src/hai-luu-mat/main.js`; thêm vào `tests/hai-luu-mat.spec.js`.

**Giao diện:** dùng `GIO`, `DONG`, `CHAI` (Việc 4) và `taoHat`, `viTriHat` (Việc 5). Gọi `taoHat` một lần cho mỗi tháng trong `khoiTao` với hạt giống cố định, 600 hạt.

- [ ] Cảnh 7 `bien-dong`: mũi tên gió ERA5 thưa (mỗi 2°), hạt trôi theo `DONG[DK.thang]`; chữ "Gió mùa Đông Bắc, xoáy thuận" / "Gió mùa Tây Nam, xoáy nghịch, dòng tách bờ"; Kuroshio qua eo Luzon ở tháng 1. Khi `ST.giam`: vẽ đường dòng tĩnh thay hạt chạy.
- [ ] Cảnh 8 `tra-loi`: luôn vẽ cả `CHAI['thang-1']` và `CHAI['thang-7']`, đường mọc dần theo `t`; ghi quãng đường 30 ngày tính từ điểm (đơn vị km, kiểu Việt Nam).
- [ ] Viết test trang: (a) cảnh 7 đổi `thang-1` → `thang-7` cho ảnh khác; (b) dừng ở cùng giây hai lần cho hai ảnh giống nhau; (c) đặt `thang-7` ở cảnh 7 rồi sang cảnh 8, và đặt `thang-1` rồi sang cảnh 8, cùng giây, hai ảnh giống nhau; (d) với giảm chuyển động (`page.emulateMedia({ reducedMotion: 'reduce' })`), cảnh 7 dừng hay phát cho cùng ảnh.
- [ ] Build, test, `xem-canh` hai cảnh ở ba mức nhãn. Đạt: PASS; khớp S-07, S-08.
- [ ] `tu-cam`; commit.

### Việc 10: Mức nhãn, nội dung tự học, trang chủ

**Tệp:** sửa `src/hai-luu-mat/main.js`, `noidung/hai-luu-mat.json`.

- [ ] Rà mọi cảnh theo S-10: `toi-gian` giữ tên vòng, chiều quay, số chính; `tat` không chữ.
- [ ] Điền `noidung/hai-luu-mat.json` từ kịch bản mục 7: `tomTat`, `canh[].giaiThich` (8 đoạn, đã đếm ≤ 67 tiếng), `cauHoi` 4 câu id `hai-luu-mat-q1..q4`, `nguon` theo mục 7b (Stommel 1948 doi:10.1029/TR029i002p00202; Donohue và nnk. 2016; Lebreton và nnk. 2018; Xie và nnk. 2003 trích bằng tác giả, năm, tạp chí; ERA5; GLORYS12V1 doi:10.48670/moi-00021; Natural Earth; giới hạn mô hình; không cộng tác động gió lên chai).
- [ ] Đếm lại tiếng mỗi đoạn bằng script nhỏ (tách theo khoảng trắng). Đạt: mọi đoạn ≤ 67.
- [ ] Build; mở `index.html` trang chủ. Đạt: bài nằm cạnh bài Ekman, ảnh bìa ở cảnh 5 giây 6 (S-13).
- [ ] `tu-cam`; commit.

### Việc 11: Nghiệm thu trước Duyệt 2

- [ ] `node tools/build.mjs hai-luu-mat`. Đạt: ✓ và ≤ 500 KB.
- [ ] `node tools/tu-cam.mjs --toan-bo`. Đạt: sạch.
- [ ] `npm test`. Đạt: mọi test qua ở 3 khung.
- [ ] Đi hết 9 mục checklist ở kịch bản mục 8, ghi kết quả vào PR.
- [ ] Giao `anim-reviewer` nghiệm thu độc lập; sửa theo kết quả; báo chủ bài xem bản thử (Duyệt 2).
- [ ] Bản tiếng Anh, video, ảnh bìa: làm sau Duyệt 2, theo quy trình của kho, ngoài kế hoạch này.
