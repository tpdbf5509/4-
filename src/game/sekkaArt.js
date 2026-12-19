// 설화의 무희. 판정 이벤트의 위치와 시각만 읽는다. 전용 도트 시트는 sekka.py.
import { DC_SRC, DC_PFX } from "./dancerPxData.js";
import { FR_SKILLS } from "./dancerData.js";

const { sin, cos, atan2, PI } = Math;
const sat = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => 1 - (1 - sat(x)) ** 3;
const frames = {
  wake: 12,
  branch: 18,
  cracks: 12,
  moon: 12,
  flower: 24,
  sword: 12,
  slash: 18,
  beam: 12,
  bloom: 18,
  mirror: 12,
  shard: 12,
  plum: 12,
  spark: 12,
};
const library = ["fr_shatter", "fr_nova", "fr_flake", "fr_vortex", "fr_cross", "fr_in", "fr_out"];
const images = new Map();
function asset(name) {
  if (!images.has(name)) {
    const im = new Image();
    im.src = (DC_PFX[name] ? DC_SRC : "/assets/game/dancer/se-") + name + ".webp";
    images.set(name, im);
  }
  return images.get(name);
}
export function warmSekka() {
  if (typeof Image === "undefined" || images.has("moon-light")) return;
  for (const key of Object.keys(frames)) {
    asset(key);
    asset(key + "-light");
  }
  library.forEach(asset);
}
// 명암 시트는 본체와 프레임 수가 같고 사방에 여백이 있다.
function sprite(c, name, frame, x, y, width, alpha = 1, angle = 0, height) {
  if (alpha <= 0.01 || !width) return;
  const im = asset(name),
    meta = DC_PFX[name];
  if (!im.complete || !im.naturalWidth) return;
  const n = meta?.n || frames[name],
    cols = meta?.cols || 6,
    rows = Math.ceil(n / cols);
  const j = ((Math.floor(frame) % n) + n) % n;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(Math.sign(width), 1);
  width = Math.abs(width);
  height ??= (width * (im.naturalHeight / rows)) / (im.naturalWidth / cols);
  const layer = (sheet, w, h) => {
    const sw = sheet.naturalWidth / cols,
      sh = sheet.naturalHeight / rows;
    c.drawImage(sheet, (j % cols) * sw, Math.floor(j / cols) * sh, sw, sh, -w / 2, -h / 2, w, h);
  };
  const opacity = c.globalAlpha * sat(alpha);
  if (!meta && width >= 20) {
    const light = asset(name + "-light");
    if (light.complete && light.naturalWidth) {
      c.imageSmoothingEnabled = true;
      c.globalAlpha = opacity * (name === "moon" ? 0.48 : 0.68);
      layer(light, width * 2, height * 2);
    }
  }
  c.globalAlpha = opacity;
  c.imageSmoothingEnabled = false;
  layer(im, width, height);
  c.restore();
}
function px(c, name, p, x, y, w, a = 1, rot = 0) {
  if (p < 0 || p >= 1) return;
  sprite(c, name, p * DC_PFX[name].n, x, y, w, a * sat((1 - p) * 4), rot);
}
function scatter(c, x, y, r, p, n, seed = 0, fall = 0) {
  if (p <= 0 || p >= 1) return;
  for (let j = 0; j < n; j++) {
    const t = sat(p * 1.28 - (j % 6) * 0.055),
      a = seed + j * 2.4 + 0.37 * sin(j * 9);
    const d = r * ease(t) * (0.73 + 0.31 * cos(37 * j));
    const key = j % 6 === 0 ? "plum" : j % 4 === 0 ? "spark" : "shard";
    sprite(
      c,
      key,
      12 * t + j,
      x + cos(a) * d + 7 * sin(j + t * 5),
      y + sin(a) * d * 0.58 + fall * t * t - 37 * sin(t * PI),
      9 + (j % 13),
      sin(PI * t) ** 0.64,
      a + t * ((j % 4) + 1),
    );
  }
}
function frost(c, x, y, w, k, a, sq) {
  sprite(c, "flower", sat(k) * 23, x, y, w, a, 0, w * sq);
}
function crown(c, x, y, w, k, a, angle = 0) {
  sprite(c, "bloom", sat(k) * 17, x, y - w * 0.32, w, a, angle);
}
export function winter(c, v, hh, top, time) {
  warmSekka();
  const tier = v.tier || 0;
  const cast = v.ultCast > 0;
  const k = cast ? 1 - v.ultCast / FR_SKILLS.frMoon.cast : sat(v.ult / 1.3);
  if (tier || k) {
    frost(c, 0, -2, 60 + tier * 9 + k * 48, 1, 0.3 + tier * 0.045 + k * 0.15, 0.43);
    if (tier >= 5) sprite(c, "fr_vortex", time * 15, 0, -hh * 0.4, 120, 0.26 + (tier - 5) * 0.09);
    for (let i = 0; i < tier * 2 + k * 8; i++) {
      const u = (i * 0.618 + time * (0.38 + (i % 4) * 0.03)) % 1;
      sprite(
        c,
        i % 5 ? "spark" : "plum",
        time * 13 + i,
        (42 + k * 34) * sin(i * 5 + time * 0.85),
        top - 15 + u * (hh + 20),
        8 + (i % 10),
        sin(PI * u) * 0.82,
        i + u * 3,
      );
    }
  }
  if (k > 0) {
    sprite(c, "flower", 23, 0, top * 0.87, 205 + 3 * tier, k * 0.85, 0.12 * sin(time * 1.4));
    sprite(c, "moon", time * 8, 0, top * 0.87, 139, k);
    for (const s of [-1, 1]) crown(c, s * 55, 1, 88, k, k * 0.9, s * 0.52);
  }
}
export function mirrors(c, h, m, time, back) {
  const base = atan2(m.ay, m.ax),
    a = sat((m.win - m.t) / 0.14) * sat(m.t / 0.1);
  const count = m.all ? 8 : 3;
  for (let i = 0; i < count; i++) {
    const angle = base + (m.all ? (i * PI) / 4 : (i - 1) * 0.72);
    if (sin(angle) < -0.05 !== back) continue;
    const r = 65 + 7 * sin(PI * sat(m.t / m.win));
    const edge = cos(angle);
    sprite(
      c,
      "mirror",
      time * 18 + i * 3,
      h.x + r * edge,
      h.y - 38 + sin(angle) * r * 0.79,
      39 + 10 * Math.abs(edge),
      a * (0.75 + 0.21 * Math.abs(edge)),
      edge * 0.14,
      77,
    );
  }
}
export function frozen(c, o, time) {
  const w = (o.rad || 16) * 4.9;
  crown(c, o.x, o.y, w, 1, 0.69);
  sprite(c, "spark", time * 17, o.x, o.y - w * 0.48, w * 0.41, 0.94);
}
// 카메라 이동은 빼고 몸의 기울기 · 좌우 반전 · 이동은 포함한 월백 궤적.
const bladeHistory = new WeakMap();
export function bladeTrail(c, h, v, world, time, x, y, angle) {
  const sw = v.swing,
    life = 0.18 + v.tier * 0.006;
  let samples = bladeHistory.get(h);
  if (!samples && !sw) return;
  if (!samples || samples.at(-1)?.time > time) {
    samples = [];
    bladeHistory.set(h, samples);
  }
  while (samples.length && time - samples[0].time > life) samples.shift();
  const prev = samples.at(-1);
  if (sw && prev?.time !== time) {
    const pose = world
      .inverse()
      .multiply(c.getTransform())
      .translate(x, y)
      .rotate((angle * 180) / PI);
    const tip = pose.transformPoint({ x: 64, y: -3.5 });
    const a = atan2(tip.y - pose.f, tip.x - pose.e);
    const flipped = pose.a * pose.d - pose.b * pose.c < 0;
    // 다음 타격이나 방향 전환 때는 이전 궤적과 연결하지 않는다.
    // 일섬설야는 0.2초에 440을 이동한다. 저주사율에서도 실제 돌진 거리만큼 연결한다.
    const dash = FR_SKILLS.frWeapon;
    const travel =
      prev && sw.k === "frWeapon"
        ? dash.len *
          (sat((sw.t - dash.dashFrom) / (dash.dashTo - dash.dashFrom)) -
            sat((prev.t - dash.dashFrom) / (dash.dashTo - dash.dashFrom)))
        : 0;
    const join =
      prev &&
      flipped === prev.flipped &&
      sw.k === prev.k &&
      sw.i === prev.i &&
      sw.t >= prev.t &&
      time - prev.time < 0.09 &&
      Math.hypot(tip.x - prev.x, tip.y - prev.y) < 72 + travel;
    samples.push({ time, k: sw.k, i: sw.i, t: sw.t, x: tip.x, y: tip.y, a, flipped, join });
  }
  if (samples.length < 2) return;
  c.save();
  c.setTransform(world);
  for (let i = 1; i < samples.length; i++) {
    const b = samples[i],
      a = samples[i - 1];
    if (!b.join) continue;
    const dx = b.x - a.x,
      dy = b.y - a.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 0.3) continue;
    const turn = atan2(sin(b.a - a.a), cos(b.a - a.a));
    const steps = Math.ceil(distance / 5);
    // 고주사율에서도 겹치는 빛과 눈송이 수가 늘어나지 않게 한다.
    const strength = Math.min(1, distance / (steps * 2.4));
    const glint = Math.floor(b.t * 24) !== Math.floor(a.t * 24);
    for (let j = 1; j <= steps; j++) {
      const k = j / steps,
        age = (time - a.time - (b.time - a.time) * k) / life;
      const r = a.a + turn * k;
      const reach = 21 + 12 * age;
      const xx = a.x + dx * k,
        yy = a.y + dy * k;
      sprite(
        c,
        "wake",
        age * 11,
        xx - reach * cos(r),
        yy - reach * sin(r),
        reach * 2.23,
        (1 - age) ** 1.4 * 0.65 * strength,
        r,
        15,
      );
      if (j === steps && glint) sprite(c, "spark", age * 11, xx, yy + age * 9, 12 + v.tier, 4 * age * (1 - age) * 0.83);
    }
  }
  c.restore();
}
export function blade(c, x, y, a, p, tier) {
  const k = sin(PI * p);
  sprite(c, "beam", p * 12, x + 34 * cos(a), y + 34 * sin(a), 72, k * (0.6 + tier * 0.05), a, 15);
  sprite(c, "spark", p * 12, x + 59 * cos(a), y + 59 * sin(a), 25, k);
}
function arc(c, x, y, angle, r, p, sign = 1) {
  if (p < 0 || p >= 1) return;
  c.save();
  c.translate(x, y - 26);
  c.rotate(angle);
  c.scale(1, sign);
  sprite(c, "slash", p * 17, r * 0.58, 0, r * 1.83, sat((1 - p) * 3), PI / 2, r * 0.99);
  scatter(c, r * 0.73, 0, r * 0.52, p, 13, angle, 41);
  c.restore();
}
function wave(c, f, t, sq, angle) {
  const u = t - f.delay;
  if (u < 0) {
    sprite(c, "spark", t * 28, f.x + cos(angle) * 36, f.y - 36 + sin(angle) * 36, 56, sat(t / f.delay));
    return;
  }
  const d = Math.min(f.len, u * f.speed),
    x = f.x + f.ax * d,
    y = f.y + f.ay * d * sq;
  const tail = u - f.len / f.speed,
    fade = sat(1 - tail / 0.35);
  const w = f.w * 3.12;
  for (let j = 1; j <= 6; j++) {
    const delta = (f.len * j) / 7,
      age = u - delta / f.speed;
    if (age < 0) continue;
    const xx = f.x + f.ax * delta,
      yy = f.y + f.ay * delta * sq;
    frost(c, xx, yy, 90, age * 5, sat(1 - age / 0.65) * 0.62, sq);
    if (f.crys) {
      crown(c, xx, yy, 84, age / FR_SKILLS.frWave.crystalAt, sat(1 - age / 0.52), 0.22 * sin(j));
      px(c, "fr_shatter", (age - FR_SKILLS.frWave.crystalAt) / 0.35, xx, yy - 20, 127);
    }
  }
  c.save();
  c.translate(x, y - 30);
  c.rotate(angle);
  sprite(c, "beam", u * 36, -64, 0, 190, fade, 0, 54);
  sprite(c, "flower", 23, -30, 0, w * 0.82, 0.77 * fade, u * 4);
  for (const s of [-1, 1]) {
    sprite(c, "slash", 5 + 2 * sin(u * 20 + s), -31, s * w * 0.11, w * 1.19, fade, PI / 2 + s * 0.19, w * 0.7);
    sprite(c, "sword", t * 26, -59, s * 25, 42, fade, -PI / 2 + s * 0.21, 116);
  }
  c.restore();
  scatter(c, x, y - 25, w, tail / 0.58, 34, 5, 60);
}
function dance(c, h, f, t, sq) {
  for (let i = 0; i < f.n; i++) {
    const p = (t - (f.span * i) / f.n) / 0.31;
    arc(c, h.x, h.y, i * 2.4, f.r, p, i % 2 ? -1 : 1);
  }
  const p = (t - f.moon) / 0.4;
  if (p < -0.5) return;
  const fade = sat(1 - p);
  sprite(c, "moon", t * 18, h.x, h.y - 96, 133, fade * sat(2 * p + 1));
  sprite(c, "cracks", 11 * sat((p + 0.5) * 2), h.x, h.y, f.mr * 2.2, fade, 0, f.mr * 2 * sq);
  if (p >= 0)
    for (const side of [-1, 1]) sprite(c, "slash", p * 17, h.x, h.y - 40, side * f.mr * 2.3, fade, side * 0.33, 137);
  scatter(c, h.x, h.y - 36, f.mr, p, 42, 11, 50);
}
function blossom(c, f, t, sq) {
  const p = (t - f.at) / (f.life - f.at);
  const k = sat((t - f.warn) / (f.at - f.warn));
  const fade = sat((1 - p) * 1.6);
  frost(c, f.x, f.y, f.r * 2.12, t / f.at, fade, sq);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3 - 0.52,
      x = f.x + cos(a) * f.r * 0.68,
      y = f.y + sin(a) * f.r * 0.68 * sq;
    crown(c, x, y, f.r * 0.76, k, fade * k, cos(a) * 0.44);
    sprite(c, "plum", i + t * 14, x, y - k * f.r * 0.37, 33, k * fade, a);
  }
  px(c, "fr_flake", p, f.x, f.y - 40, f.r * 1.45);
  scatter(c, f.x, f.y - 52, f.r * 1.13, p, 68, 7, 94);
}
function rain(c, f, t, sq) {
  const p = (t - f.boom) / (f.life - f.boom),
    fade = sat(1 - p);
  for (const s of f.sw) {
    const age = t - s.at;
    if (age >= 0) sprite(c, "cracks", 11 * sat(age * 4), s.x, s.y, f.sr * 2.45, fade * 0.8, 0, f.sr * 2.45 * sq);
  }
  for (const [j, s] of f.sw.entries()) {
    const age = t - s.at,
      k = sat((age + 0.31) / 0.31),
      drop = k * k;
    const y = s.y - 48 - (1 - drop) * (113 + (j % 3) * 18);
    const a = fade * sat(t * 5 - j * 0.055);
    sprite(c, "spark", j + t * 17, s.x, s.y, 37, a * 0.8);
    sprite(c, "sword", t * 21 + j, s.x, y, 47, a, k < 1 ? 0.08 * sin(t * 6 + j) : 0, 110);
    if (age >= 0) crown(c, s.x, s.y, 57, age * 6, a * 0.77);
    px(c, "fr_shatter", age / 0.34, s.x, s.y - 21, f.sr * 2);
  }
  px(c, "fr_nova", p, f.x, f.y - 23, f.r * 2.48);
  scatter(c, f.x, f.y - 40, f.r * 1.24, p, 66, 8, 95);
}
function path(c, f, t, iai) {
  const { x, y, x1, y1 } = f,
    len = Math.hypot(x1 - x, y1 - y);
  const from = iai ? f.from : 0,
    to = iai ? f.to : f.move,
    at = iai ? f.at : f.hit;
  const k = sat((t - from) / (to - from)),
    fade = sat((f.life - t) / 0.45),
    p = (t - at) / (f.life - at);
  if (t < from) {
    sprite(c, "spark", t * 35, x, y - 30, 105, t / from);
    scatter(c, x, y - 31, 127, 1 - t / from, 30, 5);
    return;
  }
  c.save();
  if (iai && t >= to) {
    const charge = sat((t - to) / (at - to));
    const mx = (x + x1) / 2,
      my = (y + y1) / 2;
    sprite(c, "moon", t * 10, mx, my - 116, 164, fade * charge * 0.94);
    for (const side of [-1, 1])
      sprite(c, "branch", charge * 17, mx + side * 118, my - 75, side * 290, fade * 0.9, side * 0.09);
    if (t >= at) {
      px(c, "fr_shatter", p, mx, my - 53, 354);
      for (const side of [-1, 1]) sprite(c, "slash", p * 17, mx, my - 48, 432, fade, side * 0.5, 176);
    }
  }
  c.translate(x, y - 26);
  c.rotate(atan2(y1 - y, x1 - x));
  const span = len * k;
  if (!iai) {
    for (const side of [-1, 1])
      sprite(c, "slash", 5 + sat(t / at) * 10, span * 0.48, side * 12, span * 1.09, fade * 0.91, side * 0.14, 64);
  }
  sprite(c, "beam", t * 27, span / 2, 0, span * 1.1, fade * (iai ? 0.77 : 0.55), 0, iai ? 64 : 41);
  for (let j = 0; j < 7; j++) {
    const q = j / 7;
    if (q > k) break;
    const age = t - from - q * (to - from);
    sprite(c, j % 2 ? "plum" : "spark", j + age * 18, q * len, 21 * sin(j * 4 + age * 3), 26, fade, j + age * 4);
    if (iai && f.tier > 0) crown(c, q * len, 31, 90, age * 4, fade * 0.72, sin(j) * 0.4);
  }
  if (iai && t >= to) {
    const charge = sat((t - to) / (at - to));
    for (let j = 0; j < f.n; j++) {
      const a = sat((charge - (0.86 * j) / f.n) * 8);
      const offset = f.n === 1 ? 0 : sin(j * 2.4) * f.w * 0.44;
      sprite(c, "beam", j + t * 22, len * 0.5, offset, len * 1.17, fade * a * 0.77, 0.28 * sin(j * 31), 9 + 3 * sin(j));
    }
  }
  if (p >= 0) {
    sprite(c, "beam", p * 11, len * 0.5, 0, len * 1.34, fade, 0, iai ? 147 : 63);
    for (let i = 0; i < (iai ? 6 : 3); i++) {
      const q = (i + 0.5) / (iai ? 6 : 3);
      px(c, "fr_cross", p, len * q, 0, iai ? 169 : 85, fade, i * 0.73);
      scatter(c, len * q, 0, iai ? 148 : 71, p, 16, i, 66);
    }
  }
  c.restore();
}
function execution(c, f, t) {
  const p = (t - f.dash) / (f.at - f.dash),
    k = sat(t / f.dash);
  const a = atan2(f.py - f.hy, f.px - f.hx);
  const len = Math.hypot(f.py - f.hy, f.px - f.hx);
  sprite(
    c,
    "beam",
    t * 34,
    f.hx + ((f.px - f.hx) * k) / 2,
    f.hy - 25 + ((f.py - f.hy) * k) / 2,
    len * k,
    sat(1 - 3 * p),
    a,
    61,
  );
  if (p < 0) return;
  const fade = sat((f.life - t) * 3);
  sprite(c, "flower", 23 * sat(p * 1.45), f.x, f.y - 39, 163, fade, p * 0.43);
  for (const s of [-1, 1]) {
    sprite(c, "sword", t * 18, f.x + s * 48 * (1 - sat(p)), f.y - 52, 61, fade, s * 0.67, 155);
  }
  px(c, "fr_cross", (t - f.at) / 0.38, f.x, f.y - 32, 265);
}
function moonrise(c, f, t, sq) {
  const p = (t - f.at) / (f.life - f.at),
    fade = sat(1 - p);
  const charge = sat(t / f.at);
  sprite(c, "cracks", 11 * charge, f.x, f.y, f.r * 2.15, fade * 0.65, 0, f.r * 2 * sq);
  for (const side of [-1, 1]) {
    sprite(c, "branch", 17 * charge, f.x + side * f.r * 0.44, f.y - f.r * 0.24, side * f.r * 1.15, fade, side * 0.07);
  }
  frost(c, f.x, f.y, f.r * 1.34, charge, 0.75 * fade, sq);
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6,
      r = f.r * (0.79 + 0.07 * sin(j * 5)),
      k = sat((p + 0.47) * 3 - (j % 3) * 0.13);
    const x = f.x + r * cos(a),
      y = f.y + r * sin(a) * sq;
    if (j % 2 === 0) crown(c, x, y, 95 + f.tier * 7, k, fade * k, 0.48 * cos(a));
    sprite(c, "plum", j + t * 12, x, y - k * 79, 31, k * fade, a);
  }
  px(c, "fr_flake", p, f.x, f.y - 60, f.r * 1.55, 0.78);
  if (p >= 0)
    for (let j = 0; j < 7; j++) {
      const a = (j * 2 * PI) / 7;
      px(c, "fr_shatter", p, f.x + cos(a) * f.r * 0.57, f.y + sin(a) * f.r * 0.57 * sq - 30, f.r * 0.75, 0.85);
    }
  scatter(c, f.x, f.y - 38, f.r, p, 92, 9, 120);
}
export const sekkaKinds = new Set(
  "cut wave dance icebloom shard rain execute boom mist ring iai".split(" ").map((s) => "sk_dc_" + s),
);
export function sekkaFx(c, f, t, sq, g) {
  const { x, y } = f,
    h = g?.heroes?.[f.pi] || f,
    p = t / f.life,
    angle = atan2(f.ay * sq, f.ax);
  // 납도와 달이 열리는 순간만 배경을 어둡게 한다. 전투 시계는 그대로 둔다.
  if (f.pi === g?.mySeat && (f.kind === "sk_dc_iai" || f.kind === "sk_dc_ring")) {
    const lead = f.at - t;
    const dim = sat(1 - lead / 0.73) * sat(1 + lead / 0.18);
    if (dim > 0) {
      c.save();
      c.resetTransform();
      c.globalAlpha *= dim * 0.53;
      c.fillStyle = "#152733";
      c.fillRect(0, 0, c.canvas.width, c.canvas.height);
      c.restore();
    }
  }
  switch (f.kind) {
    case "sk_dc_cut": {
      if (f.arc === 360) {
        for (let i = 0; i < 3; i++) arc(c, x, y, angle + (i * PI * 2) / 3, f.r, p, 1);
        frost(c, x, y, f.r * 2, t / f.at, sin(p * PI) * 0.53, sq);
      } else arc(c, x, y, angle, f.r, p, f.side ? -1 : 1);
      px(c, "fr_cross", (t - f.at) / 0.25, x + f.ax * f.r * 0.73, y - 24 + f.ay * f.r * 0.73 * sq, 87);
      break;
    }
    case "sk_dc_wave":
      wave(c, f, t, sq, angle);
      break;
    case "sk_dc_dance":
      dance(c, h, f, t, sq);
      break;
    case "sk_dc_icebloom":
      blossom(c, f, t, sq);
      break;
    case "sk_dc_shard": {
      const a = atan2(f.ty - y, f.tx - x);
      for (let j = -2; j <= 2; j++) {
        const k = sat(p * 1.28 - 0.09 * Math.abs(j)),
          d = j * 29 * sin(PI * k);
        sprite(
          c,
          "shard",
          p * 11,
          x + (f.tx - x) * k - d * sin(a),
          y + (f.ty - y) * k + d * cos(a),
          65,
          sat((1 - p) * 6),
          a + 0.4,
        );
      }
      px(c, "fr_shatter", (p - 0.54) / 0.46, f.tx, f.ty, 156);
      break;
    }
    case "sk_dc_rain":
      rain(c, f, t, sq);
      break;
    case "sk_dc_execute":
      execution(c, f, t);
      break;
    case "sk_dc_boom":
      px(c, "fr_shatter", p, x, y - 30, 233);
      scatter(c, x, y - 31, f.r * 2, p, 49, 16, 79);
      break;
    case "sk_dc_mist":
      px(c, "fr_out", t / 0.48, x, y - 41, 108);
      px(c, "fr_in", (t - f.move) / 0.46, f.x1, f.y1 - 41, 108);
      path(c, f, t, false);
      break;
    case "sk_dc_iai":
      path(c, f, t, true);
      break;
    case "sk_dc_ring":
      moonrise(c, f, t, sq);
      break;
  }
}
