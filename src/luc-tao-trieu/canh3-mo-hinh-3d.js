// Cảnh 3: mô hình 3D (three.js). Trục y = cực Bắc; chuyển động tịnh tiến quanh CM nằm trong mặt phẳng xz,
// ngược chiều kim đồng hồ khi nhìn từ cực Bắc. Camera và hướng điểm cam là trạng thái ngoài t.
import {
  Scene, PerspectiveCamera, WebGLRenderer, SphereGeometry, CylinderGeometry, ConeGeometry, BufferGeometry, Mesh, Line, LineLoop, Group,
  MeshPhongMaterial, MeshBasicMaterial, LineBasicMaterial, LineDashedMaterial, CanvasTexture, Raycaster, Vector2, Vector3,
  AmbientLight, DirectionalLight, Color, SRGBColorSpace,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { W, H, TI_SO_CM, PHONG_DAI_FT, TAU, tt, kep, baLuc, doDai, tieuDe, chanTrang, ng } from './chung.js';
import { LAP3, st3, DIEU_KHIEN_3D, khiDoiChung, soDoc, veBang, veChuGiai, veThienThe, GHI_CHU_3, MO_TA_3 } from './canh3-chung.js';

const D_TRANG = 3.3;      // khoảng cách vẽ Trái Đất – Mặt Trăng (thực tế 60,3 bán kính Trái Đất); thu gọn để quỹ đạo khi bật hoạt hoạ nằm trong khung
const K = TI_SO_CM;       // CM cách tâm Trái Đất 0,733 bán kính
const DAI = 1.15;         // độ dài mũi tên ứng với |Fc|
const CM = new Vector3(K, 0, 0);
// [vị trí camera, điểm nhìn, khoảng cách gần nhất cho phép khi đang ở góc này (nút Phóng to, chụm, lăn chuột)]
const GOC_NHIN = {
  'ban-dau': [[1.0, 6.9, 11.4], [1.6, 0.55, 0.3], 10],
  // Nhìn xuống: quỹ đạo Mặt Trăng chiếu thành đường tròn trọn vẹn, nên điểm nhìn đặt cho tâm quỹ đạo (CM) nằm giữa vùng an
  // toàn (dưới hàng chú giải, trái bảng số, trên y = 950) và không cho phóng gần hơn 12: ở khoảng cách 12, đĩa Mặt Trăng đi
  // trong khoảng y ≈ 230–939, x ≈ 205–914.
  'cuc-bac': [[2.03, 13.9, -0.35], [2.03, 0, -0.36], 12],
  'doc-truc': [[-9, 0.9, 1.2], [1.3, 0.2, 1.2], 10],
};
const TRUC_Y = new Vector3(0, 1, 0);

let renderer = null, scene, camera, controls, cvGL, earth, earthMat, moon, nhomTruc, nhomVanh, diemCam, vetNhom, vet = [], chamVet = [];
const tia = new Raycaster(), ndc = new Vector2(), v1 = new Vector3(), v2 = new Vector3(), tamTD = new Vector3();
const yeuCau = () => window.HMO.yeuCauVe();

function texTraiDat() {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#1B4E8F'; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, 'rgba(168,216,240,0.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(168,216,240,0.55)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const px = (kd, vd) => [(kd + 180) / 360 * w, (90 - vd) / 180 * h];
  // Lục địa giản lược (sơ đồ, không có đường biên hay tên gọi).
  const dat = [
    [[-17, 15], [-5, 25], [0, 35], [10, 37], [22, 32], [34, 31], [36, 20], [43, 12], [51, 12], [42, -2], [40, -16], [33, -26], [20, -35], [16, -28], [12, -6], [9, 4], [-8, 4]],
    [[26, 36], [45, 40], [60, 52], [80, 50], [100, 48], [118, 45], [135, 45], [141, 35], [122, 23], [105, 10], [97, 17], [88, 22], [70, 20], [60, 25], [48, 30], [36, 36]],
    [[8, 54], [28, 70], [60, 72], [95, 76], [135, 72], [170, 68], [178, 62], [145, 55], [110, 52], [80, 50], [55, 52], [30, 58]],
    [[-166, 62], [-150, 66], [-135, 58], [-124, 49], [-100, 49], [-80, 45], [-65, 47], [-70, 38], [-76, 34], [-82, 27], [-92, 29], [-98, 20], [-88, 15], [-83, 9], [-95, 17], [-107, 24], [-118, 32], [-125, 42], [-132, 55], [-150, 58]],
    [[-78, 8], [-62, 10], [-50, 0], [-36, -6], [-38, -22], [-48, -30], [-58, -38], [-66, -45], [-73, -52], [-76, -44], [-71, -30], [-70, -18], [-78, -4]],
    [[113, -22], [122, -17], [131, -12], [142, -11], [147, -19], [153, -27], [150, -37], [140, -38], [129, -32], [115, -34]],
    [[-47, 60], [-22, 70], [-20, 80], [-40, 83], [-62, 81], [-70, 70]],
    [[-180, -72], [180, -72], [180, -90], [-180, -90]],
  ];
  g.fillStyle = '#E4D6AE';
  dat.forEach((da) => { g.beginPath(); da.forEach((p, i) => { const [x, y] = px(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.fill(); });
  g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 1.5;
  for (let vd = -60; vd <= 60; vd += 30) { const y = px(0, vd)[1]; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let kd = -150; kd <= 180; kd += 30) { const x = px(kd, 0)[0]; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

let hinhThan, hinhDau;
function taoMuiTen(mau) {
  const nhom = new Group(), vl = new MeshBasicMaterial({ color: mau, transparent: true, depthTest: false });
  const than = new Mesh(hinhThan, vl), dau = new Mesh(hinhDau, vl);
  than.renderOrder = dau.renderOrder = 20;
  nhom.add(than, dau); nhom.userData = { than, dau };
  return nhom;
}
function datMuiTen(m, goc, vec, dai) {
  const dau = kep(dai * 0.34, 0.04, 0.2), than = Math.max(dai - dau, 0.002), r = kep(dai * 0.045, 0.008, 0.028);
  m.userData.than.scale.set(r, than, r); m.userData.than.position.y = than / 2;
  m.userData.dau.scale.set(r * 2.7, dau, r * 2.7); m.userData.dau.position.y = than + dau / 2;
  m.position.copy(goc); m.quaternion.setFromUnitVectors(TRUC_Y, v2.copy(vec).normalize());
}
function vongTron(r, mau, doMo, matPhang) {
  const d = [];
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, c = r * Math.cos(a), s = r * Math.sin(a); d.push(matPhang === 'xz' ? new Vector3(c, 0, s) : new Vector3(0, c, s)); }
  return new LineLoop(new BufferGeometry().setFromPoints(d), new LineBasicMaterial({ color: mau, transparent: true, opacity: doMo }));
}

function datGocNhin(ten) {
  const [vt, dich, gan] = GOC_NHIN[ten] || GOC_NHIN['ban-dau'];
  controls.minDistance = gan;
  camera.position.set(vt[0], vt[1], vt[2]); controls.target.set(dich[0], dich[1], dich[2]); controls.update();
}

/** Đổi khoảng cách camera tới điểm nhìn theo hệ số k (một bậc), trong giới hạn min/max của OrbitControls. */
const BAC_THU_PHONG = 1.25;
function thuPhong(k) {
  v1.copy(camera.position).sub(controls.target);
  v1.setLength(kep(v1.length() * k, controls.minDistance, controls.maxDistance));
  camera.position.copy(controls.target).add(v1); controls.update();
  yeuCau();
}

function tiaTu(ev) {
  const r = cvGL.getBoundingClientRect();
  ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  tia.setFromCamera(ndc, camera);
  return r;
}
/** Đặt điểm cam theo vị trí con trỏ. batBuoc: nếu tia trượt khỏi Trái Đất thì lấy điểm trên mép gần tia nhất. */
function datDiem(ev, batBuoc) {
  tiaTu(ev);
  const trung = tia.intersectObject(earth, false)[0];
  if (trung) v1.copy(trung.point).sub(tamTD).normalize();
  else if (batBuoc) { const o = tia.ray.origin, d = tia.ray.direction; v1.copy(o).addScaledVector(d, v2.copy(tamTD).sub(o).dot(d)).sub(tamTD).normalize(); }
  else return false;
  st3.huong = [v1.x, v1.y, v1.z]; yeuCau();
  return true;
}
function ganChuot() {
  let dangKeo = false, cham = null, keo = null, gia = false;
  cvGL.addEventListener('pointerdown', (ev) => {
    if (gia) return;   // sự kiện bù cho OrbitControls (xem dưới), không xử lí lại
    if (!ev.isPrimary && dangKeo) {
      // Ngón thứ hai chạm khi ngón đầu đang kéo điểm cam: đây là chụm/dịch hai ngón. Trả điểm cam về chỗ cũ, bật lại
      // OrbitControls và báo cho nó ngón đầu (nó đã bỏ qua lúc bị tắt) trước khi nó nhận ngón thứ hai.
      st3.huong = keo.huong; dangKeo = false; controls.enabled = true; cham = null; yeuCau();
      gia = true;
      cvGL.dispatchEvent(new PointerEvent('pointerdown', { pointerId: keo.id, pointerType: ev.pointerType, isPrimary: true, clientX: keo.x, clientY: keo.y, button: 0, buttons: 1, bubbles: true, cancelable: true }));
      gia = false;
      return;
    }
    if (!ev.isPrimary || ev.button > 0) { cham = null; return; }
    const r = cvGL.getBoundingClientRect();
    v1.copy(diemCam.position).project(camera);
    const dx = r.left + (v1.x + 1) / 2 * r.width - ev.clientX, dy = r.top + (1 - v1.y) / 2 * r.height - ev.clientY;
    // chỉ bắt điểm cam khi nó ở nửa cầu quay về phía camera, cho lố qua mép khoảng 17° (điểm ở mặt khuất trùng hình với tâm Trái Đất)
    v2.copy(camera.position).sub(diemCam.position).normalize();
    const thay = v2.dot(v1.copy(diemCam.position).sub(tamTD)) > -0.3;
    // Bán kính bắt (S-21): tối đa 44 px CSS nhưng không quá 0,45 lần khoảng cách trên màn hình từ điểm cam tới tâm Trái Đất,
    // nên chạm ở tâm Trái Đất (hoặc gần tâm hơn gần điểm cam) luôn là xoay camera, kể cả khi hai điểm chiếu sát nhau.
    v1.copy(tamTD).project(camera);
    const kTam = Math.hypot(r.left + (v1.x + 1) / 2 * r.width - ev.clientX - dx, r.top + (1 - v1.y) / 2 * r.height - ev.clientY - dy);
    if (thay && Math.hypot(dx, dy) <= Math.min(44, 0.45 * kTam)) {
      dangKeo = true; controls.enabled = false; cvGL.setPointerCapture(ev.pointerId); cham = null;
      keo = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, huong: st3.huong.slice() };
    }
    else cham = { x: ev.clientX, y: ev.clientY, t: ev.timeStamp };
  });
  cvGL.addEventListener('pointermove', (ev) => { if (dangKeo && ev.isPrimary) { keo.x = ev.clientX; keo.y = ev.clientY; datDiem(ev, true); } });
  const thoi = (ev) => {
    if (dangKeo) { dangKeo = false; controls.enabled = true; }
    else if (cham && ev.type === 'pointerup' && Math.hypot(ev.clientX - cham.x, ev.clientY - cham.y) < 8 && ev.timeStamp - cham.t < 400) datDiem(ev, false);
    cham = null;
  };
  cvGL.addEventListener('pointerup', thoi);
  cvGL.addEventListener('pointercancel', thoi);
}

export default {
  id: 'mo-hinh-3d', lap: LAP3, giuCham: true, moTa: MO_TA_3, dieuKhien: DIEU_KHIEN_3D,

  /** Dựng cảnh three.js. Ném lỗi nếu không tạo được WebGL (main.js sẽ chuyển sang bản 2D). */
  khoiTao(sanKhau, mt) {
    const camUng = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches;
    renderer = new WebGLRenderer({ antialias: !camUng, preserveDrawingBuffer: false, powerPreference: 'default' });
    renderer.setPixelRatio(Math.min(mt.dpr, 1.5));
    renderer.setSize(W, H, false);
    cvGL = renderer.domElement;
    cvGL.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;display:none;touch-action:none`;
    cvGL.setAttribute('aria-hidden', 'true');
    sanKhau.append(cvGL);

    scene = new Scene(); scene.background = new Color(0xF7FAFD);
    camera = new PerspectiveCamera(40, W / H, 0.1, 200);
    ganChuot();   // gắn trước OrbitControls để kéo điểm cam được ưu tiên
    controls = new OrbitControls(camera, cvGL);
    // Không giảm chấn: giảm chấn buộc gọi controls.update() mỗi lần vẽ, làm camera trôi và ve(t) mất tính thuần.
    // Không giảm chấn thì OrbitControls tự cập nhật camera ngay trong sự kiện kéo/lăn/chụm; ve() không đụng tới camera.
    controls.enableDamping = false; controls.minDistance = 10; controls.maxDistance = 14;   // phóng gần nhất vẫn giữ quỹ đạo Mặt Trăng trong khung
    controls.addEventListener('change', yeuCau);
    datGocNhin('ban-dau');

    scene.add(new AmbientLight(0xffffff, 0.85));
    const d1 = new DirectionalLight(0xffffff, 1.1); d1.position.set(4, 5, 6); scene.add(d1);
    const d2 = new DirectionalLight(0xffffff, 0.35); d2.position.set(-5, -2, -4); scene.add(d2);

    earthMat = new MeshPhongMaterial({ map: texTraiDat(), shininess: 12, transparent: true, opacity: 1 });
    earth = new Mesh(new SphereGeometry(1, 64, 48), earthMat); scene.add(earth);
    moon = new Mesh(new SphereGeometry(0.3, 32, 24), new MeshPhongMaterial({ color: 0xC3C8D0, shininess: 4 })); scene.add(moon);
    const cm = new Mesh(new SphereGeometry(0.06, 16, 12), new MeshBasicMaterial({ color: 0x0A2E5C, depthTest: false, transparent: true }));
    cm.position.copy(CM); cm.renderOrder = 15; scene.add(cm);   // CM gắn vào scene: đứng yên khi Trái Đất tịnh tiến
    diemCam = new Mesh(new SphereGeometry(0.075, 24, 18), new MeshBasicMaterial({ color: 0xF07800, depthTest: false, transparent: true }));
    diemCam.renderOrder = 21; scene.add(diemCam);

    hinhThan = new CylinderGeometry(1, 1, 1, 12); hinhDau = new ConeGeometry(1, 1, 18);
    this.mt = { fc: taoMuiTen(0x1B7A6E), fg: taoMuiTen(0xA93226), ft: taoMuiTen(0xE8A33D) };
    scene.add(this.mt.fc, this.mt.fg, this.mt.ft);

    // Nhóm quay theo hướng Mặt Trăng: trục Trái Đất – Mặt Trăng, vành 16 điểm mẫu, vành đai θ = 90°.
    nhomTruc = new Group(); scene.add(nhomTruc);
    const truc = new Line(new BufferGeometry().setFromPoints([new Vector3(-1.6, 0, 0), new Vector3(D_TRANG, 0, 0)]), new LineDashedMaterial({ color: 0x546E8F, dashSize: 0.16, gapSize: 0.1 }));
    truc.computeLineDistances(); nhomTruc.add(truc);
    nhomVanh = new Group(); nhomTruc.add(nhomVanh);
    const hinhCham = new SphereGeometry(0.035, 12, 10), vlCham = new MeshBasicMaterial({ color: 0x0A2E5C, depthTest: false, transparent: true });
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, p = [Math.cos(a), Math.sin(a), 0], f = baLuc(p, [1, 0, 0]).ft, m = taoMuiTen(0xE8A33D);
      datMuiTen(m, v1.set(p[0], p[1], 0), new Vector3(f[0], f[1], f[2]), Math.max(doDai(f) * DAI * PHONG_DAI_FT, 0.05));
      const c = new Mesh(hinhCham, vlCham); c.position.set(p[0], p[1], 0); c.renderOrder = 20;
      nhomVanh.add(m, c);
    }
    nhomVanh.add(vongTron(1.012, 0xFFFFFF, 0.95, 'yz'));

    // Ba vòng tròn quỹ đạo bán kính 0,733 R (của điểm cam, tâm Trái Đất và cực Bắc) và hai chấm chạy trên đó.
    vetNhom = new Group(); scene.add(vetNhom);
    for (let i = 0; i < 3; i++) { const l = vongTron(K, 0xF07800, 0.8, 'xz'); vet.push(l); vetNhom.add(l); }
    // renderOrder 22: chấm vết ở cực Bắc trùng chỗ với chấm vành mẫu (renderOrder 20), cần thứ tự vẽ xác định
    for (let i = 0; i < 2; i++) { const c = new Mesh(hinhCham, new MeshBasicMaterial({ color: 0xF2C14E, depthTest: false, transparent: true })); c.renderOrder = 22; c.scale.setScalar(1.6); chamVet.push(c); vetNhom.add(c); }

  },
  vao() { cvGL.style.display = 'block'; },
  ra() { cvGL.style.display = 'none'; },
  doiCo(tiLe) { if (controls) { controls.rotateSpeed = kep(1 / tiLe, 0.5, 2); } },
  khiDoi(id, v) {
    if (khiDoiChung(id, v)) return;
    if (id === 'c3-goc-nhin') datGocNhin(v);
    else if (id === 'c3-phong-to') thuPhong(1 / BAC_THU_PHONG);
    else if (id === 'c3-thu-nho') thuPhong(BAC_THU_PHONG);
  },
  huy() { if (controls) controls.dispose(); if (renderer) { renderer.dispose(); cvGL.remove(); } },

  ve(g, t) {
    const a = st3.hoatHoa ? TAU * t / LAP3 : 0;
    const u = [Math.cos(a), 0, -Math.sin(a)];                 // hướng Trái Đất → Mặt Trăng
    tamTD.set(K - K * u[0], 0, -K * u[2]);                     // tâm Trái Đất = CM − 0,733·u
    earth.position.copy(tamTD);
    moon.position.set(K + (D_TRANG - K) * u[0], 0, (D_TRANG - K) * u[2]);  // Mặt Trăng = CM + D·u: luôn đối diện qua CM
    nhomTruc.position.copy(tamTD); nhomTruc.rotation.y = a;
    nhomVanh.visible = st3.vanh;
    earthMat.opacity = st3.trong ? 0.42 : 1;

    const h = st3.huong, sd = soDoc(u), f = sd.luc;
    diemCam.position.set(tamTD.x + h[0], tamTD.y + h[1], tamTD.z + h[2]);
    const lech = Math.abs(h[1]) < 0.88 ? [0, 0.1, 0] : [0, 0, 0.1];
    const goc = { fc: [lech[0], lech[1], lech[2]], fg: [0, 0, 0], ft: [-lech[0], -lech[1], -lech[2]] };
    const dai = { fc: DAI, fg: doDai(f.fg) * DAI, ft: Math.max(doDai(f.ft) * DAI * PHONG_DAI_FT, 0.05) };
    for (const k of ['fc', 'fg', 'ft']) {
      const m = this.mt[k]; m.visible = st3[k];
      const o = new Vector3(diemCam.position.x + goc[k][0], diemCam.position.y + goc[k][1], diemCam.position.z + goc[k][2]);
      const vec = new Vector3(f[k][0], f[k][1], f[k][2]);
      datMuiTen(m, o, vec, dai[k]);
    }
    vetNhom.visible = st3.hoatHoa;
    if (st3.hoatHoa) {
      const lechDiem = [h, [0, 0, 0], [0, 1, 0]];
      vet.forEach((l, i) => l.position.set(K + lechDiem[i][0], lechDiem[i][1], lechDiem[i][2]));  // tâm vòng = CM + độ lệch của điểm
      chamVet[0].position.copy(tamTD); chamVet[1].position.set(tamTD.x, 1, tamTD.z);
    }
    renderer.render(scene, camera);

    // Lớp chữ 2D phía trên. Camera tự do nên không có nhãn nào bám theo vật chuyển động (STANDARDS mục 4, quy tắc 4):
    // tên ba lực và CM ở bảng số (mức đầy đủ) hoặc hàng chú giải trên cùng (mức tối giản); tên Trái Đất, Mặt Trăng ở hàng
    // chú giải thiên thể cố định, cả hai mức.
    g.clearRect(0, 0, W, H);
    tieuDe(g, ng('Mô hình 3D: ba lực tại một điểm', '3D model: three forces at one point'), ng('Kéo để xoay · chụm, lăn hoặc nút để phóng · chạm Trái Đất đặt điểm cam.', 'Drag to rotate · pinch, wheel or buttons: zoom · tap Earth: place point.'));
    chanTrang(g, GHI_CHU_3);
    veBang(g, sd);
    veChuGiai(g, 48, 60, true);   // mức tối giản: hàng ngang ở dải trên cùng (không có tiêu đề ở mức này)
    veThienThe(g, 48, tt.muc === 'toi-gian' ? 146 : 196);
  },
};
