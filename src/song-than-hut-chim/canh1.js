// Cảnh 1: năm nguyên nhân sóng thần (thẻ có hình động nhỏ) và biểu đồ tỉ lệ theo NOAA NCEI.
import { W, TOP, SRC_Y, C, F, dayDu, clamp, lerp, ease, prog, ep, fadeA, gauss, layout, drawLines, rrect, caption, label, arrow, coChu, ng } from './chung.js';

function miniSea(c,x,y,w,h,y0,surf){ // surf(xx)-> offset px (positive up)
 const g=c.createLinearGradient(0,y0-10,0,y+h);g.addColorStop(0,C.sky);g.addColorStop(.55,C.ocean);g.addColorStop(1,C.navy);
 c.fillStyle=g;c.beginPath();c.moveTo(x,y+h);for(let xx=x;xx<=x+w+0.1;xx+=3)c.lineTo(xx,y0-surf(xx));c.lineTo(x+w,y+h);c.closePath();c.fill();
 c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();for(let xx=x;xx<=x+w+0.1;xx+=3){const yy=y0-surf(xx);xx===x?c.moveTo(xx,yy):c.lineTo(xx,yy);}c.stroke();}
function drawMini(c,k,x,y,w,h,ph){
 c.save();rrect(c,x,y,w,h,12);c.clip();
 const sg=c.createLinearGradient(0,y,0,y+h);sg.addColorStop(0,'#E9F6FD');sg.addColorStop(1,'#FFFFFF');c.fillStyle=sg;c.fillRect(x,y,w,h);
 const y0=y+h*0.42,s=w/240;
 if(k===0){ // earthquake
  const up=14*s*ep(ph,0.12,0.24)*(1-ep(ph,0.9,1));const sp=ep(ph,0.3,0.9);const A=up;
  const xm=x+w*0.64;
  const surf=xx=>{if(ph<0.3)return A*gauss(xx,xm,26*s);const d=sp*w*0.48;return A*0.62*(gauss(xx,xm-d,24*s)+gauss(xx,xm+d,24*s))*(1-0.3*sp);};
  miniSea(c,x,y,w,h,y0,surf);
  const yb=y+h*0.8;c.fillStyle='#4E615B';c.beginPath();c.moveTo(x,yb);c.lineTo(x+w*0.5,yb);c.lineTo(x+w*0.5,y+h);c.lineTo(x,y+h);c.fill();
  c.fillStyle='#C9A36A';c.beginPath();c.moveTo(x+w*0.47,yb+8*s-up);c.quadraticCurveTo(x+w*0.65,yb-up-4*s,x+w,yb-up*0.4);c.lineTo(x+w,y+h);c.lineTo(x+w*0.47,y+h);c.closePath();c.fill();
  c.strokeStyle=C.orange;c.lineWidth=3*s;c.beginPath();c.moveTo(x+w*0.47,yb+8*s-up);c.lineTo(x+w*0.56,y+h);c.stroke();
  if(up>2){c.globalAlpha=clamp(up/(14*s),0,1)*(1-sp);arrow(c,x+w*0.66,yb+6*s,x+w*0.66,yb-up-10*s,C.orange,3*s);c.globalAlpha=1;}
 } else if(k===1){ // landslide
  const sl=ep(ph,0.08,0.46);const bump=ep(ph,0.3,0.45)*(1-ep(ph,0.85,1));const bx=lerp(x+w*0.6,x+w*0.02,ep(ph,0.32,0.98));
  miniSea(c,x,y,w,h,y0,xx=>11*s*bump*gauss(xx,bx,22*s));
  c.fillStyle='#A88452';c.beginPath();c.moveTo(x+w*0.38,y+h);c.lineTo(x+w*0.78,y+h*0.16);c.lineTo(x+w,y+h*0.16);c.lineTo(x+w,y+h);c.closePath();c.fill();
  c.fillStyle='#7BA05B';c.fillRect(x+w*0.78,y+h*0.13,w*0.22,h*0.04);
  const px=lerp(x+w*0.8,x+w*0.5,sl),py=lerp(y+h*0.19,y+h*0.78,sl);
  c.save();c.translate(px,py);c.rotate(-1.13);c.fillStyle='#6E4E2A';rrect(c,-18*s,-12*s,36*s,18*s,4*s);c.fill();c.restore();
 } else if(k===2){ // volcano
  const col=ep(ph,0.28,0.5);const rings=ep(ph,0.42,0.98);const A=10*s*ep(ph,0.4,0.5)*(1-ep(ph,0.88,1));
  miniSea(c,x,y,w,h,y0,xx=>A*(gauss(xx,x+w*0.5-rings*w*0.46-30*s,16*s)+gauss(xx,x+w*0.5+rings*w*0.46+30*s,16*s)));
  const pk=lerp(y+h*0.12,y+h*0.32,col);
  c.fillStyle='#5B4A43';c.beginPath();c.moveTo(x+w*0.18,y+h);c.lineTo(x+w*0.43,pk);c.lineTo(x+w*0.57,pk);c.lineTo(x+w*0.82,y+h);c.closePath();c.fill();
  c.fillStyle='rgba(120,110,105,.75)';for(let i=0;i<6;i++){const pp=ph*1.6-i*0.12;if(pp<0||pp>0.9)continue;c.beginPath();c.arc(x+w*0.5+Math.sin(i*1.7)*14*s,pk-pp*h*0.9,(10+pp*26)*s,0,7);c.fill();}
  if(col>0&&col<1||ph<0.62){const dv=ep(ph,0.28,0.55);c.fillStyle='rgba(240,120,0,.85)';c.beginPath();c.moveTo(x+w*0.44,pk);c.lineTo(x+w*0.47,pk);c.lineTo(lerp(x+w*0.43,x+w*0.26,dv),lerp(pk,y0+6*s,dv));c.lineTo(lerp(x+w*0.4,x+w*0.22,dv),lerp(pk,y0+4*s,dv));c.closePath();c.fill();}
 } else if(k===3){ // meteorite
  const hit=0.3;const fl=prog(ph,0,hit);const r=ep(ph,0.34,0.98);const A=12*s*ep(ph,0.3,0.4)*(1-ep(ph,0.85,1));const xi=x+w*0.45;
  miniSea(c,x,y,w,h,y0,xx=>ph<hit?0:A*(gauss(xx,xi-r*w*0.5-14*s,15*s)+gauss(xx,xi+r*w*0.5+14*s,15*s))-A*1.4*gauss(xx,xi,12*s)*(1-r));
  c.fillStyle='#3E4A55';c.fillRect(x,y+h*0.86,w,h*0.14);
  if(ph<hit){const mx=lerp(x+w*1.05,xi,fl),my=lerp(y-10,y0,fl);const g=c.createLinearGradient(mx,my,mx+60*s,my-60*s);g.addColorStop(0,'rgba(240,120,0,.95)');g.addColorStop(1,'rgba(240,120,0,0)');
   c.strokeStyle=g;c.lineWidth=9*s;c.lineCap='round';c.beginPath();c.moveTo(mx,my);c.lineTo(mx+60*s,my-60*s);c.stroke();c.fillStyle='#3a2a20';c.beginPath();c.arc(mx,my,7*s,0,7);c.fill();}
  else if(ph<0.55){const sp=prog(ph,hit,0.55);c.fillStyle='rgba(255,255,255,.9)';for(let i=-3;i<=3;i++){if(!i)continue;const a=i*0.32;c.beginPath();c.arc(xi+Math.sin(a)*sp*40*s,y0-Math.cos(a)*sp*48*s*(1-sp*0.6),4*s*(1-sp),0,7);c.fill();}}
 } else { // meteotsunami
  const xp=x+w*(0.04+0.86*ph);const A=s*(2+10*ph);
  miniSea(c,x,y,w,h,y0,xx=>A*gauss(xx,xp-6*s,20*s));
  c.strokeStyle=C.slate;c.lineWidth=3*s;c.setLineDash([7*s,6*s]);c.beginPath();c.moveTo(xp,y+8*s);c.lineTo(xp,y0-6*s);c.stroke();c.setLineDash([]);
  c.fillStyle='#fff';c.strokeStyle='#9DB0C6';c.lineWidth=2;c.beginPath();c.arc(xp-16*s,y+22*s,13*s,0,7);c.arc(xp,y+16*s,16*s,0,7);c.arc(xp+16*s,y+24*s,11*s,0,7);c.fill();
  for(let i=0;i<3;i++)arrow(c,xp-46*s,y+46*s+i*14*s,xp-14*s,y+46*s+i*14*s,'#7C93AF',2*s);
  c.fillStyle='#3E4A55';c.fillRect(x,y+h*0.86,w,h*0.14);
 }
 c.restore();
}
// Tỉ lệ theo áp phích NOAA NCEI – ITIC "Tsunami Sources 1610 B.C. to A.D. 2026" (3/2026), tr. 2, biểu đồ
// "Distribution of confirmed tsunamis by generation mechanism": 79 / 7 / 6 / 5 / 3 (S-10, K-6).
const CARDS = ng([
  { name: 'Động đất đáy biển', stat: '79%', sub: 'thêm 7% do động đất gây trượt lở', ex: ['Sumatra – Andaman 26/12/2004, Mw 9,1', 'Tōhoku 11/3/2011, Mw 9,0'] },
  { name: 'Trượt lở đất', stat: '≈ 5%', sub: 'dưới nước, hoặc vách núi đổ xuống biển', ex: ['Vịnh Lituya (Alaska) 9/7/1958: sóng leo 524 m'] },
  { name: 'Núi lửa phun trào', stat: '≈ 6%', sub: 'sụp miệng núi lửa, nham vụn đổ xuống biển', ex: ['Krakatau 1883', 'Hunga Tonga–Hunga Ha’apai 15/1/2022'] },
  { name: 'Thiên thạch va chạm', stat: 'Rất hiếm', sub: 'chưa ghi nhận trong lịch sử loài người', ex: ['Chicxulub, 66 triệu năm trước'] },
  { name: 'Sóng thần khí tượng', stat: 'Hiếm', sub: 'bước nhảy khí áp vài hPa đi cùng tốc độ sóng → cộng hưởng; biên độ thường nhỏ hơn', ex: [] },
], [
  { name: 'Undersea earthquake', stat: '79%', sub: 'plus 7% from landslides triggered by earthquakes', ex: ['Sumatra – Andaman, Dec 26, 2004, Mw 9.1', 'Tōhoku, Mar 11, 2011, Mw 9.0'] },
  { name: 'Landslide', stat: '≈ 5%', sub: 'underwater, or a cliff collapsing into the sea', ex: ['Lituya Bay (Alaska), Jul 9, 1958: run-up 524 m'] },
  { name: 'Volcanic eruption', stat: '≈ 6%', sub: 'caldera collapse, or debris falling into the sea', ex: ['Krakatau 1883', 'Hunga Tonga–Hunga Ha’apai, Jan 15, 2022'] },
  { name: 'Meteorite impact', stat: 'Very rare', sub: 'never recorded in human history', ex: ['Chicxulub, 66 million years ago'] },
  { name: 'Meteotsunami', stat: 'Rare', sub: 'a pressure jump of a few hPa moving at wave speed → resonance; amplitude usually smaller', ex: [] },
]);
// Mức tối giản (điện thoại): tên gọn, chữ to; số liệu giữ nguyên theo CARDS
const TEN_GON = ng(['Động đất', 'Trượt lở', 'Núi lửa', 'Thiên thạch', 'Khí tượng'], ['Quake', 'Landslide', 'Volcano', 'Meteorite', 'Weather']);
// T-2: đủ 5 nhóm (79 + 7 + 6 + 5 + 3 = 100%), mỗi đoạn rộng đúng tỉ lệ; thứ tự và nhãn theo biểu đồ nguồn.
const BARS = [[ng('Động đất', 'Earthquake'), 79, C.orange], [ng('Động đất gây trượt lở', 'Quake-triggered landslide'), 7, '#E9A15A'], [ng('Núi lửa', 'Volcano'), 6, C.ocean], [ng('Trượt lở', 'Landslide'), 5, '#8C5A2B'], [ng('Khác', 'Other'), 3, '#9AA9BC']];
const NHAN_BAR = (b) => b[0] + ' ' + b[1] + '%';
function cardRect(i) { const m = 20, g = 12, cw = (W - 2 * m - 4 * g) / 5; return { x: m + i * (cw + g), y: 98, w: cw, h: 648 }; }

export function drawScene1(c, t) {
  c.fillStyle = '#F4F8FC'; c.fillRect(0, TOP, W, SRC_Y - TOP);
  const z = ep(t, 18.6, 20);
  for (const i of [1, 2, 3, 4, 0]) {
    // khung và hình động có sẵn từ t = 0 (trang mở ra không trống); chữ của từng thẻ hiện lần lượt
    const a = ep(t, 0.4 + i * 0.8, 1.2 + i * 0.8);
    let R = cardRect(i); let alpha = 1; if (i > 0) alpha *= 1 - z; else if (z > 0) R = { x: lerp(R.x, 0, z), y: lerp(R.y, TOP, z), w: lerp(R.w, W, z), h: lerp(R.h, SRC_Y - TOP, z) };
    if (alpha <= 0.002) continue;
    c.save(); c.globalAlpha = alpha;
    c.shadowColor = 'rgba(10,46,92,.14)'; c.shadowBlur = 20; c.shadowOffsetY = 6; rrect(c, R.x, R.y, R.w, R.h, lerp(18, 0, z)); c.fillStyle = '#fff'; c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.strokeStyle = i === 0 ? C.orange : '#D3DEEA'; c.lineWidth = i === 0 ? 3 : 1.5; c.stroke();
    const pad = lerp(10, 0, z); const ah = lerp(dayDu() ? 116 : 300, SRC_Y - TOP, z);
    drawMini(c, i, R.x + pad, R.y + pad, R.w - 2 * pad, ah, ((t + i * 0.7) % 4) / 4);
    // chữ trên thẻ tắt hẳn trước khi thẻ ① phóng to (18,0–18,6 s) để không chữ nào chồng lên nhau khi thẻ giãn ra
    const ta = a * (1 - ep(t, 18.0, 18.6));
    if (ta > 0 && dayDu()) {
      c.globalAlpha = alpha * ta; let yy = R.y + pad + ah + 12; const tw = R.w - 20, x = R.x + 10;
      c.fillStyle = '#B45500'; c.font = F(30, 700); c.textAlign = 'left'; c.fillText('①②③④⑤'[i], x, yy + 26);
      let L = layout(c, CARDS[i].name, tw - 40, 30, 700); drawLines(c, L, x + 40, yy - 2, 30, 700, C.ink, 36); yy += L.lines.length * 36 + 8;
      if (CARDS[i].stat) { c.font = F(38, 700); c.fillStyle = '#B45500'; c.fillText(CARDS[i].stat, x, yy + 36); yy += 50; }
      L = layout(c, CARDS[i].sub, tw, 30, 400); drawLines(c, L, x, yy, 30, 400, C.slate, 34); yy += L.lines.length * 34 + 10;
      for (const e of CARDS[i].ex) { L = layout(c, e, tw, 30, 600); drawLines(c, L, x, yy, 30, 600, C.ink, 34); yy += L.lines.length * 34 + 6; }
    } else if (ta > 0 && coChu()) {
      const tw = R.w - 16, xg = R.x + R.w / 2; c.textAlign = 'center';
      const viet = (s, coMax, mau, y) => {   // co chữ cho vừa bề ngang thẻ, không dưới 44 px
        const dong = s.split(' '); let sz = coMax; c.font = F(sz, 700);
        while (sz > 44 && dong.some((d) => c.measureText(d).width > tw)) { sz -= 2; c.font = F(sz, 700); }
        c.fillStyle = mau; dong.forEach((d, k) => c.fillText(d, xg, y + k * Math.round(sz * 1.18)));
      };
      c.globalAlpha = alpha * ta;
      viet(TEN_GON[i], 60, C.ink, R.y + pad + ah + 74);
      viet(CARDS[i].stat.replace(/ (?=\d)/, '\u00A0'), 64, '#B45500', R.y + pad + ah + 230);
    }
    c.restore();
  }
  // biểu đồ tỉ lệ
  const ba = ep(t, 7.6, 8.6) * (1 - 0.78 * ep(t, 13.2, 13.8)) * (1 - z);
  if (ba > 0 && dayDu()) {   // không có chữ thì các đoạn màu không đọc được: điện thoại chỉ giữ số trên thẻ
    c.save(); c.globalAlpha = ba; const x0 = 20, y0 = 760, bwT = W - 40;
    // chữ của biểu đồ tắt hẳn trước khi chú thích "Điểm chung" hiện (12,8–13,4 s); thanh màu chỉ mờ đi
    const aChu = ep(t, 7.6, 8.6) * (1 - ep(t, 12.8, 13.4)) * (1 - z);
    c.globalAlpha = aChu;
    if (dayDu() && aChu > 0.01) { c.font = F(30, 700); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(ng('Tỉ lệ nguyên nhân sóng thần', 'Share of tsunami causes'), x0, y0 + 28); c.font = F(24, 400, true); c.fillStyle = C.slate; c.fillText(ng('Nguồn: NOAA NCEI – ITIC (3/2026)', 'Source: NOAA NCEI – ITIC (Mar 2026)'), x0 + 440, y0 + 27); }
    c.globalAlpha = ba;
    const gw = ease(prog(t, 8.4, 11)); let xx = x0; const by = y0 + 44; const cx = [];
    BARS.forEach((b) => { const w = bwT * b[1] / 100 * gw; c.fillStyle = b[2]; c.fillRect(xx, by, w, 50); c.fillStyle = '#fff'; c.fillRect(xx + w - 1, by, 2, 50); cx.push(xx + w / 2); xx += w; });
    c.globalAlpha = aChu;
    if (gw > 0.98 && dayDu() && aChu > 0.01) {
      c.font = F(32, 700); c.fillStyle = C.ink; c.fillText(NHAN_BAR(BARS[0]), x0 + 16, by + 37);
      // 4 nhãn nhỏ xếp thành một hàng sát lề phải, cùng thứ tự với các đoạn nên đường dẫn không cắt nhau
      const nho = BARS.slice(1); c.font = F(30, 600);
      const rong = nho.map((b) => c.measureText(NHAN_BAR(b)).width), cach = 28;
      let lxx = W - 20 - rong.reduce((s, v) => s + v, 0) - cach * (nho.length - 1);
      nho.forEach((b, i) => {
        const tx = NHAN_BAR(b), tw = rong[i];
        c.strokeStyle = C.slate; c.lineWidth = 2; c.beginPath(); c.moveTo(cx[i + 1], by + 50); c.lineTo(cx[i + 1], by + 60); c.lineTo(lxx + tw / 2, by + 66); c.stroke();
        c.fillStyle = C.ink; c.fillText(tx, lxx, by + 96);
        lxx += tw + cach;
      });
    }
    c.restore();
  }
  caption(c, { text: ng('*Điểm chung:* một khối nước lớn bị dịch chuyển *ĐỘT NGỘT*…', '*In common:* a large mass of water is displaced *SUDDENLY*…'), x: 120, y: 770, w: 1200 }, fadeA(t, 13.4, 16.8));
  caption(c, { text: ng('…trọng lực kéo mặt nước về cân bằng → sinh ra *sóng rất dài*.', '…gravity pulls the water surface back to equilibrium → producing *very long waves*.'), x: 120, y: 770, w: 1200 }, fadeA(t, 16.6, 19.0));
  label(c, ng('Điểm chung: nước bị dịch chuyển đột ngột', 'In common: water is displaced suddenly'), W / 2, 790, dayDu() ? 0 : ep(t, 6, 7) * (1 - z), { chinh: true, wTG: 1380, color: C.navy });
  // cảnh kết ở thẻ ① phóng to: giữ một nhãn để khung cuối không trống chữ
  label(c, ng('Động đất đáy biển: *79%* số sóng thần', 'Undersea quakes: *79%* of tsunamis'), W / 2, TOP + 24, ep(t, 19.4, 20), { chinh: true, sz: 40, w: 900, wTG: 1380 });
}
