import { W, H } from "./world.js";
const sheet = new Image(),
  rifle = new Image();
sheet.src = "/assets/characters/rpg/operation.webp";
rifle.src = "/assets/characters/rpg/specialist.webp";
const tau = 2 * Math.PI,
  clamp = (x) => Math.max(0, Math.min(1, x));
const gold = "#ff9221",
  ice = "#398bff",
  red = "#ff2114";

export function operationArt(c, op, cam, traces) {
  const { t, x, y, cx, cy, angle, charges, side } = op;
  const z = cam.z || 1;
  function beam(x, y, u, v, color, width = 2) {
    c.save();
    c.globalCompositeOperation = "lighter";
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    for (const [scale, alpha] of [
      [6, 0.08],
      [2, 0.45],
      [1, 1],
    ]) {
      c.strokeStyle = scale === 1 ? "#fffce2" : color;
      c.lineWidth = width * scale;
      c.save();
      c.globalAlpha *= alpha;
      c.stroke();
      c.restore();
    }
    c.restore();
  }
  function flare(x, y, r, color) {
    c.save();
    c.globalCompositeOperation = "lighter";
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.19, color);
    g.addColorStop(1, color + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  }
  function spark(x, y, a, r, color) {
    flare(x, y, r * 0.52, color);
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 24; i++) {
      const d = (0.22 + 0.78 * Math.abs(Math.sin(63 * i + x))) * r;
      c.rotate(2.4);
      c.fillStyle = i % 3 ? color : "#fffacd";
      c.fillRect(d * 0.13, 0, d * 0.55, 1 + (i % 2));
      c.fillRect(d, 0, 2, 2);
    }
    c.restore();
  }
  function frame(n, x, y, w) {
    if (sheet.naturalWidth)
      c.drawImage(sheet, (n % 3) * 418, Math.floor(n / 3) * 418, 418, 418, x - w / 2, y - w * 0.88, w, w);
  }
  const motion = (u) => {
    const f = clamp((u - 0.5) / 1);
    return [
      x + side * 136 * Math.sin(Math.PI * f) - side * 62 * Math.sin(Math.PI * clamp((u - 1.5) / 0.8)),
      y - 107 * Math.sin(Math.PI * clamp((u - 1.5) / 0.8)),
    ];
  };
  c.save();
  c.fillStyle = "rgba(4,7,21," + 0.46 * clamp(t * 6) * clamp((5 - t) * 2) + ")";
  c.fillRect(cam.x, cam.y, W / z, H / z);
  if (t < 0.5) {
    c.save();
    c.translate(cam.x, cam.y + (H * 0.46) / z);
    c.globalAlpha = clamp((0.5 - t) * 12);
    c.fillStyle = "#09122cee";
    c.fillRect(0, -84, W / z, 168);
    if (sheet.naturalWidth) c.drawImage(sheet, 437, 91, 363, 165, 40, -84, 370, 168);
    c.fillStyle = "#beeaff";
    c.font = "italic 900 46px sans-serif";
    c.fillText("FINAL OPERATION", 420 + 45 * t, 14);
    beam(0, 84, W / z, 84, ice);
    c.restore();
  }
  if (t >= 0.5 && t < 2.3) {
    const [px, py] = motion(t);
    if (t < 1.56) {
      const vertices = Array.from({ length: 7 }, (_, i) => {
        const a = (i * tau) / 7 - Math.PI / 2;
        return [x + side * 70 + 315 * Math.cos(a), y - 26 + 167 * Math.sin(a)];
      });
      for (let j = 0; j < 7; j++) {
        const u = clamp((t - 0.5) * 13 - j);
        if (!u) break;
        const [a, b] = vertices[(j * 3) % 7],
          [d, e] = vertices[((j + 1) * 3) % 7];
        beam(a, b, a + (d - a) * u, b + (e - b) * u, gold, 1.6);
        spark(a, b, t * 3, 42 + 12 * Math.sin(t * 26 + j), gold);
      }
      c.save();
      c.translate(x + side * 70, y - 26);
      c.scale(1, 0.52);
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        const start = t * 4 + (j * tau) / 3;
        c.arc(0, 0, 325, start, start + 1.34);
        c.strokeStyle = "#ffa325aa";
        c.lineWidth = 4;
        c.stroke();
      }
      c.restore();
      for (let i = 0; i < 65; i++) {
        const a = t * 4 + i * 0.075;
        c.fillStyle = i % 3 ? "#ffb54c" : "#fff5c9";
        c.fillRect(x + side * 70 + 326 * Math.cos(a), y - 26 + 172 * Math.sin(a), 4, 2);
      }
      for (let i = 4; i >= 0; i--) {
        c.save();
        const [sx, sy] = motion(t - 0.055 * i);
        if (i) {
          c.globalAlpha = 0.46 - i * 0.085;
          c.filter = "sepia(1) saturate(6) hue-rotate(175deg)";
        }
        c.translate(sx, sy);
        c.scale(side, 1);
        frame(t < 0.65 ? 0 : t < 1.28 ? 1 : 2, 0, 0, 104);
        c.restore();
      }
      for (const dir of [-1, 1]) spark(px + dir * 46, py - 39, dir * t * 9, 26 + 12 * Math.sin(t * 57), gold);
    } else if (rifle.naturalWidth) {
      c.save();
      c.translate(px, py);
      c.scale(side, 1);
      c.rotate(0.21);
      c.drawImage(rifle, 0, 315, 320, 312, -39, -75, 79, 77);
      c.restore();
      spark(px + side * 37, py - 39, t * 9, 33, gold);
    }
    for (const q of traces) {
      const [sx, sy] = motion(q.from);
      c.save();
      c.globalAlpha = 1 - q.t / q.life;
      beam(sx + (q.pistol ? Math.sign(q.x - sx) * 46 : side * 37), sy - 39, q.x, q.y, gold, 1.25);
      c.restore();
    }
    for (let i = 0; i < 45; i++) {
      const u = t - 0.51 - i * 0.037;
      if (u < 0 || u > 0.52) continue;
      const [a, b] = motion(t - u);
      c.save();
      c.translate(a + Math.sin(i * 64) * 168 * u, b - 35 - 165 * u + 502 * u * u);
      c.rotate(i + u * 16);
      c.fillStyle = "#ffce6b";
      c.fillRect(-4, -1, 8, 3);
      c.restore();
    }
  }
  if (t >= 2.3 && t < 3.03 && rifle.naturalWidth) {
    c.save();
    c.translate(x, y);
    c.scale(side, 1);
    c.drawImage(rifle, 0, 315, 320, 312, -35, -71, 75, 73);
    c.restore();
  }
  if (t >= 2.3 && t < 3.98) {
    const nodes = charges.map(([bx, by], i) => {
      const u = clamp((t - 2.3 - i * 0.045) / 0.22);
      return [x + (bx - x) * u, y + (by - y) * u - 88 * Math.sin(Math.PI * u)];
    });
    nodes.forEach(([a, b], i) => {
      const age = t - 2.69 - i * 0.135;
      if (age >= 0) {
        c.save();
        c.globalAlpha = clamp((0.96 - age) * 3);
        const n = Math.min(5, Math.floor(age * 7.5));
        frame(3 + n, a, b - age * 42, 206 + i * 23);
        c.restore();
      }
    });
    if (t < 3.34) {
      c.save();
      c.globalAlpha = clamp((3.34 - t) * 5);
      nodes.forEach(([a, b], i) => {
        const [u, v] = nodes[(i + 1) % 3];
        c.strokeStyle = red;
        c.lineWidth = 3;
        c.shadowColor = red;
        c.shadowBlur = 8;
        c.beginPath();
        c.moveTo(a, b);
        c.lineTo(u, v);
        c.stroke();
        c.fillStyle = "#171521";
        c.fillRect(a - 12, b - 10, 24, 15);
        flare(a, b - 8, 16, red);
      });
      c.restore();
    }
  }
  if (t >= 3.03) {
    const age = t - 4;
    c.save();
    c.translate(cx, cy - 30);
    c.globalAlpha = clamp((t - 3.03) * 4) * clamp((0.82 - age) * 2);
    const r = 92 + 100 * clamp(-age) ** 2 + 44 * clamp(age);
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      beam(16, 0, r + 55, 0, ice, 2);
      for (let j = 0; j < 36; j++) {
        const a = j * 0.043 + t * 0.85;
        c.fillStyle = j % 6 ? "#439fff" : "#ecffff";
        c.fillRect(r * Math.cos(a), r * Math.sin(a), j % 6 ? 3 : 6, 3);
      }
    }
    c.restore();
    if (age >= 0) {
      c.save();
      c.translate(x, y - 30);
      c.rotate(Math.atan2(0.78 * Math.sin(angle), Math.cos(angle)));
      c.globalAlpha = clamp(1 - age);
      beam(0, 0, 850, 0, ice, 4);
      for (let i = 0; i < 4; i++) {
        const u = age - i * 0.045;
        if (u < 0) continue;
        const a = 110 + 133 * i + 80 * u,
          r = 32 + i * 9 + 65 * u;
        c.save();
        c.translate(a, 0);
        c.globalCompositeOperation = "lighter";
        for (let j = 0; j < 15; j++) {
          c.beginPath();
          c.ellipse(-j * 2, 0, r * 0.34, r - j * 1.3, 0, 0, tau);
          c.strokeStyle = j ? "#126fff11" : "#59bfff";
          c.lineWidth = j ? 3 : 2;
          c.stroke();
        }
        c.restore();
      }
      c.restore();
      c.save();
      c.globalAlpha = clamp(1 - age);
      spark(cx, cy - 30, 0.4, 144 + age * 170, ice);
      flare(cx, cy - 30, 112 * (1 - age), ice);
      c.restore();
    }
  }
  c.restore();
}
