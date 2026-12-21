// 네 갈래 방어선용 새 이펙트(12월 21일): 총사 2차의 상시 기운. layer 로 뒤(몸 뒤) · 앞(몸 앞) 반을 따로 뽑는다.
import { fit, cycle, smooth, ease, sparkle, bolt, rng, TAU, WHITE } from "../../core/index.js";
import { mote } from "../arcane/_lib.js";

const D = 2.4, R = 22, SY = 0.3, OR = 17, OY = -21;

export const meta = {
  name: "Tactical aura",
  desc: "A dashed targeting ring turns on the floor, light streaks rise round the body, bright rounds orbit the chest on a tilted ring and small arcs crackle on and off.",
  tags: ["scifi", "aura", "loop", "ground"],
  size: [120, 120],
  origin: [60, 98],
  duration: D,
  loop: true,
  fps: 30,
  bg: "ground",
  options: { palette: ["#0b1626", "#16304e", "#2a5a86", "#4a8ab8", "#7cbede", "#bfe6f2", "#e8f6fa"], accent: ["#5a2a14", "#c27032", "#f2cc8a"], layer: "both", seed: 2 },
};

const side = (g, far) => (Math.sin(g) < 0) === far;

function ring(p, C, A, t, far) {
  const ph = t / D, spin = ph * TAU, chase = -ph * TAU * 2;
  // 끊어진 바깥 고리 — 24칸 중 셋에 하나는 비운다
  for (let j = 0, m = 150; j < m; j++) {
    const g = (j / m) * TAU;
    if (!side(g, far)) continue;
    const seg = Math.floor((((g - spin) / TAU) * 24 % 24 + 24) % 24);
    if (seg % 3 === 2) continue;
    const hot = Math.abs(Math.atan2(Math.sin(g - chase), Math.cos(g - chase))) < 0.35;
    p.dot(Math.cos(g) * R, Math.sin(g) * R * SY, hot ? WHITE : far ? C[4] : C[5], far ? 0.7 : 0.95);
  }
  // 안쪽 얇은 고리와 거꾸로 도는 눈금 넷
  for (let j = 0, m = 90; j < m; j++) {
    const g = (j / m) * TAU;
    if (side(g, far) && j % 2 === 0) p.dot(Math.cos(g) * (R - 7), Math.sin(g) * (R - 7) * SY, C[3], 0.6);
  }
  for (let k = 0; k < 4; k++) {
    const g = -spin * 0.5 + (k * TAU) / 4;
    if (!side(g, far)) continue;
    for (let d = 0; d < 4; d++) p.px(Math.cos(g) * (R + 2 + d), Math.sin(g) * (R + 2 + d) * SY, d < 2 ? A[2] : A[1]);
  }
}

function rising(p, C, t, S, far) {
  cycle(t, D, 40, S * 7 + 1, (g) => g.range(0.6, 1.1), (age, life, r) => {
    const g = r.range(0, TAU);
    if (!side(g, far)) return;
    const q = age / life, rr = r.range(10, R), x = Math.cos(g) * rr, h = ease.outQuad(q) * r.range(26, 50);
    const a = Math.min(1, q * 6) * (1 - smooth(0.6, 1, q));
    mote(p, x, Math.sin(g) * rr * SY - h, 0, -60 * (1 - q) - 15, r.chance(0.25) ? WHITE : r.chance(0.6) ? C[5] : C[4], r.range(0.6, 1.1), a, 0.35);
  });
}

function orbit(p, C, A, t, far) {
  const ph = t / D;
  for (let k = 0; k < 4; k++) {
    const g = ph * TAU * 2 + (k * TAU) / 4, tilt = 0.35;
    if (!side(g, far)) continue;
    const x = Math.cos(g) * OR, y = OY + Math.sin(g) * OR * 0.32 + Math.cos(g) * OR * tilt * 0.3;
    // 탄 하나 — 밝은 머리와 짧은 꼬리
    for (let i = 1; i <= 9; i++) {
      const gg = g - i * 0.09;
      p.dot(Math.cos(gg) * OR, OY + Math.sin(gg) * OR * 0.32 + Math.cos(gg) * OR * tilt * 0.3, i < 4 ? C[6] : C[4], (1 - i / 10) * (far ? 0.6 : 1));
    }
    p.px(x, y, far ? C[5] : WHITE);
    p.px(x + 1, y, far ? C[4] : A[2]);
    p.px(x, y - 1, far ? C[4] : C[6]);
    p.glow(x, y, 8, C[4], far ? 0.22 : 0.45);
  }
}

function arcs(p, C, t, S) {
  // 0.4초마다 몸 둘레에 짧은 전기가 한 번씩 튄다
  const k = Math.floor((t / D) * 6), u = ((t / D) * 6) % 1;
  if (u > 0.3) return;
  const r = rng(S * 13 + k, 3), g = r.range(0, TAU), x0 = Math.cos(g) * 9, y0 = -12 - r.range(0, 22);
  const pts = bolt(r, x0, y0, x0 + Math.cos(g) * r.range(8, 14), y0 + r.range(-8, 8), { jag: 0.4, depth: 3 });
  const a = 1 - u / 0.3;
  p.polyline(pts, u < 0.1 ? WHITE : C[5], a);
  p.glow(x0, y0, 8, C[4], 0.35 * a);
  sparkle(p, pts[pts.length - 1][0], pts[pts.length - 1][1], 2, C[6], C[5], 0.5 * a);
}

export function drawBack(p, t, o) {
  if (o.layer === "front") return;
  const C = fit(o.palette, 7), A = fit(o.accent, 3), pulse = 0.85 + 0.15 * Math.sin((t / D) * TAU * 2);
  p.glow(0, 0, R * 1.5, C[3], 0.22 * pulse);
  for (let h = 0; h < 48; h += 6) p.glow(0, -h, 18, C[3], 0.08 * pulse * (1 - h / 60));
  ring(p, C, A, t, true);
  rising(p, C, t, o.seed, true);
  orbit(p, C, A, t, true);
}

export function draw(p, t, o) {
  if (o.layer === "back") return;
  const C = fit(o.palette, 7), A = fit(o.accent, 3);
  ring(p, C, A, t, false);
  rising(p, C, t, o.seed, false);
  orbit(p, C, A, t, false);
  arcs(p, C, t, o.seed);
}
