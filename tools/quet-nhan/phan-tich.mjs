// Phân tích chuỗi khung chữ theo STANDARDS mục 4, "Quy tắc đặt nhãn trên hình động" (hàm thuần, không cần trình duyệt).
//
// Đầu vào: khung[i] = mảng [chữ, x0, y0, x1, y1, cỡ] theo toạ độ sân khấu 1440 × 1080, lấy ở t[i].
// Quy tắc 1 (lỗi cứng): nhãn định danh bằng nội dung chữ (mọi con số thay bằng #, để "t = 3,2 s" vẫn là một nhãn).
//   Sự kiện của nhãn: nhảy > 40 px giữa hai khung liền, hiện, ẩn. Quá 1 sự kiện trong 2 s là lỗi;
//   lật A → B → A trong 1 s là lỗi (phải 0 lần). Nhãn có nhiều bản cùng nội dung được ghép cặp theo khoảng cách gần nhất.
// Quy tắc 2, phần chữ đè chữ (lỗi cứng): hai mẩu chữ khác nhau có hộp giao nhau sau khi co mỗi hộp 2 px.
// Cảnh báo: chữ vào dải đáy (y > 950) mà không hiện suốt cảnh; cỡ chữ < 30 px (dòng nguồn, ghi chú tỉ lệ: < 22 px).
export const NGUONG = {
  nhay: 40,          // px giữa hai khung liền
  cuaSoSuKien: 2,    // s: tối đa 1 sự kiện trong cửa sổ này
  cuaSoLat: 1,       // s: A → B → A trong cửa sổ này là lật
  co: 2,             // px co mỗi cạnh trước khi xét giao
  dayDai: 950,       // y bắt đầu dải đáy
  coNhan: 30, coNguon: 22,
};
// Dòng nguồn và ghi chú tỉ lệ được phép từ 22 px (STANDARDS mục 4)
const LA_NGUON = /^(nguồn|theo:|số liệu|dữ liệu)|tỉ lệ|phóng đại|giây hoạt hình|giây thực/i;

export const khoa = (s) => s.replace(/[-−+]?\d[\d.,]*/g, '#');
const tam = (h) => [(h[1] + h[3]) / 2, (h[2] + h[4]) / 2];
const kc = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lam = (x) => Math.round(x * 100) / 100;

/** Gộp mẩu chữ trùng (viền halo strokeText + fillText cùng chỗ). */
export function gopTrung(khungChu) {
  const ra = [];
  for (const h of khungChu) {
    if (ra.some((g) => g[0] === h[0] && Math.abs(g[1] - h[1]) <= 2 && Math.abs(g[2] - h[2]) <= 2 && Math.abs(g[3] - h[3]) <= 2 && Math.abs(g[4] - h[4]) <= 2)) continue;
    ra.push(h);
  }
  return ra;
}

/** Ghép cặp các bản cùng khoá giữa hai khung: tham lam theo khoảng cách tăng dần. */
function ghepCap(truoc, sau) {
  const cap = [];
  for (let i = 0; i < truoc.length; i++) for (let j = 0; j < sau.length; j++) cap.push([kc(truoc[i].p, sau[j].p), i, j]);
  cap.sort((a, b) => a[0] - b[0]);
  const dungI = new Set(), dungJ = new Set(), ra = [];
  for (const [d, i, j] of cap) { if (dungI.has(i) || dungJ.has(j)) continue; dungI.add(i); dungJ.add(j); ra.push([i, j, d]); }
  return { ra, conI: truoc.map((_, i) => i).filter((i) => !dungI.has(i)), conJ: sau.map((_, j) => j).filter((j) => !dungJ.has(j)) };
}

/**
 * @param {Array<Array>} khung  khung chữ
 * @param {{t:number[], lap:boolean, chuKy?:number, quyVe?:number}} o  t của từng khung; lap = cảnh lặp (khung cuối nối về khung đầu);
 *   quyVe = chu kỳ để hiển thị mốc khi t là một cửa sổ đã mở vòng (không nối khung cuối về đầu)
 */
export function phanTich(khung, o) {
  const n = khung.length, dt = n > 1 ? o.t[1] - o.t[0] : 1 / 30;
  const K = khung.map(gopTrung);
  const loi = [], canhBao = [];
  // mốc hiển thị: cảnh lặp (hoặc cửa sổ quét của cảnh lặp dài) quy về [0, chu kỳ)
  const quyT = (t) => { const m = o.lap ? o.chuKy : o.quyVe; return m ? lam(((t % m) + m) % m) : lam(t); };

  /* ---- Quy tắc 2: chữ đè chữ ---- */
  const de = new Map();
  K.forEach((f, i) => {
    for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) {
      const A = f[a], B = f[b], c = NGUONG.co;
      const w = Math.min(A[3] - c, B[3] - c) - Math.max(A[1] + c, B[1] + c);
      const h = Math.min(A[4] - c, B[4] - c) - Math.max(A[2] + c, B[2] + c);
      if (w <= 0 || h <= 0) continue;
      const [p, q] = A[0] <= B[0] ? [A, B] : [B, A];
      const k = khoa(p[0]) + '\u0000' + khoa(q[0]);
      const g = de.get(k) || { soKhung: 0, tDau: o.t[i], tCuoi: o.t[i], dienTich: 0 };
      g.soKhung++; g.tCuoi = o.t[i];
      if (w * h > g.dienTich) Object.assign(g, { dienTich: w * h, tLonNhat: o.t[i], a: p, b: q });
      de.set(k, g);
    }
  });
  for (const g of de.values()) {
    loi.push({ loai: 'chu-de-chu', chu: [g.a[0], g.b[0]], soKhung: g.soKhung, tDau: quyT(g.tDau), tCuoi: quyT(g.tCuoi), tLonNhat: quyT(g.tLonNhat),
      dienTich: Math.round(g.dienTich), hop: [g.a.slice(1, 5), g.b.slice(1, 5)],
      moTa: `"${g.a[0]}" đè "${g.b[0]}" ${g.soKhung} khung (t ${quyT(g.tDau)}–${quyT(g.tCuoi)} s), giao lớn nhất ${Math.round(g.dienTich)} px² ở t ${quyT(g.tLonNhat)} s` });
  }

  /* ---- Quy tắc 1: theo dõi nhãn ---- */
  // Cảnh lặp: theo dõi qua hai vòng để bắt cả bước nối khung cuối → khung đầu, rồi chỉ giữ vi phạm có mốc trong vòng 2.
  const chuoi = o.lap ? K.concat(K) : K;
  const tCua = (i) => (o.lap && i >= n ? o.t[i - n] + o.chuKy : o.t[i]);
  const suKien = new Map(); // khoá → [{t, loai, tu, den}]
  const ghiSK = (k, sk) => { if (!suKien.has(k)) suKien.set(k, []); suKien.get(k).push(sk); };
  // Ghép mẩu chữ giữa hai khung liền: (1) cùng nội dung chính xác, gần nhất trước; (2) phần còn lại cùng khoá số (#),
  // tức nhãn đổi giá trị số ("t = 3,2 s" → "t = 3,3 s"). Mẩu không ghép được là hiện/ẩn. Sự kiện gom theo nội dung chính xác.
  const nhom = (ds, f) => { const m = new Map(); for (const x of ds) { const k = f(x.h[0]); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; };
  const mau = (f) => f.map((h) => ({ p: tam(h), h }));
  // (3) phần còn lại nằm đúng chỗ cũ (cùng dòng, cùng mép trái / phải / tâm trong 4 px): nhãn đổi nội dung tại chỗ
  //     ("A: nhật triều" → "A: hỗn hợp…"), không tính hiện/ẩn; đổi qua lại trong 1 s thì chỉ cảnh báo.
  // Nhảy = độ dời > 40 px VÀ vận tốc đổi đột ngột > 40 px/khung so với khung trước (vật chạy nhanh mà trơn không tính).
  const doiChu = new Map(); // vị trí neo → [{t, tu, den}]
  let truoc = mau(chuoi[0]);
  for (let i = 1; i < chuoi.length; i++) {
    const sau = mau(chuoi[i]), t = tCua(i);
    const noi = (x, y) => { // x ở khung trước → y ở khung sau
      const v = [y.p[0] - x.p[0], y.p[1] - x.p[1]], d = Math.hypot(v[0], v[1]);
      if (d > NGUONG.nhay && x.v && Math.hypot(v[0] - x.v[0], v[1] - x.v[1]) > NGUONG.nhay) ghiSK(y.h[0], { t, loai: 'nhay', tu: x.p, den: y.p, d, chu: y.h[0] });
      y.v = v;
    };
    let conA = truoc, conB = sau;
    for (const f of [(s) => s, khoa]) {
      const GA = nhom(conA, f), GB = nhom(conB, f), dungA = new Set(), dungB = new Set();
      for (const [k, A] of GA) {
        const B = GB.get(k);
        if (!B) continue;
        for (const [a, b] of ghepCap(A, B).ra) { dungA.add(A[a]); dungB.add(B[b]); noi(A[a], B[b]); }
      }
      conA = conA.filter((x) => !dungA.has(x)); conB = conB.filter((x) => !dungB.has(x));
    }
    const taiCho = (x, y) => Math.abs(x.p[1] - y.p[1]) <= 4
      && Math.min(Math.abs(x.h[1] - y.h[1]), Math.abs(x.h[3] - y.h[3]), Math.abs(x.p[0] - y.p[0])) <= 4;
    for (const y of conB.slice()) {
      const x = conA.find((a) => taiCho(a, y));
      if (!x) continue;
      conA = conA.filter((a) => a !== x); conB = conB.filter((b) => b !== y);
      y.v = [y.p[0] - x.p[0], y.p[1] - x.p[1]];
      const neo = Math.round(y.h[1] / 8) + ',' + Math.round(y.p[1] / 8);
      if (!doiChu.has(neo)) doiChu.set(neo, []);
      doiChu.get(neo).push({ t, tu: x.h[0], den: y.h[0] });
    }
    for (const x of conA) ghiSK(x.h[0], { t, loai: 'an', tu: x.p, chu: x.h[0] });
    for (const x of conB) ghiSK(x.h[0], { t, loai: 'hien', den: x.p, chu: x.h[0] });
    truoc = sau;
  }
  const daCB = new Set();
  for (const ds of doiChu.values()) for (let i = 0; i + 1 < ds.length; i++) {
    const a = ds[i], b = ds[i + 1];
    if (b.t - a.t <= NGUONG.cuaSoLat + 1e-9 && b.den === a.tu && (!o.lap || b.t >= o.chuKy - 1e-9) && !daCB.has(a.tu + '|' + a.den)) {
      daCB.add(a.tu + '|' + a.den);
      canhBao.push({ loai: 'doi-noi-dung', chu: a.tu, t: quyT(a.t),
        moTa: `"${a.tu}" đổi thành "${a.den}" ở t ${quyT(a.t)} s rồi đổi lại ở t ${quyT(b.t)} s (nội dung lật qua lại trong ${NGUONG.cuaSoLat} s)` });
    }
  }
  const tGiu = (t) => !o.lap || t >= o.chuKy - 1e-9; // cảnh lặp: chỉ báo vi phạm có mốc ở vòng 2
  for (const [k, ds] of suKien) {
    ds.sort((a, b) => a.t - b.t);
    // quá 1 sự kiện trong cửa sổ 2 s (hai sự kiện cách nhau < 2 s). Các bản cùng nội dung đổi trong cùng một khung
    // là một sự kiện (ví dụ cả cột nhãn "ρ = …" cùng ẩn).
    const moc = ds.filter((s, i) => i === 0 || s.t - ds[i - 1].t > 1e-9);
    const day = [];
    for (let i = 0; i + 1 < moc.length; i++) {
      if (moc[i + 1].t - moc[i].t < NGUONG.cuaSoSuKien - dt / 2 && tGiu(moc[i + 1].t)) day.push(i);
    }
    if (day.length) {
      const i = day[0], a = moc[i], b = moc[i + 1];
      const vd = (s) => `${s.loai === 'nhay' ? `nhảy ${Math.round(s.d)} px` : s.loai === 'hien' ? 'hiện' : 'ẩn'} ở t ${quyT(s.t)} s`;
      loi.push({ loai: 'nhay-hien-an', chu: a.chu, khoa: k, soLan: day.length, tDau: quyT(a.t), suKien: [a, b].map((s) => ({ loai: s.loai, t: quyT(s.t), tu: s.tu && s.tu.map(Math.round), den: s.den && s.den.map(Math.round) })),
        moTa: `"${a.chu}": ${vd(a)} rồi ${vd(b)} (quá 1 sự kiện trong ${NGUONG.cuaSoSuKien} s; ${day.length} cặp như vậy)` });
    }
    // lật A → B → A trong 1 s
    const nhay = ds.filter((s) => s.loai === 'nhay');
    let lat = 0, viDu = null;
    for (let i = 0; i < nhay.length; i++) for (let j = i + 1; j < nhay.length && nhay[j].t - nhay[i].t <= NGUONG.cuaSoLat + 1e-9; j++) {
      // nhảy về: độ dời của lần sau gần ngược hẳn lần trước (so theo độ dời để vẫn đúng khi vật mang nhãn đang trôi)
      const a = nhay[i], b = nhay[j], tong = [a.den[0] - a.tu[0] + b.den[0] - b.tu[0], a.den[1] - a.tu[1] + b.den[1] - b.tu[1]];
      if (Math.hypot(tong[0], tong[1]) <= NGUONG.nhay && tGiu(b.t)) { lat++; if (!viDu) viDu = [a, b]; break; }
    }
    if (lat) {
      const [a, b] = viDu, p = (x) => `(${Math.round(x[0])}, ${Math.round(x[1])})`;
      loi.push({ loai: 'lat', chu: a.chu, khoa: k, soLan: lat, tDau: quyT(a.t),
        moTa: `"${a.chu}": lật ${p(a.tu)} → ${p(a.den)} ở t ${quyT(a.t)} s → ${p(b.den)} ở t ${quyT(b.t)} s (${lat} lần A → B → A trong ${NGUONG.cuaSoLat} s)` });
    }
  }

  /* ---- Cảnh báo: dải đáy, cỡ chữ ---- */
  const coMat = new Map(), daySan = new Map();
  K.forEach((f, i) => {
    const thay = new Set();
    for (const h of f) {
      const k = khoa(h[0]);
      thay.add(k);
      const c = coMat.get(k);
      if (!c || h[5] < c.co) coMat.set(k, { co: h[5], chu: h[0], t: o.t[i], y1: h[4] });
      if (h[4] > NGUONG.dayDai + NGUONG.co) { const g = daySan.get(k) || { soKhung: 0, chu: h[0], t: o.t[i] }; g.soKhung++; daySan.set(k, g); }
    }
  });
  const coMoiKhung = (k) => K.every((f) => f.some((h) => khoa(h[0]) === k));
  for (const [k, g] of daySan) {
    if (!coMoiKhung(k)) canhBao.push({ loai: 'day-dai', chu: g.chu, soKhung: g.soKhung, t: quyT(g.t),
      moTa: `"${g.chu}" vào dải đáy (y > ${NGUONG.dayDai}) ${g.soKhung}/${n} khung nhưng không hiện suốt cảnh (t ${quyT(g.t)} s)` });
  }
  for (const [k, c] of coMat) {
    const nguon = LA_NGUON.test(c.chu) || (daySan.has(k) && coMoiKhung(k));
    const san = nguon ? NGUONG.coNguon : NGUONG.coNhan;
    if (c.co < san - 0.25) canhBao.push({ loai: 'co-chu', chu: c.chu, co: lam(c.co), t: quyT(c.t),
      moTa: `"${c.chu}" cỡ ${lam(c.co)} px < ${san} px${nguon ? ' (dòng nguồn/ghi chú)' : ''}` });
  }

  /* ---- Danh sách hộp chữ (để người kiểm "chữ đè vật chính") ---- */
  const hop = new Map();
  for (const f of K) for (const h of f) {
    const k = khoa(h[0]), g = hop.get(k);
    if (!g) hop.set(k, { chu: h[0], co: h[5], x0: h[1], y0: h[2], x1: h[3], y1: h[4], soKhung: 1 });
    else { g.x0 = Math.min(g.x0, h[1]); g.y0 = Math.min(g.y0, h[2]); g.x1 = Math.max(g.x1, h[3]); g.y1 = Math.max(g.y1, h[4]); g.soKhung++; }
  }
  const dsHop = [...hop.values()].map((g) => ({ ...g, x0: Math.round(g.x0), y0: Math.round(g.y0), x1: Math.round(g.x1), y1: Math.round(g.y1) }))
    .sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0);
  return { soKhung: n, loi, canhBao, hop: dsHop };
}
