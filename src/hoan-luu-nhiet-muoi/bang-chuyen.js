// Đường băng chuyền đại dương (cảnh 6): sơ đồ theo slide 26 và 28 của bài giảng, đi qua các điểm mốc trên biển.
// Kinh độ 20…380 (bản đồ cắt ở 20°Đ, Thái Bình Dương ở giữa). Kiểm trong tests/: không điểm nào nằm trên đất liền.

/** Nhánh sâu, lạnh. Mỗi đường: [[kinh độ, vĩ độ], …] theo chiều chảy. */
const SAU_MOC = {
  dtd: [[352, 69], [334, 66.2], [322, 60], [314, 53], [314, 46], [312, 40], [305, 34], [301, 28], [309, 20.5], [321, 11.5], [331, 2], [331.5, -8], [325, -22], [319, -33], [326, -44], [345, -50], [380, -49]],
  labrador: [[304, 58], [309, 54], [314, 50], [314, 46]],
  weddell: [[318, -72], [328, -65], [342, -57], [360, -51], [380, -49]],
  nam: [[20, -49], [45, -47], [75, -47], [110, -50], [140, -54], [165, -57], [184, -55], [192, -46], [190, -34], [188, -20], [184, -8], [180, 4], [176, 18], [178, 32], [188, 42], [200, 46]],
  an: [[52, -46.5], [60, -38], [62, -27], [60, -16], [64, -6]],
  ross: [[188, -74], [190, -66], [191, -58], [192, -46]],
};
/** Nhánh mặt, ấm: từ Bắc Thái Bình Dương qua biển Indonesia, Ấn Độ Dương, vòng nam châu Phi, lên Bắc Đại Tây Dương. */
const MAT_MOC = {
  tbd: [[206, 44], [220, 34], [222, 22], [208, 12], [188, 8], [165, 7], [146, 6], [133, 4.5], [125, 3.6], [120.3, 2.4], [118.3, -1.5], [117.7, -5.5], [115.9, -8.6], [112, -11.8], [98, -13], [80, -14], [64, -17], [55, -26], [42, -34], [30, -38.5], [20, -38.5]],
  an: [[67, -4.5], [76, -6], [79.5, -10], [78, -14.2]],
  dtd: [[380, -38.5], [370, -33], [358, -22], [345, -11], [332, -3], [319, 5.5], [306, 12], [297, 18.5], [287.5, 24.5], [282.5, 29], [285, 33.5], [292, 37.5], [306, 41], [322, 47], [337, 54], [346, 61], [350, 64.5]],
};
/** Đường cong Catmull–Rom qua các mốc, chia đều theo chiều dài; trả về {p: [[lo, la]…], dai}. */
export function duongTron(moc, buoc = 0.8) {
  const P = [moc[0], ...moc, moc[moc.length - 1]], tho = [];
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < 16; k++) {
    const u = k / 16, [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    tho.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3)));
  }
  tho.push(moc[moc.length - 1]);
  const s = [0]; for (let i = 1; i < tho.length; i++) s.push(s[i - 1] + Math.hypot(tho[i][0] - tho[i - 1][0], tho[i][1] - tho[i - 1][1]));
  const dai = s[s.length - 1], n = Math.ceil(dai / buoc), p = []; let j = 0;
  for (let i = 0; i <= n; i++) {
    const v = (dai * i) / n; while (j < s.length - 2 && s[j + 1] < v) j++;
    const u = s[j + 1] > s[j] ? (v - s[j]) / (s[j + 1] - s[j]) : 0;
    p.push([tho[j][0] + (tho[j + 1][0] - tho[j][0]) * u, tho[j][1] + (tho[j + 1][1] - tho[j][1]) * u]);
  }
  return { p, dai };
}
const doi = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, duongTron(v)]));
export const SAU = doi(SAU_MOC), MAT = doi(MAT_MOC);

/** Nơi nước chìm và nơi nước trồi: [kinh độ, vĩ độ]. */
export const NOI_CHIM = [[352, 69], [304, 58], [318, -72], [188, -74]];
export const NOI_TROI = [[200, 46], [64, -6], [90, -55], [250, -58], [150, -58]];

/** Điểm (kinh độ 0…380, vĩ độ) có nằm trong một đa giác đất liền không. */
export function trenDat(theGioi, lo, la) {
  for (const v of [lo, lo - 360]) for (const g of theGioi) {
    let trong = false;
    for (let i = 0, j = g.length - 1; i < g.length; j = i++) {
      const [x1, y1] = g[i], [x2, y2] = g[j];
      if ((y1 > la) !== (y2 > la) && v < x1 + ((la - y1) / (y2 - y1)) * (x2 - x1)) trong = !trong;
    }
    if (trong) return true;
  }
  return false;
}
