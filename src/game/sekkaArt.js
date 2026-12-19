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
  if (!meta && width >= 20 && !BARE) {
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
  BARE = true;
  try { winterBody(c, v, hh, top, time); } finally { BARE = false; }
}
function winterBody(c, v, hh, top, time) {
  const tier = v.tier || 0;
  const cast = v.ultCast > 0;
  const k = cast ? 1 - v.ultCast / FR_SKILLS.frUlt.cast : sat(v.ult / 1.3);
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
  if (v.ult > 0 && !cast) {                                          // 만화동천 — 하늘에서 흰 꽃잎이 그치지 않는다
    dots(c, 0, top - 120, 260, (time * 0.45) % 1, 46, Math.floor(time * 0.45), { fall: 300, plum: 1, drift: 50 });
    dots(c, 0, top - 120, 260, (time * 0.45 + 0.5) % 1, 46, Math.floor(time * 0.45 + 0.5) + 99, { fall: 300, plum: 1, drift: -40 });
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

/* ══════ 12월 19일 011 개편 연출 — 불투명 도트 입자(반투명 빛 없이), 비대칭, 밀도 높게 ══════
   얼음 백매화 · 빙련 · 눈꽃. 새 기술 연출과 바닥 · 공중의 얼음꽃(dancerView ob)을 그린다 */
let BARE = false;   // 새 연출은 시트의 옅은 빛 겹(-light)을 쓰지 않는다
const PAL = ["#f5fcff", "#cdf1ff", "#99e0ff", "#5a92c8", "#2e5280", "#ffffff"];
const hs = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const snap = (v) => Math.round(v / 2) * 2;
// 매화 한 송이 — 가운데 · 꽃잎 다섯(네모 도트). s 는 꽃잎 크기
function plumDot(c, x, y, s, col = "#cdf1ff", core = "#f5fcff", rot = 0) {
  x = snap(x); y = snap(y); s = Math.max(1, Math.round(s));
  c.fillStyle = col;
  for (let k = 0; k < 5; k++) { const a = rot + (k * 2 * PI) / 5; c.fillRect(snap(x + cos(a) * s * 1.2) - s / 2, snap(y + sin(a) * s * 1.2) - s / 2, s, s); }
  c.fillStyle = core; c.fillRect(x - s / 2, y - s / 2, s, s);
}
// 흩어지는 도트 — 방향 · 크기 · 색이 낱낱이 다르다(같은 무늬 반복 없음)
function dots(c, x, y, r, p, n, seed = 0, o = {}) {
  if (p <= 0 || p >= 1) return;
  const k = o.sq ?? 0.6, base = o.dir ? atan2(o.dir[1], o.dir[0]) : 0;
  for (let j = 0; j < n; j++) {
    const h1 = hs(seed * 31 + j), h2 = hs(seed * 17 + j * 3.1), h3 = hs(seed * 7 + j * 5.3);
    const t = sat(p * (1.05 + h2 * 0.55) - h3 * 0.18);
    if (t <= 0 || t >= 1) continue;
    const a = o.dir ? base + (h1 - 0.5) * (o.spread ?? 1.6) : h1 * PI * 2;
    const d = (o.in ? 1 - ease(t) : ease(t)) * r * (0.3 + h2 * 0.95) * (1 + 0.32 * cos(a * 3 + seed));
    const xx = x + cos(a) * d + (o.drift || 0) * t * (h3 - 0.3), yy = y + sin(a) * d * k - (o.up || 0) * t * (0.5 + h2) + (o.fall || 0) * t * t;
    const s = Math.max(2, Math.round((3 + h3 * 5) * (1 - t * 0.55)));
    if (o.plum && j % 3 === 0) plumDot(c, xx, yy, Math.max(2, s - 1), PAL[1 + (j % 3)], PAL[0], h1 * 6);
    else { c.fillStyle = PAL[(j + ((h2 * 5) | 0)) % 5]; c.fillRect(snap(xx), snap(yy), s, s); }
  }
}
// 땅을 따라 뻗는 얼음 줄(뿌리 · 균열) — 꺾인 도트 선
function jag(c, x0, y0, x1, y1, p, seed, col = PAL[2]) {
  const n = 14, m = Math.floor(n * sat(p));
  for (let i = 0; i <= m; i++) {
    const u = i / n, w = (hs(seed + i) - 0.5) * 18 * sin(PI * u);
    const x = x0 + (x1 - x0) * u - (y1 - y0) * w / 200, y = y0 + (y1 - y0) * u + (x1 - x0) * w / 300;
    c.fillStyle = i % 4 ? col : PAL[0]; c.fillRect(snap(x), snap(y), 4, 4);
    if (i % 3 === 1) { c.fillStyle = PAL[3]; c.fillRect(snap(x + 3), snap(y - 4), 2, 2); }
  }
}
// 꽃잎 고리 — 연꽃 · 백매화가 열리고(open 1) 닫히는(open 0) 모양. 시트의 얼음 조각(shard)을 꽃잎으로 세운다
function petalRing(c, x, y, r, open, n, rot, w, a = 1) {
  for (let i = 0; i < n; i++) {
    const ang = rot + (i * 2 * PI) / n, rr = r * (0.35 + 0.65 * open);
    const px0 = x + cos(ang) * rr, py0 = y + sin(ang) * rr * 0.55;
    const tilt = ang + PI / 2 - (1 - open) * 1.2 * (i % 2 ? 1 : -1);
    sprite(c, "shard", i * 2 + rot * 3, px0, py0 - w * 0.35 * (1 - open), w * (0.8 + 0.25 * hs(i)), a, tilt);
  }
}
// 얼음 신녀 · 분신 — 캐릭터 그림을 얼음 다섯 빛으로 바꾼 도트(4칸을 한 도트로, 반투명 가장자리는 버린다)
const raw = new Map();
function rawImg(src) {
  if (typeof Image === "undefined") return null;
  let im = raw.get(src);
  if (!im) { im = new Image(); im.src = src; raw.set(src, im); }
  return im.complete && im.naturalWidth ? im : null;
}
const iceBody = new Map();
function iceSprite(view = "front", white = false) {
  const key = view + (white ? "w" : "");
  if (iceBody.has(key)) return iceBody.get(key);
  const im = rawImg(`/assets/characters/rpg/dancer-frost-f/${view}.webp`);
  if (!im || typeof document === "undefined") return null;
  const q = 4, w = Math.ceil(im.naturalWidth / q), h = Math.ceil(im.naturalHeight / q);
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const x = cv.getContext("2d", { willReadFrequently: true });
  x.drawImage(im, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), a = d.data;
  const tone = white ? [[255, 255, 255], [245, 252, 255], [205, 241, 255], [153, 224, 255], [120, 170, 220]] : [[245, 252, 255], [205, 241, 255], [153, 224, 255], [90, 146, 200], [46, 82, 128]];
  const L = [];
  for (let i = 0; i < a.length; i += 4) if (a[i + 3] >= 120) L.push(a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11);
  L.sort((p, q) => p - q);
  const cut = [0.85, 0.62, 0.4, 0.18].map((k) => L[Math.floor(L.length * k)] ?? 0);   // 그림마다 밝기 순위로 다섯 단을 나눈다(흰 옷도 무늬가 남게)
  const out = new Uint8ClampedArray(a.length);
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 3] < 120) continue;
    const l = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11, c5 = tone[l >= cut[0] ? 0 : l >= cut[1] ? 1 : l >= cut[2] ? 2 : l >= cut[3] ? 3 : 4];
    out[i] = c5[0]; out[i + 1] = c5[1]; out[i + 2] = c5[2]; out[i + 3] = 255;
  }
  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {          // 짙은 테두리 한 칸 — 바탕과 떨어져 보이게
    const i = (y * w + xx) * 4;
    if (out[i + 3]) continue;
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = xx + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < w && Y < h && out[(Y * w + X) * 4 + 3] && out[(Y * w + X) * 4] > 60; });
    if (near) { out[i] = 26; out[i + 1] = 42; out[i + 2] = 74; out[i + 3] = 255; }
  }
  d.data.set(out);
  x.putImageData(d, 0, 0);
  iceBody.set(key, cv);
  return cv;
}
function drawIce(c, x, y, hgt, flip = 1, view = "front", white = false) {
  const cv = iceSprite(view, white);
  if (!cv) return;
  const w = (hgt * cv.width) / cv.height;
  c.save(); c.imageSmoothingEnabled = false; c.translate(x, y); c.scale(flip, 1);
  c.drawImage(cv, -w / 2, -hgt, w, hgt);
  c.restore();
}

/* ── 바닥 · 공중의 얼음꽃(ob) ── */
export function frostGround(c, v, time) {
  BARE = true;
  for (const o of v.ob || []) {
    const [k, x, y, a, b] = o;
    if (k === 1) {                                                   // 잔재 — 바닥의 작은 얼음 매화, 13초부터 줄어든다
      const s = 3 * sat((150 - a) / 20);
      plumDot(c, x, y, s, (x + y) % 3 ? PAL[1] : PAL[2], PAL[0], (x * 0.7 + y) % 6);
      if (((time * 3 + x * 0.01) | 0) % 5 === 0) { c.fillStyle = PAL[5]; c.fillRect(snap(x + 4), snap(y - 8 - ((time * 20) % 8)), 2, 2); }
    } else if (k === 5 || k === 6) tree(c, x, y, a, k === 5 ? 1 : 0.55, b, time);
    else if (k === 10) {                                             // 만화동천 — 땅에서 자란 꽃
      sprite(c, "flower", 23, x, y, 46, 1, 0, 20);
      plumDot(c, x - 6, y - 10, 3, PAL[1], PAL[0], x);
      plumDot(c, x + 8, y - 4, 2, PAL[2], PAL[0], y);
    }
  }
  BARE = false;
}
export function frostAir(c, v, time) {
  BARE = true;
  for (const o of v.ob || []) {
    const [k, x, y, a] = o;
    if (k === 2) {                                                   // 나는 꽃잎 칼날 — 꽃잎 + 꼬리 도트
      plumDot(c, x, y, 4, PAL[1], PAL[0], time * 9 + x);
      plumDot(c, x - 9 + 3 * sin(time * 30 + y), y + 3, 2, PAL[2], PAL[0], x);
      c.fillStyle = PAL[2]; c.fillRect(snap(x - 14), snap(y + 4 * cos(time * 20 + x)), 4, 2);
      c.fillStyle = PAL[3]; c.fillRect(snap(x - 20), snap(y + 2 + 3 * sin(time * 17 + x)), 2, 2);
    } else if (k === 3) {                                            // 박힌 꽃잎 — 몸에 꽂힌 얼음 조각
      const n = Math.min(12, a);
      for (let i = 0; i < n; i++) { const g = i * 2.39996 + x * 0.01; sprite(c, "shard", i, x + cos(g) * (12 + (i % 3) * 5), y - 30 + sin(g) * 16, 18 + (i % 4) * 2, 1, g + PI / 2); plumDot(c, x + cos(g) * 20, y - 30 + sin(g) * 20, 2, PAL[2], PAL[0], g); }
    } else if (k === 4 && !a) {                                      // 백화유영 — 떠 있는 얼음 백매화
      const yy = y - 46 + 5 * sin(time * 3 + x);
      crown(c, x, yy + 18, 44, 1, 1, 0.2 * sin(time + y));
      plumDot(c, x, yy, 4, PAL[1], PAL[5], time);
      dots(c, x, y - 4, 26, (time * 0.7 + x * 0.001) % 1, 6, x, { up: 20 });
    } else if (k === 9) {                                            // 신녀가 남긴 얼음꽃
      crown(c, x, y, 40, 1, 1, sin(x));
      plumDot(c, x, y - 26, 3, PAL[2], PAL[0], time * 2);
    }
  }
  BARE = false;
}
// 얼음 매화나무 — 줄기는 도트 기둥, 가지 시트 둘, 꽃 · 떨어지는 꽃잎
function tree(c, x, y, age, k, big, time) {
  const g = ease(age / 0.8), H = 190 * k * g, W = 26 * k;
  for (let i = 0; i < H; i += 4) {                                    // 줄기 — 비틀린 기둥
    const sway = 6 * k * sin(i * 0.05 + 1.3), w = W * (1 - i / (H + 40));
    for (let j = -w; j <= w; j += 4) { c.fillStyle = PAL[Math.abs(j) > w - 5 ? 3 : (i + j) % 12 ? 2 : 1]; c.fillRect(snap(x + sway + j), snap(y - i), 4, 4); }
  }
  if (g > 0.4) for (const s of [-1, 1]) sprite(c, "branch", 17, x + s * 70 * k, y - H * 0.78, s * 200 * k, 1, s * 0.12);
  if (g > 0.6) for (let i = 0; i < 9; i++) {
    const a = i * 2.2 + 0.4, r = (40 + (i % 3) * 28) * k;
    crown(c, x + cos(a) * r * 1.3, y - H * 0.85 + sin(a) * r * 0.5, (34 + (i % 4) * 6) * k, 1, 1, sin(i));
  }
  sprite(c, "fr_crystal", time * 10, x, y + 4, 90 * k, 1);
  dots(c, x, y - H * 0.8, 150 * k, (time * 0.35 + x * 0.001) % 1, 22, Math.floor(time * 0.35) + x, { fall: 120 * k, plum: 1 });
  if (big) dots(c, x, y - H, 70, (time * 0.8) % 1, 10, Math.floor(time * 0.8), { up: 40 });
}
// 신녀 — 등 뒤 큰 백매화 · 얼음 몸 · 큰 칼
export function goddess(c, v, hh, top, time) {
  const G = (v.ob || []).find((o) => o[0] === 8);
  if (!G) return;
  BARE = true;
  const age = G[3], azOn = G[4], k = ease(age / 0.7), fade = sat((RS_GOD - age) / 0.6);
  const s = k * fade;
  if (s <= 0) { BARE = false; return; }
  const H = hh * 2.1 * s, bx = -hh * 0.45, by = -hh * 0.18 + 4 * sin(time * 1.6);
  sprite(c, "bloom", 17, bx + H * 0.05, by - H * 0.72, H * 0.8, 1, 0.08 * sin(time));
  for (let i = 0; i < 5; i++) { const a = (i * 2 * PI) / 5 + time * 0.3; plumDot(c, bx + cos(a) * H * 0.45, by - H * 0.62 + sin(a) * H * 0.3, 5, PAL[2], PAL[0], a); }
  drawIce(c, bx, by, H, 1, "front", azOn);
  sprite(c, "sword", time * 8, bx + H * 0.3, by - H * 0.55, 46 * s, 1, 0.5, H * 0.95);
  if (azOn) { c.fillStyle = "#ffffff"; c.fillRect(snap(bx - 6), snap(by - H * 0.83), 4, 2); c.fillRect(snap(bx + 4), snap(by - H * 0.83), 4, 2); }
  dots(c, bx, by - H * 0.5, H * 0.6, (time * 0.6) % 1, 18, Math.floor(time * 0.6), { fall: 60, plum: 1 });
  BARE = false;
}
const RS_GOD = FR_SKILLS.frGoddess.dur;

/* ── 새 기술 연출 ── */
function newFx(c, f, t, sq, g) {
  const { x, y } = f, p = t / f.life, h = g?.heroes?.[f.pi] || f;
  switch (f.kind) {
    case "sk_dc_petal": {                                            // 칼끝에서 쏟아지는 꽃잎
      dots(c, x + f.ax * 30, y - 40, 150, p, 44, 3, { dir: [f.ax, f.ay], spread: 2.2, plum: 1 });
      dots(c, x, y - 40, 60, p, 20, 4, { up: 30 });
      for (let i = 0; i < Math.min(f.n, 12); i++) plumDot(c, x + cos(i * 2.4 + t * 12) * (20 + p * 50), y - 40 + sin(i * 2.4 + t * 12) * 14, 3, PAL[1 + (i % 2)], PAL[0], i + t * 8);
      break;
    }
    case "sk_dc_petalboom": {
      px(c, "fr_shatter", p, x, y - 30, f.az ? 260 : 150);
      dots(c, x, y - 30, f.r * 1.6, p, 26 + Math.min(30, f.n * 3), f.n + 1, { plum: 1, up: 20 });
      if (f.az) {                                                    // 백매화가 대상을 감싸 안쪽으로 접힌다
        const fold = sat(p * 1.6);
        petalRing(c, x, y - 20, f.r * (1 - fold * 0.75), 1 - fold, 10, t * 6, 30, 1);
        sprite(c, "bloom", fold * 17, x, y - 40, f.r * 1.6 * (1 - fold * 0.5), sat((1 - p) * 3));
      }
      break;
    }
    case "sk_dc_blinkopen":
      for (const [fx, fy] of f.fl) { crown(c, fx, fy - 28, 48, p * 2, sat((1 - p) * 3)); dots(c, fx, fy - 40, 40, p, 10, fx, { up: 26 }); }
      dots(c, x, y - 30, f.r, p, 40, 9, { plum: 1 });
      break;
    case "sk_dc_clone": {                                            // 얼음 분신 — 남은 자리에서 한 번 더 벤다
      const k = (t - f.at) / 0.3;
      drawIce(c, x, y, 120, f.ax < 0 ? -1 : 1, "side");
      if (k >= 0 && k < 1) {
        c.save(); c.translate(x, y - 40); c.rotate(atan2(f.ay * sq, f.ax));
        sprite(c, "slash", k * 17, f.len * 0.5, 0, f.len * 1.1, sat((1 - k) * 3), PI / 2, 60);
        c.restore();
        dots(c, x + f.ax * f.len * 0.5, y - 40 + f.ay * f.len * 0.5 * sq, f.len * 0.5, k, 24, 11, { dir: [f.ax, f.ay], spread: 0.5 });
      }
      if (k > 0.5) dots(c, x, y - 60, 50, (k - 0.5) * 1.5, 30, 12, { up: 40 });
      break;
    }
    case "sk_dc_segcut": {
      const a = atan2(f.y1 - y, f.x1 - x), len = Math.hypot(f.x1 - x, f.y1 - y);
      c.save(); c.translate(x, y - 28); c.rotate(a);
      sprite(c, "slash", p * 17, len * 0.5, 0, len * 1.15, sat((1 - p) * 3), PI / 2, 52);
      c.restore();
      for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5; dots(c, x + (f.x1 - x) * u, y - 28 + (f.y1 - y) * u, 46, p, 9, i * 7 + x, { plum: 1 }); }
      break;
    }
    case "sk_dc_treerise":
      sprite(c, "cracks", 11 * sat(p * 2), x, y, 260, sat((1 - p) * 2), 0, 260 * sq);
      dots(c, x, y - 10, 140, p, 60, 21, { up: 160, plum: 1 });
      for (const [mx, my] of f.mini || []) dots(c, mx, my - 10, 80, p, 24, mx, { up: 100 });
      break;
    case "sk_dc_root":
      for (const [rx, ry] of f.roots) {
        jag(c, x, y, rx, ry, p * 3, rx + ry);
        if (p > 0.25) { sprite(c, "shard", p * 12, rx, ry - 24 * sat((p - 0.25) * 4), 30, sat((1 - p) * 3), -PI / 2 + 0.2 * sin(rx)); dots(c, rx, ry - 20, 50, (p - 0.25) / 0.75, 16, rx, { up: 50 }); }
      }
      break;
    case "sk_dc_fall": {                                             // 만개한 꽃이 떨어져 부서진다
      const k = sat(p / 0.45);
      if (k < 1) plumDot(c, x, y - 160 * (1 - k * k), 5, PAL[1], PAL[0], t * 10);
      else { sprite(c, "flower", 23, x, y, f.r * 1.6, sat((1 - p) * 3), 0, f.r * 0.7); dots(c, x, y - 10, f.r * 1.2, (p - 0.45) / 0.55, 22, x + y, { plum: 1, up: 24 }); }
      break;
    }
    case "sk_dc_treefall":
      sprite(c, "cracks", 11, x, y, f.r * 2.3, sat((1 - p) * 2), 0, f.r * 2.3 * sq);
      px(c, "fr_shatter", p, x, y - 90, f.r * 1.7);
      px(c, "fr_nova", p, x, y - 30, f.r * 2.2);
      for (let i = 0; i < 6; i++) sprite(c, "branch", 17 - p * 12, x + (i - 2.5) * 40, y - 140 + p * 150 + i * 6, (i % 2 ? 1 : -1) * 120, sat((1 - p) * 2), (i - 2.5) * 0.4 + p * (i % 2 ? 2 : -2));
      dots(c, x, y - 80, f.r * 1.5, p, 110, 31, { plum: 1, fall: 90 });
      break;
    case "sk_dc_lotus": lotus(c, f, t, sq); break;
    case "sk_dc_godrise":
      sprite(c, "bloom", sat(p * 2) * 17, x - 40, y - 150, 230, sat((1 - p) * 3));
      dots(c, x - 40, y - 120, 180, p, 70, 41, { plum: 1, up: 60 });
      px(c, "fr_flake", p, x - 40, y - 90, 220);
      break;
    case "sk_dc_godcut": {                                           // 신녀의 큰 칼 — 넓은 반달 베기
      const a = atan2(f.ay * sq, f.ax);
      arc(c, x, y, a, f.r, p * 1.4, f.side ? -1 : 1);
      dots(c, x + f.ax * f.r * 0.6, y - 30 + f.ay * f.r * 0.6 * sq, f.r * 0.7, p, 30, (f.side + 1) * 13, { dir: [f.ax, f.ay], spread: 2.6, plum: 1 });
      break;
    }
    case "sk_dc_godplant": {
      const k = sat(t / 0.25);
      sprite(c, "sword", t * 10, x + f.ax * 40, y - 120 + k * 90, 60, sat((f.life - t) * 3), 0, 170);
      f.pts.forEach(([px0, py0], i) => {
        const u = (t - 0.25 - f.gap * i) / 0.55;
        if (u < 0 || u >= 1) return;
        crown(c, px0, py0, 110, u * 2, sat((1 - u) * 3), sin(i) * 0.3);
        px(c, "fr_shatter", u, px0, py0 - 30, 170);
        dots(c, px0, py0 - 20, 110, u, 30, i * 9 + 5, { plum: 1, up: 30 });
      });
      break;
    }
    case "sk_dc_moonfall": moonfall(c, f, t, sq, h); break;
    case "sk_dc_rebirth": {
      const k = sat(t / f.at);
      px(c, "fr_shatter", t / 0.45, x, y - 40, 170);                 // 본체가 꽃으로 깨진다
      dots(c, x, y - 50, 110, t / 0.5, 50, 51, { plum: 1, up: 30 });
      for (let i = 0; i < 18; i++) { const u = sat(k * 1.3 - i * 0.03); if (u <= 0 || u >= 1) continue; plumDot(c, x + (f.tx - x) * u + 14 * sin(i * 3 + u * 9), y - 40 + (f.ty - y) * u + 10 * cos(i * 5 + u * 7), 3, PAL[1 + (i % 2)], PAL[0], i + u * 9); }
      crown(c, f.x1, f.y1, 90, k * 1.4, sat((f.life - t) * 3));      // 공격자 뒤 백매화에서 나온다
      if (t >= f.at) {
        const q = (t - f.at) / (f.life - f.at);
        px(c, "fr_cross", q, f.tx, f.ty - 32, 230);
        dots(c, f.tx, f.ty - 30, 120, q, 40, 52, { dir: [f.tx - f.x1, f.ty - f.y1], spread: 1.2 });
        if (f.az) for (let i = 0; i < f.n; i++) {
          const a = (i * 2 * PI) / f.n, cx = f.tx + cos(a) * 110, cy = f.ty + sin(a) * 60;
          crown(c, cx, cy, 60, 1, sat((1 - q) * 3));
          drawIce(c, cx, cy, 90, cos(a) > 0 ? -1 : 1, "side");
          c.save(); c.translate(cx, cy - 34); c.rotate(atan2(f.ty - cy, f.tx - cx));
          sprite(c, "slash", q * 17, 55, 0, 130, sat((1 - q) * 3), PI / 2, 40);
          c.restore();
        }
      }
      break;
    }
    case "sk_dc_recall": recall(c, f, t, sq, h); break;
    case "sk_dc_ultopen": {
      const k = sat(t / f.at);
      dots(c, x, y - 260, f.r * 1.3, (t * 0.9) % 1, 60, 61, { fall: 300, plum: 1, drift: 40 });   // 하늘에서 흰 꽃잎
      sprite(c, "flower", 23 * k, x, y, f.r * 1.3 * k, 1, 0, f.r * 0.6 * k);
      crown(c, x, y + 6, 140 * k, k, 1);
      if (t >= f.at) {
        const q = (t - f.at) / (f.life - f.at);
        sprite(c, "cracks", 11, x, y, f.r * 2.3, sat((1 - q) * 2), 0, f.r * 2.3 * sq);
        px(c, "fr_nova", q, x, y - 30, f.r * 2.3);
        dots(c, x, y - 20, f.r * 1.4, q, 120, 62, { plum: 1, up: 50 });
      }
      break;
    }
    case "sk_dc_ultend": {                                           // 종화 — 칼이 검집에 들어가는 동안 모든 꽃이 만개, 납도 순간 깨진다
      const k = sat(t / f.at);
      for (const [bx, by] of [...f.wb, ...f.rem]) {
        if (t < f.at) { crown(c, bx, by, 30 + 40 * k, k * 2, 1, sin(bx)); plumDot(c, bx, by - 30 * k, 3, PAL[1], PAL[5], bx); }
        else { const q = (t - f.at) / (f.life - f.at); px(c, "fr_shatter", q, bx, by - 30, 150); dots(c, bx, by - 20, 70, q, 14, bx + by, { plum: 1, up: 30 }); }
      }
      if (t >= f.at) {
        const q = (t - f.at) / (f.life - f.at);
        sprite(c, "cracks", 11, x, y, f.r * 2.3, sat((1 - q) * 2), 0, f.r * 2.3 * sq);
        px(c, "fr_nova", q, x, y - 30, f.r * 2.4);
        px(c, "fr_shatter", q * 1.2, x, y - 60, f.r * 1.6);
        dots(c, x, y - 40, f.r * 1.5, q, 160, 71, { plum: 1, up: 80 });
      } else dots(c, x, y - 60, 120, k, 40, 72, { in: 1, plum: 1 });
      break;
    }
  }
}
function lotus(c, f, t, sq) {
  const { x, y } = f;
  const closeK = sat(t / f.close), shut = t >= f.close;
  const end = f.az ? f.azAt : f.boom, boomP = (t - f.boom) / 0.6;
  if (!shut) {                                                       // 펼쳐진 꽃잎이 안쪽으로 끌어당긴다
    sprite(c, "cracks", 11 * closeK, x, y, f.pr * 2.2, 1, 0, f.pr * 2.2 * sq);
    petalRing(c, x, y, f.pr, 1 - closeK * 0.4, 12, t * 1.5, 46);
    dots(c, x, y - 10, f.pr, closeK, 50, 81, { in: 1, plum: 1 });
  } else if (t < f.boom) {                                           // 겹겹이 닫혀 가둔다 · 안에서 꽃잎이 자란다
    const g2 = sat((t - f.close) / (f.boom - f.close));
    petalRing(c, x, y, f.r * 0.9, 0.15, 14, 0.3, 56);
    petalRing(c, x, y + 4, f.r * 0.6, 0.05, 10, 0.6, 48);
    for (let i = 0; i < 8; i++) { const a = i * 2.39996; sprite(c, "shard", i + t * 6, x + cos(a) * f.r * 0.3 * g2, y - 20 - 30 * g2 + sin(a) * 10, 18 + 14 * g2, 1, -PI / 2 + cos(a) * 0.6); }
    dots(c, x, y - 40, f.r * 0.6, (t * 1.7) % 1, 20, Math.floor(t * 1.7), { up: 40 });
  }
  if (boomP >= 0 && boomP < 1) {                                     // 다시 개화하며 파쇄
    petalRing(c, x, y, f.br, ease(boomP), 16, 0.2, 64, sat((1 - boomP) * 3));
    px(c, "fr_nova", boomP, x, y - 24, f.br * 2.3);
    dots(c, x, y - 30, f.br * 1.4, boomP, 90, 82, { plum: 1, up: 40 });
  }
  if (f.az) {
    const q = (t - f.azAt) / 0.6;
    if (t > f.boom && q < 0) { petalRing(c, x, y, f.r * 0.5, sat((t - f.boom) / 0.3), 10, -t, 44); }
    if (q >= 0 && q < 1) { px(c, "fr_shatter", q, x, y - 40, f.br * 1.9); dots(c, x, y - 30, f.br * 1.6, q, 110, 83, { plum: 1, up: 60 }); }
  }
  if (t > end + 0.6) return;
}
function moonfall(c, f, t, sq, h) {
  const { x, y } = f, sky = y - 250, k = sat(t / f.rise);
  if (t < f.land) {
    // 하늘의 큰 얼음 백매화 — 천천히 돌며 열린다
    const open = sat((t - 0.1) / 0.5);
    sprite(c, "moon", t * 6, x, sky, 150 * open, 1);
    petalRing(c, x, sky + 30, 130 * open, open, 10, t * 0.8, 58);
    crown(c, x, sky + 60, 160 * open, open, 1, t * 0.4);
    for (const [sx, sy] of f.side || []) { sprite(c, "moon", t * 6, sx, sy - 250, 110 * open, 1); petalRing(c, sx, sy - 220, 100 * open, open, 8, -t, 46); }
    if (k < 1) { sprite(c, "beam", t * 30, f.hx, f.hy - 60 - k * 100, 40, 1 - k, -PI / 2, 140); dots(c, f.hx, f.hy - 30, 60, k, 30, 91, { up: 100 }); }
    for (let i = 0; i < 4; i++) {                                    // 공중에서 꽃을 연달아 벤다
      const u = (t - f.rise - i * 0.22) / 0.25;
      if (u >= 0 && u < 1) sprite(c, "slash", u * 17, x + (i % 2 ? 50 : -50), sky + 20, (i % 2 ? -1 : 1) * 260, sat((1 - u) * 3), (i - 1.5) * 0.5, 120);
    }
  }
  for (const b of f.bl) {                                            // 잘린 꽃잎이 칼날이 되어 떨어진다
    const u = (t - b.at + 0.28) / 0.28;
    if (u < 0) continue;
    if (u < 1) sprite(c, "sword", t * 20, b.x, b.y - 220 * (1 - u * u), 30, 1, 0.1 * sin(b.x), 80);
    const q = (t - b.at) / 0.5;
    if (q >= 0 && q < 1) { px(c, "fr_shatter", q, b.x, b.y - 20, 100); dots(c, b.x, b.y - 10, 60, q, 14, b.x, { plum: 1 }); }
  }
  const lq = (t - f.land + 0.18) / 0.18;
  if (lq >= 0 && lq < 1) sprite(c, "beam", t * 30, x, y - 180 * (1 - lq), 60, 1, PI / 2, 220);
  const q = (t - f.land) / 0.6;
  if (q >= 0 && q < 1) {
    sprite(c, "cracks", 11, x, y, f.r * 2.4, sat((1 - q) * 2), 0, f.r * 2.4 * sq);
    px(c, "fr_nova", q, x, y - 30, f.r * 2.4);
    dots(c, x, y - 30, f.r * 1.4, q, 100, 92, { plum: 1, up: 70 });
  }
  const rq = (t - f.riseAt) / 0.6;
  if (rq >= 0 && rq < 1) { crown(c, x, y, f.rr * 1.4, rq * 2, sat((1 - rq) * 3)); petalRing(c, x, y, f.rr, ease(rq), 12, 0.4, 54, sat((1 - rq) * 3)); }
  (f.side || []).forEach(([sx, sy], i) => {
    const at = f.azAt[i], u = (t - at + 0.3) / 0.3, w = (t - at) / 0.6;
    if (u >= 0 && u < 1) { crown(c, sx, sy - 240 * (1 - u * u), 150, 1, 1); }
    if (w >= 0 && w < 1) { px(c, "fr_nova", w, sx, sy - 30, f.ar * 2.4); dots(c, sx, sy - 30, f.ar * 1.4, w, 80, 93 + i, { plum: 1, up: 60 }); sprite(c, "cracks", 11, sx, sy, f.ar * 2.2, sat((1 - w) * 2), 0, f.ar * 2.2 * sq); }
  });
  void h;
}
function recall(c, f, t, sq, h) {
  const hx = h.x ?? f.x, hy = h.y ?? f.y, k = sat(t / f.fly);
  f.pts.forEach(([px0, py0], i) => {                                 // 흩어진 꽃잎이 날아온다
    const u = sat(k * 1.15 - (i % 7) * 0.02);
    if (u >= 1) return;
    const xx = px0 + (hx - px0) * ease(u) + 20 * sin(i * 3 + u * 6) * (1 - u), yy = py0 - 10 + (hy - 40 - py0) * ease(u);
    plumDot(c, xx, yy, 3, PAL[1 + (i % 2)], PAL[0], i + t * 10);
    c.fillStyle = PAL[3]; c.fillRect(snap(xx - (hx - px0) * 0.05), snap(yy - (hy - py0) * 0.05), 2, 2);
  });
  const bud = sat((t - f.fly * 0.6) / (f.at - f.fly * 0.6));
  if (t < f.at) {                                                    // 몸 둘레의 꽃봉오리
    petalRing(c, hx, hy - 10, 70, 0.1 + 0.1 * bud, 12, t * 2, 30 + 40 * bud);
    dots(c, hx, hy - 40, 90, bud, 40, 101, { in: 1, plum: 1 });
  } else {
    const q = (t - f.at) / (f.life - f.at);
    petalRing(c, hx, hy - 10, f.r * 0.8, ease(q), 14, 0.3, 70, sat((1 - q) * 3));
    px(c, "fr_nova", q, hx, hy - 30, f.r * 2.3);
    dots(c, hx, hy - 40, f.r * 1.5, q, 120, 102, { plum: 1 });
    if (f.az) { px(c, "fr_shatter", q, hx, hy - 60, 260); for (let i = 0; i < 24; i++) { const a = (i * 2 * PI) / 24, d = 30 + q * 230; sprite(c, "shard", i, hx + cos(a) * d, hy - 40 + sin(a) * d * 0.55, 18, sat((1 - q) * 3), a); } }
  }
}
const NEW_KINDS = new Set("petal petalboom blinkopen clone segcut treerise root fall treefall lotus godrise godcut godplant moonfall rebirth recall ultopen ultend".split(" ").map((s) => "sk_dc_" + s));

export const sekkaKinds = new Set([
  ..."cut wave dance icebloom shard rain execute boom mist ring iai".split(" ").map((s) => "sk_dc_" + s),
  ...NEW_KINDS,
]);
export function sekkaFx(c, f, t, sq, g) {
  const { x, y } = f,
    h = g?.heroes?.[f.pi] || f,
    p = t / f.life,
    angle = atan2(f.ay * sq, f.ax);
  // 납도와 달이 열리는 순간만 배경을 어둡게 한다. 전투 시계는 그대로 둔다.
  if (f.pi === g?.mySeat && (f.kind === "sk_dc_iai" || f.kind === "sk_dc_ring" || f.kind === "sk_dc_ultend")) {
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
  if (NEW_KINDS.has(f.kind)) {
    BARE = true;
    try { newFx(c, f, t, sq, g); } finally { BARE = false; }
    return;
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
