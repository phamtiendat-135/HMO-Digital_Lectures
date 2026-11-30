// Điều khiển trình duyệt cho bộ quét nhãn: mở trang, đi qua mọi cảnh × mọi trạng thái điều khiển đặt sẵn,
// quét t bước 1/30 s và phân tích bằng phan-tich.mjs. Dùng chung cho tools/quet-nhan.mjs (dòng lệnh) và tests/.
import { pathToFileURL } from 'node:url';
import { caiMoc } from './moc-trang.js';
import { phanTich } from './phan-tich.mjs';

export const BUOC = 1 / 30;
/** Ba khung kiểm, khớp playwright.config.js. */
export const KHUNG = [
  { ten: 'laptop', rong: 1024, cao: 768, tuyChon: { viewport: { width: 1024, height: 768 } } },
  { ten: 'doc', rong: 390, cao: 844, tuyChon: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } },
  { ten: 'ngang', rong: 844, cao: 390, tuyChon: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } },
];
export const MUC_NHAN = ['day-du', 'toi-gian'];
const KHOA = 'hmo.quetNhan';
const SO_MAU = 24;       // số mốc lấy mẫu để nhận ra trạng thái cho chữ giống hệt trạng thái đã quét
const LAN_NUT = 3;       // số lần bấm liên tiếp mỗi nút một lần (ví dụ "Phóng to")
const TOI_DA_TO_HOP = 12; // số tổ hợp tối đa của các nhóm "chọn"

const moc = new WeakMap(); // page → mảng lỗi JS của trang
async function chuanBi(page) {
  if (moc.has(page)) return moc.get(page);
  const loi = [];
  moc.set(page, loi);
  page.on('pageerror', (e) => loi.push(String(e)));
  await page.addInitScript(caiMoc);
  await page.route('**/*', (r) => (/^(file|data|blob|about):/.test(r.request().url()) ? r.continue() : r.abort()));
  return loi;
}

/** Mở trang ở mức nhãn yêu cầu. day-du: chế độ Trình chiếu; toi-gian: Tự học, ép sân khấu co dưới 50% nếu cần. */
async function moTrang(page, tep, mucNhan) {
  const loi = await chuanBi(page);
  await page.goto(pathToFileURL(tep).href + (mucNhan === 'day-du' ? '?che-do=trinh-chieu' : '?che-do=tu-hoc'));
  await page.waitForFunction(() => window.HMO && window.HMO.trangThai().idCanh);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  let tt = await page.evaluate(() => window.HMO.trangThai());
  if (tt.mucNhan !== mucNhan && mucNhan === 'toi-gian') {
    // Laptop ở chế độ Tự học vẫn co ≥ 50%: thu hẹp vùng sân khấu để khung chuyển sang mức tối giản như trên điện thoại
    await page.addStyleTag({ content: '#hmo-vung{max-width:680px !important;max-height:510px !important}' });
    await page.waitForFunction(() => window.HMO.trangThai().mucNhan === 'toi-gian', null, { timeout: 5000 }).catch(() => {});
    tt = await page.evaluate(() => window.HMO.trangThai());
  }
  if (tt.mucNhan !== mucNhan) throw new Error(`không đưa được trang về mức nhãn ${mucNhan} (đang ${tt.mucNhan}, tỉ lệ ${tt.tiLe})`);
  return { loi };
}

/** Số cảnh, và với từng cảnh: id, có lặp không, độ dài. */
async function docCanh(page) {
  return page.evaluate(() => {
    const H = window.HMO, ra = [];
    for (let i = 0; ; i++) {
      H.denCanh(i, false);
      const tt = H.trangThai();
      if (tt.iCanh !== i) break;
      const lap = document.getElementById('hmo-tua').hidden;
      H.tua(1e9); const tCuoi = H.trangThai().t; H.tua(0); const tDau = H.trangThai().t;
      ra.push({ i, id: tt.idCanh, lap, doDai: tCuoi - tDau, batDau: tDau });
    }
    H.denCanh(0, false);
    return ra;
  });
}

/** Đọc điều khiển riêng của cảnh hiện tại từ DOM bộ khung (#hmo-rieng). */
async function docDieuKhien(page) {
  return page.evaluate(() => {
    const goc = document.getElementById('hmo-rieng'), ra = [];
    for (const d of goc.querySelectorAll('.hmo-dkr')) {
      const nhom = d.querySelector('.hmo-chon'), vao = d.querySelector('input[type=range]'), nut = d.querySelector(':scope > button');
      if (nhom) {
        const nut = [...nhom.querySelectorAll('button')];
        ra.push({ loai: 'chon', nhan: nhom.getAttribute('aria-label') || '', luaChon: nut.map((b) => b.textContent), macDinh: Math.max(0, nut.findIndex((b) => b.getAttribute('aria-pressed') === 'true')) });
      } else if (vao) {
        ra.push({ loai: 'truot', id: vao.id, nhan: (d.querySelector('label') || {}).textContent || vao.id, min: +vao.min, max: +vao.max, buoc: +vao.step || 1, macDinh: +vao.value });
      } else if (nut && nut.hasAttribute('aria-pressed')) {
        ra.push({ loai: 'bat-tat', id: nut.id, nhan: nut.textContent, macDinh: nut.getAttribute('aria-pressed') === 'true' });
      } else if (nut) {
        ra.push({ loai: 'nut', id: nut.id, nhan: nut.textContent });
      }
    }
    return ra.map((x, i) => ({ ...x, so: i }));
  });
}

/** Áp một bước điều khiển trong trang. */
async function apBuoc(page, b) {
  await page.evaluate((b) => {
    const dkr = document.querySelectorAll('#hmo-rieng .hmo-dkr')[b.so];
    if (!dkr) throw new Error('mất điều khiển số ' + b.so);
    if (b.loai === 'chon') dkr.querySelectorAll('.hmo-chon button')[b.giaTri].click();
    else if (b.loai === 'truot') { const e = dkr.querySelector('input'); e.value = b.giaTri; e.dispatchEvent(new Event('input', { bubbles: true })); }
    else if (b.loai === 'bat-tat') { const e = dkr.querySelector('button'); if ((e.getAttribute('aria-pressed') === 'true') !== b.giaTri) e.click(); }
    else if (b.loai === 'nut') dkr.querySelector('button').click();
  }, b);
}

const lamTron = (x, buoc) => Math.round(x / buoc) * buoc;
const moTaBuoc = (dk, b) => (b.loai === 'chon' ? `${dk.nhan}=${dk.luaChon[b.giaTri]}` : b.loai === 'truot' ? `${dk.nhan.replace(/:.*$/, '')}=${b.giaTri}`
  : b.loai === 'bat-tat' ? `${dk.nhan}=${b.giaTri ? 'bật' : 'tắt'}` : `${dk.nhan} ×${b.lan}`);

/**
 * Lập danh sách trạng thái đặt sẵn của một cảnh. Mỗi trạng thái = các bước áp từ trạng thái mặc định.
 * - Mọi tổ hợp lựa chọn của các nhóm "chọn" (góc nhìn đặt sẵn, vùng nước…), tối đa 12 tổ hợp.
 * - Trên mỗi tổ hợp: mặc định, đảo từng nút bật/tắt, mỗi thanh trượt ở min / giữa / max.
 * - Nút bấm một lần (Phóng to, Bước…): trên mỗi tổ hợp, bấm liên tiếp 1…3 lần (trang được nạp lại trước mỗi dãy).
 */
export function lapTrangThai(dsDK) {
  const chon = dsDK.filter((d) => d.loai === 'chon');
  let toHop = [[]];
  for (const c of chon) {
    const moi = [];
    for (const th of toHop) for (let j = 0; j < c.luaChon.length; j++) moi.push(j === c.macDinh ? th : th.concat([{ loai: 'chon', so: c.so, giaTri: j }]));
    toHop = moi;
  }
  if (toHop.length > TOI_DA_TO_HOP) { // quá nhiều: đổi từng nhóm một
    toHop = [[]];
    for (const c of chon) for (let j = 0; j < c.luaChon.length; j++) if (j !== c.macDinh) toHop.push([{ loai: 'chon', so: c.so, giaTri: j }]);
  }
  const ds = [];
  for (const nen of toHop) {
    ds.push({ buoc: nen, napLai: false });
    for (const d of dsDK) {
      if (d.loai === 'bat-tat') ds.push({ buoc: nen.concat([{ loai: 'bat-tat', so: d.so, giaTri: !d.macDinh }]), napLai: false });
      if (d.loai === 'truot') {
        const giua = lamTron((d.min + d.max) / 2, d.buoc);
        for (const v of [...new Set([d.min, giua, d.max])]) if (Math.abs(v - d.macDinh) > 1e-9) ds.push({ buoc: nen.concat([{ loai: 'truot', so: d.so, giaTri: v }]), napLai: false });
      }
    }
    for (const d of dsDK) if (d.loai === 'nut') {
      for (let k = 1; k <= LAN_NUT; k++) ds.push({ buoc: nen.concat(Array.from({ length: k }, () => ({ loai: 'nut', so: d.so }))), napLai: true, nut: d.so });
    }
  }
  for (const s of ds) {
    const cuoi = new Map(); // mô tả gọn: nút bấm k lần chỉ ghi một lần, kèm số lần
    for (const b of s.buoc) { const k = b.loai + b.so; cuoi.set(k, { ...b, lan: ((cuoi.get(k) || {}).lan || 0) + 1 }); }
    s.ten = [...cuoi.values()].map((b) => moTaBuoc(dsDK[b.so], b)).join(', ') || 'mặc định';
  }
  return ds;
}

/**
 * Các đoạn t cần quét của một cảnh, bước 1/30 s. Cảnh ngắn hơn toiDaGiay: cả cảnh (cảnh lặp: một chu kỳ, khung cuối nối
 * về khung đầu). Cảnh dài hơn: 4 cửa sổ đều nhau, tổng dài toiDaGiay (cảnh lặp: cửa sổ đầu vắt qua chỗ nối chu kỳ).
 */
export function doanQuet(c, toiDaGiay = Infinity) {
  if (c.doDai <= toiDaGiay + 1e-9) {
    const n = Math.round(c.doDai / BUOC), t = [];
    if (c.lap) for (let i = 0; i < n; i++) t.push(i * c.doDai / n);
    else for (let i = 0; i <= n; i++) t.push(Math.min(c.doDai, i * BUOC));
    return [{ t, lap: c.lap, chuKy: c.doDai, cuaSo: false }];
  }
  const K = 4, W = toiDaGiay / K, n = Math.round(W / BUOC), ra = [];
  for (let k = 0; k < K; k++) {
    const dau = c.lap ? k * c.doDai / K - W / 2 : k * (c.doDai - W) / (K - 1);
    const t = Array.from({ length: n + 1 }, (_, i) => dau + i * BUOC); // t mở vòng; quy về [0, chu kỳ) khi tua
    ra.push({ t, lap: false, quyVe: c.lap ? c.doDai : 0, cuaSo: true });
  }
  return ra;
}
const quetT = (page, dsT, chuKy) => page.evaluate(([k, ds]) => { window.HMO.phat(false); return window[Symbol.for(k)].quet(ds); },
  [KHOA, chuKy ? dsT.map((t) => ((t % chuKy) + chuKy) % chuKy) : dsT]);

/** Gộp kết quả phân tích của nhiều đoạn quét của cùng một trạng thái. */
function gopDoan(ds) {
  if (ds.length === 1) return ds[0];
  const hop = new Map();
  for (const r of ds) for (const h of r.hop) {
    const g = hop.get(h.chu);
    if (!g) hop.set(h.chu, { ...h });
    else { g.x0 = Math.min(g.x0, h.x0); g.y0 = Math.min(g.y0, h.y0); g.x1 = Math.max(g.x1, h.x1); g.y1 = Math.max(g.y1, h.y1); g.soKhung += h.soKhung; g.co = Math.min(g.co, h.co); }
  }
  return { soKhung: ds.reduce((a, r) => a + r.soKhung, 0), loi: ds.flatMap((r) => r.loi), canhBao: ds.flatMap((r) => r.canhBao),
    hop: [...hop.values()].sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0) };
}

/**
 * Quét một trang ở một khung (page đã có viewport) và một mức nhãn.
 * Tuỳ chọn: gop (trạng thái cho chữ giống hệt một trạng thái đã quét ở 24 mốc thì không quét lại), chiCanh (mảng id cảnh),
 * toiDaGiay (cảnh dài hơn thì quét 4 cửa sổ; mặc định: cả cảnh), toiDaGiayPhu (như trên, cho trạng thái không mặc định).
 * @returns {{mucNhan, canh: Array<{id, lap, doDai, trangThai: Array<{ten, giongVoi?, soKhung, loi, canhBao, hop}>}>, loiTrang}}
 */
export async function quetTrang(page, tep, mucNhan, { gop = true, chiCanh = null, toiDaGiay = Infinity, toiDaGiayPhu = toiDaGiay } = {}) {
  const { loi: loiJS } = await moTrang(page, tep, mucNhan);
  const loiDau = loiJS.length;
  const dsCanh = await docCanh(page);
  const ketQua = { mucNhan, canh: [], loiTrang: [] };
  for (const c of dsCanh) {
    if (chiCanh && !chiCanh.includes(c.id)) continue;
    const vaoCanh = () => page.evaluate((i) => window.HMO.denCanh(i, false), c.i);
    await vaoCanh();
    const dsDK = await docDieuKhien(page);
    const dsTT = lapTrangThai(dsDK);
    const doanChinh = doanQuet(c, toiDaGiay), doanPhu = doanQuet(c, toiDaGiayPhu);
    const tatCaT = doanPhu.flatMap((d) => d.t);
    const buocMau = Math.max(1, Math.floor(tatCaT.length / SO_MAU));
    const tMau = tatCaT.filter((_, i) => i % buocMau === 0);
    const kyHieu = async () => JSON.stringify(await quetT(page, tMau, c.lap ? c.doDai : 0));
    const daQuet = new Map(); // chữ ký mẫu → tên trạng thái
    const kc = { id: c.id, i: c.i, lap: c.lap, doDai: Math.round(c.doDai * 1000) / 1000, dieuKhien: dsDK.map((d) => ({ loai: d.loai, nhan: d.nhan })),
      cuaSo: doanChinh[0].cuaSo || doanPhu[0].cuaSo ? { toiDaGiay, toiDaGiayPhu } : null, trangThai: [] };
    // canNap: trang đã đổi theo cách không đảo được (nút bấm một lần đã đổi chữ) → nạp lại trước trạng thái kế
    let canNap = false, day = null; // day: dãy bấm nút đang chạy {nut, nen, kyTruoc, het}
    for (const [iTT, s] of dsTT.entries()) {
      const T0 = Date.now(); if (process.env.GOI) process.on('exit', () => {});
      const soBam = s.buoc.filter((b) => b.loai === 'nut').length, nen = s.buoc.filter((b) => b.loai !== 'nut');
      let ky;
      if (s.napLai) {
        if (soBam === 1) { // bắt đầu dãy bấm mới
          if (canNap) { await moTrang(page, tep, mucNhan); await vaoCanh(); canNap = false; }
          for (const b of nen) await apBuoc(page, b);
          day = { nut: s.nut, kyTruoc: await kyHieu(), kyNen: null, het: false };
          day.kyNen = day.kyTruoc;
        }
        if (day.het) { kc.trangThai.push({ ten: s.ten, giongVoi: 'lần bấm trước (bấm thêm không đổi chữ)', soKhung: 0, loi: [], canhBao: [], hop: [] }); }
        else {
          await apBuoc(page, s.buoc[s.buoc.length - 1]);
          ky = await kyHieu();
          if (ky === day.kyTruoc) day.het = true;   // nút không còn tác dụng lên chữ: bỏ các lần bấm sau
          if (ky !== day.kyNen) canNap = true;
          day.kyTruoc = ky;
        }
      } else {
        for (const b of s.buoc) await apBuoc(page, b);
        ky = await kyHieu();
      }
      if (ky !== undefined) {
        let r;
        if (gop && daQuet.has(ky)) r = { ten: s.ten, giongVoi: daQuet.get(ky), soKhung: 0, loi: [], canhBao: [], hop: [] };
        else {
          const doan = s.buoc.length ? doanPhu : doanChinh, kq = [];
          for (const d of doan) kq.push(phanTich(await quetT(page, d.t, d.quyVe), { t: d.t, lap: d.lap, chuKy: d.chuKy, quyVe: d.quyVe }));
          r = { ten: s.ten, ...gopDoan(kq) };
          daQuet.set(ky, s.ten);
        }
        kc.trangThai.push(r);
      }
      if (process.env.GOI) console.error('TT', s.ten, Date.now() - T0, 'ms', ky === undefined ? 'skip' : '');
      const tiepDay = s.napLai && dsTT[iTT + 1] && dsTT[iTT + 1].napLai && dsTT[iTT + 1].nut === s.nut
        && dsTT[iTT + 1].buoc.filter((b) => b.loai === 'nut').length === soBam + 1;
      if (tiepDay) continue;
      day = null;
      // trả về mặc định: đảo các bước chọn / trượt / bật-tắt (nút bấm một lần không đảo được: canNap lo việc nạp lại)
      if (!canNap) for (const b of nen) await apBuoc(page, { loai: b.loai, so: b.so, giaTri: dsDK[b.so].macDinh });
    }
    if (canNap) { await moTrang(page, tep, mucNhan); }
    ketQua.canh.push(kc);
  }
  ketQua.loiTrang = loiJS.slice(loiDau);
  return ketQua;
}

/** Có WebGL2 không (để bỏ qua cảnh 3D như test hiện có khi máy không có). */
export const coWebGL2 = (page) => page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));

/** Đếm lỗi cứng / cảnh báo của kết quả một (khung, mức nhãn). */
export function dem(kq) {
  let loi = 0, canhBao = 0;
  for (const c of kq.canh) for (const s of c.trangThai) { loi += s.loi.length; canhBao += s.canhBao.length; }
  return { loi: loi + kq.loiTrang.length, canhBao };
}

/** Văn bản báo cáo gọn của một (khung, mức nhãn): chỉ in các trạng thái có lỗi/cảnh báo. */
export function vanBan(kq, { hop = false } = {}) {
  const d = [];
  for (const e of kq.loiTrang) d.push(`    LỖI trang: ${e}`);
  for (const c of kq.canh) {
    const soQuet = c.trangThai.filter((s) => !s.giongVoi).length;
    const tong = c.trangThai.reduce((a, s) => a + s.soKhung, 0);
    d.push(`  Cảnh ${c.i + 1} "${c.id}" (${c.lap ? 'lặp' : 'có giờ'}, ${String(c.doDai).replace('.', ',')} s): ${c.trangThai.length} trạng thái, quét ${soQuet} (${tong} khung)`);
    for (const s of c.trangThai) {
      for (const l of s.loi) d.push(`    LỖI [${s.ten}] ${l.loai}: ${l.moTa}`);
      for (const w of s.canhBao) d.push(`    cảnh báo [${s.ten}] ${w.loai}: ${w.moTa}`);
    }
    if (hop) {
      const s0 = c.trangThai[0];
      d.push(`    Hộp chữ (trạng thái mặc định; vùng quét qua trong cảnh, toạ độ sân khấu) — kiểm tay "chữ đè vật chính":`);
      for (const h of s0.hop) d.push(`      [${h.x0}, ${h.y0}, ${h.x1}, ${h.y1}] ${String(h.co).replace('.', ',')} px ${h.soKhung}/${s0.soKhung} khung  "${h.chu}"`);
    }
  }
  return d.join('\n');
}
