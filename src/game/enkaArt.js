// 010 전용 시트. enka.py와 같은 순서로 한 줄 여섯 칸, 중심 기준.
import { FL_FLOWER, FL_SKILLS } from "./dancerData.js";
const empowered = (h) => (h.dc || h.dcv)?.ult > 0;
const { sin, cos, PI, atan2 } = Math;
const sat = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, k) => a + (b - a) * k;
const frames = {
  crescent: 24,
  ribbon: 24,
  petal: 12,
  birdRise: 24,
  sunRise: 24,
  lily: 78,
  lilyGold: 78,
  moth: 12,
  mothGold: 12,
  plume: 12,
  plumeGold: 12,
  bird: 24,
  sun: 24,
  wings: 24,
  pyre: 24,
  silk: 24,
};
// light.py가 만든 같은 프레임의 명암 시트. 겹쳐 그리는 잔상은 낮은 강도로 제한한다.
const lights = {
  crescent: 1,
  ribbon: 0.64,
  silk: 0.8,
  pyre: 0.82,
  wings: 0.9,
  bird: 1,
  sun: 1,
  birdRise: 0.9,
  sunRise: 0.9,
  lily: 0.81,
  moth: 0.9,
};
const cache = new Map();
function asset(key) {
  if (!cache.has(key)) {
    const im = new Image();
    im.src = "/assets/game/dancer/" + key + ".webp";
    cache.set(key, im);
  }
  return cache.get(key);
}
export function warmEnka() {
  if (typeof Image === "undefined") return;
  for (const key in frames) asset("en-" + key);
  for (const key in lights) asset("en-" + key + "Light");
  asset("fan-l");
  asset("fan-r");
}
function stamp(c, key, i, x, y, w, a = 1, r = 0, h) {
  if (a <= 0 || !w) return;
  const n = frames[key],
    im = asset(n ? "en-" + key : key);
  if (!im.complete || !im.naturalWidth) return;
  const sw = im.naturalWidth / (n ? 6 : 1),
    sh = im.naturalHeight / (n ? Math.ceil(n / 6) : 1);
  const j = n ? ((Math.floor(i) % n) + n) % n : 0;
  c.save();
  c.globalAlpha *= sat(a);
  c.imageSmoothingEnabled = false;
  c.translate(x, y);
  c.rotate(r);
  c.scale(Math.sign(w), 1);
  w = Math.abs(w);
  h ??= (w * sh) / sw;
  const power = lights[key];
  if (power && a > 0.12 && w >= 16) {
    const light = asset("en-" + key + "Light");
    if (light.complete && light.naturalWidth) {
      const opacity = c.globalAlpha;
      c.imageSmoothingEnabled = true;
      c.globalAlpha *= power * sat(a * 1.55);
      const lw = light.naturalWidth / 6,
        lh = light.naturalHeight / Math.ceil(n / 6);
      c.drawImage(light, (j % 6) * lw, Math.floor(j / 6) * lh, lw, lh, -w, -h, w * 2, h * 2);
      c.globalAlpha = opacity;
      c.imageSmoothingEnabled = false;
    }
  }
  c.drawImage(im, (j % 6) * sw, Math.floor(j / 6) * sh, sw, sh, -w / 2, -h / 2, w, h);
  c.restore();
}
// 불길의 바닥 반사광. 화면 전체를 밝히지 않고 발밑이나 타격 지점에만 더한다.
function reflection(c, x, y, width, energy, frame) {
  const im = asset("en-pyreLight");
  if (!im.complete || !im.naturalWidth || energy <= 0) return;
  const j = Math.floor(frame) % 24,
    w = im.naturalWidth / 6,
    h = im.naturalHeight / 4;
  c.save();
  c.globalCompositeOperation = "lighter";
  c.globalAlpha *= sat(energy);
  c.imageSmoothingEnabled = true;
  c.drawImage(im, (j % 6) * w, Math.floor(j / 6) * h, w, h, x - width, y - width * 0.34, width * 2, width * 0.51);
  c.restore();
}
function scatter(c, x, y, u, r, n, seed, gold = false, up = 0) {
  if (u < 0 || u >= 1) return;
  for (let j = 0; j < n; j++) {
    const a = j * 2.399 + seed + sin(j * 47) * 0.38,
      k = sat(u * 1.24 - (j % 7) * 0.04);
    const d = r * (1 - (1 - k) ** 3) * (0.72 + 0.32 * sin(j * 21));
    stamp(
      c,
      gold && j % 3 === 0 ? "plumeGold" : j % 2 ? "petal" : "plume",
      j + k * 12,
      x + d * cos(a) + k * 13 * sin(j + k * 5),
      y + d * sin(a) * 0.59 - k * up + 51 * k * k,
      7 + (j % 13),
      sin(k * PI) ** 0.6,
      a + k * ((j % 5) + 2),
      3 + (j % 6),
    );
  }
}
function flower(c, x, y, w, frame, a, gold, tilt = 0) {
  if (gold) stamp(c, "lilyGold", frame, x, y - w * 0.46, w * 1.18, a, -tilt);
  stamp(c, "lily", frame, x, y - w * 0.44, w, a, tilt);
}
export function garden(c, v, time) {
  for (const [id, x, y, ms] of v.fl) {
    const age = ms / 1000,
      left = FL_FLOWER.mature + FL_FLOWER.life - age;
    const frame =
      age < 1
        ? 19 * age
        : age < 2
          ? 19 + (age - 1) * 18
          : left < 2
            ? 54 + (2 - left) * 11.8
            : 38 + ((time * 10 + id * 7) % 16);
    const w = (v.ult ? 94 : 74) + 10 * sin(id * 13);
    reflection(c, x, y, w, 0.27 * sat(left) * sat(age), time * 18 + id);
    stamp(c, "pyre", time * 26 + id, x, y - 6, w, 0.77 * sat(left), 0, 21);
    flower(c, x, y, w, frame, sat(left * 2), v.ult, 0.09 * sin(time * 3 + id));
    if (left < 2) scatter(c, x, y - 34, 1 - left / 2, 40, 13, id);
  }
}
function moth(c, x, y, t, size, a, angle, gold) {
  if (gold) stamp(c, "mothGold", t, x, y, size * 1.38, a, angle);
  stamp(c, "moth", t, x, y, size, a, angle);
}
export function flock(c, h, v, time) {
  v.bf.forEach(([x, y, fly], i) => {
    const b = h.dc?.bfs?.[i],
      t = time * 27 + i * 7;
    const angle = b?.tg ? atan2(b.tg.y - 20 - y, b.tg.x - x) : atan2(y - h.y + 34, x - h.x);
    const u = b ? sat((b.t + 0.35 + 0.045 * i) / 0.18) : 1;
    if (!fly) {
      x = mix(h.x + (i % 2 ? 16 : -16), x + 22 * sin(i * 4 + time * 6), u);
      y = mix(h.y - 32, y + 27 * cos(i * 7 + time * 5), u);
    } else stamp(c, "ribbon", t, x - 15 * cos(angle), y - 15 * sin(angle), 46, 0.72, angle, 12);
    scatter(c, x, y, (t / 18) % 1, 17, 5, i, true, 26);
    moth(c, x, y, t, fly ? 30 : 26, u, fly ? angle + PI / 2 : 0.4 * sin(i + time * 5), v.ult);
  });
}
function fan(c, s, x, y, r, open, lit, t, a = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(open, 1);
  if (lit) stamp(c, "pyre", t * 32, 0, -19, 46, a * 0.8, 0, 26);
  stamp(c, s < 0 ? "fan-l" : "fan-r", 0, 0, -8, 32, a);
  if (lit) stamp(c, "plumeGold", t * 22, 0, -20, 31, a * 0.8, 0.08 * sin(t * 8));
  c.restore();
}
export function costume(c, h, v, w, height, top, back, time, view) {
  const sw = v.swing,
    k = sw?.k,
    u = sw ? sat(sw.t / sw.dur) : 0,
    mid = top + height * 0.55;
  const cast = v.ultCast > 0,
    form = cast ? 1 - v.ultCast / FL_SKILLS.flAvatar.cast : sat(v.ult / 1.1);
  if (back) {
    if (k === "flPhoenix") {
      for (const s of [-1, 1]) fan(c, s, s * w * 0.46, mid - height * 0.13, s * (1.7 - u), 1, true, time);
    }
    if (form > 0) {
      reflection(c, 0, 0, 204, form * 0.68, time * 16);
      flower(c, 0, 5, 202, form < 1 ? form * 37 : 38 + ((time * 10) % 16), form * 0.84, true);
      stamp(c, "wings", time * 14 + u * 10, 0, mid - 13, 268, form, 0, 145 * form);
      stamp(c, "pyre", time * 28, 0, -9, 98, form, 0, 43);
      for (let i = 0; i < 5; i++) {
        const a = time * (1.4 + i * 0.12) + i * 8;
        moth(c, 95 * cos(a), mid + 52 * sin(a * 2 + i), a * 19, 21, form, sin(a), true);
      }
      if (!cast && form < 1) {
        scatter(c, 0, mid, 1 - form, 175, 57, 42, true, 86);
        for (let i = 0; i < 14; i++)
          stamp(
            c,
            "mothGold",
            time * 29 + i,
            (1 - form) * sin(i * 7) * 160,
            mid - (1 - form) * (50 + i * 9),
            25,
            sin(PI * form),
            sin(i),
          );
      }
    }
    return;
  }
  if (form) {
    for (const side of [-1, 1]) {
      stamp(c, "pyre", time * 34, side * w * 0.28, mid + height * 0.21, 22, 0.64 * form, side * 0.29, 25);
      stamp(c, "plumeGold", time * 19, side * w * 0.16, mid + height * 0.12, 16, 0.7 * form, side * 1.3);
    }
  }
  if (k === "flPhoenix" || (k === "flWeapon" && sw.t < 2.7)) return;
  const cover = cast ? sat((0.78 - u) * 6) : k === "flButterfly" ? 1 - u : k === "flStep" ? 1 - u : 0;
  for (const s of [-1, 1]) {
    if (!sw && !form && view === "side" && s === 1) continue;
    const active = k !== "basic" || sw.i === 2 || (sw.i === 0 ? s < 0 : s > 0);
    const swing = active && sw ? sin(PI * u) : 0;
    const spin = k === "flWhirl" ? u * PI * 8 : 0;
    const x = s * w * (0.27 + 0.14 * swing) * (1 - cover) * cos(spin);
    const y = mid - cover * height * 0.2 + s * 9 * sin(spin);
    const angle = s * (0.3 + 1.35 * swing - 1.1 * cover) + spin;
    const open = k === "flBurn" ? 1 - u * 0.93 : v.ult > 0 && v.ult < 0.4 ? 0.08 + v.ult * 2 : sw || form ? 1 : 0.55;
    if (swing || form)
      for (let j = 3; j; j--)
        stamp(
          c,
          "plumeGold",
          time * 25 + j,
          x + sin(angle - s * j * 0.18) * 20,
          y - cos(angle - s * j * 0.18) * 20,
          27,
          0.55 / j,
          angle,
        );
    fan(c, s, x, y, angle, open, swing || form, time);
  }
}
const history = new WeakMap();
export function whirl(c, h, t, r, back, emp, life) {
  let trail = history.get(h);
  if (!trail || t < trail.at(-1)?.t) history.set(h, (trail = []));
  if (t !== trail.at(-1)?.t) trail.push({ x: h.x, y: h.y, t });
  while (trail.length > 1 && trail[0].t < t - 0.24) trail.shift();
  if (back) reflection(c, h.x, h.y, r * 1.9, 0.42 * sat((life - t) * 5), t * 25);
  const end = sat((t - life + 0.32) / 0.32);
  for (const s of [-1, 1])
    for (let j = 14; j >= 0; j--) {
      const a = t * 4 * PI - j * 0.175 + (s < 0 ? PI : 0),
        z = sin(a);
      if (z < 0 !== back) continue;
      const p = trail[Math.floor((trail.length - 1) * (1 - j / 14))];
      const d = r * (0.83 + 0.12 * sin(a * 3 + t) + end * 0.34);
      const x = p.x + d * cos(a),
        y = p.y - 25 + d * 0.39 * z - j * 3 + 13 * sin(a * 2 + t);
      const angle = atan2(0.39 * cos(a), -z);
      stamp(c, "ribbon", t * 32 - j, x, y, 92, (1 - j / 16) * (1 - end) * 0.93, angle, 23 + j * 1.8);
      if (j === 0 && emp) stamp(c, "bird", t * 28, x, y, 91, 1 - end, angle);
      if (j === 6) moth(c, x, y, t * 29, 30, 1 - end, angle, true);
      if (back && j % 4 === 0) stamp(c, "pyre", t * 28 + j, x, p.y + d * 0.4 * z, 79, 0.7 * (1 - end), 0, 38);
    }
  if (!back) scatter(c, h.x, h.y - 28, end, r * 1.36, 57, 32, emp, 85);
}
const bodies = new WeakMap();
export function dancerBody(c, h, im, w, top, height) {
  bodies.set(h, { im, w, top, height });
  const sw = h.dc?.swing;
  c.save();
  if (sw?.k === "flStep") {
    const dissolve = sin(PI * sat(sw.t / FL_SKILLS.flStep.move));
    c.globalAlpha *= 1 - 0.85 * dissolve;
    c.beginPath();
    for (let i = 0; i < height; i += 3) {
      const edge = (1 - dissolve * (0.6 + 0.35 * sin(i * 31))) * w;
      c.rect(-edge / 2, top + i, edge, 3);
    }
    c.clip();
  }
  c.drawImage(im, -w / 2, top, w, height);
  c.restore();
}
function dash(c, h, f, t, fade) {
  const { x, y, x1, y1, move, boom, emp } = f,
    b = bodies.get(h),
    u = sat(t / move);
  reflection(c, mix(x, x1, u), mix(y, y1, u), 143, fade * 0.59, t * 32);
  if (b && t < boom) {
    c.save();
    c.translate(x, y);
    c.globalAlpha *= 0.68 * sat((boom - t) * 6);
    c.rotate(-0.24 * sin(t * 10));
    c.globalCompositeOperation = "lighter";
    c.drawImage(b.im, -b.w / 2, b.top, b.w, b.height);
    for (const s of [-1, 1]) fan(c, s, s * b.w * 0.27, b.top * 0.45, s * sin(t * 7), 1 - t / boom, true, t);
    c.restore();
  }
  const r = atan2(y1 - y, x1 - x);
  for (let j = 0; j < 44; j++) {
    const k = sat((t - (j % 9) * 0.012) / (move + 0.12)),
      d = sin(k * PI),
      a = j * 7 + t * 8;
    const xx = mix(x, x1, k) + 32 * d * cos(a),
      yy = mix(y, y1, k) - 28 + 58 * d * sin(j * 9 + t * 4);
    if (j < 8)
      stamp(
        c,
        "ribbon",
        t * 29 + j,
        mix(x, x1, (u * j) / 8),
        mix(y, y1, (u * j) / 8) - 29 + 13 * sin(j),
        87,
        fade * 0.57,
        r,
        25,
      );
    stamp(c, emp && j % 6 === 0 ? "mothGold" : "petal", j + t * 31, xx, yy, 10 + (j % 16), d, a);
  }
  if (emp && u === 1) flower(c, x1, y1, 185, 20 + sat((t - move) * 4) * 20, fade, true);
}
function impact(c, f, t, p, fade) {
  const { x, y, r, tone } = f,
    hit = tone === "spark",
    last = f.kind === "sk_dc_pillar";
  const a = sin(x + y + (f.snd ? 3 : 0)),
    w = r * (last ? 2.21 : 1.83);
  reflection(c, x, y, w * 1.37, fade * (hit ? 0.32 : 0.61), p * 23);
  if (hit) {
    if (r === 26) moth(c, x, y - 25, 0, 47, fade, a, false);
    else stamp(c, "silk", t * 48, x, y - 25, 88, fade, a * 1.4, 21);
  } else if (tone !== "bloom") {
    flower(c, x, y, w * 0.64, 37 - 18 * sat(p * 5), sat(1 - p * 4), true);
  }
  if (!hit) {
    const heat = sat(p * 6) * fade;
    for (const s of [-1, 1]) {
      stamp(c, "pyre", p * 32 + s * 4, x + s * w * 0.35 * sat(p * 4), y - w * 0.13, w * 0.61, heat, s * 0.48, w * 0.43);
      stamp(c, "ribbon", p * 23, x + s * w * 0.29, y - 6, s * w * 0.66, heat * 0.74, 0, 18);
    }
    if (p > 0.52) flower(c, x, y, w * 0.48, 54 + sat((p - 0.52) * 2) * 23, fade * 0.7, false, a * 0.22);
  }
  stamp(c, "pyre", p * 23 + x, x, y - w * 0.34, w, fade, a * 0.19, w * (0.79 + 0.18 * a));
  stamp(c, "plumeGold", p * 12, x, y - 24, w * 1.1, sat(1 - p * 4), a, 19);
  if (last || f.life === 0.7) {
    flower(c, x, y, w * 0.77, 20 + sat(p * 3) * 27, sin(PI * p), true);
    if (last && r > FL_FLOWER.pillarR) stamp(c, "sun", t * 32, x, y - 270 * p, 208, sin(PI * p), -PI / 2);
  }
  scatter(c, x, y - 20, p, w * 0.66, hit ? 11 : last ? 72 : 35, x, true, w * 0.42);
}
function flight(c, f, t, sq, emp) {
  const bird = f.kind === "sk_dc_phoenix",
    u = t - f.delay,
    angle = atan2(f.ay * sq, f.ax);
  if (u < 0 && !bird) return;
  const d = Math.min(f.len, Math.max(0, u * f.speed)),
    tail = Math.max(0, u - f.len / f.speed);
  const x = f.x + d * f.ax,
    y = f.y + d * f.ay * sq,
    fade = sat(1 - tail / (bird ? 0.6 : 0.2));
  reflection(c, x, y, bird ? 280 : f.w * 2.1, fade * 0.56 * sat((bird ? t : u) * 9), t * 27);
  for (let j = 1; j < 8 && d > j * 32; j++)
    stamp(c, "pyre", t * 29 + j, x - f.ax * j * 32, y - f.ay * j * 32 * sq - 9, 64, fade * (1 - j / 8), 0, 34);
  if (bird) {
    const k = sat(t / f.delay);
    if (k < 1) scatter(c, x, y - 52, 1 - k, 171, 48, 17, true);
    c.save();
    c.translate(x, y - 51);
    c.rotate(angle);
    // 왼쪽으로 날 때도 등과 배의 방향을 유지한다.
    if (f.ax < 0) c.scale(1, -1);
    // 정상 비행 거리에서 한 주기. 벽에 닿으면 마지막 자세에서 그대로 흩어진다.
    const flightFrame = (d / FL_SKILLS.flPhoenix.len) * frames.bird;
    const sprite = emp ? "sun" : "bird";
    stamp(
      c,
      k < 1 ? sprite + "Rise" : sprite,
      k < 1 ? k * frames.birdRise : flightFrame,
      0,
      0,
      273,
      sat(4 * k) * fade ** (emp ? 1 : 3),
    );
    c.restore();
    if (tail) scatter(c, x, y - 54, tail / 0.6, 195, 61, 4, true, 72);
    return;
  }
  const last = f.side === 2,
    side = f.side === 1 ? -1 : 1;
  // 홍련선의 중심 칼날은 기존 파동 위치를 따라간다. 양옆의 깃과 잔화만 넓게 펼친다.
  const progress = d / f.len;
  const size = last ? (emp ? 332 : 278) : 154;
  const frame = u * 46;
  c.save();
  c.globalAlpha *= fade * sat(0.32 + u * 5);
  c.translate(x, y - 32);
  c.rotate(angle);
  c.scale(1, side);
  c.rotate(last ? 0 : 0.43 * cos(progress * PI));
  const trail = sat((d - 24) / (size * 0.76));
  if (last) {
    stamp(c, "wings", frame * 0.72, -size * 0.36, 0, size * 1.34, trail, PI / 2, size * 0.83);
    if (emp) {
      c.save();
      if (f.ax < 0) c.scale(1, -1);
      stamp(c, "sun", frame, -size * 0.44, 0, size * 0.89, trail);
      c.restore();
    }
  }
  for (const sign of [-1, 1]) {
    const offset = sign * size * 0.27;
    stamp(c, "ribbon", frame + sign * 4, -size * 0.6, offset, size * 0.93, trail * 0.84, -sign * 0.29, size * 0.21);
    scatter(c, -size * 0.37, offset, (u * 3.5) % 1, size * 0.37, last ? 17 : 9, sign * 19, last, 28);
  }
  stamp(c, "crescent", frame, -size * 0.3, 0, size * 0.86, 1, 0, size);
  for (const sign of [-1, 1]) {
    const sway = sin(frame * 0.25 + sign);
    stamp(
      c,
      "plume",
      frame,
      -size * 0.34,
      sign * size * 0.19,
      size * 0.52,
      trail * 0.95,
      sign * (0.46 + 0.08 * sway),
      size * 0.11,
    );
  }
  stamp(c, "plumeGold", frame, 0, 0, size * 0.48, fade, PI / 2, size * 0.09);
  c.restore();
}
function blades(c, h, f, t, sq, fade, g) {
  const { from, span, wing, ax, ay } = f,
    emp = f.n > 12;
  const target = g?.fx?.findLast((o) => o.kind === "sk_dc_boom" && o.tone === "spark" && o.r === 30 && o.map === f.map);
  const dx = target ? target.x - h.x : ax * 166,
    dy = target ? target.y - h.y : ay * sq * 166;
  if (t < 2.7)
    for (const s of [-1, 1]) {
      function path(time) {
        const k = sat(time / from),
          v = sat((time - from) / span),
          ret = sat((time - from - span) / 0.5);
        const a = (v * 6 + v * v * 2) * PI;
        // Alternate which fan passes through the contact point on each beat.
        const beat = v * f.n;
        const pass = 1 - Math.max(0, s * cos(PI * beat)) ** 3;
        return [
          h.x + (dx + s * 104 * cos(a) * pass) * k * (1 - ret) + s * 110 * sin(PI * ret),
          h.y - 34 + (dy + s * 66 * sin(a * 1.5) * pass) * k * (1 - ret) - 87 * sin(k * PI) - 66 * sin(ret * PI),
        ];
      }
      for (let j = 12; j >= 0; j--) {
        const time = Math.max(0, t - 0.014 * j),
          [x, y] = path(time),
          [px, py] = path(time - 0.01);
        stamp(c, "ribbon", time * 36, x, y, 80, (1 - j / 13) * 0.56, atan2(y - py, x - px), 26);
        if (j === 0) reflection(c, x, y + 34, 139, 0.55, t * 24);
        if (j === 0 || (emp && j === 5)) {
          c.save();
          c.translate(x, y);
          c.scale(1.85, 1.85);
          if (j) c.globalCompositeOperation = "lighter";
          fan(c, s, 0, 0, s * time * 26, 1, true, t, j ? 0.61 : 1);
          c.restore();
        }
      }
    }
  if (t > 2.63) {
    const k = sat((t - 2.63) / 0.37),
      r = atan2(ay * sq, ax);
    stamp(c, "wings", k * 12, h.x, h.y - 64, 414, sat(k * 4) * sat((3.19 - t) * 6), 0, 215 - 122 * k);
    if (t >= wing) {
      c.save();
      c.translate(h.x, h.y - 30);
      c.rotate(r);
      for (let j = -2; j <= 2; j++)
        stamp(c, j % 2 ? "silk" : "ribbon", t * 40 + j * 3, 149, j * 45, 294, fade ** 0.5, j * 0.29, 99);
      if (emp) {
        c.save();
        if (ax < 0) c.scale(1, -1);
        stamp(c, "sun", (t - wing) * 28, 140, -28, 280, fade);
        c.restore();
      }
      scatter(c, 165, 0, (t - wing) / 0.4, 213, 72, 3, true, 60);
      c.restore();
    }
  }
}
export const enkaKinds = new Set(
  "ember fan wave boom pillar cross stem whirl close phoenix petals fans ring".split(" ").map((k) => "sk_dc_" + k),
);
export function enkaFx(c, f, t, sq, g) {
  const h = g?.heroes?.[f.pi] || f,
    emp = h !== f && empowered(h);
  const { x, y } = f,
    p = t / f.life,
    fade = sat((1 - p) * 3),
    a = atan2(f.ay * sq, f.ax);
  switch (f.kind) {
    case "sk_dc_ember": {
      const k = sat(t / f.at),
        r = atan2(f.ty - y, f.tx - x);
      const xx = mix(x, f.tx, k),
        yy = mix(y, f.ty, k) + (f.side ? 1 : -1) * sin(k * PI) * 16;
      reflection(c, xx, yy + 24, 100, 0.48 * fade, t * 32);
      stamp(c, "ribbon", p * 19, xx, yy, 107, fade, r + (f.side ? -0.17 : 0.17), f.side ? 51 : 28);
      if (emp) stamp(c, "plumeGold", t * 26, xx, yy, 79, fade, r);
      if (t >= f.at) impact(c, { x: xx, y: yy + 21, r: 21, tone: "spark" }, t - f.at, (t - f.at) / 0.25, fade);
      break;
    }
    case "sk_dc_fan": {
      const d = f.r * sat(t / f.at);
      c.save();
      c.translate(x, y - 25);
      c.rotate(a);
      for (const s of [-1, 1]) stamp(c, "ribbon", p * 22, d * 0.58, s * 19, d, fade, s * 0.35, d * 0.55);
      if (emp) stamp(c, "wings", p * 23, d * 0.55, 0, d, fade, PI / 2);
      scatter(c, d * 0.61, 0, p, d * 0.61, 40, 5, emp);
      c.restore();
      break;
    }
    case "sk_dc_wave":
    case "sk_dc_phoenix":
      flight(c, f, t, sq, emp);
      break;
    case "sk_dc_pillar":
    case "sk_dc_boom":
      impact(c, f, t, p, fade);
      break;
    case "sk_dc_cross":
      scatter(c, h.x, h.y - 37, p, 79, 33, 12, true, 55);
      break;
    case "sk_dc_stem":
      stamp(c, "plumeGold", t * 22, x, y - 125 * (1 - sat(t / 0.2)), 35, fade, 1.7);
      stamp(c, "pyre", t * 39, x, y - 16, 113, fade, 0, 47);
      break;
    case "sk_dc_whirl":
      whirl(c, h, t, f.r, false, emp, f.life);
      break;
    case "sk_dc_close":
      reflection(c, x, y, 180, sin(p * PI), p * 23);
      scatter(c, x, y - 32, 1 - p, 125, 45, 17, true);
      break;
    case "sk_dc_petals":
      dash(c, h, f, t, fade);
      break;
    case "sk_dc_fans":
      blades(c, h, f, t, sq, fade, g);
      break;
    case "sk_dc_ring":
      if (f.tone === "fire") scatter(c, h.x, h.y - 42, 1 - sat(t / 0.8), 270, 79, 19, true, 105);
      else {
        scatter(c, x, y - 45, p, 264, 97, 52, true, 155);
        for (const s of [-1, 1]) stamp(c, "pyre", p * 23, x + s * 104, y - 64, 181, fade, s * 0.24);
      }
      break;
  }
}
// Only the local canvas pauses. Simulation and network clocks continue.
export function cameraBeat(c, g, me, low) {
  if (low || me?.map !== "sandbox") return false;
  for (const f of g.fx) {
    if (f.pi !== me.pi || f.map !== me.map) continue;
    let at;
    if (f.kind === "sk_dc_fans") at = f.wing;
    else if ((f.kind === "sk_dc_ring" && f.tone === "fireOpen") || f.kind === "sk_dc_pillar") at = 0;
    else if (f.kind === "sk_dc_phoenix") at = f.delay + f.len / f.speed;
    else continue;
    const dt = f.life - f.t - at;
    if (dt < 0 || dt > 0.18) continue;
    if (dt > 0.024 && dt < 0.065 && (f.wing || f.tone === "fireOpen")) return true;
    const k = sin(dt * 103) * (1 - dt / 0.18) * 6;
    c.translate((f.ax ?? 0) * k, (f.ay ?? -0.65) * k);
  }
  return false;
}
export function backdrop(c, g, M) {
  for (const f of g.fx) {
    if (f.map !== M.id) continue;
    const h = g.heroes[f.pi];
    if (!h) continue;
    const t = f.life - f.t;
    if (f.kind === "sk_dc_whirl") whirl(c, h, t, f.r, true, empowered(h), f.life);
    if (f.pi !== g.mySeat) continue;
    const pulse = f.tone === "fireOpen" ? t : f.kind === "sk_dc_fans" ? t - f.wing : -1;
    if (pulse >= 0 && pulse < 0.32) {
      c.save();
      c.resetTransform();
      const w = c.canvas.width,
        height = c.canvas.height;
      for (const s of [-1, 1])
        stamp(
          c,
          "ribbon",
          pulse * 63,
          w * (0.5 + s * pulse * 1.9),
          height * 0.55,
          s * w * 0.75,
          0.33 * (1 - pulse / 0.32),
          s * 0.13,
          height * 0.59,
        );
      c.restore();
    }
    if ((f.kind === "sk_dc_ring" && f.tone === "fire") || f.kind === "sk_dc_fans") {
      c.save();
      c.resetTransform();
      c.fillStyle = "#1b0c20";
      c.globalAlpha = 0.48 * sin(PI * sat(t / (f.wing ? 0.45 : 0.85)));
      c.fillRect(0, 0, c.canvas.width, c.canvas.height);
      c.restore();
    }
  }
}
