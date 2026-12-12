// 네 갈래 방어선 전용(12월 13일) — 크리스마스 장식이 터져 나오는 번쩍임. pixelfx(MIT) 도구로 그린 새 이펙트
import { Particles, Lights, P, Rng, fit, hex, sparkle, clamp, TAU } from "../../core/index.js";

export const meta = {
  name: "Christmas burst",
  desc: "A gold star flash pops; red, gold and green baubles fly out, bounce and wink, snowflakes spin down and ribbons of light curl away.",
  tags: ["holy", "christmas", "burst"],
  size: [176, 128],
  origin: [88, 96],
  duration: 1.3,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#4f78a6", "#a8cce4", "#d6ebf6", "#f4fbff"],
    gold: ["#8c6c30", "#dcbd6e", "#faf0c8"],
    red: ["#6e1c22", "#c23a3a", "#f09a8a"],
    green: ["#1f4a30", "#4f9a62", "#a8dcb0"],
    count: 12, seed: 2,
  },
};

const CY = -30, POP = 0.12;

function bauble(p, x, y, r, R, a) {               // 장식 구슬 — 둥근 몸 · 위쪽 흰 빛 · 금빛 꼭지
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const d = (dx * dx + dy * dy) / (r * r); if (d > 1.05) continue;
    p.dot(x + dx, y + dy, d > 0.6 && dy > 0 ? R[0] : R[1], a);
  }
  p.dot(x - r * 0.4, y - r * 0.45, R[2], a); p.dot(x - r * 0.4 + 1, y - r * 0.45, R[2], a * 0.6);
}
function flake(p, x, y, s, rot, c, a) {           // 여섯 갈래 눈송이
  for (let i = 0; i < 6; i++) { const an = rot + (i / 6) * TAU; for (let k = 1; k <= s; k++) p.dot(x + Math.cos(an) * k, y + Math.sin(an) * k, c, a); }
  p.dot(x, y, c, a);
}

export function create(o) {
  const F = fit(o.palette, 4), G = fit(o.gold, 3), Rd = fit(o.red, 3), Gr = fit(o.green, 3), R = new Rng(o.seed);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [hex("#ffffff"), G[2], G[1], F[1]] }), lights = new Lights();
  lights.add(0, CY, 46, G[1], 0.9, 0.35);
  const balls = [], flakes = [], ribbons = [];
  for (let i = 0; i < o.count; i++) {
    const a = -Math.PI / 2 + R.range(-1.35, 1.35), sp = R.range(70, 150);
    balls.push({ x: 0, y: CY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, r: R.int(3, 5), c: [Rd, G, Gr][i % 3], d: R.range(0, 0.06) });
  }
  for (let i = 0; i < 10; i++) {
    const a = R.range(0, TAU), sp = R.range(60, 140);
    flakes.push({ x: 0, y: CY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7 - 20, s: R.int(3, 4), rot: R.range(0, TAU), w: R.range(-4, 4) });
  }
  for (let i = 0; i < 3; i++) ribbons.push({ a0: R.range(0, TAU), dir: i % 2 ? 1 : -1, c: i === 1 ? G : Rd });
  for (let i = 0; i < 18; i++) {
    const a = R.range(0, TAU), sp = R.range(80, 200);
    ps.spawn(P.SPARK, 0, CY, Math.cos(a) * sp, Math.sin(a) * sp - 40, R.range(0.25, 0.55), i % 2 ? G[2] : F[3]);
  }
  for (let i = 0; i < 8; i++) ps.spawn(P.STAR, R.range(-40, 40), CY + R.range(-30, 10), 0, R.range(-10, 10), R.range(0.5, 0.9), i % 2 ? G[2] : F[3], 2, R.range(0.05, 0.4));
  let t = 0;
  return {
    update(dt) {
      t += dt; ps.update(dt); lights.update(dt);
      for (const b of balls) {
        if (t < b.d) continue;
        b.vy += 420 * dt; b.vx *= 0.99; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.y > -b.r) { b.y = -b.r; b.vy *= -0.45; b.vx *= 0.7; }
      }
      for (const f of flakes) { f.vx *= 0.96; f.vy = f.vy * 0.96 + 26 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.w * dt; }
    },
    draw(p) {
      const fade = 1 - clamp((t - 0.85) / 0.4);
      if (t < POP * 2.5) sparkle(p, 0, CY, Math.round(14 * (1 - t / (POP * 2.5))) + 2, hex("#ffffff"), G[2], 0.9);
      if (t < 0.5) {                                 // 빛 고리
        const r = 10 + 60 * (t / 0.5), k = 1 - t / 0.5;
        for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; p.dot(Math.cos(a) * r, CY + Math.sin(a) * r * 0.75, i % 2 ? G[2] : F[3], k); }
      }
      for (const rb of ribbons) {                    // 리본 빛줄기 — 휘어 나간다
        const len = clamp(t / 0.5) * 34, k = 1 - clamp((t - 0.3) / 0.5);
        for (let s = 0; s < len; s += 0.7) {
          const a = rb.a0 + rb.dir * s * 0.07, r = 6 + s;
          p.dot(Math.cos(a) * r, CY + Math.sin(a) * r * 0.8, s > len - 4 ? rb.c[2] : rb.c[1], k);
        }
      }
      for (const f of flakes) flake(p, f.x, f.y, f.s, f.rot, F[3], fade);
      for (const b of balls) if (t >= b.d) bauble(p, b.x, b.y, b.r, b.c, fade);
      for (const b of balls) if (t >= b.d && ((t * 8 + b.r) | 0) % 5 === 0) sparkle(p, b.x - 1, b.y - 2, 2, hex("#ffffff"), b.c[2], 0.4 * fade);
      ps.draw(p); lights.draw(p);
    },
  };
}
