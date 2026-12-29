/* 첫 10분 길 안내 화살표 그림(guideData.js) — drawRpg 다음에 화면 좌표로 그린다 */
import { W, H } from "./world.js";
import { GUIDE, MATE } from "./guideData.js";

// 첫 10분 길 안내 화살표 — 목표가 화면 안이면 그 위에서 아래로 까딱이고, 밖이면 화면 가장자리에서 그쪽을 가리킨다(guideData.js)
export function drawGuideArrow(ctx, g, t, now) {
  const me = g.mySeat >= 0 ? g.heroes[g.mySeat] : null;
  if (!t || !me || me.map !== t.map || !g.cam) return;
  const cx = Math.round(g.cam.x), cy = Math.round(g.cam.y);
  const z = g.cam.z || 1;   // 카메라를 뒤로 당긴 맵(bodyScale.js) — 땅 좌표를 화면 좌표로
  const tx = (t.x - cx) * z, ty = (t.y - cy) * z - GUIDE.arrowLift, pad = 44;
  const inView = tx > pad && tx < W - pad && ty > pad && ty < H - pad;
  let x = tx, y = ty, ang = Math.PI / 2;
  if (inView) y += Math.sin(now / 220) * 6;
  else {
    const hx = (me.x - cx) * z, hy = (me.y - cy) * z - 40;
    ang = Math.atan2(ty - hy, tx - hx);
    // 내 캐릭터에서 목표 쪽으로 뻗은 선이 화면 가장자리와 만나는 곳
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const sx = dx > 0 ? (W - pad - hx) / dx : dx < 0 ? (pad - hx) / dx : Infinity;
    const sy = dy > 0 ? (H - pad - hy) / dy : dy < 0 ? (pad - hy) / dy : Infinity;
    const s = Math.max(0, Math.min(sx, sy)) - Math.abs(Math.sin(now / 220)) * 6;
    x = hx + dx * s; y = hy + dy * s;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(18, 0); ctx.lineTo(-6, -15); ctx.lineTo(-1, -5); ctx.lineTo(-16, -5); ctx.lineTo(-16, 5); ctx.lineTo(-1, 5); ctx.lineTo(-6, 15);
  ctx.closePath();
  ctx.lineJoin = "round";
  ctx.lineWidth = 4; ctx.strokeStyle = "rgba(44, 31, 18, 0.9)"; ctx.stroke();
  ctx.fillStyle = "#ffe08a"; ctx.fill();
  ctx.restore();
}

/* 동행 안내 유안 — 내 화면에서만 곁을 따라 걷는다(판정 없음). 자리는 g.guideMate 에 둔다(useGuide.js 가 만들고 지운다) */
let mateIm = null;
export function mateSpot(m, h, dt = 1 / 60) {
  const tx = h.x - (h.dir > 0 ? 1 : -1) * MATE.gap, ty = h.y - 4;
  if (m.map !== h.map || !(Math.hypot(m.x - tx, m.y - ty) < 400)) Object.assign(m, { map: h.map, x: tx, y: ty, f: 1 });
  const dx = tx - m.x, k = Math.min(1, dt * 5);
  m.far = Math.hypot(dx, ty - m.y);
  if (m.far > 8 && Math.abs(dx) > 2) m.f = dx > 0 ? 1 : -1;
  else if (m.far <= 8) m.f = h.x >= m.x ? 1 : -1;   // 멈추면 나를 본다
  m.x += dx * k; m.y += (ty - m.y) * k;
  return m;
}
export function drawGuideMate(ctx, m, time) {
  if (!mateIm) { mateIm = new Image(); mateIm.src = MATE.body; }
  const S = MATE.size, walk = m.far > 8;
  const hop = walk ? Math.abs(Math.sin(time * 9)) * 4 : Math.sin(time * 2) * 1.2;
  ctx.save();
  ctx.fillStyle = "rgba(25,32,20,.24)"; ctx.beginPath(); ctx.ellipse(m.x, m.y + 1, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(m.x, m.y - hop);
  if (walk) ctx.rotate(Math.sin(time * 9) * 0.06);
  ctx.save();
  if (m.f < 0) ctx.scale(-1, 1);
  if (mateIm.complete && mateIm.naturalWidth) ctx.drawImage(mateIm, -S / 2, -S * (496 / 512), S, S);   // 발끝이 512 가운데 496 에 있다(villageData.js feet)
  else { ctx.fillStyle = "#8a9a68"; ctx.fillRect(-11, -40, 22, 40); ctx.fillStyle = "#edceac"; ctx.beginPath(); ctx.arc(0, -50, 12, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  ctx.restore();
  ctx.save();
  ctx.font = "11px 'Jua', sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(30,22,14,.8)"; ctx.strokeText(MATE.name, m.x, m.y + 15);
  ctx.fillStyle = "#cfe0b0"; ctx.fillText(MATE.name, m.x, m.y + 15);
  ctx.restore();
}
