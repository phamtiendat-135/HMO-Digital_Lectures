/** @jsxImportSource preact */
// Hai chu kỳ nhiều năm của Mặt Trăng chi phối triều cao (18,61 năm và 8,85 năm).
// Theo Haigh, Eliot & Pattiaratchi (2011), J. Geophys. Res. 116, C06025. Công thức quỹ đạo theo Pugh (1987).
// Cả sân khấu là một SVG 1440 × 1080; mọi thứ là hàm thuần của t (giây hoạt hình, 0–119) và giá trị điều khiển.
import { render } from 'preact';
import {
  D2R, TAU, EPS, INC, ECC, clamp, lerp, enter, draw, glide, vis, nodeLon, perigeeLon, norm360, maxDec, HE_SO, KM,
  vn, fmtDM, proj, ringPaths, linePath, LA_EN,
} from './thien-van.js';
import { CHUOI_EN } from './chuoi-en.js';

// Bản tiếng Anh: mọi chuỗi tiếng Việt đi qua dich(); thiếu bản dịch thì giữ nguyên (tools kiểm tra không còn chữ Việt).
const dich = (s) => (LA_EN && typeof s === 'string' ? CHUOI_EN[s] ?? s : s);
const dichCon = (c) => (Array.isArray(c) ? c.map(dichCon) : dich(c));

const W = 1440, H = 1080;
const FONT = '"Be Vietnam Pro","Segoe UI",Arial,sans-serif';
const C = { navy: '#0A2E5C', ocean: '#1B4E8F', sky: '#60C0F0', skyL: '#A8D8F0', orange: '#F07800', ink: '#0F1E3A', slate: '#546E8F', line: '#D5E1F0', white: '#FFFFFF' };
// Cam đậm hơn cho chữ trên nền trắng (tương phản ≥ 4,5:1); màu cam HMO giữ cho nét vẽ và mảng.
const CAM_CHU = '#B35400';

// Mốc giây của 10 cảnh (spec mục 7). Cảnh bìa 5 s gộp vào đầu cảnh 1.
const G = 5, No = 15, Nd = 29, Bu = 43, Co = 56, Di = 65, Pe = 74, Ti = 89, Re = 100, Cl = 111, HET = 119;

// S-05: đã đối chiếu với bản PDF Haigh, Eliot & Pattiaratchi (2011), JGR 116, C06025 (12/12/2026):
// F = 11,59 và độ lớn triều 3,29 m của Bắc Hải: Hình 3a, tr. 6; "> 4 m": tóm tắt tr. 1 và đoạn [31], Hình 6a, tr. 11;
// "> 6 m": tóm tắt tr. 1 và đoạn [32], Hình 6b, tr. 11; "khoảng 10 cm", "gấp 3": đoạn [4], tr. 1 (dẫn Eliot, 2010).
// Đặt daXacNhan = false thì sân khấu quay về câu định tính, không có số.
const SO_LIEU_CHO_DOI_CHIEU = {
  daXacNhan: true,
  nguongNhatTrieu: '> 4 m',
  nguongBanNhatTrieu: '> 6 m',
  bacHai: ['Bắc Hải, F = 11,59: dao động nút lớn nhất', 'trong 4 trạm, dù độ lớn triều chỉ 3,29 m.'],
  eliot: ['Tây Nam Tây Úc: dao động nút khoảng 10 cm,', 'nhưng nguy cơ ngập cực đoan đổi gấp 3 (Eliot, 2010).'],
};

const NGUON = 'Nguồn: Haigh, Eliot & Pattiaratchi (2011), J. Geophys. Res. 116, C06025; quỹ đạo theo Pugh (1987).';
// S-19: số Hòn Dấu (F khoảng 15, độ lớn triều 2,5–3,8 m) coi là kiến thức chung, không ghi nguồn (TS. Đạt quyết 12/12/2026).
const HON_DAU = ['Hòn Dấu (Hải Phòng): nhật triều đều, F khoảng 15,', 'độ lớn triều 2,5–3,8 m.'];
const NGUON_KC = 'Nguồn: NASA Moon Fact Sheet (truy cập 12/12/2026); Haigh, Eliot & Pattiaratchi (2011).';

// Tên ngắn cho mức tối giản (vẽ 60 px) và nhãn cho trình đọc màn hình.
const CANH = {
  'hinh-hoc': { ngan: 'Ba mặt phẳng', aria: 'Hoàng đạo, xích đạo nghiêng 23°27′ và quỹ đạo Mặt Trăng nghiêng 5°9′ quanh Trái Đất.' },
  'diem-nut': { ngan: 'Điểm nút lên', aria: 'Điểm nút lên xoay quanh hoàng đạo; độ xích vĩ cực đại 28°36′ khi N = 0°, 18°18′ khi N = 180°.' },
  'chu-ky-nut': { ngan: 'Chu kỳ nút 18,61 năm', aria: 'Đường nút lùi về tây trong 18,61 năm; đồ thị độ xích vĩ cực đại từ 2006 đến 2025.' },
  'xich-vi': { ngan: 'Độ xích vĩ và nước lớn', aria: 'Bướu triều cân bằng nghiêng theo độ xích vĩ; mực nước tại điểm 20°N trong một ngày Mặt Trăng.' },
  'he-so-nut': { ngan: 'Hệ số nút f', aria: 'Thanh hệ số nút f của K1, O1 và M2 thay đổi theo kinh độ nút N.' },
  'khoang-cach': { ngan: 'Cận điểm và viễn điểm', aria: 'Khoảng cách cận điểm 363.300 km, viễn điểm 405.500 km và lực tạo triều tương ứng 1,185 và 0,852.' },
  'can-diem': { ngan: 'Chu kỳ cận điểm 8,85 năm', aria: 'Đường cận–viễn điểm tiến về đông; đồ thị mức trùng với hướng xuân phân – thu phân từ 2015 đến 2024.' },
  'tong-hop': { ngan: 'Tác động tổng hợp', aria: 'Đồ thị minh họa dao động 18,61 năm, dao động khoảng 4,4 năm và tổng của chúng, 1990–2036.' },
  'vung': { ngan: 'Mỗi chu kỳ mạnh ở đâu', aria: 'Chu kỳ nút mạnh nhất ở vùng nhật triều có độ lớn triều trên 4 m, chu kỳ cận điểm mạnh nhất ở vùng bán nhật triều có độ lớn triều trên 6 m.' },
  'tom-tat': { ngan: 'Tóm tắt', aria: 'Tóm tắt hai chu kỳ và các năm N = 0°, N = 180°.' },
};

const st = {
  muc: 'day-du', giam: false, tenCanh: {},
  chuKyTrang: 6.5, phongDai: true, gocNhin: 0, vung: 'nhat',
  namNay: null,
};

/* ---------- nét ---------- */
// Đường rỗng (ví dụ nửa sau của vòng khi nhìn thẳng từ trên xuống) thì không vẽ phần tử.
const Duong = ({ d, ...rest }) => (d ? <path d={d} {...rest} /> : null);

/* ---------- chữ ---------- */
function Tx({ x, y, s = 30, w = 400, c = C.ink, a = 'start', halo, op = 1, children, ...rest }) {
  if (op <= 0.001) return null;
  const hl = halo ? { stroke: halo === true ? C.white : halo, 'stroke-width': 6, 'stroke-linejoin': 'round', 'paint-order': 'stroke' } : {};
  return <text x={x} y={y} font-family={FONT} font-size={s} font-weight={w} fill={c} text-anchor={a} opacity={op < 1 ? op.toFixed(3) : undefined} {...hl} {...rest}>{dichCon(children)}</text>;
}
/** Nhiều dòng chữ, mỗi dòng cách nhau lh. */
function Lines({ x, y, s = 36, lh, dong, ...rest }) {
  const k = lh || Math.round(s * 1.3);
  return <g>{dong.map((d, i) => <Tx key={i} x={x} y={y + i * k} s={s} {...rest}>{d}</Tx>)}</g>;
}
const Sub = ({ k, s }) => <tspan>{k}<tspan font-size="0.75em" dy="0.3em">{s}</tspan><tspan dy="-0.3em">{'​'}</tspan></tspan>;

/** Năm dương lịch: dấu phẩy thập phân, không dấu chấm ngăn nghìn. */
const nam = (y, d = 1) => (LA_EN ? y.toFixed(d) : y.toFixed(d).replace('.', ','));

/* ---------- mẫu chú giải ---------- */
function Mau({ x, y, kieu, mau }) {
  // y là đường chân chữ của nhãn bên cạnh; mẫu căn giữa theo chiều cao chữ.
  const cy = y - 10;
  if (kieu === 'vong') return <ellipse cx={x + 24} cy={cy} rx="24" ry="9" fill={mau} fill-opacity="0.25" stroke={mau} stroke-width="3" />;
  if (kieu === 'cham-dac') return <circle cx={x + 24} cy={cy} r="10" fill={mau} />;
  if (kieu === 'cham-rong') return <circle cx={x + 24} cy={cy} r="10" fill={C.white} stroke={mau} stroke-width="3" />;
  if (kieu === 'trang') return <circle cx={x + 24} cy={cy} r="12" fill={C.white} stroke={C.slate} stroke-width="3" />;
  if (kieu === 'huong') return <g><line x1={x} y1={cy} x2={x + 40} y2={cy} stroke={mau} stroke-width="3" /><circle cx={x + 42} cy={cy} r="6" fill={mau} /></g>;
  if (kieu === 'mat-troi') return <circle cx={x + 24} cy={cy} r="13" fill={C.orange} />;
  return <line x1={x} y1={cy} x2={x + 48} y2={cy} stroke={mau} stroke-width="5" stroke-linecap="round" stroke-dasharray={kieu === 'net-dut' ? '9 7' : undefined} />;
}
function MucChuGiai({ x, y, kieu, mau, nhan, phu, op }) {
  if (op <= 0.001) return null;
  return <g opacity={op < 1 ? op.toFixed(3) : undefined} transform={op < 1 ? `translate(${((1 - op) * 16).toFixed(1)} 0)` : undefined}>
    <Mau x={x} y={y} kieu={kieu} mau={mau} />
    <Tx x={x + 66} y={y} s={30} w={600}>{nhan}</Tx>
    {phu && <Tx x={x + 66} y={y + 38} s={30} c={C.slate}>{phu}</Tx>}
  </g>;
}
/** Chú giải mức tối giản (điện thoại): mẫu phóng 1,6 lần, chữ 60 px, dòng phụ màu xám. */
function MucTg({ x, y, kieu, mau, nhan, phu = [], op = 1 }) {
  if (op <= 0.001) return null;
  return <g opacity={op < 1 ? op.toFixed(3) : undefined}>
    <g transform={`translate(${x} ${y - 6}) scale(1.6)`}><Mau x={0} y={0} kieu={kieu} mau={mau} /></g>
    <Tx x={x + 96} y={y} s={60} w={700}>{nhan}</Tx>
    {phu.map((d, i) => <Tx key={i} x={x + 96} y={y + 72 * (i + 1)} s={60} c={C.slate}>{d}</Tx>)}
  </g>;
}
function SoDoc({ x, y, nhan, gt, c = C.ink, op = 1, lon }) {
  if (op <= 0.001) return null;
  return <g opacity={op < 1 ? op.toFixed(3) : undefined}>
    <Tx x={x} y={y} s={30} w={600} c={C.slate}>{nhan}</Tx>
    <Tx x={x} y={y + (lon ? 70 : 56)} s={lon ? 60 : 48} w={700} c={c} style="font-variant-numeric:tabular-nums">{gt}</Tx>
  </g>;
}

/* ---------- hình quỹ đạo 3D chiếu trục đo ---------- */
// Theo quy tắc đặt nhãn số 4 (camera xoay được): hình quỹ đạo không mang chữ nào. Mọi tên gọi nằm trong chú giải cố định
// ở cột bên phải, nên người xem xoay góc nhìn tới đâu cũng không có chữ đè lên hình hay đè lên bảng bên phải.

function QuyDao({ T, cam, Ndeg, pdeg, incl, ecc, hien, vetNut, vetCan, trung }) {
  const O = Ndeg * D2R, P = pdeg * D2R, ci = Math.cos(incl), si = Math.sin(incl), cO = Math.cos(O), sO = Math.sin(O);
  const orbit = (u) => {
    const r = (1 - ecc * ecc) / (1 + ecc * Math.cos(O + u - P));
    const cu = Math.cos(u), su = Math.sin(u);
    return [r * (cO * cu - sO * su * ci), r * (sO * cu + cO * su * ci), r * su * si];
  };
  const ecl = ringPaths((u) => [1.42 * Math.cos(u), 1.42 * Math.sin(u), 0], cam);
  const eq = ringPaths((u) => [1.22 * Math.cos(u), 1.22 * Math.cos(EPS) * Math.sin(u), -1.22 * Math.sin(EPS) * Math.sin(u)], cam);
  const mo = ringPaths(orbit, cam);
  const E = proj([0, 0, 0], cam), Er = 0.15 * cam.s;
  const axN = proj([0, 0.4 * Math.sin(EPS), 0.4 * Math.cos(EPS)], cam), axS = proj([0, -0.4 * Math.sin(EPS), -0.4 * Math.cos(EPS)], cam);
  const M = proj(orbit((T * TAU) / st.chuKyTrang), cam);
  const asc = proj(orbit(0), cam), desc = proj(orbit(Math.PI), cam);
  const v0 = proj([1.44, 0, 0], cam), v1 = proj([1.72, 0, 0], cam);
  const L = hien;
  const vet = (r, a0, k, dau) => {
    let d = ''; const n = 90;
    for (let j = 0; j <= n; j++) { const a = a0 + dau * (j / n) * k * TAU; const Q = proj([r * Math.cos(a), r * Math.sin(a), 0], cam); d += (j ? 'L' : 'M') + Q.x.toFixed(1) + ' ' + Q.y.toFixed(1); }
    return d;
  };
  const peri = proj(orbit(P - O), cam), apo = proj(orbit(P - O + Math.PI), cam);
  const sunA = proj([1.62, 0, 0], cam), sunB = proj([-1.62, 0, 0], cam);
  const trang = <circle cx={M.x.toFixed(1)} cy={M.y.toFixed(1)} r="13" fill={C.white} stroke={C.slate} stroke-width="3" />;
  return <g>
    <Duong d={ecl.full} fill={C.skyL} fill-opacity={(0.28 * L.ecl).toFixed(3)} stroke={C.sky} stroke-width="2" stroke-opacity={L.ecl.toFixed(3)} />
    {vetNut > 0.001 && <Duong d={vet(1.08, 0, vetNut, -1)} fill="none" stroke={C.sky} stroke-width="8" stroke-linecap="round" opacity="0.8" />}
    {vetCan > 0.001 && <Duong d={vet(1.32, 0.23 * D2R, vetCan, 1)} fill="none" stroke={C.sky} stroke-width="8" stroke-linecap="round" opacity="0.8" />}
    <Duong d={eq.back} fill="none" stroke={C.slate} stroke-width="2.5" stroke-dasharray="10 8" opacity={(L.eq * 0.6).toFixed(3)} />
    <Duong d={mo.back} fill="none" stroke={C.orange} stroke-width="4" opacity={(L.moon * 0.45).toFixed(3)} />
    {L.moon > 0 && M.d > 0 && <g opacity={L.moon.toFixed(3)}>{trang}</g>}
    <line x1={axS.x} y1={axS.y} x2={axN.x} y2={axN.y} stroke={C.navy} stroke-width="3" opacity={L.eq.toFixed(3)} />
    <circle cx={E.x} cy={E.y} r={Er} fill={C.ocean} stroke={C.white} stroke-width="3" />
    <Duong d={eq.front} fill="none" stroke={C.slate} stroke-width="2.5" stroke-dasharray="10 8" opacity={L.eq.toFixed(3)} />
    <Duong d={mo.front} fill="none" stroke={C.orange} stroke-width="4" opacity={L.moon.toFixed(3)} />
    {L.moon > 0 && M.d <= 0 && <g opacity={L.moon.toFixed(3)}>{trang}</g>}
    {L.node > 0.001 && <g opacity={L.node.toFixed(3)}>
      <line x1={asc.x} y1={asc.y} x2={desc.x} y2={desc.y} stroke={C.navy} stroke-width="3" stroke-dasharray="5 7" opacity={L.line.toFixed(3)} />
      <circle cx={asc.x} cy={asc.y} r="11" fill={C.navy} stroke={C.white} stroke-width="2" />
      {L.desc > 0.001 && <circle cx={desc.x} cy={desc.y} r="10" fill={C.white} stroke={C.navy} stroke-width="3" opacity={L.desc.toFixed(3)} />}
    </g>}
    {L.vern > 0.001 && <g opacity={L.vern.toFixed(3)}>
      <line x1={v0.x} y1={v0.y} x2={v1.x} y2={v1.y} stroke={C.slate} stroke-width="3" />
      <circle cx={v1.x} cy={v1.y} r="6" fill={C.slate} />
    </g>}
    {L.aps > 0.001 && <g opacity={L.aps.toFixed(3)}>
      <line x1={sunB.x} y1={sunB.y} x2={sunA.x} y2={sunA.y} stroke={C.slate} stroke-width="2" stroke-dasharray="3 9" />
      <line x1={peri.x} y1={peri.y} x2={apo.x} y2={apo.y} stroke={trung > 0 ? C.orange : C.navy} stroke-width={(3 + 4 * trung).toFixed(2)} />
      <circle cx={peri.x} cy={peri.y} r="11" fill={C.navy} stroke={C.white} stroke-width="2" />
      <circle cx={apo.x} cy={apo.y} r="11" fill={C.white} stroke={C.navy} stroke-width="3" />
      <circle cx={sunA.x} cy={sunA.y} r={(18 + 8 * trung).toFixed(2)} fill={C.orange} />
      <circle cx={sunB.x} cy={sunB.y} r={(18 + 8 * trung).toFixed(2)} fill={C.orange} />
    </g>}
  </g>;
}

/* ---------- khung chung ---------- */
function GhiChuQuyDao() {
  if (st.muc !== 'day-du') return null;
  const tiLe = st.phongDai ? 'Không theo tỉ lệ: độ nghiêng phóng đại 2 lần, độ dẹt 4 lần, tốc độ quay của Mặt Trăng.' : 'Không theo tỉ lệ kích thước, khoảng cách và tốc độ quay của Mặt Trăng.';
  return <Tx x={48} y={1012} s={22} c={C.slate}>{tiLe}</Tx>;
}
function DongNguon({ chu = NGUON, mau = C.slate }) {
  if (st.muc !== 'day-du') return null;
  return <Tx x={48} y={1050} s={22} c={mau}>{chu}</Tx>;
}
function DauCanh({ idCanh }) {
  const ten = st.tenCanh[idCanh] || '';
  return <g>
    <rect x="0" y="0" width={W} height="96" fill={C.navy} />
    <rect x="0" y="96" width={W} height="6" fill={C.orange} />
    {st.muc === 'day-du' && <Tx x={48} y={64} s={44} w={700} c={C.white}>{ten}</Tx>}
    {st.muc === 'toi-gian' && <Tx x={48} y={70} s={60} w={700} c={C.white}>{CANH[idCanh].ngan}</Tx>}
  </g>;
}

// Camera dùng chung cho các cảnh có quỹ đạo; tr = 1 khi đã chuyển sang nhìn từ trên xuống (cảnh cận điểm).
function camera(T, tr) {
  return {
    az: lerp(-65 + 50 * clamp((T - G) / (Pe - G), 0, 1), 0, tr) + st.gocNhin,
    el: lerp(20, 90, tr), cx: 390, cy: lerp(560, 570, tr), s: lerp(232, 190, tr),
  };
}
const iScale = () => (st.phongDai ? 2 : 1), eScale = () => (st.phongDai ? 4 : 1);
const HIEN_DU = { ecl: 1, eq: 1, moon: 1, node: 1, line: 1, desc: 1, vern: 1, bac: 1, aps: 0 };

/* ---------- cảnh 1: bìa + ba mặt phẳng ---------- */
function Bia({ T }) {
  const o = 1 - glide(T, G - 0.8, G);
  if (o <= 0.001) return null;
  const tt = st.giam ? 1.2 : T; // giảm chuyển động: hình trang trí đứng yên
  const chu = st.muc !== 'tat';
  return <g opacity={o < 1 ? o.toFixed(3) : undefined}>
    <rect x="0" y="0" width={W} height={H} fill={C.navy} />
    <g transform="translate(1060 800) rotate(-8)" opacity="0.9">
      <ellipse rx="330" ry="84" fill="none" stroke={C.sky} stroke-width="2" opacity="0.5" />
      <g transform={`rotate(${(-6 + 10 * Math.sin(tt * 0.8)).toFixed(2)})`}>
        <ellipse rx="290" ry="114" fill="none" stroke={C.orange} stroke-width="3" />
        <circle cx={(290 * Math.cos(tt * 1.6)).toFixed(1)} cy={(114 * Math.sin(tt * 1.6)).toFixed(1)} r="14" fill={C.white} />
      </g>
      <circle r="52" fill={C.ocean} stroke={C.sky} stroke-width="3" />
    </g>
    {chu && <g>
      {st.muc === 'day-du' && <Tx x={96} y={250} s={30} w={600} c={C.orange}>Biến điệu thủy triều ở quy mô nhiều năm</Tx>}
      <Lines x={96} y={350} s={76} lh={92} w={700} c={C.white} dong={['Hai chu kỳ của Mặt Trăng', 'chi phối triều cao']} />
      {st.muc === 'day-du' && <g>
        <Tx x={96} y={530} s={36} c={C.skyL}>Chu kỳ nút 18,61 năm và chu kỳ cận điểm 8,85 năm</Tx>
        <Tx x={96} y={590} s={30} c={C.sky}>Dựa theo Haigh, Eliot & Pattiaratchi (2011), J. Geophys. Res.</Tx>
      </g>}
    </g>}
    <rect x="0" y={H - 10} width={W} height="10" fill={C.orange} />
  </g>;
}

function CanhHinhHoc({ T }) {
  const cam = camera(T, 0);
  const hien = { ecl: enter(T, G + 0.3, 0.8), eq: enter(T, G + 1.8, 0.8), moon: enter(T, G + 3.6, 0.8), node: enter(T, G + 5.4, 0.8), line: 0, desc: 0, vern: enter(T, G + 5.4, 0.8), bac: enter(T, G + 1.8, 0.8), aps: 0 };
  const items = [
    [G + 0.3, 'vong', C.sky, 'Hoàng đạo', 'mặt phẳng quỹ đạo Trái Đất'],
    [G + 1.8, 'net-dut', C.slate, 'Xích đạo', 'nghiêng 23°27′ so với hoàng đạo'],
    [G + 3.6, 'net', C.orange, 'Quỹ đạo Mặt Trăng', 'nghiêng 5°9′ so với hoàng đạo'],
    [G + 3.6, 'trang', C.slate, 'Mặt Trăng', 'lúc ở bắc, lúc ở nam xích đạo'],
    [G + 5.4, 'cham-dac', C.navy, 'Điểm nút lên', 'Mặt Trăng đi từ nam lên bắc'],
    [G + 5.4, 'huong', C.slate, 'Hướng xuân phân', 'mốc cố định để đo kinh độ'],
  ];
  const du = st.muc === 'day-du';
  return <g>
    <QuyDao T={T} cam={cam} Ndeg={nodeLon(2006.46)} pdeg={0} incl={INC * iScale()} ecc={0} hien={hien} vetNut={0} vetCan={0} trung={0} />
    {du && items.map(([at, kieu, mau, nhan, phu], i) => <MucChuGiai key={i} x={790} y={160 + i * 100} kieu={kieu} mau={mau} nhan={nhan} phu={phu} op={enter(T, at, 0.7)} />)}
    {st.muc === 'toi-gian' && <g>
      <MucTg x={770} y={230} kieu="vong" mau={C.sky} nhan="Hoàng đạo" op={enter(T, G + 0.3, 0.7)} />
      <MucTg x={770} y={370} kieu="net-dut" mau={C.slate} nhan="Xích đạo" phu={['nghiêng 23°27′']} op={enter(T, G + 1.8, 0.7)} />
      <MucTg x={770} y={582} kieu="net" mau={C.orange} nhan={LA_EN ? 'Quỹ đạo Mặt Trăng' : 'Quỹ đạo'} phu={LA_EN ? ['nghiêng 5°9′'] : ['Mặt Trăng', 'nghiêng 5°9′']} op={enter(T, G + 3.6, 0.7)} />
    </g>}
    {du && <SoDoc x={790} y={780} nhan="Độ xích vĩ δ cực đại của Mặt Trăng" gt="23°27′ ± 5°9′" c={CAM_CHU} op={enter(T, G + 7.2, 0.7)} />}
    <GhiChuQuyDao />
  </g>;
}

/* ---------- cảnh 2: điểm nút lên ---------- */
function CanhDiemNut({ T }) {
  const spin = -180 * glide(T, No + 5.5, No + 8.5) - 180 * glide(T, No + 10.5, No + 13);
  const Ndeg = nodeLon(2006.46) + spin;
  const cam = camera(T, 0);
  const hien = { ...HIEN_DU, desc: enter(T, No + 0.8, 0.6), line: enter(T, No + 2.2, 0.6) };
  const n = Math.round(norm360(Ndeg)) % 360, cN = Math.cos(Ndeg * D2R), dm = fmtDM(maxDec(Ndeg));
  const du = st.muc === 'day-du';
  const cases = [
    ['N = 0°:', '23°27′ + 5°9′ = 28°36′', Math.max(0, (cN - 0.9) / 0.1)],
    ['N = 180°:', '23°27′ − 5°9′ = 18°18′', Math.max(0, (-cN - 0.9) / 0.1)],
  ];
  const oCase = enter(T, No + 4.6, 0.7);
  return <g>
    <QuyDao T={T} cam={cam} Ndeg={Ndeg} pdeg={0} incl={INC * iScale()} ecc={0} hien={hien} vetNut={0} vetCan={0} trung={0} />
    {du && <g>
      <MucChuGiai x={790} y={160} kieu="cham-dac" mau={C.navy} nhan="Điểm nút lên" phu="Mặt Trăng đi từ nam lên bắc" op={enter(T, No + 0.3, 0.7)} />
      <MucChuGiai x={790} y={256} kieu="cham-rong" mau={C.navy} nhan="Điểm nút xuống" phu="Mặt Trăng đi từ bắc xuống nam" op={enter(T, No + 0.8, 0.7)} />
      <MucChuGiai x={790} y={352} kieu="net-dut" mau={C.navy} nhan="Đường nút" phu="nối hai điểm nút, qua tâm Trái Đất" op={enter(T, No + 2.2, 0.7)} />
      <MucChuGiai x={790} y={448} kieu="huong" mau={C.slate} nhan="Hướng xuân phân" phu="N đo từ hướng này, về phía đông" op={enter(T, No + 3.8, 0.7)} />
      <SoDoc x={790} y={540} nhan="Kinh độ nút N" gt={n + '°'} c={C.navy} op={enter(T, No + 3.8, 0.7)} />
      <SoDoc x={1090} y={540} nhan="δ cực đại" gt={dm} c={CAM_CHU} op={enter(T, No + 3.8, 0.7)} />
      {oCase > 0.001 && <g opacity={oCase.toFixed(3)}>
        {cases.map(([k, f, on], i) => <g key={k}>
          <rect x="776" y={640 + i * 92} width="624" height="76" rx="10" fill={C.sky} fill-opacity={(0.25 * on).toFixed(3)} />
          <Tx x={796} y={690 + i * 92} s={32} w={700} c={C.navy}>{k}</Tx>
          <Tx x={960} y={690 + i * 92} s={32} w={600}>{f}</Tx>
        </g>)}
      </g>}
    </g>}
    {st.muc === 'toi-gian' && <g>
      <MucTg x={770} y={240} kieu="cham-dac" mau={C.navy} nhan="Điểm nút lên" op={enter(T, No + 0.3, 0.7)} />
      <MucTg x={770} y={340} kieu="cham-rong" mau={C.navy} nhan="Điểm nút xuống" op={enter(T, No + 0.8, 0.7)} />
      <Tx x={866} y={520} s={60} c={C.slate}>δ cực đại</Tx>
      <Tx x={866} y={600} s={60} w={700} c={CAM_CHU} style="font-variant-numeric:tabular-nums">{dm}</Tx>
    </g>}
    <GhiChuQuyDao />
  </g>;
}

/* ---------- cảnh 3: chu kỳ nút ---------- */
function CanhChuKyNut({ T }) {
  const k = clamp((T - Nd - 1) / (Bu - Nd - 2), 0, 1);
  const year = lerp(2006.46, 2025.08, k), Ndeg = nodeLon(year);
  const cam = camera(T, 0);
  const hien = { ...HIEN_DU, desc: 1, line: 1 };
  const box = { x0: 900, x1: 1380, y0: 570, y1: 820 }, xr = [2006.46, 2025.08], yr = [13.5, 31];
  const f = (y) => maxDec(nodeLon(y));
  const X = (y) => box.x0 + ((y - xr[0]) / (xr[1] - xr[0])) * (box.x1 - box.x0), Y = (v) => box.y1 - ((v - yr[0]) / (yr[1] - yr[0])) * (box.y1 - box.y0);
  const cur = f(year);
  const du = st.muc === 'day-du', coChu = st.muc !== 'tat';
  return <g>
    <QuyDao T={T} cam={cam} Ndeg={Ndeg} pdeg={0} incl={INC * iScale()} ecc={0} hien={hien} vetNut={k} vetCan={0} trung={0} />
    {du && <Lines x={790} y={170} s={36} dong={['Mặt phẳng quỹ đạo xoay về tây,', 'hết một vòng sau 18,61 năm.']} />}
    {du && <g>
      <SoDoc x={790} y={290} nhan="Năm" gt={nam(year)} />
      <SoDoc x={1000} y={290} nhan="Nút N" gt={Math.round(norm360(Ndeg)) % 360 + '°'} c={C.navy} />
      <SoDoc x={1180} y={290} nhan="δ cực đại" gt={fmtDM(cur)} c={CAM_CHU} />
      <MucChuGiai x={790} y={405} kieu="huong" mau={C.slate} nhan="Hướng xuân phân" op={1} />
      <MucChuGiai x={790} y={455} kieu="net" mau={C.sky} nhan="Vệt xanh: điểm nút đã lùi về tây" op={enter(T, Nd + 1.5, 0.7)} />
    </g>}
    {st.muc === 'toi-gian' && <SoDoc x={800} y={200} nhan="" gt={nam(year, 0)} lon />}
    {[18.3, 28.6].map((v) => <g key={v}>
      <line x1={box.x0} x2={box.x1} y1={Y(v)} y2={Y(v)} stroke={C.line} stroke-width="2" stroke-dasharray="8 6" />
      {du && <Tx x={box.x0 - 12} y={Y(v) + 10} s={30} c={C.slate} a="end">{v > 20 ? '28°36′' : '18°18′'}</Tx>}
    </g>)}
    <line x1={box.x0} x2={box.x1} y1={box.y1} y2={box.y1} stroke={C.slate} stroke-width="2" />
    {du && [2010, 2015, 2020, 2025].map((y) => <Tx key={y} x={X(y)} y={box.y1 + 42} s={30} c={C.slate} a="middle">{y}</Tx>)}
    {du && <Tx x={box.x0 - 110} y={box.y0 - 26} s={30} w={600} c={C.slate}>δ cực đại theo năm</Tx>}
    <Duong d={linePath(f, box, xr, yr, year)} fill="none" stroke={C.orange} stroke-width="5" stroke-linecap="round" />
    {year > xr[0] && <circle cx={X(Math.min(year, xr[1]))} cy={Y(cur)} r="10" fill={C.orange} />}
    {st.muc === 'toi-gian' && <g>
      <Tx x={box.x0} y={Y(28.6) - 98} s={60} w={600} c={CAM_CHU}>δ cực đại</Tx>
      <Tx x={box.x1} y={Y(28.6) - 20} s={60} w={600} c={C.slate} a="end">28°36′</Tx>
      <Tx x={X(2015.77)} y={Y(18.3) + 60} s={60} w={600} c={C.slate} a="middle">18°18′</Tx>
      <Tx x={box.x0} y={box.y1 + 66} s={60} c={C.slate}>2006</Tx>
      <Tx x={box.x1} y={box.y1 + 66} s={60} c={C.slate} a="end">2025</Tx>
    </g>}
    {coChu && du && <g>
      <Tx x={X(2006.46) + 8} y={Y(28.6) - 16} s={30} w={600} c={C.navy}>N = 0°: 2006</Tx>
      <Tx x={X(2015.77)} y={Y(18.3) + 40} s={30} w={600} c={C.navy} a="middle" op={enter(year, 2015.3, 0.8)}>N = 180°: 2015</Tx>
      <Tx x={X(2025.08)} y={Y(28.6) - 16} s={30} w={600} c={C.navy} a="end" op={enter(year, 2023.6, 0.8)}>2025</Tx>
    </g>}
    <GhiChuQuyDao />
  </g>;
}

/* ---------- cảnh 4: bướu triều và độ xích vĩ ---------- */
function CanhXichVi({ T }) {
  const t0 = Bu;
  const k1 = glide(T, t0 + 4.5, t0 + 6.5), k2 = glide(T, t0 + 9.5, t0 + 11);
  const dDeg = 28.6 * k1 + (18.3 - 28.6) * k2, d = dDeg * D2R, phi = 20 * D2R;
  const lam = (TAU * (T - t0)) / 3.2; // Trái Đất tự quay (nhanh hơn thực để thấy được)
  const h = (l) => { const c = Math.cos(phi) * Math.cos(l) * Math.cos(d) + Math.sin(phi) * Math.sin(d); return (3 * c * c - 1) / 2; };
  const cx = 360, cy = 620, R = 150;
  const sx = cx + R * Math.cos(phi) * Math.cos(lam), sy = cy - R * Math.sin(phi), sau = Math.sin(lam) > 0;
  const mx = cx + 330 * Math.cos(d), my = cy - 330 * Math.sin(d);
  const box = { x0: 860, x1: 1380, y0: 520, y1: 760 }, xr = [0, 24.84], yr = [-0.7, 1.2];
  const f = (t) => h((t / 24.84) * TAU);
  const X = (t) => box.x0 + (t / 24.84) * (box.x1 - box.x0), Y = (v) => box.y1 - ((v - yr[0]) / (yr[1] - yr[0])) * (box.y1 - box.y0);
  const th = ((((lam % TAU) + TAU) % TAU) / TAU) * 24.84;
  const states = [
    [t0 + 0.4, t0 + 4.9, ['Mặt Trăng trên xích đạo (δ = 0°): hai lần nước lớn trong ngày gần bằng nhau.']],
    [t0 + 6.3, t0 + 9.9, ['δ = 28°36′, năm N = 0°: hai lần nước lớn chênh lệch mạnh,', 'tính nhật triều tăng.']],
    [t0 + 10.8, Co + 1, ['δ = 18°18′, năm N = 180°: chênh lệch ít hơn,', 'bán nhật triều trội hơn.']],
  ];
  const tram = <circle cx={sx.toFixed(1)} cy={sy.toFixed(1)} r="13" fill={C.orange} stroke={C.white} stroke-width="3" />;
  const du = st.muc === 'day-du';
  return <g>
    {du && states.map(([a, b, dong]) => <Lines key={a} x={48} y={168} s={36} dong={dong} op={vis(T, a, b, 0.5)} />)}
    <line x1={cx} y1={cy} x2={mx} y2={my} stroke={C.slate} stroke-width="2" stroke-dasharray="8 8" />
    <line x1={cx} y1={cy} x2={cx + 330} y2={cy} stroke={C.line} stroke-width="2" />
    <ellipse cx={cx} cy={cy} rx={R * 1.55} ry={R * 0.8} transform={`rotate(${(-dDeg).toFixed(2)} ${cx} ${cy})`} fill={C.skyL} fill-opacity="0.6" stroke={C.sky} stroke-width="3" />
    {sau && <g opacity="0.35">{tram}</g>}
    <circle cx={cx} cy={cy} r={R} fill={C.ocean} />
    <line x1={cx} y1={cy - R - 50} x2={cx} y2={cy + R + 50} stroke={C.navy} stroke-width="3" />
    <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke={C.white} stroke-width="2" stroke-dasharray="6 6" opacity="0.7" />
    <line x1={cx - R * Math.cos(phi)} y1={sy} x2={cx + R * Math.cos(phi)} y2={sy} stroke={C.orange} stroke-width="2" opacity="0.8" />
    {!sau && tram}
    <circle cx={mx.toFixed(1)} cy={my.toFixed(1)} r="30" fill={C.white} stroke={C.slate} stroke-width="3" />
    {du && <g>
      <Tx x={cx + 12} y={cy - R - 28} s={30} w={700} c={C.navy}>Bắc</Tx>
      <Tx x={mx} y={my - 46} s={30} w={600} a="middle" halo>Mặt Trăng</Tx>
      <Tx x={cx - R - 24} y={sy - 12} s={30} w={600} c={CAM_CHU} a="end" halo>20°N</Tx>
      <Tx x={cx + R + 24} y={cy + 66} s={30} w={600} c={CAM_CHU} halo>δ = {fmtDM(Math.max(0, dDeg))}</Tx>
      <Lines x={48} y={870} s={36} c={C.ocean} w={600} dong={['Nước phình về phía Mặt Trăng', 'và phía đối diện']} />
    </g>}
    {st.muc === 'toi-gian' && <g>
      <Tx x={860} y={360} s={60} w={700} c={CAM_CHU}>δ = {fmtDM(Math.max(0, dDeg))}</Tx>
      <Tx x={mx} y={my - 48} s={60} w={600} a="middle" halo>Mặt Trăng</Tx>
      <Tx x={48} y={190} s={60} w={700} c={C.navy}>Hai lần nước lớn 1 và 2</Tx>
      {[[t0, t0 + 4.9, 'gần bằng nhau'], [t0 + 6.3, t0 + 9.9, 'chênh nhau nhiều'], [t0 + 10.8, Co + 1, 'chênh nhau ít hơn']].map(([a, b, s]) => <Tx key={s} x={48} y={266} s={60} c={C.ocean} op={a === t0 ? 1 - glide(T, b - 0.5, b) : vis(T, a, b, 0.5)}>{s}</Tx>)}
      <Tx x={X(0) + 34} y={Y(f(0)) - 24} s={60} w={700} c={C.navy} halo>1</Tx>
      <Tx x={X(12.42)} y={Y(f(12.42)) - 24} s={60} w={700} c={C.navy} a="middle" halo>2</Tx>
    </g>}
    {du && <Lines x={box.x0 - 40} y={box.y0 - 80} s={30} w={600} c={C.slate} dong={['Mực nước tại điểm 20°N', 'trong một ngày Mặt Trăng']} />}
    <line x1={box.x0} x2={box.x1} y1={Y(0)} y2={Y(0)} stroke={C.line} stroke-width="2" />
    <line x1={box.x0} x2={box.x1} y1={box.y1 + 16} y2={box.y1 + 16} stroke={C.slate} stroke-width="2" />
    {du && [0, 6, 12, 18, 24].map((t) => <Tx key={t} x={X(t)} y={box.y1 + 56} s={30} c={C.slate} a="middle">{t} h</Tx>)}
    <Duong d={linePath(f, box, xr, yr, 24.84)} fill="none" stroke={C.ocean} stroke-width="5" stroke-linecap="round" />
    <circle cx={X(th).toFixed(1)} cy={Y(f(th)).toFixed(1)} r="11" fill={C.orange} />
    {du && <g>
      <Tx x={X(0)} y={Y(f(0)) - 22} s={30} w={600} c={C.navy} halo>Nước lớn 1</Tx>
      <Tx x={X(12.42)} y={Y(f(12.42)) - 22} s={30} w={600} c={C.navy} a="middle" halo>Nước lớn 2</Tx>
    </g>}
    {du && <Tx x={48} y={1012} s={22} c={C.slate}>Mô hình triều cân bằng, lý tưởng hóa, không theo tỉ lệ; Trái Đất quay nhanh hơn thực.</Tx>}
  </g>;
}

/* ---------- cảnh 5: hệ số nút ---------- */
function CanhHeSoNut({ T }) {
  const k = clamp((T - Co - 0.8) / (Di - Co - 1.6), 0, 1);
  const year = lerp(2006.46, 2025.08, k), Ndeg = nodeLon(year), cN = Math.cos(Ndeg * D2R);
  const cam = camera(T, 0);
  const hien = { ...HIEN_DU, vern: 0 };
  const rows = [
    ['K', '1', 'nhật triều', HE_SO.K1(Ndeg), C.sky],
    ['O', '1', 'nhật triều', HE_SO.O1(Ndeg), C.sky],
    ['M', '2', 'bán nhật triều', HE_SO.M2(Ndeg), C.navy],
  ];
  const x0 = 900, unit = 380, tg = st.muc === 'toi-gian', du = st.muc === 'day-du';
  const tt = cN > 0.3 ? 'δ lớn: nhật triều mạnh lên' : cN < -0.3 ? 'δ nhỏ: bán nhật triều mạnh lên' : '';
  return <g>
    <QuyDao T={T} cam={cam} Ndeg={Ndeg} pdeg={0} incl={INC * iScale()} ecc={0} hien={hien} vetNut={0} vetCan={0} trung={0} />
    {du && <g>
      <SoDoc x={790} y={160} nhan="Năm" gt={nam(year)} />
      <SoDoc x={1000} y={160} nhan="Nút N" gt={Math.round(norm360(Ndeg)) % 360 + '°'} c={C.navy} />
      <Tx x={790} y={300} s={30} w={600} c={cN > 0 ? C.ocean : C.navy}>{tt}</Tx>
      <Tx x={790} y={362} s={30} w={600} c={C.slate}>Hệ số nút f (biên độ so với trung bình)</Tx>
    </g>}
    <line x1={x0 + unit} x2={x0 + unit} y1={tg ? 330 : 390} y2={tg ? 900 : 860} stroke={C.slate} stroke-width="2" />
    {rows.map(([ky, so, loai, f, mau], i) => {
      const y = (tg ? 360 : 410) + i * (tg ? 180 : 150);
      return <g key={ky}>
        {st.muc !== 'tat' && <Tx x={790} y={y + (tg ? 52 : 36)} s={tg ? 60 : 40} w={700}><Sub k={ky} s={so} /></Tx>}
        <rect x={x0} y={y} width={(f * unit).toFixed(1)} height={tg ? 64 : 44} rx="6" fill={mau} />
        {du && <Tx x={x0} y={y + 84} s={30} c={C.ink} style="font-variant-numeric:tabular-nums">f = {vn(f, 3)}<tspan fill={C.slate}>{'\u00a0\u00a0·\u00a0\u00a0' + dich(loai)}</tspan></Tx>}
        {tg && <Tx x={x0} y={y + 122} s={60} c={C.slate} halo>{loai}</Tx>}
      </g>;
    })}
    {du && <Tx x={x0 + unit} y={900} s={30} w={600} c={C.slate} a="middle">f = 1</Tx>}
    {tg && <Tx x={x0 + unit} y={306} s={60} w={600} c={C.slate} a="middle">f = 1</Tx>}
    <GhiChuQuyDao />
  </g>;
}

/* ---------- cảnh 6: khoảng cách ---------- */
function CanhKhoangCach({ T }) {
  const t0 = Di, du = st.muc === 'day-du', tg = st.muc === 'toi-gian';
  const rows = [
    { at: t0 + 1.0, km: KM.can, nhan: 'Cận điểm', so: '≈ 363.300 km' },
    { at: t0 + 1.8, km: KM.vien, nhan: 'Viễn điểm', so: '≈ 405.500 km' },
  ];
  const bars = [
    { at: t0 + 3.4, nhan: 'Cận điểm', v: Math.pow(KM.tb / KM.can, 3), mau: C.orange },
    { at: t0 + 3.8, nhan: 'Trung bình', v: 1, mau: C.slate },
    { at: t0 + 4.2, nhan: 'Viễn điểm', v: Math.pow(KM.tb / KM.vien, 3), mau: C.sky },
  ];
  return <g>
    {du && <Lines x={48} y={168} s={36} dong={['Gần hơn 5,5% nhưng lực tạo triều mạnh hơn khoảng 18%:', 'lực tạo triều tỉ lệ với 1/r³.']} op={enter(T, t0 + 0.2, 0.6)} />}
    {rows.map((r, i) => {
      const k = enter(T, r.at, 0.9), y = 330 + i * 130, x = 120 + r.km / 400, xm = 120 + (x - 120) * k;
      if (k <= 0.001) return null;
      return <g key={r.nhan} opacity={k.toFixed(3)}>
        <circle cx="120" cy={y} r="44" fill={C.ocean} />
        <line x1="170" y1={y} x2={(xm - 20).toFixed(1)} y2={y} stroke={C.slate} stroke-width="2" stroke-dasharray="6 8" />
        <circle cx={xm.toFixed(1)} cy={y} r="14" fill={C.white} stroke={C.slate} stroke-width="3" />
        {du && <Tx x={(120 + x) / 2} y={y - 20} s={30} w={600} a="middle">{r.nhan} <tspan fill={C.slate} font-weight="400">{dich(r.so)}</tspan></Tx>}
        {tg && <Tx x={(120 + x) / 2} y={y - 26} s={60} w={600} a="middle" halo>{r.nhan} <tspan fill={C.slate} font-weight="400">{dich(r.so).replace('≈ ', '')}</tspan></Tx>}
      </g>;
    })}
    {du && <Tx x={48} y={612} s={30} w={600} c={C.slate} op={enter(T, t0 + 3.2, 0.6)}>Lực tạo triều của Mặt Trăng so với khi ở khoảng cách trung bình 384.400 km</Tx>}
    {tg && <Tx x={48} y={616} s={60} w={600} c={C.slate} op={enter(T, t0 + 3.2, 0.6)}>Lực tạo triều so với trung bình</Tx>}
    {bars.map((b, i) => {
      const k = enter(T, b.at, 1.0), y = 660 + i * 92, xb = tg ? 390 : 300, dv = tg ? 640 : 720;
      if (k <= 0.001) return null;
      return <g key={b.nhan} opacity={k.toFixed(3)}>
        {st.muc !== 'tat' && <Tx x={48} y={y + (tg ? 46 : 34)} s={tg ? 60 : 30} w={600}>{b.nhan}</Tx>}
        <rect x={xb} y={y} width={(b.v * dv * k).toFixed(1)} height="48" rx="6" fill={b.mau} />
        {st.muc !== 'tat' && <Tx x={xb + b.v * dv * k + 20} y={y + (tg ? 46 : 36)} s={tg ? 60 : 36} w={700} style="font-variant-numeric:tabular-nums">{vn(b.v, 3)}</Tx>}
      </g>;
    })}
    {du && <Tx x={48} y={1012} s={22} c={C.slate}>Không theo tỉ lệ kích thước; khoảng cách: 1 px = 400 km tính từ tâm Trái Đất.</Tx>}
    <DongNguon chu={NGUON_KC} />
  </g>;
}

/* ---------- cảnh 7: chu kỳ cận điểm ---------- */
const DINH_CAN = [2015.65, 2020.08, 2024.5];
function CanhCanDiem({ T }) {
  const tr = glide(T, Pe, Pe + 2);
  const k = clamp((T - Pe - 2.2) / (Ti - Pe - 3), 0, 1);
  const pYear = lerp(2015.65, 2024.5, k), pdeg = perigeeLon(pYear);
  const cam = camera(T, tr);
  const lo = 1 - tr;
  const hien = { ecl: 1, eq: lo, moon: 1, node: 0, line: 0, desc: 0, vern: 0, bac: lo, aps: enter(T, Pe + 1.6, 0.8) };
  const trung = Math.max(0, (Math.cos(2 * pdeg * D2R) - 0.93) / 0.07);
  const box = { x0: 1000, x1: 1380, y0: 600, y1: 840 }, xr = [2015.65, 2024.5], yr = [-1.15, 1.15];
  const f = (y) => Math.cos(2 * perigeeLon(y) * D2R);
  const X = (y) => box.x0 + ((y - xr[0]) / (xr[1] - xr[0])) * (box.x1 - box.x0), Y = (v) => box.y1 - ((v - yr[0]) / (yr[1] - yr[0])) * (box.y1 - box.y0);
  // Nhãn "trùng hướng" hiện trong cửa sổ ±0,8 năm quanh mỗi đỉnh (≈ 2,2 s), không bật tắt theo ngưỡng.
  const oTrung = DINH_CAN.reduce((m, p) => Math.max(m, clamp((0.8 - Math.abs(pYear - p)) / 0.2, 0, 1)), 0) * enter(T, Pe + 1.6, 0.6);
  const du = st.muc === 'day-du';
  return <g>
    <QuyDao T={T} cam={cam} Ndeg={0} pdeg={pdeg} incl={INC * iScale() * (1 - tr)} ecc={ECC * eScale() * tr} hien={hien} vetNut={0} vetCan={k} trung={trung} />
    {du && <Lines x={48} y={164} s={36} w={700} c={CAM_CHU} op={oTrung} dong={['Đường cận–viễn điểm trùng hướng', 'xuân phân – thu phân']} />}
    {du && <g>
      <Lines x={790} y={170} s={36} dong={['Đường cận–viễn điểm xoay về đông,', 'hết một vòng sau 8,85 năm.']} />
      <SoDoc x={790} y={290} nhan="Năm" gt={nam(pYear)} />
      <SoDoc x={1010} y={290} nhan="Cận điểm p" gt={Math.round(norm360(pdeg)) % 360 + '°'} c={CAM_CHU} />
      <MucChuGiai x={790} y={450} kieu="cham-dac" mau={C.navy} nhan="Cận điểm" op={1} />
      <MucChuGiai x={1090} y={450} kieu="cham-rong" mau={C.navy} nhan="Viễn điểm" op={1} />
      <MucChuGiai x={790} y={510} kieu="mat-troi" mau={C.orange} nhan="Mặt Trời: xuân phân, thu phân" op={hien.aps} />
      <Tx x={box.x0 - 14} y={Y(1) + 10} s={30} c={C.slate} a="end">Trùng</Tx>
      <Tx x={box.x0 - 14} y={Y(-1) + 10} s={30} c={C.slate} a="end">Vuông góc</Tx>
      {[2016, 2020, 2024].map((y) => <Tx key={y} x={X(y)} y={box.y1 + 62} s={30} c={C.slate} a="middle">{y}</Tx>)}
    </g>}
    {st.muc === 'toi-gian' && <g>
      <SoDoc x={866} y={130} nhan="" gt={nam(pYear, 0)} lon />
      <MucTg x={770} y={300} kieu="cham-dac" mau={C.navy} nhan="Cận điểm" op={hien.aps} />
      <MucTg x={770} y={385} kieu="cham-rong" mau={C.navy} nhan="Viễn điểm" op={hien.aps} />
      <MucTg x={770} y={470} kieu="mat-troi" mau={C.orange} nhan="Mặt Trời" op={hien.aps} />
      <Tx x={(X(2015.65) + X(2020.08)) / 2} y={Y(1) - 34} s={60} w={600} c={C.navy} a="middle" op={enter(pYear, 2020.1, 0.4)}>4,4 năm</Tx>
      <Tx x={box.x0} y={box.y1 + 84} s={60} c={C.slate}>2016</Tx>
      <Tx x={box.x1} y={box.y1 + 84} s={60} c={C.slate} a="end">2024</Tx>
    </g>}
    <line x1={box.x0} x2={box.x1} y1={box.y1 + 20} y2={box.y1 + 20} stroke={C.slate} stroke-width="2" />
    <Duong d={linePath(f, box, xr, yr, pYear)} fill="none" stroke={C.orange} stroke-width="5" stroke-linecap="round" />
    {DINH_CAN.map((p) => <circle key={p} cx={X(p)} cy={Y(1)} r="10" fill={C.navy} opacity={pYear >= p - 0.02 ? 1 : 0} />)}
    {du && [[2015.65, 2020.08, 2020.1], [2020.08, 2024.5, 2024.45]].map(([a, b, hienTu]) => {
      const o = enter(pYear, hienTu, 0.4);
      if (o <= 0.001) return null;
      return <g key={a} opacity={o.toFixed(3)}>
        <line x1={X(a)} x2={X(b)} y1={Y(1) - 30} y2={Y(1) - 30} stroke={C.navy} stroke-width="2" />
        <Tx x={(X(a) + X(b)) / 2} y={Y(1) - 42} s={30} w={600} c={C.navy} a="middle">4,4 năm</Tx>
      </g>;
    })}
    <GhiChuQuyDao />
  </g>;
}

/* ---------- cảnh 8: tổng hợp ---------- */
function CanhTongHop({ T }) {
  const t0 = Ti, du = st.muc === 'day-du';
  const box = { x0: 170, x1: 1380, y0: 330, y1: 820 }, xr = [1990, 2036], yr = [-1.6, 1.6];
  // S-03: vùng bán nhật triều thì thành phần nút ngược pha (M₂: f lớn nhất khi N = 180°).
  const dau = st.vung === 'ban-nhat' ? -1 : 1;
  const nod = (y) => dau * Math.cos((TAU * (y - 2006.46)) / 18.61);
  const per = (y) => 0.4 * Math.cos((TAU * (y - 2015.65)) / 4.425); // biên độ 0,4: minh họa, không theo số đo
  const sum = (y) => nod(y) + per(y);
  const k1 = draw(T, t0 + 0.6, t0 + 3.4), k2 = draw(T, t0 + 3.6, t0 + 6), k3 = draw(T, t0 + 6.3, t0 + 9);
  const up = (k) => xr[0] + k * (xr[1] - xr[0]);
  const mo = 1 - 0.6 * enter(T, t0 + 6.3, 0.8);
  const X = (y) => box.x0 + ((y - xr[0]) / (xr[1] - xr[0])) * (box.x1 - box.x0), Y = (v) => box.y1 - ((v - yr[0]) / (yr[1] - yr[0])) * (box.y1 - box.y0);
  const nay = st.namNay != null && st.namNay >= xr[0] && st.namNay <= xr[1] ? st.namNay : null;
  const dinh = dau > 0 ? [[2006.46, '2006'], [2025.08, '2025']] : [[1997.16, '1997'], [2015.77, '2015'], [2034.38, '2034']];
  return <g>
    {du && <g>
      <MucChuGiai x={48} y={160} kieu="net" mau={C.sky} nhan="Chu kỳ nút 18,61 năm" op={enter(T, t0 + 0.4)} />
      <MucChuGiai x={520} y={160} kieu="net" mau={C.orange} nhan="Chu kỳ khoảng 4,4 năm" op={enter(T, t0 + 3.4)} />
      <MucChuGiai x={1010} y={160} kieu="net" mau={C.navy} nhan="Tổng hợp" op={enter(T, t0 + 6.1)} />
      <Tx x={48} y={238} s={36} w={600} c={C.navy}>{dau > 0 ? 'Vùng nhật triều: dao động nút lên đỉnh khi N = 0°.' : 'Vùng bán nhật triều: dao động nút lên đỉnh khi N = 180°.'}</Tx>
    </g>}
    {st.muc === 'toi-gian' && <g>
      <Tx x={48} y={200} s={60} w={700} c={C.navy}>{dau > 0 ? 'Mực triều cao, vùng nhật triều' : 'Mực triều cao, vùng bán nhật triều'}</Tx>
      <MucTg x={48} y={914} kieu="net" mau={C.sky} nhan="18,61 năm" op={enter(T, t0 + 0.4)} />
      <MucTg x={530} y={914} kieu="net" mau={C.orange} nhan="4,4 năm" op={enter(T, t0 + 3.4)} />
      <MucTg x={950} y={914} kieu="net" mau={C.navy} nhan="Tổng hợp" op={enter(T, t0 + 6.1)} />
      {dinh.map(([y, s]) => <Tx key={s} x={X(y)} y={Y(1.4) - 24} s={60} w={600} c={C.ocean} a="middle" halo op={up(k1) > y ? 1 : 0}>{s}</Tx>)}
    </g>}
    <line x1={box.x0} x2={box.x1} y1={Y(0)} y2={Y(0)} stroke={C.line} stroke-width="2" />
    <line x1={box.x0} x2={box.x0} y1={box.y0} y2={box.y1} stroke={C.slate} stroke-width="2" />
    {du && <Tx x={0} y={0} s={30} c={C.slate} a="middle" transform={`translate(${box.x0 - 40} ${(box.y0 + box.y1) / 2}) rotate(-90)`}>Mực nước triều cao (tương đối)</Tx>}
    {du && [1990, 2000, 2010, 2020, 2030].map((y) => <Tx key={y} x={X(y)} y={box.y1 + 44} s={30} c={C.slate} a="middle">{y}</Tx>)}
    {nay != null && <g opacity={enter(T, t0 + 1.2).toFixed(3)}>
      <line x1={X(nay)} x2={X(nay)} y1={box.y0} y2={box.y1} stroke={C.slate} stroke-width="2" stroke-dasharray="6 8" />
      {du && <Tx x={X(nay) + 10} y={box.y0 + 28} s={30} w={600} c={C.slate} halo>Hiện tại</Tx>}
    </g>}
    <Duong d={linePath(nod, box, xr, yr, up(k1))} fill="none" stroke={C.sky} stroke-width="5" opacity={mo.toFixed(3)} stroke-linecap="round" />
    <Duong d={linePath(per, box, xr, yr, up(k2))} fill="none" stroke={C.orange} stroke-width="4" opacity={mo.toFixed(3)} stroke-linecap="round" />
    <Duong d={linePath(sum, box, xr, yr, up(k3), 400)} fill="none" stroke={C.navy} stroke-width="6" stroke-linecap="round" />
    {du && dinh.map(([y, s]) => <Tx key={s} x={X(y)} y={Y(1.4) - 16} s={30} w={600} c={C.ocean} a="middle" halo op={up(k1) > y ? mo : 0}>{s}</Tx>)}
    {du && <Tx x={48} y={1012} s={22} c={C.slate}>Sơ đồ minh họa: biên độ minh họa, không theo số đo.</Tx>}
    <DongNguon />
  </g>;
}

/* ---------- cảnh 9: mỗi chu kỳ quan trọng ở đâu ---------- */
function Spark({ x, y, f, k, mau, w = 590 }) {
  let d = ''; const n = 120, end = Math.max(k, 0.001);
  for (let j = 0; j <= n; j++) { const u = (j / n) * end; d += (j ? 'L' : 'M') + (x + u * w).toFixed(1) + ' ' + (y - 34 * f(u)).toFixed(1); }
  return <Duong d={d} fill="none" stroke={mau} stroke-width="5" stroke-linecap="round" />;
}
function CanhVung({ T }) {
  const t0 = Re, du = st.muc === 'day-du', tg = st.muc === 'toi-gian', S = SO_LIEU_CHO_DOI_CHIEU;
  const the = (i) => enter(T, t0 + 0.3 + i * 1.4, 0.7);
  const k1 = draw(T, t0 + 1, t0 + 4), k2 = draw(T, t0 + 2.4, t0 + 5.4);
  const tieuDe1 = S.daXacNhan ? ['Lớn nhất ở vùng nhật triều', 'có độ lớn triều ' + S.nguongNhatTrieu] : ['Ảnh hưởng lớn nhất ở vùng', 'nhật triều có độ lớn triều lớn'];
  const tieuDe2 = S.daXacNhan ? ['Lớn nhất ở vùng bán nhật triều', 'có độ lớn triều ' + S.nguongBanNhatTrieu] : ['Lớn nhất ở vùng bán nhật triều', 'có độ lớn triều lớn'];
  const rows = [
    [t0 + 4.2, 'Dạng triều', ['F = (K₁ + O₁)/(M₂ + S₂). F < 0,25: bán nhật triều;', 'F > 3: nhật triều (Pugh, 2004).']],
    [t0 + 5.6, 'Vịnh Bắc Bộ', S.daXacNhan ? S.bacHai : ['Bắc Hải (Vịnh Bắc Bộ): nhật triều điển hình,', 'một trạm ví dụ của bài báo cho chu kỳ 18,61 năm.']],
    [t0 + 6.3, 'Việt Nam', HON_DAU],
    [t0 + 7.4, 'Ý nghĩa', S.daXacNhan ? S.eliot : ['Dao động nút chỉ vài xentimét vẫn làm khả năng', 'ngập cực đoan đổi đáng kể (Eliot, 2010).']],
  ];
  // Mức tối giản (điện thoại): mỗi thẻ 5 dòng 60 px: nguyên nhân, dạng triều, hệ số F, độ lớn triều, chu kỳ lên đỉnh
  // (chu kỳ cận điểm 8,85 năm làm triều cao dao động khoảng 4,4 năm, theo Haigh và nnk., 2011).
  const DONG_NUT = ['Do điểm nút xoay', 'Nhật triều', 'F > 3', 'Độ lớn triều ' + S.nguongNhatTrieu, 'Đỉnh mỗi 18,61 năm'];
  const DONG_CAN_DIEM = ['Do cận điểm xoay', 'Bán nhật triều', 'F < 0,25', 'Độ lớn triều ' + S.nguongBanNhatTrieu, 'Đỉnh mỗi 4,4 năm'];
  const TheTomTat = ({ x, dong }) => <g>{dong.map((d, j) => (
    <Tx key={j} x={x} y={410 + j * 80} s={60} w={j === 1 ? 700 : 400} c={j === 1 ? C.ocean : C.ink} op={enter(T, t0 + 2.6 + j * 0.8, 0.7)}>{d}</Tx>
  ))}</g>;
  const Card = ({ i, x, children }) => {
    const o = the(i);
    if (o <= 0.001) return null;
    return <g opacity={o.toFixed(3)} transform={`translate(0 ${((1 - o) * 20).toFixed(1)})`}>
      <rect x={x} y="132" width="652" height={tg ? 650 : 450} rx="12" fill={C.white} stroke={C.line} stroke-width="2" />
      {children}
    </g>;
  };
  return <g>
    <Card i={0} x={48}>
      {st.muc !== 'tat' && <Tx x={80} y={tg ? 220 : 186} s={tg ? 60 : 30} w={700} c={C.ocean}>{tg ? '18,61 năm' : '18,61 năm: chu kỳ nút'}</Tx>}
      {du && <Lines x={80} y={240} s={36} w={700} dong={tieuDe1} />}
      <Spark x={80} y={tg ? 300 : 370} f={(u) => Math.cos(TAU * u * 1.5)} k={k1} mau={C.sky} />
      <Spark x={80} y={tg ? 300 : 370} f={(u) => -Math.cos(TAU * u * 1.5)} k={k1} mau={C.navy} />
      {tg && <TheTomTat x={80} dong={DONG_NUT} />}
      {du && <g>
        <MucChuGiai x={80} y={460} kieu="net" mau={C.sky} nhan="Nhật triều: đỉnh khi N = 0°" op={1} />
        <MucChuGiai x={80} y={510} kieu="net" mau={C.navy} nhan="Bán nhật triều: đỉnh khi N = 180°" op={1} />
      </g>}
    </Card>
    <Card i={1} x={740}>
      {st.muc !== 'tat' && <Tx x={772} y={tg ? 220 : 186} s={tg ? 60 : 30} w={700} c={CAM_CHU}>{tg ? '8,85 năm' : '8,85 năm: chu kỳ cận điểm'}</Tx>}
      {du && <Lines x={772} y={240} s={36} w={700} dong={tieuDe2} />}
      <Spark x={772} y={tg ? 300 : 370} f={(u) => Math.cos(TAU * u * 6.3)} k={k2} mau={C.orange} />
      {du && <Lines x={772} y={462} s={36} dong={['Cứ 4,4 năm cận điểm lại trùng', 'hướng xuân phân – thu phân:', 'bán nhật triều lên đỉnh.']} />}
      {tg && <TheTomTat x={772} dong={DONG_CAN_DIEM} />}
    </Card>
    {tg && <Tx x={48} y={880} s={60} w={700} c={C.ocean} op={enter(T, t0 + 6.3, 0.8)}>Nhật triều điển hình: Bắc Hải, Hòn Dấu</Tx>}
    {du && rows.map(([at, khoa, dong]) => {
      const o = enter(T, at, 0.8), i = rows.findIndex((r) => r[1] === khoa);
      return <g key={khoa} opacity={o.toFixed(3)}>
        <Tx x={48} y={620 + i * 100} s={30} w={700} c={C.ocean}>{khoa}</Tx>
        <Lines x={300} y={620 + i * 100} s={36} lh={46} dong={dong} />
      </g>;
    })}
    <DongNguon />
  </g>;
}

/* ---------- cảnh 10: tóm tắt ---------- */
function CanhTomTat({ T }) {
  const t0 = Cl, du = st.muc === 'day-du', tg = st.muc === 'toi-gian';
  const o = (a) => enter(T, t0 + a, 0.6);
  return <g>
    <rect x="0" y="102" width={W} height={H - 102} fill={C.navy} />
    {du && <g>
      <g opacity={o(0.2).toFixed(3)}>
        <Tx x={48} y={210} s={36} w={700} c={C.orange}>18,61 năm</Tx>
        <Lines x={300} y={210} s={36} c={C.white} dong={['Mặt phẳng quỹ đạo Mặt Trăng xoay: δ cực đại', 'đổi từ 18°18′ đến 28°36′, rõ nhất ở vùng nhật triều.']} />
      </g>
      <g opacity={o(1.0).toFixed(3)}>
        <Tx x={48} y={360} s={36} w={700} c={C.orange}>8,85 năm</Tx>
        <Lines x={300} y={360} s={36} c={C.white} dong={['Đường cận–viễn điểm xoay: khoảng 4,4 năm lại trùng hướng', 'xuân phân – thu phân, mạnh ở vùng bán nhật triều.']} />
      </g>
      <rect x="48" y="460" width="1344" height="2" fill={C.ocean} opacity={o(1.8).toFixed(3)} />
      <g opacity={o(2.2).toFixed(3)}>
        <Tx x={48} y={540} s={30} w={600} c={C.sky}>N = 0°: δ cực đại lớn nhất</Tx>
        <Tx x={620} y={540} s={36} w={700} c={C.white}>1969 · 1987 · 2006 · 2025</Tx>
        <Tx x={48} y={610} s={30} w={600} c={C.sky}>N = 180°: δ cực đại nhỏ nhất</Tx>
        <Tx x={620} y={610} s={36} w={700} c={C.white}>1978 · 1997 · 2015 · 2034</Tx>
        <Tx x={48} y={672} s={30} c={C.skyL}>Năm dương lịch chứa thời điểm đó; ví dụ N = 0° rơi vào cuối năm 1987.</Tx>
      </g>
      <g opacity={o(3.0).toFixed(3)}>
        <Tx x={48} y={780} s={36} w={600} c={C.white}>Dự báo ngập do triều cần tính cả hai chu kỳ.</Tx>
      </g>
      <DongNguon mau={C.skyL} />
    </g>}
    {tg && <g>
      <Tx x={48} y={220} s={60} w={700} c={C.orange}>18,61 năm</Tx>
      <Lines x={48} y={300} s={60} lh={78} c={C.white} op={o(0.4)} dong={['Mặt phẳng quỹ đạo Mặt Trăng xoay', 'Rõ nhất ở vùng nhật triều']} />
      <Tx x={48} y={500} s={60} w={700} c={C.orange}>8,85 năm</Tx>
      <Lines x={48} y={580} s={60} lh={78} c={C.white} op={o(1.4)} dong={['Đường cận–viễn điểm xoay', 'Rõ nhất ở vùng bán nhật triều']} />
      <rect x="48" y="720" width="1344" height="3" fill={C.ocean} opacity={o(2.4).toFixed(3)} />
      <Tx x={48} y={820} s={60} w={600} c={C.skyL} op={o(2.6)}>Dự báo ngập cần cả hai chu kỳ</Tx>
    </g>}
  </g>;
}

/* ---------- sân khấu ---------- */
const VE = {
  'hinh-hoc': CanhHinhHoc, 'diem-nut': CanhDiemNut, 'chu-ky-nut': CanhChuKyNut, 'xich-vi': CanhXichVi, 'he-so-nut': CanhHeSoNut,
  'khoang-cach': CanhKhoangCach, 'can-diem': CanhCanDiem, 'tong-hop': CanhTongHop, 'vung': CanhVung, 'tom-tat': CanhTomTat,
};
const CO_NGUON_RIENG = { 'khoang-cach': 1, 'tong-hop': 1, 'vung': 1, 'tom-tat': 1 };

export function SanKhau({ T, idCanh }) {
  const Canh = VE[idCanh] || CanhHinhHoc;
  const laBia = idCanh === 'hinh-hoc' && T < G;
  const ten = laBia ? dich('Bìa: Hai chu kỳ của Mặt Trăng chi phối triều cao') : (st.tenCanh[idCanh] || '').replace(/([^?.!])$/, '$1.') + ' ' + dich((CANH[idCanh] || CANH['hinh-hoc']).aria);
  return <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ten} style="position:absolute;left:0;top:0;display:block">
    <rect x="0" y="0" width={W} height={H} fill={C.white} />
    <Canh T={T} />
    <DauCanh idCanh={idCanh} />
    {!CO_NGUON_RIENG[idCanh] && <DongNguon />}
    {idCanh === 'hinh-hoc' && <Bia T={T} />}
  </svg>;
}

/* ---------- điều khiển và đăng ký với bộ khung ---------- */
// S-10, S-11: điều khiển qua bộ khung, không lưu vào bộ nhớ trình duyệt, không biến toàn cục.
const DK_QUY_DAO = [
  { id: 'mat-trang', loai: 'truot', nhan: dich('Mặt Trăng quay 1 vòng'), min: 1, max: 15, buoc: 0.5, giaTri: 6.5, donVi: 's', thapPhan: 1 },
  { id: 'phong-dai', loai: 'bat-tat', nhan: dich('Phóng đại độ nghiêng, độ dẹt'), giaTri: true },
  { id: 'goc-nhin', loai: 'truot', nhan: dich('Góc nhìn'), min: -180, max: 180, buoc: 5, giaTri: 0, donVi: '°' },
];
const DK_VUNG = [{ id: 'vung', loai: 'chon', nhan: dich('Dạng triều'), giaTri: 'nhat', luaChon: [{ giaTri: 'nhat', nhan: dich('Vùng nhật triều') }, { giaTri: 'ban-nhat', nhan: dich('Vùng bán nhật triều') }] }];

export const DINH_NGHIA = {
  canh: [
    { id: 'hinh-hoc', batDau: 0, ketThuc: No, dieuKhien: DK_QUY_DAO },
    { id: 'diem-nut', batDau: No, ketThuc: Nd, dieuKhien: DK_QUY_DAO },
    { id: 'chu-ky-nut', batDau: Nd, ketThuc: Bu, dieuKhien: DK_QUY_DAO },
    { id: 'xich-vi', batDau: Bu, ketThuc: Co },
    { id: 'he-so-nut', batDau: Co, ketThuc: Di, dieuKhien: DK_QUY_DAO },
    { id: 'khoang-cach', batDau: Di, ketThuc: Pe },
    { id: 'can-diem', batDau: Pe, ketThuc: Ti, dieuKhien: DK_QUY_DAO },
    { id: 'tong-hop', batDau: Ti, ketThuc: Re, dieuKhien: DK_VUNG },
    { id: 'vung', batDau: Re, ketThuc: Cl },
    { id: 'tom-tat', batDau: Cl, ketThuc: HET },
  ],
  thoiLuong: HET,
};

/** Năm thập phân của một ngày (dùng cho vạch "Hiện tại", S-06). */
export function namThapPhan(d) {
  const dau = Date.UTC(d.getUTCFullYear(), 0, 1), sau = Date.UTC(d.getUTCFullYear() + 1, 0, 1);
  return d.getUTCFullYear() + (d.getTime() - dau) / (sau - dau);
}
export function datTrangThai(gt) { Object.assign(st, gt); }

let goc;
if (typeof window !== 'undefined' && window.HMO) {
  HMO.dangKy({
    ...DINH_NGHIA,
    khoiTao(sanKhau, mt) {
      st.giam = !!mt.giamChuyenDong;
      st.namNay = namThapPhan(new Date());
      for (const c of (window.HMO_NOIDUNG || {}).canh || []) st.tenCanh[c.id] = c.ten;
      goc = document.createElement('div');
      goc.style.cssText = 'position:absolute;left:0;top:0;width:1440px;height:1080px';
      sanKhau.append(goc);
    },
    ve(t, idCanh) { render(<SanKhau T={t} idCanh={idCanh} />, goc); },
    datNhan(muc) { st.muc = muc; HMO.yeuCauVe(); },
    khiDoi(id, v) {
      const so = Number(v);
      if (id === 'mat-trang') { if (Number.isFinite(so)) st.chuKyTrang = clamp(so, 1, 15); }
      else if (id === 'phong-dai') st.phongDai = !!v;
      else if (id === 'goc-nhin') { if (Number.isFinite(so)) st.gocNhin = clamp(so, -180, 180); }
      else if (id === 'vung') st.vung = v;
      HMO.yeuCauVe();
    },
    huy() { render(null, goc); goc.remove(); },
  });
}
