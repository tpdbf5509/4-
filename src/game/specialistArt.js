import { SPEC_PX_SRC, SPEC_PX_SHEETS as SH, SPEC_PX_LOOK as L } from "./specialistPxData.js";

// pixelfx 시트 — 못 불러왔으면 null 이고 코드 연출만 그린다
const imgs = {};
function sheet(name) {
  if (typeof Image === "undefined") return null;
  let im = imgs[name];
  if (im === undefined) {
    im = imgs[name] = new Image();
    im.onerror = () => (imgs[name] = null);
    im.src = `${SPEC_PX_SRC}${name}.webp`;
  }
  return im && im.complete && im.naturalWidth ? im : null;
}
// 총사가 보이면 미리 받아 둔다 — 첫 시전 때 코드 연출만 보이지 않게
export function warmSpecialistPx() {
  Object.keys(SH).forEach(sheet);
}
// 효과 하나에 겹칠 시트 목록 — 하나마다 [이름, x, y, 배수, 돌림, 위아래 뒤집기, 재생 몫]. 좌표는 f.x · f.y 기준
function pxPlan(f) {
  if (f.kind === "shot") {
    const x = [0, 46, 25, 21][f.pose] * f.side,
      y = f.pose === 1 ? 2 : -7,
      a = Math.atan2(f.dy - y, f.dx - x),
      heavy = f.pose === 1;
    return [["sp_muzzle" + (heavy ? "_b" : ""), x, y, (heavy ? L.muzzle.kHeavy : L.muzzle.k) * (f.heavy ? 1.3 : 1), a, Math.cos(a) < 0, L.muzzle.play]];
  }
  if (f.kind === "hit") {
    const exec = f.skill === 8 && f.mul >= L.execMul,
      blue = exec || [1, 4, 7, 9].includes(f.skill) || f.mul >= 2;
    const spark = [blue ? "sp_spark_b" : "sp_spark", 0, 0, L.spark.k, f.angle + Math.PI, Math.cos(f.angle) > 0, exec ? 0.55 : 1];
    if (exec) return [["sp_exec", 0, 0, L.hit.kExec, 0, false, 1], spark];
    return [[blue ? "sp_hit_b" : "sp_hit", 0, 0, blue ? L.hit.kBlue : L.hit.k, f.angle, Math.cos(f.angle) < 0, 1], spark];
  }
  if (f.kind === "blast") {
    if (f.skill === 8) return null; // 레드라인은 처형 X 폭발(sp_exec)이 맡는다
    const [name, look] = f.flash
      ? ["sp_flash", L.flash]
      : f.r >= L.big.from
        ? ["sp_big", L.big]
        : [2, 3].includes(f.skill)
          ? ["sp_boom", L.boom]
          : ["sp_plasma", L.plasma];
    const main = [name, 0, name === "sp_plasma" ? -f.r * 0.25 : 0, f.r / look.rk, 0, false, 1];
    return f.r >= L.ring.from ? [["sp_ring", 0, 0, f.r / L.ring.rk, 0, false, 0.9], main] : [main];
  }
  if (f.kind === "wake") return [["sp_poof", 0, 16, L.poof.k, 0, false, L.poof.play]];
  if (f.kind === "scope") return [["sp_lock", 0, 0, L.lock.k, 0, false, 1]];
  return [];
}
function drawPx(c, f, plan, at) {
  const [name, x, y, k, rot, flipY, play] = plan,
    T = SH[name],
    im = sheet(name);
  const i = Math.min(T.n - 1, Math.floor((f.t / f.life / play) * T.n));
  if (f.t >= f.life * play) return;
  c.save();
  c.imageSmoothingEnabled = false;
  c.translate(at.x + x, at.y + y);
  if (rot) c.rotate(rot);
  if (flipY) c.scale(1, -1);
  c.drawImage(im, (i % T.cols) * T.w, Math.floor(i / T.cols) * T.h, T.w, T.h, -T.cx * k, -T.cy * k, T.w * k, T.h * k);
  c.restore();
}

// 한 번 뿌린 입자는 같은 초기 조건을 유지한다. 프레임 수와 무관하게 경과 시간으로 이동한다.
const clouds = new WeakMap();
function particles(f) {
  if (clouds.has(f)) return clouds.get(f);
  const list = [];
  const random = Math.random;
  const spread = () => random() - random();
  function emit(x, y, a, speed, delay, size, gravity, drag) {
    const life = (f.life - delay) * (0.42 + 0.58 * random());
    list.push({
      x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      delay,
      life,
      size,
      gravity,
      drag,
      hot: random() < 0.24,
    });
  }
  if (f.kind === "shot") {
    const x = [0, 46, 25, 21][f.pose] * f.side,
      y = f.pose === 1 ? 2 : -7;
    const dx = f.dx - x,
      dy = f.dy - y,
      a = Math.atan2(dy, dx),
      power = f.heavy ? 1.8 : f.pose === 1 ? 1.25 : 0.85;
    for (let i = 0; i < 24 * power; i++)
      emit(x, y, a + spread() * 1.15, (105 + random() * 420) * power, random() * 0.025, 1 + random() * 2, 360, 8);
    // 탄도를 따라 뒤늦게 흩어지는 미세한 불씨
    const count = Math.min(70, Math.hypot(dx, dy) / 10) * power;
    for (let i = 0; i < count; i++) {
      const u = random();
      emit(x + u * dx, y + u * dy, a + spread() * 1.45, 65 + random() * 145, u * 0.055, 1 + random(), 125, 6);
    }
  } else if (f.kind === "wake") {
    for (let i = 0; i < 90; i++) {
      const u = random(),
        a = f.angle;
      emit(
        -150 * u * Math.cos(a),
        12 - 117 * u * Math.sin(a),
        a + spread(),
        45 + random() * 120,
        u * 0.35,
        1 + random() * 2,
        270,
        5,
      );
    }
  } else {
    const blast = f.kind === "blast";
    const count = blast ? Math.min(190, f.r * 1.35) : 26;
    for (let j = 0; j < count; j++) {
      const ember = blast && random() < 0.26;
      const a = ember
        ? -Math.PI / 2 + spread() * 1.3
        : blast
          ? random() * Math.PI * 2
          : f.angle + spread() * 1.85 + (random() < 0.25 ? Math.PI : 0);
      const speed = ember ? 65 + random() * 110 : blast ? f.r * (1.2 + random() * 4.4) : 100 + random() * 345;
      emit(
        ember ? spread() * f.r * 0.64 : 0,
        0,
        a,
        speed,
        random() * (ember ? 0.21 : 0.036),
        1 + random() * (blast ? 3 : 1.6),
        ember ? -50 : blast ? 380 : 620,
        ember ? 3 : 4.8,
      );
    }
  }
  clouds.set(f, list);
  return list;
}

export function drawSpecialistFx(c, state, cam) {
  c.save();
  c.scale(cam.z || 1, cam.z || 1);
  c.translate(-cam.x, -cam.y);
  const dot = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function glow(r, color) {
    const grad = c.createRadialGradient(0, 0, 0, 0, 0, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color + "00");
    c.fillStyle = grad;
    c.fillRect(-r, -r, r * 2, r * 2);
  }
  // 좁은 광선과 굵은 파편을 섞고, 발사마다 불규칙한 각도는 수명 동안 유지한다.
  function shard(x, y, a, l, w, color) {
    const u = Math.cos(a),
      v = Math.sin(a);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x - v * w, y + u * w);
    c.lineTo(x + l * u, y + l * v);
    c.lineTo(x + v * w, y - u * w);
    c.fill();
  }
  const palette = [
    "#ffb754",
    "#40baff",
    "#ff922d",
    "#ff6824",
    "#268cff",
    "#37ffca",
    "#ffba40",
    "#76e4ff",
    "#ff365a",
    "#749aff",
  ];
  for (const f of state.effects) {
    const p = f.t / f.life,
      k = 1 - p,
      blue = palette[f.skill] || "#62caff",
      white = "#efffff",
      gold = "#ffad42";
    const plans = pxPlan(f).filter((q) => sheet(q[0])),
      px = plans.length > 0;
    c.save();
    c.translate(f.target?.x ?? f.x, f.target ? f.target.y - 30 : f.y);
    c.globalAlpha = Math.min(1, k * 1.7);
    if (f.kind === "throw") {
      for (let i = 1; i <= 7; i++) {
        const u = p - i * 0.017;
        if (u < 0) break;
        c.globalAlpha = (1 - i / 8) * 0.57;
        dot(u * f.dx, u * f.dy - 86 * Math.sin(u * Math.PI), 2, 2, f.flash ? blue : gold);
      }
      c.globalAlpha = 1;
      c.translate(p * f.dx, p * f.dy - 86 * Math.sin(p * Math.PI));
      c.rotate(11 * p);
      dot(-5, -6, 10, 13, "#344550");
      dot(-3, -9, 6, 3, white);
      dot(-5, -3, 10, 3, f.flash ? blue : gold);
    } else if (f.kind === "shell") {
      const flight = 0.63 + 0.08 * Math.sin(f.seed),
        u = p / flight;
      const height =
        u < 1 ? 32 * u - 96 * u * (1 - u) : 32 - 7 * Math.abs(Math.sin(((p - flight) / (1 - flight)) * Math.PI));
      c.translate(-f.side * (27 + 2.8 * f.seed) * (p - 0.22 * p * p), height);
      c.rotate((10 + f.seed) * p);
      dot(-2, -1, 5, 2, "#efbc65");
    } else if (f.kind === "scope") {
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.28 + 0.55 * p;
      glow(45 * k + 20, blue);
      for (let j = 0; j < 32; j++) {
        c.rotate(Math.PI / 16);
        dot(36 + 26 * k, 0, j % 4 ? 4 : 13, 2, blue);
      }
      dot(-115, -1, 230, 2, blue);
      c.globalAlpha = 1;
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2);
        const r = 13 + 46 * k * k;
        dot(r, -1, 14, 2, white);
        for (let j = 0; j < 10; j++) {
          const a = j * 0.11 + p * 1.57;
          dot(r * Math.cos(a), r * Math.sin(a), 2, 2, blue);
        }
      }
      dot(-1, -1, 3, 3, white);
    } else if (f.kind !== "wake") {
      c.globalCompositeOperation = "lighter";
      if (f.kind === "shot") {
        const muzzle = [0, 46, 25, 21][f.pose];
        const x = muzzle * f.side,
          y = f.pose === 1 ? 2 : -7;
        c.translate(x, y);
        c.rotate(Math.atan2(f.dy - y, f.dx - x));
        const len = Math.hypot(f.dx - x, f.dy - y),
          w = f.heavy ? 7 : f.pose === 1 ? 3 : 1;
        const color = blue;
        const strength = f.heavy ? 2.4 : f.pose === 1 ? 1.5 : 0.76;
        c.globalAlpha = k * 0.7;
        for (let j = 0; j < 7; j++) {
          const a = Math.sin(f.seed + j * 13) * 0.69;
          shard(0, 0, a, (22 + Math.cos(j * 18 + f.seed) * 16) * strength * k * k, 3 * strength * k, color);
        }
        c.save();
        c.scale(1, 0.32);
        glow(80 * strength * k, color);
        c.restore();
        c.globalAlpha = k * 0.26;
        dot(0, -w, len, w * 2, color);
        c.globalAlpha = k * k;
        dot(0, -w / 2, len, w, white);
        glow((20 + w * 4) * k, color);
      } else {
        const blast = f.kind === "blast",
          r = blast ? f.r : 29;
        const color = blast && [2, 3].includes(f.skill) ? gold : blue;
        if (blast) {
          c.save();
          c.globalCompositeOperation = "source-over";
          // 시트에 연기가 있으면 코드 연기는 그리지 않는다
          for (let i = 0; i < (px ? 0 : 9); i++) {
            const a = f.seed + i * 2.4;
            c.save();
            c.translate(Math.cos(a) * r * p * 0.74, Math.sin(a) * r * p * 0.46 - 58 * p);
            c.globalAlpha = 0.62 * Math.sin(Math.PI * p);
            glow(r * (0.22 + p * 0.34), "#211f30");
            c.restore();
          }
          c.restore();
          c.save();
          c.scale(1, 0.12);
          c.globalAlpha = k * k * 0.55;
          glow(r * 1.65 * k, white);
          c.restore();
          for (let j = 0; j < 7; j++) {
            const a = f.seed + j * 2.4;
            c.save();
            c.translate(Math.cos(a) * r * 0.47 * p, Math.sin(a) * r * 0.36 * p - 32 * p);
            c.globalAlpha = k * 0.34;
            glow(r * (0.19 + 0.22 * k), j % 3 ? color : white);
            c.restore();
          }
          c.globalAlpha = k * (px ? 0.22 : 0.38);
        }
        if (blast) c.scale(1, 0.78);
        glow(r * (0.45 + 0.65 * Math.sin(p * Math.PI)), color);
        if (blast) glow(r * k * 0.7, white);
      }
    }
    c.restore();
    for (const q of plans) drawPx(c, f, q, f.target ? { x: f.target.x, y: f.target.y - 30 } : f);
    if (!["shot", "blast", "hit", "wake"].includes(f.kind)) continue;
    c.save();
    c.translate(f.x, f.y);
    c.globalCompositeOperation = "lighter";
    for (const q of particles(f)) {
      const t = f.t - q.delay;
      if (t < 0 || t >= q.life) continue;
      const fade = 1 - t / q.life,
        decay = Math.exp(-t * q.drag),
        travel = (1 - decay) / q.drag;
      const x = q.x + q.vx * travel,
        y = q.y + q.vy * travel + 0.5 * q.gravity * t * t;
      const vx = q.vx * decay,
        vy = q.vy * decay + q.gravity * t;
      const speed = Math.hypot(vx, vy);
      const size = Math.max(1, Math.round(q.size * Math.sqrt(fade)));
      const tint = q.hot ? white : blue;
      c.globalAlpha = fade * (0.62 + 0.38 * fade);
      if (speed > 130) shard(x, y, Math.atan2(-vy, -vx), Math.min(26, speed * 0.029), size * 0.55, tint);
      dot(x - size / 2, y - size / 2, size, size, tint);
    }
    c.restore();
  }
  c.restore();
}

// 상시 기운 — 발밑을 (0, 0) 에 둔 ctx 에 그린다. layer "back" 은 몸 뒤, "front" 는 몸 앞. 스킬을 쓰면 진해지고 몸 앞 반을 한 겹 더 빛으로 겹친다
export function drawSpecialistAura(ctx, state, layer, time) {
  const name = layer === "back" ? "sp_aura_back" : "sp_aura_front",
    T = SH[name],
    im = sheet(name),
    A = L.aura;
  if (!im) return;
  const i = Math.floor((((time / A.loopT) % 1) + 1) % 1 * T.n) % T.n,
    heat = state.heat || 0,
    sx = (i % T.cols) * T.w,
    sy = Math.floor(i / T.cols) * T.h;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha *= A.idle + (1 - A.idle) * heat;
  const k = A.k * (1 + 0.12 * heat);
  ctx.drawImage(im, sx, sy, T.w, T.h, -T.cx * k, -T.cy * k, T.w * k, T.h * k);
  if (heat > 0 && layer === "front") {
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha *= heat * 0.6;
    ctx.drawImage(im, sx, sy, T.w, T.h, -T.cx * k, -T.cy * k, T.w * k, T.h * k);
  }
  ctx.restore();
}

/* ── 몸 그림(12월 21일 사용자 그림, tools/cut-specialist.py) ──────────────
   서기 · 걷기 · 무릎 저격은 앞 · 뒤 · 왼쪽 · 오른쪽 그림이 따로 있다. 소총 · 권총 자세는 옛 옆모습 시트(specialist.webp)만 있다.
   그림은 게임 크기의 4배 — [발 가로 자리, 발 세로 자리](그림 픽셀) */
const BODY_SRC = "/assets/characters/rpg/specialist/", BODY_K = 0.25;
const BODY_FOOT = { "stand-front": [54, 253], "stand-back": [58, 253], "stand-left": [50, 253], "stand-right": [49, 253], "walk-front-0": [53, 253], "walk-front-1": [53, 251], "walk-front-2": [54, 251], "walk-front-3": [54, 251], "walk-back-0": [59, 247], "walk-back-1": [61, 246], "walk-back-2": [62, 247], "walk-back-3": [57, 246], "walk-left-0": [90, 242], "walk-left-1": [54, 242], "walk-left-2": [83, 242], "walk-left-3": [55, 243], "walk-right-0": [67, 243], "walk-right-1": [61, 244], "walk-right-2": [67, 244], "walk-right-3": [68, 244], "kneel-front": [50, 205], "kneel-back": [77, 205], "kneel-left": [162, 198], "kneel-right": [79, 198], };
const BODY_AIM = 0.6;   // 이보다 위아래로 겨누면 무릎 저격이 앞 · 뒤를 본다(정한 값)
const bodyImgs = {};
function bodyImg(name) {
  if (typeof Image === "undefined") return null;
  let im = bodyImgs[name];
  if (im === undefined) {
    im = bodyImgs[name] = new Image();
    im.onerror = () => (bodyImgs[name] = null);
    im.src = `${BODY_SRC}${name}.webp`;
  }
  return im && im.complete && im.naturalWidth ? im : null;
}
// 그릴 몸 그림 — null 이면 옛 옆모습 시트로 그린다(소총 · 권총 자세, 못 불러온 그림).
// 서기 · 걷기는 걸어온 쪽(h.face 0 앞 · 1 옆 · 2 뒤), 무릎 저격은 겨눈 쪽을 본다
export function specialistBody(h) {
  const { pose, roll, face, aimV = 0 } = h.spec;
  if (roll || pose >= 2) return null;
  const lr = (pose ? face : h.dir) < 0 ? "left" : "right";
  const dir = pose === 1 ? (aimV < -BODY_AIM ? "back" : aimV > BODY_AIM ? "front" : lr)
    : h.face === 2 ? "back" : h.face === 1 ? lr : "front";
  const a = h.anim, walk = !pose && a && a.walk >= 0.05;
  const name = pose === 1 ? `kneel-${dir}` : walk ? `walk-${dir}-${Math.floor((((a.ph / (Math.PI / 2)) % 4) + 4) % 4)}` : `stand-${dir}`;
  const key = bodyImg(name) ? name : `stand-${dir}`, im = bodyImg(key);
  if (!im) return null;
  const [fx, fy] = BODY_FOOT[key];
  return { im, x: -fx * BODY_K, y: -fy * BODY_K, w: im.naturalWidth * BODY_K, h: im.naturalHeight * BODY_K };
}
// 총사가 보이면 미리 받아 둔다 — 처음 위아래로 걸을 때 옆모습이 끼지 않게
export function warmSpecialistBody() {
  Object.keys(BODY_FOOT).forEach(bodyImg);
}
