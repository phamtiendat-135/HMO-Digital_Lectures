# HANDOFF: Kho học liệu số Hải dương học

**Bàn giao ngày 1/1/2027**, viết trên nhánh đang chạy trang ở commit `d623d97` (PR #60). Người phụ trách: TS. Phạm Tiến Đạt.

Phiên mới đọc tệp này trước, rồi đọc `docs/STANDARDS.md` khi bắt tay vào dựng. Tệp này thay bản ngày 30/11/2026; cần xem bản cũ thì chạy `git show d623d97:docs/HANDOFF.md`. Các cổng G0–G3 và "chặng" nhắc trong `audit/` thuộc giai đoạn đó; nay chỉ còn hai lần duyệt: kịch bản và bản thử (`docs/QUY_TRINH_TAO_ANIMATION.md`). Codex không làm theo tệp này, Codex theo `AGENTS.md`.

Ba điều hay nhầm nhất:

1. Trang web chạy từ nhánh `claude/relaxed-meitner-q01202`, không phải `main`.
2. Duyệt kịch bản **không** phải duyệt gộp. Mỗi lời duyệt gộp chỉ dùng cho đúng PR thầy nhắc tới.
3. Không xóa tệp nào, không xóa nhánh nào.

---

## 1. Kho này là gì

- Repo công khai `phamtiendat-135/HMO-Digital_Lectures`, trang web: https://phamtiendat-135.github.io/HMO-Digital_Lectures/
- Mỗi bài là một tệp HTML tự chứa `animations/<slug>/index.html`, ghép từ `src/<slug>/`, `noidung/<slug>.json` và bộ khung `lib/`.
- Hai nhóm người dùng: sinh viên tự học trên điện thoại Android tầm trung (màn dọc 360–430 px, mạng 4G); giảng viên trình chiếu trên máy chiếu 4:3 (1024 × 768).
- Kho là dự án cá nhân của thầy Đạt. Tên kho, người phát triển, chủ bản quyền, tên đơn vị và logo chỉ khai ở `lib/ten-kho.js`; tên đơn vị và logo đang để trống theo yêu cầu của thầy.

| Cần gì | Xem ở đâu |
|---|---|
| Chuẩn bắt buộc khi dựng (hợp đồng `HMO.dangKy`, cỡ chữ, nhãn, ngôn ngữ) | `docs/STANDARDS.md` |
| Quy trình từ phiếu tới lúc lên trang | `docs/QUY_TRINH_TAO_ANIMATION.md`, khung kịch bản `docs/MAU_SPEC_ANIMATION_MOI.md` |
| Trạng thái từng bài, nhật ký nghiệm thu | `audit/STATUS.md`, `audit/REVIEW_LOG.md` |
| Kịch bản, nguồn số liệu, thay đổi khi dựng của từng bài | `specs/<slug>.md` |
| Tọa độ các đảo, đá | `specs/toa-do-dao.md` |
| Video trong bài; bình luận và trang quản lý | `docs/HUONG_DAN_VIDEO.md`; `docs/HUONG_DAN_BINH_LUAN.md` |
| Ảnh bìa và prompt ảnh bìa | `assets/thumb-ai/`, `assets/thumb-ai/PROMPTS.md` |
| Bốn agent dựng và nghiệm thu | `.claude/agents/anim-{2d,3d,label,reviewer}.md` |

## 2. Tình trạng ngày 1/1/2027

### Đã lên trang: 15 bài, mỗi bài có bản Việt và bản Anh (`<slug>-en`)

| Slug | Tên ngắn | Học phần, bài đã ghi |
|---|---|---|
| `tinh-chat-nuoc-bien` | Tính chất của nước biển và vai trò với khí hậu | HDHDC, Bài 3 |
| `ban-do-mat-bien` | Bản đồ nhiệt độ, độ muối, mật độ mặt biển | HDHDC, Bài 3 |
| `phan-tang-nuoc-bien` | Nhiệt độ, độ muối, mật độ theo độ sâu | HDHDC, Bài 3 |
| `kenh-sofar` | Kênh SOFAR | HDHDC, Bài 4 |
| `hat-nuoc-quay-vong` | Sóng biển: hạt nước quay vòng | HDHDC, Bài 5 |
| `song-than-hut-chim` | Sóng thần do động đất tại đới hút chìm | HDHDC, Bài 5 |
| `luc-tao-trieu` | Lực tạo triều (bài 3D duy nhất, có bản 2D dự phòng) | HDHDC, Bài 6 |
| `dong-trieu` | Dòng triều | HDHDC, Bài 6 |
| `hai-luu-mat` | Hải lưu mặt | HDHDC, Bài 7 |
| `hoan-luu-nhiet-muoi` | Dòng chảy biển sâu | HDHDC, Bài 7 |
| `hieu-ung-coriolis` | Hiệu ứng Coriolis | HDHDC, chưa có số bài |
| `van-chuyen-ekman` | Vận chuyển Ekman | HDHDC, chưa có số bài |
| `bien-dang-song-vo` | Sóng vào bờ: biến dạng và sóng vỡ | để trống |
| `khuc-xa-song` | Khúc xạ sóng | để trống |
| `chu-ky-trieu-18-6-nam` | Hai chu kỳ nhiều năm của Mặt Trăng | để trống |

HDHDC là Hải dương học đại cương. Cả 15 bài có trạng thái `approved` trong `audit/STATUS.md`; `video-lien-quan.json` có 24 video.

### Chưa lên trang

| Việc | Ở đâu | Đang chờ gì |
|---|---|---|
| `su-hinh-thanh-bao` (Sự hình thành bão) | `specs/su-hinh-thanh-bao.md`; trang chủ hiện thẻ "Sắp có" | **Thầy đang tạm dừng. Hỏi thầy trước khi đụng vào.** |
| Các đới gió | PR nháp #56, nhánh `claude/project-thread-28ms7b`: ba bản xem thử tiếng Việt `_doi-gio-1`, `_doi-gio-2`, `_doi-gio-3`, kịch bản `docs/kich-ban/cac-doi-gio.md` | Chờ người đề xuất chọn hướng. Chọn xong: đặt tên bài chính thức, chuyển kịch bản vào `specs/`, làm bản tiếng Anh và ảnh bìa, rồi xin thầy duyệt gộp |
| `nuoc-dang-do-bao` (Nước dâng do bão) | Nhánh `anim/nuoc-dang-do-bao` (`b2033e1`), chưa có PR; đã có cả bản Việt và bản Anh | Số liệu cho cảnh 9, xem mục 3 |

## 3. Việc còn mở

**Cần thầy quyết hoặc cho số**

1. **Tọa độ quần đảo Hoàng Sa, quần đảo Trường Sa.** Bài đang dùng 13 điểm và 20 điểm, đối chiếu hai nguồn mở (`specs/toa-do-dao.md`). Thầy sẽ tự đối chiếu với số liệu chính thức. Có số mới thì sửa bảng này và mọi bài có chấm đảo: tìm bằng `grep -rln "PARACEL\|SPRATLY\|Hoàng Sa" src/`.
2. **Cảnh 9 của `nuoc-dang-do-bao`.** Cần kết quả của một bài báo dùng mô hình SCHISM hoặc vệ tinh SWOT: tên bão, năm, đường đi, khí áp tâm, gió lúc vào bờ, trạm đo, nước dâng lớn nhất, giờ đỉnh so với giờ triều, DOI. Ngoài ra chưa có nguồn cho khí áp môi trường 1.010 hPa, hệ số cản 2,5 × 10⁻³, biên độ triều minh họa 1,5 m; bài chưa đối chiếu với bài giảng; bản Anh còn `in-review`; một video chưa có tên thật.
3. **Học phần và số bài còn trống** ở 5 bài (bảng trên). Đề nghị, chờ thầy xác nhận: Coriolis là Bài 2; sóng vào bờ và khúc xạ là Bài 5; chu kỳ triều là Bài 6; Ekman là Bài 7. Sửa trường `hocPhan`, `bai` trong `noidung/<slug>.json` rồi dựng lại bài và trang chủ.
4. **README và nhánh `main`.** `main` là nhánh mặc định nhưng dừng ở 13/12/2026, chậm hơn 270 commit và chưa có README. PR #1 (đưa nhánh đang chạy vào `main`) đang xung đột. Chưa có quyết định, đừng tự làm.
5. **Số chưa có nguồn** của các bài cũ: tên giáo trình cho `hat-nuoc-quay-vong`; độ sâu đáy tại 12,0°N, 114,5°E và cột độ muối của phao trong `kenh-sofar`; dung tích hồ Hòa Bình trong `song-than-hut-chim`. Danh sách đầy đủ: mục 7 của `audit/TRIAGE.md` và phần cuối từng spec. Chưa có nguồn thì không hiển thị.

**Cần kiểm tay**

6. **Video trong ba bài Bài 3** (6 video): khối video hiện đúng, cả bốn video thêm ngày 1/1/2027 đều cho phép nhúng, nhưng chưa xác nhận bấm phát là chạy, vì YouTube không phát được trong trình duyệt đám mây. Video nào không chạy thì thay trong `video-lien-quan.json`, không cần dựng lại.
7. **Chưa có xác nhận bài nào đã được xem trên điện thoại thật.** Ba bài Bài 3 đã xem trang thật đủ các cảnh, bản Việt và bản Anh, ở khổ máy tính và khổ hẹp 500 px; các bài khác mới xem lại một phần ngày 31/12/2026.

**Lỗi nhỏ và việc để sau**

8. Cửa sổ máy tính hẹp có thanh cuộn dọc thì hình bị che 15 px bên phải, vì `#hmo-app` rộng `100vw` trong `lib/khung.css`. Điện thoại không bị. Sửa ở đây là sửa bộ khung, phải dựng lại cả kho.
9. Ba bài Bài 3 đang dùng ảnh bìa tạm vẽ từ cảnh của bài. Prompt ảnh bìa nằm ở mục 10 của từng spec; có ảnh thì đặt ở `assets/thumb-ai/<slug>.webp` (800 × 600).
10. Điểm câu hỏi chưa được lưu: `soDiemUrl` trong `config.js` để trống, `apps-script/` và `docs/HUONG_DAN_SO_DIEM.md` chưa viết.
11. Tên cũ của kho và tên đơn vị còn trong `docs/`, `skills/` (kèm tệp ZIP), `AGENTS.md`, `.claude/agents/` và mẫu Issue. Chưa được yêu cầu sửa.

## 4. Cách làm với thầy

1. Việc mới bắt đầu bằng **kịch bản** `specs/<slug>.md` trong một PR nháp. Dừng, chờ thầy duyệt kịch bản.
2. Thầy duyệt kịch bản rồi mới **dựng**, bản Việt trước, bản Anh dùng chung mã.
3. Chụp ảnh từng cảnh, cả kiểu máy tính và kiểu điện thoại, hai ngôn ngữ; tự soát, rồi **gửi ảnh cho thầy** kèm số PR.
4. Chờ thầy nói duyệt **đúng PR đó**. Lời duyệt kịch bản, hay lời duyệt PR khác, không tính. Thầy đã duyệt thì gộp luôn, không hỏi lại.
5. Trước mỗi lần đẩy hoặc gộp: `git fetch origin`, xem nhánh đang chạy có commit mới không và có ai mở PR nào sửa cùng tệp không.
6. Trước khi gộp: hai dòng của bài trong `audit/STATUS.md` là `approved`, chạy lại `node tools/trang-chu.mjs`, kiểm tra "Quét từ cấm" xanh, chuyển PR khỏi trạng thái nháp, gộp kiểu **squash** vào `claude/relaxed-meitner-q01202`.
7. Chờ GitHub Pages 1–2 phút rồi **mở trang thật**: trang chủ, bài mới, bản Việt và bản Anh, khổ rộng và khổ hẹp, đi hết các cảnh. Báo thầy những gì đã xem và chưa xem được.

Những điều cần nhớ:

- Spec nằm trong `specs/` của nhánh đang chạy thì trang chủ **tự hiện thẻ "Sắp có"**. Muốn chưa hiện thì giữ trong PR nháp. Mọi tệp `.md` trong `specs/` đều thành thẻ, trừ `toa-do-dao.md`; ghi chú khác thì đặt ở `docs/`.
- Thư mục bắt đầu bằng gạch dưới (`src/_…`) không bị dựng khi chạy `node tools/build.mjs` cho cả kho. Dựng riêng, ví dụ `node tools/build.mjs _doi-gio-1`, thì `manifest.json` bị ghi thêm một mục: chạy `git checkout -- manifest.json` sau đó, và không commit `animations/_…`.
- **Không gộp lại các nhánh cũ.** Kho gộp kiểu squash nên nhánh cũ trông như chưa gộp, dù nội dung đã lên trang. Chỉ ba nhánh có nội dung chưa lên trang: `claude/project-thread-28ms7b` (PR #56), `anim/nuoc-dang-do-bao` (đã gồm `codex/nuoc-dang-do-bao-do-hoa`), `tools/quet-nhan` (bộ quét nhãn làm dở từ 30/11). PR #4 chỉ là tài liệu giao việc cho Codex ngày 12/12, đã cũ.
- Nhánh `anim/nuoc-dang-do-bao` xung đột với nhánh đang chạy ở 5 tệp: `assets/thumb-ai/PROMPTS.md`, `audit/STATUS.md`, `index.html`, `manifest.json`, `video-lien-quan.json`. Tạo nhánh mới từ nhánh đang chạy rồi đưa nội dung bài sang; `index.html` và `manifest.json` là tệp sinh ra, dựng lại chứ không sửa tay.
- Người dựng bài không sửa `lib/`, `tools/`, `config.js` hay tệp của bài khác. Việc cần sửa bộ khung thì tách thành PR riêng và nói rõ với thầy.
- Commit tiếng Việt, mỗi commit một việc. Không ghi tên model AI trong commit, PR hay mã. Không để liên kết phiên làm việc trong commit hay PR.
- Repo công khai: không đưa danh sách sinh viên, mã số, điểm, email, thông tin của cán bộ khác, liên kết tài liệu riêng hay khóa bí mật vào kho.

## 5. Yêu cầu nội dung

- Chỉ dùng **"Biển Đông"** trong tiếng Việt và **"East Vietnam Sea"** trong tiếng Anh, kể cả trong tên tệp, chú thích và tên video. Nguồn có tên gọi khác thì chỉ dẫn DOI.
- Mọi bản đồ có một phần Biển Đông phải có **Quần đảo Hoàng Sa (Việt Nam)** và **Quần đảo Trường Sa (Việt Nam)**, kể cả ở kiểu nhãn điện thoại. Chấm đảo theo `specs/toa-do-dao.md`.
- Bản đồ dùng **số liệu thật có nguồn**, không vẽ tay: đường bờ Natural Earth 1:10 triệu cho bản đồ khu vực, trường gió, nhiệt độ, độ muối từ số liệu tái phân tích hoặc số đo. Mốc so sánh về chất lượng là bản đồ của bài Sóng thần.
- Mọi con số có nguồn và được tính lại bằng mã. Chưa có nguồn thì ghi `[CẦN NGUỒN]` trong spec và không hiển thị. Chỗ nào khác với bài giảng của thầy thì nói rõ, không lặng lẽ sửa.
- Chữ cho sinh viên viết tự nhiên như giáo trình: không khẩu hiệu, không giọng quảng cáo, không mục kiểu "Học được gì". Giải thích mỗi cảnh tối đa 67 tiếng; đúng 4 câu hỏi.
- Dùng "độ muối". Số viết kiểu Việt Nam: 1.483,5 m/s. Vĩ độ, kinh độ ghi °N, °S, °E, °W.
- Không ghi tên Khoa, tên Trường, chữ HMO hay logo trong bài. Tên kho chỉ lấy từ `lib/ten-kho.js`.
- Video: 1–2 video mỗi bài, xem hình trước khi dùng; bản đồ trong video không được có tên gọi khác của Biển Đông hay đường vẽ trên biển.

## 6. Dựng và kiểm tra

```bash
npm ci
node tools/build.mjs <slug> <slug>-en      # dựng bài, cập nhật manifest.json, kiểm video-lien-quan.json
node tools/trang-chu.mjs                   # sinh lại index.html từ manifest.json, specs/ và audit/STATUS.md
node tools/tu-cam.mjs                      # quét từ cấm trong tệp xuất bản
node tools/tu-cam.mjs --toan-bo            # quét toàn bộ repo
npx playwright test -g "<slug>"            # cần trình duyệt
```

Sau khi dựng, `git status` chỉ nên có tệp của bài, `manifest.json` và `index.html`.

### Máy không có trình duyệt (thường gặp ở phiên đám mây)

**Test số liệu.** Các tệp `tests/<slug>-mo-hinh.spec.js` chạy thuần trong Node, không mở trang: `npx playwright test tests/<slug>-mo-hinh.spec.js --project=laptop`.

**Ảnh từng cảnh.** `node tools/xem-canh.mjs <slug>` (cần `npm i --no-save @napi-rs/canvas`), thêm `--nhan toi-gian` để xem kiểu điện thoại. Bản `@napi-rs/canvas` 0.1.100 không đọc được phông `.woff2` của kho nên chữ trong ảnh là phông khác, **hẹp hơn thật 4–8%**: nhãn trong ảnh không đè nhau nhưng trên trang vẫn có thể đè. Ghép phông thành `.ttf` rồi cài vào máy thì ảnh ra đúng phông:

```python
# chạy từ gốc repo, cần: pip install fonttools brotli
import os
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
ra = '/usr/share/fonts/truetype/bvp'; os.makedirs(ra, exist_ok=True)
for w in (400, 600, 700):
    tam = []
    for k in ('latin', 'vi'):
        f = TTFont(f'lib/fonts/bvp-{w}-{k}.woff2'); f.flavor = None
        f.save(f'/tmp/bvp-{w}-{k}.ttf'); tam.append(f'/tmp/bvp-{w}-{k}.ttf')
    Merger().merge(tam).save(f'{ra}/BeVietnamPro-{w}.ttf')
```

**Ảnh trang thật, gồm cả khung, nút và lời giải thích.** Dùng WebKitGTK (`apt install gir1.2-webkit2-4.1 python3-gi xvfb`), lưu đoạn dưới thành `chup.py` ở ngoài repo rồi chạy `xvfb-run -a python3 chup.py <địa chỉ hoặc file://…> <ảnh.png> <rộng> <cao>`. Phải dùng bản Python của hệ thống có gói `gi` (trên Ubuntu 24.04 là `/usr/bin/python3.12`):

```python
import sys, gi
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import Gtk, WebKit2, GLib
url, ra, rong, cao = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
cua, trang = Gtk.OffscreenWindow(), WebKit2.WebView()
cua.set_default_size(rong, cao); trang.set_size_request(rong, cao); cua.add(trang); cua.show_all()
def chup(): cua.get_pixbuf().savev(ra, 'png', [], []); Gtk.main_quit()
trang.connect('load-changed', lambda v, e: e == WebKit2.LoadEvent.FINISHED and GLib.timeout_add(3000, chup))
GLib.timeout_add(40000, Gtk.main_quit); trang.load_uri(url); Gtk.main()
```

Ở đây không có WebGL2 nên bài Lực tạo triều hiện bản 2D dự phòng.

**Kiểm `ve(t)`.** Vẽ cùng một giây hai lần, xen giữa là một giây khác: hai hình phải giống hệt.

### Máy không có esbuild

`npm ci` cài esbuild 0.28.2, bản này dựng đúng. Ba bài Bài 3 được dựng trên máy không cài gói, bằng một lớp thay thế gọi bộ đóng gói của Bun. Hai lỗi đã gặp khi làm vậy:

- **Phông không được nhúng vào CSS**, trang rơi về phông hệ thống mà không báo lỗi. Cách xử lý là lấy nguyên văn khối `<style>` của một bài đã dựng bằng esbuild. Cách này chỉ đúng khi `lib/khung.css` và `lib/fonts/` chưa đổi và bài không có `style.css` riêng; `khuc-xa-song` có CSS riêng. Kiểm bằng lệnh sau, kết quả phải là 6:

  ```bash
  grep -o 'font/woff2;base64' animations/<slug>/index.html | wc -l
  ```

- `tools/build.mjs` dựng lại cả `assets/phan-hoi.js` và `assets/quan-ly.js`. Khi không sửa phần bình luận thì giữ nguyên hai tệp này: `git checkout -- assets/phan-hoi.js assets/quan-ly.js`.

Dựng lại ba bài này bằng esbuild sẽ ra tệp khác byte so với bản đang chạy; kiểm lại ảnh các cảnh rồi hãy commit.

## 7. Số liệu của ba bài Bài 3

Số liệu đã rút gọn nằm sẵn trong `src/<slug>/du-lieu.js`, nên **sửa mã hay sửa chữ thì không cần tải lại**. Chỉ tải lại khi muốn đổi số liệu. Tệp trung gian (`truong.npz`, `bien-dong.npz`, `oisst/`, `gio/`) không có trong kho.

| Bài | Chạy theo thứ tự | Tải về |
|---|---|---|
| `phan-tang-nuoc-bien` | `phan-tang-nuoc-bien-so-lieu.py`, rồi `phan-tang-nuoc-bien-du-lieu.py` | khoảng 330 MB |
| `ban-do-mat-bien` | `ban-do-mat-bien-du-lieu.py`, `ban-do-mat-bien-so-lieu.py` (in mọi con số trong kịch bản), `ban-do-mat-bien-dong-goi.py` | đọc khoảng 100 GB, giữ lại khoảng 150 MB; chạy lại thì bỏ qua phần đã có |
| `tinh-chat-nuoc-bien` | `ban-do-mat-bien-du-lieu.py` (chung), `tinh-chat-nuoc-bien-so-lieu.py`, `tinh-chat-nuoc-bien-dong-goi.py` | dùng chung với bài bản đồ |

```bash
pip install numpy scipy pillow gsw netCDF4 numcodecs
python specs/ban-do-mat-bien-du-lieu.py   /tmp/mat-bien
python specs/ban-do-mat-bien-so-lieu.py   /tmp/mat-bien
python specs/ban-do-mat-bien-dong-goi.py  /tmp/mat-bien /tmp/mat-bien/ne    # cần ne_50m_land và ne_10m_land .geojson
```

Tất cả là kho công khai, không cần tài khoản:

- **Độ muối:** phao Argo (doi:10.17882/42182), 2005–2022, cứ 8 ngày lấy một ngày; World Ocean Database của NOAA ở vùng ít phao.
- **Nhiệt độ mặt biển:** NOAA OISST v2.1, 1991–2020.
- **Mưa, bốc hơi, nhiệt qua mặt biển, gió, nhiệt độ 2 m:** ERA5 1991–2020, kho ARCO-ERA5.
- **Mật độ, điểm đóng băng, nhiệt dung:** TEOS-10 (thư viện `gsw`). Thành phần muối: Millero và nnk. (2008), doi:10.1016/j.dsr.2007.10.001.
- **Đường bờ:** Natural Earth. **Đường đi bão Ketsana 2009:** JMA.

WOA23 không tải được từ máy dựng, nên bản đồ độ muối là tự dựng từ Argo và World Ocean Database rồi đối chiếu với số trung bình WOA23 trong giáo trình (mục 3 của `specs/ban-do-mat-bien.md`). Cách làm bản đồ nói chung: `skills/tao-animation-bai-giang/references/03-du-lieu-that-ban-do.md`.

## 8. Quyết định đã chốt, không hỏi lại

1. Slug đặt theo chủ đề, không theo học phần, và không đổi sau khi phát hành vì nằm trong liên kết và mã QR. Học phần, số bài là trường riêng.
2. Ba mức dùng: Chỉ xem; Tự luyện (mở sau khi xem tới cảnh cuối); Tính điểm, chỉ bật khi địa chỉ có `?lop=<mã lớp>`.
3. Bộ khung chung ghép vào lúc dựng; mỗi bài ra một tệp HTML tự chứa. Ngưỡng dung lượng: 2D 500 KB, 3D 1,5 MB.
4. `luc-tao-trieu` là một bài gồm 7 cảnh. Bản HTML gốc "Chu ky trieu Mat Trang.html" không phát hành.
5. Các bản HTML gốc trong `_nguon/` đã gỡ khỏi kho ngày 15/12/2026; lấy lại bằng `git show 54e70d2:"_nguon/<tên tệp>"`.
6. Video nằm trong từng bài, không nằm ở trang chủ.
7. Giấy phép nội dung CC BY-NC-SA 4.0 (`LICENSE`). Hình trong sách giáo khoa không được đưa vào kho hay vẽ lại khi giấy phép không cho phép.
