// 연습장 판에만 그리는 용염. 궤적은 실제 이동한 두 끝점, 기둥은 폭발 시각에 맞춘다.
import { wyvernCell as cell } from "./wyvernArt.js";
import { SLASH as D } from "./sandboxSlash.js";

const TAU = Math.PI * 2;
function ring(c, x, y, r, color, w = 2, end = TAU) {
  c.beginPath();
  c.ellipse(x, y, r, r * 0.65, 0, -Math.PI / 2, end - Math.PI / 2);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke();
}
function glow(c, x, y, r, alpha) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, "#ffe89b");
  g.addColorStop(0.35, "#ff6d12");
  g.addColorStop(1, "#ff310000");
  c.save();
  c.globalCompositeOperation = "lighter";
  c.globalAlpha *= alpha;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}
function dragon(c, x, y, k, flip, t, a) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.globalCompositeOperation = "lighter";
  cell(c, "wy_wyvern", Math.floor(t * 6) % 4, 0, 0, 1, a, 1, flip);
  c.restore();
}
// 굵기가 달라지는 불꽃 띠를 세 겹으로 감는다.
function flame(c, r, phase, t, p, hot) {
  const colors = hot ? ["#b81738", "#ff3b19", "#ffdf82"] : ["#e3370e", "#ff8c13", "#fff4a4"];
  c.save();
  c.rotate(-0.29);
  for (let j = 0; j < 3; j++) {
    c.beginPath();
    for (const side of [1, -1])
      for (let n = 0; n <= 72; n++) {
        const u = side > 0 ? n / 72 : 1 - n / 72,
          a = phase + u * 3.04;
        const crest = Math.pow(Math.sin(Math.PI * u), 0.7) * u;
        const flicker = Math.sin(31 * u + t * 9) + Math.sin(53 * u - t * 11) * 0.48;
        const tongue = side > 0 ? Math.max(0, flicker) ** 3 * 9 : flicker * 2;
        const width = (1 - j * 0.38) * (7 + 22 * p + tongue) * crest;
        const d = r * (0.66 + 0.44 * u) + Math.sin(a * 3 + t * 3) * 5 + side * width;
        c.lineTo(d * Math.cos(a), d * 0.58 * Math.sin(a));
      }
    c.closePath();
    c.fillStyle = colors[j];
    c.fill();
  }
  for (let i = 0; i < 9; i++) {
    const a = phase + i * 0.35,
      d = r * (0.96 + 0.036 * i) + Math.sin(i * 13 + t * 7) * 8;
    c.save();
    c.translate(d * Math.cos(a), d * 0.58 * Math.sin(a));
    c.rotate(a + 1.57);
    c.fillStyle = colors[i % 2];
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-12, 5, -29, -5);
    c.quadraticCurveTo(-9, 0, 0, -3);
    c.fill();
    c.restore();
  }
  c.restore();
}
function charge(c, h, q, t, sq) {
  const p = q.p,
    max = p === 1,
    hot = h.wy.aw > 0;
  c.save();
  c.translate(h.x, h.y);
  c.save();
  c.scale(1, sq);
  c.rotate(q.angle);
  c.fillStyle = "#ff903514";
  c.fillRect(0, -q.width / 2, q.len, q.width);
  c.setLineDash([9, 8]);
  c.strokeStyle = "#ffcd8e99";
  c.lineWidth = 1.5;
  c.strokeRect(0, -q.width / 2, q.len, q.width);
  c.restore();
  if (q.target) {
    const x = q.target.x - h.x,
      y = q.target.y - h.y;
    ring(c, x, y, 32 + Math.sin(t * 7) * 3, "#ff402a", 3);
    ring(c, x, y, 24, "#ffcc79");
    c.fillStyle = "#ff5732";
    c.beginPath();
    c.moveTo(x - 8, y - 82);
    c.lineTo(x + 8, y - 82);
    c.lineTo(x, y - 71);
    c.fill();
  }
  // 완전 충전 직후 0.2초 동안 칼날로 모였다가 유지 궤도로 돌아간다.
  const squeeze = max ? Math.min(1, q.held / 0.2) : 0;
  const r = max ? 115 + Math.sin(t * 5) * 5 - 75 * Math.sin(Math.PI * squeeze) : 43 + p * 114;
  if (p > 0.5) {
    const k = max ? 0.76 : 0.26 + p * 0.24;
    dragon(c, -h.dir * 70, -94 + Math.sin(t * 4) * 7, k, h.dir < 0, t, max ? 0.85 : p - 0.5);
  }
  if (p > 0.3) cell(c, "wy_crack", 4, 0, 0, 1, p * 0.65);
  glow(c, 0, -35, r, max ? 0.22 : 0.16 * p);
  c.lineCap = "round";
  c.translate(0, -34);
  for (let i = 0; i < 2; i++) flame(c, r + i * 9, t * (max ? 2.8 : 2 + 3 * p) + i * Math.PI, t, p, hot);
  for (let i = 0; i < 12 + 36 * p; i++) {
    const u = (i * 0.618 + t * 0.71) % 1,
      a = i * 2.17 + u * 2;
    const x = Math.cos(a) * r * (0.55 + u * 0.6),
      y = 40 - u * r * 1.6 + Math.sin(a) * r * 0.27;
    c.fillStyle = i % 3 ? "#ff7924" : "#fff1ad";
    c.fillRect(x, y, 2, 2 + (1 - u) * 6);
  }
  c.translate(0, 34);
  ring(c, 0, 0, 47, "#291719", 6);
  ring(c, 0, 0, 47, max ? "#fff6af" : "#ff872a", 4, TAU * p);
  c.fillStyle = "#21120beb";
  c.fillRect(-48, 37, 96, 23);
  c.font = "bold 15px sans-serif";
  c.textAlign = "center";
  c.fillStyle = max ? "#fff1a0" : "#ffdcaa";
  c.fillText(max ? "MAX" : q.time.toFixed(1) + " / " + q.max + "s", 0, 54);
  c.restore();
}
function trail(c, q) {
  const t = q.t;
  if (t > D.fade || q.ex === undefined) return;
  const dx = q.ex - q.x,
    dy = q.ey - q.y,
    a = Math.atan2(dy, dx),
    len = Math.hypot(dx, dy);
  c.save();
  c.translate(q.x, q.y);
  c.rotate(a);
  c.globalAlpha = Math.min(1, (D.fade - t) / 2);
  const w = q.width * 0.25;
  c.fillStyle = "#2b1310aa";
  c.fillRect(0, -w * 0.35, len, w * 0.7);
  for (let i = 0; i < 3; i++) {
    c.strokeStyle = ["#a8200a", "#ff6a14", "#ffe194"][i];
    c.lineWidth = (3 - i) * (t < D.land ? 7 : 2);
    c.beginPath();
    c.moveTo(0, 0);
    for (let x = 9; x < len; x += 9)
      c.lineTo(x, (Math.sin(x * 0.061) + Math.cos(x * 0.213) * 0.51 + Math.sin(x * 0.35) * 0.4) * w * 0.11);
    c.stroke();
  }
  for (let i = 0; i < len / 24; i++) {
    const x = i * 24,
      u = (t * 1.7 + i * 0.382) % 1;
    c.fillStyle = i % 2 ? "#ffb227" : "#ff6721";
    c.beginPath();
    c.moveTo(x - 8, 0);
    c.quadraticCurveTo(x + 4, -7, x + 13 * u, -w * (1.35 - u));
    c.quadraticCurveTo(x + 3, -6, x + 9, 0);
    c.fill();
  }
  if (t < D.boom) {
    glow(c, len, 0, 100, 0.7);
    dragon(c, len - 45, -35, 0.46 + q.p * 0.24, false, t, 0.9);
    if (q.joint) dragon(c, len - 60, 48, 0.47, false, t + 0.25, 0.8);
  }
  if (t >= D.land && t < D.land + 0.32) {
    const u = (t - D.land) / 0.32;
    cell(c, "wy_arc", u * 7, len - 100, -35, 1 + q.p, 1, 0, false, -0.4);
    if (q.p === 1 && u < 0.25) {
      c.rotate(-0.12);
      c.fillStyle = "#fff8d6";
      c.fillRect(0, -3, len + 60, 6);
    }
  }
  c.restore();
  if (q.p !== 1) return;
  const n = Math.max(2, Math.ceil(len / 69));
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      v = (t - D.boom - u * (D.end - D.boom)) / 0.48;
    if (v < 0 || v >= 1) continue;
    glow(c, q.x + dx * u, q.y + dy * u - 30, 74, 0.42);
    cell(c, "wy_pillar", v * 8, q.x + dx * u, q.y + dy * u, i === n ? 2 : 1, 1);
  }
  const rise = (t - D.end) / 0.65;
  if (rise >= 0 && rise < 1) dragon(c, q.ex, q.ey - 60 - rise * 205, 0.72, dx < 0, t, 1 - rise);
}
export function drawSlash(c, g, h, t, sq) {
  const q = h.wy?.sbSlash;
  if (!q && !g.sbTrails?.length) return;
  c.save();
  c.scale(g.cam.z || 1, g.cam.z || 1);
  c.translate(-g.cam.x, -g.cam.y);
  for (const f of g.sbTrails || []) trail(c, f);
  if (q?.charging) charge(c, h, q, t, sq);
  c.restore();
}
