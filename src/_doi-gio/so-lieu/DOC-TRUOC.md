# Mã tính số liệu cho bài Các đới gió

Chạy trong thư mục này, cần Python 3, numpy và một trình biên dịch C. Tệp trung gian (`*.npz`) không đưa vào kho.

1. `cc -O2 -shared -fPIC bl.c -o libbl.so`: bộ giải nén Blosc-LZ4 để đọc kho Zarr; `kho.py` dùng nó.
2. `a_thang.py` (trung bình 12 tháng, 1,5°), `b_025.py` (tháng 1 và tháng 7, 0,25°), `i_vn12.py r 3` với r = 0, 1, 2 (gió ba miền theo ngày).
3. `c_doi.py`, `d_psi.py`, `e_goc.py`, `f_vn.py`, `g_vn.py`, `h_tansuat.py`: tính và in các số ghi trong kịch bản.
4. `xuat.py`: ghi các tệp `../dl-*.js`. Cần thêm `ne10.json` và `neisl.json`, là `ne_10m_land` và `ne_10m_minor_islands` của Natural Earth ở dạng GeoJSON.

Nguồn: ERA5 (Copernicus, ECMWF) qua WeatherBench 2, https://storage.googleapis.com/weatherbench2.
