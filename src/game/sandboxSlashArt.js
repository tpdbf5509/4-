// 실제 전투와 연습장에서 함께 그리는 용염. 궤적은 실제 이동한 두 끝점, 기둥은 폭발 시각에 맞춘다.
import { wyvernCell as cell } from "./wyvernArt.js";
import { SLASH as D } from "./wyvernData.js";

const TAU = Math.PI * 2;
function ring(c, x, y, r, color, w = 2, end = TAU) {
  c.beginPath();
  c.ellipse(x, y, r, r * 0.65, 0, -Math.PI / 2, end - Math.PI / 2);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke();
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
function charge(c, h, q, t) {
  const p = q.p,
    max = p === 1,
    hot = (h.wy || h.wyv).aw > 0;
  c.save();
  c.translate(h.x, h.y);
  // 완전 충전 직후 0.2초 동안 칼날로 모였다가 유지 궤도로 돌아간다.
  const squeeze = max ? Math.min(1, q.held / 0.2) : 0;
  const r = max ? 115 + Math.sin(t * 5) * 5 - 75 * Math.sin(Math.PI * squeeze) : 43 + p * 114;
  if (p > 0.5) {
    const k = max ? 0.76 : 0.26 + p * 0.24;
    dragon(c, -h.dir * 70, -94 + Math.sin(t * 4) * 7, k, h.dir < 0, t, max ? 0.85 : p - 0.5);
  }
  if (p > 0.3) cell(c, "wy_crack", 4, 0, 0, 1, p * 0.65);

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
  c.restore();
}
// 조준선과 글자는 도트 판을 거치지 않아 작은 화면에서도 잘 보인다.
function guide(c, h, q, t, sq) {
  const p = q.p, max = p === 1;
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
  ring(c, 0, 0, 47, "#291719", 6);
  ring(c, 0, 0, 47, max ? "#fff6af" : "#ff872a", 4, TAU * p);
  if (max) {
    c.fillStyle = "#21120beb";
    c.fillRect(-48, 37, 96, 23);
    c.font = "bold 15px sans-serif";
    c.textAlign = "center";
    c.fillStyle = "#fff1a0";
    c.fillText("MAX", 0, 54);
  }
  c.restore();
}
// 같은 입자가 프레임마다 이어지도록 위치와 수명을 번호에서 정한다.
const noise = (i) => {
  const n = Math.sin(i * 127.1 + 31.7) * 43758.5453;
  return n - Math.floor(n);
};
const fire = ["#ad1b12", "#e42b0d", "#ff5609", "#ff8910", "#ffc52e", "#ffef81", "#fffddd"];
const nq = (n, k) => Math.ceil(n * k);

// 한 조각 안에서도 뜨거운 부분은 바람이 불어오는 쪽에 붙인다. 끝으로 갈수록 갈라진다.
function tongue(c, x, y, dx, dy, w, bend, heat) {
  const len = Math.hypot(dx, dy);
  if (len < 1 || w < 0.45) return;
  const nx = -dy / len,
    ny = dx / len;
  for (let j = 0; j <= heat; j += 2) {
    const scale = 1 - j * 0.078,
      r = w * (1 - j * 0.133);
    const k = bend * scale;
    const ex = x + dx * scale,
      ey = y + dy * scale;
    const mx = x + dx * 0.54 * scale,
      my = y + dy * 0.54 * scale;
    c.fillStyle = fire[j];
    c.beginPath();
    c.moveTo(x - nx * r, y - ny * r);
    c.bezierCurveTo(
      mx + nx * (k - r),
      my + ny * (k - r),
      ex - dx * 0.23 - nx * k * 0.48,
      ey - dy * 0.23 - ny * k * 0.48,
      ex,
      ey,
    );
    c.quadraticCurveTo(mx + nx * (k * 0.8 + r * 1.35), my + ny * (k * 0.8 + r * 1.35), x + nx * r, y + ny * r);
    c.quadraticCurveTo(x - dx * 0.17, y - dy * 0.17, x - nx * r, y - ny * r);
    c.fill();
  }
}
// 불규칙한 불티. 수명이 다할 때 크기와 길이를 줄이고 색을 식힌다.
function sparks(c, x, y, age, k, seed, count, direction, spread) {
  if (age < 0 || age > 0.95) return;
  const n = nq(count, k);
  for (let i = 0; i < n; i++) {
    const s = seed + i * 11,
      u = (age - noise(s) * 0.12) / (0.22 + noise(s + 1) * 0.61);
    if (u <= 0 || u >= 1) continue;
    const a = direction + (noise(s + 2) - 0.61) * spread;
    const d = k * (54 + noise(s + 3) ** 2 * 289);
    const vx = Math.cos(a) * d,
      vy = Math.sin(a) * d;
    const px = x + vx * u * (1.3 - 0.35 * u),
      py = y + vy * u + u * (u * 94 - 52);
    const l = (1 - u) * (0.026 + noise(s + 4) ** 3 * 0.21),
      w = (1 - u) * (1.4 + noise(s + 5) * 4.4);
    const nx = Math.sin(a) * w,
      ny = -Math.cos(a) * w;
    c.fillStyle = fire[Math.max(0, Math.floor(4 + noise(s + 6) * 3 - u * 3))];
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px - vx * l * 0.23 + nx, py - vy * l * 0.23 + ny);
    c.lineTo(px - vx * l, py - vy * l);
    c.lineTo(px - vx * l * 0.23 - nx, py - vy * l * 0.23 - ny);
    c.fill();
  }
}
// 돌진 뒤로 휘는 갈기. 위쪽의 긴 불길과 바닥을 긁는 짧은 파편은 서로 다른 흐름을 쓴다.
function mane(c, t, len, k) {
  const life = Math.min(1, (D.boom - t) / 0.13);
  if (life <= 0) return;
  const n = nq(84, k);
  for (let i = 0; i < n; i++) {
    const s = i * 7,
      upper = noise(s) < 0.72;
    const age = (noise(s + 1) + t * (2.8 + noise(s + 2) * 2)) % 1;
    const reach = k * (upper ? 311 : 126);
    const offset = (upper ? -1 : 1) * noise(s + 3) ** 2;
    const x = len - 19 - age * reach * 0.61,
      y = -28 + offset * (upper ? 121 : 42) * k * (0.38 + age);
    const size = (1 - age * 0.7) * life * k;
    const run = (49 + noise(s + 4) * reach) * size;
    tongue(
      c,
      x,
      y,
      -run,
      offset * run * 0.56 + Math.sin(t * 29 + s) * 18 * size,
      (5 + noise(s + 5) * 19) * size,
      (noise(s + 6) - 0.37) * run * 0.34,
      age < 0.38 ? 6 : age < 0.7 ? 4 : 2,
    );
  }
  // 뜨거운 심부에서 가느다란 불줄기가 위로 말려 나간다.
  for (let i = 0; i < nq(39, k); i++) {
    const u = (noise(i) + t * 3.3) % 1,
      y = -30 + (noise(i + 92) - 0.65) * 74 * k;
    const size = k * (1 - u) * life;
    tongue(
      c,
      len - u * 160,
      y,
      -(100 + noise(i + 15) * 240) * size,
      -(noise(i + 177) - 0.23) * 127 * size,
      (2 + noise(i + 81) * 6) * size,
      (noise(i + 63) - 0.4) * 116 * size,
      6,
    );
  }
  sparks(c, len, -32, t - D.launch + 0.06, k, 345, 205, Math.PI, 2.38);
}
// 시작점에서 종점까지 늦게 솟는 불기둥. 한 무리의 큰 불꽃에 작은 갈래가 따라붙는다.
function eruption(c, x, y, age, k, seed, side) {
  if (age < 0 || age > 1) return;
  const height = k * (133 + noise(seed) * 121);
  const lean = side * (noise(seed + 1) - 0.17) * height * 0.83;
  const n = nq(27, k);
  for (let i = 0; i < n; i++) {
    const s = seed + i * 9,
      u = (age - noise(s + 2) * 0.105) / (0.29 + noise(s + 3) * 0.39);
    if (u <= 0 || u >= 1) continue;
    const f = Math.min(1, u * 5) * (1 - u * u);
    const drift = (noise(s + 4) - 0.45) * height * 0.63,
      lift = height * (0.35 + noise(s + 5) * 0.7);
    const dx = (lean + drift) * f,
      dy = -lift * f;
    tongue(
      c,
      x + drift * (0.35 + u * 0.38) + lean * u * 0.45,
      y - u * u * lift * 0.88,
      dx,
      dy,
      (8 + noise(s + 6) * 26) * f * k,
      Math.sin(u * 6 + s) * lift * 0.32 * f,
      u < 0.28 ? 6 : u < 0.6 ? 4 : 2,
    );
  }
  // 불기둥을 타고 솟는 뜨거운 파편. 아래쪽의 짧은 갈래를 마지막에 그린다.
  for (let i = 0; i < nq(22, k); i++) {
    const s = seed + i * 31,
      u = (age - noise(s) * 0.17) / (0.41 + noise(s + 1) * 0.38);
    if (u <= 0 || u >= 1) continue;
    const f = Math.sin(Math.PI * u),
      drift = height * (noise(s + 2) - 0.5);
    const px = x + lean * u + drift * (0.25 + u * 0.79),
      py = y - height * u * (0.55 + noise(s + 3) * 0.8);
    tongue(
      c,
      px,
      py,
      (lean * 0.51 + drift * 0.3) * f,
      -height * (0.11 + noise(s + 4) * 0.28) * f,
      (2 + noise(s + 5) * 9) * f * k,
      Math.sin(s + u * 5) * height * 0.13 * f,
      u < 0.53 ? 6 : 4,
    );
  }
  sparks(c, x, y - height * 0.35, age - 0.07, k, seed + 411, 53, -1.12 + side * 0.44, 3.1);
  sparks(c, x, y, age, k, seed, 68, -1.35 + side * 0.38, 3.7);
}
function trail(c, q, sq) {
  const t = q.t;
  if (t > D.fade) return;
  const dx = (q.ex ?? q.x) - q.x,
    dy = (q.ey ?? q.y) - q.y;
  const a = q.ex === undefined ? Math.atan2(Math.sin(q.angle) * sq, Math.cos(q.angle)) : Math.atan2(dy, dx);
  const len = Math.hypot(dx, dy),
    k = 0.53 + 0.47 * q.p,
    side = Math.cos(a) < 0 ? -1 : 1;
  c.save();
  c.translate(q.x, q.y);
  c.rotate(a);
  c.scale(1, side);
  // 발동 순간 비산과 지면에 남은 불씨. 같은 지점에서 시작한 입자는 이동 거리와 무관하게 그 자리에 남는다.
  sparks(c, 0, -20, t + 0.04, k, 71, 172, Math.PI, 4.5);
  if (t < D.launch) {
    const f = t / D.launch;
    for (let i = 0; i < 20; i++) {
      const v = noise(i) * TAU;
      tongue(c, 0, -25, Math.cos(v) * (1 - f) * 102, Math.sin(v) * (1 - f) * 68, 7 * k, 16, 4);
    }
  }
  const endLen = t < D.land ? Math.max(1, q.len) : Math.max(1, len);
  for (let x = 0, i = 0; x < len; i++, x += 3 + noise(i + 73) * 7) {
    const s = i * 13;
    const age = t - D.launch - (x / endLen) * (D.land - D.launch);
    const life = Math.min(1, (D.fade - t) * 1.7);
    const y = (noise(s) - 0.5) * 19 * k + Math.sin(x * 0.046) * 6;
    const size = (0.4 + noise(s + 1)) * (age < 0.32 ? 1 : 0.48) * life * k;
    tongue(
      c,
      x,
      y,
      -(25 + noise(s + 2) * 51) * size,
      -(11 + noise(s + 3) ** 3 * 82) * size,
      13 * size,
      Math.sin(x * 0.09 + t * 10) * 23 * size,
      age < 0.45 ? 4 : 2,
    );
    const u = (noise(s + 4) + t * 1.8) % 1;
    c.fillStyle = fire[2 + Math.floor(noise(s + 5) * 4)];
    const px = x + u * 17,
      py = y - u * (27 + noise(s + 6) * 77);
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px + 5 * life, py - 10 * life);
    c.lineTo(px + 3 * life, py);
    c.fill();
  }
  if (t >= D.launch && t < D.boom) {
    c.save();
    c.translate(len - 42, -38);
    c.scale(0.48 + k * 0.18, 0.48 + k * 0.18);
    cell(c, "wy_wyvern", 4, 0, 0, 1, 1, 1);
    c.restore();
    mane(c, t, len, k);
    if (q.joint) {
      c.save();
      c.translate(-34, 48);
      c.scale(0.63, 0.63);
      mane(c, t + 0.035, len / 0.63, k);
      c.restore();
    }
  }
  const hit = t - D.land;
  if (hit >= 0 && hit < 0.92) {
    if (hit < 0.32) cell(c, "wy_arc", (hit / 0.32) * 7, len - 100, -35, 1 + q.p, 1, 0, false, -0.4);
    sparks(c, len, -32, hit, k, 873, 206, -0.35, 4.9);
    if (hit < 0.15) tongue(c, len + 66, -70, -len - 116, 80, 15 * (1 - hit / 0.15) * k, 19, 6);
  }
  c.restore();
  if (q.p !== 1) return;
  for (let d = 0, i = 0; d < len - 28; i++, d += 39 + noise(i + 73) * 51) {
    const u = d / endLen;
    eruption(
      c,
      q.x + dx * u,
      q.y + dy * u,
      t - D.boom - u * (D.end - D.boom),
      0.57 + noise(i + 11) * 0.4,
      52 + i * 117,
      side,
    );
  }
  const age = t - D.end;
  if (age >= 0 && age < 1.067) {
    if (age < 0.62) dragonSolid(c, q.ex, q.ey - 100 - age * 395, dx < 0, age);
    eruption(c, q.ex, q.ey, age, 1.34, 87, side);
    eruption(c, q.ex - side * 54, q.ey + 9, age - 0.067, 0.78, 127, -side);
  }
}
function dragonSolid(c, x, y, flip, age) {
  const k = 0.72 * (1 - (age / 0.62) ** 3);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  cell(c, "wy_wyvern", Math.floor(age * 9) % 4, 0, 0, 1, 1, 1, flip);
  c.restore();
}
// 불꽃만 3픽셀 격자에 그린다. 가장자리의 반투명 픽셀은 격자 무늬로 남기거나 제거한다.
const DOT = 3;
const threshold = [42, 150, 193, 87];
let layer;
function pixels(c) {
  if (typeof document === "undefined") return null;
  const scale = c.getTransform().a;
  const w = Math.ceil(c.canvas.width / scale / DOT), h = Math.ceil(c.canvas.height / scale / DOT);
  if (!layer) layer = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (layer.canvas.width !== w || layer.canvas.height !== h) {
    layer.canvas.width = w;
    layer.canvas.height = h;
  }
  layer.clearRect(0, 0, w, h);
  return layer;
}
function stamp(c, ctx) {
  const { width, height } = ctx.canvas;
  const image = ctx.getImageData(0, 0, width, height);
  const bytes = image.data;
  for (let y = 0, i = 3; y < height; y++) {
    for (let x = 0; x < width; x++, i += 4) {
      if (bytes[i] && bytes[i] !== 255) bytes[i] = bytes[i] > threshold[(y & 1) * 2 + (x & 1)] ? 255 : 0;
    }
  }
  ctx.putImageData(image, 0, 0);
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(ctx.canvas, 0, 0, width * DOT, height * DOT);
  c.restore();
}
export function drawSlash(c, g, h, t, sq) {
  const state = h.wy || h.wyv;
  const q = state?.sbSlash;
  const trails = g.sbTrails || state?.sbTrails;
  if (!q?.charging && !trails?.some(f => f.t < D.fade)) return;
  const z = g.cam.z || 1;
  const fx = pixels(c);
  const pen = fx || c;
  pen.save();
  pen.scale(z / (fx ? DOT : 1), z / (fx ? DOT : 1));
  pen.translate(-g.cam.x, -g.cam.y);
  for (const f of trails || []) trail(pen, f, sq);
  if (q?.charging) charge(pen, h, q, t);
  pen.restore();
  if (fx) stamp(c, fx);
  if (q?.charging && (g.mySeat == null || g.heroes[g.mySeat] === h)) {
    c.save();
    c.scale(z, z);
    c.translate(-g.cam.x, -g.cam.y);
    guide(c, h, q, t, sq);
    c.restore();
  }
}
