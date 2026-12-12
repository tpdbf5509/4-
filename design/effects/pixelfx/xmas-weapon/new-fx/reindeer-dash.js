// 네 갈래 방어선 전용(12월 13일) — 달리는 크리스마스 순록. pixelfx(MIT) 도구로 그린 새 이펙트, 게임 저장소에는 뽑은 시트만 넣는다.
import { fit, hex, mix, clamp, wrap, cycle, P, TAU, sparkle } from "../../core/index.js";
import { Grid, Swarm, shadow } from "./_lib.js";

export const meta = {
  name: "Reindeer dash",
  desc: "A Christmas reindeer gallops right: gold antlers glint, a red nose glows, a collar bell bounces, snow kicks up behind and sparkles stream off its back.",
  tags: ["critter", "reindeer", "christmas", "loop"],
  size: [150, 84],
  origin: [96, 70],
  duration: 0.48,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#1e1410", "#3e2a1e", "#62432e", "#8a6244", "#b08a64", "#d8bc94", "#f2e4c8"],
    antler: ["#5a4628", "#a8864a", "#e6cc86", "#fff4cc"],
    accent: ["#7a1e22", "#c23a3a", "#f07a6a"],
    frost: ["#4f78a6", "#a8cce4", "#f4fbff"],
    seed: 1,
  },
};

const D = meta.duration, W = TAU / D, GRID = new Grid(-40, -64, 80, 68), SWARM = new Swarm();

// 다리 하나 — 붙은 곳(hx, hy)에서 무릎을 거쳐 발굽까지. ph 는 달리는 박자 안의 자리
function leg(g, hx, hy, ph, front, C, hoof) {
  const s = Math.sin(W * 0 + ph), c = Math.cos(ph);
  const sw = 0.95 * s, lift = Math.max(0, c);   // 앞뒤로 휘두르고, 앞으로 올 때 접는다
  const a1 = (front ? 0.15 : -0.1) + sw, L1 = 8, L2 = 8.5;
  const kx = hx + Math.sin(a1) * L1, ky = hy + Math.cos(a1) * L1;
  const a2 = a1 + (front ? -1 : 1) * (0.2 + 1.3 * lift);
  const fx = kx + Math.sin(a2) * L2, fy = Math.min(0, ky + Math.cos(a2) * L2);
  g.tube([[hx, hy], [kx, ky]], (u) => 2.6 - u * 0.9, (u, v) => (v > 0.6 ? C[2] : C[3]));
  g.tube([[kx, ky], [fx, fy]], 1.2, (u, v) => (v > 0.6 ? C[2] : C[3]));
  g.set(fx, fy, hoof); g.set(fx + 1, fy, hoof);
}

function deer(g, t, C, A, R, F) {
  g.clear();
  const ph = W * t, bob = -1.6 * Math.abs(Math.sin(ph)), tilt = 0.6 * Math.sin(ph + 0.8);
  const by = -19 + bob;
  // 먼 쪽 다리(어둡게)
  const far = C.map((c) => mix(c, C[0], 0.35));
  leg(g, -9, by + 4, ph + 0.9, false, far, C[0]);
  leg(g, 9, by + 4, ph + 2.6, true, far, C[0]);
  // 몸통 — 위는 밝고 배는 크림빛
  g.shade(-15, by - 8, 15, by + 8, (x, y, o) => {
    const dx = x / 14.5, dy = (y - by - tilt * x / 14) / 6.8;
    if (dx * dx + dy * dy > 1) return 0;
    return dy > 0.45 ? C[5] : dy < -0.55 ? C[4] : dy < 0 ? C[3] : C[2];
  });
  // 꼬리 — 흰 털
  g.ellipse(-15, by - 4, 2.4, 2, C[6]);
  // 목 · 머리
  const nx = 12, ny = by - 3, hx = 20, hy = by - 14 + 0.6 * Math.sin(ph + 1.4);
  g.tube([[nx - 2, ny], [hx - 2, hy + 2]], (u) => 4.2 - u * 1.3, (u, v) => (v > 0.55 ? C[2] : C[3]));
  g.ellipse(hx, hy, 4.6, 3.3, C[3]);
  g.ellipse(hx + 4, hy + 1.2, 3.2, 2.2, C[4]);
  g.set(hx + 6.5, hy + 0.5, R[1]); g.set(hx + 6.5, hy + 1.5, R[1]); g.set(hx + 7.5, hy + 1, R[2]);   // 빨간 코
  g.set(hx + 1, hy - 1, C[0]);                       // 눈
  g.poly([[hx - 3, hy - 2], [hx - 6, hy - 5], [hx - 2, hy - 3.5]], C[4]);   // 귀
  // 뿔 — 금빛, 가지 셋씩(먼 쪽은 어둡게)
  const ant = (x0, y0, k, col) => {
    g.line(x0, y0, x0 - 3 * k, y0 - 7, col);
    g.line(x0 - 3 * k, y0 - 7, x0 - 7 * k, y0 - 14, col);
    g.line(x0 - 1.5 * k, y0 - 4, x0 + 2 * k, y0 - 9, col);
    g.line(x0 - 4 * k, y0 - 9, x0 - 1 * k, y0 - 14, col);
    g.line(x0 - 6 * k, y0 - 12, x0 - 10 * k, y0 - 15, col);
  };
  ant(hx - 2, hy - 3, 1, A[1]);
  ant(hx + 1, hy - 3, 0.9, A[2]);
  // 빨간 목줄 · 금방울
  g.tube([[nx - 4, ny - 4], [nx + 1, ny + 3]], 1.3, R[1]);
  g.ellipse(nx + 1, ny + 5 + Math.abs(Math.sin(ph)) * 1.2, 1.6, 1.6, A[2]);
  g.set(nx + 1, ny + 6, A[0]);
  // 가까운 쪽 다리
  leg(g, -8, by + 4, ph, false, C, C[0]);
  leg(g, 10, by + 4, ph + 1.7, true, C, C[0]);
  g.outline(C[0]);
  return { hx, hy };
}

export function draw(p, time, o) {
  const t = wrap(time, D), C = fit(o.palette, 7).map((c) => c), A = fit(o.antler, 4), R = fit(o.accent, 3), F = fit(o.frost, 3);
  const g = GRID, { hx, hy } = deer(g, t, C, A, R, F);
  g.draw(p);
  p.glow(hx + 7, hy + 1, 5, R[2], 0.55);              // 코 불빛
  sparkle(p, hx - 8, hy - 16, 2 + Math.round(1.5 * Math.abs(Math.sin(W * t))), A[3], A[2], 0.5);   // 뿔 끝 반짝임
  // 등 뒤로 흩날리는 금빛 · 서리빛 별가루
  cycle(t, D, 14, o.seed * 5 + 3, (r) => r.range(0.25, 0.45), (age, L, r, i) => {
    const k = age / L, x = r.range(-14, 8) - k * r.range(26, 44), y = -26 + r.range(-6, 4) - k * r.range(2, 10);
    const c = i % 3 ? F[2] : A[3];
    if (k < 0.5 && i % 4 === 0) sparkle(p, x, y, 2, c, i % 3 ? F[1] : A[2], 0.4 * (1 - k));
    else p.dot(x, y, c, 1 - k);
  });
}

export function drawBack(p, time, o) {
  const t = wrap(time, D), C = fit(o.palette, 7), F = fit(o.frost, 3);
  shadow(p, 0, -0.2, 16, 2.2, C[0], 0.35);
  // 발굽에 차인 눈 — 뒤로 낮게 흩어진다
  const sw = SWARM.begin(t);
  cycle(t, D, 18, o.seed * 7 + 1, (r) => r.range(0.25, 0.5), (age, L, r) => {
    const x = r.range(-14, 12) - age * r.range(40, 80), y = -0.5 - age * r.range(6, 16);
    sw.add(P.FLAKE, x, y, 0, 0, age, L, F[2], r.range(1, 2));
  });
  sw.draw(p);
}
